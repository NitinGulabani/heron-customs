import { prisma } from "@/config/database";
import { Prisma } from "@/generated/prisma/client";

import { Order, QueryType } from "./enum";
import {
  BuildConditionParams,
  CountParams,
  CreateParams,
  ExistsParams,
  FindByIdParams,
  FindOrFailParams,
  FindParams,
  LockRowParams,
  ModelDelegate,
  RemoveParams,
  RestoreParams,
  SortOrderParams,
  SyncParams,
  UpdateParams,
} from "./type";
import {
  applyNestedSoftDelete,
  buildRelationMap,
  cascadeRemove,
  getSortOrder,
  hasRelation,
} from "./helper";
import { AsyncLocalStorage } from "node:async_hooks";
import { BadRequest, NotFound } from "@/exceptions";

const { MULTIPLE, SINGLE } = QueryType;
const { ASC, DESC } = Order;

const transactionStorage = new AsyncLocalStorage<Prisma.TransactionClient>();

buildRelationMap();

const isDecimal = (value: unknown): value is Prisma.Decimal => {
  if (value instanceof Prisma.Decimal) {
    return true;
  }

  return (
    typeof value === "object" &&
    value !== null &&
    "s" in value &&
    "e" in value &&
    "d" in value &&
    typeof (value as { toNumber?: unknown }).toNumber === "function"
  );
};

const asDelegate = (model: { name: string }): ModelDelegate => {
  return model as ModelDelegate;
};

const asCondition = (condition: object = {}): Record<string, unknown> => {
  return condition as Record<string, unknown>;
};

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
};

const normalizeValue = (value: unknown): unknown => {
  if (typeof value === "bigint") {
    return Number(value);
  }

  // Keep money and weights exact: JSON numbers would lose precision
  if (isDecimal(value)) {
    return value.toFixed();
  }

  if (value instanceof Date) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, normalizeValue(item)]),
    );
  }

  return value;
};

const normalizeNestedData = (data: Record<string, unknown>) => {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      Array.isArray(value) ? { create: value } : value,
    ]),
  );
};

const recordWhere = (
  record: Record<string, unknown>,
  fallback: Record<string, unknown>,
) => {
  if (record.id !== undefined && record.id !== null) {
    return { id: record.id };
  }

  if (record.tokenHash) {
    return { tokenHash: record.tokenHash };
  }

  return fallback;
};

const buildCondition = ({ condition = {} }: BuildConditionParams) => {
  return {
    ...asCondition(condition),
  };
};

const create = async ({
  model,
  data,
  select,
  type = SINGLE,
}: CreateParams) => {
  const delegate = asDelegate(model);

  if (type === MULTIPLE) {
    return delegate.createMany({
      data,
    });
  }

  const result = await delegate.create({
    data: normalizeNestedData(data as Record<string, unknown>),
    ...(select ? { select } : {}),
  });

  return normalizeValue(result);
};

const sync = async ({
  model,
  parentField,
  parentId,
  data = [],
  condition = {},
  relation,
}: SyncParams) => {
  const delegate = asDelegate(model);
  const isRelation = !!relation;

  if (
    !isRelation &&
    (!parentField || parentId === undefined || parentId === null)
  ) {
    throw new Error("parentField and parentId are required");
  }

  if (
    isRelation &&
    (!relation.model || relation.id === undefined || !relation.field)
  ) {
    throw new Error(
      "relation.model, relation.id and relation.field are required",
    );
  }

  if (!isRelation) {
    const existing = await delegate.findMany({
      where: {
        ...condition,
        [parentField!]: parentId,
      },
    });

    const existingMap = new Map(
      existing.map((item) => {
        const record = asRecord(item);
        return [String(record?.id), record] as const;
      }),
    );

    const submittedIds = new Set(
      data
        .filter((item) => item?.id !== undefined && item?.id !== null)
        .map((item) => Number(item.id)),
    );

    for (const item of data) {
      if (
        item.id !== undefined &&
        item.id !== null &&
        !existingMap.has(String(item.id))
      ) {
        throw new Error(`Invalid ${parentField} relation id: ${item.id}`);
      }
    }

    const createData: Record<string, unknown>[] = [];
    const updateData: { id: number; data: Record<string, unknown> }[] = [];

    for (const item of data) {
      const { id, [parentField!]: _, ...values } = item;

      if (id === undefined || id === null) {
        createData.push({
          ...values,
          [parentField!]: parentId,
        });
        continue;
      }

      updateData.push({
        id: Number(id),
        data: values,
      });
    }

    if (createData.length) {
      await delegate.createMany({
        data: createData,
      });
    }

    for (const item of updateData) {
      await delegate.update({
        where: {
          id: item.id,
        },
        data: item.data,
      });
    }

    const removedIds = existing
      .map((item) => asRecord(item))
      .filter((item) => item && !submittedIds.has(Number(item.id)))
      .map((item) => Number(item?.id));

    if (removedIds.length) {
      await delegate.deleteMany({
        where: {
          id: {
            in: removedIds,
          },
          [parentField!]: parentId,
        },
      });
    }

    return true;
  }

  const relationModel = asDelegate(relation.model);
  const relationId = relation.id;
  const relationField = relation.field;

  const submittedIds = [
    ...new Set(
      data
        .filter((id) => id !== undefined && id !== null)
        .map((id) => Number(id)),
    ),
  ];

  await relationModel.update({
    where: {
      id: relationId,
    },
    data: {
      [relationField]: {
        set: submittedIds.map((id) => ({ id })),
      },
    },
  });

  return true;
};

const find = async ({
  model,
  condition = {},
  query = {},
  search = [],
  select,
  include,
  sort,
  type = SINGLE,
}: FindParams) => {
  const delegate = asDelegate(model);
  const queryRecord = query as Record<string, unknown>;
  const {
    page = 1,
    limit = 10,
    search: searchText,
    sortKey = "createdAt",
    sortOrder = DESC,
    ...filters
  } = queryRecord;

  // Combined with AND so that request filters can only narrow the condition
  // (such as the organisation), never replace it
  const filterWhere = {
    ...(filters as Record<string, unknown>),
    ...(typeof searchText === "string" && search.length > 0
      ? {
          OR: search.map((field) => ({
            [field]: {
              contains: searchText,
            },
          })),
        }
      : {}),
  };

  const where = {
    AND: [buildCondition({ condition: asCondition(condition) }), filterWhere],
  };

  const nestedArgs = applyNestedSoftDelete(model.name, {
    ...(select && !include ? { select } : {}),
    ...(include && !select ? { include } : {}),
  }) as Record<string, unknown>;

  if (type === QueryType.COUNT) {
    return delegate.count({
      where,
    });
  }

  if (type === SINGLE) {
    const result = await delegate.findFirst({
      where,
      ...nestedArgs,
      orderBy: {
        [String(sortKey)]: sortOrder === ASC ? ASC : DESC,
      },
    });

    return normalizeValue(result);
  }

  const currentPage = Math.max(Number(page) || 1, 1);
  const pageSize = Math.max(Number(limit) || 10, 1);

  const total = await delegate.count({
    where,
  });

  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  const safePage = Math.min(currentPage, totalPages);
  const skip = (safePage - 1) * pageSize;

  const data = await delegate.findMany({
    where,
    ...nestedArgs,
    orderBy: sort ?? {
      [String(sortKey)]: sortOrder === ASC ? ASC : DESC,
    },
    take: pageSize,
    skip,
  });

  return {
    data: normalizeValue(data),
    total,
    page: safePage,
    limit: pageSize,
    skip,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
};

const update = async ({
  model,
  condition,
  data,
  select,
  type = SINGLE,
  upsert = false,
  prevent = true,
  error = true,
}: UpdateParams) => {
  const delegate = asDelegate(model);
  const where = buildCondition({
    condition: asCondition(condition),
  });

  if (type === MULTIPLE) {
    return delegate.updateMany({
      where,
      data,
    });
  }

  const normalizedData = normalizeNestedData(data as Record<string, unknown>);
  const selectArgs = select ? { select } : {};

  if (upsert) {
    const result = await delegate.upsert({
      where: condition,
      update: normalizedData,
      create: normalizeNestedData({
        ...condition,
        ...(data as Record<string, unknown>),
      }),
      ...selectArgs,
    });

    return normalizeValue(result);
  }

  const record = asRecord(
    await delegate.findFirst({
      where,
    }),
  );

  if (!record) {
    if (error) {
      const message =
        typeof error === "string" && error.trim()
          ? error.trim()
          : `${model.name} not found.`;

      throw new NotFound(message);
    }

    return null;
  }

  const preventOptions =
    typeof prevent === "object" && prevent !== null ? prevent : undefined;

  const shouldPrevent = prevent !== false;
  const updateData = data as Record<string, unknown>;

  if (shouldPrevent && record.isActive === true && updateData.isActive === false) {
    const related = await hasRelation({
      model: model.name,
      values: record,
      prevent: preventOptions ?? true,
      transaction: getTransaction(),
    });

    if (related) {
      throw new BadRequest(
        `${model.name} is in use and cannot be deactivated.`,
      );
    }
  }

  const result = await delegate.update({
    where: recordWhere(record, where as Record<string, unknown>),
    data: normalizedData,
    ...selectArgs,
  });

  return normalizeValue(result);
};

const remove = async ({
  model,
  condition,
  force = true,
  cascade = false,
  type = SINGLE,
  prevent = true,
}: RemoveParams) => {
  return transaction(async () => {
    const delegate = asDelegate(model);
    const where = buildCondition({
      condition: asCondition(condition),
    });

    const modelName = model?.name;

    if (!modelName) {
      throw new Error(
        "Model name is required for remove(). Pass modelName in RemoveParams.",
      );
    }

    const client = getTransaction() ?? prisma;

    const records =
      type === MULTIPLE
        ? (await delegate.findMany({ where }))
            .map((item) => asRecord(item))
            .filter((item): item is Record<string, unknown> => item !== null)
        : await (async () => {
            const record = asRecord(await delegate.findFirst({ where }));
            return record ? [record] : [];
          })();

    if (records.length === 0) {
      return type === MULTIPLE ? { count: 0 } : null;
    }

    if (prevent !== false) {
      for (const record of records) {
        const related = await hasRelation({
          model: modelName,
          values: record,
          prevent,
          transaction: client,
        });

        if (related) {
          throw new BadRequest(`${modelName} is already in use.`);
        }
      }
    }

    if (cascade) {
      for (const record of records) {
        await cascadeRemove({
          model: modelName,
          values: record,
          client,
        });
      }
    }

    if (force || true) {
      if (type === MULTIPLE) {
        return delegate.deleteMany({ where });
      }

      const result = await delegate.delete({
        where: recordWhere(records[0], where as Record<string, unknown>),
      });

      return normalizeValue(result);
    }
  });
};

const exists = async ({ model, condition }: ExistsParams) => {
  const delegate = asDelegate(model);
  const record = await delegate.findFirst({
    where: buildCondition({
      condition: asCondition(condition),
    }),
    select: {
      id: true,
    },
  });

  return !!record;
};

const count = async ({ model, condition = {} }: CountParams) => {
  const delegate = asDelegate(model);
  return delegate.count({
    where: buildCondition({
      condition: asCondition(condition),
    }),
  });
};

const findById = async <T = Record<string, unknown> | null>({
  model,
  id,
  condition = {},
  select,
  include,
}: FindByIdParams): Promise<T> => {
  const delegate = asDelegate(model);
  const nestedArgs = applyNestedSoftDelete(model.name, {
    ...(select && !include ? { select } : {}),
    ...(include && !select ? { include } : {}),
  }) as Record<string, unknown>;

  const result = await delegate.findFirst({
    where: buildCondition({
      condition: {
        ...asCondition(condition),
        id,
      },
    }),
    ...nestedArgs,
  });

  return normalizeValue(result) as T;
};

const findOrFail = async ({
  model,
  condition,
  message = "Record not found",
}: FindOrFailParams) => {
  const record = await find({
    model,
    condition,
    type: SINGLE,
  });

  if (!record) {
    throw new Error(message);
  }

  return record;
};

const transaction = async <T>(
  callback: () => Promise<T>,
  options?: { timeout?: number },
): Promise<T> => {
  const currentTransaction = transactionStorage.getStore();

  if (currentTransaction) {
    return callback();
  }

  return prisma.$transaction(async (tx) => {
    return transactionStorage.run(tx, callback);
  }, options);
};

// Holds a row until the transaction ends. Lock an organisation before its
// ports and declarations: writing an audit entry also locks the organisation.
const lockRow = async ({ table, id, organisationId, mode }: LockRowParams) => {
  const client = getTransaction();

  if (!client) {
    throw new Error("lockRow must be called in a transaction");
  }

  const owner = table === "organisations" ? "id" : "organisation_id";

  await client.$queryRaw`
    SELECT id FROM ${Prisma.raw(table)}
    WHERE id = ${id} AND ${Prisma.raw(owner)} = ${organisationId}
    ${Prisma.raw(mode === "update" ? "FOR UPDATE" : "FOR SHARE")}`;
};

const getTransaction = () => transactionStorage.getStore();

const restore = async (_params: RestoreParams) => {
  throw new BadRequest("Restore is not supported.");
};

const sortOrder = async ({
  previous,
  next,
}: SortOrderParams) => {
  return getSortOrder({
    previous: previous ? String(previous) : null,
    next: next ? String(next) : null,
  });
};

export {
  create,
  find,
  update,
  remove,
  exists,
  count,
  findById,
  findOrFail,
  transaction,
  getTransaction,
  lockRow,
  buildCondition,
  restore,
  sync,
  sortOrder,
};
