import { createHmac } from "node:crypto";

// The time is signed too, so that a partner can refuse an old message that
// someone sends again
const signPayload = (secret: string, body: string, now = new Date()) => {
  const timestamp = Math.floor(now.getTime() / 1000);
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
};

export { signPayload };
