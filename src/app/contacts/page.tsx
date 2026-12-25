import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContactsPageContent from '@/components/pages/ContactsPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Контакты',
  description:
    'Отдел продаж СК «МИР» в Петрозаводске: адрес офиса на ул. Гоголя, 23, телефоны, часы работы, карта и форма обратной связи.',
  alternates: { canonical: '/contacts' },
};

export default async function ContactsPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <ContactsPageContent project={project} />
    </ProjectShell>
  );
}
