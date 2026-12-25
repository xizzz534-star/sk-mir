import { Clock, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import ContactForm from './ContactForm';
import { formatPhoneHref } from '@/lib/format';
import type { ProjectDTO } from '@/lib/types';

export default function ContactsSection({ project }: { project: ProjectDTO }) {
  const lon = project.longitude;
  const lat = project.latitude;
  const mapSrc = `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=${project.mapZoom}&pt=${lon},${lat},pm2rdm`;
  const mapLink = `https://yandex.ru/maps/?ll=${lon}%2C${lat}&z=${project.mapZoom}&pt=${lon},${lat},pm2rdm`;
  const routeLink = `https://yandex.ru/maps/?rtext=~${lat},${lon}&rtt=auto`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-5">
      <div className="flex flex-col gap-4">
        <div className="glass-panel overflow-hidden">
          <iframe
            src={mapSrc}
            title={`Карта: ${project.address}`}
            className="h-[340px] w-full sm:h-[420px]"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="flex flex-col justify-between gap-3 border-t border-[var(--site-line)] p-5 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-start gap-2.5">
              <MapPin size={17} className="mt-0.5 flex-none text-[var(--site-accent)]" />
              <div>
                <div className="text-[13px] font-semibold text-[var(--site-text)]">{project.address}</div>
                <div className="text-[11px] text-[var(--site-text-3)]">
                  Офис продаж · 185031, заезд со стороны ул. Красноармейской
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={mapLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                Карта
              </a>
              <a href={routeLink} target="_blank" rel="noopener noreferrer" className="btn btn-dark btn-sm">
                Маршрут
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass-panel p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--site-text-3)]">
              <Phone size={13} className="text-[var(--site-accent)]" />
              Отдел продаж
            </div>
            {project.phoneSales ? (
              <a
                href={formatPhoneHref(project.phoneSales)}
                className="mt-2.5 block text-[17px] font-semibold tracking-[-0.02em] text-[var(--site-text)] hover:text-[var(--site-accent)]"
              >
                {project.phoneSales}
              </a>
            ) : null}
            <a
              href={formatPhoneHref(project.phone)}
              className="mt-0.5 block text-[14px] text-[var(--site-text-2)] hover:text-[var(--site-text)]"
            >
              {project.phone}
            </a>
            <a
              href={`mailto:${project.email}`}
              className="mt-0.5 block break-all text-[13px] text-[var(--site-text-2)] hover:text-[var(--site-text)]"
            >
              {project.email}
            </a>
          </div>

          <div className="glass-panel flex flex-col p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--site-text-3)]">
              <Clock size={13} className="text-[var(--site-accent)]" />
              Часы работы
            </div>
            <div className="mt-2.5 text-[17px] font-semibold tracking-[-0.02em] text-[var(--site-text)]">
              Пн–Пт: 9:00–17:00
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--site-text-3)]">
              Перерыв 12:00–13:00 · с 17:00 до 19:00 — по записи
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--site-text-3)]">
              Сб — по записи · Вс — выходной
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.telegram ? (
                <a href={project.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                  <Send size={13} />
                  Telegram
                </a>
              ) : null}
              {project.whatsapp ? (
                <a href={project.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                  <MessageCircle size={13} />
                  WhatsApp
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel flex flex-col p-7 sm:p-9">
        <div className="eyebrow">Обратная связь</div>
        <h3 className="font-display mt-4 text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.02] tracking-[-0.045em] text-[var(--site-text)]">
          Остались <span style={{ color: 'var(--site-accent)' }}>вопросы?</span>
        </h3>
        <p className="mt-3 text-[14px] leading-relaxed text-[var(--site-text-2)]">
          Оставьте контакты — перезвоним, расскажем о свободных квартирах и подберём время для просмотра.
        </p>
        <div className="mt-7">
          <ContactForm projectId={project.id} buildingId={project.buildings[0]?.id} />
        </div>
      </div>
    </div>
  );
}
