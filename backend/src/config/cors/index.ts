import { CorsOptions } from "cors";
import { CLIENT_URL } from "../env";

const corsOptions: CorsOptions = {
  origin: CLIENT_URL || true,

  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Client-Type",
    "X-Device-Os",
    "X-Device-Browser",
    "X-Device-Browser-Version",
  ],

  credentials: true,

  optionsSuccessStatus: 200,
};

export { corsOptions };
