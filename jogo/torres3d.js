// As 57 torres (8 famílias x 7 estágios, e um oitavo do Atirador) em 3D. Medidas em pixels do mapa antigo (uma casa = 40), x = frente da arma, y = altura.
// Cada modelo sai em duas geometrias: base (parada, é a parede do labirinto) e cabeça (gira e mira).
import { T, Obra, M, mat, luz, gelo, PI, PI2 } from './kit.js?v=52a1f09f28';
export const COR = { arrow: '#51cf66', gun: '#ced4da', ice: '#4dabf7', cannon: '#ff922b', sniper: '#b197fc', push: '#f783ac', support: '#38d9a9', mage: '#e0315f' };
export const BORDA = [null, '#ff8a2e', '#f4f7fb', '#ffc91f', '#22d3f5', '#d23bff', '#ff3535', '#a06bff'];
const TOPO = { arrow: '#3f8a50', gun: '#7d8a99', ice: '#3577b0', cannon: '#a85a24', sniper: '#6a51b5', push: '#b0567c', support: '#23997a', mage: '#7a1f45' };
const PEDRA = { arrow: '#4d6a4f', gun: '#5d6875', ice: '#3d6489', cannon: '#7a5236', sniper: '#554a86', push: '#7d4a62', support: '#2f6b5a', mage: '#4a2f55' };
const alturaBase = lvl => 11 + lvl * .9;

function contorno(lvl, k = 1) {
  const pts = [], arredonda = (l, r) => { for (const [cx, cz, a0] of [[l - r, l - r, 0], [-l + r, l - r, 1], [-l + r, -l + r, 2], [l - r, -l + r, 3]]) for (let i = 0; i <= 3; i++) { const a = (a0 + i / 3) * PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
  if (lvl <= 1) arredonda(18.6 * k, (lvl ? 2.5 : 7) * k);
  else if (lvl <= 3) { const n = lvl === 2 ? 8 : 6; for (let i = 0; i < n; i++) { const a = i * PI2 / n + (lvl === 2 ? PI / 8 : 0); pts.push([Math.cos(a) * 20 * k, Math.sin(a) * 20 * k]); } }
  else if (lvl === 4) for (let i = 0; i < 28; i++) pts.push([Math.cos(i * PI2 / 28) * 19 * k, Math.sin(i * PI2 / 28) * 19 * k]);
  else { const n = lvl === 5 ? 24 : 16; for (let i = 0; i < n; i++) { const a = i * PI2 / n, r = lvl === 5 ? (i % 4 < 2 ? 20 : 16.6) : (i % 2 ? 15.5 : 20.5); pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k]); } }
  return pts;
}
// o que cada família tem nos cantos e nas paredes da base: é o que faz reconhecer a torre de longe
const ENFEITE = {
  arrow(o, h, lvl) { // paliçada de madeira
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { o.caixa(6.2, h - 3.4, 2, i % 2 ? M.madeira : M.madeiraEsc, { pos: [(i - 2) * 6.6, 2 + (h - 3.4) / 2, s * 16.6], ao: 8 }, .3); o.caixa(2, h - 3.4, 6.2, i % 2 ? M.madeiraEsc : M.madeira, { pos: [s * 16.6, 2 + (h - 3.4) / 2, (i - 2) * 6.6], ao: 8 }, .3); }
    for (const [x, z] of QUINAS) { o.cil(2.5, 2.9, h + 2, M.madeiraEsc, { pos: [x * 16.4, (h + 2) / 2, z * 16.4], ao: 8 }, 6); o.cone(2.7, 5, lvl >= 3 ? M.ouro : M.madeira, { pos: [x * 16.4, h + 4.4, z * 16.4] }, 6); }
  },
  gun(o, h) { // casamata de chapa rebitada com caixas de munição
    o.caixa(33, h - 2, 33, mat('#66717e', .4, .7), { pos: [0, h / 2, 0], ao: 9 }, 3); for (const s of [-1, 1]) { o.caixa(24, 1.7, 1.2, M.preto, { pos: [0, h - 5, s * 17] }, .2); o.caixa(1.2, 1.7, 24, M.preto, { pos: [s * 17, h - 5, 0] }, .2); for (const x of [-13, 13]) o.bola(1.2, M.aco, { pos: [x, h - 5, s * 17] }, 6); }
    for (const [x, z] of [[-1, 1], [1, -1]]) { o.caixa(8, 5.5, 6.5, mat('#5c6b3c', .6, .2), { pos: [x * 14, h + 1.4, z * 14.6] }, .7); for (let i = 0; i < 3; i++) o.cil(.9, .9, 4, M.ouro, { pos: [x * 14 - 2.4 + i * 2.4, h + 5, z * 14.6] }, 5); } for (const [x, z] of [[1, 1], [-1, -1]]) o.cil(3.2, 3.6, 4, M.acoEsc, { pos: [x * 14.6, h + .6, z * 14.6] }, 8);
  },
  ice(o, h, lvl) { // rocha congelada com cristais nos cantos
    o.torno([[20, 0], [19, h * .5], [17, h - 1], [0, h - 1]], mat('#4f86b8', .35, .1), { ao: 9, rot: [0, PI / 8, 0] }, 8); for (const [i, [x, z]] of QUINAS.entries()) { o.cristal(3.4, 10 + (i * 5) % 7 + lvl * .7, gelo(i % 2 ? '#cfeaff' : '#7cc4ff', .4), { pos: [x * 15, 2, z * 15], rot: [z * .2, i, -x * .2] }, 5); o.cristal(2, 7, gelo('#ffffff', .35), { pos: [x * 10, 2, z * 17.4], rot: [z * .3, i, 0] }, 5); }
  },
  cannon(o, h, lvl) { // bastião de tijolo com ameias e balas empilhadas
    o.caixa(34, h - 1, 34, mat('#8a4f2c', .8), { pos: [0, h / 2, 0], ao: 9 }, 1); for (const s of [-1, 1]) for (let l = 0; l < 2; l++) for (let i = 0; i < 3; i++) o.caixa(9.4, 3.4, 1.4, mat(['#a8643a', '#96562f', '#b87245'][(i + l) % 3], .8), { pos: [(i - 1) * 10.6 + (l ? 2.4 : -2.4), 4 + l * 4.4, s * 17], ao: 5 }, .4);
    for (const [x, z] of QUINAS) o.caixa(7.4, 7, 7.4, mat('#6f665f', .75, .1), { pos: [x * 15, h + .6, z * 15] }, 1); for (const [x, y] of [[-3, 0], [3, 0], [0, 4]]) o.bola(2.7, M.preto, { pos: [x, h + 1.4 + y * .9, 15.8] }, 9); if (lvl >= 3) for (const [x, z] of QUINAS) o.bola(1.7, M.ouro, { pos: [x * 15, h + 5, z * 15] }, 7);
  },
  sniper(o, h) { // torre de vigia de mármore escuro com runas acesas
    o.torno([[20, 0], [18.4, 3], [16.4, h * .55], [18, h - 1], [0, h - 1]], mat('#4b4080', .4, .35), { ao: 10, rot: [0, PI / 8, 0] }, 8); for (let i = 0; i < 4; i++) { const a = i * PI / 2; o.caixa(1, h - 6, 3, luz('#b197fc', 1.7), { pos: [Math.cos(a) * 16.8, h / 2, Math.sin(a) * 16.8], rot: [0, -a, 0] }, .2); }
    for (const [x, z] of QUINAS) { o.caixa(5, h + 5, 5, mat('#6b5bb0', .35, .5), { pos: [x * 15, (h + 5) / 2, z * 15], ao: 8 }, 1); o.bola(1.8, luz('#d0bcff', 2), { pos: [x * 15, h + 6.6, z * 15] }, 7); }
  },
  push(o, h) { // casa de ventilação: grades claras nas paredes e uma biruta em cada canto
    o.caixa(33, h - 1, 33, mat('#8f4a68', .6, .2), { pos: [0, h / 2, 0], ao: 9 }, 4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { o.caixa(19, 1.3, 1.6, mat('#ffe3ee', .5), { pos: [0, 4.6 + i * 2.5, s * 16.6], rot: [s * .5, 0, 0] }, .2); o.caixa(1.6, 1.3, 19, mat('#ffe3ee', .5), { pos: [s * 16.6, 4.6 + i * 2.5, 0], rot: [0, 0, -s * .5] }, .2); }
    for (const [x, z] of QUINAS) { o.cil(1.1, 1.4, h + 9, M.branco, { pos: [x * 15.4, (h + 9) / 2, z * 15.4], ao: 8 }, 6); o.cil(2.3, 1.5, 3.4, mat('#f783ac', .6, 0, .2), { pos: [x * 15.4 + 2, h + 8, z * 15.4], rot: [0, 0, PI / 2], fx: [0, .012, 0, 0] }, 7); o.cil(1.5, .8, 3.4, mat('#ffe3ee', .6), { pos: [x * 15.4 + 5.2, h + 7.8, z * 15.4], rot: [0, 0, PI / 2], fx: [0, .02, 0, 0] }, 7); }
  },
  support(o, h) { // barraca de feira: madeira, saia listrada nas paredes e um poste com lampião em cada canto
    o.caixa(33, h - 1, 33, mat('#7a5230', .75), { pos: [0, h / 2, 0], ao: 9 }, 2); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const c = mat(i % 2 ? '#f1f3f5' : '#20c997', .6, 0, .12); o.caixa(6, 5.4, 1.4, c, { pos: [(i - 2) * 6, h - 3.4, s * 17.2], rot: [-s * .28, 0, 0] }, .3); o.caixa(1.4, 5.4, 6, c, { pos: [s * 17.2, h - 3.4, (i - 2) * 6], rot: [0, 0, s * .28] }, .3); }
    for (const [x, z] of QUINAS) { o.cil(1.5, 1.9, h + 4, M.madeiraEsc, { pos: [x * 16.2, (h + 4) / 2, z * 16.2], ao: 8 }, 6); o.bola(2.3, luz('#ffd43b', 1.5), { pos: [x * 16.2, h + 5.4, z * 16.2] }, 7); }
  },
  mage(o, h, lvl) { // santuário de pedra roxa com arcos acesos e uma vela derretida em cada canto
    o.torno([[20, 0], [18.6, 2.6], [17, h * .6], [18, h - 1], [0, h - 1]], mat('#4d3260', .75, .1), { ao: 10, rot: [0, PI / 8, 0] }, 8);
    for (const a of [0, 1, 2, 3]) { const c = Math.cos(a * PI / 2), s = Math.sin(a * PI / 2), rot = [0, -a * PI / 2, 0]; o.caixa(1.4, h - 6, 6, luz('#ff5c8a', 1.1), { pos: [c * 16.8, h / 2, s * 16.8], rot }, .3); o.caixa(2, 1.4, 8, M.ouro, { pos: [c * 17, h - 2.4, s * 17], rot }, .3); }
    for (const [i, [x, z]] of QUINAS.entries()) { const v = h + 2 + i % 3 * 1.6; o.cil(2.4, 3, v, mat('#f1e4d0', .7), { pos: [x * 15.4, v / 2, z * 15.4], ao: 6 }, 8); o.cone(1.3, 3.8, luz(lvl >= 3 ? '#e599f7' : '#ffb03b', 2.4), { pos: [x * 15.4, v + 1.9, z * 15.4], fx: [0, .02, 0, 0] }, 6); }
  },
};
const QUINAS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
function base(tipo, lvl) {
  // neutra e igual para todas (pedido do Ton): não disputa atenção com a arma
  const o = new Obra(), h = alturaBase(lvl);
  o.caixa(36, 3, 36, mat('#2b323d', .85, .05), { pos: [0, 1.5, 0], ao: 4 }, .9);
  o.chapa(contorno(0, .7), h - 3, mat('#4a5361', .6, .2), { pos: [0, 3, 0] }, .8);
  o.chapa(contorno(0, .73), .9, mat(COR[tipo], .5, .1, .35), { pos: [0, h - 1, 0] }, .2);
  o.chapa(contorno(0, .66), .8, mat('#59636f', .55, .25), { pos: [0, h - .1, 0] }, .3);
  for (let i = 0; i < lvl; i++) o.bola(1.5, luz('#ffe2ad', 1.4), { pos: [(i - (lvl - 1) / 2) * 4.4, 3.4, 18] }, 6);
  return o.fim(1 / 40);
}

// ---------- pedaços que se repetem ----------
const arco = (o, x, y, raio, mt, abre = 1.15, esp = 1.5, corda = true) => {
  const pts = []; for (let i = 0; i <= 10; i++) { const a = -abre + i * abre / 5; pts.push([x + Math.cos(a) * raio, y, Math.sin(a) * raio]); }
  o.tubo(pts, esp, mt, {}, 18);
  for (const s of [-1, 1]) { const p = [x + raio * Math.cos(abre), y, s * raio * Math.sin(abre)]; o.bola(esp * 1.35, mt, { pos: p }, 8); if (corda) o.barra(p, [x - 1, y, 0], .35, M.corda, {}, 4); }
};
const flecha = (o, y, z, de, ate, ponta = M.aco, k = 1) => {
  o.barra([de, y, z], [ate, y, z], .75 * k, mat('#ffe8c2', .6), {}, 6); o.cone(2.5 * k, 6 * k, ponta, { pos: [ate + 2.4, y, z], rot: [0, 0, -PI / 2] }, 6);
  for (const g of [0, PI / 2]) o.caixa(4.5, .5, 4.6 * k, M.pena, { pos: [de + 1, y, z], rot: [g + .5, 0, 0] }, .1);
};
const roda = (o, x, y, z, r) => {
  o.toro(r, r * .2, M.madeira, { pos: [x, y, z] }, 18); for (let i = 0; i < 4; i++) o.caixa(r * 1.9, r * .2, r * .2, M.madeiraEsc, { pos: [x, y, z], rot: [0, 0, i * PI / 4] }, .1);
  o.cil(r * .28, r * .28, r * .7, M.ouro, { pos: [x, y, z], rot: [PI / 2, 0, 0] }, 8);
};
const floco = (o, y, r, mt, esp = 1, ex = {}, centro = [0, 0]) => {
  for (let i = 0; i < 6; i++) {
    const a = i * PI / 3, p = k => [centro[0] + Math.cos(a) * r * k, y, centro[1] + Math.sin(a) * r * k]; o.barra(p(0), p(1), esp, mt, ex, 5, esp * .7);
    for (const s of [-1, 1]) { const b = a + s * .85, q = p(.5); o.barra(q, [q[0] + Math.cos(b) * r * .38, y, q[2] + Math.sin(b) * r * .38], esp * .75, mt, ex, 5, esp * .4); }
  }
};
const coluna = (o, h, r, mt) => o.torno([[r * 1.5, 0], [r * 1.5, 1.5], [r, 3], [r * .85, h - 2], [r * 1.25, h]], mt, {}, 12);

// moeda com o cifrão, virada para quem olha de cima; aceita os mesmos giros das outras peças
const CIFRAO = (() => { const o = new Obra(); o.tubo([[.44, -.36], [.08, -.6], [-.4, -.36], [0, 0], [.4, .36], [-.08, .6], [-.44, .36]].map(([x, z]) => [x, 0, z]), .13, M.preto, {}, 16, 5); o.caixa(.17, .2, 1.62, M.preto, {}, .02); return o.fim(); })();
const moeda = (o, x, y, z, r, rot = [.6, 0, 0], ex = {}) => { o.cil(r, r, r * .34, M.ouro, { pos: [x, y, z], rot, ...ex }, 20); const n = new T.Vector3(0, r * .2, 0).applyEuler(new T.Euler(...rot)); for (const s of rot[0] > 1.5 ? [-1, 1] : [1]) o.add(CIFRAO.clone(), mat('#5c3b00', .5), { pos: [x + n.x * s, y + n.y * s, z + n.z * s], rot: s < 0 ? [rot[0] - PI, 0, 0] : rot, esc: r * .82, ...ex }); };
const telhado = (o, y, z, larg, fundo, n = 5) => { for (let i = 0; i < n; i++) { const w = larg / n; o.caixa(w * .99, 1.5, fundo, mat(i % 2 ? '#f1f3f5' : '#20c997', .55, 0, .15), { pos: [(i - (n - 1) / 2) * w, y, z], rot: [.42, 0, 0] }, .3); o.bola(w * .5, mat(i % 2 ? '#f1f3f5' : '#20c997', .55, 0, .15), { pos: [(i - (n - 1) / 2) * w, y - fundo * .21, z + fundo * .45], esc: [1, .8, .35] }, 8); } };

const CABECA = {
  arrow: [
    o => { coluna(o, 9, 3, M.madeiraEsc); arco(o, -5, 11, 14, M.madeira, 1.15, 1.7); flecha(o, 11, 0, -9, 10); },
    o => { coluna(o, 10, 3.2, M.madeiraEsc); arco(o, -7, 12, 17.5, mat('#e8a15c', .55), 1.25, 1.9); o.bola(2.2, M.ouro, { pos: [10, 12, 0] }); flecha(o, 12.4, 0, -12, 13); },
    o => { coluna(o, 9, 3.6, M.acoEsc); o.caixa(25, 4, 5, M.madeira, { pos: [-2, 12, 0] }); arco(o, -1, 13, 14, M.aco, 1.25, 1.7); o.caixa(5, 6, 8, M.acoEsc, { pos: [-13, 12, 0] }); flecha(o, 15, 0, -7, 12); },
    o => {
      for (const s of [-1, 1]) roda(o, 0, 5.5, s * 9, 5.5); o.barra([0, 5.5, -9], [0, 5.5, 9], 1.2, M.acoEsc); o.caixa(27, 5, 8, M.madeira, { pos: [-1, 11, 0] }); o.caixa(3, 6, 9, M.bronze, { pos: [7, 11, 0] });
      for (const s of [-1, 1]) { o.barra([4, 13, s * 3], [9, 13, s * 13], 1.7, M.madeira); o.barra([9, 13, s * 13], [2, 13, s * 16], 1.3, M.madeira); o.barra([2, 13, s * 16], [-9, 13, 0], .4, M.corda, {}, 4); } flecha(o, 15, 0, -9, 15, M.ouro, 1.35);
    },
    o => {
      coluna(o, 8, 5, M.acoEsc); o.caixa(22, 7, 16, M.madeiraEsc, { pos: [-3, 11, 0] }); for (const s of [-1, 1]) o.caixa(22.6, 2, 2, M.bronze, { pos: [-3, 14, s * 7] }); o.caixa(6, 4, 10, M.acoEsc, { pos: [-13, 13, 0] });
      for (const s of [-1, 1]) { o.barra([3, 14, s * 7], [11, 14, s * 14], 1.6, M.aco); o.barra([11, 14, s * 14], [3, 14, s * 17], 1.2, M.aco); o.barra([3, 14, s * 17], [-9, 14.5, 0], .4, M.corda, {}, 4); flecha(o, 16, s * 4, -9, 14, luz('#66e4ff', 1.6), 1.15); }
    },
    o => {
      coluna(o, 9, 4, M.ouro); o.bola(8, luz('#ff9d2e', 1.5), { pos: [-3, 14, 0] }, 18);
      for (let i = 0; i < 10; i++) { const a = i * PI2 / 10; o.cone(1.7, 8, luz('#ffd43b', 1.8), { pos: [Math.cos(a) * 13, 13, Math.sin(a) * 13], rot: [0, -a, -PI / 2], ordem: 'YZX', fx: [0, 0, .8, 0] }, 4); }
      arco(o, -5, 20, 16, M.ouro, 1.3, 1.9); flecha(o, 20, 0, -9, 14, luz('#fff3bf', 2), 1.2);
    },
    o => { // fênix de asas abertas
      coluna(o, 10, 4, M.ouro); o.bola(6.4, luz('#ff7a2e', 1), { pos: [-1, 16, 0], esc: [1.35, 1, .95] }, 14); o.bola(4, luz('#ffb03b', 1.2), { pos: [8, 21, 0] }, 12); o.cone(1.6, 5, M.ouro, { pos: [13, 20.5, 0], rot: [0, 0, -PI / 2] }, 6);
      for (const s of [-1, 1]) { o.bola(.9, M.preto, { pos: [10.5, 22.5, s * 2.2] }, 6); for (let i = 0; i < 6; i++) { const a = .1 + i * .3, l = 20 - i * 1.6; o.chapa([[0, 0], [2.6, l * .4], [0, l], [-2.6, l * .4]].map(([x, z]) => [x, z * s]), 1.2, luz(['#ff4d3b', '#ff6b35', '#ff8f33', '#ffb03b', '#ffd43b', '#ffe98a'][i], 1.25), { pos: [2 - i * 1.6, 17 + i * .5, s * 3], rot: [0, -s * a, 0], fx: [0, .012, 0, 0] }, .4); } }
      for (const i of [-1, 0, 1]) o.cone(2, 13, luz(i ? '#ff6b35' : '#ffd43b', 1.4), { pos: [-13, 16, i * 4], rot: [0, i * .35, PI / 2], fx: [0, .02, 0, 0] }, 5);
      for (const i of [-1, 0, 1]) o.cone(.9, 5, luz('#ffd43b', 2.2), { pos: [6.5 - Math.abs(i), 26, i * 2], rot: [i * .4, 0, .3] }, 5);
    },
  ],
  gun: [
    o => { for (const a of [0, 2.1, 4.2]) o.barra([Math.cos(a) * 9, 0, Math.sin(a) * 9], [0, 8, 0], 1.1, M.acoEsc); o.caixa(13, 8, 9, mat('#8e9aa8', .4, .75), { pos: [-5, 12, 0] }); o.cano(0, 12, 0, 17, 2.4, M.aco); o.caixa(5, 7, 5, M.acoEsc, { pos: [-4, 11, 7] }); },
    o => { coluna(o, 7, 4, M.acoEsc); o.caixa(14, 8, 14, mat('#8e9aa8', .4, .75), { pos: [-6, 12, 0] }); for (const s of [-1, 1]) o.cano(0, 12.5, s * 4.2, 17, 2.3, M.aco); o.cil(4.5, 4.5, 6, M.acoEsc, { pos: [-6, 12, 9.5], rot: [PI / 2, 0, 0] }); o.caixa(8, 1.6, 10, M.ouro, { pos: [-6, 16.4, 0] }); },
    o => { coluna(o, 7, 4.5, M.acoEsc); o.caixa(15, 9, 17, mat('#7b8794', .4, .75), { pos: [-6, 12.5, 0] }, 2); for (const z of [-5.6, 0, 5.6]) o.cano(0, 13, z, 18, 2.1, M.aco); o.caixa(2.6, 5.4, 18, M.acoEsc, { pos: [11, 13, 0] }); o.bola(3.4, luz('#ffd43b', 1.6), { pos: [-6, 17, 0] }); },
    o => { coluna(o, 8, 5, M.acoEsc); o.cil(8.5, 8.5, 13, mat('#6a7683', .4, .8), { pos: [-7, 14, 0], rot: [0, 0, PI / 2] }, 14); gatling(o, 14, 0, 5, 5.2, 1.9, 21, M.branco, 8); o.cil(4.6, 4.6, 8, M.acoEsc, { pos: [-7, 10, 11], rot: [PI / 2, 0, 0] }); o.cil(1.8, 1.8, 9, luz('#ffd43b', 1.3), { pos: [-7, 10, 11], rot: [PI / 2, 0, 0] }); },
    o => { coluna(o, 7, 5.5, M.preto); o.caixa(16, 10, 21, M.preto, { pos: [-7, 13, 0] }, 2.4); o.caixa(9, 2, 7, luz('#ff3b3b', 1.4), { pos: [-7, 18, 0] }); for (const s of [-1, 1]) { o.cano(-1, 13.5, s * 5.4, 17, 3.1, M.aco, mat('#d33434', .35, .5)); o.cone(3, 7, luz('#ff6b6b', .9), { pos: [18.5, 13.5, s * 5.4], rot: [0, 0, -PI / 2], fx: [0, 0, 0, 0] }, 5); o.caixa(12, 3, 3, mat('#d33434', .4, .5), { pos: [-7, 17, s * 9] }); } },
    o => { // vulcão
      o.torno([[15, 0], [12, 5], [8.5, 9], [7, 9]], mat('#4b3a38', .9), {}, 9); for (let i = 0; i < 7; i++) { const a = i * PI2 / 7; o.barra([Math.cos(a) * 14, 1.4, Math.sin(a) * 14], [Math.cos(a) * 8.5, 9.4, Math.sin(a) * 8.5], 1, luz('#ff6b22', 2.4)); o.cone(2.2, 8, luz(i % 2 ? '#ff6b35' : '#ffd43b', 1.7), { pos: [Math.cos(a) * 10, 11, Math.sin(a) * 10], fx: [0, .05, 1.1, 0] }, 5); }
      o.bola(8.5, M.preto, { pos: [-4, 15, 0] }, 16); o.bola(4, luz('#ff6b22', 2), { pos: [-4, 20.4, 0] }, 12); for (const z of [-5, 0, 5]) o.cano(0, 16, z, 19, 2.2, M.acoEsc, luz('#ff922b', 1.6));
    },
    o => { // furacão: dois tambores girando e anéis de vento
      coluna(o, 7, 5, M.acoEsc); o.caixa(14, 11, 23, mat('#59636f', .35, .8), { pos: [-7, 14, 0] }, 3); o.bola(4.4, luz('#58dcff', 2), { pos: [-7, 20, 0] }, 14);
      for (const s of [-1, 1]) { gatling(o, 14, s * 7.4, 4, 3.6, 1.5, 21, M.branco, 0); o.toro(4.8, .9, luz('#58dcff', 1.8), { pos: [14, 14, s * 7.4], rot: [0, PI / 2, 0] }); }
      for (let i = 0; i < 3; i++) o.toro(17, .9, luz('#9cecff', 1.4), { pos: [0, 8 + i * 5, 0], rot: [PI / 2, 0, i * 2.1], fx: [0, 0, 4 + i, 0] }, 14, 1.5);
    },
  ],
  ice: [
    o => { o.cristal(6.5, 21, gelo('#7cc4ff')); for (let i = 0; i < 5; i++) { const a = i * PI2 / 5 + .4; o.cristal(3, 10, gelo('#cfeaff'), { pos: [Math.cos(a) * 8.5, 0, Math.sin(a) * 8.5], rot: [Math.sin(a) * .35, 0, -Math.cos(a) * .35] }, 5); } },
    o => { coluna(o, 9, 3.5, gelo('#4d9fe0')); o.bola(4.4, gelo('#4dabf7', .6), { pos: [0, 14, 0] }, 10); floco(o, 14, 16, gelo('#e2f3ff', .55), 1.5, { fx: [0, 0, .5, 0] }); },
    o => { coluna(o, 9, 4, gelo('#4d9fe0')); o.toro(15.5, 1.5, gelo('#a5d8ff', .8), { pos: [0, 13, 0], rot: [PI / 2, 0, 0] }, 30); floco(o, 14, 14.5, gelo('#ffffff', .6), 1.6, { fx: [0, 0, -.6, 0] }); o.cristal(3.6, 9, gelo('#74c0fc', .7), { pos: [0, 13, 0] }); },
    o => { o.cristal(6, 24, gelo('#8fd0ff', .5)); floco(o, 13, 10, gelo('#ffffff', .6), 1.3, { fx: [0, 0, .7, 0] }); for (let i = 0; i < 3; i++) { const a = i * PI2 / 3; floco(o, 17 + i * 2, 6.2, gelo('#d8efff', .9), 1, { fx: [0, 0, 1.6, 0] }, [Math.cos(a) * 14, Math.sin(a) * 14]); } },
    o => { coluna(o, 9, 5, gelo('#4d9fe0')); o.toro(12, 1.4, gelo('#74c0fc', .8), { pos: [0, 11, 0], rot: [PI / 2, 0, 0] }, 26); const L = gelo('#d5eeff', .5); o.add(new Obra().cristal(6, 40, L, {}, 6).fim(), L, { pos: [-16, 17, 0], rot: [0, 0, -PI / 2] }); for (const s of [-1, 1]) for (const k of [0, 1]) o.barra([-2 - k * 6, 17, s * 3], [-13 - k * 3, 18, s * (13 - k * 4)], 2.6, gelo('#5fb4fb', .6), {}, 5, .3); },
    o => { o.cil(17, 18, 2.4, mat('#1c7ed6', .05, .2, .35), { pos: [0, 1.2, 0] }, 24); for (const [x, z, r, h, c] of [[0, 0, 9, 30, '#eaf6ff'], [-9, 3, 6, 19, '#bfe2ff'], [8, 4, 6, 17, '#a8d6ff'], [2, -9, 6, 21, '#d6edff'], [4, 10, 4, 11, '#ffffff'], [-6, -8, 4.5, 14, '#8fc9ff']]) o.cristal(r, h, gelo(c, .35), { pos: [x, 1, z], rot: [z * .012, x, -x * .012] }, 5); },
    o => { // era glacial: coroa de lanças em volta de um núcleo
      o.toro(17, 1.3, luz('#9cecff', 1.7), { pos: [0, 8, 0], rot: [PI / 2, 0, 0], fx: [0, 0, 1, 0] }, 32); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8, g = i % 2; o.cristal(g ? 3 : 4, g ? 14 : 21, gelo(g ? '#74c0fc' : '#eaf6ff', .55), { pos: [Math.cos(a) * 6, 6, Math.sin(a) * 6], rot: [0, -a, -(g ? 1.2 : .95)], ordem: 'YZX', fx: [0, 0, .5, 0] }, 5); }
      o.bola(7, gelo('#ffffff', .9), { pos: [0, 15, 0] }, 16); o.bola(3.6, luz('#2b8fff', 2.4), { pos: [0, 21, 0] }, 12); o.toro(11, .8, luz('#ffffff', 1.4), { pos: [0, 21, 0], rot: [PI / 2 + .35, 0, 0], fx: [0, 0, -1.6, 0] }, 26);
    },
  ],
  cannon: [
    o => { for (const s of [-1, 1]) roda(o, -2, 7.5, s * 8, 7.5); o.caixa(16, 4, 10, M.madeira, { pos: [-4, 7, 0] }); o.cano(-9, 12, 0, 25, 6, mat('#4f5968', .4, .8)); o.bola(6.4, mat('#4f5968', .4, .8), { pos: [-9, 12, 0] }); },
    o => { for (const s of [-1, 1]) roda(o, -3, 8.5, s * 9.5, 8.5); o.caixa(18, 5, 11, M.madeiraEsc, { pos: [-5, 8, 0] }); o.cano(-10, 13.5, 0, 28, 6.8, M.bronze, mat('#8c5a2c', .35, .9)); for (const x of [-3, 5]) o.cil(7.5, 7.5, 2.4, M.ouro, { pos: [x, 13.5, 0], rot: [0, 0, PI / 2] }, 16); o.bola(7, M.bronze, { pos: [-10, 13.5, 0] }); o.bola(2.6, M.ouro, { pos: [-17, 13.5, 0] }, 8); },
    o => { o.caixa(28, 6, 20, M.acoEsc, { pos: [0, 3.5, 0] }, 2); for (const s of [-1, 1]) for (const x of [-9, 0, 9]) o.cil(3.6, 3.6, 3, M.preto, { pos: [x, 3.2, s * 11], rot: [PI / 2, 0, 0] }); o.cano(-8, 14, 0, 22, 9.4, mat('#6c7784', .4, .8)); o.cil(10.6, 10.6, 3.4, mat('#ff922b', .4, .3, .5), { pos: [1, 14, 0], rot: [0, 0, PI / 2] }, 18); o.bola(9, M.acoEsc, { pos: [-8, 14, 0] }); },
    o => { o.torno([[17, 0], [16, 4], [12.5, 9], [13.5, 13], [14, 18], [11.4, 19.5], [9, 18], [8.4, 8], [0, 7]], mat('#59636f', .42, .75), {}, 20); o.toro(12.6, 1.5, luz('#ff922b', 1.7), { pos: [0, 19, 0], rot: [PI / 2, 0, 0] }, 28); o.bola(5.6, mat('#15181d', .3, .8), { pos: [0, 13, 0] }); o.cone(1.4, 5, luz('#ff922b', 2.5), { pos: [0, 20, 0] }, 6); for (let i = 0; i < 6; i++) { const a = i * PI2 / 6; o.bola(1.6, M.aco, { pos: [Math.cos(a) * 15, 5, Math.sin(a) * 15] }, 7); } },
    o => { coluna(o, 7, 7, M.acoEsc); o.caixa(15, 12, 24, M.preto, { pos: [-9, 13, 0] }, 2.4); for (const s of [-1, 1]) { o.cano(-5, 14, s * 6.6, 25, 4.9, mat('#59636f', .4, .8), mat('#e8590c', .4, .4, .3)); o.cil(5.8, 5.8, 2, M.ouro, { pos: [6, 14, s * 6.6], rot: [0, 0, PI / 2] }, 14); } o.bola(4, luz('#ff922b', 1.8), { pos: [-9, 19.5, 0] }, 12); },
    o => { for (const s of [-1, 1]) roda(o, -4, 7.5, s * 13, 7.5); o.caixa(20, 7, 18, M.preto, { pos: [-6, 9, 0] }, 2); o.cano(-5, 16, 0, 31, 5.4, mat('#59636f', .38, .85)); o.cil(6.6, 6.6, 3, luz('#ff922b', 1), { pos: [15, 16, 0], rot: [0, 0, PI / 2] }, 14); for (const s of [-1, 1]) o.caixa(5, 17, 11, mat('#e8590c', .45, .4), { pos: [1, 14, s * 9], rot: [0, s * -.35, 0] }, 1.4); o.caixa(11, 9, 10, M.acoEsc, { pos: [-13, 16, 0] }, 2); for (const s of [-1, 1]) o.cil(1.7, 1.7, 14, M.aco, { pos: [2, 20.5, s * 3.4], rot: [0, 0, PI / 2] }, 8); },
    o => { // plasma
      coluna(o, 8, 7, M.preto); o.bola(10.5, M.acoEsc, { pos: [-8, 16, 0] }, 18); o.bola(5, luz('#ff6b35', 2), { pos: [-8, 23.5, 0] }, 12); o.cano(-4, 16, 0, 18, 5.6, M.preto, M.acoEsc); for (let i = 0; i < 3; i++) o.toro(8.4 - i * .8, 1.3, luz('#30d5ee', 2), { pos: [1 + i * 5, 16, 0], rot: [0, PI / 2, 0] }, 20); o.bola(5.4, luz('#b8f6ff', 2.2), { pos: [17, 16, 0], fx: [.02, 0, 0, 0] }, 14);
      for (const s of [-1, 1]) o.barra([-9, 20, s * 8], [12, 20, s * 5], 1.2, luz('#30d5ee', 1.4));
    },
  ],
  sniper: [
    o => { pedestal(o, 11); fuzil(o, 16, mat('#8c7ae6', .4, .35), 1); },
    o => { pedestal(o, 11); fuzil(o, 16, mat('#8c7ae6', .4, .35), 1.05); luneta(o, 21.5, '#74c0fc'); },
    o => { pedestal(o, 12); fuzil(o, 17, mat('#6741d9', .38, .5), 1.3, M.acoEsc); luneta(o, 24.5, '#ff6b6b'); o.caixa(6, 6, 9, M.preto, { pos: [19.5, 17.5, 0] }); for (const s of [-1, 1]) o.barra([8, 16, 0], [12, 6, s * 9], 1.1, M.aco); },
    o => { pedestal(o, 11); o.caixa(17, 11, 15, mat('#5f3dc4', .38, .5), { pos: [-8, 17, 0] }, 2.4); for (const s of [-1, 1]) o.caixa(27, 4, 3.4, M.aco, { pos: [9, 17, s * 5] }); for (let i = 0; i < 4; i++) o.caixa(1.8, 2.2, 7, luz('#4fe3ff', 2), { pos: [3 + i * 5.4, 17, 0] }, .3); o.bola(4.2, luz('#4fe3ff', 1.8), { pos: [-8, 23, 0] }); },
    o => { pedestal(o, 12); o.chapa([[-15, -7], [2, -6.5], [14, -3], [14, 3], [2, 6.5], [-15, 7]], 9, M.branco, { pos: [0, 13, 0] }, 2); o.caixa(11, 3, 7, mat('#d02a2a', .35, .3, .4), { pos: [-7, 22.4, 0] }); o.caixa(12, 2, 1.6, M.preto, { pos: [5, 22, 0] }); o.cano(13, 17.5, 0, 5, 3.2, M.acoEsc); o.bola(2.6, luz('#ff4d4d', 4), { pos: [19, 17.5, 0] }, 10); for (const s of [-1, 1]) o.caixa(17, 1.4, 1.4, luz('#ff4d4d', 1.6), { pos: [-5, 17.5, s * 7.2], rot: [0, 0, 0] }); },
    o => { pedestal(o, 11); o.bola(10, mat('#4a3690', .3, .6), { pos: [-6, 18, 0] }, 18); o.bola(4.4, luz('#4fe3ff', 2.2), { pos: [-6, 25, 0] }, 12); for (let i = 0; i < 3; i++) { const a = i * PI2 / 3 + .5, y = Math.cos(a), z = Math.sin(a); o.tubo([[-4, 18 + y * 7, z * 7], [6, 18 + y * 10, z * 10], [18, 18 + y * 4, z * 4]], 1.6, mat('#b197fc', .3, .6, .25)); } o.bola(4, luz('#c9f7ff', 3), { pos: [13, 18, 0], fx: [.02, 0, 0, 0] }, 12); o.toro(6.4, .7, luz('#4fe3ff', 2), { pos: [13, 18, 0], rot: [0, PI / 2, 0] }, 20); },
    o => { // olho cósmico
      o.torno([[8, 0], [5, 3], [2.5, 8], [5, 11]], mat('#4a3690', .3, .6), {}, 12); o.bola(11, mat('#dfe6f5', .2, 0, .05), { pos: [0, 22, 0] }, 22); o.bola(7.4, luz('#6a35ff', .9), { pos: [3, 26.6, 0] }, 18); o.bola(4.3, mat('#07070d', .05, .2), { pos: [4.6, 30.4, 0] }, 14); o.bola(1.5, luz('#ffffff', 3), { pos: [3.4, 34.2, -1.8] }, 8);
      o.toro(17, .9, luz('#b197fc', 1.8), { pos: [0, 20, 0], rot: [PI / 2 + .3, 0, 0], fx: [0, 0, 1, 0] }, 36); o.toro(15, .8, luz('#4fe3ff', 1.8), { pos: [0, 20, 0], rot: [PI / 2 - .35, .3, 0], fx: [0, 0, -1.5, 0] }, 36); o.bola(2.3, luz('#b197fc', 2.5), { pos: [17, 20, 0], fx: [0, 0, 1, 0] }, 9); o.bola(2.3, luz('#4fe3ff', 2.5), { pos: [-15, 20, 0], fx: [0, 0, -1.5, 0] }, 9);
    },
    o => { // Lua de Plasma: lua de metal com crateras, lente de plasma na frente e um anel com satélite
      o.torno([[9, 0], [6, 3], [4.4, 6], [7.5, 10]], mat('#3a2a66', .3, .7), {}, 12); for (let i = 0; i < 3; i++) { const a = i * PI2 / 3 + .5; o.tubo([[C7(a) * 6, 6, S7(a) * 6], [C7(a) * 13, 11, S7(a) * 13], [C7(a) * 13.4, 18, S7(a) * 13.4]], 1.3, mat('#b197fc', .3, .6, .3)); }
      o.bola(13, mat('#aeb8c6', .34, .75, .04), { pos: [0, 24, 0] }, 26); o.toro(13.1, .5, luz('#d58bff', 1.7), { pos: [0, 24, 0], rot: [PI / 2 + .5, 0, 0] }, 34); o.toro(13.1, .35, M.acoEsc, { pos: [0, 24, 0], rot: [.5, .7, 0] }, 30);
      for (const [x, y, z, r] of [[-.45, .8, .4, 2.8], [.1, .86, -.5, 2.1], [-.7, .55, -.45, 2.4], [-.2, .6, .78, 1.9], [.5, .8, .35, 1.4]]) { const l = Math.hypot(x, y, z), k = 12.6 / l; o.bola(r, mat('#5b6473', .6, .5), { pos: [x * k, 24 + y * k, z * k] }, 10); }
      o.bola(6.4, mat('#2a1457', .2, .5), { pos: [9.2, 26.5, 0] }, 16); o.bola(4.8, luz('#d06bff', 2.4), { pos: [11.4, 27.4, 0], fx: [.03, 0, 0, 0] }, 14); o.bola(2.2, luz('#ffffff', 3), { pos: [14.4, 28.6, 0] }, 9);
      o.toro(18.4, 1.1, luz('#a06bff', 1.9), { pos: [0, 23, 0], rot: [PI / 2 + .2, 0, 0], fx: [0, 0, .8, 0] }, 40, 5.6); o.bola(2.6, luz('#ff9df5', 2.6), { pos: [18.4, 24, 0], fx: [0, 0, 1.9, 0] }, 9);
    },
  ],
  push: [
    o => { coluna(o, 9, 3.4, M.madeiraEsc); o.barra([-15, 12, 0], [-3, 12, 0], 1.5, M.madeira); for (let i = -3; i <= 3; i++) { const a = i * .33; o.caixa(17, 1.1, 4.6, mat(i % 2 ? '#ff9dc0' : '#fff0f5', .55, 0, .12), { pos: [-3 + Math.cos(a) * 9, 12.6 + (i % 2) * .5, Math.sin(a) * 9], rot: [0, -a, 0], fx: [0, .018, 0, 0] }, .3); } o.bola(2.9, M.ouro, { pos: [-3, 13, 0] }, 9); },
    o => { coluna(o, 9, 3.4, M.acoEsc); o.toro(11.5, 1, M.branco, { pos: [2, 17, 0], rot: [0, PI / 2, 0] }, 28); for (let i = 0; i < 4; i++) { const a = i * PI / 4; o.barra([3.6, 17 + Math.cos(a) * 11.5, Math.sin(a) * 11.5], [3.6, 17 - Math.cos(a) * 11.5, -Math.sin(a) * 11.5], .4, M.aco, {}, 4); } helice(o, 1, 17, 10.6, 3, mat('#ff8fb8', .45, .1, .2), 7, .8); o.cil(4, 3, 8, mat('#a8466c', .4, .4), { pos: [-5, 17, 0], rot: [0, 0, PI / 2] }, 12); o.bola(2.4, M.ouro, { pos: [3.4, 17, 0] }, 9); },
    o => { coluna(o, 8, 4.4, M.acoEsc); o.bola(8.6, mat('#c2557f', .4, .35), { pos: [-9, 14, 0], esc: [1.1, 1, 1] }, 16); for (const x of [-13, -9, -5]) o.toro(8.8 - Math.abs(x + 9) * .3, .9, M.ouro, { pos: [x, 14, 0], rot: [0, PI / 2, 0] }, 20); corneta(o, -4, 14, 0, 9.6, 19, mat('#ff8fb8', .4, .25), mat('#5c1f3d', .6)); },
    o => { coluna(o, 8, 5, M.acoEsc); o.torno([[11.6, -8], [13.4, -5], [13.6, 5], [12.4, 8], [11, 7], [11, -7], [11.6, -8]], mat('#d3698f', .35, .5), { pos: [0, 18, 0], rot: [0, 0, -PI / 2] }, 26); o.toro(12.4, 1.1, luz('#ff9dc0', 1.5), { pos: [8, 18, 0], rot: [0, PI / 2, 0] }, 30); helice(o, 3, 18, 10.8, 9, M.branco, 8.5, .42); o.cone(4.2, 8, mat('#e64980', .35, .4, .25), { pos: [8, 18, 0], rot: [0, 0, -PI / 2] }, 12); o.cone(4.2, 9, M.acoEsc, { pos: [-8, 18, 0], rot: [0, 0, PI / 2] }, 12); },
    o => { coluna(o, 8, 5.5, M.preto); o.caixa(15, 8, 12, mat('#8f2f56', .4, .4), { pos: [-9, 14, 0] }, 2); for (const [x, g] of [[-1, 7], [6, -8.5]]) { o.toro(12, 1.3, x < 0 ? M.aco : luz('#ff9dc0', 1.4), { pos: [x, 18, 0], rot: [0, PI / 2, 0] }, 30); helice(o, x, 18, 11, 4, mat(x < 0 ? '#ffd3e2' : '#ff78a8', .4, .2, .2), g, .7); } o.bola(3, M.ouro, { pos: [8, 18, 0] }, 10); for (const s of [-1, 1]) corneta(o, -8, 13, s * 14, 5.6, 19, mat('#e64980', .4, .3), mat('#5c1f3d', .6)); },
    o => { // ciclone: funil de anéis abertos girando
      o.torno([[12, 0], [9, 3], [4, 5]], mat('#8f2f56', .4, .4), {}, 14); o.bola(3.6, luz('#ffd3e2', 2), { pos: [0, 6, 0] }, 12);
      for (let i = 0; i < 7; i++) o.toro(3.6 + i * 2.2, 1.15 + i * .1, mat(i % 2 ? '#ff78a8' : '#ffe3ee', .4, 0, .55), { pos: [0, 6 + i * 3.4, 0], rot: [PI / 2 + .07, 0, i * .9], fx: [0, 0, 5.4 - i * .35, 0] }, 22, 4.6);
      for (let i = 0; i < 6; i++) { const a = i * PI2 / 6, r = 9 + i % 3 * 3; o.caixa(2.2, 2.2, 2.2, M.ouro, { pos: [Math.cos(a) * r, 14 + i * 2, Math.sin(a) * r], rot: [a, a, 0], fx: [0, 0, 4.2, 0] }, .4); }
    },
    o => { // tufão: dois funis em sentidos opostos, olho aceso e nuvem em volta
      o.torno([[14, 0], [10, 3], [5, 5]], mat('#5c1f3d', .35, .5), {}, 16); o.bola(6, luz('#d8fbff', 1.6), { pos: [0, 24, 0] }, 16); o.bola(2.9, luz('#24b8e0', 2.6), { pos: [0, 29, 0] }, 10);
      for (let i = 0; i < 8; i++) o.toro(4 + i * 2.1, 1.2 + i * .08, mat(i % 2 ? '#ff5f98' : '#fff0f5', .4, 0, .6), { pos: [0, 5 + i * 3, 0], rot: [PI / 2 + .1, 0, i * .8], fx: [0, 0, 6.4 - i * .4, 0] }, 22, 4.3);
      for (let i = 0; i < 3; i++) o.toro(9 + i * 5.4, .9, luz('#8eeaff', 1.5), { pos: [0, 11 + i * 7, 0], rot: [PI / 2 - .12, 0, i * 2], fx: [0, 0, -4.6 + i, 0] }, 24, 3.4);
      for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; o.bola(3.1 + i % 3 * .7, mat('#ffe3ee', .8, 0, .25), { pos: [Math.cos(a) * 19, 27, Math.sin(a) * 19], fx: [0, 0, 2.2, 0] }, 7); }
    },
  ],
  // suporte não atira: a frente fica sempre virada para quem olha (eixo z)
  support: [
    o => { o.cone(16, 19, mat('#2cc295', .6, 0, .15), { pos: [0, 9.5, -1], rot: [0, PI / 4, 0] }, 4); for (const s of [-1, 1]) for (const z of [-1, 1]) o.barra([s * 11.4, .4, -1 + z * 11.4], [0, 19.2, -1], .8, M.branco); o.cone(6, 11, mat('#0b2a22', .8), { pos: [0, 5.4, 6.4], rot: [-.42, PI / 4, 0] }, 4); o.barra([0, 18, -1], [0, 25, -1], .7, M.madeiraEsc); o.chapa([[0, -2.6], [8, 0], [0, 2.6]], .8, mat('#ffd43b', .5, 0, .4), { pos: [0, 23.4, -1], rot: [PI / 2, 0, 0], fx: [0, .03, 0, 0] }); moeda(o, 8.5, 6.5, 9.5, 5.4); },
    o => { o.caixa(27, 8, 11, M.madeira, { pos: [0, 4, 6] }); o.caixa(29, 1.8, 13, M.madeiraEsc, { pos: [0, 8.6, 6] }); for (const s of [-1, 1]) { o.cil(1, 1, 20, M.madeiraEsc, { pos: [s * 12.6, 10, 10] }, 6); o.cil(1, 1, 24, M.madeiraEsc, { pos: [s * 12.6, 12, -9] }, 6); } telhado(o, 21, 0, 30, 24); for (const [x, c] of [[-8, '#ff6b6b'], [-2.5, '#ffd43b'], [3, '#51cf66']]) o.bola(2.4, mat(c, .5, 0, .2), { pos: [x, 11, 8] }, 8); moeda(o, 0, 6, 12.6, 5, [1.1, 0, 0]); },
    o => { coluna(o, 6, 5, M.acoEsc); o.cil(12, 12, 4.4, mat('#93a1af', .35, .85), { pos: [0, 9, 0], fx: [0, 0, .7, 0] }, 22); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; o.caixa(5, 4.4, 5, mat('#93a1af', .35, .85), { pos: [Math.cos(a) * 13.4, 9, Math.sin(a) * 13.4], rot: [0, -a, 0], fx: [0, 0, .7, 0] }, .8); } o.toro(9.4, .9, luz('#38d9a9', 1.7), { pos: [0, 11.4, 0], rot: [PI / 2, 0, 0] }, 26); moeda(o, 0, 13.6, 0, 8, [.35, 0, 0]); for (const s of [-1, 1]) { o.barra([s * 14, 2, -8], [s * 9, 19, -9], 1.2, M.madeira); o.caixa(6.5, 4, 3.6, M.aco, { pos: [s * 9, 19, -9], rot: [0, 0, s * .28] }, .6); } },
    o => { o.caixa(30, 11, 19, M.madeira, { pos: [0, 5.5, 0] }); o.add(new T.CylinderGeometry(9.6, 9.6, 30, 16, 1, false, 0, PI), M.madeira, { pos: [0, 11, 0], rot: [0, 0, PI / 2] }); for (const x of [-11, 0, 11]) { o.caixa(3, 11.4, 19.8, M.bronze, { pos: [x, 5.7, 0] }, .4); o.toro(9.7, 1, M.bronze, { pos: [x, 11, 0], rot: [0, PI / 2, 0] }, 22, PI); } o.caixa(30.6, 1.8, 19.8, M.acoEsc, { pos: [0, 11, 0] }, .4); moeda(o, 0, 11, 10.8, 6, [1.1, 0, 0]); for (const [x, z] of [[-12, 13], [12, 12.6]]) { o.bola(4, mat('#c9a26a', .85), { pos: [x, 3.4, z], esc: [1, 1.1, 1] }, 9); o.cone(1.8, 3, mat('#a07c48', .85), { pos: [x, 8, z] }, 6); } },
    o => { for (let i = 0; i < 3; i++) o.caixa(33 - i * 3, 2, 26 - i * 3, M.branco, { pos: [0, 1 + i * 2, 0] }, .4); o.caixa(23, 13, 14, mat('#cfd8e0', .6), { pos: [0, 12, -3] }, .5); for (const x of [-11, -3.7, 3.7, 11]) { o.cil(1.7, 2, 12.4, M.branco, { pos: [x, 12, 8] }, 10); for (const y of [6.4, 18]) o.caixa(5, 1.4, 5, M.ouro, { pos: [x, y, 8] }, .3); } o.caixa(30, 2.6, 24, M.branco, { pos: [0, 19.8, 0] }, .5); o.chapa([[-15.5, 0], [15.5, 0], [0, -10]], 22, mat('#2cc295', .5, .1, .15), { pos: [0, 21, -10.5], rot: [PI / 2, 0, 0] }, .5); moeda(o, 0, 25, 12.4, 4.6, [1.2, 0, 0]); },
    o => { for (const [x, z, n] of [[-11, 3, 5], [0, 9, 3], [11, 3, 6], [-6, -8, 7], [6, -8, 8]]) for (let i = 0; i < n; i++) o.cil(5.2, 5.2, 1.9, i % 2 ? mat('#e8a400', .3, .9, .1) : M.ouro, { pos: [x + (i % 3 - 1) * .5, 1 + i * 2.1, z + (i % 2) * .5] }, 14); o.toro(16.5, 1, luz('#38d9a9', 1.8), { pos: [0, 2, 0], rot: [PI / 2, 0, 0] }, 32); moeda(o, 0, 25, 0, 8, [PI / 2, 0, 0], { fx: [0, 0, 1.4, 0] }); },
    o => { // farol dourado
      for (let i = 0; i < 4; i++) o.cil(9 - i * 1.3, 10.3 - i * 1.3, 5, i % 2 ? M.branco : mat('#20c997', .45, .1, .2), { pos: [0, 2.5 + i * 5, 0] }, 18); o.toro(8.4, 1.2, M.ouro, { pos: [0, 20.6, 0], rot: [PI / 2, 0, 0] }, 24); o.bola(5.4, luz('#fff3bf', 2.4), { pos: [0, 24.5, 0] }, 14); for (const a of [.8, 2.4, 3.9, 5.5]) o.cil(.6, .6, 9, M.ouro, { pos: [Math.cos(a) * 6.4, 25, Math.sin(a) * 6.4] }, 5);
      for (let i = 0; i < 6; i++) { const a = i * PI2 / 6; o.cone(2.8, 15, luz(i % 2 ? '#ffd43b' : '#63e6be', 1.7), { pos: [Math.cos(a) * 13.5, 24.5, Math.sin(a) * 13.5], rot: [0, -a, PI / 2], ordem: 'YZX', fx: [0, 0, 1.2, 0] }, 5); } o.cone(8.4, 6, M.ouro, { pos: [0, 32, 0] }, 14); moeda(o, 0, 40, 0, 6, [PI / 2, 0, 0], { fx: [0, 0, 1.2, 0] });
    },
  ],
};
// ---------- mago: manto, chapéu pontudo e cajado; a frente (eixo x) olha para quem está sendo sugado ----------
const PELE = mat('#ffd0a0', .7);
function bruxo(o, manto, chapeu, fita, barba = false) {
  const m = mat(manto, .7, 0, .1), c = mat(chapeu, .6, 0, .14), f = mat(fita, .4, .5, .35);
  o.torno([[11, 0], [10.4, 1.6], [7, 9], [5, 14], [0, 15.4]], m, { ao: 5 }, 16); o.toro(10.7, .75, f, { pos: [0, 1.4, 0], rot: [PI / 2, 0, 0] }, 24); o.barra([9.8, 2, 0], [5, 13.6, 0], .9, f, {}, 5); o.toro(6.4, .7, f, { pos: [0, 10, 0], rot: [PI / 2, 0, 0] }, 18);
  for (const s of [-1, 1]) { o.barra([.5, 13, s * 4], [s > 0 ? 8 : 9, 12, s * 7.6], 1.7, m, {}, 8, 2.7); o.bola(1.8, PELE, { pos: [s > 0 ? 9 : 10, 12, s * 7.8] }, 8); o.bola(.95, M.preto, { pos: [5.2, 19.6, s * 1.9] }, 7); }
  o.bola(5.4, PELE, { pos: [.6, 18.6, 0] }, 14); o.bola(1.2, mat('#f2a878', .7), { pos: [6, 18, 0] }, 7);
  if (barba) { o.cone(3.9, 11, mat('#f4f6f8', .8, 0, .1), { pos: [5.2, 11.8, 0], rot: [0, 0, PI + .18] }, 9); for (const s of [-1, 1]) o.barra([6, 16.9, 0], [4.8, 15.8, s * 3.6], 1, mat('#ffffff', .8, 0, .1), {}, 6, .4); }
  o.torno([[0, 0], [11.6, -.6], [11.8, .3], [6.6, 1.5], [6.1, 3], [4.4, 7.6], [3, 11.4], [0, 12.2]], c, { pos: [0, 21.6, 0], rot: [0, 0, -.06] }, 18); o.barra([-.2, 32.4, 0], [-3.6, 37.2, 0], 3, c, {}, 9, 1.8); o.barra([-3.6, 37.2, 0], [-8.6, 38.4, 0], 1.9, c, {}, 8, .3); o.toro(6.3, 1, f, { pos: [.2, 23.8, 0], rot: [PI / 2, .06, 0] }, 22);
}
const cajado = (o, topo = 24, mt = M.madeira) => { o.barra([9, 0, -9], [10, topo, -9], 1.1, mt); for (const s of [-1, 1]) o.barra([10, topo, -9], [10 + s * 2.6, topo + 3.4, -9], .8, mt, {}, 5, .4); };
const orbe = (o, y, r, cor) => { o.bola(r, luz(cor, 1.9), { pos: [10, y, -9], fx: [.012, 0, 0, 0] }, 14); o.toro(r + 1.6, .45, luz(cor, 1.5), { pos: [10, y, -9], rot: [PI / 2 + .3, 0, 0] }, 20); };
const caveira = (o, y, r) => { const b = mat('#f1f3f5', .5, 0, .2); o.bola(r, b, { pos: [10, y, -9] }, 12); o.caixa(r * 1.1, r * .8, r * 1.1, b, { pos: [10 + r * .3, y - r * .85, -9] }, .4); for (const s of [-1, 1]) o.bola(r * .3, luz('#ff3d7f', 2.4), { pos: [10 + r * .84, y + r * .1, -9 + s * r * .42] }, 7); };
// almas: gotinhas acesas dando voltas no mago
const almas = (o, n, raio, y, cor, gira = 1.5) => { for (let i = 0; i < n; i++) { const a = i * PI2 / n, x = Math.cos(a) * raio, z = Math.sin(a) * raio, b = a + (gira > 0 ? .3 : -.3), ex = { fx: [0, 0, gira, 0] }; o.bola(1.9, luz(cor, 2.1), { pos: [x, y + i % 2 * 3, z], ...ex }, 8); o.barra([x, y + i % 2 * 3, z], [Math.cos(b) * raio, y + 1 + i % 2 * 3, Math.sin(b) * raio], 1.5, luz(cor, 1.2), ex, 6, .2); } };
const runas = (o, raio, cor, gira, n = 8) => { for (let i = 0; i < n; i++) { const a = i * PI2 / n; o.toro(raio, .7, luz(cor, 1.7), { pos: [0, 1.4, 0], rot: [PI / 2, 0, a], fx: [0, 0, gira, 0] }, 20, PI2 / n * .62); } };
const estrela = (o, x, y, r, cor = '#ffd43b') => o.chapa(Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, k = i % 2 ? r * .45 : r; return [Math.cos(a) * k, Math.sin(a) * k]; }), .9, luz(cor, 1.5), { pos: [x, y, 0], rot: [0, 0, -PI / 2 + .25] }, .2);
CABECA.mage = [
  o => { bruxo(o, '#b0204f', '#d02a60', '#ffc2d8'); cajado(o); orbe(o, 28, 2.9, '#ff8fab'); },
  o => { bruxo(o, '#862e9c', '#9c36b5', '#ffd43b'); estrela(o, 5.4, 27.6, 3.4); cajado(o); orbe(o, 28.6, 3.7, '#ff8fab'); },
  o => { bruxo(o, '#5f3dc4', '#7048e8', '#ffd43b', true); estrela(o, 5.4, 27.6, 3); cajado(o); orbe(o, 28.8, 4, '#7dff8f'); for (const [y, g] of [[0, .4], [2, -.3]]) o.caixa(8, 2, 6, mat(y ? '#c2255c' : '#2f9e44', .7), { pos: [-3, 1 + y, -13], rot: [0, g, 0] }, .4); },
  o => { runas(o, 16.5, '#e599f7', .9); bruxo(o, '#3b1f6e', '#5f3dc4', '#e599f7', true); cajado(o); caveira(o, 29, 4.2); },
  o => { // ceifador: foice no lugar do cajado e três almas presas
    bruxo(o, '#30353d', '#4a525c', '#ff6b6b', true); o.barra([9, 0, -9], [10, 31, -9], 1.2, M.acoEsc); const f = [[13, 31, -9], [8, 34.6, -10], [1, 35.6, -11], [-5, 33, -11.6], [-9, 28.6, -12]]; for (let i = 0; i < 4; i++) o.barra(f[i], f[i + 1], 1.9 - i * .4, mat('#f1f5f9', .15, .75, .25), {}, 6, 1.5 - i * .46);
    orbe(o, 30.6, 2.8, '#ff6b6b'); almas(o, 3, 16, 9, '#b2f2bb');
  },
  o => { // arquimago: raios de runa girando no chão, orbe de cristal e quatro almas
    for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; o.barra([Math.cos(a) * 12.5, 1.4, Math.sin(a) * 12.5], [Math.cos(a) * 18.5, 1.4, Math.sin(a) * 18.5], 1, luz('#e599f7', 1.9), { fx: [0, 0, .7, 0] }, 5, .3); }
    bruxo(o, '#c2255c', '#862e9c', '#ffd43b', true); estrela(o, 5.4, 27.6, 3.8); cajado(o, 24, M.ouro); o.cristal(4, 13, luz('#66e4ff', 1.8), { pos: [10, 24.5, -9] }, 6); o.toro(5.6, .6, luz('#c9f7ff', 1.8), { pos: [10, 30, -9], rot: [PI / 2 + .35, 0, 0] }, 22); almas(o, 4, 17, 10, '#ff8fab', -1.6);
  },
  o => { // grão-mago: flor de magia aberta no chão, manto branco e cinco almas
    for (let i = 0; i < 6; i++) { const a = i * PI2 / 6; o.chapa([[9, -3.4], [19.5, 0], [9, 3.4]], 1, luz(i % 2 ? '#e599f7' : '#ff8fab', 1.3), { pos: [0, .8, 0], rot: [0, a, 0], fx: [0, 0, -.9, 0] }, .2); } o.toro(13.4, .9, M.ouro, { pos: [0, 2.2, 0], rot: [PI / 2, 0, 0] }, 30);
    bruxo(o, '#f1f3f5', '#c2255c', '#ffd43b', true); estrela(o, 5.4, 27.6, 3.8); cajado(o, 24, M.ouro); caveira(o, 29.6, 4.6); o.toro(7, .6, luz('#ffd43b', 1.9), { pos: [10, 29.6, -9], rot: [PI / 2 + .3, 0, 0] }, 24); almas(o, 5, 18, 11, '#8ce99a', 2.2);
  },
];
// ---------- 8º estágio das sete famílias que não tinham (o Atirador já tem a Lua de Plasma) ----------
// flecha mata-dragão, deitada no eixo X: rabo em x0, ponta em x0 + 44*k
function mataDragao(o, x0, y, z, k = 1) {
  const em = x => x0 + x * k, lamina = mat('#dbe4ee', .22, .92, .08), ferro = mat('#48515c', .35, .9), pluma = mat('#e03131', .6, 0, .28);
  o.barra([em(0), y, z], [em(34), y, z], 1.25 * k, mat('#6b3d1c', .7), {}, 8);
  for (const x of [1, 12, 24, 31]) o.cil(1.9 * k, 1.9 * k, 1.6 * k, x === 1 ? M.ouro : ferro, { pos: [em(x), y, z], rot: [0, 0, PI / 2] }, 8);
  for (const x of [15, 18, 21]) o.toro(1.5 * k, .45 * k, luz('#8cffb0', 2.2), { pos: [em(x), y, z], rot: [0, PI / 2, 0] }, 10);
  // ponta farpada em cruz, para aparecer de qualquer lado
  const ponta = [[45, 0], [29, 9], [33, 2.4], [28, 1.4], [28, -1.4], [33, -2.4], [29, -9]].map(([x, w]) => [em(x), w * k]);
  o.chapa(ponta, 1.5 * k, lamina, { pos: [0, y - .75 * k, z] }, .35); o.chapa(ponta, 1.5 * k, lamina, { pos: [0, y, z - .75 * k], rot: [PI / 2, 0, 0] }, .35);
  for (let i = 0; i < 3; i++) o.chapa([[1, .9], [3, 6.4], [13, 4.6], [11, .9]].map(([x, w]) => [em(x), w * k]), .8 * k, pluma, { pos: [0, y, z], rot: [i * PI2 / 3 + .3, 0, 0] }, .2);
}
CABECA.arrow.push(o => { // Constelação: arco celeste armado com a mata-dragão e um céu de estrelas girando
  const noite = mat('#22347a', .45, .5, .12), fio = luz('#5aa8ff', 1.1);
  o.torno([[9, 0], [8, 2.5], [4.6, 5], [4, 12], [7, 14.5]], noite, {}, 12); o.toro(8.6, 1, M.ouro, { pos: [0, 2.6, 0], rot: [PI / 2, 0, 0] }, 24);
  arco(o, -4, 17, 19, M.ouro, 1.28, 2.2); arco(o, -4, 17, 15.5, luz('#7fe8ff', 1.5), 1.2, .9, false); o.bola(3.4, luz('#eaf6ff', 2.4), { pos: [14.6, 14.6, 0] }, 12);
  mataDragao(o, -17, 19, 0, .98);
  const ceu = [[0, 30, 19], [.75, 37, 17], [1.5, 31, 20], [2.3, 40, 15], [3.1, 33, 19], [3.9, 39, 17], [4.6, 29, 20], [5.45, 36, 18]].map(([a, y, r]) => [Math.cos(a) * r, y, Math.sin(a) * r]), gira = { fx: [0, 0, .55, 0] };
  ceu.forEach((p, i) => { o.barra(p, ceu[(i + 1) % ceu.length], .28, fio, gira, 4); o.bola(i % 3 ? 1.8 : 2.7, luz(i % 2 ? '#fff3bf' : '#ffffff', 2.6), { pos: p, ...gira }, 8); if (!(i % 3)) for (const d of [[5, 0, 0], [0, 5, 0], [0, 0, 5]]) o.barra([p[0] - d[0], p[1] - d[1], p[2] - d[2]], [p[0] + d[0], p[1] + d[1], p[2] + d[2]], .35, luz('#fff3bf', 2), gira, 4, .1); });
});
CABECA.gun.push(o => { // Chuva de Aço: tambor de oito canos no meio e canos abertos em leque
  const chapaF = mat('#3f4854', .38, .85), brasa = luz('#ff922b', 2.1);
  coluna(o, 7, 6, M.preto);
  o.chapa([[-13, -12], [-2, -17], [8, -12], [12, -4], [12, 4], [8, 12], [-2, 17], [-13, 12]], 4, chapaF, { pos: [0, 7, 0] }, 1);
  o.caixa(15, 11, 15, mat('#59636f', .35, .85), { pos: [-9, 16, 0] }, 3); o.caixa(3.4, 12, 16, M.ouro, { pos: [-5, 16, 0] }, .8);
  o.bola(5.2, brasa, { pos: [-10, 24, 0] }, 14); o.toro(6, .9, M.ouro, { pos: [-10, 22.6, 0], rot: [PI / 2, 0, 0] }, 20);
  gatling(o, 17, 0, 8, 5.6, 1.55, 23, M.aco, 9); o.toro(7.6, 1.1, brasa, { pos: [8, 17, 0], rot: [0, PI / 2, 0] }, 26);
  for (const s of [-1, 1]) for (const [a, y, c] of [[.42, 13.5, 21], [.82, 12.5, 19]]) {
    o.cano(1, y, 0, c, 2.1, M.acoEsc, mat('#c9791f', .35, .8, .25), { rot: [0, s * a, 0] }); o.cano(1, y + 4.6, 0, c - 4, 1.6, M.aco, M.preto, { rot: [0, s * a, 0] });
    o.caixa(3, 8.5, 5.4, chapaF, { pos: [Math.cos(a) * 13, y + 2.2, -Math.sin(s * a) * 13], rot: [0, s * a, 0] }, .5);
  }
  for (const s of [-1, 1]) { o.cil(6.4, 6.4, 7, chapaF, { pos: [-9, 12, s * 12.5], rot: [PI / 2, 0, 0] }, 14); o.toro(4.6, .8, M.ouro, { pos: [-9, 12, s * 16.2] }, 18);
    for (let i = 0; i < 6; i++) { const k = i / 5; o.cil(.9, .9, 4.4, M.ouro, { pos: [-8 + 9 * k, 17 + Math.sin(k * PI) * 7 - k * 3, s * (12 - 6 * k)], rot: [PI / 2 + s * .25, 0, 0] }, 5); } }
});
CABECA.ice.push(o => { // Zero Absoluto: prisma no meio de ondas congeladas, floco no alto e cubos de gelo em órbita
  o.cil(18, 19.4, 2.2, gelo('#1f7fd1', .45), { pos: [0, 1.1, 0] }, 30);
  for (const [r, y, g, c] of [[9.5, 3.6, 1.7, '#e2f3ff'], [13.6, 3, 1.35, '#a5d8ff'], [17.6, 2.5, 1.05, '#e2f3ff']]) o.toro(r, g, gelo(c, .8), { pos: [0, y, 0], rot: [PI / 2, 0, 0] }, 36);
  o.cristal(7.6, 35, gelo('#bfe2ff', .65), { pos: [0, 2, 0] }, 6); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .5; o.cristal(2.9, 14 + (i % 2) * 6, gelo(i % 2 ? '#74c0fc' : '#eaf6ff', .55), { pos: [Math.cos(a) * 7.4, 2, Math.sin(a) * 7.4], rot: [Math.sin(a) * .42, 0, -Math.cos(a) * .42] }, 5); }
  floco(o, 41, 15, gelo('#ffffff', .95), 1.5, { fx: [0, 0, .7, 0] }); o.bola(3.4, luz('#2b8fff', 2.6), { pos: [0, 42, 0] }, 12);
  o.toro(12.5, .75, luz('#9cecff', 1.8), { pos: [0, 30, 0], rot: [PI / 2 + .24, 0, 0], fx: [0, 0, -1.5, 0] }, 32);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .3, p = [Math.cos(a) * 17, 17 + (i % 2) * 6, Math.sin(a) * 17], ex = { fx: [0, 0, .8, 0] }; o.caixa(7.4, 7.4, 7.4, gelo('#8fd0ff', .5), { pos: p, rot: [.3, a, .2], ...ex }, 1.1); o.bola(1.5, M.preto, { pos: [p[0] * 1.24, p[1] + 1.6, p[2] * 1.24], ...ex }, 7); }
});
CABECA.cannon.push(o => { // Sol de Bolso: morteiro curto segurando um sol pequeno na boca
  const casco = mat('#2b303a', .4, .8), chama = luz('#ff6b22', 2), sol = luz('#ffb703', 2.1);
  for (const s of [-1, 1]) roda(o, -7, 8, s * 13.5, 8); o.caixa(19, 7, 20, mat('#7a3b14', .6, .3), { pos: [-7, 9.5, 0] }, 2); for (const s of [-1, 1]) o.caixa(20, 2, 2.4, M.ouro, { pos: [-7, 13.4, s * 9] }, .5);
  o.bola(9.6, casco, { pos: [-10, 18, 0] }, 18); o.cano(-9, 18, 0, 17, 8, casco, M.ouro); o.toro(11, 1.3, M.ouro, { pos: [-12, 18, 0], rot: [0, PI / 2, 0] }, 26);
  for (let i = 0; i < 10; i++) { const a = i * PI2 / 10; o.cone(1.7, 6, M.ouro, { pos: [-12, 18 + Math.cos(a) * 13.4, Math.sin(a) * 13.4], rot: [a, 0, 0] }, 4); }
  for (const [y, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.tubo([[4, 18 + y * 9, z * 9], [13, 18 + y * 12.5, z * 12.5], [20, 18 + y * 9, z * 9]], 1.4, M.ouro, {}, 10, 5);
  o.bola(8.4, sol, { pos: [17, 18, 0], fx: [.035, 0, 0, 0] }, 18); for (const [x, y, z, r] of [[20, 24, 3, 3.2], [13, 25, -3, 2.6], [23, 19, -3, 2.4], [16, 22, 6, 2.2]]) o.bola(r, luz('#fff3bf', 2.6), { pos: [x, y, z], fx: [.05, 0, 0, 0] }, 9);
  for (let i = 0; i < 12; i++) { const a = i * PI2 / 12 + .13, g = i % 2, r = g ? 11.6 : 13.2; o.cone(g ? 1.8 : 2.4, g ? 7 : 10, g ? sol : chama, { pos: [17, 18 + Math.cos(a) * r, Math.sin(a) * r], rot: [a, 0, 0], fx: [.02, .03, 0, 0] }, 5); }
  o.toro(14, .6, chama, { pos: [-2, 9.4, 0], rot: [PI / 2, 0, 0], fx: [0, 0, 1.4, 0] }, 34, 4.4);
});
CABECA.push.push(o => { // Olho do Furacão: um tornado preso no alto da torre, do chão até a nuvem
  const gira = v => ({ fx: [0, 0, v, 0] });
  o.torno([[15, 0], [14, 2.4], [9, 4], [3.4, 4.6]], mat('#4a2036', .5, .4), {}, 18); o.toro(14.6, .9, luz('#8eeaff', 1.4), { pos: [0, 2.4, 0], rot: [PI / 2, 0, 0] }, 34);
  o.torno([[1.4, 4], [2.2, 12], [3.8, 22], [6.4, 32], [9.6, 40], [11, 43]], mat('#7d8499', .9, 0, .1), {}, 18);
  for (let k = 0; k < 6; k++) { const grossa = k % 2 === 0, pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, r = 2.4 + 14.5 * Math.pow(t, 1.55) + (grossa ? 1.2 : .4), a = k * PI / 3 + t * PI2 * (grossa ? 1.7 : 2.3); pts.push([Math.cos(a) * r, 4.5 + 39 * t + (grossa ? 0 : 1.2), Math.sin(a) * r]); } o.tubo(pts, grossa ? 1.35 : .7, mat(grossa ? '#dfe6f2' : (k % 3 ? '#ff9ec4' : '#9fb4cc'), .8, 0, grossa ? .24 : .45), gira(5.5), 46, 5); }
  for (let i = 0; i < 16; i++) { const a = i * PI2 / 16, r = 12.5 + (i % 3) * 1.3; o.bola(3.1 + (i % 3) * .7, mat(i % 2 ? '#8b93a8' : '#565d73', .95, 0, .08), { pos: [Math.cos(a) * r, 44.5 + (i % 2) * 1.4, Math.sin(a) * r], esc: [1.25, .55, 1.25], ...gira(1.4) }, 8); }
  o.toro(7.6, 1.3, luz('#8eeaff', 2), { pos: [0, 47, 0], rot: [PI / 2, 0, 0] }, 26); o.bola(4.6, luz('#d8fbff', 2.4), { pos: [0, 46, 0] }, 14); o.bola(2.2, mat('#0b2540', .2, .3), { pos: [0, 50.2, 0] }, 10);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, t = .2 + (i % 5) * .16, r = 6 + 15 * Math.pow(t, 1.4); o.caixa(2.3, 2.3, 2.3, i % 3 ? M.ouro : M.madeira, { pos: [Math.cos(a) * r, 5 + 34 * t, Math.sin(a) * r], rot: [a, a * .7, 0], ...gira(4.2) }, .4); }
});
CABECA.support.push(o => { // Cidadela: muralha com portão, quatro torres de telhado verde e a torre de menagem no meio
  const pedra = mat('#e3e9ee', .6), telha = mat('#1fa97f', .5, .1, .18), bandeira = mat('#ffd43b', .5, 0, .4);
  o.caixa(34, 3, 34, mat('#b9c3cc', .7), { pos: [0, 1.5, 0] }, .6);
  for (const s of [-1, 1]) { o.caixa(24, 9, 3, pedra, { pos: [0, 7.5, s * 13.5], ao: 10 }, .4); o.caixa(3, 9, 24, pedra, { pos: [s * 13.5, 7.5, 0], ao: 10 }, .4); for (let i = -2; i <= 2; i++) { o.caixa(2.6, 2.6, 3.2, pedra, { pos: [i * 4.8, 13.2, s * 13.5] }, .3); o.caixa(3.2, 2.6, 2.6, pedra, { pos: [s * 13.5, 13.2, i * 4.8] }, .3); } }
  o.caixa(8.4, 7, 1.4, M.madeiraEsc, { pos: [0, 6.4, 15.2] }, .3); o.toro(4.2, 1.1, M.ouro, { pos: [0, 9.8, 15.4] }, 18, PI); for (const x of [-2, 2]) o.caixa(.7, 7.4, .5, M.preto, { pos: [x, 6.4, 16] }, .1);
  for (const [x, z] of QUINAS) { o.cil(4.2, 4.8, 19, pedra, { pos: [x * 14, 11, z * 14], ao: 9 }, 10); o.toro(4.5, .8, M.ouro, { pos: [x * 14, 20.4, z * 14], rot: [PI / 2, 0, 0] }, 16); o.cone(5.8, 10, telha, { pos: [x * 14, 25.6, z * 14] }, 10); o.bola(1.3, M.ouro, { pos: [x * 14, 31.2, z * 14] }, 8); o.caixa(1.6, 3.6, 1, luz('#ffd43b', 2), { pos: [x * 14, 15, z * 14 + 4.4] }, .2); }
  o.cil(7, 7.8, 24, pedra, { pos: [0, 15, 0], ao: 12 }, 14); o.cil(9, 8, 3, M.ouro, { pos: [0, 27, 0] }, 14); for (let i = 0; i < 8; i++) { const a = i * PI / 4; o.caixa(2.4, 3, 2.4, pedra, { pos: [Math.cos(a) * 8.2, 29.8, Math.sin(a) * 8.2], rot: [0, -a, 0] }, .3); }
  o.cone(7.8, 13, telha, { pos: [0, 35, 0] }, 14); for (const a of [.9, 2.3]) o.caixa(2, 4, 1, luz('#ffd43b', 2.2), { pos: [Math.cos(a) * 7.4, 19, Math.sin(a) * 7.4], rot: [0, -a + PI / 2, 0] }, .2);
  o.barra([0, 41, 0], [0, 49, 0], .6, M.madeiraEsc); o.chapa([[0, -3], [10, 0], [0, 3]], .8, bandeira, { pos: [0, 46, 0], rot: [PI / 2, 0, 0], fx: [0, .035, 0, 0] });
  o.toro(20, .9, luz('#ffd43b', 1.8), { pos: [0, 30, 0], rot: [PI / 2 + .12, 0, 0], fx: [0, 0, .8, 0] }, 48);
  for (let i = 0; i < 3; i++) { const a = i * PI2 / 3; moeda(o, Math.cos(a) * 20, 30, Math.sin(a) * 20, 4.2, [PI / 2, 0, 0], { fx: [0, 0, .8, 0] }); }
});
CABECA.mage.push(o => { // Senhor do Eclipse: sol tapado com coroa de fogo atrás do mago
  const coroa = luz('#ffd43b', 2.1), X0 = -10.5, Y0 = 27;
  runas(o, 17.5, '#b197fc', -.9);
  bruxo(o, '#2b1159', '#150a30', '#ffc63a', true); estrela(o, 5.4, 27.6, 3.8);
  o.cil(15, 15, 1.6, mat('#05040a', .95), { pos: [X0, Y0, 0], rot: [0, 0, PI / 2] }, 36); o.toro(15.6, 1.35, coroa, { pos: [X0, Y0, 0], rot: [0, PI / 2, 0] }, 44); o.toro(17.6, .55, luz('#ff922b', 2), { pos: [X0 - .5, Y0, 0], rot: [0, PI / 2, 0] }, 44);
  for (let i = 0; i < 18; i++) { const a = i * PI2 / 18, g = i % 2, r = g ? 20 : 22; o.cone(g ? 1 : 1.6, g ? 5 : 10, coroa, { pos: [X0, Y0 + Math.cos(a) * r, Math.sin(a) * r], rot: [a, 0, 0], fx: [.02, 0, 0, 0] }, 4); }
  o.bola(2.6, luz('#ffffff', 3), { pos: [X0 + .6, Y0 + 11.4, 10.6] }, 10);
  cajado(o, 25, M.ouro); o.bola(4.6, luz('#b266ff', 2.4), { pos: [10, 31, -9], fx: [.02, 0, 0, 0] }, 14); o.toro(6.6, .55, coroa, { pos: [10, 31, -9], rot: [PI / 2 + .35, 0, 0] }, 24);
  for (const [a, b] of [[.3, 1], [2.4, -1], [4.4, 1]]) { const p = k => [10 + Math.cos(a) * k, 31 + Math.sin(a) * k + (k % 2 ? 1.8 * b : -1.2 * b), -9 + Math.sin(a * 2) * k * .4]; for (let k = 4; k < 12; k += 2) o.barra(p(k), p(k + 2), .5, luz('#eadcff', 2.6), {}, 4); }
  almas(o, 4, 18, 9, '#b197fc', 1.8);
});
export const modeloMataDragao = () => { const o = new Obra(); mataDragao(o, -22, 0, 0, 1); const g = o.fim(1 / 40); g.rotateZ(-PI / 2); return g; }; // ponta para baixo, centrada
// hélice em pé, de frente para o alvo; giro (radianos/s) feito na placa de vídeo
function helice(o, x, y, raio, n, mt, giro, larg = .55) { for (let i = 0; i < n; i++) { const a = i * PI2 / n; o.caixa(1.1, raio * .86, raio * larg, mt, { pos: [x, y + Math.cos(a) * raio * .55, Math.sin(a) * raio * .55], rot: [a, .5, 0], fx: [0, 0, 0, giro], hx: y }, .3); } }
// corneta deitada no eixo X, aberta para a frente
const corneta = (o, x, y, z, r, comp, mt, dentro) => { o.torno([[0, 0], [r * .34, 0], [r * .4, comp * .45], [r, comp]], mt, { pos: [x, y, z], rot: [0, 0, -PI / 2] }, 16); o.torno([[r * 1.08, comp], [r * .94, comp], [r * .36, comp * .5], [0, comp * .46]], dentro, { pos: [x, y, z], rot: [0, 0, -PI / 2] }, 16); o.toro(r, r * .1, M.branco, { pos: [x + comp, y, z], rot: [0, PI / 2, 0] }, 22); };
// canos em volta de um eixo; giro (radianos/s) feito na placa de vídeo só quando o eixo está no meio (z = 0)
function gatling(o, y, z, n, raio, r, comp, mt, giro) {
  for (let i = 0; i < n; i++) { const a = i * PI2 / n; o.cano(-1, y + Math.sin(a) * raio, z + Math.cos(a) * raio, comp, r, mt, M.preto, { fx: [0, 0, 0, giro], hx: y }, 8); }
  o.cil(raio + r, raio + r, 2, M.acoEsc, { pos: [comp * .62, y, z], rot: [0, 0, PI / 2] }, 14);
}
function pedestal(o, h) { o.torno([[10, 0], [9, 2.5], [4.5, 5], [3.6, h - 2], [6, h]], mat('#6b5bb0', .4, .5), {}, 10); o.toro(5.2, .9, luz('#b197fc', 1.2), { pos: [0, 5.4, 0], rot: [PI / 2, 0, 0] }, 16); }
function fuzil(o, y, mt, k, coronha = M.madeira) { o.caixa(11, 5 * k, 4 * k, coronha, { pos: [-13, y - 1.5, 0], rot: [0, 0, .12] }, 1.2); o.caixa(16, 5.4 * k, 5 * k, mt, { pos: [-1, y, 0] }, 1.2); o.cano(6, y, 0, 17, 1.7 * k, M.aco); o.caixa(4, 7, 3.4, M.preto, { pos: [-1, y - 5, 0], rot: [0, 0, .2] }); }
function luneta(o, y, cor) { o.cil(2.5, 2.5, 13, M.preto, { pos: [-1, y, 0], rot: [0, 0, PI / 2] }, 12); for (const x of [-7.5, 6]) o.cil(3.5, 3.5, 3.2, M.acoEsc, { pos: [x, y, 0], rot: [0, 0, PI / 2] }, 12); o.bola(2.7, luz(cor, 2.2), { pos: [7.4, y, 0] }, 10); }

const cache = {}, C7 = Math.cos, S7 = Math.sin;
// altura = onde a cabeça assenta; boca = [frente, altura] de onde sai o tiro, em casas
// quanto a arma é maior que o desenho original: dá para ler o que ela é sem fechar a vista do corredor de trás
const TAM8 = { arrow: 1.25, gun: 1.34, ice: 1.2, cannon: 1.32, push: 1.08, support: 1.14, mage: 1.1 };
const TAM = { arrow: 1.42, gun: 1.4, ice: 1.34, cannon: 1.4, sniper: 1.36, push: 1.3, support: 1.16, mage: 1.12 }, tamanho = (tipo, lvl) => tipo === 'push' && lvl >= 5 ? 1.12 : tipo === 'sniper' && lvl >= 6 ? 1.12 : tipo === 'ice' && lvl === 5 ? 1.2 : tipo === 'arrow' && lvl === 6 ? 1.25 : lvl === 7 && TAM8[tipo] ? TAM8[tipo] : TAM[tipo];
const FRENTE = { arrow: 15, gun: 17, ice: 0, cannon: 18, sniper: 21, push: 14, support: 0, mage: 9 }, ALTO = { arrow: 13, gun: 13, ice: 19, cannon: 14, sniper: 17, push: 15, support: 15, mage: 29 };
export function modeloTorre(tipo, lvl) {
  const k = tipo + lvl; if (cache[k]) return cache[k];
  const o = new Obra(); CABECA[tipo][lvl](o); const cabeca = o.fim(tamanho(tipo, lvl) / 40); cabeca.computeBoundingBox();
  return cache[k] = { base: base(tipo, lvl), cabeca, topo: cabeca.boundingBox.max.y, altura: alturaBase(lvl) / 40, boca: [FRENTE[tipo] * tamanho(tipo, lvl) / 40, (alturaBase(lvl) + ALTO[tipo] * tamanho(tipo, lvl)) / 40], vira: tipo === 'support' ? false : tipo === 'push' ? lvl < 5 : tipo !== 'ice' || lvl === 4 };
}
// coroa da torre mãe e o losango do cristal de gelo (nunca uma bolha: bolha quer dizer escudo)
export const modeloCoroa = () => { const o = new Obra(); o.torno([[9, 0], [10.4, .4], [10.8, 4.4], [9.6, 4.4], [9, .4]], M.ouro, {}, 24); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8, g = i % 2; o.cone(3, g ? 6 : 10, M.ouro, { pos: [Math.cos(a) * 10.2, g ? 6.6 : 8.6, Math.sin(a) * 10.2] }, 4); o.bola(g ? 1.2 : 1.7, luz(g ? '#ff6b6b' : '#fff3bf', 2), { pos: [Math.cos(a) * 10.2, g ? 10 : 14, Math.sin(a) * 10.2] }, 7); o.bola(1.3, luz(g ? '#4dabf7' : '#ff5a5a', 1.6), { pos: [Math.cos(a) * 11, 2.4, Math.sin(a) * 11] }, 6); } return o.fim(1 / 40); };
// torre mãe: a mesma torre banhada a ouro. joia = o que orbita em volta dela
const BANHO = ['#fff0b0', '#ffc21f', '#a86400'];
export function dourada(geo) {
  const g = geo.clone(), c = g.attributes.color.clone(), m = g.attributes.mat.clone(), a = new T.Color(), b = BANHO.map(x => new T.Color(x));
  for (let i = 0; i < c.count; i++) { a.fromBufferAttribute(c, i); const v = Math.min(1, (a.r * .3 + a.g * .6 + a.b * .1) * 2.2), o = v < .5 ? b[2].clone().lerp(b[1], v * 2) : b[1].clone().lerp(b[0], v * 2 - 1); a.lerp(o, m.getZ(i) > .9 ? .45 : .86); c.setXYZ(i, a.r, a.g, a.b); m.setXYZ(i, .26, .85, Math.max(.16, m.getZ(i))); }
  g.setAttribute('color', c); g.setAttribute('mat', m); return g;
}
export const modeloJoia = () => { const o = new Obra(); o.cone(.5, .9, luz('#ffe27a', 1.5), { pos: [0, .45, 0] }, 4); o.cone(.5, .9, luz('#ffb300', 1.2), { pos: [0, -.45, 0], rot: [PI, 0, 0] }, 4); return o.fim(); };
export const modeloLosango = () => { const o = new Obra(), c = luz('#bfe6ff', .9); o.cone(.5, 1, c, { pos: [0, .5, 0] }, 4); o.cone(.5, 1, luz('#5fb4ff', .9), { pos: [0, -.5, 0], rot: [PI, 0, 0] }, 4); return o.fim(); };
