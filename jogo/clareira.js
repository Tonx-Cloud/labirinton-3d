// Bichos mutantes da Clareira (hordas 1 a 25): só o corpo, o andar e a morte. Raio, poder, vida e marcas continuam vindo do lotes.js.
// Medidas em raios do bicho. O rosto olha para (0, .52, .85), onde fica a câmera; "para cima" na tela é y e -z juntos, por isso orelha e chifre deitam para trás.
import { Obra, M, T, mat, luz, PI, PI2 } from './kit.js?v=072a12facb';
const S = Math.sin, C = Math.cos, lim = v => v < 0 ? 0 : v > 1 ? 1 : v;
const F = (c, e = .2) => mat(c, .55, 0, e), PRETO = mat('#14101a', .35), SEIVA = luz('#b4ff3a', 1.5); // a seiva que brilha é o que todo mutante da Clareira tem em comum
const pinho = [0, .52, .85];

// ferramenta de modelar em raios: mv = [tipo de movimento, peso ou função, fase, medida]
function mao(o, r) {
  const K = r / 40, V = p => p.map(v => v * r);
  const peso = (a, b) => { const d = b.map((v, i) => v - a[i]), q = d.reduce((s, v) => s + v * v, 0); return (x, y, z) => lim(((x / r - a[0]) * d[0] + (y / r - a[1]) * d[1] + (z / r - a[2]) * d[2]) / q); };
  const mov = m => m && (typeof m === 'function' ? m : (x, y, z) => [m[0], typeof m[1] === 'function' ? m[1](x, y, z) : m[1], m[2] || 0, m[3] ?? K]);
  const op = p => ({ ...p, pos: p.pos && V(p.pos), mv: mov(p.mv) });
  const k = {
    r, K, o, V, peso,
    bola: (pos, raio, m, p = {}, seg = 14) => o.bola(raio * r, m, op({ ...p, pos }), seg),
    barra: (a, b, q, m, p = {}, seg = 7, q2) => o.barra(V(a), V(b), q * r, m, op(p), seg, (q2 ?? q) * r),
    tubo: (pts, q, m, p = {}, seg = 12, lados = 6) => o.tubo(pts.map(V), q * r, m, op(p), seg, lados),
    toro: (pos, raio, q, m, p = {}, seg = 20, arco) => o.toro(raio * r, q * r, m, op({ ...p, pos }), seg, arco),
    disco: (pos, q1, q2, h, m, p = {}, seg = 12) => o.cil(q1 * r, q2 * r, h * r, m, op({ ...p, pos }), seg),
    // cone de a até b, com a ponta em b
    espeto(a, b, q, m, p = {}, seg = 6) { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); o.cone(q * r, h * r, m, op({ ...p, pos: a.map((c, i) => (c + b[i]) / 2), rot: [e.x, e.y, e.z] }), seg); },
    // ovo esticado de a até b (orelha, folha, pétala); chato = espessura
    folha(a, b, larg, chato, m, p = {}, seg = 10) { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); k.bola(a.map((c, i) => (c + b[i]) / 2), 1, m, { ...p, esc: [larg, h / 2, chato], rot: [e.x, e.y, e.z] }, seg); },
    // ponto na casca de uma esfera de centro c e raio q, na direção d
    em(c, q, d, f = 1) { const l = Math.hypot(...d); return c.map((v, i) => v + d[i] / l * q * f); },
    olho(pos, q, { bravo = 0, lado = 0, cor = '#ffffff', bob = [0, 0] } = {}) { const mv = [6, bob[0], bob[1], pos[1] * K], n = (f, dx = 0, dy = 0) => pos.map((v, i) => v + pinho[i] * q * f + [dx, dy, -dy * .6][i] * q); k.bola(pos, q, mat(cor, .12, 0, .32), { mv }, 13); k.bola(n(.62, -lado * .12), q * .6, mat('#0a0c12', .08), { mv }, 10); k.bola(n(1.08, .16, .3), q * .2, luz('#ffffff', 2), { mv }, 5);
      if (bravo) k.barra([pos[0] + lado * q * 1.05, pos[1] + q * 1.1, pos[2] + q * .15], [pos[0] - lado * q * .75, pos[1] + q * .72, pos[2] + q * .85], q * .3, PRETO, {}, 5); },
    par(x, y, z, q, f = {}) { for (const s of [-1, 1]) k.olho([s * x, y, z], q, { ...f, lado: s }); },
    // perna de a até o pé b, com o pé por cima
    perna(a, b, q, m, pe, fase, tam = [1, .66, 1.45], qpe = .28) { const mv = [1, peso(a, b), fase]; k.barra(a, b, q, m, { mv }, 6); k.bola([b[0], b[1], b[2] + qpe * .55], qpe, pe, { esc: tam, mv: [1, 1, fase] }, 9); },
    // braço que obedece aos gestos do jogo (cobrir o rosto, jogar a cura, comemorar)
    braco(s, ombro, fim, q, m, luva, qm = .27, dedos) { const f = s * fim[0], a = [s * ombro[0], ombro[1], ombro[2]], b = [s * fim[0], fim[1], fim[2]], mv = [9, 1, f]; k.barra(a, b, q, m, { mv: [9, peso(a, b), f] }, 6); k.bola(b, qm, luva, { mv }, 9); if (dedos) for (const i of [-1, 0, 1]) k.espeto([b[0] + i * qm * .6, b[1] - qm * .1, b[2] + qm * .5], [b[0] + i * qm * .95, b[1] + dedos * .12, b[2] + qm * .5 + dedos], qm * .32, F('#fff3d6'), { mv }, 5); },
    // coroa de chefe: a mesma do jogo, no lugar em que cabe em cada cabeça
    coroa([x, y, z], q, inc = -.3) { const mv = [7, .1 * K, 1.6], cz = (a, h) => { const px = C(a) * q * 1.16, pz = S(a) * q * 1.16; return [x + px, y + h * C(inc) - pz * S(inc), z + pz * C(inc) + h * S(inc)]; }; o.torno([[q, 0], [q * 1.1, 0], [q * 1.22, .24], [q * 1.1, .24], [q, 0]].map(p => p.map(v => v * r)), M.ouro, op({ pos: [x, y, z], rot: [inc, 0, 0], mv }), 14); for (let i = 0; i < 7; i++) { const a = i * PI2 / 7 + .22; k.espeto(cz(a, .2), cz(a, .62), .13, mat('#ffc63a', .25, .9, .35), { mv }, 5); k.bola(cz(a, .66), .075, luz(i % 2 ? '#ff5a5a' : '#5ad1ff', 2.4), { mv }, 6); } },
  };
  return k;
}
const espalha = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [C(a) * q, y, S(a) * q]; });

const BICHO = {
  // ---------- lote 1 ----------
  coelho: { cor: '#e9f5c9', pe: 1.35, faz(k) {
    const pelo = F('#f1ecd8'), sombra = F('#c8bd9f'), rosa = F('#ff9fae', .3);
    k.bola([0, -.42, -.05], .74, pelo, { esc: [1, 1, .95] }, 16); k.bola([0, -.45, .42], .46, F('#fffdf2'), {}, 11); k.bola([0, -.45, -.85], .32, F('#ffffff'), {}, 9);
    k.bola([0, .42, .2], .84, pelo, { esc: [1.08, .95, .98] }, 20);
    // uma orelha em pé e a outra caída, com a ponta de seiva
    const e = [[-.36, .95, -.15], [-.5, 2.15, -1.05]], d1 = [[.36, .95, -.15], [.72, 1.85, -.7]], d2 = [[.72, 1.85, -.7], [1.55, 1.7, -.3]];
    const oe = { mv: [2, k.peso(...e), 0, .4 * k.K] }, od = { mv: [2, (x, y, z) => .5 * k.peso(...d1)(x, y, z) + .5 * k.peso(...d2)(x, y, z), 1.7, .5 * k.K] };
    k.folha(...e, .3, .17, pelo, oe, 12); k.folha([-.36, 1.1, .02], [-.48, 1.95, -.72], .16, .1, rosa, oe, 9); k.bola([-.49, 2.08, -.98], .2, SEIVA, oe, 8);
    k.folha(d1[0], [.8, 1.98, -.75], .29, .17, pelo, od, 11); k.folha([.62, 1.9, -.68], d2[1], .27, .17, pelo, od, 11); k.folha([.4, 1.15, .04], [.68, 1.72, -.45], .15, .09, rosa, od, 8); k.bola([1.5, 1.7, -.28], .19, SEIVA, od, 8);
    k.olho([-.38, .72, .82], .36, { lado: -1 }); k.olho([.4, .7, .86], .27, { lado: 1 }); // um olho maior que o outro
    for (const s of [-1, 1]) k.bola([s * .24, .26, 1.0], .24, F('#fffdf2'), { esc: [1.1, .8, .8] }, 9);
    k.bola([0, .4, 1.14], .13, rosa, { esc: [1.3, .8, .8] }, 7); for (const s of [-1, 1]) k.o.caixa(k.r * .17, k.r * .32, k.r * .1, M.branco, { pos: k.V([s * .1, .02, 1.16]), rot: [-.35, 0, 0] }, .3);
    for (const s of [-1, 1]) { k.perna([s * .42, -.75, .1], [s * .62, -1.3, .45], .2, sombra, pelo, s > 0 ? .5 : 0, [.95, .6, 1.9], .32); k.braco(s, [.62, -.2, .3], [1.3, -.35, .75], .15, pelo, F('#fffdf2'), .25); } } },
  potro: { cor: '#e8934a', pe: 1.5, faz(k) {
    const pelo = F('#dd8440'), claro = F('#ffe2b8'), crina = F('#58c93f', .35), casco = F('#4a2c22');
    k.bola([0, -.05, -.65], .82, pelo, { esc: [.95, .85, 1.25] }, 17); k.barra([0, .1, .1], [0, .95, .35], .46, pelo, {}, 9, .36);
    k.bola([0, 1.05, .45], .6, pelo, { esc: [.98, .95, 1] }, 15); k.bola([0, .72, 1.05], .42, claro, { esc: [1, .85, 1.15] }, 13); for (const s of [-1, 1]) k.bola([s * .17, .82, 1.5], .085, PRETO, {}, 6); k.toro([0, .58, 1.42], .16, .045, PRETO, { rot: [-.5, 0, PI] }, 9, PI);
    k.folha([0, 1.25, .98], [0, 1.6, .7], .13, .1, claro, {}, 7);
    k.par(.4, 1.24, .82, .3);
    for (const s of [-1, 1]) { k.espeto([s * .36, 1.45, .3], [s * .55, 2.1, -.05], .2, pelo, {}, 6); k.espeto([s * .37, 1.52, .4], [s * .52, 1.95, .12], .11, claro, {}, 5); }
    // crina e rabo de capim
    for (let i = 0; i < 7; i++) { const y = 1.75 - i * .21, z = .35 - i * .14 - (i > 3 ? .1 : 0), a = [0, y - .1, z], b = [(i % 2 ? .55 : -.55), y + .35 - i * .05, z - .6]; k.espeto(a, b, .24, i % 3 === 1 ? SEIVA : crina, { mv: [2, k.peso(a, b), i * .8, .7 * k.K] }, 5); }
    const r = [[0, .3, -1.55], [0, .65, -2.05], [.1, .4, -2.6], [0, -.1, -2.95]], mv = [3, (x, y, z) => lim((-z / k.r - 1.5) / 1.4), 0]; k.tubo(r, .2, crina, { mv }, 9); for (const [x, y] of [[-.2, -.25], [.2, -.2], [0, -.4]]) k.espeto([0, .5, -2.3], [x, y, -3.15], .24, crina, { mv }, 5);
    for (const [s, z, f] of [[-1, .15, 0], [1, .15, .7], [-1, -1.3, PI], [1, -1.3, PI + .7]]) { const a = [s * .45, -.5, z], b = [s * .55, -1.4, z + .12]; k.barra(a, b, .19, pelo, { mv: [1, k.peso(a, b), f, 1.3 * k.K] }, 6, .15); k.disco([b[0], b[1] - .02, b[2]], .2, .27, .26, casco, { mv: [1, 1, f, 1.3 * k.K] }, 8); } } },
  cervo: { cor: '#b5713d', pe: 1.5, faz(k) {
    const pelo = F('#a8622f'), escuro = F('#6d3b1e'), claro = F('#ffe9c6'), galho = F('#e9cf9c'), folha = F('#5fcf45', .35), musgo = F('#4f9a35');
    k.bola([0, -.15, -.55], .95, pelo, { esc: [1, .9, 1.15] }, 18); k.bola([0, -.1, .3], .74, claro, { esc: [1, 1.1, .8] }, 14); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; k.espeto([S(a) * .55, .12 - C(a) * .3, .75], [S(a) * .85, -.35 - C(a) * .45, 1.0], .24, claro, {}, 5); }
    for (const [x, z] of [[-.5, -.7], [.45, -.9], [0, -1.2], [.55, -.35], [-.6, -.25]]) k.bola(k.em([0, -.15, -.55], .93, [x, 1, z + .5]), .2, musgo, { esc: [1.3, .5, 1.2] }, 8);
    k.bola([0, .68, .5], .66, pelo, { esc: [1, .95, 1] }, 17); k.bola([0, .32, 1.08], .42, claro, { esc: [1, .8, 1.1] }, 13); k.bola([0, .5, 1.52], .2, PRETO, { esc: [1.25, .8, .8] }, 9);
    k.bola([0, .08, 1.42], .15, mat('#2b0008', .6), { esc: [1.3, .7, .6] }, 8); k.par(.36, .92, .98, .25, { bravo: 1 });
    // galhada: três braços por lado, com folhas e frutinhas de seiva nas pontas
    for (const s of [-1, 1]) {
      k.folha([s * .5, .85, .3], [s * 1.2, 1.0, .1], .2, .1, pelo, {}, 9);
      const g = [[.28, 1.15, .3], [.75, 1.65, -.15], [1.35, 2.05, -.65], [1.65, 2.75, -1.25]].map(p => [s * p[0], p[1], p[2]]); k.tubo(g, .13, galho, {}, 12, 6);
      for (const [a, b] of [[g[1], [s * .62, 2.45, -.75]], [g[2], [s * 2.1, 2.0, -.6]], [g[2], [s * 1.12, 2.85, -1.35]]]) { k.barra(a, b, .11, galho, {}, 6, .06); k.bola(b, .13, SEIVA, { mv: [7, .05 * k.K, b[0]] }, 7); }
      k.bola(g[3], .13, SEIVA, {}, 7); for (const [x, y, z, i] of [[.95, 1.95, -.3, 0], [1.75, 2.2, -.7, 1], [1.45, 2.6, -1.0, 2]]) { const a = [s * x, y, z], b = [s * (x + .35), y + .1 + i * .06, z + .3]; k.folha(a, b, .15, .05, folha, { mv: [2, k.peso(a, b), i, .4 * k.K] }, 7); }
    }
    k.coroa([0, 1.2, .1], .34);
    for (const [s, z, f] of [[-1, .2, 0], [1, .2, PI], [-1, -1.15, PI], [1, -1.15, 0]]) { const a = [s * .5, -.6, z], b = [s * .58, -1.4, z + .15]; k.barra(a, b, .22, escuro, { mv: [1, k.peso(a, b), f] }, 6, .17); k.disco([b[0], b[1], b[2]], .21, .29, .26, PRETO, { mv: [1, 1, f] }, 8); } } },
  // ---------- lote 2 ----------
  caracol: { cor: '#e8b04c', pe: 1.0, faz(k) {
    const pele = F('#d7e88f'), claro = F('#f3f8cf'), casca = F('#b5562e'), risco = F('#ffd9a0', .3);
    k.bola([0, -.72, .15], .62, pele, { esc: [1.1, .5, 2.3], mv: [4, .5, 0] }, 15); k.bola([0, -.86, .2], .66, claro, { esc: [1.15, .24, 2.25] }, 13);
    k.barra([0, -.6, .7], [0, .0, 1.1], .42, pele, {}, 9, .4); k.bola([0, .02, 1.08], .5, pele, { esc: [1.12, .9, .95] }, 14);
    k.bola([0, .32, -.45], 1.05, casca, { esc: [1.02, 1, 1] }, 20);
    // espiral na face da concha que olha para a câmera
    const c = [0, .32, -.45], u = [1, 0, 0], v = [0, .85, -.52], pts = Array.from({ length: 34 }, (_, i) => { const t = i / 33, a = t * PI2 * 2.15, q = .1 + t * 1.22; const w = Math.cos(q), h = Math.sin(q), d = [0, 1, 2].map(j => pinho[j] * w + (u[j] * C(a) + v[j] * S(a)) * h); return k.em(c, 1.04, d); }); k.tubo(pts, .1, risco, {}, 60, 5); k.bola(pts[0], .19, SEIVA, {}, 8);
    for (const s of [-1, 1]) { const a = [s * .22, .3, 1.15], b = [s * .55, 1.0, 1.05], w = [2, k.peso(a, b), s, .25 * k.K]; k.barra(a, b, .1, pele, { mv: w }, 6); k.olho(b, .33, { lado: s }); k.espeto([s * .2, -.12, 1.45], [s * .42, -.2, 1.8], .09, pele, {}, 5); }
    k.toro([0, .06, 1.52], .19, .05, PRETO, { rot: [-.4, 0, PI] }, 9, PI); } },
  joaninha: { cor: '#ff5147', pe: 1.05, faz(k) {
    const verm = mat('#f0382f', .22, 0, .2), preto = mat('#231d2c', .3, 0, .1);
    k.bola([0, -.1, -.2], 1.04, verm, { esc: [1.08, .88, 1.08] }, 22); k.bola([0, -.42, -.15], 1.02, preto, { esc: [1.06, .5, 1.08] }, 16);
    k.tubo(Array.from({ length: 9 }, (_, i) => { const a = .55 - i * .27; return [0, -.1 + C(a) * .935, -.2 + S(a) * 1.13]; }), .055, preto, {}, 14, 5);
    for (const [x, y, z] of [[.55, .75, .35], [.72, .5, -.35], [.3, .8, -.5]]) for (const s of [-1, 1]) { const d = [s * x, y, z], p = [d[0] / Math.hypot(...d) * 1.1, -.1 + y / Math.hypot(...d) * .9, -.2 + z / Math.hypot(...d) * 1.1]; k.bola(p, .23, preto, { esc: [1, .55, 1], rot: [z * .8, 0, -s * x] }, 9); }
    k.bola([0, .02, .78], .68, preto, { esc: [1.12, .88, .8] }, 15); for (const s of [-1, 1]) k.bola([s * .62, .3, .92], .17, F('#fff7e0'), {}, 8);
    k.par(.32, .36, 1.18, .3); k.toro([0, -.08, 1.33], .18, .05, F('#ffb7a8'), { rot: [-.4, 0, PI] }, 9, PI);
    for (const s of [-1, 1]) { const a = [s * .25, .55, .95], b = [s * .72, 1.4, .75], mv = [2, k.peso(a, b), s, .5 * k.K]; k.barra(a, b, .065, preto, { mv }, 5); k.bola(b, .16, SEIVA, { mv }, 8); [-.75, -.1, .55].forEach((z, j) => k.perna([s * .75, -.45, z], [s * 1.35, -.95, z + .1], .1, preto, preto, ((s > 0 ? 1 : 0) + j) % 2 * PI, [1, .7, 1.2], .16)); } } },
  jabuti: { cor: '#7ba544', pe: 1.15, faz(k) {
    const casco = F('#54702f'), placa = F('#c4a04a'), pele = F('#a9bd62'), escura = F('#74823c'), musgo = F('#7ad04a', .32), tronco = F('#7a4a28');
    k.bola([0, .1, -.4], 1.18, casco, { esc: [1.08, .92, 1.08] }, 20); k.toro([0, -.32, -.38], 1.2, .15, placa, { rot: [PI / 2, 0, 0], esc: [1.05, 1.05, 1] }, 22);
    const c = [0, .1, -.4]; for (const [x, y, z, q] of [[0, .8, .62, .4], [-.68, .72, .2, .34], [.68, .72, .2, .34], [-.85, .3, .55, .28], [.85, .3, .55, .28], [-.5, .8, -.55, .32], [.5, .8, -.55, .32]]) { const l = Math.hypot(x, y, z), n = [x / l, y / l, z / l], e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...n))); k.disco([n[0] * 1.27, c[1] + n[1] * 1.09, c[2] + n[2] * 1.27], q * .72, q, .14, placa, { rot: [e.x, e.y, e.z] }, 6); }
    // um morrinho nas costas: musgo, arvorezinha e cogumelo de seiva
    k.bola([0, 1.12, -.55], .5, musgo, { esc: [1.35, .4, 1.1] }, 11); k.barra([.05, 1.15, -.65], [.08, 1.75, -.9], .12, tronco, {}, 6); for (const [x, y, z, q] of [[.08, 1.95, -1.0, .46], [-.3, 1.8, -.85, .32], [.45, 1.82, -.9, .33], [.1, 2.3, -1.2, .32]]) k.bola([x, y, z], q, x > .3 ? musgo : F('#4fae3a', .3), { mv: [7, .05 * k.K, x * 3] }, 10);
    for (const [x, z, h] of [[-.62, -.3, .3], [.68, -.35, .24]]) { k.barra([x, 1.0, z], [x, 1.0 + h, z - .08], .07, F('#fff3d6'), {}, 5); k.bola([x, 1.02 + h, z - .08], .19, SEIVA, { esc: [1, .6, 1] }, 8); }
    k.barra([0, -.3, .4], [0, .15, 1.2], .4, escura, {}, 9, .36); for (const z of [.62, .84]) k.toro([0, -.02 + z * .1, z], .4, .06, pele, {}, 14); k.bola([0, .26, 1.32], .6, pele, { esc: [1.12, .85, 1] }, 17); k.bola([0, .1, 1.72], .44, pele, { esc: [1.2, .72, .95] }, 13); for (const s of [-1, 1]) k.bola([s * .14, .36, 2.02], .05, PRETO, {}, 5); k.toro([0, .13, 1.86], .34, .05, PRETO, { rot: [-.9, 0, PI], esc: [1.05, .7, 1] }, 12, PI);
    k.par(.33, .56, 1.62, .23, { bravo: 1 }); k.coroa([0, .72, 1.05], .3);
    for (const [s, z, f] of [[-1, .55, 0], [1, .55, PI], [-1, -1.1, PI], [1, -1.1, 0]]) { const a = [s * .8, -.35, z], b = [s * 1.12, -1.0, z + .15]; k.barra(a, b, .32, escura, { mv: [1, k.peso(a, b), f, .7 * k.K] }, 8, .29); for (const i of [-1, 0, 1]) k.bola([b[0] + i * .17, b[1] - .02, b[2] + .28], .1, F('#fff3d6'), { mv: [1, 1, f, .7 * k.K] }, 6); } } },
  // ---------- lote 3 ----------
  sapo: { cor: '#86e04a', pe: 1.0, faz(k) {
    const duas = [[-1, F('#6fd63a', .25)], [1, F('#c8de3c', .25)]], barriga = F('#f6f7c8');
    for (const [s, m] of duas) { const q = .1 * k.K, f = s > 0 ? PI : 0, mv = [7, q, f];
      k.bola([s * .5, -.35, -.15], .78, m, { esc: [1, .85, 1.1] }, 16); k.bola([s * .42, -.42, .35], .52, barriga, { esc: [1, .8, .8] }, 11);
      k.bola([s * .72, .2, .35], .66, m, { esc: [1.12, .78, 1], mv }, 16); for (const e of [-1, 1]) { const p = [s * .72 + e * .4, .72, .5]; k.bola([p[0], p[1] - .05, p[2] - .12], .32, m, { mv }, 11); k.olho(p, .3, { lado: e, bob: [q, f] }); }
      k.toro([s * .72, .24, .84], .36, .055, F('#2c5a18'), { rot: [-.6, 0, PI], esc: [1.1, .55, 1], mv }, 13, PI); for (const e of [-1, 1]) k.bola([s * .72 + e * .5, .12, .82], .1, F('#ff9f8a', .35), { mv }, 7);
      k.bola([s * 1.0, -.6, -.45], .5, m, { esc: [.85, .75, 1.2] }, 11); k.perna([s * 1.05, -.6, -.2], [s * 1.45, -.95, .3], .16, m, m, f, [1.5, .5, 1.5], .24); k.braco(s, [.75, -.35, .45], [1.45, -.45, .95], .14, m, barriga, .23);
      for (const [x, y, z] of [[.55, .32, -.75], [.95, .1, -.6]]) k.bola([s * x, y, z], .14, SEIVA, {}, 7); }
    k.bola([0, .02, -.5], .3, F('#3f8f2a'), { esc: [.4, .9, 1.6] }, 8); } },
  lagarta: { cor: '#c6e83c', pe: 1.05, faz(k) {
    const verde = F('#6fcb35', .24), limao = F('#e6ee55', .24), laranja = F('#ff8a2b', .24), pe = F('#7a3a1a');
    for (let i = 4; i >= 1; i--) { const w = i / 4, mv = [3, w, -i * .5, 1.0 * k.K], p = [S(i * 1.3) * .12, -.25 + (i % 2) * .14, .1 - i * .66], q = .82 - i * .065; k.bola(p, q, i % 2 ? limao : verde, { mv }, 14); k.bola([p[0], p[1] + q * .95, p[2]], .15, SEIVA, { mv }, 7); for (const s of [-1, 1]) { k.barra([p[0] + s * q * .6, p[1] - .4, p[2]], [p[0] + s * q * 1.05, -.92, p[2] + .1], .1, pe, { mv }, 5); k.bola([p[0] + s * q * 1.1, -.95, p[2] + .18], .16, pe, { mv }, 6); } }
    k.bola([0, .1, .25], .92, laranja, {}, 19); k.bola([0, -.12, .62], .62, F('#ffd08a'), { esc: [1.1, .75, .8] }, 12); k.par(.37, .5, .92, .34); k.toro([0, .06, 1.16], .22, .055, PRETO, { rot: [-.45, 0, PI] }, 10, PI);
    for (const s of [-1, 1]) { const a = [s * .32, .85, .15], b = [s * .75, 1.75, -.35], mv = [2, k.peso(a, b), s, .6 * k.K]; k.barra(a, b, .075, pe, { mv }, 5); k.bola(b, .19, laranja, { mv }, 8); k.perna([s * .5, -.5, .35], [s * .7, -.98, .6], .13, pe, pe, s > 0 ? PI : 0, [1, .7, 1.3], .19); k.braco(s, [.72, -.15, .5], [1.4, -.25, .85], .12, pe, F('#fff1d6'), .22); }
    const a = [0, .95, .1], b = [.25, 1.5, -.55]; k.folha(a, b, .3, .07, F('#3f9f2e', .3), { mv: [2, k.peso(a, b), 0, .3 * k.K] }, 9); } },
  sapona: { cor: '#5fae3a', pe: 1.05, faz(k) {
    const pele = F('#4c9a34', .2), escura = F('#2f6b26'), barriga = F('#e9eeb0'), ovo = mat('#d9ff7a', .1, .05, .75), girino = mat('#22401a', .4);
    k.bola([0, -.25, -.35], 1.18, pele, { esc: [1.15, .85, 1.05], fx: [.01, 0, 0, 0] }, 22); k.bola([0, -.35, .35], .92, barriga, { esc: [1.12, .75, .75], mv: [4, .7, 0] }, 15);
    k.bola([0, .28, .5], .98, pele, { esc: [1.22, .72, .95] }, 20); // cabeçona
    for (const s of [-1, 1]) { const p = [s * .62, .92, .72]; k.bola([p[0], p[1] - .04, p[2] - .16], .38, escura, {}, 12); k.olho(p, .33, { lado: s, bravo: 1 }); k.bola([s * 1.0, .2, 1.05], .16, F('#ff9f8a', .35), {}, 7); }
    k.toro([0, .3, 1.16], .66, .095, F('#ff6f8a', .3), { rot: [-.62, 0, PI], esc: [1.1, .5, 1] }, 18, PI); for (const s of [-1, 1]) k.bola([s * .16, .6, 1.36], .05, PRETO, {}, 5);
    // ninhada nas costas: ovos que brilham, cada um com um filhote dentro
    espalha(30).forEach(([x, y, z], i) => { if (y < .1 || z > .32) return; const p = [x * 1.32, -.22 + y * 1.0, -.35 + z * 1.2]; k.bola(p, .26, ovo, { mv: [4, .5, i * 1.9] }, 9); k.bola([p[0] * 1.05, p[1] + .17, p[2] + .14], .11, girino, { mv: [7, .04 * k.K, i] }, 6); });
    k.coroa([0, 1.02, .1], .38);
    for (const s of [-1, 1]) { k.bola([s * 1.15, -.55, -.7], .62, pele, { esc: [.8, .75, 1.2] }, 13); k.perna([s * 1.2, -.6, -.3], [s * 1.55, -1.0, .35], .22, pele, escura, s > 0 ? PI : 0, [1.6, .45, 1.5], .32); k.braco(s, [1.0, -.3, .5], [1.75, -.45, 1.0], .2, pele, escura, .3); } } },
  // ---------- lote 4 ----------
  ourico: { cor: '#c9a06a', pe: 1.2, faz(k) {
    const cara = F('#f4d9ae'), corpo = F('#7a5232'), folha = F('#4fae3a', .28), clara = F('#8fdc4a', .3);
    k.bola([0, 0, -.15], .95, corpo, {}, 17); k.bola([0, -.12, .32], .78, cara, { esc: [1.05, .95, .9] }, 16); k.espeto([0, .0, .9], [0, .12, 1.55], .3, cara, {}, 9); k.bola([0, .15, 1.55], .16, PRETO, {}, 8);
    k.par(.36, .4, .93, .3); k.toro([0, -.2, 1.12], .17, .045, PRETO, { rot: [-.3, 0, PI] }, 9, PI);
    // espinhos de folha: crescem para trás e para os lados, nunca na cara
    espalha(46).forEach((d, i) => { if (d[2] > .3 || (d[1] < .5 && d[1] * .45 + d[2] * .89 > .34) || d[1] < -.62) return; const a = d.map((v, j) => v * .82 + [0, 0, -.15][j]), b = d.map((v, j) => v * (1.62 + .16 * (i % 3)) + [0, .08, -.25][j]); k.espeto(a, b, .23, i % 5 === 0 ? SEIVA : i % 2 ? folha : clara, { mv: [2, k.peso(a, b), i, .12 * k.K] }, 4); });
    k.bola([.35, 1.42, -.45], .36, mat('#ff3b30', .2, 0, .25), {}, 11); k.barra([.35, 1.7, -.55], [.42, 1.95, -.65], .06, corpo, {}, 4); // maçã espetada
    for (const s of [-1, 1]) { k.bola([s * .68, .62, .4], .22, corpo, { esc: [1, 1, .6] }, 9); k.perna([s * .4, -.65, .2], [s * .55, -1.15, .5], .15, corpo, cara, s > 0 ? PI : 0, [1, .6, 1.4], .26); k.braco(s, [.7, -.25, .45], [1.3, -.4, .85], .13, corpo, cara, .22); } } },
  esquilo: { cor: '#ff7a3a', pe: 1.35, faz(k) {
    const pelo = F('#ee6426', .22), claro = F('#ffe6c2'), escuro = F('#9c3413'), noz = F('#8a5226');
    // rabão enrolado que passa da cabeça
    const p = [[0, -.5, -.75], [0, -.2, -1.35], [0, .5, -1.75], [0, 1.25, -1.75], [0, 1.85, -1.4], [0, 1.95, -.85], [0, 1.6, -.65]], q = [.34, .5, .62, .68, .6, .44, .28]; p.forEach((c, i) => { const mv = [2, .15 + i * .1, 0, .5 * k.K]; k.bola(c, q[i], i % 2 ? pelo : escuro, { esc: [1.12, 1, 1], mv }, 13); }); k.bola([0, 1.55, -.5], .22, SEIVA, { mv: [2, .75, 0, .5 * k.K] }, 8);
    k.bola([0, -.4, 0], .68, pelo, { esc: [1, 1.05, .95] }, 14); k.bola([0, -.42, .36], .46, claro, {}, 10); k.bola([0, .42, .3], .76, pelo, { esc: [1.1, .92, 1] }, 18);
    for (const s of [-1, 1]) { k.espeto([s * .48, .85, .12], [s * .75, 1.65, -.3], .24, pelo, {}, 6); k.espeto([s * .74, 1.5, -.22], [s * .82, 1.95, -.5], .09, escuro, {}, 4); k.bola([s * .3, .22, .92], .3, claro, { esc: [1, .8, .75] }, 10); }
    k.par(.4, .66, .86, .32); k.bola([0, .4, 1.14], .12, escuro, {}, 7); for (const s of [-1, 1]) k.o.caixa(k.r * .14, k.r * .24, k.r * .08, M.branco, { pos: k.V([s * .08, .04, 1.12]), rot: [-.35, 0, 0] }, .3);
    const mv = [9, 1, 1.15]; k.bola([1.15, -.05, 1.0], .34, noz, { esc: [.9, 1.05, .9], mv }, 10); k.bola([1.15, .2, .95], .36, F('#c98a45'), { esc: [1, .5, 1], mv }, 9); k.barra([1.15, .35, .95], [1.2, .56, .9], .06, escuro, { mv }, 4); // a noz vai na mão
    for (const s of [-1, 1]) { k.perna([s * .38, -.75, .1], [s * .58, -1.3, .4], .17, pelo, escuro, s > 0 ? PI : 0, [1, .6, 1.7], .28); k.braco(s, [.6, -.2, .3], [1.15, -.35, .85], .14, pelo, escuro, .22); } } },
  tatu: { cor: '#c9a36a', pe: 1.25, faz(k) {
    const placa = mat('#b98f5c', .42, .1, .16), escura = F('#6e4a2e'), pele = F('#f0bfa0');
    k.bola([0, 0, -.4], 1.1, escura, { esc: [1.04, .95, 1.05] }, 18);
    // cintas da couraça, com a seiva brilhando nas frestas
    for (let i = 0; i < 7; i++) { const a = -1.15 + i * .42, z = S(a), q = C(a); if (q < .3) continue; k.toro([0, 0, -.4 + z * 1.12], q * 1.08, .17, placa, { esc: [1.04, .97, 1] }, 24); if (i < 6) { const b = a + .21; k.toro([0, 0, -.4 + S(b) * 1.12], C(b) * 1.1, .055, SEIVA, { esc: [1.04, .96, 1] }, 24); } }
    k.bola([0, .32, .78], .62, pele, { esc: [1.02, .88, 1] }, 16); k.barra([0, .2, 1.1], [0, .0, 1.85], .33, pele, {}, 9, .19); k.bola([0, .0, 1.88], .19, F('#c4566a', .3), {}, 8); k.bola([0, .62, .62], .6, placa, { esc: [1, .6, .95], rot: [.25, 0, 0] }, 14);
    k.par(.42, .5, 1.22, .24, { bravo: 1 }); k.coroa([0, .95, .45], .32);
    for (const s of [-1, 1]) { const a = [s * .42, .85, .4], b = [s * .95, 1.75, -.1]; k.folha(a, b, .26, .12, pele, { mv: [2, k.peso(a, b), s, .3 * k.K] }, 10); k.folha([s * .5, .95, .5], [s * .88, 1.55, .12], .14, .08, F('#ff8f8f', .3), { mv: [2, k.peso(a, b), s, .3 * k.K] }, 8); k.perna([s * .55, -.7, .0], [s * .75, -1.2, .4], .26, escura, escura, s > 0 ? PI : 0, [1.1, .6, 1.4], .34); k.braco(s, [.85, -.2, .5], [1.6, -.35, 1.0], .2, pele, escura, .3, .5); }
    const mv = [3, (x, y, z) => lim((-z / k.r - 1.4) / 1.3), 0]; k.tubo([[0, -.3, -1.4], [0, -.2, -2.0], [0, .15, -2.6]], .16, placa, { mv }, 8); } },
  // ---------- lote 5 ----------
  gamba: { cor: '#b9b2c9', pe: 1.3, faz(k) {
    const pelo = F('#5d566f'), escuro = F('#2f2a3d'), cara = F('#fbf6ec'), rosa = F('#ff9db0', .3), fedor = mat('#b6f23a', .1, 0, .7);
    k.bola([0, -.4, -.15], .86, pelo, { esc: [1.05, .95, 1.05] }, 16); for (const [x, y, z] of espalha(26)) { if (y * .52 + z * .85 > .3 || y < -.5) continue; k.espeto([x * .7, -.4 + y * .65, -.15 + z * .75], [x * 1.22, -.4 + y * 1.12, -.25 + z * 1.25], .26, y > .55 ? cara : escuro, {}, 4); }
    k.bola([0, .36, .32], .74, cara, { esc: [1.08, .9, 1] }, 17); k.espeto([0, .3, .8], [0, .2, 1.6], .4, cara, {}, 10); k.bola([0, .22, 1.58], .16, rosa, {}, 8); for (const s of [-1, 1]) { k.bola([s * .4, .62, .72], .38, escuro, { esc: [1, 1.05, .8] }, 11); k.bola([s * .62, 1.02, .1], .38, escuro, { esc: [1, 1.1, .45] }, 11); k.bola([s * .62, 1.04, .22], .22, rosa, { esc: [1, 1.1, .5] }, 9); for (const y of [.02, .16]) k.barra([s * .3, y + .05, 1.15], [s * .85, y - .05 + (y > .1 ? .15 : 0), 1.2], .025, escuro, {}, 4); }
    k.par(.4, .66, .95, .27); k.toro([0, .0, 1.12], .16, .045, PRETO, { rot: [-.2, 0, PI] }, 9, PI);
    const pts = Array.from({ length: 8 }, (_, i) => [0, -.55 + S(i * .42) * .75 + i * .12, -.85 - i * .27]), mv = [3, (x, y, z) => lim((-z / k.r - .85) / 1.9), 0]; k.tubo(pts, .16, rosa, { mv }, 14); 
    for (const [x, y, z, q] of [[-1.05, .9, -.9, .27], [1.1, .55, -1.0, .32], [.75, 1.45, -1.3, .24]]) k.bola([x, y, z], q, fedor, { fx: [.03, .02, 0, 0], mv: [7, .16 * k.K, x * 4] }, 8);
    for (const s of [-1, 1]) { k.perna([s * .42, -.8, .1], [s * .6, -1.25, .4], .17, escuro, rosa, s > 0 ? PI : 0, [1, .55, 1.5], .27); k.braco(s, [.72, -.3, .35], [1.35, -.4, .8], .15, escuro, rosa, .23); } } },
  vagalume: { cor: '#ffe45c', pe: 1.3, faz(k) {
    const corpo = F('#4a3b78', .25), asa = mat('#7a5fd0', .25, .1, .25), cara = F('#ffd9a8');
    k.bola([0, -.2, -.25], .72, corpo, {}, 15); k.bola([0, -.05, -1.15], .8, luz('#f4ff52', 2.1), { esc: [1, .95, 1.15], mv: [4, .8, 0] }, 17); for (const z of [-.75, -1.15]) k.toro([0, -.05, z], .8, .06, corpo, {}, 18);
    for (const s of [-1, 1]) { const a = [s * .25, .4, -.1], b = [s * 1.25, .75, -1.5]; k.folha(a, b, .38, .13, asa, { mv: [2, k.peso(a, b), s * 1.2, .5 * k.K] }, 12); }
    k.bola([0, .42, .3], .82, corpo, { esc: [1.05, .95, .95] }, 18); k.bola([0, .32, .56], .64, cara, { esc: [1.05, .85, .8] }, 14); k.par(.36, .62, .98, .33); k.toro([0, .12, 1.08], .2, .05, PRETO, { rot: [-.4, 0, PI] }, 10, PI);
    for (const s of [-1, 1]) { const p = [[s * .3, 1.05, .2], [s * .75, 1.4, -.05], [s * .5, 1.65, -.3], [s * 1.0, 2.1, -.6]], mv = [2, k.peso(p[0], p[3]), s, .4 * k.K]; for (let i = 0; i < 3; i++) k.barra(p[i], p[i + 1], .085, luz('#ffe45c', 2.4), { mv }, 5); k.bola(p[3], .19, luz('#fff6a8', 2.8), { mv }, 8); k.perna([s * .35, -.6, 0], [s * .55, -1.25, .35], .12, corpo, corpo, s > 0 ? PI : 0, [1, .65, 1.4], .25); k.braco(s, [.62, -.1, .2], [1.35, -.3, .75], .12, corpo, F('#fff1d6'), .24); } } },
  toupeira: { cor: '#8d6bd6', pe: 1.3, faz(k) {
    const pelo = F('#4b3a72', .26), claro = F('#7b62ad', .24), pele = F('#ffb0a8', .25), unha = F('#fff3d6');
    k.bola([0, -.2, -.25], 1.1, pelo, { esc: [1.1, 1, 1.05], fx: [.01, 0, 0, 0] }, 21); k.bola([0, -.4, .4], .78, claro, { esc: [1.05, .95, .75] }, 14); k.bola([0, .5, .3], .86, pelo, { esc: [1.1, .88, 1] }, 19);
    // focinho em estrela: é ele que apaga a luz
    k.barra([0, .4, .85], [0, .42, 1.4], .4, pele, {}, 10, .3); for (let i = 0; i < 11; i++) { const a = i * PI2 / 11 + .15, n = [C(a), S(a) * .85, -S(a) * .52], c = [0, .44, 1.42], b = c.map((v, j) => v + n[j] * .68 + pinho[j] * .16); k.barra(c, b, .12, luz('#ff5fa0', 1.1), { mv: [2, k.peso(c, b), i, .25 * k.K] }, 6, .07); k.bola(b, .1, luz('#ffe45c', 2.2), { mv: [2, 1, i, .25 * k.K] }, 6); } k.bola([0, .47, 1.5], .19, F('#c43a6c', .4), {}, 9);
    k.par(.56, .95, .78, .23, { bravo: 1 }); for (const s of [-1, 1]) for (const e of [0, 1]) k.espeto([s * (.12 + e * .0), -.02, 1.05], [s * .15, -.36, 1.18], .1, M.branco, {}, 5);
    // capacete de mineiro com a lâmpada apagada
    k.bola([0, .98, .0], .72, mat('#ffb52e', .3, .2, .2), { esc: [1.05, .62, 1.05] }, 15); k.toro([0, .88, .06], .76, .08, mat('#d98a12', .35, .2, .15), { rot: [PI / 2 - .2, 0, 0] }, 20); k.disco([0, 1.2, .62], .24, .28, .2, mat('#5a6472', .3, .8), { rot: [PI / 2 - .5, 0, 0] }, 12); k.bola([0, 1.24, .74], .17, mat('#1b1a24', .15), {}, 8); k.coroa([0, 1.32, -.25], .36);
    for (const s of [-1, 1]) { k.perna([s * .55, -.85, .1], [s * .75, -1.25, .45], .24, pelo, pele, s > 0 ? PI : 0, [1.1, .55, 1.4], .34); k.braco(s, [.95, -.15, .35], [1.75, -.35, .95], .24, pelo, pele, .42, .72); } } },
};
const NOMES = ['coelho', 'potro', 'cervo', 'caracol', 'joaninha', 'jabuti', 'sapo', 'lagarta', 'sapona', 'ourico', 'esquilo', 'tatu', 'gamba', 'vagalume', 'toupeira'];
export const temClareira = (lote, bi) => lote < 5 && !!NOMES[lote * 3 + bi];
export function modeloClareira(lote, bi, r, marcas) {
  const forma = NOMES[lote * 3 + bi], b = BICHO[forma], o = new Obra(); o.fino = bi === 2 ? .8 : .62; o.anima = true; b.faz(mao(o, r));
  return { geo: o.fim(1 / 40), r: r / 40, cor: b.cor, forma, marcas: new Set(marcas), chao: b.pe * r / 40 };
}

// ---------- o jeito de andar de cada um ----------
export const RITMO_CLAREIRA = { coelho: 9, potro: 13, cervo: 10, caracol: 9, joaninha: 20, jabuti: 9, sapo: 8, lagarta: 12, sapona: 9, ourico: 15, esquilo: 14, tatu: 11, gamba: 12, vagalume: 13, toupeira: 11 };
const pulo = (p, c, a, r, alto, incl = .16) => { const h = Math.abs(S(c * .5)), cai = 1 - Math.min(1, h * 2.8); p.y = h * r * alto * a; p.sy = 1 + (.13 * h - .3 * cai) * a; p.sx = p.sz = 1 + (.2 * cai - .07 * h) * a; p.rx = -C(c * .5) * Math.sign(S(c * .5) || 1) * incl * a; };
export const ANDAR_CLAREIRA = {
  coelho(p, c, a, r) { pulo(p, c, a, r, 1.5, .24); p.rz = S(c * .25) * .1 * a; }, // salta e amassa na chegada
  potro(p, c, a, r) { p.rx = S(c) * .26 * a; p.y = Math.max(0, S(c + .9)) * r * .75 * a; p.rz = S(c * .5) * .07 * a; }, // galope: empina a frente, depois a traseira
  cervo(p, c, a, r) { p.rx = S(c * .5) * .1 * a; p.y = Math.abs(S(c * .5)) * r * .4 * a; p.rz = S(c * .5) * .09 * a; }, // passo de rei, a galhada balança
  caracol(p, c, a) { const q = S(c * .7); p.sz = 1 + .2 * q * a; p.sx = 1 - .08 * q * a; p.sy = 1 - .1 * q * a; p.rz = S(c * .35) * .08 * a; }, // escorrega: estica e junta
  joaninha(p, c, a, r) { p.rz = S(c) * .1 * a; p.ry = S(c * .27) * .3 * a; p.y = Math.abs(S(c)) * r * .1 * a; }, // passinho miúdo, em zigue-zague
  jabuti(p, c, a, r) { p.rz = S(c * .5) * .16 * a; p.ry = C(c * .5) * .1 * a; p.y = Math.abs(S(c * .5)) * r * .1 * a; }, // balança de um lado para o outro
  sapo(p, c, a, r) { pulo(p, c, a, r, 1.25, .2); p.rz = S(c * .5) * .1 * a; },
  lagarta(p, c, a, r) { const q = S(c * .6); p.sz = 1 + .24 * q * a; p.sy = 1 - .13 * q * a; p.y = Math.max(0, -q) * r * .3 * a; p.ry = S(c * .3) * .16 * a; }, // mede palmo
  sapona(p, c, a, r) { pulo(p, c * .8, a, r, .8, .1); const g = .05 * S(c * .4); p.sx += g; p.sy -= g; },
  ourico(p, c, a, r) { p.rz = S(c) * .2 * a; p.y = Math.abs(S(c)) * r * .22 * a; p.ry = S(c * .5) * .14 * a; },
  esquilo(p, c, a, r) { const h = Math.max(0, S(c * .5)); p.y = h * r * 1.1 * a; p.rx = -C(c * .5) * .22 * a; p.ry = S(c * .25) * .3 * a; p.sy = 1 + .1 * (h - .5) * a; }, // corridinha aos trancos
  tatu(p, c, a, r) { p.rz = S(c * .5) * .17 * a; p.y = Math.abs(S(c * .5)) * r * .2 * a; p.rx = S(c) * .06 * a; },
  gamba(p, c, a, r) { p.rz = S(c * .5) * .24 * a; p.y = Math.abs(S(c * .5)) * r * .25 * a; p.ry = -S(c * .5) * .2 * a; }, // rebola
  vagalume(p, c, a, r) { p.y = (.35 + .3 * S(c * .5) + .12 * S(c * 1.3)) * r * a; p.rz = S(c * .7) * .16 * a; p.rx = .1 * a; }, // quase voa
  toupeira(p, c, a, r) { p.rz = S(c * .5) * .15 * a; p.y = Math.abs(S(c * .5)) * r * .2 * a; p.ry = S(c * .5) * .16 * a; }, // cava o ar
};
// a morte usa um dos jeitos que o jogo já tem
export const MORRE_COMO = { coelho: 'flagelo', potro: 'tardigrado', cervo: 'tardigrado', caracol: 'tardigrado', joaninha: 'tardigrado', jabuti: 'tardigrado', sapo: 'ameba', lagarta: 'cadeia', sapona: 'esporo', ourico: 'espinho', esquilo: 'flagelo', tatu: 'tardigrado', gamba: 'ameba', vagalume: 'espinho', toupeira: 'polvo' };

// casca do lote 2: lascas de tronco com musgo, baixas, para não tapar a cara nem o casco (raio 1)
export function cascaClareira() {
  const o = new Obra(), pau = [mat('#8a5a34', .8, 0, .12), mat('#6f4526', .85, 0, .1)], musgo = mat('#7ad04a', .7, 0, .3);
  for (let i = 0; i < 6; i++) { const a = PI * .5 + (i + 1) * PI2 / 7, x = C(a) * 1.3, z = S(a) * 1.3; o.caixa(.95, .78, .2, pau[i % 2], { pos: [x, -.28, z], rot: [0, PI / 2 - a, 0] }, .06); for (const s of [-.24, .2]) o.caixa(.07, .7, .05, pau[(i + 1) % 2], { pos: [C(a) * 1.41 - S(a) * s, -.28, S(a) * 1.41 + C(a) * s], rot: [0, PI / 2 - a, 0] }, .01); o.bola(.2, musgo, { pos: [x, .12, z], esc: [1.7, .5, 1], rot: [0, PI / 2 - a, 0] }, 7); }
  return o.fim();
}
