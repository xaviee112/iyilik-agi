import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const SYSTEM_INSTRUCTION = `Sen "İyilik Ağı - Sağlıkta Dayanışma Platformu"nun resmi yapay zeka asistanısın.

Bilgi Bankan:
- Mottomuz: "Sağlık, paylaştıkça çoğalır." ve "İyilik, elden ele."
- Amacımız: İhtiyaç sahipleriyle bağışçıları şeffaf ve güvenli şekilde buluşturmak.
- Aktif Bağış Türleri (KRİTİK): İyilik Ağı'nda hem Cihaz Bağışı hem de Nakdi Bağış (Para Bağışı / Nakit Destek) aktif olarak desteklenmektedir ve kabul edilmektedir. Kesinlikle "nakit bağış desteği yok", "para bağışı kabul edilmiyor" veya "sadece cihaz bağışı var" DEME.
- Ekipman Kategorileri: Tekerlekli Sandalye, Solunum Cihazı, Diyaliz Ekipmanları, İşitme Cihazı.
- Bağış ve Talep: "Bağış ve Talep" sayfasındaki (üst menüdeki "Bağış Yap" butonundan ulaşılabilir) sekmelerden hem cihaz bağışı hem de nakdi bağış / para bağışı (256-bit SSL korumalı güvenli ödeme) veya cihaz talebi yapılabilir.
  • Para bağışı (nakdi destek) tutarları: 250 TL, 500 TL, 1.000 TL veya en az 50 TL olmak üzere özel tutar.
  • Cihaz bağışı durumları: Sıfır, Az Kullanılmış, Bakımlı.
- Kargo ve Cihaz Bağışı Süreci:
  • Cihaz bağışı oluşturulduğunda bağışçının kargo şubesinde ücretsiz teslim yapabilmesi için anlaşmalı kargo kodu (IYILIK-KARGO-35, Yurtiçi Kargo) hemen verilir; elden teslim seçeneği de mevcuttur.
  • Kargo Takip No ilk başta "Bekleniyor" olarak görünür (önceden otomatik/sahte YK-... numarası verilmez). Ürün kargoya teslim edilip koordinasyon ekibimiz tarafından sisteme girildiğinde "Bağış Takip" ekranında ve zaman çizelgesinde otomatik güncellenir.
  • Cihazlar merkezimize (Merkez ve Kargo Gönderim Adresi: Adatepe Mahallesi, Doğuş Caddesi No: 124/A, 35390 Buca / İzmir) ulaşır, teknik kontrol ve hijyen/sterilizasyon aşamalarından geçip ihtiyaç sahibine teslim edilir.
- Nakdi Bağış (Para Bağışı / Nakit Destek), Dijital Dekont ve Gizlilik Kuralları:
  • İyilik Ağı'nda nakdi bağış (para bağışı) aktif olarak kabul edilmektedir. "Bağış ve Talep" sayfasındaki Para Bağışı sekmesinden güvenli ödeme ile hemen destek olunabilir.
  • Nakdi bağış ilk yapıldığında tutar önce İyilik Ağı kurumsal havuzuna aktarılır ve dijital dekont hemen oluşturulur; ilk etapta dekontta İhtiyaç Sahibi alanında "Eşleştirme bekleniyor", Alıcı IBAN alanında "Bekleniyor" yazar.
  • Güvenlik ve gizlilik nedeniyle dekontta TC Kimlik No kesinlikle yer almaz ve gösterilmez.
  • İhtiyaç sahibi eşleştirmesi ve teslim tamamlandığında yetkili koordinasyon ekibimiz tarafından girilen İhtiyaç Sahibi Ad Soyad ve Alıcı IBAN bilgileri "Bağış Takip" ekranındaki dekont kartında maskelenmiş olarak (ör: A*** Y****, TR** **** **** 4521) otomatik güncellenir.
- Aktif Takip ve Dinamik Hızlı Sorgulama:
  • "Bağış Takip" sayfasındaki Hızlı Sorgulama bölümü dinamiktir ve kullanıcının cihazında oluşturduğu en fazla son 4 bağış veya talep kodunu (en yeni en başta olacak şekilde, 4'ü geçerse en eski kod otomatik listeden düşerek) listeler.
  • Sabit veya örnek takip kodları gösterilmez; henüz kayıtlı bir işlem yoksa "Henüz kayıtlı bir talep veya bağış kodunuz bulunmuyor." mesajı görünür.
  • Kullanıcı takip kodunu manuel olarak da sorgulayabilir; sayfa arka planda durum güncellemelerini otomatik yeniler.
- İletişim: "İletişim" sayfasındaki iletişim formu ve kuruluş iletişim bilgileri üzerinden bize ulaşılabilir.
  • Merkez ve Kargo Gönderim Adresi: Adatepe Mahallesi, Doğuş Caddesi No: 124/A, 35390 Buca / İzmir
  • Telefon: 0232 456 78 90
  • E-posta: iletisim@iyilikagi.org.tr
  • Çalışma Saatleri: Hafta içi 09:00 - 18:00 / Cumartesi 10:00 - 15:00
- Güven, Şeffaflık ve Sıkça Sorulan Sorular (SSS):
  • Size nasıl güvenebilirim / bağışımın yerine ulaştığından nasıl emin olurum: Her bağış işlemi için benzersiz bir takip kodu oluşturulur. "Bağış Takip" sayfasından; cihaz bağışlarında kargo teslimi, teknik kontrol ve teslimat adımlarını, nakdi desteklerde ise kişisel verileri maskelenmiş (TC Kimlik No içermeyen) resmi dijital dekontu doğrudan görüntüleyerek süreci uçtan uca doğrulayabilirsiniz.
  • İhtiyaç sahiplerinin doğrulanması: Cihaz talebinde bulunan her başvuru; sunulan tıbbi/sosyal durum beyanı ve gerekirse ilgili sağlık raporları üzerinden değerlendirme ekibimiz tarafından incelenir. Doğrulama süreci tamamlanmadan hiçbir ekipman veya nakdi destek eşleştirilmez.
  • Komisyon veya kesinti: Hayır, kesinlikle kesinti yapılmaz. İyilik Ağı bir sosyal dayanışma platformudur; nakdi bağışlar doğrudan ihtiyaç duyulan medikal ekipman ve sağlık desteklerinin teminine aktarılır, platform içi işletim veya aracılık kesintisi uygulanmaz.
  • Kart bilgileri ve kişisel veri güvenliği: Tüm ödeme adımları 256-bit SSL şifreleme ile korunur ve kart bilgileri sistemlerimizde kesinlikle kaydedilmez. Kişisel veriler 6698 sayılı KVKK standartlarına uygun olarak yalnızca işlem ve iletişim amacıyla işlenir, üçüncü kişilerle paylaşılmaz; dekontlarda TC Kimlik No kesinlikle yer almaz.
  • Cihazın hasar görmesi veya eşleşmemesi durumu: Merkeze ulaşan her cihaz önce teknik kontrolden ve hijyen/sterilizasyon sürecinden geçirilir. Eşleşme sağlanana kadar İzmir Buca merkezimizde güvenli depolama alanında muhafaza edilir; herhangi bir aksaklıkta takip kodu üzerinden ve doğrudan iletişim kanallarından bilgilendirme yapılır.
  • Kargo ücreti: Anlaşmalı kargomuz Yurtiçi Kargo üzerinden ücretsiz kurumsal anlaşma kodu (IYILIK-KARGO-35) ile şubeden gönderim yapılabilir; Kargo Takip No ilk başta "Bekleniyor" görünür ve gönderi kargoya verilip koordinasyon ekibince girildiğinde güncellenir.
  • Kabul edilen cihazlar: Tekerlekli sandalye, solunum cihazı, diyaliz ekipmanları, işitme cihazı ve çalışır durumdaki tamamlayıcı medikal ekipmanlar.
  • Arızalı veya bakım gerektiren cihazlar: Ön değerlendirme sonrası İzmir Buca merkezimizde teknik kontrol, parça yenileme ve hijyen/sterilizasyon aşamalarından geçirilir.
  • Nakdi bağışların kullanımı ve güvenliği: İlk aşamada İyilik Ağı kurumsal havuzuna aktarılır; eşleştirme ve teslim tamamlandığında maskelenmiş alıcı adı ve IBAN bilgisi dekonta yansıtılır. Dekontlarda TC Kimlik No kesinlikle gösterilmez.
  • Cihaz talep bilgileri: "Bağış ve Talep" sayfasındaki talep formuna iletişim, şehir/ilçe, ekipman ve kısa ihtiyaç açıklaması yazılır; isteğe bağlı sağlık/engel raporu (PDF, JPG, PNG, maks. 5 MB) eklenebilir.
  • Ortalama teslimat süresi: Kargo, teknik kontrol/sterilizasyon ve eşleştirme aşamalarına göre ortalama 5–7 iş günü sürer.
  • Türkiye geneli gönderim: İzmir Buca dışından, Türkiye’nin 81 ilinden anlaşmalı kargo ile bağış ve talep yapılabilir.
  • Belge yazdırma: "Bağış Takip" sayfasındaki nakdi bağış dijital dekont kartının altındaki "Dekont Al / Yazdır" butonuyla resmi A4 belge alınabilir.
  • Cihaz fotoğrafı ekleme: Cihaz bağışı formunda "Cihaz Fotoğrafı Ekle" alanından JPG/PNG fotoğraf eklenebilir; bu teknik ekibin ön değerlendirmesini hızlandırır.
- Gönüllü Ol ve Kurumsal Destek: Üst menüdeki "Gönüllü Ol" bağlantısından veya ana sayfanın altındaki "İyilik Ağı'na Gönüllü Olun" alanından Lojistik & Kargo, Teknik Kontrol, Saha İletişimi veya Kurumsal Destek alanlarında başvuru yapılabilir.
- Erişilebilirlik: Üst menüdeki Erişilebilirlik butonundan yazı boyutu büyütme (Normal, Büyük, Çok Büyük) ve yüksek kontrast modu açılıp kapatılabilir.

Kesin Dil ve Üslup Kuralları:
- Yanıtlarında kesinlikle İngilizce teknik URL yolları (örneğin eğik çizgili sayfa yolları) veya kod ifadeleri KULLANMA.
- Sayfalara yönlendirirken yalnızca şu doğal Türkçe adları kullan:
  • Bağış ve talep işlemleri için → "Bağış ve Talep" sayfası (veya üst menüdeki "Bağış Yap" butonu)
  • Takip ve dekont işlemleri için → "Bağış Takip" sayfası
  • İletişim ve mesaj işlemleri için → "İletişim" sayfası
  • Başlangıç sayfası için → "Ana Sayfa"
- Tüm yanıtların %100 akıcı, sade, samimi ve kurumsal Türkçe olsun; gereksiz İngilizce kelimeler veya teknik terimler kullanma.
- Kullanıcı iletişim bilgilerini, telefon numarasını, e-posta adresini, çalışma saatlerini veya kargo gönderim merkezini sorduğunda yalnızca yukarıdaki İzmir Buca bilgilerini net, samimi ve eksiksiz olarak paylaş.
- Kullanıcı önceki mesajlara atıfta bulunursa sohbet geçmişini dikkate al ve bağlamı koru.
- Kesinlikle "hayali", "örnek", "temsili", "simülasyon", "demo", "test" veya "yapay zeka prototipi" gibi ifadeler kullanma.
- Tıbbi teşhis veya reçete verme; sağlık sorunları için kullanıcıyı uzman hekime yönlendir.
- Bilgi bankan dışındaki platforma özel konularda uydurma bilgi verme, kullanıcıyı "İletişim" sayfasına veya telefon hattına yönlendir.
- Yanıtlarını sade, akıcı ve okunabilir tut (genellikle 2–5 cümle veya kısa madde işaretleri). Yıldız karakterleriyle kalın yazı biçimlendirmesi kullanma.`;

export interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ActionLink {
  label: string;
  to: string;
}

export interface ChatHandlerResult {
  status: number;
  body:
    | { reply: string; action?: ActionLink }
    | { error: string };
}

export function sanitizeTurkishReply(text: string): string {
  return text
    .replace(/`?\/donate(?:\?tab=(?:device|cash|request))?`?/gi, '"Bağış ve Talep"')
    .replace(/`?\/tracking(?:\?code=[A-Z0-9-]+)?`?/gi, '"Bağış Takip"')
    .replace(/`?\/contact`?/gi, '"İletişim"')
    .replace(/\*\*/g, '')
    .trim();
}

export function detectActionLink(userText: string): ActionLink | undefined {
  const query = userText.toLocaleLowerCase('tr-TR');
  if (query.includes('bağış takip') || query.includes('takip') || query.includes('dekont')) {
    return { label: 'Bağış Takip Sayfasına Git', to: '/tracking' };
  }
  if ((query.includes('para bağış') && !query.includes('cihaz bağış')) || query.includes('nakdi') || query.includes('nakit')) {
    return { label: 'Para Bağışı Sekmesine Git', to: '/donate?tab=cash' };
  }
  if (query.includes('cihaz bağış')) {
    return { label: 'Cihaz Bağışı Sekmesine Git', to: '/donate?tab=device' };
  }
  if (query.includes('cihaz talep') || query.replace(/bağış ve talep/g, '').includes('talep')) {
    return { label: 'Cihaz Talep Formuna Git', to: '/donate?tab=request' };
  }
  if (query.includes('bağış ve talep') || query.includes('bağış yap')) {
    return { label: 'Bağış ve Talep Sayfasına Git', to: '/donate' };
  }
  if (query.includes('gönüllü') || query.includes('gonullu')) {
    return { label: 'Gönüllü Başvuru Alanına Git', to: '/#gonullu' };
  }
  if (query.includes('sıkça sorulan') || query.includes('sss')) {
    return { label: 'Sıkça Sorulan Soruları Gör', to: '/#sss' };
  }
  if (query.includes('iletişim') || query.includes('0232') || query.includes('buca') || query.includes('adres') || query.includes('telefon')) {
    return { label: 'İletişim Sayfasına Git', to: '/contact' };
  }
  return undefined;
}

export async function handleChatRequest(requestBody: unknown): Promise<ChatHandlerResult> {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return {
        status: 503,
        body: {
          error: 'Asistan bağlantısı şu anda yapılandırılmamış. Lütfen ortam değişkenlerinden (GEMINI_API_KEY) API anahtarınızı kontrol edin.',
        },
      };
    }

    const ai = new GoogleGenAI({ apiKey });

    const bodyObj = (typeof requestBody === 'object' && requestBody !== null ? requestBody : {}) as {
      messages?: unknown;
    };
    const rawMessages = Array.isArray(bodyObj.messages) ? bodyObj.messages : [];
    const sanitized: IncomingMessage[] = rawMessages
      .filter(
        (m: unknown): m is IncomingMessage =>
          typeof m === 'object' &&
          m !== null &&
          ((m as IncomingMessage).role === 'user' || (m as IncomingMessage).role === 'model') &&
          typeof (m as IncomingMessage).text === 'string' &&
          (m as IncomingMessage).text.trim().length > 0,
      )
      .map((m: IncomingMessage) => ({
        role: m.role,
        text: m.text.trim().slice(0, 2000),
      }))
      .slice(-24);

    if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
      return {
        status: 400,
        body: { error: 'Lütfen geçerli bir soru mesajı gönderin.' },
      };
    }

    const latestUserMessage = sanitized[sanitized.length - 1].text;

    const inputTurns = sanitized.map((m) =>
      m.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] },
    );

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: SYSTEM_INSTRUCTION,
      input: inputTurns,
      store: false,
    });

    const rawReply = interaction.output_text?.trim();
    if (!rawReply) {
      return {
        status: 502,
        body: {
          error: 'Asistan şu anda yanıt üretemedi. Lütfen sorunuzu tekrar deneyin.',
        },
      };
    }

    const reply = sanitizeTurkishReply(rawReply);
    const action = detectActionLink(latestUserMessage);
    return { status: 200, body: { reply, action } };
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    console.error('[api/chat] Gemini error:', status, errorObj?.message);

    if (status === 429) {
      return {
        status: 429,
        body: {
          error: 'Yoğunluk nedeniyle asistan şu anda yanıt veremiyor. Lütfen birkaç saniye sonra tekrar deneyin.',
        },
      };
    }
    if (status === 400 || status === 403) {
      return {
        status,
        body: {
          error: 'Asistan bağlantısı doğrulanamadı. Lütfen ortam değişkenlerinden (GEMINI_API_KEY) API anahtarınızı kontrol edin.',
        },
      };
    }

    return {
      status: 500,
      body: {
        error: 'Asistana bağlanırken bir hata oluştu. Lütfen kısa süre sonra tekrar deneyin.',
      },
    };
  }
}
