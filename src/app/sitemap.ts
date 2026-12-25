import type { MetadataRoute } from 'next';
import { getProjectCards } from '@/lib/data';

const STATIC_PATHS = [
  '/',
  '/about',
  '/apartments',
  '/progress',
  '/purchase',
  '/documents',
  '/contacts',
  '/finishing',
  '/faq',
  '/useful',
  '/privacy',
  '/objects',
];

const OBJECT_SECTIONS = ['', '/about', '/apartments', '/progress', '/purchase', '/documents', '/contacts', '/finishing', '/faq', '/useful'];

function baseUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl();
  const now = new Date();
  const cards = await getProjectCards().catch(() => []);

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: path === '/' ? `${base}/` : `${base}${path}`,
    lastModified: now,
    changeFrequency: path === '/apartments' || path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : path === '/apartments' ? 0.9 : 0.7,
  }));

  const objectEntries: MetadataRoute.Sitemap = cards.flatMap((card) =>
    OBJECT_SECTIONS.map((section) => ({
      url: `${base}/objects/${card.slug}${section}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: section === '' ? 0.8 : 0.5,
    })),
  );

  return [...staticEntries, ...objectEntries];
}
