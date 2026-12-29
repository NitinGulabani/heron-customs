type PdfAddress = {
  addressLine1?: string | null;
  addressLine2?: string | null;
  landmark?: string | null;
  city?: string | null;
  state?: string | null;
  countryCode?: string | null;
  postalCode?: string | null;
};

type PdfUpload = {
  url?: string | null;
  mimeType?: string | null;
};

type QuotationPdfItem = {
  name?: string | null;
  description?: string | null;
  quantity?: number | null;
  itemCost?: number | null;
  discountType?: string | null;
  discountValue?: number | null;
  taxCode?: string | null;
  taxValue?: number | null;
  hsnCode?: string | null;
  sku?: string | null;
  unitCode?: string | null;
  thumbnailUpload?: PdfUpload | null;
  thumbnail?: string | null;
};

type QuotationPdfAccount = {
  isDefault?: boolean;
  bankName?: string | null;
  accountNumber?: string | null;
  ifscCode?: string | null;
  upiId?: string | null;
  upiNumber?: string | null;
  qrUpload?: PdfUpload | null;
};

type QuotationPdfData = {
  quotationNumber: string;
  quotationDate: string;
  companyName?: string | null;
  mode?: string | null;
  taxCode?: string | null;
  taxValue?: number | null;
  discountType?: string | null;
  discountValue?: number | null;
  isRoundOff?: boolean | null;
  termsConditions?: string | null;
  notes?: string | null;
  customer?: {
    name?: string | null;
    companyName?: string | null;
    phone?: string | null;
    email?: string | null;
    businessNumber?: string | null;
  } | null;
  company?: {
    name?: string | null;
    brandName?: string | null;
    businessLabel?: string | null;
    businessNumber?: string | null;
    logoUpload?: PdfUpload | null;
    logo?: string | null;
    user?: {
      name?: string | null;
    } | null;
  } | null;
  branch?: {
    phone?: string | null;
    email?: string | null;
    currency?: string | null;
    dateFormat?: string | null;
    address?: PdfAddress | null;
    signatureUpload?: PdfUpload | null;
    signature?: string | null;
    accounts?: QuotationPdfAccount[];
  } | null;
  billingAddress?: PdfAddress | null;
  shippingAddress?: PdfAddress | null;
  items?: QuotationPdfItem[];
  settings?: Record<string, unknown>;
};

export type {
  PdfAddress,
  QuotationPdfAccount,
  QuotationPdfData,
  QuotationPdfItem,
  PdfUpload,
};
