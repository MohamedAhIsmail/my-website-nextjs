import type { ApiCertification } from "@/lib/api/types";
import { formatMonth } from "@/lib/format";
import type { CertificationItem } from "../types/certification.types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The expiry day itself still counts as valid. */
function formatExpiry(date: string): string {
  const isPast = Date.now() >= new Date(date).getTime() + DAY_MS;
  return `${isPast ? "Expired" : "Valid until"} ${formatMonth(date)}`;
}

export const toCertifications = (
  records: ApiCertification[],
): CertificationItem[] =>
  records.map((record) => ({
    id: record.id,
    title: record.name,
    subtitle: [
      record.description || record.issuer,
      record.issueDate ? new Date(record.issueDate).getUTCFullYear() : null,
      record.expiryDate ? formatExpiry(record.expiryDate) : null,
    ]
      .filter(Boolean)
      .join(" · "),
    logo: record.logoUrl || undefined,
    image: record.imageUrl || undefined,
    url: record.credentialUrl || undefined,
  }));
