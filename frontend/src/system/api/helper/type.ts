type BuildApiUrlParams = {
  code?: string;
  params?: Record<string, string | number> | null;
  urlConfig?: Record<string, unknown>;
  modules: Record<string, unknown>;
};

type BuildApiUrlSuccess = {
  url: string;
  method: string;
  authenticate: boolean;
  isExternal: boolean;
};

type BuildApiUrlError = {
  error: {
    message: string;
  };
};

type BuildApiUrlResult = BuildApiUrlSuccess | BuildApiUrlError;

type EndpointDefinition = {
  path?: string;
  method?: string;
  authenticate?: boolean;
};

export type {
  BuildApiUrlParams,
  BuildApiUrlSuccess,
  BuildApiUrlError,
  BuildApiUrlResult,
  EndpointDefinition,
};
