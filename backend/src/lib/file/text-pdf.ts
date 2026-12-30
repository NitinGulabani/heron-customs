// Builds small text PDFs, for the seeded invoices and for tests of many layouts
type Text = { x: number; y: number; text: string };

const SPECIAL: Record<string, string> = { "€": "\\200", "–": "\\226", "’": "\\222" };

const escape = (text: string) => {
  return [...text]
    .map((character) => {
      if (SPECIAL[character]) return SPECIAL[character];
      if ("()\\".includes(character)) return `\\${character}`;
      const code = character.charCodeAt(0);
      return code > 126 ? `\\${code.toString(8).padStart(3, "0")}` : character;
    })
    .join("");
};

const assemble = (pages: string[], font: string) => {
  const kids = pages.map((_, index) => `${4 + index * 2} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /${font} /Encoding /WinAnsiEncoding >>`,
    ...pages.flatMap((content, index) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${5 + index * 2} 0 R /Resources << /Font << /F1 3 0 R >> >> >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    ]),
  ];

  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = body.length;
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return String(offset).padStart(10, "0");
  });
  const table = offsets.map((offset) => `${offset} 00000 n \n`).join("");
  const size = objects.length + 1;

  return Buffer.from(
    `${body}xref\n0 ${size}\n0000000000 65535 f \n${table}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${body.length}\n%%EOF\n`,
    "latin1",
  );
};

/** Lines of text with columns made of spaces, like the samples. */
const textPdf = (text: string, font = "Helvetica") => {
  const lines = text.replace(/^\n|\n\s*$/g, "").split("\n");
  const shown = lines.map((line) => `(${escape(line)}) '`).join(" ");
  return assemble([`BT /F1 10 Tf 14 TL 40 760 Td ${shown} ET`], font);
};

/** Text at exact places, like a browser prints a table. */
const placedPdf = (pages: Text[][], font = "Helvetica") => {
  return assemble(
    pages.map((texts) =>
      texts.map(({ x, y, text }) => `BT /F1 10 Tf ${x} ${y} Td (${escape(text)}) Tj ET`).join("\n"),
    ),
    font,
  );
};

export { placedPdf, textPdf };
