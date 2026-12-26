import './styles/main.css';
import { initCursorSpotlight, initDepthDeck } from './core/depthDeck';
import {
  CATEGORY_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from './data/projects';
import {
  BUDGET_OPTIONS,
  BUSINESS_TYPES,
  HELLO_MESSAGE,
  PROCESS_STEPS,
  PROFILE,
  SERVICES,
  SKILLS,
  TIMELINE_OPTIONS,
  buildBriefMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from './data/services';
import { ICONS } from './ui/icons';

const brief = { name: '', service: '', budget: '', timeline: '', notes: '' };
type ChipField = 'service' | 'budget' | 'timeline';

let activeCategory: ProjectCategory = 'all';
let currentProject: ProjectItem | null = null;
let toastTimer: number | undefined;

const appEl = document.getElementById('app');
if (!appEl) {
  throw new Error('batuhancooks mount element missing.');
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const media = (name: string): string => `./media/${name}.webp`;
const helloUrl = escapeHtml(buildWhatsAppUrl(HELLO_MESSAGE));

function renderProjects(category: ProjectCategory): string {
  return PROJECTS.filter((p) => category === 'all' || p.category === category)
    .map((project, idx) => {
      const id = escapeHtml(project.id);
      const cover = project.gallery[0];
      const demoButtons = project.demos
        .map(
          (demo, i) => `
            <button type="button" class="btn ${i === 0 ? 'btn-primary' : 'btn-secondary'} btn-sm" data-open-project="${id}" data-demo="${i}">
              <span class="icon">${i === 0 ? ICONS.play : ICONS.layers}</span>
              <span>${escapeHtml(demo.label)}</span>
            </button>`,
        )
        .join('');
      const galleryButton =
        project.gallery.length > 1
          ? `<button type="button" class="btn ${project.demos.length ? 'btn-ghost' : 'btn-primary'} btn-sm" data-open-project="${id}">
              <span>Görsellere bak</span>
            </button>`
          : '';

      return `
        <article class="deck-scene" data-project-id="${id}">
          <div class="deck-sticky">
            <div class="deck-card glass-card">
              <div class="deck-media">
                <div class="deck-media-inner">
                  <img
                    src="${media(cover)}"
                    srcset="${media(`${cover}_k`)} 720w, ${media(cover)} 1440w"
                    sizes="(max-width: 960px) 92vw, 640px"
                    width="1440"
                    height="900"
                    alt="${escapeHtml(project.coverAlt)}"
                    loading="${idx === 0 ? 'eager' : 'lazy'}"
                    decoding="async"
                  />
                </div>
                <div class="deck-badges"><span class="deck-counter">Örnek proje</span></div>
              </div>
              <div class="deck-content">
                <div class="deck-meta">
                  <span class="deck-kicker">${escapeHtml(project.categoryLabel)}</span>
                  <span class="deck-year">${escapeHtml(project.metric)}</span>
                </div>
                <h3 class="deck-title">${escapeHtml(project.title)}</h3>
                <p class="deck-desc">${escapeHtml(project.summary)}</p>
                <ul class="service-list deck-points">
                  ${project.points
                    .map((p) => `<li><span class="icon">${ICONS.check}</span><span>${escapeHtml(p)}</span></li>`)
                    .join('')}
                </ul>
                <div class="deck-actions">${demoButtons}${galleryButton}</div>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderChips(field: ChipField, options: readonly string[]): string {
  return `<div class="chip-group" role="group" aria-labelledby="label-${field}">
    ${options
      .map(
        (o) =>
          `<button type="button" class="chip-btn" aria-pressed="false" data-field="${field}" data-value="${escapeHtml(o)}">${escapeHtml(o)}</button>`,
      )
      .join('')}
  </div>`;
}

appEl.innerHTML = `
  <header class="top-nav" role="banner">
    <a href="#top" class="brand" aria-label="batuhancooks ana sayfa">
      <span class="brand-mark">${ICONS.flame}</span>
      <span>${PROFILE.brand}</span>
    </a>
    <nav class="nav-links" aria-label="Ana menü">
      <a class="nav-link" href="#ben">Ben kimim</a>
      <a class="nav-link" href="#isler">Örnekler</a>
      <a class="nav-link" href="#hizmetler">Paketler</a>
      <a class="nav-link" href="#surec">Nasıl çalışır</a>
      <a class="nav-link" href="#brief">İletişim</a>
    </nav>
    <a class="btn btn-primary btn-sm nav-cta" href="${helloUrl}" target="_blank" rel="noopener noreferrer">
      <span class="icon">${ICONS.whatsapp}</span>
      <span>WhatsApp'tan yaz</span>
    </a>
  </header>

  <main id="top">
    <section class="acilis" id="acilis" aria-label="Giriş">
      <div class="acilis-sahne">
        <canvas aria-hidden="true"></canvas>
        <div class="telefon" aria-hidden="true">
          <span class="telefon-ad">Projenizin adı</span>
          <span class="telefon-alt"><i>Kat seç</i><i>360° gez</i><b>Bilgi al</b></span>
        </div>
        <div class="acilis-yazi" data-a="-1" data-z=".11">
          <h1>Binanızı yapılmadan gezdiriyorum.</h1>
          <p>Ben Batuhan. İnşaat firmaları ve butik oteller için 3D tanıtımlar hazırlıyorum.</p>
        </div>
        <div class="acilis-yazi acilis-alt" data-a=".13" data-z=".25">
          <h2>Bana çiziminizi gönderirsiniz.</h2>
          <p>Kat planı yeter. Elinizde 3D model varsa daha hızlı başlarız.</p>
        </div>
        <div class="acilis-yazi" data-a=".31" data-z=".48">
          <h2>Kat kat ayağa kalkar.</h2>
          <p>Ölçüler çizimden gelir: balkonu, cephesi, her dairenin yeri.</p>
        </div>
        <div class="acilis-yazi" data-a=".54" data-z=".77">
          <h2>Temel atılmadan manzarası hazır.</h2>
          <p>Güneşi, denizi ve sokağıyla.</p>
        </div>
        <div class="acilis-yazi acilis-son" data-a=".87" data-z="2">
          <h2>Sonra müşterinizin cebine girer.</h2>
          <p>Bağlantıya dokunur, binayı gezer, size WhatsApp'tan yazar.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#isler">Örnekleri gez</a>
            <a class="btn btn-secondary" href="${helloUrl}" target="_blank" rel="noopener noreferrer">
              <span class="icon">${ICONS.whatsapp}</span>
              <span>WhatsApp'tan yaz</span>
            </a>
          </div>
        </div>
        <a class="acilis-atla" href="#isler">Hikâyeyi atla</a>
      </div>
    </section>

    <section class="section" id="ben" aria-labelledby="ben-title">
      <div class="container ben-grid">
        <div>
          <h2 class="section-title" id="ben-title">Merhaba, ben Batuhan Erben.</h2>
          <p class="ben-metin">
            Dokuz Eylül Üniversitesi'nde Şehir ve Bölge Planlama okuyorum, son sınıftayım. Kat planını, kesiti ve imar çizimini bildiğim için projenizi bana baştan anlatmanız gerekmez.
          </p>
          <p class="ben-metin">
            Modeli, görselleri ve siteyi kendim yapıyorum. Arada ajans yok: sorunuzu da değişiklik isteğinizi de doğrudan bana yazarsınız.
          </p>
          <a class="btn btn-primary" href="${helloUrl}" target="_blank" rel="noopener noreferrer">
            <span class="icon">${ICONS.whatsapp}</span>
            <span>Bana yazın</span>
          </a>
        </div>
        <div>
          <h3 class="ben-alt">Neler yapıyorum? Dokunun, açılsın.</h3>
          <ul class="ben-liste">
            ${SKILLS.map(
              (s) => `
              <li>
                <button type="button" data-open-project="${s.projectId}" data-demo="${s.demo}">
                  <span><strong>${escapeHtml(s.title)}</strong><small>${escapeHtml(s.text)}</small></span>
                  <span class="icon">${ICONS.chevronRight}</span>
                </button>
              </li>`,
            ).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="section projects-section" id="isler" aria-labelledby="isler-title">
      <div class="container">
        <div class="section-header section-header--split">
          <div>
            <h2 class="section-title" id="isler-title">Müşterinizin göreceği ekranı deneyin.</h2>
            <p class="section-subtitle">
              Aşağıdakiler ne yapabildiğimi göstermek için hazırladığım örnek projelerdir.
            </p>
          </div>
          <div class="filter-bar" role="group" aria-label="Proje türü">
            ${CATEGORY_FILTERS.map(
              (f) =>
                `<button type="button" class="filter-btn${f.id === 'all' ? ' is-active' : ''}" data-filter="${f.id}" aria-pressed="${f.id === 'all'}">${escapeHtml(f.label)}</button>`,
            ).join('')}
          </div>
        </div>
        <div class="deck-list" id="deck-list">${renderProjects('all')}</div>
      </div>
    </section>

    <section class="section" id="hizmetler" aria-labelledby="hizmetler-title">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title" id="hizmetler-title">Size hangisi uygun?</h2>
          <p class="section-subtitle">Kesin fiyat, projenin büyüklüğüne ve elinizdeki çizimlere göre netleşir.</p>
        </div>
        <div class="services-grid">
          ${SERVICES.map(
            (svc) => `
            <article class="service-card glass-card">
              <h3 class="service-title">${escapeHtml(svc.title)}</h3>
              <span class="delivery-pill"><span class="icon">${ICONS.clock}</span><span>${escapeHtml(svc.delivery)}</span></span>
              <p class="service-price">${escapeHtml(svc.price)}<small> başlangıç</small></p>
              <p class="service-summary">${escapeHtml(svc.summary)}</p>
              <ul class="service-list">
                ${svc.features
                  .map((feat) => `<li><span class="icon">${ICONS.check}</span><span>${escapeHtml(feat)}</span></li>`)
                  .join('')}
              </ul>
              <a class="btn btn-accent service-cta" target="_blank" rel="noopener noreferrer" href="${escapeHtml(
                buildWhatsAppUrl(`Merhaba Batuhan, "${svc.title}" paketi için bilgi almak istiyorum.`),
              )}">
                <span class="icon">${ICONS.whatsapp}</span>
                <span>Bu paketi sor</span>
              </a>
            </article>
          `,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="surec" aria-labelledby="surec-title">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title" id="surec-title">Dört adımda yayında.</h2>
        </div>
        <ol class="process-rail">
          ${PROCESS_STEPS.map(
            (step, i) => `
            <li class="process-step glass-card">
              <span class="process-num">${i + 1}</span>
              <div>
                <h3 class="process-title">${escapeHtml(step.title)}</h3>
                <p class="process-desc">${escapeHtml(step.description)}</p>
              </div>
            </li>
          `,
          ).join('')}
        </ol>
      </div>
    </section>

    <section class="section" id="brief" aria-labelledby="brief-title">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title" id="brief-title">Projenizi anlatın.</h2>
          <p class="section-subtitle">Mesajınız hazırlanır, siz yalnızca WhatsApp'ta gönder tuşuna basarsınız.</p>
        </div>

        <div class="brief-grid">
          <div class="brief-card glass-card brief-form">
            <div class="field-group">
              <label class="field-label" for="brief-name">Adınız veya firmanız</label>
              <input id="brief-name" class="brief-textarea brief-input" type="text" autocomplete="organization" />
            </div>
            <div class="field-group">
              <span class="field-label" id="label-service">Proje türü</span>
              ${renderChips('service', BUSINESS_TYPES)}
            </div>
            <div class="field-group">
              <label class="field-label" for="brief-notes">Kısa not</label>
              <textarea id="brief-notes" class="brief-textarea" rows="3" placeholder="Örn: 12 dairelik projemiz var, çizimleri hazır."></textarea>
            </div>
            <details class="brief-more">
              <summary>Bütçe ve süre ekle (isteğe bağlı)</summary>
              <div class="field-group">
                <span class="field-label" id="label-budget">Bütçe</span>
                ${renderChips('budget', BUDGET_OPTIONS)}
              </div>
              <div class="field-group">
                <span class="field-label" id="label-timeline">Süre</span>
                ${renderChips('timeline', TIMELINE_OPTIONS)}
              </div>
            </details>
            <div class="brief-actions">
              <a id="btn-wa-send" class="btn btn-primary" href="#" target="_blank" rel="noopener noreferrer">
                <span class="icon">${ICONS.whatsapp}</span>
                <span>WhatsApp ile gönder</span>
              </a>
              <a id="btn-mail-send" class="btn btn-secondary" href="#">
                <span class="icon">${ICONS.mail}</span>
                <span>E-posta ile gönder</span>
              </a>
            </div>
          </div>

          <aside class="qr-card glass-card" aria-label="İletişim bilgileri">
            <div class="qr-only-desktop">
              <h3 class="qr-title">Telefonunuzda açın</h3>
              <p class="qr-subtitle">Kamerayla okutun, örnekleri telefonda deneyin.</p>
              <div class="qr-box">
                <img src="./qr/batuhancooks-qr.svg" alt="Bu sitenin QR kodu" width="216" height="216" loading="lazy" />
              </div>
            </div>
            <div class="profile-links">
              <a class="profile-link" href="${helloUrl}" target="_blank" rel="noopener noreferrer">
                <span class="icon">${ICONS.whatsapp}</span>
                <span class="profile-link-text">${PROFILE.phoneDisplay}</span>
              </a>
              <a class="profile-link" href="mailto:${PROFILE.email}">
                <span class="icon">${ICONS.mail}</span>
                <span class="profile-link-text">${PROFILE.email}</span>
              </a>
              <button type="button" class="profile-link" id="btn-copy-site">
                <span class="icon">${ICONS.copy}</span>
                <span class="profile-link-text">Site bağlantısını kopyala</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-copy">© 2026 ${PROFILE.brand} · ${PROFILE.fullName}</div>
      <div class="footer-meta">${PROFILE.location} · ${PROFILE.phoneDisplay}</div>
    </div>
  </footer>

  <nav class="mobile-bar" aria-label="Hızlı menü">
    <a class="btn btn-secondary btn-sm" href="#isler">Örnekler</a>
    <a class="btn btn-secondary btn-sm" href="#hizmetler">Paketler</a>
    <a class="btn btn-primary btn-sm" href="${helloUrl}" target="_blank" rel="noopener noreferrer">
      <span class="icon">${ICONS.whatsapp}</span>
      <span>WhatsApp</span>
    </a>
  </nav>

  <dialog class="preview-dialog" id="preview-dialog" aria-labelledby="preview-title">
    <div class="preview-header">
      <h3 class="preview-title" id="preview-title"></h3>
      <div class="preview-controls">
        <a class="btn btn-secondary btn-sm" id="preview-wa" href="#" target="_blank" rel="noopener noreferrer">
          <span class="icon">${ICONS.whatsapp}</span>
          <span>Bilgi al</span>
        </a>
        <button type="button" class="btn-icon" id="btn-close-dialog" aria-label="Önizlemeyi kapat">
          <span class="icon">${ICONS.close}</span>
        </button>
      </div>
    </div>
    <div class="preview-body" id="preview-body"></div>
  </dialog>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

const byId = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const deckListEl = byId('deck-list');
const filterBarEl = document.querySelector<HTMLElement>('.filter-bar')!;
const dialogEl = byId<HTMLDialogElement>('preview-dialog');
const previewBodyEl = byId('preview-body');
const toastEl = byId('toast');

function showToast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
}

function updateBriefLinks(): void {
  const message = buildBriefMessage(brief);
  byId<HTMLAnchorElement>('btn-wa-send').href = buildWhatsAppUrl(message);
  byId<HTMLAnchorElement>('btn-mail-send').href = buildMailtoUrl('Projem için bilgi almak istiyorum', message);
}

function renderGallery(project: ProjectItem, idx: number): void {
  previewBodyEl.innerHTML = `
    <div class="gallery-stage">
      <img src="${media(project.gallery[idx])}" alt="${escapeHtml(idx === 0 ? project.coverAlt : `${project.title} görsel ${idx + 1}`)}" />
    </div>
    <div class="gallery-thumbs">
      ${project.gallery
        .map(
          (name, i) => `
        <button type="button" class="gallery-thumb${i === idx ? ' is-active' : ''}" data-thumb-idx="${i}" aria-label="${escapeHtml(project.title)} görsel ${i + 1}">
          <img src="${media(`${name}_k`)}" alt="" />
        </button>`,
        )
        .join('')}
    </div>
  `;
}

function openProject(projectId: string, demoIdx: number | null): void {
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return;
  currentProject = project;
  byId('preview-title').textContent = project.title;
  byId<HTMLAnchorElement>('preview-wa').href = buildWhatsAppUrl(
    `Merhaba Batuhan, ${project.title} örneğini inceledim. Kendi projem için bilgi almak istiyorum.`,
  );

  const demo = demoIdx === null ? undefined : project.demos[demoIdx];
  if (demo) {
    const iframe = document.createElement('iframe');
    iframe.className = 'preview-iframe';
    iframe.src = demo.url;
    iframe.title = `${project.title} canlı örnek`;
    iframe.allow = 'fullscreen; autoplay';
    previewBodyEl.innerHTML = '<p class="preview-loading">3D sahne yükleniyor…</p>';
    iframe.addEventListener('load', () => previewBodyEl.querySelector('.preview-loading')?.remove());
    previewBodyEl.appendChild(iframe);
  } else {
    renderGallery(project, 0);
  }

  dialogEl.showModal();
  // Telefonda geri tuşu siteden çıkmak yerine önizlemeyi kapatır.
  history.pushState({ preview: true }, '');
}

byId('btn-close-dialog').addEventListener('click', () => dialogEl.close());
window.addEventListener('popstate', () => dialogEl.close());
dialogEl.addEventListener('close', () => {
  previewBodyEl.innerHTML = '';
  currentProject = null;
});
dialogEl.addEventListener('click', (ev) => {
  if (ev.target === dialogEl) dialogEl.close();
});

previewBodyEl.addEventListener('click', (ev) => {
  const thumb = (ev.target as HTMLElement).closest<HTMLElement>('[data-thumb-idx]');
  if (thumb && currentProject) renderGallery(currentProject, Number(thumb.dataset.thumbIdx));
});

appEl.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement).closest<HTMLElement>('[data-open-project]');
  if (btn) openProject(btn.dataset.openProject!, btn.dataset.demo === undefined ? null : Number(btn.dataset.demo));
});

const depthDeck = initDepthDeck({ beamSelector: '#scroll-beam', sceneSelector: '.deck-scene' });
initCursorSpotlight('.glass-card');

filterBarEl.addEventListener('click', (ev) => {
  const next = (ev.target as HTMLElement).closest<HTMLElement>('[data-filter]')?.dataset.filter as
    | ProjectCategory
    | undefined;
  if (!next || next === activeCategory) return;
  activeCategory = next;
  filterBarEl.querySelectorAll<HTMLElement>('[data-filter]').forEach((b) => {
    const active = b.dataset.filter === next;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  deckListEl.innerHTML = renderProjects(next);
  depthDeck.refresh();
});

byId('brief').addEventListener('click', (ev) => {
  const chip = (ev.target as HTMLElement).closest<HTMLElement>('[data-field]');
  if (!chip) return;
  const field = chip.dataset.field as ChipField;
  brief[field] = brief[field] === chip.dataset.value ? '' : chip.dataset.value!;
  byId('brief')
    .querySelectorAll<HTMLElement>(`[data-field="${field}"]`)
    .forEach((c) => {
      const active = c.dataset.value === brief[field];
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    });
  updateBriefLinks();});

byId<HTMLInputElement>('brief-name').addEventListener('input', (ev) => {
  brief.name = (ev.target as HTMLInputElement).value;
  updateBriefLinks();});
byId<HTMLTextAreaElement>('brief-notes').addEventListener('input', (ev) => {
  brief.notes = (ev.target as HTMLTextAreaElement).value;
  updateBriefLinks();});

byId('btn-copy-site').addEventListener('click', () => {
  navigator.clipboard?.writeText(PROFILE.siteUrl).then(
    () => showToast('Site bağlantısı kopyalandı'),
    () => showToast(PROFILE.siteUrl),
  );
});

updateBriefLinks();

const acilisEl = byId('acilis');
const sabitAcilis = (): void => acilisEl.classList.add('sabit');
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) sabitAcilis();
else import('./hikaye/acilis.js').then((m) => m.baslat(acilisEl)).catch(sabitAcilis);
