import { ArrowRight } from 'lucide-react';
import LeadButton from '@/components/public/LeadButton';
import PageHeader from '@/components/public/PageHeader';
import ProgressTimeline from '@/components/public/ProgressTimeline';
import Reveal from '@/components/public/Reveal';
import SectionHeading from '@/components/public/SectionHeading';
import { CONSTRUCTION_STAGES } from '@/lib/content';
import type { ProjectDTO, ProgressUpdateDTO } from '@/lib/types';

const STAGE_STYLES = {
  done: { dot: 'bg-[var(--site-ok)]', label: 'выполнено' },
  active: { dot: 'bg-[var(--site-accent)]', label: 'в работе' },
  next: { dot: 'bg-[var(--site-line-strong)]', label: 'далее' },
} as const;

export default function ProgressPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const multiBuilding = project.buildings.length > 1;
  const updates: Array<ProgressUpdateDTO & { buildingName?: string }> = project.buildings.flatMap(
    (building) =>
      building.progressUpdates.map((update) => ({
        ...update,
        buildingName: multiBuilding ? building.name : undefined,
      })),
  );
  const mainBuilding = project.buildings[0];

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Ход строительства"
        title={
          <>
            Стройка <em>без ретуши.</em>
          </>
        }
        description="Фото с площадки, этапы работ и ключевые даты. Дом введён в эксплуатацию 6 декабря 2021 года — ниже хронология строительства."
        crumbs={[{ label: 'Ход стройки' }]}
        aside={
          <div className="surface-panel rounded-[12px] p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">Ввод в эксплуатацию</div>
            <div className="font-display mt-3 text-[clamp(2rem,3.6vw,2.8rem)] leading-none text-[var(--site-panel-accent)]">
              {mainBuilding?.completionDate || 'по графику'}
            </div>
            <p className="mt-4 text-[13px] leading-relaxed opacity-65">
              Разрешение на ввод получено 6 декабря 2021 года. Ход работ и документы по дому опубликованы открыто.
            </p>
          </div>
        }
      />

      <section>
        <div className="container-x pb-14 pt-8 md:pb-20 md:pt-10">
          <Reveal>
            <ProgressTimeline
              updates={updates}
              progress={mainBuilding?.progress ?? 0}
              completionDate={mainBuilding?.completionDate || 'уточняется'}
            />
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="Этапы работ"
            title={
              <>
                Что уже <em>сделано.</em>
              </>
            }
            description="От фундамента до благоустройства — ключевые этапы строительства дома."
          />

          <ol className="mt-10 grid gap-0 border-t border-[var(--site-line)] md:grid-cols-2">
            {CONSTRUCTION_STAGES.map((stage, index) => {
              const style = STAGE_STYLES[stage.status as keyof typeof STAGE_STYLES] ?? STAGE_STYLES.next;
              return (
                <Reveal
                  key={stage.title}
                  as="li"
                  delay={index * 70}
                  variant={index % 2 === 0 ? 'left' : 'right'}
                  className="flex items-start gap-5 border-b border-[var(--site-line)] py-6 md:pr-8 md:odd:border-r md:odd:border-[var(--site-line)] md:even:pl-8"
                >
                  <span className="font-mono w-7 flex-none pt-1 text-[11px] tracking-[0.12em] text-[var(--site-text-3)]">
                    0{index + 1}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--site-text)]">
                      {stage.title}
                    </h3>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-[var(--site-text-2)]">
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {style.label}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      <section>
        <div className="container-x section-pad">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <Reveal variant="left" className="lg:col-span-8">
              <div className="eyebrow">Посмотреть вживую</div>
              <h2 className="font-display mt-5 max-w-3xl text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[1.02] text-[var(--site-text)]">
                Приезжайте на <em>площадку.</em>
              </h2>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--site-text-2)]">
                Покажем дом, свободные квартиры и виды из окон. Ответим на вопросы о сроках, отделке и ипотеке.
              </p>
            </Reveal>
            <Reveal variant="right" delay={120} className="lg:col-span-4">
              <LeadButton request={{ type: 'VIEWING' }} className="btn btn-dark w-full">
                Записаться на просмотр
                <ArrowRight size={16} />
              </LeadButton>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
