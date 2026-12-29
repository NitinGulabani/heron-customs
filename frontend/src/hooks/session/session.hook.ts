
import { useEffect, useState } from "react";

import { getAccessToken } from "@/storage/auth";
import { useUser } from "@/stores/user";

import { useApi, useApiEffect } from "../api";

/*
|--------------------------------------------------------------------------
| Session
|--------------------------------------------------------------------------
| For public pages: tells if the visitor is already signed in. The access
| token lives in IndexedDB, so it is checked after mount and, when present,
| the current user is loaded once into the user store.
*/

const useSession = () => {
  const { user, setUser } = useUser();
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    getAccessToken().then((token) => {
      if (active) {
        setHasToken(Boolean(token));
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const query = useApi({
    endpoint: "auth.me",
    enabled: hasToken === true && !user,
  });

  useApiEffect(query, {
    onSuccess: (data) => {
      if (data) {
        setUser(data);
      }
    },
  });

  return {
    user,
    role: typeof user?.role === "string" ? user.role : undefined,
    isLoggedIn: Boolean(user),
    isChecking:
      hasToken === null || (hasToken === true && !user && query.isLoading),
  };
};

export { useSession };
