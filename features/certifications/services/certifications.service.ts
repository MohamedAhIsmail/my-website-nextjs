import type { ApiCertification } from "@/lib/api/types";
import type { CertificationItem } from "../types/certification.types";

export const toCertifications = (
  records: ApiCertification[],
): CertificationItem[] =>
  records.map(
    ({ id, name, issuer, description, issueDate, logoUrl, credentialUrl }) => ({
      id,
      title: name,
      subtitle: [
        description || issuer,
        issueDate ? new Date(issueDate).getUTCFullYear() : null,
      ]
        .filter(Boolean)
        .join(" · "),
      logo: logoUrl || undefined,
      url: credentialUrl || undefined,
    }),
  );
