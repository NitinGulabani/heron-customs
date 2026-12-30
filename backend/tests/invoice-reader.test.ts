import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { readInvoice, UnreadableInvoice } from "@/lib/invoice";
import { parseNumber, toKilograms } from "@/lib/invoice/decimal";
import { readDate, readHsCode } from "@/lib/invoice/values";
import { placedPdf, textPdf } from "./pdf";

const sample = (number: number) =>
  readInvoice(readFileSync(join(__dirname, `fixtures/sample-${number}.pdf`)));

const lines = ({ lines }: Awaited<ReturnType<typeof readInvoice>>) =>
  lines.map(({ description, hsCode, quantity, netWeightKg }) => [
    description,
    hsCode,
    quantity,
    netWeightKg,
  ]);

const row = (y: number, ...cells: [number, string][]) => cells.map(([x, text]) => ({ x, y, text }));

test("sample 1: a plain invoice in kilograms", async () => {
  const invoice = await sample(1);
  assert.deepEqual(invoice.values, {
    exporterName: "Chiang Mai Teak Crafts Co., Ltd",
    invoiceNumber: "CT-3391",
    invoiceDate: "2026-11-22",
    originCountry: "TH",
    currency: "USD",
    totalValue: "30000.00",
    grossWeightKg: "2610.000",
    grossWeightUnit: "kg",
    category: "FURNITURE",
  });
  assert.deepEqual(lines(invoice), [
    ["Teak dining tables", "94036010", "40.000", "1320.000"],
    ["Teak chairs", "94016900", "160.000", "1040.000"],
  ]);
});

test("sample 2: a letterhead, other labels, pounds, a euro sign and codes without dots", async () => {
  const invoice = await sample(2);
  assert.deepEqual(invoice.values, {
    exporterName: "Tessuti Lombardi S.p.A.",
    invoiceNumber: "TL-2209",
    invoiceDate: "2026-11-26",
    originCountry: "IT",
    currency: "EUR",
    totalValue: "27000.00",
    grossWeightKg: "349.992",
    grossWeightUnit: "lb",
    category: "APPAREL",
  });
  assert.deepEqual(lines(invoice), [["Wool coats, women", "62023100", "300.000", "300.006"]]);
});

test("sample 3: tonnes and dollar signs", async () => {
  const invoice = await sample(3);
  assert.deepEqual(invoice.values, {
    exporterName: "Osaka Precision Instruments K.K.",
    invoiceNumber: "OP-55017",
    invoiceDate: "2026-11-29",
    originCountry: "JP",
    currency: "USD",
    totalValue: "64000.00",
    grossWeightKg: "4600.000",
    grossWeightUnit: "t",
    category: "MACHINERY",
  });
  assert.deepEqual(lines(invoice), [["CNC milling machine", "84596100", "1.000", "4200.000"]]);
});

test("every value that was found has a confidence from 0 to 1, and only those", async () => {
  for (const number of [1, 2, 3]) {
    const { values, confidence, lines } = await sample(number);
    assert.deepEqual(Object.keys(confidence).sort(), Object.keys(values).sort());
    const all = [confidence, ...lines.map((line) => line.confidence)].flatMap(Object.values);
    assert.ok(all.every((value) => value > 0 && value <= 1), JSON.stringify(all));
  }
});

test("decimal commas and a unit in the column title", async () => {
  const invoice = await readInvoice(
    textPdf(`
Müller Möbel GmbH
Invoice No: R-77   Invoice date: 05.10.2026
Consignee: Acme Ltd
Origin: Germany
Item   Tariff no.   Quantity   Net wt (kg)   Amount (EUR)
Schreibtisch   9403.30   12   1.250,5   27.000,00
Total amount   27.000,00 €
Gross weight   1,4 t`),
  );
  const { exporterName, invoiceDate, totalValue, currency, grossWeightKg } = invoice.values;
  assert.deepEqual(
    [exporterName, invoiceDate, totalValue, currency, grossWeightKg],
    ["Müller Möbel GmbH", "2026-10-05", "27000.00", "EUR", "1400.000"],
  );
  assert.deepEqual(lines(invoice), [["Schreibtisch", "940330", "12.000", "1250.500"]]);
});

test("missing values stay empty and do not move the others", async () => {
  const invoice = await readInvoice(
    textPdf(`
INVOICE
Seller: Hanoi Garment JSC
Inv. No. HG/26/009
Origin: Viet Nam
Description    HS code    Qty   Net weight   Value
Cotton shirts   610510    1200              £9,600.00
Denim jackets              300   210 kg     £4,500.00
Total           1500   210 kg   £14,100.00`),
  );
  assert.deepEqual(lines(invoice), [
    ["Cotton shirts", "610510", "1200.000", null],
    ["Denim jackets", null, "300.000", "210.000"],
  ]);
  assert.equal(invoice.values.totalValue, "14100.00");
  assert.equal(invoice.values.currency, "GBP");
  for (const field of ["invoiceDate", "grossWeightKg", "grossWeightUnit"] as const) {
    assert.ok(!(field in invoice.values) && !(field in invoice.confidence), field);
  }
});

test("labels above values, a wrapped description, charges and a line number column", async () => {
  const invoice = await readInvoice(
    placedPdf([
      [
        ...row(760, [40, "Supplier"], [320, "Consignee"]),
        ...row(746, [40, "Pune Pumps Pvt Ltd"], [320, "Deccan Tools"]),
        ...row(720, [40, "Invoice Number"], [180, "Issue Date"], [320, "Due date"]),
        ...row(706, [40, "PP/2026/44"], [180, "October 5th, 2026"], [320, "5 Nov 2026"]),
        ...row(680, [40, "#"], [70, "Description of goods"], [230, "HS Code"], [300, "Qty"], [350, "Unit price"], [430, "Net weight"], [510, "Total"]),
        ...row(660, [40, "1"], [70, "Centrifugal pump 5 HP"], [230, "84137010"], [300, "10 pcs"], [350, "1,500.00"], [430, "1,102.311 lb"], [510, "15,000.00"]),
        ...row(647, [70, "with cast iron base"]),
        ...row(625, [40, "2"], [70, "Spare seals"], [230, "8484.10"], [300, "200"], [350, "2.50"], [430, "12 lbs"], [510, "500.00"]),
        ...row(590, [350, "Subtotal"], [510, "15,500.00"]),
        ...row(576, [350, "Freight"], [510, "250.00"]),
        ...row(562, [350, "Grand Total"], [490, "US$ 15,750.00"]),
        ...row(540, [40, "Total net weight: 1,114.311 lb"], [320, "Total gross weight: 1,250 lbs"]),
        ...row(520, [40, "Made in India"]),
      ],
    ]),
  );
  assert.deepEqual(invoice.values, {
    exporterName: "Pune Pumps Pvt Ltd",
    invoiceNumber: "PP/2026/44",
    invoiceDate: "2026-10-05",
    originCountry: "IN",
    currency: "USD",
    totalValue: "15750.00",
    grossWeightKg: "566.990",
    grossWeightUnit: "lb",
    category: "MACHINERY",
  });
  assert.deepEqual(lines(invoice), [
    ["Centrifugal pump 5 HP with cast iron base", "84137010", "10.000", "500.000"],
    ["Spare seals", "848410", "200.000", "5.443"],
  ]);
});

test("goods lines continue on the next page", async () => {
  const titles: [number, string][] = [
    [40, "HS code"], [120, "Description"], [300, "Quantity"], [380, "Net weight"], [470, "Amount"],
  ];
  const invoice = await readInvoice(
    placedPdf([
      [
        ...row(760, [40, "Exporter: Nordic Foods AB"]),
        ...row(740, [40, "Invoice #: 5512  Date: 13/11/2026"]),
        ...row(700, ...titles),
        ...row(686, [40, "0901.21"], [120, "Roasted coffee"], [300, "100"], [380, "1,000 kg"], [470, "9,000.00"]),
        ...row(100, [40, "Page 1 of 2"]),
      ],
      [
        ...row(760, ...titles),
        ...row(746, [40, "1806.32"], [120, "Chocolate bars"], [300, "50"], [380, "250.5 kg"], [470, "1,000.00"]),
        ...row(700, [40, "Total"], [300, "150"], [380, "1,250.5 kg"], [470, "10,000.00"]),
        ...row(680, [40, "Gross weight (kg): 1,400"]),
      ],
    ]),
  );
  assert.deepEqual(lines(invoice), [
    ["Roasted coffee", "090121", "100.000", "1000.000"],
    ["Chocolate bars", "180632", "50.000", "250.500"],
  ]);
  assert.equal(invoice.values.category, "FOODSTUFFS");
  assert.equal(invoice.values.grossWeightKg, "1400.000");
});

test("unclear values get a low confidence", async () => {
  const { values, confidence } = await readInvoice(
    textPdf("Exporter: A1 Ltd\nInvoice no: 9\nDate: 05/10/2026\nTotal: $100.00\nGross weight: 50"),
  );
  assert.equal(values.invoiceDate, "2026-10-05");
  for (const field of ["invoiceDate", "currency", "grossWeightKg"] as const) {
    assert.ok((confidence[field] ?? 1) < 0.7, `${field} ${confidence[field]}`);
  }
});

test("files without an invoice give a reason", async () => {
  const cases: [Buffer, RegExp][] = [
    [textPdf("Minutes of the meeting\nThank you"), /No invoice values/],
    [textPdf(""), /no text to read/],
    [Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\nstartxref\n9\n%%EOF\n"), /damaged/],
  ];
  for (const [file, reason] of cases) {
    await assert.rejects(readInvoice(file), (error) => {
      assert.ok(error instanceof UnreadableInvoice, String(error));
      assert.match(error.message, reason);
      return true;
    });
  }
});

test("weights are converted exactly and rounded half up", () => {
  assert.equal(toKilograms("1", "lb"), "0.454");
  assert.equal(toKilograms("100000000", "lb"), "45359237.000");
  assert.equal(toKilograms("4.6", "t"), "4600.000");
  assert.equal(toKilograms("0.0005", "kg"), "0.001");
  assert.equal(toKilograms("99999999999.999", "kg"), "99999999999.999");
});

test("number, date and tariff code formats", () => {
  const numbers = { "1,320.0": "1320.0", "1.320,5": "1320.5", "1'320.50": "1320.50", "1,00,000.00": "100000.00", "30,000": "30000", "12,34,5": undefined };
  for (const [text, value] of Object.entries(numbers)) assert.equal(parseNumber(text)?.value, value, text);

  const dates = { "2026-10-05": "2026-10-05", "5 Oct 2026": "2026-10-05", "05-OCT-26": "2026-10-05", "Oct 5, 2026": "2026-10-05", "5th October 2026": "2026-10-05", "25/12/2026": "2026-12-25", "12/25/2026": "2026-12-25", "31 Feb 2026": undefined };
  for (const [text, value] of Object.entries(dates)) assert.equal(readDate(text)?.value, value, text);

  const codes = { "8528.52.00": "85285200", "85285200": "85285200", "0901.21": "090121", "8528 52 00": "85285200", "9403.60.10.00": "9403601000", "12345": undefined, "12345678901": undefined };
  for (const [text, value] of Object.entries(codes)) assert.equal(readHsCode(text)?.value, value, text);
});
