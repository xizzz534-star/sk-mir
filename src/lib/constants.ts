import type { DocumentCategory, LeadStatus, LeadType, UnitStatus, UnitType } from './types';

export const UNIT_TYPE_LABELS: Record<UnitType, string> = {
  APARTMENT: 'Квартира',
  OFFICE: 'Офис',
  STORAGE: 'Кладовая',
};

export const UNIT_TYPE_PLURALS: Record<UnitType, string> = {
  APARTMENT: 'Квартиры',
  OFFICE: 'Офис',
  STORAGE: 'Кладовые',
};

export const UNIT_STATUS_LABELS: Record<UnitStatus, string> = {
  AVAILABLE: 'В продаже',
  RESERVED: 'Забронировано',
  SOLD: 'Продано',
};

export const LEAD_TYPE_LABELS: Record<LeadType, string> = {
  VIEWING: 'Записаться на просмотр',
  PLAN: 'Получить планировку',
  BOOKING: 'Забронировать',
  CONTACT: 'Контактная форма',
  MORTGAGE: 'Заявка на ипотеку',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  DONE: 'Обработана',
};

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  PERMIT: 'Разрешительная документация',
  PROJECT_DECLARATION: 'Проектная декларация',
  EXPERTISE: 'Экспертиза',
  OTHER: 'Прочее',
};

export const LEAD_GOALS: Record<LeadType, string> = {
  VIEWING: 'lead_viewing',
  PLAN: 'lead_plan',
  BOOKING: 'lead_booking',
  CONTACT: 'lead_contact',
  MORTGAGE: 'lead_mortgage',
};

export const STATUS_STYLES: Record<UnitStatus, string> = {
  AVAILABLE: 'bg-[#1f8f4d] text-white',
  RESERVED: 'bg-[#c27400] text-white',
  SOLD: 'bg-[#8e8e93] text-white',
};

export const ADMIN_COOKIE = 'mir_admin_session';
