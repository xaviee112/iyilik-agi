interface LogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

const LOGO_SRC = '/assets/aistudio/IMG_5304_2ee29567.jpeg';

export function Logo({ variant = 'light', compact = false }: LogoProps) {
  const isDark = variant === 'dark';

  if (isDark) {
    return (
      <span data-hc="logo-surface" className="inline-flex items-center rounded-lg bg-white px-3 py-1.5 shrink-0">
        <img
          src={LOGO_SRC}
          alt="İyilik Ağı - Sağlıkta Dayanışma Platformu"
          className={`${compact ? 'h-9' : 'h-10 sm:h-11'} w-auto object-contain mix-blend-multiply select-none`}
        />
      </span>
    );
  }

  return (
    <img
      src={LOGO_SRC}
      alt="İyilik Ağı - Sağlıkta Dayanışma Platformu"
      className={`${compact ? 'h-9 sm:h-10' : 'h-10 sm:h-11 md:h-12'} w-auto shrink-0 object-contain mix-blend-multiply select-none`}
    />
  );
}
