import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import UsefulPageContent from '@/components/pages/UsefulPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Полезное покупателю',
  description:
    'Гид покупателя новостройки: как выбрать квартиру, зачем нужны ДДУ и эскроу, как купить из другого города, словарь терминов и чек-лист документов.',
  alternates: { canonical: '/useful' },
};

export default async function UsefulPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <UsefulPageContent project={project} />
    </ProjectShell>
  );
}
