import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/platformData';

interface FaqSectionProps {
  compact?: boolean;
  id?: string;
}

export function FaqSection({ compact = false, id = 'sss' }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggle = (itemId: string) => {
    setOpenId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <section
      id={id}
      data-hc="light-area"
      className={`scroll-mt-20 ${compact ? 'pt-14' : 'border-t border-slate-200/80 bg-white py-20 sm:py-24'}`}
    >
      <div className={compact ? '' : 'mx-auto max-w-6xl px-4 sm:px-6 lg:px-8'}>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#0052CC]">Merak Edilenler</p>
          <h2
            className={`mt-2 font-display text-balance font-bold tracking-tight text-[#0F172A] ${
              compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Sıkça Sorulan Sorular
          </h2>
          <p className="mt-3 text-base text-[#475569]">
            Cihaz bağışı, kargo süreci, KVKK uyumlu dekont güvenliği ve gönüllülük hakkında en çok sorulan soruların net yanıtları.
          </p>
        </div>

        <div data-hc="surface" className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `${id}-panel-${item.id}`;
            const buttonId = `${id}-btn-${item.id}`;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    data-hc="accordion-btn"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#F8FAFC] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0052CC] sm:px-6"
                  >
                    <span className="flex items-start gap-3.5">
                      <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#0052CC] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-sm font-semibold text-[#0F172A] sm:text-base">
                        {item.question}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#475569] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0052CC]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 pb-5 pl-12 text-sm leading-relaxed text-[#475569] sm:px-6 sm:pl-14 sm:text-[15px]"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
