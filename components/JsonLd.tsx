interface JsonLdProps {
  url: string;
  name: string;
  role: string;
  description: string;
  location: string;
  email: string;
  links: string[];
  /** Technologies, for the "knows about" list. */
  skills: string[];
  image: string;
}

export function JsonLd({
  url,
  name,
  role,
  description,
  location,
  email,
  links,
  skills,
  image,
}: JsonLdProps) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: role,
    description,
    url,
    email,
    image,
    sameAs: links,
    address: {
      "@type": "PostalAddress",
      addressLocality: location.split(",")[0]?.trim(),
      addressCountry: "EG",
    },
    knowsAbout: skills,
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url,
    name: `${name} Portfolio`,
    description,
    author: { "@type": "Person", name },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        /* Escape < so content can never close the script tag. */
        __html: JSON.stringify([person, website]).replace(/</g, "\\u003c"),
      }}
    />
  );
}
