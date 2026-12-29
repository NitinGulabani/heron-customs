export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * 8-64 characters
 * At least:
 * - 1 uppercase
 * - 1 lowercase
 * - 1 digit
 * - 1 special character
 */
export const password =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()[\]{}\-_=+|\\:;"'<>,./~`])[A-Za-z\d@$!%*?&^#()[\]{}\-_=+|\\:;"'<>,./~`]{8,64}$/;

/**
 * Standard email format
 */
export const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * E.164 compatible.
 * Supports:
 * +919876543210
 * 919876543210
 * 9876543210
 */
export const phone = /^[0-9]{10,15}$/;

/**
 * Exactly 6 numeric digits.
 */
export const otp = /^\d{6}$/;

/**
 * Canonical resource key.
 * user
 * user-management
 */
export const key = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Numeric digits only.
 */
export const digit = /^\d+$/;

/**
 * Standard SKU format.
 * Supports:
 * - ABC123
 * - ABC-123
 * - ABC_123
 * - ABC/123
 * - ABC.123
 */
export const sku = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

/**
 * Numeric barcode.
 */
export const barcode = /^\d+$/;

/**
 * Numeric HSN code.
 */
export const hsnCode = /^\d+$/;

export const branch = {
  name: /^[A-Za-z0-9][A-Za-z0-9\s&.'-]{0,254}$/,
};

export const account = {
  bank: /^[A-Za-z0-9][A-Za-z0-9\s&.'-]{1,254}$/,

  ifscCode: /^[A-Z]{4}0[A-Z0-9]{6}$/,

  accountNumber: /^\d{6,30}$/,

  upiId: /^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/,

  upiNumber: /^\d{6,15}$/,
};
