import { BuildApiUrlParams, BuildApiUrlResult, EndpointDefinition } from "./type";

const isEndpointTree = (value: unknown): value is Record<string, EndpointDefinition> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).some((item) => {
    return Boolean(item && typeof item === "object" && "path" in item && "method" in item);
  });
};

const resolveEndpoint = async (moduleConfig: Record<string, unknown>, moduleKey: string) => {
  const endpointLoader = moduleConfig.endpoints;

  if (typeof endpointLoader !== "function") {
    throw new Error("Invalid endpoint loader");
  }

  const importedModule = (await endpointLoader()) as Record<string, unknown>;
  const candidates = [importedModule[moduleKey], importedModule.default, ...Object.values(importedModule)];
  const endpointTree = candidates.find(isEndpointTree);

  if (!endpointTree) {
    throw new Error(`Endpoint module '${moduleKey}' could not be resolved`);
  }

  return endpointTree;
};

const buildApiUrl = async ({
  code = "",
  params = null,
  urlConfig = {},
  modules,
}: BuildApiUrlParams): Promise<BuildApiUrlResult> => {
  try {
    const segments = code.split(".");

    if (segments.length < 2) {
      throw new Error(`Invalid endpoint code '${code}'`);
    }

    const [moduleKey, ...keys] = segments;

    let currentModule = modules[moduleKey] as Record<string, unknown> | undefined;

    if (!currentModule) {
      throw new Error(`Module '${moduleKey}' not found`);
    }

    const path: string[] = [];

    if (currentModule.prefix && !currentModule.integrate) {
      path.push(String(currentModule.prefix));
    }

    let endpointStartIndex = -1;

    for (let index = 0; index < keys.length; index += 1) {
      if (currentModule?.endpoints) {
        endpointStartIndex = index;
        break;
      }

      currentModule = currentModule[keys[index]] as typeof currentModule;

      if (!currentModule) {
        throw new Error(`Path '${code}' not found`);
      }

      if (currentModule.prefix) {
        path.push(String(currentModule.prefix));
      }
    }

    if (!currentModule?.endpoints) {
      throw new Error(`No endpoint loader found for '${code}'`);
    }

    const endpointTree = await resolveEndpoint(currentModule, moduleKey);
    const endpointSegments = keys.slice(endpointStartIndex);

    let current: unknown = endpointTree;

    for (const segment of endpointSegments) {
      if (!current || typeof current !== "object") {
        throw new Error(`Endpoint '${code}' not found`);
      }

      current = (current as Record<string, unknown>)[segment];
    }

    const endpoint = current as EndpointDefinition | undefined;

    if (!endpoint || endpoint.path === undefined || endpoint.method === undefined) {
      throw new Error(`Invalid endpoint definition for '${code}'`);
    }

    if (endpoint.path) {
      path.push(endpoint.path);
    }

    const integrate = currentModule.integrate ? String(currentModule.integrate) : undefined;
    const integrateUrls = urlConfig.integrate as Record<string, string> | undefined;
    const baseUrl = integrate ? integrateUrls?.[integrate] : (urlConfig.base as string | undefined);

    let url = `${baseUrl}/${path.filter(Boolean).join("/")}`;

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url = url.replace(`:${key}`, encodeURIComponent(String(value)));
      }
    }

    return {
      url,
      method: endpoint.method,
      authenticate: endpoint.authenticate ?? Boolean(currentModule.authenticate),
      isExternal: Boolean(currentModule.integrate),
    };
  } catch (err) {
    if (err instanceof Error) {
      return {
        error: {
          message: err.message,
        },
      };
    }

    return {
      error: {
        message: "Something Wrong while generating API url",
      },
    };
  }
};

export { buildApiUrl };
