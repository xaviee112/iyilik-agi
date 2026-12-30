export type EquipmentCategoryId = 'wheelchair' | 'respiratory' | 'dialysis' | 'hearing_aid';

export interface EquipmentCategory {
  id: EquipmentCategoryId;
  index: string;
  name: string;
  shortDesc: string;
  details: string;
  image: string;
  exampleItems: string[];
  deliveredCount: number;
}

export const HERO_IMAGE = '/src/assets/images/hero_caregiving_1798016253929.jpg';
export const ABOUT_IMAGE = '/src/assets/images/about_wheelchair_team_1798016253442.jpg';

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  {
    id: 'wheelchair',
    index: '01',
    name: 'Tekerlekli Sandalye',
    shortDesc: 'Günlük yaşamda hareket özgürlüğü sağlayan manuel, hafif ve akülü tekerlekli sandalyeler.',
    details: 'Tüm sandalyeler fren, tekerlek ve denge kontrollerinden geçirilerek hijyenik şekilde ihtiyaç sahiplerine ulaştırılır.',
    image: '/src/assets/images/cat_wheelchair_1798016254532.jpg',
    exampleItems: ['Manuel katlanabilir', 'Hafif alüminyum', 'Akülü tekerlekli sandalye'],
    deliveredCount: 412,
  },
  {
    id: 'respiratory',
    index: '02',
    name: 'Solunum Cihazı',
    shortDesc: 'Evde bakım sürecinde hayati destek sunan oksijen konsantratörleri, CPAP/BPAP ve nebülizatörler.',
    details: 'Biyomedikal ekiplerce basınç, filtre ve akış kalibrasyonu doğrulanmış, sterilize edilmiş cihazlar teslim edilir.',
    image: '/src/assets/images/cat_respiratory_1798016255317.jpg',
    exampleItems: ['Oksijen konsantratörü', 'CPAP / BPAP cihazı', 'Nebülizatör'],
    deliveredCount: 308,
  },
  {
    id: 'dialysis',
    index: '03',
    name: 'Diyaliz Ekipmanları',
    shortDesc: 'Böbrek hastalarının tedavi süreçlerini kolaylaştıran evde diyaliz cihazları ve steril sarf malzemeleri.',
    details: 'Kapalı ambalajlı sarf setleri ve onaylı takip üniteleri, soğuk zincir ve hijyen standartlarına uygun olarak sevk edilir.',
    image: '/src/assets/images/cat_dialysis_1798016254741.jpg',
    exampleItems: ['Ev tipi diyaliz ünitesi', 'Steril sarf setleri', 'Tansiyon ve izlem kiti'],
    deliveredCount: 215,
  },
  {
    id: 'hearing_aid',
    index: '04',
    name: 'İşitme Cihazı',
    shortDesc: 'İletişimi ve sosyal hayata katılımı güçlendiren dijital kulak arkası ve şarjlı işitme cihazları.',
    details: 'Odyoloji kontrolü sonrası temizliği yapılan cihazlar, kulak ucu ve pil/şarj setiyle birlikte teslim edilir.',
    image: '/src/assets/images/cat_hearing_aid_1798016255740.jpg',
    exampleItems: ['Kulak arkası dijital', 'Şarj edilebilir çift set', 'FM yardımcı sistemler'],
    deliveredCount: 289,
  },
];

export const PLATFORM_STATS = [
  {
    value: '%100',
    label: 'Şeffaf ve Doğrulanmış Süreç',
  },
  {
    value: '1.200+',
    label: 'Medikal Ekipman Desteği',
  },
  {
    value: '7/24',
    label: 'Kesintisiz Gönüllü İletişimi',
  },
];

export const CONTACT_INFO = {
  organizationName: 'İyilik Ağı Sağlıkta Dayanışma Platformu',
  address: 'Adatepe Mahallesi, Doğuş Caddesi No: 124/A, 35390 Buca / İzmir',
  cargoAddress: 'Adatepe Mahallesi, Doğuş Caddesi No: 124/A, 35390 Buca / İzmir',
  cargoCode: 'IYILIK-KARGO-35',
  cargoPartner: 'Yurtiçi Kargo / MNG Kargo (Ücretsiz Kurumsal Anlaşma)',
  phone: '0232 456 78 90',
  email: 'iletisim@iyilikagi.org.tr',
  hours: 'Hafta içi 09:00 - 18:00 / Cumartesi 10:00 - 15:00',
  emergencyLine: 'Gönüllü İletişim Hattı: 7/24 Kesintisiz',
};

export const TURKISH_CITIES = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya',
  'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik',
  'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul',
  'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kırıkkale',
  'Kırklareli', 'Kırşehir', 'Kilis', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
  'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye',
  'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Şanlıurfa', 'Şırnak',
  'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak',
];

export interface TrackingStep {
  title: string;
  description: string;
  date: string;
  completed: boolean;
  current?: boolean;
  meta?: string;
}

export interface KvkkReceipt {
  receiptNumber: string;
  transactionDate: string;
  donorMasked: string;
  recipientMasked: string;
  maskedIban: string;
  amount: number;
  purpose: string;
  bankName: string;
  verificationCode: string;
}

export interface CashDonationRecord {
  type: 'cash';
  code: string;
  amount: number;
  createdAt: string;
  donorName: string;
  categoryLabel: string;
  statusLabel: string;
  steps: TrackingStep[];
  receipt: KvkkReceipt;
}

export interface DeviceDonationRecord {
  type: 'device';
  code: string;
  categoryId: EquipmentCategoryId;
  categoryName: string;
  condition: string;
  deliveryMethod: string;
  carrierName: string;
  cargoTrackingNo: string;
  donorCity: string;
  recipientCity: string;
  createdAt: string;
  description: string;
  statusLabel: string;
  steps: TrackingStep[];
}

export interface RequestTrackingRecord {
  type: 'request';
  code: string;
  applicantMasked: string;
  categoryId: EquipmentCategoryId;
  categoryName: string;
  urgency: 'Normal' | 'Öncelikli' | 'Acil';
  city: string;
  district: string;
  createdAt: string;
  description: string;
  reportFileName?: string;
  statusLabel: string;
  statusStage: 'Alındı' | 'İnceleniyor' | 'Onaylandı' | 'Teslimat Planlandı';
  steps: TrackingStep[];
}

export type TrackingRecord = CashDonationRecord | DeviceDonationRecord | RequestTrackingRecord;

export interface EquipmentRequestRecord {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  categoryId: EquipmentCategoryId;
  urgency: 'Normal' | 'Öncelikli' | 'Acil';
  description: string;
  reportFileName?: string;
  createdAt: string;
}

export const INITIAL_TRACKING_RECORDS: TrackingRecord[] = [
  {
    type: 'cash',
    code: 'IYI-PAR-2026-109',
    amount: 1000,
    createdAt: '14 Şubat 2026, 10:24',
    donorName: 'M*** K****',
    categoryLabel: 'Solunum Cihazı Filtre ve Bakım Desteği',
    statusLabel: 'İşlem Onaylandı · Dekont Hazır',
    steps: [
      {
        title: '1. Bağış Alındı ve Onaylandı',
        description: 'Nakdi destek tutarı güvenli ödeme altyapısı ile platform havuz hesabına aktarıldı ve doğrulandı.',
        date: '14 Şubat 2026 · 10:24',
        completed: true,
        meta: 'Ref: IYI-ONL-908412',
      },
      {
        title: '2. İhtiyaç Sahibi Eşleştirildi',
        description: 'Sosyal inceleme ve sağlık raporu doğrulanan başvuru sahibi ile bağışınız şeffaf biçimde eşleştirildi.',
        date: '15 Şubat 2026 · 14:10',
        completed: true,
        meta: 'İl: İzmir / Karşıyaka',
      },
      {
        title: '3. Tıbbi Ekipman / Yardım Ödemesi Yapıldı',
        description: 'Onaylı medikal tedarikçi faturası karşılığında ekipman alım ve bakım ödemesi gerçekleştirildi.',
        date: '16 Şubat 2026 · 09:42',
        completed: true,
        meta: 'Dekont No: DKT-2026-44109',
      },
      {
        title: '4. Dijital Dekont Oluşturuldu',
        description: 'Doğrulanabilir dijital onay dekontunuz hazırlandı.',
        date: '16 Şubat 2026 · 10:05',
        completed: true,
        current: true,
      },
    ],
    receipt: {
      receiptNumber: 'DKT-2026-44109',
      transactionDate: '16 Şubat 2026 · 09:42',
      donorMasked: 'M*** K****',
      recipientMasked: 'A*** Y****',
      maskedIban: 'TR** **** **** 4521',
      amount: 1000,
      purpose: 'Solunum cihazı bakım kiti ve tıbbi sarf desteği',
      bankName: 'Türkiye İş Bankası · Doğrulanmış Transfer',
      verificationCode: 'IYI-ONAY-8941-2026',
    },
  },
  {
    type: 'device',
    code: 'IYI-CIZ-2026-842',
    categoryId: 'wheelchair',
    categoryName: 'Tekerlekli Sandalye',
    condition: 'Az Kullanılmış',
    deliveryMethod: 'Anlaşmalı Kargo ile Gönderim',
    carrierName: 'Yurtiçi Kargo',
    cargoTrackingNo: 'YK-4829104431',
    donorCity: 'Ankara',
    recipientCity: 'Konya',
    createdAt: '10 Şubat 2026, 11:15',
    description: 'Katlanabilir hafif alüminyum manuel tekerlekli sandalye, emniyet kemeri ve ayaklıkları eksiksiz.',
    statusLabel: 'Teslim Edildi ve Doğrulandı',
    steps: [
      {
        title: '1. Bağışçıdan Kargoya Verildi',
        description: 'Ekipman koruyucu ambalajla ücretsiz anlaşma kodu kullanılarak kargoya teslim edildi.',
        date: '10 Şubat 2026 · 15:40',
        completed: true,
        meta: 'Yurtiçi Kargo · Takip No: YK-4829104431',
      },
      {
        title: '2. İyilik Ağı Merkezine / Site Yöneticilerine Ulaştı',
        description: 'Gönderi İzmir Buca Merkezimiz (Adatepe Mahallesi, Doğuş Caddesi No: 124/A) tarafından teslim alınarak kayıt altına alındı.',
        date: '12 Şubat 2026 · 09:18',
        completed: true,
        meta: 'Merkez Depo Kayıt: MRK-26-0842',
      },
      {
        title: '3. Teknik Kontrol ve Hijyen / Sterilizasyon Sağlandı',
        description: 'Biyomedikal teknisyenlerce fren, tekerlek ve iskelet kontrolü yapıldı; tıbbi dezenfeksiyon uygulandı.',
        date: '13 Şubat 2026 · 16:05',
        completed: true,
        meta: 'Kontrol Onayı: Uygun · Sertifika #B-842',
      },
      {
        title: '4. İhtiyaç Sahibine Doğru Yola Çıktı',
        description: 'Başvurusu onaylanan ihtiyaç sahibinin adresine (Konya / Selçuklu) özel koruma kolisiyle sevk edildi.',
        date: '14 Şubat 2026 · 08:30',
        completed: true,
        meta: 'Gönüllü & Anlaşmalı Kargo Sevk',
      },
      {
        title: '5. İhtiyaç Sahibine Teslim Edildi ve Doğrulandı',
        description: 'Ekipman A*** Y**** (maskelenmiş kayıt) tarafından teslim alındı ve kullanım onayı sisteme işlendi.',
        date: '16 Şubat 2026 · 13:22',
        completed: true,
        current: true,
        meta: 'Teslim Tutanağı Onaylı',
      },
    ],
  },
  {
    type: 'request',
    code: 'TLP-2026-418',
    applicantMasked: 'E*** S****',
    categoryId: 'respiratory',
    categoryName: 'Solunum Cihazı',
    urgency: 'Öncelikli',
    city: 'İzmir',
    district: 'Buca',
    createdAt: '21 Şubat 2026, 14:10',
    description: 'KOAH hastası yakınımız için ev tipi oksijen konsantratörü ihtiyacı bulunmaktadır; hekim raporu başvuruya eklenmiştir.',
    reportFileName: 'saglik-kurulu-raporu.pdf',
    statusStage: 'İnceleniyor',
    statusLabel: 'İnceleniyor · Sağlık Raporu Değerlendirmede',
    steps: [
      {
        title: '1. Talep Başvurusu Alındı',
        description: 'Başvuru formu ve sağlık raporu eksiksiz olarak koordinasyon sistemine kaydedildi.',
        date: '21 Şubat 2026 · 14:10',
        completed: true,
        meta: 'Başvuru Kodu: TLP-2026-418',
      },
      {
        title: '2. İhtiyaç ve Belge İncelemesi',
        description: 'Gönüllü değerlendirme ekibimiz tıbbi/sosyal ihtiyaç doğrulamasını yürütmektedir.',
        date: '22 Şubat 2026 · 10:30',
        completed: true,
        current: true,
        meta: 'Durum: İnceleniyor',
      },
      {
        title: '3. Onay ve Uygun Cihaz Eşleştirmesi',
        description: 'Doğrulama tamamlandığında sterilizasyonu yapılmış uygun solunum cihazı eşleştirilecektir.',
        date: 'Bekleniyor',
        completed: false,
      },
      {
        title: '4. Teslimat Planlandı ve Ulaştırıldı',
        description: 'Eşleştirme sonrası anlaşmalı kargo veya gönüllü teslimat bilgisi paylaşılacaktır.',
        date: 'Bekleniyor',
        completed: false,
      },
    ],
  },
  {
    type: 'request',
    code: 'TLP-2026-529',
    applicantMasked: 'H*** D****',
    categoryId: 'wheelchair',
    categoryName: 'Tekerlekli Sandalye',
    urgency: 'Acil',
    city: 'Ankara',
    district: 'Çankaya',
    createdAt: '18 Şubat 2026, 09:35',
    description: 'Ortopedik rehabilitasyon sürecinde kullanılmak üzere katlanabilir hafif alüminyum manuel tekerlekli sandalye talebi.',
    reportFileName: 'engel-durumu-belgesi.jpg',
    statusStage: 'Teslimat Planlandı',
    statusLabel: 'Teslimat Planlandı · Sevkiyat Hazırlanıyor',
    steps: [
      {
        title: '1. Talep Başvurusu Alındı',
        description: 'Acil öncelikli cihaz talebi ve destekleyici belge sisteme işlendi.',
        date: '18 Şubat 2026 · 09:35',
        completed: true,
        meta: 'Başvuru Kodu: TLP-2026-529',
      },
      {
        title: '2. İhtiyaç ve Belge İncelemesi',
        description: 'Başvuru sahibiyle telefon görüşmesi ve belge doğrulaması tamamlandı.',
        date: '18 Şubat 2026 · 15:20',
        completed: true,
        meta: 'Değerlendirme: Onaylandı',
      },
      {
        title: '3. Onay ve Uygun Cihaz Eşleştirmesi',
        description: 'İzmir Buca merkezinde teknik kontrol ve sterilizasyonu tamamlanan tekerlekli sandalye ayrıldı.',
        date: '19 Şubat 2026 · 11:45',
        completed: true,
        meta: 'Eşleşen Ekipman: Manuel Hafif Şase',
      },
      {
        title: '4. Teslimat Planlandı ve Ulaştırıldı',
        description: 'Anlaşmalı kargo ile Ankara / Çankaya adresine sevkiyat planlandı; kargo çıkışı 1 iş günü içinde bildirilecektir.',
        date: '20 Şubat 2026 · 09:00',
        completed: true,
        current: true,
        meta: 'Durum: Teslimat Planlandı',
      },
    ],
  },
];

export interface QuickReply {
  id: string;
  label: string;
  query: string;
}

export const CHATBOT_QUICK_REPLIES: QuickReply[] = [
  { id: 'motto', label: 'Mottomuz ve Amacımız', query: 'Mottomuz ve amacınız nedir?' },
  { id: 'device', label: 'Cihaz Bağışı', query: 'Cihaz bağışı nasıl yapılır?' },
  { id: 'cash', label: 'Para Bağışı', query: 'Para bağışı ve güvenli ödeme nasıl yapılır?' },
  { id: 'cargo', label: 'Kargo ve Gönderim', query: 'Kargo bilgisi ve gönderim süreci nasıl işler?' },
  { id: 'track', label: 'Bağış Takip & Dekont', query: 'Bağışımı nasıl takip ederim ve dijital dekont nedir?' },
  { id: 'volunteer', label: 'Gönüllü Ol', query: 'Gönüllü olarak nasıl destek olabilirim?' },
  { id: 'contact', label: 'İletişim Bilgileri', query: 'İletişim bilgileriniz ve adresiniz nedir?' },
];

export interface BotActionLink {
  label: string;
  to: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-guven-takip',
    question: 'Size nasıl güvenebilirim? Bağışımın gerçekten yerine ulaştığından nasıl emin olurum?',
    answer:
      'Her bağış ve talep işlemi için benzersiz bir takip kodu oluşturulur ve cihazınızdaki Bağış Takip → Hızlı Sorgulama listesine (en fazla son 4 işlem) otomatik eklenir. Cihaz bağışlarında kargo, teknik kontrol ve teslimat adımlarını; nakdi desteklerde ise kişisel verileri maskelenmiş (TC Kimlik No içermeyen) resmi dijital dekontu canlı olarak takip edebilirsiniz.',
  },
  {
    id: 'faq-ihtiyac-dogrulama',
    question: 'İhtiyaç sahiplerinin gerçekten ihtiyacı olduğunu nasıl doğruluyorsunuz?',
    answer:
      'Cihaz talebinde bulunan her başvuru; sunulan tıbbi/sosyal durum beyanı ve gerekirse ilgili sağlık raporları üzerinden değerlendirme ekibimiz tarafından incelenir. Doğrulama süreci tamamlanmadan hiçbir ekipman veya nakdi destek eşleştirilmez.',
  },
  {
    id: 'faq-komisyon-kesinti',
    question: 'Nakdi bağışlarımdan komisyon veya kesinti yapılıyor mu?',
    answer:
      'Hayır. İyilik Ağı bir sosyal dayanışma platformudur; yaptığınız nakdi bağışlar doğrudan ihtiyaç duyulan medikal ekipman ve sağlık desteklerinin teminine aktarılır, platform içi işletim veya aracılık kesintisi uygulanmaz.',
  },
  {
    id: 'faq-odeme-guvenlik',
    question: 'Kart bilgilerim ve kişisel verilerim ödeme sırasında güvende mi?',
    answer:
      'Tüm ödeme adımları 256-bit SSL şifreleme ile korunur ve kart bilgileriniz sistemlerimizde kesinlikle kaydedilmez. Kişisel verileriniz ise KVKK standartlarına uygun olarak yalnızca işlem ve iletişim amacıyla işlenir, üçüncü kişilerle paylaşılmaz.',
  },
  {
    id: 'faq-hasar-eslesme',
    question: 'Bağışladığım cihaz hasar görürse veya ihtiyaç sahibiyle eşleşmezse ne olur?',
    answer:
      'Merkezimize ulaşan her cihaz önce teknik kontrolden ve hijyen/sterilizasyon sürecinden geçirilir. Eşleşme sağlanana kadar İzmir Buca merkezimizde güvenli depolama alanında muhafaza edilir; herhangi bir aksaklıkta takip kodunuz üzerinden ve doğrudan iletişim kanallarımızdan bilgilendirme yapılır.',
  },
  {
    id: 'faq-kargo-ucreti',
    question: 'Cihaz bağışlarken kargo ücretini kim öder?',
    answer:
      'Cihaz bağışı oluşturduğunuzda Yurtiçi Kargo şubelerinde ücretsiz teslim yapabilmeniz için anlaşmalı kargo kodumuz (IYILIK-KARGO-35) hemen paylaşılır. Kargo Takip No ilk aşamada "Bekleniyor" olarak görünür; gönderiniz kargoya teslim edilip koordinasyon ekibimiz tarafından sisteme girildiğinde Bağış Takip ekranında otomatik güncellenir.',
  },
  {
    id: 'faq-hangi-cihazlar',
    question: 'Hangi tıbbi cihaz ve ekipmanları bağışlayabilirim?',
    answer:
      'Başta tekerlekli sandalye, solunum cihazı (oksijen konsantratörü, CPAP/BPAP, nebülizatör), diyaliz ekipmanları ve işitme cihazı olmak üzere çalışır durumdaki tüm tamamlayıcı medikal ekipman ve kapalı ambalajlı sarf malzemelerini bağışlayabilirsiniz.',
  },
  {
    id: 'faq-arizali-cihaz',
    question: 'Arızalı veya bakım gerektiren cihazları kabul ediyor musunuz?',
    answer:
      'Küçük bakım, pil değişimi veya parça yenilemesi gerektiren cihazları ön değerlendirme sonrası kabul ediyoruz. İzmir Buca merkezimizdeki teknik ekibimiz tarafından detaylı kontrol, onarım, kalibrasyon ve tıbbi hijyen/sterilizasyon aşamaları tamamlandıktan sonra cihazlar ihtiyaç sahiplerine ulaştırılır.',
  },
  {
    id: 'faq-nakdi-takip',
    question: 'Bağışladığım nakdi desteğin nereye gittiğini nasıl görebilirim?',
    answer:
      'İyilik Ağı’nda hem Cihaz Bağışı hem de Nakdi Bağış (Para Bağışı) aktif olarak desteklenmektedir. Nakdi bağışınız ilk aşamada İyilik Ağı kurumsal havuzuna aktarılır ve size özel takip kodunuzla dijital dekontunuz oluşturulur (İhtiyaç Sahibi: "Eşleştirme bekleniyor", Alıcı IBAN: "Bekleniyor"; dekontta TC Kimlik No kesinlikle yer almaz). Eşleştirme ve teslim tamamlandığında yetkili ekibimizce girilen alıcı adı ve IBAN bilgileri Bağış Takip ekranındaki dekontunuzda maskelenmiş olarak güncellenir.',
  },
  {
    id: 'faq-kvkk-guvenlik',
    question: 'Dekont ve takip ekranlarında kişisel bilgilerim güvende mi?',
    answer:
      'Evet. Güvenlik ve gizlilik gereği dijital dekontlarda TC Kimlik No kesinlikle yer almaz ve gösterilmez. 6698 sayılı KVKK kapsamında yalnızca bağışçı adı, eşleştirme tamamlandığında ihtiyaç sahibi adı ve alıcı IBAN bilgisi maskelenmiş biçimde (örneğin A*** Y****, TR** **** **** 4521) paylaşılır; tüm ödeme adımları 256-bit SSL ile korunur.',
  },
  {
    id: 'faq-talep-belge',
    question: 'Cihaz talebinde bulunmak için hangi belgeler veya bilgiler gerekiyor?',
    answer:
      'Bağış ve Talep sayfasındaki cihaz talep formuna iletişim bilgilerinizi, şehir/ilçe bilginizi, ihtiyaç duyulan ekipman kategorisini ve durumu anlatan kısa bir açıklama yazmanız yeterlidir. Başvurunuz incelenirken gerektiğinde koordinasyon ekibimiz sağlık raporu veya sosyal inceleme doğrulaması için sizinle iletişime geçer.',
  },
  {
    id: 'faq-teslim-suresi',
    question: 'Bağışlanan bir cihazın ihtiyaç sahibine ulaşması ne kadar sürer?',
    answer:
      'Kargo teslimatı, İzmir Buca merkezimizdeki teknik kontrol ve hijyen/sterilizasyon işlemleri ile uygun ihtiyaç sahibi eşleştirmesine bağlı olarak teslimat süreci ortalama 5 ila 7 iş günü içinde tamamlanır. Her aşama takip kodunuz üzerinden adım adım paylaşılır.',
  },
  {
    id: 'faq-nakdi-kullanim',
    question: 'Nakdi bağışlar sadece belirli bir cihaz için mi kullanılıyor?',
    answer:
      'Nakdi bağışlarınız tercih ettiğiniz destek amacına öncelik verilerek acil medikal ihtiyaçlara, cihaz bakım/filtre yenilemelerine ve tamamlayıcı ekipman alımlarına şeffaf şekilde aktarılır. Tüm aktarımlar fatura ve doğrulama kodu ile kayıt altına alınır.',
  },
  {
    id: 'faq-buca-disi',
    question: 'İzmir Buca dışından cihaz bağışı veya talebi yapabilir miyim?',
    answer:
      'Evet. Türkiye’nin 81 ilinden anlaşmalı kargo ağımız sayesinde ücretsiz kurumsal kodla cihaz gönderebilir ve ihtiyaç sahibi olarak talepte bulunabilirsiniz. Tüm kontroller İzmir Buca merkezimizde yapıldıktan sonra ekipmanınız Türkiye genelindeki adreslere güvenle sevk edilir.',
  },
  {
    id: 'faq-gonullu-kurumsal',
    question: 'Gönüllü olarak veya kurumsal düzeyde İyilik Ağı’na nasıl destek olabilirim?',
    answer:
      'Ana sayfanın alt kısmındaki Gönüllü Ol alanından "Gönüllü Başvurusu Yap" butonuna tıklayarak lojistik ve kargo, teknik kontrol, saha iletişimi veya kurumsal destek alanlarında hemen başvuruda bulunabilirsiniz. Kurumsal iş birlikleri için İletişim sayfasındaki form ve telefon hattımız üzerinden de ekibimize ulaşabilirsiniz.',
  },
];

export const VOLUNTEER_AREAS = [
  'Lojistik & Kargo',
  'Teknik Kontrol',
  'Saha İletişimi',
  'Kurumsal Destek',
] as const;

export type VolunteerArea = (typeof VOLUNTEER_AREAS)[number];

export interface VolunteerApplicationRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  area: VolunteerArea;
  note: string;
  createdAt: string;
}

