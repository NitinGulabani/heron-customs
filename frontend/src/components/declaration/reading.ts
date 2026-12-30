import { ReadingStatus } from "@/enums/declaration";

const REFRESH_EVERY = 2000;

const isReading = (item: unknown) => {
  if (!item || typeof item !== "object" || !("readingStatus" in item)) return false;
  return item.readingStatus === ReadingStatus.PENDING || item.readingStatus === ReadingStatus.PROCESSING;
};

/** Refreshes a declaration, or a list of them, until every invoice has been read. */
const refreshWhileReading = (data: unknown): number | false => {
  const items: unknown[] = Array.isArray(data) ? data : [data];
  return items.some(isReading) ? REFRESH_EVERY : false;
};

export { isReading, refreshWhileReading };
