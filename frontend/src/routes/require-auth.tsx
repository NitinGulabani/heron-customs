import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { getAccessToken } from "@/storage/auth";
import { Loader } from "@/ui";

const RequireAuth = ({ children }: { children?: React.ReactNode }) => {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;

    getAccessToken().then((token) => {
      if (!active) {
        return;
      }

      setAuthenticated(Boolean(token));
      setReady(true);
    });

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return <Loader />;
  }

  if (!authenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return children ?? <Outlet />;
};

export { RequireAuth };
