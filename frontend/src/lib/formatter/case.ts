import { pattern } from "@/lib/pattern";

const { text } = pattern;
const { camelBoundary, separators, nonSlug, multipleSpaces, addressLine } =
  text;

// Normalize string into words first (core helper)
const toWords = (str: string): string[] => {
  return str
    .replace(camelBoundary, "$1 $2") // camelCase -> camel Case
    .replace(separators, " ") // separators → space
    .trim()
    .toLowerCase()
    .split(multipleSpaces);
};

// Basic
const lowerCase = (str: string) => str?.toLowerCase();

const upperCase = (str: string) => str?.toUpperCase();

const capitalize = (str: string) => {
  if (!str) {
    return "-";
  }
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const capitalizeWords = (str: string) =>
  str
    .trim()
    .replace(
      /\b[a-zA-Z]+\b/g,
      (word) => word?.charAt(0)?.toUpperCase() + word?.slice(1)?.toLowerCase(),
    );

const toName = (str: string) => {
  const splittedName = str.trim().split(" ");
  const name = splittedName.map((s) => capitalize(s)).join(" ");
  return name;
};
// camelCase
const camelCase = (str: string) => {
  const words = toWords(str);
  return words
    .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join("");
};

// PascalCase
const pascalCase = (str: string) =>
  toWords(str)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");

//snake case
const snakeCase = (str: string) =>
  str
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/\s+/g, "_")
    .toLowerCase();
// kebab-case
const kebabCase = (str: string) => toWords(str).join("-");

// CONSTANT_CASE
const constantCase = (str: string) => toWords(str).join("_").toUpperCase();

// Title Case
const titleCase = (str: string) =>
  toWords(str)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const addressCase = (str: string) =>
  str.replace(
    addressLine,
    (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
  );
// Sentence case
const sentenceCase = (str: string) => {
  const words = toWords(str);
  if (!words.length) return "";
  return words[0].charAt(0).toUpperCase() + words.join(" ").slice(1);
};

// dot.case
const dotCase = (str: string) => toWords(str).join(".");

// path/case
const pathCase = (str: string) => toWords(str).join("/");

// slug (SEO friendly)
const slug = (str: string) => toWords(str).join("-").replace(nonSlug, "");
const toTitle = (str: string) =>
  toWords(str)
    .map((word) => capitalize(word))
    .join(" ");
export {
  lowerCase,
  capitalizeWords,
  upperCase,
  capitalize,
  toName,
  camelCase,
  pascalCase,
  snakeCase,
  kebabCase,
  constantCase,
  titleCase,
  sentenceCase,
  dotCase,
  pathCase,
  slug,
  addressCase,
  toWords,
  toTitle,
};
