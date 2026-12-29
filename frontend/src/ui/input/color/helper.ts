const hexPattern = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const rgbPattern = /^rgba?\(\s*(?:\d{1,3}\s*,\s*){2}\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i;

const hslPattern = /^hsla?\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i;

const namePattern = /^[a-z]+$/i;

const isColor = (value: string) => {
  const color = value.trim();

  return hexPattern.test(color) || rgbPattern.test(color) || hslPattern.test(color) || namePattern.test(color);
};

const pickerHex = (value: string) => {
  const match = value.trim().match(hexPattern);

  if (!match) {
    return null;
  }

  let hex = match[1];

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((character) => `${character}${character}`)
      .join("");
  }

  if (hex.length === 8) {
    hex = hex.slice(0, 6);
  }

  return `#${hex.toLowerCase()}`;
};

const swatchColor = (value: string) => {
  const color = value.trim();

  return isColor(color) ? color : null;
};

export { isColor, pickerHex, swatchColor };
