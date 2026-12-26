interface Period {
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
}

/** "2022 — 2024", "2024 — Present", or one year when both ends match. */
export function formatPeriod({ startDate, endDate, isCurrent }: Period) {
  const start = String(new Date(startDate).getUTCFullYear());
  if (isCurrent) return `${start} — Present`;
  if (!endDate) return start;
  const end = String(new Date(endDate).getUTCFullYear());
  return start === end ? start : `${start} — ${end}`;
}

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
