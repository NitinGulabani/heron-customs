import { ResponseParams } from "./type";

const response = ({ message, data, error, errors, status = 200, cookies, headers, isSend, total, page, limit, tokens }: ResponseParams) => {
  const res: any = {
    message,
    status,
    data,
  };

  if (error !== undefined) {
    res.error = error;
  }

  if (errors !== undefined) {
    res.errors = errors;
  }

  if (tokens !== undefined) {
    res.tokens = tokens;
  }

  if (total !== undefined && page !== undefined && limit !== undefined) {
    res.meta = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  return {
    response: res,
    cookies,
    status,
    headers,
    isSend,
  };
};

const error = (message: string, status: number) => ({
  error: {
    message,
    status,
  },
});

export { response, error };
