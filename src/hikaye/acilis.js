// Açılış hikâyesinin oynatıcısı: kaydırma payı p, sahneyi, yazıları ve telefona dönüşü birlikte sürer.
import * as T from 'three';
import { pay, sik } from './hesap.js';
import kurdele from './kurdele.js';
import { KULE } from './proje.js';

export async function baslat(bolum) {
  const tuval = bolum.querySelector('canvas'), sahne = bolum.querySelector('.acilis-sahne'), yazilar = [...bolum.querySelectorAll('[data-a]')], pencere = document.querySelector('dialog');
  const telefon = matchMedia('(pointer: coarse)').matches;
  const r = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
  let dpr = Math.min(devicePixelRatio, telefon ? 2 : 1.75), kirli = true;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .5, 3000), H = kurdele({ r, sc, cam, P: KULE });

  const boyut = () => {
    const w = sahne.clientWidth, h = sahne.clientHeight, genis = w / h > 1.1;
    r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h;
    cam.setViewOffset(w, h, genis ? -w * .2 : 0, genis ? 0 : -h * .12, w, h);
    // telefonun ekrandaki yeri; stil dosyası çerçeveyi, kırpma da tuvali buna göre çizer
    const th = Math.min(h * (genis ? .8 : .56), 760), tw = th * .48, x = genis ? w * .7 : w / 2, y = genis ? h * .53 : h * .6;
    for (const [ad, v] of [['tw', tw], ['th', th], ['tx', x - tw / 2], ['ty', y - th / 2]]) sahne.style.setProperty(`--${ad}`, `${v.toFixed(1)}px`);
    olcu = { w, h, l: x - tw / 2, t: y - th / 2, r: w - x - tw / 2, b: h - y - th / 2 }; kirli = true;
  };
  let olcu; boyut(); addEventListener('resize', boyut);

  await r.compileAsync(sc, cam);
  const oynak = []; sc.traverse((o) => { if (o.isInstancedMesh) for (const a of [o.instanceMatrix, ...Object.values(o.geometry.attributes)]) if (a.usage === T.DynamicDrawUsage) oynak.push(a); });
  // ANGLE/D3D11 uzun süre değişmeyen tamponu statiğe çevirir ve sonra ~1 sn takılır; her çizimde tazelemek bunu önler
  const ciz = () => { for (const m of oynak) m.needsUpdate = true; r.render(sc, cam); };
  for (const q of [1, .7, .5, .35, .2, 0]) { H.kare(q, 0); r.shadowMap.needsUpdate = true; ciz(); await new Promise(requestAnimationFrame); }

  let p = 0, son = performance.now(), yavas = 0; const bas = son;
  const oran = () => sik(-bolum.getBoundingClientRect().top / (bolum.offsetHeight - innerHeight));
  p = oran(); sahne.classList.add('hazir');
  const dongu = (t) => {
    requestAnimationFrame(dongu); const ham = t - son, dt = Math.min(.05, ham / 1000); son = t;
    if (bolum.getBoundingClientRect().bottom < 0 || pencere?.open) return;
    const hedef = oran(), e = p; p = Math.abs(hedef - e) < .00003 ? hedef : e + (hedef - e) * (1 - Math.exp(-dt * 7));
    // hikâye kurdele havadayken açılır; son bölümde sahne biter, p yalnız telefona dönüşü sürer
    const s = sik(.13 + .87 * p / .84); if (p !== e || kirli) r.shadowMap.needsUpdate = true; kirli = false;
    H.kare(s, (t - bas) / 1000); ciz();
    const k = pay(p, .8, .93), o = olcu; tuval.style.clipPath = k ? `inset(${o.t * k}px ${o.r * k}px ${o.b * k}px ${o.l * k}px round ${34 * k}px)` : '';
    sahne.style.setProperty('--tel', pay(p, .89, .95)); sahne.classList.toggle('koyu', k > .45);
    for (const n of yazilar) { const a = +n.dataset.a, z = +n.dataset.z, g = pay(p, a, a + .025) * (1 - pay(p, z - .025, z)); n.style.opacity = g; n.style.visibility = g < .01 ? 'hidden' : 'visible'; n.style.translate = `0 ${(1 - g) * (p < (a + z) / 2 ? 30 : -30)}px`; }
    // yavaş aygıtta üst üste geç kalan karelerde çözünürlük iner
    if (ham > 26 && ham < 200) { if (++yavas > 30 && dpr > 1) { yavas = 0; dpr = Math.max(1, dpr - .25); boyut(); } } else yavas = Math.max(0, yavas - .5);
  };
  requestAnimationFrame(dongu);
}
