declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
    __MIR_YM_ID__?: string;
  }
}

/**
 * Отправляет цель в Яндекс.Метрику и событие mir:lead для отладки/GTM-подобных интеграций.
 * Цели: lead_viewing, lead_plan, lead_booking, lead_contact, lead_mortgage.
 */
export function trackGoal(goal: string, params?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  const id = window.__MIR_YM_ID__ || process.env.NEXT_PUBLIC_YM_ID;
  if (id && typeof window.ym === 'function') {
    try {
      window.ym(Number(id), 'reachGoal', goal, params);
    } catch (error) {
      console.warn('[metrika] reachGoal failed', error);
    }
  }
  window.dispatchEvent(new CustomEvent('mir:lead', { detail: { goal, ...params } }));
}

export function initMetrika(counterId: string, options?: Record<string, unknown>) {
  if (typeof window === 'undefined' || !counterId) return;
  window.__MIR_YM_ID__ = counterId;
  const ym = window.ym;
  if (typeof ym === 'function') {
    try {
      ym(Number(counterId), 'init', {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: true,
        ...options,
      });
    } catch (error) {
      console.warn('[metrika] init failed', error);
    }
  }
}
