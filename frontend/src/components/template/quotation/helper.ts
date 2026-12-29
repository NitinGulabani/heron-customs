import { DiscountType, Mode } from "@/enums/payment";
import { calculate } from "@/lib/helper";
import { formatAddress, formatDate, formatPhone } from "@/lib/formatter";

import { PdfAddress, QuotationPdfData, QuotationPdfItem } from "./type";

const enabled = (value: unknown) => {
  return value === true || value === "true" || value === "1" || value === 1;
};

const plainText = (value?: string | null) => {
  return (
    value
      ?.replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li)>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim() ?? ""
  );
};

const addressLine = (address?: PdfAddress | null) => {
  const formatted = formatAddress(address as never);

  if (!formatted) {
    return "";
  }

  return [
    formatted.addressLine1,
    formatted.addressLine2,
    formatted.city,
    formatted.state,
    formatted.postalCode,
    formatted.country,
  ]
    .filter(Boolean)
    .join(", ");
};

const currencyPrefix = (currency?: string | null) => {
  const code = currency?.toUpperCase();

  if (code === "INR" || !code) return "₹";
  if (code === "USD") return "$";
  if (code === "EUR") return "€";
  if (code === "GBP") return "£";
  if (code === "AED") return "AED ";

  return `${code} `;
};

const formatMoney = (amount: number, prefix: string) => {
  const value = Number(amount) || 0;
  const sign = value < 0 ? "-" : "";
  const [whole, decimal] = Math.abs(value).toFixed(2).split(".");
  const head = whole.length > 3 ? whole.slice(0, -3) : "";
  const tail = whole.slice(-3);
  const grouped = head.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}${prefix}${grouped ? `${grouped},${tail}` : tail}.${decimal}`;
};

const belowTwenty = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const twoDigits = (value: number) => {
  if (value < 20) return belowTwenty[value];
  return `${tens[Math.floor(value / 10)]}${value % 10 ? ` ${belowTwenty[value % 10]}` : ""}`;
};

const threeDigits = (value: number) => {
  const hundred = Math.floor(value / 100);
  const rest = value % 100;
  return [
    hundred ? `${belowTwenty[hundred]} Hundred` : "",
    rest ? twoDigits(rest) : "",
  ]
    .filter(Boolean)
    .join(" ");
};

const amountInWords = (amount: number) => {
  const rupees = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - rupees) * 100);

  const parts = [
    [Math.floor(rupees / 10000000), "Crore"],
    [Math.floor((rupees % 10000000) / 100000), "Lakh"],
    [Math.floor((rupees % 100000) / 1000), "Thousand"],
    [rupees % 1000, ""],
  ]
    .filter(([value]) => Number(value) > 0)
    .map(
      ([value, label]) =>
        `${threeDigits(Number(value))}${label ? ` ${label}` : ""}`,
    );

  const words = parts.join(" ").trim() || "Zero";
  const paiseWords = paise ? ` and ${twoDigits(paise)} Paise` : "";

  return `${words} Rupees${paiseWords} Only`;
};

const calculationItems = (items: QuotationPdfItem[] = []) => {
  return items.map((item) => ({
    quantity: item.quantity,
    cost: item.itemCost,
    taxValue: item.taxValue,
    discount: {
      type: item.discountType as DiscountType | null,
      amount: item.discountValue,
    },
  }));
};

const documentTotals = (data: QuotationPdfData) => {
  const totals = calculate("total", {
    items: calculationItems(data.items),
    mode: (data.mode as Mode) || Mode.OVERALL,
    discount: {
      type: data.discountType as DiscountType,
      amount: data.discountValue,
    },
    taxValue: data.taxValue,
  });

  if (!data.isRoundOff) {
    return totals;
  }

  return {
    ...totals,
    grandTotal: Math.round(totals.grandTotal),
  };
};

const lineAmounts = (item: QuotationPdfItem, mode?: string | null) => {
  const subtotal = (Number(item.quantity) || 0) * (Number(item.itemCost) || 0);
  const perItem = mode === Mode.PER_ITEM;

  const totals = calculate("total", {
    items: calculationItems([item]),
    mode: perItem ? Mode.PER_ITEM : Mode.OVERALL,
    discount: perItem
      ? undefined
      : {
          type: null,
          amount: 0,
        },
    taxValue: 0,
  });

  const itemTotals = perItem
    ? calculate("total", {
        items: calculationItems([item]),
        mode: Mode.PER_ITEM,
      })
    : totals;

  return {
    subtotal,
    discount: perItem ? itemTotals.discount : 0,
    tax: perItem ? itemTotals.tax : 0,
    total: perItem ? itemTotals.grandTotal : subtotal,
  };
};

const discountLabel = (
  item: QuotationPdfItem,
  amount: number,
  prefix: string,
) => {
  const value = Number(item.discountValue) || 0;

  if (value <= 0) {
    return "-";
  }

  if (item.discountType === DiscountType.FIXED) {
    return formatMoney(amount, prefix);
  }

  return `${value.toFixed(2)}%`;
};

const quotationDate = (data: QuotationPdfData) => {
  return formatDate(
    data.quotationDate,
    data.branch?.dateFormat || "DD/MM/YYYY",
  );
};

const paymentAccount = (data: QuotationPdfData) => {
  const accounts = data.branch?.accounts ?? [];
  return accounts.find((account) => account.isDefault) ?? accounts[0] ?? null;
};

const mediaHosts = new Set([
  "cdn.billaro.in",
  "billaro.in",
  "billaro-images.s3.eu-north-1.amazonaws.com",
]);

const toBase64 = (bytes: Uint8Array) => {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }

  const parts: string[] = [];

  for (let index = 0; index < bytes.length; index += 0x8000) {
    parts.push(String.fromCharCode(...bytes.subarray(index, index + 0x8000)));
  }

  return btoa(parts.join(""));
};

const supportedMime = (mime: string) => {
  if (mime === "image/jpg" || mime === "image/jpeg") {
    return "image/jpeg";
  }

  if (mime === "image/png") {
    return "image/png";
  }

  return null;
};

const toPng = (bytes: Uint8Array, mime: string) => {
  return new Promise<string | null>((resolve) => {
    const blob = new Blob([bytes], { type: mime });
    const objectUrl = URL.createObjectURL(blob);
    const image = new window.Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth || 1;
      canvas.height = image.naturalHeight || 1;
      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        resolve(null);
        return;
      }

      context.drawImage(image, 0, 0);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/png"));
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };

    image.src = objectUrl;
  });
};

const getMedia = async (url?: string | null, mimeType = "image/png") => {
  if (!url) {
    return null;
  }

  if (url.startsWith("data:")) {
    return url;
  }

  try {
    const target = new URL(url);
    const source = mediaHosts.has(target.hostname)
      ? `/api/media?url=${encodeURIComponent(url)}`
      : encodeURI(url.trim());
    const response = await fetch(source);

    if (!response.ok) {
      return null;
    }

    const headerMime = (response.headers.get("content-type") || "")
      .split(";")[0]
      .trim();
    const mime = headerMime.startsWith("image/") ? headerMime : mimeType;
    const bytes = new Uint8Array(await response.arrayBuffer());
    const format = supportedMime(mime);

    if (!format) {
      return toPng(bytes, mime);
    }

    return `data:${format};base64,${toBase64(bytes)}`;
  } catch {
    return null;
  }
};
export {
  addressLine,
  amountInWords,
  currencyPrefix,
  discountLabel,
  documentTotals,
  enabled,
  formatMoney,
  formatPhone,
  lineAmounts,
  paymentAccount,
  plainText,
  quotationDate,
  getMedia,
};
