import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import { Redis } from "ioredis";
import { WebSocket, WebSocketServer } from "ws";
import { z } from "zod";
import { config } from "@/config";
import logger from "@/config/log";
import { SessionExpired, Unauthorized } from "@/exceptions";
import { authenticate } from "@/services/auth/authenticate";
import { canSee } from "@/services/declaration/visibility";
import { AuthUser } from "@/types/auth";
import { LIVE_CHANNEL, LiveEvent, publishLive } from "./events";
import LiveViewers, { Viewer } from "./viewers";

const LIVE_PATH = "/api/live";
const SIGN_IN_AGAIN = 4401; // tells the page to renew its token
const AUTH_TIMEOUT = 10_000;
const CHECK_INTERVAL = 25_000; // less than the 60 seconds after which nginx closes a quiet connection
const MAX_WAITING = 20;

const messageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("auth"), token: z.string() }),
  z.object({ type: z.literal("view"), declarationId: z.number().int().min(1).nullable() }),
]);

type Client = {
  id: string;
  socket: WebSocket;
  token: string;
  user: AuthUser | null; // null until the page has sent its token
  wanted: number | null; // the declaration on the page
  viewing: { declarationId: number; viewer: Viewer } | null; // what others are told
  shown: string; // the last list of viewers that was sent
  isAlive: boolean;
  waiting: number;
  last: Promise<void>;
};

type LiveMessage =
  | { type: "ready" }
  | { type: "refresh" }
  | { type: "changed"; declarationId: number }
  | { type: "viewers"; declarationId: number; viewers: Viewer[] };

// Keeps the open pages of one copy of the API up to date. Pages only get ids,
// and read the values through the API, which checks what they may see.
const startLive = (server: Server) => {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
  const clients = new Set<Client>();

  const send = ({ socket }: Client, message: LiveMessage) => {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  };

  // One at a time for each page, so that a late answer never undoes a newer step
  const enqueue = (client: Client, step: () => Promise<void>) => {
    client.waiting += 1;
    client.last = client.last
      .then(step)
      .catch((error) => {
        logger.error("Live update failed", error);
      })
      .finally(() => {
        client.waiting -= 1;
      });
    return client.last;
  };

  const leave = async (client: Client) => {
    if (!client.viewing) return;
    const { declarationId, viewer } = client.viewing;
    client.viewing = null;
    client.shown = "";
    await LiveViewers.remove(declarationId, client.id, viewer);
    await publishLive({ type: "viewers", declarationId });
  };

  // Joins, renews or leaves, depending on what the user may see now
  const updateViewing = async (client: Client) => {
    const { user, wanted, socket } = client;
    const isOpen = socket.readyState === WebSocket.OPEN;
    const isAllowed = isOpen && user && wanted !== null && (await canSee(user, wanted));

    if (!isAllowed) return leave(client);
    if (client.viewing?.declarationId !== wanted) await leave(client);

    const isNew = client.viewing === null;
    client.viewing ??= { declarationId: wanted, viewer: { id: user.id, name: user.name } };
    await LiveViewers.add(wanted, client.id, client.viewing.viewer);
    if (isNew) await publishLive({ type: "viewers", declarationId: wanted });
  };

  const showViewers = async (declarationId: number) => {
    const watching = [...clients].filter(({ viewing }) => viewing?.declarationId === declarationId);
    if (!watching.length) return;

    const viewers = await LiveViewers.list(declarationId);
    const shown = JSON.stringify(viewers);
    for (const client of watching) {
      // They can have left while the list was read
      if (client.shown === shown || client.viewing?.declarationId !== declarationId) continue;
      client.shown = shown;
      send(client, { type: "viewers", declarationId, viewers });
    }
  };

  // Also run regularly: the session can end, and the role can change
  const checkSession = async (client: Client) => {
    try {
      client.user = (await authenticate(client.token)).user;
      return true;
    } catch (error) {
      if (error instanceof Unauthorized || error instanceof SessionExpired) {
        client.user = null;
        client.socket.close(SIGN_IN_AGAIN, "Sign in again");
        return false;
      }
      throw error;
    }
  };

  const onMessage = async (client: Client, text: string) => {
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    const { data } = messageSchema.safeParse(json);

    if (!client.user) {
      if (data?.type !== "auth") return client.socket.close(SIGN_IN_AGAIN, "Send your token first");
      client.token = data.token;
      try {
        if (await checkSession(client)) send(client, { type: "ready" });
      } catch (error) {
        client.socket.close(1011, "Try again later");
        throw error;
      }
      return;
    }

    if (data?.type !== "view") return;
    client.wanted = data.declarationId;
    await updateViewing(client);
  };

  sockets.on("connection", (socket) => {
    const client: Client = {
      id: randomUUID(),
      socket,
      token: "",
      user: null,
      wanted: null,
      viewing: null,
      shown: "",
      isAlive: true,
      waiting: 0,
      last: Promise.resolve(),
    };
    clients.add(client);

    const authTimer = setTimeout(() => {
      if (!client.user) socket.close(SIGN_IN_AGAIN, "Send your token first");
    }, AUTH_TIMEOUT);

    socket.on("message", (content) => {
      if (client.waiting >= MAX_WAITING) return socket.terminate();
      enqueue(client, () => onMessage(client, content.toString()));
    });
    socket.on("pong", () => {
      client.isAlive = true;
    });
    socket.on("error", (error) => logger.warn(`Live connection failed: ${error.message}`));
    socket.on("close", () => {
      clearTimeout(authTimer);
      clients.delete(client);
      enqueue(client, () => leave(client));
    });
  });

  server.on("upgrade", (req, socket, head) => {
    if (req.url?.split("?")[0] !== LIVE_PATH) return socket.destroy();
    sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit("connection", ws, req));
  });

  const mayHear = (user: AuthUser, { organisationId, brokerIds }: LiveEvent & { type: "changed" }) =>
    user.organisationId === organisationId && (user.role !== "BROKER" || brokerIds.includes(user.id));

  const onEvent = async (event: LiveEvent) => {
    if (event.type === "viewers") return showViewers(event.declarationId);

    if (event.type === "sessions") {
      for (const client of clients) {
        // Asked in the queue, because a page can still be signing in
        enqueue(client, async () => {
          if (client.user?.id === event.userId) await checkSession(client);
        });
      }
      return;
    }

    for (const client of clients) {
      const { user } = client;
      if (!user || user.organisationId !== event.organisationId) continue;

      if (event.type === "refresh") {
        send(client, { type: "refresh" });
      } else if (mayHear(user, event)) {
        send(client, { type: "changed", declarationId: event.declarationId });
        // A Broker can lose sight of it, or get it back
        if (user.role === "BROKER" && client.wanted === event.declarationId) {
          enqueue(client, () => updateViewing(client));
        }
      }
    }
  };

  // Waiting for messages needs a connection of its own
  const subscriber = new Redis(config.redisUrl, {
    maxRetriesPerRequest: null,
    autoResubscribe: false,
  });
  let wasConnected = false;

  subscriber.on("error", (error) => logger.error("Live connection to Redis failed", error));
  subscriber.on("ready", async () => {
    try {
      await subscriber.subscribe(LIVE_CHANNEL);
    } catch (error) {
      return logger.error("Could not wait for live updates", error);
    }
    // What happened while Redis was away is unknown, so every page reads again
    if (wasConnected) {
      for (const client of clients) if (client.user) send(client, { type: "refresh" });
    }
    wasConnected = true;
  });
  subscriber.on("message", (_channel, text) => {
    onEvent(JSON.parse(text)).catch((error) => logger.error("Live update failed", error));
  });

  const check = async () => {
    const steps = [...clients].map((client) => {
      if (!client.isAlive) {
        client.socket.terminate();
        return;
      }
      client.isAlive = false;
      client.socket.ping();
      if (!client.user) return;
      return enqueue(client, async () => {
        if (await checkSession(client)) await updateViewing(client);
      });
    });
    await Promise.all(steps);

    // Finds viewers whose API container is gone
    const open = new Set([...clients].flatMap(({ viewing }) => viewing?.declarationId ?? []));
    for (const declarationId of open) await showViewers(declarationId);
  };
  const timer = setInterval(() => {
    check().catch((error) => logger.error("Live check failed", error));
  }, CHECK_INTERVAL);

  const stop = async () => {
    clearInterval(timer);
    subscriber.disconnect();
    // Pages connect again, to a copy of the API that is still running
    await Promise.all(
      [...clients].map((client) => {
        client.socket.close(1001, "Restarting");
        return enqueue(client, () => leave(client));
      }),
    );
    for (const { socket } of clients) socket.terminate();
    sockets.close();
  };

  return { check, stop };
};

export { LIVE_PATH, startLive };
