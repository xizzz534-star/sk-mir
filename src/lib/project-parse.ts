import type { Advantage } from './types';

export function parseAdvantages(value: unknown): Advantage[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item && typeof item === 'object') {
          const record = item as Record<string, unknown>;
          return { title: String(record.title || '').trim(), text: String(record.text || '').trim() };
        }
        return { title: '', text: '' };
      })
      .filter((item) => item.title || item.text);
  }
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split('|');
        return { title: title.trim(), text: rest.join('|').trim() };
      })
      .filter((item) => item.title || item.text);
  }
  return [];
}

export function parseJsonArrayString(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function parseAdvantagesString(value: string): Advantage[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Advantage[]) : [];
  } catch {
    return [];
  }
}
