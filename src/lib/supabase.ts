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

export async function fetchPublicDonations(): Promise<{
  data: PublicDonationRow[];
  error: string | null;
  errorDetail: string | null;
}> {
  if (!supabase) {
    const missing = [
      !supabaseUrl ? 'VITE_SUPABASE_URL' : null,
      !supabaseAnonKey ? 'VITE_SUPABASE_ANON_KEY' : null,
    ].filter(Boolean);
    return {
      data: [],
      error: 'Canlı katkı akışı bağlantısı şu anda yapılandırılmamış. Lütfen kısa süre sonra tekrar deneyin.',
      errorDetail: `Supabase istemcisi başlatılamadı (eksik ortam değişkeni: ${missing.join(', ')}).`,
    };
  }

  try {
    const { data, error } = await supabase
      .from('donations')
      .select('id, masked_name, location, donation_type, detail, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      const detailParts = [
        error.code ? `[${error.code}]` : null,
        error.message,
        error.details ? `— ${error.details}` : null,
        error.hint ? `(${error.hint})` : null,
      ].filter(Boolean);
      return {
        data: [],
        error: 'Katkı listesi şu anda yüklenemedi. Lütfen birkaç saniye sonra yeniden deneyin.',
        errorDetail: detailParts.join(' '),
      };
    }

    return {
      data: (data as PublicDonationRow[]) ?? [],
      error: null,
      errorDetail: null,
    };
  } catch (err) {
    return {
      data: [],
      error: 'Sunucuya bağlanırken bir sorun oluştu. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      errorDetail: err instanceof Error ? err.message : String(err),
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
