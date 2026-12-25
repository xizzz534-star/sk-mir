import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutPageContent from '@/components/pages/AboutPageContent';
import ApartmentsPageContent from '@/components/pages/ApartmentsPageContent';
import ContactsPageContent from '@/components/pages/ContactsPageContent';
import DocumentsPageContent from '@/components/pages/DocumentsPageContent';
import FaqPageContent from '@/components/pages/FaqPageContent';
import FinishingPageContent from '@/components/pages/FinishingPageContent';
import ProgressPageContent from '@/components/pages/ProgressPageContent';
import PurchasePageContent from '@/components/pages/PurchasePageContent';
import UsefulPageContent from '@/components/pages/UsefulPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getProjectBySlug, getProjectCards } from '@/lib/data';
import type { ProjectDTO } from '@/lib/types';

const SECTIONS = [
  'about',
  'apartments',
  'progress',
  'purchase',
  'documents',
  'contacts',
  'faq',
  'finishing',
  'useful',
] as const;
type Section = (typeof SECTIONS)[number];

type Params = Promise<{ slug: string; section: string[] }>;

const SECTION_META: Record<Section, { title: string; description: (project: ProjectDTO) => string }> = {
  about: {
    title: 'О доме',
    description: (project) => project.description,
  },
  apartments: {
    title: 'Квартиры и помещения',
    description: () =>
      'Каталог квартир, офиса и кладовых: интерактивная шахматка, планировки, фильтры по комнатности, площади, цене и статусу.',
  },
  progress: {
    title: 'Ход строительства',
    description: () =>
      'Ход строительства: фотоотчёты с площадки, этапы работ и ввод в эксплуатацию.',
  },
  purchase: {
    title: 'Способы покупки',
    description: () =>
      'Ипотека, рассрочка от застройщика, материнский капитал и полная оплата. Ипотечный калькулятор и схема сделки.',
  },
  documents: {
    title: 'Документы',
    description: () => 'Разрешение на строительство, проектная декларация и заключение экспертизы. Скачать PDF.',
  },
  contacts: {
    title: 'Контакты',
    description: () => 'Отдел продаж: адрес офиса на ул. Гоголя, 23, телефоны, часы работы, карта и форма обратной связи.',
  },
  faq: {
    title: 'Вопросы и ответы',
    description: () =>
      'Ответы на частые вопросы о покупке квартиры: бронирование, ДДУ и эскроу, рассрочка, ипотека, материнский капитал, налоговый вычет и отделка.',
  },
  finishing: {
    title: 'Отделка под ключ',
    description: () =>
      'Отделка квартир под ключ: комплектации, состав работ, этапы, примеры цен и гарантия 1 год.',
  },
  useful: {
    title: 'Полезное покупателю',
    description: () =>
      'Гид покупателя новостройки: как выбрать квартиру, ДДУ и эскроу, покупка из другого города, словарь терминов и чек-лист.',
  },
};

function isSection(value: string): value is Section {
  return (SECTIONS as readonly string[]).includes(value);
}

export async function generateStaticParams() {
  const projects = await getProjectCards();
  return projects.flatMap((project) => SECTIONS.map((section) => ({ slug: project.slug, section: [section] })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, section } = await params;
  const key = section[0];
  if (!key || section.length !== 1 || !isSection(key)) return { title: 'Страница не найдена' };
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Объект не найден' };
  const meta = SECTION_META[key];
  return {
    title: `${meta.title} — ${project.name}`,
    description: meta.description(project),
    alternates: { canonical: `/objects/${project.slug}/${key}` },
    openGraph: {
      title: `${meta.title} — ${project.name}`,
      description: meta.description(project),
      url: `/objects/${project.slug}/${key}`,
      images: [{ url: project.ogImage || '/og-image.jpg', width: 1200, height: 630, alt: project.name }],
    },
  };
}

export default async function ProjectSectionPage({ params }: { params: Params }) {
  const { slug, section } = await params;
  const key = section[0];
  if (!key || section.length !== 1 || !isSection(key)) notFound();
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const basePath = `/objects/${project.slug}`;

  return (
    <ProjectShell project={project} basePath={basePath}>
      {key === 'about' ? <AboutPageContent project={project} basePath={basePath} /> : null}
      {key === 'apartments' ? <ApartmentsPageContent project={project} basePath={basePath} /> : null}
      {key === 'progress' ? <ProgressPageContent project={project} basePath={basePath} /> : null}
      {key === 'purchase' ? <PurchasePageContent project={project} basePath={basePath} /> : null}
      {key === 'documents' ? <DocumentsPageContent project={project} basePath={basePath} /> : null}
      {key === 'contacts' ? <ContactsPageContent project={project} basePath={basePath} /> : null}
      {key === 'faq' ? <FaqPageContent project={project} basePath={basePath} /> : null}
      {key === 'finishing' ? <FinishingPageContent project={project} basePath={basePath} /> : null}
      {key === 'useful' ? <UsefulPageContent project={project} basePath={basePath} /> : null}
    </ProjectShell>
  );
}
