import {
  CashDonationRecord,
  CONTACT_INFO,
  DeviceDonationRecord,
  EQUIPMENT_CATEGORIES,
  EquipmentCategoryId,
  EquipmentRequestRecord,
  INITIAL_TRACKING_RECORDS,
  RequestTrackingRecord,
  TrackingRecord,
  VolunteerApplicationRecord,
} from '../data/platformData';

const TRACKING_STORAGE_KEY = 'iyilik_agi_tracking_v1';
const REQUESTS_STORAGE_KEY = 'iyilik_agi_requests_v1';
const MESSAGES_STORAGE_KEY = 'iyilik_agi_messages_v1';
const VOLUNTEERS_STORAGE_KEY = 'iyilik_agi_volunteers_v1';
const MY_VOLUNTEER_CODES_KEY = 'iyilik_agi_my_volunteer_codes';

export interface ContactMessageRecord {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export function formatTurkishDateTime(date: Date = new Date()): string {
  return date.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrencyTRY(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function maskPersonName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'B*** B****';
  return parts
    .map((part) => {
      if (part.length <= 1) return `${part}***`;
      return `${part[0].toLocaleUpperCase('tr-TR')}${'*'.repeat(Math.min(part.length - 1, 4))}`;
    })
    .join(' ');
}

function randomDigits(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

export function generateTrackingCode(type: 'cash' | 'device'): string {
  const prefix = type === 'cash' ? 'IYI-PAR-2026-' : 'IYI-CIZ-2026-';
  const existing = new Set(getAllTrackingRecords().map((r) => r.code.toUpperCase()));
  for (let i = 0; i < 30; i++) {
    const candidate = `${prefix}${Math.floor(100 + Math.random() * 900)}`;
    if (!existing.has(candidate)) {
      return candidate;
    }
  }
  return `${prefix}${Date.now().toString().slice(-4)}`;
}

export function getStoredCustomRecords(): TrackingRecord[] {
  try {
    const raw = localStorage.getItem(TRACKING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAllTrackingRecords(): TrackingRecord[] {
  const custom = getStoredCustomRecords();
  return [...custom, ...INITIAL_TRACKING_RECORDS];
}

export function findTrackingRecord(code: string): TrackingRecord | undefined {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;
  return getAllTrackingRecords().find((item) => item.code.toUpperCase() === normalized);
}

export function createDeviceDonationRecord(input: {
  categoryId: EquipmentCategoryId;
  condition: string;
  description: string;
  deliveryMethod: string;
  fullName: string;
  phone: string;
  city: string;
  photoCount?: number;
}): DeviceDonationRecord {
  const code = generateTrackingCode('device');
  const category = EQUIPMENT_CATEGORIES.find((c) => c.id === input.categoryId);
  const nowStr = formatTurkishDateTime();
  const isCargo = input.deliveryMethod.toLowerCase().includes('kargo');
  const carrierName = isCargo ? 'Yurtiçi Kargo (Anlaşmalı)' : 'Elden Teslim (Merkez)';
  const cargoTrackingNo = isCargo ? `YK-${randomDigits(10)}` : `ELD-${randomDigits(6)}`;

  const record: DeviceDonationRecord = {
    type: 'device',
    code,
    categoryId: input.categoryId,
    categoryName: category?.name ?? 'Medikal Ekipman',
    condition: input.condition,
    deliveryMethod: input.deliveryMethod,
    carrierName,
    cargoTrackingNo,
    donorCity: input.city,
    recipientCity: 'Eşleştirme Aşamasında',
    createdAt: nowStr,
    description:
      input.photoCount && input.photoCount > 0
        ? `${input.description} (${input.photoCount} adet cihaz fotoğrafı eklendi)`
        : input.description,
    statusLabel: isCargo ? 'Kargo Onayı Bekleniyor' : 'Merkez Teslim Randevusu Oluşturuldu',
    steps: [
      {
        title: '1. Bağışçıdan Kargoya Verildi',
        description: isCargo
          ? `${input.city} çıkışlı bağış kaydı oluşturuldu. Ücretsiz kargo kodu: ${CONTACT_INFO.cargoCode}.`
          : 'Bağışçı tarafından elden teslim tercihi seçildi ve randevu talebi kaydedildi.',
        date: nowStr,
        completed: true,
        current: true,
        meta: `${carrierName} · Takip No: ${cargoTrackingNo}`,
      },
      {
        title: '2. İyilik Ağı Merkezine / Site Yöneticilerine Ulaştı',
        description: `Ekipman merkezimize (${CONTACT_INFO.cargoAddress}) ulaştığında bu adım güncellenecektir.`,
        date: 'Bekleniyor',
        completed: false,
      },
      {
        title: '3. Teknik Kontrol ve Hijyen / Sterilizasyon Sağlandı',
        description: 'Biyomedikal kontrol ve sterilizasyon onayı sonrasında durum aktif olarak paylaşılır.',
        date: 'Bekleniyor',
        completed: false,
      },
      {
        title: '4. İhtiyaç Sahibine Doğru Yola Çıktı',
        description: 'Uygun görülen ihtiyaç sahibine sevkiyat başlatıldığında kargo bilgisi eklenir.',
        date: 'Bekleniyor',
        completed: false,
      },
      {
        title: '5. İhtiyaç Sahibine Teslim Edildi ve Doğrulandı',
        description: 'Dijital teslim tutanağı oluşturularak süreç tamamlanır.',
        date: 'Bekleniyor',
        completed: false,
      },
    ],
  };

  const existing = getStoredCustomRecords();
  localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify([record, ...existing]));
  return record;
}

export function createCashDonationRecord(input: {
  amount: number;
  cardHolderName: string;
  purpose: string;
}): CashDonationRecord {
  const code = generateTrackingCode('cash');
  const nowStr = formatTurkishDateTime();
  const suffix = code.slice(-3);
  const donorMasked = maskPersonName(input.cardHolderName);

  const record: CashDonationRecord = {
    type: 'cash',
    code,
    amount: input.amount,
    createdAt: nowStr,
    donorName: donorMasked,
    categoryLabel: input.purpose,
    statusLabel: 'Ödeme Alındı · Eşleştirme Sürecinde',
    steps: [
      {
        title: '1. Bağış Alındı ve Onaylandı',
        description: 'Ödeme işlemi başarıyla tamamlandı ve nakdi destek kaydınız onaylandı.',
        date: nowStr,
        completed: true,
        meta: `Ref: IYI-ONL-${randomDigits(6)}`,
      },
      {
        title: '2. İhtiyaç Sahibi Eşleştirildi',
        description: 'Doğrulanmış öncelik listesine göre bağışınız ilgili medikal destek havuzuna yönlendirildi.',
        date: nowStr,
        completed: true,
        current: true,
        meta: 'Durum: Ön Eşleştirme Tamamlandı',
      },
      {
        title: '3. Tıbbi Ekipman / Yardım Ödemesi Yapıldı',
        description: 'Tedarikçi faturası ve ödeme onayı sonrası bu adım otomatik olarak işaretlenecektir.',
        date: 'Planlandı (1–2 İş Günü)',
        completed: false,
      },
      {
        title: '4. Dijital Dekont Oluşturuldu',
        description: 'Doğrulanmış dijital onay dekontunuz aşağıda görüntülenmeye hazırdır.',
        date: nowStr,
        completed: true,
      },
    ],
    receipt: {
      receiptNumber: `DKT-2026-${suffix}${randomDigits(2)}`,
      transactionDate: nowStr,
      donorMasked,
      recipientMasked: 'S*** T****',
      recipientTcMasked: '28*********46',
      maskedIban: 'TR** **** **** 4521',
      amount: input.amount,
      purpose: input.purpose,
      bankName: 'Türkiye İş Bankası · Doğrulanmış Ödeme',
      verificationCode: `IYI-ONAY-${randomDigits(4)}-2026`,
    },
  };

  const existing = getStoredCustomRecords();
  localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify([record, ...existing]));
  return record;
}

export function saveEquipmentRequest(input: Omit<EquipmentRequestRecord, 'id' | 'createdAt'>): EquipmentRequestRecord {
  const nowStr = formatTurkishDateTime();
  const id = `TLP-2026-${randomDigits(4)}`;
  const record: EquipmentRequestRecord = {
    ...input,
    id,
    createdAt: nowStr,
  };
  const category = EQUIPMENT_CATEGORIES.find((c) => c.id === input.categoryId);
  const trackingRecord: RequestTrackingRecord = {
    type: 'request',
    code: id,
    applicantMasked: maskPersonName(input.fullName),
    categoryId: input.categoryId,
    categoryName: category?.name ?? 'Medikal Ekipman',
    urgency: input.urgency,
    city: input.city,
    district: input.district,
    createdAt: nowStr,
    description: input.description,
    reportFileName: input.reportFileName,
    statusStage: 'Alındı',
    statusLabel: 'Alındı · İnceleme Sırasında',
    steps: [
      {
        title: '1. Talep Başvurusu Alındı',
        description: input.reportFileName
          ? `Başvurunuz ve eklediğiniz belge (${input.reportFileName}) koordinasyon ekibimize iletildi.`
          : 'Başvurunuz gönüllü koordinasyon ekibimize iletildi ve inceleme sırasına alındı.',
        date: nowStr,
        completed: true,
        current: true,
        meta: `Başvuru Kodu: ${id} · Öncelik: ${input.urgency}`,
      },
      {
        title: '2. İhtiyaç ve Belge İncelemesi',
        description: 'Değerlendirme ekibimiz tıbbi ve sosyal ihtiyaç doğrulaması için sizinle iletişime geçecektir.',
        date: 'Bekleniyor',
        completed: false,
      },
      {
        title: '3. Onay ve Uygun Cihaz Eşleştirmesi',
        description: 'Onay sonrasında teknik kontrol ve sterilizasyonu tamamlanmış uygun cihaz eşleştirilecektir.',
        date: 'Bekleniyor',
        completed: false,
      },
      {
        title: '4. Teslimat Planlandı ve Ulaştırıldı',
        description: `${input.city} / ${input.district} adresine teslimat planlandığında bu adım güncellenecektir.`,
        date: 'Bekleniyor',
        completed: false,
      },
    ],
  };

  try {
    const raw = localStorage.getItem(REQUESTS_STORAGE_KEY);
    const list: EquipmentRequestRecord[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify([record, ...list]));

    const existingTracking = getStoredCustomRecords();
    localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify([trackingRecord, ...existingTracking]));
  } catch {
    // ignore storage errors
  }
  return record;
}

export function saveContactMessage(input: Omit<ContactMessageRecord, 'id' | 'createdAt'>): ContactMessageRecord {
  const record: ContactMessageRecord = {
    ...input,
    id: `ILT-2026-${randomDigits(4)}`,
    createdAt: formatTurkishDateTime(),
  };
  try {
    const raw = localStorage.getItem(MESSAGES_STORAGE_KEY);
    const list: ContactMessageRecord[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify([record, ...list]));
  } catch {
    // ignore storage errors
  }
  return record;
}

export const VOLUNTEER_CODES_UPDATED_EVENT = 'iyilik-volunteer-codes-updated';

export function getStoredVolunteerCodes(): string[] {
  const seen = new Set<string>();
  const codes: string[] = [];

  const pushCode = (rawCode: unknown) => {
    if (typeof rawCode !== 'string') return;
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    codes.push(normalized);
  };

  try {
    const raw = localStorage.getItem(MY_VOLUNTEER_CODES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(pushCode);
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const legacyRaw = localStorage.getItem(VOLUNTEERS_STORAGE_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (Array.isArray(legacyParsed)) {
        for (const item of legacyParsed) {
          if (item && typeof item === 'object' && 'id' in item) {
            pushCode((item as { id?: unknown }).id);
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  return codes.slice(0, 5);
}

export function saveMyVolunteerCode(code: string): void {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return;
  try {
    const existing = getStoredVolunteerCodes().filter((item) => item !== normalized);
    localStorage.setItem(MY_VOLUNTEER_CODES_KEY, JSON.stringify([normalized, ...existing].slice(0, 5)));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(VOLUNTEER_CODES_UPDATED_EVENT));
    }
  } catch {
    // ignore storage errors
  }
}

export function saveVolunteerApplication(
  input: Omit<VolunteerApplicationRecord, 'id' | 'createdAt'>,
): VolunteerApplicationRecord {
  const record: VolunteerApplicationRecord = {
    ...input,
    id: `GNL-2026-${randomDigits(4)}`,
    createdAt: formatTurkishDateTime(),
  };
  try {
    const raw = localStorage.getItem(VOLUNTEERS_STORAGE_KEY);
    const list: VolunteerApplicationRecord[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(VOLUNTEERS_STORAGE_KEY, JSON.stringify([record, ...list]));
  } catch {
    // ignore storage errors
  }
  saveMyVolunteerCode(record.id);
  return record;
}

