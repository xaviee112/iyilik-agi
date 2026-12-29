import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CreditCard,
  HeartHandshake,
  MapPin,
  Package,
  RefreshCw,
} from 'lucide-react';
import { fetchPublicDonations, type PublicDonationRow } from '../lib/supabase';
import { useRouter } from '../context/RouterContext';

type FeedFilter = 'all' | 'device' | 'cash';

function isDeviceDonationType(donationType: string): boolean {
  const lower = donationType.toLocaleLowerCase('tr-TR');
  return lower.includes('cihaz') || lower.includes('ekipman');
}

function formatDonationDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CommunityPage() {
  const { navigate } = useRouter();
  const [donations, setDonations] = useState<PublicDonationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [filter, setFilter] = useState<FeedFilter>('all');

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorDetail(null);
    const result = await fetchPublicDonations();
    setDonations(result.data);
    setError(result.error);
    setErrorDetail(result.errorDetail);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDonations();
  }, [loadDonations]);

  const stats = useMemo(() => {
    let deviceCount = 0;
    let cashCount = 0;
    for (const item of donations) {
      if (isDeviceDonationType(item.donation_type)) {
        deviceCount += 1;
      } else {
        cashCount += 1;
      }
    }
    return {
      total: donations.length,
      deviceCount,
      cashCount,
    };
  }, [donations]);

  const filteredDonations = useMemo(() => {
    if (filter === 'all') return donations;
    if (filter === 'device') {
      return donations.filter((item) => isDeviceDonationType(item.donation_type));
    }
    return donations.filter((item) => !isDeviceDonationType(item.donation_type));
  }, [donations, filter]);

  return (
    <div data-hc="light-area" className="min-h-[calc(100vh-4.5rem)] bg-[#F8FAFC] pb-20">
      {/* Page Header & Summary */}
      <section data-hc="light-area" className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-[#0052CC]">Şeffaflık ve Canlı Katkı Akışı</p>
              <h1 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                Sizin Sayenizde
              </h1>
              <p className="mt-3 max-w-2xl text-base text-[#475569]">
                İyilik Ağı üzerinden ihtiyaç sahiplerine ulaştırılan güncel medikal cihaz ve nakdi destek katkılarını buradan canlı olarak görebilirsiniz.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                data-hc="secondary"
                disabled={loading}
                onClick={() => void loadDonations()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                Yenile
              </button>
              <button
                type="button"
                data-hc="primary"
                onClick={() => navigate('/donate')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
              >
                Destek Ol
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div data-hc="surface" className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#475569]">Toplam Katkı</span>
                <HeartHandshake className="h-4.5 w-4.5 text-[#0052CC]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {loading ? '—' : stats.total}
              </p>
            </div>

            <div data-hc="surface" className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#475569]">Cihaz Bağışı</span>
                <Package className="h-4.5 w-4.5 text-[#0052CC]" aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {loading ? '—' : stats.deviceCount}
              </p>
            </div>

            <div data-hc="surface" className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#475569]">Nakdi Destek</span>
                <CreditCard className="h-4.5 w-4.5 text-emerald-700" aria-hidden="true" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                {loading ? '—' : stats.cashCount}
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          {!loading && !error && donations.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Katkı türü filtresi">
              {(
                [
                  { id: 'all', label: `Tümü (${stats.total})` },
                  { id: 'device', label: `Cihaz Bağışı (${stats.deviceCount})` },
                  { id: 'cash', label: `Nakdi Destek (${stats.cashCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  data-hc={filter === tab.id ? 'primary' : 'secondary'}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? 'border-[#0052CC] bg-[#0052CC] text-white'
                      : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Live Feed */}
      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2" aria-label="Katkılar yükleniyor">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="h-6 w-28 rounded-full bg-slate-200" />
                  <div className="h-4 w-32 rounded bg-slate-100" />
                </div>
                <div className="mt-4 h-5 w-44 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            data-hc="surface"
            role="alert"
            className="rounded-2xl border border-amber-200 bg-white p-8 text-center sm:p-10"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
              Katkı Akışı Şu Anda Yüklenemedi
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
              {error}
            </p>
            {errorDetail && (
              <p className="mx-auto mt-3 max-w-lg break-words rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-slate-600">
                Teknik detay: {errorDetail}
              </p>
            )}
            <button
              type="button"
              data-hc="primary"
              onClick={() => void loadDonations()}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Tekrar Dene
            </button>
          </div>
        ) : filteredDonations.length === 0 ? (
          <div
            data-hc="surface"
            className="rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0052CC]/10 text-[#0052CC]">
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
              {donations.length === 0
                ? 'Henüz Yayınlanan Katkı Bulunmuyor'
                : 'Bu Kategoride Henüz Katkı Yok'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
              {donations.length === 0
                ? 'İlk medikal cihaz veya nakdi desteği oluşturarak bir hastamızın hayatına umut olabilirsiniz.'
                : 'Seçtiğiniz filtreye uygun kayıt bulunamadı. Diğer filtreleri inceleyebilir veya yeni bir destek oluşturabilirsiniz.'}
            </p>
            <button
              type="button"
              data-hc="primary"
              onClick={() => navigate('/donate')}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
            >
              Bağış Yap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredDonations.map((item) => {
              const isDevice = isDeviceDonationType(item.donation_type);
              return (
                <article
                  key={String(item.id)}
                  data-hc="surface"
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                          isDevice
                            ? 'border-blue-200 bg-blue-50 text-[#0052CC]'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {isDevice ? (
                          <Package className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {item.donation_type}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-[#475569] tabular-nums">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        {formatDonationDate(item.created_at)}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-display text-lg font-bold text-[#0F172A]">
                        {item.masked_name}
                      </h2>
                      {item.location && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#475569]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                          {item.location}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                      {item.detail}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
