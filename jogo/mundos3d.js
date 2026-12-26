// A cara de cada bicho dos dez mundos (hordas 101 a 200). Aqui só nasce o corpo e o que o distingue: orelha, chifre, asa, cauda, casco, arma.
// Braços, pernas, andar, gestos e mortes vêm do bichos3d.js e valem para todos.
import { M, T, mat, luz, PI, PI2 } from './kit.js?v=beff61b414';
const S = Math.sin, C = Math.cos, lim = v => v < 0 ? 0 : v > 1 ? 1 : v;
const fosco = c => mat(c, .5, 0, .2), OSSO = '#efe3c4', ESCURO = '#1b1622';
const ponta = (a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => lim(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / q); };
// cone deitado de a até b, já com a ponta em b
const espeto = (o, a, b, r, m, op = {}) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); o.cone(r, h, m, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [e.x, e.y, e.z], ...op }, op.seg || 6); };
// ondula = pano, asa ou tentáculo (tipo 2); abana = cauda (tipo 3)
const ondula = (a, b, fase, forca, r) => { const w = ponta(a, b); return (x, y, z) => [2, w(x, y, z), fase, forca * r / 40]; };
const abana = (r, fase, ini = .8, comp = 1.7) => (x, y, z) => [3, lim((-z - r * ini) / (r * comp)), fase, r / 40];

const PECA = {
  orelha(o, r, B, tipo, cor) { const m = fosco(cor || B.cor), d = fosco('#ffb3a7'); for (const s of [-1, 1]) {
    if (tipo === 'redonda') { o.bola(r * .34, m, { pos: [s * r * .72, r * .82, 0], esc: [1, 1, .5] }, 10); o.bola(r * .2, d, { pos: [s * r * .72, r * .84, r * .12], esc: [1, 1, .5] }, 8); }
    else { const h = tipo === 'longa' ? 1.95 : 1.5; espeto(o, [s * r * .55, r * .6, 0], [s * r * (tipo === 'longa' ? .7 : .88), r * h, -r * .1], r * .32, m, { seg: 5 }); espeto(o, [s * r * .56, r * .68, r * .16], [s * r * (tipo === 'longa' ? .69 : .85), r * (h - .25), r * .04], r * .17, d, { seg: 4 }); } } },
  chifre(o, r, B, tipo, cor = OSSO) { const m = fosco(cor);
    if (tipo === 'nariz') { espeto(o, [0, r * .3, r * .95], [0, r * .75, r * 1.55], r * .16, m); for (const s of [-1, 1]) espeto(o, [s * r * .45, r * .85, r * .45], [s * r * .62, r * 1.45, r * 1.05], r * .17, m); return; }
    if (tipo === 'um') { espeto(o, [0, r * .85, r * .3], [0, r * 1.75, r * .5], r * .2, m); return; }
    for (const s of [-1, 1]) { const p = tipo === 'boi' ? [[.7, .6, 0], [1.25, .75, .1], [1.5, 1.2, .2], [1.35, 1.65, .25]] : tipo === 'cabra' ? [[.4, .8, 0], [.6, 1.4, -.2], [.95, 1.5, -.6], [1.1, 1.1, -.75]] : [[.45, .8, .1], [.6, 1.3, .15], [.62, 1.75, .1]];
      for (let i = 1; i < p.length; i++) o.barra(p[i - 1].map((v, k) => v * r * (k ? 1 : s)), p[i].map((v, k) => v * r * (k ? 1 : s)), r * (.19 - i * .035), m, {}, 6); } },
  asa(o, r, B, tipo, cor) { const m = tipo === 'inseto' ? mat(cor || '#d9ecff', .2, 0, .5) : fosco(cor || B.cor);
    for (const s of [-1, 1]) { const a = [s * r * .6, r * .35, -r * .4];
      if (tipo === 'inseto') for (const [y, z, l] of [[.9, -.5, 1.7], [.35, -.8, 1.3]]) { const b = [s * r * l, r * y, r * z]; o.bola(1, m, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], esc: [r * l * .42, r * .05, r * .3], rot: [0, 0, s * .4], mv: ondula(a, b, z * 4, 1.3, r) }, 10); }
      else for (let i = 0; i < 4; i++) { const b = [s * r * (1.95 - i * .22), r * (1.15 - i * .42), -r * (.55 + i * .08)]; const mv = ondula(a, b, s, 1.1, r); if (tipo === 'morcego') { o.barra(a, b, r * .06, m, { mv }, 4); o.bola(1, m, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r * .08, (a[2] + b[2]) / 2], esc: [r * .55, r * .24, r * .05], rot: [0, 0, s * (.5 - i * .3)], mv }, 8); } else espeto(o, a, b, r * .24, i % 2 ? m : B, { mv, seg: 4 }); } } },
  cauda(o, r, B, tipo, cor) { const m = fosco(cor || B.cor), n = 8, sobe = tipo === 'ferrao' ? 1.9 : tipo === 'peluda' ? .9 : .35, pts = Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return [0, r * (sobe * k * k), -r * (.75 + (tipo === 'ferrao' ? S(k * 2.6) * 1.1 : k * 1.6))]; }), f = pts[n - 1], mv = abana(r, 0);
    o.tubo(pts, r * (tipo === 'grossa' ? .3 : .15), m, { mv }, 14, 6);
    if (tipo === 'peluda') { o.bola(r * .5, m, { pos: [0, f[1] - r * .1, f[2] + r * .1], esc: [.8, 1.2, .9], mv }, 12); o.bola(r * .28, fosco('#ffffff'), { pos: [0, f[1] + r * .38, f[2]], mv }, 9); }
    if (tipo === 'ferrao') { o.bola(r * .26, B, { pos: f, mv }, 9); espeto(o, f, [0, f[1] + r * .1, f[2] + r * .55], r * .15, mat('#b6ff3c', .3, 0, .8), { mv }); }
    if (tipo === 'clava') o.bola(r * .42, B, { pos: f, esc: [1.3, .8, 1], mv }, 10);
    if (tipo === 'fogo') for (let i = 0; i < 3; i++) espeto(o, f, [(i - 1) * r * .3, f[1] + r * .7, f[2] - r * .4], r * .2, luz(i % 2 ? '#ffd43b' : '#ff6a2b', 1.9), { mv }); },
  peixe(o, r, B, cor) { const m = fosco(cor || B.cor), mv = abana(r, 0); for (const s of [-1, 1]) { espeto(o, [0, 0, -r * .85], [0, s * r * .95, -r * 1.9], r * .32, m, { mv, seg: 4 }); espeto(o, [s * r * .75, -r * .15, -r * .1], [s * r * 1.35, -r * .5, -r * .7], r * .28, m, { mv: ondula([s * r * .75, 0, 0], [s * r * 1.35, -r * .5, -r * .7], s, .6, r), seg: 4 }); } espeto(o, [0, r * .7, -r * .1], [0, r * 1.6, -r * .6], r * .36, m, { seg: 4 }); },
  focinho(o, r, B, comp, cor, dentes) { const m = fosco(cor || B.cor); o.bola(r * .42, m, { pos: [0, r * .12, r * (.85 + comp * .3)], esc: [1, .7, .7 + comp] }, 12); o.bola(r * .13, mat(ESCURO, .2), { pos: [0, r * .36, r * (1.15 + comp * .75)] }, 8); if (dentes) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.cone(r * .07, r * .24, M.branco, { pos: [s * r * (.3 - i * .04), -r * .14, r * (.95 + i * .2 * (1 + comp))], rot: [PI, 0, 0] }, 4); },
  bico(o, r, B, cor = '#ffb02e') { espeto(o, [0, r * .28, r * .85], [0, -r * .02, r * 1.75], r * .28, mat(cor, .35, 0, .3), { seg: 6 }); },
  antena(o, r, B) { for (const s of [-1, 1]) { const a = [s * r * .3, r * .85, r * .3], b = [s * r * .7, r * 1.6, r * .6], mv = ondula(a, b, s, .5, r); o.barra(a, b, r * .06, B, { mv }, 4); o.bola(r * .13, B, { pos: b, mv }, 7); } },
  pinca(o, r, B, K, R, cor) { const m = fosco(cor || B.cor); for (const s of [-1, 1]) { const mv = () => [9, 1, s * R, K], p = [s * r * R, -r * .4, r * .6]; o.bola(r * .44, m, { pos: p, esc: [1, .8, 1.1], mv }, 10); for (const q of [-1, 1]) espeto(o, [p[0] + q * r * .22, p[1], p[2] + r * .2], [p[0] + q * r * .1, p[1] + r * .1, p[2] + r * .95], r * .17, m, { mv }); } },
  casco(o, r, B, cor, espinhos) { const m = fosco(cor || B.cor); o.bola(r * 1.12, m, { pos: [0, r * .12, -r * .22], esc: [1.06, .92, .95] }, 16); o.toro(r * 1.08, r * .1, B, { pos: [0, -r * .1, -r * .2], rot: [PI / 2, 0, 0] }, 20); if (espinhos) for (let i = 0; i < 9; i++) { const a = i * PI2 / 9 + .3, e = i % 2 ? .75 : .35; espeto(o, [C(a) * r * C(e), r * (.1 + S(e)), S(a) * r * C(e) - r * .25], [C(a) * r * 1.55 * C(e), r * (.15 + 1.5 * S(e)), S(a) * r * 1.5 * C(e) - r * .3], r * .17, fosco(OSSO), { seg: 5 }); } },
  costas(o, r, B, cor) { const m = cor ? fosco(cor) : B; for (let i = 0; i < 5; i++) { const a = .5 - i * .55; espeto(o, [0, C(a - .3) * r * .9, S(a - .3) * r * .9], [0, C(a - .3) * r * 1.5, S(a - .3) * r * 1.5 - r * .15], r * .22, m, { seg: 4 }); } },
  listra(o, r, B, cor) { const m = cor ? fosco(cor) : B; for (const z of [-.62, -.2]) o.toro(r * Math.sqrt(1 - z * z) * 1.03, r * .1, m, { pos: [0, 0, z * r] }, 20); },
  juba(o, r, B, cor) { const m = cor ? fosco(cor) : B; for (let i = 0; i < 13; i++) { const a = i * PI2 / 13; espeto(o, [C(a) * r * .8, S(a) * r * .8, -r * .1], [C(a) * r * 1.45, S(a) * r * 1.45, -r * .35], r * .24, m, { seg: 4 }); } },
  pelo(o, r, B, cor) { const m = cor ? fosco(cor) : B; for (let i = 0; i < 16; i++) { const y = 1 - 2 * (i + .5) / 16, q = Math.sqrt(1 - y * y), a = i * 2.4, v = [C(a) * q, y, S(a) * q]; if (v[1] * .52 + v[2] * .85 > .55) continue; const b = v.map((k, j) => k * r * 1.32 - (j === 1 ? r * .2 : 0)); espeto(o, v.map(k => k * r * .85), b, r * .26, m, { seg: 4 }); } },
  fogo(o, r) { for (let i = 0; i < 7; i++) { const x = (i - 3) * .26; espeto(o, [x * r, r * (.85 - Math.abs(x) * .4), -r * .1], [x * r * 1.4, r * (1.75 + (i % 2) * .3 - Math.abs(x) * .7), -r * .3], r * .24, luz(i % 2 ? '#ffd43b' : '#ff6a2b', 1.9), { fx: [0, .05, 0, 0] }); } },
  gelo(o, r) { for (const [x, z, h] of [[-.5, 0, 1.5], [0, -.2, 1.9], [.5, 0, 1.55], [.2, -.6, 1.6], [-.25, -.6, 1.5]]) espeto(o, [x * r, r * .7, z * r], [x * r * 1.4, r * h, z * r * 1.3], r * .2, mat('#d9f3ff', .1, .1, .7), { seg: 5 }); },
  capuz(o, r, B, cor) { const m = fosco(cor); o.bola(r * .98, m, { pos: [0, r * .32, -r * .16], esc: [1, .82, 1] }, 16); espeto(o, [0, r * .8, -r * .3], [r * .25, r * 1.85, -r * .85], r * .5, m, { seg: 10, mv: ondula([0, r * .9, 0], [r * .25, r * 1.85, -r * .85], 0, .5, r) }); o.toro(r * .92, r * .1, m, { pos: [0, r * .5, -r * .05], rot: [PI / 2 - .3, 0, 0] }, 20); },
  nemes(o, r, B) { const a = fosco('#e8b83a'), z = fosco('#27549c'); for (let i = 0; i < 5; i++) o.toro(r * 1.04 * C(.25 + i * .22), r * .12, i % 2 ? z : a, { pos: [0, r * (.3 + i * .17), -r * .14], rot: [PI / 2 - .25, 0, 0] }, 18); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) o.bola(r * .2, i % 2 ? a : z, { pos: [s * r * (.98 + i * .04), r * (.1 - i * .24), r * .1], esc: [.6, .8, 1.1] }, 7); },
  palha(o, r) { o.cone(r * 1.25, r * .7, fosco('#d8b56a'), { pos: [0, r * 1.2, -r * .1], rot: [-.12, 0, 0] }, 14); o.toro(r * 1.22, r * .05, fosco('#8a6a2c'), { pos: [0, r * .87, -r * .06], rot: [PI / 2 - .12, 0, 0] }, 20); },
  elmo(o, r, B, cor = '#9aa7b8', chifres) { const m = mat(cor, .3, .8, .12); o.bola(r * .96, m, { pos: [0, r * .42, -r * .24], esc: [1, .8, 1] }, 16); o.toro(r * .84, r * .09, M.ouro, { pos: [0, r * .72, -r * .1], rot: [PI / 2 - .42, 0, 0] }, 20); if (chifres) PECA.chifre(o, r, B, 'boi'); },
  faixa(o, r, B, cor) { const m = fosco(cor); for (const [y, g] of [[.75, .15], [-.15, -.2], [-.5, .12]]) o.toro(r * Math.sqrt(1 - y * y) * 1.02, r * .1, m, { pos: [0, y * r, 0], rot: [PI / 2, g, 0] }, 20); for (const s of [-1, 1]) { const a = [s * r * .5, 0, -r * .8], b = [s * r * .8, -r * .3, -r * 2]; o.barra(a, b, r * .1, m, { mv: abana(r, s) }, 5); } },
  arma(o, r, B, K, R, tipo) { const mv = () => [9, 1, R, K], x = r * R, pau = fosco('#7a5230'), aco = mat('#cdd6e0', .25, .85, .15); if (tipo === 'escudo') { o.cil(r * .55, r * .55, r * .12, fosco('#9c3b2e'), { pos: [-x, -r * .3, r * .85], rot: [PI / 2, 0, 0], mv: () => [9, 1, -R, K] }, 14); o.bola(r * .16, M.ouro, { pos: [-x, -r * .3, r * .95], mv: () => [9, 1, -R, K] }, 8); return; }
    o.barra([x, -r * 1, r * .6], [x, r * 1.3, r * .6], r * .09, pau, { mv }, 6); if (tipo === 'lanca') espeto(o, [x, r * 1.2, r * .6], [x, r * 1.85, r * .6], r * .17, aco, { mv }); if (tipo === 'machado') for (const s of [-1, 1]) espeto(o, [x + s * r * .55, r * 1, r * .6], [x, r * 1, r * .6], r * .4, aco, { mv, seg: 4 }); if (tipo === 'clava') { o.bola(r * .34, fosco('#4d3520'), { pos: [x, r * 1.25, r * .6], esc: [1, 1.7, 1], mv }, 9); for (let i = 0; i < 5; i++) espeto(o, [x, r * (1 + i * .15), r * .6], [x + C(i * 2.2) * r * .55, r * (1 + i * .15), r * .6 + S(i * 2.2) * r * .55], r * .1, aco, { mv, seg: 4 }); } if (tipo === 'cajado') { o.toro(r * .3, r * .08, M.ouro, { pos: [x, r * 1.5, r * .6], mv }, 12); o.bola(r * .13, luz('#63ffd0', 2), { pos: [x, r * 1.5, r * .6], mv }, 7); } if (tipo === 'flauta') o.barra([x - r * .6, r * .1, r * .85], [x + r * .5, r * .1, r * .85], r * .1, M.ouro, { mv }, 6); },
  cobras(o, r, B, cor) { const m = fosco(cor || B.cor); for (let i = 0; i < 8; i++) { const a = -.2 + i * (PI + .4) / 7, p0 = [C(a) * r * .75, r * (.35 + S(a) * .5), -r * .1], p1 = [C(a) * r * 1.3, r * (.45 + S(a) * 1.05), -r * .1], p2 = [C(a) * r * 1.5, r * (.5 + S(a) * 1.35), r * .3], mv = ondula(p0, p2, i * 1.3, .8, r); o.tubo([p0, p1, p2], r * .12, m, { mv }, 8, 5); o.bola(r * .19, m, { pos: p2, esc: [1, .8, 1.3], mv }, 8); o.bola(r * .06, luz('#ffe45c', 2), { pos: [p2[0], p2[1] + r * .1, p2[2] + r * .17], mv }, 5); } },
  cabecas(o, r, B, n, cor, rosto) { const m = fosco(cor); const L = n === 2 ? [[-1.15, .45], [1.15, .45]] : [[-1.35, .35], [-.85, 1.2], [.85, 1.2], [1.35, .35]]; for (const [x, y] of L) { o.barra([x * r * .4, y * r * .4, -r * .2], [x * r, y * r, r * .1], r * .24, m, {}, 7); o.bola(r * .5, m, { pos: [x * r, y * r, r * .2] }, 13); rosto(o, r * .5, true, cor, [x * r, y * r, r * .22]); } },
  aro(o, r, B, cor) { o.toro(r * 1.65, r * .1, mat(cor, .25, .6, .4), { rot: [PI / 2 - .3, 0, .2], fx: [0, 0, 1.2, 0] }, 28); },
  cupula(o, r, B, cor) { o.cil(r * 1.75, r * 1.35, r * .3, mat(cor, .3, .8, .15), { pos: [0, -r * .45, 0] }, 20); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; o.bola(r * .13, luz(i % 2 ? '#ffd43b' : '#63ffd0', 2.2), { pos: [C(a) * r * 1.6, -r * .38, S(a) * r * 1.6] }, 6); } },
  lataria(o, r, B) { const m = mat('#aeb8c6', .3, .8, .12); for (const s of [-1, 1]) o.cil(r * .22, r * .22, r * .25, m, { pos: [s * r * 1.05, r * .1, 0], rot: [0, 0, PI / 2] }, 10); o.barra([0, r * .9, 0], [0, r * 1.5, 0], r * .06, m, {}, 5); o.bola(r * .15, luz('#ff4a3a', 2.4), { pos: [0, r * 1.58, 0] }, 7); o.caixa(r * .8, r * .3, r * .2, B, { pos: [0, -r * .5, r * .85] }, .1); },
  gomos(o, r, B, cor) { const m = fosco(cor); for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; o.bola(r * .55, m, { pos: [C(a) * r * .62, 0, S(a) * r * .55], esc: [.8, 1.45, .8] }, 10); } o.barra([0, r * .8, 0], [r * .15, r * 1.35, -r * .1], r * .14, fosco('#4a7a2c'), {}, 6); },
  remendo(o, r) { const m = mat(ESCURO, .7); o.barra([r * .15, r * .98, r * .25], [r * .5, r * .72, r * .55], r * .05, m, {}, 4); for (let i = 0; i < 3; i++) o.barra([r * (.16 + i * .12), r * (1.05 - i * .07), r * (.38 + i * .06)], [r * (.26 + i * .12), r * (.86 - i * .07), r * (.38 + i * .1)], r * .04, m, {}, 4); for (const s of [-1, 1]) o.cil(r * .13, r * .13, r * .4, mat('#8b97a6', .3, .9), { pos: [s * r * 1, r * .05, 0], rot: [0, 0, PI / 2] }, 8); },
  ossos(o, r) { const m = fosco(OSSO); for (const y of [-.2, -.45, -.68]) o.toro(r * Math.sqrt(1 - y * y) * 1.03, r * .07, m, { pos: [0, y * r, 0], rot: [PI / 2, 0, 0] }, 18); },
  cratera(o, r) { const m = mat('#3b1a10', .8); for (const [x, y, z] of [[-.7, .55, .1], [.75, .3, .2], [0, .95, -.2], [-.6, -.5, .5], [.4, -.6, .6], [.2, .2, -1]]) o.toro(r * .2, r * .07, m, { pos: [x * r, y * r, z * r], rot: [PI / 2 - y, x * 1.2, 0] }, 9); },
  olhao(o, r) { const p = [0, r * .62, r * .84]; o.bola(r * .46, mat('#ffffff', .12, 0, .3), { pos: p }, 14); o.bola(r * .25, mat('#7a3b12', .2), { pos: [0, r * .74, r * 1.17] }, 10); o.bola(r * .14, mat('#0a0c12', .1), { pos: [0, r * .8, r * 1.34] }, 8); o.barra([-r * .5, r * 1.12, r * .7], [r * .5, r * 1.12, r * .7], r * .12, mat(ESCURO, .6), {}, 6); o.toro(r * .22, r * .06, mat(ESCURO, .5), { pos: [0, r * .02, r * 1.02], rot: [-.1, 0, 0] }, 10, PI); },
  semCabeca(o, r) { o.toro(r * .5, r * .14, mat(ESCURO, .6), { pos: [0, r * .75, r * .15], rot: [PI / 2 - .4, 0, 0] }, 16); PECA.fogo(o, r * 1.15); },
  petalas(o, r, B, cor) { const m = fosco(cor); for (let i = 0; i < 3; i++) { const a = -.6 + i * .6; espeto(o, [S(a) * r * .3, r * .85, -r * .1], [S(a) * r * 1.2, r * 1.7, -r * .5], r * .3, m, { seg: 4 }); } },
};
// id: [achatamento do corpo, ...peças]; a peça é [nome, ...o que ela pede]. O corpo de polvo e de cobra continua vindo da forma dele
const G = {
  sauva: [0, ['antena'], ['listra'], ['pinca', '#7a2f12']], besouro: [[1.1, .9, 1.1], ['casco', '#3c4f8c'], ['chifre', 'um', '#1b2238'], ['antena']], gafanhoto: [[.9, .95, 1.3], ['antena'], ['asa', 'inseto', '#cfe8a0'], ['costas', '#5f7a22']], vespa: [[.9, .95, 1.2], ['listra', '#1a1206'], ['asa', 'inseto'], ['antena'], ['cauda', 'ferrao', '#d9a520']],
  louva: [[.9, 1.15, .95], ['antena'], ['pinca', '#a8e06a'], ['asa', 'inseto', '#bfe89a']], aracne: ['forma', ['capuz', '#3b2147'], ['petalas', '#c9a7e8']],
  piranha: [[.8, 1, 1.15], ['peixe', '#c92a2a'], ['focinho', .15, '#5c2104', 1]], caranguejo: [[1.3, .8, 1], ['casco', '#d9432c'], ['pinca', '#f06548']], aguaviva: 'forma', moreia: ['forma', ['focinho', .45, '#5d6e2b', 1], ['costas', '#c9d17a']], martelo: [[.95, .95, 1.2], ['peixe', '#5f7488'], ['martelo']], kraken: ['forma', ['cratera'], ['costas']],
  saci: [0, ['capuz', '#d6181f']], curupira: [0, ['fogo'], ['orelha', 'longa', '#3f8f4a']], mula: [[.95, 1, 1.2], ['semCabeca'], ['cauda', 'fogo']], lobisomem: [0, ['pelo', '#5a4a3b'], ['orelha', 'ponta', '#5a4a3b'], ['focinho', .4, '#a08c78', 1], ['cauda', 'peluda', '#5a4a3b']], mapinguari: [[1.05, 1.1, 1], ['pelo', '#4d2b15'], ['olhao']], boitata: ['forma', ['fogo'], ['chifre', 'reto', '#ffd43b']],
  mumia: [0, ['faixa', '#fff8dc'], ['listra', '#c4b58a']], escaravelho: [[1.1, .9, 1.1], ['casco', '#16757a'], ['chifre', 'reto', '#0a4245'], ['asa', 'inseto', '#8ff0e0']], escorpiao: [[1.05, .85, 1.1], ['cauda', 'ferrao'], ['pinca', '#8a6a1c']], gato: [0, ['orelha', 'ponta'], ['nemes'], ['cauda', 'fina']], esfinge: [[1, 1, 1.15], ['nemes'], ['asa', 'pena', '#f3d98a'], ['cauda', 'peluda', '#c99a2e']], anubis: ['bola', ['orelha', 'longa', '#22252f'], ['focinho', .6, '#2f3340'], ['arma', 'cajado'], ['faixa', '#e8b83a']],
  lobo: [0, ['orelha', 'ponta', '#a9c2d6'], ['focinho', .4, '#ffffff'], ['cauda', 'peluda', '#c5d8e6']], draugr: [0, ['elmo', '#7d8ea0', 1], ['arma', 'machado'], ['arma', 'escudo']], gigante: ['bola', ['gelo'], ['costas', '#cfeeff']], corvo: [0, ['bico', '#d9a23a'], ['asa', 'pena', '#1f2430'], ['petalas', '#2b3240']], ieti: ['bola', ['pelo', '#ffffff'], ['chifre', 'boi', '#8fa9bf'], ['focinho', .1, '#8fb4d1']], fenrir: [0, ['juba', '#3d4c61'], ['orelha', 'ponta', '#3d4c61'], ['focinho', .55, '#8fa3bb', 1], ['cauda', 'peluda', '#3d4c61']],
  satiro: ['bola', ['chifre', 'cabra'], ['pelo', '#5b3a1e'], ['arma', 'flauta']], harpia: [0, ['asa', 'pena', '#7b3f70'], ['bico', '#ffd43b'], ['petalas', '#ffd1ee']], ciclope: [[1.05, 1.1, 1], ['olhao'], ['chifre', 'um'], ['arma', 'clava']], esqueleto: ['bola', ['ossos'], ['elmo', '#b08a3e'], ['arma', 'lanca'], ['arma', 'escudo']], medusa: ['forma', ['cobras', '#4c9a3f']], minotauro: [[1.1, 1.05, 1], ['chifre', 'boi'], ['orelha', 'redonda'], ['focinho', .2, '#c98a6a'], ['aroNariz'], ['arma', 'machado']],
  kappa: [0, ['casco', '#2f6b3f'], ['bico', '#e8c84a'], ['prato']], kitsune: [0, ['orelha', 'ponta'], ['focinho', .35, '#ffffff'], ['cauda', 'peluda', '#ff9d4d'], ['caudas']], tanuki: [[1.1, 1.05, 1], ['orelha', 'redonda', '#3d2c18'], ['focinho', .15, '#e0cdb0'], ['palha'], ['cauda', 'peluda', '#6b5236']], lanterna: [[.95, 1.15, .95], ['faixaPapel'], ['fogo']], oni: [[1.1, 1.05, 1], ['chifre', 'reto', '#ffe9a8'], ['presas'], ['arma', 'clava'], ['listra', '#ffd43b']], orochi: ['forma', ['cabecas', 4, '#3f9e8f']],
  morcego: [0, ['asa', 'morcego', '#4a2f80'], ['orelha', 'longa'], ['presas']], abobora: ['gomos', ['gomos', '#ff922b']], zumbi: [0, ['remendo'], ['faixa', '#6b5a48']], armadura: ['bola', ['elmo', '#8d99ab'], ['arma', 'lanca'], ['arma', 'escudo'], ['petalas', '#c92a2a']], colosso: ['bola', ['remendo'], ['elmo', '#5a6b50']], cerbero: [0, ['cabecas', 2, '#8a2f3a'], ['orelha', 'ponta'], ['focinho', .35, '#b8505c', 1], ['cauda', 'fogo']],
  disco: [[.85, .85, .85], ['cupula', '#8fa3b8'], ['antena']], robo: ['forma', ['lataria']], meteoro: [0, ['cratera'], ['fogo']], sombravazio: ['forma', ['aro', '#b197fc'], ['chifre', 'cabra', '#3b2a80']], tita: ['bola', ['elmo', '#7d8b9c', 1], ['lataria'], ['arma', 'machado']], tifao: ['forma', ['asa', 'morcego', '#7a0c1c'], ['chifre', 'boi', '#ffd43b'], ['cobras', '#c92a2a']],
  pulgao: [[.9, .95, 1.2], ['antena']], isopode: [[1, .85, 1.3], ['listra'], ['antena']], fogofatuo: [[.8, .9, .8], ['chamaFria']], gafanhotinho: [[.85, .9, 1.25], ['asa', 'inseto', '#f0dc9a'], ['antena']], caco: ['forma', ['gelo']], serpentinha: ['forma', ['chifre', 'reto', '#ffe066']], espirito: [[.95, 1.15, .95], ['aro', '#ffffff']], aranhinha: ['forma'], nanobot: ['bola', ['lataria']],
  agoureiro: [[1, 1.05, 1], ['asa', 'pena', '#2f2358'], ['bico', '#ffd43b'], ['juba', '#b9a3e8'], ['petalas', '#5f3dc4']],
};
Object.assign(PECA, {
  martelo(o, r, B) { const m = fosco('#8296ab'); o.bola(r * .5, m, { pos: [0, r * .55, r * .55], esc: [3, .6, .8] }, 14); for (const s of [-1, 1]) { o.bola(r * .24, mat('#fff', .12, 0, .3), { pos: [s * r * 1.4, r * .66, r * .75] }, 10); o.bola(r * .13, mat('#0a0c12', .1), { pos: [s * r * 1.42, r * .72, r * .95] }, 7); } },
  aroNariz(o, r) { o.toro(r * .16, r * .05, M.ouro, { pos: [0, -r * .02, r * 1.4] }, 12); },
  prato(o, r) { o.cil(r * .5, r * .4, r * .12, mat('#9be7ff', .1, 0, .6), { pos: [0, r * 1.02, 0] }, 14); for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; espeto(o, [C(a) * r * .5, r, S(a) * r * .5], [C(a) * r * .85, r * .75, S(a) * r * .85], r * .12, mat(ESCURO, .7), { seg: 4 }); } },
  caudas(o, r) { for (const s of [-1, 1]) { const f = [s * r * 1.05, r * .75, -r * 1.9], mv = abana(r, s); o.tubo([[0, 0, -r * .8], [s * r * .6, r * .2, -r * 1.4], f], r * .15, fosco('#ff9d4d'), { mv }, 8, 5); o.bola(r * .38, fosco('#ff9d4d'), { pos: f, esc: [.8, 1.2, .9], mv }, 10); o.bola(r * .2, fosco('#fff'), { pos: [f[0], f[1] + r * .32, f[2]], mv }, 7); } },
  faixaPapel(o, r) { for (const y of [-.6, -.2, .2, .6]) o.toro(r * Math.sqrt(1 - y * y * .7) * .98, r * .05, fosco('#7a1a08'), { pos: [0, y * r * 1.12, 0], rot: [PI / 2, 0, 0] }, 18); for (const s of [-1, 1]) o.cil(r * .5, r * .5, r * .2, mat(ESCURO, .5), { pos: [0, s * r * 1.12, 0] }, 14); },
  presas(o, r) { for (const s of [-1, 1]) espeto(o, [s * r * .26, r * .1, r * .98], [s * r * .34, r * .5, r * 1.15], r * .1, M.branco, { seg: 5 }); },
  chamaFria(o, r) { for (let i = 0; i < 5; i++) { const x = (i - 2) * .3; espeto(o, [x * r, r * .6, 0], [x * r * 1.3, r * (2.1 - Math.abs(x) * 1.4), -r * .2], r * .3, luz(i % 2 ? '#d6fff2' : '#3ff0c0', 1.7), { fx: [0, .06, 0, 0] }); } },
});
// ---------- dinossauros de duas pernas: corpo inteiro próprio, sem a bola nem as luvas dos outros ----------
// de perfil é tronco deitado para a frente, cabeça grande e cauda reta fazendo contrapeso; por isso ele também vira mais de lado ao andar (vira)
const TEROPODE = {
  trex: { largo: 1, pescoco: [0, .82, .98], gordo: .4, cabeca: [0, 1.16, 1.3], cab: 1, coxa: 1, braco: .5, grosso: .5, cauda: 1.62, garra: 0, barriga: '#e2b07a', faixa: 1, coroa: [1.5, 1.05, .8], pe: 1.52 },
  raptor: { largo: .74, pescoco: [0, .98, .86], gordo: .24, cabeca: [0, 1.28, 1.14], cab: .72, coxa: .72, braco: 1, grosso: .3, cauda: 1.9, garra: 1, barriga: '#ffe0b0', faixa: 1, crista: '#c2362b', pe: 1.45 },
  compy: { largo: .72, pescoco: [0, .98, .74], gordo: .22, cabeca: [0, 1.26, .98], cab: .78, coxa: .7, braco: .8, grosso: .28, cauda: 1.8, garra: 0, barriga: '#fff0c4', faixa: 0, crista: '#5f8a3a', pe: 1.4 },
};
function teropode(o, r, id, A, B, bravo) {
  const p = TEROPODE[id], q = p.largo, K = r / 40, P = (x, y, z) => [x * r, y * r, z * r], pele = fosco(A.cor), lombo = fosco(B.cor), clara = fosco(p.barriga), garra = mat('#2a1c14', .4), dente = mat('#fffaf0', .3, 0, .3);
  const leve = !bravo, sg = v => leve ? Math.round(v * .72) : v; // o que vem em bando tem menos divisões: são dezenas na tela
  // tronco: quadril, peito mais alto e barriga clara
  o.bola(r * .8 * q, pele, { pos: P(0, .02, -.25), esc: [.86, .92, 1.15] }, sg(18)); o.bola(r * .66 * q, pele, { pos: P(0, .3, .42), esc: [.92, .95, 1.1], rot: [-.35, 0, 0] }, sg(16)); o.bola(r * .62 * q, clara, { pos: P(0, .02, .32), esc: [.86, .86, 1.25], rot: [-.4, 0, 0] }, sg(14));
  o.barra(P(0, .34, .55), p.pescoco.map(v => v * r), r * (p.gordo + .1), pele, {}, sg(10), r * p.gordo); o.bola(r * p.gordo * 1.04, pele, { pos: p.pescoco.map(v => v * r) }, sg(12));
  // cauda que afina, dura e quase reta: é ela que equilibra a cabeça
  const n = leve ? 5 : 7, mv = abana(r, 0, .75, p.cauda), fio = i => { const k = i / n; return [0, r * (.08 + .3 * k * k), -r * (.72 + p.cauda * k)]; }, raio = i => r * (p.grosso * (1 - i / n) ** .85 + .035);
  for (let i = 0; i < n; i++) o.barra(fio(i), fio(i + 1), raio(i), i % 2 && p.faixa ? lombo : pele, { mv }, sg(9), raio(i + 1));
  // listras e escamas do lombo
  if (p.faixa) for (const [y, z, g] of [[.1, -.62, .7], [.13, -.22, .75], [.36, .2, .64]]) o.toro(r * g * q * .96, r * .07, lombo, { pos: P(0, y, z), rot: [z > 0 ? -.3 : 0, 0, 0], esc: [.9, .94, 1] }, sg(18));
  for (let i = 0; i < 6; i += leve ? 2 : 1) { const z = .55 - i * .3, y = (z > 0 ? .3 + .62 * q + z * .1 : .06 + .74 * q - Math.abs(z + .1) * .06); espeto(o, P(0, y - .08, z), P(0, y + .2, z - .16), r * .11, lombo, { seg: 4 }); }
  // pernas de verdade: coxa grossa, canela para trás e pé de três dedos com garra
  for (const s of [-1, 1]) {
    const f = s > 0 ? 0 : PI, h = P(s * .6 * q, -.1, -.2), j = P(s * .68 * q, -.72, .1), t = P(s * .7 * q, -1.12, -.28), d = P(s * .7 * q, -p.pe + .12, .06), w = (x, y) => lim((-y - r * .05) / (r * 1.1)), perna = (x, y) => [1, w(x, y), f, K];
    o.bola(r * .5 * p.coxa, pele, { pos: P(s * .6 * q, -.28, -.12), esc: [.66, 1.15, .92], rot: [-.35, 0, 0], mv: perna }, sg(13)); o.barra(h, j, r * .3 * p.coxa, pele, { mv: perna }, 8, r * .23 * p.coxa); o.barra(j, t, r * .22 * p.coxa, pele, { mv: perna }, 8, r * .15 * p.coxa); o.barra(t, d, r * .16 * p.coxa, lombo, { mv: perna }, 7, r * .17 * p.coxa);
    o.bola(r * .25 * p.coxa, lombo, { pos: [d[0], d[1] - r * .02, d[2] + r * .08], esc: [1.1, .5, 1.3], mv: perna }, 9);
    for (const k of [-1, 0, 1]) { const a = [d[0] + k * r * .13 * p.coxa, d[1] - r * .03, d[2] + r * .2], b = [d[0] + k * r * .25 * p.coxa, d[1] - r * .08, d[2] + r * (.58 - Math.abs(k) * .08) * (.6 + .4 * p.coxa)]; o.barra(a, b, r * .1 * p.coxa, lombo, { mv: perna }, sg(6)); if (!leve) espeto(o, b, [b[0], b[1] - r * .02, b[2] + r * .2], r * .08, garra, { mv: perna, seg: 5 }); }
    if (p.garra) espeto(o, [d[0] - s * r * .12, d[1] + r * .04, d[2] + r * .16], [d[0] - s * r * .16, d[1] + r * .36, d[2] + r * .36], r * .08, garra, { mv: perna, seg: 5 }); // a garra em foice do raptor
    // bracinhos: curtos no tiranossauro, compridos no raptor
    const L = p.braco, om = P(s * .52 * q, .22, .78), co = P(s * (.66 * q), .22 - .26 * L, .82 + .1 * L), ma = P(s * .58 * q, .2 - .22 * L, .9 + .42 * L), bra = (x, y, z) => [9, .22 * lim((z - om[2]) / (ma[2] - om[2])), s, K];
    o.barra(om, co, r * .12, pele, { mv: bra }, 6, r * .09); o.barra(co, ma, r * .09, pele, { mv: bra }, 6, r * .07); for (const k of [-1, 1]) espeto(o, ma, [ma[0] + k * r * .07, ma[1] - r * .1, ma[2] + r * .17], r * .055, garra, { mv: bra, seg: 4 });
  }
  // cabeça: crânio, focinho comprido, mandíbula que abre no rugido (tipo 10: gira em volta da dobra)
  const c = p.cab, H = (x, y, z) => [x * c * r, (p.cabeca[1] + y * c) * r, (p.cabeca[2] + z * c) * r], dobra = H(0, -.16, .02), queixo = fixa10(dobra[1] / 40, dobra[2] / 40), fino = id === 'trex' ? 1 : .74;
  o.bola(r * .47 * c, pele, { pos: H(0, .06, 0), esc: [1, .86, 1.06] }, sg(15)); o.caixa(r * .66 * c * fino, r * .38 * c, r * .98 * c, pele, { pos: H(0, .06, .56), rot: [.07, 0, 0] }, r * .12 * c); o.bola(r * .3 * c * fino, pele, { pos: H(0, .05, 1), esc: [1.06, .68, .62] }, 11);
  o.caixa(r * .56 * c * fino, r * .1 * c, r * .86 * c, mat('#5a0d14', .6), { pos: H(0, -.14, .54) }, r * .02);
  o.caixa(r * .56 * c * fino, r * .17 * c, r * 1 * c, pele, { pos: H(0, -.33, .5), rot: [.2, 0, 0], mv: queixo }, r * .06 * c); o.caixa(r * .36 * c * fino, r * .06 * c, r * .74 * c, mat('#e2566a', .5), { pos: H(0, -.24, .52), rot: [.2, 0, 0], mv: queixo }, r * .02);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i += leve ? 2 : 1) { const z = .3 + i * .19, x = s * (.29 * fino - (i === 4 ? .05 : 0)); espeto(o, H(x, -.08, z), H(x * .98, -.3 + (i % 2) * .05, z), r * .062 * c, dente, { seg: 4 }); if (i < 4) espeto(o, H(x * .82, -.3 - i * .035, z + .1), H(x * .82, -.13 - i * .035, z + .1), r * .05 * c, dente, { mv: queixo, seg: 4 }); }
    // olho de lado e para cima, com pupila em fenda: aparece de perfil e de cima
    const olho = H(s * .34, .27, .16), mvO = () => [6, 0, 0, olho[1] / 40];
    o.bola(r * .185 * c, mat(bravo ? '#ffe14d' : '#ffffff', .12, 0, .55), { pos: olho, mv: mvO }, 11); o.bola(r * .1 * c, mat('#0a0c12', .1), { pos: H(s * .43, .33, .25), esc: [.8, 1.15, .8], mv: mvO }, 8); o.bola(r * .035 * c, luz('#ffffff', 2), { pos: H(s * .46, .41, .28), mv: mvO }, 5);
    o.barra(H(s * .46, .5, .02), H(s * .2, .36, .5), r * (bravo ? .1 : .055) * c, lombo, {}, 6); o.bola(r * .05 * c, garra, { pos: H(s * .13 * fino, .2, 1.05) }, 6);
  }
  if (p.crista) for (let i = 0; i < 5; i += leve ? 2 : 1) espeto(o, H(0, .34 - i * .1, .1 - i * .15), H(0, .82 - i * .12, -.2 - i * .24), r * (leve ? .15 : .11), fosco(p.crista), { seg: 4 });
  else for (const s of [-1, 1]) espeto(o, H(s * .3, .36, .02), H(s * .4, .62, -.12), r * .1, lombo, { seg: 5 });
  return { pronto: true, inteiro: true, bola: false, esc: [1, 1, 1], coroa: p.coroa, anda: id === 'trex' ? 'trex' : 'raptor', vira: 1.12, pe: p.pe };
}
const fixa10 = (y, z) => () => [10, 1, y, z];
// ---------- corpo inteiro próprio: os de quatro patas, o ovo e a serpente emplumada ----------
// ovo esticado de a até b (pena, folha, placa); chato = espessura
const lasca = (o, a, b, larg, chato, m, op = {}, seg = 9) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); o.bola(1, m, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], esc: [larg, h / 2, chato], rot: [e.x, e.y, e.z], ...op }, seg); };
// o que todo corpo próprio usa: pontos em raios, olho que pisca e perna grossa de quadrúpede
function kitBicho(o, r, bravo) {
  const K = r / 40, P = (x, y, z) => [x * r, y * r, z * r], leve = !bravo, sg = v => leve ? Math.round(v * .72) : v;
  const olho = (p, q, s, cor = '#ffffff') => { const c = P(...p), mv = () => [6, 0, 0, c[1] / 40]; o.bola(r * q, mat(cor, .12, 0, .55), { pos: c, mv }, 10); o.bola(r * q * .56, mat('#0a0c12', .1), { pos: P(p[0] + s * q * .34, p[1] + q * .34, p[2] + q * .66), mv }, 8); o.bola(r * q * .2, luz('#ffffff', 2), { pos: P(p[0] + s * q * .5, p[1] + q * .8, p[2] + q * .8), mv }, 5); if (bravo) o.barra(P(p[0] + s * q * 1.1, p[1] + q * 1.25, p[2] + q * .3), P(p[0] - s * q * .8, p[1] + q * .8, p[2] + q * .9), r * q * .3, mat(ESCURO, .5), {}, 5); };
  const pata = (alto, pe, grosso, fase, pele, unha) => { const w = ponta(P(...alto), P(...pe)), mv = (x, y, z) => [1, w(x, y, z), fase, K]; o.barra(P(...alto), P(pe[0], pe[1] + .1, pe[2]), r * grosso * 1.15, pele, { mv }, sg(9), r * grosso * .86); o.cil(r * grosso * .86, r * grosso * 1.08, r * .2, pele, { pos: P(pe[0], pe[1] + .1, pe[2]), mv }, sg(10)); for (const k of [-1, 0, 1]) o.bola(r * grosso * .34, unha, { pos: P(pe[0] + k * grosso * .6, pe[1] + .05, pe[2] + grosso * (.92 - Math.abs(k) * .22)), mv }, 6); };
  return { K, P, leve, sg, olho, pata };
}
const PROPRIO = {
  // Tricerátopo: gola grande com bicos na borda, três chifres para a frente, bico e quatro patas
  tricera(o, r, A, B, bravo) {
    const { P, sg, olho, pata } = kitBicho(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), clara = fosco('#d8cfa0'), gola = fosco('#d9803c'), borda = fosco('#6f7d50'), chifre = mat('#fbf1d6', .35, 0, .25), bico = mat('#6b5326', .4);
    o.bola(r * .84, pele, { pos: P(0, -.08, -.55), esc: [1.02, .88, 1.22] }, sg(19)); o.bola(r * .66, pele, { pos: P(0, -.05, .18), esc: [1.04, .95, 1] }, sg(16)); o.bola(r * .7, clara, { pos: P(0, -.3, -.4), esc: [1.02, .7, 1.3] }, sg(13));
    for (const [y, z, q] of [[.64, -.35, .2], [.6, -.78, .19], [.42, -1.18, .15]]) o.bola(r * q, borda, { pos: P(0, y, z), esc: [1.3, .55, 1.1] }, 7);
    for (const [s, z, f] of [[-1, .28, 0], [1, .28, PI], [-1, -1.02, PI], [1, -1.02, 0]]) pata([s * .55, -.35, z], [s * .78, -1.2, z + .06], .26, f, pele, chifre);
    { const mv = abana(r, 0, 1.35, 1.15), pts = [[0, -.1, -1.4], [0, -.3, -1.9], [0, -.52, -2.3], [0, -.62, -2.65]]; for (let i = 0; i < 3; i++) o.barra(P(...pts[i]), P(...pts[i + 1]), r * (.34 - i * .11), i === 1 ? lombo : pele, { mv }, sg(9), r * (.23 - i * .1)); }
    // gola: escudo redondo deitado para trás, laranja por dentro, com os bicos claros na borda
    const c = [0, .46, .62], inc = -.55, no = (x, y, f = 0) => [c[0] + x, c[1] + y * C(inc) - f * S(inc), c[2] + y * S(inc) + f * C(inc)];
    o.bola(r, borda, { pos: P(...c), esc: [1.14, 1, .13], rot: [inc, 0, 0] }, sg(20)); o.bola(r * .8, gola, { pos: P(...no(0, .04, .07)), esc: [1.14, 1, .13], rot: [inc, 0, 0] }, sg(17));
    for (let i = 0; i < 9; i++) { const a = -.22 + i * (PI + .44) / 8, x = C(a), y = S(a); espeto(o, P(...no(x * 1.04, y * .92)), P(...no(x * 1.36, y * 1.22)), r * .13, chifre, { seg: 4 }); }
    // cabeça baixa na frente da gola, focinho e bico em gancho
    o.bola(r * .5, pele, { pos: P(0, .02, 1.05), esc: [.98, .88, 1.02] }, sg(16)); o.barra(P(0, -.02, 1.15), P(0, -.22, 1.72), r * .38, pele, {}, sg(10), r * .24); o.bola(r * .25, pele, { pos: P(0, -.22, 1.72), esc: [1, .9, .9] }, sg(10));
    espeto(o, P(0, -.16, 1.78), P(0, -.56, 2.02), r * .2, bico, { seg: 5 }); o.caixa(r * .34, r * .14, r * .6, lombo, { pos: P(0, -.44, 1.45), rot: [.22, 0, 0], mv: fixa10(-.32 * r / 40, 1.1 * r / 40) }, r * .05);
    espeto(o, P(0, .02, 1.6), P(0, .68, 1.84), r * .15, chifre, { seg: 6 }); // chifre do nariz
    for (const s of [-1, 1]) { o.barra(P(s * .27, .26, 1.18), P(s * .55, .92, 1.45), r * .19, chifre, {}, sg(8), r * .12); espeto(o, P(s * .545, .9, 1.44), P(s * .72, 1.4, 2.12), r * .122, chifre, { seg: sg(8) }); o.bola(r * .06, mat(ESCURO, .5), { pos: P(s * .12, -.1, 1.93) }, 5); olho([s * .42, .14, 1.3], .15, s); }
    return { coroa: [1.35, .5, .75], anda: 'quadru', vira: .95, pe: 1.22 };
  },
  // Anquilossauro: baixo e largo, casca em fileiras de placas, espinhos só na beirada e a clava na ponta da cauda
  anquilo(o, r, A, B, bravo) {
    const { P, sg, olho, pata } = kitBicho(o, r, bravo), pele = fosco(A.cor), lombo = fosco('#7a5c36'), clara = fosco('#d8c08c'), placa = mat('#ead8a8', .45, 0, .18), ponta_ = mat('#fbf1d6', .35, 0, .25), bico = mat('#4a3818', .45);
    const c = [0, -.2, -.4], e = [1.2, .7, 1.22];
    o.bola(r, lombo, { pos: P(...c), esc: e }, sg(21)); o.bola(r * .9, clara, { pos: P(0, -.42, -.4), esc: [1.14, .5, 1.18] }, sg(15));
    // placas em fileiras atravessadas: é o que faz a casca, e não um ouriço
    [-.7, -.25, .2, .65].forEach((az, j) => { const lista = j % 2 ? [-.78, -.26, .26, .78] : [-1.02, -.52, 0, .52, 1.02]; for (const ax of lista) { const n = [S(ax) * C(az), C(ax) * C(az), S(az)], p = [c[0] + n[0] * e[0] * .97, c[1] + n[1] * e[1] * .97, c[2] + n[2] * e[2] * .97], m = [n[0] / e[0], n[1] / e[1], n[2] / e[2]], l = Math.hypot(...m); espeto(o, P(...p), P(...p.map((v, i) => v + m[i] / l * .12)), r * .22, placa, { seg: 5 }); } });
    for (const s of [-1, 1]) for (const [z, x] of [[.3, 1.04], [-.15, 1.17], [-.62, 1.17], [-1.08, 1]]) espeto(o, P(s * (x - .1), -.34, z), P(s * (x + .34), -.4, z - .18), r * .17, ponta_, { seg: 5 });
    for (const [s, z, f] of [[-1, .28, 0], [1, .28, PI], [-1, -1.05, PI], [1, -1.05, 0]]) pata([s * .72, -.5, z], [s * 1.02, -1.02, z + .08], .24, f, pele, ponta_);
    { const mv = abana(r, 0, 1.1, 1.9), pts = [[0, -.3, -1.45], [0, -.26, -1.95], [0, -.08, -2.4], [0, .12, -2.75]]; for (let i = 0; i < 3; i++) o.barra(P(...pts[i]), P(...pts[i + 1]), r * (.3 - i * .06), pele, { mv }, sg(9), r * (.24 - i * .05));
      o.bola(r * .46, placa, { pos: P(0, .2, -2.98), mv }, sg(14)); for (const s of [-1, 1]) o.bola(r * .26, ponta_, { pos: P(s * .4, .2, -2.95), mv }, sg(11)); o.bola(r * .24, lombo, { pos: P(0, .14, -2.68), mv }, sg(10)); }
    // cabeça triangular, baixa, com os dois chifres dos cantos para trás
    o.barra(P(0, -.24, .55), P(0, -.2, 1.05), r * .42, pele, {}, sg(10), r * .36); o.bola(r * .42, pele, { pos: P(0, -.18, 1.12), esc: [1.28, .76, 1.02] }, sg(15)); o.barra(P(0, -.2, 1.2), P(0, -.38, 1.68), r * .34, pele, {}, sg(9), r * .2);
    o.bola(r * .21, bico, { pos: P(0, -.4, 1.7), esc: [1.1, .7, .9] }, sg(9)); o.bola(r * .3, placa, { pos: P(0, .08, 1.1), esc: [1.3, .38, 1] }, 9);
    for (const s of [-1, 1]) { espeto(o, P(s * .36, -.02, .98), P(s * .9, .22, .62), r * .17, ponta_, { seg: 5 }); espeto(o, P(s * .4, -.3, 1.16), P(s * .82, -.42, .98), r * .12, ponta_, { seg: 4 }); olho([s * .37, .02, 1.36], .14, s); }
    return { coroa: [.95, .75, .7], anda: 'quadru', vira: .95, pe: 1.04 };
  },
  // Dino-ovo: meio ovo rachado com o filhote saindo, o chapéu de casca e os pés furando por baixo
  dinoovo(o, raio, A, B, bravo) {
    const r = raio * 1.22, { K, P, sg, olho } = kitBicho(o, r, bravo), casca = mat(A.cor, .5, 0, .22), dentro = mat('#cfae6e', .7, 0, .2), pinta = fosco('#b98a4a'), risco = mat(B.cor, .7), verde = fosco('#7fbf45'), verdeC = fosco('#c9e58a'), pe = fosco('#c9782f'), unha = mat('#fff3d6', .4), garra = mat('#2a1c14', .4);
    o.torno([[0, -.92], [.5, -.85], [.84, -.55], [.98, -.14], [.95, .12]].map(p => P(p[0], p[1], 0).slice(0, 2)), casca, {}, sg(19)); o.cil(r * .93, r * .93, r * .04, mat('#7a5a30', .8), { pos: P(0, .06, 0) }, sg(19));
    { const n = 9, v = []; for (let i = 0; i <= 2 * n; i++) { const a = i * PI / n + .2, alto = i % 2 ? .5 + (i % 4 === 1 ? .1 : 0) : .14, q = i % 2 ? .93 : .955; v.push([P(C(a) * .95, .1, S(a) * .95), P(C(a) * q, alto, S(a) * q)]); }
      const tiras = fora => { const t = []; for (let i = 0; i < 2 * n; i++) { const [b0, t0] = v[i], [b1, t1] = v[i + 1]; for (const tri of [[b0, t0, t1], [b0, t1, b1]]) t.push(...(fora ? tri : [tri[0], tri[2], tri[1]]).flat()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); return g; };
      o.add(tiras(true), casca).add(tiras(false), dentro); }
    for (const [a, y, q] of [[.5, -.3, .19], [2.6, -.42, .16], [1.15, -.62, .13], [3.9, -.2, .2], [5.3, -.4, .17]]) { const R = y < -.5 ? .82 : .95; o.bola(r * q, pinta, { pos: P(C(a) * R, y, S(a) * R), esc: [1, 1.15, .4], rot: [0, PI / 2 - a, 0] }, 8); }
    { const t = [[-.12, .18, .97], [.06, -.08, 1.0], [-.1, -.28, .97], [.04, -.52, .86]]; for (let i = 0; i < 3; i++) o.barra(P(...t[i]), P(...t[i + 1]), r * .038, risco, {}, 4); }
    // o filhote: cabeçona verde, focinho e olhos grandes
    o.bola(r * .66, verde, { pos: P(0, .56, .06), esc: [1, .95, 1] }, sg(19)); o.bola(r * .4, verde, { pos: P(0, .44, .66), esc: [1.05, .72, 1.12] }, sg(15)); o.bola(r * .32, verdeC, { pos: P(0, .28, .66), esc: [1, .5, 1.05], mv: fixa10(.34 * K, .3 * K) }, sg(11)); o.bola(r * .25, verdeC, { pos: P(0, .12, .7), esc: [1.3, 1, .7] }, sg(9));
    for (const s of [-1, 1]) { o.bola(r * .06, garra, { pos: P(s * .13, .6, 1.02) }, 5); olho([s * .32, .86, .5], .22, s); o.bola(r * .09, mat('#ff9f8a', .4, 0, .2), { pos: P(s * .52, .5, .52) }, 6);
      // mãozinhas segurando a borda
      const br = () => [9, .18, s, K]; o.barra(P(s * .5, .24, .66), P(s * .72, .42, .9), r * .12, verde, { mv: br }, 6); o.bola(r * .15, verde, { pos: P(s * .73, .43, .93), esc: [1, .8, 1], mv: br }, 8); for (const k of [-1, 1]) espeto(o, P(s * .73 + k * .07, .4, 1.02), P(s * .73 + k * .1, .28, 1.14), r * .05, unha, { mv: br, seg: 4 });
      // pés que furaram o fundo do ovo
      const f = s > 0 ? PI : 0, w = ponta(P(s * .36, -.6, .15), P(s * .5, -1.14, .35)), mv = (x, y, z) => [1, w(x, y, z), f, K]; o.barra(P(s * .36, -.62, .15), P(s * .5, -1.06, .3), r * .17, pe, { mv }, 7, r * .13); o.bola(r * .22, pe, { pos: P(s * .5, -1.1, .42), esc: [1.15, .55, 1.3], mv }, 9); for (const k of [-1, 0, 1]) o.bola(r * .09, unha, { pos: P(s * .5 + k * .15, -1.13, .68 - Math.abs(k) * .06), mv }, 5); }
    // chapéu de casca, torto na cabeça
    { const n = 8, q = new T.Euler(-.42, 0, .2), em = (th, a) => { const v = new T.Vector3(C(a) * S(th), C(th), S(a) * S(th)).multiplyScalar(.71).applyEuler(q); return P(v.x, v.y + .6, v.z - .02); }, t = [], topo = em(0, 0);
      for (let i = 0; i < 2 * n; i++) { const a = i * PI / n, b = a + PI / n, m0 = em(.55, a), m1 = em(.55, b), e0 = em(i % 2 ? 1.28 : .86, a), e1 = em(i % 2 ? .86 : 1.28, b); for (const tri of [[topo, m1, m0], [m0, m1, e1], [m0, e1, e0]]) t.push(...tri.flat()); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); o.add(g, casca); }
    // rabinho saindo por trás
    { const mv = abana(r, 0, .8, .8); o.barra(P(0, -.22, -.85), P(0, -.12, -1.3), r * .24, verde, { mv }, 8, r * .14); espeto(o, P(0, -.13, -1.26), P(0, .26, -1.72), r * .14, verde, { mv, seg: 7 }); }
    return { coroa: [1.95, .05, .85], anda: 'dupla', pe: 1.43 };
  },
  // Quetzalcóatl: serpente comprida em S, pescoço erguido, penas coloridas na nuca, nas asas e na ponta da cauda
  quetzal(o, r, A, B, bravo) {
    const { K, P, sg, olho } = kitBicho(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), barriga = fosco('#f2d36b'), rubi = mat('#e8315f', .45, 0, .3), ouro = mat('#ffb62e', .45, 0, .3), turq = mat('#1fd0d6', .45, 0, .3), pena = [rubi, turq, ouro], boca = mat('#7a1020', .6), lingua = mat('#ff4d6d', .5, 0, .3), dente = mat('#fffaf0', .3, 0, .3);
    const curva = new T.CatmullRomCurve3([[0, .92, .92], [0, .5, .62], [0, -.2, .55], [.1, -.7, .3], [.72, -.86, -.15], [.95, -.88, -.75], [.35, -.88, -1.12], [-.55, -.88, -1.3], [-.98, -.86, -1.8], [-.6, -.82, -2.35], [.1, -.72, -2.55], [.55, -.45, -2.85]].map(p => new T.Vector3(...p))), n = 22;
    const em = k => curva.getPointAt(k).toArray(), raio = k => k < .5 ? .36 + .1 * S(k * PI) : .46 - .36 * ((k - .5) / .5);
    const onda = (x, y, z) => [3, lim((.25 * r - z) / (2.8 * r)), 0, K * .55];
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; o.barra(P(...em(a)), P(...em(b)), r * raio(a), i % 3 === 2 ? lombo : pele, { mv: onda }, 8, r * raio(b)); if (i % 2 === 0 && i > 4 && i < 20) { const p = em(a), q = em(b), h = raio(a); lasca(o, P(p[0], p[1] + h * .78, p[2]), P(q[0] * 1.02, q[1] + h + .3, q[2] - .06), r * .11, r * .05, pena[(i / 2) % 3], { mv: onda }, 6); } }
    for (let i = 0; i < 6; i++) { const a = i / 11, p = em(a); o.bola(r * raio(a) * .7, barriga, { pos: P(p[0], p[1] - (a < .2 ? 0 : raio(a) * .5), p[2] + (a < .2 ? raio(a) * .5 : 0)), mv: onda }, 7); }
    // leque de penas na ponta da cauda
    { const f = em(1); [[-.55, .55, -.25], [-.2, .85, -.4], [.3, .8, -.55], [.7, .42, -.45], [.8, .05, -.1]].forEach((d, i) => lasca(o, P(...f), P(f[0] + d[0], f[1] + d[1], f[2] + d[2]), r * .15, r * .05, pena[i % 3], { mv: onda }, 6)); }
    // asas de penas, abertas para os lados
    for (const s of [-1, 1]) [[1.85, .7, -.35], [1.95, .3, -.75], [1.78, -.05, -1.08], [1.42, -.3, -1.3]].forEach((t, i) => { const a = [s * .28, -.05 - i * .06, .2 - i * .08], b = [s * t[0], t[1], t[2]], w = ponta(P(...a), P(...b)), mv = (x, y, z) => [2, w(x, y, z), s, .75 * K]; lasca(o, P(...a), P(...b), r * (.22 - i * .01), r * .05, i % 2 ? turq : rubi, { mv }, 6); lasca(o, P(...a), P(...a.map((v, j) => v + (b[j] - v) * .55)), r * .18, r * .09, i % 2 ? ouro : pele, { mv }, 6); });
    // penacho da nuca: penas compridas jogadas para trás
    for (let i = -3; i <= 3; i++) { const u = Math.abs(i), a = [i * .09, 1.38 - u * .08, .98], b = [i * .36, 2.02 - u * .3, .3 - u * .04]; lasca(o, P(...a), P(...b), r * .13, r * .055, pena[(i + 3) % 3], { mv: ondula(P(...a), P(...b), i, .35, r) }, 6); }
    // cabeça de cobra: comprida e chata, boca aberta, presas e língua bipartida
    const H = (x, y, z) => P(x * 1.22, 1.08 + (y - 1.08) * 1.22, 1.08 + (z - 1.1) * 1.22), h = r * 1.22, mand = fixa10((1.08 + (.9 - 1.08) * 1.22) * K, (1.08 + (.95 - 1.1) * 1.22) * K);
    o.bola(h * .44, pele, { pos: H(0, 1.08, 1.1), esc: [1.02, .78, 1.1] }, sg(17)); o.barra(H(0, 1.1, 1.3), H(0, 1.02, 2.0), h * .32, pele, {}, sg(11), h * .2); o.bola(h * .21, pele, { pos: H(0, 1.02, 2.0), esc: [1.08, .82, 1] }, sg(11));
    o.caixa(h * .36, h * .07, h * .72, boca, { pos: H(0, .86, 1.6), rot: [.1, 0, 0] }, h * .02);
    o.barra(H(0, .84, 1.12), H(0, .66, 1.9), h * .24, barriga, { mv: mand }, sg(9), h * .13); o.bola(h * .13, barriga, { pos: H(0, .66, 1.9), mv: mand }, 8);
    for (const s of [-1, 1]) { o.barra(H(0, .76, 1.75), H(s * .06, .7, 2.2), h * .045, lingua, { mv: mand }, 5); espeto(o, H(s * .05, .7, 2.18), H(s * .24, .7, 2.5), h * .045, lingua, { mv: mand, seg: 4 }); espeto(o, H(s * .17, .92, 1.88), H(s * .18, .6, 1.94), h * .06, dente, { seg: 5 });
      o.bola(h * .045, boca, { pos: H(s * .1, 1.14, 2.14) }, 5); olho([s * .37, 1.35, 1.38], .2, s, '#ffe14d'); o.barra(H(s * .44, 1.48, 1.24), H(s * .2, 1.38, 1.66), h * .06, lombo, {}, 5); }
    return { coroa: [1.66, .96, .6], anda: 'serpente', vira: 1.05, pe: 1.34 };
  },
};
const SEM_ROSTO = new Set(['mapinguari', 'ciclope', 'martelo', 'mula']);
// monta o corpo e as peças; devolve true se o rosto já está pronto. "forma" desenha o corpo comum da família
export function corpoDoMundo(o, r, id, forma, A, B, R, rosto, comum, bravo) {
  if (TEROPODE[id]) return teropode(o, r, id, A, B, bravo);
  if (PROPRIO[id]) return { pronto: true, inteiro: true, bola: false, esc: [1, 1, 1], ...PROPRIO[id](o, r, A, B, bravo) };
  const g = G[id]; if (!g) return null; const [base, ...pecas] = g === 'forma' ? ['forma'] : g; let pronto = false, e = [1, 1, 1];
  if (base === 'forma') pronto = !!comum(); else if (base === 'gomos') o.bola(r * .9, A, {}, 14); else { e = Array.isArray(base) ? base : e; o.bola(r, A, { esc: e, fx: [.01, 0, 0, 0] }, 20); }
  for (const [n, ...x] of pecas) { if (n === 'pinca') PECA.pinca(o, r, B, r / 40, R, ...x); else if (n === 'arma') PECA.arma(o, r, B, r / 40, R, ...x); else if (n === 'cabecas') PECA.cabecas(o, r, B, ...x, rosto); else PECA[n](o, r, B, ...x); }
  return { pronto: pronto || SEM_ROSTO.has(id), esc: e, bola: base !== 'forma' };
}
