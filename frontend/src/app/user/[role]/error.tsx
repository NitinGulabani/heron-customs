"use client";

import { Empty } from "@/ui/error/empty";

const ErrorPage = ({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  return (
    <Empty icon="error" message={error.message || "Something went wrong"} />
  );
};

export default ErrorPage;
