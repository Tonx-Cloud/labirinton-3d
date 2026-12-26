// Chefes novos: Barão Mola (pula-pula) e Rainha Zum-Zum (voadora), com a vespa e a formiga dela, e o entulho da torre esmagada.
// Medidas em raios do bicho. O rosto olha para (0, .52, .85), onde fica a câmera.
import { Obra, M, mat, luz, PI, PI2 } from './kit.js?v=bfc3bd455d';
const S = Math.sin, C = Math.cos, lim = v => v < 0 ? 0 : v > 1 ? 1 : v, F = (c, e = .2) => mat(c, .55, 0, e), PRETO = mat('#14101a', .35);
const cache = {};
// mesmas partes móveis do resto dos bichos: [tipo, peso, fase, medida]
const peso = (a, b) => { const d = b.map((v, i) => v - a[i]), q = d.reduce((s, v) => s + v * v, 0); return (x, y, z) => lim(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / q); };
function mao(r) {
  const o = new Obra(); o.anima = true; const K = r / 40, V = p => p.map(v => v * r);
  const op = p => { const { mv, ...x } = p; return { ...x, pos: p.pos && V(p.pos), mv: mv && ((X, Y, Z) => [mv[0], typeof mv[1] === 'function' ? mv[1](X / r, Y / r, Z / r) : mv[1], mv[2] || 0, mv[3] ?? K]) }; };
  const k = { o, r, K,
    bola: (pos, q, m, p = {}, seg = 14) => o.bola(q * r, m, op({ ...p, pos }), seg),
    barra: (a, b, q, m, p = {}, seg = 7, q2) => o.barra(V(a), V(b), q * r, m, op(p), seg, (q2 ?? q) * r),
    tubo: (pts, q, m, p = {}, seg = 14, lados = 6) => o.tubo(pts.map(V), q * r, m, op(p), seg, lados),
    toro: (pos, q, f, m, p = {}, seg = 20, arco) => o.toro(q * r, f * r, m, op({ ...p, pos }), seg, arco),
    cone: (pos, q, h, m, p = {}, seg = 7) => o.cone(q * r, h * r, m, op({ ...p, pos }), seg),
    cil: (pos, q, q2, h, m, p = {}, seg = 12) => o.cil(q * r, q2 * r, h * r, m, op({ ...p, pos }), seg),
    olho(x, y, z, q, bravo) { const s = Math.sign(x), mv = [6, 0, 0, y * K]; k.bola([x, y, z], q, mat('#ffffff', .12, 0, .3), { mv }, 13); k.bola([x - s * q * .1, y + q * .34, z + q * .55], q * .56, PRETO, { mv }, 10); k.bola([x + q * .1, y + q * .82, z + q * .75], q * .18, luz('#ffffff', 2), { mv }, 5);
      if (bravo) k.barra([x + s * q * 1.1, y + q * 1.15, z + q * .1], [x - s * q * .8, y + q * .72, z + q * .85], q * .3, PRETO, {}, 5); },
  };
  return k;
}
// Barão Mola: um jerboa barrigudo, de óculos de piloto e cachecol, agarrado no guidão do pula-pula
export function modeloMola() {
  if (cache.mola) return cache.mola; const r = 23, k = mao(r), pelo = F('#c9824a'), creme = F('#ffe7c4', .25), rosa = F('#ff9d9d', .3), aco = M.aco, verm = F('#e23b3b', .3), ouro = M.ouro, couro = F('#5b3522', .1);
  // pula-pula jogado para a frente: a câmera olha quase de cima e a mola sumiria embaixo do corpo
  // ponteira, mola que encolhe, tubo, pedal e guidão
  k.bola([0, -2.42, 1.62], .24, F('#23262e', .05), { esc: [1, .8, 1] }, 9);
  k.tubo(Array.from({ length: 34 }, (_, i) => [C(i * .95) * .34, -2.3 + i * .027, .1 + (2.3 - i * .027) * .66 - .06 + S(i * .95) * .34]), .1, luz('#ffd23f', .9), {}, 90, 5);
  k.cil([0, -1.32, .95], .36, .36, .1, ouro, {}, 14); k.barra([0, -2.3, 1.55], [0, .35, .72], .1, aco, {}, 8); k.barra([-.95, -1.1, .98], [.95, -1.1, .98], .14, verm, {}, 7);
  k.barra([-.78, .34, .8], [.78, .34, .8], .085, aco, {}, 7); for (const s of [-1, 1]) k.bola([s * .86, .34, .8], .15, verm, {}, 8);
  // corpo e barriga
  k.bola([0, -.42, -.12], .84, pelo, { esc: [1.05, 1, .95], fx: [.008, 0, 0, 0] }, 20); k.bola([0, -.46, .3], .6, creme, { esc: [1, .98, .8] }, 14);
  // cabeça com touca de couro e óculos na testa
  k.bola([0, .56, .06], .74, pelo, { esc: [1.1, .95, 1] }, 20); k.bola([0, .72, -.1], .72, couro, { esc: [1.12, .92, .98] }, 16); for (const s of [-1, 1]) { k.bola([s * .26, .3, .66], .28, creme, { esc: [1.1, .85, .8] }, 11); k.bola([s * .74, .28, .28], .2, rosa, { esc: [.7, .7, .7] }, 8); }
  k.bola([0, .5, .92], .14, rosa, { esc: [1.3, .85, .8] }, 8); for (const s of [-1, 1]) k.o.caixa(r * .15, r * .28, r * .08, M.branco, { pos: [s * r * .09, r * .08, r * .84], rot: [-.3, 0, 0] }, .3);
  for (const s of [-1, 1]) { k.olho(s * .34, .74, .7, .27, true); k.toro([s * .33, 1.1, .5], .23, .07, ouro, { rot: [-.75, 0, 0] }, 16); k.bola([s * .33, 1.1, .49], .2, mat('#6fd8ff', .08, 0, .6), { esc: [1, 1, .5] }, 10); for (const j of [0, 1]) k.barra([s * .5, .36 - j * .12, .68], [s * 1.15, .42 - j * .3, .7], .02, PRETO, {}, 4); }
  k.barra([-.12, 1.1, .54], [.12, 1.1, .54], .06, ouro, {}, 5);
  // orelhas compridas que balançam
  for (const s of [-1, 1]) { const a = [s * .42, 1.1, -.2], b = [s * .86, 2.25, -.75], mv = [2, peso(a, b), s * .8, .45 * k.K]; k.tubo([a, [s * .56, 1.55, -.34], [s * .74, 1.98, -.56], b], .2, pelo, { mv }, 12, 8); k.tubo([[s * .45, 1.22, -.04], [s * .6, 1.62, -.17], [s * .76, 1.98, -.4]], .11, rosa, { mv }, 9, 6); k.bola(b, .2, creme, { mv }, 8); }
  // cachecol vermelho, com a ponta ao vento
  k.toro([0, .06, .04], .62, .16, verm, { rot: [PI / 2 - .1, 0, 0] }, 20); { const a = [.45, .08, -.4], b = [1.1, .3, -1.5]; k.tubo([a, [.75, .26, -.8], [.95, .1, -1.15], b], .14, verm, { mv: [3, peso(a, b), 0, .9 * k.K] }, 12, 6); }
  // cauda comprida com tufo
  { const a = [0, -.8, -.75], b = [-.7, .55, -2.0], mv = [3, peso(a, b), 1, 1.1 * k.K]; k.tubo([a, [-.1, -.95, -1.35], [-.45, -.35, -1.85], b], .1, pelo, { mv }, 16, 6); k.bola(b, .3, creme, { esc: [.85, 1.35, .85], mv }, 10); k.bola([b[0], b[1] + .3, b[2] - .05], .18, PRETO, { mv }, 7); }
  // mãos no guidão, pés no pedal
  for (const s of [-1, 1]) { k.barra([s * .66, -.12, .2], [s * .62, .32, .8], .15, pelo, {}, 7); k.bola([s * .6, .36, .84], .21, creme, {}, 9); k.bola([s * .5, -.85, .12], .34, pelo, { esc: [.9, 1.1, 1.1] }, 11); k.barra([s * .52, -.9, .1], [s * .58, -1.0, .85], .17, pelo, {}, 6); k.bola([s * .58, -.96, 1.1], .24, creme, { esc: [.85, .5, 1.7] }, 10); }
  return cache.mola = { geo: k.o.fim(1 / 40), r: r / 40, cor: '#ffb052', forma: 'mola', marcas: new Set(), chao: 2.55 * r / 40 };
}
// Rainha Zum-Zum: besoura de coroa, com um favo aceso no lugar da barriga, de onde saem os insetos
export function modeloRainha() {
  if (cache.rainha) return cache.rainha; const r = 25, k = mao(r), casco = mat('#7a2fb0', .22, .25, .24), roxo = F('#4b1a78', .2), mel = luz('#ffb21c', 1.5), cera = F('#ffcf57', .45), ouro = M.ouro, pele = F('#f6b9ff', .25);
  k.bola([0, .12, -.95], .98, cera, { esc: [1.02, .92, 1.18], fx: [.012, 0, 0, 0] }, 22); // barriga de favo
  for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, q = Math.sqrt(1 - y * y), a = i * 2.39996, p = [C(a) * q, y, S(a) * q]; if (p[2] > .62) continue; const m = [p[0] * 1.02, .12 + p[1] * .92, -.95 + p[2] * 1.18]; k.bola(m, .19, i % 3 ? F('#8a4b0a', .1) : mel, { esc: [1, 1, 1], mv: [4, .5, i * 1.3] }, 6); }
  for (const z of [-.35, -1.75]) k.toro([0, .12, z], z < -1 ? .62 : .84, .09, roxo, {}, 22);
  k.bola([0, .22, .1], .66, casco, { esc: [1.1, .95, .95] }, 18); k.toro([0, .3, .42], .5, .15, M.branco, { rot: [-.35, 0, 0] }, 20); // peito e gola de pelo
  k.bola([0, .72, .66], .62, pele, { esc: [1.12, .95, .95] }, 18); k.bola([0, .96, .46], .58, casco, { esc: [1.18, .8, 1] }, 15);
  for (const s of [-1, 1]) { k.olho(s * .32, .84, 1.12, .28, true); k.bola([s * .5, .52, 1.08], .12, F('#ff5fa2', .4), { esc: [1.2, .7, .6] }, 7);
    k.cone([s * .17, .36, 1.2], .07, .24, M.branco, { rot: [PI, 0, 0] }, 5);
    const a = [s * .28, 1.25, .5], b = [s * .85, 2.0, .75]; k.tubo([a, [s * .42, 1.7, .45], b], .055, roxo, { mv: [2, peso(a, b), s, .4 * k.K] }, 9, 5); k.bola(b, .14, mel, { mv: [2, 1, s, .4 * k.K] }, 8);
    for (let i = 0; i < 3; i++) { const p = [s * .55, -.05, .35 - i * .42], q = [s * (1.12 + .1 * i), -.5, .55 - i * .55], f = [s * (1.0 + .1 * i), -1.02, .7 - i * .6], mv = [1, peso(p, f), i * 2 + (s > 0 ? PI : 0), .7 * k.K]; k.barra(p, q, .1, roxo, { mv }, 6); k.barra(q, f, .075, roxo, { mv }, 6, .05); k.bola(f, .11, ouro, { mv }, 6); }
  }
  k.tubo([[-.2, .44, 1.22], [0, .37, 1.27], [.2, .44, 1.22]], .045, PRETO, {}, 8, 5);
  { const q = .4, z = .4, y = 1.32; k.o.torno([[q, 0], [q * 1.1, 0], [q * 1.22, .22], [q * 1.1, .22], [q, 0]].map(p => p.map(v => v * r)), ouro, { pos: [0, y * r, z * r], rot: [-.3, 0, 0] }, 14); for (let i = 0; i < 7; i++) { const a = i * PI2 / 7 + .22, px = C(a) * q * 1.16, pz = S(a) * q * 1.16; k.cone([px, y + .34 + pz * .3, z + pz - .1], .12, .42, mat('#ffc63a', .25, .9, .35), { rot: [-.3, 0, 0] }, 5); k.bola([px, y + .57 + pz * .3, z + pz - .16], .075, luz(i % 2 ? '#ff5a9a' : '#6cffb0', 2.4), {}, 6); } }
  k.cone([0, .05, -2.25], .16, .6, PRETO, { rot: [-PI / 2, 0, 0] }, 8);
  return cache.rainha = { geo: k.o.fim(1 / 40), r: r / 40, cor: '#c77dff', forma: 'rainha', marcas: new Set(), chao: 0 };
}
export function modeloVespa() {
  if (cache.vespa) return cache.vespa; const r = 13, k = mao(r), ama = F('#ffd21f', .4), pre = F('#2a1836', .1);
  k.bola([0, .1, -.95], .72, ama, { esc: [.9, .85, 1.35] }, 14); for (const z of [-.55, -1.05, -1.5]) k.toro([0, .1, z], z < -1.4 ? .42 : .63, .13, pre, {}, 14); k.cone([0, .05, -2.15], .16, .65, luz('#ff4b4b', 1.4), { rot: [-PI / 2, 0, 0] }, 6);
  k.bola([0, .15, .1], .55, pre, {}, 11); k.bola([0, .45, .72], .6, ama, { esc: [1.1, .95, .9] }, 13);
  for (const s of [-1, 1]) { k.olho(s * .34, .62, 1.1, .3, true); const a = [s * .2, .95, .7], b = [s * .55, 1.6, 1]; k.barra(a, b, .06, pre, {}, 5); k.bola(b, .12, pre, {}, 6); for (let i = 0; i < 2; i++) k.barra([s * .3, -.2, .2 - i * .4], [s * .6, -.85, -.1 - i * .4], .07, pre, { mv: [1, .5, i * 2 + s, .5 * k.K] }, 5); }
  return cache.vespa = { geo: k.o.fim(1 / 40), r: r / 40, cor: '#ffd21f', forma: 'vespa', marcas: new Set(), chao: 0 };
}
export function modeloFormiga() {
  if (cache.formiga) return cache.formiga; const r = 13, k = mao(r), cor = F('#d8432f', .25), esc = F('#6b1c1a', .12);
  k.bola([0, -.1, -1.05], .78, cor, { esc: [.95, .85, 1.2] }, 14); k.bola([0, -.1, -1.25], .8, esc, { esc: [.7, .87, .5] }, 10); k.bola([0, -.05, 0], .46, esc, { esc: [1, .9, 1.1] }, 11); k.bola([0, .32, .82], .68, cor, { esc: [1.12, .95, .95] }, 14);
  for (const s of [-1, 1]) { k.olho(s * .36, .52, 1.26, .3, true); const a = [s * .25, .85, .8], m = [s * .6, 1.5, .75], b = [s * .9, 1.45, 1.35]; k.barra(a, m, .06, esc, {}, 5); k.barra(m, b, .05, esc, {}, 5); k.bola(b, .1, esc, {}, 6);
    k.cone([s * .22, .02, 1.45], .12, .42, M.branco, { rot: [PI / 2, 0, s * .5] }, 5);
    for (let i = 0; i < 3; i++) { const p = [s * .3, -.1, .3 - i * .35], q = [s * 1.05, .1, .55 - i * .6], f = [s * 1.35, -.95, .7 - i * .75], mv = [1, peso(p, f), (i % 2 ? PI : 0) + (s > 0 ? PI : 0), .8 * k.K]; k.barra(p, q, .085, esc, { mv }, 5); k.barra(q, f, .07, esc, { mv }, 5); } }
  return cache.formiga = { geo: k.o.fim(1 / 40), r: r / 40, cor: '#ff6b4a', forma: 'formiga', marcas: new Set(), chao: 1.0 * r / 40 };
}
export const MODELO_NOVO = { mola: modeloMola, rainha: modeloRainha, vespa: modeloVespa, formiga: modeloFormiga };
// monte de pedra e ferro da torre esmagada: baixo, para o bicho aparecer atrás, e com uma ponta de cor da família por cima (desenhada à parte)
export const modeloEntulho = () => { const o = new Obra(), p = mat('#7b7f88', .95, 0), e = mat('#565a63', .95, 0), t = mat('#a5532f', .9, 0); o.caixa(.8, .1, .8, e, { pos: [0, .05, 0], ao: .4 }, .04);
  for (const [x, y, z, w, h, d, ry, rz, m] of [[-.2, .2, .1, .34, .26, .3, .5, .2, p], [.2, .17, -.16, .3, .22, .34, -.4, -.25, t], [.22, .16, .2, .24, .2, .22, .9, .4, e], [-.18, .16, -.22, .26, .18, .24, -.8, .1, t], [.02, .32, .02, .26, .2, .22, .3, .5, p]]) o.caixa(w, h, d, m, { pos: [x, y, z], rot: [0, ry, rz] }, .03);
  o.barra([-.3, .1, -.3], [.12, .62, .12], .035, M.aco, {}, 5).barra([.3, .1, -.05], [.34, .5, .2], .03, M.aco, {}, 5); return o.fim(); };
// Passarinho dourado: gorducho, de bico laranja, topete e rabo em leque (as asas quem põe é o jogo, batendo)
export function modeloPassarinho() {
  if (cache.passarinho) return cache.passarinho; const r = 19, k = mao(r), ouro = mat('#ffc61a', .3, .45, .3), escuro = mat('#e8930a', .35, .35, .2), claro = F('#ffe996', .4), bico = F('#ff6a13', .3);
  k.bola([0, -.08, -.14], .74, ouro, { esc: [1, .92, 1.12] }, 18); k.bola([0, -.28, .22], .52, claro, { esc: [1, .9, .9] }, 13);
  k.bola([0, .58, .46], .56, ouro, {}, 16);
  for (const s of [-1, 1]) k.olho(s * .3, .68, .9, .2, false);
  k.cone([0, .48, 1.17], .2, .5, bico, { rot: [PI / 2, 0, 0] }, 7); k.cone([0, .34, 1.08], .13, .32, escuro, { rot: [PI / 2 + .25, 0, 0] }, 6);
  for (const [x, z, h] of [[0, .46, .5], [-.16, .34, .36], [.16, .34, .36]]) k.barra([x * .4, 1.04, .42], [x * 1.6, 1.04 + h, z - .26], .09, escuro, {}, 5, .02);
  for (const x of [-.55, 0, .55]) k.barra([x * .2, 0, -.86], [x, .3, -1.72], .12, x ? escuro : ouro, { mv: [3, peso([0, 0, -.86], [0, .3, -1.72]), 0, .6 * k.K] }, 6, .22);
  for (const s of [-1, 1]) { k.barra([s * .26, -.68, -.02], [s * .3, -1.02, .06], .07, bico, {}, 5); for (const d of [-.16, .02, .2]) k.barra([s * .3, -1.02, .06], [s * .3 + d, -1.06, .38], .05, bico, {}, 4); }
  return cache.passarinho = { geo: k.o.fim(1 / 40), r: r / 40, cor: '#ffd43b', forma: 'passarinho', marcas: new Set(), chao: 0 };
}
export const RITMO_NOVO = { mola: 6, rainha: 3, vespa: 16, formiga: 17 };
export function andarNovo(forma, p, c, a, r) {
  if (forma === 'mola') { const h = Math.abs(S(c * .5)), cai = 1 - Math.min(1, h * 2.4); p.y = h * r * 1.1 * a; p.sy = 1 + (.08 * h - .2 * cai) * a; p.sx = p.sz = 1 + .1 * cai * a; p.rx = C(c * .5) * (S(c * .5) < 0 ? -1 : 1) * .12 * a; }
  else if (forma === 'rainha') { p.y = S(c * .5) * r * .1; p.rz = S(c * .35) * .08; const b = 1 + .025 * S(c * .8); p.sx = p.sy = p.sz = b; }
  else if (forma === 'vespa') { p.rz = S(c * .5) * .2; p.ry = S(c * .23) * .25; p.y = S(c * .7) * r * .35; }
  else { p.y = Math.abs(S(c)) * r * .14 * a; p.ry = S(c) * .14 * a; p.rz = S(c) * .07 * a; }
}
