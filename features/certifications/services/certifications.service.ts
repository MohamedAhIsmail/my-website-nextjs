import type { ApiCertification } from "@/lib/api/types";
import type { CertificationItem } from "../types/certification.types";

export const toCertifications = (
  records: ApiCertification[],
): CertificationItem[] =>
  records.map(({ id, name, issuer, description }) => ({
    id,
    title: name,
    subtitle: description || issuer,
  }));
