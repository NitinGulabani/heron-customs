import { UploadPurpose } from "@/enums/upload";
import { UploadVariant, MEDIA } from "@/ui/enum";
import { UploadMapConfig } from "@/ui/type";

const uploadMap: UploadMapConfig = {
  [UploadPurpose.COMPANY_LOGO]: {
    variant: UploadVariant.LOGO,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 2 * 1024 * 1024,
  },

  [UploadPurpose.COMPANY_SIGNATURE]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 2 * 1024 * 1024,
  },

  [UploadPurpose.BRANCH_SIGNATURE]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 2 * 1024 * 1024,
  },

  [UploadPurpose.ACCOUNT_QR]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 2 * 1024 * 1024,
  },

  [UploadPurpose.USER_AVATAR]: {
    variant: UploadVariant.AVATAR,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 2 * 1024 * 1024,
  },

  [UploadPurpose.ITEM_THUMBNAIL]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 5 * 1024 * 1024,
  },

  [UploadPurpose.ITEM_GALLERY]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 5,
    maxSize: 5 * 1024 * 1024,
  },

  [UploadPurpose.QUOTATION_ATTACHMENT]: {
    variant: UploadVariant.DOCUMENT,
    allows: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    limit: 1,
    maxSize: 10 * 1024 * 1024,
  },

  [UploadPurpose.QUOTATION_ITEM]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 5 * 1024 * 1024,
  },

  [UploadPurpose.INVOICE_ATTACHMENT]: {
    variant: UploadVariant.DOCUMENT,
    allows: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    limit: 1,
    maxSize: 10 * 1024 * 1024,
  },

  [UploadPurpose.INVOICE_ITEM]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 5 * 1024 * 1024,
  },

  [UploadPurpose.INVOICE_PAYMENT_ATTACHMENT]: {
    variant: UploadVariant.DOCUMENT,
    allows: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    limit: 1,
    maxSize: 10 * 1024 * 1024,
  },

  [UploadPurpose.PURCHASE_ORDER_ATTACHMENT]: {
    variant: UploadVariant.DOCUMENT,
    allows: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    limit: 1,
    maxSize: 10 * 1024 * 1024,
  },

  [UploadPurpose.PURCHASE_ORDER_ITEM]: {
    variant: UploadVariant.IMAGE,
    allows: MEDIA.IMAGE,
    limit: 1,
    maxSize: 5 * 1024 * 1024,
  },

  [UploadPurpose.EXPENSE_ATTACHMENT]: {
    variant: UploadVariant.DOCUMENT,
    allows: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    limit: 1,
    maxSize: 10 * 1024 * 1024,
  },
};

export { uploadMap };
