import { DateTime } from "luxon";
import { getDeadlineMark } from "@/lib/datetime";
import { capitalize } from "@/lib/serializer";
import type { CsvValue } from "@/lib/csv";
import type { ExportRow } from "@/repositories/export";

type Column = [title: string, value: (row: ExportRow) => CsvValue];

const countries = new Intl.DisplayNames(["en"], { type: "region" });

// "IN_REVIEW" becomes "In review"
const label = (value: string | null) => value && capitalize(value.toLowerCase().replace(/_/g, " "));

const day = (date: Date | null) => date && date.toISOString().slice(0, 10);

// Spreadsheets understand this form as a date and time
const columnsFor = (timezone: string): Column[] => {
  const time = (date: Date | null) =>
    date && DateTime.fromJSDate(date, { zone: timezone }).toFormat("yyyy-MM-dd HH:mm");
  const timed = (title: string) => `${title} (${timezone})`;

  return [
    ["Declaration", ({ id }) => id],
    ["State", ({ status }) => label(status)],
    ["Deadline mark", (row) => label(getDeadlineMark(row))],
    ["Importer", ({ importer }) => importer.name],
    ["Port", ({ port }) => port.name],
    ["Arrival date", ({ arrivalDate }) => day(arrivalDate)],
    [timed("Deadline"), ({ deadlineAt }) => time(deadlineAt)],
    [timed("Received"), ({ createdAt }) => time(createdAt)],
    ["External reference", ({ externalReference }) => externalReference],
    ["Exporter", ({ exporterName }) => exporterName],
    ["Invoice number", ({ invoiceNumber }) => invoiceNumber],
    ["Invoice date", ({ invoiceDate }) => day(invoiceDate)],
    ["Currency", ({ currency }) => currency],
    ["Total value", ({ totalValue }) => totalValue?.toFixed(2)],
    ["Base currency", ({ baseCurrency }) => baseCurrency],
    ["Value in base currency", ({ baseValue }) => baseValue?.toFixed(2)],
    ["Gross weight (kg)", ({ grossWeightKg }) => grossWeightKg?.toFixed(3)],
    ["Country of origin", ({ originCountry }) => originCountry && countries.of(originCountry)],
    ["Category", ({ category }) => label(category)],
    [timed("Submitted"), ({ submittedAt }) => time(submittedAt)],
    ["Priority", ({ priority }) => label(priority)],
    ["Approval rule", ({ ruleName }) => ruleName],
    ["Reject reason", ({ rejectReason }) => rejectReason],
    ["Lodgement number", ({ lodgementNumber }) => lodgementNumber],
    [timed("Lodged"), ({ lodgedAt }) => time(lodgedAt)],
    ["Hold reason", ({ holdReason }) => holdReason],
    [timed("Held"), ({ heldAt }) => time(heldAt)],
    ["Clearance reference", ({ clearanceReference }) => clearanceReference],
    [timed("Cleared"), ({ clearedAt }) => time(clearedAt)],
  ];
};

export { columnsFor };
