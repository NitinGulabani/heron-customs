import bcrypt from "bcryptjs";
import crypto from "crypto";

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)[A-Za-z\d@#$_]{8,64}$/;

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGIT = "0123456789";
const SPECIAL = "@#$_";
const ALL = UPPER + LOWER + DIGIT + SPECIAL;

const SALT_ROUNDS = 12;

const generatePassword = (length: number = 16): string => {
  if (length < 8 || length > 64) {
    throw new Error("Password length must be between 8 and 64.");
  }

  const getRandomChar = (chars: string) =>
    chars[crypto.randomInt(0, chars.length)];

  const required = [
    getRandomChar(UPPER),
    getRandomChar(LOWER),
    getRandomChar(DIGIT),
  ];

  const remainingLength = length - required.length;

  const remaining = Array.from({ length: remainingLength }, () =>
    getRandomChar(ALL),
  );

  const passwordArray = [...required, ...remaining].sort(
    () => crypto.randomInt(0, 2) - 0.5,
  );

  const password = passwordArray.join("");

  if (!PASSWORD_REGEX.test(password)) {
    throw new Error("Generated password does not match required pattern.");
  }

  return password;
};

const hashPassword = async (password: string, saltRounds = SALT_ROUNDS) => {
  return bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password: string, passwordHash: string) => {
  return bcrypt.compare(password, passwordHash);
};

const generateEncryptedPassword = async ({
  length = 16,
  saltRounds = SALT_ROUNDS,
}: {
  length?: number;
  saltRounds?: number;
}) => {
  const password = generatePassword(length);
  const hash = await hashPassword(password, saltRounds);

  return {
    password,
    hash,
  };
};

export {
  generatePassword,
  generateEncryptedPassword,
  hashPassword,
  comparePassword,
};
