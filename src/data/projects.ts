export type ProjectCategory = 'all' | 'konut' | 'otel' | 'diger';

export interface CategoryFilter {
  readonly id: ProjectCategory;
  readonly label: string;
}

export interface Demo {
  readonly label: string;
  readonly url: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly title: string;
  readonly category: Exclude<ProjectCategory, 'all'>;
  readonly categoryLabel: string;
  readonly metric: string;
  readonly summary: string;
  readonly points: readonly string[];
  /** public/media içindeki dosya adı; `_k` ekli küçük kopyası da vardır. İlki kapaktır. */
  readonly gallery: readonly string[];
  readonly coverAlt: string;
  readonly demos: readonly Demo[];
}

export const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'konut', label: 'Konut' },
  { id: 'otel', label: 'Otel' },
  { id: 'diger', label: 'Diğer' },
];

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: 'hilal-koyu-butik-otel',
    title: 'Hilal Koyu Butik Otel',
    category: 'otel',
    categoryLabel: 'Butik otel',
    metric: '4 kat · 24 oda',
    summary: 'Misafir odasını gelmeden gezer. Ekibiniz aynı maketten bütün oteli görür.',
    points: [
      'Oda, banyo ve teras 360° gezilir; gündüz ve akşam ışığı seçilir',
      'Misafir tarihini seçer ve rezervasyon isteği bırakır',
      'Resepsiyon, kat hizmetleri ve mutfağın ayrı ekranı vardır',
    ],
    gallery: ['otel-cephe', 'otel-yonetici', 'otel-yatak', 'otel-manzara'],
    coverAlt: 'Hilal Koyu Butik Otel: akşam ışığında havuz ve oda balkonları',
    demos: [
      { label: 'Misafir gibi gez', url: './demos/hilal-koyu/' },
      { label: 'Otel ekranını aç', url: './demos/hilal-koyu/#otel' },
    ],
  },
  {
    id: 'condo-an-residences',
    title: 'Condo AN Residences',
    category: 'konut',
    categoryLabel: 'Konut projesi',
    metric: '4 kat · 10 daire',
    summary: 'Alıcı binayı telefonunda döndürür, katları açar ve beğendiği daireyi seçer.',
    points: [
      'Müsait ve rezerve daireler maket üzerinde renkli görünür',
      'Günün her saatinde güneşin nereye geldiği izlenir',
      'PDF katalog tek dokunuşla iner',
    ],
    gallery: ['condo-maket', 'condo-aksam', 'condo-gunduz', 'condo-salon'],
    coverAlt: 'Condo AN maketi: katlar ayrılmış, daireler yeşil ve kırmızı renkli',
    demos: [{ label: 'Projeyi gez', url: 'https://batuhanerbenn03.github.io/ErbenStudio/' }],
  },
  {
    id: 'eve-donus-uc-villa',
    title: 'Eve Dönüş',
    category: 'konut',
    categoryLabel: 'Villa projesi',
    metric: '3 villa · 60 adet 360° görünüm',
    summary: 'Üç villanın odaları, satış başlamadan gösterilebilecek 360° görünümlerle hazırlandı.',
    points: ['Mimari çizimden üretilen dış cephe ve iç mekân görselleri', 'Kat planından odaya geçiş'],
    gallery: ['villa-dis', 'villa-salon'],
    coverAlt: 'Eve Dönüş villasının dış cephesi ve bahçesi',
    demos: [{ label: 'Villayı gez', url: './demos/eve-donus/' }],
  },
  {
    id: 'hikaye-deposu',
    title: 'Proje Hikâyeleri',
    category: 'konut',
    categoryLabel: 'Lansman anlatımı',
    metric: '25 hikâye · 6 konut tipi',
    summary: 'Ziyaretçi parmağını kaydırdıkça projeniz çizgiden binaya dönüşür.',
    points: ['Kule, apartman, site, villa, sıra ev ve yamaç evleri için hazır anlatımlar', 'Beğendiğiniz hikâye kendi projenize uyarlanır'],
    gallery: ['hikaye-kule', 'hikaye-apartman', 'hikaye-villa'],
    coverAlt: 'Gece ışıklı çizgiyle sarılan kule, proje hikâyesi sahnesi',
    demos: [{ label: 'Hikâyeleri izle', url: './demos/hikaye-deposu/' }],
  },
  {
    id: 'atelier-kronos',
    title: 'Atelier Kronos',
    category: 'diger',
    categoryLabel: 'Ürün tanıtımı',
    metric: '3D saat',
    summary: 'Müşteri saati her açıdan inceler; kasa, kadran ve kordonu kendisi seçer.',
    points: ['Mobilya, mücevher veya makine için de aynı yöntem kullanılabilir'],
    gallery: ['saat'],
    coverAlt: 'Atelier Kronos 3D saat tanıtım ekranı',
    demos: [{ label: 'Saati incele', url: './demos/atelier-kronos/' }],
  },
];
