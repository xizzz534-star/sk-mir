import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FaqPageContent from '@/components/pages/FaqPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Вопросы и ответы',
  description:
    'Ответы на частые вопросы о покупке квартиры в новостройке: бронирование, ДДУ и эскроу, рассрочка, ипотека, материнский капитал, военная ипотека, налоговый вычет и отделка.',
  alternates: { canonical: '/faq' },
};

export default async function FaqPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <FaqPageContent project={project} />
    </ProjectShell>
  );
}
