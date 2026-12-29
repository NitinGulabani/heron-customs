type ActionByParams = {
  action: string;
  data: Record<string, unknown>;
  userId: string;
};

type TransformFieldsParams = {
  data: Record<string, any>;
  transformers: Record<string, (value: any) => any>;
};

type UniqueFieldsParams = {
  repository: Record<string, any>;
  data: Record<string, any>;
  fields: string[];
  id?: string;
};

type IsExistsParams = {
  repository: {
    findById: (params: { id: number; condition?: object; query?: object; include: any }) => Promise<any>;
  };

  id: number;
  message: string;
  condition?: object;
  query?: object;
  include?: object;
  error?: boolean;
};

type UpdateGeneratedFieldType = {
  data: Record<string, any>;
  current: Record<string, any>;
  source: string;
  target: string;
  generate: (value: string) => string;
};

export type { ActionByParams, TransformFieldsParams, UniqueFieldsParams, IsExistsParams, UpdateGeneratedFieldType };
