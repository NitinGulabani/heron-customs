import { getRedis } from "@/redis";

type Viewer = { id: number; name: string };

// Each open page renews its entry. The entries of an API container that
// stopped without a goodbye run out by themselves.
const VIEWER_TTL = 75_000;

const keyOf = (declarationId: number) => `viewers:${declarationId}`;

// One entry for each open page, because a person can have several
const entryOf = (connectionId: string, { id, name }: Viewer) =>
  JSON.stringify({ connectionId, id, name });

const add = async (declarationId: number, connectionId: string, viewer: Viewer) => {
  await getRedis()
    .multi()
    .zadd(keyOf(declarationId), Date.now() + VIEWER_TTL, entryOf(connectionId, viewer))
    .pexpire(keyOf(declarationId), VIEWER_TTL)
    .exec();
};

const remove = async (declarationId: number, connectionId: string, viewer: Viewer) => {
  await getRedis().zrem(keyOf(declarationId), entryOf(connectionId, viewer));
};

const list = async (declarationId: number): Promise<Viewer[]> => {
  const entries = await getRedis().zrangebyscore(keyOf(declarationId), Date.now(), "+inf");
  const people = new Map<number, string>();
  for (const entry of entries) {
    const { id, name }: Viewer = JSON.parse(entry);
    people.set(id, name);
  }
  return [...people]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id);
};

const LiveViewers = { add, remove, list };

export default LiveViewers;
export type { Viewer };
