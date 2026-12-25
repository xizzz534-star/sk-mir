import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import HomePageContent from '@/components/pages/HomePageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getProjectBySlug, getProjectCards } from '@/lib/data';

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const projects = await getProjectCards();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Объект не найден' };
  const title = `${project.name} — ${project.tagline}`;
  const description = project.heroSubtitle || project.tagline;
  return {
    title,
    description,
    alternates: { canonical: `/objects/${project.slug}` },
    openGraph: {
      title,
      description,
      url: `/objects/${project.slug}`,
      images: [{ url: project.ogImage || '/og-image.jpg', width: 1200, height: 630, alt: project.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [project.ogImage || '/og-image.jpg'],
    },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const basePath = `/objects/${project.slug}`;
  return (
    <ProjectShell project={project} basePath={basePath}>
      <HomePageContent project={project} basePath={basePath} />
    </ProjectShell>
  );
}
