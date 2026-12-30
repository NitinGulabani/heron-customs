import type { ApproverGroup, DeclarationStatus, Prisma, Priority } from "@/generated/prisma/client";
import { readInvoice } from "@/lib/invoice";
import { multiply } from "@/lib/invoice/decimal";
import {
  ApprovalRule,
  AuditLog,
  Declaration,
  ExchangeRate,
  Importer,
  Port,
  ReviewAssignment,
} from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { OrganisationRepository } from "@/repositories/organisation";
import type { Changes } from "@/services/audit";
import { putFile } from "@/storage";
import { addDays, addHours, dueSoon, findShipments, firstAfter, lastBefore, toDay } from "./dates";
import { demoInvoices, InvoiceKey, invoicePdf } from "./invoices";

type Person = { id: number; name: string };
type People = { admin: Person; brokers: Person[]; declarant: Person };

type DemoCase = {
  invoice: InvoiceKey;
  status: DeclarationStatus;
  // Where the deadline is. For lodged ones: whether they were lodged in time.
  timing: "LATER" | "DUE_SOON" | "PASSED" | "ON_TIME" | "LATE";
  daysAgo?: number; // how long ago the deadline of a lodged one was
  approvals?: number; // given so far, only for a declaration in review
  comment?: string; // why it was returned or rejected
  holdReason?: string;
};

// Never change the order: a declaration is known by its place in this list.
// Add new ones at the end.
const cases: DemoCase[] = [
  { invoice: "furniture", status: "RECEIVED", timing: "LATER" },
  { invoice: "coffee", status: "RECEIVED", timing: "DUE_SOON" },
  { invoice: "monitors", status: "RECEIVED", timing: "PASSED" },
  { invoice: "coffee", status: "IN_REVIEW", timing: "LATER" },
  { invoice: "wine", status: "IN_REVIEW", timing: "DUE_SOON", approvals: 1 },
  { invoice: "pumps", status: "IN_REVIEW", timing: "PASSED" },
  {
    invoice: "furniture",
    status: "RETURNED",
    timing: "LATER",
    comment: "Is the first line solid teak or veneer? The code depends on it.",
  },
  {
    invoice: "monitors",
    status: "REJECTED",
    timing: "PASSED",
    comment: "This invoice was already declared under another number",
  },
  { invoice: "embargoed", status: "REJECTED", timing: "LATER" }, // by the rule
  { invoice: "furniture", status: "APPROVED", timing: "DUE_SOON" },
  { invoice: "pumps", status: "APPROVED", timing: "PASSED" },
  { invoice: "shirts", status: "APPROVED", timing: "LATER" },
  { invoice: "coffee", status: "LODGED", timing: "ON_TIME", daysAgo: 5 },
  { invoice: "monitors", status: "LODGED", timing: "LATE", daysAgo: 6 },
  {
    invoice: "wine",
    status: "HELD",
    timing: "ON_TIME",
    daysAgo: 7,
    holdReason: "Customs wants to see the certificate of origin",
  },
  {
    invoice: "pumps",
    status: "HELD",
    timing: "LATE",
    daysAgo: 8,
    holdReason: "Selected for a physical inspection",
  },
  { invoice: "shirts", status: "CLEARED", timing: "ON_TIME", daysAgo: 12 },
  {
    invoice: "monitors",
    status: "CLEARED",
    timing: "LATE",
    daysAgo: 35,
    holdReason: "The serial numbers had to be checked",
  },
];

const ruleNames: Partial<Record<InvoiceKey, string>> = {
  wine: "High value",
  shirts: "Bangladeshi apparel over the limit",
  pumps: "Machinery or heavy shipment",
  monitors: "Machinery or heavy shipment",
  embargoed: "Embargoed origin",
};

type SeedParams = { organisationId: number; people: People; now?: Date };

type Context = Awaited<ReturnType<typeof findContext>> & Required<SeedParams>;

const findContext = async (organisationId: number, now: Date) => {
  const { baseCurrency, lodgementLeadDays } =
    await OrganisationRepository.findSettings(organisationId);
  const order = { where: { organisationId }, orderBy: { id: "asc" as const } };
  const ports = await Port.findMany(order);

  return {
    baseCurrency,
    ports,
    importers: await Importer.findMany({ ...order, select: { id: true } }),
    rules: await ApprovalRule.findMany(order),
    shipmentsOf: (some: typeof ports) => findShipments(some, lodgementLeadDays, now),
  };
};

// When everything happened. Nothing is in the future.
const planDates = ({ timing, daysAgo = 0 }: DemoCase, index: number, context: Context) => {
  const { ports, shipmentsOf, now } = context;
  const own = shipmentsOf([ports[index % ports.length]]);

  if (timing === "ON_TIME" || timing === "LATE") {
    const shipment = lastBefore(own, addDays(now, -daysAgo));
    const lodgedAt = addHours(shipment.deadlineAt, timing === "LATE" ? 20 : -6);
    return { ...shipment, lodgedAt, receivedAt: addDays(lodgedAt, -3) };
  }

  const shipment =
    timing === "DUE_SOON"
      ? dueSoon(shipmentsOf(ports), now)
      : timing === "PASSED"
        ? lastBefore(own, addHours(now, -1))
        : firstAfter(own, addDays(now, 7));

  return { ...shipment, lodgedAt: null, receivedAt: addDays(now, timing === "PASSED" ? -6 : -2) };
};

const findRate = async (organisationId: number, currency: string, date: Date, base: string) => {
  if (currency === base) return "1";

  const month = date.toISOString().slice(0, 7);
  const saved = await ExchangeRate.findUnique({
    where: { organisationId_currency_month: { organisationId, currency, month } },
  });
  if (!saved) throw new Error(`The demo data needs a ${currency} rate for ${month}`);
  return saved.rate.toFixed();
};

type Entry = Omit<Prisma.AuditLogCreateManyInput, "organisationId" | "entityId" | "declarationId">;
type Review = Omit<Prisma.ReviewAssignmentCreateManyInput, "organisationId" | "declarationId">;

const seedDeclaration = async (demo: DemoCase, index: number, context: Context) => {
  const { organisationId, people, baseCurrency, importers, rules } = context;
  const { admin, brokers, declarant } = people;
  const { status, comment, holdReason } = demo;
  const number = String(index + 1).padStart(2, "0");
  const externalReference = `DEMO-${number}`;
  const isSeeded = () =>
    Declaration.findFirst({ where: { organisationId, externalReference }, select: { id: true } });

  if (await isSeeded()) return false;

  const { portId, arrivalDate, deadlineAt, lodgedAt, receivedAt } = planDates(demo, index, context);
  const importerId = importers[index % importers.length].id;
  const invoice = demoInvoices[demo.invoice];
  const invoiceDate = toDay(addDays(receivedAt, -4));
  const pdf = invoicePdf({
    invoice,
    number: `${invoice.prefix}-${organisationId}${number}`,
    date: invoiceDate.toISOString().slice(0, 10),
  });

  // Read like any upload, so the values and confidence match the document
  const { values, confidence, lines } = await readInvoice(pdf);
  const { currency, totalValue } = values;
  if (!currency || !totalValue) throw new Error(`Demo invoice ${number} could not be read`);

  const fileName = `${invoice.prefix.toLowerCase()}-invoice-${number}.pdf`;
  // The same key every time, so a seed that stopped halfway leaves no extra file
  const fileKey = `${organisationId}/invoices/demo-${number}.pdf`;

  const isSubmitted = status !== "RECEIVED";
  const entries: Entry[] = [];
  const reviews: Review[] = [];
  const data: Prisma.DeclarationUncheckedUpdateInput = {};
  let version = 1;
  let at = receivedAt;

  const record = (person: Person | null, action: string, changes: Changes) => {
    entries.push({ entityType: "DECLARATION", action, changes, userId: person?.id, createdAt: at });
    if (action !== "created") version += 1;
  };
  const wait = (hours: number) => {
    at = addHours(at, hours);
  };

  record(declarant, "created", {
    fileName: [null, fileName],
    importerId: [null, importerId],
    portId: [null, portId],
    arrivalDate: [null, arrivalDate.toISOString().slice(0, 10)],
  });
  wait(0.02);
  record(null, "invoice_read", {
    ...Object.fromEntries(Object.entries(values).map(([field, value]) => [field, [null, value]])),
    lines: [null, lines.length],
  });
  wait(3);
  const confirmedAt = at;

  if (isSubmitted) {
    version += 1; // confirming the goods lines
    wait(1);

    const rule = rules.find(({ name }) => name === ruleNames[demo.invoice]);
    const isRejectedByRule = rule?.outcome === "AUTO_REJECT";
    const exchangeRate = await findRate(organisationId, currency, invoiceDate, baseCurrency);
    const baseValue = multiply(totalValue, exchangeRate, 2);
    const group: ApproverGroup = rule?.approverGroup ?? "ALL_BROKERS";
    const priority: Priority = rule?.priority ?? "NORMAL";
    const required = rule?.requiredApprovals ?? 1;
    const approvers = isRejectedByRule ? [] : group === "ALL_ADMINS" ? [admin] : brokers;
    const nextStatus = isRejectedByRule ? "REJECTED" : "IN_REVIEW";

    Object.assign(data, {
      submittedById: declarant.id,
      submittedAt: at,
      baseCurrency,
      exchangeRate,
      baseValue,
      ruleId: rule?.id ?? null,
      ruleName: rule?.name ?? null,
      requiredApprovals: isRejectedByRule ? null : required,
      approverGroup: isRejectedByRule ? null : group,
      priority: isRejectedByRule ? null : priority,
      rejectReason: isRejectedByRule ? rule.rejectReason : null,
      reviewRound: 1,
    } satisfies Prisma.DeclarationUncheckedUpdateInput);

    record(declarant, isRejectedByRule ? "auto_rejected" : "submitted", {
      status: ["RECEIVED", nextStatus],
      exchangeRate: [null, exchangeRate],
      baseValue: [null, baseValue],
      ruleName: [null, rule?.name ?? null],
      ...(isRejectedByRule
        ? { comment: [null, rule.rejectReason] }
        : {
            requiredApprovals: [null, required],
            priority: [null, priority],
            approvers: [null, approvers.map(({ name }) => name)],
          }),
    });

    const decided = (decision: "APPROVED" | "RETURNED" | "REJECTED", count: number) => {
      approvers.forEach(({ id: userId }, position) => {
        const isDecided = position < count;
        reviews.push({
          userId,
          round: 1,
          decision: isDecided ? decision : "PENDING",
          comment: isDecided && decision !== "APPROVED" ? comment : null,
          decidedAt: isDecided ? addHours(at, position + 1) : null,
        });
      });
    };

    if (isRejectedByRule) {
      // Nobody was asked
    } else if (status === "RETURNED" || status === "REJECTED") {
      decided(status, 1);
      wait(1);
      record(approvers[0], status.toLowerCase(), {
        status: ["IN_REVIEW", status],
        comment: [null, comment ?? null],
      });
      if (status === "REJECTED") data.rejectReason = comment;
    } else {
      const count = status === "IN_REVIEW" ? (demo.approvals ?? 0) : required;
      decided("APPROVED", count);
      approvers.slice(0, count).forEach((approver, position) => {
        wait(1);
        record(approver, "approved", {
          approvals: [position, position + 1],
          ...(position + 1 === required ? { status: ["IN_REVIEW", "APPROVED"] } : {}),
        });
      });
    }
  }

  if (lodgedAt) {
    const lodgementNumber = `DEMO-LRN-${number}`;
    at = lodgedAt;
    Object.assign(data, { lodgementNumber, lodgedAt });
    record(admin, "lodged", {
      status: ["APPROVED", "LODGED"],
      lodgementNumber: [null, lodgementNumber],
    });

    if (holdReason) {
      wait(24);
      Object.assign(data, { holdReason, heldAt: at });
      record(admin, "held", { status: ["LODGED", "HELD"], holdReason: [null, holdReason] });
    }

    if (status === "CLEARED") {
      wait(24);
      const clearanceReference = `DEMO-CLR-${number}`;
      Object.assign(data, { clearanceReference, clearedAt: at });
      record(admin, "cleared", {
        status: [holdReason ? "HELD" : "LODGED", "CLEARED"],
        clearanceReference: [null, clearanceReference],
      });
    }
  }

  await putFile(fileKey, pdf, "application/pdf");

  return transaction(async () => {
    // Two seeds at the same time must not add it twice
    await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "update" });
    if (await isSeeded()) return false;

    const { id: declarationId } = await Declaration.create({
      data: {
        ...values,
        organisationId,
        importerId,
        portId,
        arrivalDate,
        deadlineAt,
        externalReference,
        fileKey,
        fileName,
        invoiceDate,
        confidence,
        readingStatus: "DONE",
        editedFields: isSubmitted ? ["lines"] : undefined,
        createdAt: receivedAt,
      },
      select: { id: true },
    });

    // Added one step later, because the line ids are needed for the history
    const { lines: saved } = await Declaration.update({
      where: { id: declarationId },
      data: {
        ...data,
        status,
        version,
        lines: {
          create: lines.map((line, position) => ({
            ...line,
            position: position + 1,
            confirmed: isSubmitted,
          })),
        },
      },
      select: { lines: { select: { id: true } } },
    });

    await ReviewAssignment.createMany({
      data: reviews.map((review) => ({ ...review, organisationId, declarationId })),
    });
    await AuditLog.createMany({
      data: [
        ...entries.map((entry) => ({ ...entry, entityId: declarationId })),
        ...(isSubmitted ? saved : []).map(({ id }) => ({
          entityType: "GOODS_LINE" as const,
          entityId: id,
          action: "updated",
          changes: { confirmed: [false, true] },
          userId: declarant.id,
          createdAt: confirmedAt,
        })),
      ].map((entry) => ({ ...entry, organisationId, declarationId })),
    });

    return true;
  }, { timeout: 30_000 }); // the default of 5 seconds is short for a busy machine
};

// Safe to run again: it only adds what is missing. Returns how many it added.
const seedDeclarations = async ({ organisationId, people, now = new Date() }: SeedParams) => {
  const context = { organisationId, people, now, ...(await findContext(organisationId, now)) };

  let added = 0;
  for (const [index, demo] of cases.entries()) {
    if (await seedDeclaration(demo, index, context)) added += 1;
  }
  return added;
};

export { seedDeclarations };
