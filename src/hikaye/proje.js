// Açılıştaki hayali kule. Alan adları `yapi.js` içindeki blok tarifidir; ölçüler metre, ön cephe +z.
import { yuvarlak } from './arac.js';
import { rast } from './hesap.js';

const renk = { panel: '#e6dfd2', doseme: '#fbf6ec', cam: '#4f6f7c' };
const kademe = (w, d, kBas, kat) => ({ y: 9 + (kBas - 2) * 3.4, kBas, taban: yuvarlak(w, d, Math.min(w, d) * .42, 6), kat, h: 3.4, modul: 3, cikma: 1.6, korkuluk: true, cephe: () => 'c', renk });

export const KULE = {
  kapi: '#1f4a52', zemin: '#b9b6a8', arazi: (x, z) => (z < 50 ? 0 : -Math.min(7, (z - 50) * .5)), deniz: 53,
  blok: [
    { taban: yuvarlak(44, 32, 9, 6), kat: 2, h: 4.5, modul: 3.6, cikma: .8, cephe: () => 'c', renk },
    kademe(29, 22, 2, 12), kademe(25, 18.6, 14, 9), kademe(20.5, 15, 23, 7),
  ],
  komsu: () => { const L = []; for (let i = -6; i <= 6; i++) for (let j = -7; j <= 0; j++) { const s = i * 31 + j * 7 + 400, x = i * 46 + 8 * rast(s), z = j * 46 - 14; if (Math.hypot(x, z) < 64) continue; L.push([x, z, 22 + 10 * rast(s + 1), 20 + 10 * rast(s + 2), 8 + 24 * rast(s + 3) ** 2]); } return L; },
  yol: [[0, 33, 640, 8]],
  agac: () => [...Array(30)].map((_, i) => [-150 + i * 10.4, i % 2 ? 25 : 42, 6.4]),
};
