import type { GoodsCategory } from "@/generated/prisma/enums";
import { GoodsRow } from "./table";
import { Read } from "./values";

const FOOD_CHAPTERS = new Set([2, 3, 4, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20, 21, 22]);

const fromHsCode = (code: string): GoodsCategory => {
  const chapter = Number(code.slice(0, 2));
  const heading = code.slice(0, 4);

  // Computers and their parts are in the machinery chapter
  if (["8471", "8473"].includes(heading) || chapter === 85) return "ELECTRONICS";
  if (chapter === 84) return "MACHINERY";
  if ([61, 62, 64, 65].includes(chapter)) return "APPAREL";
  if (["9401", "9402", "9403", "9404"].includes(heading)) return "FURNITURE";
  return FOOD_CHAPTERS.has(chapter) ? "FOODSTUFFS" : "OTHER";
};

const KEYWORDS: [GoodsCategory, RegExp][] = [
  ["FURNITURE", /\b(?:chairs?|tables?|desks?|sofas?|cabinets?|wardrobes?|shel(?:f|ves)|beds?|mattress(?:es)?|furniture)\b/i],
  ["APPAREL", /\b(?:shirts?|t-shirts?|coats?|jackets?|trousers|jeans|dress(?:es)?|skirts?|shoes?|boots|sweaters?|socks|hats?|gloves|garments?|apparel)\b/i],
  ["ELECTRONICS", /\b(?:monitors?|laptops?|computers?|phones?|smartphones?|tablets?|televisions?|tvs?|cameras?|cables?|chargers?|batter(?:y|ies)|headphones|led|circuits?|semiconductors?)\b/i],
  ["MACHINERY", /\b(?:machines?|machinery|pumps?|engines?|motors?|compressors?|lathes?|drills?|valves?|turbines?|conveyors?|cnc)\b/i],
  ["FOODSTUFFS", /\b(?:coffee|tea|rice|wheat|flour|sugar|chocolate|cheese|wine|olive oil|pasta|fruits?|vegetables?|meat|fish|spices?|nuts|juice|food)\b/i],
];

const suggest = (row: GoodsRow): Read<GoodsCategory> => {
  if (row.hsCode) {
    const value = fromHsCode(row.hsCode.value);
    return { value, confidence: (value === "OTHER" ? 0.75 : 0.95) * Math.min(1, row.hsCode.confidence + 0.03) };
  }

  const keyword = KEYWORDS.find(([, words]) => words.test(row.description.value));
  return keyword ? { value: keyword[0], confidence: 0.6 } : { value: "OTHER", confidence: 0.3 };
};

// The category of most lines. Mixed goods lower the confidence.
const suggestCategory = (rows: GoodsRow[]): Read<GoodsCategory> | null => {
  const scores = new Map<GoodsCategory, number>();

  for (const row of rows) {
    const { value, confidence } = suggest(row);
    scores.set(value, (scores.get(value) ?? 0) + confidence);
  }

  const [best] = [...scores].sort((a, b) => b[1] - a[1]);
  return best ? { value: best[0], confidence: best[1] / rows.length } : null;
};

export { suggestCategory };
