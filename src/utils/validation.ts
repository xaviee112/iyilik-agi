export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const FULL_NAME_ERROR = 'Lütfen ad ve soyadınızı en az 2 kelime olarak girin.';
const PHONE_ERROR = 'Lütfen geçerli bir Türkiye cep telefonu numarası girin (ör. 05XX XXX XX XX).';
const EMAIL_ERROR = 'Lütfen geçerli bir e-posta adresi girin (ör. ad@gmail.com).';

// Turkish and Latin letters only (no digits or symbols)
const NAME_WORD_REGEX = /^[a-zA-ZçğıİöşüÇĞIÖŞÜâîûÂÎÛ]{2,}$/;

const VALID_TLDS = new Set([
  'com',
  'net',
  'org',
  'edu',
  'gov',
  'mil',
  'int',
  'info',
  'biz',
  'io',
  'co',
  'me',
  'tv',
  'app',
  'dev',
  'ai',
  'xyz',
  'site',
  'online',
  'tech',
  'pro',
  'health',
  'care',
  'tr',
  'de',
  'uk',
  'fr',
  'nl',
  'eu',
  'us',
  'ca',
  'ch',
  'it',
  'es',
  'at',
  'be',
  'se',
  'no',
  'dk',
  'fi',
  'pl',
  'gr',
  'ru',
  'az',
  'cy',
  'au',
  'jp',
]);

const TURKISH_SECOND_LEVEL_DOMAINS = new Set([
  'com',
  'net',
  'org',
  'edu',
  'gov',
  'gen',
  'k12',
  'bel',
  'av',
  'dr',
  'pol',
  'tsk',
  'web',
  'info',
  'biz',
  'bbs',
  'name',
  'tel',
  'tv',
]);

/**
 * 1. Ad Soyad doğrulaması:
 * - Baş/son boşluklar temizlendikten sonra en az 2 kelime
 * - Her kelime en az 2 harf, rakam/sembol içermez (Türkçe karakterler geçerli)
 */
export function validateFullName(value: string): ValidationResult {
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return { valid: false, error: FULL_NAME_ERROR };
  }

  const words = cleaned.split(' ');
  if (words.length < 2) {
    return { valid: false, error: FULL_NAME_ERROR };
  }

  for (const word of words) {
    if (!NAME_WORD_REGEX.test(word)) {
      return { valid: false, error: FULL_NAME_ERROR };
    }
  }

  return { valid: true };
}

/**
 * Türkiye cep telefonu rakamlarını 10 haneli (5XXXXXXXXX) forma indirger.
 */
export function extractTurkishPhoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('90') && digits.length >= 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length >= 11) {
    digits = digits.slice(1);
  }
  return digits;
}

/**
 * Telefon inputu için otomatik maskeleme (05XX XXX XX XX veya 5XX XXX XX XX).
 */
export function formatTurkishPhoneInput(value: string): string {
  const raw = value.replace(/\D/g, '');
  if (!raw) return '';

  // +90 veya 905... yapıştırıldığında 05XX XXX XX XX biçimine çevir
  let digits = raw;
  if (digits.startsWith('90') && digits.length > 2) {
    digits = `0${digits.slice(2)}`;
  }

  if (digits.startsWith('0')) {
    const d = digits.slice(0, 11);
    const parts = [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean);
    return parts.join(' ');
  }

  const d = digits.slice(0, 10);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean);
  return parts.join(' ');
}

function hasLongSequentialRun(digits: string, minRunLength = 7): boolean {
  let ascRun = 1;
  let descRun = 1;

  for (let i = 1; i < digits.length; i++) {
    const prev = digits.charCodeAt(i - 1);
    const curr = digits.charCodeAt(i);
    if (curr === prev + 1) {
      ascRun += 1;
      descRun = 1;
    } else if (curr === prev - 1) {
      descRun += 1;
      ascRun = 1;
    } else {
      ascRun = 1;
      descRun = 1;
    }
    if (ascRun >= minRunLength || descRun >= minRunLength) {
      return true;
    }
  }

  return false;
}

/**
 * 2. Türkiye Cep Telefonu doğrulaması:
 * - +90 / 0 önekleri temizlendikten sonra 10 hane ve 5 ile başlamalı
 * - Aynı rakamın 7+ kez tekrarı veya 7+ ardışık sahte diziler reddedilir
 */
export function validateTurkishPhone(value: string): ValidationResult {
  const digits = extractTurkishPhoneDigits(value);
  if (digits.length !== 10 || !digits.startsWith('5')) {
    return { valid: false, error: PHONE_ERROR };
  }

  // Aynı rakam 7 veya daha fazla kez geçiyorsa (ör. 5111111111, 5555555555, 5000000000)
  const counts: Record<string, number> = {};
  for (const ch of digits) {
    counts[ch] = (counts[ch] || 0) + 1;
    if (counts[ch] >= 7) {
      return { valid: false, error: PHONE_ERROR };
    }
  }

  // Ardışık sahte numaralar (ör. 5123456789, 5987654321, 5012345678)
  if (hasLongSequentialRun(digits, 8)) {
    return { valid: false, error: PHONE_ERROR };
  }

  return { valid: true };
}

/**
 * 3. E-posta Adresi doğrulaması:
 * - Standart kullanici@alanadi.uzanti yapısı
 * - Gerçek ve geçerli alan adı / uzantı kontrolü (@a.a veya uzantısız adresler reddedilir)
 */
export function validateEmail(value: string): ValidationResult {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254 || /\s/.test(trimmed)) {
    return { valid: false, error: EMAIL_ERROR };
  }

  const atParts = trimmed.split('@');
  if (atParts.length !== 2) {
    return { valid: false, error: EMAIL_ERROR };
  }

  const [local, domainRaw] = atParts;
  if (!local || local.length > 64) {
    return { valid: false, error: EMAIL_ERROR };
  }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return { valid: false, error: EMAIL_ERROR };
  }
  if (!/^[a-zA-Z0-9._%+-]+$/.test(local)) {
    return { valid: false, error: EMAIL_ERROR };
  }

  const domain = domainRaw.toLowerCase();
  if (!domain || !domain.includes('.') || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return { valid: false, error: EMAIL_ERROR };
  }

  const labels = domain.split('.');
  if (labels.length < 2) {
    return { valid: false, error: EMAIL_ERROR };
  }

  const labelRegex = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
  for (const label of labels) {
    if (!labelRegex.test(label)) {
      return { valid: false, error: EMAIL_ERROR };
    }
  }

  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/.test(tld) || !VALID_TLDS.has(tld)) {
    return { valid: false, error: EMAIL_ERROR };
  }

  // .com.tr / .edu.tr gibi 2 katmanlı uzantılarda ana alan adı en az 2 karakter olmalı
  if (tld === 'tr' && labels.length >= 3 && TURKISH_SECOND_LEVEL_DOMAINS.has(labels[labels.length - 2])) {
    const mainDomain = labels[labels.length - 3];
    if (mainDomain.length < 2) {
      return { valid: false, error: EMAIL_ERROR };
    }
  } else {
    const mainDomain = labels[labels.length - 2];
    if (mainDomain.length < 2) {
      return { valid: false, error: EMAIL_ERROR };
    }
  }

  return { valid: true };
}

/**
 * Amex kart tespiti (34... veya 37...)
 */
export function isAmexCard(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  return /^3[47]/.test(digits);
}

/**
 * Kart numarası inputu için 4'lü gruplama (sadece rakam, maks. 16 hane)
 */
export function formatCardNumberInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * Son kullanma tarihi inputu için AA/YY maskeleme
 */
export function formatCardExpiryInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

/**
 * Luhn algoritması kontrolü
 */
export function passesLuhnCheck(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (Number.isNaN(digit)) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

function isSupportedCardBin(digits: string): boolean {
  // Visa (4...), Mastercard (51-55, 2221-2720), Troy (9792, 65), Discover (6011, 65), Amex (34, 37)
  if (/^4\d{15}$/.test(digits)) return true;
  if (/^(5[1-5]\d{14}|2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720)\d{12})$/.test(digits)) return true;
  if (/^(9792\d{12}|65\d{14}|6011\d{12})$/.test(digits)) return true;
  if (/^3[47]\d{13}$/.test(digits)) return true;
  return false;
}

/**
 * 4a. Kredi Kartı Numarası doğrulaması:
 * - Boşluklar temizlendikten sonra 16 hane (Amex ise 15 hane)
 * - Yalnızca rakam, tüm haneleri aynı olamaz
 * - Geçerli kart ağı öneki (Visa/Mastercard/Troy/Amex) ve Luhn algoritması zorunlu
 */
export function validateCardNumber(value: string): ValidationResult {
  const digits = value.replace(/\D/g, '');
  const amex = isAmexCard(digits);

  if (amex) {
    if (digits.length !== 15) {
      return { valid: false, error: 'Lütfen geçerli 15 haneli Amex kart numarasını girin.' };
    }
  } else if (digits.length !== 16) {
    return { valid: false, error: 'Lütfen geçerli 16 haneli kart numarasını girin.' };
  }

  if (/^(\d)\1+$/.test(digits)) {
    return { valid: false, error: 'Lütfen geçerli bir kart numarası girin (tekrarlayan rakamlar kabul edilmez).' };
  }

  if (!isSupportedCardBin(digits) || !passesLuhnCheck(digits)) {
    return { valid: false, error: 'Kart numarası doğrulanamadı. Lütfen geçerli bir Visa, Mastercard veya Troy kart numarası girin.' };
  }

  return { valid: true };
}

/**
 * 4b. Son Kullanma Tarihi (AA/YY veya AA/YYYY) doğrulaması:
 * - Ay: 01–12
 * - Yıl: Bulunulan yıl ile en fazla +10 yıl arası
 * - Bulunulan yılda geçmiş aylar reddedilir
 */
export function validateCardExpiry(value: string): ValidationResult {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{2})\s*\/\s*(\d{2}|\d{4})$/);
  if (!match) {
    return { valid: false, error: 'Lütfen son kullanma tarihini AA/YY formatında girin (ör. 08/28).' };
  }

  const month = Number(match[1]);
  const rawYear = Number(match[2]);
  if (month < 1 || month > 12) {
    return { valid: false, error: 'Son kullanma ayı 01 ile 12 arasında olmalıdır.' };
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const fullYear = match[2].length === 2 ? 2000 + rawYear : rawYear;
  const maxYear = currentYear + 10;

  if (fullYear < currentYear) {
    return { valid: false, error: `Son kullanma yılı geçmiş bir yıl olamaz (${currentYear}–${maxYear}).` };
  }

  if (fullYear > maxYear) {
    return { valid: false, error: `Son kullanma yılı en fazla ${maxYear} olabilir.` };
  }

  if (fullYear === currentYear && month < currentMonth) {
    return { valid: false, error: 'Kartın son kullanma tarihi geçmiş. Lütfen geçerli bir ay/yıl girin.' };
  }

  return { valid: true };
}

/**
 * 4c. CVV / CVC doğrulaması:
 * - Standart kartlar için 3 hane, Amex için 4 hane rakam
 */
export function validateCardCvv(value: string, cardNumber = ''): ValidationResult {
  const digits = value.replace(/\D/g, '');
  const expectedLength = isAmexCard(cardNumber) ? 4 : 3;

  if (digits.length !== expectedLength) {
    return {
      valid: false,
      error: `Lütfen ${expectedLength} haneli CVV güvenlik kodunu girin.`,
    };
  }

  return { valid: true };
}
