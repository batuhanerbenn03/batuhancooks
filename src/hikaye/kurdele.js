// Kurdele: kesilmeyen açılış kurdelesi süzülür, binayı kat kat sarar, daralıp döşeme kenarları olur. Işık çizgisi yok, gündüz ve saten.
import { ara, bak, malzeme, mono, otele, pay, rast, renkYolu, sik, T } from './arac.js';
import { dunya } from './hat.js';
import { cevre, sahne } from './yapi.js';

const EN = 5, TUR = 60, KALIN = .36; // enine nokta, bir turdaki en az örnek, döşeme kenarı yüksekliği

/** Yan yana bitişik eş bloklar tek konturda sarılır; öbürleri ayrı ayrı. */
function sarilacak(P) {
  const B = P.blok, b0 = B[0], w = b0.taban[0][0];
  const sira = B.length > 1 && B.every((b, i) => !b.don && !b.y && b.kat === b0.kat && b.h === b0.h && (!i || Math.abs(b.x - B[i - 1].x - 2 * w) < .1));
  if (!sira) return B.map((b, i) => ({ B: b, uye: [i], C: otele(b.taban, (b.cikma ?? 0) + .06) }));
  const d = b0.taban[1][1] + (b0.cikma ?? 0) + .06, on = B.flatMap((b) => [[b.x - w, (b.z ?? 0) + d], [b.x + w, (b.z ?? 0) + d]]), arka = B.flatMap((b) => [[b.x - w, (b.z ?? 0) - d], [b.x + w, (b.z ?? 0) - d]]);
  on[0][0] -= .16; arka[0][0] -= .16; on.at(-1)[0] += .16; arka.at(-1)[0] += .16;
  return [{ B: { ...b0, x: 0, z: 0 }, uye: B.map((_, i) => i), C: [...arka.toReversed().slice(0, 1), ...on.toReversed(), ...arka.slice(0, -1)] }];
}

/** Konturun iki hâli: `s` binaya yapışık, `g` açık ve yuvarlak. Köşeler s içinde aynen kalır. */
function cember(C, acik) {
  const n = C.length, L = C.map((a, i) => Math.hypot(C[(i + 1) % n][0] - a[0], C[(i + 1) % n][1] - a[1])), top = L.reduce((a, b) => a + b), s = [], N = [];
  C.forEach((a, i) => { const c = C[(i + 1) % n], m = Math.max(1, Math.ceil(L[i] / top * TUR)), k = L[i] || 1; for (let j = 0; j < m; j++) { s.push([ara(a[0], c[0], j / m), ara(a[1], c[1], j / m)]); N.push([(c[1] - a[1]) / k, -(c[0] - a[0]) / k]); } });
  let g = s.map((q, i) => { const a = N[i], b = N[(i + N.length - 1) % N.length], x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z) || 1; return [q[0] + x / l * acik, q[1] + z / l * acik]; });
  for (let t = 0; t < 14; t++) g = g.map((q, i) => { const a = g[(i + g.length - 1) % g.length], b = g[(i + 1) % g.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  return { s: s.reverse(), g: g.reverse(), top };
}

/** Bütün yol. Örnek: s (yapışık), g (açık), kat payı, serbest mi, bağ mı. */
function yolKur(P, Y, G, enS, enB) {
  const O = [], tur = [], zf = Y.kutu.max.z, x0 = Y.kutu.min.x, R = G * .19, cx = x0 - G * .5, on = zf + G * .16 + 1, y0 = (x, z) => Math.max(P.arazi(x, z), P.deniz ? 0 : -99) + enS * .5 + G * .05 + .5;
  const koy = (s, g, ek) => O.push({ s, g: g ?? s, ...ek }), ser = { serbest: 1 };
  for (let i = 0; i < 70; i++) { const x = ara(x0 - G * 6, cx, i / 70); koy([x, y0(x, on), on], null, ser); }
  const HT = 1.0; for (let i = 0; i < 90; i++) { const t = i / 90, a = t * HT * 6.2832, x = cx + R * Math.sin(a), z = on - R + R * Math.cos(a); koy([x + t * R * .7, y0(cx, on) + G * .16 * Math.sin(t * Math.PI) ** 2 + enS * 1.1 * t, z], null, ser); }
  const sar = sarilacak(P); sar.forEach(({ B, uye, C }, b) => {
    const c = cember(C, G * .06 + .9), W = dunya(B), n = c.s.length, son = O.at(-1).s; let bas = 0, en = 1e9;
    c.g.forEach((q, i) => { const w = W(q[0], 0, q[1]), d = Math.hypot(w[0] - son[0], w[2] - son[2]) + (b ? 0 : (w[2] < zf - 1 ? 1e3 : 0)); if (d < en) { en = d; bas = i; } });
    const at = (k, i) => { const j = (bas + i) % n, y = Math.min(k + i / n, B.kat) * B.h; return { s: W(c.s[j][0], y + enB * .5, c.s[j][1]), kot: (B.y ?? 0) + k * B.h + KALIN / 2 - .02, dik: i === n - 1 || (!i && k > 0), ust: k === B.kat && b === sar.length - 1, g: W(c.g[j][0], y + .5 * enS, c.g[j][1]) }; };
    { const h = at(0, 0).g, h2 = at(0, 1).g, e = O.at(-2).s, v = son.map((q, i) => q - e[i]), v2 = h2.map((q, i) => q - h[i]), l = Math.hypot(...h.map((q, i) => q - son[i])), a = l / (Math.hypot(...v) || 1), z = l / (Math.hypot(...v2) || 1), m = Math.max(16, Math.min(44, Math.round(l / 1.2)));
      for (let i = 1; i < m; i++) { const t = i / m, t2 = t * t, t3 = t2 * t; koy(son.map((q, e2) => (2 * t3 - 3 * t2 + 1) * q + (t3 - 2 * t2 + t) * v[e2] * a + (3 * t2 - 2 * t3) * h[e2] + (t3 - t2) * v2[e2] * z + (e2 === 1 && b ? Math.sin(t * Math.PI) * Math.min(6, l * .16) : 0)), null, ser); } }
    const T0 = { uye, bas: O.length, n, B }; for (let k = 0; k <= B.kat; k++) for (let i = 0; i < n; i++) { const q = at(k, i); koy(q.s, q.g, q); } tur.push(T0);
  });
  return { O, tur, giris: tur[0].bas };
}

export default function kur({ r, sc, cam, P }) {
  const S = sahne({ r, sc, cam }, P, { ust: '#8fa9b8', ufuk: '#d9dfe0', alt: '#b9bdba', env: .85, dolgu: .6 }), { Y, C } = S, E = cevre(P); sc.add(E);
  const G = Math.max(Y.gen, Y.boy * .8), h0 = P.blok.at(-1).h, enS = Math.max(h0 * .62, G * .062), enB = h0 * .42, { O, tur, giris } = yolKur(P, Y, G, enS, enB), n = O.length, KAT = Y.kat;
  // parça, kurdele tam yanından geçerken doğar
  for (const q of Y.parca) { const t = tur.find((x) => x.uye.includes(q.b)), B = P.blok[q.b], k = Math.min(Math.round(q.k - (B.kBas ?? 0)), B.kat); let en = 1e9, e = 0; for (let i = 0; i < t.n; i++) { const o = O[t.bas + k * t.n + i].s, d = (o[0] - q.p.x) ** 2 + (o[2] - q.p.z) ** 2; if (d < en) { en = d; e = i; } } q.t = t.bas + Math.min(k + (q.tur === 'doseme' ? .1 : .12), B.kat + .1) * t.n + (q.tur === 'doseme' ? 0 : e); if (q.tur === 'cati' || q.geo === 'kalkan') q.t = t.bas + (B.kat + .2 + .7 * sik((q.p.x - Y.kutu.min.x) / Y.gen)) * t.n; }
  // kurdele
  const g = new T.BufferGeometry(), ad = {}; for (const a of ['position', 'normal', 'color']) { ad[a] = new T.BufferAttribute(new Float32Array(n * EN * 3), 3).setUsage(T.DynamicDrawUsage); g.setAttribute(a, ad[a]); }
  { const I = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < EN - 1; j++) { const a = i * EN + j, b = a + EN; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(I); }
  const mat = malzeme('#fff', .33, 0, { vertexColors: true, side: T.DoubleSide }), kur = new T.Mesh(g, mat); mat.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * .22 * smoothstep(.1, .5, vColor.r - vColor.g); // kumaş ışığı biraz geçirir'); }; kur.castShadow = kur.receiveShadow = true; kur.frustumCulled = false; sc.add(kur);
  const M = new Float32Array(n * 3), F = new Float32Array(n), E2 = new Float32Array(n), Kz = new T.Color('#c8061a'), Ds = new T.Color(P.blok[0].renk?.doseme ?? '#f3efe7'), rk = new T.Color(), v3 = new T.Vector3(), iz = Math.max(.5, KAT * .05);
  /** Uç `uc`, kuyruk `ku` (örnek sırası), `son` 0'dan 1'e oturma, `t` saniye. */
  const cek = (uc, ku, son, t) => {
    const a0 = Math.max(0, Math.floor(ku)), a1 = Math.min(n - 1, Math.ceil(uc)), kotG = Y.boy || 1;
    for (let i = a0; i <= a1; i++) {
      const o = O[i], yas = Math.max(0, uc - i) / TUR, e = pay(son * 1.35 - .35 * sik(((o.kot ?? 0) - Y.kutu.min.y) / kotG), 0, 1), l = o.serbest ? 1 - e : Math.exp(-yas / iz) * (1 - e), d = i * .22, dal = l * enS * (o.serbest ? .34 : .16);
      F[i] = l; E2[i] = o.serbest ? 0 : e; for (let k = 0; k < 3; k++) M[i * 3 + k] = ara(o.s[k], o.g[k], l); if (!o.serbest) M[i * 3 + 1] = ara(M[i * 3 + 1], o.kot, e); M[i * 3 + 1] += dal * Math.sin(d * .8 - t * 1.7); M[i * 3 + 2] += o.serbest ? dal * 1.3 * Math.sin(d * .55 - t * 1.25 + 1) : 0;
      if (l > .02) { const alt = P.arazi(M[i * 3], M[i * 3 + 2]) + enS * .55 * l; if (M[i * 3 + 1] < alt) M[i * 3 + 1] = alt; }
    }
    const p = ad.position.array, nr = ad.normal.array, cl = ad.color.array;
    for (let i = a0; i <= a1; i++) {
      const o = O[i], a = Math.max(a0, i - 1) * 3, b = Math.min(a1, i + 1) * 3, l = F[i]; let tx = M[b] - M[a], ty = M[b + 1] - M[a + 1], tz = M[b + 2] - M[a + 2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      // en yönü: dikey, yola dik, serbestken hafifçe burulur
      let wx = -ty * tx, wy = 1 - ty * ty, wz = -ty * tz; const wl = Math.hypot(wx, wy, wz) || 1; wx /= wl; wy /= wl; wz /= wl; let nx = wy * tz - wz * ty, ny = wz * tx - wx * tz, nz = wx * ty - wy * tx;
      const f = l * (o.serbest ? .75 : .3) * Math.sin(i * .085 - t * .8) + l * .16 * Math.sin(i * .31 - t * 1.9), cf = Math.cos(f), sf = Math.sin(f), ux = wx * cf + nx * sf, uy = wy * cf + ny * sf, uz = wz * cf + nz * sf; nx = nx * cf - wx * sf; ny = ny * cf - wy * sf; nz = nz * cf - wz * sf;
      const e = E2[i], ucta = sik((uc - i) / 5), kuy = sik((i - ku) / 5), w = (o.serbest ? enS * l : ara(ara(enB, enS, l), KALIN, e) * (o.dik ? 1 - e : 1)) * Math.sqrt(ucta * kuy) / 2, cup = l * w * .22;
      rk.copy(Kz).lerp(Ds, o.serbest || o.ust ? 0 : pay(e, .35, 1));
      for (let j = 0; j < EN; j++) { const s = j / (EN - 1) * 2 - 1, c = cup * (1 - s * s), q = (i * EN + j) * 3, eg = 2 * cup * s / (w || 1); p[q] = M[i * 3] + ux * s * w + nx * c; p[q + 1] = M[i * 3 + 1] + uy * s * w + ny * c; p[q + 2] = M[i * 3 + 2] + uz * s * w + nz * c; const x = nx + ux * eg, y = ny + uy * eg, z = nz + uz * eg, m = Math.hypot(x, y, z) || 1; nr[q] = x / m; nr[q + 1] = y / m; nr[q + 2] = z / m; cl[q] = rk.r; cl[q + 1] = rk.g; cl[q + 2] = rk.b; }
    }
    for (const a of Object.values(ad)) a.needsUpdate = true; g.setDrawRange(a0 * (EN - 1) * 6, Math.max(0, a1 - a0) * (EN - 1) * 6);
  };
  const nokta = (i, o = v3) => { const a = sik(Math.floor(i), 0, n - 2), f = sik(i - a), A = O[a].g, B = O[a + 1].g; return o.set(ara(A[0], B[0], f), ara(A[1], B[1], f), ara(A[2], B[2], f)); };
  const son = n - 1, il = mono([[0, 80], [.08, 88], [.25, giris], [.36, ara(giris, son, .1)], [.54, ara(giris, son, .52)], [.73, son], [1, son]]), yon = (a) => (P.deniz ? 50 * Math.sin(a * Math.PI / 180) : a);
  const yor = mono([[0, -6, 9, .9, .26, 38], [.25, -14, 13, .98, .3, 38], [.42, 48, 17, 1.0, .36, 38], [.58, 136, 15, 1.02, .44, 36], [.76, 292, 9, 1.06, .46, 34], [1, 388, 5, 1, .46, 33]]);
  const U = renkYolu([[0, '#8fa9b8'], [.6, '#86a8bd'], [1, '#6f9cbb']]), H = renkYolu([[0, '#d9dfe0'], [.6, '#dfe3e0'], [1, '#f0dcc0']]), bos = new T.Color('#d3d5d1'), cim = new T.Color(P.zemin), v2 = new T.Vector3(); const gu = enS / .062, bk = sik((KAT - 4) / 16), yk = ara(1, .62, bk); let eski = -1;
  return { golgeli: true, canli: true, kay: .12, kare(p, t) {
    const uc = il(p)[0], ku = ara(-6, giris + 4, pay(p, .26, .44)), otur = pay(p, .74, .9); if (p !== eski || p < .9) cek(uc, ku, otur, t); if (p < .9) r.shadowMap.needsUpdate = true;
    if (p !== eski) { Y.yerles((q, o) => { const e = sik((uc - q.t) / (TUR * .22)); if (e <= 0) return void o.s.setScalar(1e-4); if (e >= 1) return; const k = 1 - (1 - e) ** 3; if (q.tur === 'doseme' || q.tur === 'cati') o.s.set(ara(.86, 1, k), k, ara(.86, 1, k)); else { o.s.y = k; o.p.y -= q.s.y * (1 - k) / 2; o.p.x -= q.n.x * (1 - k) * .8; o.p.z -= q.n.z * (1 - k) * .8; } }); Y.isik((q) => pay(p, .88, 1) * (rast(q.no * 1.9) < .3 ? .35 : 0)); }
    eski = p; const s = pay(p, .7, .95); E.ac(pay(p, .7, .9)); E.zemin.material.color.copy(bos).lerp(cim, pay(p, .62, .86)); S.gokAyar(U(p), H(p)); S.gunAyar(ara(-38, 52, p), ara(42, 27, s), ara(2.7, 3, s), s > .5 ? '#ffe2bd' : '#fff4e6');
    // çekim: önce gergin kurdele, sonra uç izlenir, sonra bina çevresinde dönülür
    const y7 = yor(p), a = C.v(yon(y7[0]), y7[1], y7[2] * (cam.aspect > 1.1 ? 1 + .34 * pay(p, .42, .72) : 1), y7[3], y7[4]), xs = Y.kutu.min.x - G * .95, zs = Y.kutu.max.z + G * .16 + 1, ys = nokta(60, v2).y, A = [xs - gu * .16, ys + gu * .015, zs + gu * .27, xs, ys + G * (cam.aspect > 1.1 ? .15 : .06), zs, 36]; nokta(Math.max(0, uc - 12), v2); const sr = pay(p, .24, .34);
    const f = [ara(v2.x - G * .2, ara(Y.orta.x, a[0], yk), sr), v2.y + G * ara(.2, ara(.3, .16, bk), sr), ara(v2.z + G * .62, ara(Y.orta.z, a[2], yk), sr), ara(v2.x + G * .02, Y.orta.x, sr), ara(v2.y - G * .02, ara(Y.orta.y, v2.y - G * .02, bk), sr), ara(v2.z - G * .06, Y.orta.z, sr), 38], m1 = pay(p, .05, .17), m2 = pay(p, .5, .74), k = a.map((q, i) => ara(ara(A[i], f[i], m1), q, m2)); k[1] = Math.max(k[1], P.arazi(k[0], k[2]) + 1.4); bak(cam, k);
  }, okuma: (p) => { if (p < .27 || p > .75) return ''; const uc = il(p)[0]; let k = 1; for (const q of Y.parca) if (q.t < uc) k = Math.max(k, Math.floor(q.k) + 1); return `${Math.min(k, KAT)}. kat`; } };
}
