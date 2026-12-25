'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import UploadField from './UploadField';
import { ErrorBanner, FormField, PageHeader, SectionCard, SuccessBanner, adminFetch } from './ui';
import { UNIT_STATUS_LABELS, UNIT_TYPE_LABELS } from '@/lib/constants';
import type { UnitStatus, UnitType } from '@/lib/types';

interface BuildingOption {
  id: string;
  name: string;
  project: { id: string; name: string };
}

interface UnitFormState {
  buildingId: string;
  number: string;
  type: UnitType;
  rooms: string;
  floor: string;
  area: string;
  livingArea: string;
  kitchenArea: string;
  price: string;
  pricePerMeter: string;
  status: UnitStatus;
  layoutImage: string;
  description: string;
  features: string;
  ceilingHeight: string;
  balcony: string;
  bathroom: string;
  windowView: string;
  sortOrder: string;
}

const LAYOUT_PRESETS: Array<{ value: string; label: string }> = [
  { value: '/images/plans/plan-studio.svg', label: 'Студия' },
  { value: '/images/plans/plan-1.svg', label: '1-комнатная' },
  { value: '/images/plans/plan-2.svg', label: '2-комнатная' },
  { value: '/images/plans/plan-3.svg', label: '3-комнатная' },
  { value: '/images/plans/plan-office.svg', label: 'Офис' },
  { value: '/images/plans/plan-storage.svg', label: 'Кладовая' },
];

const EMPTY: UnitFormState = {
  buildingId: '',
  number: '',
  type: 'APARTMENT',
  rooms: '1',
  floor: '2',
  area: '',
  livingArea: '',
  kitchenArea: '',
  price: '',
  pricePerMeter: '',
  status: 'AVAILABLE',
  layoutImage: '/images/plans/plan-1.svg',
  description: '',
  features: '',
  ceilingHeight: '',
  balcony: '',
  bathroom: '',
  windowView: '',
  sortOrder: '0',
};

function toForm(unit: Record<string, unknown>): UnitFormState {
  const features = Array.isArray(unit.features) ? (unit.features as string[]).join('\n') : '';
  const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  return {
    buildingId: str(unit.buildingId),
    number: str(unit.number),
    type: (unit.type as UnitType) || 'APARTMENT',
    rooms: unit.rooms === null || unit.rooms === undefined ? '' : String(unit.rooms),
    floor: str(unit.floor ?? 1),
    area: str(unit.area),
    livingArea: str(unit.livingArea),
    kitchenArea: str(unit.kitchenArea),
    price: str(unit.price),
    pricePerMeter: str(unit.pricePerMeter),
    status: (unit.status as UnitStatus) || 'AVAILABLE',
    layoutImage: str(unit.layoutImage),
    description: str(unit.description),
    features,
    ceilingHeight: str(unit.ceilingHeight),
    balcony: str(unit.balcony),
    bathroom: str(unit.bathroom),
    windowView: str(unit.windowView),
    sortOrder: str(unit.sortOrder ?? 0),
  };
}

export default function UnitForm({ unitId }: { unitId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(unitId);
  const [form, setForm] = useState<UnitFormState>(EMPTY);
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const buildingsData = await adminFetch<{ buildings: BuildingOption[] }>('/api/admin/buildings');
        if (cancelled) return;
        setBuildings(buildingsData.buildings);
        if (unitId) {
          const data = await adminFetch<{ unit: Record<string, unknown> }>(`/api/admin/units/${unitId}`);
          if (cancelled) return;
          setForm(toForm(data.unit));
        } else {
          setForm((prev) => ({ ...prev, buildingId: buildingsData.buildings[0]?.id || '' }));
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [unitId]);

  const autoPerMeter = useMemo(() => {
    const price = parseFloat(form.price);
    const area = parseFloat(form.area);
    if (!Number.isFinite(price) || !Number.isFinite(area) || area <= 0) return '';
    return String(Math.round(price / area));
  }, [form.price, form.area]);

  function set<K extends keyof UnitFormState>(key: K, value: UnitFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function applyPreset(value: string) {
    set('layoutImage', value);
    if (value.includes('studio')) set('rooms', '0');
    if (value.includes('plan-1')) set('rooms', '1');
    if (value.includes('plan-2')) set('rooms', '2');
    if (value.includes('plan-3')) set('rooms', '3');
    if (value.includes('office')) set('type', 'OFFICE');
    if (value.includes('storage')) set('type', 'STORAGE');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.buildingId) return setError('Выберите корпус');
    if (!form.number.trim()) return setError('Укажите номер помещения');
    const area = parseFloat(form.area.replace(',', '.'));
    const price = parseFloat(form.price.replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(area) || area <= 0) return setError('Укажите площадь больше нуля');
    if (!Number.isFinite(price) || price <= 0) return setError('Укажите цену больше нуля');

    const payload = {
      buildingId: form.buildingId,
      number: form.number.trim(),
      type: form.type,
      rooms: form.type === 'APARTMENT' ? (form.rooms === '' ? null : Number(form.rooms)) : null,
      floor: Number(form.floor) || 1,
      area,
      livingArea: form.livingArea ? parseFloat(form.livingArea.replace(',', '.')) : null,
      kitchenArea: form.kitchenArea ? parseFloat(form.kitchenArea.replace(',', '.')) : null,
      price,
      pricePerMeter: form.pricePerMeter ? Math.round(Number(form.pricePerMeter)) : null,
      status: form.status,
      layoutImage: form.layoutImage.trim() || null,
      description: form.description.trim() || null,
      features: form.features,
      ceilingHeight: form.ceilingHeight ? parseFloat(form.ceilingHeight.replace(',', '.')) : null,
      balcony: form.balcony.trim() || null,
      bathroom: form.bathroom.trim() || null,
      windowView: form.windowView.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await adminFetch(`/api/admin/units/${unitId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setSuccess('Изменения сохранены. На сайте уже обновлено.');
      } else {
        await adminFetch('/api/admin/units', { method: 'POST', body: JSON.stringify(payload) });
        router.push('/admin/units');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!unitId) return;
    if (!window.confirm('Удалить помещение? Это действие нельзя отменить.')) return;
    try {
      await adminFetch(`/api/admin/units/${unitId}`, { method: 'DELETE' });
      router.push('/admin/units');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-muted">Загрузка формы…</div>
    );
  }

  return (
    <div>
      <Link href="/admin/units" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} />
        К списку помещений
      </Link>
      <PageHeader
        title={isEdit ? `Помещение ${form.number ? `№ ${form.number}` : ''}` : 'Новое помещение'}
        subtitle="Заполните карточку: она появится на шахматке и в карточке планировки на сайте."
        actions={
          isEdit ? (
            <button type="button" onClick={handleDelete} className="btn btn-outline btn-sm !text-red-600">
              <Trash2 size={15} />
              Удалить
            </button>
          ) : null
        }
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <SectionCard title="Основные параметры">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Корпус *">
                <select className="input" value={form.buildingId} onChange={(e) => set('buildingId', e.target.value)}>
                  <option value="">— выберите корпус —</option>
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.project.name} · {b.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Номер помещения *">
                <input
                  className="input"
                  value={form.number}
                  onChange={(e) => set('number', e.target.value)}
                  placeholder="Например, 12 или К-3"
                />
              </FormField>
              <FormField label="Тип помещения *">
                <select
                  className="input"
                  value={form.type}
                  onChange={(e) => {
                    const type = e.target.value as UnitType;
                    set('type', type);
                    if (type === 'APARTMENT' && !form.rooms) set('rooms', '1');
                    if (type === 'OFFICE' && !form.layoutImage) set('layoutImage', '/images/plans/plan-office.svg');
                    if (type === 'STORAGE' && !form.layoutImage) set('layoutImage', '/images/plans/plan-storage.svg');
                  }}
                >
                  {(Object.keys(UNIT_TYPE_LABELS) as UnitType[]).map((type) => (
                    <option key={type} value={type}>
                      {UNIT_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </FormField>
              {form.type === 'APARTMENT' ? (
                <FormField label="Комнатность">
                  <select className="input" value={form.rooms} onChange={(e) => set('rooms', e.target.value)}>
                    <option value="0">Студия</option>
                    <option value="1">1-комнатная</option>
                    <option value="2">2-комнатная</option>
                    <option value="3">3-комнатная</option>
                    <option value="4">4-комнатная</option>
                  </select>
                </FormField>
              ) : (
                <FormField label="Комнатность" hint="Для офиса и кладовой не используется">
                  <input className="input" value="—" disabled />
                </FormField>
              )}
              <FormField label="Этаж *" hint="Для подвала/цоколя укажите -1">
                <input
                  className="input"
                  type="number"
                  value={form.floor}
                  onChange={(e) => set('floor', e.target.value)}
                />
              </FormField>
              <FormField label="Статус">
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(UNIT_STATUS_LABELS) as UnitStatus[]).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => set('status', status)}
                      className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                        form.status === status
                          ? 'border-ink bg-ink text-white'
                          : 'border-line bg-white text-ink/65 hover:border-ink/25'
                      }`}
                    >
                      {UNIT_STATUS_LABELS[status]}
                    </button>
                  ))}
                </div>
              </FormField>
              <FormField label="Площадь, м² *">
                <input
                  className="input"
                  inputMode="decimal"
                  value={form.area}
                  onChange={(e) => set('area', e.target.value)}
                  placeholder="42,5"
                />
              </FormField>
              <FormField label="Цена, ₽ *">
                <input
                  className="input"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => set('price', e.target.value.replace(/\D/g, ''))}
                  placeholder="5500000"
                />
              </FormField>
              <FormField label="Цена за м², ₽" hint={autoPerMeter ? `Автоматически: ${autoPerMeter} ₽/м²` : 'Посчитается автоматически при сохранении'}>
                <input
                  className="input"
                  inputMode="numeric"
                  value={form.pricePerMeter}
                  onChange={(e) => set('pricePerMeter', e.target.value.replace(/\D/g, ''))}
                  placeholder={autoPerMeter || '—'}
                />
              </FormField>
              <FormField label="Порядок в шахматке" hint="Меньше — левее/выше">
                <input
                  className="input"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => set('sortOrder', e.target.value)}
                />
              </FormField>
            </div>
          </SectionCard>

          <SectionCard title="Планировка и описание">
            <div className="space-y-4">
              <div>
                <UploadField
                  label="Изображение планировки"
                  value={form.layoutImage}
                  onChange={(url) => set('layoutImage', url)}
                  hint="Можно загрузить свой файл (PNG, JPG, SVG, WebP) или выбрать готовый шаблон ниже."
                />
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {LAYOUT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => applyPreset(preset.value)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        form.layoutImage === preset.value
                          ? 'border-ink bg-ink text-white'
                          : 'border-line bg-white text-ink/65 hover:border-ink/25'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <FormField label="Описание для карточки">
                <textarea
                  className="input min-h-[90px] resize-y"
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Светлая квартира с окнами во двор, вид на Петрозаводскую губу…"
                />
              </FormField>
              <FormField label="Особенности" hint="По одной в строке — покажутся на карточке плашками">
                <textarea
                  className="input min-h-[90px] resize-y"
                  value={form.features}
                  onChange={(e) => set('features', e.target.value)}
                  placeholder={'Панорамные окна\nТёплый пол в санузле\nКладовая в подарок'}
                />
              </FormField>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Дополнительно" description="Эти поля видны в карточке квартиры на сайте.">
            <div className="space-y-4">
              <FormField label="Жилая площадь, м²">
                <input
                  className="input"
                  inputMode="decimal"
                  value={form.livingArea}
                  onChange={(e) => set('livingArea', e.target.value)}
                />
              </FormField>
              <FormField label="Площадь кухни, м²">
                <input
                  className="input"
                  inputMode="decimal"
                  value={form.kitchenArea}
                  onChange={(e) => set('kitchenArea', e.target.value)}
                />
              </FormField>
              <FormField label="Высота потолков, м">
                <input
                  className="input"
                  inputMode="decimal"
                  value={form.ceilingHeight}
                  onChange={(e) => set('ceilingHeight', e.target.value)}
                  placeholder="2,8"
                />
              </FormField>
              <FormField label="Балкон / лоджия">
                <input
                  className="input"
                  value={form.balcony}
                  onChange={(e) => set('balcony', e.target.value)}
                  placeholder="Лоджия 4,2 м²"
                />
              </FormField>
              <FormField label="Санузел">
                <input
                  className="input"
                  value={form.bathroom}
                  onChange={(e) => set('bathroom', e.target.value)}
                  placeholder="Совмещённый"
                />
              </FormField>
              <FormField label="Вид из окон">
                <input
                  className="input"
                  value={form.windowView}
                  onChange={(e) => set('windowView', e.target.value)}
                  placeholder="Во двор, на озеро"
                />
              </FormField>
            </div>
          </SectionCard>

          <div className="sticky bottom-4 rounded-3xl border border-line bg-white p-4 shadow-[0_16px_40px_rgba(23,27,32,0.1)]">
            <button type="submit" className="btn btn-dark w-full" disabled={saving}>
              <Save size={16} />
              {saving ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Добавить помещение'}
            </button>
            <Link href="/admin/units" className="mt-2 block text-center text-xs text-muted hover:text-ink">
              Отмена
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
