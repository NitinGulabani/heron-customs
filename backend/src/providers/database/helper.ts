import { prisma } from "@/config/database";
import {
  CascadeRemoveParams,
  HasRelationParams,
  NestedQueryArgs,
  RelationField,
} from "./type";

const SORT_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
const relationMap = new Map<string, RelationField[]>();

const getSortOrder = ({
  previous,
  next,
}: {
  previous?: string | null;
  next?: string | null;
}): string | null => {
  const lower = previous ?? "";
  const upper = next ?? "";

  if (!lower && !upper) {
    return "m";
  }

  if (lower && upper && lower >= upper) {
    return null;
  }

  let result = "";

  for (let index = 0; index < 100; index++) {
    const lowerChar = lower[index];
    const upperChar = upper[index];

    const lowerIndex =
      lowerChar === undefined ? -1 : SORT_ALPHABET.indexOf(lowerChar);

    const upperIndex =
      upperChar === undefined
        ? SORT_ALPHABET.length
        : SORT_ALPHABET.indexOf(upperChar);

    if (
      (lowerChar !== undefined && lowerIndex === -1) ||
      (upperChar !== undefined && upperIndex === -1)
    ) {
      return null;
    }

    if (upperIndex - lowerIndex > 1) {
      const middleIndex = Math.floor((lowerIndex + upperIndex) / 2);

      return result + SORT_ALPHABET[middleIndex];
    }

    if (lowerChar !== undefined) {
      result += lowerChar;
    }

    if (
      lowerChar !== undefined &&
      upperChar !== undefined &&
      lowerChar === upperChar
    ) {
      continue;
    }

    if (
      lowerChar !== undefined &&
      upperChar !== undefined &&
      upperIndex - lowerIndex <= 1
    ) {
      return null;
    }
  }

  return null;
};

type RuntimeField = {
  kind?: string;
  name?: string;
  type?: string;
};

type RuntimeModel = {
  name: string;
  fields?: RuntimeField[];
};

const runtimeModels = (): RuntimeModel[] => {
  const models = (
    prisma as unknown as {
      _runtimeDataModel?: { models?: Record<string, { fields?: RuntimeField[] }> };
    }
  )._runtimeDataModel?.models;

  if (!models) {
    return [];
  }

  return Object.entries(models).map(([name, model]) => ({
    ...model,
    name,
  }));
};

const buildRelationMap = () => {
  const models = runtimeModels();

  relationMap.clear();

  for (const targetModel of models) {
    const relations: RelationField[] = [];

    for (const model of models) {
      for (const field of model.fields ?? []) {
        if (field.kind !== "object" || field.type !== targetModel.name) {
          continue;
        }

        const foreignKeyCandidates = (model.fields ?? []).filter(
          (item) =>
            item.kind === "scalar" &&
            item.name !== "id" &&
            (item.name === `${field.name}Id` ||
              item.name ===
                `${field.type?.charAt(0).toLowerCase()}${field.type?.slice(1)}Id`),
        );

        if (foreignKeyCandidates.length !== 1 || !foreignKeyCandidates[0]?.name) {
          continue;
        }

        relations.push({
          model: model.name,
          fields: [foreignKeyCandidates[0].name],
          referencedFields: ["id"],
        });
      }
    }

    relationMap.set(targetModel.name, relations);
  }
};

const hasRelation = async ({
  model,
  values,
  prevent = true,
  transaction,
}: HasRelationParams): Promise<boolean> => {
  if (
    prevent === false ||
    (typeof prevent === "object" && prevent.enabled === false)
  ) {
    return false;
  }

  const options = typeof prevent === "object" ? prevent : {};
  const { include, exclude } = options;

  if (include?.length && exclude?.length) {
    throw new Error("Prevent options cannot use include and exclude together.");
  }

  const client = transaction ?? prisma;

  if (relationMap.size === 0) {
    buildRelationMap();
  }

  const relations = relationMap.get(model) ?? [];

  const selectedRelations = relations.filter((relation) => {
    if (include?.length) {
      return include.includes(relation.model);
    }
    if (exclude?.length) {
      return !exclude.includes(relation.model);
    }

    return true;
  });

  for (const relation of selectedRelations) {
    const delegateName =
      relation.model.charAt(0).toLowerCase() + relation.model.slice(1);

    const delegate = (
      client as unknown as Record<
        string,
        { count: (args: { where: Record<string, unknown> }) => Promise<number> }
      >
    )[delegateName];

    if (!delegate) {
      throw new Error(
        `Prisma delegate "${delegateName}" not found for model "${relation.model}".`,
      );
    }

    const where: Record<string, unknown> = {};

    for (let index = 0; index < relation.fields.length; index++) {
      const foreignKey = relation.fields[index];
      const referencedField = relation.referencedFields[index];

      if (!(referencedField in values)) {
        throw new Error(
          `Missing referenced field "${referencedField}" for relation "${relation.model}" -> "${model}".`,
        );
      }

      where[foreignKey] = values[referencedField];
    }

    const count = await delegate.count({ where });

    if (count > 0) return true;
  }

  return false;
};

const cascadeRemove = async ({
  model,
  values,
  client,
  visited = new Set<string>(),
}: CascadeRemoveParams): Promise<void> => {
  if (relationMap.size === 0) {
    buildRelationMap();
  }

  const recordKey =
    values.id ?? values.tokenHash ?? values.organisationId ?? "unknown";

  const key = `${model}:${String(recordKey)}`;

  if (visited.has(key)) {
    return;
  }

  visited.add(key);

  const relations = relationMap.get(model) ?? [];

  for (const relation of relations) {
    const delegateName =
      relation.model.charAt(0).toLowerCase() + relation.model.slice(1);

    const delegate = client[delegateName] as {
      findMany: (args: { where: Record<string, unknown> }) => Promise<
        Record<string, unknown>[]
      >;
      deleteMany: (args: { where: Record<string, unknown> }) => Promise<unknown>;
    };

    if (!delegate) {
      throw new Error(`Prisma delegate "${delegateName}" not found.`);
    }

    const where: Record<string, unknown> = {};

    for (let index = 0; index < relation.fields.length; index++) {
      const foreignKey = relation.fields[index];
      const referencedField = relation.referencedFields[index];

      if (!(referencedField in values)) {
        throw new Error(
          `Missing field "${referencedField}" for relation "${relation.model}" -> "${model}".`,
        );
      }

      where[foreignKey] = values[referencedField];
    }

    const children = await delegate.findMany({ where });

    for (const child of children) {
      await cascadeRemove({
        model: relation.model,
        values: child,
        client,
        visited,
      });
    }

    if (children.length) {
      await delegate.deleteMany({ where });
    }
  }
};

const applyNestedSoftDelete = (
  _modelName: string,
  args: NestedQueryArgs,
  _softDelete = true,
): NestedQueryArgs => {
  return args;
};

export {
  getSortOrder,
  buildRelationMap,
  hasRelation,
  cascadeRemove,
  applyNestedSoftDelete,
};
