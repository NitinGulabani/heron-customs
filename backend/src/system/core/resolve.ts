import { Request } from "express";
import { schemas } from "../import/validation";
import { MethodNotAllowed, NotFound } from "@/exceptions/http.exception";

import { middlewares } from "../import/middleware";

const MODULE_CACHE = new Map<string, any>();
const SCHEMA_CACHE = new Map<string, any>();

type Loader<T = any> = T | (() => Promise<T>);

const resolveModule = async (cacheKey: string, module: Loader) => {
  if (MODULE_CACHE.has(cacheKey)) {
    return MODULE_CACHE.get(cacheKey);
  }
  let resolved;

  if (typeof module === "function") {
    const imported = await module();

    resolved =
      imported?.default ?? Object.values(imported ?? {})[0] ?? imported;
  } else {
    resolved = module;
  }

  MODULE_CACHE.set(cacheKey, resolved);

  return resolved;
};

const resolveSchema = async (schemaPath: string) => {
  if (SCHEMA_CACHE.has(schemaPath)) {
    return SCHEMA_CACHE.get(schemaPath);
  }

  const [moduleName, schemaName] = schemaPath.split(".");

  if (!moduleName || !schemaName) {
    throw new Error(`Invalid schema reference '${schemaPath}'`);
  }

  const loader = schemas[moduleName as keyof typeof schemas];

  if (!loader) {
    throw new NotFound(`Schema module '${moduleName}' not found`);
  }

  const imported: any = await loader();

  const schema = imported?.[schemaName];

  if (!schema) {
    throw new NotFound(`Schema '${schemaPath}' not found`);
  }

  SCHEMA_CACHE.set(schemaPath, schema);

  return schema;
};

const resolveValidator = async (validator: any) => {
  if (!validator) return null;

  const result: Record<string, any> = {};

  for (const [key, value] of Object.entries(validator)) {
    if (typeof value === "string") {
      result[key] = await resolveSchema(value);
    } else {
      result[key] = value;
    }
  }

  return result;
};

const resolveMiddlewares = async (middlewareKeys?: string | string[]) => {
  if (!middlewareKeys) {
    return [];
  }

  const keys = Array.isArray(middlewareKeys)
    ? middlewareKeys
    : [middlewareKeys];

  const resolved = [];

  for (const key of keys) {
    const loader = middlewares[key as keyof typeof middlewares];

    if (!loader) {
      throw new NotFound(`Middleware '${key}' not found`);
    }

    const imported: any = await loader();

    const middlewareFn = imported?.default ?? Object.values(imported ?? {})[0];

    if (!middlewareFn) {
      throw new Error(`Middleware '${key}' could not be resolved`);
    }

    resolved.push(middlewareFn);
  }

  return resolved;
};

const matchRoute = (pattern: string, path: string) => {
  const patternParts = pattern.split("/");
  const pathParts = path.split("/");

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params: Record<string, string> = {};

  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i];
    const pathPart = pathParts[i];

    if (patternPart.startsWith(":")) {
      params[patternPart.slice(1)] = pathPart;
      continue;
    }

    if (patternPart !== pathPart) {
      return null;
    }
  }

  return params;
};

type ModuleNode = {
  endpoints?: Loader;
  controller?: Loader;
  middleware?: string | string[];
  tenant?: boolean;
  ignorePermission?: boolean;
  root?: ModuleNode;
};

// Without this, /api/declarations/middleware would find the setting with that name
const findModule = (parent: object, segment: string): ModuleNode | null => {
  const found: unknown = Object.entries(parent).find(([name]) => name === segment)?.[1];
  return found && typeof found === "object" && !Array.isArray(found) ? found : null;
};

const resolve = async (req: Request, modules: Record<string, any>) => {
  const method = req.method.toLowerCase();

  const segments = req.path.replace(/^\/+/, "").split("/").filter(Boolean);

  if (!segments.length) {
    throw new Error("Invalid route");
  }

  const moduleName: string = segments[0];

  let currentModule = findModule(modules, moduleName);

  if (!currentModule) {
    throw new NotFound(`Module '${moduleName}' not found`);
  }

  let index = 1;

  while (index < segments.length) {
    const nested = findModule(currentModule, segments[index]);
    if (!nested) break;
    currentModule = nested;
    index++;
  }

  if (currentModule.root && !currentModule.endpoints) {
    currentModule = currentModule.root;
  }

  if (!currentModule.endpoints) {
    throw new NotFound(`Module '${segments.join("/")}' not found`);
  }

  const modulePath = segments.slice(0, index).join(".");

  const endpoints = await resolveModule(
    `${modulePath}:endpoints`,
    currentModule.endpoints,
  );

  const controllers = await resolveModule(
    `${modulePath}:controllers`,
    currentModule.controller,
  );

  const routePath = segments.slice(index).join("/");

  let endpointKey: string | null = null;
  let endpoint: any = null;
  let pathExists = false;
  let endpointParams;

  for (const [key, config] of Object.entries(endpoints) as any) {
    const params = matchRoute(config.path, routePath);

    if (params) {
      pathExists = true;

      if (config.method?.toLowerCase() === method) {
        endpointKey = key;
        endpoint = config;
        endpointParams = params;
        break;
      }
    }
  }

  if (!endpoint) {
    if (pathExists) {
      throw new MethodNotAllowed(
        `Method '${method.toUpperCase()}' is not allowed for '${routePath}'`,
      );
    }

    throw new NotFound(`Endpoint '${routePath}' not found`);
  }

  if (!endpointKey || !endpoint) {
    throw new NotFound(
      `Endpoint '${method.toUpperCase()} ${routePath}' not found`,
    );
  }

  const handler = controllers?.[endpointKey];

  if (!handler) {
    throw new NotFound(`Controller '${endpointKey}' not found`);
  }

  const validator = await resolveValidator(endpoint.validator);

  const moduleMiddleware = await resolveMiddlewares(currentModule.middleware);

  const endpointMiddleware = await resolveMiddlewares(endpoint.middleware);

  // Endpoint has higher priority than module.
  const tenant = endpoint.tenant ?? currentModule.tenant ?? false;

  const moduleKey: string = moduleName;
  const permission = endpoint.permission;
  const ignorePermission =
    endpoint.ignorePermission ?? currentModule.ignorePermission ?? false;
  return {
    moduleKey,
    permission,
    endpointKey,
    handler,
    validator,
    params: endpointParams,
    ignorePermission,
    tenant,
    middlewares: [...moduleMiddleware, ...endpointMiddleware],
  };
};
export { resolve };
