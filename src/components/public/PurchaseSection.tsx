'use client';

import { useState } from 'react';
import { ArrowRight, Calculator, Check, ShieldCheck } from 'lucide-react';
import { useLead } from './LeadProvider';
import { formatPrice, mortgagePayment } from '@/lib/format';

const BENEFITS = [
  'Заявку подаём в отделе продаж — за 30 минут, без визита в банк',
  'Рассмотрение до 3 дней, квартира забронирована на это время',
  'Кредит на любой этап сделки: при ДДУ или позже допсоглашением',
];

export default function PurchaseSection() {
  const { openLead } = useLead();
  const [price, setPrice] = useState(7550000);
  const [downPercent, setDownPercent] = useState(20);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(6);

  const result = mortgagePayment(price, downPercent, years, rate);

  function requestMortgage() {
    openLead({
      type: 'MORTGAGE',
      title: 'Заявка на ипотеку',
      message: `Расчёт ипотеки: стоимость ${formatPrice(price)}, первоначальный взнос ${downPercent}% (${formatPrice(
        result.down,
      )}), срок ${years} лет, ставка ${String(rate).replace('.', ',')}%, платёж ${formatPrice(
        result.monthly,
      )} в месяц. Прошу подобрать программу и прислать условия.`,
    });
  }

  return (
    <div className="surface-panel relative overflow-hidden rounded-[16px] p-7 sm:p-10">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-[0.08] blur-3xl"
        style={{ background: 'var(--site-panel-accent)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full opacity-[0.06] blur-3xl"
        style={{ background: 'var(--site-panel-accent)' }}
      />

      <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="flex flex-col justify-between gap-9">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] opacity-55">
              <Calculator size={14} />
              Ипотечный калькулятор
            </div>
            <h3 className="font-display mt-3 text-[clamp(2.2rem,3.8vw,3.2rem)] leading-[1.04] tracking-[-0.045em]">
              Платёж за <span className="text-[var(--site-panel-accent)]">минуту.</span>
            </h3>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed opacity-65">
              Прикиньте ежемесячный платёж и отправьте расчёт менеджеру — подберём банк и программу под вашу
              ситуацию.
            </p>

            <ul className="mt-7 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-[13px] leading-snug opacity-75">
                  <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-white/10 text-[var(--site-panel-accent)]">
                    <Check size={11} strokeWidth={2.6} />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 text-[11.5px] leading-relaxed opacity-45">
            <ShieldCheck size={15} className="mt-0.5 flex-none" />
            Кредит предоставляют аккредитованные банки-партнёры: Сбербанк, ВТБ, Связь-банк, Россельхозбанк.
          </div>
        </div>

        <div>
          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between gap-3 text-[12px] opacity-60">
                <label htmlFor="calc-price">Стоимость помещения</label>
                <span className="font-medium opacity-100">{formatPrice(price)}</span>
              </div>
              <input
                id="calc-price"
                type="range"
                min={3000000}
                max={15000000}
                step={50000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full accent-[var(--site-panel-accent)]"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] opacity-40">
                <span>3 млн ₽</span>
                <span>15 млн ₽</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3 text-[12px] opacity-60">
                <label htmlFor="calc-down">Первоначальный взнос</label>
                <span className="font-medium opacity-100">
                  {downPercent}% · {formatPrice(result.down)}
                </span>
              </div>
              <input
                id="calc-down"
                type="range"
                min={10}
                max={90}
                step={5}
                value={downPercent}
                onChange={(e) => setDownPercent(Number(e.target.value))}
                className="w-full accent-[var(--site-panel-accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-years" className="mb-1.5 block text-[12px] opacity-60">
                  Срок, лет
                </label>
                <select
                  id="calc-years"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="input appearance-none !border-white/15 !bg-white/[0.06] !py-2.5 !text-white text-[14px]"
                >
                  {[5, 10, 15, 20, 25, 30].map((y) => (
                    <option key={y} value={y} className="bg-[var(--site-panel)] text-[var(--site-panel-fg)]">
                      {y} лет
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="calc-rate" className="mb-1.5 block text-[12px] opacity-60">
                  Ставка, %
                </label>
                <input
                  id="calc-rate"
                  type="number"
                  min={0}
                  max={40}
                  step={0.1}
                  value={rate}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setRate(Number.isFinite(value) ? Math.max(0, Math.min(40, value)) : 0);
                  }}
                  className="input !border-white/15 !bg-white/[0.06] !py-2.5 !text-white text-[14px]"
                />
              </div>
            </div>

            <div className="rounded-[12px] border border-white/10 bg-white/[0.05] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-50">Ежемесячный платёж</div>
              <div className="font-display mt-2 text-[clamp(2rem,3.8vw,3rem)] leading-none tracking-[-0.05em]">
                {formatPrice(result.monthly)}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-[12px]">
                <div>
                  <div className="opacity-50">Сумма кредита</div>
                  <div className="mt-0.5 font-medium">{formatPrice(result.principal)}</div>
                </div>
                <div>
                  <div className="opacity-50">Переплата</div>
                  <div className="mt-0.5 font-medium">{formatPrice(result.interest)}</div>
                </div>
              </div>
            </div>

            <button type="button" className="btn btn-sand w-full" onClick={requestMortgage}>
              Отправить заявку на ипотеку
              <ArrowRight size={16} />
            </button>
            <p className="text-center text-[11px] leading-relaxed opacity-35">
              Расчёт предварительный и не является публичной офертой. Итоговые условия определяет банк.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
