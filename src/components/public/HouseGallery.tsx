import Reveal from './Reveal';
import SectionHeading from './SectionHeading';

const GALLERY = [
  {
    src: '/images/house/render-1.jpg',
    alt: 'Северный фасад дома: угловая секция со стеклянной лестницей',
    label: 'Северный фасад',
    className: 'md:col-span-7 md:row-span-2',
  },
  {
    src: '/images/house/render-4.jpg',
    alt: 'Двор дома: вид с деревьями и входной группой',
    label: 'Входная группа',
    className: 'md:col-span-5',
  },
  {
    src: '/images/house/render-3.jpg',
    alt: 'Вид на дом сверху: кирпичный фасад и акцентная секция',
    label: 'Фасад во двор',
    className: 'md:col-span-5',
  },
  {
    src: '/images/house/render-2.jpg',
    alt: 'Внутренний двор с детской площадкой',
    label: 'Двор без машин',
    className: 'md:col-span-6',
  },
  {
    src: '/images/house/render-5.jpg',
    alt: 'Южный фасад с панорамным остеклением лестницы',
    label: 'Панорамное остекление',
    className: 'md:col-span-6',
  },
];

export default function HouseGallery({
  basePath = '',
}: {
  basePath?: string;
}) {
  return (
    <section className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
      <div className="container-x section-pad">
        <SectionHeading
          eyebrow="Архитектура"
          title={
            <>
              Дом <em>в деталях.</em>
            </>
          }
          description="Пять этажей, керамический кирпич, панорамное остекление лестниц и закрытый двор. Визуализации фасадов и реальные кадры со строительной площадки."
          basePath={basePath}
        />

        <div className="mt-10 grid auto-rows-[190px] gap-3 sm:auto-rows-[230px] md:auto-rows-[250px] md:grid-cols-12">
          {GALLERY.map((image, index) => (
            <Reveal
              key={image.src}
              delay={index * 60}
              variant="scale"
              className={`${image.className} h-full`}
            >
              <figure className="group relative h-full overflow-hidden rounded-[8px] border border-[var(--site-line)] bg-[var(--site-soft)]">
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="photo-editorial h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.035]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-transparent opacity-80" />
                <figcaption className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/85">
                    {image.label}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.16em] text-white/45">
                    0{index + 1}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
