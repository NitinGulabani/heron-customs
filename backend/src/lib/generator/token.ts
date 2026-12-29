import crypto from "crypto";

function generateSignature(
  params: Record<string, string | number>,
  secret: string,
) {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(sorted + secret)
    .digest("hex");
}

const generateToken = () => {
  return crypto.randomBytes(32).toString("base64url");
};

const hashToken = (token: string) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export { generateSignature, generateToken, hashToken };
