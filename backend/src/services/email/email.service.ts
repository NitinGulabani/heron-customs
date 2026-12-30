import logger from "@/config/log";
import { sendMail } from "@/mail";
import { Email } from "@/models";
import { queueEmail } from "@/queue";

// One try a minute, so an email server can be down for about an hour
const MAX_ATTEMPTS = 60;
const SWEEP_SIZE = 500;

type NewEmail = {
  organisationId: number;
  declarationId: number;
  recipient: string;
  subject: string;
  body: string;
};

// Call inside the same transaction as the change, so that an email is never
// lost and never sent for a change that was undone
const create = async (emails: NewEmail[]) => {
  const ids: number[] = [];
  for (const { subject, ...email } of emails) {
    const { id } = await Email.create({
      data: { ...email, subject: subject.slice(0, 255) },
      select: { id: true },
    });
    ids.push(id);
  }
  return ids;
};

// Call after the transaction. The worker finds the emails later if this fails.
const queue = async (ids: number[]) => {
  try {
    for (const id of ids) await queueEmail(id);
  } catch (error) {
    logger.error("Could not queue emails", error);
  }
};

const send = async (id: number) => {
  const email = await Email.findUnique({ where: { id } });
  if (!email || email.status !== "PENDING") return;

  try {
    await sendMail({ to: email.recipient, subject: email.subject, text: email.body });
  } catch (error) {
    const attempts = email.attempts + 1;
    await Email.update({
      where: { id },
      data: {
        attempts,
        status: attempts >= MAX_ATTEMPTS ? "FAILED" : "PENDING",
        lastError: error instanceof Error ? error.message : String(error),
      },
    });
    throw error;
  }

  await Email.update({
    where: { id },
    data: {
      attempts: email.attempts + 1,
      status: "DONE",
      lastError: null,
      sentAt: new Date(),
    },
  });
};

// Finds emails whose job was never queued or did not succeed yet
const queueUnsent = async () => {
  const unsent = await Email.findMany({
    where: { status: "PENDING" },
    select: { id: true },
    orderBy: { id: "asc" },
    take: SWEEP_SIZE,
  });

  for (const { id } of unsent) await queueEmail(id);

  return unsent.length;
};

const EmailService = { create, queue, send, queueUnsent };

export default EmailService;
