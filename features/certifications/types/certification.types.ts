export interface CertificationItem {
  id: string;
  title: string;
  subtitle: string;
  logo?: string;
  /** Where the credential can be checked. */
  url?: string;
}
