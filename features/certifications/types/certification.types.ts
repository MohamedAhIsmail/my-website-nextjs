export interface CertificationItem {
  id: string;
  title: string;
  subtitle: string;
  logo?: string;
  /** Picture of the certificate itself. */
  image?: string;
  /** Where the credential can be checked. */
  url?: string;
}

export type PicturedCertification = CertificationItem & { image: string };

export const hasPicture = (
  item: CertificationItem,
): item is PicturedCertification => Boolean(item.image);
