// Os corpos da escada dos 100 (26/12/2026): cada bicho com silhueta própria e tamanho pelo lugar na escada, do mais fraco (1) ao mais forte (100).
// Medidas em raios: frente = +z, cima = +y. No jogo a câmera olha de 64 graus: orelha, chifre e rabo deitam para trás para aparecer.
import { Obra, M, mat, luz } from './kit.js?v=8d95c0f110';
import { corpoDoMundo, pecasDeBicho } from './mundos3d.js?v=8d95c0f110';
import { modeloBicho, modeloNecro, poeCoroa } from './bichos3d.js?v=8d95c0f110';
import { MODELO_NOVO } from './chefes3d.js?v=8d95c0f110';
import { TAMANHO } from './tamanhos100.js?v=8d95c0f110';
const PI = Math.PI, S = Math.sin, C = Math.cos, F = (c, e = .2) => mat(c, .5, 0, e);
const CORPO = {
  // rabo maior que o corpo, enrolado por cima; corre de quatro com a noz na boca
  esquilo(k) {
    const { oval, tora, pico, folha, olho, quatro, rabo, preto } = k, pelo = F('#d9622b'), claro = F('#ffe3b8'), esc = F('#8a3a18'), noz = F('#8a5a2a');
    oval(pelo, [0, .02, -.15], [.46, .46, .82], 14); oval(claro, [0, -.16, .1], [.36, .34, .6], 9); oval(pelo, [0, .42, .78], [.44, .42, .48], 14); oval(claro, [0, .28, 1.08], [.26, .22, .26], 9); oval(preto, [0, .38, 1.34], [.08, .07, .07], 6);
    for (const s of [-1, 1]) { olho([s * .27, .58, 1.06], .17, s); pico([s * .24, .72, .66], [s * .42, 1.35, .42], .17, esc, { seg: 5 }); oval(pelo, [s * .36, -.2, -.6], [.24, .42, .42], 9); }
    quatro(pelo, esc, { pe: 1.05, x: .32, y: -.2, zf: .42, zt: -.66, gr: .14 });
    oval(noz, [0, .06, 1.42], [.25, .27, .25], 9); oval(esc, [0, .22, 1.42], [.29, .13, .29], 9);
    const mv = rabo(.8, 1.4); [[.1, -.95, .3], [.55, -1.3, .42], [1.12, -1.45, .54], [1.7, -1.25, .56], [2.08, -.78, .44], [2.05, -.35, .27]].forEach(([y, z, q], i) => oval(i > 4 ? claro : i % 2 ? esc : pelo, [0, y, z], [q * .82, q, q], 11, { mv }));
    return { anda: 'quadru', vira: 1.05, pe: 1.05 };
  },
  // corpo de besouro comprido, asas abertas em X e a lâmpada atrás
  vagalume(k) {
    const { oval, tora, folha, olho, anda, bate, anel } = k, casca = F('#5b3fa8'), esc = F('#2a2050'), asa = mat('#cfe6ff', .15, 0, .55), acesa = luz('#eaff3c', 2.1), fio = luz('#ffe45c', 2.4);
    oval(esc, [0, .06, .1], [.4, .38, .5], 12); oval(casca, [0, .16, .72], [.42, .38, .36], 13); oval(acesa, [0, -.02, -.98], [.5, .48, .82], 15, { mv: () => [4, .6, 0, k.K] }); for (const z of [-.62, -1.05]) anel(esc, [0, -.02, z], z < -1 ? .5 : .46, .05, [0, 0, 0], {}, 15);
    for (const s of [-1, 1]) {
      olho([s * .27, .34, .98], .25, s);
      const a = [s * .2, .36, .28], b = [s * 1.5, .95, .55]; folha(a, b, .3, .09, casca, { mv: bate(a, b, s, .5) }, 10);
      const c = [s * .2, .32, .02], d = [s * 1.75, .62, -.75]; folha(c, d, .36, .03, asa, { mv: bate(c, d, s, 1.5) }, 10);
      const p = [[s * .16, .48, .9], [s * .5, .72, 1.25], [s * .32, .9, 1.45], [s * .78, 1.12, 1.85]], mv = bate(p[0], p[3], s, .4); for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .06, fio, .06, { mv }, 5);
      for (const [z, f] of [[.38, 0], [.1, PI], [-.2, 0]]) { const q = [s * .25, -.15, z], j = [s * .62, -.42, z * 1.3], t = [s * .5, -.9, z * 1.7], m = anda(q, t, f + (s > 0 ? PI : 0)); tora(q, j, .07, esc, .055, { mv: m }, 5); tora(j, t, .055, esc, .035, { mv: m }, 5); }
    }
    return { anda: 'flagelo', vira: .95, pe: 1.35 };
  },
  // naja: capuz aberto em pé e o corpo ondulando atrás; no capuz, a estrela de magia
  cobra(k) {
    const { P, oval, tora, pico, folha, olho, serpe, rabo } = k, pele = F('#8b3fe0'), faixa = F('#ffd23c', .3), claro = F('#f0d6ff'), mv = rabo(.1, 2.6);
    serpe([[0, .95, .3], [0, .3, .45], [.1, -.45, .3], [1, -.68, -.15], [.5, -.7, -.95], [-.8, -.72, -1.15], [-.7, -.74, -2], [.45, -.76, -2.2], [1, -.78, -2.9]], t => .4 * (1 - t) ** .5 + .06, pele, faixa, 18, mv, 3);
    const cap = { rot: [-1.02, 0, 0] }; oval(pele, [0, 1.02, .28], [1.12, .9, .17], 15, cap); oval(claro, [0, .98, .42], [.42, .7, .14], 11, cap);
    for (const s of [-1, 1]) { oval(faixa, [s * .68, 1.12, .34], [.27, .36, .1], 9, cap); oval(k.preto, [s * .68, 1.2, .38], [.13, .18, .08], 7, cap); }
    oval(pele, [0, 1.3, .98], [.46, .32, .54], 14); oval(claro, [0, 1.16, 1.08], [.38, .16, .44], 9);
    for (const s of [-1, 1]) { olho([s * .34, 1.5, 1.12], .25, s, '#fff36b'); pico([s * .14, 1.14, 1.46], [s * .15, .86, 1.5], .06, k.branco, { seg: 4 }); tora([0, 1.12, 1.5], [s * .16, 1.02, 2.1], .05, F('#ff3d5e', .5), .03, {}, 4); }
    return { anda: 'serpente', vira: .95, pe: .95 };
  },
  // baleiinha de chifre: corpo de gota, nadadeiras e cauda em leque, deslizando na neve
  narval(k) {
    const { oval, tora, pico, folha, olho, rabo, anel, bate } = k, pele = F('#4f86b8'), claro = F('#f4fbff', .3), pinta = F('#2f5a86'), marfim = F('#ffe9b0', .35), mv = rabo(.75, 1.5);
    oval(pele, [0, 0, .05], [.68, .56, 1], 17); oval(claro, [0, -.17, .16], [.6, .43, .92], 13); tora([0, -.02, -.65], [0, .1, -1.35], .46, pele, .22, { mv }, 11); tora([0, .1, -1.35], [0, .3, -1.85], .22, pele, .1, { mv }, 9);
    for (const s of [-1, 1]) { folha([s * .02, .3, -1.7], [s * 1.0, .5, -2.3], .3, .08, pele, { mv }, 9); const a = [s * .5, -.22, .3], b = [s * 1.4, -.42, -.25]; folha(a, b, .27, .08, pele, { mv: bate(a, b, s, 1) }, 9); olho([s * .46, .2, .72], .17, s); for (const [x, y, z] of [[.3, .46, -.1], [.12, .5, -.5], [.42, .32, -.45]]) oval(pinta, [s * x, y, z], [.11, .05, .12], 6); }
    pico([0, .3, .85], [0, 1.95, 1.75], .15, marfim, { seg: 7 }); for (const t of [.12, .3, .48]) anel(pinta, [0, .3 + 1.65 * t, .85 + .9 * t], .145 * (1 - t), .03, [-1.07, 0, 0], {}, 9);
    k.o.toro(k.r * .18, k.r * .045, k.preto, { pos: k.P(0, -.02, 1.06), rot: [-.35, 0, PI] }, 10, PI);
    return { anda: 'flagelo', vira: 1, pe: .62 };
  },
  // lebre agachada: coxa enorme, pé comprido e orelhas do tamanho do corpo
  lebre(k) {
    const { oval, tora, pico, folha, olho, anda, bate, branco, preto } = k, pelo = F('#f3ead2'), sombra = F('#c9b48e'), rosa = F('#ff9fb4', .35), brilha = luz('#a8ff3c', 1.7);
    oval(pelo, [0, .02, -.55], [.6, .66, .8], 15); oval(pelo, [0, .1, .2], [.42, .46, .5], 11); oval(pelo, [0, .56, .74], [.42, .42, .46], 14); oval(brilha, [0, .2, -1.38], [.27, .27, .24], 8);
    oval(sombra, [0, .42, 1.1], [.24, .19, .18], 8); oval(rosa, [0, .5, 1.27], [.08, .06, .06], 5); k.caixa(branco, [0, .24, 1.18], [.2, .2, .07], {}, .02);
    for (const s of [-1, 1]) {
      olho([s * .26, .7, 1.02], .17, s);
      const a = [s * .16, .86, .62], b = s < 0 ? [-.5, 2.3, -.15] : [.62, 1.75, .2], mv = bate(a, b, s, .35); folha(a, b, .21, .1, pelo, { mv }, 9); folha([a[0], a[1] + .05, a[2] + .09], [b[0] * .93, b[1] * .95, b[2] + .1], .12, .06, rosa, { mv }, 7);
      if (s > 0) { const c = [1.12, 1.3, .6]; folha([b[0] - .06, b[1] - .1, b[2] - .04], c, .19, .1, pelo, { mv: () => [2, 1, s, .35 * k.K] }, 8); oval(brilha, c, [.13, .13, .13], 6, { mv: () => [2, 1, s, .35 * k.K] }); } else oval(brilha, b, [.14, .14, .14], 6, { mv: () => [2, 1, s, .35 * k.K] });
      const q = [s * .52, -.1, -.55], t = [s * .68, -1, -.05], m = anda(q, t, 0); oval(pelo, [s * .54, -.22, -.6], [.3, .54, .58], 11, { mv: m }); tora([s * .58, -.55, -.85], [s * .66, -.95, -.5], .16, pelo, .13, { mv: m }, 6); oval(sombra, [s * .66, -.97, -.12], [.18, .13, .6], 9, { mv: m });
      const q2 = [s * .24, -.1, .42], t2 = [s * .28, -1, .62], m2 = anda(q2, t2, PI); tora(q2, t2, .14, pelo, .11, { mv: m2 }); oval(sombra, [s * .28, -1, .7], [.13, .1, .2], 7, { mv: m2 });
    }
    return { anda: 'coelho', vira: 1, pe: 1.08 };
  },
  // aranha de gelo: joelhos acima do corpo e cristais nas costas
  aranha(k) {
    const { oval, pico, olho, perninhas, tora } = k, pele = F('#2f7fd0'), esc = F('#173f78'), gelo = mat('#bfe8ff', .08, .1, .5), ponta = mat('#ffffff', .1, .1, .5);
    oval(pele, [0, .22, -.72], [.66, .56, .74], 15); oval(esc, [0, .1, .22], [.44, .36, .44], 12);
    for (const [x, z, h, q] of [[0, -.72, .98, .24], [-.36, -.5, .66, .18], [.36, -.5, .66, .18], [-.28, -1.1, .62, .17], [.28, -1.1, .62, .17]]) pico([x, .55, z], [x * 1.9, .62 + h, z - .28], q, gelo, { seg: 5 });
    perninhas(esc, [.42, .16, -.1, -.38], { pe: .95, x: .3, y: .08, abre: 1.85, gr: .1, alto: .72 });
    for (const s of [-1, 1]) { olho([s * .18, .3, .56], .16, s); oval(luz('#d8f6ff', 1.8), [s * .4, .26, .42], [.08, .08, .08], 6); pico([s * .14, -.05, .58], [s * .08, -.4, .72], .08, ponta, { seg: 4 }); }
    return { anda: 'quadru', vira: .9, pe: .95 };
  },
  // lagarta que mede palmo: a corcova sobe no meio do corpo
  lagarta(k) {
    const { oval, tora, pico, folha, olho, antenas, rabo } = k, A = F('#ff8a26'), B = F('#ffd23c', .28), pe = F('#7a3410'), verde = F('#4fae2f');
    const g = [[-.42, .42, .42], [.1, .02, .42], [.72, -.42, .43], [.92, -.95, .43], [.5, -1.42, .41], [-.12, -1.78, .38], [-.5, -2.25, .33]];
    g.forEach(([y, z, q], i) => { const mv = () => [7, .07 * k.K, i * .9, 0]; oval(i % 2 ? A : B, [0, y, z], [q * 1.12, q, q], 11, { mv }); if (i > 0 && i < 6) pico([0, y + q * .7, z], [0, y + q * 1.75, z - .1], .11, verde, { seg: 4, mv }); });
    oval(A, [0, -.2, .98], [.55, .52, .5], 15); for (const s of [-1, 1]) { olho([s * .24, 0, 1.34], .2, s); for (const [y, z] of [[-.78, .5], [-.78, .22], [-.78, -2.2], [-.72, -1.92]]) oval(pe, [s * .36, y, z], [.14, .16, .15], 6); }
    k.o.toro(k.r * .2, k.r * .045, k.preto, { pos: k.P(0, -.3, 1.44), rot: [-.35, 0, PI] }, 10, PI); antenas(pe, [.18, .2, 1.05], [.55, .85, 1.35], .06, .13);
    return { anda: 'lagarta', vira: 1.05, pe: .88 };
  },
  // pangolim: armadura de folhas sobrepostas da testa à ponta do rabo
  pangolim(k) {
    const { oval, tora, pico, olho, quatro, rabo, preto } = k, pele = F('#c99a62'), cor = [F('#3f8f2a'), F('#6fbf35'), F('#b5dc4a', .28)], mv = rabo(.95, 1.8);
    oval(pele, [0, -.05, -.2], [.66, .56, 1], 14); tora([0, .12, .55], [0, .02, 1.12], .38, pele, .27, {}, 11); tora([0, .02, 1.12], [0, -.16, 1.72], .27, pele, .1, {}, 9); oval(preto, [0, -.16, 1.74], [.09, .08, .07], 5);
    tora([0, -.02, -.95], [0, -.3, -1.75], .45, pele, .26, { mv }, 9); tora([0, -.3, -1.75], [0, -.42, -2.6], .26, pele, .06, { mv }, 7);
    const fila = (y, z, rx, ry, n, comp, larg, op) => { for (let i = 0; i < n; i++) { const a = PI * (i + .5) / n, x = C(a), s = S(a); pico([x * rx * .92, y + s * ry * .92, z + .2], [x * rx * 1.42, y + s * ry * 1.38, z - comp], larg, cor[(i + Math.round(z * 3) + 9) % 3], { seg: 4, ...op }); } };
    fila(.05, .72, .42, .4, 5, .42, .2); fila(0, .36, .62, .54, 6, .5, .24); fila(0, -.05, .7, .6, 7, .55, .25); fila(0, -.48, .68, .56, 6, .55, .25); fila(-.05, -.92, .54, .46, 5, .55, .23, { mv }); fila(-.2, -1.36, .4, .34, 5, .5, .19, { mv }); fila(-.32, -1.82, .27, .24, 4, .5, .15, { mv }); fila(-.4, -2.2, .15, .15, 3, .5, .11, { mv });
    for (const s of [-1, 1]) { olho([s * .24, .2, 1.12], .15, s); oval(pele, [s * .36, .22, .82], [.1, .14, .08], 6); }
    quatro(pele, F('#5a3d20'), { pe: .95, x: .46, y: -.3, zf: .42, zt: -.7, gr: .17 });
    return { anda: 'quadru', vira: 1.05, pe: .95 };
  },
  // espantalho: magro, alto, de braços abertos, cabeça de abóbora acesa e chapéu de palha
  espantalho(k) {
    const { oval, tora, pico, pernas, gesto, mao, anel } = k, lar = F('#ff8a1c', .28), lar2 = F('#e06a0c', .25), pano = F('#4b6fb0'), remendo = F('#e0483a'), palha = F('#ffd76a', .3), pau = F('#6b4423'), fogo = luz('#fff06a', 2.4), o = k.o, r = k.r;
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; oval(i % 2 ? lar : lar2, [C(a) * .3, 1.12, .12 + S(a) * .28], [.36, .5, .36], 9); }
    for (const s of [-1, 1]) pico([s * .27, 1.2, .74], [s * .22, 1.56, .6], .19, fogo, { seg: 3 }); for (const [x, y] of [[-.32, .92], [-.16, .84], [0, .92], [.16, .84], [.32, .92]]) oval(fogo, [x, y, .74 - Math.abs(x) * .2], [.1, .07, .05], 5);
    o.cil(r * .8, r * .84, r * .07, palha, { pos: k.P(0, 1.5, -.3), rot: [-.55, 0, 0] }, 12); o.cone(r * .46, r * .95, palha, { pos: k.P(0, 1.9, -.54), rot: [-.55, 0, .1] }, 9); anel(remendo, [0, 1.58, -.34], .46, .07, [PI / 2 - .55, 0, 0], {}, 14);
    o.cil(r * .3, r * .52, r * 1.05, pano, { pos: k.P(0, .18, 0) }, 8); oval(remendo, [.16, .1, .44], [.15, .17, .06], 6); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; pico([C(a) * .4, -.28, S(a) * .4], [C(a) * .55, -.68, S(a) * .55], .13, i % 2 ? pano : palha, { seg: 4 }); }
    for (const s of [-1, 1]) { const a = [s * .3, .52, 0], b = [s * 1.12, .62, .1], mv = gesto(a, b, s); tora(a, b, .17, pano, .22, { mv }, 7); for (let i = 0; i < 4; i++) { const g = -.7 + i * .47; pico([s * 1.1, .62, .1], [s * (1.1 + .46 * C(g)), .62 + .5 * S(g) - .1, .22], .08, palha, { seg: 4, mv: mao(s) }); } }
    pernas(pau, F('#3a2a1a'), { pe: 1.55, x: .2, y: -.3, gr: .11, pezao: 1.5 });
    return { anda: 'dupla', vira: .6, pe: 1.55 };
  },
  // javali de guerra: pelagem em camadas, ombreiras de ferro, quatro presas com anel de ouro e o coração aceso no lombo (mais vida)
  javali(k) {
    const { oval, tora, pico, folha, olho, quatro, rabo, preto, branco, anel } = k, pelo = F('#8e3f2c'), claro = F('#c4683f'), esc = F('#4a1d18'), rosa = F('#f09a8a', .3), fogo = F('#ff7a2e', .45), brasa = F('#ffc23c', .5), ferro = mat('#8b97a8', .25, .85, .1), couro = F('#5a3418'), ouro = M.ouro, vida = luz('#ff2d44', 1.3);
    oval(pelo, [0, .3, .12], [.86, .86, .84], 17); oval(pelo, [0, -.02, -.82], [.64, .62, .8], 13); oval(esc, [0, -.35, -.2], [.62, .44, 1], 9); oval(pelo, [0, .05, .95], [.54, .52, .58], 14); tora([0, -.1, 1.25], [0, -.2, 1.78], .32, claro, .25, {}, 10); oval(rosa, [0, -.2, 1.8], [.28, .22, .1], 10);
    // pelo em tufos nos flancos e na traseira
    for (const s of [-1, 1]) for (const [x, y, z, q, m] of [[.72, .02, -.2, .2, claro], [.62, .1, -.62, .19, pelo], [.56, 0, -1.02, .18, claro], [.42, .1, -1.38, .16, pelo], [.6, -.28, -.45, .17, esc], [.52, -.3, -.95, .16, esc]]) pico([s * x * .8, y + .12, z + .2], [s * (x + .24), y - .24, z - .42], q, m, { seg: 4 });
    for (const s of [-1, 1]) {
      oval(preto, [s * .1, -.19, 1.9], [.055, .08, .03], 5); olho([s * .32, .34, 1.3], .16, s, '#ffe14d'); tora([s * .52, .58, 1.26], [s * .14, .4, 1.52], .08, esc, .05, {}, 4); pico([s * .4, .0, .95], [s * .74, -.32, .82], .2, claro, { seg: 4 });
      tora([s * .24, -.32, 1.5], [s * .58, -.26, 1.78], .13, branco, .11); pico([s * .56, -.28, 1.76], [s * .7, .44, 2.05], .125, branco, { seg: 6 }); anel(ouro, [s * .44, -.29, 1.67], .13, .04, [0, s * .9, 0], {}, 9); pico([s * .3, -.12, 1.42], [s * .56, .22, 1.62], .08, branco, { seg: 5 });
      folha([s * .36, .48, .86], [s * .9, .86, .56], .19, .07, esc, {}, 7); folha([s * .42, .52, .88], [s * .78, .77, .66], .1, .07, rosa, {}, 5);
      // ombreira de ferro com cravos
      oval(ferro, [s * .66, .62, .16], [.36, .34, .46], 12); anel(ouro, [s * .72, .5, .16], .42, .05, [PI / 2, s * -.55, 0], {}, 14); for (const z of [-.12, .16, .44]) pico([s * .84, .8, z], [s * 1.12, 1.14, z], .1, branco, { seg: 5 });
    }
    anel(ouro, [0, -.36, 1.84], .13, .035, [0, 0, 0], {}, 9);
    anel(couro, [0, .06, -.62], .72, .08, [0, 0, 0], {}, 16);
    // crina de fogo em duas camadas: do focinho ao rabo
    for (let i = 0; i < 7; i++) { const z = .9 - i * .3, y = i < 2 ? .6 + i * .36 : 1.12 - (i - 2) * .14; if (i === 4) continue; for (const s of [-1, 1]) pico([s * .06, y - .14, z], [s * .3, y + .3, z - .36], .15, fogo, { seg: 4 }); pico([0, y - .1, z], [0, y + .56, z - .34], .15, brasa, { seg: 4 }); }
    // coração no lombo, virado para cima
    for (const s of [-1, 1]) oval(vida, [s * .17, .78, -.52], [.24, .13, .24], 9, { rot: [-.25, 0, 0] }); pico([0, .8, -.44], [0, .8, .04], .37, vida, { seg: 4, esc: [1, 1, .38] });
    tora([0, .15, -1.55], [.12, .45, -1.95], .07, esc, .04, { mv: rabo(1.5, .5) }, 5); pico([.1, .4, -1.88], [.2, .75, -2.35], .15, fogo, { seg: 5, mv: rabo(1.5, .5) }); quatro(esc, claro, { pe: 1.15, x: .48, y: -.25, zf: .35, zt: -.95, gr: .2 }); for (const s of [-1, 1]) anel(ferro, [s * .56, -.72, .4], .24, .05, [PI / 2, 0, 0], {}, 9);
    return { anda: 'quadru', vira: 1.05, pe: 1.15 };
  },
  // Toupeirão: corpo de barril deitado e duas pás no lugar das mãos
  toupeirao(k) {
    const { oval, tora, pico, anel, folha, gesto, mao, rabo, quatro, bate, P, o, r } = k, pelo = F('#4b3a72', .24), claro = F('#7b62ad'), pele = F('#ff9f98', .25), unha = F('#fff3d6', .3), nariz = luz('#ff5fa0', 1.1), aba = mat('#ffb52e', .3, .2, .2);
    oval(pelo, [0, .02, -.55], [.95, .8, 1.25], 22); oval(claro, [0, -.3, -.3], [.78, .55, 1.1], 14); oval(pelo, [0, .12, .62], [.68, .6, .62], 18); tora([0, .05, 1.0], [0, .02, 1.55], .36, pele, .2, {}, 11);
    for (let i = 0; i < 11; i++) { const a = i * PI * 2 / 11 + .15, c = [0, .03, 1.58], b = [C(a) * .5, .03 + S(a) * .46, 1.74 - S(a) * .12]; tora(c, b, .11, nariz, .06, { mv: bate(c, b, i, .25) }, 6); }
    oval(F('#c43a6c'), [0, .03, 1.62], [.15, .15, .12], 8);
    for (const s of [-1, 1]) {
      k.olho([s * .36, .46, 1.02], .16, s, '#ffe14d'); const a = [s * .72, -.05, .1], c = [s * 1.32, .05, .45], b = [s * 1.5, -.42, .98], mv = gesto(a, b, s); tora(a, c, .34, pelo, .3, { mv }, 10); tora(c, b, .3, pelo, .3, { mv }, 10);
      oval(pele, [s * 1.52, -.48, 1.15], [.52, .2, .48], 13, { mv: mao(s) }); for (let i = -2; i < 3; i++) pico([s * 1.52 + i * .2, -.46, 1.42 - Math.abs(i) * .07], [s * 1.52 + i * .3, -.6, 2.22 - Math.abs(i) * .15], .13, unha, { seg: 6, mv: mao(s) });
    }
    oval(aba, [0, .58, .5], [.62, .42, .6], 15); anel(mat('#d98a12', .35, .2, .15), [0, .55, .54], .64, .07, [PI / 2 - .15, 0, 0], {}, 20); oval(luz('#fff6c0', 2.2), [0, .82, 1.02], [.17, .17, .12], 9); tora([0, .8, .85], [0, .82, 1.0], .2, mat('#5a6472', .3, .8), .22, {}, 10);
    tora([0, -.1, -1.7], [0, .1, -2.3], .12, pele, .05, { mv: rabo(1.6, .8) }, 7); for (const s of [-1, 1]) k.pata([s * .6, -.35, -1.1], [s * .78, -.95, -1], .24, s > 0 ? 0 : PI, pelo, unha);
    return { coroa: [1.02, .32, .72], anda: 'quadru', vira: .8, pe: .95 };
  },
  // Paciente Zero: rei alado, de asas de pena abertas, abraçado à cornucópia de onde saem os pequenos
  zero(k) {
    const { oval, tora, pico, folha, anel, olho, gesto, mao, bate, rabo, serpe, abre, quatro, preto, branco, vinho } = k, pele = F('#5b2a8c', .24), clara = F('#f6e3b4', .28), esc = F('#2f1450'), ouro = M.ouro, rubi = luz('#ff3d7a', 1.4), P1 = F('#7d3fc4', .3), P2 = F('#d6418f', .34), P3 = F('#ffc23c', .42);
    // corpo de leão-dragão sentado no ar: peito largo, pescoço alto, rabo comprido
    oval(pele, [0, .02, -.35], [.74, .7, .95], 20); oval(pele, [0, .3, .22], [.72, .74, .6], 18); oval(clara, [0, .16, .44], [.52, .62, .46], 14); for (const y of [.5, .22, -.06]) tora([-.36, y, .72 - (.5 - y) * .2], [.36, y, .72 - (.5 - y) * .2], .05, ouro, .05, {}, 5);
    tora([0, .62, .28], [0, 1.28, .52], .42, pele, .3, {}, 12); quatro(pele, clara, { pe: 1.2, x: .46, y: -.25, zf: -.1, zt: -.95, gr: .22 });
    { const mv = rabo(1.1, 2.2); serpe([[0, 0, -1.1], [.25, -.05, -1.7], [-.1, .1, -2.3], [-.5, .35, -2.75]], t => .34 * (1 - t) + .08, pele, esc, 9, mv, 2); for (const [x, z, m] of [[-1.0, -3.0, P3], [-.62, -3.4, P2], [-.2, -3.15, P3]]) folha([-.46, .33, -2.7], [x, .5, z], .17, .05, m, { mv }, 8); }
    // cabeça de dragão: focinho, chifres para trás, juba de penas
    oval(pele, [0, 1.42, .66], [.42, .38, .46], 16); tora([0, 1.34, .92], [0, 1.24, 1.4], .3, pele, .2, {}, 11); oval(clara, [0, 1.14, 1.12], [.22, .12, .34], 9); for (const s of [-1, 1]) { olho([s * .28, 1.54, .98], .17, s, '#ffe14d'); oval(rubi, [s * .11, 1.34, 1.44], [.045, .04, .04], 5); pico([s * .16, 1.18, 1.3], [s * .17, .94, 1.36], .06, branco, { seg: 4 }); const c = [s * .3, 1.62, .5], d = [s * .72, 1.98, .1]; tora(c, d, .13, clara, .1, {}, 7); pico(d, [s * .78, 2.42, -.2], .1, clara, { seg: 6 }); for (const [x, y, z, m] of [[.62, 1.36, .18, P2], [.72, 1.06, .1, P1], [.56, 1.64, .12, P3]]) folha([s * .26, y - .05, .5], [s * x, y, z - .3], .15, .06, m, {}, 7); }
    // asas: osso dourado e três camadas de pena, da mais curta à mais comprida
    for (const s of [-1, 1]) {
      const om = [s * .46, .72, -.1], co = [s * 1.2, 1.62, -.1], pu = [s * 1.95, 1.66, .2], mv = bate(om, pu, s * .6, 1.5); tora(om, co, .17, ouro, .13, { mv }, 8); tora(co, pu, .13, ouro, .07, { mv }, 8); oval(rubi, co, [.17, .17, .17], 9, { mv });
      const em = t => t < .5 ? om.map((v, i) => v + (co[i] - v) * t * 2) : co.map((v, i) => v + (pu[i] - v) * (t * 2 - 1));
      for (let i = 0; i < 9; i++) { const t = .12 + i * .11, a = em(t), L = 1.1 + .6 * S(t * 2.4), g = -1.35 + t * 1.25, b = [a[0] + s * C(g) * L * .95, a[1] - 1.15 + t * .75, a[2] + S(g) * L * .85]; folha(a, b, .21, .05, i % 2 ? P1 : P2, { mv }, 7); folha([a[0] + (b[0] - a[0]) * .62, a[1] + (b[1] - a[1]) * .62 + .03, a[2] + (b[2] - a[2]) * .62], b.map((v, q) => v + (q === 1 ? .04 : 0)), .13, .05, P3, { mv }, 6); if (i < 8) folha([a[0], a[1] + .08, a[2]], [a[0] + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5 + .08, a[2] + (b[2] - a[2]) * .5], .17, .05, i % 2 ? P3 : clara, { mv }, 6); }
    }
    // cornucópia: tudo gira na mesma dobra (tipo 10), então ela levanta quando ele cospe
    const mv = abre(-.35, .55), palha = F('#e9a83a', .3), trama = F('#a8641c', .25), curva = [[-1.12, .42, .55], [-1.3, .12, .62], [-1.12, -.24, .68], [-.66, -.4, .78], [-.2, -.3, 1.05], [.04, -.12, 1.42], [.1, .02, 1.72]], gr = [.05, .13, .22, .32, .43, .54, .68];
    for (let i = 0; i < 6; i++) { tora(curva[i], curva[i + 1], gr[i], i % 2 ? trama : palha, gr[i + 1], { mv }, 13); }
    oval(vinho, [.1, .05, 1.74], [.6, .6, .16], 14, { mv, rot: [-.45, 0, 0] }); anel(ouro, [.1, .04, 1.76], .68, .11, [-.45, 0, 0], { mv }, 22);
    for (const [x, y, z, q, m] of [[-.22, .2, 1.86, .25, F('#7ed957', .3)], [.34, .24, 1.84, .27, F('#ff8a26', .3)], [.08, -.18, 2.02, .27, F('#46b4ff', .3)], [.1, .46, 1.72, .2, F('#ff5d8f', .35)]]) { oval(m, [x, y, z], [q, q, q], 10, { mv }); for (const s of [-1, 1]) { oval(branco, [x + s * q * .4, y + q * .5, z + q * .72], [q * .32, q * .32, q * .32], 6, { mv }); oval(preto, [x + s * q * .42, y + q * .62, z + q * .96], [q * .16, q * .16, q * .16], 5, { mv }); } }
    for (const s of [-1, 1]) { const a = [s * .6, .42, .4], c = [s * .98, -.02, .78], b = [s * .72 + .06, -.18, 1.3], g = abre(-.35, .55); tora(a, c, .22, pele, .18, {}, 9); tora(c, b, .18, pele, .15, { mv: g }, 9); anel(ouro, [(c[0] + b[0]) / 2, -.1, 1.04], .2, .05, [.1, s * .5, 0], { mv: g }, 12); oval(clara, b, [.2, .2, .2], 9, { mv: g }); }
    return { coroa: [1.72, .52, .78], anda: 'trex', vira: .6, pe: 1.35, cospe: [.1, .1, 1.8] };
  },
  // ---------- os que eram cópia pintada de outro bicho ----------
  // zebrinha elétrica em pleno galope: pernas esticadas, crina e rabo de raio
  zebra(k) {
    const { oval, tora, pico, olho, anda, rabo, preto } = k, pelo = F('#ffd21f', .3), risca = F('#3a2a10'), raio = luz('#fff27a', 2), foc = F('#fff1c0');
    oval(pelo, [0, .1, -.2], [.4, .42, .95], 14); for (const z of [-.75, -.4, -.05, .3]) tora([-.36, .28, z], [.36, .28, z], .07, risca, .07, {}, 5);
    tora([0, .25, .55], [0, .85, 1.0], .27, pelo, .21, {}, 9); oval(pelo, [0, .95, 1.12], [.29, .28, .36], 12); tora([0, .9, 1.3], [0, .74, 1.72], .22, foc, .17, {}, 8);
    for (const s of [-1, 1]) { olho([s * .23, 1.06, 1.3], .16, s); pico([s * .15, 1.12, 1.0], [s * .28, 1.6, .85], .1, pelo, { seg: 4 }); oval(preto, [s * .08, .78, 1.86], [.035, .04, .03], 4);
      for (const [z, dz, f] of [[.5, .75, s > 0 ? 0 : .7], [-.95, -.75, s > 0 ? PI : PI + .7]]) { const q = [s * .26, -.1, z], j = [s * .3, -.5, z + dz * .55], t = [s * .3, -1, z + dz], mv = anda(q, t, f); tora(q, j, .13, pelo, .09, { mv }, 6); tora(j, t, .09, pelo, .07, { mv }, 6); oval(risca, t, [.11, .08, .14], 6, { mv }); } }
    for (let i = 0; i < 5; i++) pico([0, 1.18 - i * .17, .95 - i * .17], [(i % 2 ? .16 : -.16), 1.75 - i * .16, .62 - i * .22], .13, raio, { seg: 4 });
    { const mv = rabo(1.1, 1.3), p = [[0, .3, -1.1], [.32, .5, -1.5], [-.1, .4, -1.7], [.3, .55, -2.4]]; for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .13 - i * .035, raio, .1 - i * .035, { mv }, 5); }
    return { anda: 'quadru', vira: 1.1, pe: 1.08 };
  },
  // beija-flor: bico de agulha, asas em leque e cauda de cata-vento que gira
  beijaflor(k) {
    const { oval, tora, pico, folha, olho, bate, o, r, P } = k, pena = F('#12b48a', .3), papo = F('#ff5d6c', .35), asa = mat('#c9fff0', .2, 0, .45), branco = F('#ffffff', .3);
    oval(pena, [0, .02, -.1], [.36, .38, .68], 13); oval(papo, [0, .08, .4], [.3, .3, .26], 9); oval(pena, [0, .42, .66], [.33, .31, .33], 13); pico([0, .4, .9], [0, .22, 2.0], .085, F('#2b2f3a'), { seg: 6 });
    for (const s of [-1, 1]) { olho([s * .22, .52, .86], .17, s); const a = [s * .22, .26, .1]; for (const [x, y, z, l] of [[1.7, .85, .3, .25], [1.6, .72, -.25, .23], [1.25, .55, -.65, .2]]) { const b = [s * x, y, z]; folha(a, b, l, .04, asa, { mv: bate(a, b, s, 1.5) }, 8); } }
    o.com({ fx: [0, 0, 0, 0] }, () => { for (let i = 0; i < 6; i++) { const a = i * PI / 3, c = [0, .1, -.95], b = [C(a) * .72, .1 + S(a) * .72, -1.12]; folha(c, b, .21, .07, i % 2 ? branco : papo, { mv: k.rabo(.6, .8) }, 7); } }); oval(M.ouro, [0, .1, -1.02], [.14, .14, .1], 7);
    return { anda: 'flagelo', vira: 1, pe: 1.2 };
  },
  // esquilo planador: a pele esticada entre as patas faz dele uma pipa
  planador(k) {
    const { oval, tora, folha, olho, vela, rabo, pico, bate } = k, pelo = F('#28a58a', .25), esc = F('#0f5c50'), pele = F('#ffd9a0', .3), claro = F('#eafff6', .3);
    const pts = [[0, .16, 0], [0, .22, .75], [1.15, .42, .85], [.92, .12, 0], [1.05, .3, -.95], [0, .1, -.85], [-1.05, .3, -.95], [-.92, .12, 0], [-1.15, .42, .85], [0, .22, .75]]; vela(pts, pele); for (const s of [-1, 1]) for (const [x, y, z] of [[1.18, .44, .9], [1.08, .32, -1]]) { tora([s * .2, .12, z * .6], [s * x, y, z], .1, pelo, .08, {}, 6); oval(esc, [s * x, y, z], [.14, .1, .15], 6); }
    oval(pelo, [0, .14, -.05], [.32, .28, .82], 13); oval(pelo, [0, .4, .92], [.38, .35, .38], 14); oval(claro, [0, .28, 1.2], [.2, .16, .16], 8); oval(k.preto, [0, .34, 1.36], [.06, .05, .05], 5);
    for (const s of [-1, 1]) { olho([s * .23, .54, 1.14], .19, s); oval(esc, [s * .3, .74, .82], [.13, .16, .08], 6); }
    const mv = rabo(.9, 1.5); folha([0, .14, -.8], [0, .5, -2.3], .36, .16, esc, { mv }, 10); folha([0, .24, -1.0], [0, .58, -2.2], .18, .14, pelo, { mv }, 7);
    return { anda: 'flagelo', vira: 1, pe: .9 };
  },
  // carneiro campeão: chifres em caracol, lã fofa e medalha
  carneiro(k) {
    const { oval, tora, olho, quatro, anel, pico } = k, la = F('#fff3dc', .28), cara = F('#8a3b2a'), chifre = F('#ffcf5a', .3), rubi = luz('#ff2d44', 1.2);
    oval(la, [0, .1, -.3], [.6, .56, .8], 13); for (const [x, y, z, q] of [[.42, .4, .1, .3], [.5, .3, -.5, .32], [.3, .52, -.25, .32], [.38, .3, -.9, .28], [0, .6, -.62, .32], [0, .58, .12, .3]]) for (const s of x ? [-1, 1] : [1]) oval(la, [s * x, y, z], [q, q, q], 7);
    oval(cara, [0, .42, .78], [.33, .38, .4], 12); oval(cara, [0, .22, 1.1], [.22, .2, .25], 9); oval(la, [0, .78, .62], [.32, .22, .28], 8);
    for (const s of [-1, 1]) { olho([s * .22, .52, 1.06], .15, s); let p = [s * .24, .74, .7]; for (let i = 1; i < 8; i++) { const a = -1.9 + i * .82, q = .42 - i * .025, b = [s * (.52 + i * .035), .5 - S(a) * q, .66 + C(a) * q * -1]; tora(p, b, .19 - i * .017, chifre, .173 - i * .017, {}, 6); p = b; } }
    quatro(cara, F('#3a1812'), { pe: 1.05, x: .34, y: -.2, zf: .28, zt: -.8, gr: .13 }); anel(rubi, [0, .06, .62], .36, .05, [.3, 0, 0], {}, 12); oval(M.ouro, [0, -.24, .82], [.19, .19, .07], 9);
    return { anda: 'quadru', vira: 1.05, pe: 1.05 };
  },
  // gênio: tronco e braços cruzados saindo da fumaça da lâmpada
  genio(k) {
    const { oval, tora, pico, olho, anel, bracos, serpe, bate, gesto } = k, pele = F('#9a4dff', .32), fumo = F('#c79bff', .45), ouro = M.ouro, pano = F('#ff5d9e', .3);
    oval(ouro, [0, -.85, -.55], [.5, .26, .4], 12); tora([0, -.82, -.25], [0, -.52, .5], .15, ouro, .07, {}, 7); anel(ouro, [0, -.72, -1.02], .2, .06, [0, PI / 2, 0], {}, 10); oval(ouro, [0, -.6, -.55], [.22, .12, .2], 7);
    const mv = bate([0, .1, 0], [0, -.7, -.5], 0, .5); serpe([[0, .1, 0], [.3, -.2, -.12], [-.22, -.42, -.35], [0, -.62, -.52]], t => .44 * (1 - t) + .09, fumo, pele, 6, mv, 2);
    oval(pele, [0, .42, .02], [.52, .42, .36], 13); oval(pele, [0, 1.0, .12], [.36, .38, .35], 13); oval(F('#ffcf5a', .3), [0, 1.26, -.04], [.4, .24, .38], 11); oval(pano, [0, 1.5, -.12], [.24, .2, .24], 9); oval(luz('#7dffe0', 1.6), [0, 1.3, .34], [.09, .1, .07], 6); anel(ouro, [0, 1.34, -.02], .15, .05, [PI / 2 - .6, 0, 0], {}, 9); tora([-.1, .84, .46], [.1, .84, .46], .035, k.preto, .035, {}, 4);
    for (const s of [-1, 1]) { olho([s * .17, 1.08, .38], .15, s, '#fff7a8'); oval(ouro, [s * .38, .92, .1], [.07, .1, .07], 5); const a = [s * .5, .55, .05], c = [s * .82, .2, .25], b = [s * -.2, .3, .52], m = gesto(a, b, s); oval(ouro, a, [.2, .19, .2], 8); tora(a, c, .16, pele, .14, { mv: m }, 7); tora(c, b, .14, pele, .11, { mv: m }, 7); anel(ouro, [s * .3, .27, .43], .14, .04, [0, PI / 2, 0], { mv: m }, 8); }
    oval(pano, [0, .12, .06], [.42, .13, .34], 9);
    return { anda: 'flagelo', vira: .7, pe: 1.3 };
  },
  // dimetrodonte: lagarto baixo com a vela de gelo nas costas
  vela(k) {
    const { oval, tora, pico, folha, olho, quatro, rabo, branco } = k, pele = F('#2a6fb0', .25), clara = F('#bfe4ff', .3), gelo = mat('#8fd6ff', .1, .05, .5), osso = F('#eaf8ff', .4), mv = rabo(1, 1.7);
    oval(pele, [0, -.12, -.2], [.46, .4, .95], 14); oval(clara, [0, -.28, -.1], [.38, .28, .85], 9); tora([0, -.12, -1.0], [0, -.2, -2.3], .3, pele, .04, { mv }, 9);
    for (let i = 0; i < 8; i++) { const t = i / 7, z = .55 - t * 1.55, h = .35 + 1.15 * S(PI * (t * .85 + .1)); folha([0, .1, z], [0, .16 + h, z - .22], .2, .06, i % 2 ? gelo : clara, {}, 7); tora([0, .1, z], [0, .22 + h, z - .24], .04, osso, .025, {}, 4); }
    oval(pele, [0, .1, .82], [.34, .3, .42], 12); tora([0, .06, 1.05], [0, -.02, 1.55], .24, pele, .16, {}, 8); for (const s of [-1, 1]) { olho([s * .25, .3, 1.02], .15, s, '#fff7a8'); for (const z of [1.2, 1.42]) pico([s * .15, -.06, z], [s * .16, -.26, z], .05, branco, { seg: 4 }); }
    quatro(pele, clara, { pe: .82, x: .42, y: -.25, zf: .42, zt: -.72, gr: .14, abre: .32 });
    return { anda: 'quadru', vira: 1.1, pe: .82 };
  },
  // crocodilo: mandíbula comprida e o pano listrado do faraó
  crocodilo(k) {
    const { oval, tora, pico, olho, quatro, rabo, abre, vinho, branco, folha } = k, pele = F('#c43a2e', .25), clara = F('#ffd9a0', .3), azul = F('#27549c', .3), ouro = M.ouro, mv = rabo(.9, 2);
    oval(pele, [0, -.1, -.25], [.52, .36, .95], 14); oval(clara, [0, -.24, -.15], [.42, .27, .85], 9); tora([0, -.1, -1.05], [0, -.12, -1.75], .34, pele, .2, { mv }, 8); tora([0, -.12, -1.75], [.1, -.05, -2.55], .2, pele, .04, { mv }, 7);
    for (let i = 0; i < 7; i++) { const z = .25 - i * .4; for (const s of [-1, 1]) pico([s * .17, .1 - i * .02, z], [s * .22, .42 - i * .035, z - .15], .1, i % 2 ? ouro : clara, { seg: 4, mv: i > 3 ? mv : undefined }); }
    oval(pele, [0, .1, .72], [.4, .3, .36], 12); k.caixa(pele, [0, .06, 1.42], [.46, .17, 1.15], {}, .06); k.caixa(vinho, [0, -.04, 1.38], [.38, .05, 1.0]); k.caixa(pele, [0, -.14, 1.36], [.42, .1, 1.05], { mv: abre(-.12, .85), rot: [.1, 0, 0] }, .04);
    for (const s of [-1, 1]) { olho([s * .24, .38, .86], .16, s, '#ffe14d'); for (const z of [1.1, 1.4, 1.7, 1.92]) pico([s * .21, .0, z], [s * .22, -.18, z], .05, branco, { seg: 4 }); oval(pele, [s * .12, .17, 1.92], [.07, .06, .07], 5); for (let i = 0; i < 3; i++) folha([s * .28, .32 - i * .02, .6 - i * .14], [s * (.75 - i * .06), -.12 - i * .1, .42 - i * .1], .15, .09, i % 2 ? azul : ouro, {}, 6); }
    oval(azul, [0, .36, .58], [.36, .16, .28], 9); pico([0, .44, .8], [0, .78, .88], .08, ouro, { seg: 5 }); quatro(pele, clara, { pe: .78, x: .48, y: -.2, zf: .38, zt: -.8, gr: .15, abre: .28 });
    return { anda: 'quadru', vira: 1.1, pe: .78 };
  },
  // pinguim de barriga na neve, de touca e cachecol ao vento
  pinguim(k) {
    const { oval, tora, pico, folha, olho, bate, rabo, anel } = k, preto = F('#26365c', .25), branco = F('#ffffff', .35), bico = F('#ffa62b', .35), la = F('#1fc9a0', .35), la2 = F('#46b4ff', .35);
    oval(preto, [0, .04, -.2], [.55, .48, .98], 16); oval(branco, [0, -.12, -.05], [.47, .38, .92], 11); oval(preto, [0, .42, .82], [.42, .4, .4], 14); oval(branco, [0, .34, 1.02], [.32, .28, .24], 9); pico([0, .3, 1.18], [0, .22, 1.72], .14, bico, { seg: 6 });
    for (const s of [-1, 1]) { olho([s * .2, .5, 1.12], .16, s); const a = [s * .45, .1, .3], b = [s * 1.35, .25, -.35]; folha(a, b, .24, .08, preto, { mv: bate(a, b, s, 1) }, 8); const mv = rabo(.8, .7); folha([s * .2, -.15, -1], [s * .42, -.1, -1.65], .18, .07, bico, { mv }, 7); }
    anel(la, [0, .2, .58], .42, .11, [.35, 0, 0], {}, 14); { const mv = rabo(-.4, 1.5); tora([.36, .3, .45], [.62, .55, -.35], .12, la, .12, { mv }, 5); tora([.62, .55, -.35], [.5, .72, -1.05], .12, la2, .1, { mv }, 5); }
    oval(la2, [0, .74, .74], [.36, .24, .34], 10); oval(branco, [0, 1.02, .62], [.14, .14, .14], 6);
    return { anda: 'flagelo', vira: 1, pe: .5 };
  },
  // peixe-espada: lâmina na frente, vela nas costas e cauda em meia-lua
  espada(k) {
    const { oval, tora, pico, folha, olho, rabo, bate, vinho } = k, pele = F('#d92f3c', .3), esc = F('#7a1020'), prata = mat('#e8eef7', .2, .6, .2), mv = rabo(.7, 1.3);
    oval(pele, [0, .02, .05], [.36, .44, .9], 14); oval(F('#ffe0d0', .3), [0, -.16, .1], [.3, .3, .78], 9); tora([0, .02, -.65], [0, .06, -1.4], .3, pele, .1, { mv }, 8); pico([0, .08, .8], [0, .16, 2.5], .13, prata, { seg: 5 });
    for (let i = 0; i < 6; i++) { const z = .5 - i * .26; folha([0, .34, z], [0, 1.35 - i * .13, z - .42], .19, .05, i % 2 ? esc : pele, {}, 6); }
    for (const s of [-1, 1]) { olho([s * .26, .18, .7], .18, s, '#ffe14d'); tora([s * .38, .42, .62], [s * .12, .3, .95], .05, esc, .04, {}, 4); const a = [s * .3, -.12, .3], b = [s * 1.15, -.15, -.35]; folha(a, b, .19, .05, esc, { mv: bate(a, b, s, 1) }, 7); folha([0, .06, -1.35], [s * .85, .5, -2.05], .2, .06, esc, { mv }, 7); }
    tora([-.14, -.08, .9], [.14, -.08, .9], .05, vinho, .05, {}, 4);
    return { anda: 'flagelo', vira: 1.05, pe: .75 };
  },
  // mariposa: quatro asas grandes com a lua crescente desenhada
  mariposa(k) {
    const { oval, tora, folha, olho, bate, pico, perninhas } = k, asa = F('#7a4fd6', .32), asa2 = F('#b78bff', .36), lua = luz('#fff3a6', 1.6), pelo = F('#efe4ff', .35);
    oval(pelo, [0, .14, .2], [.32, .32, .42], 11); oval(asa2, [0, .02, -.55], [.26, .26, .62], 10); oval(pelo, [0, .32, .7], [.3, .28, .28], 11);
    for (const s of [-1, 1]) {
      olho([s * .2, .42, .9], .17, s); const a = [s * .2, .3, .25], b = [s * 1.75, .78, .35], c = [s * 1.05, .4, -1.15], mv = bate(a, b, s, 1.2), mv2 = bate(a, c, s, 1);
      folha(a, b, .62, .05, asa, { mv }, 11); folha([s * .15, .22, -.05], c, .46, .05, asa2, { mv: mv2 }, 10);
      for (let i = 0; i < 5; i++) { const g = -.2 + i * .62, p = q => [s * (1.12 + C(q) * .27), .68, .22 + S(q) * .27]; tora(p(g), p(g + .62), .035 + .035 * S(PI * (i + .5) / 5), lua, .035 + .035 * S(PI * (i + .5) / 5), { mv }, 5); } oval(lua, [s * .78, .38, -.8], [.13, .06, .13], 7, { mv: mv2 });
      for (let i = 0; i < 4; i++) { const e = [s * (.14 + i * .13), .56 + i * .1, .86 + i * .1]; if (i) tora([s * (.01 + i * .13), .46 + i * .1, .76 + i * .1], e, .035, pelo, .03, {}, 4); pico(e, [e[0] + s * .16, e[1] + .02, e[2] - .16], .05, pelo, { seg: 4 }); }
    }
    return { anda: 'flagelo', vira: .8, pe: 1.35 };
  },
  // arraia: losango que bate as pontas, rabo de chicote e raio nas costas
  arraia(k) {
    const { oval, tora, pico, folha, olho, bate, rabo, vela, P } = k, pele = F('#5b7391', .28), esc = F('#33465e'), claro = F('#e6f0fa', .3), raio = luz('#ffe45c', 2), mv = rabo(.7, 2);
    oval(pele, [0, .08, .05], [.5, .24, .8], 14); for (const s of [-1, 1]) { const a = [s * .2, .06, 0], b = [s * 1.8, .3, -.3], m = bate(a, b, s, 1.5); folha([s * .1, .06, .1], b, .62, .1, pele, { mv: m }, 12); folha([s * .9, .2, -.1], [s * 1.85, .33, -.35], .22, .11, claro, { mv: m }, 7); tora([s * .2, .06, .72], [s * .34, .0, 1.18], .1, esc, .06, {}, 6); olho([s * .4, .26, .62], .16, s); oval(esc, [s * .62, .24, -.2], [.12, .04, .16], 6, { mv: m }); }
    const p = [[.18, .34, .42], [-.14, .34, .02], [.14, .34, -.06], [-.16, .32, -.6]]; for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .08, raio, .07, {}, 5);
    tora([0, .06, -.7], [0, .1, -2.4], .11, esc, .025, { mv }, 6); pico([0, .1, -1.3], [0, .42, -1.62], .07, raio, { seg: 4, mv });
    return { anda: 'flagelo', vira: 1, pe: 1.05 };
  },
  // cavalo-marinho: em pé, barriga de anéis e rabo enrolado
  marinho(k) {
    const { oval, tora, pico, folha, olho, bate, serpe, onda, anel } = k, pele = F('#59c3f2', .32), esc = F('#1f6fa8'), gelo = mat('#e4f6ff', .1, .1, .6), mv = () => [3, 0, 0, k.K];
    serpe([[0, .75, .1], [0, .3, -.2], [0, -.3, -.12], [0, -.8, -.38], [0, -.98, -.85], [0, -.62, -1.08], [0, -.45, -.8], [0, -.62, -.66]], t => .43 * S(PI * Math.min(1, t * .8 + .22)) ** .8 + .07, pele, esc, 14, mv, 2); oval(gelo, [0, .12, .18], [.26, .5, .24], 9);
    oval(pele, [0, .98, .28], [.34, .34, .4], 13); tora([0, .92, .55], [0, .78, 1.22], .16, pele, .12, {}, 8); oval(esc, [0, .77, 1.26], [.14, .14, .07], 7);
    for (let i = 0; i < 5; i++) pico([0, 1.22 - i * .2, .22 - i * .13], [0, 1.72 - i * .26, -.16 - i * .22], .13, gelo, { seg: 4 }); for (const s of [-1, 1]) { olho([s * .24, 1.1, .5], .18, s); const a = [s * .3, .35, -.1], b = [s * 1.0, .62, -.42]; folha(a, b, .26, .05, gelo, { mv: bate(a, b, s, 1.4) }, 7); pico([s * .2, 1.24, .2], [s * .42, 1.62, .05], .09, gelo, { seg: 4 }); }
    return { anda: 'flagelo', vira: 1.1, pe: 1.15 };
  },
  // touro de ferro: chifres largos, chapas rebitadas e fumaça de fornalha
  touro(k) {
    const { oval, tora, pico, anel, olho, quatro, rabo, caixa } = k, ferro = mat('#7d889a', .28, .8, .12), esc = mat('#39414f', .4, .7, .08), brasa = luz('#ff7a2b', 1.7), osso = mat('#e9edf3', .2, .7, .2), ouro = M.ouro;
    oval(ferro, [0, .2, .15], [.62, .62, .62], 14); oval(ferro, [0, .04, -.7], [.48, .48, .66], 12); for (const [z, q] of [[-.28, .56], [-.95, .44]]) anel(esc, [0, .08, z], q, .06, [0, 0, 0], {}, 14); oval(brasa, [0, .62, -.42], [.17, .1, .2], 7); for (const s of [-1, 1]) tora([s * .26, .55, -.62], [s * .34, 1.0, -.82], .1, esc, .13, {}, 7), oval(brasa, [s * .35, 1.02, -.83], [.1, .05, .1], 6);
    caixa(ferro, [0, .32, .95], [.62, .56, .6], {}, .1); caixa(esc, [0, .1, 1.3], [.42, .3, .28], {}, .06); anel(ouro, [0, -.04, 1.45], .13, .04, [0, 0, 0], {}, 9);
    for (const s of [-1, 1]) { olho([s * .24, .46, 1.24], .14, s, '#ffb12b'); oval(brasa, [s * .11, .14, 1.45], [.05, .05, .03], 5); tora([s * .28, .6, .95], [s * .85, .7, 1.0], .15, osso, .12, {}, 7); pico([s * .84, .7, 1.0], [s * 1.15, 1.15, 1.4], .12, osso, { seg: 6 }); for (const z of [.35, -.05]) oval(ouro, [s * .5, .5, z], [.07, .07, .07], 5); }
    tora([0, .2, -1.3], [0, -.2, -1.75], .05, esc, .05, { mv: rabo(1.25, .5) }, 5); quatro(esc, brasa, { pe: 1.1, x: .38, y: -.2, zf: .32, zt: -.85, gr: .16 });
    return { anda: 'quadru', vira: 1.05, pe: 1.1 };
  },
  // cometa: pedra de gelo pontuda na frente e três caudas compridas
  cometa(k) {
    const { oval, pico, folha, olho, rabo, abre, vinho, branco } = k, pedra = mat('#2f6fae', .35, .1, .2), gelo = mat('#bfe8ff', .08, .1, .55), cauda = luz('#7fe0ff', 1.2), clara = luz('#eafcff', 1.5), mv = rabo(.2, 2.4);
    oval(pedra, [0, 0, .5], [.56, .52, .6], 9); for (const [x, y, z] of [[.4, .4, .3], [-.42, .36, .35], [0, .56, .2], [.5, -.1, .2], [-.52, -.06, .25], [.2, .5, .7], [-.24, .48, .72]]) pico([x * .8, y * .8, z + .1], [x * 1.6, y * 1.5 + .05, z - .45], .17, gelo, { seg: 5 });
    for (const [x, y, l, m] of [[0, .12, 2.9, cauda], [.42, .05, 2.2, clara], [-.42, .05, 2.2, clara], [.2, .3, 1.7, clara], [-.2, .3, 1.7, clara]]) pico([x * .6, y, .25], [x * 1.9, y + .1, .1 - l], .3, m, { seg: 6, mv });
    for (const s of [-1, 1]) olho([s * .22, .16, .98], .19, s, '#fff7a8'); oval(vinho, [0, -.14, 1.02], [.22, .1, .1], 8); for (const x of [-.1, .1]) pico([x, -.08, 1.1], [x, -.2, 1.13], .05, branco, { seg: 4 });
    return { anda: 'flagelo', vira: 1.1, pe: 1.0 };
  },
  // salamandra de lava: esparramada, dedos abertos e labaredas no lombo
  salamandra(k) {
    const { oval, tora, pico, olho, anda, serpe, rabo, chamas } = k, pele = F('#3a2226'), lava = luz('#ff6a2b', 1.4), clara = luz('#ffd43b', 1.8), mv = rabo(.5, 2);
    serpe([[0, .02, .7], [.12, .04, .1], [-.12, .02, -.5], [.2, 0, -1.15], [-.2, -.05, -1.85], [.25, -.05, -2.5]], t => .42 * S(PI * Math.min(1, .3 + t * .72)) + .05, pele, lava, 13, mv, 3); oval(pele, [0, .1, .98], [.44, .27, .44], 13); oval(lava, [0, .02, 1.22], [.34, .1, .24], 8);
    for (const s of [-1, 1]) { olho([s * .3, .3, 1.12], .18, s, '#ffe14d'); for (const [z, dz, f] of [[.4, .35, 0], [-.55, -.35, PI]]) { const a = [s * .25, 0, z], j = [s * .8, .08, z + dz * .4], t = [s * 1.05, -.48, z + dz], m = anda(a, t, f + (s > 0 ? PI : 0)); tora(a, j, .14, pele, .11, { mv: m }, 6); tora(j, t, .11, pele, .09, { mv: m }, 6); for (const d of [-.6, 0, .6]) tora(t, [t[0] + s * .22 * C(d), -.5, t[2] + .22 * S(d) + .05], .05, clara, .06, { mv: m }, 4); } }
    for (let i = 0; i < 6; i++) { const z = .55 - i * .32; pico([0, .22, z], [0, .95 - Math.abs(i - 2) * .12, z - .32], .17, i % 2 ? clara : lava, { seg: 5 }); }
    return { anda: 'quadru', vira: 1.05, pe: .5 };
  },
  // ---------- os da Clareira que ainda eram bola com perna ----------
  // joaninha: casco baixo rachado, com as asas começando a abrir
  joaninha(k) {
    const { oval, tora, folha, olho, perninhas, antenas, preto } = k, casco = F('#e8322b', .28), esc = F('#1d1a26'), asa = mat('#d8ecff', .2, 0, .4);
    oval(esc, [0, .0, -.35], [.6, .36, .85], 13); for (const s of [-1, 1]) { folha([s * .1, .1, -.7], [s * .55, .16, -1.75], .28, .03, asa, { mv: k.bate([0, 0, -.5], [s * .5, 0, -1.7], s, .7) }, 8); oval(casco, [s * .42, .22, -.42], [.52, .4, .92], 13, { rot: [0, s * .3, s * -.22] }); for (const [x, y, z] of [[.4, .61, -.1], [.68, .5, -.5], [.42, .6, -.85]]) oval(preto, [s * x, y, z], [.15, .05, .16], 7, { rot: [0, 0, s * -.35] }); olho([s * .27, .2, .92], .18, s); }
    oval(esc, [0, .1, .5], [.46, .36, .34], 11); oval(esc, [0, .06, .8], [.34, .28, .26], 10); perninhas(esc, [.38, .02, -.38], { pe: .72, x: .4, y: -.08, abre: 1.12, gr: .08, alto: .22 }); antenas(esc, [.14, .3, .88], [.5, .72, 1.25], .045, .1);
    return { anda: 'joaninha', vira: .9, pe: .72 };
  },
  // sapo de duas cabeças: agachado, coxas dobradas para fora, dois pescoços em V
  sapo(k) {
    const { oval, tora, olho, anda, o, r, P } = k, A = F('#4fc72f', .28), B = F('#c8dc2e', .3), claro = F('#f3f6c8', .3), rosa = F('#ff9fb4', .35);
    oval(A, [0, -.12, -.35], [.62, .46, .76], 14); oval(claro, [0, -.26, .05], [.5, .36, .5], 9); for (const [x, z] of [[.25, -.6], [-.22, -.8], [-.3, -.3], [.1, -.98]]) oval(B, [x, .28, z], [.12, .07, .12], 6);
    for (const s of [-1, 1]) { const m = s > 0 ? B : A, c = [s * .62, .62, .5]; tora([s * .18, .05, .15], [s * .55, .48, .42], .3, m, .24, {}, 9); oval(m, c, [.46, .3, .42], 13); for (const e of [-1, 1]) olho([c[0] + e * .24, c[1] + .27, c[2] + .14], .18, e); o.toro(r * .26, r * .035, k.preto, { pos: P(c[0], c[1] + .04, c[2] + .36), rot: [-.45, 0, PI] }, 9, PI); oval(rosa, [c[0] + s * .3, c[1] - .02, c[2] + .28], [.07, .05, .04], 5);
      const q = [s * .5, -.2, -.6], j = [s * 1.12, .22, -.15], t = [s * .82, -.68, -.65], mv = anda(q, t, 0); tora(q, j, .27, A, .2, { mv }, 8); tora(j, t, .2, A, .12, { mv }, 7); oval(B, [s * .98, -.72, -.45], [.3, .07, .34], 7, { mv }); const a = [s * .4, -.2, .2], b = [s * .62, -.7, .55], mv2 = anda(a, b, PI); tora(a, b, .13, A, .1, { mv: mv2 }, 6); oval(B, [s * .64, -.72, .64], [.2, .06, .2], 6, { mv: mv2 }); }
    return { anda: 'sapo', vira: .9, pe: .76 };
  },
  // sapo feiticeiro: em pé, magricela, chapéu de estrela, capa e cajado
  feiticeiro(k) {
    const { oval, tora, pico, olho, pernas, gesto, mao, anel, o, r, P } = k, pele = F('#6fd638', .28), capa = F('#5a2bb8', .3), capa2 = F('#8a55f0', .32), estrela = luz('#ffd84a', 1.7), claro = F('#eef7c0', .3);
    o.cone(r * .72, r * 1.35, capa, { pos: P(0, -.12, -.06) }, 10); oval(claro, [0, .1, .3], [.24, .42, .2], 8); oval(pele, [0, .72, .16], [.54, .33, .42], 13); for (const s of [-1, 1]) olho([s * .3, 1.0, .32], .2, s); o.toro(r * .28, r * .04, k.preto, { pos: P(0, .74, .55), rot: [-.35, 0, PI] }, 9, PI);
    o.cil(r * .55, r * .6, r * .07, capa2, { pos: P(0, 1.1, -.22), rot: [-.5, 0, 0] }, 11); pico([0, 1.1, -.24], [.1, 2.1, -1.0], .4, capa, { seg: 8 }); oval(estrela, [.1, 2.1, -1.02], [.15, .15, .15], 6); anel(estrela, [0, 1.18, -.27], .37, .05, [PI / 2 - .5, 0, 0], {}, 10); for (const [x, y, z] of [[.18, 1.45, -.3], [-.14, 1.3, -.12]]) oval(estrela, [x, y, z], [.07, .07, .05], 5);
    pernas(pele, pele, { pe: 1.15, x: .3, y: -.5, gr: .12, pezao: 1.9 }); for (const s of [-1, 1]) { const a = [s * .42, .35, 0], b = [s * .92, .22, .42], mv = gesto(a, b, s); tora(a, b, .17, capa2, .2, { mv }, 7); oval(pele, b, [.17, .17, .17], 7, { mv: mao(s) }); }
    tora([.95, -.95, .46], [.95, 1.1, .42], .06, F('#7a5230'), .06, { mv: mao(1) }, 5); oval(estrela, [.95, 1.24, .42], [.2, .2, .2], 7, { mv: mao(1) });
    return { anda: 'dupla', vira: .7, pe: 1.15 };
  },
  // gambá: o rabo listrado é um leque maior que ele
  gamba(k) {
    const { oval, tora, pico, folha, olho, quatro, rabo } = k, escuro = F('#332c45', .22), branco = F('#ffffff', .32), rosa = F('#ff9db0', .3), fedor = mat('#b6f23a', .1, 0, .75), mv = rabo(.75, 1.4);
    oval(escuro, [0, .02, -.2], [.48, .44, .76], 14); oval(branco, [0, .3, -.2], [.18, .2, .68], 9); oval(escuro, [0, .28, .68], [.4, .36, .4], 13); oval(branco, [0, .5, .72], [.12, .2, .36], 8); tora([0, .2, .95], [0, .08, 1.38], .22, branco, .1, {}, 8); oval(rosa, [0, .08, 1.42], [.09, .08, .07], 5);
    for (const s of [-1, 1]) { olho([s * .24, .4, .94], .17, s); oval(escuro, [s * .32, .66, .5], [.14, .17, .08], 7); oval(rosa, [s * .33, .67, .56], [.08, .11, .05], 5); }
    for (const [x, m, l] of [[-.85, escuro, 1.35], [-.45, branco, 1.65], [0, escuro, 1.8], [.45, branco, 1.65], [.85, escuro, 1.35]]) folha([x * .12, .15, -.85], [x * 1.1, l, -1.55], .28, .13, m, { mv }, 9);
    quatro(escuro, rosa, { pe: .9, x: .32, y: -.18, zf: .32, zt: -.68, gr: .13 }); for (const [x, y, z, q] of [[-.8, .75, -1.5, .16], [.95, .9, -1.35, .19], [.4, 1.75, -1.95, .14]]) oval(fedor, [x, y, z], [q, q, q], 6, { mv: () => [7, .16 * k.K, x * 4, 0] });
    return { anda: 'gamba', vira: 1.05, pe: .9 };
  },
  // Tatu-bolão: placas em arco, focinho e rabo compridos. O centro do casco é o centro do corpo, porque ele rola
  tatu(k) {
    const { oval, tora, pico, anel, olho, folha, rabo, pata, gesto, mao, branco } = k, casco = F('#a8784a', .25), esc = F('#6b4423'), luzinha = luz('#d6f23a', 1.1), pele = F('#ffc9a4', .28), rosa = F('#ff7f92', .35), unha = F('#fff3d6', .3);
    oval(esc, [0, 0, -.05], [.92, .9, 1.02], 18); for (let i = 0; i < 7; i++) { const z = .72 - i * .27, q = Math.sqrt(1 - ((z + .05) / 1.12) ** 2); anel(i % 3 === 2 ? luzinha : casco, [0, .04, z], q * .94, .15, [0, 0, 0], {}, 22); }
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) pico([s * .3, .92 - Math.abs(i - 1) * .06, .35 - i * .33], [s * .42, 1.28 - Math.abs(i - 1) * .1, .12 - i * .36], .14, unha, { seg: 5 });
    oval(pele, [0, .22, 1.08], [.46, .4, .42], 15); tora([0, .16, 1.3], [0, -.05, 2.1], .28, pele, .11, {}, 10); oval(rosa, [0, -.05, 2.14], [.13, .12, .1], 7); oval(casco, [0, .5, 1.0], [.4, .2, .38], 11);
    for (const s of [-1, 1]) { olho([s * .3, .36, 1.4], .18, s, '#ffe14d'); folha([s * .3, .55, .95], [s * .62, 1.25, .62], .2, .08, pele, {}, 9); folha([s * .33, .62, 1.0], [s * .58, 1.12, .74], .11, .08, rosa, {}, 7); const a = [s * .7, -.2, .6], b = [s * 1.22, -.72, 1.12], mv = gesto(a, b, s); tora(a, b, .27, esc, .24, { mv }, 9); for (const i of [-1, 0, 1]) pico([b[0] + i * .15, b[1], b[2] + .1], [b[0] + i * .22, b[1] - .15, b[2] + .72], .11, unha, { seg: 5, mv: mao(s) }); pata([s * .5, -.6, -.45], [s * .68, -1.15, -.4], .24, s > 0 ? 0 : PI, esc, unha); }
    { const mv = rabo(.95, 1.4); for (let i = 0; i < 5; i++) tora([0, -.25 - i * .05, -.95 - i * .27], [0, -.3 - i * .05, -1.22 - i * .27], .28 - i * .048, i % 2 ? esc : casco, .23 - i * .048, { mv }, 9); }
    return { coroa: [.78, .92, .58], anda: 'tatu', vira: .9, pe: 1.15 };
  },
  // ---------- os fortes que eram cópia ----------
  // camelo: duas corcovas, pescoço em S e manta de estrelas
  camelo(k) {
    const { oval, tora, pico, olho, quatro, rabo, folha, anel } = k, pelo = F('#8a5fd0', .28), esc = F('#4b2f86'), manta = F('#1fc9a0', .32), estrela = luz('#ffd84a', 1.6), claro = F('#e2cffb', .3);
    oval(pelo, [0, .12, -.25], [.5, .46, .92], 14); for (const z of [.12, -.72]) { oval(pelo, [0, .62, z], [.32, .5, .32], 11); oval(claro, [0, 1.02, z], [.17, .16, .17], 7); } oval(manta, [0, .46, -.3], [.56, .22, .24], 10); for (const s of [-1, 1]) { k.caixa(manta, [s * .52, .12, -.3], [.07, .5, .46], {}, .02); oval(estrela, [s * .57, .12, -.3], [.05, .12, .12], 6); }
    tora([0, .15, .55], [0, .05, 1.0], .26, pelo, .21, {}, 8); tora([0, .05, 1.0], [0, .85, 1.25], .21, pelo, .17, {}, 8); oval(pelo, [0, .98, 1.32], [.26, .25, .3], 11); tora([0, .92, 1.5], [0, .8, 1.88], .2, claro, .16, {}, 8); pico([0, 1.18, 1.2], [0, 1.45, 1.0], .13, esc, { seg: 5 });
    for (const s of [-1, 1]) { olho([s * .2, 1.1, 1.48], .15, s); pico([s * .18, 1.12, 1.2], [s * .36, 1.38, 1.08], .08, pelo, { seg: 4 }); } anel(estrela, [0, .42, 1.12], .22, .05, [PI / 2 + .3, 0, 0], {}, 10); tora([0, .1, -1.1], [0, -.35, -1.45], .06, esc, .05, { mv: rabo(1, .5) }, 5); quatro(pelo, esc, { pe: 1.35, x: .34, y: -.15, zf: .38, zt: -.85, gr: .14 });
    return { anda: 'quadru', vira: 1.1, pe: 1.35 };
  },
  // caranguejo-ermitão com uma gruta de cristal nas costas
  ermitao(k) {
    const { oval, tora, pico, olho, perninhas, gesto, mao } = k, pele = F('#7fb6e8', .28), esc = F('#365f96'), rocha = mat('#5b6b86', .5, .2, .15), c1 = mat('#eaf6ff', .05, .6, .4), c2 = mat('#8fd0ff', .06, .5, .4);
    oval(rocha, [0, .35, -.6], [.72, .6, .74], 9); for (const [x, y, z, h, q, m] of [[0, .85, -.6, 1.1, .27, c1], [.45, .7, -.5, .85, .22, c2], [-.45, .7, -.5, .85, .22, c2], [.3, .6, -1.05, .8, .2, c1], [-.3, .6, -1.05, .8, .2, c1], [0, .75, -.15, .7, .18, c2], [.62, .35, -.8, .6, .17, c1], [-.62, .35, -.8, .6, .17, c1]]) pico([x * .8, y - .15, z], [x * 1.9, y + h * .8, z - .12 + (z + .6) * .8], q, m, { seg: 5 });
    oval(pele, [0, .0, .3], [.5, .34, .5], 12); perninhas(esc, [.4, .15, -.1], { pe: .72, x: .38, y: -.05, abre: 1.15, gr: .09, alto: .25 });
    for (const s of [-1, 1]) { tora([s * .18, .2, .65], [s * .24, .62, .85], .06, pele, .06, {}, 5); olho([s * .24, .72, .88], .16, s); const g = s > 0 ? 1.35 : 1, a = [s * .4, -.05, .55], c = [s * .82, .05, .85], b = [s * .72, -.1, 1.3], mv = gesto(a, b, s); tora(a, c, .13 * g, esc, .12 * g, { mv }, 6); tora(c, b, .13 * g, esc, .13 * g, { mv }, 6); oval(pele, [b[0], b[1], b[2] + .12], [.24 * g, .18 * g, .26 * g], 9, { mv: mao(s) }); for (const e of [-1, 1]) pico([b[0] + e * .12 * g, b[1], b[2] + .25], [b[0] + e * .04, b[1], b[2] + .62 * g], .1 * g, c1, { seg: 5, mv: mao(s) }); }
    return { anda: 'quadru', vira: .85, pe: .72 };
  },
  // peixe das profundezas: bocarra de agulhas e a isca acesa na frente
  abissal(k) {
    const { oval, tora, pico, folha, olho, rabo, bate, abre, vinho, branco } = k, pele = F('#4a5a86', .28), esc = F('#27304f'), isca = luz('#9dfcff', 2.4), mv = rabo(.6, 1.2), q = abre(-.2, .1);
    oval(pele, [0, .18, .05], [.74, .6, .82], 16); oval(vinho, [0, -.06, .5], [.6, .34, .42], 11); oval(esc, [0, -.36, .32], [.68, .22, .72], 12, { mv: q }); tora([0, .1, -.6], [0, .12, -1.25], .4, pele, .14, { mv }, 9);
    for (let i = -3; i <= 3; i++) { const x = i * .17, z = .98 - Math.abs(i) * .1; pico([x, .16, z], [x * 1.05, -.14, z + .06], .055, branco, { seg: 4 }); pico([x * 1.05, -.36, z + .02], [x * 1.1, .02, z + .16], .06, branco, { seg: 4, mv: q }); }
    for (const s of [-1, 1]) { olho([s * .42, .55, .52], .19, s, '#fff36b'); const a = [s * .62, .05, -.05], b = [s * 1.35, .1, -.6]; folha(a, b, .26, .06, esc, { mv: bate(a, b, s, 1) }, 7); folha([0, .12, -1.2], [s * .55, .5, -1.95], .24, .06, esc, { mv }, 7); }
    const p = [[0, .72, .15], [0, 1.32, .35], [0, 1.38, 1.0], [0, .98, 1.5]], m = bate(p[0], p[3], 0, .4); for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .06, esc, .05, { mv: m }, 5); oval(isca, p[3], [.21, .21, .21], 9, { mv: m }); for (let i = 0; i < 4; i++) pico([0, .66 - i * .05, -.15 - i * .24], [0, 1.08 - i * .1, -.42 - i * .26], .1, esc, { seg: 4 });
    return { anda: 'flagelo', vira: .95, pe: .95 };
  },
  // mamute: tromba, presas em arco e a pelagem até o chão, com neve nas costas
  mamute(k) {
    const { oval, tora, pico, folha, olho, quatro, rabo, bate } = k, pelo = F('#6d86a8', .25), esc = F('#3f5676'), neve = F('#ffffff', .4), marfim = F('#ffeec2', .35), gelo = mat('#a9e2ff', .1, .1, .5);
    oval(pelo, [0, .28, -.25], [.78, .72, .95], 15); oval(neve, [0, .82, -.3], [.55, .26, .7], 11); oval(pelo, [0, .75, .75], [.56, .58, .52], 14); oval(neve, [0, 1.22, .66], [.36, .18, .32], 9);
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) pico([s * .66, .15, .4 - i * .36], [s * .78, -.72, .34 - i * .37], .24, i % 2 ? esc : pelo, { seg: 5 }); olho([s * .3, .88, 1.2], .15, s); folha([s * .5, .98, .7], [s * 1.1, .4, .5], .34, .08, esc, { mv: bate([s * .5, .9, .7], [s * 1.1, .4, .5], s, .5) }, 8); const p = [[s * .28, .42, 1.12], [s * .55, .0, 1.55], [s * .52, .05, 2.05], [s * .28, .42, 2.25]]; for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .14 - i * .035, marfim, .105 - i * .035, {}, 7); }
    { const p = [[0, .6, 1.2], [0, .1, 1.5], [0, -.45, 1.55], [0, -.72, 1.85]], mv = bate(p[0], p[3], 0, .6); for (let i = 0; i < 3; i++) tora(p[i], p[i + 1], .21 - i * .04, i % 2 ? esc : pelo, .17 - i * .04, { mv }, 8); }
    for (const [x, z] of [[0, -.75], [.3, -.35], [-.3, -.35], [0, .02]]) pico([x, .95, z], [x * 1.5, 1.45, z - .2], .13, gelo, { seg: 5 }); quatro(esc, neve, { pe: 1.15, x: .46, y: -.2, zf: .4, zt: -.85, gr: .24 }); tora([0, .3, -1.15], [0, -.15, -1.4], .07, esc, .04, { mv: rabo(1.1, .4) }, 5);
    return { anda: 'quadru', vira: 1.05, pe: 1.15 };
  },
  // robô de guerra: esteiras, torre com dois canhões e a sirene
  tanque(k) {
    const { oval, tora, pico, caixa, anel, olho, anda, gesto, mao, o, r, P } = k, lata = mat('#e0912a', .32, .5, .15), aco = mat('#8f9fb2', .28, .8, .1), esc = mat('#2f3744', .45, .6, .05), alerta = luz('#ff3d3d', 2), visor = luz('#63ffd0', 1.8);
    for (const s of [-1, 1]) { caixa(esc, [s * .62, -.42, -.05], [.38, .5, 1.75], {}, .16); for (let i = 0; i < 6; i++) { const mv = anda([s * .62, 0, 0], [s * .62, -.4, 0], i * PI / 3); caixa(aco, [s * .62, -.15, .62 - i * .27], [.42, .07, .12], { mv }, .01); } for (const z of [.55, -.05, -.65]) o.cil(r * .19, r * .19, r * .06, aco, { pos: P(s * .83, -.42, z), rot: [0, 0, PI / 2] }, 8); }
    caixa(lata, [0, -.08, -.05], [.92, .42, 1.35], {}, .08); caixa(k.preto, [0, .14, .5], [.86, .03, .12], { rot: [0, .5, 0] }, .005); caixa(aco, [0, .42, -.1], [.95, .52, .85], {}, .12); caixa(esc, [0, .46, .33], [.66, .26, .08], {}, .02); for (const s of [-1, 1]) oval(visor, [s * .16, .46, .38], [.1, .08, .04], 7);
    for (const s of [-1, 1]) { const a = [s * .62, .5, -.05], b = [s * .66, .46, 1.15], mv = gesto(a, b, s); oval(lata, a, [.24, .24, .26], 9); tora(a, b, .15, aco, .13, { mv }, 8); tora([s * .66, .46, 1.05], [s * .66, .46, 1.32], .19, esc, .19, { mv: mao(s) }, 8); oval(alerta, [s * .66, .46, 1.32], [.11, .11, .04], 6, { mv: mao(s) }); }
    oval(alerta, [0, .78, -.1], [.15, .16, .15], 8); tora([-.34, .66, -.4], [-.42, 1.4, -.55], .03, esc, .02, {}, 4); oval(visor, [-.42, 1.42, -.55], [.06, .06, .06], 5); for (const x of [.2, .38]) tora([x, .35, -.6], [x, .75, -.85], .08, esc, .1, {}, 6);
    return { anda: 'quadru', vira: .9, pe: .68 };
  },
};
// lugar na escada -> [corpo, nome, cor que manda]. Os que não estão aqui ficam com o corpo que já tinham, só mudam de tamanho.
// corpo com ':' é um dos bichos dos mundos (mundos3d.js) que não entrava na lista dos 100, com outra cor
export const TROCA = {
  2: ['zebra', 'Zebra relâmpago', '#ffd21f'], 3: ['beijaflor', 'Beija-flor cata-vento', '#12b48a'], 4: [':kitsune', 'Raposa gelada', '#7cc8f5', '#2f6fae'], 5: ['esquilo', 'Esquilo da noz', '#d9622b'], 6: ['planador', 'Esquilo cata-vento', '#28a58a'], 7: ['vagalume', 'Vaga-lume em curto', '#5b3fa8'], 8: ['carneiro', 'Carneiro campeão', '#fff3dc'], 9: ['cobra', 'Naja encantada', '#8b3fe0'],
  13: [':harpia', 'Harpia da ventania', '#2fc9a0', '#0f5c50'], 14: ['genio', 'Gênio encantado', '#9a4dff'], 16: ['vela', 'Dimetrodonte gelado', '#2a6fb0'], 17: ['crocodilo', 'Crocodilo faraó', '#c43a2e'], 22: ['pinguim', 'Pinguim da nevasca', '#26365c'], 23: ['espada', 'Peixe-espada furioso', '#d92f3c'], 24: ['narval', 'Narval da neve', '#4f86b8'], 25: ['mariposa', 'Mariposa da lua', '#7a4fd6'], 26: ['arraia', 'Arraia da tempestade', '#5b7391'], 27: ['marinho', 'Cavalo-marinho gelado', '#59c3f2'],
  34: ['touro', 'Touro de ferro', '#7d889a'], 35: [':espirito', 'Assombração', '#c9b6ff', '#6a3fe0'], 36: ['cometa', 'Cometa', '#2f6fae'], 37: ['salamandra', 'Salamandra do vulcão', '#ff6a2b'], 38: ['lebre', 'Lebre mutante', '#f3ead2'], 40: ['joaninha', 'Joaninha blindada', '#e8322b'], 41: ['aranha', 'Aranha de gelo', '#2f7fd0'], 42: ['sapo', 'Sapo de duas cabeças', '#4fc72f'], 43: ['lagarta', 'Lagarta-de-horta', '#ff8a26'], 44: ['feiticeiro', 'Sapo feiticeiro', '#5a2bb8'], 45: ['pangolim', 'Pangolim-folha', '#6fbf35'], 46: [':louva', 'Louva-a-deus camuflado', '#7f9a3c', '#4a5a20'], 47: ['gamba', 'Gambá fedido', '#332c45'],
  51: [':verme', 'Verme da areia', '#d9b06a', '#8f6a34'], 53: [':isopode', 'Tatuzinho de espelho', '#cfdcea', '#7f93ab'], 60: ['espantalho', 'Espantalho', '#ff8a1c'], 61: ['javali', 'Javali parrudo', '#8e3f2c'], 64: [':medusa', 'Medusa amaldiçoada', '#8b5fd0', '#4b2f86'], 65: ['camelo', 'Camelo encantado', '#8a5fd0'], 66: [':camaleao', 'Camaleão camuflado', '#9a9a4a', '#5f5a2a'], 69: [':oni', 'Oni encantado', '#4f8fe0', '#6a3fc0'], 70: ['ermitao', 'Ermitão de cristal', '#7fb6e8'], 71: ['abissal', 'Peixe-abissal fantasma', '#4a5a86'], 72: ['mamute', 'Mamute da nevasca', '#6d86a8'], 76: ['tanque', 'Robô de guerra', '#e0912a'], 77: [':mapinguari', 'Mapinguari parrudo', '#c0392f', '#5c1a18'], 78: [':minotauro', 'Minotauro encantado', '#8a7ad0', '#3f3470'], 79: [':aracne', 'Aracne das sombras', '#6a4fb0', '#2b1f52'], 80: [':orochi', 'Hidra suprema', '#7a4fd6', '#1fa08a'],
  84: ['tatu', 'Tatu-bolão', '#a8784a'], 85: ['toupeirao', 'Toupeirão', '#4b3a72'], 100: ['zero', 'Paciente Zero', '#b06be0'],
};
// os outros já tinham corpo só deles: [lote, posição] do lotes.js ou a espécie do chefe
export const BASE = {
  1: [0, 1], // Potro de capim
  10: [44, 0], // Praga de gafanhotos
  11: [22, 0], // Raptor
  12: [29, 1], // Gato sagrado
  15: [26, 0], // Saci
  18: [45, 0], // Caco de gelo
  19: [30, 0], // Lobo da neve
  20: [24, 0], // Piranha
  21: [31, 1], // Corvo
  28: [43, 0], // Fogo-fátuo
  29: [27, 0], // Mula sem cabeça
  30: [39, 0], // Meteoro vivo
  31: [36, 0], // Morcego-vampiro
  32: [35, 1], // Lanterna-fantasma
  33: [26, 1], // Curupira
  39: [1, 0], // Caracol de pedra
  48: [28, 1], // Escaravelho
  49: [28, 0], // Múmia
  50: [29, 0], // Escorpião
  52: [23, 1], // Dino-ovo
  54: [33, 1], // Esqueleto-soldado
  55: [30, 1], // Guerreiro congelado
  56: [24, 1], // Caranguejo
  57: [25, 0], // Água-viva
  58: [25, 1], // Moreia
  59: [37, 0], // Zumbi
  62: [22, 1], // Tricerátopo
  63: [23, 0], // Anquilossauro
  67: [31, 0], // Gigante de gelo
  68: [34, 0], // Kappa
  73: [38, 1], // Robô
  74: [37, 1], // Armadura vazia
  75: [39, 1], // Sombra do vazio
  81: [0, 2], // Galhadão
  82: [1, 2], // Jabuti-morro
  83: [2, 2], // Sapona
  86: [28, 2], // Esfinge
  87: [22, 2], // Tiranossauro
  88: 'mola', // Barão Mola
  89: [29, 2], // Anúbis
  90: 'rainha', // Rainha Zum-Zum
  91: [24, 2], // Tubarão-martelo
  92: [25, 2], // Kraken
  93: [30, 2], // Iéti
  94: 'necro', // Ressuscitador
  95: [31, 2], // Fenrir
  96: [27, 2], // Boitatá
  97: [36, 2], // Colosso Remendado
  98: [37, 2], // Cérbero
  99: [38, 2], // Titã de Ferro
};
export const TOTAL = 100;
const feito = {};
function corpoDaEscada(n, r) {
  const ch = n + '/' + r; if (feito[ch]) return feito[ch]; const [corpo, nome, cor, cor2] = TROCA[n], rei = n > 80, o = new Obra(); o.fino = rei ? .8 : .62; o.anima = true;
  const d = corpo[0] === ':' ? corpoDoMundo(o, r, corpo.slice(1), F(cor), F(cor2), false) : CORPO[corpo]({ ...pecasDeBicho(o, r, rei), o, r }); if (rei) poeCoroa(o, r, { cor }, d.coroa);
  return feito[ch] = { geo: o.fim(1 / 40), r: r / 40, cor, nome, forma: d.anda, vira: d.vira, marcas: new Set(rei ? ['coroa'] : []), chao: d.pe * r / 40, cospe: d.cospe && d.cospe.map(v => v * r / 40) };
}
// o bicho do lugar n da escada (1 = mais fraco, 100 = mais forte), com o tamanho daquele lugar
export function modeloDoDegrau(n) {
  if (TROCA[n]) return corpoDaEscada(n, TAMANHO[n]);
  const b = BASE[n]; if (Array.isArray(b)) return modeloBicho(b[0], b[1], TAMANHO[n]);
  // Mola, Rainha e Ressuscitador têm medida própria: em vez de raio, TAMANHO guarda quanto esticar
  return { ...(b === 'necro' ? modeloNecro(false) : MODELO_NOVO[b]()), estica: TAMANHO[n] };
}
