import multer, { MulterError } from "multer";
import { BadRequest, PayloadTooLarge } from "@/exceptions";
import { RequestContext } from "@/types/system";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 10, fieldSize: 1024 },
  defParamCharset: "utf8",
}).single("file");

const invoiceUpload = async (context: RequestContext) => {
  const { req, res } = context;

  await new Promise<void>((resolve, reject) => {
    upload(req, res, (error: unknown) => {
      if (!error) return resolve();

      if (error instanceof MulterError && error.code === "LIMIT_FILE_SIZE") {
        return reject(new PayloadTooLarge("The invoice cannot be larger than 10 MB"));
      }

      reject(new BadRequest("The upload could not be read"));
    });
  });

  context.data = { ...(req.body ?? {}) };
};

export default invoiceUpload;
