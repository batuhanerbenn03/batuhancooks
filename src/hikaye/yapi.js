// Proje verisinden parça parça bina, çevre ve ortak çekim. Yeni nesil hikâyelerin hepsi bu üçünü kullanır.
import { agaclar, bak, gok, gunes, malzeme, mono, ortam, otele, rast, sehir, sik, T } from './arac.js';

const D = .32, Y1 = new T.Vector3(0, 1, 0);
function panelGeo() { const s = new T.Shape([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map((q) => new T.Vector2(...q))), d = new T.Path([[-.3, -.24], [-.3, .33], [.3, .33], [.3, -.24]].map((q) => new T.Vector2(...q))); s.holes.push(d); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; }
function kalkanGeo() { const g = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.5, -.5), new T.Vector2(.5, -.5), new T.Vector2(0, .5)]), { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; }
function camMalzeme() {
  const m = malzeme('#fff', .12, .78);
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute float aIs; varying float vIs, vRs, vYz; varying vec2 vU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvIs = aIs; vU = position.xy + .5; vYz = step(.5, normal.z); vRs = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);');
    s.fragmentShader = 'varying float vIs, vRs, vYz; varying vec2 vU;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'float perde = mix(1., .5, smoothstep(.01, 0., abs(vU.x - (vRs > .5 ? .86 : .14)) - .15)); totalEmissiveRadiance += mix(vec3(1., .47, .17), vec3(1., .74, .42), vRs) * vIs * vYz * perde * (.5 + .65 * vU.y);');
  }; m.customProgramCacheKey = () => 'yapicam'; return m;
}

/**
 * Binanın bütün parçaları. Parça: { tur, k (kat), b (blok), p, q, s (ölçü), n (dışa yön), renk }.
 * yerles(fn): fn(parça, o) içinde o.p, o.q, o.s (çarpan) değiştirilir; fn yoksa bina bitmiş hâliyle durur.
 */
export function yapi(P) {
  const L = [], ozel = {};
  const ek = (tur, geo, renk, b, k, p, s, ry = 0, rz = 0, n = [0, 0]) => {
    const B = P.blok[b], q = new T.Quaternion().setFromAxisAngle(Y1, ry + (B.don ?? 0)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), rz)), v = new T.Vector3(...p).applyAxisAngle(Y1, B.don ?? 0).add(new T.Vector3(B.x ?? 0, B.y ?? 0, B.z ?? 0)), nn = new T.Vector3(n[0], 0, n[1]).applyAxisAngle(Y1, B.don ?? 0);
    L.push({ tur, geo, renk, b, k: (B.kBas ?? 0) + k, p: v, q, s: new T.Vector3(...s), n: nn, no: L.length });
  };
  P.blok.forEach((B, b) => {
    const R = { panel: '#ddd', doseme: '#f3efe7', cam: '#50626a', vurgu: '#9b6a43', kapi: P.kapi, cati: '#8d4a38', dikme: '#34332f', ...B.renk }, t = B.taban, h = B.h, dik = t.length === 4, dis = otele(t, B.cikma), W = Math.max(...dis.map((q) => q[0])) * 2, Z = Math.max(...dis.map((q) => q[1])) * 2;
    const kontur = 'plak' + b; if (!dik) { const g = new T.ExtrudeGeometry(new T.Shape(dis.map(([x, z]) => new T.Vector2(x, z))), { depth: 1, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, .5, 0); ozel[kontur] = g; }
    const plak = (k, y) => ek('doseme', dik ? 'kutu' : kontur, R.doseme, b, k, [0, y + D / 2, 0], dik ? [W, D, Z] : [1, D, 1]);
    const kenar = (e, C) => { const a = C[e], c = C[(e + 1) % C.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return { a, c, l, n: [(c[1] - a[1]) / l, -(c[0] - a[0]) / l] }; };
    const cit = (k, y, C) => C.forEach((_, e) => { const { a, c, l, n } = kenar(e, C), m = Math.max(1, Math.round(l / 3.2)); for (let i = 0; i < m; i++) { const u = (i + .5) / m; ek('korkuluk', 'kutu', '#cfe0e4', b, k, [a[0] + (c[0] - a[0]) * u, y + D + .5, a[1] + (c[1] - a[1]) * u], [l / m, 1, .04], Math.atan2(...n), 0, n); } });
    for (let k = 0; k < B.kat; k++) {
      const y = k * h, ic = h - D, ym = y + D + ic / 2; plak(k, y);
      { let son = 9; const I = otele(t, -1.1); I.forEach((a, e) => { const c = I[(e + 1) % I.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let s = 0; s < l; s += 1) if ((son += 1) > 6) { son = 0; ek('kolon', 'kutu', '#c9c5bc', b, k, [a[0] + (c[0] - a[0]) * s / l, ym, a[1] + (c[1] - a[1]) * s / l], [.4, ic, .4]); } }); }
      t.forEach((_, e) => {
        const { a, c, l, n } = kenar(e, t), m = Math.max(1, Math.round(l / B.modul)), w = l / m, ry = Math.atan2(...n);
        for (let i = 0; i < m; i++) {
          const kod = B.cephe(k, e, i, m); if (!kod) continue; const u = (i + .5) / m, x = a[0] + (c[0] - a[0]) * u, z = a[1] + (c[1] - a[1]) * u, q = kod[0], yer = (o, yy = ym) => [x + n[0] * o, yy, z + n[1] * o];
          if (q === 'p') { ek('panel', 'panel', R.panel, b, k, yer(-.15), [w, ic, .3], ry, 0, n); ek('cam', 'kutu', R.cam, b, k, yer(-.2, ym + ic * .045), [w * .6, ic * .57, .05], ry, 0, n); ek('sove', 'kutu', R.doseme, b, k, yer(.06, ym - ic * .26), [w * .68, .09, .3], ry, 0, n); }
          else if (q === 'c') { ek('cam', 'kutu', R.cam, b, k, yer(-.12), [w - .05, ic, .06], ry, 0, n); ek('dikme', 'kutu', R.dikme, b, k, [a[0] + (c[0] - a[0]) * i / m, ym, a[1] + (c[1] - a[1]) * i / m], [.1, ic, .22], ry, 0, n); }
          else if (q === 'k') { ek('duvar', 'kutu', R.panel, b, k, yer(-.15, y + D + 2.35 + (ic - 2.35) / 2), [w, ic - 2.35, .3], ry, 0, n); for (const s of [-1, 1]) { const g = (w - 1.2) / 2; ek('duvar', 'kutu', R.panel, b, k, [x + n[1] * s * (.6 + g / 2) - n[0] * .15, y + D + 1.175, z - n[0] * s * (.6 + g / 2) - n[1] * .15], [g, 2.35, .3], ry, 0, n); } ek('kapi', 'kutu', R.kapi, b, k, yer(-.12, y + D + 1.17), [1.2, 2.34, .12], ry, 0, n); ek('sove', 'kutu', R.doseme, b, k, yer(.5, y + D + 2.5), [2, .1, 1.2], ry, 0, n); }
          else ek('duvar', 'kutu', q === 'a' ? R.vurgu : R.panel, b, k, yer(-.15), [w, ic, .3], ry, 0, n);
          if (kod[1] === 'b') { ek('balkon', 'kutu', R.doseme, b, k, yer(.75, y + D - .09), [w, .18, 1.5], ry, 0, n); ek('korkuluk', 'kutu', '#cfe0e4', b, k, yer(1.46, y + D + .5), [w, 1, .04], ry, 0, n); for (const s of [-1, 1]) ek('korkuluk', 'kutu', '#cfe0e4', b, k, [x + n[1] * s * (w / 2 - .02) + n[0] * .74, y + D + .5, z - n[0] * s * (w / 2 - .02) + n[1] * .74], [.04, 1, 1.42], ry, 0, n); }
        }
      });
      if (B.korkuluk && k) cit(k, y, otele(t, B.cikma - .1));
    }
    const y = B.kat * h, k = B.kat - .4;
    if (B.cati) { const w = W, c = B.cati, e = Math.atan2(c, w / 2), l = Math.hypot(c, w / 2) + .35; ek('duvar', 'kalkan', R.panel, b, k, [0, y + c / 2, 0], [w - .2, c, Z - .5], 0, 0, [0, 1]); for (const s of [-1, 1]) ek('cati', 'kutu', R.cati, b, k + .2, [s * (w / 4 + .06), y + c / 2 + .06, 0], [l, .2, Z + .7], 0, -s * e, [0, 0]); ek('cati', 'kutu', '#8f7c6c', b, k + .3, [w * .26, y + c * .82, -Z * .2], [.7, 1.7, .9]); }
    else { plak(k, y); if (B.korkuluk || B.korkulukUst) cit(k + .1, y, otele(t, B.cikma - .1)); else dis.forEach((_, e) => { const { a, c, l, n } = kenar(e, dis); ek('parapet', 'kutu', R.doseme, b, k + .1, [(a[0] + c[0]) / 2 - n[0] * .12, y + D + .25, (a[1] + c[1]) / 2 - n[1] * .12], [l, .5, .24], Math.atan2(...n), 0, n); }); }
  });
  const g = new T.Group(), kutu = new T.BoxGeometry(1, 1, 1), geo = { kutu, panel: panelGeo(), kalkan: kalkanGeo(), ...ozel }, mat = { opak: malzeme('#fff', .82), cam: camMalzeme(), kork: malzeme('#fff', .1, .1, { transparent: true, opacity: .28, depthWrite: false }) }, takim = {};
  for (const q of L) { q.mat = q.tur === 'cam' ? 'cam' : q.tur === 'korkuluk' ? 'kork' : 'opak'; (takim[q.mat + q.geo] ??= []).push(q); }
  const M = new T.Matrix4(), s = new T.Vector3(), c = new T.Color(), o = { p: new T.Vector3(), q: new T.Quaternion(), s: new T.Vector3() }, S = Object.entries(takim).map(([ad, l]) => {
    const camMi = l[0].mat === 'cam', gg = camMi ? geo[l[0].geo].clone() : geo[l[0].geo], m = new T.InstancedMesh(gg, mat[l[0].mat], l.length); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = l[0].mat !== 'kork'; m.receiveShadow = true;
    l.forEach((q, i) => m.setColorAt(i, c.set(q.renk).multiplyScalar(q.tur === 'panel' || q.tur === 'duvar' ? .95 + .05 * rast(q.no) : 1))); if (camMi) gg.setAttribute('aIs', new T.InstancedBufferAttribute(new Float32Array(l.length), 1).setUsage(T.DynamicDrawUsage)); g.add(m); return { m, l };
  });
  const yerles = (fn) => { for (const { m, l } of S) { for (let i = 0; i < l.length; i++) { const q = l[i]; o.p.copy(q.p); o.q.copy(q.q); o.s.set(1, 1, 1); fn?.(q, o); m.setMatrixAt(i, M.compose(o.p, o.q, s.copy(q.s).multiply(o.s))); } m.instanceMatrix.needsUpdate = true; } };
  const camlar = L.filter((q) => q.tur === 'cam'), camS = S.filter((q) => q.l[0].mat === 'cam');
  const isik = (fn) => { for (const { m, l } of camS) { const a = m.geometry.attributes.aIs; for (let i = 0; i < l.length; i++) a.array[i] = fn(l[i], i); a.needsUpdate = true; } };
  yerles();
  const kt = new T.Box3(); for (const q of L) if (q.tur === 'doseme' || q.tur === 'cati') { const w = q.geo.startsWith('plak') ? 12 : q.s.x / 2, d = q.geo.startsWith('plak') ? 9 : q.s.z / 2, a = Math.abs(P.blok[q.b].don ?? 0) > 1; kt.expandByPoint(new T.Vector3(q.p.x - (a ? d : w), q.p.y, q.p.z - (a ? w : d))).expandByPoint(new T.Vector3(q.p.x + (a ? d : w), q.p.y + .3, q.p.z + (a ? w : d))); }
  const orta = kt.getCenter(new T.Vector3()), olcu = kt.getSize(new T.Vector3());
  /** Akşam ışığı: a 0'dan 1'e, pencereler teker teker yanar. */
  const aksam = (a, oran = .72) => isik((q) => (rast(q.no * 1.9) < oran ? sik(a * 2.2 - rast(q.no * .7) * 1.2) * (.75 + .5 * rast(q.no * 3.1)) : 0));
  return Object.assign(g, { parca: L, camlar, yerles, isik, aksam, mat, geo, kutu: kt, orta, gen: olcu.x, boy: olcu.y, der: olcu.z, kat: Math.max(...P.blok.map((B) => (B.kBas ?? 0) + B.kat)) });
}

/** Arsa ve çevre. ac(u): ağaç, yol, komşu ve su 0'dan 1'e gelir. kar: beyaz zemin, çam. */
export function cevre(P, { kar = false, suz = () => true, komsu = () => true } = {}) {
  const g = new T.Group(), boyut = 1400, n = 190, zg = new T.PlaneGeometry(2, 2, n, n); zg.rotateX(-Math.PI / 2);
  { const p = zg.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const e = (v) => Math.sign(v) * (Math.abs(v) * 110 + Math.abs(v) ** 5 * (boyut - 110)), x = e(p.getX(i)), z = e(p.getZ(i)), u = 1 / (1 + (Math.hypot(x, z) / 130) ** 3), v = .95 + .1 * u * Math.sin(x * .11 + Math.sin(z * .07) * 2) * Math.sin(z * .09) + .05 * (rast(i) - .5); p.setXYZ(i, x, P.arazi(x, z), z); c.set([v, v, v], i * 3); } zg.setAttribute('color', new T.BufferAttribute(c, 3)); zg.computeVertexNormals(); }
  const zemin = new T.Mesh(zg, malzeme(kar ? '#eef2f7' : P.zemin, 1, 0, { vertexColors: true })); zemin.receiveShadow = true; g.add(zemin);
  const ek = new T.Group(); g.add(ek); const levha = (x, z, w, d, renk, y = .05, m) => { const q = new T.Mesh(new T.BoxGeometry(w, .1, d), m ?? malzeme(renk, .95)); q.position.set(x, P.arazi(x, z) + y, z); q.receiveShadow = true; ek.add(q); return q; };
  const su = malzeme('#3f8d99', .08, .25);
  if (!kar) for (const [x, z, w, d] of P.yol ?? []) { levha(x, z, w, d + 5, '#c9c3b7', .02); levha(x, z, w, d, '#6b6a68', .06); }
  if (P.havuz) { const [x, z, w, d] = P.havuz; levha(x, z, w + 3, d + 3, '#ded3c0', .06); levha(x, z, w, d, '', .1, kar ? malzeme('#c8dbe6', .2) : su); }
  if (P.deniz && !kar) { const q = new T.Mesh(new T.BoxGeometry(2800, .1, 1400), malzeme('#3c7f8c', .16, .3)); q.position.set(0, -1.6, P.deniz + 700); ek.add(q); }
  const A = P.agac().filter(([x, z]) => suz(x, z)).map(([x, z, b]) => [x, P.arazi(x, z) - .1, z, b]), agac = agaclar(A, kar ? '#7f958f' : '#7c9160', kar, 2); g.add(agac);
  const kl = P.komsu().filter(komsu), K = kl.length ? sehir(kl, kar ? '#cfd6df' : '#d3cdc2') : null; if (K) g.add(K);
  const ac = (u, zy = 1) => { zemin.scale.y = Math.max(zy, 1e-3); ek.visible = u > .01; ek.scale.set(Math.max(u, 1e-3), 1, Math.max(u, 1e-3)); if (K) { K.visible = u > .001; K.scale.y = Math.max(u, 1e-4); } agac.boy((i) => sik(u * 1.8 - rast(i * 2.2) * .8)); };
  return Object.assign(g, { zemin, ek, agac, komsu: K, ac, su });
}

/** Her projeye kendiliğinden oturan çekim. Değerler: yön°, eğim°, uzaklık (1 = tam sığar), hedef yükseklik payı, görüş açısı. */
export function cekim(P, Y) {
  // shortcut: ekran oranı çekim hesaplanırken okunur; telefon döndürülürse Tek Kapı ve Nota sayfa yenilenince tam oturur
  const v = (az, el, k, hy, fov, sag = 0) => { const a = az * Math.PI / 180, e = el * Math.PI / 180, t = Math.tan(fov * Math.PI / 360), d = k * (Math.max(Y.boy * 1.3, Y.gen * (innerWidth < innerHeight ? 1.2 : .78), Y.der * .7, 9) / 2 / t + Math.min(Y.der, Y.gen) * .42), x = Y.orta.x + sag * Y.gen, y = Y.kutu.min.y + hy * Y.boy, z = Y.orta.z, c = Math.cos(e), px = x + Math.sin(a) * c * d, pz = z + Math.cos(a) * c * d; return [px, Math.max(y + Math.sin(e) * d, P.arazi(px, pz) + 1.6), pz, x, y, z, fov]; };
  /** Yörünge anahtarları: [p, yön, eğim, uzaklık, hedef, açı]. */
  const yol = (K) => { const f = mono(K); return (cam, p) => { const [a, e, k, h, o] = f(p); bak(cam, v(a, e, k, h, o)); }; };
  return { v, yol };
}

/** Gökyüzü, güneş, bina ve kamera tek seferde. gunAyar(yön°, yükseklik°, güç, renk). */
export function sahne({ r, sc, cam }, P, { ust = '#7fa6c0', ufuk = '#e9e6dc', alt = '#c9c4b8', yildiz = 0, sis = true, env = .9, dolgu = .7, harita = 2048 } = {}) {
  const G = gok(sc, { ust, ufuk, alt, yildiz }), Y = yapi(P); sc.add(Y); const R = Math.max(Y.gen, Y.boy, Y.der); ortam(r, sc, G, env);
  if (sis) sc.fog = new T.Fog(ufuk, R * 2.4 + 90, R * 7 + 420); cam.near = .4; cam.far = 5000;
  const gun = gunes(sc, { alan: R * .82 + 14, uzak: R * 6 + 200, harita }); gun.target.position.copy(Y.orta); const hem = new T.HemisphereLight('#dfe8f2', '#a89f90', dolgu); sc.add(hem);
  const gunAyar = (az, el, guc, renk) => { const a = az * Math.PI / 180, e = el * Math.PI / 180, d = R * 2.4 + 60, x = Math.sin(a) * Math.cos(e), y = Math.sin(e), z = Math.cos(a) * Math.cos(e); gun.position.set(Y.orta.x + x * d, Y.orta.y + Math.max(y, .04) * d, Y.orta.z + z * d); G.u.gun.value.set(x, y, z); gun.intensity = guc; if (renk) gun.color.set(renk); };
  const gokAyar = (u, h, a) => { G.u.ust.value.copy(u); G.u.ufuk.value.copy(h); if (a) G.u.alt.value.copy(a); sc.fog?.color.copy(h); };
  return { G, Y, R, gun, hem, gunAyar, gokAyar, C: cekim(P, Y) };
}
