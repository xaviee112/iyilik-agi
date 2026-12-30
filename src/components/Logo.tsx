interface LogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

const ICON_SRC = '/assets/iyilik-agi-icon.png';

export function Logo({ variant = 'light', compact = false }: LogoProps) {
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex shrink-0 items-center gap-2.5 select-none">
      <img
        src={ICON_SRC}
        alt="İyilik Ağı logosu"
        className={`${compact ? 'h-9 w-9' : 'h-10 w-10 sm:h-11 sm:w-11'} shrink-0 object-contain`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-[22px]'
          } ${isDark ? 'brand-logo-title-dark text-white' : 'brand-logo-title text-slate-900 dark:text-white'}`}
        >
          İYİLİKAĞI
        </span>
        <span
          className={`mt-1 font-medium ${
            compact ? 'text-[10px]' : 'text-[11px] sm:text-xs'
          } ${isDark ? 'brand-logo-subtitle-dark text-slate-300' : 'brand-logo-subtitle text-slate-600 dark:text-slate-300'}`}
        >
          Sağlıkta Dayanışma Platformu
        </span>
      </div>
    </div>
  );
}
