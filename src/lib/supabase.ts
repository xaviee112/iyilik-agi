import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export interface PublicDonationRow {
  id: string | number;
  masked_name: string;
  location: string | null;
  donation_type: string;
  detail: string;
  created_at: string;
}

export interface NewPublicDonationInput {
  fullName: string;
  location: string;
  donationType: string;
  detail: string;
}

export const DEVICE_DONATION_STATUS_OPTIONS = [
  'İnceleniyor',
  'Kargoya Verildi',
  'Merkezde',
  'Kontrol / Sterilizasyon',
  'Teslim Edildi',
] as const;

export const EQUIPMENT_REQUEST_STATUS_OPTIONS = [
  'İnceleniyor',
  'Onaylandı',
  'Kargoda',
  'Teslim Edildi',
] as const;

export const CASH_REQUEST_STATUS_OPTIONS = [
  'İnceleniyor',
  'Eşleştirildi',
  'Tamamlandı',
] as const;

export const VOLUNTEER_REQUEST_STATUS_OPTIONS = [
  'İnceleniyor',
  'Onaylandı',
  'İletişime Geçildi',
  'Tamamlandı',
] as const;

export const REQUEST_STATUS_OPTIONS = EQUIPMENT_REQUEST_STATUS_OPTIONS;

export type RequestStatus =
  | (typeof DEVICE_DONATION_STATUS_OPTIONS)[number]
  | (typeof EQUIPMENT_REQUEST_STATUS_OPTIONS)[number]
  | (typeof CASH_REQUEST_STATUS_OPTIONS)[number]
  | (typeof VOLUNTEER_REQUEST_STATUS_OPTIONS)[number];

export function getStatusOptionsForRequestType(
  requestType?: string | null,
  trackingCode?: string | null,
): readonly RequestStatus[] {
  const normalizedType = (requestType ?? '').toLocaleLowerCase('tr-TR');
  const normalizedCode = (trackingCode ?? '').trim().toUpperCase();

  if (
    normalizedType.includes('nakdi') ||
    normalizedType.includes('para') ||
    normalizedType.includes('nakit') ||
    normalizedCode.startsWith('IYI-PAR-') ||
    normalizedCode.startsWith('IYI-ONL-')
  ) {
    return CASH_REQUEST_STATUS_OPTIONS;
  }
  if (
    normalizedType.includes('gönüllü') ||
    normalizedType.includes('gonullu') ||
    normalizedCode.startsWith('GNL-')
  ) {
    return VOLUNTEER_REQUEST_STATUS_OPTIONS;
  }
  if (
    normalizedType.includes('cihaz bağış') ||
    normalizedCode.startsWith('IYI-CIZ-')
  ) {
    return DEVICE_DONATION_STATUS_OPTIONS;
  }
  return EQUIPMENT_REQUEST_STATUS_OPTIONS;
}

export function normalizeStatusForRequestType(
  status: string | null | undefined,
  requestType?: string | null,
  trackingCode?: string | null,
): RequestStatus {
  const options = getStatusOptionsForRequestType(requestType, trackingCode);
  if (status && options.includes(status as RequestStatus)) {
    return status as RequestStatus;
  }
  // Legacy status mappings
  if (status === 'Onaylandı' && options.includes('Eşleştirildi')) {
    return 'Eşleştirildi';
  }
  if ((status === 'Onaylandı' || status === 'Kargoda') && options.includes('Kargoya Verildi')) {
    return 'Kargoya Verildi';
  }
  if (status === 'Teslim Edildi' && options.includes('Tamamlandı')) {
    return 'Tamamlandı';
  }
  if (status === 'Tamamlandı' && options.includes('Teslim Edildi')) {
    return 'Teslim Edildi';
  }
  if (status === 'Kargoda' && options.includes('Onaylandı')) {
    return 'Onaylandı';
  }
  return options[0];
}

export interface SupabaseRequestRow {
  id?: string | number;
  tracking_code: string;
  requester_name: string | null;
  phone?: string | null;
  email?: string | null;
  location: string | null;
  request_type: string | null;
  detail: string | null;
  extra_info?: Record<string, unknown> | string | null;
  status: string;
  created_at: string | null;
}

export interface NewTrackingRequestInput {
  trackingCode: string;
  requesterName: string;
  phone?: string;
  email?: string;
  location: string;
  requestType: string;
  detail: string;
  extraInfo?: Record<string, unknown>;
  status?: RequestStatus;
}

export interface SupabaseMessageRow {
  id: string | number;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read?: boolean | null;
  created_at: string;
}

export interface NewContactMessageInput {
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
}

function capitalizeTurkishWord(word: string): string {
  if (!word) return '';
  const first = word[0].toLocaleUpperCase('tr-TR');
  const rest = word.slice(1).toLocaleLowerCase('tr-TR');
  return `${first}${rest}`;
}

/**
 * Formats a donor name for the public "Sizin Sayenizde" feed:
 * keeps given name(s) open and masks only the surname after its first letter
 * (e.g., "Mehmet Eroğlu" -> "Mehmet E*****", "Ayşe Kaya" -> "Ayşe K***").
 */
export function maskDonorNameForFeed(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Anonim Bağışçı';
  if (parts.length === 1) return capitalizeTurkishWord(parts[0]);

  const givenNames = parts.slice(0, -1).map(capitalizeTurkishWord).join(' ');
  const surname = parts[parts.length - 1];
  const surnameInitial = surname[0].toLocaleUpperCase('tr-TR');
  const maskLength = Math.min(Math.max(surname.length - 1, 3), 6);

  return `${givenNames} ${surnameInitial}${'*'.repeat(maskLength)}`;
}

// ---------------------------------------------------------------------------
// Public Donations ("Sizin Sayenizde")
// ---------------------------------------------------------------------------

export async function fetchPublicDonations(): Promise<{
  data: PublicDonationRow[];
  error: string | null;
}> {
  if (!supabase) {
    return {
      data: [],
      error: 'Canlı katkı akışı bağlantısı şu anda yapılandırılmamış. Lütfen kısa süre sonra tekrar deneyin.',
    };
  }

  try {
    const { data, error } = await supabase
      .from('donations')
      .select('id, masked_name, location, donation_type, detail, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return {
        data: [],
        error: 'Katkı listesi şu anda yüklenemedi. Lütfen birkaç saniye sonra yeniden deneyin.',
      };
    }

    return {
      data: (data as PublicDonationRow[]) ?? [],
      error: null,
    };
  } catch {
    return {
      data: [],
      error: 'Sunucuya bağlanırken bir sorun oluştu. İnternet bağlantınızı kontrol edip tekrar deneyin.',
    };
  }
}

export async function insertPublicDonation(input: NewPublicDonationInput): Promise<void> {
  if (!supabase) return;

  try {
    const payload = {
      masked_name: maskDonorNameForFeed(input.fullName),
      location: input.location.trim() || 'Türkiye',
      donation_type: input.donationType,
      detail: input.detail.trim(),
    };

    const { error } = await supabase.from('donations').insert([payload]);
    if (error) {
      console.error('[supabase] donations insert error:', error.message);
    }
  } catch (err) {
    console.error('[supabase] donations insert failed:', err);
  }
}

// ---------------------------------------------------------------------------
// Live Requests & Tracking RPC (`requests` table + `get_request_status`)
// ---------------------------------------------------------------------------

export async function insertTrackingRequest(input: NewTrackingRequestInput): Promise<void> {
  if (!supabase) return;

  try {
    const payload = {
      tracking_code: input.trackingCode.trim().toUpperCase(),
      requester_name: input.requesterName.trim(),
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      location: input.location.trim() || 'Türkiye',
      request_type: input.requestType.trim(),
      detail: input.detail.trim(),
      extra_info: input.extraInfo ?? null,
      status: input.status ?? 'İnceleniyor',
    };

    const { error } = await supabase.from('requests').insert([payload]);
    if (error) {
      console.error('[supabase] requests insert error:', error.message);
    }
  } catch (err) {
    console.error('[supabase] requests insert failed:', err);
  }
}

export async function fetchRequestStatusByCode(code: string): Promise<{
  data: SupabaseRequestRow | null;
  error: string | null;
}> {
  const normalized = code.trim().toUpperCase();
  if (!normalized || !supabase) {
    return { data: null, error: null };
  }

  try {
    const { data, error } = await supabase.rpc('get_request_status', {
      p_code: normalized,
    });

    if (error) {
      console.error('[supabase] get_request_status rpc error:', error.message);
      return {
        data: null,
        error: 'Canlı sorgulama sırasında bir bağlantı hatası oluştu.',
      };
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row !== 'object') {
      return { data: null, error: null };
    }

    const typed = row as Partial<SupabaseRequestRow>;
    if (!typed.tracking_code && !typed.status) {
      return { data: null, error: null };
    }

    return {
      data: {
        id: typed.id,
        tracking_code: typed.tracking_code || normalized,
        requester_name: typed.requester_name ?? null,
        location: typed.location ?? null,
        request_type: typed.request_type ?? null,
        detail: typed.detail ?? null,
        extra_info: typed.extra_info ?? null,
        status: typed.status || 'İnceleniyor',
        created_at: typed.created_at ?? null,
      },
      error: null,
    };
  } catch (err) {
    console.error('[supabase] get_request_status rpc failed:', err);
    return {
      data: null,
      error: 'Canlı sorgulama sırasında bir bağlantı hatası oluştu.',
    };
  }
}

export function isCashDonationRequest(requestType?: string | null, trackingCode?: string | null): boolean {
  const normalizedType = (requestType ?? '').toLocaleLowerCase('tr-TR');
  const normalizedCode = (trackingCode ?? '').trim().toUpperCase();
  return (
    normalizedType.includes('nakdi') ||
    normalizedType.includes('para') ||
    normalizedType.includes('nakit') ||
    normalizedCode.startsWith('IYI-PAR-') ||
    normalizedCode.startsWith('IYI-ONL-')
  );
}

/**
 * Masks full name for receipts: "Ayşe Yılmaz" -> "A*** Y****"
 */
export function maskPersonNameForReceipt(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return '';
  if (trimmed.includes('*')) return trimmed;
  const parts = trimmed.split(/\s+/).filter(Boolean);
  return parts
    .map((part) => {
      if (part.length <= 1) return `${part.toLocaleUpperCase('tr-TR')}***`;
      return `${part[0].toLocaleUpperCase('tr-TR')}${'*'.repeat(Math.min(part.length - 1, 4))}`;
    })
    .join(' ');
}

/**
 * Masks IBAN for receipts: "TR33 0006 1005 1978 6457 8445 21" -> "TR** **** **** 4521"
 */
export function maskIbanForReceipt(iban: string): string {
  const trimmed = iban.trim();
  if (!trimmed) return '';
  if (trimmed.includes('*')) return trimmed;
  const compact = trimmed.replace(/\s+/g, '').toUpperCase();
  if (compact.length < 6) return compact;
  const prefix = compact.slice(0, 2);
  const last4 = compact.slice(-4);
  return `${prefix}** **** **** ${last4}`;
}

export function parseExtraInfoObject(
  extraInfo?: Record<string, unknown> | string | null,
): Record<string, unknown> {
  if (!extraInfo) return {};
  if (typeof extraInfo === 'string') {
    try {
      const parsed = JSON.parse(extraInfo);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return typeof extraInfo === 'object' && !Array.isArray(extraInfo) ? { ...extraInfo } : {};
}

export function extractRecipientInfoFromExtra(
  extraInfo?: Record<string, unknown> | string | null,
): { recipientName: string; recipientIban: string } {
  const obj = parseExtraInfoObject(extraInfo);
  const recipientName = typeof obj.recipient_name === 'string' ? obj.recipient_name.trim() : '';
  const recipientIban = typeof obj.recipient_iban === 'string' ? obj.recipient_iban.trim() : '';
  return { recipientName, recipientIban };
}

export function isDeviceDonationRequest(requestType?: string | null, trackingCode?: string | null): boolean {
  const normalizedType = (requestType ?? '').toLocaleLowerCase('tr-TR');
  const normalizedCode = (trackingCode ?? '').trim().toUpperCase();
  return normalizedType.includes('cihaz bağış') || normalizedCode.startsWith('IYI-CIZ-');
}

export function extractCargoTrackingNoFromExtra(
  extraInfo?: Record<string, unknown> | string | null,
): string {
  const obj = parseExtraInfoObject(extraInfo);
  const raw =
    typeof obj.cargoTrackingNo === 'string'
      ? obj.cargoTrackingNo.trim()
      : typeof obj.cargo_tracking_no === 'string'
        ? obj.cargo_tracking_no.trim()
        : '';
  if (!raw || raw.toLocaleLowerCase('tr-TR') === 'bekleniyor') return '';
  return raw;
}

// ---------------------------------------------------------------------------
// Contact Messages (`messages` table)
// ---------------------------------------------------------------------------

export async function insertContactMessage(input: NewContactMessageInput): Promise<{
  ok: boolean;
  error: string | null;
}> {
  if (!supabase) {
    return { ok: true, error: null };
  }

  try {
    const { error } = await supabase.from('messages').insert([
      {
        sender_name: input.sender_name.trim(),
        sender_email: input.sender_email.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
      },
    ]);

    if (error) {
      console.error('[supabase] messages insert error:', error.message);
      return {
        ok: false,
        error: 'Mesajınız gönderilirken bir sorun oluştu. Lütfen birkaç saniye sonra tekrar deneyin.',
      };
    }

    return { ok: true, error: null };
  } catch (err) {
    console.error('[supabase] messages insert failed:', err);
    return {
      ok: false,
      error: 'Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.',
    };
  }
}

// ---------------------------------------------------------------------------
// Admin Panel Helpers (requires authenticated Supabase session)
// ---------------------------------------------------------------------------

export async function adminFetchRequests(): Promise<{
  data: SupabaseRequestRow[];
  error: string | null;
}> {
  if (!supabase) {
    return { data: [], error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return { data: [], error: `Talepler yüklenemedi: ${error.message}` };
  }
  return { data: (data as SupabaseRequestRow[]) ?? [], error: null };
}

export async function adminUpdateRequestStatus(
  id: string | number,
  status: RequestStatus,
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('requests')
    .update({ status })
    .eq('id', id)
    .select('id');

  if (error) {
    return { ok: false, error: `Durum güncellenemedi: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: 'Durum veritabanında güncellenemedi. Supabase requests tablosunda UPDATE RLS politikasını kontrol edin.',
    };
  }
  return { ok: true, error: null };
}

export async function adminUpdateRequestExtraInfo(
  id: string | number,
  extraInfo: Record<string, unknown>,
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('requests')
    .update({ extra_info: extraInfo })
    .eq('id', id)
    .select('id');

  if (error) {
    return { ok: false, error: `Alıcı bilgileri güncellenemedi: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: 'Alıcı bilgileri veritabanında güncellenemedi. Supabase requests tablosunda UPDATE RLS politikasını kontrol edin.',
    };
  }
  return { ok: true, error: null };
}

export async function adminDeleteRequest(
  id: string | number,
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('requests')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    return { ok: false, error: `Talep kaydı silinemedi: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: 'Kayıt veritabanından silinemedi. Supabase requests tablosunda authenticated rolü için DELETE yetkisi / RLS politikası eksik olabilir.',
    };
  }
  return { ok: true, error: null };
}

export async function adminDeleteDonation(
  id: string | number,
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('donations')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    return { ok: false, error: `Kayıt silinemedi: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: 'Kayıt veritabanından silinemedi. Supabase donations tablosunda authenticated rolü için DELETE yetkisi / RLS politikası eksik olabilir.',
    };
  }
  return { ok: true, error: null };
}

export async function adminFetchMessages(): Promise<{
  data: SupabaseMessageRow[];
  error: string | null;
}> {
  if (!supabase) {
    return { data: [], error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return { data: [], error: `Mesajlar yüklenemedi: ${error.message}` };
  }
  return { data: (data as SupabaseMessageRow[]) ?? [], error: null };
}

export async function adminSetMessageRead(
  id: string | number,
  isRead: boolean,
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('messages')
    .update({ is_read: isRead })
    .eq('id', id)
    .select('id');

  if (error) {
    return { ok: false, error: `Okundu durumu güncellenemedi: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: 'Mesaj durumu güncellenemedi. Supabase messages tablosunda UPDATE RLS politikasını kontrol edin.',
    };
  }
  return { ok: true, error: null };
}

export async function adminDeleteMessage(
  id: string | number,
): Promise<{ ok: boolean; error: string | null }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase bağlantısı yapılandırılmamış.' };
  }
  const { data, error } = await supabase
    .from('messages')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    return { ok: false, error: `Mesaj silinemedi: ${error.message}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error: 'Mesaj veritabanından silinemedi. Supabase messages tablosunda authenticated rolü için DELETE RLS politikasını kontrol edin.',
    };
  }
  return { ok: true, error: null };
}
