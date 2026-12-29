import { UploadContext } from "@/ui/upload";

import { useApiMutation } from "../api";

import type { SignatureResponse, UploadResponse } from "./type";

const useUpload = () => {
  const { mutateAsync } = useApiMutation({
    successMessage: false,
  });

  const signature = async (context: UploadContext) => {
    return mutateAsync({
      endpoint: "upload.signature",
      data: {
        purpose: context.target,
        files: context.files.map((file) => file.name),
        count: context.files.length,
      },
    });
  };

  const upload = async (context: SignatureResponse) => {
    const { data, files } = context;

    await Promise.all(
      data.map(async (signature, index) => {
        const file = files[index];

        await mutateAsync({
          url: signature.url,
          method: "put",
          data: file,
          credentials: false,
          config: {
            headers: {
              "Content-Type": file.type,
            },
          },
        });
      }),
    );

    return data.map(({ id, token }) => ({
      id,
      token,
    }));
  };

  const status = async (context: UploadResponse) => {
    return mutateAsync({
      endpoint: "upload.status",
      data: context,
    });
  };

  const remove = async (context: UploadContext) => {
    return mutateAsync({
      endpoint: "upload.remove",
      data: context,
    });
  };

  return {
    signature,
    upload,
    status,
    remove,
  };
};

export { useUpload };
