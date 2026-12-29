interface LogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

const LOGO_SRC = '/assets/iyilik-agi-logo.png';

export function Logo({ variant = 'light', compact = false }: LogoProps) {
  const isDark = variant === 'dark';

  if (isDark) {
    return (
      <div
        data-hc="logo-surface"
        style={{ colorScheme: 'light' }}
        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-3.5 py-2 shadow-sm ring-1 ring-white/20"
      >
        <img
          src={LOGO_SRC}
          alt="İyilik Ağı - Sağlıkta Dayanışma Platformu"
          className={`${compact ? 'h-8 sm:h-9' : 'h-10 sm:h-11'} w-auto object-contain select-none`}
        />
      </div>
    );
  }

  return (
    <div
      data-hc="logo-surface"
      style={{ colorScheme: 'light' }}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-slate-200/80 ${
        compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
      }`}
    >
      <img
        src={LOGO_SRC}
        alt="İyilik Ağı - Sağlıkta Dayanışma Platformu"
        className={`${compact ? 'h-8 sm:h-9' : 'h-9 sm:h-10'} w-auto object-contain select-none`}
      />
    </div>
  );
}
