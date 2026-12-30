import { requireUser } from "@/lib/helper/user.helper";
import { Conflict, NotFound } from "@/exceptions";
import portMessages from "@/messages/port";
import { isUniqueError, lockRow, transaction } from "@/providers/database";
import { PortRepository } from "@/repositories/port";
import { CreatePortDto, UpdatePortDto } from "@/schemas/port";
import { DeadlineService } from "@/services/declaration";
import { publishLive } from "@/services/live";
import { BaseType, ListType } from "@/types/api/service";

const portRepo = PortRepository;

const nameTaken = (error: unknown) => {
  return isUniqueError(error)
    ? new Conflict(portMessages.exists, { name: portMessages.exists })
    : error;
};

const create = async ({ data, user }: BaseType & { data: CreatePortDto }) => {
  const { organisationId } = requireUser(user);

  try {
    return await portRepo.create({
      data: {
        organisationId,
        name: data.name,
        timezone: data.timezone,
        cutOffTime: data.cutOffTime,
        isActive: data.isActive,
      },
    });
  } catch (error) {
    throw nameTaken(error);
  }
};

const list = async ({ query = {}, user }: ListType) => {
  const { organisationId } = requireUser(user);

  return portRepo.find({ condition: { organisationId }, query });
};

const options = async ({ user }: BaseType) => {
  return portRepo.findOptions(requireUser(user).organisationId);
};

const detail = async ({ id, user }: BaseType & { id: number }) => {
  const { organisationId } = requireUser(user);
  const port = await portRepo.findById({ id, condition: { organisationId } });

  if (!port) {
    throw new NotFound(portMessages.notFound);
  }

  return port;
};

const update = async ({
  id,
  data,
  user,
}: BaseType & { id: number; data: UpdatePortDto }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  let hasNewDeadlines = false;

  try {
    const saved = await transaction(async () => {
      await lockRow({
        table: "organisations",
        id: organisationId,
        organisationId,
        mode: "share",
      });
      await lockRow({ table: "ports", id, organisationId, mode: "update" });

      const current = await portRepo.findById({ id, condition: { organisationId } });

      if (!current) {
        throw new NotFound(portMessages.notFound);
      }

      const port = await portRepo.update({
        id,
        condition: { organisationId },
        data: {
          name: data.name,
          timezone: data.timezone,
          cutOffTime: data.cutOffTime,
          isActive: data.isActive,
        },
      });

      if (
        port.timezone !== current.timezone ||
        port.cutOffTime !== current.cutOffTime
      ) {
        await DeadlineService.recalculate(actor, id);
        hasNewDeadlines = true;
      }

      return port;
    }, DeadlineService.TRANSACTION_OPTIONS);

    if (hasNewDeadlines) await publishLive({ type: "refresh", organisationId });

    return saved;
  } catch (error) {
    throw nameTaken(error);
  }
};

const PortService = { create, list, options, detail, update };

export default PortService;
