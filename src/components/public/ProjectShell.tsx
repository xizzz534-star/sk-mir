import type { ReactNode } from 'react';
import IntroScreen from './IntroScreen';
import LeadProvider from './LeadProvider';
import ScrollProgress from './ScrollProgress';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';
import YandexMetrika from './YandexMetrika';
import type { ProjectDTO } from '@/lib/types';

export default function ProjectShell({
  project,
  basePath = '',
  children,
}: {
  project: ProjectDTO;
  basePath?: string;
  children: ReactNode;
}) {
  const metrikaId = project.metrikaId || process.env.NEXT_PUBLIC_YM_ID || '';
  const units = project.buildings.flatMap((b) => b.units);
  const apartmentsCount = units.filter((u) => u.type === 'APARTMENT').length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    name: project.name,
    description: project.description,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    image: project.ogImage || '/og-image.jpg',
    address: {
      '@type': 'PostalAddress',
      streetAddress: project.address,
      addressLocality: project.city,
      addressCountry: 'RU',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: project.latitude,
      longitude: project.longitude,
    },
    numberOfAccommodationUnits: apartmentsCount,
    telephone: project.phoneSales || project.phone,
    email: project.email,
  };

  return (
    <LeadProvider project={project}>
      <IntroScreen projectName={project.name} city={project.city} />
      <div className="site-shell relative min-h-screen">
        <YandexMetrika counterId={metrikaId} />
        <ScrollProgress />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <SiteHeader project={project} basePath={basePath} />
        <main className="page-enter">{children}</main>
        <SiteFooter project={project} basePath={basePath} />
      </div>
    </LeadProvider>
  );
}
