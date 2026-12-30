import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  Info,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  MailOpen,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import {
  adminDeleteDonation,
  adminDeleteMessage,
  adminDeleteRequest,
  adminFetchMessages,
  adminFetchRequests,
  adminSetMessageRead,
  adminUpdateRequestExtraInfo,
  adminUpdateRequestStatus,
  extractCargoTrackingNoFromExtra,
  extractRecipientInfoFromExtra,
  fetchPublicDonations,
  getStatusOptionsForRequestType,
  isCashDonationRequest,
  isDeviceDonationRequest,
  normalizeStatusForRequestType,
  parseExtraInfoObject,
  supabase,
  type PublicDonationRow,
  type RequestStatus,
  type SupabaseMessageRow,
  type SupabaseRequestRow,
} from '../lib/supabase';

type AdminTab = 'requests' | 'completed' | 'donations' | 'messages';

function isCompletedStatus(status: string): boolean {
  return status === 'Tamamlandı' || status === 'Teslim Edildi';
}

const EXTRA_INFO_LABELS: Record<string, string> = {
  category: 'Kategori',
  condition: 'Cihaz Durumu',
  deliveryMethod: 'Teslimat Tercihi',
  photoCount: 'Fotoğraf Sayısı',
  cargoTrackingNo: 'Kargo Takip No',
  amount: 'Bağış Tutarı',
  purpose: 'Destek Amacı',
  receiptNumber: 'Dekont No',
  urgency: 'Aciliyet',
  city: 'Şehir',
  district: 'İlçe',
  reportFileName: 'Yüklenen Belge',
  area: 'Destek Alanı',
  note: 'Gönüllü Notu',
  recipient_name: 'İhtiyaç Sahibi Ad Soyad',
  recipient_iban: 'Alıcı IBAN',
};

function parseExtraInfo(raw: SupabaseRequestRow['extra_info']): Array<[string, string]> {
  if (!raw) return [];
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      return [['Ek Bilgi', raw]];
    }
  }
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return [];
  }
  return Object.entries(obj as Record<string, unknown>)
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== '')
    .map(([key, value]) => [
      EXTRA_INFO_LABELS[key] ?? key,
      typeof value === 'object' ? JSON.stringify(value) : String(value),
    ]);
}

function formatAdminDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Login form state (Sign In only — no Sign Up)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [requests, setRequests] = useState<SupabaseRequestRow[]>([]);
  const [donations, setDonations] = useState<PublicDonationRow[]>([]);
  const [messages, setMessages] = useState<SupabaseMessageRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [recipientDrafts, setRecipientDrafts] = useState<
    Record<string, { recipientName: string; recipientIban: string }>
  >({});
  const [cargoDrafts, setCargoDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!supabase) {
      setAuthChecking(false);
      return;
    }

    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);

    const [reqRes, donRes, msgRes] = await Promise.all([
      adminFetchRequests(),
      fetchPublicDonations(),
      adminFetchMessages(),
    ]);

    setRequests(reqRes.data);
    setDonations(donRes.data);
    setMessages(msgRes.data);

    const errors = [reqRes.error, donRes.error, msgRes.error].filter(Boolean);
    if (errors.length > 0) {
      setDataError(errors[0] ?? 'Veriler yüklenirken bir hata oluştu.');
    }

    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (session) {
      void loadAllData();
    }
  }, [session, loadAllData]);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    window.setTimeout(() => {
      setActionNotice((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setLoginError('Supabase bağlantısı yapılandırılmamış.');
      return;
    }
    if (!email.trim() || !password) {
      setLoginError('Lütfen yönetici e-posta ve şifrenizi girin.');
      return;
    }

    setLoginLoading(true);
    setLoginError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoginError('Giriş başarısız. E-posta veya şifre hatalı.');
        return;
      }
      setPassword('');
    } catch {
      setLoginError('Giriş sırasında bağlantı hatası oluştu.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRequests([]);
    setDonations([]);
    setMessages([]);
    setActionNotice(null);
    setDataError(null);
  };

  const handleStatusChange = async (row: SupabaseRequestRow, nextStatus: RequestStatus) => {
    if (row.id === undefined) return;
    const key = `req-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const res = await adminUpdateRequestStatus(row.id, nextStatus);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Durum güncellenemedi.');
      return;
    }

    setRequests((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, status: nextStatus } : item)),
    );
    showNotice(
      isCompletedStatus(nextStatus)
        ? `${row.tracking_code} "${nextStatus}" olarak güncellendi ve Tamamlananlar sekmesine taşındı.`
        : `${row.tracking_code} durumu "${nextStatus}" olarak güncellendi.`,
    );
  };

  const handleDeleteRequest = async (row: SupabaseRequestRow) => {
    if (row.id === undefined) return;
    if (!window.confirm(`"${row.tracking_code}" kodlu kaydı kalıcı olarak silmek istiyor musunuz?`)) {
      return;
    }
    const key = `req-del-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const res = await adminDeleteRequest(row.id);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Kayıt silinemedi.');
      return;
    }

    setRequests((prev) => prev.filter((item) => item.id !== row.id));
    showNotice(`${row.tracking_code} kaydı kalıcı olarak silindi.`);
  };

  const getRecipientDraft = (row: SupabaseRequestRow) => {
    const rowKey = String(row.id ?? row.tracking_code);
    if (recipientDrafts[rowKey]) return recipientDrafts[rowKey];
    return extractRecipientInfoFromExtra(row.extra_info);
  };

  const updateRecipientDraft = (
    row: SupabaseRequestRow,
    field: 'recipientName' | 'recipientIban',
    value: string,
  ) => {
    const rowKey = String(row.id ?? row.tracking_code);
    const current = getRecipientDraft(row);
    setRecipientDrafts((prev) => ({
      ...prev,
      [rowKey]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const handleSaveRecipientInfo = async (row: SupabaseRequestRow) => {
    if (row.id === undefined) return;
    const draft = getRecipientDraft(row);
    const trimmedName = draft.recipientName.trim();
    const trimmedIban = draft.recipientIban.trim().toUpperCase();

    const key = `req-rec-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const nextExtra = parseExtraInfoObject(row.extra_info);
    if (trimmedName) {
      nextExtra.recipient_name = trimmedName;
    } else {
      delete nextExtra.recipient_name;
    }
    if (trimmedIban) {
      nextExtra.recipient_iban = trimmedIban;
    } else {
      delete nextExtra.recipient_iban;
    }

    const res = await adminUpdateRequestExtraInfo(row.id, nextExtra);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Alıcı bilgileri kaydedilemedi.');
      return;
    }

    setRequests((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, extra_info: nextExtra } : item)),
    );
    showNotice(
      trimmedName || trimmedIban
        ? `${row.tracking_code} için alıcı bilgileri kaydedildi ve takip dekontuna yansıtıldı.`
        : `${row.tracking_code} için alıcı bilgileri temizlendi.`,
    );
  };

  const getCargoDraft = (row: SupabaseRequestRow) => {
    const rowKey = String(row.id ?? row.tracking_code);
    if (cargoDrafts[rowKey] !== undefined) return cargoDrafts[rowKey];
    return extractCargoTrackingNoFromExtra(row.extra_info);
  };

  const updateCargoDraft = (row: SupabaseRequestRow, value: string) => {
    const rowKey = String(row.id ?? row.tracking_code);
    setCargoDrafts((prev) => ({
      ...prev,
      [rowKey]: value,
    }));
  };

  const handleSaveCargoTrackingNo = async (row: SupabaseRequestRow) => {
    if (row.id === undefined) return;
    const trimmedCargo = getCargoDraft(row).trim().toUpperCase();

    const key = `req-cargo-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const nextExtra = parseExtraInfoObject(row.extra_info);
    if (trimmedCargo) {
      nextExtra.cargoTrackingNo = trimmedCargo;
    } else {
      delete nextExtra.cargoTrackingNo;
      delete nextExtra.cargo_tracking_no;
    }

    const res = await adminUpdateRequestExtraInfo(row.id, nextExtra);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Kargo takip numarası kaydedilemedi.');
      return;
    }

    setRequests((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, extra_info: nextExtra } : item)),
    );
    showNotice(
      trimmedCargo
        ? `${row.tracking_code} için kargo takip numarası (${trimmedCargo}) kaydedildi.`
        : `${row.tracking_code} için kargo takip numarası temizlendi.`,
    );
  };

  const handleDeleteDonation = async (row: PublicDonationRow) => {
    if (!window.confirm(`"${row.masked_name}" adlı katkı kaydını kalıcı olarak silmek istiyor musunuz?`)) {
      return;
    }
    const key = `don-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const res = await adminDeleteDonation(row.id);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Kayıt silinemedi.');
      return;
    }

    setDonations((prev) => prev.filter((item) => item.id !== row.id));
    showNotice('Bağış kaydı kalıcı olarak silindi.');
  };

  const handleToggleMessageRead = async (row: SupabaseMessageRow) => {
    const nextRead = !row.is_read;
    const key = `msg-read-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const res = await adminSetMessageRead(row.id, nextRead);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Okundu durumu güncellenemedi.');
      return;
    }

    setMessages((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, is_read: nextRead } : item)),
    );
    showNotice(nextRead ? 'Mesaj okundu olarak işaretlendi.' : 'Mesaj okunmadı olarak işaretlendi.');
  };

  const handleDeleteMessage = async (row: SupabaseMessageRow) => {
    if (!window.confirm(`"${row.sender_name}" tarafından gelen mesajı silmek istiyor musunuz?`)) {
      return;
    }
    const key = `msg-del-${row.id}`;
    setBusyKey(key);
    setDataError(null);

    const res = await adminDeleteMessage(row.id);
    setBusyKey(null);

    if (!res.ok) {
      setDataError(res.error ?? 'Mesaj silinemedi.');
      return;
    }

    setMessages((prev) => prev.filter((item) => item.id !== row.id));
    showNotice('Mesaj silindi.');
  };

  const activeRequests = requests.filter(
    (row) => !isCompletedStatus(normalizeStatusForRequestType(row.status, row.request_type, row.tracking_code)),
  );
  const completedRequests = requests.filter((row) =>
    isCompletedStatus(normalizeStatusForRequestType(row.status, row.request_type, row.tracking_code)),
  );
  const unreadCount = messages.filter((m) => !m.is_read).length;

  // Loading auth state
  if (authChecking) {
    return (
      <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#F8FAFC] px-4">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#0052CC]" aria-hidden="true" />
          <p className="mt-3 text-sm text-[#475569]">Oturum kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated: Sign-In Form (no Sign-Up)
  if (!session) {
    return (
      <div data-hc="light-area" className="min-h-[calc(100vh-4.5rem)] bg-[#F8FAFC] px-4 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#0F172A]">
                Yönetici Girişi
              </h1>
              <p className="text-xs text-[#475569]">
                İyilik Ağı yetkili koordinasyon paneli
              </p>
            </div>
          </div>

          {!supabase ? (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              Supabase bağlantısı yapılandırılmamış. Lütfen ortam değişkenlerini kontrol edin.
            </div>
          ) : (
            <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-medium text-[#18181B]">
                  Yönetici E-posta
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yonetici@iyilikagi.org.tr"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-[#18181B]">
                  Şifre
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
                />
              </div>

              {loginError && (
                <p
                  role="alert"
                  data-hc="error"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                data-hc="primary"
                disabled={loginLoading}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] disabled:opacity-60"
              >
                {loginLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                )}
                {loginLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div data-hc="light-area" className="min-h-[calc(100vh-4.5rem)] bg-[#F8FAFC] pb-20">
      <section className="border-b border-slate-200 bg-[#0F172A] py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              İyilik Ağı Yönetim Paneli
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              Koordinasyon ve İçerik Yönetimi
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Oturum: <span className="font-mono text-white">{session.user.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={loadingData}
              onClick={() => void loadAllData()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
              Yenile
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0052CC] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Çıkış Yap
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Yönetici paneli sekmeleri"
          className="inline-flex w-full flex-col gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 sm:w-auto sm:flex-row"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'requests'}
            onClick={() => setActiveTab('requests')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'requests'
                ? 'bg-[#0052CC] text-white'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Talepler ({activeRequests.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'completed'}
            onClick={() => setActiveTab('completed')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'completed'
                ? 'bg-[#0052CC] text-white'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Tamamlananlar ({completedRequests.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'donations'}
            onClick={() => setActiveTab('donations')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'donations'
                ? 'bg-[#0052CC] text-white'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            Bağış Akışı ({donations.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'messages'}
            onClick={() => setActiveTab('messages')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'messages'
                ? 'bg-[#0052CC] text-white'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Mesajlar ({messages.length}
            {unreadCount > 0 ? ` · ${unreadCount} yeni` : ''})
          </button>
        </div>

        {/* Feedback / Error Banners */}
        {actionNotice && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {actionNotice}
          </div>
        )}

        {dataError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {dataError}
          </div>
        )}

        {/* Loading */}
        {loadingData ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#0052CC]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#475569]">Kayıtlar yükleniyor...</p>
          </div>
        ) : (
          <div className="mt-6">
            {/* TAB 1 (ACTIVE REQUESTS) & TAB 2 (COMPLETED REQUESTS) */}
            {(activeTab === 'requests' || activeTab === 'completed') && (() => {
              const list = activeTab === 'requests' ? activeRequests : completedRequests;
              const emptyText =
                activeTab === 'requests'
                  ? 'Aktif inceleme veya süreç aşamasında bekleyen talep bulunmuyor.'
                  : 'Henüz tamamlanan veya teslim edilen bir kayıt bulunmuyor.';

              if (list.length === 0) {
                return (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
                    {emptyText}
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {list.map((row) => {
                    const isUpdating = busyKey === `req-${row.id}`;
                    const isDeleting = busyKey === `req-del-${row.id}`;
                    const isBusy = isUpdating || isDeleting;
                    const extraEntries = parseExtraInfo(row.extra_info);
                    const statusOptions = getStatusOptionsForRequestType(
                      row.request_type,
                      row.tracking_code,
                    );
                    const normalizedStatus = normalizeStatusForRequestType(
                      row.status,
                      row.request_type,
                      row.tracking_code,
                    );
                    return (
                      <div
                        key={String(row.id ?? row.tracking_code)}
                        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                      >
                        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-[#0052CC]">
                              {row.tracking_code}
                            </span>
                            {row.request_type && (
                              <span className="rounded-full border border-slate-200 bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-semibold text-[#18181B]">
                                {row.request_type}
                              </span>
                            )}
                            <span className="text-xs text-[#475569] tabular-nums">
                              · {formatAdminDate(row.created_at)}
                            </span>
                          </div>

                          <div className="flex flex-wrap shrink-0 items-center gap-2">
                            <label htmlFor={`status-${row.id}`} className="text-xs font-medium text-[#475569]">
                              Durum:
                            </label>
                            <select
                              id={`status-${row.id}`}
                              value={normalizedStatus}
                              disabled={isBusy || row.id === undefined}
                              onChange={(e) =>
                                void handleStatusChange(row, e.target.value as RequestStatus)
                              }
                              className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20 disabled:opacity-60"
                            >
                              {statusOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                            {isUpdating && (
                              <Loader2 className="h-4 w-4 animate-spin text-[#0052CC]" aria-hidden="true" />
                            )}
                            <button
                              type="button"
                              disabled={isBusy || row.id === undefined}
                              onClick={() => void handleDeleteRequest(row)}
                              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Sil
                            </button>
                          </div>
                        </div>

                        {/* Unmasked Contact & Location Grid */}
                        <div className="mt-4 grid gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                          <div className="min-w-0">
                            <p className="text-[#475569]">Ad Soyad (Tam)</p>
                            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                              <User className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                              <span className="truncate">{row.requester_name || 'Belirtilmedi'}</span>
                            </p>
                          </div>

                          <div className="min-w-0">
                            <p className="text-[#475569]">Telefon</p>
                            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] tabular-nums">
                              <Phone className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                              {row.phone ? (
                                <a href={`tel:${row.phone}`} className="truncate hover:text-[#0052CC] hover:underline">
                                  {row.phone}
                                </a>
                              ) : (
                                <span className="font-normal text-slate-400">Belirtilmedi</span>
                              )}
                            </p>
                          </div>

                          <div className="min-w-0">
                            <p className="text-[#475569]">E-posta</p>
                            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                              <Mail className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                              {row.email ? (
                                <a href={`mailto:${row.email}`} className="truncate text-[#0052CC] hover:underline">
                                  {row.email}
                                </a>
                              ) : (
                                <span className="font-normal text-slate-400">Belirtilmedi</span>
                              )}
                            </p>
                          </div>

                          <div className="min-w-0">
                            <p className="text-[#475569]">Şehir / Adres</p>
                            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                              <span className="truncate">{row.location || 'Belirtilmedi'}</span>
                            </p>
                          </div>
                        </div>

                        {row.detail && (
                          <p className="mt-3.5 text-sm leading-relaxed text-[#475569]">
                            <strong className="font-semibold text-[#0F172A]">Detay:</strong> {row.detail}
                          </p>
                        )}

                        {extraEntries.length > 0 && (
                          <div className="mt-3.5 border-t border-slate-100 pt-3.5">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                              Ek Form Bilgileri
                            </p>
                            <dl className="mt-2 flex flex-wrap gap-2">
                              {extraEntries.map(([label, value]) => (
                                <div
                                  key={label}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                                >
                                  <dt className="font-medium text-[#475569]">{label}:</dt>
                                  <dd className="font-semibold text-[#0F172A]">{value}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        )}

                        {isCashDonationRequest(row.request_type, row.tracking_code) && (() => {
                          const draft = getRecipientDraft(row);
                          const isSavingRecipient = busyKey === `req-rec-${row.id}`;
                          return (
                            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-[#0F172A]">
                                  Dekont Alıcı Bilgileri (İhtiyaç Sahibi Eşleştirme)
                                </p>
                                <span className="text-[11px] text-[#475569]">
                                  Takip ekranında otomatik maskelenir (örn. A*** Y**** · TR** **** **** 4521)
                                </span>
                              </div>
                              <div className="mt-3 grid gap-3 sm:grid-cols-12 sm:items-end">
                                <div className="sm:col-span-5">
                                  <label
                                    htmlFor={`rec-name-${row.id}`}
                                    className="block text-xs font-medium text-[#475569]"
                                  >
                                    İhtiyaç Sahibi Ad Soyad
                                  </label>
                                  <input
                                    id={`rec-name-${row.id}`}
                                    type="text"
                                    value={draft.recipientName}
                                    onChange={(e) =>
                                      updateRecipientDraft(row, 'recipientName', e.target.value)
                                    }
                                    placeholder="Örn: Ayşe Yılmaz"
                                    className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
                                  />
                                </div>
                                <div className="sm:col-span-5">
                                  <label
                                    htmlFor={`rec-iban-${row.id}`}
                                    className="block text-xs font-medium text-[#475569]"
                                  >
                                    Alıcı IBAN
                                  </label>
                                  <input
                                    id={`rec-iban-${row.id}`}
                                    type="text"
                                    value={draft.recipientIban}
                                    onChange={(e) =>
                                      updateRecipientDraft(row, 'recipientIban', e.target.value.toUpperCase())
                                    }
                                    placeholder="TR33 0006 1005 1978 6457 8445 21"
                                    className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-[#0F172A] placeholder:font-sans placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <button
                                    type="button"
                                    disabled={isBusy || isSavingRecipient || row.id === undefined}
                                    onClick={() => void handleSaveRecipientInfo(row)}
                                    className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#0052CC] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8] disabled:opacity-60"
                                  >
                                    {isSavingRecipient ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                    ) : (
                                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                                    )}
                                    Kaydet
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {isDeviceDonationRequest(row.request_type, row.tracking_code) && (() => {
                          const cargoVal = getCargoDraft(row);
                          const isSavingCargo = busyKey === `req-cargo-${row.id}`;
                          return (
                            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-[#0F172A]">
                                  Kargo Takip Bilgisi (Cihaz Bağışı)
                                </p>
                                <span className="text-[11px] text-[#475569]">
                                  Kaydedildiğinde takip kartı ve zaman çizelgesinde otomatik görünür
                                </span>
                              </div>
                              <div className="mt-3 grid gap-3 sm:grid-cols-12 sm:items-end">
                                <div className="sm:col-span-9">
                                  <label
                                    htmlFor={`cargo-no-${row.id}`}
                                    className="block text-xs font-medium text-[#475569]"
                                  >
                                    Kargo Takip No
                                  </label>
                                  <input
                                    id={`cargo-no-${row.id}`}
                                    type="text"
                                    value={cargoVal}
                                    onChange={(e) =>
                                      updateCargoDraft(row, e.target.value.toUpperCase())
                                    }
                                    placeholder="Örn: YK-4829104431"
                                    className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-[#0F172A] placeholder:font-sans placeholder:text-slate-400 focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20"
                                  />
                                </div>
                                <div className="sm:col-span-3">
                                  <button
                                    type="button"
                                    disabled={isBusy || isSavingCargo || row.id === undefined}
                                    onClick={() => void handleSaveCargoTrackingNo(row)}
                                    className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#0052CC] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8] disabled:opacity-60"
                                  >
                                    {isSavingCargo ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                    ) : (
                                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                                    )}
                                    Kaydet
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* TAB 2: DONATIONS */}
            {activeTab === 'donations' && (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-[#0F172A]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <p>
                    <strong>Herkese Açık Vitrin ("Sizin Sayenizde"):</strong> Bu listedeki kayıtlar sitedeki herkese açık katkı akışında soyadları maskelenmiş olarak yayınlanır. Spam veya test kayıtlarını aşağıdan silebilirsiniz.
                  </p>
                </div>

                {donations.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
                    Bağış akışında henüz kayıt bulunmuyor.
                  </div>
                ) : (
                  donations.map((row) => {
                    const isBusy = busyKey === `don-${row.id}`;
                    return (
                      <div
                        key={String(row.id)}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#0052CC]">
                              {row.donation_type}
                            </span>
                            <span className="text-xs text-[#475569] tabular-nums">
                              {formatAdminDate(row.created_at)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                            {row.masked_name}{' '}
                            {row.location && (
                              <span className="font-normal text-[#475569]">· {row.location}</span>
                            )}
                          </p>
                          <p className="mt-1 text-sm text-[#475569]">{row.detail}</p>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteDonation(row)}
                          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Sil
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 3: MESSAGES */}
            {activeTab === 'messages' && (
              <div className="space-y-3">
                {messages.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#475569]">
                    Henüz gelen iletişim mesajı bulunmuyor.
                  </div>
                ) : (
                  messages.map((row) => {
                    const isReading = busyKey === `msg-read-${row.id}`;
                    const isDeleting = busyKey === `msg-del-${row.id}`;
                    return (
                      <div
                        key={String(row.id)}
                        className={`rounded-2xl border p-5 transition-colors ${
                          row.is_read
                            ? 'border-slate-200 bg-white'
                            : 'border-blue-200 bg-blue-50/30'
                        }`}
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                  row.is_read
                                    ? 'border-slate-200 bg-slate-100 text-[#475569]'
                                    : 'border-blue-200 bg-[#0052CC] text-white'
                                }`}
                              >
                                {row.is_read ? 'Okundu' : 'Yeni Mesaj'}
                              </span>
                              <span className="text-xs font-semibold text-[#0F172A]">
                                {row.subject}
                              </span>
                              <span className="text-xs text-[#475569] tabular-nums">
                                · {formatAdminDate(row.created_at)}
                              </span>
                            </div>

                            <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                              {row.sender_name}{' '}
                              <a
                                href={`mailto:${row.sender_email}`}
                                className="font-normal text-[#0052CC] hover:underline"
                              >
                                ({row.sender_email})
                              </a>
                            </p>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
                              {row.message}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isReading || isDeleting}
                              onClick={() => void handleToggleMessageRead(row)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-slate-50 disabled:opacity-60"
                            >
                              {isReading ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : row.is_read ? (
                                <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <MailCheck className="h-3.5 w-3.5 text-[#0052CC]" aria-hidden="true" />
                              )}
                              {row.is_read ? 'Okunmadı Yap' : 'Okundu İşaretle'}
                            </button>

                            <button
                              type="button"
                              disabled={isReading || isDeleting}
                              onClick={() => void handleDeleteMessage(row)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Sil
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
