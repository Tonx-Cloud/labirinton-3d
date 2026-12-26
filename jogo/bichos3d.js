// Micro-organismos em 3D. A ficha (forma, raio, cores, marcas) é a mesma do lotes.js; aqui só muda o corpo.
// Medidas em pixels do mapa antigo; o rosto fica virado para a câmera, que olha de cima e de frente.
import { Obra, M, T, mat, luz, PI, PI2 } from './kit.js?v=ea185d9dc8';
import { X, Z } from './cena.js?v=ea185d9dc8';
import { temClareira, modeloClareira, cascaClareira, ANDAR_CLAREIRA, RITMO_CLAREIRA, MORRE_COMO } from './clareira.js?v=ea185d9dc8';
import { corpoDoMundo } from './mundos3d.js?v=ea185d9dc8';
export const fichaBicho = (lote, bi) => bi === 2 ? LOTES[lote][4] : LOTES[lote][3][bi];
const S = Math.sin, C = Math.cos;
// pontos espalhados por igual numa esfera
const espalha = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [C(a) * q, y, S(a) * q]; });
const ROSTO = [0, .52, .85]; // direção do olhar

// ---------- partes móveis: cada vértice leva [tipo, peso, fase, medida]; a placa de vídeo faz o movimento (ver GLSL lá embaixo) ----------
// 1 perna · 2 tentáculo/pelo · 3 cauda (vira para trás de quem anda) · 4 bolha que incha · 5 gira em volta do rosto · 6 olho que pisca · 7 sobe e desce · 8 mola
const limita = v => v < 0 ? 0 : v > 1 ? 1 : v;
const fixa = (tipo, peso, fase = 0, medida = 0) => () => [tipo, peso, fase, medida];
// peso cresce de 0 na raiz até 1 na ponta de um membro que vai de a até b (coordenadas do mapa antigo)
const membro = (tipo, a, b, fase, medida, de = 0, ate = 1) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; return (x, y, z) => [tipo, de + (ate - de) * limita(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / q), fase, medida]; };
function rosto(o, r, bravo, cor, c = [0, 0, 0], esc = [1, 1, 1], bob = [0, 0]) {
  const p = (x, y, z, k = 1) => { const l = Math.hypot(x, y, z); return [c[0] + x / l * r * k * esc[0], c[1] + y / l * r * k * esc[1], c[2] + z / l * r * k * esc[2]]; };
  for (const s of [-1, 1]) {
    const mv = fixa(6, bob[0], bob[1], p(s * .42, .68, .78, .93)[1] / 40);
    o.bola(r * .3, mat('#ffffff', .12, 0, .3), { pos: p(s * .42, .68, .78, .93), mv }, 12); o.bola(r * .17, mat('#0a0c12', .08), { pos: p(s * .4, .7, .86, 1.13), mv }, 9); o.bola(r * .06, luz('#ffffff', 2), { pos: p(s * .4 + .09, .84, .86, 1.24), mv }, 5);
    if (bravo) o.barra(p(s * .82, 1.18, .6, 1.12), p(s * .14, .86, .95, 1.16), r * .085, mat('#1a0d12', .5), {}, 5);
  }
  if (bravo) { o.bola(r * .3, mat('#2b0008', .6), { pos: p(0, .12, 1, .9), esc: [1.15, .75, .6] }, 12); for (const s of [-1, 1]) o.cone(r * .08, r * .24, M.branco, { pos: p(s * .19, .26, 1, 1.06), rot: [PI, 0, 0] }, 5); }
  else o.toro(r * .2, r * .055, mat('#1a0d12', .5), { pos: p(0, .26, 1, 1), rot: [-.5, 0, PI] }, 10, PI);
}

// ---------- corpos ----------
const FORMA = {
  espinho(o, r, A, B) { o.bola(r, A, { fx: [.01, 0, 0, 0] }, 22); for (const [x, y, z] of espalha(26)) { if (x * ROSTO[0] + y * ROSTO[1] + z * ROSTO[2] > .72) continue; const mv = (px, py, pz) => [5, limita((Math.hypot(px, py, pz) / r - .9) / .5), Math.atan2(z, x) * 2 + y * 3, .3]; o.barra([x * r * .9, y * r * .9, z * r * .9], [x * r * 1.34, y * r * 1.34, z * r * 1.34], r * .075, B, { fx: [0, .012, 0, 0], mv }, 5); o.bola(r * .17, A, { pos: [x * r * 1.38, y * r * 1.38, z * r * 1.38], fx: [0, .012, 0, 0], mv }, 7); } },
  bacilo(o, r, A, B) { o.add(new T.CapsuleGeometry(r * .86, r * 1.25, 4, 13), A, { rot: [0, 0, PI / 2], fx: [.012, 0, 0, 0] }); for (const x of [-.75, .75]) o.toro(r * .88, r * .07, B, { pos: [x * r, 0, 0], rot: [0, PI / 2, 0] }, 18); for (let i = 0; i < 12; i++) { const a = i * PI2 / 12, x = (i % 4 - 1.5) * r * .6; if (S(a) > .2 && Math.abs(x) < r * .7) continue; const raiz = [x, C(a) * r * .8, S(a) * r * .8], ponta = [x, C(a) * r * 1.3, S(a) * r * 1.3]; o.barra(raiz, ponta, r * .07, B, { fx: [0, .03, 0, 0], mv: membro(2, raiz, ponta, i * 1.7, r * .9 / 40) }, 4); } },
  ameba(o, r, A, B) { o.bola(r, A, { esc: [1.12, .86, 1.05], fx: [.06, 0, 0, 0] }, 24); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 + .4; o.bola(r * .42, A, { pos: [C(a) * r * .95, -r * .4, S(a) * r * .9], esc: [1, .7, 1], fx: [.05, .02, 0, 0], mv: fixa(4, 1.5, i * PI2 / 3, r / 40) }, 12); } for (const [x, y, z] of [[-.6, .55, -.5], [.65, .5, -.4], [0, .8, -.5]]) o.bola(r * .2, B, { pos: [x * r, y * r, z * r], mv: fixa(7, r * .14 / 40, x * 4) }, 9); },
  esporo(o, r, A, B) { o.bola(r, A, { esc: [1.02, 1.12, 1.02] }, 22); for (const a of [0, PI / 3, -PI / 3]) o.toro(r * 1.06, r * .06, B, { rot: [0, a + PI / 2, 0], esc: [1, 1.1, 1] }, 28); for (const [x, y, z] of espalha(14)) if (y * .52 + z * .85 < .6) o.bola(r * .14, B, { pos: [x * r * 1.03, y * r * 1.13, z * r * 1.03], mv: fixa(4, .5, y * 5 + x * 3, r / 40) }, 7); },
  flagelo(o, r, A, B) { o.bola(r, A, { fx: [.01, 0, 0, 0] }, 20); for (const s of [-1, 0, 1]) o.tubo(Array.from({ length: 8 }, (_, k) => [S(k * .9) * r * .3 + s * r * .5, r * .05 * k, -r * .8 - k * r * .24]), r * .14, B, { fx: [0, .05, 0, 0], mv: (x, y, z) => [3, limita((-z - r * .8) / (r * 1.68)), s * 1.3, r / 40] }, 14, 5); },
  dupla(o, r, A, B) { const q = r * .22 / 40; for (const s of [-1, 1]) o.bola(r * .86, A, { pos: [s * r * .6, 0, 0], fx: [.012, 0, 0, 0], mv: fixa(7, q, s > 0 ? PI : 0) }, 20); o.toro(r * .62, r * .1, B, { rot: [0, PI / 2, 0] }, 20); for (const s of [-1, 1]) rosto(o, r * .74, false, A.cor, [s * r * .62, 0, r * .12], [1, 1, 1], [q, s > 0 ? PI : 0]); return true; },
  cadeia(o, r, A, B) { o.bola(r, A, { fx: [.008, 0, 0, 0] }, 20); for (let i = 1; i <= 3; i++) { o.bola(r * (.84 - i * .12), i % 2 ? B : A, { pos: [S(i) * r * .35, -r * .1 * i, -i * r * .72], fx: [0, .02 + i * .008, 0, 0], mv: fixa(3, i / 3, -i * .5, r * 1.1 / 40) }, 14); } },
  cacho(o, r, A, B) { o.bola(r * .86, A, { fx: [.01, 0, 0, 0] }, 20); espalha(13).forEach(([x, y, z], i) => { if (y * .52 + z * .85 > .62) return; o.bola(r * (.42 + .1 * (i % 3)), i % 3 ? A : B, { pos: [x * r * .85, y * r * .8, z * r * .85], fx: [.012, 0, 0, 0], mv: fixa(4, 1, i * 2.1, r / 40) }, 13); }); },
  estrela(o, r, A, B) { o.bola(r * .92, A, {}, 18); for (const [x, y, z] of espalha(18)) { if (y * .52 + z * .85 > .7) continue; const d = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z)), e = new T.Euler().setFromQuaternion(d); o.cone(r * .3, r * .8, y > .2 ? A : B, { pos: [x * r * 1.15, y * r * 1.15, z * r * 1.15], rot: [e.x, e.y, e.z], mv: (px, py, pz) => [5, limita((Math.hypot(px, py, pz) / r - .75) / .8), Math.atan2(z, x) * 3 + y * 2, .55] }, 5); } },
  diatomacea(o, r, A, B) { o.add(new T.CylinderGeometry(r * 1.05, r * 1.18, r * .8, 8), B, { pos: [0, -r * .35, 0] }); o.add(new T.SphereGeometry(r * 1.02, 8, 5), A, { rot: [0, PI / 8, 0], esc: [1.08, .95, 1.08] }); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; o.barra([C(a) * r * .5, r * .75, S(a) * r * .5], [C(a) * r * 1.15, 0, S(a) * r * 1.15], r * .08, B, {}, 5); o.cone(r * .2, r * .65, B, { pos: [C(a) * r * 1.32, -r * .42, S(a) * r * 1.32], rot: [0, -a, -PI / 2 - .35], ordem: 'YZX', mv: fixa(1, 1, (i % 2) * PI, r / 40) }, 5); } },
  polvo(o, r, A, B) { o.bola(r, A, { esc: [1, 1.12, 1], fx: [.012, 0, 0, 0] }, 22); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + .2; o.tubo([[C(a) * r * .5, -r * .5, S(a) * r * .5], [C(a) * r * 1.05, -r * .85, S(a) * r * 1.05], [C(a) * r * 1.5, -r * .75, S(a) * r * 1.5], [C(a + .25) * r * 1.8, -r * .5, S(a + .25) * r * 1.8]], r * .17, i % 2 ? A : B, { fx: [0, .035, 0, 0], mv: (x, y, z) => [2, limita((Math.hypot(x, z) - r * .5) / (r * 1.3)), i * 1.57, r / 40] }, 10, 6); } },
  tardigrado(o, r, A, B) { o.bola(r, A, { esc: [1.1, .95, 1.15], fx: [.008, 0, 0, 0] }, 20); for (const z of [-.75, -.2]) o.toro(r * .92, r * .1, B, { pos: [0, .05 * r, z * r * .8], esc: [1.05, 1, 1] }, 18); for (const s of [-1, 1]) [-.7, 0, .65].forEach((z, j) => { const a = [s * r * .7, -r * .4, z * r], b = [s * r * 1.15, -r * 1.05, z * r * 1.1], mv = membro(1, a, b, ((s > 0 ? 1 : 0) + j) % 2 * PI, r / 40); o.barra(a, b, r * .26, B, { fx: [0, .03, 0, 0], mv }, 7, r * .19); o.bola(r * .24, A, { pos: [s * r * 1.17, -r * 1.05, z * r * 1.1], fx: [0, .03, 0, 0], mv }, 7); }); },
  fago(o, r, A, B) { o.add(new T.IcosahedronGeometry(r * 1.05, 0), A, { rot: [.3, .2, 0], pos: [0, r * .3, 0] }); o.add(new T.IcosahedronGeometry(r * .82, 1), B, { pos: [0, r * .3, 0], esc: 1.12 }); o.cil(r * .24, r * .3, r * .9, B, { pos: [0, -r * .85, 0] }, 8); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 + .3, k = [C(a) * r * 1.15, -r * .35, S(a) * r * 1.15], pe = [C(a) * r * 1.55, -r * 1.25, S(a) * r * 1.55], f = (i % 2) * PI, raiz = [0, -r * .95, 0]; o.barra(raiz, k, r * .1, A, { fx: [0, .01, 0, 0], mv: membro(1, raiz, k, f, r / 40, 0, .6) }, 5); o.barra(k, pe, r * .1, A, { fx: [0, .01, 0, 0], mv: membro(1, k, pe, f, r / 40, .6, 1) }, 5); } },
};
// ---------- marcas dos poderes (casca, escudo e invisibilidade são desenhados à parte, porque ligam e desligam) ----------
const MARCA = {
  coroa(o, r, A, onde) { const [alto, frente, tam] = onde || [1.02, -.22, 1], y = r * alto, z = r * frente; r *= tam; const q = r * .5; o.com({ mv: fixa(7, r * .1 / 40, 1.6) }, () => { o.torno([[q, 0], [q * 1.1, 0], [q * 1.22, r * .26], [q * 1.1, r * .26], [q, 0]], M.ouro, { pos: [0, y, z] }, 14); for (let i = 0; i < 7; i++) { const a = i * PI2 / 7; o.cone(r * .13, r * .42, mat('#ffc63a', .25, .9, .35), { pos: [C(a) * q * 1.16, y + r * .42, z + S(a) * q * 1.16] }, 5); o.bola(r * .07, luz(i % 2 ? '#ff5a5a' : '#5ad1ff', 2.4), { pos: [C(a) * q * 1.18, y + r * .66, z + S(a) * q * 1.18] }, 6); } }); },
  chama(o, r) { for (let i = 0; i < 7; i++) { const x = (i - 3) * r * .3; o.cone(r * .24, r * (1 + .35 * (i % 2)), luz(i % 2 ? '#ffd43b' : '#ff6a2b', 1.9), { pos: [x, r * 1.02 - Math.abs(i - 3) * r * .14, -r * .45], rot: [-.25, 0, -x / r * .3], fx: [0, .05, 0, 0] }, 6); } },
  raio(o, r) { for (const s of [-1, 1]) { const p = [[1.05, 1.25], [1.5, .6], [1.15, .5], [1.6, -.35]].map(([x, y]) => [s * x * r, y * r, r * .1]); for (let i = 0; i < 3; i++) o.barra(p[i], p[i + 1], r * .1, luz('#ffe45c', 3), { fx: [0, .012, 0, 0], mv: fixa(7, r * .2 / 40, s * 2.4) }, 5); } },
  cruz(o, r) { const p = [r * .85, r * 1.15, r * .1], mv = fixa(7, r * .16 / 40, 3.1); o.cil(r * .5, r * .5, r * .16, mat('#ffffff', .3, 0, .5), { pos: p, rot: [.95, 0, 0], mv }, 20); for (const k of [[.66, .22], [.22, .66]]) o.caixa(r * k[0], r * .12, r * k[1], luz('#ff2d3f', 1.4), { pos: [p[0], p[1] + r * .1, p[2] + r * .07], rot: [.95 - PI / 2 + PI / 2, 0, 0], mv }, .1); },
  elo(o, r, A) { for (let i = 0; i < 3; i++) { const a = i * PI2 / 3; o.bola(r * .22, luz(A.cor, 1.4), { pos: [C(a) * r * 1.7, 0, S(a) * r * 1.7], fx: [0, 0, 1.4, 0] }, 8); } o.toro(r * 1.7, r * .045, luz(A.cor, 1.1), { rot: [PI / 2, 0, 0], fx: [0, 0, 1.4, 0] }, 28); },
  dna(o, r, A) { for (let k = 0; k < 12; k++) { const y = -r * .8 + k * r * .19, a = k * .62, x = -r * 1.5, q = r * .28, p = [x + C(a) * q, y, S(a) * q], w = [x - C(a) * q, y, -S(a) * q]; o.bola(r * .11, luz('#ffffff', 1), { pos: p }, 6); o.bola(r * .11, luz(A.cor, 1.8), { pos: w }, 6); if (k % 2) o.barra(p, w, r * .035, M.branco, {}, 4); } },
  mola(o, r) { o.tubo(Array.from({ length: 22 }, (_, i) => [C(i * 1.1) * r * .5, -r * 1.05 - i * r * .022, S(i * 1.1) * r * .5]), r * .09, M.aco, { mv: (x, y) => [8, limita((-r * 1.05 - y) / (r * .46)), 0, r * .9 / 40] }, 60, 5); },
  gota(o, r, A) { for (const [x, y, z] of [[-1, -.5, .6], [1.05, -.6, .4], [.2, -.8, 1], [-.5, -.7, -.9]]) o.bola(r * .2, mat(A.cor, .08, 0, .7), { pos: [x * r, y * r, z * r], esc: [1, 1.5, 1], fx: [.03, 0, 0, 0] }, 8); },
  rastro() {},
};

// ---------- braços e pernas de desenho animado: luva clara e sapato escuro, para aparecer mesmo no celular ----------
// R = até onde a mão vai (em raios), om = altura e afastamento do ombro, pe = fundura do pé, lx = afastamento dos pés (0 = já tem perna própria)
const CORPO = {
  espinho: { R: 1.85, ox: .9, oy: -.1, pe: 1.6, lx: .55 }, bacilo: { R: 2.05, ox: 1.25, oy: -.05, pe: 1.3, lx: .8 }, ameba: { R: 1.85, ox: 1, oy: -.05, pe: 1.3, lx: .6 },
  esporo: { R: 1.75, ox: .9, oy: -.1, pe: 1.5, lx: .5 }, flagelo: { R: 1.7, ox: .85, oy: -.1, pe: 1.35, lx: .48 }, dupla: { R: 2.1, ox: 1.3, oy: -.05, pe: 1.3, lx: .7 },
  cadeia: { R: 1.75, ox: .85, oy: -.1, pe: 1.35, lx: .5 }, cacho: { R: 1.95, ox: 1.05, oy: -.1, pe: 1.55, lx: .55 }, estrela: { R: 2, ox: .9, oy: -.15, pe: 1.65, lx: .55 },
  diatomacea: { R: 1.95, ox: 1.1, oy: -.15, pe: 1.35, lx: .7 }, polvo: { R: 1.8, ox: .9, oy: .05, pe: 1.1, lx: 0 }, tardigrado: { R: 1.9, ox: .95, oy: .05, pe: 1.15, lx: 0 }, fago: { R: 1.8, ox: .85, oy: .2, pe: 1.35, lx: 0 },
};
// corpo redondo não traz as pernas da família (polvo, tardígrado, fago): ganha o par comum
function membros(o, r, forma, cor, B, redondo) {
  const c = redondo && !CORPO[forma].lx ? { ...CORPO[forma], lx: .55, pe: 1.35 } : CORPO[forma], luva = mat('#fff1d6', .4, 0, .24), K = r / 40, sobe = forma === 'fago' ? .1 : 0;
  for (const s of [-1, 1]) {
    const ombro = [s * r * c.ox, r * (c.oy + sobe), r * .25], mao = [s * r * c.R, r * (c.oy + sobe - .3), r * .6], mv = membro(9, ombro, mao, s * c.R, K);
    o.barra(ombro, mao, r * .13, B, { mv }, 5); o.bola(r * .29, luva, { pos: mao, mv: fixa(9, 1, s * c.R, K) }, 8); o.bola(r * .13, luva, { pos: [mao[0] - s * r * .1, mao[1] + r * .26, mao[2] + r * .08], mv: fixa(9, 1, s * c.R, K) }, 6); // o dedão deixa a mão com cara de mão
    if (!c.lx) continue;
    const quadril = [s * r * c.lx * .75, -r * .55, r * .2], pe = [s * r * c.lx * 1.35, -r * c.pe, r * .5], fase = s > 0 ? 0 : PI, perna = membro(1, quadril, pe, fase, K);
    o.barra(quadril, pe, r * .15, B, { mv: perna }, 5); o.bola(r * .28, B, { pos: [pe[0] + s * r * .05, pe[1], pe[2] + r * .2], esc: [1, .66, 1.45], mv: fixa(1, 1, fase, K) }, 8);
  }
}

const cache = {};
export const poeCoroa = MARCA.coroa;
// raio: só a escada dos 100 passa (corpos100.js); sem ele vale o do lotes.js
export function modeloBicho(lote, bi, raio) {
  const k = lote * 3 + bi + (raio ? '/' + raio : ''); if (cache[k]) return cache[k];
  const [, forma, r0, cor, esc, marcas] = fichaBicho(lote, bi), r = raio || r0, lista = marcas.split(' ').filter(Boolean); if (temClareira(lote, bi)) return cache[k] = modeloClareira(lote, bi, r, lista); const o = new Obra(); o.fino = bi === 2 ? .8 : .62; o.anima = true;
  const A = mat(cor, .3, 0, .16), B = mat(esc, .42, 0, .22);
  // das hordas 101 em diante cada bicho tem corpo e cara próprios; a forma segue mandando no andar, nos membros e na morte
  const comum = () => FORMA[forma](o, r, A, B), id = window.animalDe?.(fichaBicho(lote, bi)[0]) || (lote >= 20 && window.CAR ? CAR.deQuem(lote, bi) : null), dono = id ? corpoDoMundo(o, r, id, A, B, lista.includes('coroa')) : null;
  if (dono && dono.bola) { if (!dono.pronto) rosto(o, r, lista.includes('coroa'), cor, [0, 0, 0], dono.esc); }
  else if (!(dono ? dono.pronto : comum())) rosto(o, forma === 'fago' ? r * .95 : r, lista.includes('coroa'), cor, [0, forma === 'fago' ? r * .3 : 0, 0], forma === 'bacilo' ? [1.05, .86, .86] : forma === 'polvo' ? [1, 1.1, 1] : [1, 1, 1]);
  // quem corre (bactéria de rastro) ganha um flagelo que abana atrás
  if (forma === 'bacilo' && lista.includes('rastro')) o.tubo(Array.from({ length: 7 }, (_, i) => [0, r * .05 * i, -r * .7 - i * r * .3]), r * .15, B, { mv: (x, y, z) => [3, limita((-z - r * .7) / (r * 1.8)), 0, r / 40] }, 12, 5);
  for (const m of lista) if (MARCA[m] && !dono?.semMarca?.includes(m)) MARCA[m](o, r, A, dono && dono.coroa); // semMarca: o corpo já traz o fogo desenhado
  if (dono && dono.inteiro) return cache[k] = { geo: o.fim(1 / 40), r: r / 40, cor, forma: dono.anda, vira: dono.vira, marcas: new Set(lista), chao: dono.pe * r / 40 };
  membros(o, r, forma, cor, B, dono && dono.bola);
  return cache[k] = { geo: o.fim(1 / 40), r: r / 40, cor, forma, marcas: new Set(lista), chao: CORPO[forma].pe * r / 40 };
}

// ---------- movimento na placa de vídeo ----------
// anda (um por bicho) = (ciclo do passo, quanto está andando 0..1, quanto o olho está fechado, ângulo da cauda)
const EIXO = 'vec3(0.,.522,.853)'; // direção do rosto
const GLSL = `
attribute vec4 mexe; attribute vec4 anda; attribute vec4 gesto; // gesto = (cobrir o rosto, braços para o alto, arremesso, braços abertos)
vec3 noEixo(vec3 v,float g){vec3 e=${EIXO};float c=cos(g),s=sin(g);return v*c+cross(e,v)*s+e*dot(e,v)*(1.-c);}
void mexerN(inout vec3 n){
  if(mexe.x>4.5&&mexe.x<5.5)n=noEixo(n,anda.x*mexe.w);
  else if(mexe.x>2.5&&mexe.x<3.5){float g=anda.w*min(1.,mexe.y*1.6),c=cos(g),s=sin(g);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);}
}
void mexer(inout vec3 p){
  float t=mexe.x;if(t<.5)return;
  float w=mexe.y,f=mexe.z,k=mexe.w,c=anda.x,a=anda.y;
  if(t<1.5){p.x+=w*k*.55*sin(c+f)*a;p.z+=w*k*.45*sin(c+f)*a;p.y+=w*k*.85*max(0.,cos(c+f))*a;}
  else if(t>9.5){float g=w*(gesto.y*.62+.05+.05*sin(c*.6)),q=cos(g),s=sin(g),y=p.y-f,z=p.z-k;p.y=f+q*y-s*z;p.z=k+s*y+q*z;} // mandíbula: abre no rugido, em volta da dobra (f, k)
  else if(t>8.5){ // braço: balança andando e faz os gestos (f = lado x alcance da mão)
    float s=sign(f),R=abs(f),q=c+(s>0.?0.:3.14159);
    vec3 d=vec3(0.,sin(q)*.5,cos(q)*.3)*a;
    d+=vec3(s*(.36-R),.95,.8)*gesto.x+vec3(s*(1.-R),1.9,-.1)*gesto.y+vec3(s*(.55-R),.4,1.35)*gesto.z+vec3(s*.4,.45,-.2)*gesto.w;
    p+=d*w*k; p.z+=sin(w*3.14159)*k*.45*gesto.x; }
  else if(t<2.5){float q=c*.7+f-w*3.5;vec2 d=vec2(-p.z,p.x)/(length(p.xz)+1e-4);p.xz+=d*sin(q)*w*k*.55;p.y+=sin(q+1.6)*w*k*.42;}
  else if(t<3.5){p.x+=sin(c-f-w*4.5)*w*k*.8;p.y+=cos(c-f-w*4.5)*w*k*.2;float g=anda.w*min(1.,w*1.6),q=cos(g),s=sin(g);p.xz=vec2(q*p.x+s*p.z,-s*p.x+q*p.z);}
  else if(t<4.5){float s=sin(c*.6+f);p.xz*=1.+s*.2*w;p.y+=s*w*k*.16;}
  else if(t<5.5){p*=1.+sin(c*1.7+f)*w*.17;p=noEixo(p,c*k);}
  else if(t<6.5){p.y=mix(p.y,k,anda.z*.86)+w*sin(c*.6+f);}
  else if(t<7.5){p.y+=w*sin(c*.6+f);}
  else{p.y-=w*k*abs(sin(c*.5))*a;}
}`;
// encaixa o movimento em qualquer material usado para pintar bicho (corpo, contorno e fantasma), sem mexer no material de quem não é bicho
export function animaMaterial(m) {
  const antes = m.onBeforeCompile, chave = m.customProgramCacheKey;
  m.onBeforeCompile = (s, rd) => {
    antes.call(m, s, rd); let v = s.vertexShader;
    if (v.includes('#include <begin_vertex>')) v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\nmexer(transformed);').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmexerN(objectNormal);');
    else { v = v.replace(/vec4\(position,1\.\)/, 'vec4(pm,1.)').replace(/vec4\(normal,0\.\)/, 'vec4(nm,0.)').replace('void main(){', 'void main(){vec3 pm=position,nm=normal;mexer(pm);mexerN(nm);'); }
    s.vertexShader = GLSL + '\n' + v;
  };
  m.customProgramCacheKey = () => chave.call(m) + 'mexe';
  return m;
}
// dá a um lote de bichos o atributo "anda"; chame anda() logo depois do poe()
export function animaLote(lote) {
  const at = new T.InstancedBufferAttribute(new Float32Array(lote.max * 4), 4); at.setUsage(T.DynamicDrawUsage); lote.g.setAttribute('anda', at);
  const g = new T.InstancedBufferAttribute(new Float32Array(lote.max * 4), 4); g.setUsage(T.DynamicDrawUsage); lote.g.setAttribute('gesto', g);
  const envia = lote.envia.bind(lote); lote.anda = (a, b, c, d) => { if (lote.n) at.setXYZW(lote.n - 1, a, b, c, d); }; lote.gesto = (a = 0, b = 0, c = 0, d = 0) => { if (lote.n) g.setXYZW(lote.n - 1, a, b, c, d); };
  lote.envia = () => { envia(); if (lote.n) for (const v of [at, g]) { v.clearUpdateRanges(); v.addUpdateRange(0, lote.n * 4); v.needsUpdate = true; } };
  return lote;
}

// ---------- o jeito de cada um andar (o corpo inteiro; as partes ficam com a placa de vídeo) ----------
const POSE = { y: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 };
const zeraPose = () => { POSE.y = POSE.rx = POSE.ry = POSE.rz = 0; POSE.sx = POSE.sy = POSE.sz = 1; return POSE; };
// quantos radianos de passo a cada casa andada
export const RITMO = { ...RITMO_CLAREIRA, bacilo: 8, ameba: 12, esporo: 11, flagelo: 15, dupla: 14, cadeia: 13, cacho: 13, estrela: 12, diatomacea: 10, polvo: 10, tardigrado: 12, fago: 12, espinho: 11, necro: 9, trex: 9, raptor: 15, quadru: 11, serpente: 9 };
// c = ciclo do passo, a = quanto está andando, r = tamanho do bicho em casas. Devolve sempre o mesmo objeto
export function jeitoDeAndar(forma, marcas, c, a, r) {
  const p = zeraPose(), s = S(c), mola = marcas.has('mola'); if (ANDAR_CLAREIRA[forma]) { ANDAR_CLAREIRA[forma](p, c, a, r); return p; }
  if (mola) { const h = Math.abs(S(c * .5)), cai = 1 - Math.min(1, h * 2.6); p.y = h * r * 2 * a; p.sy = 1 + (.14 * h - .34 * cai) * a; p.sx = p.sz = 1 + (.24 * cai - .08 * h) * a; p.rx = C(c * .5) * (S(c * .5) < 0 ? -1 : 1) * .16 * a; }
  else switch (forma) {
    case 'espinho': p.rz = s * .26 * a; p.y = Math.abs(s) * r * .42 * a; p.sy = 1 + .09 * C(c * 2) * a; p.sx = p.sz = 1 - .05 * C(c * 2) * a; break; // quica rolando de um lado para o outro
    case 'bacilo': p.sx = 1 + .3 * s * a; p.sy = 1 - .22 * s * a; p.sz = 1 - .12 * s * a; p.y = Math.max(0, C(c)) * r * .45 * a; p.ry = S(c * .5) * .22 * a; break; // lagarta: estica e encolhe
    case 'ameba': { const q = S(c * .6); p.sx = 1 + .24 * q * a; p.sz = 1 - .16 * q * a; p.sy = 1 - .17 * S(c * .6 + 1.6) * a; p.rz = .12 * S(c * .3) * a; break; } // escorre
    case 'esporo': { const h = Math.abs(S(c * .5)), cai = 1 - Math.min(1, h * 3); p.y = h * r * 1.15 * a; p.sy = 1 + (.1 * h - .3 * cai) * a; p.sx = p.sz = 1 + (.22 * cai - .06 * h) * a; p.rz = S(c * .25) * .2 * a; break; } // pula feito bola
    case 'flagelo': p.ry = s * .45 * a; p.rz = C(c) * .16 * a; p.y = S(c * 2) * r * .12 * a; break; // nada abanando
    case 'dupla': p.rz = S(c * .6) * .4 * a; p.y = Math.abs(S(c * .6)) * r * .3 * a; break; // gingado, uma metade de cada vez
    case 'cadeia': p.y = Math.abs(S(c * .5)) * r * .45 * a; p.rz = s * .16 * a; p.sz = 1 + .12 * s * a; p.rx = -S(c * .5) * C(c * .5) * .2 * a; break; // lagarta de gomos
    case 'cacho': p.rz = S(c * .45) * .3 * a; p.rx = C(c * .45) * .2 * a; p.y = Math.abs(S(c * .45)) * r * .3 * a; break; // rebola pesado
    case 'estrela': p.y = Math.abs(S(c * .5)) * r * .85 * a; p.rz = S(c * .5) * .34 * a; break; // gira e saltita
    case 'diatomacea': p.rz = s * .2 * a; p.rx = C(c) * .1 * a; p.y = Math.abs(C(c)) * r * .14 * a; p.sy = 1 - .1 * (1 - Math.abs(C(c))) * a; break; // marcha pesada
    case 'polvo': { const q = S(c * .65); p.sy = 1 + .28 * q * a; p.sx = p.sz = 1 - .17 * q * a; p.y = Math.max(0, S(c * .65 - 1)) * r * .75 * a; break; } // jato: murcha e dispara
    case 'tardigrado': p.rz = s * .22 * a; p.y = Math.abs(s) * r * .2 * a; p.ry = C(c) * .16 * a; break; // gordinho rebolando nas seis patas
    case 'fago': p.y = Math.abs(s) * r * .28 * a; p.ry = S(c * .5) * .42 * a; p.rz = s * .1 * a; break; // aranha mecânica
    case 'trex': p.rz = s * .1 * a; p.rx = .05 * S(c * 2) * a; p.ry = C(c) * .07 * a; p.y = Math.abs(s) * r * .1 * a; return p; // passada pesada: o corpo cai de uma perna para a outra
    case 'raptor': p.rx = .1 * a + .05 * S(c * 2) * a; p.ry = s * .08 * a; p.y = Math.abs(s) * r * .3 * a; return p; // corre abaixado, aos saltinhos
    case 'quadru': p.rz = s * .08 * a; p.rx = .045 * S(c * 2) * a; p.ry = C(c) * .06 * a; p.y = Math.abs(s) * r * .08 * a; return p; // marcha pesada de quatro patas
    case 'serpente': p.ry = s * .1 * a; p.y = Math.abs(S(c * .5)) * r * .08 * a; return p; // desliza: quem ondula é o corpo
    case 'necro': p.rz = S(c * .3) * .12; p.sy = 1 + .06 * S(c * .5); p.sx = p.sz = 1 - .03 * S(c * .5); break;
  }
  // com perna, todo mundo anda pulandinho e gingando: um pulinho a cada passada
  if (!mola && forma !== 'necro' && forma !== 'esporo' && forma !== 'estrela') { p.y += Math.abs(s) * r * .32 * a; p.rz += s * .1 * a; }
  // temperos dos poderes: o mesmo corpo se porta diferente
  if (marcas.has('casca')) { p.rz *= .65; p.y *= .7; p.sy -= .06 * (1 - Math.abs(s)) * a; }
  if (marcas.has('chama')) { p.rz += S(c * 3.1) * .08; p.sy += S(c * 2.3) * .07; p.sx -= S(c * 2.3) * .04; }
  if (marcas.has('raio') && (c * .06) % 1 < .16) { p.rz += S(c * 9) * .3; p.sx += .1 * S(c * 7); }
  if (marcas.has('dna')) p.ry += S(c * .22) * .5;
  if (marcas.has('cruz')) { const b = Math.max(0, S(c * .5)) ** 6 * .18; p.sx += b; p.sy += b; p.sz += b; }
  if (marcas.has('invisivel')) { p.y += (1 + S(c * .35)) * r * .25; p.rz += S(c * .2) * .18; }
  if (marcas.has('elo')) p.y += Math.abs(S(c * .45)) * r * .15;
  return p;
}
// ---------- gestos: defesa contra tiro e o teatro de cada poder. Tudo sai do estado que a tela já lê ----------
const CURA = '#63ff8e';
export function criaGestos({ fx }) {
  let lancos = [], ultimoPulso = -9;
  const marcasDe = d => new Set(fichaBicho(d.lote, d.bi)[5].split(' ')), perto = (lista, x, z, alc, serve) => { let melhor = null, q = alc; for (const b of lista) { const v = Math.hypot(b.x - x, b.z - z); if (v < q && serve(b)) { q = v; melhor = b; } } return melhor; };
  const lanca = (de, para, tipo, cor, t, atraso = .2) => { if (lancos.length < 48) lancos.push({ de, para, tipo, cor, t0: t + atraso }); };
  const arremessa = (b, t) => { b.jogaDe = t; b.jogaAte = t + .6; };
  // o estado de um bicho novo nos gestos; cada um tem o seu jeito de se defender: cobre o rosto, se encolhe ou mostra o punho
  const nasce = (b, d, t) => { if (b.gs) return b.gs; const m = d.necro ? new Set() : marcasDe(d); return b.gs = { m, hp: d.hp, res: d.res, invis: d.invis, def: m.has('casca') ? 0 : m.has('coroa') ? 2 : (d.lote * 2 + d.bi) % 3, prox: t + Math.random() * .3, ate: -9, c: 0, u: 0, j: 0, a: 0 }; };

  // chamado a cada leitura do estado, depois de os bichos estarem atualizados
  function lido(novos, bichos, torres, mortos, t, primeiro) {
    const vivos = [...bichos.values()], curados = [];
    for (const b of vivos) {
      const d = b.d, novo = !b.gs, g = nasce(b, d, t);
      if (!novo) {
        if (d.hp > g.hp) curados.push(b);
        if (d.hp < g.hp && t > g.prox && !d.maldito) { g.ate = t + .75; g.prox = t + 1.7 + Math.random() * .7; } // levou tiro: tenta se defender
        if (d.res !== g.res) b.giraAte = t + .6; // trocou de resistência: rodopia
        if (d.invis !== g.invis) { if (d.invis) g.ate = t + .7; else b.abreAte = t + .7; } // some cobrindo o rosto, volta de braços abertos
      } else if (!primeiro && d.filho) { // filhote: pula para fora de quem o soltou
        b.salto = t; const mae = perto(vivos, b.bx ?? b.x, b.bz ?? b.z, 1.6, o => o !== b && !o.d.filho && o.gs && o.gs.m.has('coroa')) || perto(mortos, b.x, b.z, 1.2, () => true);
        if (mae) { if (mae.d) arremessa(mae, t); lanca(mae, b, 'filho', fichaBicho(d.lote, d.bi)[3], t, .05); }
      }
      g.hp = d.hp; g.res = d.res; g.invis = d.invis;
      g.amigo = g.m.has('elo') && !!perto(vivos, b.x, b.z, 1.5, o => o !== b && o.gs && o.gs.m.has('elo'));
    }
    // cura: quem subiu de vida recebe a bolinha verde do curandeiro mais próximo; sem curandeiro por perto é ele mesmo se curando
    for (const b of curados) {
      const h = perto(vivos, b.x, b.z, 2, o => o !== b && o.gs && o.gs.m.has('cruz'));
      if (h) { if (!(h.jogaAte > t)) arremessa(h, t); lanca(h, b, 'cura', CURA, t); b.curaAte = t + 1.1; }
      else if ((b.gs.m.has('cruz') || b.d.kind === 'chefe') && !(b.proxCura > t)) { b.proxCura = t + 2.2; b.cimaAte = t + .8; lanca(b, b, 'cura', CURA, t, 0); }
    }
    for (const e of novos) {
      if (primeiro) break; const x = e.x != null ? X(e.x) : 0, z = e.y != null ? Z(e.y) : 0;
      if (e.type === 'pulso') { ultimoPulso = t; const b = perto(vivos, x, z, 1.4, o => o.gs.m.has('raio') || o.gs.m.has('chama') || o.d.kind === 'chefe'); if (b) b.cimaAte = t + .9; }
      else if (e.type === 'pulo') { const b = perto(vivos, X(e.x2), Z(e.y2), 1.4, () => true); if (b) b.cimaAte = t + .9; }
      else if (e.type === 'cuspe') { const b = perto(vivos, x, z, 1.5, o => o.d.necro || o.l?.cospe); if (b) b.cimaAte = t + 1.2; }
    }
    // torre que acabou de apagar ou enfraquecer: o culpado é quem está encostado (faísca, ácido, fogo ou a poça de quem morreu)
    for (const o of torres.values()) {
      const off = !!o.d.off, down = !!o.d.down, atacada = (off && !o.offG) || (down && !o.downG); o.offG = off; o.downG = down; if (!atacada || primeiro || t - ultimoPulso < .3) continue;
      const culpado = m => m.has('raio') || m.has('gota') || m.has('chama'), b = perto(vivos, o.x, o.z, 1.9, v => culpado(v.gs.m)) || perto(mortos, o.x, o.z, 1.9, v => v.l.marcas.has('gota'));
      if (b) { const m = b.gs ? b.gs.m : b.l.marcas; if (b.gs) arremessa(b, t); lanca(b, { x: o.x, z: o.z, y: .7 }, m.has('raio') ? 'raio' : 'cuspe', m.has('raio') ? '#ffe45c' : m.has('chama') ? '#ff7a2b' : '#b6ff3c', t, b.gs ? .2 : 0); }
    }
    // o Verme entope a torre em que encosta (o estado não marca a torre, então vale o encostar, como na regra)
    for (const b of vivos) if (b.d.lote === 10 && b.d.bi === 1) { const o = [...torres.values()].find(v => Math.abs(v.x - b.x) <= 1.1 && Math.abs(v.z - b.z) <= 1.1 && !(b.tocou || (b.tocou = new Set())).has(v.d.id)); if (o) { b.tocou.add(o.d.id); arremessa(b, t); lanca(b, { x: o.x, z: o.z, y: .7 }, 'cuspe', '#ffc078', t); } }
  }

  // gesto de um bicho neste quadro: mexe na pose do corpo e devolve [cobrir, alto, arremesso, abertos]
  const SAI = [0, 0, 0, 0];
  function pose(b, d, p, t, dt, r) {
    const g = nasce(b, d, t), defende = t < g.ate; let c = 0, u = 0, j = 0, a = 0;
    if (d.imune) c = 1; // escudo fechado: braços cruzados na frente
    if (defende) {
      const q = Math.min(1, (g.ate - t) * 5);
      if (g.def === 0) { c = 1; p.rx -= .24 * q; p.sy *= 1 - .08 * q; } // escuda o rosto e se joga para trás
      else if (g.def === 1) { c = .65; u = .35; p.sy *= 1 - .34 * q; p.sx *= 1 + .14 * q; p.sz *= 1 + .1 * q; p.y *= 1 - q; p.rz += Math.sin(t * 38) * .07 * q; } // se encolhe tremendo
      else { u = .6 + .4 * Math.sin(t * 24); p.rx += .16 * q; p.sx *= 1 + .06 * q; p.sy *= 1 + .08 * q; } // reclama sacudindo o punho
    }
    if (t < b.jogaAte) { const k = 1 - (b.jogaAte - t) / .6; if (k < .34) { u = .85; c = 0; p.sy *= 1 - .14 * k * 3; p.rx -= .25; } else { j = 1; u = c = 0; p.rx += .3 * (1 - k); p.sz *= 1 + .12 * (1 - k); } }
    if (t < b.cimaAte || d.limpando) { u = 1; c = 0; p.sy *= 1 + .1 * Math.abs(Math.sin(t * 11)); }
    if (t < b.abreAte) a = 1;
    if (t < b.curaAte && !defende) { u = Math.max(u, .7); p.y += Math.abs(Math.sin(t * 14)) * r * .5; } // curado, comemora
    if (g.amigo && !defende) a = Math.max(a, .9); // de mãos dadas com o vizinho do elo
    if (g.m.has('chama') && d.hp < d.maxhp * .5 && !defende) u = Math.max(u, .6 + .4 * Math.sin(t * 19)); // ferido e em chamas, corre abanando os braços
    if ((d.passo === 'veloz' || g.m.has('rastro')) && !defende) j = Math.min(j, -.45);
    if (t < b.giraAte) p.ry += (1 - (b.giraAte - t) / .6) * PI2;
    if (b.salto != null) { const k = (t - b.salto) / .5; if (k >= 1) b.salto = null; else { p.y += Math.sin(k * PI) * 1.1; p.ry += k * PI2; u = 1; } }
    const q = Math.min(1, dt * 16); g.c += (c - g.c) * q; g.u += (u - g.u) * q; g.j += (j - g.j) * q; g.a += (a - g.a) * q;
    SAI[0] = g.c; SAI[1] = g.u; SAI[2] = g.j; SAI[3] = g.a; return SAI;
  }

  // o que voa de um para o outro: a cura, o filhote, o cuspe, o raio
  function desenha(t) {
    if (!lancos.length) return; lancos = lancos.filter(l => t - l.t0 < 1.05);
    for (const l of lancos) {
      const k = (t - l.t0) / .68; if (k < 0) continue; const de = l.de, para = l.para, ya = de.y ?? .5, yb = para.y ?? .5, mesmo = de === para;
      if (l.tipo === 'raio') { if (k < .7) { fx.risco.raio(de.x, ya + .2, de.z, para.x, yb, para.z, l.cor, .16, 1, .35, 6); fx.risco.raio(de.x, ya + .2, de.z, para.x, yb, para.z, '#ffffff', .06, 1, .25, 5); } if (!l.boom) { l.boom = 1; fx.chao.onda(para.x, para.z, .2, .9, l.cor, .5); fx.part.estouro(para.x, yb, para.z, 12, [l.cor, '#ffffff'], { vel: 2, vida: .45, tam: .14 }); } continue; }
      if (mesmo) { if (!l.boom) { l.boom = 1; fx.chao.onda(de.x, de.z, .2, 1.3, l.cor, .7); } if (k < 1) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + t * 5, q = .55 * (1 - k * .4); cruz(de.x + Math.cos(a) * q, ya + k * 1.1, de.z + Math.sin(a) * q, l.cor, .13, 1 - k * .6); } continue; }
      const em = v => [de.x + (para.x - de.x) * v, ya + (yb - ya) * v + Math.sin(v * PI) * 1.15, de.z + (para.z - de.z) * v];
      if (k < 1) {
        const v = em(k); for (let i = 0, a = v; i < 4; i++) { const b = em(Math.max(0, k - (i + 1) * .07)); fx.risco.poe(...b, ...a, l.cor, .16 - i * .03, .9 - i * .2, 1.6); a = b; }
        fx.topo.poe(v[0], v[1], v[2], l.tipo === 'filho' ? .28 : .27, l.cor, 1, 1, .8); if (l.tipo === 'cura') cruz(v[0], v[1] + .02, v[2], '#ffffff', .21, 1);
      } else if (!l.boom) { l.boom = 1; fx.chao.onda(para.x, para.z, .15, l.tipo === 'cura' ? .9 : .7, l.cor, .5); fx.part.estouro(para.x, yb, para.z, 10, [l.cor, '#ffffff'], { vel: 1.3, sobe: 1.2, vida: .6, tam: .14 }); }
      if (l.tipo === 'cura' && k >= 1 && k < 1.5) cruz(para.x, yb + .5 + (k - 1) * .9, para.z, l.cor, .2, (1.5 - k) * 2); // o "+" sobe de quem foi curado
    }
  }
  const cruz = (x, y, z, cor, t, alfa) => { fx.risco.poe(x - t, y, z, x + t, y, z, cor, t * .55, alfa, 1.8); fx.risco.poe(x, y, z - t, x, y, z + t, cor, t * .55, alfa, 1.8); };
  return { lido, pose, desenha, zera: () => { lancos = []; } };
}

// morte: k vai de 0 a 1
export function jeitoDeMorrer(forma, k, r) { forma = { trex: 'tardigrado', raptor: 'flagelo', quadru: 'tardigrado', serpente: 'cadeia' }[forma] || MORRE_COMO[forma] || forma;
  const p = zeraPose(), some = 1 - limita((k - .55) / .45), pulo = S(Math.min(1, k * 1.25) * PI);
  if (forma === 'ameba' || forma === 'cacho' || forma === 'dupla') { p.sy = Math.max(.05, 1 - k * 1.15); p.sx = p.sz = (1 + k * 1.1) * (.3 + .7 * some); p.y = -k * r * .5; } // derrete
  else if (forma === 'tardigrado' || forma === 'diatomacea' || forma === 'fago' || forma === 'bacilo') { p.rz = Math.min(1, k * 1.5) * PI; p.y = pulo * r * 2; p.sx = p.sy = p.sz = .1 + .9 * some; } // capota
  else if (forma === 'flagelo' || forma === 'cadeia' || forma === 'estrela') { p.ry = k * k * 16; p.y = k * r * 2.4; p.sx = p.sz = .1 + .9 * some; p.sy = (.1 + .9 * some) * (1 + k * .5); } // rodopia e sobe
  else if (forma === 'polvo' || forma === 'esporo' || forma === 'necro') { const q = 1 + .3 * S(k * 28) * (1 - k); p.sy = Math.max(.08, 1 - k) * q; p.sx = p.sz = (1 + .5 * S(k * PI)) / q * (.2 + .8 * some); } // murcha tremendo
  else { const e = k < .4 ? 1 + k * 1.6 : 1.64 * Math.max(.04, 1 - (k - .4) / .6); p.sx = p.sy = p.sz = e; p.y = pulo * r * .8; p.rz = k * 4; } // incha e estoura
  return p;
}
// placas de armadura (raio 1)
export { cascaClareira };
export function modeloCasca() {
  const o = new Obra(), aco = mat('#d5dde6', .22, .95, .05), borda = mat('#7d8896', .35, .9);
  for (let i = 0; i < 5; i++) { const a = PI * .5 + (i + 1) * PI2 / 6; const g = new T.SphereGeometry(1.24, 5, 6, 0, .82, .5, 1.35); g.rotateY(-a - .41 + PI); o.add(g, aco); }
  o.add(new T.SphereGeometry(1.27, 10, 3, 0, PI2, 0, .42), aco, { rot: [-.55, 0, 0] }); o.toro(1.2, .06, borda, { pos: [0, -.18, 0], rot: [PI / 2, 0, 0] }, 24);
  return o.fim();
}

// O Ressuscitador (desenho próprio): capuz com olhos acesos, farrapos balançando e almas girando em volta. Enlouquecido fica vermelho
export function modeloNecro(louco) {
  const k = louco ? 'necroL' : 'necro'; if (cache[k]) return cache[k]; const o = new Obra(); o.anima = true; const r = 25, pano = mat(louco ? '#c42a2a' : '#6a3fe0', .6, 0, .22), escuro = mat('#160a26', .8), ouro = M.ouro, olho = louco ? '#ffe45c' : '#7dff9a', alma = louco ? '#ff7a7a' : '#8dffd8';
  o.torno([[r * .55, -r * .7], [r * .9, -r * .5], [r * .98, r * .05], [r * .72, r * .7], [r * .3, r * 1.12], [0, r * 1.25]], pano, { fx: [.012, 0, 0, 0] }, 22); o.cone(r * .3, r * .8, pano, { pos: [0, r * 1.45, -r * .2], rot: [-.5, 0, 0] }, 10);
  o.bola(r * .66, escuro, { pos: [0, r * .32, r * .5] }, 18); o.toro(r * .68, r * .08, ouro, { pos: [0, r * .34, r * .66], rot: [-.4, 0, 0] }, 26);
  for (const s of [-1, 1]) { const mao = fixa(9, 1, s * 1.5, r / 40); o.barra([s * r * .75, r * .2, r * .3], [s * r * 1.12, r * .05, r * .45], r * .17, pano, { mv: membro(9, [s * r * .75, r * .2, r * .3], [s * r * 1.12, r * .05, r * .45], s * 1.5, r / 40) }, 6); o.bola(r * .17, luz(olho, 3), { pos: [s * r * .27, r * .56, r * 1.02], esc: [1.25, louco ? 1.3 : .8, .7], mv: fixa(6, 0, 0, r * .56 / 40) }, 10); o.bola(r * .24, pano, { pos: [s * r * 1.12, r * .05, r * .45], mv: mao }, 10); for (let i = 0; i < 3; i++) o.cone(r * .06, r * .34, M.branco, { pos: [s * r * (1.02 + i * .1), -r * .06, r * .72], rot: [PI / 2, 0, 0], mv: mao }, 5); }
  o.bola(r * .2, mat('#000000', .9), { pos: [0, r * .14, r * 1.08], esc: [1.3, .9, .5] }, 10); for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; o.cone(r * .2, r * .75, pano, { pos: [C(a) * r * .68, -r * .78, S(a) * r * .68], rot: [PI, 0, 0], fx: [0, .05, 0, 0], mv: (x, y) => [2, limita((-r * .4 - y) / (r * .75)), i * 1.4, r * .7 / 40] }, 6); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, q = r * 1.62; o.bola(r * .15, luz(alma, 2.2), { pos: [C(a) * q, r * (.1 + (i % 3) * .28), S(a) * q], fx: [0, 0, louco ? 3.4 : 1.5, 0] }, 9); o.bola(r * .09, luz(alma, 1.3), { pos: [C(a - .2) * q, r * (.1 + (i % 3) * .28), S(a - .2) * q], fx: [0, 0, louco ? 3.4 : 1.5, 0] }, 6); }
  return cache[k] = { geo: o.fim(1 / 40), r: r / 40, cor: louco ? '#ff5a5a' : '#9d7bff', forma: 'necro', marcas: new Set(), chao: r * 1.2 / 40 };
}
// asa do voador: presa na origem, cresce no eixo X
// Antigelo: cachecol de lã com as pontas ao vento. Purificador: argola branca com quatro gotas de luz (nunca uma bolha, que quer dizer escudo)
export const modeloCachecol = () => { const o = new Obra(), v = mat('#ff4d3b', .85, 0, .3), b = mat('#fff3e6', .85, 0, .2); for (let i = 0; i < 10; i++) o.toro(1, .24, i % 2 ? b : v, { pos: [0, 0, 0], rot: [PI / 2, 0, i * PI / 5] }, 12, PI / 5 + .02); for (const [i, z] of [-.2, .28].entries()) for (let j = 0; j < 3; j++) o.caixa(.42, .1, .36, (i + j) % 2 ? v : b, { pos: [-1.2 - j * .38, -.06 - j * .05, z * (1 + j * .3)], fx: [0, .03 * (j + 1), 0, 0] }, .03); return o.fim(); };
export const modeloArgola = () => { const o = new Obra(); o.toro(1, .11, luz('#ffffff', 1.5), { rot: [PI / 2, 0, 0] }, 30); for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.cos(a), s = Math.sin(a); o.bola(.2, luz('#bff3ff', 2), { pos: [c, -.08, s] }, 9); o.cone(.19, .42, luz('#bff3ff', 2), { pos: [c, .2, s] }, 8); } return o.fim(); };
export const modeloAsa = () => { const o = new Obra(); for (const [x, z, w, d, r] of [[.62, -.12, .66, .3, .25], [.5, .24, .5, .22, -.35]]) o.bola(1, mat('#dff2ff', .25, .1, .45), { pos: [x, 0, z], esc: [w, .045, d], rot: [0, r, 0] }, 16); o.barra([0, 0, 0], [1.15, 0, -.28], .035, mat('#4dabf7', .4, 0, .6), {}, 5); return o.fim(); };
