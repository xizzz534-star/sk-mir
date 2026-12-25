import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PurchasePageContent from '@/components/pages/PurchasePageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Способы покупки',
  description:
    'Ипотека от 6%, рассрочка от застройщика, материнский капитал и полная оплата. Ипотечный калькулятор и пошаговая схема сделки по 214-ФЗ.',
  alternates: { canonical: '/purchase' },
};

export default async function PurchasePage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <PurchasePageContent project={project} />
    </ProjectShell>
  );
}
