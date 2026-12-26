import type { ApiProject, Snapshot } from "./api/types";
import { toSite } from "./site";

/* Everything here repeats what the page shows. Blank values are left out:
   JSON.stringify drops keys that are undefined. */

const personId = (url: string) => `${url}/#person`;
const websiteId = (url: string) => `${url}/#website`;

const orNone = <T>(list: T[]) => (list.length ? list : undefined);
const unique = (names: string[]) => [...new Set(names)];

/** "Cairo, Egypt" is a city and a country; one word is just a place. */
function toAddress(location: string | null | undefined) {
  const parts = (location ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) return undefined;
  return {
    "@type": "PostalAddress",
    addressLocality: parts[0],
    addressCountry: parts.length > 1 ? parts.at(-1) : undefined,
  };
}

function toPerson(snapshot: Snapshot) {
  const { profile, experience, education, certifications, techStack } =
    snapshot;
  const { url, description, ogImage } = toSite(snapshot);

  return {
    "@type": "Person",
    "@id": personId(url),
    name: profile.fullName,
    url,
    jobTitle: profile.headline || undefined,
    description,
    image: profile.avatarUrl || ogImage,
    email: profile.email || undefined,
    address: toAddress(profile.location),
    sameAs: orNone(
      profile.socials
        .map((social) => social.url)
        .filter((link) => /^https?:/.test(link)),
    ),
    knowsAbout: orNone(
      unique([
        ...techStack.map(({ name }) => name),
        ...(snapshot.skills ?? []).map(({ name }) => name),
      ]),
    ),
    knowsLanguage: orNone((profile.languages ?? []).map(({ name }) => name)),
    worksFor: orNone(
      experience
        .filter(
          ({ isCurrent, employmentType, company }) =>
            isCurrent && !/freelance/i.test(`${employmentType} ${company}`),
        )
        .map(({ company, companyUrl }) => ({
          "@type": "Organization",
          name: company,
          url: companyUrl || undefined,
        })),
    ),
    alumniOf: orNone(
      education
        .filter(({ isCurrent }) => !isCurrent)
        .map(({ institution, institutionUrl }) => ({
          "@type": "EducationalOrganization",
          name: institution,
          url: institutionUrl || undefined,
        })),
    ),
    hasCredential: orNone(
      certifications.map(({ name, issuer, credentialUrl }) => ({
        "@type": "EducationalOccupationalCredential",
        name,
        url: credentialUrl || undefined,
        recognizedBy: { "@type": "Organization", name: issuer },
      })),
    ),
  };
}

/** The home page: the site, and the person it is about. */
export function toHomeGraph(snapshot: Snapshot) {
  const { url, name, title, description } = toSite(snapshot);
  return [
    {
      "@type": "WebSite",
      "@id": websiteId(url),
      url,
      name,
      description,
      inLanguage: "en",
      publisher: { "@id": personId(url) },
    },
    {
      "@type": "ProfilePage",
      "@id": `${url}/#webpage`,
      url,
      name: title,
      inLanguage: "en",
      isPartOf: { "@id": websiteId(url) },
      mainEntity: { "@id": personId(url) },
    },
    toPerson(snapshot),
  ];
}

/** A project's page: the project, who made it, and the way back home. */
export function toProjectGraph(snapshot: Snapshot, project: ApiProject) {
  const { url, name } = toSite(snapshot);
  const pageUrl = `${url}/projects/${project.slug}`;
  return [
    {
      "@type": project.repoUrl ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${pageUrl}#project`,
      name: project.title,
      description: project.description || undefined,
      url: pageUrl,
      image: project.coverImageUrl || undefined,
      codeRepository: project.repoUrl || undefined,
      keywords: orNone(project.technologies.map((tech) => tech.name)),
      author: {
        "@type": "Person",
        "@id": personId(url),
        name: snapshot.profile.fullName,
        url,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name, item: url },
        { "@type": "ListItem", position: 2, name: project.title },
      ],
    },
  ];
}
