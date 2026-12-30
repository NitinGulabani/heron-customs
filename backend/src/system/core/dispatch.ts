import { Request, Response } from "express";
import { resolve } from "./resolve";
import { handleError } from "../errors";
import { RequestContext } from "@/types/system";
import { validate } from "./validate";
import { Platform } from "@/enums/system";
import { convertToObject } from "./convert";
import { NODE_ENV } from "@/config/env";

const dispatch = async (req: Request, res: Response) => {
  try {
    const { modules } = await import("@/config/api/modules");

    const {
      handler,
      middlewares,
      validator,
      params,
      moduleKey,
      endpointKey,
      tenant,
      permission,
      ignorePermission,
    } = await resolve(req, modules);

    const platform =
      ((
        req.headers["x-client-type"] as string | undefined
      )?.toLowerCase() as Platform) ?? Platform.WEB;

    const context: RequestContext = {
      res,
      req,
      data: (req.body ?? {}) as Record<string, unknown>,
      query: req.query as Record<string, unknown>,
      params: {},
      user: null,
      platform,
      permission,
      moduleKey,
      ignorePermission,
    };

    for (const middleware of middlewares) {
      await middleware(context);
    }

    if (validator?.body) {
      context.data = validate(validator.body, context.data);
    }

    if (validator?.query) {
      context.query = validate(
        validator.query,
        convertToObject(context.query as Record<string, unknown>),
      );
    }

    if (validator?.params) {
      const requestParams: Record<string, string> = params ?? {};
      context.params = validate(
        validator.params,
        convertToObject(requestParams),
      );
    }

    if (tenant) {
      const organisationId = context.user?.organisationId ?? null;

      if (Array.isArray(context.data)) {
        context.data = {
          items: context.data.map((item) => ({
            ...(item as Record<string, unknown>),
            organisationId,
          })),
          organisationId,
        };
      } else {
        context.data = {
          ...context.data,
          organisationId,
        };
      }

      context.query = {
        ...context.query,
        organisationId,
      };
    }

    const result = await handler(context);

    // A large file, which the controller has already sent
    if (res.headersSent) return;

    const responseData = result?.response ?? result;

    if (context.tokens) {
      responseData.tokens = context.tokens;
    }

    return res.status(result?.status ?? 200).send(responseData);
  } catch (error) {
    if (NODE_ENV !== "production") {
      console.log("error", error);
    }
    const result = handleError(error);
    // Too late for an error message. Cutting the connection shows the browser
    // that the file is not complete.
    if (res.headersSent) return res.destroy();
    return res.status(result.status).send(result);
  }
};

export { dispatch };
