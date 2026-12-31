import { Declaration } from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { publishLive } from "@/services/live";
import { WebhookDeliveryService } from "@/services/webhook";
import { findBrokersWhoSee } from "./visibility";

const readState = async (id: number, organisationId: number) => {
  const saved = await Declaration.findFirst({
    where: { id, organisationId },
    select: { status: true, version: true },
  });
  return saved && { ...saved, brokerIds: await findBrokersWhoSee(id) };
};

// Runs the change while nobody else can change the declaration, or the
// rules and settings that it depends on. Every change of a saved declaration
// goes through here, whether a user, a partner or the worker makes it, so this
// is also where webhooks and open pages hear about it.
const changeDeclaration = async <T>(
  id: number,
  organisationId: number,
  change: () => Promise<T>,
  { portId }: { portId?: number } = {},
): Promise<T> => {
  const { result, deliveryIds, brokerIds } = await transaction(
    async () => {
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "share" });
      // For a new deadline. A change of the port also locks it before its declarations.
      if (portId) await lockRow({ table: "ports", id: portId, organisationId, mode: "share" });
      await lockRow({ table: "declarations", id, organisationId, mode: "update" });

      const before = await readState(id, organisationId);
      const result = await change();
      const after = await readState(id, organisationId);

      if (!before || !after || before.version === after.version) {
        return { result, deliveryIds: [], brokerIds: null };
      }

      const deliveryIds =
        before.status === after.status
          ? []
          : await WebhookDeliveryService.create({
              organisationId,
              declarationId: id,
              from: before.status,
              to: after.status,
            });
      // Someone who can no longer see it must hear that too
      const brokerIds = [...new Set([...before.brokerIds, ...after.brokerIds])];

      return { result, deliveryIds, brokerIds };
    },
    { timeout: 30_000 },
  );

  await WebhookDeliveryService.queue(deliveryIds);
  if (brokerIds) {
    await publishLive({ type: "changed", organisationId, declarationId: id, brokerIds });
  }

  return result;
};

export { changeDeclaration };
