// Bütün hikâyelerin ortak takım çantası. Ölçüler metredir.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mono, rast, sik } from './hesap.js';
export { T, mono, rast, sik };
export { ara, pay } from './hesap.js';

/** [p, renk] anahtarlarından p'ye bağlı renk. */
export function renkYolu(k) { const c = new T.Color(), f = mono(k.map(([p, h]) => { c.set(h); return [p, c.r, c.g, c.b]; })), o = new T.Color(); return (p) => { const v = f(p); return o.setRGB(v[0], v[1], v[2]); }; }

/** v = konum(3), hedef(3), görüş açısı, yatış. Dar ekranda yatay görüş korunur. */
export function bak(cam, v) {
  const o = cam.aspect, k = o < 1.25 ? Math.min(2.1, (1.25 / o) ** .78) : 1;
  cam.fov = Math.min(84, 2 * Math.atan(Math.tan(v[6] * Math.PI / 360) * k) * 180 / Math.PI);
  cam.up.set(0, 1, 0); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); if (v[7]) cam.rotateZ(v[7]); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

const GURULTU = /* glsl */`float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gr(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*gr(p); p = p*2.03+7.1; a *= .5; } return s; }`;
export { GURULTU };

/** Gökyüzü: üst, ufuk ve zemin rengi, güneş, yıldız. */
export function gok(sc, { ust = '#6f9fc4', ufuk = '#e8edf0', alt = '#b9b6b0', yildiz = 0 } = {}) {
  const u = { ust: { value: new T.Color(ust) }, ufuk: { value: new T.Color(ufuk) }, alt: { value: new T.Color(alt) }, gun: { value: new T.Vector3(.4, .3, -1).normalize() }, gunR: { value: new T.Color(0, 0, 0) }, yil: { value: yildiz } };
  const m = new T.ShaderMaterial({ side: T.BackSide, depthTest: false, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = q.xyww; }',
    fragmentShader: GURULTU + `varying vec3 d; uniform vec3 ust, ufuk, alt, gun, gunR; uniform float yil;
      void main(){ vec3 n = normalize(d); float y = n.y; vec3 c = y > 0. ? mix(ufuk, ust, 1. - pow(1. - y, 3.2)) : mix(ufuk, alt, smoothstep(0., -.35, y));
      float s = max(dot(n, gun), 0.); c += gunR * (pow(s, 6.) * .16 + pow(s, 60.) * .35 + smoothstep(.9994, .9997, s) * 2.);
      if(yil > 0. && y > 0.){ vec2 q = vec2(atan(n.x, n.z) * 90., asin(y) * 90.); vec2 i = floor(q); float h = hs(i); vec2 o = fract(q) - vec2(.3 + .4 * hs(i + 3.), .3 + .4 * hs(i + 9.)); c += yil * step(.93, h) * smoothstep(.12, 0., length(o)) * (h - .9) * 9. * smoothstep(0., .25, y); }
      c += (hs(gl_FragCoord.xy) - .5) / 255.; gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include') });
  const k = new T.Mesh(new T.SphereGeometry(1, 48, 32), m); k.frustumCulled = false; k.renderOrder = -10; sc.add(k);
  return Object.assign(k, { u });
}
/** Yansımaların kaynağı: gökyüzünün kendisi. */
export function ortam(r, sc, g, guc = 1) { const s = new T.Scene(), k = g.clone(); s.add(k); const p = new T.PMREMGenerator(r); sc.environment = p.fromScene(s, .03).texture; sc.environmentIntensity = guc; p.dispose(); }

export function gunes(sc, { alan = 60, uzak = 400, harita = 2048, renk = '#fff3e2', guc = 3 } = {}) {
  const g = new T.DirectionalLight(renk, guc); g.castShadow = true; g.shadow.mapSize.setScalar(harita); g.shadow.bias = -.0005; g.shadow.normalBias = alan / 1100; g.shadow.radius = 3;
  Object.assign(g.shadow.camera, { left: -alan, right: alan, top: alan, bottom: -alan, near: 1, far: uzak }); sc.add(g, g.target); return g;
}
export const malzeme = (renk, puruz = .85, metal = 0, ek = {}) => new T.MeshStandardMaterial({ color: renk, roughness: puruz, metalness: metal, ...ek });

/** Gece ışığı yanan pencere hücreleri. kip 'uv': kule camı, 'kutu': şehir blokları. */
export function pencereli(m, kip, u = { gece: { value: 0 }, dolu: { value: .45 } }) {
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    s.uniforms.uGece = u.gece; s.uniforms.uDolu = u.dolu;
    s.vertexShader = 'varying vec2 vH; varying float vS; varying float vYan;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vS = 0.; vYan = 1.;
      #ifdef USE_INSTANCING
        vS = float(gl_InstanceID);
      #endif
      ${kip === 'uv' ? 'vH = uv;' : `vec3 bo = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec3 ql = position * bo; vYan = 1. - abs(normal.y); vH = vec2((abs(normal.x) > .5 ? ql.z : ql.x) / 3.4, ql.y / 3.4);`}`);
    s.fragmentShader = 'uniform float uGece, uDolu; varying vec2 vH; varying float vS; varying float vYan;\nfloat ph(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }\n' + s.fragmentShader
      .replace('#include <color_fragment>', kip === 'uv' ? '#include <color_fragment>' : '#include <color_fragment>\n{ vec2 f = fract(vH); float c = step(.2, f.x) * step(f.x, .8) * step(.25, f.y) * step(f.y, .8) * vYan * smoothstep(.6, .2, fwidth(vH.x)); diffuseColor.rgb *= 1. - .32 * c; }')
      .replace('#include <emissivemap_fragment>', `{ vec2 c = floor(vH), f = fract(vH); float S = floor(vS + .5); float ev = ph(vec2(floor(c.x / 3.) + S * 3.1, ${kip === 'uv' ? 'S' : 'c.y'} * 7.7)); float bir = ph(c + S * 1.37);
        float yak = step(ev, uDolu) * step(bir, .82) * vYan; float cer = ${kip === 'uv' ? 'smoothstep(.02,.06,f.x) * smoothstep(.98,.94,f.x) * (.45 + .55 * f.y)' : 'step(.2,f.x) * step(f.x,.8) * step(.25,f.y) * step(f.y,.8)'};
        totalEmissiveRadiance += mix(vec3(1.,.5,.2), vec3(1.,.8,.52), bir) * yak * cer * uGece * (.55 + .6 * ev); }`);
  };
  m.customProgramCacheKey = () => 'pen' + kip; return m;
}

/** Köşesi yuvarlatılmış dikdörtgen taban. */
export function yuvarlak(w, d, r, n = 5) { const o = []; for (let q = 0; q < 4; q++) { const sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1; for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; o.push([sx * (w / 2 - r) + Math.cos(a) * r, sz * (d / 2 - r) + Math.sin(a) * r]); } } return o; }
/** Tabanı dışarı doğru öteler (balkon ve döşeme çıkması). */
export function otele(t, m) { const n = t.length; return t.map((b, i) => { const a = t[(i + n - 1) % n], c = t[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; const n1 = [u[1] / lu, -u[0] / lu], n2 = [v[1] / lv, -v[0] / lv], x = n1[0] + n2[0], z = n1[1] + n2[1], k = 2 / (x * x + z * z || 1); return [b[0] + x * m * Math.min(k, 1.6), b[1] + z * m * Math.min(k, 1.6)]; }); }

function perde(t, y0, y1, modul) {
  const p = [], n = [], uv = [], ix = []; let L = 0;
  t.forEach((a, i) => { const b = t[(i + 1) % t.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-4) return; const s = p.length / 3;
    for (const [q, o] of [[a, L], [b, L + l]]) for (const y of [y0, y1]) { p.push(q[0], y, q[1]); n.push(dz / l, 0, -dx / l); uv.push(o / modul, y === y0 ? 0 : .999); }
    ix.push(s, s + 1, s + 2, s + 2, s + 1, s + 3); L += l; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
/**
 * Parametrik bina. `taban` DWG'deki kat konturudur; saat yönünün tersine [x, z] noktaları.
 * yerles(fn): her kat için fn(k, o) o.x, o.y, o.z, o.don, o.s, o.sy, o.cam değerlerini yazar.
 */
export function kule({ taban, kat, h = 3.4, cikma = 1.3, modul = 3, cam = '#53656f', doseme = '#f3efe7', dikme = '#33322f', korkuluk = true }) {
  const g = new T.Group(), D = .34, plak = new T.ExtrudeGeometry(new T.Shape(otele(taban, cikma).map(([x, z]) => new T.Vector2(x, z))), { depth: D, bevelEnabled: false }); plak.rotateX(Math.PI / 2); plak.translate(0, D, 0);
  const cm = pencereli(malzeme(cam, .14, .82), 'uv'), dm = malzeme(doseme, .8), km = malzeme(dikme, .5, .4);
  const cubuk = []; { let L = 0, son = -9; taban.forEach((a, i) => { const b = taban[(i + 1) % taban.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), yon = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let s = Math.ceil(L / modul) * modul; s < L + l; s += modul) if (s - son > .5) { son = s; const u = (s - L) / l, c = new T.BoxGeometry(.1, h - D, .26); c.rotateY(-yon); c.translate(a[0] + (b[0] - a[0]) * u, D + (h - D) / 2, a[1] + (b[1] - a[1]) * u); cubuk.push(c); } L += l; }); }
  const kur = (geo, m, n) => { const q = new T.InstancedMesh(geo, m, n); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  const P = kur(plak, dm, kat + 1), C = kur(perde(taban, D, h, modul), cm, kat), K = kur(mergeGeometries(cubuk), km, kat); let R = null;
  if (korkuluk && cikma > .6) { R = kur(perde(otele(taban, cikma - .08), D, D + 1.05, 1), malzeme('#c9dbe0', .1, .1, { transparent: true, opacity: .26, side: T.DoubleSide, depthWrite: false }), kat); R.castShadow = false; }
  const M = new T.Matrix4(), Q = new T.Quaternion(), A = new T.Vector3(0, 1, 0), p = new T.Vector3(), s = new T.Vector3(), o = {};
  const yerles = (fn = () => {}) => {
    for (let k = 0; k <= kat; k++) {
      Object.assign(o, { x: 0, y: k * h, z: 0, don: 0, s: 1, sy: 1, cam: 1 }); fn(k, o); Q.setFromAxisAngle(A, o.don); p.set(o.x, o.y, o.z);
      P.setMatrixAt(k, M.compose(p, Q, s.set(o.s, o.s && o.sy, o.s)));
      if (k < kat) { const c = o.cam && o.s ? 1 : 0, cs = o.s * c, cy = o.sy * o.cam * c; M.compose(p, Q, s.set(cs, cy, cs)); C.setMatrixAt(k, M); K.setMatrixAt(k, M); R?.setMatrixAt(k, M); }
    }
    for (const q of [P, C, K, R]) if (q) q.instanceMatrix.needsUpdate = true;
  };
  yerles(); return Object.assign(g, { yerles, u: cm.userData.u, boy: kat * h, mat: { cam: cm, doseme: dm, dikme: km } });
}

/** Çevre kütleleri: [x, z, en, derinlik, yükseklik, dönüş?] */
export function sehir(L, renk = '#cfcac1') {
  const g = new T.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); const m = pencereli(malzeme(renk, .9), 'kutu'), q = new T.InstancedMesh(g, m, L.length), M = new T.Matrix4(), R = new T.Matrix4(), c = new T.Color();
  L.forEach(([x, z, w, d, h, a = 0], i) => { q.setMatrixAt(i, M.makeRotationY(a).setPosition(x, 0, z).multiply(R.makeScale(w, h, d))); q.setColorAt(i, c.setScalar(.86 + .14 * rast(i * 3.3))); });
  q.castShadow = q.receiveShadow = true; q.frustumCulled = false; return Object.assign(q, { u: m.userData.u });
}
/** Izgara üzerinde rastgele şehir; `bos(x, z)` doğruysa o parsel boş kalır. */
export function izgara(n, adim, boy, bos) { const L = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const s = (i + 99) * 211 + j + 99, x = i * adim + (rast(s) - .5) * adim * .16, z = j * adim + (rast(s + .5) - .5) * adim * .16; if (bos(x, z) || rast(s + 3) < .1) continue; L.push([x, z, adim * (.46 + .22 * rast(s + 1)), adim * (.46 + .22 * rast(s + 2)), boy(x, z, rast(s + 4))]); } return L; }

/** Ağaçlar: [x, y, z, boy]. Taç tek geometridir, rengi malzemeden değişir. */
export function agaclar(L, renk = '#7f9468', cam = false, detay = 3) {
  const G = []; if (cam) for (let i = 0; i < 3; i++) { const c = new T.ConeGeometry(.42 - i * .1, .5, 9); c.translate(0, .42 + i * .24, 0); c.deleteAttribute('uv'); G.push(c.toNonIndexed()); }
  else for (let i = 0; i < 4; i++) { let b = new T.IcosahedronGeometry(1, detay); b.deleteAttribute('uv'); b.deleteAttribute('normal'); b = mergeVertices(b); const p = b.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), k = 1 + .16 * Math.sin(x * 6 + i) * Math.sin(y * 7) * Math.sin(z * 6 + i * 2) + .06 * Math.sin(x * 17 + y * 13) * Math.sin(z * 15); p.setXYZ(j, x * k, y * k, z * k); } b.computeVertexNormals(); const r = i ? .23 : .3; b.scale(r, r * .85, r); b.translate(i ? Math.cos(i * 2.1) * .2 : 0, i ? .6 + .07 * i : .72, i ? Math.sin(i * 2.1) * .2 : 0); G.push(b.toNonIndexed()); }
  const m = malzeme(renk, 1), t = new T.InstancedMesh(mergeGeometries(G), m, L.length), gg = new T.CylinderGeometry(.018, .032, .6, 6); gg.translate(0, .3, 0); const v = new T.InstancedMesh(gg, malzeme('#6f6156', 1), L.length), M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), P = new T.Vector3(), S = new T.Vector3(), c = new T.Color(), gr = new T.Group();
  L.forEach((_, i) => t.setColorAt(i, c.setHSL(.1, 0, .82 + .18 * rast(i * 1.7))));
  for (const q of [t, v]) { q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; gr.add(q); }
  const boy = (f = () => 1, yap = 1) => { L.forEach(([x, y, z, s], i) => { const a = s * Math.max(f(i, x, z), 1e-4); Q.setFromAxisAngle(Y, i * 2.4); P.set(x, y, z); v.setMatrixAt(i, M.compose(P, Q, S.setScalar(a))); t.setMatrixAt(i, M.compose(P, Q, S.set(a * yap, a * (.4 + .6 * yap), a * yap))); }); t.instanceMatrix.needsUpdate = v.instanceMatrix.needsUpdate = true; };
  boy(); return Object.assign(gr, { boy, tac: m });
}

/** Renkli parçaları tek çizim çağrısında toplayan yığın. Mobilya ve duvarlar bununla kurulur. */
export class Yigin {
  G = []; D = []; M = [new T.Matrix4()];
  ek(g, renk, x, y, z, ry = 0, rx = 0, rz = 0) { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z).premultiply(this.M.at(-1))); const c = new T.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); this.G.push(g); return this; }
  /** Tabanı y'de duran kutu; yu yuvarlatma payı. */
  kutu(w, h, d, renk, x = 0, y = 0, z = 0, yu = 0, ry = 0) { return this.ek(yu ? new RoundedBoxGeometry(w, h, d, 2, Math.min(yu, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), renk, x, y + h / 2, z, ry); }
  boru(r1, r2, h, renk, x = 0, y = 0, z = 0, n = 20) { return this.ek(new T.CylinderGeometry(r1, r2, h, n), renk, x, y + h / 2, z); }
  kure(r, renk, x, y, z, sy = 1) { const g = new T.SphereGeometry(r, 18, 12); g.scale(1, sy, 1); return this.ek(g, renk, x, y, z); }
  /** Yere oturan yumuşak gölge. */
  golge(w, d, x = 0, y = 0, z = 0) { this.D.push(new T.Matrix4().compose(new T.Vector3(x, y + .012, z), new T.Quaternion(), new T.Vector3(w, 1, d)).premultiply(this.M.at(-1))); return this; }
  yer(x, y, z, ry, fn) { this.M.push(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z).premultiply(this.M.at(-1))); fn(this); this.M.pop(); return this; }
  bitir(m) {
    const g = new T.Group(), a = new T.Mesh(mergeGeometries(this.G), m ?? malzeme('#fff', .8)); a.material.vertexColors = true; a.castShadow = a.receiveShadow = true; g.add(a);
    if (this.D.length) { const p = new T.PlaneGeometry(1.35, 1.35); p.rotateX(-Math.PI / 2); const q = new T.InstancedMesh(p, new T.MeshBasicMaterial({ map: leke(), color: '#000', transparent: true, opacity: .42, depthWrite: false }), this.D.length); this.D.forEach((k, i) => q.setMatrixAt(i, k)); q.frustumCulled = false; q.renderOrder = 1; g.add(q); }
    return Object.assign(g, { mat: a.material, ana: a });
  }
}
let _leke; export function leke() { if (_leke) return _leke; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (_leke = new T.CanvasTexture(c)); }
export const parilti = (renk, boy) => { const s = new T.Sprite(new T.SpriteMaterial({ map: leke(), color: renk, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(boy); return s; };

/**
 * Oda ışığı: her hücrenin (odanın) tavanında tek lamba, köşelerde ucuz ortam gölgesi.
 * Lamba sayısı kaç oda olursa olsun piksel başına birdir.
 */
export function odaIsik(m, { hucre, kose = [0, 0, 0], lamba = [.5, .82, .5], renkler, eksen = 'z' }) {
  const u = { uH: { value: new T.Vector3(...hucre) }, uK: { value: new T.Vector3(...kose) }, uL: { value: new T.Vector3(...lamba) }, uYak: { value: 1 }, uR: { value: (renkler ?? ['#ffc58a']).map((c) => new T.Color(c)) } }, n = u.uR.value.length; m.userData.o = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vD, vDN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = (modelMatrix * vec4(transformed, 1.)).xyz; vDN = normalize(mat3(modelMatrix) * objectNormal);');
    s.fragmentShader = `varying vec3 vD, vDN; uniform vec3 uH, uK, uL; uniform float uYak; uniform vec3 uR[${n}];\nfloat oh(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }\n` + s.fragmentShader.replace('#include <emissivemap_fragment>', `{
      vec3 N = normalize(vDN), q = (vD + N * .06 - uK) / uH, c = floor(q), f = fract(q); vec3 L = uK + (c + uL) * uH - vD; float d = length(L); vec3 e = min(f, 1. - f) * uH;
      vec3 k = mix(vec3(.5), vec3(1.), smoothstep(vec3(0.), vec3(.95), e)); k = mix(k, vec3(1.), step(.5, abs(N))); float ao = k.x * k.y * k.z;
      int i = int(mod(${renkler ? `abs(c.${eksen})` : '0.'}, ${n}.)); vec3 r = uR[i]; float v = ${renkler ? '1.' : '.7 + .5 * oh(c)'};
      totalEmissiveRadiance += diffuseColor.rgb * r * ao * v * uYak * (max(dot(N, L / d), 0.) * 1.15 + .3) / (1. + d * d * .085); }`);
  };
  m.customProgramCacheKey = () => 'oda' + n + eksen + !!renkler; return m;
}

/** Mobilya takımı. Hepsi yerel (0,0,0) tabanına oturur, ön yüz +z. */
export const ESYA = {
  koltuk: (y, r = '#c9b8a0', w = 2.3) => y.golge(w * 1.15, 1.3).kutu(w, .3, .95, r, 0, .12, 0, .08).kutu(w, .55, .24, r, 0, .3, -.38, .1).kutu(.22, .5, .95, r, -w / 2 + .1, .12, 0, .09).kutu(.22, .5, .95, r, w / 2 - .1, .12, 0, .09).kutu(w / 2 - .26, .18, .68, r, -w / 4 + .06, .4, .08, .07).kutu(w / 2 - .26, .18, .68, r, w / 4 - .06, .4, .08, .07),
  berjer: (y, r = '#a9583c') => y.golge(1.1, 1.1).kutu(.8, .3, .8, r, 0, .15, 0, .1).kutu(.8, .62, .2, r, 0, .35, -.34, .1).kutu(.14, .34, .75, r, -.36, .3, 0, .06).kutu(.14, .34, .75, r, .36, .3, 0, .06),
  masa: (y, w = 1.8, d = .9, r = '#8a5f3d') => { y.golge(w * 1.1, d * 1.2).kutu(w, .05, d, r, 0, .71, 0, .02); for (const a of [-1, 1]) for (const b of [-1, 1]) y.kutu(.06, .71, .06, r, a * (w / 2 - .1), 0, b * (d / 2 - .1)); return y; },
  sandalye: (y, r = '#3b3a38') => { y.golge(.6, .6).kutu(.44, .05, .44, r, 0, .43, 0, .02).kutu(.44, .42, .04, r, 0, .48, -.2, .02); for (const a of [-1, 1]) for (const b of [-1, 1]) y.kutu(.035, .43, .035, r, a * .19, 0, b * .19); return y; },
  yatak: (y, r = '#e9e3d8', o = '#7c8f97', w = 1.7) => y.golge(w * 1.25, 2.5).kutu(w + .1, .26, 2.1, '#8d6b4c', 0, .08, 0, .03).kutu(w, .24, 2, r, 0, .32, 0, .09).kutu(w + .04, .12, 1.25, o, 0, .48, .38, .06).kutu(w * .42, .14, .42, '#fbf8f2', -w * .24, .54, -.72, .07).kutu(w * .42, .14, .42, '#fbf8f2', w * .24, .54, -.72, .07).kutu(w + .3, 1.05, .1, '#8d6b4c', 0, 0, -1.08, .03),
  sehpa: (y, r = '#5b4636') => y.golge(1.1, 1.1).boru(.45, .45, .05, r, 0, .33, 0, 32).boru(.05, .16, .33, r),
  lambader: (y, r = '#ffe2b0') => y.golge(.5, .5).boru(.14, .15, .03, '#26241f').boru(.014, .014, 1.5, '#26241f').boru(.15, .22, .3, r, 0, 1.42),
  sarkit: (y, r = '#e0a04a', h = 2.9) => y.boru(.006, .006, h - 1.75, '#222', 0, 1.75).ek(new T.SphereGeometry(.24, 20, 10, 0, 7, 0, 1.6), r, 0, 1.58, 0),
  hali: (y, w, d, r = '#b9654a', r2 = '#e8d7bd') => y.kutu(w, .02, d, r2, 0, 0, 0).kutu(w - .24, .024, d - .24, r, 0, 0, 0),
  bitki: (y, b = 1.3) => { y.golge(.6, .6).boru(.18, .13, .34, '#cfc4b3'); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = b * (.5 + .5 * rast(i)); const g = new T.SphereGeometry(.13, 8, 6); g.scale(.55, 2.1, .2); y.ek(g, i % 2 ? '#4f6b45' : '#66804f', Math.cos(a) * .2, .3 + e * .62, Math.sin(a) * .2, -a, 0, .5); } return y.boru(.014, .02, b * .7, '#5c4a38', 0, .3); },
  kitaplik: (y, w = 1.8, h = 2.2) => { y.golge(w, .5).kutu(w, h, .04, '#6d5038', 0, 0, -.15); for (let i = 0; i <= 5; i++) y.kutu(w, .035, .32, '#7d5d41', 0, i * (h - .035) / 5, 0); for (const s of [-1, 1]) y.kutu(.04, h, .32, '#7d5d41', s * w / 2); let k = 0; for (let i = 0; i < 5; i++) for (let x = -w / 2 + .08; x < w / 2 - .1;) { const e = .03 + .035 * rast(++k), b = .22 + .13 * rast(k + .3); if (rast(k + .7) > .14) y.kutu(e, b, .2, ['#b4553a', '#e2cda4', '#3f5a64', '#d8d2c4', '#7a8a62', '#c08a3e'][k % 6], x, i * (h - .035) / 5 + .035, .02); x += e + .004; } return y; },
  mutfak: (y, w = 3, r = '#5f7466') => { y.kutu(w, .86, .6, r).kutu(w + .04, .05, .64, '#ece7dd', 0, .86).kutu(w, .7, .34, r, 0, 1.55, -.13); for (let i = 1; i < w / .6; i++) y.kutu(.012, .8, .01, '#2f3a33', -w / 2 + i * .6, .03, .301); return y.kutu(.55, .02, .45, '#1d1d1d', w * .2, .91).boru(.09, .09, .16, '#b4553a', w * .17, .93).boru(.02, .02, .3, '#c9a45c', -w * .2, .91, -.18); },
  kuvet: (y) => y.golge(2, 1.1).kutu(1.75, .56, .82, '#f7f4ee', 0, .02, 0, .2).kutu(1.5, .02, .58, '#a9c4c8', 0, .55, 0, .01).boru(.015, .015, .8, '#c9a45c', -.8, .2, -.2),
  piyano: (y, r = '#1b191d') => { y.golge(1.8, 1.2).kutu(1.5, 1.22, .4, r, 0, 0, -.12, .02).kutu(1.5, .1, .4, r, 0, .62, .22, .02).kutu(1.34, .03, .16, '#f7f3ea', 0, .715, .3); for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) y.kutu(.03, .025, .09, '#111', -.6 + i * .07, .74, .27); for (const e of [-1, 1]) y.kutu(.09, .62, .1, r, e * .68, 0, .34); return y.kutu(.42, .3, .005, '#f7f3ea', 0, .84, .09).golge(.9, .5, 0, 0, .95).kutu(.8, .1, .34, '#6b2f2a', 0, .4, .95, .03).kutu(.7, .4, .26, r, 0, 0, .95); },
  tablo: (y, w = 1, h = .7, r = '#d9a05b', r2 = '#35505a') => y.kutu(w, h, .035, '#2a2622').kutu(w - .08, h - .08, .04, '#f4eee2', 0, .04).kutu(w * .5, h * .45, .045, r, -w * .08, h * .2).kutu(w * .3, h * .3, .05, r2, w * .16, h * .38),
};
export const koy = (y, ad, x, z, ry = 0, ...a) => y.yer(x, 0, z, ry, (q) => ESYA[ad](q, ...a));

/**
 * İçinde gerçek bir oda duran cephe. Boş hücrenin zemini y = 0, dış yüz z = 0 ve +z'ye bakar.
 * Dönen `cam` öbür pencerelerdir: koyu cam, üstünde yanan ışık katmanı.
 */
export function cepheBlok({ su, kt, w, h, bos: [bc, br], d = 12, oda = 7, renk = '#d9c7ad', pw = 3.4, ph = 2.1, sl = .55, soz = '#efe6d8' }) {
  const y = new Yigin(), c = new Yigin(), l = new Yigin(), x0 = -(bc + .5) * w, y0 = -br * h, K = .3;
  for (let k = 0; k < kt; k++) for (let s = 0; s < su; s++) {
    const x = x0 + (s + .5) * w, t = y0 + k * h, b = (w - pw) / 2; y.kutu(w, sl, K, renk, x, t, -K / 2).kutu(w, h - sl - ph, K, renk, x, t + sl + ph, -K / 2); for (const e of [-1, 1]) y.kutu(b, ph, K, renk, x + e * (pw + b) / 2, t + sl, -K / 2).kutu(.07, ph, .09, '#3b3530', x + e * (pw / 2 - .035), t + sl, -.16);
    y.kutu(pw + .3, .08, .5, soz, x, t + sl - .06, .06).kutu(pw, .07, .09, '#3b3530', x, t + sl + ph - .07, -.16).kutu(.06, ph, .08, '#3b3530', x + pw / 6, t + sl, -.16);
    if (s === bc && k === br) continue; c.kutu(pw, ph, .03, '#4a5860', x, t + sl, -.24); if (rast(s * 7 + k * 13) > .38) l.kutu(pw - .1, ph - .08, .02, ['#ffb566', '#ffd08f', '#ff9f55'][(s + k) % 3], x, t + sl + .04, -.21);
  }
  const W = su * w, H = kt * h, ust = H + y0 - h, sag = (su - bc - 1) * w, sol = bc * w; y.kutu(W + .5, .8, d + .6, soz, x0 + W / 2, y0 + H, -d / 2);
  if (sol) y.kutu(sol, H, d - .4, renk, x0 + sol / 2, y0, -d / 2 - .3); if (sag) y.kutu(sag, H, d - .4, renk, w / 2 + sag / 2, y0, -d / 2 - .3); if (br) y.kutu(w, br * h - .3, d - .4, renk, 0, y0, -d / 2 - .3); if (ust > 0) y.kutu(w, ust - .1, d - .4, renk, 0, h + .1, -d / 2 - .3); if (d > oda) y.kutu(w, h, d - oda, renk, 0, 0, -(d + oda) / 2 - .1);
  const g = new T.Group(), a = y.bitir(malzeme('#fff', .9)), cm = c.bitir(malzeme('#fff', .12, .6)), is = l.bitir(new T.MeshBasicMaterial({ transparent: true, opacity: 0 })); g.add(a, cm, is); is.ana.castShadow = false; return Object.assign(g, { isik: is.mat, taban: y0 });
}
