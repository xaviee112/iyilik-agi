import { CONTACT_INFO } from '../data/platformData';
import { useRouter } from '../context/RouterContext';
import { Logo } from './Logo';

export function Footer() {
  const { navigate } = useRouter();

  const handleLink = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <footer data-hc="dark-band" className="bg-[#0F172A] text-slate-300 no-print">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="/" onClick={handleLink('/')} className="inline-block">
              <Logo variant="dark" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              İhtiyaç duyulan medikal ekipman ve sağlık yardımlarını şeffaf, doğrulanmış ve güvenli bir şekilde ihtiyaç sahiplerine ulaştırıyoruz.
            </p>
            <p className="mt-4 text-sm font-medium text-white">
              &ldquo;Sağlık, paylaştıkça çoğalır.&rdquo;
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">Hızlı Erişim</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/" onClick={handleLink('/')} className="transition-colors hover:text-white">
                  Ana Sayfa
                </a>
              </li>
              <li>
                <a href="/#kategoriler" onClick={handleLink('/#kategoriler')} className="transition-colors hover:text-white">
                  Cihaz Kategorileri
                </a>
              </li>
              <li>
                <a href="/donate" onClick={handleLink('/donate')} className="transition-colors hover:text-white">
                  Bağış Yap ve Talep
                </a>
              </li>
              <li>
                <a href="/tracking" onClick={handleLink('/tracking')} className="transition-colors hover:text-white">
                  Bağış Takip Sistemi
                </a>
              </li>
              <li>
                <a href="/contact" onClick={handleLink('/contact')} className="transition-colors hover:text-white">
                  İletişim
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-semibold text-white">Merkez ve İletişim</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>{CONTACT_INFO.address}</li>
              <li className="tabular-nums">{CONTACT_INFO.phone}</li>
              <li>
                <a href={`mailto:${CONTACT_INFO.email}`} className="transition-colors hover:text-white">
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li className="text-slate-400">{CONTACT_INFO.hours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© 2026 İyilik Ağı – Sağlıkta Dayanışma Platformu. Tüm hakları saklıdır.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>6698 sayılı KVKK kapsamında kişisel veriler maskelenerek korunur.</p>
            <a
              href="/admin"
              onClick={handleLink('/admin')}
              className="text-slate-500 transition-colors hover:text-slate-200"
            >
              Yönetici Girişi
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
