// Tek Çizgi serisinin ortak dili: ışıyan tek çizgi, ucundaki kor, kıvılcım, ıslak zemindeki aksi ve hiç bitmeyen gece.
import { ara, otele, parilti, pay, rast, sik, T } from './arac.js';
import { cevre, sahne } from './yapi.js';

/** N: [x, y, z] noktaları. N2 verilirse çizgi uM ile o biçime dönüşür. ag: 1 hep görünür, 0 uM ile belirir, 2 uM ile söner, -1 gizli. */
export function hat(N, { renk = '#ffa64d', w = .11, px = 1.3, hale = 10, N2, ag, sac = 0, guc = 1 } = {}) {
  const n = N.length - 1, L = [0]; for (let i = 1; i <= n; i++) L[i] = L[i - 1] + (ag && ag[i] < 1 ? 0 : Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1], N[i][2] - N[i - 1][2])); const top = L[n];
  const A = new Float32Array(n * 3), B = new Float32Array(n * 3), A2 = new Float32Array(n * 3), B2 = new Float32Array(n * 3), D = new Float32Array(n * 4), Q = N2 ?? N; for (let i = 0; i < n; i++) { A.set(N[i], i * 3); B.set(N[i + 1], i * 3); A2.set(Q[i], i * 3); B2.set(Q[i + 1], i * 3); D.set([L[i] / top, L[i + 1] / top, ag ? ag[i + 1] : 1, i / n], i * 4); }
  const g = new T.InstancedBufferGeometry(); g.instanceCount = n; g.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [ad, v, k] of [['A', A, 3], ['B', B, 3], ['A2', A2, 3], ['B2', B2, 3], ['D', D, 4]]) g.setAttribute(ad, new T.InstancedBufferAttribute(v, k));
  const u = { uP: { value: 1 }, uK: { value: 0 }, uM: { value: 0 }, uSac: { value: sac }, uG: { value: guc }, uKor: { value: 1 }, uIz: { value: 24 }, uRes: { value: new T.Vector2() }, uW: { value: w }, uPx: { value: px }, uH: { value: hale }, uS: { value: .0012 }, c: { value: new T.Color(renk) } };
  const vs = `attribute vec3 A, B, A2, B2; attribute vec4 D; uniform float uM, uSac, uW, uPx, uH; uniform vec2 uRes; flat varying vec4 vS; flat varying vec4 vR; varying float vD;
    float gec(float s){ float t = clamp(uM * (1. + uSac) - s * uSac, 0., 1.); return t * t * (3. - 2. * t); }
    void main(){ float ma = gec(D.w), mb = gec(D.w); vec4 a = modelViewMatrix * vec4(mix(A, A2, ma), 1.), b = modelViewMatrix * vec4(mix(B, B2, mb), 1.); float nz = -.06;
      if(a.z > nz && b.z > nz){ gl_Position = vec4(2., 2., 2., 1.); vS = vec4(0.); vR = vec4(0.); vD = 0.; return; } float ua = D.x, ub = D.y;
      if(a.z > nz){ float t = (nz - a.z) / (b.z - a.z); a = mix(a, b, t); ua = mix(D.x, D.y, t); } if(b.z > nz){ float t = (nz - b.z) / (a.z - b.z); b = mix(b, a, t); ub = mix(D.y, D.x, t); }
      float pa = projectionMatrix[1][1] * uRes.y * .5 / -a.z, pb = projectionMatrix[1][1] * uRes.y * .5 / -b.z; float ra = clamp(uW * pa, uPx, 26.), rb = clamp(uW * pb, uPx, 26.);
      vec4 ca = projectionMatrix * vec4(a.xyz * .998, 1.), cb = projectionMatrix * vec4(b.xyz * .998, 1.); vec2 sa = (ca.xy / ca.w * .5 + .5) * uRes, sb = (cb.xy / cb.w * .5 + .5) * uRes; vec2 d = sb - sa; float l = length(d); d = l > .001 ? d / l : vec2(1., 0.);
      float R = (position.x < .5 ? ra : rb) * uH; R = min(R, 90.); vec4 k = position.x < .5 ? ca : cb; vec2 s = (position.x < .5 ? sa - d * R : sb + d * R) + vec2(-d.y, d.x) * position.y * R;
      gl_Position = vec4((s / uRes * 2. - 1.) * k.w, k.z, k.w); vS = vec4(sa, sb); vR = vec4(ra, rb, ua, ub); vD = D.z < -.5 ? 0. : D.z > 1.5 ? 1. - uM : mix(1., D.z, 1. - uM); }`;
  const fs = `flat varying vec4 vS; flat varying vec4 vR; varying float vD; uniform float uP, uK, uG, uKor, uIz, uH; uniform vec3 c;
    void main(){ vec2 p = gl_FragCoord.xy, a = vS.xy, d = vS.zw - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-4), 0., 1.), u = mix(vR.z, vR.w, h); if(u > uP || u < uK) discard;
      float r = mix(vR.x, vR.y, h), m = length(p - a - d * h), o = m / r; float cek = smoothstep(r + .8, max(r - .8, 0.), m), kor = exp(-(uP - u) * uIz) * uKor, R = min(r * uH, 90.) / r; float ha = (.42 * exp(-o * .62) + .1 * exp(-o * .2)) * smoothstep(R, R * .35, o) * (.75 + 1.1 * kor);
      vec3 s = mix(c, vec3(1., .94, .82), .26 + .74 * kor) * cek + c * ha; gl_FragColor = vec4(s * uG * vD, 1.);\n#include <colorspace_fragment>\n}`;
  const mal = (ek) => new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, side: T.DoubleSide, ...ek });
  const m = new T.Mesh(g, mal()); m.frustumCulled = false; m.renderOrder = 6; m.onBeforeRender = (r) => r.getDrawingBufferSize(u.uRes.value);
  const gc = (s) => { const t = sik(u.uM.value * (1 + sac) - s * sac); return t * t * (3 - 2 * t); }, v = new T.Vector3();
  /** Uzunluğun u payındaki nokta. */
  const nokta = (x, o = v) => { const h = sik(x) * top; let a = 0, b = n; while (b - a > 1) { const q = (a + b) >> 1; L[q] <= h ? (a = q) : (b = q); } const f = sik((h - L[a]) / (L[b] - L[a] || 1)), k = N2 ? gc(a / n) : 0; return o.set(...[0, 1, 2].map((e) => ara(ara(N[a][e], N[b][e], f), ara(Q[a][e], Q[b][e], f), k))); };
  return Object.assign(m, { u, L, boy: top, nokta, pay: (i) => L[i] / top, mal });
}

/** Köşeleri yuvarlatılmış yol. */
export function yumusat(N, r, k = 7) { const o = [N[0]]; for (let i = 1; i < N.length - 1; i++) { const a = N[i - 1], b = N[i], c = N[i + 1], la = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), lc = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]), q = Math.min(r, la * .48, lc * .48), s = b.map((v, e) => v + (a[e] - v) * q / (la || 1)), z = b.map((v, e) => v + (c[e] - v) * q / (lc || 1)); for (let j = 0; j <= k; j++) { const t = j / k; o.push(b.map((v, e) => (1 - t) ** 2 * s[e] + 2 * t * (1 - t) * v + t * t * z[e])); } } o.push(N.at(-1)); return o; }
/** Blok içi noktayı dünyaya taşır. */
export const dunya = (B) => { const a = B.don ?? 0, c = Math.cos(a), s = Math.sin(a); return (x, y, z) => [(B.x ?? 0) + x * c + z * s, (B.y ?? 0) + y, (B.z ?? 0) - x * s + z * c]; };

/** Bütün blokları kat kat saran tek yol. Parçalara q.t (çizginin geçtiği an) yazar. giris: başta gelen noktalar. */
export function sarim(P, Y, giris = []) {
  const N = [...giris], iz = [], ag = giris.map(() => 1);
  P.blok.forEach((B, b) => {
    const C = otele(B.taban, (B.cikma ?? 0) + .2), n = C.length, W = dunya(B), son = N.at(-1), ay = B.y ?? 0; let s = 0; if (son) { let en = 1e9; C.forEach((c, i) => { const q = W(c[0], .16, c[1]), d = Math.hypot(q[0] - son[0], q[2] - son[2]); if (d < en) { en = d; s = i; } }); const q = W(C[s][0], .16, C[s][1]), d = Math.hypot(q[0] - son[0], q[1] - son[1], q[2] - son[2]); if (b) for (let i = 1; i < 12; i++) { const t = i / 12; N.push([ara(son[0], q[0], t), ara(son[1], q[1], t) + Math.sin(t * Math.PI) * Math.min(d * .22, 7), ara(son[2], q[2], t)]); ag[N.length - 1] = 2; } }
    iz[b] = []; for (let k = 0; k <= B.kat; k++) { iz[b][k] = N.length; for (let i = 0; i < n; i++) { const c = C[(s - i + n * 99) % n]; N.push(W(c[0], .16 + Math.min(k + i / n, B.kat) * B.h, c[1])); } } iz[b].push(N.length); const c0 = C[s]; N.push(W(c0[0], .16 + B.kat * B.h, c0[1]));
    if (B.cati) { const w = B.taban[1][0], d = B.taban[1][1] + .4, t = B.kat * B.h + .3; for (const z of [d, -d]) N.push(W(-w, t, z), W(0, t + B.cati, z), W(w, t, z)); } iz[b].son = N.length - 1;
  });
  for (let i = 0; i < N.length; i++) ag[i] ??= 1;
  const bagla = (H) => { for (const q of Y.parca) { const B = P.blok[q.b], k = Math.min(q.k - (B.kBas ?? 0), B.kat), i = iz[q.b], a = H.pay(i[Math.min(Math.floor(k), B.kat)]), b = H.pay(i[Math.min(Math.floor(k) + 1, B.kat + 1)]); q.t = q.tur === 'cati' || q.geo === 'kalkan' ? H.pay(i.son) : ara(a, b, (q.tur === 'doseme' ? 0 : .35) + .6 * rast(q.no)); } };
  return { N, ag, iz, bagla };
}

/** Gece dünyası: bina, çevre, kor ve mavi saat. */
export function gece(ctx, P, { renk = '#ffa64d', komsu, suz, yansi = .5 } = {}) {
  const { r, sc } = ctx, S = sahne(ctx, P, { ust: '#2c4468', ufuk: '#c98a66', alt: '#1a1c24', yildiz: 1, env: .5, dolgu: .3 }), { Y } = S, E = cevre(P, { komsu: komsu ?? ((q) => !P.bitisik || Math.hypot(q[0], q[1]) > 82), suz }); sc.add(E); E.ac(1); E.zemin.material.roughness = .5; E.zemin.renderOrder = -5; if (E.komsu) E.komsu.u.dolu.value = .3;
  const B = Math.max(Y.gen, Y.boy), kz = new T.Color(P.zemin).multiplyScalar(.5), k1 = parilti(renk, B * .12), k2 = parilti('#fff0dc', B * .026), lamba = new T.PointLight(renk, 0, 0, 1.75), LG = 420 * (B / 150) ** 1.75; k1.renderOrder = 7; k2.renderOrder = 8; k1.material.depthTest = false; sc.add(k1, k2, lamba); E.zemin.material.color.copy(kz);
  const R = [['#04060b', '#0a1220'], ['#0c1c40', '#465274']].map((c) => c.map((x) => new T.Color(x))), u = new T.Color(), h = new T.Color();
  let sonuk = 1;
  /** m: 0 zifiri gece, 1 mavi saat. */
  const saat = (m) => { sonuk = 1 - m; u.lerpColors(R[0][0], R[1][0], m); h.lerpColors(R[0][1], R[1][1], m); S.gokAyar(u, h, h); S.G.u.yil.value = 1 - .6 * m; S.hem.intensity = ara(.16, .7, m); S.hem.color.set('#8fa9d6'); S.gunAyar(-62, 16, ara(0, .95, m), '#ffb98a'); sc.environmentIntensity = ara(.06, .6, m); if (E.komsu) E.komsu.u.gece.value = ara(.55, .7, m); };
  const kor = (v, g = 1, by = 1) => { k1.position.copy(v); k2.position.copy(v); lamba.position.copy(v); k1.material.opacity = .62 * g; k2.material.opacity = g; k1.scale.setScalar(B * .12 * by); k2.scale.setScalar(B * .026 * by); lamba.intensity = LG * g; k1.visible = k2.visible = g > .005; };
  /** Çizgiyi zemindeki aksi ve kıvılcımlarıyla ekler. */
  const cizgi = (N, ek = {}) => { const H = hat(N, { renk, w: B * .0011 + .035, ...ek }); sc.add(H);
    if (yansi && !P.deniz) { const a = new T.Mesh(H.geometry, H.mal({ transparent: false, depthTest: false })); a.material.uniforms = { ...H.u, uG: { value: 0 }, uH: { value: 7 } }; a.scale.y = -1; a.frustumCulled = false; a.renderOrder = -4; a.onBeforeRender = () => { a.material.uniforms.uG.value = H.u.uG.value * yansi * .55 * sonuk; a.material.uniformsNeedUpdate = true; }; sc.add(a); }
    if (ek.kivilcim) { const n = ek.kivilcim, p = new Float32Array(n * 3), s = new Float32Array(n * 4), v = new T.Vector3(); for (let i = 0; i < n; i++) { const q = i / n; H.nokta(q, v); p.set([v.x, v.y, v.z], i * 3); s.set([q, rast(i) - .5, rast(i + .3), rast(i + .6) - .5], i * 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 4)); const uk = { uP: H.u.uP, uG: H.u.uKor, b: { value: B * .05 }, px: { value: 3 }, k: { value: n / 46 }, c: { value: new T.Color(renk) } }; const q = new T.Points(g, new T.ShaderMaterial({ uniforms: uk, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec4 s; uniform float uP, b, px, k; varying float a; void main(){ float t = (uP - s.x) * k; a = t < 0. || t > 1. ? 0. : (1. - t) * (.4 + .6 * s.z); vec3 q = position + b * vec3(s.y * t * 1.6, (.5 * s.z) * t - 1.1 * t * t, s.w * t * 1.6); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); gl_PointSize = a > 0. ? px * (.6 + s.z) : 0.; }', fragmentShader: 'varying float a; uniform float uG; uniform vec3 c; void main(){ if(a <= 0.) discard; float d = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(c, vec3(1., .95, .85), a), smoothstep(.5, .1, d) * a * uG); }' })); q.frustumCulled = false; q.renderOrder = 7; q.onBeforeRender = () => { uk.px.value = 2.6 * r.getPixelRatio(); }; sc.add(q); }
    return H; };
  /** Parçayı e payıyla ışıktan çıkarır: önce ince, sonra tam. */
  const dog = (q, o, e) => { if (e <= 0) return void o.s.setScalar(1e-4); if (e >= 1) return; const k = 1 - (1 - e) ** 3; q.tur === 'doseme' || q.tur === 'cati' ? o.s.set(ara(.9, 1, k), k, ara(.9, 1, k)) : (o.s.y = k, o.p.y -= q.s.y * (1 - k) / 2); };
  saat(0); return Object.assign(S, { E, B, saat, kor, kis: (k) => { lamba.intensity *= k; }, cizgi, dog, yon: (a) => (P.deniz ? 50 * Math.sin(a * Math.PI / 180) : a), en: Math.max(Y.gen, Y.boy * .8) });
}
export { ara, pay, sik, rast, T };
