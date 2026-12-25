import { Suspense } from 'react';
import Catalog from '@/components/public/Catalog';
import PageHeader from '@/components/public/PageHeader';
import StatValue from '@/components/public/StatValue';
import type { ProjectDTO } from '@/lib/types';

export default function ApartmentsPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const units = project.buildings.flatMap((building) => building.units);
  const apartments = units.filter((unit) => unit.type === 'APARTMENT');
  const available = apartments.filter((unit) => unit.status === 'AVAILABLE').length;
  const reserved = apartments.filter((unit) => unit.status === 'RESERVED').length;
  const sold = apartments.filter((unit) => unit.status === 'SOLD').length;

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Каталог помещений"
        title={
          <>
            Квартиры, офис и <em>кладовые.</em>
          </>
        }
        description="Интерактивная шахматка по этажам, фильтры по комнатности, площади, цене и статусу. Нажмите на помещение — покажем планировку, цену и платёж по ипотеке."
        crumbs={[{ label: 'Квартиры' }]}
        aside={
          <div className="glass-panel grid grid-cols-3 gap-4 p-6">
            {[
              { label: 'В продаже', value: available, color: 'var(--site-ok)' },
              { label: 'Забронировано', value: reserved, color: 'var(--site-warn)' },
              { label: 'Продано', value: sold, color: 'var(--site-sold)' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--site-text-3)]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.label}
                </div>
                <div className="font-display mt-2 text-[32px] leading-none text-[var(--site-text)]">
                  <StatValue value={String(item.value)} />
                </div>
              </div>
            ))}
            <div className="col-span-3 border-t border-[var(--site-line)] pt-3 text-[12px] text-[var(--site-text-3)]">
              Всего {apartments.length} квартир · {units.filter((unit) => unit.type === 'OFFICE').length} офис ·{' '}
              {units.filter((unit) => unit.type === 'STORAGE').length} кладовых
            </div>
          </div>
        }
      />

      <Suspense
        fallback={
          <div className="container-x pb-14 pt-8 md:pb-20 md:pt-10">
            <div className="glass-panel flex min-h-[320px] items-center justify-center px-6 py-16 text-sm text-[var(--site-text-3)]">
              Загружаем шахматку и планировки…
            </div>
          </div>
        }
      >
        <Catalog project={project} hideHeader />
      </Suspense>
    </>
  );
}
