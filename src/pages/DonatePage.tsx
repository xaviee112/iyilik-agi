import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  CreditCard,
  FileText,
  ImagePlus,
  Lock,
  Package,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  CONTACT_INFO,
  EQUIPMENT_CATEGORIES,
  EquipmentCategoryId,
  TURKISH_CITIES,
} from '../data/platformData';
import {
  createCashDonationRecord,
  createDeviceDonationRecord,
  formatCurrencyTRY,
  saveEquipmentRequest,
} from '../utils/storage';
import { useRouter } from '../context/RouterContext';
import { DeviceEligibilityQuiz } from '../components/DeviceEligibilityQuiz';
import { ContributionCertificateCard } from '../components/ContributionCertificateCard';
import { insertPublicDonation, insertTrackingRequest } from '../lib/supabase';
import {
  formatCardExpiryInput,
  formatCardNumberInput,
  formatTurkishPhoneInput,
  isAmexCard,
  validateCardCvv,
  validateCardExpiry,
  validateCardNumber,
  validateEmail,
  validateFullName,
  validateTurkishPhone,
} from '../utils/validation';

type DonateTab = 'device' | 'cash' | 'request';

const PRESET_AMOUNTS = [250, 500, 1000];
const CONDITION_OPTIONS = ['Sıfır', 'Az Kullanılmış', 'Bakımlı'] as const;
const DELIVERY_OPTIONS = ['Anlaşmalı Kargo ile Gönderim', 'Elden Teslim'] as const;
const URGENCY_OPTIONS: Array<'Normal' | 'Öncelikli' | 'Acil'> = ['Normal', 'Öncelikli', 'Acil'];

export function DonatePage() {
  const { navigate, getQueryParam } = useRouter();
  const initialTab = (getQueryParam('tab') as DonateTab) || 'device';
  const initialCategory = (getQueryParam('category') as EquipmentCategoryId) || 'wheelchair';

  const validTab: DonateTab =
    initialTab === 'cash' || initialTab === 'request' || initialTab === 'device'
      ? initialTab
      : 'device';
  const validCategory: EquipmentCategoryId = EQUIPMENT_CATEGORIES.some((c) => c.id === initialCategory)
    ? initialCategory
    : 'wheelchair';

  const [activeTab, setActiveTab] = useState<DonateTab>(validTab);

  const handleTabChange = (nextTab: DonateTab) => {
    setActiveTab(nextTab);
    const cat = getQueryParam('category');
    const query =
      cat && nextTab !== 'cash'
        ? `?tab=${nextTab}&category=${encodeURIComponent(cat)}`
        : `?tab=${nextTab}`;
    navigate(`/donate${query}`, { replace: true, scroll: false });
  };

  // Sync if query params change via navigation
  useEffect(() => {
    const t = getQueryParam('tab');
    const c = getQueryParam('category') as EquipmentCategoryId | null;
    if (t === 'device' || t === 'cash' || t === 'request') {
      setActiveTab(t);
    }
    if (c && EQUIPMENT_CATEGORIES.some((item) => item.id === c)) {
      setDeviceCategory(c);
      setRequestCategory(c);
    }
  }, [getQueryParam]);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // --- Tab 1: Device Donation State ---
  const [deviceCategory, setDeviceCategory] = useState<EquipmentCategoryId>(validCategory);
  const [deviceCondition, setDeviceCondition] = useState<string>('Az Kullanılmış');
  const [deviceDescription, setDeviceDescription] = useState('');
  const [deviceDelivery, setDeviceDelivery] = useState<string>('Anlaşmalı Kargo ile Gönderim');
  const [deviceFullName, setDeviceFullName] = useState('');
  const [devicePhone, setDevicePhone] = useState('');
  const [deviceEmail, setDeviceEmail] = useState('');
  const [deviceCity, setDeviceCity] = useState('İzmir');
  const [deviceError, setDeviceError] = useState('');
  const [deviceResultCode, setDeviceResultCode] = useState<string | null>(null);
  const [devicePhotos, setDevicePhotos] = useState<Array<{ id: string; name: string; sizeLabel: string; url: string }>>([]);
  const [photoError, setPhotoError] = useState('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef(devicePhotos);

  useEffect(() => {
    photosRef.current = devicePhotos;
  }, [devicePhotos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const addPhotoFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const maxPhotos = 6;
    const maxBytes = 5 * 1024 * 1024;
    const allowedTypes = ['image/jpeg', 'image/png'];

    const remaining = maxPhotos - devicePhotos.length;
    if (remaining <= 0) {
      setPhotoError(`En fazla ${maxPhotos} adet cihaz fotoğrafı ekleyebilirsiniz.`);
      return;
    }

    const accepted: Array<{ id: string; name: string; sizeLabel: string; url: string }> = [];
    let rejectedMsg = '';

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        rejectedMsg = 'Yalnızca JPG veya PNG formatındaki görseller yüklenebilir.';
        continue;
      }
      if (file.size > maxBytes) {
        rejectedMsg = 'Her fotoğraf en fazla 5 MB boyutunda olabilir.';
        continue;
      }
      if (accepted.length >= remaining) {
        rejectedMsg = `En fazla ${maxPhotos} adet fotoğraf seçebilirsiniz.`;
        break;
      }
      const sizeKb = file.size / 1024;
      const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${Math.round(sizeKb)} KB`;
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        sizeLabel,
        url: URL.createObjectURL(file),
      });
    }

    if (accepted.length > 0) {
      setDevicePhotos((prev) => [...prev, ...accepted]);
    }
    setPhotoError(rejectedMsg);
  };

  const removeDevicePhoto = (photoId: string) => {
    setDevicePhotos((prev) => {
      const target = prev.find((p) => p.id === photoId);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== photoId);
    });
    setPhotoError('');
  };

  const handleDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameCheck = validateFullName(deviceFullName);
    if (!nameCheck.valid) {
      setDeviceError(nameCheck.error!);
      return;
    }
    const phoneCheck = validateTurkishPhone(devicePhone);
    if (!phoneCheck.valid) {
      setDeviceError(phoneCheck.error!);
      return;
    }
    const emailCheck = validateEmail(deviceEmail);
    if (!emailCheck.valid) {
      setDeviceError(emailCheck.error!);
      return;
    }
    if (!deviceDescription.trim()) {
      setDeviceError('Lütfen cihaz açıklaması alanını eksiksiz doldurun.');
      return;
    }
    setDeviceError('');
    const record = createDeviceDonationRecord({
      categoryId: deviceCategory,
      condition: deviceCondition,
      description: deviceDescription.trim(),
      deliveryMethod: deviceDelivery,
      fullName: deviceFullName.trim(),
      phone: devicePhone.trim(),
      city: deviceCity,
      photoCount: devicePhotos.length,
    });
    void insertPublicDonation({
      fullName: deviceFullName.trim(),
      location: deviceCity,
      donationType: 'Cihaz Bağışı',
      detail: `${record.categoryName} (${deviceCondition})`,
    });
    void insertTrackingRequest({
      trackingCode: record.code,
      requesterName: deviceFullName.trim(),
      phone: devicePhone.trim(),
      email: deviceEmail.trim(),
      location: deviceCity,
      requestType: 'Cihaz Bağışı',
      detail: `${record.categoryName} (${deviceCondition}) — ${deviceDescription.trim()}`,
      extraInfo: {
        category: record.categoryName,
        condition: deviceCondition,
        deliveryMethod: deviceDelivery,
        city: deviceCity,
        photoCount: devicePhotos.length,
        cargoTrackingNo: record.cargoTrackingNo,
      },
      status: 'İnceleniyor',
    });
    setDeviceResultCode(record.code);
  };

  const resetDeviceForm = () => {
    devicePhotos.forEach((p) => URL.revokeObjectURL(p.url));
    setDevicePhotos([]);
    setPhotoError('');
    setDeviceDescription('');
    setDeviceFullName('');
    setDevicePhone('');
    setDeviceEmail('');
    setDeviceResultCode(null);
    setDeviceError('');
  };

  // --- Tab 2: Cash Donation State ---
  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(500);
  const [customAmount, setCustomAmount] = useState('');
  const [cashPurpose, setCashPurpose] = useState('Genel Medikal Ekipman ve Bakım Havuzu');
  const [cashPhone, setCashPhone] = useState('');
  const [cashEmail, setCashEmail] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cashError, setCashError] = useState('');
  const [cashProcessing, setCashProcessing] = useState(false);
  const [cashResultCode, setCashResultCode] = useState<string | null>(null);
  const [cashResultAmount, setCashResultAmount] = useState<number>(0);

  const effectiveAmount =
    selectedPreset === 'custom'
      ? Math.max(0, Number(customAmount.replace(/\D/g, '')) || 0)
      : selectedPreset;

  const handleCashSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (effectiveAmount < 50) {
      setCashError('Lütfen en az 50 TL tutarında geçerli bir bağış miktarı seçin.');
      return;
    }
    const nameCheck = validateFullName(cardHolder);
    if (!nameCheck.valid) {
      setCashError(nameCheck.error!);
      return;
    }
    const phoneCheck = validateTurkishPhone(cashPhone);
    if (!phoneCheck.valid) {
      setCashError(phoneCheck.error!);
      return;
    }
    const emailCheck = validateEmail(cashEmail);
    if (!emailCheck.valid) {
      setCashError(emailCheck.error!);
      return;
    }
    const cardCheck = validateCardNumber(cardNumber);
    if (!cardCheck.valid) {
      setCashError(cardCheck.error!);
      return;
    }
    const expiryCheck = validateCardExpiry(cardExpiry);
    if (!expiryCheck.valid) {
      setCashError(expiryCheck.error!);
      return;
    }
    const cvvCheck = validateCardCvv(cardCvv, cardNumber);
    if (!cvvCheck.valid) {
      setCashError(cvvCheck.error!);
      return;
    }

    setCashError('');
    setCashProcessing(true);
    window.setTimeout(() => {
      const record = createCashDonationRecord({
        amount: effectiveAmount,
        cardHolderName: cardHolder.trim(),
        purpose: cashPurpose,
      });
      void insertPublicDonation({
        fullName: cardHolder.trim(),
        location: 'Türkiye',
        donationType: 'Nakdi Destek',
        detail: `${formatCurrencyTRY(effectiveAmount)} · ${cashPurpose}`,
      });
      void insertTrackingRequest({
        trackingCode: record.code,
        requesterName: cardHolder.trim(),
        phone: cashPhone.trim(),
        email: cashEmail.trim(),
        location: 'Türkiye',
        requestType: 'Nakdi Destek',
        detail: `${formatCurrencyTRY(effectiveAmount)} · ${cashPurpose}`,
        extraInfo: {
          amount: formatCurrencyTRY(effectiveAmount),
          purpose: cashPurpose,
          receiptNumber: record.receipt.receiptNumber,
        },
        status: 'İnceleniyor',
      });
      setCashProcessing(false);
      setCashResultAmount(effectiveAmount);
      setCashResultCode(record.code);
    }, 650);
  };

  const resetCashForm = () => {
    setCashPhone('');
    setCashEmail('');
    setCardHolder('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setCashResultCode(null);
    setCashError('');
  };

  // --- Tab 3: Equipment Request State ---
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqCity, setReqCity] = useState('İzmir');
  const [reqDistrict, setReqDistrict] = useState('');
  const [requestCategory, setRequestCategory] = useState<EquipmentCategoryId>(validCategory);
  const [reqUrgency, setReqUrgency] = useState<'Normal' | 'Öncelikli' | 'Acil'>('Öncelikli');
  const [reqDesc, setReqDesc] = useState('');
  const [reqReport, setReqReport] = useState<{ name: string; sizeLabel: string } | null>(null);
  const [reqReportError, setReqReportError] = useState('');
  const [isDraggingReport, setIsDraggingReport] = useState(false);
  const reportInputRef = useRef<HTMLInputElement>(null);
  const [reqError, setReqError] = useState('');
  const [reqResultId, setReqResultId] = useState<string | null>(null);

  const handleReportFile = (fileList: FileList | File[]) => {
    const file = Array.from(fileList)[0];
    if (!file) return;

    const maxBytes = 5 * 1024 * 1024;
    const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt =
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.png');

    if (!allowedMimeTypes.includes(file.type) && !hasAllowedExt) {
      setReqReportError('Yalnızca PDF, JPG veya PNG formatındaki belgeler yüklenebilir.');
      return;
    }

    if (file.size > maxBytes) {
      setReqReportError('Dosya boyutu 5 MB sınırını aşıyor. Lütfen en fazla 5 MB boyutunda bir belge seçin.');
      return;
    }

    const sizeKb = file.size / 1024;
    const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(sizeKb))} KB`;
    setReqReport({ name: file.name, sizeLabel });
    setReqReportError('');
  };

  const removeReportFile = () => {
    setReqReport(null);
    setReqReportError('');
    if (reportInputRef.current) {
      reportInputRef.current.value = '';
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameCheck = validateFullName(reqName);
    if (!nameCheck.valid) {
      setReqError(nameCheck.error!);
      return;
    }
    const phoneCheck = validateTurkishPhone(reqPhone);
    if (!phoneCheck.valid) {
      setReqError(phoneCheck.error!);
      return;
    }
    const emailCheck = validateEmail(reqEmail);
    if (!emailCheck.valid) {
      setReqError(emailCheck.error!);
      return;
    }
    if (!reqDistrict.trim() || !reqDesc.trim()) {
      setReqError('Lütfen ilçe ve ihtiyaç açıklaması alanlarını eksiksiz doldurun.');
      return;
    }
    setReqError('');
    const saved = saveEquipmentRequest({
      fullName: reqName.trim(),
      phone: reqPhone.trim(),
      city: reqCity,
      district: reqDistrict.trim(),
      categoryId: requestCategory,
      urgency: reqUrgency,
      description: reqDesc.trim(),
      reportFileName: reqReport?.name,
    });
    const reqCategoryName =
      EQUIPMENT_CATEGORIES.find((c) => c.id === requestCategory)?.name ?? 'Medikal Ekipman';
    void insertTrackingRequest({
      trackingCode: saved.id,
      requesterName: reqName.trim(),
      phone: reqPhone.trim(),
      email: reqEmail.trim(),
      location: `${reqCity} / ${reqDistrict.trim()}`,
      requestType: 'Cihaz Talebi',
      detail: `${reqCategoryName} (${reqUrgency}) — ${reqDesc.trim()}`,
      extraInfo: {
        category: reqCategoryName,
        urgency: reqUrgency,
        city: reqCity,
        district: reqDistrict.trim(),
        reportFileName: reqReport?.name ?? 'Belge eklenmedi',
      },
      status: 'İnceleniyor',
    });
    setReqResultId(saved.id);
  };

  const resetRequestForm = () => {
    setReqName('');
    setReqPhone('');
    setReqEmail('');
    setReqDistrict('');
    setReqDesc('');
    setReqReport(null);
    setReqReportError('');
    if (reportInputRef.current) {
      reportInputRef.current.value = '';
    }
    setReqResultId(null);
    setReqError('');
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-slate-400 transition-colors focus:border-[#0052CC] focus:outline-none focus:ring-2 focus:ring-[#0052CC]/20';
  const labelClass = 'block text-sm font-medium text-[#18181B]';

  return (
    <div data-hc="light-area" className="bg-[#F8FAFC] min-h-[calc(100vh-4.5rem)] pb-20">
      {/* Page Header */}
      <section data-hc="light-area" className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0052CC]">Şeffaf Katkı ve Başvuru</p>
          <h1 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Bağış Yap ve Ekipman Talep Et
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#475569]">
            İhtiyaç fazlası medikal cihazınızı bağışlayabilir, nakdi destekle bakım ve sarf giderlerine katkı sunabilir veya cihaz talep formu oluşturabilirsiniz.
          </p>

          {/* Segmented Tab Controls */}
          <div
            data-hc="surface"
            className="mt-8 inline-flex w-full flex-col gap-1.5 rounded-xl bg-[#F8FAFC] p-1.5 border border-slate-200 sm:w-auto sm:flex-row"
            role="tablist"
            aria-label="Bağış ve talep sekmeleri"
          >
            <button
              type="button"
              role="tab"
              data-hc={activeTab === 'device' ? 'primary' : 'secondary'}
              aria-selected={activeTab === 'device'}
              onClick={() => handleTabChange('device')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'device'
                  ? 'bg-[#0052CC] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              Cihaz Bağışı
            </button>
            <button
              type="button"
              role="tab"
              data-hc={activeTab === 'cash' ? 'primary' : 'secondary'}
              aria-selected={activeTab === 'cash'}
              onClick={() => handleTabChange('cash')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'cash'
                  ? 'bg-[#0052CC] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Para Bağışı
            </button>
            <button
              type="button"
              role="tab"
              data-hc={activeTab === 'request' ? 'primary' : 'secondary'}
              aria-selected={activeTab === 'request'}
              onClick={() => handleTabChange('request')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'request'
                  ? 'bg-[#0052CC] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Cihaz Talep Formu
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* TAB 1: DEVICE DONATION */}
        {activeTab === 'device' && (
          <div>
            {!deviceResultCode && (
              <DeviceEligibilityQuiz
                onSelectEligibleDevice={(categoryId, suggestedCondition) => {
                  setDeviceCategory(categoryId);
                  setDeviceCondition(suggestedCondition);
                  window.requestAnimationFrame(() => {
                    document
                      .getElementById('device-donation-form')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  });
                }}
                onGoToCashTab={() => handleTabChange('cash')}
              />
            )}

            <div
              id="device-donation-form"
              data-hc="surface"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
            >
              {deviceResultCode ? (
                <div className="mx-auto max-w-2xl py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
                    Cihaz Bağışı Kaydınız Oluşturuldu
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Desteğiniz için teşekkür ederiz. Aşağıdaki benzersiz takip koduyla cihazınızın teslim ve kontrol aşamalarını izleyebilirsiniz.
                  </p>

                  <div data-hc="surface" className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                    <p className="text-xs font-medium text-[#475569]">Cihaz Takip Kodunuz</p>
                    <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                      <span className="font-mono text-2xl font-semibold tracking-wider text-[#0052CC] tabular-nums">
                        {deviceResultCode}
                      </span>
                      <button
                        type="button"
                        data-hc="secondary"
                        onClick={() => handleCopy(deviceResultCode)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-slate-50"
                      >
                        {copiedCode === deviceResultCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedCode === deviceResultCode ? 'Kopyalandı' : 'Kopyala'}
                      </button>
                    </div>
                  </div>

                  {deviceDelivery.includes('Kargo') && (
                    <div data-hc="surface" className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-left text-sm text-[#18181B]">
                      <p className="font-semibold text-[#0052CC]">Ücretsiz Kargo Anlaşma Bilgisi</p>
                      <p className="mt-1 text-slate-700">
                        Anlaşma Kodu: <strong className="font-mono">{CONTACT_INFO.cargoCode}</strong>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {CONTACT_INFO.cargoAddress}
                      </p>
                    </div>
                  )}

                  <ContributionCertificateCard
                    donorName={deviceFullName}
                    donationTitle={`${
                      EQUIPMENT_CATEGORIES.find((c) => c.id === deviceCategory)?.name ?? 'Medikal Ekipman'
                    } — Medikal Cihaz Bağışı`}
                    trackingCode={deviceResultCode}
                  />

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      data-hc="primary"
                      onClick={() => navigate(`/tracking?code=${deviceResultCode}`)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
                    >
                      Takip Ekranında Görüntüle
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      data-hc="secondary"
                      onClick={resetDeviceForm}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50"
                    >
                      Yeni Bağış Ekle
                    </button>
                  </div>
                </div>
              ) : (
              <form onSubmit={handleDeviceSubmit} noValidate className="space-y-7">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F172A]">
                    Medikal Cihaz Bağış Formu
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    Formu tamamladığınızda kargo ve kontrol sürecini izleyebileceğiniz benzersiz bir takip kodu üretilir.
                  </p>
                </div>

                {/* Category Selection */}
                <div>
                  <label className={labelClass}>1. Cihaz Kategorisi Seçin</label>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {EQUIPMENT_CATEGORIES.map((cat) => {
                      const selected = deviceCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          data-hc={selected ? 'primary' : 'secondary'}
                          onClick={() => setDeviceCategory(cat.id)}
                          className={`rounded-lg border p-3.5 text-left transition-colors ${
                            selected
                              ? 'border-[#0052CC] bg-[#0052CC]/6 text-[#0F172A]'
                              : 'border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                          }`}
                        >
                          <span className="font-mono text-xs text-[#0052CC]">{cat.index}.</span>
                          <span className="mt-1 block text-sm font-semibold text-[#0F172A]">{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Condition & Delivery */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>2. Cihaz Durumu</label>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {CONDITION_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          data-hc={deviceCondition === opt ? 'primary' : 'secondary'}
                          onClick={() => setDeviceCondition(opt)}
                          className={`min-h-[40px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                            deviceCondition === opt
                              ? 'border-[#0052CC] bg-[#0052CC] text-white'
                              : 'border-slate-300 bg-white text-[#18181B] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>3. Kargo / Teslimat Tercihi</label>
                    <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                      {DELIVERY_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          data-hc={deviceDelivery === opt ? 'primary' : 'secondary'}
                          onClick={() => setDeviceDelivery(opt)}
                          className={`min-h-[40px] flex-1 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                            deviceDelivery === opt
                              ? 'border-[#0052CC] bg-[#0052CC]/8 text-[#0052CC]'
                              : 'border-slate-300 bg-white text-[#18181B] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Center / Cargo Shipping Address */}
                <div data-hc="surface" className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3.5 text-sm text-[#0F172A]">
                  <p className="font-semibold text-[#0052CC]">
                    Merkez / Kargo Gönderim Adresi
                  </p>
                  <p className="mt-1 text-slate-700">{CONTACT_INFO.cargoAddress}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    {CONTACT_INFO.cargoPartner} · Anlaşma Kodu:{' '}
                    <span className="font-mono font-semibold text-[#0F172A]">{CONTACT_INFO.cargoCode}</span>
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="device-desc" className={labelClass}>
                    Cihaz Açıklaması ve Eksik/Aksesuar Bilgisi
                  </label>
                  <textarea
                    id="device-desc"
                    rows={3}
                    value={deviceDescription}
                    onChange={(e) => setDeviceDescription(e.target.value)}
                    placeholder="Örn: 2024 model hafif alüminyum manuel tekerlekli sandalye, ayaklık ve emniyet kemeri tam."
                    className={inputClass}
                  />
                </div>

                {/* Device Photo Upload */}
                <div>
                  <label className={labelClass}>
                    Cihaz Fotoğrafı Ekle <span className="font-normal text-[#475569]">(İsteğe bağlı · JPG / PNG)</span>
                  </label>
                  <div
                    role="button"
                    tabIndex={0}
                    data-hc="dropzone"
                    onClick={() => photoInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        photoInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(false);
                      if (e.dataTransfer.files) {
                        addPhotoFiles(e.dataTransfer.files);
                      }
                    }}
                    className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-7 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] ${
                      isDraggingPhoto
                        ? 'border-[#0052CC] bg-[#0052CC]/6'
                        : 'border-slate-300 bg-[#F8FAFC] hover:border-[#0052CC]/60 hover:bg-blue-50/40'
                    }`}
                  >
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.files) {
                          addPhotoFiles(e.target.files);
                          e.target.value = '';
                        }
                      }}
                    />
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#0052CC] border border-slate-200">
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                      Fotoğrafları buraya sürükleyip bırakın veya <span className="text-[#0052CC] underline">dosya seçin</span>
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      Eklediğiniz fotoğraflar teknik ekibimizin ön değerlendirme yapmasını hızlandırır. (JPG/PNG, en fazla 6 adet)
                    </p>
                  </div>

                  {photoError && (
                    <p role="alert" data-hc="error" className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {photoError}
                    </p>
                  )}

                  {devicePhotos.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {devicePhotos.map((photo) => (
                        <div
                          key={photo.id}
                          data-hc="surface"
                          className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white"
                        >
                          <img
                            src={photo.url}
                            alt={photo.name}
                            className="h-28 w-full object-cover"
                          />
                          <button
                            type="button"
                            data-hc="dark"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeDevicePhoto(photo.id);
                            }}
                            className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A]/85 text-white transition-colors hover:bg-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            aria-label={`${photo.name} fotoğrafını kaldır`}
                            title="Fotoğrafı kaldır"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <div className="px-2.5 py-1.5">
                            <p className="truncate text-xs font-medium text-[#0F172A]">{photo.name}</p>
                            <p className="text-[11px] text-[#475569] tabular-nums">{photo.sizeLabel}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Contact Details */}
                <div className="grid gap-5 border-t border-slate-200 pt-6 md:grid-cols-2">
                  <div>
                    <label htmlFor="device-name" className={labelClass}>Ad Soyad</label>
                    <input
                      id="device-name"
                      type="text"
                      required
                      value={deviceFullName}
                      onChange={(e) => setDeviceFullName(e.target.value)}
                      placeholder="Örn: Mehmet Demir"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="device-phone" className={labelClass}>Telefon Numarası</label>
                    <input
                      id="device-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      maxLength={14}
                      value={devicePhone}
                      onChange={(e) => setDevicePhone(formatTurkishPhoneInput(e.target.value))}
                      placeholder="05XX XXX XX XX"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="device-email" className={labelClass}>E-posta</label>
                    <input
                      id="device-email"
                      type="email"
                      required
                      value={deviceEmail}
                      onChange={(e) => setDeviceEmail(e.target.value)}
                      placeholder="ornek@eposta.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="device-city" className={labelClass}>Şehir</label>
                    <select
                      id="device-city"
                      value={deviceCity}
                      onChange={(e) => setDeviceCity(e.target.value)}
                      className={inputClass}
                    >
                      {TURKISH_CITIES.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {deviceError && (
                  <p role="alert" data-hc="error" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {deviceError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
                  <span className="flex items-center gap-2 text-xs text-[#475569]">
                    <ShieldCheck className="h-4 w-4 text-[#0052CC]" aria-hidden="true" />
                    Bilgileriniz KVKK kapsamında gizli tutulur.
                  </span>
                  <button
                    type="submit"
                    data-hc="primary"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0052CC] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
                  >
                    Bağış Kaydını Oluştur
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        )}

        {/* TAB 2: CASH DONATION */}
        {activeTab === 'cash' && (
          <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {cashResultCode ? (
              <div className="mx-auto max-w-2xl py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
                  Nakdi Bağışınız Onaylandı
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  <strong className="text-[#0F172A] tabular-nums">{formatCurrencyTRY(cashResultAmount)}</strong> tutarındaki bağışınız güvenle işlendi ve doğrulandı. Desteğiniz için teşekkür ederiz; takip kodunuz ile dijital dekontunuzu hemen görüntüleyebilirsiniz.
                </p>

                <div data-hc="surface" className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                  <p className="text-xs font-medium text-[#475569]">Bağış Takip Kodunuz</p>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                    <span className="font-mono text-2xl font-semibold tracking-wider text-[#0052CC] tabular-nums">
                      {cashResultCode}
                    </span>
                    <button
                      type="button"
                      data-hc="secondary"
                      onClick={() => handleCopy(cashResultCode)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-slate-50"
                    >
                      {copiedCode === cashResultCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedCode === cashResultCode ? 'Kopyalandı' : 'Kopyala'}
                    </button>
                  </div>
                </div>

                <ContributionCertificateCard
                  donorName={cardHolder}
                  donationTitle={`${formatCurrencyTRY(cashResultAmount)} Nakdi Destek · ${cashPurpose}`}
                  trackingCode={cashResultCode}
                />

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    data-hc="primary"
                    onClick={() => navigate(`/tracking?code=${cashResultCode}`)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
                  >
                    Takip ve Dijital Dekontu Gör
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    data-hc="secondary"
                    onClick={resetCashForm}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50"
                  >
                    Yeni İşlem Yap
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-10 lg:grid-cols-12">
                <form onSubmit={handleCashSubmit} noValidate className="space-y-6 lg:col-span-7">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0F172A]">
                      Para Bağışı (Nakdi Destek)
                    </h2>
                    <p className="mt-1 text-sm text-[#475569]">
                      Bakım, sterilizasyon, kargo ve yeni medikal sarf malzemesi alımlarına destek olun.
                    </p>
                  </div>

                  {/* Secure Payment Assurance */}
                  <div data-hc="surface" className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-[#0F172A]">
                    <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                    <p className="leading-relaxed">
                      <strong>256-bit SSL ile korunan güvenli ödeme altyapısı.</strong> Bağışınız güvenle işlenmektedir; kart bilgileriniz uçtan uca şifrelenir ve sistemlerimizde saklanmaz.
                    </p>
                  </div>

                  {/* Amount Selection */}
                  <div>
                    <label className={labelClass}>Bağış Tutarı Seçin</label>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          data-hc={selectedPreset === amt ? 'primary' : 'secondary'}
                          onClick={() => setSelectedPreset(amt)}
                          className={`min-h-[46px] rounded-lg border text-sm font-semibold tabular-nums transition-colors ${
                            selectedPreset === amt
                              ? 'border-[#0052CC] bg-[#0052CC] text-white'
                              : 'border-slate-300 bg-white text-[#18181B] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {amt.toLocaleString('tr-TR')} TL
                        </button>
                      ))}
                      <button
                        type="button"
                        data-hc={selectedPreset === 'custom' ? 'primary' : 'secondary'}
                        onClick={() => setSelectedPreset('custom')}
                        className={`min-h-[46px] rounded-lg border text-sm font-semibold transition-colors ${
                          selectedPreset === 'custom'
                            ? 'border-[#0052CC] bg-[#0052CC] text-white'
                            : 'border-slate-300 bg-white text-[#18181B] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        Özel Tutar
                      </button>
                    </div>

                    {selectedPreset === 'custom' && (
                      <div className="mt-3">
                        <label htmlFor="custom-amount" className="sr-only">Özel Tutar (TL)</label>
                        <input
                          id="custom-amount"
                          type="number"
                          min={50}
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          placeholder="Örn: 750"
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cash-purpose" className={labelClass}>Destek Amacı</label>
                    <select
                      id="cash-purpose"
                      value={cashPurpose}
                      onChange={(e) => setCashPurpose(e.target.value)}
                      className={inputClass}
                    >
                      <option>Genel Medikal Ekipman ve Bakım Havuzu</option>
                      <option>Tekerlekli Sandalye Bakım ve Yedek Parça</option>
                      <option>Solunum Cihazı Filtre ve Sterilizasyon</option>
                      <option>Diyaliz Sarf Malzemesi Desteği</option>
                      <option>İşitme Cihazı Pil ve Adaptör Desteği</option>
                    </select>
                  </div>

                  {/* Secure Card Fields */}
                  <div className="space-y-4 border-t border-slate-200 pt-5">
                    <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                      Güvenli Ödeme Bilgileri
                    </h3>

                    <div>
                      <label htmlFor="card-holder" className={labelClass}>Kart Sahibi Adı Soyadı</label>
                      <input
                        id="card-holder"
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Örn: Zeynep Kaya"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cash-phone" className={labelClass}>Telefon Numarası</label>
                        <input
                          id="cash-phone"
                          type="tel"
                          inputMode="tel"
                          required
                          maxLength={14}
                          value={cashPhone}
                          onChange={(e) => setCashPhone(formatTurkishPhoneInput(e.target.value))}
                          placeholder="05XX XXX XX XX"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="cash-email" className={labelClass}>E-posta</label>
                        <input
                          id="cash-email"
                          type="email"
                          required
                          value={cashEmail}
                          onChange={(e) => setCashEmail(e.target.value)}
                          placeholder="ornek@eposta.com"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="card-number" className={labelClass}>Kart Numarası (16 Hane)</label>
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => {
                          const formatted = formatCardNumberInput(e.target.value);
                          setCardNumber(formatted);
                          const maxCvv = isAmexCard(formatted) ? 4 : 3;
                          setCardCvv((prev) => prev.slice(0, maxCvv));
                        }}
                        placeholder="4242 4242 4242 4242"
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="card-expiry" className={labelClass}>Son Kullanma (AA/YY)</label>
                        <input
                          id="card-expiry"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatCardExpiryInput(e.target.value))}
                          placeholder="08/28"
                          className={`${inputClass} font-mono tabular-nums`}
                        />
                      </div>
                      <div>
                        <label htmlFor="card-cvv" className={labelClass}>CVV</label>
                        <input
                          id="card-cvv"
                          type="text"
                          inputMode="numeric"
                          maxLength={isAmexCard(cardNumber) ? 4 : 3}
                          value={cardCvv}
                          onChange={(e) => {
                            const maxLen = isAmexCard(cardNumber) ? 4 : 3;
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, maxLen));
                          }}
                          placeholder={isAmexCard(cardNumber) ? '1234' : '123'}
                          className={`${inputClass} font-mono tabular-nums`}
                        />
                      </div>
                    </div>
                  </div>

                  {cashError && (
                    <p role="alert" data-hc="error" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {cashError}
                    </p>
                  )}

                  <button
                    type="submit"
                    data-hc="primary"
                    disabled={cashProcessing}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0052CC] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8] disabled:opacity-60"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    {cashProcessing
                      ? 'Bağışınız güvenle işleniyor...'
                      : `${formatCurrencyTRY(effectiveAmount)} Bağışı Güvenle Tamamla`}
                  </button>
                </form>

                {/* Live Card Preview & Summary */}
                <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                  <div>
                    <div data-hc="dark" className="rounded-2xl bg-[#0F172A] p-6 text-white shadow-sm">
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span className="font-display font-semibold tracking-wide text-white">İYİLİK AĞI</span>
                        <span>256-bit SSL Güvenli</span>
                      </div>
                      <p className="mt-8 font-mono text-lg tracking-[0.14em] tabular-nums text-white sm:text-xl">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </p>
                      <div className="mt-8 flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-400">Kart Sahibi</p>
                          <p className="truncate text-sm font-medium uppercase tracking-wide text-white">
                            {cardHolder || 'AD SOYAD'}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[11px] text-slate-400">SKT</p>
                          <p className="font-mono text-sm tabular-nums text-white">
                            {cardExpiry || 'AA/YY'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div data-hc="surface" className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-sm">
                      <p className="font-display font-semibold text-[#0F172A]">İşlem Özeti</p>
                      <div className="mt-4 space-y-2.5 text-[#475569]">
                        <div className="flex justify-between gap-4">
                          <span>Destek Amacı</span>
                          <span className="text-right font-medium text-[#18181B]">{cashPurpose}</span>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-slate-200 pt-2.5">
                          <span>Toplam Tutar</span>
                          <span className="font-display text-lg font-bold tabular-nums text-[#0052CC]">
                            {formatCurrencyTRY(effectiveAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#475569]">
                    İşlem tamamlandığında kişisel veriler gizlenerek doğrulanmış dijital dekont kartınız otomatik olarak hazırlanır.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: EQUIPMENT REQUEST */}
        {activeTab === 'request' && (
          <div data-hc="surface" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {reqResultId ? (
              <div className="mx-auto max-w-xl py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
                  Cihaz Talebiniz Alındı
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Başvurunuz gönüllü koordinasyon ekibimize iletildi. Doğrulama ve eşleştirme için en kısa sürede tarafınızla iletişime geçilecektir.
                </p>
                <div data-hc="surface" className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                  <p className="text-xs font-medium text-[#475569]">Talep Takip Kodunuz</p>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                    <span className="font-mono text-2xl font-semibold tracking-wider tabular-nums text-[#0052CC]">
                      {reqResultId}
                    </span>
                    <button
                      type="button"
                      data-hc="secondary"
                      onClick={() => handleCopy(reqResultId)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-slate-50"
                    >
                      {copiedCode === reqResultId ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedCode === reqResultId ? 'Kopyalandı' : 'Kopyala'}
                    </button>
                  </div>
                </div>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    data-hc="primary"
                    onClick={() => navigate(`/tracking?code=${reqResultId}`)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
                  >
                    Takip Ekranında Görüntüle
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    data-hc="secondary"
                    onClick={resetRequestForm}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-slate-50"
                  >
                    Yeni Talep Oluştur
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} noValidate className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F172A]">
                    İhtiyaç Sahibi Cihaz Talep Formu
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    Kendiniz veya yakınınız için ihtiyaç duyduğunuz medikal ekipmanı bize bildirin. Tüm talepler gizlilik içinde değerlendirilir.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  <div>
                    <label htmlFor="req-name" className={labelClass}>Ad Soyad</label>
                    <input
                      id="req-name"
                      type="text"
                      required
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      placeholder="Başvuru sahibinin adı soyadı"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="req-phone" className={labelClass}>Telefon Numarası</label>
                    <input
                      id="req-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      maxLength={14}
                      value={reqPhone}
                      onChange={(e) => setReqPhone(formatTurkishPhoneInput(e.target.value))}
                      placeholder="05XX XXX XX XX"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="req-email" className={labelClass}>E-posta</label>
                    <input
                      id="req-email"
                      type="email"
                      required
                      value={reqEmail}
                      onChange={(e) => setReqEmail(e.target.value)}
                      placeholder="ornek@eposta.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="req-city" className={labelClass}>Şehir</label>
                    <select
                      id="req-city"
                      value={reqCity}
                      onChange={(e) => setReqCity(e.target.value)}
                      className={inputClass}
                    >
                      {TURKISH_CITIES.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="req-district" className={labelClass}>İlçe</label>
                    <input
                      id="req-district"
                      type="text"
                      value={reqDistrict}
                      onChange={(e) => setReqDistrict(e.target.value)}
                      placeholder="Örn: Buca"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="req-category" className={labelClass}>İhtiyaç Duyulan Cihaz Kategorisi</label>
                    <select
                      id="req-category"
                      value={requestCategory}
                      onChange={(e) => setRequestCategory(e.target.value as EquipmentCategoryId)}
                      className={inputClass}
                    >
                      {EQUIPMENT_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Aciliyet Durumu</label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {URGENCY_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          data-hc={reqUrgency === opt ? 'primary' : 'secondary'}
                          onClick={() => setReqUrgency(opt)}
                          className={`min-h-[42px] rounded-lg border text-sm font-medium transition-colors ${
                            reqUrgency === opt
                              ? opt === 'Acil'
                                ? 'border-red-600 bg-red-600 text-white'
                                : 'border-[#0052CC] bg-[#0052CC] text-white'
                              : 'border-slate-300 bg-white text-[#18181B] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="req-desc" className={labelClass}>Kısa Açıklama</label>
                  <textarea
                    id="req-desc"
                    rows={4}
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    placeholder="İhtiyacınız olan cihazın teknik özellikleri ve kullanım durumu hakkında kısa bilgi veriniz."
                    className={inputClass}
                  />
                </div>

                {/* Medical / Disability Report Upload */}
                <div>
                  <label htmlFor="req-report-input" className={labelClass}>
                    Sağlık Raporu / Engel Raporu{' '}
                    <span className="font-normal text-[#475569]">(İsteğe bağlı · PDF, JPG, PNG — Maks. 5 MB)</span>
                  </label>

                  <div
                    role="button"
                    tabIndex={0}
                    data-hc="dropzone"
                    onClick={() => reportInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        reportInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingReport(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDraggingReport(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingReport(false);
                      if (e.dataTransfer.files) {
                        handleReportFile(e.dataTransfer.files);
                      }
                    }}
                    className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] sm:px-5 sm:py-7 ${
                      isDraggingReport
                        ? 'border-[#0052CC] bg-[#0052CC]/6'
                        : 'border-slate-300 bg-[#F8FAFC] hover:border-[#0052CC]/60 hover:bg-blue-50/40'
                    }`}
                  >
                    <input
                      ref={reportInputRef}
                      id="req-report-input"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.files) {
                          handleReportFile(e.target.files);
                          e.target.value = '';
                        }
                      }}
                    />
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0052CC]">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                      Belgeyi buraya sürükleyip bırakın veya{' '}
                      <span className="text-[#0052CC] underline">dosya seçin</span>
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      PDF, JPG veya PNG formatında, en fazla 5 MB boyutunda tek belge yükleyebilirsiniz.
                    </p>
                  </div>

                  {reqReportError && (
                    <p
                      role="alert"
                      data-hc="error"
                      className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                    >
                      {reqReportError}
                    </p>
                  )}

                  {reqReport && (
                    <div
                      data-hc="surface"
                      className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-xs"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0052CC]/10 text-[#0052CC]">
                          <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#0F172A]">{reqReport.name}</p>
                          <p className="text-xs text-[#475569] tabular-nums">{reqReport.sizeLabel}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-hc="secondary"
                        onClick={removeReportFile}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#475569] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
                        aria-label={`${reqReport.name} belgesini kaldır`}
                        title="Belgeyi kaldır"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div
                    data-hc="surface"
                    className="mt-3 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-3 text-xs leading-relaxed text-[#475569]"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0052CC]" aria-hidden="true" />
                    <p>
                      Yüklediğiniz sağlık raporu veya engel durumunu bildiren belgeler 6698 sayılı KVKK kapsamında yalnızca ihtiyaç doğrulaması için kullanılır ve üçüncü taraflarla paylaşılmaz.
                    </p>
                  </div>
                </div>

                {reqError && (
                  <p role="alert" data-hc="error" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {reqError}
                  </p>
                )}

                <div className="flex justify-end border-t border-slate-200 pt-6">
                  <button
                    type="submit"
                    data-hc="primary"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0052CC] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
                  >
                    Talebi Gönder
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
