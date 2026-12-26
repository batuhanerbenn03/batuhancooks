export interface ProfileInfo {
  readonly brand: string;
  readonly fullName: string;
  readonly role: string;
  readonly location: string;
  readonly phoneDisplay: string;
  readonly whatsappNumber: string;
  readonly email: string;
  readonly githubUrl: string;
  readonly siteUrl: string;
}

export interface ServicePackage {
  readonly id: string;
  readonly indexLabel: string;
  readonly title: string;
  readonly delivery: string;
  readonly summary: string;
  readonly features: readonly string[];
  readonly idealFor: string;
}

export interface ProcessStep {
  readonly indexLabel: string;
  readonly title: string;
  readonly description: string;
}

export interface BriefInput {
  readonly name: string;
  readonly contact: string;
  readonly service: string;
  readonly budget: string;
  readonly timeline: string;
  readonly scopes: readonly string[];
  readonly notes: string;
}

export const PROFILE: ProfileInfo = {
  brand: 'batuhancooks',
  fullName: 'Batuhan Erben',
  role: 'Creative Engineer · Mimari & 3D Web Deneyimleri',
  location: 'Menemen, İzmir',
  phoneDisplay: '0506 135 49 20',
  whatsappNumber: '905061354920',
  email: 'batuhanerbenn03@gmail.com',
  githubUrl: 'https://github.com/batuhanerbenn03',
  siteUrl: 'https://batuhanerbenn03.github.io/batuhancooks/',
};

export const SERVICES: readonly ServicePackage[] = [
  {
    id: 'dijital-imza',
    indexLabel: '01',
    title: 'Dijital İmza',
    delivery: '48–72 Saat',
    summary: 'Markanız için hızlı, keskin tipografili ve dönüşüm odaklı tek sayfa web vitrini.',
    features: [
      'Premium tek sayfa vitrin kurgusu',
      'Responsive Apple-style arayüz & akıcı geçişler',
      'Teknik SEO ve Core Web Vitals optimizasyonu',
      'GitHub Pages veya özel domain yayını',
    ],
    idealFor: 'Stüdyolar, mimarlar, butik markalar ve ürün lansmanları',
  },
  {
    id: 'mekansal-deneyim',
    indexLabel: '02',
    title: 'Mekânsal Deneyim',
    delivery: '4–7 Gün',
    summary: 'Projelerinizi statik görsellerden çıkarıp gezilebilir 3D ve 360° sunumlara dönüştürür.',
    features: [
      'Mimari çizim veya modelden interaktif 3D sunum',
      '360° oda gezintisi ve kat planı eşleştirmesi',
      'Güneş açısı / kat analizi ve filtreleme',
      'WhatsApp teklif bağlantısı & QR katalog',
    ],
    idealFor: 'İnşaat firmaları, emlak projeleri, oteller ve satış ofisleri',
  },
  {
    id: 'ozel-laboratuvar',
    indexLabel: '03',
    title: 'Özel Laboratuvar',
    delivery: '1–3 Hafta',
    summary: 'Sıfırdan kodlanan WebGL sahneleri, ürün konfigüratörleri ve özgün scroll motorları.',
    features: [
      'Prosedürel WebGL / Three.js sahne geliştirme',
      'Özel scroll-telling hikâye motoru',
      'İnteraktif ürün konfigüratörü ve canlı önizleme',
      'Masaüstü ve mobil için 60 FPS performans optimizasyonu',
    ],
    idealFor: 'Amiral gemisi lansmanlar, tasarım odaklı ürünler ve ajans iş birlikleri',
  },
] as const;

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    indexLabel: '01',
    title: 'Keşif',
    description: 'Hedef kitle, içerik yapısı, teknik ihtiyaçlar ve takvim kısa bir görüşmede netleştirilir.',
  },
  {
    indexLabel: '02',
    title: 'Sanat Yönetimi',
    description: 'Tipografi, renk sistemi, ışık dili ve hareket karakteri prototip üzerinde onaylanır.',
  },
  {
    indexLabel: '03',
    title: 'Geliştirme',
    description: 'Sıfır gereksiz bağımlılıkla, temiz TypeScript ve yüksek FPS hedefiyle canlı kodlama yapılır.',
  },
  {
    indexLabel: '04',
    title: 'Test & Teslim',
    description: 'Mobil, tablet ve masaüstü testleri tamamlanır; kaynak kod ve yayın linki teslim edilir.',
  },
] as const;

export const BUDGET_OPTIONS: readonly string[] = [
  '15.000 – 30.000 ₺',
  '30.000 – 60.000 ₺',
  '60.000 – 120.000 ₺',
  '120.000 ₺+',
  'Henüz net değil',
] as const;

export const TIMELINE_OPTIONS: readonly string[] = [
  'Acil (48–72 Saat)',
  '1 Hafta içinde',
  '2–3 Hafta',
  '1 Ay+',
  'Esnek',
] as const;

export const SCOPE_CHIPS: readonly string[] = [
  'Tek Sayfa Vitrin',
  '3D Mimari Sunum',
  '360° Sanal Tur',
  'Kat & Güneş Analizi',
  'Scroll Hikâye Motoru',
  'Ürün Konfigüratörü',
  'PDF / QR Katalog',
  'WhatsApp Teklif Akışı',
] as const;

export function buildBriefMessage(input: BriefInput): string {
  const safeName = input.name.trim() || 'Belirtilmedi';
  const safeContact = input.contact.trim() || 'Belirtilmedi';
  const safeService = input.service.trim() || 'Belirtilmedi';
  const safeBudget = input.budget.trim() || 'Belirtilmedi';
  const safeTimeline = input.timeline.trim() || 'Belirtilmedi';
  const safeScopes = input.scopes.length > 0 ? input.scopes.join(', ') : 'Belirtilmedi';
  const safeNotes = input.notes.trim() || 'Ek not eklenmedi.';

  return [
    'Merhaba Batuhan, batuhancooks üzerinden yeni bir proje özeti paylaşmak istiyorum:',
    '',
    `Ad / Marka: ${safeName}`,
    `İletişim: ${safeContact}`,
    `Paket: ${safeService}`,
    `Kapsam: ${safeScopes}`,
    `Tahmini Bütçe: ${safeBudget}`,
    `Hedef Süre: ${safeTimeline}`,
    '',
    `Proje Notu:\n${safeNotes}`,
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
