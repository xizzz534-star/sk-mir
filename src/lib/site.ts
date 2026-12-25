export const NAV_ITEMS = [
  { path: '/', label: 'Главная' },
  { path: '/about', label: 'О доме' },
  { path: '/apartments', label: 'Квартиры' },
  { path: '/progress', label: 'Ход стройки' },
  { path: '/purchase', label: 'Покупка' },
  { path: '/documents', label: 'Документы' },
  { path: '/contacts', label: 'Контакты' },
] as const;

export function siteHref(basePath: string, path: string) {
  if (!basePath) return path;
  return path === '/' ? basePath : `${basePath}${path}`;
}

export function isNavActive(pathname: string | null, basePath: string, path: string) {
  if (!pathname) return false;
  const href = siteHref(basePath, path);
  if (path === '/') return pathname === href || pathname === `${href}/`;
  return pathname === href || pathname.startsWith(`${href}/`);
}
