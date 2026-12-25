import { FileCheck2, LockKeyhole, Scale } from 'lucide-react';
import DocumentsSection from '@/components/public/DocumentsSection';
import PageHeader from '@/components/public/PageHeader';
import Reveal from '@/components/public/Reveal';
import type { DocumentDTO, ProjectDTO } from '@/lib/types';

const PRINCIPLES = [
  {
    icon: LockKeyhole,
    title: 'Счёт эскроу',
    text: 'Деньги покупателя хранятся на защищённом счёте в уполномоченном банке. Застройщик получает их только после ввода дома в эксплуатацию.',
  },
  {
    icon: Scale,
    title: '214-ФЗ',
    text: 'Договор долевого участия регистрируется в Росреестре. Все условия — площадь, цена, срок сдачи — зафиксированы в ДДУ.',
  },
  {
    icon: FileCheck2,
    title: 'Открытые данные',
    text: 'Разрешение на строительство, проектная декларация и заключение экспертизы доступны для скачивания без регистрации.',
  },
];

export default function DocumentsPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const multiBuilding = project.buildings.length > 1;
  const documents: Array<DocumentDTO & { buildingName?: string }> = project.buildings.flatMap((building) =>
    building.documents.map((doc) => ({
      ...doc,
      buildingName: multiBuilding ? building.name : undefined,
    })),
  );
  const building = project.buildings[0];

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Документация"
        title={
          <>
            Документы <em>открыты.</em>
          </>
        }
        description="Разрешение на строительство, проектная декларация и заключение экспертизы. Скачивайте в один клик — без регистрации и лишних вопросов."
        crumbs={[{ label: 'Документы' }]}
        aside={
          <div className="glass-panel p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
              Объект
            </div>
            <div className="font-display mt-2.5 text-[28px] leading-none text-[var(--site-text)]">
              {project.name}
            </div>
            <div className="mt-3 text-[13px] leading-relaxed text-[var(--site-text-2)]">
              {project.address}
              <br />
              Введён в эксплуатацию — {building?.completionDate || 'по графику'}
            </div>
          </div>
        }
      />

      <section>
        <div className="container-x pb-14 pt-8 md:pb-20 md:pt-10">
          <Reveal variant="fade">
            <DocumentsSection documents={documents} />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <Reveal>
            <div className="eyebrow">Надёжность сделки</div>
            <h2 className="font-display mt-5 max-w-2xl text-[clamp(2rem,4vw,3.4rem)] leading-[1.04] text-[var(--site-text)]">
              Покупка <em>под защитой закона.</em>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={index * 90} className="h-full">
                  <div className="glass-panel glass-panel-hover h-full p-6 sm:p-7">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--site-line)] text-[var(--site-accent)]">
                      <Icon size={19} />
                    </span>
                    <h3 className="font-display mt-6 text-[24px] leading-[1.08] text-[var(--site-text)]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--site-text-2)]">{item.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
