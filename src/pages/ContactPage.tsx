import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
  Send,
  Truck,
} from 'lucide-react';
import { CONTACT_INFO } from '../data/platformData';
import { saveContactMessage } from '../utils/storage';
import { insertContactMessage } from '../lib/supabase';
import { FaqSection } from '../components/FaqSection';
import { validateEmail, validateFullName } from '../utils/validation';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Genel Bilgi ve Dayanışma');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'address' | 'code' | null>(null);

  const handleCopy = (value: string, field: 'address' | 'code') => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nameCheck = validateFullName(fullName);
    if (!nameCheck.valid) {
      setError(nameCheck.error!);
      return;
    }
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error!);
      return;
    }
    if (!subject.trim() || !message.trim()) {
      setError('Lütfen konu ve mesaj alanlarını eksiksiz doldurun.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Mesajınız en az 10 karakter uzunluğunda olmalıdır.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const result = await insertContactMessage({
        sender_name: fullName.trim(),
        sender_email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      if (!result.ok && result.error) {
        setError(result.error);
        return;
      }

      const saved = saveContactMessage({
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmittedRef(saved.id);
      setFullName('');
      setEmail('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-slate-400 transition-colors focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20';
  const labelClass = 'block text-sm font-medium text-[#18181B]';

  return (
    <div data-hc="light-area" className="min-h-[calc(100vh-4.5rem)] bg-[#F8FAFC] pb-20">
      <section data-hc="light-area" className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0052CC]">Doğrudan Ulaşın</p>
          <h1 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Kuruluş İletişim ve Kargo Merkezi
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#475569]">
            Bağış süreçleri, kurumsal iş birlikleri, gönüllülük veya cihaz kargo gönderimi hakkında bizimle doğrudan iletişime geçebilirsiniz.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Mesaj Gönderin
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              İletişim ekibimiz ve gönüllü koordinatörlerimiz en geç 24 saat içinde dönüş sağlar.
            </p>

            {submittedRef ? (
              <div className="mt-7 rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
                <h3 className="mt-3 font-display text-lg font-bold text-[#0F172A]">
                  Mesajınız Başarıyla İletildi
                </h3>
                <p className="mt-2 text-sm text-[#475569]">
                  Bizimle iletişime geçtiğiniz için teşekkür ederiz. Referans numaranız:{' '}
                  <strong className="font-mono text-[#0F172A]">{submittedRef}</strong>
                </p>
                <button
                  type="button"
                  data-hc="primary"
                  onClick={() => setSubmittedRef(null)}
                  className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#0052CC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
                >
                  Yeni Mesaj Yaz
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={labelClass}>Ad Soyad</label>
                    <input
                      id="contact-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Adınız ve soyadınız"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelClass}>E-posta</label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@eposta.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className={labelClass}>Konu</label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className={inputClass}
                  >
                    <option>Genel Bilgi ve Dayanışma</option>
                    <option>Cihaz Bağışı ve Kargo Gönderimi</option>
                    <option>Nakdi Destek ve Dijital Dekont</option>
                    <option>İhtiyaç Sahibi Başvuru Takibi</option>
                    <option>Kurumsal İş Birliği ve Gönüllülük</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelClass}>Mesajınız</label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Soru veya talebinizi kısaca açıklayabilirsiniz..."
                    className={inputClass}
                  />
                </div>

                {error && (
                  <p role="alert" data-hc="error" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  data-hc="primary"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Gönderiliyor...' : 'Mesajı Gönder'}
                </button>
              </form>
            )}
          </div>

          {/* Info Cards */}
          <div className="space-y-4 lg:col-span-5">
            <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F172A]">Merkez Adresi</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">{CONTACT_INFO.address}</p>
                </div>
              </div>
            </div>

            <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">Telefon</h3>
                    <p className="mt-1 text-sm font-medium tabular-nums text-[#18181B]">
                      {CONTACT_INFO.phone}
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">{CONTACT_INFO.emergencyLine}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-slate-100 pt-4 sm:border-t-0 sm:pt-0 lg:border-t lg:pt-4">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">E-posta</h3>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      data-hc="link"
                      className="mt-1 block text-sm font-medium text-[#0052CC] hover:underline"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-slate-100 pt-4 sm:col-span-2 lg:col-span-1">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">Çalışma Saatleri</h3>
                    <p className="mt-1 text-sm text-[#475569]">{CONTACT_INFO.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cargo Center Card */}
            <div data-hc="dark" className="rounded-2xl bg-[#0F172A] p-6 text-white">
              <div className="flex items-start gap-3.5">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-blue-300" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-sm font-bold">Kargo Gönderim Adresi</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {CONTACT_INFO.cargoAddress}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">{CONTACT_INFO.cargoPartner}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-hc="primary"
                      onClick={() => handleCopy(CONTACT_INFO.cargoAddress, 'address')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0052CC] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8]"
                    >
                      {copiedField === 'address' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedField === 'address' ? 'Adres Kopyalandı' : 'Adresi Kopyala'}
                    </button>
                    <button
                      type="button"
                      data-hc="dark-outline"
                      onClick={() => handleCopy(CONTACT_INFO.cargoCode, 'code')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-600 px-3 py-1.5 font-mono text-xs font-medium text-slate-100 transition-colors hover:bg-slate-800"
                    >
                      {copiedField === 'code' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedField === 'code' ? 'Kopyalandı' : CONTACT_INFO.cargoCode}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <FaqSection compact id="iletisim-sss" />
      </div>
    </div>
  );
}
