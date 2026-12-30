import { dirname } from "node:path";
import { UnreadableInvoice } from "./error";

// A run of text without a column gap
type Cell = { text: string; x: number; right: number };
type Line = { cells: Cell[]; page: number; y: number; height: number };

const MAX_PAGES = 50;
const MAX_LINES = 5000;

type Piece = { text: string; x: number; y: number; width: number; height: number };

// pdfjs only accepts forward slashes, also on Windows
const assets = dirname(require.resolve("pdfjs-dist/package.json")).replaceAll("\\", "/");

const clean = (text: string) => {
  // A half surrogate pair cannot be saved, and becomes U+FFFD here
  return Buffer.from(text)
    .toString()
    .normalize("NFKC")
    .replace(/[\p{Cc}\p{Cf}\uFFFD]/gu, "")
    .replace(/\s+/g, " ");
};

const toLine = (pieces: Piece[], page: number): Line => {
  const sorted = [...pieces].sort((a, b) => a.x - b.x);
  const characters = sorted.reduce((sum, { text }) => sum + text.length, 0);
  const width = sorted.reduce((sum, piece) => sum + piece.width, 0);
  // Relative to this font, because one space in Courier is as wide as two in Arial
  const columnGap = (width / characters) * 1.3;
  const cells: Cell[] = [];

  for (const { text, x, width: pieceWidth } of sorted) {
    const last = cells.at(-1);
    const right = x + pieceWidth;
    const gap = last ? x - last.right : 0;

    if (last && gap <= columnGap) {
      const joined = gap > columnGap * 0.15 ? `${last.text} ${text}` : last.text + text;
      last.text = joined.replace(/\s+/g, " ");
      last.right = Math.max(last.right, right);
    } else {
      cells.push({ text, x, right });
    }
  }

  return {
    cells: cells.map((cell) => ({ ...cell, text: cell.text.trim() })),
    page,
    y: sorted[0].y,
    height: Math.max(...sorted.map(({ height }) => height)),
  };
};

const toLines = (pieces: Piece[], page: number): Line[] => {
  const sorted = [...pieces].sort((a, b) => b.y - a.y);
  const rows: Piece[][] = [];

  for (const piece of sorted) {
    const row = rows.at(-1);
    if (row && row[0].y - piece.y <= Math.max(row[0].height, piece.height) * 0.4) {
      row.push(piece);
    } else {
      rows.push([piece]);
    }
  }

  return rows.map((row) => toLine(row, page));
};

const isPasswordError = (error: unknown) => {
  return error instanceof Error && error.name === "PasswordException";
};

// Reads the text in the file. Scans have none, and OCR is out of scope.
const extractLines = async (file: Buffer): Promise<Line[]> => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({
    data: new Uint8Array(file),
    cMapUrl: `${assets}/cmaps/`,
    standardFontDataUrl: `${assets}/standard_fonts/`,
    disableFontFace: true,
    verbosity: 0,
  });

  try {
    const document = await task.promise;
    if (document.numPages > MAX_PAGES) {
      throw new UnreadableInvoice(`The PDF has more than ${MAX_PAGES} pages`);
    }

    const lines: Line[] = [];

    for (let number = 1; number <= document.numPages; number += 1) {
      const page = await document.getPage(number);
      const { items } = await page.getTextContent();
      const pieces: Piece[] = [];

      for (const item of items) {
        if (!("str" in item)) continue;
        const text = clean(item.str);
        if (!text.trim()) continue;

        pieces.push({
          text,
          x: Number(item.transform[4]),
          y: Number(item.transform[5]),
          width: item.width,
          height: item.height || 10,
        });
      }

      lines.push(...toLines(pieces, number));
      if (lines.length > MAX_LINES) throw new UnreadableInvoice("The PDF has too much text");
    }

    if (!lines.length) {
      throw new UnreadableInvoice("The PDF has no text to read. It may be a scan or a photo.");
    }

    return lines;
  } catch (error) {
    if (error instanceof UnreadableInvoice) throw error;
    if (isPasswordError(error)) throw new UnreadableInvoice("The PDF is password protected");
    throw new UnreadableInvoice("The PDF is damaged and could not be opened");
  } finally {
    await task.destroy();
  }
};

export { extractLines };
export type { Cell, Line };
