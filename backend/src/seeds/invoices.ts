import { textPdf } from "@/lib/file";
import { multiply } from "@/lib/invoice/decimal";

type DemoInvoice = {
  prefix: string;
  exporter: string;
  origin: string;
  currency: string;
  lines: [description: string, hsCode: string, quantity: string, netWeight: string, value: string][];
  total: string;
  gross: string;
};

// Invented invoices. The amounts are chosen so that each one matches the
// seeded approval rule in the comment, in both organisations.
const demoInvoices = {
  // No rule
  furniture: {
    prefix: "SW",
    exporter: "Siam Woodcraft Co., Ltd",
    origin: "Thailand",
    currency: "USD",
    lines: [
      ["Teak sideboards", "9403.60.10", "24", "960.0 kg", "11,040.00"],
      ["Teak chairs", "9401.69.00", "80", "520.0 kg", "7,360.00"],
    ],
    total: "18,400.00",
    gross: "1,610.0 kg",
  },
  // No rule
  coffee: {
    prefix: "CM",
    exporter: "Cafe Mineiro Exportadora Ltda",
    origin: "Brazil",
    currency: "USD",
    lines: [
      ["Roasted coffee beans", "0901.21.00", "300", "3,000.0 kg", "16,500.00"],
      ["Decaf coffee beans", "0901.22.00", "100", "1,000.0 kg", "6,000.00"],
    ],
    total: "22,500.00",
    gross: "4,180.0 kg",
  },
  // High value
  wine: {
    prefix: "VR",
    exporter: "Vignobles du Rhone S.A.S.",
    origin: "France",
    currency: "EUR",
    lines: [
      ["Red wine, bottled", "2204.21.00", "4800", "3,600.0 kg", "52,800.00"],
      ["Sparkling wine", "2204.10.00", "1200", "900.0 kg", "19,200.00"],
    ],
    total: "72,000.00",
    gross: "7,450.0 kg",
  },
  // Bangladeshi apparel over the limit
  shirts: {
    prefix: "DK",
    exporter: "Dhaka Knitwear Ltd",
    origin: "Bangladesh",
    currency: "USD",
    lines: [
      ["Cotton T-shirts", "6109.10.00", "5000", "850.0 kg", "12,500.00"],
      ["Cotton trousers, men", "6203.42.00", "600", "330.0 kg", "6,000.00"],
    ],
    total: "18,500.00",
    gross: "1,290.0 kg",
  },
  // Machinery or heavy shipment
  pumps: {
    prefix: "HP",
    exporter: "Hansa Pumpentechnik GmbH",
    origin: "Germany",
    currency: "EUR",
    lines: [
      ["Centrifugal pumps", "8413.70.00", "18", "1,890.0 kg", "26,100.00"],
      ["Pump housings", "8413.91.00", "40", "400.0 kg", "4,900.00"],
    ],
    total: "31,000.00",
    gross: "2,520.0 kg",
  },
  // Machinery or heavy shipment
  monitors: {
    prefix: "SB",
    exporter: "Shenzhen Brightpath Electronics Co., Ltd",
    origin: "China",
    currency: "USD",
    lines: [
      ["LED monitors 27in", "8528.52.00", "400", "2,480.0 kg", "36,000.00"],
      ["Monitor stands", "8473.30.00", "400", "620.0 kg", "4,000.00"],
    ],
    total: "40,000.00",
    gross: "3,350.0 kg",
  },
  // Embargoed origin
  embargoed: {
    prefix: "PT",
    exporter: "Pyongyang Trading Corporation",
    origin: "North Korea",
    currency: "USD",
    lines: [["Ceramic tiles", "6907.21.00", "900", "5,400.0 kg", "8,100.00"]],
    total: "8,100.00",
    gross: "5,650.0 kg",
  },
} satisfies Record<string, DemoInvoice>;

type InvoiceKey = keyof typeof demoInvoices;

// Multiplies the number in "1,890.0 kg" and keeps how it is written
const scaleText = (text: string, factor: number) => {
  return text.replace(/^[\d,]+(?:\.(\d+))?/, (number, decimals: string | undefined) => {
    const product = multiply(number.replace(/,/g, ""), String(factor), decimals?.length ?? 0);
    return decimals ? product.replace(/\B(?=(\d{3})+\.)/g, ",") : product;
  });
};

const scaleInvoice = (invoice: DemoInvoice, factor: number): DemoInvoice => ({
  ...invoice,
  lines: invoice.lines.map(([description, hsCode, quantity, netWeight, value]) => [
    description,
    hsCode,
    scaleText(quantity, factor),
    scaleText(netWeight, factor),
    scaleText(value, factor),
  ]),
  total: scaleText(invoice.total, factor),
  gross: scaleText(invoice.gross, factor),
});

type InvoicePdfParams = { invoice: DemoInvoice; number: string; date: string };

// The same layout as the example invoices
const invoicePdf = ({ invoice, number, date }: InvoicePdfParams) => {
  const { exporter, origin, currency, lines, total, gross } = invoice;

  const rows = lines.map(
    ([description, hsCode, quantity, netWeight, value]) =>
      `${description.padEnd(22)}${hsCode.padEnd(12)}${quantity.padStart(5)}   ${netWeight.padStart(10)}   ${value.padStart(10)}`,
  );

  return textPdf(`
COMMERCIAL INVOICE
Exporter: ${exporter}
Invoice no.: ${number}
Date: ${date}
Country of origin: ${origin}
Currency: ${currency}

Description           HS code       Qty   Net weight        Value
${rows.join("\n")}

Total value                                    ${currency} ${total}
Gross weight                                       ${gross}
`);
};

export { demoInvoices, invoicePdf, scaleInvoice };
export type { InvoiceKey };
