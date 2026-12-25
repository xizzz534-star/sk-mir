import ContactsSection from '@/components/public/ContactsSection';
import PageHeader from '@/components/public/PageHeader';
import Reveal from '@/components/public/Reveal';
import type { ProjectDTO } from '@/lib/types';

export default function ContactsPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Контакты"
        title={
          <>
            Приезжайте <em>смотреть дом.</em>
          </>
        }
        description="Офис продаж — ул. Гоголя, 23, заезд со стороны ул. Красноармейской. Запишитесь на просмотр — покажем свободные квартиры, двор и виды из окон."
        crumbs={[{ label: 'Контакты' }]}
        aside={
          <div className="surface-panel rounded-[12px] p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">Офис продаж</div>
            <div className="mt-4 text-[16px] font-medium leading-snug">{project.address}</div>
            <div className="mt-4 grid gap-2 text-[13px] opacity-70">
              <div>Пн–Пт: 9:00–17:00, перерыв 12:00–13:00</div>
              <div>С 17:00 до 19:00 — по записи</div>
              <div>Сб — по записи · Вс — выходной</div>
            </div>
          </div>
        }
      />

      <section>
        <div className="container-x pb-14 pt-8 md:pb-20 md:pt-10">
          <Reveal variant="fade">
            <ContactsSection project={project} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
