import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/features/projects/components/ProjectPage";
import {
  hasStory,
  toProjectStory,
} from "@/features/projects/services/projects.service";
import { getSnapshot } from "@/lib/api/snapshot";
import { toSite } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function findProject(params: PageProps["params"]) {
  const { slug } = await params;
  const { projects } = await getSnapshot();
  return projects.find((project) => project.slug === slug);
}

export async function generateStaticParams() {
  const { projects } = await getSnapshot();
  return projects.filter(hasStory).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const project = await findProject(params);
  if (!project) return {};

  const site = toSite(await getSnapshot());
  const title = project.title;
  const description = project.description || undefined;
  const image = project.coverImageUrl || site.ogImage;
  const url = `${site.url}/projects/${project.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      title,
      description,
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: site.twitterCard,
      title,
      description,
      creator: site.twitterHandle,
      images: [image],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const project = await findProject(params);
  if (!project) notFound();
  return <ProjectPage project={toProjectStory(project)} />;
}
