type ResourceActions = {
  list?: boolean;
  search?: boolean;
  detail?: boolean;
  create?: boolean;
  update?: boolean;
  status?: boolean;
  remove?: boolean;
  restore?: boolean;
  import?: boolean;
  export?: boolean;
  action?: boolean;
};

type ResourceConfig = {
  middleware?: string | string[];
  actions?: ResourceActions;
  schema?: string;
};

export type { ResourceActions, ResourceConfig };
