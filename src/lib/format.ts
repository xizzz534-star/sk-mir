import type { UnitDTO, UnitType } from './types';

export function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(value))} ₽`;
}

export function formatPriceShort(value: number): string {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `${m.toFixed(m % 1 === 0 ? 0 : 2).replace('.', ',').replace(',00', '')} млн ₽`;
  }
  return `${Math.round(value / 1000)} тыс ₽`;
}

export function formatArea(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `${String(value).replace('.', ',')} м²`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function unitRoomsLabel(unit: Pick<UnitDTO, 'type' | 'rooms'>): string {
  if (unit.type === 'OFFICE') return 'Офис';
  if (unit.type === 'STORAGE') return 'Кладовая';
  if (unit.rooms === 0) return 'Студия';
  const n = unit.rooms ?? 1;
  const word = n === 1 ? 'комнатная' : 'комнатная';
  return `${n}-${word}`;
}

export function unitTitle(unit: Pick<UnitDTO, 'type' | 'rooms' | 'number'>): string {
  if (unit.type === 'OFFICE') return unit.number;
  if (unit.type === 'STORAGE') return unit.number;
  const rooms = unit.rooms === 0 ? 'Студия' : `${unit.rooms}-комнатная`;
  return `${rooms} квартира № ${unit.number}`;
}

export function unitTypeShort(type: UnitType): string {
  if (type === 'APARTMENT') return 'Квартира';
  if (type === 'OFFICE') return 'Офис';
  return 'Кладовая';
}

export function floorLabel(floor: number): string {
  if (floor < 0) return 'Подвал';
  return `${floor} этаж`;
}

export function formatPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function formatDate(value: string | Date): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function mortgagePayment(price: number, downPercent: number, years: number, ratePercent: number) {
  const down = Math.round((price * downPercent) / 100);
  const principal = Math.max(price - down, 0);
  const months = Math.max(Math.round(years * 12), 1);
  const monthlyRate = ratePercent / 100 / 12;
  let monthly = 0;
  if (monthlyRate === 0) {
    monthly = principal / months;
  } else {
    monthly = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  }
  const total = monthly * months;
  return {
    down,
    principal,
    monthly: Math.round(monthly),
    total: Math.round(total),
    interest: Math.round(total - principal),
  };
}
