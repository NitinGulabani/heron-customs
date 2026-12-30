import type { DeclarationStatus, Prisma } from "@/generated/prisma/client";
import { matchesRule } from "@/lib/approval";
import { calculateDeadline } from "@/lib/datetime";
import { readInvoice } from "@/lib/invoice";
import { multiply } from "@/lib/invoice/decimal";
import { Declaration, ExchangeRate, GoodsLine, Importer, Port } from "@/models";
import { lockRow, transaction } from "@/providers/database";
import { ApprovalRuleRepository } from "@/repositories/approval-rule";
import { OrganisationRepository } from "@/repositories/organisation";
import { conditionsSchema } from "@/schemas/approval-rule";
import type { Changes } from "@/services/audit";
import { findEligibleApprovers } from "@/services/declaration/approvers";
import { putFile } from "@/storage";
import { bulkInsert, Table } from "./bulk-insert";
import { addDays, addHours, toDay } from "./dates";
import { demoInvoices, InvoiceKey, invoicePdf, scaleInvoice } from "./invoices";

const DAYS = 730; // received over the last two years
const RECENT_DAYS = 30; // most of the open declarations are this new
const PERIOD_DAYS = 28; // one invoice of each kind for every four weeks
const BATCH_SIZE = 500; // small, because Docker may have little memory
const UPLOADS_AT_ONCE = 10;

type Weights<T extends string> = [value: T, weight: number][];

const INVOICE_WEIGHTS: Weights<InvoiceKey> = [
  ["furniture", 20],
  ["coffee", 20],
  ["monitors", 18],
  ["pumps", 15],
  ["shirts", 15],
  ["wine", 10],
  ["embargoed", 2],
];

const RECENT_WEIGHTS: Weights<DeclarationStatus> = [
  ["RECEIVED", 22],
  ["IN_REVIEW", 22],
  ["RETURNED", 8],
  ["REJECTED", 5],
  ["APPROVED", 13],
  ["LODGED", 12],
  ["HELD", 6],
  ["CLEARED", 12],
];

const OLDER_WEIGHTS: Weights<DeclarationStatus> = [
  ["RECEIVED", 0.5],
  ["IN_REVIEW", 0.5],
  ["RETURNED", 0.5],
  ["REJECTED", 5],
  ["APPROVED", 0.5],
  ["LODGED", 2],
  ["HELD", 1],
  ["CLEARED", 90],
];

const HOLD_REASONS = [
  "Selected for a physical inspection",
  "Customs wants to see the certificate of origin",
  "The declared value has to be checked",
];

const QUESTIONS = [
  "Please check the tariff code of the first line",
  "The net weight looks too low for this quantity",
  "Which contract does this invoice belong to?",
];

// The same numbers every time, so that a load that was stopped can continue
const createRandom = (seed: number) => {
  let state = (seed + 1) * 0x9e3779b1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T>(items: T[], random: () => number) => items[Math.floor(random() * items.length)];

const pickWeighted = <T extends string>(weights: Weights<T>, random: () => number): T => {
  let left = random() * weights.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [value, weight] of weights) {
    left -= weight;
    if (left < 0) return value;
  }
  return weights[0][0];
};

type Person = { id: number; name: string };

const PERIOD = addDays(new Date(0), PERIOD_DAYS).getTime();
const periodOf = (date: Date) => Math.floor(date.getTime() / PERIOD);

type Reading = Awaited<ReturnType<typeof readInvoice>>;

type InvoiceParams = {
  organisationId: number;
  period: number;
  key: InvoiceKey;
  readings: Map<string, Promise<Reading>>;
};

const prepareInvoice = async ({ organisationId, period, key, readings }: InvoiceParams) => {
  const day = new Date(period * PERIOD);
  const date = day.toISOString().slice(0, 10);
  const size = (period % 3) + 1;
  const invoice = scaleInvoice(demoInvoices[key], size);
  const name = `load-${date}-${key}`;
  const invoiceNumber = `${invoice.prefix}-${date.replace(/-/g, "")}`;
  const pdf = invoicePdf({ invoice, number: invoiceNumber, date });

  // Read like any upload, so the values and confidence match the document. Only
  // the number and date differ between periods, so each size is read once:
  // reading keeps Node busy, and for long enough the database would time out.
  const kind = `${key} ${size}`;
  const reading = readings.get(kind) ?? readInvoice(pdf);
  readings.set(kind, reading);
  const { values, confidence, lines } = await reading;
  const { currency, totalValue, grossWeightKg, originCountry } = values;
  if (!currency || !totalValue || !grossWeightKg || !originCountry) {
    throw new Error(`The invoice ${name} could not be read`);
  }

  const fileKey = `${organisationId}/invoices/${name}.pdf`;
  await putFile(fileKey, pdf, "application/pdf");

  return {
    fileKey,
    fileName: `${name}.pdf`,
    day,
    month: date.slice(0, 7),
    values: { ...values, invoiceNumber, invoiceDate: date, currency, totalValue, grossWeightKg, originCountry },
    confidence,
    lines,
  };
};

type LoadInvoice = Awaited<ReturnType<typeof prepareInvoice>>;

// One invoice of each kind per period. Declarations share them, because
// 200,000 separate files would take longer to store than everything else.
const prepareInvoices = async (organisationId: number, start: Date, end: Date) => {
  const kinds = Object.keys(demoInvoices) as InvoiceKey[];
  const tasks: [period: number, key: InvoiceKey][] = [];
  for (let period = periodOf(start); period <= periodOf(end); period += 1) {
    kinds.forEach((key) => tasks.push([period, key]));
  }

  const readings: InvoiceParams["readings"] = new Map();
  const invoices = new Map<string, LoadInvoice>();
  for (let index = 0; index < tasks.length; index += UPLOADS_AT_ONCE) {
    await Promise.all(
      tasks.slice(index, index + UPLOADS_AT_ONCE).map(async ([period, key]) => {
        invoices.set(`${period} ${key}`, await prepareInvoice({ organisationId, period, key, readings }));
      }),
    );
  }
  return invoices;
};

// Saved rates are used as they are. Months without one get the latest rate.
const prepareRates = async (organisationId: number, base: string, invoices: LoadInvoice[]) => {
  const where = { organisationId };
  const saved = await ExchangeRate.findMany({ where, orderBy: { month: "asc" } });
  const latest = new Map(saved.map(({ currency, rate }) => [currency, rate]));
  const needed = new Set(
    invoices.map(({ values, month }) => `${values.currency} ${month}`).filter((key) => !key.startsWith(base)),
  );

  await ExchangeRate.createMany({
    data: [...needed].map((key) => {
      const [currency, month] = key.split(" ");
      const rate = latest.get(currency);
      if (!rate) throw new Error(`Add a ${currency} exchange rate first`);
      return { organisationId, currency, month, rate };
    }),
    skipDuplicates: true,
  });

  const rates = await ExchangeRate.findMany({ where });
  return new Map(rates.map(({ currency, month, rate }) => [`${currency} ${month}`, rate.toFixed()]));
};

const prepareRules = async (organisationId: number, declarant: Person) => {
  const rules = await ApprovalRuleRepository.find(organisationId, { isActive: true });
  const approversOf = (rule?: (typeof rules)[number]) => {
    const userIds = rule?.approverUserIds;
    return findEligibleApprovers({
      organisationId,
      group: rule?.approverGroup ?? "ALL_BROKERS",
      userIds: Array.isArray(userIds) ? userIds.filter((id) => typeof id === "number") : undefined,
      excludedIds: [declarant.id],
    });
  };

  return {
    rules: await Promise.all(
      rules.map(async (rule) => ({
        ...rule,
        conditions: conditionsSchema.parse(rule.conditions),
        approvers: await approversOf(rule),
      })),
    ),
    brokers: await approversOf(),
  };
};

type People = { admin: Person; declarant: Person };

type PrepareParams = { organisationId: number; people: People; now: Date; progress: number };

// `progress` is the part that an earlier load finished, from 0 to 1
const prepare = async ({ organisationId, people, now, progress }: PrepareParams) => {
  const { admin, declarant } = people;
  const start = addDays(now, -DAYS);
  const { baseCurrency, lodgementLeadDays } =
    await OrganisationRepository.findSettings(organisationId);
  const order = { where: { organisationId }, orderBy: { id: "asc" as const } };
  const ports = await Port.findMany({ ...order, where: { organisationId, isActive: true } });
  const importers = await Importer.findMany({ ...order, select: { id: true } });
  if (!ports.length || !importers.length) throw new Error("Run the seed first");

  const firstDate = addDays(start, Math.floor(DAYS * progress) - 5);
  const invoices = await prepareInvoices(organisationId, firstDate, addDays(now, -4));
  const rates = await prepareRates(organisationId, baseCurrency, [...invoices.values()]);
  const deadlines = new Map<string, Date>();

  return {
    organisationId,
    admin,
    declarant,
    now,
    start,
    baseCurrency,
    ports,
    importers,
    invoices,
    rates,
    ...(await prepareRules(organisationId, declarant)),
    deadlineFor: (port: (typeof ports)[number], arrivalDate: Date) => {
      const key = `${port.id} ${arrivalDate.getTime()}`;
      const known = deadlines.get(key);
      if (known) return known;
      const deadline = calculateDeadline({ ...port, arrivalDate, leadDays: lodgementLeadDays });
      deadlines.set(key, deadline);
      return deadline;
    },
  };
};

type Context = Awaited<ReturnType<typeof prepare>>;

const declarations: Table<Prisma.DeclarationCreateManyInput> = {
  name: "declarations",
  columns: {
    organisationId: ["organisation_id", "number"],
    importerId: ["importer_id", "number"],
    portId: ["port_id", "number"],
    status: ["status", "text"],
    version: ["version", "number"],
    arrivalDate: ["arrival_date", "date"],
    externalReference: ["external_reference", "text"],
    fileKey: ["file_key", "text"],
    fileName: ["file_name", "text"],
    readingStatus: ["reading_status", "text"],
    exporterName: ["exporter_name", "text"],
    invoiceNumber: ["invoice_number", "text"],
    invoiceDate: ["invoice_date", "date"],
    currency: ["currency", "text"],
    totalValue: ["total_value", "text"],
    grossWeightKg: ["gross_weight_kg", "text"],
    grossWeightUnit: ["gross_weight_unit", "text"],
    originCountry: ["origin_country", "text"],
    category: ["category", "text"],
    confidence: ["confidence", "json"],
    editedFields: ["edited_fields", "json"],
    submittedById: ["submitted_by_id", "number"],
    submittedAt: ["submitted_at", "date"],
    baseCurrency: ["base_currency", "text"],
    exchangeRate: ["exchange_rate", "text"],
    baseValue: ["base_value", "text"],
    ruleId: ["rule_id", "number"],
    ruleName: ["rule_name", "text"],
    requiredApprovals: ["required_approvals", "number"],
    approverGroup: ["approver_group", "text"],
    priority: ["priority", "text"],
    reviewRound: ["review_round", "number"],
    rejectReason: ["reject_reason", "text"],
    deadlineAt: ["deadline_at", "date"],
    lodgementNumber: ["lodgement_number", "text"],
    lodgedAt: ["lodged_at", "date"],
    heldAt: ["held_at", "date"],
    holdReason: ["hold_reason", "text"],
    clearanceReference: ["clearance_reference", "text"],
    clearedAt: ["cleared_at", "date"],
    createdAt: ["created_at", "date"],
    updatedAt: ["updated_at", "date"],
  },
};

const goodsLines: Table<Prisma.GoodsLineCreateManyInput> = {
  name: "goods_lines",
  columns: {
    organisationId: ["organisation_id", "number"],
    declarationId: ["declaration_id", "number"],
    position: ["position", "number"],
    description: ["description", "text"],
    hsCode: ["hs_code", "text"],
    quantity: ["quantity", "text"],
    netWeightKg: ["net_weight_kg", "text"],
    confirmed: ["confirmed", "number"],
    confidence: ["confidence", "json"],
  },
};

const reviewAssignments: Table<Prisma.ReviewAssignmentCreateManyInput> = {
  name: "review_assignments",
  columns: {
    organisationId: ["organisation_id", "number"],
    declarationId: ["declaration_id", "number"],
    userId: ["user_id", "number"],
    round: ["round", "number"],
    decision: ["decision", "text"],
    comment: ["comment", "text"],
    decidedAt: ["decided_at", "date"],
  },
};

const auditLogs: Table<Prisma.AuditLogCreateManyInput> = {
  name: "audit_logs",
  columns: {
    organisationId: ["organisation_id", "number"],
    entityType: ["entity_type", "text"],
    entityId: ["entity_id", "number"],
    declarationId: ["declaration_id", "number"],
    action: ["action", "text"],
    changes: ["changes", "json"],
    userId: ["user_id", "number"],
    createdAt: ["created_at", "date"],
  },
};

type Unlinked<T> = Omit<T, "organisationId" | "declarationId" | "entityId">;

// One declaration with everything that happened to it. Steps that would be in
// the future are left out, so its state is always the last step that happened.
const plan = (index: number, total: number, context: Context) => {
  const { organisationId, now, start, admin, declarant, baseCurrency, rules } = context;
  const random = createRandom(index);
  const between = (from: number, to: number) => from + random() * (to - from);

  // In order, so newer declarations have higher ids, as in real use
  const receivedAt = new Date(
    start.getTime() + ((index + random()) / total) * (now.getTime() - start.getTime() - 60_000),
  );
  const isRecent = receivedAt > addDays(now, -RECENT_DAYS);
  const target = pickWeighted(isRecent ? RECENT_WEIGHTS : OLDER_WEIGHTS, random);

  const invoice = context.invoices.get(
    `${periodOf(addDays(receivedAt, -4))} ${pickWeighted(INVOICE_WEIGHTS, random)}`,
  );
  if (!invoice) throw new Error(`There is no invoice for declaration ${index + 1}`);
  const { values, lines } = invoice;

  const importerId = pick(context.importers, random).id;
  const port = pick(context.ports, random);
  const arrivalDate = toDay(addDays(receivedAt, Math.floor(between(6, 26))));
  const deadlineAt = context.deadlineFor(port, arrivalDate);

  const number = String(index + 1).padStart(6, "0");
  const entries: Unlinked<Prisma.AuditLogCreateManyInput>[] = [];
  const reviews: Unlinked<Prisma.ReviewAssignmentCreateManyInput>[] = [];
  const data = {
    organisationId,
    importerId,
    portId: port.id,
    arrivalDate,
    deadlineAt,
    externalReference: `LOAD-${number}`,
    fileKey: invoice.fileKey,
    fileName: invoice.fileName,
    ...values,
    invoiceDate: invoice.day,
    confidence: invoice.confidence,
    readingStatus: "DONE",
    status: "RECEIVED",
    version: 1,
    reviewRound: 0,
    createdAt: receivedAt,
    updatedAt: receivedAt,
  } satisfies Prisma.DeclarationCreateManyInput as Prisma.DeclarationCreateManyInput;

  let at = receivedAt;
  let confirmedAt: Date | null = null;

  // False when the step is still in the future
  const step = (time: Date, person: Person | null, action: string, changes: Changes) => {
    if (time > now) return false;
    at = time;
    entries.push({ entityType: "DECLARATION", action, changes, userId: person?.id, createdAt: at });
    if (action !== "created") data.version = (data.version ?? 1) + 1;
    data.updatedAt = at;
    return true;
  };
  const done = () => ({ data, lines, reviews, entries, confirmedAt });

  step(receivedAt, declarant, "created", {
    fileName: [null, invoice.fileName],
    importerId: [null, importerId],
    portId: [null, port.id],
    arrivalDate: [null, arrivalDate.toISOString().slice(0, 10)],
  });
  step(addHours(receivedAt, 0.01), null, "invoice_read", {
    ...Object.fromEntries(Object.entries(values).map(([field, value]) => [field, [null, value]])),
    lines: [null, lines.length],
  });
  if (target === "RECEIVED") return done();

  const exchangeRate =
    values.currency === baseCurrency ? "1" : context.rates.get(`${values.currency} ${invoice.month}`);
  if (!exchangeRate) throw new Error(`There is no ${values.currency} rate for ${invoice.month}`);
  const baseValue = multiply(values.totalValue, exchangeRate, 2);
  const facts = {
    baseValue,
    grossWeightKg: values.grossWeightKg,
    originCountry: values.originCountry,
    importerId,
    hsCodes: lines.flatMap(({ hsCode }) => hsCode ?? []),
  };
  const rule = rules.find((item) => matchesRule(item, facts));
  const isRejectedByRule = rule?.outcome === "AUTO_REJECT";
  const approvers = rule ? rule.approvers : context.brokers;
  const required = rule?.requiredApprovals ?? 1;
  const priority = rule?.priority ?? "NORMAL";
  if (!isRejectedByRule && approvers.length < required) return done();

  const submittedAt = addHours(at, between(1, 20));
  if (submittedAt > now) return done();

  confirmedAt = addHours(submittedAt, -0.5);
  data.version = (data.version ?? 1) + 1; // confirming the goods lines
  const nextStatus = isRejectedByRule ? "REJECTED" : "IN_REVIEW";
  const rejectReason = isRejectedByRule ? (rule.rejectReason ?? rule.name) : null;
  Object.assign(data, {
    status: nextStatus,
    editedFields: ["lines"],
    submittedById: declarant.id,
    submittedAt,
    baseCurrency,
    exchangeRate,
    baseValue,
    ruleId: rule?.id,
    ruleName: rule?.name,
    requiredApprovals: isRejectedByRule ? null : required,
    approverGroup: isRejectedByRule ? null : (rule?.approverGroup ?? "ALL_BROKERS"),
    priority: isRejectedByRule ? null : priority,
    rejectReason,
    reviewRound: 1,
  } satisfies Partial<Prisma.DeclarationCreateManyInput>);
  step(submittedAt, declarant, isRejectedByRule ? "auto_rejected" : "submitted", {
    status: ["RECEIVED", nextStatus],
    exchangeRate: [null, exchangeRate],
    baseValue: [null, baseValue],
    ruleName: [null, rule?.name ?? null],
    ...(isRejectedByRule
      ? { comment: [null, rejectReason] }
      : {
          requiredApprovals: [null, required],
          priority: [null, priority],
          approvers: [null, approvers.map(({ name }) => name)],
        }),
  });
  if (isRejectedByRule) return done();

  // A different approver goes first each time
  const first = Math.floor(random() * approvers.length);
  const order = [...approvers.slice(first), ...approvers.slice(0, first)];
  const assignments = order.map(({ id }): (typeof reviews)[number] => ({
    userId: id,
    round: 1,
    decision: "PENDING",
    comment: null,
    decidedAt: null,
  }));
  reviews.push(...assignments);

  if (target === "RETURNED" || target === "REJECTED") {
    const comment = pick(QUESTIONS, random);
    const changes: Changes = { status: ["IN_REVIEW", target], comment: [null, comment] };
    if (step(addHours(at, between(1, 12)), order[0], target.toLowerCase(), changes)) {
      Object.assign(assignments[0], { decision: target, comment, decidedAt: at });
      data.status = target;
      if (target === "REJECTED") data.rejectReason = comment;
    }
    return done();
  }

  const wanted = target === "IN_REVIEW" ? Math.floor(random() * required) : required;
  for (let given = 0; given < wanted; given += 1) {
    const isLast = given + 1 === required;
    const isDone = step(addHours(at, between(1, 12)), order[given], "approved", {
      approvals: [given, given + 1],
      ...(isLast ? { status: ["IN_REVIEW", "APPROVED"] } : {}),
    });
    if (!isDone) return done();
    Object.assign(assignments[given], { decision: "APPROVED", decidedAt: at });
    if (isLast) data.status = "APPROVED";
  }
  if (target === "IN_REVIEW" || target === "APPROVED") return done();

  const isLate = random() < 0.12 || at >= deadlineAt;
  const lodgedAt = isLate
    ? addHours(at > deadlineAt ? at : deadlineAt, between(1, 48))
    : new Date(between(at.getTime(), deadlineAt.getTime()));
  const lodgementNumber = `LOAD-LRN-${number}`;
  const isLodged = step(lodgedAt, admin, "lodged", {
    status: ["APPROVED", "LODGED"],
    lodgementNumber: [null, lodgementNumber],
  });
  if (!isLodged) return done();
  Object.assign(data, { status: "LODGED", lodgedAt, lodgementNumber });
  if (target === "LODGED") return done();

  if (target === "HELD" || random() < 0.15) {
    const holdReason = pick(HOLD_REASONS, random);
    const changes: Changes = { status: ["LODGED", "HELD"], holdReason: [null, holdReason] };
    if (!step(addHours(at, between(2, 24)), admin, "held", changes)) return done();
    Object.assign(data, { status: "HELD", holdReason, heldAt: at });
    if (target === "HELD") return done();
  }

  const clearanceReference = `LOAD-CLR-${number}`;
  const isCleared = step(addHours(at, between(6, 72)), admin, "cleared", {
    status: [data.status ?? "LODGED", "CLEARED"],
    clearanceReference: [null, clearanceReference],
  });
  if (isCleared) Object.assign(data, { status: "CLEARED", clearanceReference, clearedAt: at });
  return done();
};

const loadedFiles = (organisationId: number) => `${organisationId}/invoices/load-`;

const countLoaded = (organisationId: number, afterId = 0) => {
  // Not by reference: partners choose their own
  const fileKey = { startsWith: loadedFiles(organisationId) };
  return Declaration.count({ where: { organisationId, id: { gt: afterId }, fileKey } });
};

const findNewestId = async (organisationId: number) => {
  const newest = await Declaration.findFirst({
    where: { organisationId },
    select: { id: true },
    orderBy: { id: "desc" },
  });
  return newest?.id ?? 0;
};

type BatchParams = { from: number; to: number; total: number; afterId: number };

// Returns the newest id, for the next batch
const saveBatch = async ({ from, to, total, afterId }: BatchParams, context: Context) => {
  const { organisationId, declarant } = context;
  const plans = Array.from({ length: to - from }, (_, index) => plan(from + index, total, context));

  return transaction(
    async () => {
      // Two loads at the same time must not add the same declarations
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "update" });
      if (await countLoaded(organisationId, afterId)) {
        throw new Error("Another load is running for this organisation");
      }

      await bulkInsert(declarations, plans.map(({ data }) => data));
      const saved = await Declaration.findMany({
        where: { organisationId, id: { gt: afterId } },
        select: { id: true, externalReference: true, fileKey: true },
      });
      const idByReference = new Map(
        saved
          // Someone else may have uploaded one since the last batch
          .filter(({ fileKey }) => fileKey.startsWith(loadedFiles(organisationId)))
          .map(({ id, externalReference }) => [externalReference, id]),
      );
      const ids = plans.map(({ data }) => {
        const id = idByReference.get(data.externalReference ?? null);
        if (!id) throw new Error(`${data.externalReference} was not saved`);
        return id;
      });

      await bulkInsert(
        goodsLines,
        plans.flatMap(({ lines, confirmedAt }, index) =>
          lines.map((line, position) => ({
            ...line,
            organisationId,
            declarationId: ids[index],
            position: position + 1,
            confirmed: confirmedAt !== null,
          })),
        ),
      );
      const lines = await GoodsLine.findMany({
        where: { organisationId, declarationId: { gt: afterId } },
        select: { id: true, declarationId: true },
      });
      const confirmed = new Map(plans.map(({ confirmedAt }, index) => [ids[index], confirmedAt]));

      await bulkInsert(
        reviewAssignments,
        plans.flatMap(({ reviews }, index) =>
          reviews.map((review) => ({ ...review, organisationId, declarationId: ids[index] })),
        ),
      );
      await bulkInsert(auditLogs, [
        ...plans.flatMap(({ entries }, index) =>
          entries.map((entry) => ({
            ...entry,
            organisationId,
            entityId: ids[index],
            declarationId: ids[index],
          })),
        ),
        ...lines.flatMap(({ id, declarationId }) => {
          const createdAt = confirmed.get(declarationId);
          // Not confirmed yet, or not from this load
          if (!createdAt) return [];
          return {
            organisationId,
            entityType: "GOODS_LINE" as const,
            entityId: id,
            declarationId,
            action: "updated",
            changes: { confirmed: [false, true] },
            userId: declarant.id,
            createdAt,
          };
        }),
      ]);

      return Math.max(...ids);
    },
    { timeout: 120_000 },
  );
};

type LoadParams = {
  organisationId: number;
  people: People;
  total: number;
  now?: Date;
  onProgress?: (loaded: number) => void;
};

// Continues where an earlier load stopped. Returns how many it added.
const loadDeclarations = async (params: LoadParams) => {
  const { organisationId, people, total, now = new Date(), onProgress } = params;
  let afterId = await findNewestId(organisationId);
  const existing = await countLoaded(organisationId);
  if (existing >= total) return 0;

  const context = await prepare({ organisationId, people, now, progress: existing / total });
  for (let from = existing; from < total; from += BATCH_SIZE) {
    const to = Math.min(from + BATCH_SIZE, total);
    afterId = await saveBatch({ from, to, total, afterId }, context);
    onProgress?.(to);
  }
  return total - existing;
};

export { loadDeclarations };
