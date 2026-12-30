import { calculateDeadline } from "@/lib/datetime";
import { DeclarationRepository } from "@/repositories/declaration";
import { OrganisationRepository } from "@/repositories/organisation";
import { Port } from "@/models";
import type { AuditActor } from "@/services/audit";

// Recalculating can touch every unlodged declaration in an organisation
const TRANSACTION_OPTIONS = { timeout: 50_000 };

// Call in a transaction that has already locked the organisation or port
const recalculate = async (actor: AuditActor, portId?: number) => {
  const { organisationId } = actor;
  const { lodgementLeadDays } = await OrganisationRepository.findSettings(organisationId);
  const ports = await Port.findMany({ where: { organisationId, id: portId } });
  const groups = await DeclarationRepository.findDeadlineGroups(organisationId, portId);
  const portById = new Map(ports.map((port) => [port.id, port]));

  for (const group of groups) {
    const port = portById.get(group.portId);
    if (!port) continue;

    await DeclarationRepository.updateDeadlines({
      organisationId,
      userId: actor.id,
      portId: group.portId,
      arrivalDate: group.arrivalDate,
      deadlineAt: calculateDeadline({
        arrivalDate: group.arrivalDate,
        timezone: port.timezone,
        cutOffTime: port.cutOffTime,
        leadDays: lodgementLeadDays,
      }),
    });
  }
};

const DeadlineService = { recalculate, TRANSACTION_OPTIONS };

export default DeadlineService;
