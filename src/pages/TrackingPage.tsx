import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  FileCheck2,
  FileText,
  HandHeart,
  Loader2,
  MapPin,
  Package,
  Printer,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  CashDonationRecord,
  CONTACT_INFO,
  DeviceDonationRecord,
  RequestTrackingRecord,
  TrackingRecord,
} from '../data/platformData';
import {
  findTrackingRecord,
  formatCurrencyTRY,
  getStoredCustomRecords,
  getStoredVolunteerCodes,
  VOLUNTEER_CODES_UPDATED_EVENT,
} from '../utils/storage';
import {
  extractCargoTrackingNoFromExtra,
  extractRecipientInfoFromExtra,
  fetchRequestStatusByCode,
  getStatusOptionsForRequestType,
  isCashDonationRequest,
  isDeviceDonationRequest,
  maskDonorNameForFeed,
  maskIbanForReceipt,
  maskPersonNameForReceipt,
  normalizeStatusForRequestType,
  parseExtraInfoObject,
  type SupabaseRequestRow,
} from '../lib/supabase';
import { useRouter } from '../context/RouterContext';
import { Logo } from '../components/Logo';

export function TrackingPage() {
  const { getQueryParam, navigate } = useRouter();
  const initialCode = getQueryParam('code') || 'IYI-PAR-2026-109';

  const [query, setQuery] = useState(initialCode);
  const [record, setRecord] = useState<TrackingRecord | undefined>(() => findTrackingRecord(initialCode));
  const [liveRecord, setLiveRecord] = useState<SupabaseRequestRow | null>(null);
  const [rpcLoading, setRpcLoading] = useState(false);
  const [rpcError, setRpcError] = useState<string | null>(null);
  const [searchedCode, setSearchedCode] = useState(initialCode);
  const [notFound, setNotFound] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [customRecords, setCustomRecords] = useState<TrackingRecord[]>(() => getStoredCustomRecords());
  const [myVolunteerCodes, setMyVolunteerCodes] = useState<string[]>(() => getStoredVolunteerCodes());
  const searchSeqRef = useRef(0);

  useEffect(() => {
    setCustomRecords(getStoredCustomRecords());
    setMyVolunteerCodes(getStoredVolunteerCodes());
  }, [record, liveRecord]);

  useEffect(() => {
    const refreshLocalCodes = () => {
      setCustomRecords(getStoredCustomRecords());
      setMyVolunteerCodes(getStoredVolunteerCodes());
    };
    window.addEventListener('storage', refreshLocalCodes);
    window.addEventListener(VOLUNTEER_CODES_UPDATED_EVENT, refreshLocalCodes);
    return () => {
      window.removeEventListener('storage', refreshLocalCodes);
      window.removeEventListener(VOLUNTEER_CODES_UPDATED_EVENT, refreshLocalCodes);
    };
  }, []);

  const runLookup = useCallback(async (codeToSearch: string) => {
    const trimmed = codeToSearch.trim().toUpperCase();
    if (!trimmed) return;

    const seq = ++searchSeqRef.current;
    setQuery(trimmed);
    setSearchedCode(trimmed);
    setRpcError(null);
    setNotFound(false);

    const localMatch = findTrackingRecord(trimmed);
    setRecord(localMatch);
    setLiveRecord(null);
    setRpcLoading(true);

    const { data, error } = await fetchRequestStatusByCode(trimmed);
    if (seq !== searchSeqRef.current) return;

    setRpcLoading(false);
    if (data) {
      setLiveRecord(data);
      setNotFound(false);
      return;
    }

    if (localMatch) {
      setNotFound(false);
      return;
    }

    if (error) {
      setRpcError(error);
    }
    setNotFound(true);
  }, []);

  useEffect(() => {
    const paramCode = getQueryParam('code') || initialCode;
    void runLookup(paramCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getQueryParam, runLookup]);

  // Silent background refresh for active tracking code so status updates appear without page reload
  useEffect(() => {
    const activeCode = searchedCode.trim().toUpperCase();
    if (!activeCode || notFound) return;

    let cancelled = false;
    let inFlight = false;

    const silentRefresh = async () => {
      if (cancelled || inFlight || document.hidden) return;
      inFlight = true;
      const seqAtStart = searchSeqRef.current;

      try {
        const { data } = await fetchRequestStatusByCode(activeCode);
        if (cancelled || seqAtStart !== searchSeqRef.current || !data) return;

        setLiveRecord((prev) => {
          if (
            prev &&
            prev.tracking_code === data.tracking_code &&
            prev.status === data.status &&
            prev.detail === data.detail &&
            prev.location === data.location &&
            prev.request_type === data.request_type &&
            prev.requester_name === data.requester_name &&
            JSON.stringify(prev.extra_info ?? null) === JSON.stringify(data.extra_info ?? null)
          ) {
            return prev;
          }
          return data;
        });
      } finally {
        inFlight = false;
      }
    };

    const intervalId = window.setInterval(() => {
      void silentRefresh();
    }, 12_000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        void silentRefresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [searchedCode, notFound]);

  const performSearch = (codeToSearch: string) => {
    const trimmed = codeToSearch.trim().toUpperCase();
    if (!trimmed) return;
    navigate(`/tracking?code=${encodeURIComponent(trimmed)}`, { replace: true, scroll: false });
    void runLookup(trimmed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    performSearch(query);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div data-hc="light-area" className="min-h-[calc(100vh-4.5rem)] bg-[#F8FAFC] pb-20">
      {/* Header & Search */}
      <section data-hc="light-area" className="border-b border-slate-200 bg-white py-12 no-print">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0052CC]">Aktif ve Şeffaf Süreç</p>
          <h1 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Bağış Takip Sistemi
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#475569]">
            Size verilen takip kodunu girerek dijital bağış dekontunuzu, cihaz bağışınızın kargo adımlarını veya cihaz talep başvurunuzun güncel durumunu anlık görüntüleyin.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <label htmlFor="tracking-input" className="sr-only">Takip Kodu</label>
              <input
                id="tracking-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value.toUpperCase())}
                placeholder="Örn: IYI-PAR-2026-109, IYI-CIZ-2026-842 veya TLP-2026-418"
                className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 font-mono text-sm uppercase tracking-wide text-[#0F172A] placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
              />
            </div>
            <button
              type="submit"
              data-hc="primary"
              className="min-h-[48px] shrink-0 rounded-lg bg-[#0052CC] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
            >
              Sorgula
            </button>
          </form>

          {/* User's own locally saved volunteer application code(s) */}
          {myVolunteerCodes.length > 0 && (
            <div
              data-hc="surface"
              className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <HandHeart className="h-4 w-4 text-[#0052CC]" aria-hidden="true" />
                Son Gönüllü Başvurunuz (Hızlı Sorgula):
              </span>
              {myVolunteerCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  data-hc={searchedCode === code ? 'primary' : 'secondary'}
                  onClick={() => performSearch(code)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono font-semibold transition-colors ${
                    searchedCode === code
                      ? 'border-[#0052CC] bg-[#0052CC] text-white'
                      : 'border-blue-200 bg-white text-[#0052CC] hover:border-[#0052CC] hover:bg-[#0052CC]/6'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          )}

          {/* Clickable Sample Codes */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-medium text-[#475569]">Hızlı sorgulama:</span>
            <button
              type="button"
              data-hc={searchedCode === 'IYI-PAR-2026-109' ? 'primary' : 'secondary'}
              onClick={() => performSearch('IYI-PAR-2026-109')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono font-medium transition-colors ${
                searchedCode === 'IYI-PAR-2026-109'
                  ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
                  : 'border-slate-200 bg-[#F8FAFC] text-[#18181B] hover:border-slate-300'
              }`}
            >
              IYI-PAR-2026-109
              <span className="font-sans text-[#475569]">· Para Bağışı</span>
            </button>
            <button
              type="button"
              data-hc={searchedCode === 'IYI-CIZ-2026-842' ? 'primary' : 'secondary'}
              onClick={() => performSearch('IYI-CIZ-2026-842')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono font-medium transition-colors ${
                searchedCode === 'IYI-CIZ-2026-842'
                  ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
                  : 'border-slate-200 bg-[#F8FAFC] text-[#18181B] hover:border-slate-300'
              }`}
            >
              IYI-CIZ-2026-842
              <span className="font-sans text-[#475569]">· Cihaz Kargo</span>
            </button>
            <button
              type="button"
              data-hc={searchedCode === 'TLP-2026-418' ? 'primary' : 'secondary'}
              onClick={() => performSearch('TLP-2026-418')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono font-medium transition-colors ${
                searchedCode === 'TLP-2026-418'
                  ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
                  : 'border-slate-200 bg-[#F8FAFC] text-[#18181B] hover:border-slate-300'
              }`}
            >
              TLP-2026-418
              <span className="font-sans text-[#475569]">· Talep (İnceleniyor)</span>
            </button>
            <button
              type="button"
              data-hc={searchedCode === 'TLP-2026-529' ? 'primary' : 'secondary'}
              onClick={() => performSearch('TLP-2026-529')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono font-medium transition-colors ${
                searchedCode === 'TLP-2026-529'
                  ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
                  : 'border-slate-200 bg-[#F8FAFC] text-[#18181B] hover:border-slate-300'
              }`}
            >
              TLP-2026-529
              <span className="font-sans text-[#475569]">· Talep (Teslimat)</span>
            </button>

            {customRecords.slice(0, 3).map((item) => (
              <button
                key={item.code}
                type="button"
                data-hc={searchedCode === item.code ? 'primary' : 'secondary'}
                onClick={() => performSearch(item.code)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono font-medium transition-colors ${
                  searchedCode === item.code
                    ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
                    : 'border-slate-200 bg-[#F8FAFC] text-[#18181B] hover:border-slate-300'
                }`}
              >
                {item.code}
                <span className="font-sans text-[#475569]">· Yeni</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        {rpcLoading && !record && !liveRecord ? (
          <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#0052CC]" aria-hidden="true" />
            <p className="mt-4 text-sm font-medium text-[#475569]">
              <span className="font-mono font-semibold text-[#0F172A]">{searchedCode}</span> kodu canlı olarak sorgulanıyor...
            </p>
          </div>
        ) : notFound ? (
          <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <Search className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
            <h2 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
              Takip Kodu Bulunamadı
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              {rpcError ? (
                rpcError
              ) : (
                <>
                  <span className="font-mono font-semibold text-[#0F172A]">{searchedCode}</span> koduna ait bir kayıt sistemde bulunmuyor. Lütfen kodu kontrol edin veya yukarıdaki hızlı sorgulama kodlarından birini seçin.
                </>
              )}
            </p>
          </div>
        ) : record?.type === 'cash' ? (
          <>
            {liveRecord && (
              <LiveStatusBanner
                status={normalizeStatusForRequestType(liveRecord.status, liveRecord.request_type, liveRecord.tracking_code)}
                code={liveRecord.tracking_code}
              />
            )}
            <CashTrackingView
              record={liveRecord ? syncCashRecordWithLiveStatus(record, liveRecord) : record}
              copiedCode={copiedCode}
              onCopyCode={handleCopyCode}
            />
          </>
        ) : record?.type === 'device' ? (
          <>
            {liveRecord && (
              <LiveStatusBanner
                status={normalizeStatusForRequestType(liveRecord.status, liveRecord.request_type, liveRecord.tracking_code)}
                code={liveRecord.tracking_code}
              />
            )}
            <DeviceTrackingView
              record={liveRecord ? syncDeviceRecordWithLiveStatus(record, liveRecord) : record}
              copiedCode={copiedCode}
              onCopyCode={handleCopyCode}
            />
          </>
        ) : liveRecord ? (
          <LiveRpcTrackingView
            record={liveRecord}
            copiedCode={copiedCode}
            onCopyCode={handleCopyCode}
          />
        ) : record?.type === 'request' ? (
          <RequestTrackingView
            record={record}
            copiedCode={copiedCode}
            onCopyCode={handleCopyCode}
          />
        ) : null}
      </div>
    </div>
  );
}

function CashTrackingView({
  record,
  copiedCode,
  onCopyCode,
}: {
  record: CashDonationRecord;
  copiedCode: boolean;
  onCopyCode: (code: string) => void;
}) {
  const recipientDisplay = record.receipt.recipientMasked || 'Eşleştirme bekleniyor';
  const ibanDisplay = record.receipt.maskedIban || 'Bekleniyor';
  const isRecipientPending = recipientDisplay === 'Eşleştirme bekleniyor';
  const isIbanPending = ibanDisplay === 'Bekleniyor';
  const hasMatchedRecipient = !isRecipientPending && !isIbanPending;

  return (
    <div className="space-y-8">
      {/* Top Summary */}
      <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 no-print">
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-[#475569]">
              Nakdi Bağış Takibi · {record.createdAt}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <h2 className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                {record.code}
              </h2>
              <button
                type="button"
                data-hc="secondary"
                onClick={() => onCopyCode(record.code)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode ? 'Kopyalandı' : 'Kopyala'}
              </button>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="font-display text-2xl font-bold tabular-nums text-[#0052CC]">
              {formatCurrencyTRY(record.amount)}
            </p>
            <p className="mt-0.5 text-sm font-medium text-emerald-700">{record.statusLabel}</p>
          </div>
        </div>

        {/* Step-by-step Timeline (3 real-world steps) */}
        <div className="mt-8">
          <h3 className="font-display text-base font-bold text-[#0F172A]">Bağış Süreç Adımları</h3>
          {(() => {
            const timelineSteps = record.steps.filter(
              (s) => !s.title.toLocaleLowerCase('tr-TR').includes('dekont'),
            );
            return (
              <ol className="mt-5 space-y-6">
                {timelineSteps.map((step, index) => (
                  <li key={step.title} className="relative flex gap-4">
                    {index < timelineSteps.length - 1 && (
                      <span
                        data-hc={step.completed ? 'timeline-line-active' : 'timeline-line-inactive'}
                        className={`absolute left-[15px] top-9 h-[calc(100%-10px)] w-0.5 ${
                          step.completed ? 'bg-[#0052CC]' : 'bg-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div
                      data-hc={step.completed ? 'primary' : 'secondary'}
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                        step.completed
                          ? 'border-[#0052CC] bg-[#0052CC] text-white'
                          : 'border-slate-300 bg-white text-slate-400'
                      }`}
                    >
                      {step.completed ? <CheckCircle2 className="h-4.5 w-4.5" /> : <Clock className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <h4 className={`font-display text-sm font-semibold ${step.completed ? 'text-[#0F172A]' : 'text-slate-500'}`}>
                          {step.title}
                        </h4>
                        <span className="text-xs text-[#475569] tabular-nums">{step.date}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#475569]">{step.description}</p>
                      {step.meta && (
                        <p className="mt-1.5 font-mono text-xs text-slate-500">{step.meta}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            );
          })()}

          <div
            data-hc="surface"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-[#0F172A]"
          >
            <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <p>
              {hasMatchedRecipient
                ? 'Dijital dekontunuz ödeme ve teslim onayıyla birlikte güncellendi; eşleştirilen ihtiyaç sahibi ve alıcı bilgileri aşağıda görüntülenmeye hazır.'
                : 'Bağışınız İyilik Ağı kurumsal havuzuna aktarılmış ve dijital dekontunuz oluşturulmuştur. İhtiyaç sahibi eşleştirmesi ve teslim tamamlandığında alıcı bilgileri bu dekontta ve aşağıda güncellenecektir.'}
            </p>
          </div>
        </div>
      </div>

      {/* KVKK Masked Digital Receipt Card */}
      <div
        id="kvkk-receipt-printable"
        data-hc="surface"
        className="printable-document overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div data-hc="dark" className="flex items-center gap-3 bg-[#0F172A] px-6 py-5 text-white sm:px-8">
          <FileCheck2 className="h-6 w-6 text-blue-300 shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-bold">
              Dijital Onay / Dekont Kartı
            </h3>
            <p className="text-xs text-slate-300">
              Doğrulanmış Dijital Dekont
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <Logo compact />
            <div className="text-left sm:text-right">
              <p className="font-display text-sm font-bold text-[#0F172A]">
                İyilik Ağı — Resmi Bağış ve Takip Belgesi
              </p>
              <p className="mt-0.5 text-xs text-[#475569]">
                Takip Kodu: <strong className="font-mono text-[#0052CC] tabular-nums">{record.code}</strong> · Doğrulanmış Dijital Kayıt
              </p>
            </div>
          </div>
          <div className="grid gap-6 border-b border-slate-200 pb-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-[#475569]">Dekont Numarası</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                {record.receipt.receiptNumber}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#475569]">İşlem Tarihi</p>
              <p className="mt-1 text-sm font-medium text-[#0F172A] tabular-nums">
                {record.receipt.transactionDate}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#475569]">Bağışçı (Maskeli)</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A]">
                {record.receipt.donorMasked}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#475569]">İhtiyaç Sahibi (Maskeli)</p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  isRecipientPending ? 'font-sans italic text-[#475569]' : 'font-mono text-[#0F172A]'
                }`}
              >
                {recipientDisplay}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium text-[#475569]">Alıcı IBAN (Maskeli)</p>
              <p
                className={`mt-1 text-sm font-semibold tabular-nums ${
                  isIbanPending ? 'font-sans italic text-[#475569]' : 'font-mono text-[#0F172A]'
                }`}
              >
                {ibanDisplay}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#475569]">Destek Açıklaması</p>
              <p className="mt-1 text-sm font-medium text-[#18181B]">{record.receipt.purpose}</p>
              <p className="mt-1 text-xs text-slate-500">{record.receipt.bankName}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium text-[#475569]">Doğrulanan Tutar</p>
              <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-[#0052CC]">
                {formatCurrencyTRY(record.receipt.amount)}
              </p>
            </div>
          </div>

          <div data-hc="surface" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8FAFC] px-4 py-3 text-xs text-[#475569]">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              İşlem Onaylandı · Doğrulandı · Dijital Dekont
            </span>
            <span className="font-mono font-medium text-[#0F172A]">
              Doğrulama Kodu: {record.receipt.verificationCode}
            </span>
          </div>

          {/* Print-only steps summary so A4 PDF includes full status timeline */}
          <div className="mt-6 hidden border-t border-slate-200 pt-5 print-only">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              Süreç Durum Adımları
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-[#18181B]">
              {record.steps.map((step) => (
                <li key={step.title} className="flex items-center justify-between gap-4">
                  <span>
                    {step.completed ? '✓ ' : '○ '}
                    {step.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#475569] tabular-nums">{step.date}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Print-only official Buca center footer */}
          <div className="mt-6 hidden border-t border-slate-200 pt-4 text-[11px] text-[#475569] print-only">
            <p className="font-semibold text-[#0F172A]">{CONTACT_INFO.organizationName}</p>
            <p className="mt-0.5">{CONTACT_INFO.address}</p>
            <p className="mt-0.5">
              Tel: {CONTACT_INFO.phone} · E-posta: {CONTACT_INFO.email} · {CONTACT_INFO.hours}
            </p>
          </div>

          {/* Bottom Print / PDF Action */}
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between no-print">
            <p className="text-xs text-[#475569]">
              Resmi A4 dekont çıktısı almak veya cihazınıza PDF olarak kaydetmek için butonu kullanabilirsiniz.
            </p>
            <button
              type="button"
              data-hc="primary"
              onClick={() => window.print()}
              className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8] sm:w-auto"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Dekont Al / Yazdır
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeviceTrackingView({
  record,
  copiedCode,
  onCopyCode,
}: {
  record: DeviceDonationRecord;
  copiedCode: boolean;
  onCopyCode: (code: string) => void;
}) {
  return (
    <div
      id="device-tracking-printable"
      data-hc="surface"
      className="printable-document rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <Logo compact />
        <div className="text-left sm:text-right">
          <p className="font-display text-sm font-bold text-[#0F172A]">
            İyilik Ağı — Resmi Bağış ve Takip Belgesi
          </p>
          <p className="mt-0.5 text-xs text-[#475569]">
            Doğrulanmış Kargo ve Teslimat Kaydı
          </p>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-[#475569]">
            Cihaz Bağışı Kargo Takibi · {record.createdAt}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
              {record.code}
            </h2>
            <button
              type="button"
              data-hc="secondary"
              onClick={() => onCopyCode(record.code)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-slate-50 hover:text-[#0F172A] no-print print:hidden"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCode ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
        </div>

        <div className="sm:text-right">
          <p className="font-display text-lg font-bold text-[#0F172A]">{record.categoryName}</p>
          <p className="mt-0.5 text-sm font-medium text-[#0052CC]">{record.statusLabel}</p>
        </div>
      </div>

      {/* Metadata Grid */}
      <div data-hc="surface" className="mt-6 grid gap-4 rounded-xl bg-[#F8FAFC] p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs text-[#475569]">Kargo / Teslimat</p>
          <p className="mt-1 font-semibold text-[#0F172A] flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-[#0052CC] shrink-0" aria-hidden="true" />
            <span className="truncate">{record.carrierName}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Kargo Takip No</p>
          <p
            className={`mt-1 font-semibold tabular-nums ${
              !record.cargoTrackingNo || record.cargoTrackingNo === 'Bekleniyor'
                ? 'font-sans italic text-[#475569]'
                : 'font-mono text-[#0F172A]'
            }`}
          >
            {record.cargoTrackingNo || 'Bekleniyor'}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Durum</p>
          <p className="mt-1 font-semibold text-[#0F172A] flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-[#0052CC] shrink-0" aria-hidden="true" />
            {record.condition}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Güzergâh</p>
          <p className="mt-1 font-semibold text-[#0F172A]">
            {record.donorCity} → {record.recipientCity}
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm text-[#475569]">
        <strong className="font-medium text-[#18181B]">Ekipman Notu:</strong> {record.description}
      </p>

      <div data-hc="surface" className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm text-[#0F172A]">
        <span className="font-semibold text-[#0052CC]">Merkez / Kargo Gönderim Adresi:</span>{' '}
        <span className="text-slate-700">{CONTACT_INFO.cargoAddress}</span>
      </div>

      {/* 5-Step Cargo Timeline (screen only, hidden on print/PDF) */}
      <div className="mt-8 border-t border-slate-200 pt-7 no-print print:hidden">
        <h3 className="font-display text-base font-bold text-[#0F172A]">
          Kargo ve Teslimat Zaman Çizelgesi
        </h3>
        <ol className="mt-6 space-y-6">
          {record.steps.map((step, index) => (
            <li key={step.title} className="relative flex gap-4">
              {index < record.steps.length - 1 && (
                <span
                  data-hc={step.completed ? 'timeline-line-active' : 'timeline-line-inactive'}
                  className={`absolute left-[15px] top-9 h-[calc(100%-10px)] w-0.5 ${
                    step.completed ? 'bg-[#0052CC]' : 'bg-slate-200'
                  }`}
                  aria-hidden="true"
                />
              )}
              <div
                data-hc={step.completed ? 'primary' : 'secondary'}
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                  step.completed
                    ? 'border-[#0052CC] bg-[#0052CC] text-white'
                    : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                {step.completed ? <CheckCircle2 className="h-4.5 w-4.5" /> : <Clock className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h4
                    className={`font-display text-sm font-semibold ${
                      step.completed ? 'text-[#0F172A]' : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </h4>
                  <span className="text-xs text-[#475569] tabular-nums">{step.date}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">{step.description}</p>
                {step.meta && (
                  <p className="mt-1.5 font-mono text-xs text-slate-500">{step.meta}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Bottom Print / PDF Action */}
      <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between no-print print:hidden">
        <p className="text-xs text-[#475569]">
          Resmi bağış ve takip belgenizi A4 olarak yazdırabilir veya PDF kaydedebilirsiniz.
        </p>
        <button
          type="button"
          data-hc="primary"
          onClick={() => window.print()}
          className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8] sm:w-auto"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Belgeyi Yazdır / PDF İndir
        </button>
      </div>
    </div>
  );
}

function RequestTrackingView({
  record,
  copiedCode,
  onCopyCode,
}: {
  record: RequestTrackingRecord;
  copiedCode: boolean;
  onCopyCode: (code: string) => void;
}) {
  const stageBadgeClass =
    record.statusStage === 'Teslimat Planlandı' || record.statusStage === 'Onaylandı'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : record.statusStage === 'İnceleniyor'
        ? 'border-blue-200 bg-blue-50 text-[#0052CC]'
        : 'border-amber-200 bg-amber-50 text-amber-800';

  const urgencyBadgeClass =
    record.urgency === 'Acil'
      ? 'border-red-200 bg-red-50 text-red-700'
      : record.urgency === 'Öncelikli'
        ? 'border-blue-200 bg-blue-50 text-[#0052CC]'
        : 'border-slate-200 bg-slate-100 text-[#475569]';

  return (
    <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-[#475569]">
            Cihaz Talep Başvurusu · {record.createdAt}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
              {record.code}
            </h2>
            <button
              type="button"
              data-hc="secondary"
              onClick={() => onCopyCode(record.code)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCode ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${stageBadgeClass}`}>
              {record.statusStage}
            </span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${urgencyBadgeClass}`}>
              {record.urgency}
            </span>
          </div>
          <p className="text-xs font-medium text-[#475569] sm:text-right">{record.statusLabel}</p>
        </div>
      </div>

      {/* Metadata Grid */}
      <div data-hc="surface" className="mt-6 grid gap-4 rounded-xl bg-[#F8FAFC] p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs text-[#475569]">Talep Edilen Cihaz</p>
          <p className="mt-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <span className="truncate">{record.categoryName}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Başvuru Sahibi</p>
          <p className="mt-1 font-mono font-semibold text-[#0F172A]">
            {record.applicantMasked}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Konum</p>
          <p className="mt-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <span className="truncate">{record.city} / {record.district}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Destekleyici Belge</p>
          <p className="mt-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <FileText className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <span className="truncate">
              {record.reportFileName ? record.reportFileName : 'Belge eklenmedi'}
            </span>
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-[#475569]">
        <strong className="font-medium text-[#18181B]">Kısa Açıklama:</strong> {record.description}
      </p>

      {/* 4-Step Request Timeline */}
      <div className="mt-8 border-t border-slate-200 pt-7">
        <h3 className="font-display text-base font-bold text-[#0F172A]">
          Talep Değerlendirme ve Teslimat Süreci
        </h3>
        <ol className="mt-6 space-y-6">
          {record.steps.map((step, index) => (
            <li key={step.title} className="relative flex gap-4">
              {index < record.steps.length - 1 && (
                <span
                  data-hc={step.completed ? 'timeline-line-active' : 'timeline-line-inactive'}
                  className={`absolute left-[15px] top-9 h-[calc(100%-10px)] w-0.5 ${
                    step.completed ? 'bg-[#0052CC]' : 'bg-slate-200'
                  }`}
                  aria-hidden="true"
                />
              )}
              <div
                data-hc={step.completed ? 'primary' : 'secondary'}
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                  step.completed
                    ? 'border-[#0052CC] bg-[#0052CC] text-white'
                    : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                {step.completed ? <CheckCircle2 className="h-4.5 w-4.5" /> : <Clock className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h4
                    className={`font-display text-sm font-semibold ${
                      step.completed ? 'text-[#0F172A]' : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </h4>
                  <span className="text-xs text-[#475569] tabular-nums">{step.date}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">{step.description}</p>
                {step.meta && (
                  <p className="mt-1.5 font-mono text-xs text-slate-500">{step.meta}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function getLiveStatusBadgeClass(status: string): string {
  if (status === 'Teslim Edildi' || status === 'Tamamlandı') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  }
  if (
    status === 'Onaylandı' ||
    status === 'Eşleştirildi' ||
    status === 'Kargoda' ||
    status === 'Kargoya Verildi' ||
    status === 'Merkezde' ||
    status === 'Kontrol / Sterilizasyon' ||
    status === 'İletişime Geçildi'
  ) {
    return 'border-blue-200 bg-blue-50 text-[#0052CC]';
  }
  return 'border-amber-200 bg-amber-50 text-amber-800';
}

function formatLiveDate(isoDate: string | null): string {
  if (!isoDate) return 'Güncel Kayıt';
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

function LiveStatusBanner({ status, code }: { status: string; code: string }) {
  return (
    <div
      data-hc="surface"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs sm:px-5 no-print print:hidden"
    >
      <span className="font-medium text-[#0F172A]">
        <strong className="font-mono text-[#0052CC]">{code}</strong> için canlı sistem durumu:
      </span>
      <span
        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getLiveStatusBadgeClass(status)}`}
      >
        {status}
      </span>
    </div>
  );
}

const DEVICE_DONATION_STEP_TITLES = [
  '1. Bağış Kaydı Alındı / Kargo Bekleniyor',
  '2. Bağışçı Kargoya Verdi',
  '3. İyilik Ağı Merkezine Ulaştı',
  '4. Teknik Kontrol ve Hijyen / Sterilizasyon',
  '5. İhtiyaç Sahibine Ulaştırıldı',
] as const;

function syncCashRecordWithLiveStatus(
  record: CashDonationRecord,
  live: SupabaseRequestRow,
): CashDonationRecord {
  const status = normalizeStatusForRequestType(live.status, live.request_type || 'Nakdi Destek', live.tracking_code);
  const timelineSteps = record.steps.filter(
    (s) => !s.title.toLocaleLowerCase('tr-TR').includes('dekont'),
  );
  const completedMaxIndex =
    status === 'Tamamlandı'
      ? timelineSteps.length - 1
      : status === 'Eşleştirildi'
        ? Math.min(1, timelineSteps.length - 1)
        : 0;
  const statusLabel =
    status === 'Tamamlandı'
      ? 'Tamamlandı · Yardım Ödemesi Yapıldı'
      : status === 'Eşleştirildi'
        ? 'Eşleştirildi · İhtiyaç Sahibi Eşleştirildi'
        : 'İnceleniyor · Bağış Alındı ve Onaylandı';

  const { recipientName, recipientIban } = extractRecipientInfoFromExtra(live.extra_info);
  const recipientMasked = recipientName
    ? maskPersonNameForReceipt(recipientName)
    : record.receipt.recipientMasked || 'Eşleştirme bekleniyor';
  const maskedIban = recipientIban
    ? maskIbanForReceipt(recipientIban)
    : record.receipt.maskedIban || 'Bekleniyor';

  return {
    ...record,
    statusLabel,
    steps: timelineSteps.map((step, idx) => ({
      ...step,
      completed: idx <= completedMaxIndex,
      current: idx === completedMaxIndex,
    })),
    receipt: {
      ...record.receipt,
      recipientMasked,
      maskedIban,
    },
  };
}

function syncDeviceRecordWithLiveStatus(
  record: DeviceDonationRecord,
  live: SupabaseRequestRow,
): DeviceDonationRecord {
  const status = normalizeStatusForRequestType(live.status, live.request_type || 'Cihaz Bağışı', live.tracking_code);
  const completedMaxIndex =
    status === 'Teslim Edildi'
      ? 4
      : status === 'Kontrol / Sterilizasyon'
        ? 3
        : status === 'Merkezde'
          ? 2
          : status === 'Kargoya Verildi'
            ? 1
            : 0;
  const statusLabel =
    status === 'Teslim Edildi'
      ? 'Teslim Edildi · İhtiyaç Sahibine Ulaştırıldı'
      : status === 'Kontrol / Sterilizasyon'
        ? 'Kontrol / Sterilizasyon Aşamasında'
        : status === 'Merkezde'
          ? 'Merkezde · İyilik Ağı Merkezine Ulaştı'
          : status === 'Kargoya Verildi'
            ? 'Kargoya Verildi · Merkeze Doğru Yolda'
            : 'İnceleniyor · Bağış Kaydı Alındı / Kargo Bekleniyor';

  const liveCargoNo = extractCargoTrackingNoFromExtra(live.extra_info);
  const cargoTrackingNo = liveCargoNo || 'Bekleniyor';
  const isCargo = record.deliveryMethod.toLowerCase().includes('kargo');

  return {
    ...record,
    cargoTrackingNo,
    statusLabel,
    steps: record.steps.map((step, idx) => {
      let nextMeta = step.meta;
      if (idx === 0) {
        nextMeta = isCargo
          ? `${record.carrierName} · Anlaşmalı Kargo Kodu: ${CONTACT_INFO.cargoCode}`
          : record.carrierName;
      } else if (idx === 1) {
        nextMeta = liveCargoNo ? `${record.carrierName} · Kargo Takip No: ${liveCargoNo}` : undefined;
      }

      return {
        ...step,
        title: DEVICE_DONATION_STEP_TITLES[idx] ?? step.title,
        meta: nextMeta,
        completed: idx <= completedMaxIndex,
        current: idx === completedMaxIndex,
      };
    }),
  };
}

function getStageDisplayLabel(
  stage: string,
  idx: number,
  requestType?: string | null,
  trackingCode?: string | null,
): string {
  const normalizedType = (requestType ?? '').toLocaleLowerCase('tr-TR');
  const normalizedCode = (trackingCode ?? '').trim().toUpperCase();

  const isVolunteer = normalizedType.includes('gönüllü') || normalizedCode.startsWith('GNL-');
  if (isVolunteer && idx === 0 && stage === 'İnceleniyor') {
    return 'Başvuru Alındı';
  }

  const isCash =
    normalizedType.includes('nakdi') ||
    normalizedType.includes('para') ||
    normalizedType.includes('nakit') ||
    normalizedCode.startsWith('IYI-PAR-') ||
    normalizedCode.startsWith('IYI-ONL-');
  if (isCash) {
    if (stage === 'İnceleniyor') return '1. Bağış Alındı ve Onaylandı';
    if (stage === 'Eşleştirildi') return '2. İhtiyaç Sahibi Eşleştirildi';
    if (stage === 'Tamamlandı') return '3. Tıbbi Ekipman / Yardım Ödemesi Yapıldı';
  }

  const isDeviceDonation =
    normalizedType.includes('cihaz bağış') || normalizedCode.startsWith('IYI-CIZ-');
  if (isDeviceDonation) {
    if (stage === 'İnceleniyor') return '1. Bağış Kaydı Alındı / Kargo Bekleniyor';
    if (stage === 'Kargoya Verildi') return '2. Bağışçı Kargoya Verdi';
    if (stage === 'Merkezde') return '3. İyilik Ağı Merkezine Ulaştı';
    if (stage === 'Kontrol / Sterilizasyon') return '4. Teknik Kontrol ve Hijyen / Sterilizasyon';
    if (stage === 'Teslim Edildi') return '5. İhtiyaç Sahibine Ulaştırıldı';
  }

  return stage;
}

function LiveRpcTrackingView({
  record,
  copiedCode,
  onCopyCode,
}: {
  record: SupabaseRequestRow;
  copiedCode: boolean;
  onCopyCode: (code: string) => void;
}) {
  const stageOptions = getStatusOptionsForRequestType(record.request_type, record.tracking_code);
  const normalizedStatus = normalizeStatusForRequestType(
    record.status,
    record.request_type,
    record.tracking_code,
  );
  const activeIndex = Math.max(
    0,
    stageOptions.findIndex((s) => s === normalizedStatus),
  );
  const gridColsClass =
    stageOptions.length === 3
      ? 'sm:grid-cols-3'
      : stageOptions.length === 5
        ? 'sm:grid-cols-2 lg:grid-cols-5'
        : 'sm:grid-cols-4';
  const isCash = isCashDonationRequest(record.request_type, record.tracking_code);
  const isDeviceDonation = isDeviceDonationRequest(record.request_type, record.tracking_code);
  const extraObj = parseExtraInfoObject(record.extra_info);
  const liveCargoNo = extractCargoTrackingNoFromExtra(record.extra_info);
  const { recipientName, recipientIban } = extractRecipientInfoFromExtra(record.extra_info);
  const recipientMasked = recipientName ? maskPersonNameForReceipt(recipientName) : 'Eşleştirme bekleniyor';
  const maskedIban = recipientIban ? maskIbanForReceipt(recipientIban) : 'Bekleniyor';
  const hasMatchedRecipient = Boolean(recipientName && recipientIban);
  const liveReceiptNumber =
    typeof extraObj.receiptNumber === 'string' && extraObj.receiptNumber.trim()
      ? extraObj.receiptNumber.trim()
      : `DKT-${record.tracking_code.replace(/^IYI-PAR-/i, '')}`;
  const liveAmountLabel =
    typeof extraObj.amount === 'string' && extraObj.amount.trim()
      ? extraObj.amount.trim()
      : (record.detail?.split('·')[0]?.trim() || 'Doğrulandı');
  const livePurposeLabel =
    typeof extraObj.purpose === 'string' && extraObj.purpose.trim()
      ? extraObj.purpose.trim()
      : (record.detail || 'Genel Medikal Ekipman ve Bakım Havuzu');

  return (
    <div className="space-y-8">
      <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 no-print">
      <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-[#475569]">
            {record.request_type || 'Başvuru Takibi'} · {formatLiveDate(record.created_at)}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
              {record.tracking_code}
            </h2>
            <button
              type="button"
              data-hc="secondary"
              onClick={() => onCopyCode(record.tracking_code)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCode ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1 sm:items-end">
          <span
            className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold ${getLiveStatusBadgeClass(normalizedStatus)}`}
          >
            {normalizedStatus}
          </span>
          <p className="text-xs text-[#475569]">Canlı sistem durumu</p>
        </div>
      </div>

      {/* Metadata Grid */}
      <div data-hc="surface" className="mt-6 grid gap-4 rounded-xl bg-[#F8FAFC] p-5 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs text-[#475569]">İşlem Türü</p>
          <p className="mt-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <span className="truncate">{record.request_type || 'Başvuru'}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Başvuru Sahibi</p>
          <p className="mt-1 font-semibold text-[#0F172A]">
            {record.requester_name ? maskDonorNameForFeed(record.requester_name) : 'Kayıtlı Kullanıcı'}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#475569]">Konum</p>
          <p className="mt-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <span className="truncate">{record.location || 'Türkiye'}</span>
          </p>
        </div>
        {isDeviceDonation && (
          <>
            <div>
              <p className="text-xs text-[#475569]">Anlaşmalı Ücretsiz Kargo Kodu</p>
              <p className="mt-1 font-mono font-semibold text-[#0052CC]">
                {CONTACT_INFO.cargoCode}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-[#475569]">Kargo Takip No</p>
              <p
                className={`mt-1 font-semibold tabular-nums ${
                  liveCargoNo ? 'font-mono text-[#0F172A]' : 'font-sans italic text-[#475569]'
                }`}
              >
                {liveCargoNo || 'Bekleniyor'}
              </p>
            </div>
          </>
        )}
      </div>

      {record.detail && (
        <p className="mt-5 text-sm leading-relaxed text-[#475569]">
          <strong className="font-medium text-[#18181B]">Detay:</strong> {record.detail}
        </p>
      )}

      {/* Dynamic Live Status Stepper */}
      <div className="mt-8 border-t border-slate-200 pt-7">
        <h3 className="font-display text-base font-bold text-[#0F172A]">
          Güncel Süreç Aşamaları
        </h3>
        <ol className={`mt-5 grid gap-3 ${gridColsClass}`}>
          {stageOptions.map((stage, idx) => {
            const completed = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            const stageLabel = getStageDisplayLabel(stage, idx, record.request_type, record.tracking_code);
            return (
              <li
                key={stage}
                data-hc={completed ? 'primary' : 'surface'}
                className={`rounded-xl border p-4 transition-colors ${
                  isCurrent
                    ? 'border-[#0052CC] bg-[#0052CC]/6'
                    : completed
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      completed
                        ? 'bg-[#0052CC] text-white'
                        : 'border border-slate-300 bg-white text-slate-400'
                    }`}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                  </div>
                  <span
                    className={`font-display text-xs font-semibold leading-snug sm:text-sm ${
                      completed ? 'text-[#0F172A]' : 'text-slate-500'
                    }`}
                  >
                    {stageLabel}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        {isCash && (
          <div
            data-hc="surface"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-[#0F172A]"
          >
            <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0052CC]" aria-hidden="true" />
            <p>
              {hasMatchedRecipient
                ? 'Dijital dekontunuz ödeme ve teslim onayıyla birlikte güncellendi; eşleştirilen ihtiyaç sahibi ve alıcı bilgileri aşağıda görüntülenmeye hazır.'
                : 'Bağışınız İyilik Ağı kurumsal havuzuna aktarılmış ve dijital dekontunuz oluşturulmuştur. İhtiyaç sahibi eşleştirmesi ve teslim tamamlandığında alıcı bilgileri bu dekontta ve aşağıda güncellenecektir.'}
            </p>
          </div>
        )}
      </div>
      </div>

      {isCash && (
        <div
          id="kvkk-receipt-printable"
          data-hc="surface"
          className="printable-document overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div data-hc="dark" className="flex items-center gap-3 bg-[#0F172A] px-6 py-5 text-white sm:px-8">
            <FileCheck2 className="h-6 w-6 shrink-0 text-blue-300" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold">
                Dijital Onay / Dekont Kartı
              </h3>
              <p className="text-xs text-slate-300">
                Doğrulanmış Dijital Dekont
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <Logo compact />
              <div className="text-left sm:text-right">
                <p className="font-display text-sm font-bold text-[#0F172A]">
                  İyilik Ağı — Resmi Bağış ve Takip Belgesi
                </p>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Takip Kodu: <strong className="font-mono text-[#0052CC] tabular-nums">{record.tracking_code}</strong> · Doğrulanmış Dijital Kayıt
                </p>
              </div>
            </div>

            <div className="grid gap-6 border-b border-slate-200 pb-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#475569]">Dekont Numarası</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                  {liveReceiptNumber}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#475569]">İşlem Tarihi</p>
                <p className="mt-1 text-sm font-medium text-[#0F172A] tabular-nums">
                  {formatLiveDate(record.created_at)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#475569]">Bağışçı (Maskeli)</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A]">
                  {record.requester_name ? maskPersonNameForReceipt(record.requester_name) : 'Kayıtlı Bağışçı'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#475569]">İhtiyaç Sahibi (Maskeli)</p>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    !recipientName ? 'font-sans italic text-[#475569]' : 'font-mono text-[#0F172A]'
                  }`}
                >
                  {recipientMasked}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-[#475569]">Alıcı IBAN (Maskeli)</p>
                <p
                  className={`mt-1 text-sm font-semibold tabular-nums ${
                    !recipientIban ? 'font-sans italic text-[#475569]' : 'font-mono text-[#0F172A]'
                  }`}
                >
                  {maskedIban}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-[#475569]">Destek Açıklaması</p>
                <p className="mt-1 text-sm font-medium text-[#18181B]">{livePurposeLabel}</p>
                <p className="mt-1 text-xs text-slate-500">Türkiye İş Bankası · Doğrulanmış Ödeme</p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-medium text-[#475569]">Doğrulanan Tutar</p>
                <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-[#0052CC]">
                  {liveAmountLabel}
                </p>
              </div>
            </div>

            <div data-hc="surface" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8FAFC] px-4 py-3 text-xs text-[#475569]">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                İşlem Onaylandı · Doğrulandı · Dijital Dekont
              </span>
              <span className="font-mono font-medium text-[#0F172A]">
                Durum: {normalizedStatus}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between no-print">
              <p className="text-xs text-[#475569]">
                Resmi A4 dekont çıktısı almak veya cihazınıza PDF olarak kaydetmek için butonu kullanabilirsiniz.
              </p>
              <button
                type="button"
                data-hc="primary"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] sm:w-auto"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Dekont Al / Yazdır
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
