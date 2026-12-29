/* =====================================================
   Base / Identity
   ===================================================== */

const base = {
  // Real human name (letters, single spaces, no leading/trailing)
  name: /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/,
};

/* =====================================================
   Auth & Registration
   ===================================================== */

const auth = {
  // Username: 3–30 chars, no leading/trailing dot, no double dot
  username: /^(?=.{3,30}$)[A-Za-z](?!.*\.\.)(?!.*\.$)[A-Za-z0-9._]*$/,
  // ISO date strict YYYY-MM-DD (range basic validated)
  dateISO: /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,

  // UUID v4
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,

  //CUID
  cuid: /^c[a-z0-9]{24}$/,

  // JWT structure (3 base64url parts)
  jwt: /^[A-Za-z0-9-_]{10,}\.[A-Za-z0-9-_]{10,}\.[A-Za-z0-9-_]{10,}$/,

  // Bearer token (JWT enforced)
  bearer:
    /^Bearer\s[A-Za-z0-9-_]{10,}\.[A-Za-z0-9-_]{10,}\.[A-Za-z0-9-_]{10,}$/,

  // Ciphertext / hash (bcrypt, base64, hex safe)
  ciphertext: /^[A-Za-z0-9+/=:_-]{20,}$/,

  // Strong Password
  password: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)[A-Za-z\d@#$_]{8,64}$/,

  //OTP Number
  otp: /^\d{6}$/,

  // International number 10–15 digits
  phone: /^\d{10,15}$/,

  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
};

/* =====================================================
   Contact
   ===================================================== */

const contact = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,

  // +91, +1, +1234
  phoneCode: /^\+\d{1,4}$/,

  // International number 6–15 digits
  phone: /^\d{6,15}$/,
};

/* =====================================================
   Location / Address
   ===================================================== */

const location = {
  addressText: /^[A-Za-z0-9][A-Za-z0-9\s,./#-]{2,99}$/,
  postalCode: /^[A-Za-z0-9\s-]{3,10}$/,

  country: {
    name: /^[A-Z][A-Za-z0-9]*(?:\s[A-Za-z0-9]+)*$/,
    code: /^[A-Z0-9]{2,3}$/,
  },
  state: {
    name: /^[A-Z][a-zA-Z]*(?:\s[A-Za-z]+)*$/,
    code: /^[A-Z]{2,3}$/,
  },
  city: /^\p{L}[\p{L}\s'-]*$/u,
};

const text = {
  // split camelCase -> camel Case
  camelBoundary: /([a-z])([A-Z])/g,

  // separators: _, -, ., /
  separators: /[_\-./]+/g,

  // multiple spaces
  multipleSpaces: /\s+/g,

  // non slug safe chars
  nonSlug: /[^a-z0-9-]/g,

  addressLine: /\b[a-zA-Z]+\b/g,
};
/* =====================================================
   Type Helpers
   ===================================================== */

const type = {
  digit: /^\d+$/,
  number: /^\d+(\.\d+)?$/,
  integer: /^-?\d+$/,
  lowercase: /^[a-z]+$/,
  uppercase: /^[A-Z]+$/,
  alpha: /^[A-Za-z]+$/,
  alphanumeric: /^[A-Za-z0-9]+$/,
};

/* =====================================================
   File / Media
   ===================================================== */
const file = {
  // Folder name
  // - letters, digits, - _
  // - no whitespace
  // - cannot start with digit
  // - 2–50 chars
  folder: /^(?!\d)[A-Za-z][A-Za-z0-9_-]{1,49}$/,
  uploadFolder:
    /^(?=.{2,200}$)(?!\/)(?!.*\/\/)(?!.*\/$)([a-z][a-z0-9_-]{0,49})(\/[a-z][a-z0-9_-]{0,49})*$/,
  // Filename (no extension)
  // - letters, digits, - _
  // - 1–100 chars
  filename: /^(?!\.)(?!.*[\/\\])[\w\s.,()-]{1,255}$/,

  // Format / extension
  // - lowercase only
  // - 2–10 chars
  format: /^[a-z]{2,10}$/,

  // File size in bytes (number only, validated in Yup as number)
  fileSize: /^\d+$/,
};

/* =====================================================
   URL
   ===================================================== */

const url = {
  base: /^(https?:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/,

  secure: /^(https:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/\S*)?$/,

  cloudinary:
    /^https:\/\/res\.cloudinary\.com\/[a-zA-Z0-9_-]+\/(image|video|raw)\/upload\/v\d+\/[A-Za-z0-9/_-]+\.[a-z0-9]+$/,
  github: /^(https:\/\/)?(www\.)?github\.com/i,
  figma: /^(https:\/\/)?(www\.)?figma\.com/i,
};

/* =====================================================
   CLOUDINARY
   ===================================================== */
const cloudinary = {
  publicId: /^[A-Za-z][A-Za-z0-9/_-]{2,100}$/,

  assetFolder: /^(?!\/)(?!.*\/\/)([a-zA-Z0-9_-]+)(\/[a-zA-Z0-9_-]+)*$/,
  originalFileName: /^(?!\.)(?!.*[\/\\])[\w\s.,()-]{1,255}$/,
};
const key = {
  permission: /^[a-z0-9-]+(\.[a-z0-9-]+)*$/,
};

const item = {
  sku: /^[A-Za-z0-9][A-Za-z0-9._/-]*$/,

  /**
   * Numeric barcode.
   */
  barcode: /^\d+$/,

  /**
   * Numeric HSN code.
   */
  hsnCode: /^\d+$/,
};

const account = {
  bank: /^[A-Za-z0-9][A-Za-z0-9\s&.'-]{1,254}$/,

  ifscCode: /^[A-Z]{4}0[A-Z0-9]{6}$/,

  accountNumber: /^\d{6,30}$/,

  upiId: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/,

  upiNumber: /^\d{6,15}$/,
};

const branch = {
  name: /^[A-Za-z0-9][A-Za-z0-9\s&.'-]{0,254}$/,
};
const pattern = {
  base,
  auth,
  location,
  type,
  contact,
  file,
  cloudinary,
  url,
  text,
  key,
  item,
  account,
  branch,
};

export { pattern };
