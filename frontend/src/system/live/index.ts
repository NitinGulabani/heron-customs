import { getAccessToken } from "@/storage/auth";
import { request } from "@/system/api";
import { LiveMessage } from "@/types/live";

const SIGN_IN_AGAIN = 4401;
const FIRST_WAIT = 1000;
const LONGEST_WAIT = 30_000;

type LiveConnection = {
  /** Tells the others which declaration is on this page, or null for none. */
  view: (declarationId: number | null) => void;
  close: () => void;
};

/** Stays connected until it is closed. Every new connection starts with "ready". */
const connectLive = (onMessage: (message: LiveMessage) => void): LiveConnection => {
  let socket: WebSocket | null = null;
  let timer: number | undefined;
  let wait = FIRST_WAIT;
  let viewing: number | null = null;
  let isReady = false;
  let isClosed = false;

  const sendView = () => {
    if (isReady) socket?.send(JSON.stringify({ type: "view", declarationId: viewing }));
  };

  const retry = () => {
    if (isClosed) return;
    // Not all at the same moment, when the server restarts
    timer = window.setTimeout(open, wait * (0.5 + Math.random() / 2));
    wait = Math.min(wait * 2, LONGEST_WAIT);
  };

  const open = async () => {
    const token = await getAccessToken().catch(() => null);
    if (isClosed) return;
    if (!token) return retry();

    const { protocol, host } = window.location;
    const current = new WebSocket(`${protocol === "https:" ? "wss" : "ws"}://${host}/api/live`);
    socket = current;

    // Not in the URL, because URLs end up in logs
    current.onopen = () => current.send(JSON.stringify({ type: "auth", token }));

    current.onmessage = ({ data }) => {
      if (isClosed) return;
      const message: LiveMessage = JSON.parse(data);
      if (message.type === "ready") {
        isReady = true;
        wait = FIRST_WAIT;
        if (viewing !== null) sendView();
      }
      onMessage(message);
    };

    current.onclose = async ({ code }) => {
      isReady = false;
      if (isClosed) return;
      // Any request renews an old token. If that fails, the pages show it.
      if (code === SIGN_IN_AGAIN) await request({ endpoint: "auth.me" }).catch(() => null);
      retry();
    };
  };

  // The browser can keep a page that was left, with its connection open, for the
  // Back button. The user would still count as viewing. Coming back connects again.
  const leave = () => socket?.close();
  window.addEventListener("pagehide", leave);

  open();

  return {
    view: (declarationId) => {
      viewing = declarationId;
      sendView();
    },
    close: () => {
      isClosed = true;
      window.removeEventListener("pagehide", leave);
      window.clearTimeout(timer);
      socket?.close();
    },
  };
};

export { connectLive };
export type { LiveConnection };
