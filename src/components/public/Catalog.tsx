'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUpDown, ArrowUpRight, Heart, LayoutGrid, List, RotateCcw, Send, SlidersHorizontal } from 'lucide-react';
import UnitModal from './UnitModal';
import Reveal from './Reveal';
import { useLead } from './LeadProvider';
import { UNIT_STATUS_LABELS, UNIT_TYPE_LABELS, UNIT_TYPE_PLURALS } from '@/lib/constants';
import { floorLabel, formatArea, formatPrice, formatPriceShort, unitTitle } from '@/lib/format';
import type { ProjectDTO, UnitDTO, UnitStatus, UnitType } from '@/lib/types';

const FAVORITES_KEY = 'mir-favorites-v1';
const FAVORITES_EVENT = 'mir-favorites-change';
const EMPTY_FAVORITES: string[] = [];

let favoritesRawCache: string | null = null;
let favoritesSnapshot: string[] = EMPTY_FAVORITES;

function readStoredFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY) ?? '';
    if (raw === favoritesRawCache) return favoritesSnapshot;
    let next: string[] = EMPTY_FAVORITES;
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) next = parsed.filter((item): item is string => typeof item === 'string');
      } catch {
        next = EMPTY_FAVORITES;
      }
    }
    favoritesRawCache = raw;
    favoritesSnapshot = next;
    return next;
  } catch {
    return favoritesSnapshot;
  }
}

function subscribeFavorites(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === FAVORITES_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(FAVORITES_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(FAVORITES_EVENT, callback);
  };
}

function writeFavorites(ids: string[]) {
  const raw = JSON.stringify(ids);
  favoritesRawCache = raw;
  favoritesSnapshot = ids;
  try {
    window.localStorage.setItem(FAVORITES_KEY, raw);
  } catch {
    // localStorage может быть недоступен — избранное останется в памяти вкладки
  }
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

const TILE_STYLES: Record<UnitStatus, string> = {
  AVAILABLE:
    'border-[var(--site-line)] bg-[var(--site-bg-elev)] hover:-translate-y-0.5 hover:border-[var(--site-line-strong)] hover:shadow-[var(--site-shadow)]',
  RESERVED:
    'border-[color-mix(in_srgb,var(--site-warn)_40%,transparent)] bg-[color-mix(in_srgb,var(--site-warn)_8%,var(--site-bg-elev))] hover:-translate-y-0.5 hover:border-[var(--site-warn)]',
  SOLD: 'border-[var(--site-line)] bg-[var(--site-soft)] opacity-55 hover:opacity-85',
};

const DOT_STYLES: Record<UnitStatus, string> = {
  AVAILABLE: 'bg-[var(--site-ok)]',
  RESERVED: 'bg-[var(--site-warn)]',
  SOLD: 'bg-[var(--site-sold)]',
};

const STATUS_FILTERS: Array<{ value: 'all' | UnitStatus; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'AVAILABLE', label: 'В продаже' },
  { value: 'RESERVED', label: 'Забронировано' },
  { value: 'SOLD', label: 'Продано' },
];

function tileNumber(unit: UnitDTO) {
  return unit.type === 'APARTMENT' ? `№ ${unit.number}` : unit.number;
}

function tileSubtitle(unit: UnitDTO) {
  if (unit.type === 'APARTMENT') return unit.rooms === 0 ? 'Студия' : `${unit.rooms}-комнатная`;
  if (unit.type === 'OFFICE') return 'Коммерческое помещение';
  return 'Кладовая';
}

interface CatalogProps {
  project: ProjectDTO;
  hideHeader?: boolean;
  initialType?: UnitType;
  initialRooms?: string;
  initialUnit?: string;
}

export default function Catalog({
  project,
  hideHeader = false,
  initialType = 'APARTMENT',
  initialRooms = 'all',
  initialUnit,
}: CatalogProps) {
  const { openLead } = useLead();
  const searchParams = useSearchParams();
  const firstBuilding = project.buildings[0];
  const allUnits = useMemo(() => project.buildings.flatMap((b) => b.units), [project.buildings]);

  const unitParam = searchParams.get('unit') ?? initialUnit ?? null;
  const paramUnit = useMemo(() => {
    if (!unitParam) return null;
    return allUnits.find((unit) => unit.number === unitParam || unit.id === unitParam) ?? null;
  }, [allUnits, unitParam]);

  const [manualBuildingId, setManualBuildingId] = useState<string | null>(null);
  const [manualType, setManualType] = useState<UnitType | null>(null);
  const buildingId = manualBuildingId ?? paramUnit?.buildingId ?? firstBuilding?.id ?? '';
  const activeType = manualType ?? paramUnit?.type ?? initialType;
  const [view, setView] = useState<'chess' | 'list'>('chess');
  const [statusFilter, setStatusFilter] = useState<'all' | UnitStatus>('all');
  const [roomsFilter, setRoomsFilter] = useState<string>(initialRooms);
  const [areaMin, setAreaMin] = useState('');
  const [areaMax, setAreaMax] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [sort, setSort] = useState('default');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [dismissedParam, setDismissedParam] = useState<string | null>(null);
  const favorites = useSyncExternalStore(subscribeFavorites, readStoredFavorites, () => EMPTY_FAVORITES);

  const selectedUnit = useMemo(() => {
    if (selectedUnitId) return allUnits.find((unit) => unit.id === selectedUnitId) ?? null;
    if (paramUnit && dismissedParam !== unitParam) return paramUnit;
    return null;
  }, [selectedUnitId, allUnits, paramUnit, dismissedParam, unitParam]);

  function clearUnitParam() {
    const url = new URL(window.location.href);
    url.searchParams.delete('unit');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }

  function openUnit(unit: UnitDTO) {
    setSelectedUnitId(unit.id);
    setDismissedParam(null);
    const url = new URL(window.location.href);
    url.searchParams.set('unit', unit.number);
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }

  function closeUnit() {
    if (selectedUnit && unitParam) setDismissedParam(unitParam);
    setSelectedUnitId(null);
    clearUnitParam();
  }

  function toggleFavorite(unitId: string) {
    writeFavorites(favorites.includes(unitId) ? favorites.filter((id) => id !== unitId) : [...favorites, unitId]);
  }

  const favoriteUnits = useMemo(
    () => allUnits.filter((unit) => favorites.includes(unit.id)),
    [allUnits, favorites],
  );

  function sendFavorites() {
    if (favoriteUnits.length === 0) return;
    const lines = favoriteUnits
      .map((unit) => `— ${unitTitle(unit)}, ${formatArea(unit.area)}, ${formatPrice(unit.price)} [${UNIT_STATUS_LABELS[unit.status]}]`)
      .join('\n');
    openLead({
      type: 'PLAN',
      title: 'Подборка избранных помещений',
      message: `Мне понравились помещения:\n${lines}\n\nПришлите, пожалуйста, актуальную информацию, планировки и условия покупки.`,
    });
  }

  const building = project.buildings.find((b) => b.id === buildingId) || firstBuilding;

  const typeUnits = useMemo(
    () => (building?.units || []).filter((u) => u.type === activeType),
    [building, activeType],
  );

  const statusCounts = useMemo(
    () => ({
      AVAILABLE: typeUnits.filter((u) => u.status === 'AVAILABLE').length,
      RESERVED: typeUnits.filter((u) => u.status === 'RESERVED').length,
      SOLD: typeUnits.filter((u) => u.status === 'SOLD').length,
    }),
    [typeUnits],
  );

  const filteredUnits = useMemo(() => {
    const minArea = parseFloat(areaMin);
    const maxArea = parseFloat(areaMax);
    const minPrice = parseFloat(priceMin);
    const maxPrice = parseFloat(priceMax);

    const list = typeUnits.filter((unit) => {
      if (favoritesOnly && !favorites.includes(unit.id)) return false;
      if (statusFilter !== 'all' && unit.status !== statusFilter) return false;
      if (activeType === 'APARTMENT' && roomsFilter !== 'all') {
        if (roomsFilter === '0' && unit.rooms !== 0) return false;
        if (roomsFilter !== '0' && unit.rooms !== Number(roomsFilter)) return false;
      }
      if (!Number.isNaN(minArea) && unit.area < minArea) return false;
      if (!Number.isNaN(maxArea) && unit.area > maxArea) return false;
      if (!Number.isNaN(minPrice) && unit.price < minPrice) return false;
      if (!Number.isNaN(maxPrice) && unit.price > maxPrice) return false;
      return true;
    });

    return list.sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'area-asc':
          return a.area - b.area;
        case 'area-desc':
          return b.area - a.area;
        case 'floor-asc':
          return a.floor - b.floor;
        default:
          return a.sortOrder - b.sortOrder;
      }
    });
  }, [typeUnits, statusFilter, roomsFilter, activeType, areaMin, areaMax, priceMin, priceMax, sort, favoritesOnly, favorites]);

  const floors = useMemo(() => {
    const map = new Map<number, UnitDTO[]>();
    for (const unit of filteredUnits) {
      const list = map.get(unit.floor) || [];
      list.push(unit);
      map.set(unit.floor, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [filteredUnits]);

  const hasActiveFilters =
    favoritesOnly ||
    statusFilter !== 'all' ||
    (activeType === 'APARTMENT' && roomsFilter !== 'all') ||
    areaMin !== '' ||
    areaMax !== '' ||
    priceMin !== '' ||
    priceMax !== '' ||
    sort !== 'default';

  function resetFilters() {
    setFavoritesOnly(false);
    setStatusFilter('all');
    setRoomsFilter('all');
    setAreaMin('');
    setAreaMax('');
    setPriceMin('');
    setPriceMax('');
    setSort('default');
  }

  function selectBuilding(id: string) {
    setManualBuildingId(id);
    setSelectedUnitId(null);
    if (unitParam) setDismissedParam(unitParam);
    clearUnitParam();
    resetFilters();
  }

  function selectType(type: UnitType) {
    setManualType(type);
    setRoomsFilter('all');
    setStatusFilter('all');
  }

  if (!building) {
    return null;
  }

  const unitTypes: UnitType[] = ['APARTMENT', 'OFFICE', 'STORAGE'];
  const buildingUnits = building.units;
  const typeCounts: Record<UnitType, number> = {
    APARTMENT: buildingUnits.filter((u) => u.type === 'APARTMENT').length,
    OFFICE: buildingUnits.filter((u) => u.type === 'OFFICE').length,
    STORAGE: buildingUnits.filter((u) => u.type === 'STORAGE').length,
  };
  const roomsOptions = [
    { value: 'all', label: 'Любая' },
    { value: '0', label: 'Студия' },
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
  ];

  return (
    <section id="catalog" className={hideHeader ? '' : 'border-t border-[var(--site-line)]'}>
      <div className={hideHeader ? 'container-x pb-14 pt-8 md:pb-20 md:pt-10' : 'container-x section-pad'}>
        {!hideHeader ? (
          <Reveal>
            <div className="eyebrow">Каталог помещений</div>
            <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="font-display max-w-3xl text-[clamp(2.3rem,4.8vw,4.2rem)] leading-[1.02] text-[var(--site-text)]">
                Выберите свою <em>квартиру.</em>
              </h2>
              <p className="max-w-xs text-[14px] leading-relaxed text-[var(--site-text-2)]">
                Нажмите на помещение — покажем планировку, цену и платёж по ипотеке.
              </p>
            </div>
          </Reveal>
        ) : null}

        <div className={hideHeader ? '' : 'mt-10'}>
          {project.buildings.length > 1 ? (
            <div className="mb-5 flex flex-wrap gap-2">
              {project.buildings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => selectBuilding(b.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    b.id === building.id
                      ? 'bg-[var(--site-text)] text-[var(--site-bg)]'
                      : 'border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          ) : null}

          {/* Type tabs + view switch */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar -mx-1 flex w-fit gap-1 overflow-x-auto rounded-full border border-[var(--site-line)] bg-[var(--site-bg-elev)] p-1">
              {unitTypes.map((type) => {
                const active = activeType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => selectType(type)}
                    className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition sm:px-5 ${
                      active
                        ? 'bg-[var(--site-text)] text-[var(--site-bg)]'
                        : 'text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                    }`}
                  >
                    {UNIT_TYPE_PLURALS[type]}
                    <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-60' : 'text-[var(--site-text-3)]'}`}>
                      {typeCounts[type]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1">
                {STATUS_FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setStatusFilter(item.value)}
                    className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                      statusFilter === item.value
                        ? 'bg-[var(--site-soft)] text-[var(--site-text)]'
                        : 'text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex rounded-full border border-[var(--site-line)] bg-[var(--site-bg-elev)] p-0.5">
                <button
                  type="button"
                  onClick={() => setView('chess')}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                    view === 'chess'
                      ? 'bg-[var(--site-text)] text-[var(--site-bg)]'
                      : 'text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                  }`}
                  aria-pressed={view === 'chess'}
                >
                  <LayoutGrid size={13} />
                  Шахматка
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                    view === 'list'
                      ? 'bg-[var(--site-text)] text-[var(--site-bg)]'
                      : 'text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                  }`}
                  aria-pressed={view === 'list'}
                >
                  <List size={13} />
                  Список
                </button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-5 rounded-[12px] border border-[var(--site-line)] bg-[var(--site-bg-elev)] p-4 sm:p-5">
            <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
              {activeType === 'APARTMENT' ? (
                <div className="lg:col-span-3">
                  <span className="field-label">Комнатность</span>
                  <div className="flex flex-wrap gap-1.5">
                    {roomsOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setRoomsFilter(option.value)}
                        className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                          roomsFilter === option.value
                            ? 'bg-[var(--site-text)] text-[var(--site-bg)]'
                            : 'border border-[var(--site-line)] text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="hidden lg:col-span-3 lg:block">
                  <div className="text-[12px] leading-relaxed text-[var(--site-text-2)]">
                    {activeType === 'OFFICE'
                      ? 'Коммерческое помещение на первой линии с отдельным входом.'
                      : 'Кладовые в отапливаемом подвале — для сезонных вещей, колясок и велосипедов.'}
                  </div>
                </div>
              )}

              <div className="lg:col-span-2">
                <span className="field-label">Площадь, м²</span>
                <div className="flex items-center gap-1.5">
                  <input
                    className="input !rounded-xl !px-3 !py-2 text-[13px]"
                    inputMode="decimal"
                    placeholder="от"
                    value={areaMin}
                    onChange={(e) => setAreaMin(e.target.value)}
                    aria-label="Минимальная площадь"
                  />
                  <input
                    className="input !rounded-xl !px-3 !py-2 text-[13px]"
                    inputMode="decimal"
                    placeholder="до"
                    value={areaMax}
                    onChange={(e) => setAreaMax(e.target.value)}
                    aria-label="Максимальная площадь"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <span className="field-label">Цена, ₽</span>
                <div className="flex items-center gap-1.5">
                  <input
                    className="input !rounded-xl !px-3 !py-2 text-[13px]"
                    inputMode="numeric"
                    placeholder="от"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value.replace(/\D/g, ''))}
                    aria-label="Минимальная цена"
                  />
                  <input
                    className="input !rounded-xl !px-3 !py-2 text-[13px]"
                    inputMode="numeric"
                    placeholder="до"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value.replace(/\D/g, ''))}
                    aria-label="Максимальная цена"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <span className="field-label">Сортировка</span>
                <div className="relative">
                  <select
                    className="input appearance-none !rounded-xl !py-2 pr-9 text-[13px]"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Сортировка"
                  >
                    <option value="default">По умолчанию</option>
                    <option value="price-asc">Сначала дешевле</option>
                    <option value="price-desc">Сначала дороже</option>
                    <option value="area-asc">Меньшая площадь</option>
                    <option value="area-desc">Большая площадь</option>
                    <option value="floor-asc">По этажу</option>
                  </select>
                  <ArrowUpDown
                    size={13}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--site-text-3)]"
                  />
                </div>
              </div>

              {hasActiveFilters ? (
                <div className="lg:col-span-12">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--site-accent)] hover:opacity-75"
                  >
                    <RotateCcw size={12} />
                    Сбросить фильтры
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Legend + count */}
          <div className="mt-6 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px]">
              <button
                type="button"
                onClick={() => setFavoritesOnly((value) => !value)}
                aria-pressed={favoritesOnly}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition ${
                  favoritesOnly
                    ? 'border-transparent bg-[var(--site-accent)] text-[var(--site-accent-fg)]'
                    : 'border-[var(--site-line)] text-[var(--site-text-2)] hover:border-[var(--site-line-strong)] hover:text-[var(--site-text)]'
                }`}
              >
                <Heart size={13} fill={favoritesOnly ? 'currentColor' : 'none'} />
                Избранное
                <span className={`font-mono text-[11px] tabular-nums ${favoritesOnly ? 'opacity-70' : 'text-[var(--site-text-3)]'}`}>
                  {favoriteUnits.length}
                </span>
              </button>
              {(['AVAILABLE', 'RESERVED', 'SOLD'] as UnitStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
                  className="inline-flex items-center gap-2 text-[var(--site-text-2)] transition hover:text-[var(--site-text)]"
                >
                  <span className={`h-2 w-2 rounded-full ${DOT_STYLES[status]}`} />
                  {UNIT_STATUS_LABELS[status]}
                  <span className="font-mono text-[var(--site-text-3)]">{statusCounts[status]}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[var(--site-text-3)]">
              {favoriteUnits.length > 0 ? (
                <button
                  type="button"
                  onClick={sendFavorites}
                  className="inline-flex items-center gap-1.5 font-semibold text-[var(--site-accent)] transition hover:opacity-75"
                >
                  <Send size={12} />
                  Отправить подборку ({favoriteUnits.length})
                </button>
              ) : null}
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={12} />
                Показано <span className="font-semibold text-[var(--site-text)]">{filteredUnits.length}</span> из {typeUnits.length}
              </div>
            </div>
          </div>

          {/* Content */}
          <div key={`${activeType}-${view}`} className="mt-6">
            {filteredUnits.length === 0 ? (
              <div className="glass-panel px-6 py-16 text-center">
                <div className="font-display text-2xl text-[var(--site-text)]">
                  {favoritesOnly ? 'В избранном пока пусто' : 'Ничего не найдено'}
                </div>
                <p className="mx-auto mt-2 max-w-md text-sm text-[var(--site-text-2)]">
                  {favoritesOnly
                    ? 'Нажимайте на сердечко в карточке помещения — выбранные лоты сохранятся в браузере, и их можно будет отправить менеджеру одной заявкой.'
                    : 'Попробуйте изменить фильтры или сбросьте условия поиска.'}
                </p>
                <button type="button" className="btn btn-dark btn-sm mt-5" onClick={resetFilters}>
                  <RotateCcw size={14} />
                  Сбросить фильтры
                </button>
              </div>
            ) : view === 'chess' ? (
              <div className="space-y-2.5">
                {floors.map(([floor, units]) => (
                  <div key={floor} className="flex flex-col gap-2.5 md:flex-row">
                    <div className="flex flex-row items-center gap-2 rounded-[12px] bg-[var(--site-soft)] px-4 py-3 text-[var(--site-text)] md:w-[92px] md:flex-none md:flex-col md:items-start md:justify-center md:gap-0 md:px-5 md:py-4">
                      {floor < 0 ? (
                        <span className="font-display text-[15px] leading-none tracking-[-0.03em]">Подвал</span>
                      ) : (
                        <>
                          <span className="font-display text-[28px] leading-none tracking-[-0.05em]">{floor}</span>
                          <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--site-text-3)]">
                            этаж
                          </span>
                        </>
                      )}
                    </div>
                    <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
                      {units.map((unit, unitIndex) => {
                        const isFavorite = favorites.includes(unit.id);
                        return (
                          <div
                            key={unit.id}
                            style={{ animationDelay: `${Math.min(unitIndex * 45 + (floor > 0 ? floor * 20 : 0), 420)}ms` }}
                            className="catalog-cell relative"
                          >
                            <button
                              type="button"
                              onClick={() => openUnit(unit)}
                              className={`group flex h-full w-full flex-col rounded-[12px] border p-4 text-left transition duration-300 ${TILE_STYLES[unit.status]}`}
                            >
                              <div className="flex items-start justify-between gap-2 pr-8">
                                <div className="min-w-0">
                                  <div className="truncate text-[17px] font-semibold tracking-[-0.02em] text-[var(--site-text)]">
                                    {tileNumber(unit)}
                                  </div>
                                  <div className="mt-0.5 truncate text-[11px] text-[var(--site-text-2)]">
                                    {tileSubtitle(unit)}
                                  </div>
                                </div>
                                <span
                                  className={`mt-1.5 h-2 w-2 flex-none rounded-full ${DOT_STYLES[unit.status]}`}
                                  title={UNIT_STATUS_LABELS[unit.status]}
                                />
                              </div>
                              <div className="mt-4 flex items-end justify-between gap-2">
                                <div>
                                  <div className="text-[11px] text-[var(--site-text-2)]">{formatArea(unit.area)}</div>
                                  <div className="mt-0.5 text-[15px] font-semibold tracking-[-0.02em] text-[var(--site-text)]">
                                    {formatPriceShort(unit.price)}
                                  </div>
                                </div>
                                <ArrowUpRight
                                  size={15}
                                  className="text-[var(--site-text-3)] opacity-0 transition group-hover:opacity-100"
                                />
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(unit.id)}
                              aria-label={
                                isFavorite
                                  ? `Убрать ${tileNumber(unit)} из избранного`
                                  : `Добавить ${tileNumber(unit)} в избранное`
                              }
                              aria-pressed={isFavorite}
                              title={isFavorite ? 'В избранном' : 'В избранное'}
                              className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                isFavorite
                                  ? 'border-transparent bg-[var(--site-accent)] text-[var(--site-accent-fg)]'
                                  : 'border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text-3)] hover:text-[var(--site-accent)]'
                              }`}
                            >
                              <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredUnits.map((unit, unitIndex) => {
                  const isFavorite = favorites.includes(unit.id);
                  return (
                    <div
                      key={unit.id}
                      style={{ animationDelay: `${Math.min(unitIndex * 45, 360)}ms` }}
                      className="catalog-cell relative h-full"
                    >
                      <button
                        type="button"
                        onClick={() => openUnit(unit)}
                        className="glass-panel glass-panel-hover group flex h-full w-full flex-col overflow-hidden text-left"
                      >
                        <div className="relative p-3">
                          <div className="relative overflow-hidden rounded-[10px] bg-white">
                            <img
                              src={unit.layoutImage || '/images/plans/plan-1.svg'}
                              alt={`Планировка: ${tileNumber(unit)}`}
                              className="aspect-[16/10] w-full object-contain p-4 transition duration-500 group-hover:scale-[1.04]"
                            />
                          </div>
                          <span className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                            <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[unit.status]}`} />
                            {UNIT_STATUS_LABELS[unit.status]}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col p-5 pt-2">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-[19px] font-semibold tracking-[-0.03em] text-[var(--site-text)]">
                                {tileNumber(unit)}
                              </div>
                              <div className="mt-0.5 text-[12px] text-[var(--site-text-2)]">{tileSubtitle(unit)}</div>
                            </div>
                            <div className="text-right text-[12px] text-[var(--site-text-2)]">
                              {floorLabel(unit.floor)}
                            </div>
                          </div>
                          <div className="mt-auto flex items-end justify-between gap-2 border-t border-[var(--site-line)] pt-4">
                            <div>
                              <div className="text-[20px] font-semibold tracking-[-0.03em] text-[var(--site-text)]">
                                {formatPrice(unit.price)}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[var(--site-text-3)]">
                                {formatArea(unit.area)}
                                {unit.pricePerMeter ? ` · ${formatPrice(unit.pricePerMeter)} / м²` : ''}
                              </div>
                            </div>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--site-line)] text-[var(--site-text)] transition group-hover:bg-[var(--site-text)] group-hover:text-[var(--site-bg)]">
                              <ArrowUpRight size={16} />
                            </span>
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(unit.id)}
                        aria-label={
                          isFavorite ? `Убрать ${tileNumber(unit)} из избранного` : `Добавить ${tileNumber(unit)} в избранное`
                        }
                        aria-pressed={isFavorite}
                        title={isFavorite ? 'В избранном' : 'В избранное'}
                        className={`absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${
                          isFavorite
                            ? 'border-transparent bg-[var(--site-accent)] text-[var(--site-accent-fg)]'
                            : 'border-[var(--site-line)] bg-[var(--site-bg-elev)]/90 text-[var(--site-text-2)] hover:text-[var(--site-accent)]'
                        }`}
                      >
                        <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <p className="mt-6 text-[12px] leading-relaxed text-[var(--site-text-3)]">
          {UNIT_TYPE_LABELS.APARTMENT}, офис и кладовые можно приобрести по отдельности. Цены указаны без учёта
          отделки; актуальное наличие уточняйте у менеджера.
        </p>
      </div>

      {selectedUnit ? (
        <UnitModal
          unit={selectedUnit}
          project={project}
          buildingName={project.buildings.find((b) => b.id === selectedUnit.buildingId)?.name || building.name}
          isFavorite={favorites.includes(selectedUnit.id)}
          onToggleFavorite={() => toggleFavorite(selectedUnit.id)}
          onClose={closeUnit}
        />
      ) : null}
    </section>
  );
}
