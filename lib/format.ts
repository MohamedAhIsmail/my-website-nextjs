interface Period {
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
}

const formatYear = (date: string) => String(new Date(date).getUTCFullYear());

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Aug 2025". Dates are saved as midnight UTC, so they are read in UTC too. */
export const formatMonth = (date: string) => monthFormat.format(new Date(date));

function joinPeriod(
  { startDate, endDate, isCurrent }: Period,
  format: (date: string) => string,
) {
  const start = format(startDate);
  if (isCurrent) return `${start} — Present`;
  if (!endDate) return start;
  const end = format(endDate);
  return start === end ? start : `${start} — ${end}`;
}

/** "2022 — 2024", "2024 — Present", or one year when both ends match. */
export const formatPeriod = (period: Period) => joinPeriod(period, formatYear);

/** The same with months: "Aug 2025 — Mar 2026", "Feb 2026 — Present". */
export const formatMonthPeriod = (period: Period) =>
  joinPeriod(period, formatMonth);

/** Splits plain text into paragraphs at its blank lines. */
export const toParagraphs = (text: string | null | undefined): string[] =>
  (text ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

/** The free-text description, when there is one, ahead of the bullet list. */
export function toBullets(
  description: string | null | undefined,
  items: string[],
) {
  return description ? [description, ...items] : items;
}
