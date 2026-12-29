import { SafeResult } from "./type";

const safe = <T>(callback: () => T, fallback: SafeResult<T> = null): SafeResult<T> => {
  try {
    return callback();
  } catch {
    return fallback;
  }
};

export { safe };
