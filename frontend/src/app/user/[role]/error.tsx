import { useRouteError } from "react-router-dom";

import { Empty } from "@/ui/error/empty";

const ErrorPage = () => {
  const error = useRouteError();
  const message =
    error instanceof Error ? error.message : "Something went wrong";

  return <Empty icon="error" message={message} />;
};

export default ErrorPage;
