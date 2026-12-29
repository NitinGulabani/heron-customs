import { Conflict, NotFound } from "@/exceptions";

import { capitalize } from "@/lib/serializer";

import {
  ActionByParams,
  TransformFieldsParams,
  UniqueFieldsParams,
  IsExistsParams,
  UpdateGeneratedFieldType,
} from "./type";

/*
|--------------------------------------------------------------------------
| Action By
|--------------------------------------------------------------------------
*/

const actionBy = (
  _action: string,
  data: Record<string, unknown>,
  _userId: string,
) => {
  return {
    ...data,
  };
};

/*
|--------------------------------------------------------------------------
| Transform Fields
|--------------------------------------------------------------------------
*/

const transformFields = async ({
  data,
  transformers,
}: TransformFieldsParams) => {
  for (const [key, transform] of Object.entries(transformers)) {
    if (data[key] !== undefined) {
      data[key] = await transform(data[key]);
    }
  }

  return data;
};

/*
|--------------------------------------------------------------------------
| Unique Fields
|--------------------------------------------------------------------------
*/

const uniqueFields = async ({
  repository,
  data,
  fields,
  id,
}: UniqueFieldsParams) => {
  for (const field of fields) {
    if (data[field] === undefined) {
      continue;
    }

    const method = repository[`findBy${capitalize(field)}`];

    if (typeof method !== "function") {
      throw new Error(
        `Repository method find${capitalize(field)}() not found.`,
      );
    }

    const record = await method(data[field]);

    if (!record) {
      continue;
    }

    if (id && record.id.toString() === id) {
      continue;
    }

    throw new Conflict(`${capitalize(field)} already exists`, {
      [field]: record[field],
    });
  }
};

/*
|--------------------------------------------------------------------------
| Exists
|--------------------------------------------------------------------------
*/
const isExists = async ({
  repository,
  id,
  message,
  condition,
  query,
  include,
  error = true,
}: IsExistsParams) => {
  const record = await repository.findById({
    id,
    condition,
    query,
    include,
  });

  if (!record && error) {
    throw new NotFound(message);
  }

  return record ?? null;
};

const updateGeneratedField = ({
  data,
  current,
  source,
  target,
  generate,
}: UpdateGeneratedFieldType) => {
  if (data[source] !== undefined && data[source] !== current[source]) {
    data[target] = generate(data[source]);
  }

  return data;
};

export {
  actionBy,
  transformFields,
  uniqueFields,
  isExists,
  updateGeneratedField,
};
