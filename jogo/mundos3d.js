// O desenho de cada bicho dos dez mundos (hordas 101 a 200). Quase todos têm corpo inteiro próprio, com pernas, asas e braços que o nome pede.
// Andar, gestos e mortes continuam no bichos3d.js.
import { M, T, mat, luz, PI, PI2 } from './kit.js?v=10feb2648a';
const S = Math.sin, C = Math.cos, lim = v => v < 0 ? 0 : v > 1 ? 1 : v;
const fosco = c => mat(c, .5, 0, .2), OSSO = '#efe3c4', ESCURO = '#1b1622';
const ponta = (a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => lim(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / q); };
// cone deitado de a até b, já com a ponta em b
const espeto = (o, a, b, r, m, op = {}) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); o.cone(r, h, m, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [e.x, e.y, e.z], ...op }, op.seg || 6); };
// ondula = pano, asa ou tentáculo (tipo 2); abana = cauda (tipo 3)
const ondula = (a, b, fase, forca, r) => { const w = ponta(a, b); return (x, y, z) => [2, w(x, y, z), fase, forca * r / 40]; };
const abana = (r, fase, ini = .8, comp = 1.7) => (x, y, z) => [3, lim((-z - r * ini) / (r * comp)), fase, r / 40];

// os dois que continuam sendo o corpo redondo de sempre, com braços e pernas de desenho: a abóbora e o disco voador
const PECA = {
  antena(o, r, B) { for (const s of [-1, 1]) { const a = [s * r * .3, r * .85, r * .3], b = [s * r * .7, r * 1.6, r * .6], mv = ondula(a, b, s, .5, r); o.barra(a, b, r * .06, B, { mv }, 4); o.bola(r * .13, B, { pos: b, mv }, 7); } },
  cupula(o, r, B, cor) { o.cil(r * 1.75, r * 1.35, r * .3, mat(cor, .3, .8, .15), { pos: [0, -r * .45, 0] }, 20); for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; o.bola(r * .13, luz(i % 2 ? '#ffd43b' : '#63ffd0', 2.2), { pos: [C(a) * r * 1.6, -r * .38, S(a) * r * 1.6] }, 6); } },
  gomos(o, r, B, cor) { const m = fosco(cor); for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; o.bola(r * .55, m, { pos: [C(a) * r * .62, 0, S(a) * r * .55], esc: [.8, 1.45, .8] }, 10); } o.barra([0, r * .8, 0], [r * .15, r * 1.35, -r * .1], r * .14, fosco('#4a7a2c'), {}, 6); },
};
// ---------- dinossauros de duas pernas: corpo inteiro próprio, sem a bola nem as luvas dos outros ----------
// de perfil é tronco deitado para a frente, cabeça grande e cauda reta fazendo contrapeso; por isso ele também vira mais de lado ao andar (vira)
const TEROPODE = {
  trex: { largo: 1, pescoco: [0, .82, .98], gordo: .4, cabeca: [0, 1.2, 1.4], cab: 1.3, coxa: 1, braco: .5, grosso: .5, cauda: 1.62, garra: 0, barriga: '#e2b07a', faixa: 1, coroa: [1.66, 1.1, 1.08], pe: 1.52 },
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
// ---------- peças dos corpos próprios: tudo medido em raios, chão em -pe, cara virada para +z ----------
const K40 = r => r / 40;
export { pecas as pecasDeBicho };
function pecas(o, r, bravo) {
  const k = kitBicho(o, r, bravo), { K, P, sg, olho } = k, preto = mat(ESCURO, .5), branco = mat('#fffaf0', .3, 0, .3), vinho = mat('#4a0a14', .6);
  const oval = (m, p, e, seg = 12, op = {}) => o.bola(r, m, { pos: P(...p), esc: e, ...op }, sg(seg));
  const tora = (a, b, ra, m, rb = ra, op = {}, seg = 8) => o.barra(P(...a), P(...b), r * ra, m, op, sg(seg), r * rb);
  const pico = (a, b, rr, m, op = {}) => espeto(o, P(...a), P(...b), r * rr, m, { seg: 5, ...op });
  const folha = (a, b, larg, chato, m, op = {}, seg = 8) => lasca(o, P(...a), P(...b), r * larg, r * chato, m, op, sg(seg));
  const caixa = (m, p, [x, y, z], op = {}, ch = .08) => o.caixa(r * x, r * y, r * z, m, { pos: P(...p), ...op }, r * ch);
  const anel = (m, p, raio, tubo, rot = [PI / 2, 0, 0], op = {}, seg = 16) => o.toro(r * raio, r * tubo, m, { pos: P(...p), rot, ...op }, sg(seg));
  const anda = (a, b, fase) => { const w = ponta(P(...a), P(...b)); return (x, y, z) => [1, w(x, y, z), fase, K]; };
  const gesto = (a, b, lado) => { const w = ponta(P(...a), P(...b)); return (x, y, z) => [9, w(x, y, z), lado * .6, K]; };
  const mao = lado => () => [9, 1, lado * .6, K];
  const bate = (a, b, fase, forca = 1) => ondula(P(...a), P(...b), fase, forca, r);
  const rabo = (ini, comp, fase = 0) => abana(r, fase, ini, comp);
  const abre = (y, z) => fixa10(y * K, z * K); // queixo que abre no rugido, girando na dobra
  const onda = (x, y, z) => [3, lim((.25 * r - z) / (2.8 * r)), 0, K * .55]; // corpo de cobra: balança cada vez mais para trás
  // cara numa cabeça redonda em p com raio h
  const cara = (p, h, boca = 'linha', cor, q = .25) => {
    for (const s of [-1, 1]) olho([p[0] + s * h * .38, p[1] + h * .14, p[2] + h * .84], h * q, s, cor);
    const y = p[1] - h * .36, z = p[2] + h * .9;
    if (boca === 'linha') tora([p[0] - h * .24, y, z], [p[0] + h * .24, y, z], h * .07, preto);
    if (boca === 'dentes') { oval(vinho, [p[0], y - h * .04, z - h * .12], [h * .42, h * .2, h * .2], 9); for (const s of [-1, -.34, .34, 1]) pico([p[0] + s * h * .28, y + h * .12, z + h * .04], [p[0] + s * h * .28, y - h * .1, z + h * .1], h * .09, branco, { seg: 4 }); }
    if (boca === 'presas') { tora([p[0] - h * .3, y, z], [p[0] + h * .3, y, z], h * .09, vinho); for (const s of [-1, 1]) pico([p[0] + s * h * .24, y - h * .08, z + h * .04], [p[0] + s * h * .32, y + h * .26, z + h * .16], h * .11, branco, { seg: 4 }); }
  };
  // ---------- gente: pernas com joelho e braços com cotovelo ----------
  const pernas = (m, sap, { pe = 1.45, x = .3, y = -.4, gr = .2, pezao = 1 } = {}) => { for (const s of [-1, 1]) { const q = [s * x, y, 0], j = [s * (x + .07), (y - pe) / 2, .12], t = [s * (x + .1), -pe + .14, .02], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, j, gr * 1.15, m, gr * .9, { mv }); tora(j, t, gr * .9, m, gr * .75, { mv }); oval(sap, [s * (x + .1), -pe + .1, .18], [gr * 1.2 * pezao, .11, gr * 1.9 * pezao], 9, { mv }); } };
  const bracos = (m, luva, { ox = .54, oy = .26, gr = .16, mx = .94, my = -.3, mz = .42, punho = 1.4 } = {}) => [-1, 1].map(s => { const a = [s * ox, oy, 0], c = [s * ((ox + mx) / 2 + .14), (oy + my) / 2, mz * .2], b = [s * mx, my, mz], mv = gesto(a, b, s); tora(a, c, gr * 1.15, m, gr * .9, { mv }); tora(c, b, gr * .9, m, gr * .75, { mv }); oval(luva, b, [gr * punho, gr * punho, gr * punho], 8, { mv: mao(s) }); return b; });
  const unhas = (h, s, m = branco, n = .34) => { for (const q of [-1, 0, 1]) pico([h[0] + q * .11, h[1] - .05, h[2] + .1], [h[0] + q * .17, h[1] - .14, h[2] + .1 + n], .06, m, { seg: 4, mv: mao(s) }); };
  // armas na mão (lado -1 ou 1)
  const haste = (h, s, de, ate, m = fosco('#7a5230'), gr = .08) => tora([h[0], h[1] + de, h[2]], [h[0], h[1] + ate, h[2]], gr, m, gr, { mv: mao(s) }, 6);
  const escudo = (h, s, m, aro = M.ouro) => { const c = [h[0], h[1], h[2] + .24], mv = mao(s); o.cil(r * .5, r * .5, r * .12, m, { pos: P(...c), rot: [PI / 2, 0, 0], mv }, sg(14)); anel(aro, [c[0], c[1], c[2] + .06], .5, .06, [0, 0, 0], { mv }); oval(aro, [c[0], c[1], c[2] + .08], [.14, .14, .12], 7, { mv }); };
  // ---------- bicho de quatro patas, de seis e de oito ----------
  const quatro = (pele, unha, { pe = 1.25, x = .42, y = -.3, zf = .38, zt = -.85, gr = .19, abre = .1 } = {}) => { for (const [s, z, f] of [[-1, zf, 0], [1, zf, PI], [-1, zt, PI], [1, zt, 0]]) k.pata([s * x, y, z], [s * (x + abre), -pe, z + .06], gr, f, pele, unha); };
  const perninhas = (m, zs, { pe = 1.2, x = .24, y = -.15, abre = 1.25, gr = .085, alto = .4 } = {}) => { for (const s of [-1, 1]) zs.forEach((z, i) => { const a = [s * x, y, z], j = [s * (x + (abre - x) * .62), y + alto, z * 1.55], t = [s * abre, -pe + .06, z * 2.05], mv = anda(a, t, (i + (s > 0 ? 1 : 0)) % 2 * PI); tora(a, j, gr * 1.2, m, gr, { mv }, 6); tora(j, t, gr, m, gr * .65, { mv }, 6); oval(m, t, [gr * 1.2, gr * .8, gr * 1.4], 5, { mv }); }); };
  const antenas = (m, de, ate, gr = .055, bolinha = .11) => { for (const s of [-1, 1]) { const a = [s * de[0], de[1], de[2]], b = [s * ate[0], ate[1], ate[2]], mv = bate(a, b, s, .5); tora(a, b, gr, m, gr * .7, { mv }, 5); oval(m, b, [bolinha, bolinha, bolinha], 6, { mv }); } };
  // cobra: curva lisa, grossa no começo (cabeça) e fina no fim; devolve a posição ao longo dela
  const serpe = (pts, raio, m1, m2, n, mv = onda, cada = 3) => { const curva = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), em = t => curva.getPointAt(Math.min(1, t)).toArray(); for (let i = 0; i < n; i++) tora(em(i / n), em((i + 1) / n), raio(i / n), i % cada === cada - 1 ? m2 : m1, raio((i + 1) / n), { mv }, 8); return em; };
  const chamas = (p, h, larg, n = 5, mv) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) / n * 2; pico([p[0] + x * larg * .7, p[1], p[2]], [p[0] + x * larg, p[1] + h * (1 - Math.abs(x) * .45) * (i % 2 ? 1 : .72), p[2] - h * .22], larg * .42, luz(i % 2 ? '#ffd43b' : '#ff6a2b', 1.9), mv ? { mv } : { fx: [0, .05, 0, 0] }); } };
  // membrana lisa de um lado e de outro: o primeiro ponto é o centro do leque
  const vela = (pts, m, op = {}) => { const t = [], v = pts.map(p => P(...p)); for (let i = 1; i < v.length - 1; i++) t.push(...[v[0], v[i], v[i + 1], v[0], v[i + 1], v[i]].flat()); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); o.add(g, m, op); };
  return { ...k, preto, branco, vinho, abre, oval, tora, pico, folha, caixa, anel, anda, gesto, mao, bate, rabo, onda, cara, pernas, bracos, unhas, haste, escudo, quatro, perninhas, antenas, serpe, chamas, vela };
}
// ---------- mundo 1, Jardim Gigante: insetos com cabeça, tórax e abdômen, seis patas e antenas; a Aracne com oito ----------
Object.assign(PROPRIO, {
  // Saúva: cabeçona com tesouras, cintura fina, bunda grande e a folha cortada nas costas
  sauva(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, perninhas, antenas } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), verde = fosco('#63b92f'), nervo = fosco('#d6f08a');
    oval(pele, [0, .12, .85], [.56, .46, .5], 15); oval(pele, [0, -.02, .15], [.3, .3, .42], 10); oval(lombo, [0, .02, -.28], [.14, .14, .16], 7); oval(pele, [0, .1, -.92], [.54, .48, .68], 15);
    perninhas(lombo, [.35, .1, -.15], { pe: 1.1, abre: 1.3 });
    for (const s of [-1, 1]) { tora([s * .25, -.08, 1.24], [s * .48, -.14, 1.66], .12, lombo, .09); pico([s * .48, -.14, 1.66], [s * .08, -.18, 1.98], .1, lombo); olho([s * .34, .34, 1.22], .15, s); }
    antenas(lombo, [.22, .5, 1.1], [.7, 1.02, 1.55], .05, .09);
    folha([0, .3, .3], [.06, 1.92, -.72], .86, .06, verde, {}, 14); tora([0, .32, .27], [.06, 1.85, -.66], .055, nervo, .03); for (const s of [-1, 1]) tora([0, .95, -.14], [s * .55, 1.3, -.34], .03, nervo);
    for (const s of [-1, 1]) tora([s * .2, .25, .7], [s * .12, .62, .1], .07, lombo);
    return { coroa: [1.1, .8, .7], anda: 'quadru', vira: .95, pe: 1.1 };
  },
  // Besouro-couraça: casca lisa rachada no meio, cabeça pequena com o chifre de rinoceronte
  besouro(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, perninhas, antenas } = pecas(o, r, bravo), casca = mat(A.cor, .22, .45, .15), lombo = fosco(B.cor), brilho = mat('#c3d0ff', .15, .5, .3);
    oval(casca, [0, .02, -.38], [.95, .7, 1.12], 20); oval(lombo, [0, -.2, -.3], [.86, .46, 1.05], 12); anel(lombo, [0, .03, -.38], .72, .045, [0, PI / 2, 0], {}, 22);
    oval(casca, [0, -.02, .58], [.64, .46, .42], 14); oval(lombo, [0, -.12, 1.02], [.4, .34, .34], 11);
    for (const s of [-1, 1]) { oval(brilho, [s * .42, .57, -.12], [.14, .1, .3], 7); olho([s * .26, .02, 1.3], .14, s); }
    tora([0, .12, 1.22], [0, .66, 1.6], .14, lombo, .09); pico([0, .66, 1.6], [0, 1.18, 1.5], .1, lombo); pico([0, .28, .6], [0, .82, .9], .12, lombo);
    perninhas(lombo, [.45, .02, -.45], { pe: 1.1, x: .5, abre: 1.34, gr: .11, alto: .2 });
    antenas(lombo, [.24, .14, 1.26], [.72, .46, 1.56], .04, .09);
    return { coroa: [1, .5, .7], anda: 'quadru', vira: .95, pe: 1.1 };
  },
  // Gafanhoto: corpo comprido, as duas pernas de trás com o joelho acima das costas e as asas deitadas
  gafanhoto(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, anda, antenas, rabo } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), clara = fosco('#cfe06a'), asa = mat('#d9ecb0', .25, 0, .35);
    oval(pele, [0, .02, .08], [.42, .42, .78], 13); oval(clara, [0, -.14, -.55], [.3, .28, .9], 10); oval(pele, [0, .26, .9], [.42, .5, .42], 13); oval(clara, [0, -.02, 1.18], [.24, .22, .16], 8);
    for (const s of [-1, 1]) {
      const f = s > 0 ? 0 : PI, q = [s * .32, -.12, -.35], j = [s * .95, 1.08, -1.18], t = [s * .98, -1.14, -.72], mv = anda(q, t, f);
      tora(q, j, .2, pele, .1, { mv }); tora(j, t, .09, lombo, .065, { mv }); oval(lombo, t, [.12, .08, .2], 6, { mv });
      for (const [z, x, ff] of [[.45, .95, f + PI], [.15, 1.12, f]]) { const a = [s * .24, -.22, z], c = [s * (x - .2), -.05, z + .22], d = [s * x, -1.14, z + .38], m = anda(a, d, ff); tora(a, c, .085, lombo, .07, { mv: m }, 6); tora(c, d, .07, lombo, .05, { mv: m }, 6); }
      olho([s * .3, .44, 1.14], .18, s);
      folha([s * .14, .4, .28], [s * .34, .34, -1.75], .2, .04, asa, { mv: rabo(.2, 1.8) });
    }
    antenas(lombo, [.16, .7, 1.05], [.78, 1.55, .45], .04, .07);
    return { coroa: [1.25, .8, .7], anda: 'quadru', vira: .95, pe: 1.18 };
  },
  // Vespa: cabeça, cintura de vespa, bunda listrada com ferrão e quatro asas, voando
  vespa(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, anda, antenas, bate } = pecas(o, r, bravo), ouro = fosco(A.cor), preto = mat('#1a1206', .4), asa = mat('#e4f2ff', .15, 0, .55);
    oval(ouro, [0, .34, .86], [.46, .44, .4], 13); oval(preto, [0, .26, .2], [.36, .36, .42], 11); tora([0, .2, -.12], [0, .02, -.42], .09, preto);
    { const n = 7, p = i => [0, .02 - i * i * .012, -.4 - i * .21], q = [.2, .4, .48, .48, .42, .31, .19, .07]; for (let i = 0; i < n; i++) tora(p(i), p(i + 1), q[i], i % 2 ? preto : ouro, q[i + 1], {}, 12); pico(p(7), [0, -.86, -2.16], .11, preto); }
    for (const s of [-1, 1]) {
      olho([s * .26, .46, 1.14], .19, s); pico([s * .16, .1, 1.14], [s * .02, -.02, 1.36], .08, preto);
      for (const [b, l] of [[[s * 1.85, 1.02, -.5], .4], [[s * 1.42, .62, -1.12], .3]]) { const a = [s * .22, .5, .12]; folha(a, b, l, .03, asa, { mv: bate(a, b, s, 1.5) }, 9); }
      for (const [z, ff] of [[.4, 0], [.18, PI], [-.04, 0]]) { const a = [s * .22, .02, z], c = [s * .66, -.2, z + .12], d = [s * .72, -.78, z * 1.6], m = anda(a, d, ff + (s > 0 ? PI : 0)); tora(a, c, .07, preto, .055, { mv: m }, 5); tora(c, d, .055, preto, .035, { mv: m }, 5); }
    }
    antenas(preto, [.18, .7, 1.08], [.55, 1.14, 1.48], .04, .07);
    return { coroa: [1.15, .8, .65], anda: 'flagelo', vira: .95, pe: 1.3 };
  },
  // Louva-a-deus: abdômen para trás, pescoço comprido em pé, cabeça triangular e as duas foices dobradas
  louva(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, perninhas, antenas, gesto, mao } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), clara = fosco('#c9ef7a'), asa = mat('#d6f7a8', .25, 0, .3);
    oval(pele, [0, -.3, -.7], [.42, .34, .85], 14); tora([0, -.25, -.15], [0, .72, .46], .27, pele, .17, {}, 10);
    for (const s of [-1, 1]) folha([s * .1, .02, -.2], [s * .5, .02, -1.95], .24, .04, asa);
    // cabeça em triângulo, larga em cima
    tora([0, .95, .62], [0, 1.42, .6], .12, clara, .44, {}, 7); oval(pele, [0, 1.42, .6], [.52, .2, .3], 10);
    for (const s of [-1, 1]) { olho([s * .44, 1.45, .76], .2, s, '#fff36b');
      const a = [s * .24, .5, .42], c = [s * .62, .12, 1.02], d = [s * .5, .86, 1.36], mv = gesto(a, d, s);
      tora(a, c, .13, pele, .12, { mv }); tora(c, d, .15, clara, .09, { mv }); pico(d, [s * .34, .5, 1.72], .09, lombo, { mv: mao(s) }); for (let i = 1; i < 4; i++) { const p = c.map((v, j) => v + (d[j] - v) * i / 4); pico(p, [p[0] - s * .08, p[1] - .04, p[2] + .26], .05, lombo, { mv }); } }
    perninhas(lombo, [.05, -.42], { pe: 1.25, x: .24, y: -.3, abre: 1.3, gr: .08, alto: .42 });
    antenas(lombo, [.14, 1.56, .66], [.66, 2.12, .9], .032, .055);
    return { coroa: [2, .22, .55], anda: 'quadru', vira: .95, pe: 1.25 };
  },
  // Aracne: corpo de aranha com oito patas e, na frente, o tronco e a cabeça da tecelã
  aracne(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, anda, gesto, mao, anel, cara, branco } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), rosto = fosco('#d9b8d6'), cabelo = fosco('#3b1650'), marca = mat('#ff4d6d', .4, 0, .4);
    oval(lombo, [0, .06, -1], [.82, .7, .92], 18); for (const [y, z, q] of [[.72, -.82, .2], [.68, -1.22, .16]]) oval(marca, [0, y, z], [q, .09, q * 1.3], 8); oval(pele, [0, -.2, .02], [.52, .36, .55], 12);
    for (const s of [-1, 1]) [[.38, .95], [.14, .35], [-.14, -.4], [-.38, -1.15]].forEach(([z, zt], i) => { const a = [s * .36, -.18, z], j = [s * 1.22, .62, zt * .8], t = [s * 1.68, -1.18, zt * 1.35], mv = anda(a, t, (i + (s > 0 ? 1 : 0)) % 2 * PI); tora(a, j, .12, pele, .09, { mv }, 6); tora(j, t, .09, lombo, .045, { mv }, 6); oval(pele, j, [.12, .12, .12], 6, { mv }); });
    // tronco e cabeça de mulher, com o cabelo comprido
    tora([0, -.1, .25], [0, .66, .4], .25, pele, .34, {}, 12); oval(rosto, [0, 1.18, .44], [.44, .46, .42], 14); oval(cabelo, [0, 1.34, .3], [.52, .42, .5], 13);
    for (const s of [-1, 1]) { folha([s * .32, 1.4, .2], [s * .6, .42, -.12], .2, .14, cabelo); const a = [s * .3, .6, .4], c = [s * .76, .36, .66], d = [s * .66, .72, 1.08], mv = gesto(a, d, s); tora(a, c, .1, pele, .085, { mv }, 6); tora(c, d, .085, rosto, .07, { mv }, 6); oval(rosto, d, [.12, .12, .12], 7, { mv: mao(s) }); }
    tora([-.66, .72, 1.08], [.66, .72, 1.08], .018, branco, .018, {}, 4); // o fio de teia entre as mãos
    cara([0, 1.16, .48], .42, 'presas', '#ffd43b', .27);
    return { coroa: [1.9, .12, .6], anda: 'quadru', vira: .95, pe: 1.2 };
  },
  // Pulgão (miúdo): gotinha verde de seis patas, com os dois canudinhos atrás
  pulgao(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, perninhas, antenas } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor);
    oval(pele, [0, .02, -.45], [.72, .66, .85], 16); oval(pele, [0, -.04, .34], [.5, .46, .48], 13); oval(pele, [0, -.02, .86], [.34, .32, .3], 11);
    for (const s of [-1, 1]) { olho([s * .2, .14, 1.06], .15, s); tora([s * .3, .4, -.85], [s * .56, .92, -1.25], .1, lombo, .07); }
    tora([0, -.18, 1.08], [0, -.6, 1.3], .06, lombo);
    perninhas(lombo, [.38, .02, -.38], { pe: 1.15, x: .42, abre: 1.18, gr: .075, alto: .25 });
    antenas(lombo, [.14, .26, 1], [.66, .92, .72], .035, .06);
    return { coroa: [1, .4, .7], anda: 'quadru', vira: .95, pe: 1.15 };
  },
});
// ---------- mundo 3, Fundo do Mar: peixe é peixe, com cauda que abana; caranguejo largo, água-viva em sino, polvo gigante ----------
Object.assign(PROPRIO, {
  // Piranha: peixe alto e achatado dos lados, papo vermelho e queixo para a frente cheio de dentes
  piranha(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, rabo, bate, abre, branco, vinho } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco('#6d7f8c'), papo = fosco('#e8332a'), nada = fosco(B.cor), mv = rabo(.7, 1.2);
    oval(pele, [0, .05, 0], [.6, .92, .96], 18); oval(lombo, [0, .3, -.08], [.56, .72, .88], 14); oval(papo, [0, -.34, .12], [.62, .55, .8], 14);
    tora([0, .05, -.6], [0, .05, -1.3], .4, pele, .14, { mv });
    for (const s of [-1, 1]) folha([0, .05, -1.2], [0, .05 + s * .72, -1.92], .26, .06, nada, { mv });
    folha([0, .8, .1], [0, 1.45, -.55], .34, .06, nada); folha([0, -.72, -.35], [0, -1.12, -.8], .2, .05, papo);
    // a bocarra: céu da boca, queixo que abre e as duas fileiras de dentes
    oval(vinho, [0, -.2, .82], [.3, .2, .24], 10); tora([0, -.42, .5], [0, -.36, 1.14], .3, papo, .17, { mv: abre(-.35, .5) }, 9);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const x = s * (.04 + i * .085), z = 1.14 - i * .085; pico([x, -.26, z], [x, .02, z + .04], .065, branco, { seg: 4, mv: abre(-.35, .5) }); pico([x, -.02, z - .02], [x, -.26, z + .03], .055, branco, { seg: 4 }); }
      olho([s * .42, .3, .68], .21, s, '#ffe14d');
      const a = [s * .55, -.18, .08]; folha(a, [s * 1.14, -.42, -.36], .24, .05, nada, { mv: bate(a, [s * 1.14, -.42, -.36], s, .8) });
    }
    return { coroa: [1.35, .1, .7], anda: 'flagelo', vira: 1.1, pe: 1.3 };
  },
  // Caranguejo: casco largo e chato, olhos em cabinhos, duas garras na frente e quatro patas de cada lado
  caranguejo(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, anda, gesto, mao } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), clara = fosco('#ffb59c');
    oval(pele, [0, -.12, -.2], [1.2, .46, .82], 20); oval(clara, [0, -.34, -.16], [1.02, .3, .7], 12); for (const [x, z, q] of [[-.5, -.35, .16], [.45, -.5, .2], [0, -.05, .13]]) oval(lombo, [x, .28, z], [q, .08, q], 7);
    for (const s of [-1, 1]) {
      pico([s * 1.02, -.08, .1], [s * 1.38, -.04, .2], .13, lombo, { seg: 4 });
      tora([s * .28, .12, .5], [s * .36, .72, .72], .09, pele, .09, {}, 6); olho([s * .36, .8, .74], .19, s);
      const a = [s * .82, -.2, .38], c = [s * 1.42, -.12, .72], d = [s * .92, .02, 1.2], mv = gesto(a, d, s), m = { mv: mao(s) };
      tora(a, c, .17, pele, .15, { mv }, 7); tora(c, d, .15, pele, .17, { mv }, 7); oval(pele, d, [.42, .32, .44], 12, m); pico([d[0] + s * .12, d[1] + .06, d[2] + .24], [d[0] - s * .08, d[1] + .16, d[2] + .92], .17, pele, m); pico([d[0] - s * .2, d[1] - .08, d[2] + .24], [d[0] - s * .14, d[1] - .02, d[2] + .84], .12, clara, m);
      [[.18, .42], [-.1, .06], [-.38, -.32], [-.62, -.68]].forEach(([z, zt], i) => { const a2 = [s * .86, -.26, z], j = [s * 1.55, .06, zt - .2 + z * .2], t = [s * 1.74, -1, zt - .2], mv2 = anda(a2, t, (i + (s > 0 ? 1 : 0)) % 2 * PI); tora(a2, j, .12, pele, .1, { mv: mv2 }, 6); tora(j, t, .1, lombo, .04, { mv: mv2 }, 6); });
    }
    tora([-.18, -.22, .62], [.18, -.22, .62], .04, preto_(), .04, {}, 4);
    return { coroa: [1.05, -.05, .8], anda: 'quadru', vira: .5, pe: 1.05 };
    function preto_() { return mat(ESCURO, .5); }
  },
  // Água-viva: sino redondo, barra ondulada e os tentáculos compridos balançando embaixo
  aguaviva(o, r, A, B, bravo) {
    const { P, sg, oval, tora, anel, cara } = pecas(o, r, bravo), pele = mat(A.cor, .2, 0, .42), claro = mat('#efe2ff', .2, 0, .5), lombo = mat(B.cor, .3, 0, .3), fita = mat('#ff9ae0', .3, 0, .45);
    o.torno([[0, 1.36], [.44, 1.3], [.78, 1.1], [.98, .82], [1.06, .5], [.86, .44], [0, .56]].map(([x, y]) => [x * r, y * r]), pele, {}, sg(20));
    for (let i = 0; i < 10; i++) { const a = i * PI2 / 10; oval(claro, [C(a) * .97, .48, S(a) * .97], [.22, .13, .22], 7); }
    oval(claro, [-.32, 1.13, .2], [.28, .16, .26], 8); anel(lombo, [0, .8, 0], .98, .04, [PI / 2, 0, 0], {}, 22);
    for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + .25, p = k => [C(a) * (.82 + k * .2 + S(k * 2.2 + i) * .14), .48 - k * .46, S(a) * (.82 + k * .2 + S(k * 2.2 + i) * .14)], mv = (x, y) => [2, lim((.48 - y / r) / 1.84), i * .9, K40(r)]; for (let j = 0; j < 4; j++) tora(p(j), p(j + 1), .085 - j * .014, i % 2 ? lombo : pele, .071 - j * .014, { mv }, 5); }
    for (let i = 0; i < 4; i++) { const a = i * PI2 / 4 + .5, mv = (x, y) => [2, lim((.45 - y / r) / 1.6), i * 1.7, K40(r)]; let p = [C(a) * .2, .5, S(a) * .2]; for (let j = 1; j <= 3; j++) { const q = [C(a + j * .7) * (.22 + j * .08), .5 - j * .5, S(a + j * .7) * (.22 + j * .08)]; tora(p, q, .16 - j * .025, fita, .13 - j * .025, { mv }, 6); p = q; } }
    cara([0, .84, .4], .66, 'linha', '#ffffff', .25);
    return { coroa: [1.55, 0, .8], anda: 'polvo', vira: .6, pe: 1.5 };
  },
  // Moreia: enguia grossa em S, cabeça erguida de boca aberta e a barbatana correndo pelas costas
  moreia(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, serpe, abre, onda, branco, vinho } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), crista = fosco('#d9e27a'), pinta = fosco('#e8d24a');
    const em = serpe([[0, .34, .8], [0, -.12, .42], [.42, -.5, -.05], [.52, -.58, -.7], [-.18, -.6, -1.15], [-.6, -.6, -1.75], [-.15, -.55, -2.45]], k => .46 - k * k * .38, pele, pele, 16);
    for (let i = 1; i < 14; i += 2) { const k = i / 16, p = em(k), q = em(k + .11), h = .46 - k * k * .38; folha([p[0], p[1] + h * .8, p[2]], [q[0], q[1] + h + .34, q[2]], .14, .045, crista, { mv: onda }, 5); oval(pinta, [p[0] + h * .72, p[1] + h * .5, p[2]], [.09, .09, .09], 5, { mv: onda }); oval(pinta, [p[0] - h * .7, p[1] + h * .35, p[2] - .14], [.07, .07, .07], 5, { mv: onda }); }
    oval(pele, [0, .55, .98], [.5, .46, .58], 15); tora([0, .6, 1.2], [0, .62, 1.92], .34, pele, .2, {}, 10); oval(pele, [0, .62, 1.92], [.21, .17, .2], 8);
    oval(vinho, [0, .34, 1.44], [.3, .14, .5], 9); tora([0, .26, .92], [0, -.02, 1.8], .28, crista, .13, { mv: abre(.3, .9) }, 9);
    for (const s of [-1, 1]) {
      for (const z of [1.45, 1.68, 1.9]) { pico([s * .18, .45, z], [s * .2, .17, z + .02], .06, branco, { seg: 4 }); pico([s * .15, .18 - (z - 1.45) * .3, z - .12], [s * .16, .44 - (z - 1.45) * .4, z - .1], .05, branco, { seg: 4, mv: abre(.3, .9) }); }
      olho([s * .33, .9, 1.22], .17, s, '#ffe14d'); tora([s * .08, .8, 1.86], [s * .12, 1.02, 1.98], .045, lombo, .04, {}, 4);
    }
    return { coroa: [1.45, .8, .7], anda: 'serpente', vira: 1.05, pe: 1.05 };
  },
  // Tubarão-martelo: corpo de tubarão, a cabeça em martelo com um olho em cada ponta, barbatana alta e rabo em foice
  martelo(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, rabo, bate, caixa, branco, vinho } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), barriga = fosco('#e6edf2'), mv = rabo(.9, 1.7);
    oval(pele, [0, 0, -.02], [.62, .6, 1.18], 18); oval(barriga, [0, -.2, .1], [.55, .46, 1.08], 14);
    tora([0, .02, -.9], [0, .08, -1.75], .4, pele, .13, { mv }, 9);
    folha([0, .08, -1.65], [0, 1.18, -2.42], .28, .07, lombo, { mv }); folha([0, .08, -1.65], [0, -.6, -2.2], .2, .06, lombo, { mv });
    folha([0, .45, .08], [0, 1.56, -.62], .42, .08, lombo); folha([0, .28, -.95], [0, .66, -1.34], .16, .05, lombo, { mv });
    tora([0, .02, .8], [0, .02, 1.28], .45, pele, .3, {}, 10);
    caixa(pele, [0, .06, 1.44], [2.36, .26, .5], {}, .12);
    for (const s of [-1, 1]) {
      oval(pele, [s * 1.22, .06, 1.42], [.26, .2, .34], 10); olho([s * 1.3, .2, 1.56], .19, s);
      const a = [s * .5, -.2, .42], b = [s * 1.5, -.58, -.34]; folha(a, b, .26, .06, lombo, { mv: bate(a, b, s, .5) });
      for (let i = 0; i < 3; i++) tora([s * .57, .14 - i * .03, .45 - i * .16], [s * .57, -.18, .4 - i * .16], .022, lombo, .022, {}, 4);
      for (let i = 0; i < 3; i++) { const x = s * (.06 + i * .11); pico([x, -.24, 1.1 - i * .03], [x, -.46, 1.14 - i * .03], .055, branco, { seg: 4 }); }
    }
    oval(vinho, [0, -.24, .98], [.34, .08, .18], 9);
    return { coroa: [1, .85, .75], anda: 'flagelo', vira: 1.1, pe: 1.25 };
  },
  // Kraken: a cabeça pontuda de lula gigante e os quatro tentáculos grossos abertos, com ventosas
  kraken(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, anel } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), ventosa = fosco('#ffc2c2');
    oval(pele, [0, .42, -.2], [.8, .86, .78], 18); tora([0, .8, -.35], [0, 1.9, -.85], .66, pele, .16, {}, 14); for (const s of [-1, 1]) folha([s * .1, 1.55, -.7], [s * .92, 1.62, -.98], .34, .09, lombo);
    for (const [x, y, z, q] of [[-.4, 1.15, .02, .15], [.3, 1.42, -.32, .12], [.55, .8, .3, .1]]) oval(lombo, [x, y, z], [q, q, q], 6);
    for (const s of [-1, 1]) { olho([s * .4, .4, .54], .27, s, '#ffe14d'); tora([s * .72, .78, .46], [s * .1, .6, .78], .08, lombo, .08, {}, 5); }
    [[1, .9], [-1, .9], [1, -.75], [-1, -.75]].forEach(([sx, sz], i) => {
      const pts = [[sx * .35, -.15, sz * .25], [sx * 1.05, -.72, sz * .75], [sx * 1.72, -.86, sz * 1.02], [sx * 2.12, -.45, sz * 1.22], [sx * 1.95, .08, sz * 1.42]];
      const mv = (x, y, z) => [2, lim((Math.hypot(x, z) / r - .5) / 1.6), i * 1.57, K40(r)];
      for (let j = 0; j < 4; j++) tora(pts[j], pts[j + 1], .3 - j * .058, pele, .242 - j * .058, { mv }, 9);
      oval(pele, pts[4], [.11, .11, .11], 6, { mv });
      for (let j = 1; j < 4; j++) { const p = pts[j], q = pts[j + 1], h = .3 - j * .058; for (const k of [.1, .6]) oval(ventosa, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + h * .9, p[2] + (q[2] - p[2]) * k], [h * .42, h * .2, h * .42], 6, { mv }); }
    });
    return { coroa: [2.02, -.62, .75], anda: 'polvo', vira: .6, pe: 1.15 };
  },
  // Isópode (miúdo): tatuzinho do mar, placas uma sobre a outra, patinhas dos dois lados e antenas
  isopode(o, r, A, B, bravo) {
    const { oval, olho, perninhas, antenas, folha, anel } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor);
    [[.76, .62, .5], [.34, .82, .66], [-.1, .9, .72], [-.54, .84, .66], [-.94, .7, .55], [-1.28, .5, .42]].forEach(([z, x, y], i) => oval(i % 2 ? pele : fosco('#7fa9c4'), [0, -.28 + y * .15, z], [x, y, .34], 12));
    for (const s of [-1, 1]) { folha([s * .12, -.3, -1.45], [s * .55, -.36, -1.88], .2, .06, lombo); olho([s * .34, .1, 1.04], .17, s); }
    perninhas(lombo, [.45, .1, -.25, -.6], { pe: 1.05, x: .6, y: -.35, abre: 1.14, gr: .08, alto: .12 });
    antenas(lombo, [.3, .08, 1.02], [1.05, .62, 1.5], .045, .06);
    return { coroa: [.9, .5, .7], anda: 'quadru', vira: .95, pe: 1.05 };
  },
});
// ---------- mundo 4, Mata Encantada: o folclore com o que cada um tem de inconfundível ----------
Object.assign(PROPRIO, {
  // Saci: menino de uma perna só, gorro vermelho pontudo, calção e cachimbo
  saci(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, anda, bracos, cara, bate, folha } = pecas(o, r, bravo), pele = fosco('#6b4028'), gorro = fosco('#e0161c'), calcao = fosco('#e0262b'), pito = fosco('#8a5a2a');
    { const q = [0, -.4, 0], j = [0, -.84, .2], t = [0, -1.3, .02], mv = anda(q, t, 0); tora(q, j, .25, pele, .2, { mv }); tora(j, t, .2, pele, .16, { mv }); oval(pele, [0, -1.33, .2], [.25, .12, .4], 9, { mv }); }
    oval(calcao, [0, -.34, 0], [.38, .28, .32], 11); oval(pele, [0, .02, 0], [.36, .44, .28], 11); bracos(pele, pele, { gr: .12, ox: .4, mx: 1, punho: 1.5 });
    oval(pele, [0, .82, .06], [.54, .52, .5], 15); for (const s of [-1, 1]) oval(pele, [s * .55, .8, .02], [.13, .17, .08], 7);
    cara([0, .8, .08], .52, 'linha', '#ffffff', .24);
    anel(gorro, [0, 1.18, .02], .46, .11, [PI / 2 - .14, 0, 0]); oval(gorro, [0, 1.3, -.02], [.47, .3, .45], 12); tora([0, 1.4, -.06], [.1, 1.95, -.38], .34, gorro, .18, {}, 10); pico([.1, 1.92, -.36], [.42, 2.08, -1.05], .19, gorro, { mv: bate([.1, 1.92, -.36], [.42, 2.08, -1.05], 0, .7) });
    tora([.14, .6, .54], [.56, .5, .92], .045, pito, .045, {}, 5); tora([.56, .5, .92], [.58, .74, .96], .1, pito, .13, {}, 6); oval(luz('#ff8a3a', 1.8), [.58, .78, .96], [.09, .06, .09], 5);
    // o redemoinho no pé faz as vezes da mola: é assim que ele pula parede
    for (const [y, q, f] of [[-1.38, .34, 0], [-1.16, .54, 2.1], [-.9, .74, 4.2]]) o.toro(r * q, r * .035, mat('#e8f4ff', .2, 0, .6), { pos: [0, y * r, 0], rot: [PI / 2 + .12, .14, f], fx: [0, 0, 2.4, 0] }, 18, PI * 1.5);
    return { coroa: [2, -.2, .6], anda: 'dupla', pe: 1.45, semMarca: ['mola'] };
  },
  // Curupira: menino de cabelo de fogo, saiote de folhas e os pés virados para trás
  curupira(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, anda, bracos, cara, chamas } = pecas(o, r, bravo), pele = fosco('#c98a55'), mato = fosco('#3f9a3a'), matoC = fosco('#7cc54a'), unha = fosco('#8a5430');
    for (const s of [-1, 1]) { const q = [s * .26, -.4, 0], j = [s * .3, -.86, .1], t = [s * .34, -1.3, .02], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, j, .2, pele, .16, { mv }); tora(j, t, .16, pele, .14, { mv });
      // o pé vira para trás: o calcanhar na frente e os dedos apontando para o rastro
      oval(pele, [s * .35, -1.33, -.28], [.2, .11, .44], 9, { mv }); for (const k of [-1, 0, 1]) oval(unha, [s * .35 + k * .11, -1.36, -.72 + Math.abs(k) * .06], [.075, .07, .12], 5, { mv }); }
    oval(pele, [0, -.02, 0], [.38, .48, .3], 11);
    for (let i = 0; i < 10; i++) { const a = i * PI2 / 10; folha([C(a) * .3, -.24, S(a) * .26], [C(a) * .66, -.7, S(a) * .56], .18, .05, i % 2 ? mato : matoC); }
    bracos(pele, pele, { gr: .13, ox: .42, mx: .96 });
    oval(pele, [0, .8, .08], [.54, .52, .5], 15); cara([0, .78, .1], .52, 'dentes', '#d8ff5a', .24);
    for (const s of [-1, 1]) pico([s * .45, .82, 0], [s * .92, 1.06, -.12], .16, pele, { seg: 4 });
    chamas([0, 1.14, .16], 1.05, .55, 7); chamas([0, 1.06, -.22], .9, .62, 5); oval(fosco('#ff5a1f'), [0, 1.12, -.06], [.52, .3, .5], 11);
    return { coroa: [2.1, -.1, .6], anda: 'dupla', pe: 1.45, semMarca: ['chama'] };
  },
  // Mula sem cabeça: o corpo de mula com quatro cascos, o pescoço cortado cuspindo fogo e o rabo em brasa
  mula(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, quatro, rabo, chamas, mao } = pecas(o, r, bravo), couro = fosco('#5a3526'), crina = fosco('#24120c'), casco = mat('#2a2a30', .3, .4), ferro = mat('#b9c2cc', .25, .85, .1);
    oval(couro, [0, 0, -.35], [.6, .56, .98], 18); oval(couro, [0, .04, .28], [.56, .6, .56], 14); oval(couro, [0, .04, -.95], [.54, .56, .5], 13);
    quatro(couro, casco, { pe: 1.35, x: .38, y: -.24, zf: .42, zt: -.98, gr: .17, abre: .04 });
    tora([0, .16, .46], [0, .86, .95], .38, couro, .27, {}, 12); anel(ferro, [0, .9, .98], .28, .07, [PI / 2 - .9, 0, 0]); oval(crina, [0, .9, .98], [.23, .1, .23], 9);
    chamas([0, .98, 1.02], 1.3, .46, 7); chamas([0, 1.04, .9], .9, .3, 3);
    for (let i = 0; i < 4; i++) pico([0, .46 - i * .02, .5 - i * .34], [0, .95 - i * .06, .24 - i * .42], .17, luz(i % 2 ? '#ffd43b' : '#ff6a2b', 1.7), { fx: [0, .04, 0, 0] });
    { const mv = rabo(1.3, 1.2); tora([0, .2, -1.34], [0, .12, -1.7], .13, couro, .09, { mv }, 6); for (const [x, y, z] of [[0, .72, -2.3], [.34, .38, -2.4], [-.34, .3, -2.34], [0, -.14, -2.3]]) pico([0, .12, -1.66], [x, y, z], .2, luz(x ? '#ffd43b' : '#ff6a2b', 1.8), { mv }); }
    return { coroa: [1.6, .95, .6], anda: 'quadru', vira: 1, pe: 1.35, semMarca: ['chama'] };
  },
  // Lobisomem: homem-lobo curvado, cabeça de lobo com focinho e orelhas, garras e a calça rasgada
  lobisomem(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, pernas, bracos, unhas, abre, rabo, branco, vinho, preto } = pecas(o, r, bravo), pelo = fosco(A.cor), escuro = fosco(B.cor), calca = fosco('#3b5f8a');
    pernas(calca, pelo, { pe: 1.45, x: .3, y: -.45, gr: .21, pezao: 1.15 });
    oval(pelo, [0, -.28, -.04], [.4, .36, .32], 11); oval(pelo, [0, .22, .02], [.6, .54, .44], 15); oval(fosco('#d9ccba'), [0, .1, .3], [.36, .4, .2], 9);
    for (const [x, y, z, a, b, c] of [[-.45, .55, -.2, -.95, .85, -.45], [.45, .55, -.2, .95, .85, -.45], [0, .6, -.35, 0, 1.05, -.8], [-.25, .2, -.4, -.45, .28, -.88], [.25, .2, -.4, .45, .28, -.88]]) pico([x, y, z], [a, b, c], .2, escuro, { seg: 4 });
    for (const [h, s] of bracos(pelo, pelo, { ox: .56, oy: .38, gr: .19, mx: 1.02, my: -.45, mz: .55, punho: 1.25 }).map((h, i) => [h, i ? 1 : -1])) unhas(h, s);
    // cabeça de lobo
    oval(pelo, [0, .98, .26], [.46, .42, .42], 14); tora([0, .9, .5], [0, .84, 1.14], .27, pelo, .16, {}, 9); oval(preto, [0, .9, 1.22], [.13, .11, .1], 8);
    oval(vinho, [0, .72, .82], [.18, .08, .3], 7); tora([0, .66, .48], [0, .56, 1.04], .2, escuro, .11, { mv: abre(.68, .5) }, 8);
    for (const s of [-1, 1]) { pico([s * .26, 1.26, .12], [s * .58, 1.86, -.02], .2, pelo, { seg: 4 }); pico([s * .28, 1.32, .2], [s * .52, 1.7, .08], .09, fosco('#ffb3a7'), { seg: 4 }); olho([s * .22, 1.12, .62], .14, s, '#ffe14d');
      for (const z of [.82, 1.02]) pico([s * .14, .76, z], [s * .15, .56, z + .03], .055, branco, { seg: 4 }); pico([s * .42, .86, .24], [s * .86, .7, .06], .17, escuro, { seg: 4 }); }
    { const mv = rabo(.3, 1.2); tora([0, -.3, -.34], [0, -.5, -.9], .14, pelo, .24, { mv }, 8); tora([0, -.5, -.9], [0, -.3, -1.5], .24, escuro, .05, { mv }, 8); }
    return { coroa: [1.9, .15, .6], anda: 'tardigrado', pe: 1.45 };
  },
  // Mapinguari: bicho-preguiça gigante e peludo, um olhão só na testa, a boca na barriga e garras enormes
  mapinguari(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos, unhas, branco, vinho, preto } = pecas(o, r, bravo), pelo = fosco(A.cor), escuro = fosco(B.cor), couro = fosco('#c89a6a');
    pernas(escuro, couro, { pe: 1.4, x: .46, y: -.55, gr: .3, pezao: 1.1 });
    oval(pelo, [0, .02, -.05], [.92, .9, .72], 20); oval(pelo, [0, -.5, 0], [.8, .5, .66], 14); oval(pelo, [0, .86, .1], [.58, .52, .52], 15);
    for (let i = 0; i < 22; i++) { const y = .9 - 1.7 * (i + .5) / 22, q = Math.sqrt(1 - y * y), a = i * 2.4; if (S(a) > .1) continue; pico([C(a) * q * .8, y * .8, S(a) * q * .6], [C(a) * q * 1.18, y * .9 - .24, S(a) * q * .98], .19, i % 2 ? pelo : escuro, { seg: 4 }); }
    for (const [h, s] of bracos(pelo, escuro, { ox: .8, oy: .34, gr: .24, mx: 1.36, my: -.62, mz: .48, punho: 1.15 }).map((h, i) => [h, i ? 1 : -1])) unhas(h, s, fosco('#efe3c4'), .5);
    // o olho único
    oval(couro, [0, .92, .46], [.4, .36, .22], 12); olho([0, .98, .56], .3, 0, '#ffffff'); tora([-.4, 1.34, .52], [.4, 1.34, .52], .1, escuro, .1, {}, 6);
    // a boca no meio da barriga
    oval(couro, [0, -.12, .6], [.56, .44, .14], 13); oval(vinho, [0, -.13, .7], [.44, .32, .08], 12);
    for (let i = -3; i <= 3; i++) { const x = i * .12, h = Math.sqrt(1 - (i / 4) ** 2) * .3; pico([x, -.13 + h, .76], [x, -.13 + h - .18, .8], .062, branco, { seg: 4 }); if (i % 3) pico([x, -.13 - h, .76], [x, -.13 - h + .16, .8], .055, branco, { seg: 4 }); }
    return { coroa: [1.46, .08, .72], anda: 'tardigrado', pe: 1.4 };
  },
  // Boitatá: a cobra de fogo, enrolada em S, pescoço erguido e chamas correndo pelo lombo
  boitata(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, serpe, abre, onda, chamas, branco, vinho } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), ventre = mat('#ffd43b', .5, 0, .5), brasa = i => luz(i % 2 ? '#ffd43b' : '#ff5a1f', 1.8);
    const em = serpe([[0, .8, .85], [0, .3, .56], [0, -.35, .46], [.45, -.66, .08], [.95, -.7, -.5], [.3, -.72, -1.05], [-.65, -.72, -1.35], [-.75, -.7, -2.1], [.05, -.62, -2.5], [.5, -.4, -2.85]], k => k < .5 ? .36 + S(k * PI) * .09 : .45 - (k - .5) * .74, pele, lombo, 20);
    for (let i = 0; i < 5; i++) { const p = em(i / 13); oval(ventre, [p[0], p[1], p[2] + .24], [.2, .17, .16], 6); }
    for (let i = 3; i < 19; i += 2) { const p = em(i / 19), h = i < 10 ? .42 : .46 - (i / 19 - .5) * .74; pico([p[0], p[1] + h * .7, p[2]], [p[0] + S(i) * .14, p[1] + h + (i % 4 === 1 ? .78 : .55), p[2] - .28], .17 + h * .14, brasa(i >> 1), { mv: onda }); }
    oval(pele, [0, 1.04, .98], [.52, .42, .55], 16); tora([0, 1.04, 1.2], [0, .98, 1.86], .36, pele, .22, {}, 10); oval(pele, [0, .98, 1.86], [.23, .18, .2], 8);
    oval(vinho, [0, .78, 1.46], [.3, .09, .42], 8); tora([0, .76, 1.02], [0, .52, 1.76], .27, ventre, .14, { mv: abre(.76, .98) }, 9);
    for (const s of [-1, 1]) { pico([s * .2, .86, 1.74], [s * .21, .54, 1.8], .07, branco, { seg: 5 }); tora([s * .04, .66, 1.7], [s * .22, .52, 2.34], .045, fosco('#c4101c'), .02, { mv: abre(.76, .98) }, 4); olho([s * .34, 1.32, 1.3], .19, s, '#aef2ff'); }
    chamas([0, 1.36, .78], 1.05, .5, 5);
    return { coroa: [1.62, 1.14, .64], anda: 'serpente', vira: 1.05, pe: 1.12, semMarca: ['chama'] };
  },
  // Fogo-fátuo (miúdo): só a chama azulada solta no ar, em labaredas, com dois olhos escuros e faíscas em volta
  fogofatuo(o, r, A, B, bravo) {
    const { oval, tora, bate, preto } = pecas(o, r, bravo), fora = luz('#1fc79a', 1.1), meio = luz('#62f0c8', 1.3), dentro = luz('#dcfff6', 1.5);
    oval(fora, [0, -.24, -.04], [.82, .64, .74], 15);
    const lingua = (pts, raios, m, fase) => { const mv = bate(pts[0], pts[pts.length - 1], fase, 1.1); for (let i = 0; i < pts.length - 1; i++) tora(pts[i], pts[i + 1], raios[i], m, raios[i + 1], { mv }, 9); };
    lingua([[0, -.05, -.05], [-.22, .68, -.14], [.14, 1.28, -.24], [-.04, 1.98, -.36]], [.7, .36, .2, .01], fora, 0);
    for (const s of [-1, 1]) lingua([[s * .45, -.24, -.05], [s * .8, .34, -.12], [s * .62, .86, -.2], [s * .84, 1.34, -.28]], [.36, .2, .1, .01], fora, s * 2);
    lingua([[0, -.2, .26], [.1, .34, .26], [-.1, .86, .12]], [.46, .24, .01], meio, 1);
    oval(dentro, [0, -.34, .5], [.5, .42, .34], 11); for (const s of [-1, 1]) oval(preto, [s * .23, -.14, .88], [.14, .21, .09], 8); oval(preto, [0, -.52, .82], [.12, .09, .07], 6);
    for (const [x, y, z] of [[-1.15, -.3, .2], [1.2, -.05, -.3], [.62, 1.62, .1], [-.66, 1.2, .1]]) oval(dentro, [x, y, z], [.1, .14, .1], 5, { fx: [0, 0, 1.3, 0] });
    return { coroa: [1.9, -.2, .6], anda: 'flagelo', vira: .6, pe: 1.2 };
  },
});
// ---------- mundo 5, Areias do Egito: faixas, escaravelho com a bola, escorpião, gato, esfinge deitada no leão e o chacal ----------
Object.assign(PROPRIO, {
  // Múmia: gente enfaixada, braços esticados para a frente, olhos acesos na fresta e tiras soltas
  mumia(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, gesto, mao, rabo, preto } = pecas(o, r, bravo), pano = fosco(A.cor), velho = fosco('#b3a272'), sombra = mat('#1c1409', .8);
    pernas(pano, velho, { pe: 1.45, x: .27, y: -.45, gr: .2 });
    for (const [y, q] of [[-.62, .17], [-.95, .16]]) for (const s of [-1, 1]) anel(velho, [s * .33, y, .09], q, .04, [PI / 2, s * .25, 0], {}, 10);
    oval(pano, [0, -.14, 0], [.46, .62, .38], 13); for (const [y, q, t] of [[.18, .45, .2], [-.1, .47, -.22], [-.38, .42, .18]]) anel(velho, [0, y, 0], q, .05, [PI / 2, t, 0], {}, 18);
    oval(pano, [0, .86, .05], [.5, .54, .48], 15); anel(velho, [0, 1.16, .04], .4, .05, [PI / 2 - .2, .18, 0]); anel(velho, [0, .6, .06], .42, .05, [PI / 2 + .18, -.14, 0]);
    oval(sombra, [0, .93, .42], [.38, .14, .14], 11); for (const s of [-1, 1]) olho([s * .18, .94, .5], .12, s, '#b8ff5a');
    for (const s of [-1, 1]) { const a = [s * .46, .28, .05], c = [s * .56, .14, .7], d = [s * .5, .2, 1.36], mv = gesto(a, d, s); tora(a, c, .18, pano, .15, { mv }); tora(c, d, .15, pano, .12, { mv }); oval(pano, d, [.19, .16, .22], 8, { mv: mao(s) }); anel(velho, c, .17, .04, [0, 0, 0], { mv }, 10);
      tora([s * .54, .12, .82], [s * .62, -.62, .72], .05, velho, .035, { mv: mao(s) }, 4); }
    { const mv = rabo(.3, 1.5); tora([.16, .34, -.36], [.36, .24, -1], .09, velho, .07, { mv }, 5); tora([.36, .24, -1], [.14, -.04, -1.62], .07, pano, .04, { mv }, 5); }
    return { coroa: [1.6, 0, .65], anda: 'tardigrado', pe: 1.45 };
  },
  // Escaravelho: besouro sagrado verde-azulado com gola de ouro e a bola de barro na frente
  escaravelho(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, perninhas, antenas } = pecas(o, r, bravo), casca = mat(A.cor, .2, .5, .2), lombo = fosco(B.cor), ouro = mat('#ffc83a', .28, .75, .25), barro = fosco('#9a7340'), torrao = fosco('#6b4d26');
    oval(casca, [0, .02, -.66], [.85, .62, .9], 19); tora([0, .6, -.2], [0, .44, -1.45], .045, ouro, .03, {}, 5); for (const s of [-1, 1]) tora([s * .5, .46, -.14], [s * .68, .24, -1.2], .03, lombo, .02, {}, 4);
    oval(casca, [0, -.02, .16], [.66, .44, .38], 13); anel(ouro, [0, -.02, -.12], .68, .055, [0, 0, 0], {}, 18); oval(ouro, [0, .44, .16], [.17, .07, .17], 8);
    oval(lombo, [0, -.06, .58], [.38, .28, .28], 11); for (let i = -2; i <= 2; i++) pico([i * .14, .04, .74], [i * .23, .18, 1.04 - Math.abs(i) * .06], .07, ouro, { seg: 4 }); for (const s of [-1, 1]) olho([s * .28, .18, .74], .14, s);
    oval(barro, [0, -.42, 1.5], [.66, .66, .66], 14); for (const [x, y, z, q] of [[-.3, .06, 1.8, .14], [.42, -.2, 1.78, .11], [.06, -.5, 2.1, .12], [.3, .14, 1.42, .1]]) oval(torrao, [x, y, z], [q, q, q], 5);
    perninhas(lombo, [.22, -.2, -.55], { pe: 1.08, x: .42, abre: 1.26, gr: .1, alto: .2 });
    antenas(lombo, [.2, .1, .8], [.66, .5, 1], .035, .08);
    return { coroa: [.95, .05, .7], anda: 'quadru', vira: .95, pe: 1.08 };
  },
  // Escorpião: corpo baixo em gomos, duas pinças abertas, oito patas e o rabo curvado por cima com o ferrão
  escorpiao(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, anda, gesto, mao, bate } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), veneno = mat('#b6ff3c', .3, 0, .8);
    oval(pele, [0, -.26, .42], [.56, .32, .5], 14); [[-.06, .54], [-.46, .48], [-.82, .38]].forEach(([z, q], i) => oval(i % 2 ? pele : fosco('#c9a13c'), [0, -.28, z], [q, .28, .3], 12));
    const t = [[0, -.22, -1.02], [0, .06, -1.56], [0, .66, -1.78], [0, 1.28, -1.6], [0, 1.66, -1.1], [0, 1.72, -.56]], mv = (x, y, z) => [2, lim((y / r + .2) / 2), 1.3, K40(r) * .4];
    for (let i = 0; i < 5; i++) { tora(t[i], t[i + 1], .2 - i * .012, i % 2 ? lombo : pele, .185 - i * .012, { mv }, 9); oval(pele, t[i + 1], [.22 - i * .014, .22 - i * .014, .22 - i * .014], 8, { mv }); }
    oval(lombo, [0, 1.66, -.36], [.24, .24, .3], 10, { mv }); pico([0, 1.64, -.18], [0, 1.12, .24], .13, veneno, { mv });
    for (const s of [-1, 1]) {
      olho([s * .22, -.04, .8], .14, s);
      const a = [s * .42, -.26, .66], c = [s * 1.14, -.14, .86], d = [s * .92, -.14, 1.46], g = gesto(a, d, s), m = { mv: mao(s) };
      tora(a, c, .15, lombo, .13, { mv: g }, 7); tora(c, d, .13, lombo, .15, { mv: g }, 7); oval(pele, d, [.34, .24, .4], 11, m); pico([d[0] + s * .14, d[1], d[2] + .22], [d[0] - s * .02, d[1], d[2] + .92], .15, pele, m); pico([d[0] - s * .18, d[1], d[2] + .2], [d[0] - s * .08, d[1], d[2] + .84], .11, lombo, m);
      [[.34, .66], [.04, .2], [-.3, -.36], [-.64, -.96]].forEach(([z, zt], i) => { const a2 = [s * .4, -.32, z], j = [s * 1.12, .06, (z + zt) / 2], u = [s * 1.46, -.98, zt], mv2 = anda(a2, u, (i + (s > 0 ? 1 : 0)) % 2 * PI); tora(a2, j, .09, pele, .075, { mv: mv2 }, 6); tora(j, u, .075, lombo, .035, { mv: mv2 }, 6); });
    }
    return { coroa: [1, .5, .7], anda: 'quadru', vira: .95, pe: 1.02 };
  },
  // Gato sagrado: gato esguio de quatro patas, orelhas grandes, rabo em pé, colar e brinco de ouro
  gato(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, quatro, rabo, preto } = pecas(o, r, bravo), pelo = fosco(A.cor), risca = fosco(B.cor), ouro = mat('#ffc83a', .28, .75, .25), azul = fosco('#27549c'), claro = fosco('#f4e2bc');
    oval(pelo, [0, -.05, -.34], [.42, .44, .82], 15); oval(pelo, [0, 0, .24], [.42, .5, .44], 13);
    for (const [z, y] of [[-.1, .36], [-.46, .37], [-.82, .3]]) tora([-.3, y - .08, z], [.3, y - .08, z], .07, risca, .07, {}, 5);
    quatro(pelo, claro, { pe: 1.25, x: .27, y: -.22, zf: .34, zt: -.86, gr: .14, abre: .03 });
    tora([0, .18, .42], [0, .72, .72], .26, pelo, .22, {}, 10); anel(ouro, [0, .48, .6], .31, .08, [PI / 2 - .55, 0, 0]); anel(azul, [0, .34, .54], .35, .06, [PI / 2 - .55, 0, 0]);
    oval(pelo, [0, 1, .84], [.5, .44, .44], 15); oval(claro, [0, .84, 1.22], [.26, .18, .18], 10); oval(preto, [0, .92, 1.39], [.08, .06, .05], 6);
    for (const s of [-1, 1]) { pico([s * .27, 1.28, .82], [s * .54, 1.98, .7], .22, pelo, { seg: 4 }); pico([s * .29, 1.34, .9], [s * .49, 1.82, .8], .1, fosco('#ffb3a7'), { seg: 4 }); olho([s * .22, 1.08, 1.2], .16, s, '#d8ff5a'); for (const d of [-.06, .08]) tora([s * .18, .84 + d * .2, 1.34], [s * .76, .86 + d, 1.18], .012, preto, .008, {}, 4); }
    anel(ouro, [.56, 1.66, .74], .12, .035, [0, PI / 2, 0], {}, 9);
    { const p = [[0, .08, -1.08], [0, .34, -1.52], [0, .86, -1.68], [0, 1.36, -1.52], [.16, 1.56, -1.24]], mv = rabo(1.05, .7); for (let i = 0; i < 4; i++) tora(p[i], p[i + 1], .13 - i * .012, i === 3 ? risca : pelo, .118 - i * .012, { mv }, 8); }
    return { coroa: [1.95, .7, .6], anda: 'quadru', vira: .95, pe: 1.25 };
  },
  // Esfinge: leão deitado de pé nas quatro patas, cabeça de gente com o toucado listrado e asas
  esfinge(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, anel, quatro, rabo, bate, cara, caixa } = pecas(o, r, bravo), pelo = fosco(A.cor), juba = fosco(B.cor), rosto = fosco('#e8b98a'), ouro = mat('#ffc83a', .3, .7, .22), azul = fosco('#27549c'), pena = fosco('#f3d98a');
    oval(pelo, [0, -.16, -.46], [.66, .58, 1.04], 18); oval(pelo, [0, -.02, .34], [.66, .66, .52], 15); quatro(pelo, ouro, { pe: 1.22, x: .5, y: -.4, zf: .5, zt: -1.14, gr: .2, abre: .08 });
    // o toucado: caixa listrada atrás da cabeça e as duas abas caindo no peito
    oval(ouro, [0, 1.2, .3], [.72, .62, .4], 16); for (const [y, q] of [[1.6, .48], [1.4, .65], [1.16, .72]]) anel(azul, [0, y, .3], q, .06, [PI / 2, 0, 0], { esc: [1, .6, 1] }, 18);
    for (const s of [-1, 1]) { caixa(ouro, [s * .66, .56, .68], [.34, .8, .2], { rot: [0, 0, s * .2] }, .06); for (const y of [.28, .54, .8]) caixa(azul, [s * .66 + s * (.56 - y) * .2, y, .79], [.36, .09, .06], { rot: [0, 0, s * .2] }, .02); }
    oval(rosto, [0, 1.02, .82], [.52, .56, .4], 15); cara([0, 1.02, .77], .55, bravo ? 'dentes' : 'linha', '#ffe14d', .24); tora([0, .56, 1.04], [0, .2, 1.12], .1, azul, .07, {}, 6); oval(juba, [0, 1.66, .84], [.08, .2, .08], 6);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = [s * .42, .34 - i * .08, -.1 - i * .12], b = [s * (1.86 - i * .24), 1.12 - i * .34, -.68 - i * .22]; folha(a, b, .22 - i * .015, .05, i % 2 ? ouro : pena, { mv: bate(a, b, s, .7) }); }
    { const mv = rabo(1.4, .9); tora([0, -.2, -1.46], [0, -.4, -1.92], .12, pelo, .09, { mv }, 7); tora([0, -.4, -1.92], [0, .12, -2.26], .09, pelo, .07, { mv }, 7); oval(juba, [0, .2, -2.3], [.2, .24, .2], 8, { mv }); }
    return { coroa: [1.88, .1, .66], anda: 'quadru', vira: 1, pe: 1.22 };
  },
  // Anúbis: homem de cabeça de chacal preto, focinho comprido, orelhas em pé, gola e saiote de ouro e o cajado
  anubis(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos, haste, mao, caixa } = pecas(o, r, bravo), negro = fosco('#2b2f3d'), ouro = mat('#ffc83a', .28, .75, .25), azul = fosco('#27549c'), linho = fosco('#efe6cc');
    pernas(negro, ouro, { pe: 1.55, x: .28, y: -.5, gr: .18 });
    o.torno([[0, -.28], [.46, -.3], [.56, -.62], [.62, -.9], [0, -.86]].map(([x, y]) => [x * r, y * r]), linho, {}, 14); caixa(azul, [0, -.62, .56], [.24, .68, .08], {}, .03); anel(ouro, [0, -.3, 0], .46, .08);
    oval(negro, [0, .1, 0], [.5, .56, .34], 13); oval(ouro, [0, .42, .06], [.66, .24, .44], 14); anel(azul, [0, .46, .06], .46, .07, [PI / 2 + .22, 0, 0]);
    const [e, d] = bracos(negro, negro, { ox: .62, oy: .32, gr: .15, mx: 1.02, my: -.24, mz: .48, punho: 1.3 }); for (const [h, s] of [[e, -1], [d, 1]]) anel(ouro, h, .2, .05, [PI / 2 - .6, 0, 0], { mv: mao(s) }, 10);
    haste(d, 1, -.95, 1.55, ouro, .07); o.toro(r * .22, r * .065, ouro, { pos: [d[0] * r, (d[1] + 1.78) * r, d[2] * r], mv: mao(1) }, 12); oval(luz('#63ffd0', 2), [d[0], d[1] + 1.78, d[2]], [.1, .1, .1], 6, { mv: mao(1) });
    tora([0, .56, 0], [0, .94, .06], .2, negro, .2, {}, 9); oval(negro, [0, 1.14, .1], [.4, .38, .4], 14); tora([0, 1.1, .34], [0, .92, 1.1], .22, negro, .1, {}, 9); oval(mat('#0b0c10', .2), [0, .92, 1.13], [.11, .1, .1], 7);
    for (const s of [-1, 1]) { pico([s * .24, 1.34, .04], [s * .44, 2.28, -.12], .2, negro, { seg: 4 }); pico([s * .25, 1.42, .14], [s * .4, 2.02, .02], .09, ouro, { seg: 4 }); olho([s * .22, 1.24, .44], .13, s, '#ffd43b'); caixa(azul, [s * .42, .86, -.02], [.22, .72, .3], { rot: [0, 0, s * .12] }, .06); anel(ouro, [s * .43, .7, -.02], .15, .035, [PI / 2, 0, 0], {}, 8); }
    return { coroa: [2.05, -.1, .62], anda: 'dupla', pe: 1.55 };
  },
  // Praga de gafanhotos (miúdo): gafanhotinho cor de palha, pernas de trás dobradas acima das costas
  gafanhotinho(o, r, A, B, bravo) {
    const { oval, tora, folha, olho, anda, antenas, rabo } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), asa = mat('#f2e3b0', .25, 0, .35);
    oval(pele, [0, .02, -.18], [.4, .4, .9], 11); oval(pele, [0, .24, .72], [.4, .46, .4], 11);
    for (const s of [-1, 1]) {
      const q = [s * .3, -.1, -.3], j = [s * .92, 1.02, -1.1], t = [s * .94, -1.08, -.68], mv = anda(q, t, s > 0 ? 0 : PI);
      tora(q, j, .18, pele, .09, { mv }, 7); tora(j, t, .085, lombo, .06, { mv }, 6);
      for (const [z, ff] of [[.42, PI], [.12, 0]]) { const a = [s * .22, -.2, z], d = [s * .98, -1.08, z + .38], m = anda(a, d, ff + (s > 0 ? 0 : PI)); tora(a, [s * .78, -.08, z + .2], .075, lombo, .06, { mv: m }, 5); tora([s * .78, -.08, z + .2], d, .06, lombo, .045, { mv: m }, 5); }
      olho([s * .28, .42, .98], .18, s);
      folha([s * .12, .38, .14], [s * .4, .36, -1.64], .22, .04, asa, { mv: rabo(.2, 1.6) }, 7);
    }
    antenas(lombo, [.16, .64, .88], [.66, 1.36, .4], .035, .07);
    return { coroa: [1.2, .7, .7], anda: 'quadru', vira: .95, pe: 1.12 };
  },
});
// ---------- mundo 6, Inverno Nórdico: lobos de quatro patas, guerreiro, gigante de gelo, corvo e o iéti ----------
Object.assign(PROPRIO, {
  // Lobo da neve: branco, quatro patas, focinho comprido, orelhas em pé e rabo cheio
  lobo(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, quatro, rabo, abre, branco, vinho, preto } = pecas(o, r, bravo), pelo = fosco(A.cor), sombra = fosco(B.cor), neve = fosco('#ffffff');
    oval(pelo, [0, -.02, -.4], [.46, .48, .82], 15); oval(neve, [0, -.02, .24], [.54, .56, .48], 14); oval(sombra, [0, .24, -.45], [.3, .3, .7], 9);
    quatro(pelo, sombra, { pe: 1.25, x: .3, y: -.22, zf: .34, zt: -.88, gr: .17, abre: .04 });
    tora([0, .18, .42], [0, .6, .76], .34, neve, .28, {}, 10); oval(pelo, [0, .8, .9], [.46, .42, .42], 14);
    tora([0, .74, 1.1], [0, .66, 1.78], .25, neve, .13, {}, 9); oval(preto, [0, .74, 1.86], [.12, .1, .09], 7); oval(vinho, [0, .56, 1.45], [.15, .06, .3], 7); tora([0, .52, 1.08], [0, .4, 1.68], .17, pelo, .09, { mv: abre(.55, 1.08) }, 8);
    for (const s of [-1, 1]) { pico([s * .26, 1.08, .82], [s * .5, 1.7, .7], .2, pelo, { seg: 4 }); pico([s * .27, 1.14, .9], [s * .45, 1.54, .8], .09, sombra, { seg: 4 }); olho([s * .23, .92, 1.22], .14, s, '#8fe8ff'); pico([s * .1, .58, 1.55], [s * .11, .4, 1.58], .045, branco, { seg: 4 }); pico([s * .38, .74, .84], [s * .72, .52, .6], .16, neve, { seg: 4 }); }
    { const mv = rabo(1.1, 1.3); tora([0, .06, -1.12], [0, .16, -1.7], .16, pelo, .3, { mv }, 9); tora([0, .16, -1.7], [0, .5, -2.3], .3, neve, .04, { mv }, 9); }
    return { coroa: [1.55, .8, .6], anda: 'quadru', vira: 1.05, pe: 1.25 };
  },
  // Guerreiro congelado: viking azulado, elmo de chifres, barba de gelo, machado e escudo redondo
  draugr(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos, haste, escudo, mao, preto } = pecas(o, r, bravo), pele = fosco(A.cor), ferro = mat('#7d8ea0', .3, .8, .12), couro = fosco(B.cor), gelo = mat('#e2f6ff', .1, .1, .6), madeira = fosco('#8a5a32');
    pernas(couro, ferro, { pe: 1.5, x: .3, y: -.45, gr: .2 });
    oval(couro, [0, -.02, 0], [.56, .66, .42], 13); oval(ferro, [0, .24, .06], [.6, .4, .44], 13); anel(M.ouro, [0, -.34, 0], .5, .07);
    const [e, d] = bracos(pele, couro, { ox: .64, oy: .3, gr: .18, mx: 1.04, my: -.22, mz: .5 });
    for (const s of [-1, 1]) oval(ferro, [s * .62, .42, .02], [.27, .2, .3], 9);
    haste(d, 1, -.6, 1.35, madeira); for (const s of [-1, 1]) pico([d[0] + s * .1, d[1] + 1.05, d[2]], [d[0] + s * .68, d[1] + 1.12, d[2]], .42, gelo, { seg: 4, mv: mao(1) });
    escudo([e[0] - .06, e[1], e[2]], -1, fosco('#9c3b2e'), ferro);
    oval(pele, [0, .9, .08], [.44, .46, .42], 14); oval(ferro, [0, 1.16, .02], [.52, .34, .5], 14); anel(M.ouro, [0, 1.06, .04], .5, .06, [PI / 2 - .12, 0, 0]); tora([0, 1.16, .5], [0, .86, .54], .055, ferro, .045, {}, 5);
    for (const s of [-1, 1]) { tora([s * .46, 1.18, 0], [s * .9, 1.36, 0], .13, fosco(OSSO), .09, {}, 7); pico([s * .9, 1.36, 0], [s * 1.02, 1.94, .06], .1, fosco(OSSO)); olho([s * .18, .92, .46], .12, s, '#7ff6ff'); }
    for (const [x, h] of [[-.3, .34], [-.15, .52], [0, .62], [.15, .52], [.3, .34]]) pico([x, .7, .4 - Math.abs(x) * .3], [x * 1.1, .7 - h, .56 - Math.abs(x) * .4], .12, gelo, { seg: 4 });
    return { coroa: [1.75, 0, .62], anda: 'tardigrado', pe: 1.5 };
  },
  // Gigante de gelo: corpo de blocos de gelo, ombros enormes, punhos que arrastam e cristais nas costas
  gigante(o, r, A, B, bravo) {
    const { oval, tora, pico, caixa, olho, anda, gesto, mao } = pecas(o, r, bravo), gelo = mat(A.cor, .15, .15, .25), fundo = fosco(B.cor), cristal = mat('#e8fbff', .08, .1, .7);
    for (const s of [-1, 1]) { const mv = anda([s * .34, -.45, 0], [s * .46, -1.4, 0], s > 0 ? 0 : PI); caixa(fundo, [s * .4, -.82, 0], [.4, .66, .42], { mv }, .08); caixa(gelo, [s * .46, -1.27, .1], [.54, .34, .68], { mv }, .08); }
    caixa(fundo, [0, -.38, 0], [.86, .4, .6], {}, .1); caixa(gelo, [0, .22, 0], [1.42, .9, .8], { rot: [.08, 0, 0] }, .22);
    caixa(gelo, [0, .92, .24], [.66, .6, .58], {}, .16); caixa(fundo, [0, 1.02, .52], [.62, .12, .12], {}, .03); for (const s of [-1, 1]) olho([s * .16, .9, .52], .12, s, '#7ff6ff'); caixa(fundo, [0, .7, .54], [.34, .07, .06], {}, .02);
    for (const [x, h, z] of [[-.22, .42, .2], [0, .6, .1], [.22, .42, .2]]) pico([x, 1.14, z], [x * 1.5, 1.14 + h, z - .08], .15, cristal, { seg: 4 });
    for (const s of [-1, 1]) {
      const a = [s * .82, .48, 0], c = [s * 1.14, -.08, .14], d = [s * 1.18, -.66, .42], mv = gesto(a, d, s), m = { mv: mao(s) };
      caixa(gelo, [s * .9, .54, 0], [.58, .46, .66], { rot: [0, 0, -s * .3] }, .12); tora(a, c, .24, fundo, .2, { mv }, 7); tora(c, d, .2, gelo, .24, { mv }, 7); caixa(gelo, d, [.56, .52, .58], m, .12);
      pico([s * .92, .68, -.06], [s * 1.3, 1.54, -.2], .22, cristal, { seg: 4 }); pico([s * .7, .66, -.24], [s * .74, 1.3, -.5], .18, cristal, { seg: 4 }); pico([s * .3, .42, -.36], [s * .48, .98, -.92], .2, cristal, { seg: 4 });
    }
    return { coroa: [1.8, .2, .65], anda: 'tardigrado', pe: 1.45 };
  },
  // Corvo: ave preta, bico forte, asas fechadas que abrem, leque de rabo e duas pernas finas
  corvo(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, anda, bate, rabo } = pecas(o, r, bravo), pena = fosco('#262b3b'), lustro = mat('#3b4a7a', .25, .35, .2), bico = mat('#3a3f4a', .3, .2, .1), pata = fosco('#8a7a5a');
    oval(pena, [0, -.02, -.18], [.5, .54, .76], 14); oval(lustro, [0, .1, .24], [.42, .46, .4], 11); oval(pena, [0, .7, .56], [.42, .4, .42], 14);
    tora([0, .72, .9], [0, .62, 1.56], .2, bico, .05, {}, 8); tora([0, .56, .9], [0, .52, 1.3], .11, bico, .04, {}, 6);
    for (const [x, y] of [[-.14, .2], [0, .3], [.14, .2]]) pico([x, .98, .46], [x * 2, .98 + y, .1], .1, pena, { seg: 4 });
    for (const s of [-1, 1]) { olho([s * .26, .82, .86], .14, s, '#ff5a3c');
      const a = [s * .42, .18, .12]; for (let i = 0; i < 4; i++) { const b = [s * (1.55 - i * .2), .5 - i * .2, -.66 - i * .34]; folha(a, b, .26 - i * .025, .06, i % 2 ? lustro : pena, { mv: bate(a, b, s, .9) }); }
      const q = [s * .2, -.4, 0], t = [s * .3, -1.14, .08], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, t, .07, pata, .055, { mv }, 6); for (const [dx, dz] of [[-.2, .28], [0, .38], [.2, .28], [0, -.22]]) tora(t, [t[0] + dx, -1.19, t[2] + dz], .045, pata, .02, { mv }, 4); }
    { const mv = rabo(.8, 1.1); for (const x of [-.34, 0, .34]) folha([x * .2, -.05, -.8], [x, -.04, -1.86], .2, .05, pena, { mv }); }
    return { coroa: [1.35, .5, .65], anda: 'flagelo', vira: 1.05, pe: 1.2 };
  },
  // Iéti: macaco branco e grande, braços compridos, cara azul, chifrinhos e boca cheia de dente
  ieti(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, pernas, bracos, unhas, cara, chamas } = pecas(o, r, bravo), pelo = fosco(A.cor), sombra = fosco('#cddbea'), couro = fosco('#6f9bc4'), chifre = fosco('#8c7f6a');
    pernas(sombra, couro, { pe: 1.42, x: .42, y: -.5, gr: .29, pezao: 1.15 });
    oval(pelo, [0, .1, -.05], [.86, .82, .66], 18); oval(sombra, [0, -.42, 0], [.66, .46, .54], 12); oval(couro, [0, .02, .5], [.46, .44, .18], 11);
    for (let i = 0; i < 20; i++) { const y = .95 - 1.6 * (i + .5) / 20, q = Math.sqrt(1 - y * y), a = i * 2.4; if (S(a) > .2) continue; pico([C(a) * q * .76, y * .74 + .1, S(a) * q * .56], [C(a) * q * 1.12, y * .84 - .14, S(a) * q * .92], .17, i % 3 ? pelo : sombra, { seg: 4 }); }
    for (const [h, s] of bracos(pelo, couro, { ox: .76, oy: .4, gr: .25, mx: 1.34, my: -.6, mz: .48, punho: 1.2 }).map((h, i) => [h, i ? 1 : -1])) unhas(h, s, fosco('#e9eef5'), .26);
    oval(pelo, [0, .98, .14], [.54, .54, .5], 15); oval(couro, [0, .92, .48], [.4, .4, .24], 13); cara([0, .96, .34], .46, 'presas', '#e8fbff', .25);
    for (const s of [-1, 1]) { tora([s * .46, 1.26, .08], [s * .82, 1.5, .08], .13, chifre, .09, {}, 7); pico([s * .82, 1.5, .08], [s * .78, 1.98, .16], .1, chifre); }
    return { coroa: [1.62, .1, .62], anda: 'tardigrado', pe: 1.42 };
  },
  // Fenrir: o lobo gigante escuro, juba eriçada, bocarra aberta, olhos vermelhos e a corrente arrebentada
  fenrir(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, quatro, rabo, abre, branco, vinho, preto } = pecas(o, r, bravo), pelo = fosco(A.cor), breu = fosco(B.cor), claro = fosco('#9aabc0'), ferro = mat('#c4ccd6', .28, .85, .1);
    oval(pelo, [0, -.04, -.6], [.5, .52, .84], 15); oval(pelo, [0, .14, .16], [.76, .76, .62], 17); oval(claro, [0, -.16, .46], [.5, .5, .42], 11);
    quatro(pelo, ferro, { pe: 1.3, x: .46, y: -.2, zf: .34, zt: -1.06, gr: .23, abre: .08 });
    for (let i = 0; i < 9; i++) { const a = -.3 + i * (PI + .6) / 8; pico([C(a) * .62, .18 + S(a) * .6, .12], [C(a) * 1.12, .22 + S(a) * 1.14, -.42], .2, breu, { seg: 4 }); }
    oval(pelo, [0, .66, .98], [.56, .48, .48], 15); tora([0, .64, 1.2], [0, .6, 2.02], .31, pelo, .17, {}, 10); oval(preto, [0, .68, 2.1], [.15, .12, .11], 8);
    oval(vinho, [0, .36, 1.56], [.23, .1, .44], 9); tora([0, .26, 1.08], [0, -.06, 1.9], .24, breu, .11, { mv: abre(.4, 1.08) }, 9);
    for (const s of [-1, 1]) { pico([s * .3, 1, .86], [s * .66, 1.74, .64], .23, breu, { seg: 4 }); pico([s * .32, 1.06, .96], [s * .58, 1.52, .78], .1, claro, { seg: 4 }); olho([s * .28, .86, 1.36], .15, s, '#ff3b30');
      for (const z of [1.6, 1.86]) pico([s * .17, .46, z], [s * .18, .16, z + .03], .065, branco, { seg: 4 }); pico([s * .14, .1 - .06, 1.72], [s * .15, .34, 1.76], .055, branco, { seg: 4, mv: abre(.4, 1.08) }); }
    anel(ferro, [0, .26, .74], .56, .085, [PI / 2 - .7, 0, 0], {}, 18); for (let i = 0; i < 4; i++) anel(ferro, [.2 + i * .03, -.3 - i * .2, 1.12 + i * .02], .12, .038, i % 2 ? [0, 0, 0] : [0, PI / 2, 0], {}, 9);
    { const mv = rabo(1.3, 1.3); tora([0, .06, -1.34], [0, .24, -1.92], .18, pelo, .32, { mv }, 9); tora([0, .24, -1.92], [0, .72, -2.46], .32, breu, .04, { mv }, 9); }
    return { coroa: [1.52, .86, .7], anda: 'quadru', vira: 1.05, pe: 1.3 };
  },
  // Caco de gelo (miúdo): um estilhaço pontudo voando, com um olhinho bravo
  caco(o, r, A, B, bravo) {
    const { pico, olho, oval } = pecas(o, r, bravo), gelo = mat(A.cor, .08, .1, .45), fundo = mat(B.cor, .15, .1, .35), mv = { fx: [0, 0, .5, 0] };
    for (const [a, c, q, m] of [[[0, 0, 0], [0, 1.7, -.25], .52, gelo], [[0, 0, 0], [.1, -1.15, .05], .46, fundo], [[0, 0, 0], [1.35, .32, -.15], .38, gelo], [[0, 0, 0], [-1.3, -.12, -.1], .36, fundo], [[0, 0, 0], [-.74, .98, -.5], .3, fundo], [[0, 0, 0], [.82, -.66, -.5], .26, gelo], [[0, 0, 0], [0, .1, -1.35], .36, gelo]]) pico(a, c, q, m, { seg: 4, ...mv });
    oval(gelo, [0, 0, .1], [.56, .56, .46], 8, mv); olho([0, .08, .52], .3, 0, '#e8fbff');
    return { coroa: [1.9, -.2, .6], anda: 'flagelo', vira: .6, pe: 1.35 };
  },
});
// ---------- mundo 7, Labirinto Grego: cada criatura do mito com o corpo do mito ----------
Object.assign(PROPRIO, {
  // Sátiro: tronco de gente, pernas de bode com casco, chifres, barbicha e a flauta de canos
  satiro(o, r, A, B, bravo) {
    const { oval, tora, pico, caixa, anda, bracos, cara, mao, rabo } = pecas(o, r, bravo), pele = fosco('#d9a274'), pelo = fosco(B.cor), couro = fosco(A.cor), casco = fosco('#241a12'), cana = fosco('#e2b84a'), chifre = fosco(OSSO);
    for (const s of [-1, 1]) { const q = [s * .26, -.36, -.02], j = [s * .34, -.72, .38], h = [s * .36, -1.02, -.2], t = [s * .36, -1.36, .06], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, j, .25, pelo, .17, { mv }); tora(j, h, .17, pelo, .11, { mv }); tora(h, t, .11, pelo, .09, { mv }); oval(casco, [s * .36, -1.39, .14], [.16, .11, .22], 8, { mv }); }
    oval(pelo, [0, -.36, -.02], [.44, .34, .36], 12); oval(pele, [0, .1, 0], [.44, .5, .32], 13);
    const [e, d] = bracos(pele, pele, { gr: .14, ox: .48, mx: .5, my: .2, mz: .78 });
    for (let i = 0; i < 5; i++) { const x = -.34 + i * .17; tora([x, .46, .92], [x, -.02 + i * .07, .92], .085, cana, .085, {}, 7); } caixa(couro, [0, .28, .98], [.84, .09, .06], {}, .03);
    oval(pele, [0, .92, .06], [.46, .46, .42], 14); oval(pelo, [0, 1.18, -.06], [.5, .3, .46], 12); cara([0, .92, .1], .44, 'linha', '#ffe14d', .24); pico([0, .6, .42], [0, .14, .6], .14, pelo, { seg: 5 });
    for (const s of [-1, 1]) { pico([s * .42, .96, 0], [s * .9, 1.12, -.1], .13, pele, { seg: 4 }); const p = [[s * .24, 1.3, .08], [s * .4, 1.78, -.04], [s * .68, 1.9, -.42], [s * .86, 1.6, -.6]]; for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .14 - i * .032, chifre, .11 - i * .032, {}, 7); }
    pico([0, -.3, -.34], [0, -.02, -.72], .14, pelo, { mv: rabo(.3, .5) });
    return { coroa: [1.6, 0, .6], anda: 'dupla', pe: 1.46 };
  },
  // Harpia: mulher-ave, asas no lugar dos braços, cabelo solto, rabo de penas e garras de rapina
  harpia(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, anda, bate, rabo, cara } = pecas(o, r, bravo), pena = fosco(A.cor), escura = fosco(B.cor), rosto = fosco('#f2c9a8'), pata = fosco('#e0a52e'), cabelo = fosco('#5a2350');
    oval(pena, [0, -.1, -.04], [.46, .6, .44], 14); oval(escura, [0, .2, .18], [.34, .28, .26], 9);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) { const a = [s * .34, .24 - i * .06, -.1], b = [s * (2 - i * .2), 1.02 - i * .36, -.34 - i * .14]; folha(a, b, .25 - i * .014, .06, i % 2 ? escura : pena, { mv: bate(a, b, s, 1) }); }
      tora([s * .3, .3, -.06], [s * 1.3, .86, -.22], .12, pena, .07, { mv: bate([s * .34, .24, -.1], [s * 2, 1.02, -.34], s, 1) }, 6);
      const q = [s * .24, -.5, 0], t = [s * .34, -1.2, .1], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, [s * .3, -.84, .02], .19, pena, .12, { mv }); tora([s * .3, -.84, .02], t, .09, pata, .08, { mv }, 7); for (const [dx, dz] of [[-.2, .3], [0, .42], [.2, .3], [0, -.24]]) { const p = [t[0] + dx, -1.27, t[2] + dz]; tora(t, p, .07, pata, .045, { mv }, 5); pico(p, [p[0] + dx * .5, -1.38, p[2] + dz * .4], .05, fosco('#2a1c14'), { seg: 4, mv }); }
    }
    { const mv = rabo(.3, .9); for (const x of [-.4, 0, .4]) folha([x * .2, -.4, -.3], [x, -.62, -1.2], .18, .05, x ? escura : pena, { mv }); }
    oval(rosto, [0, .84, .12], [.42, .44, .4], 14); oval(cabelo, [0, 1.06, -.04], [.52, .38, .48], 13); for (const s of [-1, 1]) folha([s * .34, 1.14, -.08], [s * .68, .34, -.34], .2, .12, cabelo);
    for (const [x, y, z] of [[-.26, 1.72, -.24], [0, 1.9, -.34], [.26, 1.72, -.24]]) folha([x * .5, 1.28, -.02], [x, y, z], .12, .05, cabelo);
    cara([0, .84, .14], .42, 'presas', '#ffe14d', .27);
    return { coroa: [1.6, 0, .6], anda: 'flagelo', vira: .7, pe: 1.4 };
  },
  // Ciclope: grandalhão careca de um olho só no meio da testa, chifre, tanga e a clava de pregos
  ciclope(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos, haste, mao, caixa, branco, preto } = pecas(o, r, bravo), pele = fosco(A.cor), sombra = fosco(B.cor), couro = fosco('#6e4a2a'), pau = fosco('#4d3520'), aco = mat('#cdd6e0', .25, .85, .15);
    pernas(pele, sombra, { pe: 1.5, x: .34, y: -.5, gr: .25 });
    oval(couro, [0, -.42, 0], [.58, .34, .46], 13); oval(pele, [0, .12, 0], [.72, .66, .5], 16); tora([-.5, .56, .34], [.5, -.3, .42], .09, couro, .09, {}, 6);
    const [e, d] = bracos(pele, pele, { ox: .72, oy: .34, gr: .21, mx: 1.14, my: -.36, mz: .48, punho: 1.3 });
    haste(d, 1, -.3, .9, pau, .1); oval(pau, [d[0], d[1] + 1.3, d[2]], [.34, .62, .34], 11, { mv: mao(1) }); for (let i = 0; i < 6; i++) { const y = d[1] + .95 + i * .15, a = i * 2.2; pico([d[0], y, d[2]], [d[0] + C(a) * .62, y, d[2] + S(a) * .62], .09, aco, { seg: 4, mv: mao(1) }); }
    oval(pele, [0, 1.06, .08], [.56, .54, .52], 16); olho([0, 1.14, .5], .3, 0, '#ffffff'); tora([-.4, 1.46, .48], [.4, 1.46, .48], .1, sombra, .1, {}, 6); tora([-.2, .7, .54], [.2, .7, .54], .05, preto, .05, {}, 5); pico([-.12, .68, .56], [-.12, .86, .6], .05, branco, { seg: 4 });
    pico([0, 1.52, .16], [0, 2.02, .3], .14, fosco(OSSO), { seg: 6 }); for (const s of [-1, 1]) oval(pele, [s * .56, 1.04, .04], [.12, .18, .1], 7);
    return { coroa: [1.75, 0, .66], anda: 'tardigrado', pe: 1.5 };
  },
  // Esqueleto-soldado: caveira, costelas e ossos finos, elmo de bronze com crina, lança e escudo
  esqueleto(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, pernas, gesto, mao, haste, escudo, caixa, folha } = pecas(o, r, bravo), osso = fosco(A.cor), breu = mat('#14100c', .8), bronze = mat('#c0903c', .3, .7, .15), crina = fosco('#c92a2a');
    pernas(osso, osso, { pe: 1.5, x: .26, y: -.45, gr: .1 }); for (const s of [-1, 1]) oval(osso, [s * .33, -.98, .11], [.15, .15, .15], 7);
    oval(osso, [0, -.46, 0], [.38, .18, .24], 9); tora([0, -.42, -.08], [0, .5, -.08], .09, osso, .09, {}, 6);
    for (const [y, q] of [[.34, .44], [.1, .46], [-.14, .38]]) anel(osso, [0, y, .04], q, .06, [PI / 2 + .12, 0, 0], {}, 18); tora([0, .42, .48], [0, -.1, .44], .06, osso, .06, {}, 5);
    const a = [-.5, .36, 0], b = [.5, .36, 0]; tora(a, b, .09, osso, .09, {}, 6);
    const maos = [-1, 1].map(s => { const om = [s * .5, .36, 0], co = [s * .84, .02, .1], h = [s * .94, -.3, .46], mv = gesto(om, h, s); tora(om, co, .09, osso, .08, { mv }, 6); tora(co, h, .08, osso, .07, { mv }, 6); oval(osso, co, [.12, .12, .12], 6, { mv }); oval(osso, h, [.17, .17, .17], 8, { mv: mao(s) }); return h; });
    haste(maos[1], 1, -.9, 1.5, fosco('#7a5230'), .06); pico([maos[1][0], maos[1][1] + 1.45, maos[1][2]], [maos[1][0], maos[1][1] + 2.05, maos[1][2]], .14, mat('#cdd6e0', .25, .85, .15), { seg: 4, mv: mao(1) });
    escudo(maos[0], -1, fosco('#9c3b2e'), bronze);
    oval(osso, [0, 1, .06], [.48, .46, .46], 15); caixa(osso, [0, .66, .24], [.52, .24, .4], {}, .08); for (const s of [-1, 1]) { oval(breu, [s * .2, .98, .48], [.15, .17, .08], 9); oval(luz('#ff5a3c', 2.2), [s * .2, .98, .56], [.055, .055, .04], 6); }
    pico([0, .9, .54], [0, .78, .5], .07, breu, { seg: 3 }); for (let i = -2; i <= 2; i++) tora([i * .09, .72, .45], [i * .09, .58, .45], .018, breu, .018, {}, 4);
    oval(bronze, [0, 1.3, 0], [.54, .32, .52], 14); anel(bronze, [0, 1.2, .02], .52, .06, [PI / 2 - .1, 0, 0]);
    for (let i = 0; i < 6; i++) { const z = .34 - i * .17, y = 1.6 - i * i * .014; folha([0, y - .12, z], [0, y + .42, z - .2], .1, .08, crina, {}, 6); }
    return { coroa: [1.95, 0, .6], anda: 'dupla', pe: 1.5 };
  },
  // Medusa: mulher com a cabeça cheia de cobras e, no lugar das pernas, o rabo de serpente enrolado
  medusa(o, r, A, B, bravo) {
    const { oval, tora, anel, olho, gesto, mao, cara, serpe, onda, bate } = pecas(o, r, bravo), escama = fosco(B.cor), escamaC = fosco('#8fcf6a'), pele = fosco('#c3dca0'), veste = fosco('#7a3fa0'), ouro = mat('#ffc83a', .28, .75, .25), cobra = fosco(A.cor);
    serpe([[0, -.1, 0], [0, -.62, .1], [.56, -.9, .2], [.72, -.95, -.52], [-.12, -.95, -.84], [-.78, -.95, -.34], [-.62, -.9, -1.3], [.2, -.86, -1.9]], k => .42 - k * k * .34, escama, escamaC, 18, onda, 2);
    oval(veste, [0, .1, 0], [.44, .46, .32], 13); oval(veste, [0, .36, .06], [.5, .26, .36], 11); anel(ouro, [0, -.2, 0], .4, .08);
    for (const s of [-1, 1]) { const a = [s * .46, .38, 0], c = [s * .86, .12, .2], d = [s * .96, .42, .7], mv = gesto(a, d, s); tora(a, c, .13, pele, .11, { mv }, 7); tora(c, d, .11, pele, .09, { mv }, 7); oval(pele, d, [.14, .15, .14], 8, { mv: mao(s) }); anel(ouro, c, .13, .045, [PI / 2 - .5, 0, 0], { mv }, 9); }
    oval(pele, [0, 1.04, .14], [.52, .52, .46], 16); cara([0, 1.04, .18], .5, 'presas', '#ffe14d', .26);
    for (let i = 0; i < 9; i++) { const a = -.45 + i * (PI + .9) / 8, x = C(a), y = S(a), p0 = [x * .34, 1.18 + y * .3, .02], p1 = [x * .9, 1.26 + y * .74, -.06 + (i % 2) * .22], p2 = [x * 1.14, 1.3 + y * .96 + S(i * 2.3) * .1, .3 + (i % 2) * .24], mv = bate(p0, p2, i * 1.3, .9);
      tora(p0, p1, .13, cobra, .1, { mv }, 7); tora(p1, p2, .1, cobra, .085, { mv }, 7); oval(cobra, p2, [.15, .12, .2], 8, { mv }); for (const s of [-1, 1]) oval(luz('#ffe45c', 2), [p2[0] + s * .08, p2[1] + .08, p2[2] + .13], [.045, .045, .045], 5, { mv }); tora([p2[0], p2[1] - .03, p2[2] + .18], [p2[0], p2[1] - .08, p2[2] + .36], .022, fosco('#d6303f'), .012, { mv }, 4); }
    return { coroa: [2.16, .1, .56], anda: 'serpente', vira: .8, pe: 1.3 };
  },
  // Minotauro: corpanzil de homem com cabeça de touro, chifres, argola no focinho, cascos e machado duplo
  minotauro(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, anda, bracos, haste, mao, rabo, caixa, preto } = pecas(o, r, bravo), couro = fosco(A.cor), escuro = fosco(B.cor), focinho = fosco('#d69a7e'), casco = fosco('#1d130c'), chifre = fosco(OSSO), aco = mat('#cdd6e0', .25, .85, .15), ouro = mat('#ffc83a', .28, .75, .25);
    for (const s of [-1, 1]) { const q = [s * .36, -.45, 0], j = [s * .46, -.86, .24], t = [s * .44, -1.32, -.02], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, j, .3, escuro, .22, { mv }); tora(j, t, .22, escuro, .14, { mv }); oval(casco, [s * .44, -1.38, .08], [.21, .15, .28], 9, { mv }); }
    oval(fosco('#8a2a22'), [0, -.44, 0], [.56, .34, .46], 13); oval(couro, [0, .06, -.04], [.62, .58, .46], 14); oval(couro, [0, .42, .02], [.86, .46, .54], 16); anel(ouro, [0, -.24, 0], .54, .08);
    const [e, d] = bracos(couro, escuro, { ox: .86, oy: .42, gr: .22, mx: 1.3, my: -.3, mz: .52, punho: 1.3 });
    haste(d, 1, -.75, 1.5, fosco('#6b4a2a'), .09); for (const s of [-1, 1]) oval(aco, [d[0] + s * .36, d[1] + 1.26, d[2]], [.36, .44, .07], 11, { mv: mao(1) });
    oval(couro, [0, 1.04, .3], [.52, .48, .46], 15); tora([0, .96, .5], [0, .78, 1.08], .34, couro, .28, {}, 12); oval(focinho, [0, .76, 1.1], [.36, .26, .24], 12); for (const s of [-1, 1]) oval(preto, [s * .14, .8, 1.32], [.07, .08, .04], 6); anel(ouro, [0, .58, 1.3], .16, .05, [0, 0, 0], {}, 11);
    for (const s of [-1, 1]) { olho([s * .26, 1.18, .68], .13, s, '#ffd43b'); tora([s * .42, 1.42, .64], [s * .1, 1.3, .78], .07, escuro, .07, {}, 5);
      const p = [[s * .38, 1.36, .24], [s * .98, 1.46, .26], [s * 1.34, 1.82, .34], [s * 1.34, 2.26, .48]]; tora(p[0], p[1], .2, chifre, .16, {}, 9); tora(p[1], p[2], .16, chifre, .11, {}, 8); pico(p[2], p[3], .11, chifre, { seg: 7 }); oval(couro, [s * .62, 1.12, .2], [.24, .11, .13], 8); }
    oval(escuro, [0, 1.46, .26], [.24, .16, .24], 8);
    { const mv = rabo(.45, 1); tora([0, -.3, -.46], [0, -.72, -1], .08, escuro, .06, { mv }, 6); oval(casco, [0, -.8, -1.08], [.14, .2, .14], 7, { mv }); }
    return { coroa: [1.9, .22, .66], anda: 'tardigrado', pe: 1.5 };
  },
  // Serpentinha (miúdo): cobrinha enrolada de cabeça erguida e língua de fora
  serpentinha(o, r, A, B, bravo) {
    const { oval, tora, olho, serpe, onda } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor);
    serpe([[0, .48, .72], [0, -.05, .46], [.45, -.44, .12], [.72, -.5, -.42], [.02, -.5, -.66], [-.72, -.5, -.48], [-.62, -.46, -1.24], [.1, -.4, -1.72]], k => .32 - k * k * .27, pele, lombo, 14);
    oval(pele, [0, .68, .92], [.4, .33, .5], 13); oval(fosco('#e8f0a0'), [0, .54, 1.02], [.3, .16, .4], 9);
    for (const s of [-1, 1]) { olho([s * .25, .86, 1.16], .16, s, '#ffe14d'); tora([0, .62, 1.38], [s * .2, .54, 1.86], .045, fosco('#d6303f'), .022, {}, 4); }
    return { coroa: [1.4, .7, .6], anda: 'serpente', vira: 1.05, pe: .85 };
  },
});
// ---------- mundo 8, Lua do Japão: os yokai como são contados ----------
Object.assign(PROPRIO, {
  // Kappa: tartaruga em pé, casco nas costas, bico, o prato d'água na cabeça e pés de pato
  kappa(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos } = pecas(o, r, bravo), pele = fosco(A.cor), casco = fosco(B.cor), barriga = fosco('#e8d98a'), bico = fosco('#e8b83a'), agua = mat('#9be7ff', .08, 0, .6), cabelo = fosco('#1d2b1a');
    pernas(pele, bico, { pe: 1.42, x: .32, y: -.45, gr: .18, pezao: 1.35 });
    oval(casco, [0, -.02, -.28], [.72, .76, .46], 17); anel(barriga, [0, -.02, -.24], .72, .06, [0, 0, 0], {}, 20); for (const [x, y] of [[0, .12], [-.3, -.3], [.3, -.3], [-.3, .5], [.3, .5]]) oval(fosco('#3f7d4c'), [x, y, -.66], [.17, .19, .12], 7);
    oval(pele, [0, -.02, .04], [.46, .56, .34], 13); oval(barriga, [0, -.08, .3], [.34, .42, .14], 10); for (const y of [.08, -.18]) tora([-.28, y, .43], [.28, y, .43], .018, casco, .018, {}, 4);
    bracos(pele, pele, { gr: .13, ox: .48, mx: .98, punho: 1.6 });
    oval(pele, [0, .84, .1], [.5, .46, .46], 15); tora([0, .76, .4], [0, .7, 1], .26, bico, .08, {}, 8);
    for (const s of [-1, 1]) olho([s * .24, .98, .46], .15, s);
    for (let i = 0; i < 11; i++) { const a = i * PI2 / 11; pico([C(a) * .34, 1.24, S(a) * .34 + .04], [C(a) * .72, .98 - (S(a) > .5 ? -.14 : .06), S(a) * .68 + .04], .13, cabelo, { seg: 4 }); }
    o.cil(r * .42, r * .34, r * .16, casco, { pos: [0, r * 1.3, r * .06] }, 14); oval(agua, [0, 1.38, .06], [.36, .08, .36], 12);
    return { coroa: [1.7, 0, .6], anda: 'dupla', pe: 1.42 };
  },
  // Kitsune: raposa de quatro patas com o focinho fino e o leque de caudas de ponta branca
  kitsune(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, quatro, rabo, preto, anel } = pecas(o, r, bravo), pelo = fosco(A.cor), pata = fosco(B.cor), branco = fosco('#fff6e8'), rubro = mat('#e01b3c', .4, 0, .4);
    oval(pelo, [0, -.06, -.3], [.4, .42, .76], 14); oval(branco, [0, -.08, .24], [.4, .46, .38], 12);
    quatro(pelo, pata, { pe: 1.25, x: .27, y: -.24, zf: .3, zt: -.74, gr: .14, abre: .04 });
    tora([0, .14, .36], [0, .58, .68], .26, pelo, .22, {}, 9); oval(pelo, [0, .8, .84], [.48, .42, .42], 14); for (const s of [-1, 1]) pico([s * .38, .74, .86], [s * .76, .54, .66], .18, branco, { seg: 4 });
    tora([0, .7, 1.06], [0, .6, 1.72], .2, branco, .05, {}, 9); oval(preto, [0, .62, 1.74], [.09, .08, .08], 6); oval(rubro, [0, 1.14, 1.16], [.07, .14, .06], 6);
    for (const s of [-1, 1]) { pico([s * .27, 1.06, .8], [s * .54, 1.82, .66], .22, pelo, { seg: 4 }); pico([s * .28, 1.12, .9], [s * .48, 1.62, .78], .1, preto, { seg: 4 }); olho([s * .22, .9, 1.18], .14, s, '#ffd43b'); }
    [[-1.3, .5], [-.72, 1.24], [0, 1.54], [.72, 1.24], [1.3, .5]].forEach(([x, y], i) => { const a = [0, -.02, -.92], m = [x * .62, y * .55, -1.4], b = [x, y, -1.66], c = [x * 1.1, y + .42, -1.72], mv = rabo(.9, .9, i * .8); tora(a, m, .12, pelo, .24, { mv }, 7); tora(m, b, .24, pelo, .24, { mv }, 7); tora(b, c, .24, branco, .02, { mv }, 7); });
    return { coroa: [1.75, .8, .6], anda: 'quadru', vira: 1, pe: 1.25 };
  },
  // Tanuki: guaxinim japonês gordinho em pé, máscara escura, barrigão claro, chapéu de palha e rabo grosso
  tanuki(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos, rabo, preto, branco } = pecas(o, r, bravo), pelo = fosco(A.cor), escuro = fosco(B.cor), claro = fosco('#f0e0bd'), palha = fosco('#e0b95a'), aba = fosco('#8a6a2c'), folha = fosco('#5fae3a');
    pernas(escuro, escuro, { pe: 1.35, x: .34, y: -.55, gr: .2 });
    oval(pelo, [0, -.14, 0], [.72, .7, .62], 17); oval(claro, [0, -.22, .34], [.54, .54, .38], 15); oval(escuro, [0, -.3, .71], [.06, .08, .04], 5);
    bracos(pelo, escuro, { gr: .14, ox: .66, oy: .16, mx: .86, my: -.34, mz: .56 });
    oval(pelo, [0, .76, .1], [.6, .48, .46], 15); oval(claro, [0, .66, .46], [.3, .2, .24], 10); oval(preto, [0, .72, .68], [.1, .08, .07], 6); tora([-.1, .56, .66], [.1, .56, .66], .025, preto, .025, {}, 4);
    for (const s of [-1, 1]) { oval(preto, [s * .28, .86, .42], [.21, .17, .13], 9); olho([s * .26, .88, .52], .13, s); oval(escuro, [s * .48, 1.1, .02], [.18, .2, .1], 8); }
    o.cone(r * .86, r * .46, palha, { pos: [0, r * 1.42, -r * .36], rot: [-.55, 0, 0] }, 15); anel(aba, [0, 1.22, -.24], .84, .045, [PI / 2 - .55, 0, 0], {}, 20);
    oval(folha, [.14, 1.66, -.52], [.2, .05, .34], 7, { rot: [.3, .5, 0] });
    { const mv = rabo(.5, 1.2); tora([0, -.34, -.56], [0, -.2, -1.06], .2, pelo, .38, { mv }, 9); tora([0, -.2, -1.06], [0, .04, -1.44], .38, escuro, .34, { mv }, 9); tora([0, .04, -1.44], [0, .32, -1.72], .34, pelo, .22, { mv }, 9); tora([0, .32, -1.72], [0, .56, -1.86], .22, escuro, .05, { mv }, 8); }
    return { coroa: [1.95, -.14, .55], anda: 'tardigrado', pe: 1.35 };
  },
  // Lanterna-fantasma: lanterna de papel solta no ar, um olhão, a boca rasgada e a língua pendurada
  lanterna(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, bate, branco } = pecas(o, r, bravo), papel = mat(A.cor, .5, 0, .55), vareta = fosco(B.cor), preto = fosco('#1d1612'), goela = mat('#2b0308', .7), lingua = mat('#ff6b81', .45, 0, .35);
    o.torno([[0, -.98], [.5, -.96], [.82, -.66], [.96, -.2], [.96, .24], [.8, .68], [.5, .96], [0, .98]].map(([x, y]) => [x * r, y * r]), papel, {}, 16);
    for (const [y, q] of [[-.66, .83], [-.22, .97], [.26, .97], [.68, .81]]) anel(vareta, [0, y, 0], q, .035, [PI / 2, 0, 0], {}, 22);
    for (const s of [-1, 1]) { o.cil(r * .52, r * .52, r * .2, preto, { pos: [0, s * r * 1.04, 0] }, 15); olho([s * .34, .28, .86], .25, s, '#fff36b'); }
    anel(preto, [0, 1.36, 0], .24, .05, [0, 0, 0], {}, 12);
    oval(goela, [0, -.36, .84], [.56, .24, .2], 12); for (let i = -3; i <= 3; i++) pico([i * .14, -.18, .98 - Math.abs(i) * .04], [i * .14, -.38, 1.04 - Math.abs(i) * .05], .06, branco, { seg: 4 });
    { const mv = bate([0, -.4, 1], [.1, -1.5, 1.5], 0, .8); tora([0, -.42, .9], [.04, -.72, 1.36], .2, lingua, .2, { mv }, 8); tora([.04, -.72, 1.36], [.1, -1.3, 1.36], .2, lingua, .1, { mv }, 8); oval(lingua, [.1, -1.3, 1.36], [.11, .11, .11], 6, { mv }); }
    return { coroa: [1.75, 0, .6], anda: 'flagelo', vira: .6, pe: 1.5 };
  },
  // Oni: ogro vermelho de chifres e presas, cabeleira preta, tanga de tigre e a maça de ferro com pregos
  oni(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, pernas, bracos, haste, mao, cara, unhas } = pecas(o, r, bravo), pele = fosco(A.cor), sombra = fosco(B.cor), cabelo = fosco('#1c1418'), tigre = fosco('#f2c12e'), listra = fosco('#1c1418'), ferro = mat('#3b4048', .35, .8, .1), prego = mat('#e4ebf2', .2, .9, .15), chifre = fosco('#ffe9a8');
    pernas(pele, sombra, { pe: 1.5, x: .34, y: -.5, gr: .25 });
    o.torno([[0, -.26], [.56, -.28], [.68, -.6], [.72, -.86], [0, -.8]].map(([x, y]) => [x * r, y * r]), tigre, {}, 15); for (let i = 0; i < 9; i++) { const a = i * PI2 / 9; pico([C(a) * .65, -.32, S(a) * .65], [C(a) * .76, -.72, S(a) * .76], .09, listra, { seg: 3 }); }
    oval(pele, [0, .12, 0], [.76, .68, .52], 17); anel(M.ouro, [0, -.26, 0], .56, .08);
    const [e, d] = bracos(pele, pele, { ox: .76, oy: .36, gr: .22, mx: 1.2, my: -.32, mz: .5, punho: 1.3 }); for (const h of [[e, -1], [d, 1]]) anel(ferro, h[0], .25, .07, [PI / 2 - .6, 0, 0], { mv: mao(h[1]) }, 10);
    haste(d, 1, -.3, .5, ferro, .1); tora([d[0], d[1] + .45, d[2]], [d[0], d[1] + 1.8, d[2]], .17, ferro, .3, { mv: mao(1) }, 8); for (let i = 0; i < 9; i++) { const y = d[1] + .72 + i * .125, a = i * 2.4, q = .2 + i * .012; pico([d[0] + C(a) * q * .6, y, d[2] + S(a) * q * .6], [d[0] + C(a) * (q + .24), y, d[2] + S(a) * (q + .24)], .09, prego, { seg: 4, mv: mao(1) }); }
    for (let i = 0; i < 13; i++) { const a = PI * .1 + i * PI * 1.8 / 13 + PI / 2; pico([C(a) * .46, 1.2 + Math.abs(S(a)) * .1, S(a) * .4 - .06], [C(a) * .98, 1.2 + S(i * 1.7) * .24, S(a) * .86 - .2], .2, cabelo, { seg: 4 }); }
    oval(pele, [0, 1.08, .1], [.56, .52, .5], 16); cara([0, 1.06, .14], .54, 'presas', '#ffe14d', .25); oval(sombra, [0, 1, .68], [.13, .1, .1], 7); oval(cabelo, [0, 1.46, -.04], [.48, .24, .44], 11);
    for (const s of [-1, 1]) { tora([s * .28, 1.46, .2], [s * .46, 1.86, .24], .15, chifre, .09, {}, 8); pico([s * .46, 1.86, .24], [s * .44, 2.28, .34], .09, chifre); }
    return { coroa: [1.9, -.12, .66], anda: 'tardigrado', pe: 1.5 };
  },
  // Yamata no Orochi: a serpente de oito cabeças e oito pescoços saindo de um corpo só
  orochi(o, r, A, B, bravo) {
    const { sg, oval, tora, pico, olho, bate, serpe, onda } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), ventre = fosco('#cfe8a0');
    oval(pele, [0, -.52, -.34], [.9, .5, .86], 17); oval(ventre, [0, -.6, .3], [.6, .36, .4], 11);
    [[.34, -.4], [-.34, -.4], [0, 0]].forEach(([x], i) => serpe([[x, -.62, -.9], [x * 2.4, -.7, -1.5], [x * 1.6 + (i === 2 ? .3 : 0), -.66, -2.1], [x * 3 - (i === 2 ? .2 : 0), -.5, -2.6]], k => .26 - k * .22, pele, lombo, 6, onda, 2));
    [[-1.95, .26, .1], [-1.58, 1.14, .02], [-.92, 1.7, -.2], [-.34, 1, .98], [.34, 1.9, -.32], [.94, .72, .9], [1.56, 1.2, 0], [1.96, .28, .14]].forEach(([x, y, z], i) => {
      const a = [x * .22, -.3, -.18], m = [x * .72, y * .42 - .06, z * .3 - .2], b = [x, y, z + .2], mv = bate(a, b, i * .9, .55);
      tora(a, m, .24, pele, .17, { mv }, 8); tora(m, b, .17, i % 2 ? lombo : pele, .14, { mv }, 8);
      oval(pele, [b[0], b[1] + .02, b[2] + .14], [.25, .21, .3], 9, { mv }); tora([b[0], b[1], b[2] + .3], [b[0], b[1] - .03, b[2] + .58], .15, pele, .09, { mv }, 6);
      for (const s of [-1, 1]) { oval(luz('#ffe45c', 1.8), [b[0] + s * .15, b[1] + .15, b[2] + .33], [.075, .075, .075], 5, { mv }); oval(mat('#0a0c12', .1), [b[0] + s * .165, b[1] + .175, b[2] + .39], [.035, .05, .03], 4, { mv }); pico([b[0] + s * .14, b[1] + .18, b[2]], [b[0] + s * .26, b[1] + .44, b[2] - .2], .06, lombo, { seg: 4, mv }); }
      tora([b[0], b[1] - .08, b[2] + .5], [b[0], b[1] - .14, b[2] + .84], .022, fosco('#d6303f'), .014, { mv }, 4);
    });
    return { coroa: [2.2, -.36, .66], anda: 'serpente', vira: .7, pe: 1.05 };
  },
  // Espírito errante (miúdo): fantasminha de lençol, barra rasgada, bracinhos e boca aberta
  espirito(o, r, A, B, bravo) {
    const { P, sg, oval, tora, pico, bate } = pecas(o, r, bravo), manto = mat('#eef0ff', .3, 0, .55), breu = mat('#140c22', .6), alma = mat(A.cor, .3, 0, .7);
    o.torno([[.82, -.6], [.72, -.3], [.68, .16], [.66, .56], [.54, .94], [.3, 1.18], [0, 1.27]].map(([x, y]) => [x * r, y * r]), manto, {}, sg(18));
    for (let i = 0; i < 8; i++) { const a = i * PI2 / 8; pico([C(a) * .66, -.54, S(a) * .66], [C(a + .2) * .92, -1.14 - (i % 2) * .24, S(a + .2) * .92], .27, i % 2 ? manto : alma, { seg: 5, mv: bate([0, -.4, 0], [C(a), -1.2, S(a)], a * 2, .8) }); }
    for (const s of [-1, 1]) { const a = [s * .56, .16, .1], b = [s * 1.24, .34, .44], mv = bate(a, b, s * 2, .9); tora(a, b, .2, manto, .06, { mv }, 7); oval(breu, [s * .23, .58, .6], [.13, .2, .1], 9); oval(luz('#8ffcff', 2.2), [s * .23, .6, .7], [.05, .06, .03], 5); }
    oval(breu, [0, .14, .66], [.15, .22, .09], 9);
    return { coroa: [1.75, 0, .6], anda: 'flagelo', vira: .6, pe: 1.45 };
  },
});
// ---------- mundo 9, Noite do Terror: morcego de asas abertas, zumbi, armadura sem ninguém, o remendado, o cão de três cabeças e a aranha ----------
Object.assign(PROPRIO, {
  // Morcego-vampiro: asas de couro abertas batendo, orelhonas, focinho e duas presas
  morcego(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, bate, branco, preto, vela } = pecas(o, r, bravo), pelo = fosco(A.cor), couro = fosco(B.cor), membrana = fosco('#5b3f8c');
    oval(pelo, [0, -.08, -.1], [.46, .56, .48], 13); oval(pelo, [0, .48, .34], [.48, .44, .42], 14); oval(fosco('#b9a0e0'), [0, .36, .72], [.2, .15, .14], 8); oval(preto, [0, .42, .86], [.08, .06, .05], 5);
    for (const s of [-1, 1]) {
      pico([s * .24, .76, .26], [s * .56, 1.58, .16], .22, pelo, { seg: 4 }); pico([s * .27, .82, .34], [s * .5, 1.36, .28], .1, fosco('#ff8fa3'), { seg: 4 });
      olho([s * .21, .6, .7], .15, s, '#ff5a3c'); pico([s * .11, .28, .78], [s * .12, -.04, .82], .065, branco, { seg: 4 });
      const om = [s * .36, .14, -.1], cot = [s * 1.14, .78, -.34], fim = [s * 2.34, .54, -.5], mv = bate(om, fim, s, 1.6);
      tora(om, cot, .09, couro, .07, { mv }, 6); tora(cot, fim, .07, couro, .025, { mv }, 5);
      // a membrana recortada, presa nos dedos
      const dedos = [[s * 1.92, -.16, -.86], [s * 1.2, -.46, -.84]]; for (const b of dedos) tora(cot, b, .035, couro, .018, { mv }, 4);
      vela([cot, om, [s * .36, -.4, -.2], [s * .84, -.1, -.6], dedos[1], [s * 1.52, .04, -.66], dedos[0], [s * 2.04, .24, -.64], fim], membrana, { mv });
      pico([s * .2, -.56, .02], [s * .28, -.96, .14], .09, couro, { seg: 4 });
    }
    return { coroa: [1.55, .2, .6], anda: 'flagelo', vira: .6, pe: 1.35 };
  },
  // Zumbi: gente verde de braços esticados, roupa rasgada, cabeça torta com o miolo aparecendo
  zumbi(o, r, A, B, bravo) {
    const { oval, tora, pico, olho, pernas, gesto, mao, preto, branco, vinho, anel } = pecas(o, r, bravo), pele = fosco(A.cor), sombra = fosco(B.cor), camisa = fosco('#5d6f8a'), calca = fosco('#5a4632'), miolo = fosco('#e8909a');
    pernas(calca, sombra, { pe: 1.45, x: .27, y: -.45, gr: .2 });
    oval(camisa, [0, -.04, 0], [.5, .6, .36], 13); oval(pele, [.18, -.1, .3], [.16, .2, .1], 7); for (const y of [-.04, -.16]) tora([.06, y, .4], [.3, y, .4], .02, preto, .02, {}, 4);
    for (const [x, q] of [[-.3, .16], [0, .13], [.3, .15]]) pico([x, -.44, .24], [x * 1.1, -.76, .3], q, camisa, { seg: 3 });
    for (const s of [-1, 1]) { const a = [s * .52, .3, .02], c = [s * .6, .2 - s * .05, .68], d = [s * .48, .3 - s * .14, 1.32], mv = gesto(a, d, s); tora(a, [s * .57, .24, .4], .2, camisa, .17, { mv }); tora([s * .57, .24, .4], c, .13, pele, .12, { mv }); tora(c, d, .12, pele, .1, { mv }); oval(pele, d, [.17, .12, .2], 8, { mv: mao(s) }); for (const q of [-1, 0, 1]) tora([d[0] + q * .09, d[1], d[2] + .1], [d[0] + q * .12, d[1] - .16, d[2] + .34], .04, sombra, .025, { mv: mao(s) }, 4); }
    oval(pele, [.06, .9, .12], [.5, .52, .46], 15, { rot: [0, 0, -.16] }); oval(miolo, [.2, 1.33, .02], [.28, .18, .26], 10); for (const [x, z] of [[.1, .06], [.3, -.04], [.22, .14]]) oval(miolo, [x, 1.46, z], [.11, .09, .11], 6);
    olho([-.14, .96, .52], .17, -1, '#fff36b'); olho([.28, .9, .5], .11, 1, '#fff36b'); oval(vinho, [.04, .62, .52], [.24, .13, .1], 9); for (const x of [-.12, .06, .18]) pico([x, .72, .6], [x, .6, .62], .05, branco, { seg: 4 });
    for (let i = 0; i < 4; i++) tora([-.34 + i * .1, 1.22 + i * .05, .42 - i * .03], [-.3 + i * .1, 1.08 + i * .05, .48 - i * .03], .018, preto, .018, {}, 4);
    pico([-.3, 1.3, -.1], [-.56, 1.62, -.24], .09, preto, { seg: 3 }); pico([-.14, 1.36, -.2], [-.24, 1.74, -.4], .09, preto, { seg: 3 });
    return { coroa: [1.75, 0, .6], anda: 'tardigrado', pe: 1.45 };
  },
  // Armadura vazia: elmo, peitoral, ombreiras e luvas de ferro soltos no ar, com nada dentro
  armadura(o, r, A, B, bravo) {
    const { sg, oval, tora, pico, anel, caixa, anda, gesto, mao, haste, escudo } = pecas(o, r, bravo), aco = mat(A.cor, .28, .8, .12), escuro = mat(B.cor, .35, .7, .08), breu = mat('#05060a', .9), pluma = fosco('#c92a2a'), alma = luz('#7ff6ff', 2.4);
    for (const s of [-1, 1]) { const mv = anda([s * .3, -.5, 0], [s * .38, -1.4, 0], s > 0 ? 0 : PI); oval(aco, [s * .32, -.66, .04], [.2, .28, .21], 9, { mv }); oval(M.ouro, [s * .34, -.92, .2], [.13, .12, .1], 6, { mv }); tora([s * .36, -1.02, .06], [s * .38, -1.34, .04], .2, escuro, .15, { mv }); oval(aco, [s * .39, -1.38, .18], [.23, .13, .36], 9, { mv }); }
    o.torno([[0, -.42], [.34, -.4], [.3, -.16], [.54, .24], [.56, .46], [.3, .58], [0, .5]].map(([x, y]) => [x * r, y * r]), aco, {}, sg(17));
    anel(M.ouro, [0, -.36, 0], .34, .07); anel(breu, [0, .57, 0], .22, .07); tora([0, .46, .5], [0, -.14, .34], .05, M.ouro, .05, {}, 5);
    const maos = [-1, 1].map(s => { const om = [s * .74, .4, 0], co = [s * 1.02, .02, .16], h = [s * 1.06, -.32, .5], mv = gesto(om, h, s); oval(aco, om, [.33, .26, .33], 11, { mv }); pico([om[0] + s * .08, om[1] + .18, 0], [om[0] + s * .32, om[1] + .56, -.04], .11, escuro, { mv }); tora(co, h, .12, escuro, .16, { mv }); oval(aco, h, [.22, .2, .24], 8, { mv: mao(s) }); return h; });
    haste(maos[1], 1, -.2, .22, fosco('#5a3a22'), .08); tora([maos[1][0] - .26, maos[1][1] + .26, maos[1][2]], [maos[1][0] + .26, maos[1][1] + .26, maos[1][2]], .07, M.ouro, .07, { mv: mao(1) }, 6); pico([maos[1][0], maos[1][1] + .26, maos[1][2]], [maos[1][0], maos[1][1] + 1.9, maos[1][2]], .17, mat('#e4ebf2', .2, .9, .15), { seg: 4, mv: mao(1) });
    escudo(maos[0], -1, escuro, aco);
    // o elmo flutua um pouco acima do pescoço vazio
    oval(aco, [0, 1.16, .02], [.47, .5, .46], 16); caixa(breu, [0, 1.14, .42], [.62, .16, .14], {}, .04); caixa(breu, [0, .94, .45], [.1, .3, .06], {}, .02); for (const s of [-1, 1]) oval(alma, [s * .17, 1.14, .5], [.09, .06, .05], 7); anel(M.ouro, [0, 1.3, .02], .46, .05);
    for (let i = 0; i < 6; i++) { const z = .2 - i * .17; tora([0, 1.56 - i * i * .014, z], [0, 1.98 - i * .11, z - .34], .13, pluma, .03, {}, 6); }
    return { coroa: [2.05, .1, .6], anda: 'dupla', pe: 1.45 };
  },
  // Colosso Remendado: gigante costurado de pedaços de cores diferentes, parafusos no pescoço e pontos à mostra
  colosso(o, r, A, B, bravo) {
    const { oval, tora, pico, caixa, anel, olho, pernas, bracos, mao, preto, branco } = pecas(o, r, bravo), pele = fosco(A.cor), sombra = fosco(B.cor), roupa = fosco('#3c3f52'), remendo = fosco('#8a5b9c'), outro = fosco('#c2a878'), ferro = mat('#a8b4c2', .25, .9, .1), linha = mat('#15121a', .7);
    const ponto = (a, b, n) => { tora(a, b, .024, linha, .024, {}, 4); for (let i = 1; i < n; i++) { const k = i / n, p = a.map((v, j) => v + (b[j] - v) * k); tora([p[0] - .09, p[1] + .06, p[2] + .01], [p[0] + .09, p[1] - .06, p[2] + .01], .02, linha, .02, {}, 4); } };
    pernas(roupa, linha, { pe: 1.5, x: .4, y: -.5, gr: .28, pezao: 1.15 });
    caixa(roupa, [0, -.44, 0], [1, .46, .66], {}, .16); caixa(pele, [0, .18, 0], [1.34, .92, .76], {}, .28); caixa(remendo, [-.36, .06, .36], [.46, .42, .1], { rot: [0, 0, .14] }, .06); caixa(outro, [.4, .36, .36], [.36, .32, .1], { rot: [0, 0, -.2] }, .05);
    ponto([.1, .62, .42], [.02, -.24, .42], 6); ponto([.2, .56, .43], [.6, .5, .4], 3);
    const [e, d] = bracos(pele, sombra, { ox: .82, oy: .42, gr: .25, mx: 1.34, my: -.42, mz: .48, punho: 1.3 }); oval(remendo, [-1.16, .02, .2], [.26, .24, .24], 9); oval(outro, [.84, .52, 0], [.32, .3, .34], 10);
    caixa(pele, [0, 1.06, .16], [.8, .68, .68], {}, .18); caixa(linha, [0, 1.46, .14], [.82, .16, .7], {}, .06); caixa(sombra, [0, 1.22, .5], [.72, .14, .14], {}, .04);
    olho([-.2, 1.08, .52], .15, -1, '#fff36b'); olho([.21, 1.06, .52], .11, 1, '#ffffff'); ponto([-.24, .84, .53], [.24, .86, .53], 5); ponto([.3, 1.34, .52], [.36, .94, .52], 3);
    for (const s of [-1, 1]) { tora([s * .34, .7, .12], [s * .74, .7, .12], .1, ferro, .1, {}, 8); oval(ferro, [s * .76, .7, .12], [.09, .18, .18], 8); }
    return { coroa: [1.8, .14, .7], anda: 'tardigrado', pe: 1.5 };
  },
  // Cérbero: cachorrão de quatro patas com três cabeças, coleira de pontas e o rabo em brasa
  cerbero(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, quatro, rabo, abre, branco, preto } = pecas(o, r, bravo), pelo = fosco(A.cor), breu = fosco(B.cor), claro = fosco('#c25a63'), ferro = mat('#c4ccd6', .28, .85, .1);
    oval(pelo, [0, -.06, -.66], [.56, .54, .82], 16); oval(pelo, [0, .06, .04], [.86, .68, .6], 17); oval(claro, [0, -.24, .38], [.5, .4, .36], 10);
    quatro(pelo, ferro, { pe: 1.28, x: .5, y: -.24, zf: .3, zt: -1.06, gr: .22, abre: .1 });
    [[-1.06, .64, .7], [0, 1.02, .98], [1.06, .64, .7]].forEach(([x, y, z], i) => {
      tora([x * .34, .14, .22], [x * .9, y - .1, z - .24], .27, pelo, .23, {}, 9); anel(breu, [x * .72, (y + .14) * .62, (z + .2) * .56], .28, .085, [PI / 2 - .7, 0, -x * .5], {}, 13); for (let j = -1; j <= 1; j++) pico([x * .72 + j * .2, (y + .14) * .62, (z + .2) * .56 + .2], [x * .72 + j * .36, (y + .14) * .62 - .04, (z + .2) * .56 + .42], .06, ferro, { seg: 4 });
      oval(pelo, [x, y, z], [.42, .38, .38], 13); tora([x, y - .04, z + .2], [x * 1.04, y - .1, z + .78], .21, claro, .13, {}, 9); oval(preto, [x * 1.04, y - .04, z + .84], [.11, .09, .08], 6);
      tora([x, y - .24, z + .14], [x * 1.04, y - .42, z + .66], .14, pelo, .08, { mv: abre(y - .2, z + .14) }, 7);
      for (const s of [-1, 1]) { pico([x + s * .24, y + .24, z - .06], [x + s * .46, y + .74, z - .18], .16, breu, { seg: 4 }); olho([x + s * .18, y + .14, z + .32], .11, s, '#ffd43b'); pico([x + s * .12, y - .17, z + .66], [x + s * .13, y - .38, z + .68], .052, branco, { seg: 4 }); }
    });
    { const mv = rabo(1.3, 1.1); tora([0, .06, -1.38], [0, .34, -1.9], .15, pelo, .11, { mv }, 8); tora([0, .34, -1.9], [0, .9, -2.2], .11, breu, .08, { mv }, 7); for (const [x, y, z, q] of [[0, 1.56, -2.34, .2], [.28, 1.3, -2.36, .13], [-.28, 1.24, -2.3, .13]]) pico([0, .86, -2.2], [x, y, z], q, luz(x ? '#ffd43b' : '#ff6a2b', 1.8), { mv }); }
    return { coroa: [1.85, .9, .66], anda: 'quadru', vira: .9, pe: 1.28, semMarca: ['chama'] };
  },
  // Aranhinha (miúdo): bunda redonda, cabeça com quatro olhos vermelhos e oito patas dobradas
  aranhinha(o, r, A, B, bravo) {
    const { oval, tora, pico, anda, branco } = pecas(o, r, bravo), pelo = fosco(A.cor), perna = fosco(B.cor), olhoV = luz('#ff3b30', 2.2);
    oval(pelo, [0, .08, -.56], [.68, .6, .74], 14); oval(fosco('#e8dff8'), [0, .64, -.6], [.17, .09, .28], 7); oval(pelo, [0, -.02, .42], [.46, .4, .44], 12);
    for (const [x, y, q] of [[-.16, .16, .13], [.16, .16, .13], [-.35, .08, .07], [.35, .08, .07]]) oval(olhoV, [x, y, .8], [q, q, q * .7], 6);
    for (const s of [-1, 1]) { pico([s * .12, -.2, .78], [s * .1, -.5, .9], .09, branco, { seg: 4 }); [[.34, .98], [.14, .36], [-.08, -.32], [-.3, -1.06]].forEach(([z, zt], i) => { const a = [s * .32, -.1, z + .2], j = [s * 1.14, .62, zt * .86], t = [s * 1.56, -1.04, zt * 1.3], mv = anda(a, t, (i + (s > 0 ? 1 : 0)) % 2 * PI); tora(a, j, .11, perna, .085, { mv }, 5); tora(j, t, .085, perna, .04, { mv }, 5); }); }
    return { coroa: [1.1, .2, .6], anda: 'quadru', vira: .95, pe: 1.08 };
  },
});
// ---------- mundo 10, Fim do Mundo (e o Agoureiro): robô, pedra em chamas, sombra, o titã de ferro, Tifão e o abutre ----------
Object.assign(PROPRIO, {
  // Robô: caixa no corpo e na cabeça, visor aceso, antena, pernas de pistão, uma garra e um canhão
  robo(o, r, A, B, bravo) {
    const { oval, tora, pico, caixa, anel, anda, gesto, mao } = pecas(o, r, bravo), lata = mat(A.cor, .28, .8, .12), escuro = mat(B.cor, .35, .7, .08), junta = mat('#2a2f38', .4, .6), aceso = luz('#ff4a3a', 2.4), visor = mat('#0c1018', .15, .3);
    for (const s of [-1, 1]) { const mv = anda([s * .32, -.42, 0], [s * .42, -1.35, 0], s > 0 ? 0 : PI); tora([s * .32, -.42, 0], [s * .36, -.86, .14], .15, junta, .15, { mv }, 8); tora([s * .36, -.86, .14], [s * .4, -1.24, 0], .19, lata, .16, { mv }, 8); caixa(escuro, [s * .42, -1.34, .12], [.44, .2, .62], { mv }, .07); }
    caixa(junta, [0, -.4, 0], [.62, .22, .4], {}, .06); caixa(lata, [0, .12, 0], [1.12, .82, .74], {}, .16); caixa(escuro, [0, .1, .38], [.62, .44, .06], {}, .03); for (const [x, c] of [[-.18, '#63ffd0'], [0, '#ffd43b'], [.18, '#ff4a3a']]) oval(luz(c, 2), [x, .18, .43], [.065, .065, .05], 6); for (const y of [-.02, -.1]) tora([-.22, y, .43], [.22, y, .43], .022, junta, .022, {}, 4);
    tora([0, .5, 0], [0, .7, 0], .16, junta, .16, {}, 8); caixa(lata, [0, .98, .04], [.84, .6, .66], {}, .16); caixa(visor, [0, 1.02, .38], [.66, .22, .08], {}, .03); for (const s of [-1, 1]) { oval(aceso, [s * .17, 1.02, .43], [.1, .08, .05], 7); o.cil(r * .15, r * .15, r * .16, escuro, { pos: [s * r * .5, r * .98, 0], rot: [0, 0, PI / 2] }, 10); }
    tora([0, 1.28, 0], [0, 1.72, 0], .045, junta, .045, {}, 5); oval(aceso, [0, 1.8, 0], [.13, .13, .13], 7);
    for (const s of [-1, 1]) { const om = [s * .72, .34, 0], co = [s * 1.02, -.02, .12], h = [s * 1.06, -.28, .52], mv = gesto(om, h, s); oval(escuro, om, [.24, .24, .24], 9, { mv }); tora(om, co, .1, junta, .1, { mv }, 7); tora(co, h, .15, lata, .19, { mv }, 8); }
    { const h = [1.06, -.28, .52], m = { mv: mao(1) }; tora(h, [1.08, -.26, 1.22], .22, escuro, .24, m, 10); oval(aceso, [1.08, -.26, 1.26], [.13, .13, .07], 7, m); }
    { const h = [-1.06, -.28, .52], m = { mv: mao(-1) }; oval(junta, h, [.16, .16, .16], 7, m); for (const q of [-1, 1]) { tora(h, [h[0] + q * .26, h[1] + q * .08, h[2] + .26], .07, lata, .065, m, 5); pico([h[0] + q * .26, h[1] + q * .08, h[2] + .26], [h[0] + q * .04, h[1], h[2] + .62], .075, lata, { seg: 4, mv: mao(-1) }); } }
    return { coroa: [1.9, 0, .6], anda: 'dupla', pe: 1.44 };
  },
  // Meteoro vivo: rocha cheia de quinas e crateras, com brilho nas rachaduras e o rastro de fogo atrás
  meteoro(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, rabo, abre, branco, preto } = pecas(o, r, bravo), rocha = fosco('#6d4b3a'), sombra = fosco('#41291f'), brasa = luz('#ff7a1a', 2), amarelo = luz('#ffd43b', 1.9);
    o.add(new T.DodecahedronGeometry(r * .92, 0), rocha, { pos: [0, 0, r * .15], rot: [.3, .5, .1] });
    for (const [p, q] of [[[-.6, .42, -.15], .46], [[.68, .2, -.25], .4], [[.3, -.56, .3], .42], [[-.5, -.4, .35], .34], [[.1, .66, -.35], .38]]) o.add(new T.DodecahedronGeometry(r * q, 0), sombra, { pos: p.map(v => v * r), rot: [p[0], p[1] * 2, 0] });
    for (const [a, b] of [[[-.5, .5, .74], [-.14, .2, 1]], [[.56, .46, .72], [.3, .72, .66]], [[-.62, -.12, .84], [-.3, -.4, .96]], [[.44, -.16, .96], [.66, -.44, .72]]]) tora(a, b, .055, brasa, .025, {}, 4);
    for (const [x, y, z] of [[-.62, .72, .06], [.52, .84, -.12], [.9, -.26, .2]]) { anel(sombra, [x, y, z], .18, .065, [PI / 2 - y, x, 0], {}, 9); oval(brasa, [x * .96, y * .96, z], [.09, .09, .09], 5); }
    for (const s of [-1, 1]) olho([s * .31, .14, 1], .22, s, '#fff36b'); oval(amarelo, [0, -.3, .98], [.3, .14, .1], 9); for (const x of [-.16, 0, .16]) pico([x, -.18, 1.04], [x, -.34, 1.1], .06, sombra, { seg: 4 });
    for (const [x, y, z, q, m] of [[0, .42, -2.6, .62, brasa], [-.55, .2, -2.1, .42, amarelo], [.55, .14, -2.15, .4, amarelo], [-.2, .88, -1.9, .38, amarelo], [.36, -.4, -1.8, .36, brasa], [-.4, -.46, -1.7, .32, brasa]]) pico([x * .5, y * .45, -.45], [x, y, z], q, m, { seg: 6, mv: rabo(.4, 2.2, x * 4) });
    return { coroa: [1.7, .1, .65], anda: 'flagelo', vira: .95, pe: 1.3, semMarca: ['chama'] };
  },
  // Sombra do vazio: vulto encapuzado sem pés, braços de fumaça, olhos acesos, estrelas por dentro e o anel
  sombravazio(o, r, A, B, bravo) {
    const { P, sg, oval, tora, pico, anel, bate, preto } = pecas(o, r, bravo), manto = mat('#2b1a63', .5, 0, .45), breu = mat('#0a0620', .7), borda = mat(A.cor, .35, 0, .55), estrela = luz('#ffffff', 2), olhoV = luz('#6ffcff', 2.6);
    o.torno([[.62, -.55], [.74, -.12], [.72, .34], [.66, .78], [.5, 1.14], [.22, 1.36], [0, 1.42]].map(([x, y]) => [x * r, y * r]), manto, {}, sg(18));
    pico([0, 1.24, -.1], [0, 1.82, -.62], .34, manto, { seg: 8, mv: bate([0, 1.3, 0], [0, 1.8, -.62], 0, .6) });
    oval(breu, [0, .74, .5], [.46, .44, .26], 14); anel(borda, [0, .74, .66], .46, .06, [0, 0, 0], {}, 18); for (const s of [-1, 1]) oval(olhoV, [s * .2, .8, .76], [.13, .08, .05], 7);
    for (let i = 0; i < 7; i++) { const a = i * PI2 / 7, mv = bate([0, -.4, 0], [C(a) * 1.2, -1.3, S(a) * 1.2], a * 2, 1.1), p0 = [C(a) * .5, -.46, S(a) * .5], p1 = [C(a + .3) * .82, -.86, S(a + .3) * .82], p2 = [C(a) * 1.04, -1.14, S(a) * 1.04]; tora(p0, p1, .22, i % 2 ? manto : borda, .13, { mv }, 7); tora(p1, p2, .13, i % 2 ? manto : borda, .02, { mv }, 7); }
    for (const s of [-1, 1]) { const a = [s * .62, .36, .06], c = [s * 1.18, .08, .34], d = [s * 1.34, .34, .86], mv = bate(a, d, s * 2, .8); tora(a, c, .2, manto, .13, { mv }, 7); tora(c, d, .13, borda, .06, { mv }, 7); for (const q of [-1, 0, 1]) pico(d, [d[0] + s * .06 + q * .14, d[1] - .04 + q * .06, d[2] + .36], .045, borda, { seg: 4, mv }); }
    for (const [x, y, z] of [[-.34, .22, .66], [.4, -.02, .64], [-.1, -.3, .7], [.54, .52, .44], [-.58, .6, .34], [.1, 1.22, .3], [-.64, -.2, .34]]) oval(estrela, [x, y, z], [.055, .055, .055], 5);
    anel(mat('#b197fc', .25, .5, .6), [0, .06, 0], 1.25, .05, [PI / 2 - .34, .16, 0], { fx: [0, 0, 1.2, 0] }, 26);
    return { coroa: [1.95, -.2, .6], anda: 'flagelo', vira: .6, pe: 1.4 };
  },
  // Titã de Ferro: gigante de chapas rebitadas, ombreiras enormes, a fornalha acesa no peito e os punhos de martelo
  tita(o, r, A, B, bravo) {
    const { oval, tora, pico, caixa, anel, anda, gesto, mao } = pecas(o, r, bravo), ferro = mat(A.cor, .3, .85, .1), escuro = mat(B.cor, .38, .75, .06), rebite = mat('#dfe6ee', .2, .9, .15), fogo = luz('#ff8a1a', 2.4), brilho = luz('#ffd43b', 2.4);
    for (const s of [-1, 1]) { const mv = anda([s * .4, -.5, 0], [s * .52, -1.45, 0], s > 0 ? 0 : PI); tora([s * .38, -.48, 0], [s * .46, -.9, .06], .22, escuro, .24, { mv }, 9); caixa(ferro, [s * .5, -1.12, .04], [.52, .5, .56], { mv }, .13); caixa(escuro, [s * .52, -1.4, .14], [.62, .22, .8], { mv }, .08); }
    caixa(escuro, [0, -.46, 0], [.94, .34, .62], {}, .1); caixa(ferro, [0, .2, 0], [1.42, .96, .9], {}, .26);
    anel(escuro, [0, .18, .46], .32, .08, [0, 0, 0], {}, 18); oval(fogo, [0, .18, .44], [.28, .28, .08], 12); oval(brilho, [0, .18, .5], [.14, .14, .06], 8); for (const x of [-.14, 0, .14]) tora([x, -.08, .54], [x, .44, .54], .028, escuro, .028, {}, 4);
    for (const [x, y] of [[-.56, .52], [.56, .52], [-.56, -.14], [.56, -.14]]) oval(rebite, [x, y, .46], [.075, .075, .06], 6);
    for (const s of [-1, 1]) {
      const om = [s * .92, .56, 0], co = [s * 1.24, .02, .14], h = [s * 1.3, -.46, .5], mv = gesto(om, h, s), m = { mv: mao(s) };
      oval(ferro, om, [.46, .4, .48], 13, { mv }); anel(escuro, [om[0], om[1] - .1, 0], .42, .06, [PI / 2, 0, -s * .3], { mv }, 14); pico([om[0] + s * .08, om[1] + .3, -.04], [om[0] + s * .34, om[1] + .9, -.14], .15, rebite, { seg: 4, mv });
      tora(om, co, .17, escuro, .15, { mv }, 8); tora(co, h, .16, ferro, .26, { mv }, 9); caixa(escuro, h, [.56, .54, .62], m, .12); for (const q of [-1, 0, 1]) oval(rebite, [h[0] + q * .17, h[1] + .14, h[2] + .33], [.07, .07, .06], 5, m);
    }
    tora([0, .66, 0], [0, .86, .06], .24, escuro, .24, {}, 9); caixa(ferro, [0, 1.06, .1], [.66, .52, .58], {}, .18); caixa(escuro, [0, 1.06, .41], [.5, .14, .06], {}, .02); for (const s of [-1, 1]) { oval(brilho, [s * .13, 1.06, .45], [.08, .055, .04], 6); o.cil(r * .09, r * .12, r * .5, escuro, { pos: [s * r * .42, r * 1.34, -r * .18] }, 8); oval(fogo, [s * .42, 1.62, -.18], [.08, .06, .08], 6); }
    for (let i = -1; i <= 1; i++) tora([i * .12, .9, .4], [i * .12, .78, .4], .03, escuro, .03, {}, 4);
    return { coroa: [1.66, .1, .64], anda: 'tardigrado', pe: 1.5 };
  },
  // Tifão: o pai dos monstros, tronco de gigante sobre duas serpentes, asas de dragão, cabeças de cobra nos ombros e chifres
  tifao(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, gesto, mao, serpe, bate, vela, cara, chamas, onda } = pecas(o, r, bravo), pele = fosco(A.cor), breu = fosco(B.cor), escama = fosco('#7fa83a'), escamaC = fosco('#4f6e1f'), asa = fosco('#8c1020'), chifre = fosco('#ffd9a0');
    for (const s of [-1, 1]) serpe([[s * .26, -.2, 0], [s * .5, -.72, .18], [s * .92, -.98, .34], [s * 1.34, -1.04, -.14], [s * 1.1, -1.04, -.76], [s * .52, -1, -1.04], [s * 1.04, -.86, -1.66]], k => .34 - k * k * .26, escama, escamaC, 13, onda, 2);
    oval(breu, [0, -.2, 0], [.48, .34, .4], 11); oval(pele, [0, .28, 0], [.68, .64, .46], 15); anel(M.ouro, [0, -.14, 0], .46, .08); oval(luz('#ffd43b', 2), [0, .26, .46], [.17, .17, .08], 9);
    for (const s of [-1, 1]) {
      const a = [s * .66, .48, 0], c = [s * 1.04, .06, .26], d = [s * .96, .12, .9], mv = gesto(a, d, s); tora(a, c, .2, pele, .17, { mv }, 8); tora(c, d, .17, pele, .13, { mv }, 8); oval(breu, d, [.19, .19, .19], 8, { mv: mao(s) });
      // asas de dragão atrás
      const om = [s * .34, .66, -.36], cot = [s * 1.34, 1.74, -.66], fim = [s * 2.5, 1.3, -.8], mw = bate(om, fim, s, 1.2); tora(om, cot, .11, breu, .08, { mv: mw }, 6); tora(cot, fim, .08, breu, .02, { mv: mw }, 5); vela([cot, om, [s * .56, .02, -.6], [s * 1.02, .5, -.76], [s * 1.34, -.04, -.9], [s * 1.62, .6, -.84], [s * 2.14, .28, -.94], [s * 2.1, .86, -.84], fim], asa, { mv: mw });
      // cobra saindo do ombro
      const p0 = [s * .6, .72, .04], p1 = [s * 1.12, 1.14, .24], p2 = [s * 1.06, 1.04, .72], mc = bate(p0, p2, s * 3, .8); tora(p0, p1, .16, escama, .13, { mv: mc }, 7); tora(p1, p2, .13, escama, .12, { mv: mc }, 7); oval(escama, p2, [.17, .14, .23], 9, { mv: mc }); for (const q of [-1, 1]) oval(luz('#ffe45c', 2), [p2[0] + q * .09, p2[1] + .08, p2[2] + .14], [.05, .05, .04], 5, { mv: mc });
    }
    oval(pele, [0, 1.12, .12], [.48, .46, .44], 15); cara([0, 1.1, .16], .46, 'presas', '#ffe14d', .25);
    for (const s of [-1, 1]) { const p = [[s * .3, 1.44, .12], [s * .66, 1.78, .06], [s * .66, 2.2, .24]]; tora(p[0], p[1], .15, chifre, .1, {}, 7); pico(p[1], p[2], .1, chifre, { seg: 6 }); }
    chamas([0, 1.48, -.04], .85, .34, 5);
    return { coroa: [1.7, .26, .6], anda: 'serpente', vira: .7, pe: 1.4, semMarca: ['chama'] };
  },
  // Nanorrobô (miúdo): casquinha de metal com um olho vermelho e quatro perninhas de inseto mecânico
  nanobot(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, anda, caixa } = pecas(o, r, bravo), metal = mat(A.cor, .28, .8, .14), escuro = mat(B.cor, .35, .7, .1), aceso = luz('#ff4a2a', 2.6);
    o.cil(r * .55, r * .78, r * .42, metal, { pos: [0, r * .2, 0] }, 6); o.cil(r * .78, r * .5, r * .3, escuro, { pos: [0, -r * .14, 0] }, 6);
    oval(escuro, [0, .14, .62], [.36, .34, .2], 10); oval(aceso, [0, .14, .8], [.21, .2, .09], 8);
    for (const s of [-1, 1]) for (const [z, f] of [[.45, 0], [-.45, PI]]) { const a = [s * .6, -.08, z], j = [s * 1.24, .46, z * 1.7], t = [s * 1.46, -.96, z * 2.1], mv = anda(a, t, f + (s > 0 ? PI : 0)); tora(a, j, .11, escuro, .09, { mv }, 5); tora(j, t, .09, metal, .035, { mv }, 5); oval(metal, j, [.14, .14, .14], 6, { mv }); }
    tora([0, .4, 0], [0, .92, -.12], .04, escuro, .03, {}, 4); oval(aceso, [0, .96, -.13], [.09, .09, .09], 5);
    return { coroa: [1.2, 0, .6], anda: 'quadru', vira: .8, pe: 1 };
  },
  // Agoureiro: abutre de tempestade, asas enormes, pescoço pelado com colar de penas e bico em gancho
  agoureiro(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, anel, olho, bate, rabo } = pecas(o, r, bravo), pena = fosco('#3a2a72'), ponta_ = fosco(B.cor), clara = fosco(A.cor), pele = fosco('#e3a0ae'), bico = fosco('#ffd43b'), colar = fosco('#e6dcff'), pata = fosco('#d9a23a');
    oval(pena, [0, -.14, -.16], [.52, .5, .7], 13);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) { const a = [s * .34, .12 - i * .05, .02 - i * .14], b = [s * (2.45 - i * .22), .72 - i * .2, -.2 - i * .34], mv = bate(a, b, s, 1.2); folha(a, b, .3 - i * .022, .05, i % 2 ? clara : pena, { mv }); if (i < 2) pico([b[0] * .92, b[1] * .93, b[2]], [b[0] * 1.14, b[1] + .12, b[2] - .1], .11, ponta_, { seg: 4, mv }); }
      tora([s * .26, -.52, .02], [s * .34, -.98, .2], .08, pata, .06, {}, 6); for (const dx of [-.18, 0, .18]) pico([s * .34, -.98, .2], [s * .34 + dx, -1.16, .52], .055, ponta_, { seg: 4 });
    }
    { const mv = rabo(.7, 1.1); for (const x of [-.42, 0, .42]) folha([x * .2, -.18, -.74], [x, -.3, -1.76], .2, .05, x ? ponta_ : pena, { mv }); }
    for (let i = 0; i < 11; i++) { const a = i * PI2 / 11; pico([C(a) * .22, .28, .34 + S(a) * .2], [C(a) * .62, .2 - .1 * S(a), .34 + S(a) * .52], .15, colar, { seg: 4 }); }
    tora([0, .28, .34], [0, .78, .56], .2, pele, .15, {}, 9); tora([0, .78, .56], [0, .98, .9], .15, pele, .14, {}, 8); oval(pele, [0, 1.02, .94], [.33, .3, .36], 13);
    tora([0, 1.02, 1.2], [0, .9, 1.54], .19, bico, .11, {}, 8); pico([0, .92, 1.52], [0, .5, 1.66], .12, bico, { seg: 6 }); tora([0, .82, 1.16], [0, .72, 1.42], .09, ponta_, .04, {}, 5);
    for (const s of [-1, 1]) olho([s * .22, 1.12, 1.16], .13, s, '#fff36b'); pico([0, 1.24, .8], [0, 1.56, .46], .1, ponta_, { seg: 4 });
    return { coroa: [1.6, .7, .55], anda: 'flagelo', vira: .7, pe: 1.3 };
  },
});
// monta o corpo do bicho; devolve null para quem não é dos dez mundos. "inteiro" = já traz pernas e braços; "bola" = falta o rosto e os membros
// ---------- hordas 26 a 100: os quatro que têm nome de bicho saem com o corpo desse bicho (quem escolhe é o animalDe do lotes.js) ----------
Object.assign(PROPRIO, {
  // Pulga: corpo alto e estreito em gomos, cabeça pequena com o ferrão de sugar e as pernas de pulo enormes
  pulga(o, r, A, B, bravo) {
    const { oval, tora, pico, anel, olho, anda, antenas } = pecas(o, r, bravo), casca = fosco(A.cor), lombo = fosco(B.cor);
    oval(casca, [0, .02, -.3], [.46, .8, .84], 16); for (const z of [-.72, -.36, 0]) anel(lombo, [0, .02, z], Math.sqrt(1 - ((z + .3) / .9) ** 2), .055, [0, 0, 0], { esc: [.47, .8, 1] }, 18);
    oval(casca, [0, .12, .68], [.36, .44, .36], 12); tora([0, -.18, .92], [0, -.66, 1.3], .09, lombo, .045, {}, 6);
    for (let i = 0; i < 4; i++) pico([0, .7 - i * .06, .05 - i * .27], [0, 1.02 - i * .09, -.22 - i * .3], .07, lombo, { seg: 3 });
    for (const s of [-1, 1]) {
      olho([s * .24, .32, .94], .17, s);
      const q = [s * .34, -.24, -.4], j = [s * .96, .82, -1.3], t = [s * .9, -1.14, -.56], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, j, .25, casca, .11, { mv }); tora(j, t, .1, lombo, .07, { mv }); oval(lombo, t, [.12, .08, .22], 6, { mv });
      for (const [z, ff] of [[.42, PI], [.06, 0]]) { const a = [s * .28, -.4, z], d = [s * .82, -1.14, z + .4], c = [s * .76, -.46, z + .06], m = anda(a, d, ff + (s > 0 ? 0 : PI)); tora(a, c, .1, casca, .08, { mv: m }, 6); tora(c, d, .08, lombo, .05, { mv: m }, 6); }
    }
    antenas(lombo, [.14, .5, .86], [.4, .92, 1.16], .045, .08);
    return { coroa: [1.05, .45, .7], anda: 'quadru', vira: 1.05, pe: 1.2 };
  },
  // Grilo: cabeçona, antenas compridíssimas jogadas para trás, pernas de pulo, asas deitadas e os dois rabichos
  grilo(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, olho, anda, bate, rabo, preto, branco } = pecas(o, r, bravo), casca = fosco(A.cor), lombo = fosco(B.cor), asa = mat('#fff1c2', .25, 0, .35);
    oval(casca, [0, -.06, -.42], [.5, .42, .94], 15); oval(casca, [0, .06, .28], [.54, .46, .4], 12); oval(casca, [0, .34, .74], [.58, .54, .5], 16); for (const s of [-1, 1]) pico([s * .14, -.04, 1.12], [s * .03, -.26, 1.32], .09, lombo, { seg: 4 });
    for (const s of [-1, 1]) {
      olho([s * .34, .52, 1.08], .19, s);
      folha([s * .12, .36, .14], [s * .36, .26, -1.56], .24, .045, asa, { mv: rabo(.2, 1.6) });
      const q = [s * .36, -.14, -.5], j = [s * 1.04, 1, -1.22], t = [s * 1.06, -1.1, -.7], mv = anda(q, t, s > 0 ? 0 : PI); tora(q, j, .22, casca, .11, { mv }); tora(j, t, .1, lombo, .07, { mv }); oval(lombo, t, [.13, .09, .22], 6, { mv });
      for (const [z, ff] of [[.5, PI], [.14, 0]]) { const a = [s * .32, -.28, z], d = [s * 1.06, -1.1, z + .42], c = [s * .86, -.12, z + .2], m = anda(a, d, ff + (s > 0 ? 0 : PI)); tora(a, c, .1, casca, .08, { mv: m }, 6); tora(c, d, .08, lombo, .05, { mv: m }, 6); }
      pico([s * .2, -.08, -1.26], [s * .5, .02, -1.94], .08, lombo, { seg: 4, mv: rabo(1.2, .8) });
      const p = [[s * .18, .84, .96], [s * .66, 1.7, .72], [s * 1.04, 1.86, -.3], [s * 1.22, 1.46, -1.16]], ma = bate(p[0], p[3], s * 2, .5); for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .05 - i * .008, lombo, .042 - i * .008, { mv: ma }, 5);
    }
    return { coroa: [1.02, .72, .75], anda: 'quadru', vira: 1.05, pe: 1.15 };
  },
  // Verme: gomos em fila fazendo S, a cabeça erguida com a boca redonda de dentinhos
  verme(o, r, A, B, bravo) {
    const { oval, pico, olho, onda, anel, branco, vinho } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor);
    const pts = [[0, .18, .66], [0, -.22, .4], [.14, -.5, .02], [.42, -.55, -.4], [.4, -.58, -.86], [.02, -.6, -1.18], [-.38, -.62, -1.44], [-.46, -.64, -1.84], [-.2, -.66, -2.14]];
    pts.forEach((p, i) => { const q = .46 - i * .034; oval(i % 2 ? pele : fosco(A.cor), p, [q, q, q], 12, { mv: onda }); anel(lombo, p, q * .99, .045, [i < 2 ? PI / 3 : 0, i > 2 && i < 6 ? .6 : 0, 0], { mv: onda }, 13); });
    oval(pele, [0, .6, .9], [.56, .52, .52], 16); oval(vinho, [0, .42, 1.34], [.24, .2, .12], 10); for (let i = 0; i < 7; i++) { const a = i * PI2 / 7; pico([C(a) * .22, .42 + S(a) * .18, 1.4], [C(a) * .07, .42 + S(a) * .05, 1.5], .055, branco, { seg: 4 }); }
    for (const s of [-1, 1]) olho([s * .25, .84, 1.28], .19, s);
    return { coroa: [1.26, .7, .66], anda: 'serpente', vira: 1.05, pe: 1.05 };
  },
  // Camaleão: lagarto de crista no lombo, capacete na cabeça, olhos saltados, língua e o rabo enrolado
  camaleao(o, r, A, B, bravo) {
    const { oval, tora, pico, folha, anel, quatro, rabo, preto, branco } = pecas(o, r, bravo), pele = fosco(A.cor), lombo = fosco(B.cor), clara = fosco('#fff0d0');
    oval(pele, [0, -.02, -.22], [.46, .6, .86], 16); oval(clara, [0, -.26, -.16], [.38, .38, .74], 11);
    for (const [y, z] of [[.56, .2], [.62, -.14], [.58, -.48], [.44, -.78]]) pico([0, y - .1, z], [0, y + .28, z - .1], .1, lombo, { seg: 4 }); for (const s of [-1, 1]) for (const z of [-.62, -.24, .14]) tora([s * .43, .28, z], [s * .45, -.2, z - .12], .055, lombo, .025, {}, 5);
    quatro(pele, lombo, { pe: 1.12, x: .42, y: -.24, zf: .3, zt: -.74, gr: .16, abre: .28 });
    oval(pele, [0, .36, .72], [.46, .46, .52], 15); folha([0, .52, .7], [0, 1.34, .02], .3, .14, lombo); tora([0, .32, .96], [0, .16, 1.56], .3, pele, .12, {}, 9); tora([-.02, .1, 1.1], [0, .08, 1.54], .04, preto, .03, {}, 4);
    for (const s of [-1, 1]) { const c = [s * .46, .5, .92], mv = () => [6, 0, 0, c[1] * K40(r)]; oval(clara, c, [.26, .26, .26], 11, { mv }); oval(pele, [s * .58, .5, .99], [.16, .18, .18], 9, { mv }); oval(preto, [s * .68, .51, 1.06], [.075, .085, .085], 6, { mv }); oval(luz('#ffffff', 2), [s * .73, .56, 1.08], [.03, .03, .03], 4, { mv }); if (bravo) tora([s * .7, .86, .8], [s * .26, .74, 1.2], .06, preto, .05, {}, 4); }
    { const mv = rabo(1.9, 3); let p = [0, -.08, -.96]; for (let i = 0; i <= 12; i++) { const a = i * .68, R = .62 * (1 - i / 15), q = [.46 - C(a) * R, -.2 + i * .022, -1.54 - S(a) * R]; tora(p, q, .19 - i * .011, i % 3 ? pele : lombo, .179 - i * .011, { mv }, 7); p = q; } }
    return { coroa: [1.45, .55, .6], anda: 'quadru', vira: 1.1, pe: 1.12 };
  },
});
export function corpoDoMundo(o, r, id, A, B, bravo) {
  if (TEROPODE[id]) return teropode(o, r, id, A, B, bravo);
  if (PROPRIO[id]) return { pronto: true, inteiro: true, bola: false, esc: [1, 1, 1], ...PROPRIO[id](o, r, A, B, bravo) };
  if (id === 'abobora') { o.bola(r * .9, A, {}, 14); PECA.gomos(o, r, B, '#ff922b'); return { pronto: false, esc: [1, 1, 1], bola: true }; }
  if (id === 'disco') { const e = [.85, .85, .85]; o.bola(r, A, { esc: e, fx: [.01, 0, 0, 0] }, 20); PECA.cupula(o, r, B, '#8fa3b8'); PECA.antena(o, r, B); return { pronto: false, esc: e, bola: true }; }
  return null;
}
