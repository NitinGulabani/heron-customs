import type { Priority, Role } from "@/generated/prisma/client";
import { config } from "@/config";
import emailMessages, { DeclarationInfo } from "@/messages/email";
import { EmailService } from "@/services/email";

type Subject = {
  id: number;
  organisationId: number;
  invoiceNumber: string | null;
  importer: { name: string };
};

type Recipient = { email: string; role: Role; isActive?: boolean };

const infoFor = (declaration: Subject, { role }: Recipient): DeclarationInfo => ({
  id: declaration.id,
  importer: declaration.importer.name,
  invoiceNumber: declaration.invoiceNumber,
  link: `${config.clientUrl}/user/${role.toLowerCase()}/declarations/view/${declaration.id}`,
});

type Message = { subject: string; body: string };

// Everyone gets their own email, so nobody sees another person's address
const write = async (
  declaration: Subject,
  recipients: Recipient[],
  message: (info: DeclarationInfo) => Message,
) => {
  return EmailService.create(
    recipients
      .filter(({ isActive }) => isActive !== false)
      .map((recipient) => ({
        organisationId: declaration.organisationId,
        declarationId: declaration.id,
        recipient: recipient.email,
        ...message(infoFor(declaration, recipient)),
      })),
  );
};

const priorityName = (priority: Priority) => priority[0] + priority.slice(1).toLowerCase();

const askForApproval = (declaration: Subject, approvers: Recipient[], priority: Priority) => {
  return write(declaration, approvers, (info) =>
    emailMessages.approvalNeeded({ ...info, priority: priorityName(priority) }),
  );
};

const tellReturned = (
  declaration: Subject,
  submitter: Recipient | null,
  details: { by: string; comment: string },
) => {
  return write(declaration, submitter ? [submitter] : [], (info) =>
    emailMessages.returned({ ...info, ...details }),
  );
};

const tellRejected = (
  declaration: Subject,
  submitter: Recipient | null,
  details: { by: string; reason: string },
) => {
  return write(declaration, submitter ? [submitter] : [], (info) =>
    emailMessages.rejected({ ...info, ...details }),
  );
};

const tellHeld = (
  declaration: Subject,
  admins: Recipient[],
  details: { by: string; reason: string },
) => {
  return write(declaration, admins, (info) => emailMessages.held({ ...info, ...details }));
};

export { askForApproval, tellHeld, tellRejected, tellReturned };
