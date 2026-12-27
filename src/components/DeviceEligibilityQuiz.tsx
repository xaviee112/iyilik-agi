import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
} from 'lucide-react';
import { CONTACT_INFO, EquipmentCategoryId } from '../data/platformData';

type QuizCategory = EquipmentCategoryId | 'other';
type WorkingStatus = 'working' | 'minor_repair' | 'broken';
type HygieneStatus = 'complete' | 'missing_parts';

interface DeviceEligibilityQuizProps {
  onSelectEligibleDevice: (categoryId: EquipmentCategoryId, suggestedCondition: string) => void;
  onGoToCashTab: () => void;
}

const QUIZ_CATEGORIES: Array<{ id: QuizCategory; label: string; hint: string }> = [
  { id: 'wheelchair', label: 'Tekerlekli Sandalye', hint: 'Manuel veya akülü sandalye' },
  { id: 'respiratory', label: 'Solunum Cihazı', hint: 'Oksijen konsantratörü, CPAP, BiPAP' },
  { id: 'dialysis', label: 'Diyaliz Sarf/Ekipmanı', hint: 'Ev tipi diyaliz destek ekipmanları' },
  { id: 'hearing_aid', label: 'İşitme Cihazı', hint: 'Kulak arkası / içi işitme cihazları' },
  { id: 'other', label: 'Diğer', hint: 'Tıbbi dışı ürün veya farklı ekipman' },
];

const WORKING_OPTIONS: Array<{ id: WorkingStatus; label: string; desc: string }> = [
  { id: 'working', label: 'Tamamen çalışır durumda', desc: 'Tüm temel fonksiyonları sorunsuz çalışıyor' },
  { id: 'minor_repair', label: 'Küçük bakım gerektiriyor', desc: 'Basit parça, pil veya ayar bakımı ile kullanılabilir' },
  { id: 'broken', label: 'Çalışmıyor', desc: 'Ağır arızalı veya kullanılamaz durumda' },
];

const HYGIENE_OPTIONS: Array<{ id: HygieneStatus; label: string; desc: string }> = [
  { id: 'complete', label: 'Temiz ve parçaları tam', desc: 'Temel aksesuarları mevcut ve hijyenik durumda' },
  { id: 'missing_parts', label: 'Eksik parça var', desc: 'Bazı tamamlayıcı parça veya aksesuarlar eksik' },
];

export function DeviceEligibilityQuiz({
  onSelectEligibleDevice,
  onGoToCashTab,
}: DeviceEligibilityQuizProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [category, setCategory] = useState<QuizCategory | null>(null);
  const [workingStatus, setWorkingStatus] = useState<WorkingStatus | null>(null);
  const [hygieneStatus, setHygieneStatus] = useState<HygieneStatus | null>(null);

  const isEligible =
    category !== null &&
    category !== 'other' &&
    workingStatus !== null &&
    workingStatus !== 'broken';

  const needsTechnicalCheckNote =
    workingStatus === 'minor_repair' || hygieneStatus === 'missing_parts';

  const selectedCategoryLabel =
    QUIZ_CATEGORIES.find((c) => c.id === category)?.label ?? '';

  const handleSelectCategory = (id: QuizCategory) => {
    setCategory(id);
    if (id === 'other') {
      setWorkingStatus(null);
      setHygieneStatus(null);
      setStep(4);
      return;
    }
    setStep(2);
  };

  const handleSelectWorking = (id: WorkingStatus) => {
    setWorkingStatus(id);
    if (id === 'broken') {
      setHygieneStatus(null);
      setStep(4);
      return;
    }
    setStep(3);
  };

  const handleSelectHygiene = (id: HygieneStatus) => {
    setHygieneStatus(id);
    setStep(4);
  };

  const handleReset = () => {
    setCategory(null);
    setWorkingStatus(null);
    setHygieneStatus(null);
    setStep(1);
  };

  const handleProceedToForm = () => {
    if (!category || category === 'other') return;
    const suggestedCondition =
      workingStatus === 'minor_repair' ? 'Bakımlı' : 'Az Kullanılmış';
    onSelectEligibleDevice(category, suggestedCondition);
  };

  return (
    <section
      data-hc="surface"
      aria-label="Cihazım Uygun mu kontrol testi"
      className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0052CC]/10 text-[#0052CC]">
            <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Cihazım Uygun mu?
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] sm:text-sm">
              3 kısa adımda cihazınızın bağış standartlarına uygunluğunu hemen kontrol edin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="rounded-full bg-[#F8FAFC] border border-slate-200 px-3 py-1 font-mono text-xs font-semibold text-[#0052CC] tabular-nums">
            {step === 4 ? 'Sonuç' : `Adım ${step} / 3`}
          </span>
          {step > 1 && (
            <button
              type="button"
              data-hc="secondary"
              onClick={handleReset}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#475569] transition-colors hover:bg-slate-50 hover:text-[#0F172A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Sıfırla
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 grid grid-cols-3 gap-2" aria-hidden="true">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors ${
              step === 4 && !isEligible
                ? 'bg-amber-400'
                : step > idx
                  ? 'bg-emerald-500'
                  : step === idx
                    ? 'bg-[#0052CC]'
                    : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      {/* Step 1: Category */}
      {step === 1 && (
        <div className="mt-5">
          <p className="text-sm font-semibold text-[#0F172A]">
            1. Bağışlamak istediğiniz cihaz hangi kategoriye giriyor?
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {QUIZ_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                data-hc={category === item.id ? 'primary' : 'secondary'}
                onClick={() => handleSelectCategory(item.id)}
                className="flex flex-col rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-left transition-all hover:border-[#0052CC] hover:bg-blue-50/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
              >
                <span className="text-sm font-semibold text-[#0F172A]">{item.label}</span>
                <span className="mt-0.5 text-xs text-[#475569]">{item.hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Working Status */}
      {step === 2 && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0F172A]">
              2. Cihazın çalışma durumu nasıl?{' '}
              <span className="font-normal text-[#475569]">({selectedCategoryLabel})</span>
            </p>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0052CC] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Geri
            </button>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {WORKING_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-hc={workingStatus === opt.id ? 'primary' : 'secondary'}
                onClick={() => handleSelectWorking(opt.id)}
                className="flex flex-col rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-left transition-all hover:border-[#0052CC] hover:bg-blue-50/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
              >
                <span className="text-sm font-semibold text-[#0F172A]">{opt.label}</span>
                <span className="mt-1 text-xs text-[#475569]">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Hygiene & Completeness */}
      {step === 3 && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0F172A]">
              3. Cihazın hijyen ve parça durumu nasıl?
            </p>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0052CC] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Geri
            </button>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {HYGIENE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-hc={hygieneStatus === opt.id ? 'primary' : 'secondary'}
                onClick={() => handleSelectHygiene(opt.id)}
                className="flex flex-col rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-all hover:border-[#0052CC] hover:bg-blue-50/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
              >
                <span className="text-sm font-semibold text-[#0F172A]">{opt.label}</span>
                <span className="mt-1 text-xs text-[#475569]">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Result */}
      {step === 4 && isEligible && (
        <div
          data-hc="surface"
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-bold text-emerald-950">
                Harika! Cihazınız Bağış İçin Uygun
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-emerald-900">
                Seçtiğiniz <strong>{selectedCategoryLabel}</strong> cihazı platform standartlarımıza uygundur.{' '}
                {needsTechnicalCheckNote
                  ? 'Merkezimize ulaştıktan sonra biyomedikal ekibimiz bakım, eksik parça değerlendirmesi ve sterilizasyon işlemlerini tamamlayacaktır; lütfen formdaki açıklama alanına eksik/bakım detaylarını not edin.'
                  : 'Merkezimize ulaştığında hızlı teknik kontrol ve hijyen/sterilizasyon sonrası ihtiyaç sahibine ulaştırılacaktır.'}
              </p>

              <div className="mt-3 rounded-lg border border-emerald-200/80 bg-white/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#18181B]">
                <strong>Paketleme & Kargo Hatırlatması:</strong> Cihazı darbeye karşı koruyucu şekilde paketleyip{' '}
                {CONTACT_INFO.cargoPartner} üzerinden ücretsiz kurumsal kod (
                <span className="font-mono font-semibold text-[#0052CC]">{CONTACT_INFO.cargoCode}</span>) ile
                İzmir Buca merkezimize gönderebilir veya elden teslim edebilirsiniz.
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  data-hc="primary"
                  onClick={handleProceedToForm}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] sm:w-auto"
                >
                  Cihaz Bağış Formuna Geç
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-hc="secondary"
                  onClick={handleReset}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-50 sm:w-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Testi Tekrarla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 4 && !isEligible && (
        <div
          data-hc="surface"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50/80 p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-bold text-amber-950">
                Bu Ürün Şu An Cihaz Bağışı Kapsamına Uygun Değil
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-amber-900">
                {category === 'other'
                  ? 'İyilik Ağı’nda hasta güvenliği ve tıbbi cihaz standartları gereği yalnızca Tekerlekli Sandalye, Solunum Cihazı, Diyaliz Ekipmanları ve İşitme Cihazı kategorilerindeki medikal ürünler kabul edilmektedir.'
                  : 'Hasta güvenliği ve medikal standartlar gereği çalışmayan veya ağır arızalı cihazları doğrudan bağış olarak kabul edemiyoruz.'}{' '}
                Dilerseniz mevcut cihazların bakım, sterilizasyon ve sarf giderlerine nakdi destek sağlayarak ihtiyaç sahiplerine umut olabilirsiniz.
              </p>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  data-hc="primary"
                  onClick={onGoToCashTab}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] sm:w-auto"
                >
                  Nakdi Destek Sekmesine Git
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-hc="secondary"
                  onClick={handleReset}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-4 py-2 text-xs font-medium text-amber-950 transition-colors hover:bg-amber-50 sm:w-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Başka Cihaz Kontrol Et
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
