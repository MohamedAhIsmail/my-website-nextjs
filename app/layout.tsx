import type { Metadata } from "next";
import { Rubik, Playfair_Display } from "next/font/google";
import "../styles/globals.css";
import { cn } from "@/lib/utils";
import { AppProviders } from "@/providers/AppProviders";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { getSnapshot } from "@/lib/api/snapshot";
import { toSite } from "@/lib/site";

const rubik = Rubik({
  subsets: ["latin"],
  variable: "--font-rubik",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = await getSnapshot();
  const site = toSite(snapshot);
  const author = snapshot.profile.fullName;

  return {
    metadataBase: new URL(site.url),
    title: { default: site.title, template: `%s | ${site.name}` },
    description: site.description,
    keywords: site.keywords,
    authors: [{ name: author }],
    creator: author,
    publisher: author,

    openGraph: {
      type: "website",
      locale: "en_US",
      url: site.url,
      siteName: site.name,
      title: site.title,
      description: site.description,
      images: [
        { url: site.ogImage, width: 1200, height: 630, alt: site.title },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: site.description,
      creator: site.twitterHandle,
      images: [site.ogImage],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },

    alternates: { canonical: site.url },
    verification: { google: site.googleVerification },
    category: "technology",
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = await getSnapshot();
  const { profile } = snapshot;
  const site = toSite(snapshot);

  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={cn(rubik.variable, playfairDisplay.variable)}
    >
      <body suppressHydrationWarning>
        <JsonLd
          url={site.url}
          name={profile.fullName}
          role={profile.headline ?? ""}
          description={site.description}
          location={profile.location ?? ""}
          email={profile.email ?? ""}
          links={profile.socials.map(({ url }) => url)}
          image={site.ogImage}
        />
        <AppProviders>
          {children}
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
