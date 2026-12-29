// Os 5 mapas de rota fixa em 3D: estrada, paisagem do tabuleiro, moldura natural no lugar da muralha e o terreno em volta.
// Tudo o que é parado entra na geometria única da arena; só o que se mexe (nuvens, sombra de nuvem, balão) fica à parte, em arRota.
import { T, Obra, mat, luz, uni, semente, PI, PI2 } from './kit.js?v=b6e148eee0';

export const VOLTA = 4; // casas de terreno desenhadas além da moldura
const COLS = 22, ROWS = 14, C = Math.cos, S = Math.sin, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// ---------- cores e luz de cada mapa (mesmos campos do temas.js) ----------
export const TEMAS_ROTA = {
  valeR: { nome: 'Vale da Serra', tijolo: ['#7d8377', '#6d7468'], canto: ['#7d8377', '#9aa292'], pedras: ['#b9bcae', '#8d9184', '#d2d5c8'], base: ['#4a3a26', '#33281a', '#a6e05a'], piso: ['#3f6338', '#395a33'], trilha: ['#b08a55', .2], seta: [1, .95, .7], forca: 1.5,
    letra: ['#20301c', '#fffbe0'], chama: ['#ff7a1f', '#ffb52e', '#ffef9a'], sol: ['#fff1cf', 3.7], contra: ['#a8d4f0', 2.1], ceu: ['#cfe6f4', '#46552f', .92], fundo: [[.03, .08, .12], [.05, .11, .15], [.12, .20, .24], [.08, .15, .20]] },
  ceuR: { nome: 'Ilhas do Céu', tijolo: ['#dfe9f5', '#c9d8ea'], canto: ['#dfe9f5', '#ffffff'], pedras: ['#f3ead2', '#d3c6a4', '#fff8e4'], base: ['#7fa9d6', '#5f8cc0', '#ffe08a'], piso: ['#477a4e', '#407047'], trilha: ['#e8dcb8', .2], seta: [.35, .3, .55], forca: 1.5,
    letra: ['#ffffff', '#3d5f94'], chama: ['#ff9d2e', '#ffd05a', '#fff3b4'], sol: ['#fff3d6', 3.6], contra: ['#bcd8ff', 2.4], ceu: ['#dcebff', '#6c86a8', 1], fundo: [[.10, .24, .46], [.16, .32, .54], [.42, .54, .70], [.30, .45, .66]] },
  praiaR: { nome: 'Praia do Farol', tijolo: ['#d6c094', '#c9b286'], canto: ['#cfae74', '#e3c78e'], pedras: ['#e9dcc0', '#bfae8c', '#f7ecd4'], base: ['#8a6a3c', '#5f4827', '#5fe0d6'], piso: ['#c3b38c', '#b8a881'], trilha: ['#d6b888', .2], seta: [1, .97, .82], forca: 1.4,
    letra: ['#fff8e2', '#74501e'], chama: ['#ff6a1f', '#ffac2e', '#fff0a0'], sol: ['#ffedc8', 3.5], contra: ['#8fd6ea', 2.2], ceu: ['#d8f0f6', '#7a6238', .9], fundo: [[.02, .14, .20], [.03, .19, .25], [.08, .30, .36], [.05, .24, .32]] },
  canionR: { nome: 'Cânion do Trem', tijolo: ['#a0664c', '#8f5a43'], canto: ['#a5583a', '#c47850'], pedras: ['#dcae84', '#b57f58', '#eec8a0'], base: ['#6a3420', '#472214', '#ffb13b'], piso: ['#a08470', '#957a67'], trilha: ['#d6a070', .2], seta: [1, .93, .75], forca: 1.4,
    letra: ['#4a1c0c', '#fff0d2'], chama: ['#ff6a1f', '#ffac2e', '#fff0a0'], sol: ['#ffe0b4', 3.8], contra: ['#8fb8e0', 2.0], ceu: ['#e6d8cc', '#6a3a24', .84], fundo: [[.13, .055, .035], [.19, .08, .04], [.30, .14, .07], [.22, .10, .06]] },
  bosqueR: { nome: 'Bosque Encantado', tijolo: ['#3d3a5c', '#34314f'], canto: ['#3d3a5c', '#56527c'], pedras: ['#8f8ab4', '#66618a', '#aaa5cc'], base: ['#262242', '#18152c', '#6ff0e0'], piso: ['#3a5a62', '#34525a'], trilha: ['#7fd8e0', .2], seta: [.7, 1, .96], forca: 1.5,
    letra: ['#141028', '#e6fbff'], chama: ['#38d8c8', '#7ff5e6', '#e8fffb'], sol: ['#cfd6ff', 3.2], contra: ['#e08cff', 2.6], ceu: ['#b4bcff', '#2c3a52', .95], fundo: [[.03, .02, .09], [.06, .03, .13], [.14, .06, .24], [.05, .11, .22]] },
};

// ---------- peças ----------
const cubo = new T.BoxGeometry(1, 1, 1), rocha = new T.DodecahedronGeometry(1), bolha = new T.IcosahedronGeometry(1, 1).deleteAttribute('uv');
{ const p = bolha.attributes.position, n = bolha.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i));
  // a câmera só olha de cima: a barriga da nuvem nunca aparece, então nem entra na conta
  const fica = []; for (let i = 0; i < p.count; i += 3) if (p.getY(i) + p.getY(i + 1) + p.getY(i + 2) > -1.1) fica.push(i, i + 1, i + 2);
  for (const k of ['position', 'normal']) { const v = bolha.attributes[k], q = new Float32Array(fica.length * 3); fica.forEach((i, j) => q.set([v.getX(i), v.getY(i), v.getZ(i)], j * 3)); bolha.setAttribute(k, new T.BufferAttribute(q, 3)); } }
// morro de facetas: anéis tortos do pé ao topo. [altura, raio] de cada anel
function facetas(aneis, lados, sorte) {
  const rnd = semente(sorte), pts = aneis.map(([y, r]) => Array.from({ length: lados }, (_, i) => { const a = (i + rnd() * .5) / lados * PI2, k = r * (.86 + rnd() * .28); return [C(a) * k, y + (r ? (rnd() - .5) * .1 : 0) * (y > 0), S(a) * k]; })), pos = [];
  for (let j = 0; j < aneis.length - 1; j++) for (let i = 0; i < lados; i++) { const k = (i + 1) % lados, [a, b, c, d] = [pts[j][i], pts[j][k], pts[j + 1][k], pts[j + 1][i]]; pos.push(...a, ...c, ...b); if (aneis[j + 1][1]) pos.push(...a, ...d, ...c); else pos.splice(pos.length - 6, 3, ...d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const PICOS = [5, 17, 29].map(n => facetas([[0, 1], [.4, .66], [.72, .32], [1, 0]], 7, n)), NEVES = [5, 17, 29].map(n => facetas([[.56, .56], [.76, .34], [1.03, 0]], 7, n + 3));

const MESA = [3, 11, 23].map(n => { const g = facetas([[0, 1.02], [1, .98], [1.001, 0]], 8, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .8) p.setY(i, 1); g.computeVertexNormals(); return g; });

const mis = (c, r) => ((c * 73 + r * 151 + 997) % 97) / 97, mis2 = (c, r) => ((c * 41 + r * 17 + 890) % 89) / 89;

// o = Obra da arena; m = o mapa (mapas.js); K = as cores do cenário em uso
export function montaRota(o, m, K) {
  const em = (c, r) => c > 0 && r > 0 && c < COLS - 1 && r < ROWS - 1 ? m.desenho[r - 1][c - 1] : null;
  const estrada = (c, r) => em(c, r) === '=' || r === m.e && c <= 0 || r === m.s && c >= COLS - 1;
  const cheio = (c, r) => { const s = em(c, r); return s !== null && !'.=^'.includes(s); };
  // altura que não tapa o que está atrás, com a tela em pé (câmera do lado da saída) e deitada (câmera de frente): conta quantas casas de paisagem há atrás
  const teto = (c, r) => { let a = 0, b = 0; while (cheio(c - 1 - a, r)) a++; while (cheio(c, r - 1 - b)) b++; return Math.min((a + .42) / .49, (b + .42) / .67); };
  const bloco = (x, y, z, w, h, d, mt, giro = 0) => o.add(cubo, mt, { pos: [x, y, z], esc: [w, h, d], rot: [0, giro, 0] });
  const A = MAPAS[m.id];
  const ctx = { o, m, K, em, estrada, cheio, teto, bloco };
  for (let r = -VOLTA; r < ROWS + VOLTA; r++) for (let c = -VOLTA; c < COLS + VOLTA; c++) {
    const x = c - 10.5, z = r - 6.5, h = mis(c + 9, r + 9), h2 = mis2(c + 9, r + 9), s = em(c, r), par = (c + r) & 1;
    if (estrada(c, r)) { A.chao(ctx, c, r, x, z, h, h2, '='); ladrilho(ctx, A, c, r, x, z, h, h2); continue; }
    if (s === null) { const d = Math.max(-c, c - COLS + 1, -r, r - ROWS + 1); if (d <= 0) A.beira(ctx, x, z, h, h2, par, c, r); else A.volta(ctx, c, r, x, z, d, h, h2, (d - .3) / .67); continue; }
    A.chao(ctx, c, r, x, z, h, h2, s);
    if (s === '~') A.agua(ctx, c, r, x, z, h, h2);
    else if (s === '#') A.massa(ctx, c, r, x, z, h, h2, teto(c, r));
    else if (s === 'o') A.planta(ctx, x, z, h, h2, c, r);
    else if (s === '*') A.marco(ctx, x, z, h, h2);
    else if (h > .62) A.flor && A.flor(ctx, x, z, h, h2);
  }
}

// a estrada: piso próprio de cada mapa e beirada do lado que não é estrada
function ladrilho(ctx, A, c, r, x, z, h, h2) {
  const viz = DIRS.map(([a, b]) => ctx.estrada(c + a, r + b) || c <= -VOLTA && a < 0 || c >= COLS - 1 + VOLTA && a > 0);
  A.rota(ctx, x, z, h, h2, viz, ctx.em(c, r) === '=' && DIRS.some(([a, b], i) => !viz[i] && ctx.em(c + a, r + b) === '~'), c, r);
}
const beirada = (ctx, x, z, viz, f) => DIRS.forEach(([a, b], i) => { if (!viz[i]) f(x + a * .46, z + b * .46, a, b); });

// ---------- plantas e pedras usadas em mais de um mapa ----------
const pinheiro = (o, x, z, h, cores, k = 1, y = 0) => { o.cil(.06 * k, .09 * k, .22 * k, mat('#4a3019', .95), { pos: [x, y + .11 * k, z] }, 5); for (let i = 0; i < 3; i++) o.cone((.4 - i * .09) * k, .36 * k, mat(cores[i], .9), { pos: [x, y + (.34 + i * .2) * k, z], rot: [0, h * 6 + i, 0], fx: [0, .004 + i * .004, 0, 0] }, 7); };
const arvore = (o, x, z, h, cores, k = 1, y = 0) => { o.cil(.06 * k, .1 * k, .34 * k, mat('#5b3d22', .95), { pos: [x, y + .17 * k, z] }, 5); [[0, .52, 0, .32], [.2, .42, .1, .22], [-.17, .44, -.12, .23]].forEach(([a, b, d, q], i) => { const g = h * 6; o.add(rocha, mat(cores[i], .9), { pos: [x + (a * C(g) - d * S(g)) * k, y + b * k, z + (a * S(g) + d * C(g)) * k], esc: q * k, rot: [h, i, 0], fx: [0, .006, 0, 0] }); }); };
const pedras = (o, x, z, h, h2, a, b, k = 1) => { o.add(rocha, mat(a, .9), { pos: [x - .08 * k, .14 * k, z], esc: [.3 * k, .24 * k, .28 * k], rot: [h, h * 6, 0] }); o.add(rocha, mat(b, .9), { pos: [x + .2 * k, .09 * k, z + .16 * k], esc: [.17 * k, .15 * k, .17 * k], rot: [0, h2 * 6, h2] }); };
const pico = (o, x, z, h, raio, alto, cor, neve, y = 0) => { const i = Math.floor(h * 2.99), rot = [0, h * 6.3, 0]; o.add(PICOS[i], mat(cor, .92), { pos: [x, y, z], esc: [raio, alto, raio], rot }); if (neve) o.add(NEVES[i], mat(neve, .6, 0, .06), { pos: [x, y, z], esc: [raio * 1.04, alto, raio * 1.04], rot }); };
const nuvem = (o, x, y, z, k, h, cor = '#f4f8ff', b = .1, gomos = 4) => { const m = mat(cor, .95, 0, b); [[0, 0, 0, .55], [.42, -.06, .1, .38], [-.4, -.08, -.08, .4], [.08, -.04, .34, .36]].slice(0, gomos).forEach(([a, u, d, q]) => { const g = h * 6; o.add(bolha, m, { pos: [x + (a * C(g) - d * S(g)) * k, y + u * k, z + (a * S(g) + d * C(g)) * k], esc: [q * k, q * k * .7, q * k] }); }); };
// quadro de água: placa brilhante, fio de luz e espuma na margem
function lamina(ctx, c, r, x, z, h, h2, y, cores, brilho, espuma) {
  ctx.bloco(x, y, z, 1, .08, 1, mat(cores[(c + r) & 1], .14, .1, .14));
  if (h > .5) ctx.bloco(x + (h2 - .5) * .5, y + .045, z + (h - .75) * .9, .05, .012, .22 + h2 * .2, mat(brilho, .3, 0, .3));
  if (espuma) for (const [a, b] of DIRS) { const s = ctx.em(c + a, r + b); if (s !== '~' && s !== null && !(s === '=' && ctx.m.id === 'praia')) ctx.o.add(cubo, mat(espuma, .6, 0, .2), { pos: [x + a * .44, y + .046, z + b * .44], esc: [a ? .1 : 1, .012, b ? .1 : 1], fx: [0, .012, 0, 0] }); }
}
const terra = (cor, fundo = .3, y = -.11) => (ctx, c, r, x, z, h, h2, s) => { if (s !== '~') ctx.bloco(x, y - fundo / 2, z, 1, fundo, 1, mat(Array.isArray(cor) ? cor[(c + r) & 1] : cor, .95)); };
// moldura: o degrau de terra com a cobertura do lugar; o alto fica em .5, onde as letras e os números são gravados
const degrau = (lado, topo) => (ctx, x, z, h, h2, par) => { ctx.bloco(x, .1, z, 1, .66, 1, mat(lado[par], .95)); ctx.o.caixa(1, .1, 1, mat(topo[par], .85), { pos: [x, .45, z] }, .03); };

const VERDES = ['#2f6b34', '#3a7f3d', '#4c9a48'], NEVADO = ['#3d6a5c', '#7fa3a0', '#e6f0f5'];
const MAPAS = {
  // ---------- 1. serra nevada em cima, vale verde embaixo ----------
  vale: {
    chao: terra(['#4a3822', '#3d2e1c']), beira(ctx, x, z, h, h2, par, c) { const n = c < 5; degrau(['#6e6a5c', '#625e51'], n ? ['#8ea3b3', '#8297a8'] : ['#557f45', '#4b733d'])(ctx, x, z, h, h2, par); },
    agua(ctx, c, r, x, z, h, h2) { lamina(ctx, c, r, x, z, h, h2, -.2, ['#2b7fb0', '#3189ba'], '#b4e4f5', '#cfeaf2'); if (h2 > .8) ctx.o.cil(.13, .13, .02, mat('#4f8a45', .8), { pos: [x, -.14, z] }, 7); },
    massa({ o, em }, c, r, x, z, h, h2, teto) { const neve = c < 7, alto = Math.min(teto, .75 + h * .5 + (neve ? .55 : 0)); o.add(rocha, mat('#5d6660', .95), { pos: [x, .05, z], esc: [.5, .2, .5], rot: [0, h * 6, 0] }); const m = (a, b) => em(c - a, r - b) === '#', cor = ['#76808a', '#6b757f'][h2 > .5 ? 1 : 0]; pico(o, x, z, h, .52, m(1, 0) || m(0, 1) ? Math.min(alto, .85) : alto, cor, neve ? '#eef5fa' : null); if (m(1, 0) && m(0, 1) && m(1, 1)) pico(o, x - .5, z - .5, h2, 1.02, 1.45 + h * .35, cor, '#f2f7fb'); },
    planta({ o }, x, z, h, h2, c) { if (c < 7) pinheiro(o, x, z, h, NEVADO, .95); else if (h > .5) arvore(o, x, z, h, VERDES, 1); else pinheiro(o, x, z, h, ['#24582d', '#2f6b38', '#3d8045'], 1); },
    marco({ o }, x, z) { // cabana
      o.caixa(.66, .36, .6, mat('#8a5a30', .85), { pos: [x, .18, z] }, .02); for (const s of [-1, 1]) o.add(cubo, mat(s > 0 ? '#c4523c' : '#96382a', .8), { pos: [x, .47, z + s * .19], esc: [.8, .06, .5], rot: [s * .72, 0, 0] });
      o.add(cubo, mat('#3c2414', .9), { pos: [x + .335, .13, z], esc: [.03, .25, .15] }); o.add(cubo, luz('#ffd77a', 1.4), { pos: [x + .335, .22, z - .2], esc: [.03, .11, .11] }); o.add(cubo, luz('#ffd77a', 1.4), { pos: [x, .22, z + .305], esc: [.13, .12, .03] }); o.add(cubo, mat('#77706a', .9), { pos: [x - .2, .62, z - .14], esc: [.11, .26, .11] });
    },
    flor({ o }, x, z, h, h2) { const cor = ['#ffe27a', '#ffffff', '#f79ac0'][Math.floor(h2 * 2.99)]; for (let i = 0; i < 2; i++) o.add(cubo, mat(cor, .8, 0, .15), { pos: [x - .36 + i * .1, .02, z + .36 - i * .14], esc: [.05, .03, .05], rot: [0, h * 6, 0] }); },
    volta({ o, bloco }, c, r, x, z, d, h, h2, max) {
      const neve = c < 5; bloco(x, .1, z, 1, .62 + h * .1, 1, mat(neve ? ['#aebdc8', '#a2b2be'][(c + r) & 1] : ['#4d7a3f', '#456f39'][(c + r) & 1], .95));
      if (d > 1 && (c < 0 ? h > .3 : h > .62)) pico(o, x, z, h2, .85, Math.min(max, 1.2 + h * 1.3), '#6f7a86', c < 13 ? '#eef5fa' : null, .35); else if (h2 > .45) pinheiro(o, x, z, h, neve ? NEVADO : VERDES, .9, .4);
    },
    rota(ctx, x, z, h, h2, viz) { // terra batida com pedras na beira e marca de roda
      ctx.bloco(x, -.02, z, 1, .064, 1, mat(h > .5 ? '#94714a' : '#8b6943', .95)); if (h2 > .5) ctx.bloco(x + (h - .5) * .5, .013, z + (h2 - .75), .16, .01, .11, mat('#a58258', .95), h * 6);
      beirada(ctx, x, z, viz, (a, b, dx, dz) => { for (const k of [-.28, .2]) ctx.bloco(a + (dz ? k + h * .1 : 0), .04, b + (dx ? k + h2 * .1 : 0), .13, .1, .13, mat(h > .4 ? '#a9ab9c' : '#8f9284', .9), h * 6 + k); });
    },
  },
  // ---------- 2. ilhas acima das nuvens ----------
  ceu: {
    chao(ctx, c, r, x, z, h, h2, s) { const rota = s === '=' && ponte(ctx, c, r); if (s === '~' || rota) return; ctx.bloco(x, -.18, z, 1, .16, 1, mat('#3f7a45', .95)); ctx.bloco(x, -.55, z, .98, .6, .98, mat((c + r) & 1 ? '#8a6a4a' : '#7d5f41', .95)); const beira = DIRS.some(([a, b]) => ctx.em(c + a, r + b) === '~'); ctx.o.add(PICOS[Math.floor(h * 2.99)], mat('#6f543a', .95), { pos: [x, -.8, z], esc: [.6, beira ? .7 : 1.1, .6], rot: [PI, h * 6, 0] }); },
    beira(ctx, x, z, h, h2, par) { nuvem(ctx.o, x, .1, z, .95, h, '#cfdef0', .04, 2); ctx.o.caixa(.98, .3, .98, mat(par ? '#dbe6f3' : '#cbd9ea', .95, 0, .04), { pos: [x, .35, z] }, .13); },
    agua({ o }, c, r, x, z, h, h2) { if (h > .3) nuvem(o, x + (h2 - .5) * .3, -1.25 - h2 * .3, z, .75 + h * .3, h2, '#e4eefa', .06, 3); },
    planta({ o }, x, z, h, h2) { arvore(o, x, z, h, h2 > .45 ? ['#e88ab0', '#f2a6c4', '#f7c0d6'] : ['#4f9a55', '#5dab60', '#74bd72'], 1); },
    marco({ o }, x, z) { // moinho
      o.cil(.17, .27, .74, mat('#f0e6d2', .85), { pos: [x, .37, z] }, 8); o.cone(.25, .26, mat('#d0503c', .8), { pos: [x, .87, z] }, 8); o.add(cubo, mat('#5b3d22', .9), { pos: [x + .22, .16, z], esc: [.06, .26, .14] });
      for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; o.add(cubo, mat('#fff6e0', .8), { pos: [x + .29, .68 + S(a) * .24, z + C(a) * .24], esc: [.03, .12, .42], rot: [-a, 0, 0] }); } o.bola(.05, mat('#8a5a30', .8), { pos: [x + .3, .68, z] }, 6);
    },
    flor({ o }, x, z, h, h2) { for (let i = 0; i < 2; i++) o.add(cubo, mat(h2 > .5 ? '#ffffff' : '#ffd1e4', .8, 0, .15), { pos: [x + .34 - i * .12, .02, z - .36 + i * .1], esc: [.05, .03, .05], rot: [0, h * 6, 0] }); },
    volta({ o }, c, r, x, z, d, h, h2, max) { if (h > .22) nuvem(o, x + (h2 - .5) * .5, -.2 - d * .14 + h * .25, z + (h - .5) * .4, 1 + h2 * .5, h, h2 > .5 ? '#eef4fc' : '#dbe8f6', .08, 3); },
    rota(ctx, x, z, h, h2, viz, _, c, r) {
      if (!ponte(ctx, c, r)) { ctx.bloco(x, -.02, z, 1, .064, 1, mat((c + r) & 1 ? '#b9ab88' : '#ac9e7c', .85)); beirada(ctx, x, z, viz, (a, b, dx, dz) => ctx.bloco(a, .035, b, dx ? .08 : 1, .09, dz ? .08 : 1, mat('#e6dcc0', .8))); return; }
      const aoLongo = viz[0] || viz[1]; // arco-íris: seis faixas no sentido da ponte
      ['#d9566a', '#e08a4c', '#dcc25a', '#5fb277', '#5593cf', '#8a6cc4'].forEach((cor, i) => { const k = -.4 + i * .16; ctx.bloco(x + (aoLongo ? 0 : k), -.04, z + (aoLongo ? k : 0), aoLongo ? 1 : .16, .1, aoLongo ? .16 : 1, mat(cor, .6, 0, .12)); });
      beirada(ctx, x, z, viz, (a, b, dx, dz) => ctx.bloco(a, .05, b, dx ? .07 : 1, .12, dz ? .07 : 1, mat('#f7fbff', .7, 0, .1)));
    },
  },
  // ---------- 3. mar, deque e farol ----------
  praia: {
    chao: terra(['#a88a56', '#9a7d4c']), beira(ctx, x, z, h, h2, par, c, r) { degrau(['#a88a56', '#9a7d4c'], r === 0 ? ['#8f9a92', '#838e87'] : ['#dcc89c', '#d0bb8e'])(ctx, x, z, h, h2, par); },
    agua(ctx, c, r, x, z, h, h2) { const raso = r > 2; lamina(ctx, c, r, x, z, h, h2, -.2, raso ? ['#2fa3ae', '#36adb7'] : ['#1f86a6', '#258fae'], '#d2f6f4', '#e8fbf6'); if (c === 15 && r === 1) barco(ctx.o, x, -.14, z, .8); },
    massa() {}, planta(ctx, x, z, h, h2, c, r) { if (h > .22) palmeira(ctx.o, x, z, h, 1); else pedras(ctx.o, x, z, h, h2, '#8f8a80', '#a8a296'); },
    marco({ o }, x, z, h, h2) {
      if (x > 8) { // farol em cima das pedras
        o.add(rocha, mat('#77736a', .95), { pos: [x, 0, z], esc: [.52, .22, .5] }); for (let i = 0; i < 4; i++) o.cil(.2 - i * .025, .225 - i * .025, .2, mat(i % 2 ? '#d84a3c' : '#f6f0e4', .7), { pos: [x, .3 + i * .2, z] }, 10);
        o.cil(.19, .19, .04, mat('#3a4048', .6), { pos: [x, 1.02, z] }, 10); o.cil(.1, .1, .15, luz('#ffe79a', 2.6), { pos: [x, 1.11, z] }, 8); o.cone(.17, .15, mat('#d84a3c', .7), { pos: [x, 1.26, z] }, 10); return;
      } // guarda-sol e toalha
      o.add(cubo, mat('#f2f2ee', .9), { pos: [x + .1, .015, z + .16], esc: [.62, .02, .3], rot: [0, .3, 0] }); for (const k of [-.2, .2]) o.add(cubo, mat('#3f8fd0', .9), { pos: [x + .1 + k * C(.3), .02, z + .16 - k * S(.3)], esc: [.12, .022, .3], rot: [0, .3, 0] });
      o.cil(.02, .02, .6, mat('#f1f3f5', .5), { pos: [x - .06, .3, z - .1] }, 5); for (let i = 0; i < 8; i++) o.add(new T.ConeGeometry(.44, .2, 2, 1, true, i * PI / 4, PI / 4), mat(i % 2 ? '#fff6e6' : '#ee5a48', .8), { pos: [x - .06, .66, z - .1] });
    },
    flor({ o }, x, z, h, h2) { if (h > .94) { for (let i = 0; i < 5; i++) { const a = i * PI2 / 5 + h; o.add(cubo, mat('#e9a27c', .8), { pos: [x - .32 + C(a) * .05, .016, z + .33 + S(a) * .05], esc: [.09, .025, .035], rot: [0, -a, 0] }); } } else for (const k of [0, .13]) o.add(cubo, mat('#a8976f', .95), { pos: [x + .1, .01, z - .33 + k], esc: [.44, .014, .04], rot: [0, .1, 0] }); },
    volta(ctx, c, r, x, z, d, h, h2, max) {
      if (r < 0) { ctx.bloco(x, .02, z, 1, .3, 1, mat((c + r) & 1 ? '#1c7c9e' : '#2186a7', .14, .1, .14)); if (h > .6) ctx.bloco(x, .18, z + (h2 - .5) * .6, .5 * h2 + .2, .012, .05, mat('#d2f6f4', .3, 0, .3)); if (h > .93 && d > 1) barco(ctx.o, x, .22, z, 1); return; }
      ctx.bloco(x, .08, z, 1, .56 + h * .12, 1, mat((c + r) & 1 ? '#d8c497' : '#cdb88a', .95)); if (h2 > .6) palmeira(ctx.o, x, z, h, Math.min(1.25, max), .36); else if (h2 < .12) pedras(ctx.o, x, z, h, h2, '#8f8a80', '#a8a296');
    },
    rota(ctx, x, z, h, h2, viz, agua) { // deque de tábuas; em cima da água ganha pilar e corda
      const longo = viz[0] || viz[1]; for (let i = 0; i < 4; i++) { const k = -.375 + i * .25; ctx.bloco(x + (longo ? k : 0), -.02, z + (longo ? 0 : k), longo ? .23 : 1, .064, longo ? 1 : .23, mat(['#9a7046', '#8d653e', '#a2784d'][(i + Math.floor(h * 3)) % 3], .88)); }
      beirada(ctx, x, z, viz, (a, b, dx, dz) => { ctx.bloco(a, .03, b, dx ? .07 : 1, .07, dz ? .07 : 1, mat('#6f4c2c', .9)); if (agua) { ctx.o.cil(.05, .05, .42, mat('#5d3f24', .95), { pos: [a, .06, b] }, 6); ctx.o.cil(.055, .055, .05, mat('#f2ead8', .8), { pos: [a, .27, b] }, 6); ctx.bloco(a, .2, b, dx ? .025 : 1, .025, dz ? .025 : 1, mat('#e8d8b0', .9)); } });
    },
  },
  // ---------- 4. paredões e trilho ----------
  canion: {
    chao: terra(['#6b3a26', '#5f3321']), beira: degrau(['#8a432b', '#7b3a25'], ['#b57a58', '#a96f4f']),
    agua() {}, massa(ctx, c, r, x, z, h, h2, teto) { mesa(ctx, x, z, h, Math.min(teto, .72 + h * .3 + (ctx.cheio(c - 1, r) || ctx.cheio(c, r - 1) ? .35 : 0)), 0); },
    planta({ o }, x, z, h, h2) { if (h2 > .2) cacto(o, x, z, h, 1); else pedras(o, x, z, h, h2, '#9a5a3c', '#b8764f'); },
    marco({ o }, x, z) { // caixa-d'água da estação
      for (const a of [-1, 1]) for (const b of [-1, 1]) o.barra([x + a * .25, 0, z + b * .25], [x + a * .17, .42, z + b * .17], .03, mat('#5b3a22', .95), {}, 4); o.cil(.29, .29, .34, mat('#9a6a3e', .85), { pos: [x, .58, z] }, 12); for (const y of [.48, .68]) o.cil(.3, .3, .03, mat('#4a4f56', .5, .6), { pos: [x, y, z] }, 12); o.cone(.34, .2, mat('#6a4a34', .85), { pos: [x, .85, z] }, 12);
    },
    flor({ o }, x, z, h, h2) { if (h2 > .55) for (let i = 0; i < 3; i++) o.cone(.03, .13, mat('#a8924e', .9), { pos: [x - .36 + i * .05, .06, z + .35 - (i % 2) * .05], rot: [0, 0, (i - 1) * .3] }, 3); else o.add(rocha, mat('#94593c', .95), { pos: [x + .34, .02, z - .35], esc: [.07, .05, .06], rot: [h, 0, 0] }); },
    volta(ctx, c, r, x, z, d, h, h2, max) { ctx.bloco(x, .1, z, 1, .6, 1, mat((c + r) & 1 ? '#a66c4c' : '#9b6345', .95)); if (d > 1 && h > .42) mesa(ctx, x, z, h2, Math.min(max, 1 + Math.floor(h * 3) * .45), .38, 1.12); else if (h2 > .78) cacto(ctx.o, x, z, h, .9, .38); },
    rota(ctx, x, z, h, h2, viz) { // brita, dormentes e dois trilhos, também nas curvas
      ctx.bloco(x, -.025, z, 1, .06, 1, mat(h > .5 ? '#5f463a' : '#574034', .95)); const lados = DIRS.map((d, i) => viz[i] ? d : null).filter(Boolean), [p, q = [-p[0], -p[1]]] = lados, ferro = mat('#aab4bf', .3, .8), pau = mat('#7d5836', .95);
      const ponto = (t, k) => { if (p[0] === -q[0] && p[1] === -q[1]) return [x + p[0] * (.5 - t) - p[1] * k, z + p[1] * (.5 - t) + p[0] * k]; const cx = x + (p[0] + q[0]) * .5, cz = z + (p[1] + q[1]) * .5, a = t * PI / 2, R = .5 + k; return [cx - q[0] * R * C(a) - p[0] * R * S(a), cz - q[1] * R * C(a) - p[1] * R * S(a)]; };
      const reto = p[0] === -q[0] && p[1] === -q[1], n = reto ? 1 : 5; for (const k of [-.22, .22]) for (let i = 0; i < n; i++) { const [ax, az] = ponto(i / n, k), [bx, bz] = ponto((i + 1) / n, k); ctx.bloco((ax + bx) / 2, .035, (az + bz) / 2, Math.hypot(bx - ax, bz - az) + .015, .05, .045, ferro, -Math.atan2(bz - az, bx - ax)); }
      for (let i = 0; i < 3; i++) { const t = (i + .5) / 3, [ax, az] = ponto(t, -.34), [bx, bz] = ponto(t, .34); ctx.bloco((ax + bx) / 2, .008, (az + bz) / 2, Math.hypot(bx - ax, bz - az), .03, .13, pau, -Math.atan2(bz - az, bx - ax)); }
    },
  },
  // ---------- 5. noite de cogumelos e lago da lua ----------
  bosque: {
    chao: terra(['#22323c', '#1d2b34']), beira: degrau(['#322e4c', '#2a2641'], ['#4a4672', '#423e67']),
    agua(ctx, c, r, x, z, h, h2) { lamina(ctx, c, r, x, z, h, h2, -.2, ['#2c5fb0', '#3268ba'], '#cfe6ff', '#8fd8ff'); if (c === 10 && r === 8) { ctx.o.cil(.36, .36, .014, luz('#fff4cc', 1.5), { pos: [x - .1, -.15, z] }, 20); } else if (h2 > .55) { ctx.o.cil(.15, .15, .02, mat('#3f8a78', .8), { pos: [x + .2, -.145, z - .2] }, 7); ctx.o.add(rocha, luz('#ff9ee0', .9), { pos: [x + .2, -.1, z - .2], esc: .055 }); } },
    massa({ o }, c, r, x, z, h, h2, teto) { cogumelo(o, x, z, h, Math.min(teto, .8 + h2 * .45), .5, Math.floor(h * 2.99)); },
    planta({ o }, x, z, h, h2) { if (h > .45) for (let i = 0; i < 5; i++) { const a = i * PI2 / 5 + h * 6; o.cristal(.12, i ? .34 + (i % 2) * .14 : .74, mat(h2 > .5 ? '#7fd8ff' : '#c79aff', .12, .05, .55), { pos: [x + (i ? C(a) * .2 : 0), 0, z + (i ? S(a) * .2 : 0)], rot: i ? [S(a) * .35, 0, -C(a) * .35] : [0, 0, 0] }, 5); } else for (const [a, b, k] of [[-.14, .06, .52], [.2, -.1, .38], [.08, .26, .28]]) cogumelo(o, x + a, z + b, h, k, .24 * k / .5, k > .5 ? 1 : 0); },
    marco({ o }, x, z) { // roda de pedras com a runa acesa no meio
      o.cil(.3, .3, .02, luz('#4fd8cc', .8), { pos: [x, .012, z] }, 18); o.toro(.19, .02, luz('#c8fff8', 1.8), { pos: [x, .03, z], rot: [PI / 2, 0, 0] }, 18); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6; o.caixa(.15, .34 + (i % 2) * .14, .12, mat(i % 2 ? '#8f8ab4' : '#7d789f', .9), { pos: [x + C(a) * .38, .18, z + S(a) * .38], rot: [0, -a, .08] }, .03); }
    },
    flor({ o }, x, z, h, h2) { const cor = h2 > .5 ? '#7ff5e6' : '#e6a0ff'; for (let i = 0; i < 2; i++) { o.cone(.02, .09, mat('#3f7a6a', .9), { pos: [x - .36 + i * .11, .04, z + .35 - i * .08] }, 3); o.add(rocha, luz(cor, 1.1), { pos: [x - .36 + i * .11, .1, z + .35 - i * .08], esc: .032 }); } },
    volta(ctx, c, r, x, z, d, h, h2, max) { ctx.bloco(x, .1, z, 1, .6 + h * .1, 1, mat((c + r) & 1 ? '#2c4a50' : '#274248', .95)); if (h > .55) arvore(ctx.o, x, z, h2, ['#5a3f8c', '#6c4ea4', '#8464bc'], Math.min(1.7, max * 1.1), .36); else if (h2 > .5) cogumelo(ctx.o, x, z, h, Math.min(max, .6 + h2), .42, Math.floor(h2 * 2.99), .36); },
    rota(ctx, x, z, h, h2, viz) { // lajes de pedra com pedrinhas de luz na beira
      ctx.bloco(x, -.03, z, 1, .06, 1, mat('#3a3a58', .95)); for (const [a, b, w, d] of h > .5 ? [[-.25, -.25, .44, .44], [.25, -.25, .44, .44], [0, .25, .94, .44]] : [[-.25, 0, .44, .94], [.25, -.25, .44, .44], [.25, .25, .44, .44]]) ctx.bloco(x + a, -.015, z + b, w, .054, d, mat(((a + b + h2 * 3) * 4 | 0) % 2 ? '#75729c' : '#6a678f', .85));
      beirada(ctx, x, z, viz, (a, b, dx, dz) => { ctx.bloco(a, .025, b, dx ? .07 : 1, .06, dz ? .07 : 1, mat('#4b4870', .9)); const k = (h - .5) * .5; ctx.o.add(rocha, luz('#6ff0e0', 1.3), { pos: [a + (dz ? k : 0), .075, b + (dx ? k : 0)], esc: .05 }); });
    },
  },
};
function ponte(ctx, c, r) { return ctx.em(c, r) === '=' && DIRS.filter(([a, b]) => ctx.em(c + a, r + b) === '~').length > 0 && (ctx.em(c, r - 1) === '~' || ctx.em(c, r + 1) === '~') && !(ctx.em(c, r - 1) === '=' || ctx.em(c, r + 1) === '='); }
function barco(o, x, y, z, k) { o.add(rocha, mat('#b5533a', .8), { pos: [x, y + .02 * k, z], esc: [.34 * k, .1 * k, .15 * k] }); o.cil(.015 * k, .02 * k, .6 * k, mat('#6b4423', .9), { pos: [x, y + .36 * k, z] }, 5); o.add(new T.ConeGeometry(.2, .46, 3), mat('#fdf6e6', .8), { pos: [x + .03 * k, y + .42 * k, z], esc: [k, k, .14 * k] }); }
function palmeira(o, x, z, h, k, y = 0) {
  const g = h * PI2, dx = C(g) * .14 * k, dz = S(g) * .14 * k, alto = (.62 + h * .16) * k, tronco = mat('#8a6238', .95); o.barra([x, y, z], [x + dx * .5, y + alto * .55, z + dz * .5], .06 * k, tronco, {}, 6, .05 * k); o.barra([x + dx * .5, y + alto * .55, z + dz * .5], [x + dx, y + alto, z + dz], .05 * k, tronco, {}, 6, .04 * k);
  for (let i = 0; i < 7; i++) { const a = i * PI2 / 7 + g; for (const [de, q, cai] of [[.13, .2, .12], [.33, .15, .62]]) o.add(rocha, mat(i % 2 ? '#3f8f45' : '#4fa552', .85), { pos: [x + dx + C(a) * de * k, y + alto + (.05 - (de > .2 ? .09 : 0)) * k, z + dz + S(a) * de * k], esc: [q * k, .028 * k, .075 * k], rot: [0, -a, -cai], ordem: 'YXZ', fx: [0, .008, 0, 0] }); }
  for (let i = 0; i < 2; i++) o.add(rocha, mat('#6b4423', .9), { pos: [x + dx + C(i * 3) * .06 * k, y + alto - .05 * k, z + dz + S(i * 3) * .06 * k], esc: .045 * k });
}
function cacto(o, x, z, h, k, y = 0) { const v = mat('#4f8a4a', .85), g = h * 6, alto = (.56 + h * .2) * k; o.cil(.09 * k, .1 * k, alto, v, { pos: [x, y + alto / 2, z] }, 7); o.add(rocha, v, { pos: [x, y + alto, z], esc: .092 * k }); for (const [s, q] of [[1, .3], [-1, .42]]) { const a = [x + C(g) * .2 * s * k, z + S(g) * .2 * s * k]; o.barra([x, y + q * k, z], [a[0], y + q * k, a[1]], .055 * k, v, {}, 6); o.barra([a[0], y + (q - .03) * k, a[1]], [a[0], y + (q + .2) * k, a[1]], .055 * k, v, {}, 6, .04 * k); } o.add(rocha, mat('#f27aa8', .8, 0, .1), { pos: [x, y + alto + .09 * k, z], esc: .045 * k }); }
function mesa({ o }, x, z, h, alto, y, larg = 1) { // paredão de pedra em camadas, cada coluna com a sua altura
  const giro = Math.floor(h * 4) * PI / 2, lado = larg * .56; let base = y;
  [['#7d4230', .3, 1], ['#a8603f', .26, .97], ['#8f4e36', .16, .98], ['#c08058', .28, .93]].forEach(([cor, f, k], i) => { o.add(MESA[(Math.floor(h * 7) + i) % 3], mat(cor, .92), { pos: [x, base, z], esc: [lado * k, alto * f, lado * k], rot: [0, giro, 0] }); base += alto * f; });
}
function cogumelo(o, x, z, h, alto, raio, cor, y = 0) {
  const [chapeu, ponto] = [['#c04a8c', '#ffd6f0'], ['#3f8fc8', '#c8f6ff'], ['#8a56cc', '#ecd2ff']][cor], pe = alto * .62; o.cil(raio * .2, raio * .3, pe, mat('#d8d2e8', .85, 0, .1), { pos: [x, y + pe / 2, z] }, 8);
  o.add(new T.SphereGeometry(1, 10, 4, 0, PI2, 0, PI / 2), mat(chapeu, .6, 0, .3), { pos: [x, y + pe, z], esc: [raio, alto - pe, raio], fx: [0, .004, 0, 0] }); o.add(new T.ConeGeometry(1, 1, 10), mat('#e8c8ff', .8, 0, .35), { pos: [x, y + pe - .02, z], esc: [raio * .96, .05, raio * .96], rot: [PI, 0, 0] });
  for (let i = 0; i < 5; i++) { const a = i * PI2 / 5 + h * 6, q = i % 2 ? .45 : .75; o.add(rocha, luz(ponto, .9), { pos: [x + C(a) * raio * q, y + pe + (alto - pe) * Math.sqrt(1 - q * q), z + S(a) * raio * q], esc: raio * (i % 2 ? .14 : .1) }); }
}

// ---------- o que se mexe: nuvens passando ao lado, sombra delas no chão, balão e vaga-lumes. Poucos desenhos por quadro ----------
export function arRota(id, material) {
  const g = new T.Group(), vazio = new T.InstancedBufferAttribute(new Float32Array(4), 4), anda = [];
  const poe = (f, passo) => { const o = new Obra(); f(o); const i = new T.InstancedMesh(o.fim().setAttribute('inst', vazio), material, 1); i.setMatrixAt(0, new T.Matrix4()); i.frustumCulled = false; g.add(i); if (passo) anda.push(t => passo(i, t)); };
  // a sombra das nuvens corre por cima do chão e por baixo das torres: um plano só, sem textura
  if (id !== 'bosque') {
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: uni.uT, uF: { value: id === 'ceu' ? .16 : .24 } }, vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vP;uniform float uT,uF;float n(vec2 p,float k){p=vec2(mod(p.x+uT*.42+k*13.,34.)-17.,p.y-k*4.+2.);return smoothstep(1.5,.2,length(p*vec2(.42,.62)))+smoothstep(1.4,.2,length((p-vec2(1.9,.8))*vec2(.5,.7)));}void main(){gl_FragColor=vec4(.02,.05,.12,uF*min(1.,n(vP,0.)+n(vP,1.3)+n(vP,-.9)));}' });
    const p = new T.Mesh(new T.PlaneGeometry(20, 12).rotateX(-PI / 2), m); p.position.y = .03; p.renderOrder = 2; p.frustumCulled = false; p.name = 'sombra-de-nuvem'; g.add(p);
  }
  if (id === 'vale' || id === 'ceu') for (const [lado, k, v] of [[-1, 1.5, .16], [1, 1.25, .12]]) poe(o => { nuvem(o, 0, 0, 0, k, .2, '#ffffff', .14); nuvem(o, 7.5, .1, lado * .5, k * .8, .7, '#ffffff', .14); }, (i, t) => i.position.set(((t * v + (lado > 0 ? 9 : 0)) % 32) - 18, 1.5, lado * 8.7));
  if (id === 'ceu') poe(o => { // balão
    o.add(new T.SphereGeometry(.62, 12, 9), mat('#f2f2ee', .7), { pos: [0, 1, 0], esc: [1, 1.12, 1] }); for (let i = 0; i < 4; i++) o.add(new T.SphereGeometry(.635, 3, 9, i * PI / 2, PI / 4), mat('#ee5a48', .7), { pos: [0, 1, 0], esc: [1, 1.12, 1] });
    for (const a of [-1, 1]) for (const b of [-1, 1]) o.barra([a * .14, .12, b * .14], [a * .3, .55, b * .3], .012, mat('#6b4423', .9), {}, 4); o.caixa(.32, .24, .32, mat('#9a6a3e', .9), { pos: [0, 0, 0] }, .03);
  }, (i, t) => i.position.set(-3 + S(t * .05) * 6, .9 + S(t * .7) * .12, -9));
  if (id === 'praia') poe(o => { for (const [x, z] of [[0, 0], [.7, .4], [-.5, .7]]) for (const s of [-1, 1]) o.add(cubo, mat('#ffffff', .8, 0, .2), { pos: [x, 0, z + s * .12], esc: [.09, .02, .26], rot: [s * -.4, 0, 0] }); }, (i, t) => i.position.set(((t * .9) % 36) - 18, 2.1 + S(t * 2) * .1, -8.4));
  if (id === 'canion') poe(o => trem(o), (i, t) => { // o trenzinho passa ao longe, no alto da borda
    i.position.set(((t * 1.1) % 60) - 30, .42, -9.2); });
  if (id === 'bosque') { const rnd = semente(5); for (let k = 0; k < 2; k++) poe(o => { for (let n = 0; n < 12; n++) o.add(rocha, luz(n % 3 ? '#d8ff8a' : '#8affe8', 2.6), { pos: [(rnd() - .5) * 21, .5 + rnd() * .6, (rnd() - .5) * 13], esc: .038 }); }, (i, t) => { const q = t * .35 + k * 2; i.position.set(S(q) * .7, S(q * 2.3) * .16, C(q * .8) * .6); }); }
  g.traverse(o => { o.castShadow = o.receiveShadow = false; });
  return { g, anda: () => { const t = uni.uT.value; for (const f of anda) f(t); }, solta() { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.dispose) o.dispose(); if (o.name) o.material.dispose(); }); } };
}
function trem(o) {
  const preto = mat('#2f3640', .5, .5), verm = mat('#c8402f', .6), ouro = mat('#ffc63a', .3, .8, .1); o.cil(.17, .17, .7, preto, { pos: [.1, .36, 0], rot: [0, 0, PI / 2] }, 10); o.caixa(.34, .5, .42, verm, { pos: [-.36, .42, 0] }, .03); o.caixa(.42, .05, .5, preto, { pos: [-.36, .7, 0] }, .02); o.cil(.09, .05, .22, preto, { pos: [.3, .62, 0] }, 8); o.bola(.07, ouro, { pos: [.02, .55, 0] }, 7); o.caixa(1.1, .08, .36, verm, { pos: [0, .16, 0] }, .02); o.bola(.05, luz('#ffe79a', 2.4), { pos: [.47, .42, 0] }, 6);
  for (let v = 0; v < 3; v++) { const x = -1.15 - v * .95; o.caixa(.8, .3, .42, mat(['#3f7fb0', '#d0962e', '#4f9a55'][v], .75), { pos: [x, .32, 0] }, .03); o.caixa(.7, .1, .3, mat('#5a4030', .95), { pos: [x, .48, 0] }, .04); for (const a of [-.25, .25]) for (const s of [-1, 1]) o.cil(.09, .09, .05, preto, { pos: [x + a, .1, s * .19], rot: [PI / 2, 0, 0] }, 8); }
  for (const a of [-.35, 0, .32]) for (const s of [-1, 1]) o.cil(.1, .1, .05, preto, { pos: [a, .1, s * .19], rot: [PI / 2, 0, 0] }, 8);
}
