import { useEffect, useRef, useState } from 'react';
import { Accessibility, Contrast, RotateCcw, Type, X } from 'lucide-react';
import { FontSizeScale, useAccessibility } from '../context/AccessibilityContext';

const FONT_OPTIONS: Array<{ value: FontSizeScale; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Büyük' },
  { value: 'xlarge', label: 'Çok Büyük' },
];

export function AccessibilityMenu() {
  const { fontSize, highContrast, setFontSize, setHighContrast, resetAccessibility } =
    useAccessibility();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasCustomSettings = fontSize !== 'normal' || highContrast;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        data-hc={hasCustomSettings || open ? 'primary' : 'secondary'}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2 ${
          hasCustomSettings || open
            ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
            : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
        }`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Erişilebilirlik ayarları"
        title="Erişilebilirlik"
      >
        <Accessibility className="h-5 w-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          data-hc="surface"
          aria-label="Erişilebilirlik seçenekleri"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Accessibility className="h-4 w-4 text-[#0052CC]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0F172A]">Erişilebilirlik</h2>
            </div>
            <button
              type="button"
              data-hc="secondary"
              onClick={() => setOpen(false)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
              aria-label="Erişilebilirlik panelini kapat"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* Font Size Control */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                <Type className="h-3.5 w-3.5 text-[#0052CC]" aria-hidden="true" />
                <span>Yazı Boyutu</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {FONT_OPTIONS.map((opt) => {
                  const active = fontSize === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      data-hc={active ? 'primary' : 'secondary'}
                      onClick={() => setFontSize(opt.value)}
                      aria-pressed={active}
                      className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#0052CC] bg-[#0052CC] text-white'
                          : 'border-slate-200 bg-[#F8FAFC] text-[#18181B] hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* High Contrast Switch */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
              <div className="flex items-center gap-2">
                <Contrast className="h-4 w-4 text-[#0052CC] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#18181B]">Yüksek Kontrast</p>
                  <p className="text-[11px] text-[#475569]">Daha net renk ayrımı</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-hc={highContrast ? 'primary' : 'switch-off'}
                aria-checked={highContrast}
                aria-label="Yüksek kontrast modunu aç veya kapat"
                onClick={() => setHighContrast(!highContrast)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2 ${
                  highContrast ? 'bg-[#0052CC]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white transition-transform ${
                    highContrast ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {hasCustomSettings && (
              <button
                type="button"
                data-hc="secondary"
                onClick={resetAccessibility}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Varsayılan Ayarlara Dön
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
