import { prisma } from "@/config/database";

import model from "./model";

export const Organisation = model(prisma.organisation, "organisation");
export const User = model(prisma.user, "user");
export const Session = model(prisma.session, "session");
export const Importer = model(prisma.importer, "importer");
export const Port = model(prisma.port, "port");
export const ExchangeRate = model(prisma.exchangeRate, "exchangeRate");
export const ApprovalRule = model(prisma.approvalRule, "approvalRule");
export const Declaration = model(prisma.declaration, "declaration");
export const GoodsLine = model(prisma.goodsLine, "goodsLine");
export const ReviewAssignment = model(prisma.reviewAssignment, "reviewAssignment");
export const ApiKey = model(prisma.apiKey, "apiKey");
export const Webhook = model(prisma.webhook, "webhook");
export const WebhookDelivery = model(prisma.webhookDelivery, "webhookDelivery");
export const Export = model(prisma.export, "export");
export const Email = model(prisma.email, "email");
export const AuditLog = model(prisma.auditLog, "auditLog");
