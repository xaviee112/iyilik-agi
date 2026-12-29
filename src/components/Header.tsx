import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { Logo } from './Logo';
import { AccessibilityMenu } from './AccessibilityMenu';

const NAV_LINKS = [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Cihaz Kategorileri', to: '/#kategoriler' },
  { label: 'Sizin Sayenizde', to: '/sizin-sayenizde' },
  { label: 'Bağış Takip', to: '/tracking' },
  { label: 'Gönüllü Ol', to: '/#gonullu' },
  { label: 'İletişim', to: '/contact' },
];

export function Header() {
  const { pathname, hash, search, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, hash, search]);

  const handleNav = (to: string) => {
    setMobileOpen(false);
    navigate(to);
  };

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/' && hash !== '#kategoriler' && hash !== '#gonullu';
    if (to === '/#kategoriler') return pathname === '/' && hash === '#kategoriler';
    if (to === '/#gonullu') return pathname === '/' && hash === '#gonullu';
    return pathname === to;
  };

  return (
    <header data-hc="header" className="sticky top-0 z-40 border-b border-slate-200 bg-white no-print">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
          aria-label="İyilik Ağı Ana Sayfa"
        >
          <Logo />
        </a>

        <nav className="hidden items-center gap-4 lg:gap-6 md:flex" aria-label="Ana menü">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.to);
            return (
              <a
                key={link.to}
                href={link.to}
                data-active={active ? 'true' : 'false'}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.to);
                }}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-sm ${
                  active
                    ? 'text-[#0052CC]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[22px] h-0.5 bg-[#0052CC]" aria-hidden="true" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <AccessibilityMenu />
          <button
            type="button"
            data-hc="primary"
            onClick={() => handleNav('/donate')}
            className="hidden whitespace-nowrap shrink-0 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0043A8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2 md:inline-flex"
          >
            Bağış Yap
          </button>

          <button
            type="button"
            data-hc="secondary"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] md:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div data-hc="surface" className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobil menü">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.to);
              return (
                <a
                  key={link.to}
                  href={link.to}
                  data-hc={active ? 'primary' : 'secondary'}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.to);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0052CC]/8 text-[#0052CC]'
                      : 'text-[#18181B] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              data-hc="primary"
              onClick={() => handleNav('/donate')}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0052CC] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
            >
              Bağış Yap
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
