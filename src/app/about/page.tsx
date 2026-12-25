import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutPageContent from '@/components/pages/AboutPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'О доме',
  description:
    'Жилой дом «Виданский» в Петрозаводске: пять этажей, 17 квартир, офис и 10 кладовых. Кирпично-монолитная технология, закрытый двор, введён в эксплуатацию 6 декабря 2021 года.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <AboutPageContent project={project} />
    </ProjectShell>
  );
}
