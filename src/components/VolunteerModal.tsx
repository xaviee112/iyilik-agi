import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, HandHeart, X } from 'lucide-react';
import { VOLUNTEER_AREAS, VolunteerArea } from '../data/platformData';
import { saveMyVolunteerCode, saveVolunteerApplication } from '../utils/storage';
import { insertTrackingRequest } from '../lib/supabase';
import { useRouter } from '../context/RouterContext';
import {
  formatTurkishPhoneInput,
  validateEmail,
  validateFullName,
  validateTurkishPhone,
} from '../utils/validation';

interface VolunteerModalProps {
  open: boolean;
  onClose: () => void;
}

export function VolunteerModal({ open, onClose }: VolunteerModalProps) {
  const { navigate } = useRouter();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState<VolunteerArea>('Lojistik & Kargo');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const resetAndClose = () => {
    setError('');
    setSubmittedRef(null);
    setCopiedCode(false);
    onClose();
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameCheck = validateFullName(fullName);
    if (!nameCheck.valid) {
      setError(nameCheck.error!);
      return;
    }
    const phoneCheck = validateTurkishPhone(phone);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error!);
      return;
    }
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error!);
      return;
    }

    setError('');
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedNote = note.trim();

    const saved = saveVolunteerApplication({
      fullName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      area,
      note: trimmedNote,
    });
    saveMyVolunteerCode(saved.id);

    void insertTrackingRequest({
      trackingCode: saved.id,
      requesterName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      location: 'İzmir / Buca Koordinasyon Merkezi',
      requestType: 'Gönüllü Başvurusu',
      detail: trimmedNote ? `${area} — ${trimmedNote}` : `${area} alanında gönüllü başvurusu`,
      extraInfo: {
        area,
        ...(trimmedNote ? { note: trimmedNote } : {}),
      },
      status: 'İnceleniyor',
    });

    setSubmittedRef(saved.id);
    setCopiedCode(false);
    setFullName('');
    setPhone('');
    setEmail('');
    setNote('');
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-slate-400 transition-colors focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20';
  const labelClass = 'block text-sm font-medium text-[#18181B]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="volunteer-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div data-hc="surface" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0052CC]/10 text-[#0052CC]">
              <HandHeart className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="volunteer-modal-title" className="font-display text-lg font-bold text-[#0F172A]">
                Gönüllü Başvuru Formu
              </h2>
              <p className="text-xs text-[#475569]">İyilik Ağı İzmir Buca Koordinasyon Merkezi</p>
            </div>
          </div>
          <button
            type="button"
            data-hc="secondary"
            onClick={resetAndClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
            aria-label="Başvuru penceresini kapat"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submittedRef ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
              Başvurunuz Başarıyla Alındı
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Sağlıkta dayanışma ağımıza katılmak istediğiniz için teşekkür ederiz. Başvuru kodunuz cihazınıza kaydedildi; dilediğiniz zaman Takip sayfasından durumunu sorgulayabilirsiniz.
            </p>
            <div data-hc="surface" className="mt-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-[#475569]">Başvuru Takip Kodunuz</p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
                <strong className="font-mono text-xl font-semibold tracking-wider text-[#0052CC] tabular-nums">
                  {submittedRef}
                </strong>
                <button
                  type="button"
                  data-hc="secondary"
                  onClick={() => handleCopyCode(submittedRef)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-slate-50"
                >
                  {copiedCode ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedCode ? 'Kopyalandı' : 'Kodu Kopyala'}
                </button>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-center">
              <button
                type="button"
                data-hc="primary"
                onClick={() => {
                  const targetCode = submittedRef;
                  resetAndClose();
                  navigate(`/tracking?code=${encodeURIComponent(targetCode)}`);
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] sm:w-auto"
              >
                Başvurumu Sorgula
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-hc="secondary"
                onClick={resetAndClose}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50 sm:w-auto"
              >
                Tamam
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="vol-name" className={labelClass}>Ad Soyad</label>
              <input
                id="vol-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Adınız ve soyadınız"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="vol-phone" className={labelClass}>Telefon</label>
                <input
                  id="vol-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={14}
                  value={phone}
                  onChange={(e) => setPhone(formatTurkishPhoneInput(e.target.value))}
                  placeholder="05XX XXX XX XX"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="vol-email" className={labelClass}>E-posta</label>
                <input
                  id="vol-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ad.soyad@eposta.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="vol-area" className={labelClass}>Destek Alanı</label>
              <select
                id="vol-area"
                value={area}
                onChange={(e) => setArea(e.target.value as VolunteerArea)}
                className={inputClass}
              >
                {VOLUNTEER_AREAS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vol-note" className={labelClass}>
                Kısa Not <span className="font-normal text-[#475569]">(İsteğe bağlı)</span>
              </label>
              <textarea
                id="vol-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Müsait olduğunuz günler veya katkı sunmak istediğiniz deneyimlerden kısaca bahsedebilirsiniz."
                className={inputClass}
              />
            </div>

            {error && (
              <p role="alert" data-hc="error" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                data-hc="secondary"
                onClick={resetAndClose}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                data-hc="primary"
                className="inline-flex min-h-[42px] items-center rounded-lg bg-[#0052CC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
              >
                Başvuruyu Gönder
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
