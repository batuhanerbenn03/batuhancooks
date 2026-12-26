import './styles/main.css';
import { CINEMA_STAGES, CinemaScrollStage } from './core/cinemaScroll';
import { initCursorSpotlight } from './core/depthDeck';
import {
  CATEGORY_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from './data/projects';
import {
  BUDGET_OPTIONS,
  PROCESS_STEPS,
  PROFILE,
  SERVICES,
  TIMELINE_OPTIONS,
  buildBriefMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from './data/services';
import { ICONS } from './ui/icons';
import { AmbientAudioPlayer } from './ui/musicPlayer';

interface BriefState {
  name: string;
  service: string;
  budget: string;
  timeline: string;
  notes: string;
}

interface ChapterCopy {
  readonly index: number;
  readonly shortLabel: string;
  readonly kicker: string;
  readonly title: string;
  readonly text: string;
  readonly plate: string;
  readonly plateAlt: string;
  readonly progress: number;
}

const CHAPTER_COPY: readonly ChapterCopy[] = [
  {
    index: 0,
    shortLabel: 'Tuğla',
    kicker: '01 / İLK TUĞLA',
    title: 'Fikirleri kodla pişiriyorum.',
    text: 'Tek bir tuğladan yaşayan bir mimariye — ve sıfır kasmalı interaktif web deneyimlerine.',
    plate: './story/plate-01.webp',
    plateAlt: 'Koyu stüdyo ışığında süzülen tek bir terracotta tuğla',
    progress: 0.0,
  },
  {
    index: 1,
    shortLabel: 'Duvar',
    kicker: '02 / YIĞMA DUVARLAR',
    title: 'Geometri satır satır yükselir.',
    text: 'Her büyük dijital ürün gibi her gerçek yapı da doğru temel ve temiz bir ritimle başlar.',
    plate: './story/plate-02.webp',
    plateAlt: 'Sabah ışığında yükselen terracotta tuğla duvarlar',
    progress: 0.21,
  },
  {
    index: 2,
    shortLabel: 'Beton',
    kicker: '03 / TAŞIYICI SİSTEM',
    title: 'Konsol beton ve net mühendislik.',
    text: 'Görünen estetiğin arkasında hafif, sağlam ve yıllarca sorunsuz çalışan temiz bir mimari durur.',
    plate: './story/plate-03.webp',
    plateAlt: 'Brüt beton konsol plaklar ve çelik kolonlar',
    progress: 0.39,
  },
  {
    index: 3,
    shortLabel: 'Cephe',
    kicker: '04 / CEPHE & CAM',
    title: 'Işığı içeri alan modern kabuk.',
    text: 'Yansımalı cam yüzeyler, mat beyaz sıva ve sıcak tuğla vurgusuyla karakter netleşir.',
    plate: './story/plate-04.webp',
    plateAlt: 'Beyaz sıva ve boydan boya cam giydirme cepheli villa',
    progress: 0.56,
  },
  {
    index: 4,
    shortLabel: 'Yaşam',
    kicker: '05 / YAŞAM & PEYZAJ',
    title: 'Mekân, çevreyle anlam kazanır.',
    text: 'Zeytin ağaçları, taş avlu ve sakin yansıma havuzuyla proje gerçek yaşam hissine ulaşır.',
    plate: './story/plate-05.webp',
    plateAlt: 'Gün ışığında peyzaj ve yansıma havuzuyla tamamlanmış villa',
    progress: 0.74,
  },
  {
    index: 5,
    shortLabel: 'Teslim',
    kicker: '06 / ALACAKARANLIK',
    title: 'Işıklar yanar, proje yayında.',
    text: 'Şimdi gerçek projelerimi incele ve kendi fikrini birlikte hayata geçirelim.',
    plate: './story/plate-06.webp',
    plateAlt: 'Alacakaranlıkta iç ışıkları yanan lüks villa',
    progress: 0.96,
  },
];

const GITHUB_URL = 'https://github.com/batuhanerbenn03';

const briefState: BriefState = {
  name: '',
  service: SERVICES[0].title,
  budget: BUDGET_OPTIONS[1],
  timeline: TIMELINE_OPTIONS[1],
  notes: '',
};

let activeCategory: ProjectCategory = 'all';
let currentProject: ProjectItem | null = null;
let activeGalleryIdx = 0;
let isIframeMounted = false;
let isFullscreenFallback = false;
let toastTimer: number | undefined;

const appEl = document.getElementById('app');
if (!appEl) {
  throw new Error('batuhancooks mount element missing.');
}

function getIzmirTime(): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function mediaFull(name: string): string {
  return `./media/${name}.webp`;
}

function mediaThumb(name: string): string {
  return `./media/${name}_k.webp`;
}

function renderProjects(category: ProjectCategory): string {
  const filtered =
    category === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  return filtered
    .map((project, idx) => {
      const counter = `${String(idx + 1).padStart(2, '0')} / ${String(filtered.length).padStart(2, '0')}`;
      const primaryDemo = project.demos[0] ?? null;
      const cover = mediaFull(project.gallery[0] ?? 'saat');
      const liveBadge = primaryDemo
        ? `<span class="live-badge"><span class="live-dot" aria-hidden="true"></span><span>Canlı</span></span>`
        : `<span class="deck-counter">${project.gallery.length} Görsel</span>`;
      const demoButtons = project.demos
        .map(
          (demo, dIdx) => `
          <button
            type="button"
            class="btn ${dIdx === 0 ? 'btn-primary' : 'btn-secondary'} btn-sm"
            data-open-project="${escapeHtml(project.id)}"
            data-demo-idx="${dIdx}"
          >
            <span class="icon">${ICONS.play}</span>
            <span>${escapeHtml(demo.label)}</span>
          </button>
        `,
        )
        .join('');
      const externalLink = primaryDemo
        ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(primaryDemo.url)}" target="_blank" rel="noopener noreferrer">
            <span class="icon">${ICONS.external}</span>
            <span>Yeni Sekme</span>
          </a>`
        : '';

      return `
        <article class="deck-scene" data-project-id="${escapeHtml(project.id)}">
          <div class="deck-sticky">
            <div class="deck-card glass-card">
              <div class="deck-media">
                <div class="deck-media-inner">
                  <img
                    src="${escapeHtml(cover)}"
                    alt="${escapeHtml(project.coverAlt)}"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div class="deck-media-scrim" aria-hidden="true"></div>
                <div class="deck-badges">
                  <span class="deck-counter">${counter}</span>
                  ${liveBadge}
                </div>
              </div>
              <div class="deck-content">
                <div class="deck-meta">
                  <span class="deck-kicker">${escapeHtml(project.categoryLabel)}</span>
                  <span class="deck-year">${escapeHtml(project.metric)}</span>
                </div>
                <h3 class="deck-title">${escapeHtml(project.title)}</h3>
                <p class="deck-desc">${escapeHtml(project.summary)}</p>
                <div class="tag-list">
                  ${project.points.slice(0, 3).map((pt) => `<span class="tag-pill">${escapeHtml(pt)}</span>`).join('')}
                </div>
                <div class="deck-actions">
                  ${demoButtons}
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-open-gallery="${escapeHtml(project.id)}"
                  >
                    <span class="icon">${ICONS.layers}</span>
                    <span>Galeri</span>
                  </button>
                  ${externalLink}
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

appEl.innerHTML = `
  <header class="top-nav" role="banner">
    <a href="#top" class="brand" aria-label="batuhancooks ana sayfa">
      <span class="brand-mark">${ICONS.flame}</span>
      <span>${PROFILE.brand}</span>
    </a>
    <nav class="nav-links" aria-label="Ana menü">
      <a class="nav-link" href="#isler">İşler</a>
      <a class="nav-link" href="#hizmetler">Hizmetler</a>
      <a class="nav-link" href="#surec">Süreç</a>
      <a class="nav-link" href="#brief">İletişim</a>
    </nav>
    <div class="nav-actions">
      <div class="audio-pill" id="audio-pill" role="region" aria-label="Arka plan müziği">
        <button
          type="button"
          class="audio-pill-btn"
          id="btn-audio-toggle"
          aria-label="Müziği oynat veya duraklat"
          title="Müzik Aç / Kapat"
        >
          <span class="icon" id="audio-toggle-icon">${ICONS.volumeOff}</span>
        </button>
        <div class="eq-bars" aria-hidden="true">
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
          <span class="eq-bar"></span>
        </div>
        <span class="audio-track-name" id="audio-track-name">Driving Ambition</span>
        <button
          type="button"
          class="audio-pill-btn"
          id="btn-audio-next"
          aria-label="Sonraki parça"
          title="Sonraki parça"
        >
          <span class="icon">${ICONS.skipForward}</span>
        </button>
      </div>
      <div class="clock-pill" title="İzmir yerel saati">
        <span class="clock-dot" aria-hidden="true"></span>
        <span id="izmir-clock">${getIzmirTime()}</span>
      </div>
      <a class="btn btn-primary btn-sm nav-cta" href="#brief">
        <span>Brief</span>
        <span class="icon">${ICONS.arrowUpRight}</span>
      </a>
    </div>
  </header>

  <main id="top">
    <section class="cinema-wrapper" id="cinema-wrapper" aria-label="Tuğladan Villaya Sinematik Scrollytelling">
      <div class="cinema-sticky">
        <div class="cinema-plates" aria-hidden="true">
          ${CHAPTER_COPY.map(
            (ch, idx) => `
            <img
              class="cinema-plate"
              data-cinema-plate="${ch.index}"
              src="${escapeHtml(ch.plate)}"
              alt="${escapeHtml(ch.plateAlt)}"
              loading="${idx <= 1 ? 'eager' : 'lazy'}"
              decoding="async"
              style="opacity:${idx === 0 ? 1 : 0};visibility:${idx === 0 ? 'visible' : 'hidden'};"
            />
          `,
          ).join('')}
        </div>

        <div class="cinema-scrim" aria-hidden="true"></div>
        <div class="cinema-glow" aria-hidden="true"></div>

        <div class="cinema-safe-zone">
          <!-- Overlay 0: Hero Identity Card opposite floating terracotta brick -->
          <div class="cinema-overlay cinema-hero-card is-active" data-cinema-overlay="0">
            <div class="hero-eyebrow">
              <span class="icon">${ICONS.sparkles}</span>
              <span>${PROFILE.fullName} · ${PROFILE.location}</span>
            </div>
            <h1 class="cinema-hero-title">Fikirleri kodla<br />pişiriyorum.</h1>
            <p class="cinema-hero-subtitle">${CHAPTER_COPY[0].text}</p>
            <div class="story-contact-pills">
              <a class="story-contact-pill" href="https://wa.me/${PROFILE.whatsappNumber}" target="_blank" rel="noopener noreferrer">
                ${ICONS.whatsapp}
                <span>${PROFILE.phoneDisplay}</span>
              </a>
              <a class="story-contact-pill" href="mailto:${PROFILE.email}">
                ${ICONS.mail}
                <span>${PROFILE.email}</span>
              </a>
              <a class="story-contact-pill" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">
                ${ICONS.github}
                <span>batuhanerbenn03</span>
              </a>
            </div>
            <div class="hero-actions" style="justify-content:flex-start;margin-top:0.25rem;">
              <a href="#isler" class="btn btn-primary btn-sm">
                <span>Projeleri İncele</span>
                <span class="icon">${ICONS.arrowUpRight}</span>
              </a>
              <a href="#qr-card" class="btn btn-secondary btn-sm">
                <span class="icon">${ICONS.qr}</span>
                <span>QR Kartvizit</span>
              </a>
            </div>
          </div>

          <!-- Overlays 1–4: Mutually exclusive architectural phase cards -->
          ${CHAPTER_COPY.slice(1, 5)
            .map(
              (ch) => `
            <article class="cinema-overlay cinema-caption-card" data-cinema-overlay="${ch.index}">
              <div class="section-kicker section-kicker--warm" style="margin-bottom:0.15rem;">
                ${ICONS.layers}
                <span>${escapeHtml(ch.kicker)}</span>
              </div>
              <h2 class="cinema-caption-title">${escapeHtml(ch.title)}</h2>
              <p class="cinema-caption-text">${escapeHtml(ch.text)}</p>
              <div class="cinema-caption-meta">
                <span>KOT +${CINEMA_STAGES[ch.index].elevationM.toFixed(1)} m</span>
                <span>·</span>
                <span>Aşama 0${ch.index + 1} / 06</span>
              </div>
            </article>
          `,
            )
            .join('')}

          <!-- Overlay 5: Twilight Finale + QR Code Card opposite glowing villa -->
          <aside class="cinema-overlay cinema-finale-card" data-cinema-overlay="5" aria-label="Batuhan Erben QR kartvizit ve projelere geçiş">
            <div style="display:flex;align-items:center;gap:1rem;">
              <div class="story-qr-box">
                <img
                  src="./qr/batuhancooks-qr.svg"
                  alt="batuhancooks QR kodu"
                  width="108"
                  height="108"
                />
              </div>
              <div style="min-width:0;">
                <div class="section-kicker section-kicker--warm" style="margin-bottom:0.25rem;">
                  ${ICONS.flame}
                  <span>06 / TESLİM</span>
                </div>
                <h2 style="font-size:1.38rem;letter-spacing:-0.03em;line-height:1.15;margin-bottom:0.2rem;">
                  ${PROFILE.fullName}
                </h2>
                <p style="font-size:0.82rem;color:var(--text-muted);">
                  ${PROFILE.brand} · ${PROFILE.location}
                </p>
              </div>
            </div>
            <div class="story-contact-pills">
              <a class="story-contact-pill" href="https://wa.me/${PROFILE.whatsappNumber}" target="_blank" rel="noopener noreferrer">
                ${ICONS.whatsapp}
                <span>${PROFILE.phoneDisplay}</span>
              </a>
              <a class="story-contact-pill" href="mailto:${PROFILE.email}">
                ${ICONS.mail}
                <span>E-posta</span>
              </a>
              <a class="story-contact-pill" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">
                ${ICONS.github}
                <span>GitHub</span>
              </a>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
              <a href="#isler" class="btn btn-primary btn-sm" style="flex:1;">
                <span>Projelerimi İncele</span>
                <span class="icon">${ICONS.chevronDown}</span>
              </a>
              <a href="./qr/batuhancooks-qr.png" download="batuhancooks-qr.png" class="btn btn-secondary btn-sm">
                <span class="icon">${ICONS.download}</span>
                <span>QR PNG</span>
              </a>
            </div>
          </aside>
        </div>

        <!-- Dedicated Bottom Safe-Zone Timeline Bar -->
        <nav class="cinema-timeline" aria-label="İnşa aşamaları">
          <div class="cinema-steps">
            ${CHAPTER_COPY.map(
              (ch) => `
              <button
                type="button"
                class="cinema-step-btn${ch.index === 0 ? ' is-active' : ''}"
                data-cinema-jump="${ch.progress}"
                aria-label="${escapeHtml(ch.kicker)}"
              >
                <span class="cinema-step-num">0${ch.index + 1}</span>
                <span class="cinema-step-label">${escapeHtml(ch.shortLabel)}</span>
              </button>
            `,
            ).join('')}
          </div>
          <div class="cinema-readout">
            <span id="cinema-elevation">KOT +0.0 m</span>
            <span class="cinema-readout-pill" id="cinema-pct">00%</span>
          </div>
        </nav>
      </div>
    </section>

    <section class="section projects-section" id="isler" aria-labelledby="isler-title">
      <div class="container">
        <div class="section-header section-header--split">
          <div>
            <div class="section-kicker">${ICONS.layers}<span>Seçili İşler</span></div>
            <h2 class="section-title" id="isler-title">Beş deneyim, tek sahne.</h2>
            <p class="section-subtitle">
              Her projeyi canlı önizlemede veya tek tıkla <strong>tam ekranda</strong> inceleyebilirsin.
            </p>
          </div>
          <div class="filter-bar" role="group" aria-label="Proje kategorileri">
            ${CATEGORY_FILTERS.map(
              (f) => `
              <button
                type="button"
                class="filter-btn${f.id === 'all' ? ' is-active' : ''}"
                data-filter="${f.id}"
                aria-pressed="${f.id === 'all'}"
              >
                ${escapeHtml(f.label)}
              </button>
            `,
            ).join('')}
          </div>
        </div>

        <div class="deck-list" id="deck-list">
          ${renderProjects('all')}
        </div>
      </div>
    </section>

    <section class="section" id="hizmetler" aria-labelledby="hizmetler-title">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker section-kicker--warm">${ICONS.sparkles}<span>Hizmet Paketleri</span></div>
          <h2 class="section-title" id="hizmetler-title">İhtiyacına göre ölçeklenen üretim.</h2>
          <p class="section-subtitle">
            Hızlı tanıtım sayfasından tam özel 3D lansman sahnesine kadar net kapsam ve teslim süreleri.
          </p>
        </div>

        <div class="services-grid">
          ${SERVICES.map(
            (svc, idx) => `
            <article class="service-card glass-card">
              <div class="service-top">
                <span class="service-index">${String(idx + 1).padStart(2, '0')} · ${escapeHtml(svc.price)}</span>
                <span class="delivery-pill">
                  <span class="icon">${ICONS.clock}</span>
                  <span>${escapeHtml(svc.delivery)}</span>
                </span>
              </div>
              <h3 class="service-title">${escapeHtml(svc.title)}</h3>
              <p class="service-summary">${escapeHtml(svc.summary)}</p>
              <ul class="service-list">
                ${svc.features
                  .map(
                    (feat) => `
                  <li>
                    <span class="icon">${ICONS.check}</span>
                    <span>${escapeHtml(feat)}</span>
                  </li>
                `,
                  )
                  .join('')}
              </ul>
              <button
                type="button"
                class="btn btn-accent service-cta"
                data-select-service="${escapeHtml(svc.title)}"
              >
                <span>Bu Paketi Seç</span>
                <span class="icon">${ICONS.chevronRight}</span>
              </button>
            </article>
          `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="surec" aria-labelledby="surec-title">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">${ICONS.clock}<span>Üretim Süreci</span></div>
          <h2 class="section-title" id="surec-title">Dört net adımda yayında.</h2>
        </div>

        <div class="process-rail">
          ${PROCESS_STEPS.map(
            (step, idx) => `
            <article class="process-step glass-card">
              <div class="process-step-head">
                <span class="process-num">${String(idx + 1).padStart(2, '0')}</span>
              </div>
              <h3 class="process-title">${escapeHtml(step.title)}</h3>
              <p class="process-desc">${escapeHtml(step.description)}</p>
            </article>
          `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="brief" aria-labelledby="brief-title">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker section-kicker--warm">${ICONS.whatsapp}<span>Brief &amp; İletişim</span></div>
          <h2 class="section-title" id="brief-title">Birlikte yeni bir şey pişirelim.</h2>
          <p class="section-subtitle">
            Kapsamını seç; mesajın otomatik hazırlansın ve tek tıkla WhatsApp ya da e-posta ile gönder.
          </p>
        </div>

        <div class="brief-grid">
          <div class="brief-card glass-card">
            <div class="brief-form">
              <div class="field-group">
                <label class="field-label" for="brief-name">Ad / Marka</label>
                <input
                  id="brief-name"
                  type="text"
                  placeholder="Örn: Ege Yapı / Selin Yılmaz"
                  autocomplete="name"
                  style="width:100%;min-height:44px;padding:0 14px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid var(--border);color:var(--text);"
                />
              </div>

              <div class="field-group">
                <span class="field-label">Paket Seçimi</span>
                <div class="chip-group" id="brief-services">
                  ${SERVICES.map(
                    (s) => `
                    <button
                      type="button"
                      class="chip-btn${s.title === briefState.service ? ' is-active' : ''}"
                      data-service-chip="${escapeHtml(s.title)}"
                    >${escapeHtml(s.title)}</button>
                  `,
                  ).join('')}
                </div>
              </div>

              <div class="field-group">
                <span class="field-label">Tahmini Bütçe</span>
                <div class="chip-group" id="brief-budgets">
                  ${BUDGET_OPTIONS.map(
                    (b) => `
                    <button
                      type="button"
                      class="chip-btn${b === briefState.budget ? ' is-active' : ''}"
                      data-budget-chip="${escapeHtml(b)}"
                    >${escapeHtml(b)}</button>
                  `,
                  ).join('')}
                </div>
              </div>

              <div class="field-group">
                <span class="field-label">Hedef Süre</span>
                <div class="chip-group" id="brief-timelines">
                  ${TIMELINE_OPTIONS.map(
                    (t) => `
                    <button
                      type="button"
                      class="chip-btn${t === briefState.timeline ? ' is-active' : ''}"
                      data-timeline-chip="${escapeHtml(t)}"
                    >${escapeHtml(t)}</button>
                  `,
                  ).join('')}
                </div>
              </div>

              <div class="field-group">
                <label class="field-label" for="brief-notes">Kısa Proje Notu</label>
                <textarea
                  id="brief-notes"
                  class="brief-textarea"
                  rows="3"
                  placeholder="Aklındaki projeden, elindeki çizim/modelden veya hedeflediğin tarihten kısaca bahset..."
                ></textarea>
              </div>

              <div class="brief-preview">
                <div class="brief-preview-label">Canlı Mesaj Önizlemesi</div>
                <pre class="brief-preview-text" id="brief-preview-text"></pre>
              </div>

              <div class="brief-actions">
                <a id="btn-wa-send" class="btn btn-primary" href="#" target="_blank" rel="noopener noreferrer">
                  <span class="icon">${ICONS.whatsapp}</span>
                  <span>WhatsApp ile Gönder</span>
                </a>
                <a id="btn-mail-send" class="btn btn-secondary" href="#">
                  <span class="icon">${ICONS.mail}</span>
                  <span>E-posta</span>
                </a>
                <button type="button" id="btn-copy-brief" class="btn btn-secondary">
                  <span class="icon">${ICONS.copy}</span>
                  <span>Kopyala</span>
                </button>
              </div>
            </div>
          </div>

          <aside class="qr-card glass-card" id="qr-card" aria-label="QR Kartvizit ve iletişim bilgileri">
            <div class="qr-head">
              <h3 class="qr-title">QR Kartvizit</h3>
              <p class="qr-subtitle">Telefon kamerasıyla tara, portföyü anında aç.</p>
            </div>
            <div class="qr-box">
              <img
                src="./qr/batuhancooks-qr.svg"
                alt="batuhancooks QR kodu"
                width="216"
                height="216"
              />
            </div>
            <div class="qr-actions">
              <a class="btn btn-primary btn-sm" href="./qr/batuhancooks-qr.png" download="batuhancooks-qr.png">
                <span class="icon">${ICONS.download}</span>
                <span>PNG İndir</span>
              </a>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-site">
                <span class="icon">${ICONS.copy}</span>
                <span>Linki Kopyala</span>
              </button>
            </div>

            <div class="profile-links">
              <div class="profile-link">
                <span class="icon">${ICONS.mapPin}</span>
                <span class="profile-link-text">${PROFILE.location}</span>
              </div>
              <a class="profile-link" href="https://wa.me/${PROFILE.whatsappNumber}" target="_blank" rel="noopener noreferrer">
                <span class="icon">${ICONS.whatsapp}</span>
                <span class="profile-link-text">${PROFILE.phoneDisplay}</span>
              </a>
              <a class="profile-link" href="mailto:${PROFILE.email}">
                <span class="icon">${ICONS.mail}</span>
                <span class="profile-link-text">${PROFILE.email}</span>
              </a>
              <a class="profile-link" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">
                <span class="icon">${ICONS.github}</span>
                <span class="profile-link-text">github.com/batuhanerbenn03</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-copy">© 2026 ${PROFILE.brand} · ${PROFILE.fullName}</div>
      <div class="footer-meta">${PROFILE.location} · ${PROFILE.phoneDisplay} · Müzik: Mixkit (telifsiz)</div>
    </div>
  </footer>

  <dialog class="preview-dialog" id="preview-dialog" aria-labelledby="preview-title">
    <div class="preview-header">
      <div class="preview-title-group">
        <h3 class="preview-title" id="preview-title"></h3>
        <span id="preview-badge"></span>
      </div>
      <div class="preview-controls" id="preview-controls"></div>
    </div>
    <div class="preview-body" id="preview-body"></div>
  </dialog>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

const cinemaWrapperEl = document.getElementById('cinema-wrapper')!;
const plateEls = Array.from(document.querySelectorAll<HTMLElement>('[data-cinema-plate]'));
const overlayEls = Array.from(document.querySelectorAll<HTMLElement>('[data-cinema-overlay]'));
const stepBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cinema-jump]'));
const elevationEl = document.getElementById('cinema-elevation')!;
const pctEl = document.getElementById('cinema-pct')!;
const scrollBeamEl = document.getElementById('scroll-beam');

const audioPillEl = document.getElementById('audio-pill')!;
const audioToggleBtn = document.getElementById('btn-audio-toggle')!;
const audioToggleIcon = document.getElementById('audio-toggle-icon')!;
const audioTrackNameEl = document.getElementById('audio-track-name')!;
const audioNextBtn = document.getElementById('btn-audio-next')!;

const deckListEl = document.getElementById('deck-list')!;
const filterBarEl = document.querySelector<HTMLElement>('.filter-bar')!;
const clockEl = document.getElementById('izmir-clock')!;
const dialogEl = document.getElementById('preview-dialog') as HTMLDialogElement;
const previewTitleEl = document.getElementById('preview-title')!;
const previewBadgeEl = document.getElementById('preview-badge')!;
const previewControlsEl = document.getElementById('preview-controls')!;
const previewBodyEl = document.getElementById('preview-body')!;
const toastEl = document.getElementById('toast')!;

const nameInput = document.getElementById('brief-name') as HTMLInputElement;
const notesInput = document.getElementById('brief-notes') as HTMLTextAreaElement;
const previewTextEl = document.getElementById('brief-preview-text')!;
const waSendBtn = document.getElementById('btn-wa-send') as HTMLAnchorElement;
const mailSendBtn = document.getElementById('btn-mail-send') as HTMLAnchorElement;
const copyBriefBtn = document.getElementById('btn-copy-brief')!;
const copySiteBtn = document.getElementById('btn-copy-site')!;

function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  if (toastTimer !== undefined) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2400);
}

// ---------------------------------------------------------------------------
// 950svh Photorealistic Cinema Scrollytelling
// ---------------------------------------------------------------------------
const cinemaStage = new CinemaScrollStage(cinemaWrapperEl, plateEls, (snap) => {
  overlayEls.forEach((el) => {
    const idx = Number(el.dataset.cinemaOverlay ?? '-1');
    el.classList.toggle('is-active', idx === snap.activeOverlayIndex);
  });
  stepBtns.forEach((btn, i) => {
    btn.classList.toggle('is-active', i === snap.activePlateIndex);
  });
  elevationEl.textContent = `KOT +${snap.elevationM.toFixed(1)} m`;
  pctEl.textContent = `${String(Math.round(snap.progress * 100)).padStart(2, '0')}%`;
});

stepBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetP = Number(btn.dataset.cinemaJump ?? '0');
    cinemaStage.jumpToProgress(targetP);
  });
});

// Top luminous scroll beam synced to total page height
let beamRaf = 0;
function updateScrollBeam(): void {
  beamRaf = 0;
  if (!scrollBeamEl) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.max(0, Math.min(1, window.scrollY / max));
  scrollBeamEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
}
function onPageScroll(): void {
  if (beamRaf !== 0) return;
  beamRaf = window.requestAnimationFrame(updateScrollBeam);
}
window.addEventListener('scroll', onPageScroll, { passive: true });
updateScrollBeam();

// ---------------------------------------------------------------------------
// Royalty-Free Audio Player (Driving Ambition & Valley Sunset)
// ---------------------------------------------------------------------------
const audioPlayer = new AmbientAudioPlayer();
const unsubscribeAudio = audioPlayer.onStateChange((state) => {
  audioPillEl.classList.toggle('is-playing', state.isPlaying);
  audioToggleIcon.innerHTML = state.isPlaying ? ICONS.volumeOn : ICONS.volumeOff;
  audioTrackNameEl.textContent = state.track.title;
});

audioToggleBtn.addEventListener('click', () => {
  void audioPlayer.toggle().then((playing) => {
    const st = audioPlayer.getState();
    showToast(playing ? `Çalıyor: ${st.track.title}` : 'Müzik duraklatıldı');
  });
});

audioNextBtn.addEventListener('click', () => {
  void audioPlayer.nextTrack().then(() => {
    const st = audioPlayer.getState();
    showToast(`Parça: ${st.track.title}`);
  });
});

// ---------------------------------------------------------------------------
// Brief Builder & True Fullscreen Preview Modal
// ---------------------------------------------------------------------------
function updateBriefPreview(): void {
  const message = buildBriefMessage({
    name: briefState.name,
    service: briefState.service,
    budget: briefState.budget,
    timeline: briefState.timeline,
    notes: briefState.notes,
  });
  previewTextEl.textContent = message;
  waSendBtn.href = buildWhatsAppUrl(message);
  mailSendBtn.href = buildMailtoUrl(
    `batuhancooks Brief — ${briefState.service}`,
    message,
  );
}

function syncChipActive(containerId: string, attr: string, value: string): void {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll<HTMLButtonElement>(`button[${attr}]`).forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute(attr) === value);
  });
}

function isDialogFullscreen(): boolean {
  return document.fullscreenElement === dialogEl || isFullscreenFallback;
}

function updateFullscreenButton(): void {
  const fsBtn = document.getElementById('btn-fullscreen-dialog');
  if (!fsBtn) return;
  const active = isDialogFullscreen();
  fsBtn.innerHTML = `<span class="icon">${active ? ICONS.minimize : ICONS.maximize}</span>`;
  fsBtn.setAttribute('aria-label', active ? 'Tam ekrandan çık' : 'Tam ekran aç');
  fsBtn.setAttribute('title', active ? 'Tam ekrandan çık' : 'Tam ekran');
}

function toggleDialogFullscreen(): void {
  if (document.fullscreenElement === dialogEl) {
    void document.exitFullscreen().catch(() => {
      isFullscreenFallback = false;
      dialogEl.classList.remove('is-fullscreen');
      updateFullscreenButton();
    });
    return;
  }
  if (isFullscreenFallback) {
    isFullscreenFallback = false;
    dialogEl.classList.remove('is-fullscreen');
    updateFullscreenButton();
    return;
  }
  if (typeof dialogEl.requestFullscreen === 'function') {
    dialogEl.requestFullscreen().catch(() => {
      isFullscreenFallback = true;
      dialogEl.classList.add('is-fullscreen');
      updateFullscreenButton();
    });
  } else {
    isFullscreenFallback = true;
    dialogEl.classList.add('is-fullscreen');
    updateFullscreenButton();
  }
}

document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement !== dialogEl && !isFullscreenFallback) {
    dialogEl.classList.remove('is-fullscreen');
  }
  updateFullscreenButton();
});

function destroyIframe(): void {
  const existing = previewBodyEl.querySelector('iframe');
  if (existing) {
    existing.src = 'about:blank';
    existing.remove();
  }
  isIframeMounted = false;
}

function renderGalleryModal(project: ProjectItem): void {
  destroyIframe();
  const safeIdx = Math.max(0, Math.min(project.gallery.length - 1, activeGalleryIdx));
  const activeName = project.gallery[safeIdx] ?? 'saat';
  const thumbs =
    project.gallery.length > 1
      ? `<div class="gallery-thumbs">
          ${project.gallery
            .map(
              (name, i) => `
            <button
              type="button"
              class="gallery-thumb${i === safeIdx ? ' is-active' : ''}"
              data-thumb-idx="${i}"
              aria-label="${escapeHtml(project.title)} görsel ${i + 1}"
            >
              <img src="${escapeHtml(mediaThumb(name))}" alt="" loading="lazy" />
            </button>
          `,
            )
            .join('')}
        </div>`
      : '';

  previewBodyEl.innerHTML = `
    <div class="gallery-stage">
      <img src="${escapeHtml(mediaFull(activeName))}" alt="${escapeHtml(project.coverAlt)}" />
    </div>
    <p class="gallery-caption">${escapeHtml(project.summary)} · ${escapeHtml(project.metric)}</p>
    ${thumbs}
  `;
}

function mountLiveIframe(title: string, url: string): void {
  destroyIframe();
  previewBodyEl.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.className = 'preview-iframe';
  iframe.src = url;
  iframe.title = `${title} canlı önizleme`;
  iframe.allow = 'fullscreen; autoplay';
  iframe.loading = 'eager';
  previewBodyEl.appendChild(iframe);
  isIframeMounted = true;
}

function openProjectModal(projectId: string, mode: 'demo' | 'gallery', demoIdx = 0): void {
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return;
  currentProject = project;
  activeGalleryIdx = 0;

  const selectedDemo = project.demos[demoIdx] ?? project.demos[0] ?? null;
  previewTitleEl.textContent = project.title;
  previewBadgeEl.innerHTML =
    mode === 'demo' && selectedDemo
      ? `<span class="live-badge"><span class="live-dot" aria-hidden="true"></span><span>${escapeHtml(selectedDemo.label)}</span></span>`
      : `<span class="deck-counter">${escapeHtml(project.metric)}</span>`;

  const externalBtn = selectedDemo
    ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(selectedDemo.url)}" target="_blank" rel="noopener noreferrer">
        <span class="icon">${ICONS.external}</span>
        <span>Yeni Sekme</span>
      </a>`
    : '';
  previewControlsEl.innerHTML = `
    ${externalBtn}
    <button type="button" class="btn-icon" id="btn-fullscreen-dialog" aria-label="Tam ekran aç" title="Tam ekran">
      <span class="icon">${ICONS.maximize}</span>
    </button>
    <button type="button" class="btn-icon" id="btn-close-dialog" aria-label="Önizlemeyi kapat">
      <span class="icon">${ICONS.close}</span>
    </button>
  `;
  document.getElementById('btn-fullscreen-dialog')?.addEventListener('click', toggleDialogFullscreen);
  document.getElementById('btn-close-dialog')?.addEventListener('click', () => {
    dialogEl.close();
  });

  if (mode === 'demo' && selectedDemo) {
    mountLiveIframe(project.title, selectedDemo.url);
  } else {
    renderGalleryModal(project);
  }

  if (!dialogEl.open) {
    dialogEl.showModal();
  }
  updateFullscreenButton();
}

dialogEl.addEventListener('close', () => {
  if (document.fullscreenElement === dialogEl) {
    void document.exitFullscreen().catch(() => {});
  }
  isFullscreenFallback = false;
  dialogEl.classList.remove('is-fullscreen');
  destroyIframe();
  previewBodyEl.innerHTML = '';
  currentProject = null;
});

dialogEl.addEventListener('click', (ev) => {
  if (ev.target === dialogEl) {
    dialogEl.close();
  }
});

previewBodyEl.addEventListener('click', (ev) => {
  const thumb = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-thumb-idx]');
  if (!thumb || !currentProject || isIframeMounted) return;
  activeGalleryIdx = Number(thumb.dataset.thumbIdx ?? '0');
  renderGalleryModal(currentProject);
});

filterBarEl.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]');
  if (!btn) return;
  const next = btn.dataset.filter as ProjectCategory;
  if (!next || next === activeCategory) return;
  activeCategory = next;
  filterBarEl.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
    const isAct = b.dataset.filter === next;
    b.classList.toggle('is-active', isAct);
    b.setAttribute('aria-pressed', String(isAct));
  });
  deckListEl.innerHTML = renderProjects(next);
});

deckListEl.addEventListener('click', (ev) => {
  const demoBtn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-open-project]');
  if (demoBtn) {
    const id = demoBtn.dataset.openProject;
    const dIdx = Number(demoBtn.dataset.demoIdx ?? '0');
    if (id) openProjectModal(id, 'demo', dIdx);
    return;
  }
  const galleryBtn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-open-gallery]');
  if (galleryBtn) {
    const id = galleryBtn.dataset.openGallery;
    if (id) openProjectModal(id, 'gallery', 0);
  }
});

document.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-select-service]');
  if (!btn) return;
  const title = btn.dataset.selectService;
  if (!title) return;
  briefState.service = title;
  syncChipActive('brief-services', 'data-service-chip', title);
  updateBriefPreview();
  document.getElementById('brief')?.scrollIntoView({ behavior: 'smooth' });
  showToast(`${title} paketi seçildi`);
});

nameInput.addEventListener('input', () => {
  briefState.name = nameInput.value;
  updateBriefPreview();
});
notesInput.addEventListener('input', () => {
  briefState.notes = notesInput.value;
  updateBriefPreview();
});

document.getElementById('brief-services')?.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-service-chip]');
  if (!btn || !btn.dataset.serviceChip) return;
  briefState.service = btn.dataset.serviceChip;
  syncChipActive('brief-services', 'data-service-chip', briefState.service);
  updateBriefPreview();
});

document.getElementById('brief-budgets')?.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-budget-chip]');
  if (!btn || !btn.dataset.budgetChip) return;
  briefState.budget = btn.dataset.budgetChip;
  syncChipActive('brief-budgets', 'data-budget-chip', briefState.budget);
  updateBriefPreview();
});

document.getElementById('brief-timelines')?.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-timeline-chip]');
  if (!btn || !btn.dataset.timelineChip) return;
  briefState.timeline = btn.dataset.timelineChip;
  syncChipActive('brief-timelines', 'data-timeline-chip', briefState.timeline);
  updateBriefPreview();
});

copyBriefBtn.addEventListener('click', () => {
  const msg = previewTextEl.textContent ?? '';
  navigator.clipboard?.writeText(msg).then(
    () => showToast('Brief metni panoya kopyalandı'),
    () => showToast('Metni seçip Ctrl+C ile kopyalayabilirsin'),
  );
});

copySiteBtn.addEventListener('click', () => {
  navigator.clipboard?.writeText(PROFILE.siteUrl).then(
    () => showToast('Site linki kopyalandı'),
    () => showToast(PROFILE.siteUrl),
  );
});

const stopSpotlight = initCursorSpotlight('.glass-card');
updateBriefPreview();

const clockTimer = window.setInterval(() => {
  clockEl.textContent = getIzmirTime();
}, 1000);

window.addEventListener('beforeunload', () => {
  window.clearInterval(clockTimer);
  window.removeEventListener('scroll', onPageScroll);
  if (beamRaf !== 0) window.cancelAnimationFrame(beamRaf);
  unsubscribeAudio();
  audioPlayer.dispose();
  cinemaStage.dispose();
  destroyIframe();
  stopSpotlight();
});
