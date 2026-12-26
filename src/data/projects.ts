export type ProjectCategory = 'all' | 'emlak' | 'otel' | 'urun' | 'motor';

export interface CategoryFilter {
  readonly id: ProjectCategory;
  readonly label: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly indexLabel: string;
  readonly title: string;
  readonly category: Exclude<ProjectCategory, 'all'>;
  readonly categoryLabel: string;
  readonly summary: string;
  readonly description: string;
  readonly cover: string;
  readonly coverAlt: string;
  readonly gallery: readonly string[];
  readonly demoUrl: string | null;
  readonly isLiveDemo: boolean;
  readonly tags: readonly string[];
  readonly metric: string;
  readonly year: string;
}

export const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'emlak', label: 'Emlak' },
  { id: 'otel', label: 'Otel & Turizm' },
  { id: 'urun', label: 'Ürün & 3D' },
  { id: 'motor', label: 'Motorlar' },
] as const;

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: 'atelier-kronos',
    indexLabel: '01',
    title: 'Atelier Kronos',
    category: 'urun',
    categoryLabel: 'Ürün & 3D',
    summary: 'Gerçek zamanlı prosedürel mekanik saat vitrini ve sentezlenmiş ses deneyimi.',
    description:
      'Tarayıcıda sıfır harici model dosyasıyla çalışan, tamamen kodla üretilmiş mekanik saat sahnesi. 4 Hz salınımlı balans çarkı, katmanlı safir cam yansımaları ve Web Audio API ile üretilen canlı tik-tak mekanizması bir araya getirildi.',
    cover: './media/kronos-hero.png',
    coverAlt: 'Atelier Kronos prosedürel 3D mekanik saat sahnesi',
    gallery: ['./media/kronos-hero.png'],
    demoUrl: './demos/atelier-kronos/',
    isLiveDemo: true,
    tags: ['Three.js', 'TypeScript', 'Web Audio', 'Prosedürel 3D'],
    metric: '4 Hz Canlı Mekanizma',
    year: '2026',
  },
  {
    id: 'condo-an-residences',
    indexLabel: '02',
    title: 'Condo AN Residences',
    category: 'emlak',
    categoryLabel: 'Emlak',
    summary: 'İnteraktif 3D konut sunumu, güneş açısı analizi ve anlık PDF katalog üretimi.',
    description:
      '4 katlı, 10 daireli butik konut projesi için hazırlanan web tabanlı satış platformu. Alıcılar kat ve cephe seçimi yapabilir, gün içi güneş hareketini canlı simüle edebilir ve seçtikleri daireye özel PDF kataloğu tek tıkla indirebilir.',
    cover: './media/condo-golden.webp',
    coverAlt: 'Condo AN Residences altın saat dış cephe 3D görünümü',
    gallery: ['./media/condo-golden.webp', './media/condo-eye.webp'],
    demoUrl: 'https://batuhanerbenn03.github.io/ErbenStudio/',
    isLiveDemo: true,
    tags: ['React 19', 'R3F', 'Güneş Analizi', 'PDF Katalog'],
    metric: '4 Kat · 10 Daire',
    year: '2026',
  },
  {
    id: 'eve-donus-uc-villa',
    indexLabel: '03',
    title: 'Eve Dönüş — 3 Villa',
    category: 'emlak',
    categoryLabel: 'Emlak',
    summary: 'Üç ayrı villa için çevrimdışı çalışabilen mobil uyumlu 360° panorama turu.',
    description:
      'Sahada internet bağlantısı olmadan da tablet ve telefonda akıcı çalışan çoklu villa keşif uygulaması. 60’tan fazla yüksek çözünürlüklü panorama odası arasında kat planı üzerinden hızlı geçiş ve sezgisel yönlendirme sunar.',
    cover: './media/villa-ext.jpg',
    coverAlt: 'Eve Dönüş villa projesi dış cephe görünümü',
    gallery: ['./media/villa-ext.jpg', './media/villa-int.jpg'],
    demoUrl: null,
    isLiveDemo: false,
    tags: ['360° Tur', '3 Villa', 'TypeScript', 'Çevrimdışı Mobil'],
    metric: '60+ Panorama Odası',
    year: '2026',
  },
  {
    id: 'hilal-koyu-butik-otel',
    indexLabel: '04',
    title: 'Hilal Koyu Butik Otel',
    category: 'otel',
    categoryLabel: 'Otel & Turizm',
    summary: '3D kat seçicili, misafir ve personel görünümlerini ayıran otel tanıtım sistemi.',
    description:
      '4 kat ve 24 odalı sahil oteli için geliştirilen interaktif rezervasyon öncesi keşif arayüzü. Misafirler oda tiplerini ve teras açılarını optimize edilmiş WebP turlarla incelerken, personel modu operasyonel oda durumunu anında takip eder.',
    cover: './media/otel-oda.webp',
    coverAlt: 'Hilal Koyu Butik Otel süit oda iç mekân görünümü',
    gallery: [
      './media/otel-oda.webp',
      './media/otel-teras.webp',
      './media/otel-giris.webp',
      './media/otel-banyo.webp',
    ],
    demoUrl: null,
    isLiveDemo: false,
    tags: ['3D Kat Seçici', 'Misafir + Personel', 'WebP Oda Turları'],
    metric: '4 Kat · 24 Oda',
    year: '2026',
  },
  {
    id: 'hikaye-deposu',
    indexLabel: '05',
    title: 'Hikâye Deposu',
    category: 'motor',
    categoryLabel: 'Motorlar',
    summary: 'Mimari ve ürün anlatımları için parametrik, 60 FPS scroll-telling sahne kütüphanesi.',
    description:
      'Kule, villa, apartman ve toplu konut projeleri için tekrar kullanılabilir 25 adet Three.js scroll motorundan oluşan çekirdek kütüphane. Kamera eğrileri, ışık geçişleri ve katman senkronizasyonu tek bir veri şemasıyla yönetilir.',
    cover: './media/depo-kule.jpg',
    coverAlt: 'Hikâye Deposu yüksek yapı scroll motoru sahnesi',
    gallery: [
      './media/depo-kule.jpg',
      './media/depo-villa.jpg',
      './media/depo-apartman.jpg',
      './media/depo-site.jpg',
    ],
    demoUrl: null,
    isLiveDemo: false,
    tags: ['25 Scroll Motoru', 'Three.js', '60 FPS', 'Parametrik'],
    metric: '25 Hazır Sahne',
    year: '2026',
  },
] as const;
