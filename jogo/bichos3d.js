// Micro-organismos em 3D. A ficha (forma, raio, cores, marcas) é a mesma do lotes.js; aqui só muda o corpo.
// Medidas em pixels do mapa antigo; o rosto fica virado para a câmera, que olha de cima e de frente.
import { Obra, M, T, mat, luz, PI, PI2 } from './kit.js';
export const fichaBicho = (lote, bi) => bi === 2 ? LOTES[lote][4] : LOTES[lote][3][bi];
const S = Math.sin, C = Math.cos;
// pontos espalhados por igual numa esfera
const espalha = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [C(a) * q, y, S(a) * q]; });
const ROSTO = [0, .52, .85]; // direção do olhar

function rosto(o, r, bravo, cor, c = [0, 0, 0], esc = [1, 1, 1]) {
  const p = (x, y, z, k = 1) => { const l = Math.hypot(x, y, z); return [c[0] + x / l * r * k * esc[0], c[1] + y / l * r * k * esc[1], c[2] + z / l * r * k * esc[2]]; };
  for (const s of [-1, 1]) {
    o.bola(r * .3, mat('#ffffff', .12, 0, .3), { pos: p(s * .42, .68, .78, .93) }, 12); o.bola(r * .17, mat('#0a0c12', .08), { pos: p(s * .4, .7, .86, 1.13) }, 9); o.bola(r * .06, luz('#ffffff', 2), { pos: p(s * .4 + .09, .84, .86, 1.24) }, 5);
    if (bravo) o.barra(p(s * .82, 1.18, .6, 1.12), p(s * .14, .86, .95, 1.16), r * .085, mat('#1a0d12', .5), {}, 5);
  }
  if (bravo) { o.bola(r * .3, mat('#2b0008', .6), { pos: p(0, .12, 1, .9), esc: [1.15, .75, .6] }, 12); for (const s of [-1, 1]) o.cone(r * .08, r * .24, M.branco, { pos: p(s * .19, .26, 1, 1.06), rot: [PI, 0, 0] }, 5); }
  else o.toro(r * .2, r * .055, mat('#1a0d12', .5), { pos: p(0, .26, 1, 1), rot: [-.5, 0, PI] }, 10, PI);
}

// ---------- corpos ----------
const FORMA = {
  espinho(o, r, A, B) { o.bola(r, A, { fx: [.01, 0, 0, 0] }, 22); for (const [x, y, z] of espalha(26)) { if (x * ROSTO[0] + y * ROSTO[1] + z * ROSTO[2] > .72) continue; o.barra([x * r * .9, y * r * .9, z * r * .9], [x * r * 1.34, y * r * 1.34, z * r * 1.34], r * .075, B, { fx: [0, .012, 0, 0] }, 5); o.bola(r * .17, A, { pos: [x * r * 1.38, y * r * 1.38, z * r * 1.38], fx: [0, .012, 0, 0] }, 7); } },
  bacilo(o, r, A, B) { o.add(new T.CapsuleGeometry(r * .86, r * 1.25, 4, 13), A, { rot: [0, 0, PI / 2], fx: [.012, 0, 0, 0] }); for (const x of [-.75, .75]) o.toro(r * .88, r * .07, B, { pos: [x * r, 0, 0], rot: [0, PI / 2, 0] }, 18); for (let i = 0; i < 12; i++) { const a = i * PI2 / 12, x = (i % 4 - 1.5) * r * .6; if (S(a) > .2 && Math.abs(x) < r * .7) continue; o.barra([x, C(a) * r * .8, S(a) * r * .8], [x, C(a) * r * 1.25, S(a) * r * 1.25], r * .05, B, { fx: [0, .03, 0, 0] }, 4); } },
  ameba(o, r, A, B) { o.bola(r, A, { esc: [1.12, .86, 1.05], fx: [.06, 0, 0, 0] }, 24); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 + .4; o.bola(r * .42, A, { pos: [C(a) * r * .95, -r * .4, S(a) * r * .9], esc: [1, .7, 1], fx: [.05, .02, 0, 0] }, 12); } for (const [x, y, z] of [[-.6, .55, -.5], [.65, .5, -.4], [0, .8, -.5]]) o.bola(r * .2, B, { pos: [x * r, y * r, z * r] }, 9); },
  esporo(o, r, A, B) { o.bola(r, A, { esc: [1.02, 1.12, 1.02] }, 22); for (const a of [0, PI / 3, -PI / 3]) o.toro(r * 1.06, r * .06, B, { rot: [0, a + PI / 2, 0], esc: [1, 1.1, 1] }, 28); for (const [x, y, z] of espalha(14)) if (y * .52 + z * .85 < .6) o.bola(r * .14, B, { pos: [x * r * 1.03, y * r * 1.13, z * r * 1.03] }, 7); },
  flagelo(o, r, A, B) { o.bola(r, A, { fx: [.01, 0, 0, 0] }, 20); for (const s of [-1, 0, 1]) o.tubo(Array.from({ length: 8 }, (_, k) => [S(k * .9) * r * .3 + s * r * .5, r * .05 * k, -r * .8 - k * r * .24]), r * .1, B, { fx: [0, .05, 0, 0] }, 14, 5); },
  dupla(o, r, A, B) { for (const s of [-1, 1]) o.bola(r * .86, A, { pos: [s * r * .6, 0, 0], fx: [.012, 0, 0, 0] }, 20); o.toro(r * .62, r * .1, B, { rot: [0, PI / 2, 0] }, 20); for (const s of [-1, 1]) rosto(o, r * .74, false, A.cor, [s * r * .62, 0, r * .12]); return true; },
  cadeia(o, r, A, B) { o.bola(r, A, { fx: [.008, 0, 0, 0] }, 20); for (let i = 1; i <= 3; i++) { o.bola(r * (.84 - i * .12), i % 2 ? B : A, { pos: [S(i) * r * .35, -r * .1 * i, -i * r * .72], fx: [0, .02 + i * .008, 0, 0] }, 14); } },
  cacho(o, r, A, B) { o.bola(r * .86, A, { fx: [.01, 0, 0, 0] }, 20); espalha(13).forEach(([x, y, z], i) => { if (y * .52 + z * .85 > .62) return; o.bola(r * (.42 + .1 * (i % 3)), i % 3 ? A : B, { pos: [x * r * .85, y * r * .8, z * r * .85], fx: [.012, 0, 0, 0] }, 13); }); },
  estrela(o, r, A, B) { o.bola(r * .92, A, {}, 18); for (const [x, y, z] of espalha(18)) { if (y * .52 + z * .85 > .7) continue; const d = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z)), e = new T.Euler().setFromQuaternion(d); o.cone(r * .3, r * .8, y > .2 ? A : B, { pos: [x * r * 1.15, y * r * 1.15, z * r * 1.15], rot: [e.x, e.y, e.z] }, 5); } },
  diatomacea(o, r, A, B) { o.add(new T.CylinderGeometry(r * 1.05, r * 1.18, r * .8, 8), B, { pos: [0, -r * .35, 0] }); o.add(new T.SphereGeometry(r * 1.02, 8, 5), A, { rot: [0, PI / 8, 0], esc: [1.08, .95, 1.08] }); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; o.barra([C(a) * r * .5, r * .75, S(a) * r * .5], [C(a) * r * 1.15, 0, S(a) * r * 1.15], r * .08, B, {}, 5); o.cone(r * .16, r * .5, B, { pos: [C(a) * r * 1.3, -r * .3, S(a) * r * 1.3], rot: [0, -a, -PI / 2], ordem: 'YZX' }, 5); } },
  polvo(o, r, A, B) { o.bola(r, A, { esc: [1, 1.12, 1], fx: [.012, 0, 0, 0] }, 22); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + .2; o.tubo([[C(a) * r * .5, -r * .5, S(a) * r * .5], [C(a) * r * 1.05, -r * .85, S(a) * r * 1.05], [C(a) * r * 1.5, -r * .75, S(a) * r * 1.5], [C(a + .25) * r * 1.8, -r * .5, S(a + .25) * r * 1.8]], r * .15, i % 2 ? A : B, { fx: [0, .035, 0, 0] }, 10, 6); } },
  tardigrado(o, r, A, B) { o.bola(r, A, { esc: [1.1, .95, 1.15], fx: [.008, 0, 0, 0] }, 20); for (const z of [-.75, -.2]) o.toro(r * .92, r * .1, B, { pos: [0, .05 * r, z * r * .8], esc: [1.05, 1, 1] }, 18); for (const s of [-1, 1]) for (const z of [-.7, 0, .65]) { o.barra([s * r * .7, -r * .4, z * r], [s * r * 1.1, -r * 1.05, z * r * 1.1], r * .24, B, { fx: [0, .03, 0, 0] }, 7, r * .17); o.bola(r * .2, A, { pos: [s * r * 1.12, -r * 1.05, z * r * 1.1], fx: [0, .03, 0, 0] }, 7); } },
  fago(o, r, A, B) { o.add(new T.IcosahedronGeometry(r * 1.05, 0), A, { rot: [.3, .2, 0], pos: [0, r * .3, 0] }); o.add(new T.IcosahedronGeometry(r * .82, 1), B, { pos: [0, r * .3, 0], esc: 1.12 }); o.cil(r * .24, r * .3, r * .9, B, { pos: [0, -r * .85, 0] }, 8); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 + .3, k = [C(a) * r * 1.15, -r * .35, S(a) * r * 1.15]; o.barra([0, -r * .95, 0], k, r * .08, A, { fx: [0, .01, 0, 0] }, 5); o.barra(k, [C(a) * r * 1.55, -r * 1.25, S(a) * r * 1.55], r * .08, A, { fx: [0, .01, 0, 0] }, 5); } },
};
// ---------- marcas dos poderes (casca, escudo e invisibilidade são desenhados à parte, porque ligam e desligam) ----------
const MARCA = {
  coroa(o, r) { const y = r * 1.02, z = -r * .22, q = r * .5; o.torno([[q, 0], [q * 1.1, 0], [q * 1.22, r * .26], [q * 1.1, r * .26], [q, 0]], M.ouro, { pos: [0, y, z] }, 14); for (let i = 0; i < 7; i++) { const a = i * PI2 / 7; o.cone(r * .13, r * .42, mat('#ffc63a', .25, .9, .35), { pos: [C(a) * q * 1.16, y + r * .42, z + S(a) * q * 1.16] }, 5); o.bola(r * .07, luz(i % 2 ? '#ff5a5a' : '#5ad1ff', 2.4), { pos: [C(a) * q * 1.18, y + r * .66, z + S(a) * q * 1.18] }, 6); } },
  chama(o, r) { for (let i = 0; i < 7; i++) { const x = (i - 3) * r * .3; o.cone(r * .24, r * (1 + .35 * (i % 2)), luz(i % 2 ? '#ffd43b' : '#ff6a2b', 1.9), { pos: [x, r * 1.02 - Math.abs(i - 3) * r * .14, -r * .45], rot: [-.25, 0, -x / r * .3], fx: [0, .05, 0, 0] }, 6); } },
  raio(o, r) { for (const s of [-1, 1]) { const p = [[1.05, 1.25], [1.5, .6], [1.15, .5], [1.6, -.35]].map(([x, y]) => [s * x * r, y * r, r * .1]); for (let i = 0; i < 3; i++) o.barra(p[i], p[i + 1], r * .1, luz('#ffe45c', 3), { fx: [0, .012, 0, 0] }, 5); } },
  cruz(o, r) { const p = [r * .85, r * 1.15, r * .1]; o.cil(r * .5, r * .5, r * .16, mat('#ffffff', .3, 0, .5), { pos: p, rot: [.95, 0, 0] }, 20); for (const k of [[.66, .22], [.22, .66]]) o.caixa(r * k[0], r * .12, r * k[1], luz('#ff2d3f', 1.4), { pos: [p[0], p[1] + r * .1, p[2] + r * .07], rot: [.95 - PI / 2 + PI / 2, 0, 0] }, .1); },
  elo(o, r, A) { for (let i = 0; i < 3; i++) { const a = i * PI2 / 3; o.bola(r * .22, luz(A.cor, 1.4), { pos: [C(a) * r * 1.7, 0, S(a) * r * 1.7], fx: [0, 0, 1.4, 0] }, 8); } o.toro(r * 1.7, r * .045, luz(A.cor, 1.1), { rot: [PI / 2, 0, 0], fx: [0, 0, 1.4, 0] }, 28); },
  dna(o, r, A) { for (let k = 0; k < 12; k++) { const y = -r * .8 + k * r * .19, a = k * .62, x = -r * 1.5, q = r * .28, p = [x + C(a) * q, y, S(a) * q], w = [x - C(a) * q, y, -S(a) * q]; o.bola(r * .11, luz('#ffffff', 1), { pos: p }, 6); o.bola(r * .11, luz(A.cor, 1.8), { pos: w }, 6); if (k % 2) o.barra(p, w, r * .035, M.branco, {}, 4); } },
  mola(o, r) { o.tubo(Array.from({ length: 22 }, (_, i) => [C(i * 1.1) * r * .5, -r * 1.05 - i * r * .022, S(i * 1.1) * r * .5]), r * .08, M.aco, {}, 60, 5); },
  gota(o, r, A) { for (const [x, y, z] of [[-1, -.5, .6], [1.05, -.6, .4], [.2, -.8, 1], [-.5, -.7, -.9]]) o.bola(r * .2, mat(A.cor, .08, 0, .7), { pos: [x * r, y * r, z * r], esc: [1, 1.5, 1], fx: [.03, 0, 0, 0] }, 8); },
  rastro() {},
};

const cache = {};
export function modeloBicho(lote, bi) {
  const k = lote * 3 + bi; if (cache[k]) return cache[k];
  const [, forma, r, cor, esc, marcas] = fichaBicho(lote, bi), lista = marcas.split(' ').filter(Boolean), o = new Obra(); o.fino = bi === 2 ? .8 : .62;
  const A = mat(cor, .3, 0, .16), B = mat(esc, .42, 0, .22);
  if (!FORMA[forma](o, r, A, B)) rosto(o, forma === 'fago' ? r * .95 : r, lista.includes('coroa'), cor, [0, forma === 'fago' ? r * .3 : 0, 0], forma === 'bacilo' ? [1.05, .86, .86] : forma === 'polvo' ? [1, 1.1, 1] : [1, 1, 1]);
  for (const m of lista) if (MARCA[m]) MARCA[m](o, r, A);
  return cache[k] = { geo: o.fim(1 / 40), r: r / 40, cor, marcas: new Set(lista), chao: ({ fago: 1.3, polvo: 1, tardigrado: 1.15, espinho: 1.25 }[forma] || 1) * r / 40 };
}
// placas de armadura (raio 1)
export function modeloCasca() {
  const o = new Obra(), aco = mat('#d5dde6', .22, .95, .05), borda = mat('#7d8896', .35, .9);
  for (let i = 0; i < 5; i++) { const a = PI * .5 + (i + 1) * PI2 / 6; const g = new T.SphereGeometry(1.24, 5, 6, 0, .82, .5, 1.35); g.rotateY(-a - .41 + PI); o.add(g, aco); }
  o.add(new T.SphereGeometry(1.27, 10, 3, 0, PI2, 0, .42), aco, { rot: [-.55, 0, 0] }); o.toro(1.2, .06, borda, { pos: [0, -.18, 0], rot: [PI / 2, 0, 0] }, 24);
  return o.fim();
}

// O Ressuscitador (desenho próprio): capuz com olhos acesos, farrapos balançando e almas girando em volta. Enlouquecido fica vermelho
export function modeloNecro(louco) {
  const k = louco ? 'necroL' : 'necro'; if (cache[k]) return cache[k]; const o = new Obra(), r = 25, pano = mat(louco ? '#c42a2a' : '#6a3fe0', .6, 0, .22), escuro = mat('#160a26', .8), ouro = M.ouro, olho = louco ? '#ffe45c' : '#7dff9a', alma = louco ? '#ff7a7a' : '#8dffd8';
  o.torno([[r * .55, -r * .7], [r * .9, -r * .5], [r * .98, r * .05], [r * .72, r * .7], [r * .3, r * 1.12], [0, r * 1.25]], pano, { fx: [.012, 0, 0, 0] }, 22); o.cone(r * .3, r * .8, pano, { pos: [0, r * 1.45, -r * .2], rot: [-.5, 0, 0] }, 10);
  o.bola(r * .66, escuro, { pos: [0, r * .32, r * .5] }, 18); o.toro(r * .68, r * .08, ouro, { pos: [0, r * .34, r * .66], rot: [-.4, 0, 0] }, 26);
  for (const s of [-1, 1]) { o.bola(r * .17, luz(olho, 3), { pos: [s * r * .27, r * .56, r * 1.02], esc: [1.25, louco ? 1.3 : .8, .7] }, 10); o.bola(r * .24, pano, { pos: [s * r * 1.12, r * .05, r * .45] }, 10); for (let i = 0; i < 3; i++) o.cone(r * .06, r * .34, M.branco, { pos: [s * r * (1.02 + i * .1), -r * .06, r * .72], rot: [PI / 2, 0, 0] }, 5); }
  o.bola(r * .2, mat('#000000', .9), { pos: [0, r * .14, r * 1.08], esc: [1.3, .9, .5] }, 10); for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; o.cone(r * .2, r * .75, pano, { pos: [C(a) * r * .68, -r * .78, S(a) * r * .68], rot: [PI, 0, 0], fx: [0, .05, 0, 0] }, 6); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, q = r * 1.62; o.bola(r * .15, luz(alma, 2.2), { pos: [C(a) * q, r * (.1 + (i % 3) * .28), S(a) * q], fx: [0, 0, louco ? 3.4 : 1.5, 0] }, 9); o.bola(r * .09, luz(alma, 1.3), { pos: [C(a - .2) * q, r * (.1 + (i % 3) * .28), S(a - .2) * q], fx: [0, 0, louco ? 3.4 : 1.5, 0] }, 6); }
  return cache[k] = { geo: o.fim(1 / 40), r: r / 40, cor: louco ? '#ff5a5a' : '#9d7bff', marcas: new Set(), chao: r * 1.2 / 40 };
}
// asa do voador: presa na origem, cresce no eixo X
// Antigelo: cachecol de lã com as pontas ao vento. Purificador: argola branca com quatro gotas de luz (nunca uma bolha, que quer dizer escudo)
export const modeloCachecol = () => { const o = new Obra(), v = mat('#ff4d3b', .85, 0, .3), b = mat('#fff3e6', .85, 0, .2); for (let i = 0; i < 10; i++) o.toro(1, .24, i % 2 ? b : v, { pos: [0, 0, 0], rot: [PI / 2, 0, i * PI / 5] }, 12, PI / 5 + .02); for (const [i, z] of [-.2, .28].entries()) for (let j = 0; j < 3; j++) o.caixa(.42, .1, .36, (i + j) % 2 ? v : b, { pos: [-1.2 - j * .38, -.06 - j * .05, z * (1 + j * .3)], fx: [0, .03 * (j + 1), 0, 0] }, .03); return o.fim(); };
export const modeloArgola = () => { const o = new Obra(); o.toro(1, .11, luz('#ffffff', 1.5), { rot: [PI / 2, 0, 0] }, 30); for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a); o.bola(.2, luz('#bff3ff', 2), { pos: [c, -.08, s] }, 9); o.cone(.19, .42, luz('#bff3ff', 2), { pos: [c, .2, s] }, 8); } return o.fim(); };
export const modeloAsa = () => { const o = new Obra(); for (const [x, z, w, d, r] of [[.62, -.12, .66, .3, .25], [.5, .24, .5, .22, -.35]]) o.bola(1, mat('#dff2ff', .25, .1, .45), { pos: [x, 0, z], esc: [w, .045, d], rot: [0, r, 0] }, 16); o.barra([0, 0, 0], [1.15, 0, -.28], .035, mat('#4dabf7', .4, 0, .6), {}, 5); return o.fim(); };
