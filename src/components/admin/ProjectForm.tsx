'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Save, Trash2 } from 'lucide-react';
import UploadField from './UploadField';
import { ErrorBanner, FormField, PageHeader, SectionCard, SuccessBanner, adminFetch } from './ui';

interface ProjectFormState {
  name: string;
  shortName: string;
  slug: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  latitude: string;
  longitude: string;
  mapZoom: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  usp: string;
  advantages: string;
  phone: string;
  phoneSales: string;
  email: string;
  telegram: string;
  whatsapp: string;
  metrikaId: string;
  ogImage: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: string;
}

const EMPTY: ProjectFormState = {
  name: '',
  shortName: 'СК «МИР»',
  slug: '',
  tagline: '',
  description: '',
  address: '',
  city: 'Петрозаводск',
  latitude: '61.780174',
  longitude: '34.355483',
  mapZoom: '17',
  heroTitle: '',
  heroSubtitle: '',
  heroImage: '/images/house/hero.jpg',
  usp: '',
  advantages: '',
  phone: '+7 (8142) 59-00-00',
  phoneSales: '',
  email: 'info@mir-sk.ru',
  telegram: '',
  whatsapp: '',
  metrikaId: '',
  ogImage: '/og-image.jpg',
  isPublished: true,
  isFeatured: false,
  sortOrder: '0',
};

function toForm(project: Record<string, unknown>): ProjectFormState {
  const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  const usp = Array.isArray(project.usp) ? (project.usp as string[]).join('\n') : '';
  const advantages = Array.isArray(project.advantages)
    ? (project.advantages as Array<{ title: string; text: string }>)
        .map((item) => `${item.title} | ${item.text}`)
        .join('\n')
    : '';
  return {
    name: str(project.name),
    shortName: str(project.shortName),
    slug: str(project.slug),
    tagline: str(project.tagline),
    description: str(project.description),
    address: str(project.address),
    city: str(project.city),
    latitude: str(project.latitude),
    longitude: str(project.longitude),
    mapZoom: str(project.mapZoom),
    heroTitle: str(project.heroTitle),
    heroSubtitle: str(project.heroSubtitle),
    heroImage: str(project.heroImage) || '/images/house/hero.jpg',
    usp,
    advantages,
    phone: str(project.phone),
    phoneSales: str(project.phoneSales),
    email: str(project.email),
    telegram: str(project.telegram),
    whatsapp: str(project.whatsapp),
    metrikaId: str(project.metrikaId),
    ogImage: str(project.ogImage),
    isPublished: Boolean(project.isPublished),
    isFeatured: Boolean(project.isFeatured),
    sortOrder: str(project.sortOrder ?? 0),
  };
}

export default function ProjectForm({ projectId }: { projectId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(projectId);
  const [form, setForm] = useState<ProjectFormState>(EMPTY);
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;
    let cancelled = false;
    adminFetch<{ project: Record<string, unknown> }>(`/api/admin/projects/${projectId}`)
      .then((data) => {
        if (cancelled) return;
        setForm(toForm(data.project));
        setSlug(String(data.project.slug || ''));
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  function set<K extends keyof ProjectFormState>(key: K, value: ProjectFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!form.name.trim()) return setError('Укажите название объекта');
    if (!form.tagline.trim()) return setError('Укажите короткое описание');
    if (!form.description.trim()) return setError('Добавьте описание объекта');
    if (!form.address.trim()) return setError('Укажите адрес');
    if (!form.heroTitle.trim()) return setError('Укажите заголовок главного экрана');
    if (!form.heroSubtitle.trim()) return setError('Укажите подзаголовок главного экрана');
    if (!form.phone.trim()) return setError('Укажите телефон');
    if (!form.email.trim()) return setError('Укажите email');

    const payload = {
      ...form,
      slug: slug.trim(),
      latitude: parseFloat(form.latitude.replace(',', '.')) || 61.789,
      longitude: parseFloat(form.longitude.replace(',', '.')) || 34.358,
      mapZoom: Number(form.mapZoom) || 15,
      sortOrder: Number(form.sortOrder) || 0,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await adminFetch(`/api/admin/projects/${projectId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setSuccess('Изменения сохранены. На сайте уже обновлено.');
      } else {
        const data = await adminFetch<{ ok: boolean; id: string }>('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        router.push(`/admin/projects/${data.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!projectId) return;
    if (!window.confirm('Удалить объект вместе со всеми корпусами, помещениями, документами и заявками? Действие необратимо.')) return;
    try {
      await adminFetch(`/api/admin/projects/${projectId}`, { method: 'DELETE' });
      router.push('/admin/projects');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-sm text-muted">Загрузка…</div>;
  }

  return (
    <div>
      <Link href="/admin/projects" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} />
        К списку объектов
      </Link>
      <PageHeader
        title={isEdit ? form.name || 'Объект' : 'Новый объект'}
        subtitle="Объект — это жилой комплекс или дом. Внутри него создаются корпуса, помещения, фотоотчёты и документы."
        actions={
          isEdit ? (
            <>
              {slug ? (
                <a
                  href={`/objects/${slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <ExternalLink size={14} />
                  Страница объекта
                </a>
              ) : null}
              <button type="button" onClick={handleDelete} className="btn btn-outline btn-sm !text-red-600">
                <Trash2 size={15} />
                Удалить
              </button>
            </>
          ) : null
        }
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 xl:grid-cols-2">
          <SectionCard title="Основное">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Название объекта *" className="sm:col-span-2">
                <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Жилой дом «Виданский»" />
              </FormField>
              <FormField label="Короткое имя компании / бренда">
                <input className="input" value={form.shortName} onChange={(e) => set('shortName', e.target.value)} placeholder="СК «МИР»" />
              </FormField>
              <FormField label="Адрес (slug)" hint={isEdit ? 'Меняйте осторожно — изменится ссылка на страницу' : 'Латиницей, например vidanskiy'}>
                <input className="input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="vidanskiy" />
              </FormField>
              <FormField label="Короткое описание (tagline) *" className="sm:col-span-2">
                <input className="input" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Малоквартирный дом бизнес-класса в центре Петрозаводска" />
              </FormField>
              <FormField label="Описание объекта *" className="sm:col-span-2">
                <textarea className="input min-h-[110px] resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} />
              </FormField>
              <FormField label="Адрес *">
                <input className="input" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="г. Петрозаводск, ул. Гоголя, 23" />
              </FormField>
              <FormField label="Город">
                <input className="input" value={form.city} onChange={(e) => set('city', e.target.value)} />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Главный экран">
            <div className="space-y-4">
              <FormField label="Заголовок на главном экране *">
                <input className="input" value={form.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} />
              </FormField>
              <FormField label="Подзаголовок на главном экране *">
                <textarea className="input min-h-[80px] resize-y" value={form.heroSubtitle} onChange={(e) => set('heroSubtitle', e.target.value)} />
              </FormField>
              <UploadField
                label="Фоновое изображение главного экрана"
                value={form.heroImage}
                onChange={(url) => set('heroImage', url)}
                hint="Рекомендуем горизонтальное фото или рендер от 1920 px по ширине."
              />
              <FormField label="Преимущества (USP)" hint="По одному в строке — показываются галочками на главном экране">
                <textarea className="input min-h-[100px] resize-y" value={form.usp} onChange={(e) => set('usp', e.target.value)} />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Карточки преимуществ" description="Формат строки: Заголовок | Описание">
            <FormField label="Преимущества блока «О проекте»">
              <textarea
                className="input min-h-[170px] resize-y"
                value={form.advantages}
                onChange={(e) => set('advantages', e.target.value)}
                placeholder={'Кирпично-монолитный дом | Тёплые стены и тишина между квартирами\nЗакрытый двор | Без машин, с детской площадкой'}
              />
            </FormField>
          </SectionCard>

          <SectionCard title="Контакты и карта">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Телефон *">
                <input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              </FormField>
              <FormField label="Телефон отдела продаж">
                <input className="input" value={form.phoneSales} onChange={(e) => set('phoneSales', e.target.value)} />
              </FormField>
              <FormField label="Email *">
                <input className="input" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </FormField>
              <FormField label="Telegram (ссылка)">
                <input className="input" value={form.telegram} onChange={(e) => set('telegram', e.target.value)} placeholder="https://t.me/..." />
              </FormField>
              <FormField label="WhatsApp (ссылка)">
                <input className="input" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="https://wa.me/..." />
              </FormField>
              <FormField label="ID счётчика Яндекс.Метрики" hint="Только цифры. Если пусто — берётся из NEXT_PUBLIC_YM_ID">
                <input className="input" value={form.metrikaId} onChange={(e) => set('metrikaId', e.target.value.replace(/\D/g, ''))} placeholder="12345678" />
              </FormField>
              <FormField label="Широта">
                <input className="input" value={form.latitude} onChange={(e) => set('latitude', e.target.value)} />
              </FormField>
              <FormField label="Долгота">
                <input className="input" value={form.longitude} onChange={(e) => set('longitude', e.target.value)} />
              </FormField>
              <FormField label="Масштаб карты">
                <input className="input" type="number" value={form.mapZoom} onChange={(e) => set('mapZoom', e.target.value)} />
              </FormField>
              <FormField label="Порядок вывода">
                <input className="input" type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
              </FormField>
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Публикация">
          <div className="grid gap-4 sm:grid-cols-2">
            <UploadField
              label="Open Graph — картинка для мессенджеров и соцсетей"
              value={form.ogImage}
              onChange={(url) => set('ogImage', url)}
              hint="Рекомендуемый размер 1200×630. Используется в превью ссылок Telegram, VK, WhatsApp."
            />
            <div className="flex flex-col justify-center gap-3">
              <label className="flex items-center gap-2.5 text-sm text-ink">
                <input type="checkbox" className="h-4 w-4 accent-[#9d7b4f]" checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />
                Опубликован на сайте
              </label>
              <label className="flex items-center gap-2.5 text-sm text-ink">
                <input type="checkbox" className="h-4 w-4 accent-[#9d7b4f]" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} />
                Показывать на главной странице (основной объект)
              </label>
            </div>
          </div>
        </SectionCard>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button type="submit" className="btn btn-dark" disabled={saving}>
            <Save size={16} />
            {saving ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Создать объект'}
          </button>
          <Link href="/admin/projects" className="btn btn-outline">
            Отмена
          </Link>
          {isEdit ? (
            <Link href={`/admin/buildings?projectId=${projectId}`} className="text-xs font-semibold text-sand-dark hover:text-ink sm:ml-auto">
              Корпуса этого объекта →
            </Link>
          ) : null}
        </div>
      </form>
    </div>
  );
}
