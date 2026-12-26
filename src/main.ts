import './styles/main.css';
import { initCursorSpotlight, initDepthDeck, type DepthDeckController } from './core/depthDeck';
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
  SCOPE_CHIPS,
  SERVICES,
  TIMELINE_OPTIONS,
  buildBriefMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from './data/services';
import { ICONS } from './ui/icons';

interface BriefState {
  name: string;
  contact: string;
  service: string;
  budget: string;
  timeline: string;
  scopes: Set<string>;
  notes: string;
}

const briefState: BriefState = {
  name: '',
  contact: '',
  service: SERVICES[1].title,
  budget: BUDGET_OPTIONS[1],
  timeline: TIMELINE_OPTIONS[1],
  scopes: new Set<string>(['3D Mimari Sunum', 'Scroll Hikâye Motoru']),
  notes: '',
};

let activeCategory: ProjectCategory = 'all';
let currentProject: ProjectItem | null = null;
let activeGalleryIdx = 0;
let isIframeMounted = false;
let depthDeck: DepthDeckController | null = null;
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

function renderProjects(category: ProjectCategory): string {
  const filtered =
    category === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  return filtered
    .map((project, idx) => {
      const counter = `${String(idx + 1).padStart(2, '0')} / ${String(filtered.length).padStart(2, '0')}`;
      const liveBadge = project.isLiveDemo
        ? `<span class="live-badge"><span class="live-dot" aria-hidden="true"></span><span>Canlı</span></span>`
        : `<span class="deck-counter">${project.gallery.length} Görsel</span>`;
      const actionLabel = project.isLiveDemo ? 'Canlı İncele' : 'Galeriyi Aç';
      const externalLink = project.demoUrl
        ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer">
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
                    src="${escapeHtml(project.cover)}"
                    alt="${escapeHtml(project.coverAlt)}"
                    loading="${idx === 0 ? 'eager' : 'lazy'}"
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
                  <span class="deck-year">${escapeHtml(project.metric)} · ${escapeHtml(project.year)}</span>
                </div>
                <h3 class="deck-title">${escapeHtml(project.title)}</h3>
                <p class="deck-desc">${escapeHtml(project.description)}</p>
                <div class="tag-list">
                  ${project.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
                </div>
                <div class="deck-actions">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    data-open-project="${escapeHtml(project.id)}"
                  >
                    <span class="icon">${project.isLiveDemo ? ICONS.play : ICONS.layers}</span>
                    <span>${actionLabel}</span>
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
      <div class="clock-pill" title="İzmir yerel saati">
        <span class="clock-dot" aria-hidden="true"></span>
        <span id="izmir-clock">${getIzmirTime()}</span>
      </div>
      <a class="btn btn-primary btn-sm nav-cta" href="#brief">
        <span>Brief Oluştur</span>
        <span class="icon">${ICONS.arrowUpRight}</span>
      </a>
    </div>
  </header>

  <main id="top">
    <section class="hero" aria-label="Giriş">
      <div class="hero-orbits" aria-hidden="true">
        <div class="hero-orbit hero-orbit--blue"></div>
        <div class="hero-orbit hero-orbit--warm"></div>
        <div class="hero-orbit hero-orbit--ring"></div>
        <div class="hero-orbit hero-orbit--core"></div>
      </div>

      <div class="container hero-inner">
        <div class="hero-eyebrow">
          <span class="icon">${ICONS.sparkles}</span>
          <span>${PROFILE.fullName} · ${PROFILE.location}</span>
        </div>
        <h1 class="hero-title">Fikirleri kodla<br />pişiriyorum.</h1>
        <p class="hero-subtitle">
          Mimari görselleştirme, prosedürel 3D sahneler ve sıfır kasmalı Apple-style web deneyimleri — tek bir vitrinde.
        </p>
        <p class="hero-signature">
          ${PROFILE.role}
        </p>
        <div class="hero-actions">
          <a href="#isler" class="btn btn-primary">
            <span>Projeleri İncele</span>
            <span class="icon">${ICONS.arrowUpRight}</span>
          </a>
          <a href="#qr-card" class="btn btn-secondary">
            <span class="icon">${ICONS.qr}</span>
            <span>QR Kartvizit</span>
          </a>
        </div>
        <div class="hero-metrics">
          <div class="metric-card glass-card">
            <span class="metric-value">5</span>
            <span class="metric-label">Amiral Proje</span>
          </div>
          <div class="metric-card glass-card">
            <span class="metric-value">25</span>
            <span class="metric-label">Scroll Motoru</span>
          </div>
          <div class="metric-card glass-card">
            <span class="metric-value">60 FPS</span>
            <span class="metric-label">Hedef Akıcılık</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section projects-section" id="isler" aria-labelledby="isler-title">
      <div class="container">
        <div class="section-header section-header--split">
          <div>
            <div class="section-kicker">${ICONS.layers}<span>Seçili İşler · Kinetik Depth-Deck</span></div>
            <h2 class="section-title" id="isler-title">Beş deneyim, tek sahne.</h2>
            <p class="section-subtitle">
              Ağır 3D sahneler yalnızca sen açtığında yüklenir; kapatıldığında bellekten tamamen boşaltılır.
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
            Hızlı satış vitrininden tam özel WebGL laboratuvarına kadar net kapsam ve teslim süreleri.
          </p>
        </div>

        <div class="services-grid">
          ${SERVICES.map(
            (svc) => `
            <article class="service-card glass-card">
              <div class="service-top">
                <span class="service-index">${escapeHtml(svc.indexLabel)}</span>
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
            (step) => `
            <article class="process-step glass-card">
              <div class="process-step-head">
                <span class="process-num">${escapeHtml(step.indexLabel)}</span>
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
                <label class="field-label" for="brief-contact">Telefon veya E-posta</label>
                <input
                  id="brief-contact"
                  type="text"
                  placeholder="05xx xxx xx xx veya ad@marka.com"
                  autocomplete="email"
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
                <span class="field-label">Kapsam</span>
                <div class="chip-group" id="brief-scopes">
                  ${SCOPE_CHIPS.map(
                    (chip) => `
                    <button
                      type="button"
                      class="chip-btn${briefState.scopes.has(chip) ? ' is-active' : ''}"
                      data-scope-chip="${escapeHtml(chip)}"
                    >${escapeHtml(chip)}</button>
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
              <a class="profile-link" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">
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
      <div class="footer-meta">${PROFILE.location} · ${PROFILE.phoneDisplay} · GitHub Pages</div>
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
const contactInput = document.getElementById('brief-contact') as HTMLInputElement;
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

function updateBriefPreview(): void {
  const message = buildBriefMessage({
    name: briefState.name,
    contact: briefState.contact,
    service: briefState.service,
    budget: briefState.budget,
    timeline: briefState.timeline,
    scopes: Array.from(briefState.scopes),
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
  const activeSrc = project.gallery[safeIdx] ?? project.cover;
  const thumbs =
    project.gallery.length > 1
      ? `<div class="gallery-thumbs">
          ${project.gallery
            .map(
              (src, i) => `
            <button
              type="button"
              class="gallery-thumb${i === safeIdx ? ' is-active' : ''}"
              data-thumb-idx="${i}"
              aria-label="${escapeHtml(project.title)} görsel ${i + 1}"
            >
              <img src="${escapeHtml(src)}" alt="" loading="lazy" />
            </button>
          `,
            )
            .join('')}
        </div>`
      : '';

  previewBodyEl.innerHTML = `
    <div class="gallery-stage">
      <img src="${escapeHtml(activeSrc)}" alt="${escapeHtml(project.coverAlt)}" />
    </div>
    <p class="gallery-caption">${escapeHtml(project.summary)} · ${escapeHtml(project.metric)}</p>
    ${thumbs}
  `;
}

function renderPosterOrLaunch(project: ProjectItem): void {
  if (!project.demoUrl) {
    renderGalleryModal(project);
    return;
  }
  destroyIframe();
  previewBodyEl.innerHTML = `
    <div class="gallery-stage" style="position:relative;">
      <img src="${escapeHtml(project.cover)}" alt="${escapeHtml(project.coverAlt)}" />
      <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,6,8,0.45);backdrop-filter:blur(6px);">
        <button type="button" class="btn btn-primary" id="btn-launch-iframe">
          <span class="icon">${ICONS.play}</span>
          <span>Canlı Deneyimi Başlat</span>
        </button>
      </div>
    </div>
    <p class="gallery-caption">Performans için canlı 3D / web sahnesi yalnızca tıkladığında belleğe yüklenir.</p>
  `;
  const launchBtn = document.getElementById('btn-launch-iframe');
  launchBtn?.addEventListener('click', () => {
    mountLiveIframe(project);
  });
}

function mountLiveIframe(project: ProjectItem): void {
  if (!project.demoUrl) return;
  destroyIframe();
  previewBodyEl.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.className = 'preview-iframe';
  iframe.src = project.demoUrl;
  iframe.title = `${project.title} canlı önizleme`;
  iframe.allow = 'fullscreen; autoplay';
  iframe.loading = 'eager';
  previewBodyEl.appendChild(iframe);
  isIframeMounted = true;
}

function openProjectModal(projectId: string): void {
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return;
  currentProject = project;
  activeGalleryIdx = 0;

  previewTitleEl.textContent = project.title;
  previewBadgeEl.innerHTML = project.isLiveDemo
    ? `<span class="live-badge"><span class="live-dot" aria-hidden="true"></span><span>Canlı</span></span>`
    : `<span class="deck-counter">${escapeHtml(project.metric)}</span>`;

  const externalBtn = project.demoUrl
    ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(project.demoUrl)}" target="_blank" rel="noopener noreferrer">
        <span class="icon">${ICONS.external}</span>
        <span>Yeni Sekme</span>
      </a>`
    : '';
  previewControlsEl.innerHTML = `
    ${externalBtn}
    <button type="button" class="btn-icon" id="btn-close-dialog" aria-label="Önizlemeyi kapat">
      <span class="icon">${ICONS.close}</span>
    </button>
  `;
  document.getElementById('btn-close-dialog')?.addEventListener('click', () => {
    dialogEl.close();
  });

  if (project.isLiveDemo) {
    renderPosterOrLaunch(project);
  } else {
    renderGalleryModal(project);
  }

  if (!dialogEl.open) {
    dialogEl.showModal();
  }
}

dialogEl.addEventListener('close', () => {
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

// Category filter clicks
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
  depthDeck?.refresh();
});

// Delegate project open clicks
deckListEl.addEventListener('click', (ev) => {
  const openBtn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-open-project]');
  if (!openBtn) return;
  const id = openBtn.dataset.openProject;
  if (id) openProjectModal(id);
});

// Service package select -> scroll to brief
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

// Brief inputs & chips
nameInput.addEventListener('input', () => {
  briefState.name = nameInput.value;
  updateBriefPreview();
});
contactInput.addEventListener('input', () => {
  briefState.contact = contactInput.value;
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

document.getElementById('brief-scopes')?.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-scope-chip]');
  const val = btn?.dataset.scopeChip;
  if (!btn || !val) return;
  if (briefState.scopes.has(val)) {
    briefState.scopes.delete(val);
    btn.classList.remove('is-active');
  } else {
    briefState.scopes.add(val);
    btn.classList.add('is-active');
  }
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

// Initialize motion systems
depthDeck = initDepthDeck({ beamSelector: '#scroll-beam', sceneSelector: '.deck-scene' });
const stopSpotlight = initCursorSpotlight('.glass-card');
updateBriefPreview();

const clockTimer = window.setInterval(() => {
  clockEl.textContent = getIzmirTime();
}, 1000);

window.addEventListener('beforeunload', () => {
  window.clearInterval(clockTimer);
  destroyIframe();
  depthDeck?.dispose();
  stopSpotlight();
});
