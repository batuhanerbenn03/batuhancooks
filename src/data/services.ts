export interface ProfileInfo {
  readonly brand: string;
  readonly fullName: string;
  readonly location: string;
  readonly phoneDisplay: string;
  readonly whatsappNumber: string;
  readonly email: string;
  readonly siteUrl: string;
}

export interface ServicePackage {
  readonly id: string;
  readonly title: string;
  readonly delivery: string;
  /** Başlangıç fiyatı, TL. */
  readonly price: string;
  readonly summary: string;
  readonly features: readonly string[];
}

export interface ProcessStep {
  readonly title: string;
  readonly description: string;
}

export interface BriefInput {
  readonly name: string;
  readonly service: string;
  readonly budget: string;
  readonly timeline: string;
  readonly notes: string;
}

export const PROFILE: ProfileInfo = {
  brand: 'batuhancooks',
  fullName: 'Batuhan Erben',
  location: 'Menemen, İzmir',
  phoneDisplay: '0506 135 49 20',
  whatsappNumber: '905061354920',
  email: 'batuhan.erben03@gmail.com',
  siteUrl: 'https://batuhanerbenn03.github.io/batuhancooks/',
};

export const SERVICES: readonly ServicePackage[] = [
  {
    id: 'satis-vitrini',
    title: '3D Satış Vitrini',
    delivery: '4–7 gün',
    price: '20.000 ₺',
    summary: 'İnşaat projeleri ve oteller için. Müşteri binayı, daireyi veya odayı telefonunda gezer.',
    features: [
      'Çiziminizden veya modelinizden gezilebilir 3D maket',
      '360° oda gezintisi ve kat planı',
      'Kat ve daire seçimi, güneş görünümü',
      'WhatsApp düğmesi ve broşüre basılacak QR kod',
    ],
  },
  {
    id: 'tanitim-sayfasi',
    title: 'Tanıtım Sayfası',
    delivery: '48–72 saat',
    price: '5.000 ₺',
    summary: 'Firmanızı veya tek bir projeyi anlatan, telefonda hızlı açılan tek sayfalık site.',
    features: [
      'Fotoğraf ve metinlerinizle düzenlenmiş tasarım',
      'Google aramalarına uygun hazırlık',
      'Kendi alan adınızda yayın',
    ],
  },
  {
    id: 'ozel-proje',
    title: 'Özel Proje',
    delivery: '1–3 hafta',
    price: '40.000 ₺',
    summary: 'Lansman, fuar veya ürün tanıtımı için size özel hazırlanan 3D anlatım.',
    features: [
      'Kaydırdıkça ilerleyen proje hikâyesi',
      'Renk ve malzeme seçilebilen 3D ürün',
      'Bilgisayar ve telefon için ayrı düzen',
    ],
  },
];

export const PROCESS_STEPS: readonly ProcessStep[] = [
  { title: 'Konuşuruz', description: 'Projenizi, elinizdeki çizimleri ve tarihinizi netleştiririz.' },
  { title: 'Örneği görürsünüz', description: 'Renk, ışık ve genel görünümü ilk örnek üzerinde onaylarsınız.' },
  { title: 'Hazırlarım', description: 'Maketi, görselleri ve sayfayı tamamlarım.' },
  { title: 'Yayınlarız', description: 'Telefon ve bilgisayarda denenir, bağlantısı ve QR kodu size teslim edilir.' },
];

export interface Skill {
  readonly title: string;
  readonly text: string;
  readonly projectId: string;
  readonly demo: number;
}

export const SKILLS: readonly Skill[] = [
  { title: '3D maket', text: 'Döndürülür, katları açılır, dairesi seçilir.', projectId: 'condo-an-residences', demo: 0 },
  { title: '360° oda gezintisi', text: 'Üç villada 60 ayrı noktadan bakılır.', projectId: 'eve-donus-uc-villa', demo: 0 },
  { title: 'Otel rezervasyon ekranı', text: 'Misafir odasını seçer, istek bırakır.', projectId: 'hilal-koyu-butik-otel', demo: 0 },
  { title: 'Otel ekip ekranı', text: 'Resepsiyon, kat hizmetleri, mutfak, teknik.', projectId: 'hilal-koyu-butik-otel', demo: 1 },
  { title: 'Kaydırmalı proje hikâyesi', text: 'Az önce izlediğiniz gibi 25 hazır anlatım.', projectId: 'hikaye-deposu', demo: 0 },
];

export const BUSINESS_TYPES: readonly string[] = ['Konut projesi', 'Otel', 'Villa', 'Diğer'];

export const BUDGET_OPTIONS: readonly string[] = [
  '5.000 – 20.000 ₺',
  '20.000 – 40.000 ₺',
  '40.000 – 80.000 ₺',
  '80.000 ₺ üzeri',
];

export const TIMELINE_OPTIONS: readonly string[] = [
  'Çok acil',
  '1 hafta içinde',
  '2–3 hafta',
  '1 ay ve üzeri',
];

export const HELLO_MESSAGE = 'Merhaba Batuhan, sitenizi gördüm. Projem için bilgi almak istiyorum.';

export function buildBriefMessage(input: BriefInput): string {
  const lines: readonly (readonly [string, string])[] = [
    ['Ad / Firma', input.name],
    ['Proje türü', input.service],
    ['Bütçe', input.budget],
    ['Süre', input.timeline],
    ['Not', input.notes],
  ];
  return [
    HELLO_MESSAGE,
    '',
    ...lines.filter(([, value]) => value.trim()).map(([label, value]) => `${label}: ${value.trim()}`),
  ].join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${PROFILE.whatsappNumber}?text=${encoded}`;
}

export function buildMailtoUrl(subject: string, message: string): string {
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(message);
  return `mailto:${PROFILE.email}?subject=${encodedSubject}&body=${encodedBody}`;
}
