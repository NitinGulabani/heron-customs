import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useLive } from "@/stores/live";
import { useUser } from "@/stores/user";
import { connectLive } from "@/system/live";
import { ViewerType } from "@/types/live";

/** Changes often come together, and one refresh shows them all. */
const COLLECT_FOR = 400;

const isDetailOf = (queryKey: readonly unknown[], ids: Set<number>) => {
  const [endpoint, params] = queryKey;
  if (endpoint !== "declaration.detail" || !params || typeof params !== "object") return false;
  return "id" in params && ids.has(Number(params.id));
};

/** One connection for all pages of a signed-in user. */
const useLiveUpdates = () => {
  const queryClient = useQueryClient();
  const userId = useUser(({ user }) => user?.id);

  useEffect(() => {
    if (!userId) return;

    let timer: number | undefined;
    let isEverything = false;
    const changed = new Set<number>();

    const refresh = () => {
      timer = undefined;
      const ids = new Set(changed);
      const all = isEverything;
      changed.clear();
      isEverything = false;

      // Only what is on the screen is read again now
      queryClient.invalidateQueries({ queryKey: ["declaration.list"] });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          all ? queryKey[0] === "declaration.detail" : isDetailOf(queryKey, ids),
      });
    };

    const connection = connectLive((message) => {
      if (message.type === "viewers") {
        const { viewing, setViewers } = useLive.getState();
        if (message.declarationId === viewing) setViewers(message.viewers);
        return;
      }

      if (message.type === "changed") changed.add(message.declarationId);
      // Something may have changed while there was no connection
      else isEverything = true;
      timer ??= window.setTimeout(refresh, COLLECT_FOR);
    });

    connection.view(useLive.getState().viewing);
    const unsubscribe = useLive.subscribe(({ viewing }, previous) => {
      if (viewing !== previous.viewing) connection.view(viewing);
    });

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
      connection.close();
    };
  }, [userId, queryClient]);
};

/** Shows this user as a viewer, and returns the other ones. */
const useViewers = (declarationId: number | null): ViewerType[] => {
  const userId = useUser(({ user }) => user?.id);
  const { viewers, setViewing } = useLive();

  useEffect(() => {
    setViewing(declarationId);
    return () => setViewing(null);
  }, [declarationId, setViewing]);

  return viewers.filter(({ id }) => id !== userId);
};

export { useLiveUpdates, useViewers };
