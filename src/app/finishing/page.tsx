import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FinishingPageContent from '@/components/pages/FinishingPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Отделка под ключ',
  description:
    'Отделка квартир под ключ в СК «МИР»: комплектации «Базовая», «Комфорт», «Улучшенная» и индивидуальная. Бесплатный расчёт, фиксированная цена, гарантия 1 год.',
  alternates: { canonical: '/finishing' },
};

export default async function FinishingPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <FinishingPageContent project={project} />
    </ProjectShell>
  );
}
