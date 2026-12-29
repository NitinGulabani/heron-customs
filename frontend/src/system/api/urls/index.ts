import {
  API_URL,
  ENVIRONMENT,
  ICONIFY_URL,
  STAGING_API_URL,
} from "@/config/env";
const urls: Record<string, any> = {
  base: ENVIRONMENT === "staging" ? STAGING_API_URL : API_URL,
  integrate: {
    iconify: ICONIFY_URL,
  },
};

export { urls };
