import { ArrowLeft } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { Logo } from '../components/Logo';

export function NotFoundPage() {
  const { navigate } = useRouter();

  return (
    <div data-hc="light-area" className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-[#F8FAFC] px-4 py-20">
      <div className="mx-auto max-w-lg text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <p className="mt-6 font-mono text-sm font-semibold tracking-wider text-[#0052CC] tabular-nums">
          404 · Sayfa Bulunamadı
        </p>
        <h1 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Aradığınız Sayfaya Ulaşılamadı
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#475569]">
          Bağlantı adresi değişmiş veya yanlış yazılmış olabilir. Ana sayfaya dönerek bağış, takip ve iletişim sayfalarımıza kolayca ulaşabilirsiniz.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-hc="primary"
            onClick={() => navigate('/')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ana Sayfaya Dön
          </button>
          <button
            type="button"
            data-hc="secondary"
            onClick={() => navigate('/tracking')}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50"
          >
            Bağış Takip
          </button>
          <button
            type="button"
            data-hc="secondary"
            onClick={() => navigate('/donate')}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50"
          >
            Bağış Yap
          </button>
        </div>
      </div>
    </div>
  );
}
