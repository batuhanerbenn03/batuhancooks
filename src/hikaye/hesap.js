export const sik = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ara = (a, b, t) => a + (b - a) * t;
/** a ile b arasında 0'dan 1'e yumuşak geçiş. */
export const pay = (p, a, b) => { const t = sik((p - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Sıra numarasından sabit rastgelelik: her açılışta aynı sahne. */
export const rast = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/**
 * Anahtar kareler [p, ...değerler] arasında tek yönlü kübik geçiş (Fritsch-Butland).
 * Kamera ara duraklarda durmaz, eşit iki anahtar arasında da taşma yapmaz.
 */
export function mono(k) {
  const n = k.length, m = k[0].length - 1, e = [];
  for (let c = 1; c <= m; c++) {
    const d = [], h = [], t = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = k[i + 1][0] - k[i][0]; d[i] = (k[i + 1][c] - k[i][c]) / h[i]; }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; t[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
    e.push(t);
  }
  const o = new Array(m);
  return (p) => {
    p = sik(p, k[0][0], k[n - 1][0]); let i = 0; while (i < n - 2 && p > k[i + 1][0]) i++;
    const h = k[i + 1][0] - k[i][0], t = (p - k[i][0]) / h, u = t * t, v = u * t;
    for (let c = 0; c < m; c++) o[c] = (2 * v - 3 * u + 1) * k[i][c + 1] + (v - 2 * u + t) * h * e[c][i] + (3 * u - 2 * v) * k[i + 1][c + 1] + (v - u) * h * e[c][i + 1];
    return o;
  };
}
