// Os 5 mapas especiais em 3D: o que há em cada casa que não é chão comum. Tudo entra na mesma geometria parada da arena:
// um desenho só, sem custo por quadro. Cores escuras de propósito, para torres e bichos saltarem por cima.
import { T, mat, luz, PI, PI2 } from './kit.js?v=b6e148eee0';

// quanto o chão destes mapas fica acima do fundo: é o barranco que aparece na beira da água e da lava
export const FUNDO = .24;
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const cubo = new T.BoxGeometry(1, 1, 1), pedra = new T.DodecahedronGeometry(1);

const ESTILO = {
  pontes: { terra: ['#4a3822', '#3d2e1c'], agua: ['#1d5f8a', '#246e99'], brilho: '#8fd0e8' },
  templo: { terra: ['#7a5a32', '#694c29'], agua: null },
  serra: { terra: ['#4d6378', '#415567'], agua: null, morro: ['#7fa6c2', '#c4d8e8'] },
  cratera: { terra: ['#2b1d1c', '#221616'], agua: null, morro: ['#6a4f52', '#8d7174'] },
  pantano: { terra: ['#2c2b23', '#24231d'], agua: ['#1c3b33', '#21453b'], brilho: '#5f8f6e' },
};

// o = Obra da arena; id = o mapa; sinal(c, r) = o que o desenho diz da casa (null fora dele); c0..r1 = janela em jogo
function arenaEspecial(o, id, sinal, [c0, r0, c1, r1]) {
  const E = ESTILO[id];
  const bloco = (x, y, z, w, h, d, m, giro = 0) => o.add(cubo, m, { pos: [x, y, z], esc: [w, h, d], rot: [0, giro, 0] });
  const rocha = (x, y, z, rx, ry, rz, m, giro = 0) => o.add(pedra, m, { pos: [x, y, z], esc: [rx, ry, rz], rot: [0, giro, 0] });
  const liquido = (c, r) => sinal(c, r) === '~';
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const x = c - 10.5, z = r - 6.5, s = sinal(c, r), h = ((c * 73 + r * 151) % 97) / 97, h2 = ((c * 41 + r * 17) % 89) / 89, par = (c + r) % 2;
    if (s === '~') { liquidos(c, r, x, z, h, h2); continue; }
    bloco(x, -.11 - FUNDO / 2, z, 1, FUNDO, 1, mat(E.terra[par], .95)); // a terra debaixo da laje
    if (s === '#') cheio[id](x, z, h, h2, c, r);
    else if (s === 'o') enfeite[id](x, z, h, h2);
    else if (s === '=') passagem[id](c, r, x, z, h, h2);
    else if (s === '^') morro(x, z, E.morro);
  }

  function liquidos(c, r, x, z, h, h2) {
    const par = (c + r) % 2, y = -.075 - FUNDO; // o topo fica acima do da plataforma, senão a cor dela aparece por cima da água
    if (id === 'cratera') { // lava: acesa, com placas de pedra boiando
      bloco(x, y, z, 1, .08, 1, luz(par ? '#9c2f0a' : '#a8380c', .6));
      rocha(x + (h - .5) * .5, y + .04, z + (h2 - .5) * .5, .2 + h * .12, .04, .16 + h2 * .1, mat('#2a1512', .9), h * 6);
      if (h > .62) rocha(x - (h2 - .5) * .6, y + .05, z - (h - .5) * .6, .07, .04, .07, luz('#ffb31a', 1.6));
      return;
    }
    bloco(x, y, z, 1, .08, 1, mat(E.agua[par], .12, .1, .12));
    if (h > .45) bloco(x + (h2 - .5) * .5, y + .045, z + (h - .7) * .9, .07, .012, .26 + h2 * .2, mat(E.brilho, .3, 0, .25)); // fio de luz na água
    if (id === 'pantano' && h2 > .72) o.cil(.16, .16, .02, mat('#3f6b3a', .8), { pos: [x - (h - .5) * .5, y + .05, z + (h2 - .85) * 2] }, 8);
  }
}

// ---------- obstáculos: cada um tem uma base escura, para não se confundir com casa livre ----------
function base(o, x, z, cor) { o.add(cubo, mat(cor, .95), { pos: [x, .07, z], esc: [.97, .14, .97] }); }
const rochas = (o, x, z, h, h2, a, b) => {
  o.add(pedra, mat(a, .9), { pos: [x - .07, .26, z - .04], esc: [.38, .3 + h * .2, .36], rot: [h, h * 6, 0] });
  o.add(pedra, mat(b, .9), { pos: [x + .22, .2, z + .2], esc: [.2, .18 + h2 * .1, .2], rot: [0, h2 * 6, h2] });
};
let atual = null; // a Obra em uso, para os desenhos abaixo não a repetirem em cada chamada
const cheio = {
  pontes(x, z, h) { // pinheiro
    base(atual, x, z, '#233a22'); const alto = .2 + h * .14;
    atual.cil(.07, .1, alto, mat('#4a3019', .95), { pos: [x, .14 + alto / 2, z] }, 6);
    for (let i = 0; i < 3; i++) atual.cone(.44 - i * .1, .36, mat(['#1f4a2a', '#265a32', '#2f6b3a'][i], .9), { pos: [x, .14 + alto + .1 + i * .19, z], rot: [0, h * 6 + i, 0] }, 7);
  },
  templo(x, z, h, h2, c, r) { // muro caído: blocos de arenito de alturas diferentes
    base(atual, x, z, '#5c4526'); const alto = .28 + h * .34;
    atual.caixa(.86, alto, .86, mat('#a27a46', .9), { pos: [x, .14 + alto / 2, z] }, .05);
    if (h2 > .35) atual.caixa(.44, .18, .5, mat('#bd945a', .9), { pos: [x + (h2 - .65) * .5, .23 + alto, z + (h - .5) * .3], rot: [0, (h2 - .5) * .7, 0] }, .03);
  },
  serra(x, z, h, h2) { // penhasco com neve em cima
    base(atual, x, z, '#2f4254'); const alto = .34 + h * .26;
    atual.add(pedra, mat('#5c7286', .9), { pos: [x, alto * .7, z], esc: [.5, alto, .48], rot: [0, h * 6, h2 * .3] });
    atual.add(pedra, mat('#dce9f3', .6), { pos: [x - .04, alto * 1.45, z - .03], esc: [.24, .12, .22], rot: [0, h2 * 6, 0] });
  },
  cratera(x, z, h, h2) { // obsidiana
    base(atual, x, z, '#1a1012');
    for (let i = 0; i < 3; i++) { const a = h * 6 + i * PI2 / 3; atual.cone(.2 - i * .02, .34 + ((h2 + i * .37) % 1) * .34, mat('#3a2b33', .25, .3), { pos: [x + Math.cos(a) * .2, .34, z + Math.sin(a) * .2], rot: [Math.sin(a) * .18, 0, -Math.cos(a) * .18] }, 5); }
  },
  pantano(x, z, h, h2) { // árvore seca
    base(atual, x, z, '#3f5236'); const m = mat('#a08a70', .9), alto = .8 + h * .3;
    atual.barra([x, .1, z], [x + (h - .5) * .14, alto, z], .17, m, {}, 6, .08);
    for (let i = 0; i < 4; i++) { const a = h2 * 6 + i * 1.6, y = .34 + i * .14; atual.barra([x, y, z], [x + Math.cos(a) * .44, y + .24, z + Math.sin(a) * .44], .075, m, {}, 5, .03); }
  },
};
const enfeite = {
  pontes(x, z, h, h2) { base(atual, x, z, '#2b3626'); rochas(atual, x, z, h, h2, '#6f7a6c', '#56604f'); },
  templo(x, z, h) { // coluna; uma ou outra quebrada
    base(atual, x, z, '#5c4526'); const alto = h > .7 ? .4 : .74;
    atual.cil(.23, .27, alto, mat('#d2ae72', .75), { pos: [x, .14 + alto / 2, z] }, 10);
    atual.caixa(.64, .1, .64, mat('#e0c088', .75), { pos: [x, .19 + alto, z], rot: [0, h > .7 ? .5 : 0, 0] }, .02);
  },
  serra(x, z, h) { // pinheiro nevado
    base(atual, x, z, '#2f4254'); atual.cil(.07, .09, .24, mat('#4b3522', .95), { pos: [x, .26, z] }, 6);
    for (let i = 0; i < 3; i++) atual.cone(.4 - i * .09, .32, mat(['#24484a', '#336066', '#c8dbe6'][i], .85), { pos: [x, .45 + i * .2, z], rot: [0, h * 6 + i, 0] }, 7);
  },
  cratera(x, z, h) { // colunas de basalto
    base(atual, x, z, '#1a1012');
    for (let i = 0; i < 4; i++) { const alto = .22 + ((h + i * .29) % 1) * .4; atual.cil(.21, .21, alto, mat(['#4d4146', '#5b4d50'][i % 2], .8), { pos: [x + (i % 2 ? .21 : -.21), .14 + alto / 2, z + (i < 2 ? -.2 : .2)] }, 6); }
  },
  pantano(x, z, h) { // lápide torta
    base(atual, x, z, '#3f5236'); const giro = (h - .5) * .5, m = mat('#aeb4ba', .85), cruz = mat('#5a6066', .9);
    atual.caixa(.62, .6, .26, m, { pos: [x, .44, z], rot: [0, giro, 0] }, .05);
    atual.cil(.31, .31, .26, m, { pos: [x, .74, z], rot: [PI / 2, 0, giro] }, 14);
    atual.caixa(.1, .36, .03, cruz, { pos: [x, .56, z + .145], rot: [0, giro, 0] }, .01);
    atual.caixa(.28, .09, .03, cruz, { pos: [x, .62, z + .145], rot: [0, giro, 0] }, .01);
  },
};

// ---------- passagem: o bicho anda, torre não entra. Baixa, para as setas do caminho passarem por cima ----------
let casa = null;
const passagem = {
  pontes(c, r, x, z) { // tábuas atravessadas e guarda-corpo do lado da água
    for (let i = 0; i < 4; i++) atual.add(cubo, mat(i % 2 ? '#8a5f34' : '#765028', .85), { pos: [x - .375 + i * .25, -.005, z], esc: [.22, .04, 1] });
    for (const s of [-1, 1]) if (casa(c, r + s) === '~') {
      for (const k of [-.4, .4]) atual.add(cubo, mat('#4a3019', .9), { pos: [x + k, .14, z + s * .46], esc: [.11, .3, .11] });
      atual.add(cubo, mat('#a9773f', .85), { pos: [x, .24, z + s * .46], esc: [1, .06, .06] });
    }
  },
  templo(c, r, x, z) { // mosaico: ladrilhos pequenos em duas cores
    atual.add(cubo, mat('#8a6a30', .7), { pos: [x, -.012, z], esc: [1, .04, 1] });
    for (const a of [-1, 1]) for (const b of [-1, 1]) atual.add(cubo, mat((a * b > 0) === ((c + r) % 2 === 0) ? '#2f7f79' : '#b99256', .55), { pos: [x + a * .235, .003, z + b * .235], esc: [.43, .03, .43] });
  },
  serra() {},
  cratera(c, r, x, z, h, h2) { // crosta de lava endurecida, com rachaduras acesas
    atual.add(cubo, mat('#4a3438', .9), { pos: [x, -.035, z], esc: [1, .08, .96] });
    atual.add(cubo, luz('#ff6a12', 1.3), { pos: [x + (h - .5) * .5, .006, z], esc: [.035, .008, .62], rot: [0, (h2 - .5) * 1.6, 0] });
    atual.add(cubo, luz('#ff8a1e', 1.1), { pos: [x - (h2 - .5) * .4, .006, z + (h - .5) * .5], esc: [.34, .008, .03], rot: [0, (h - .5), 0] });
  },
  pantano(c, r, x, z, h, h2) { // lama com tufos de junco
    atual.add(cubo, mat((c + r) % 2 ? '#43341f' : '#3b2e1c', .45, .1), { pos: [x, -.012, z], esc: [1, .04, 1] }); // a casa inteira de barro: redondo parecia enfeite
    atual.cil(.2 + h * .1, .2 + h * .1, .012, mat('#6e5a36', .15, .15), { pos: [x + (h - .5) * .3, .011, z + (h2 - .5) * .3] }, 10);
    if (h2 > .55) for (let i = 0; i < 3; i++) atual.cone(.035, .2 + i * .04, mat('#7d8a3c', .8), { pos: [x + .3 + i * .05, .1, z - .32 + i * .07] }, 4);
  },
};

// ---------- morro: moldura de pedra alta nas quinas. A torre senta dentro dela ----------
function morro(x, z, [chao, borda]) {
  atual.add(cubo, mat(chao, .7), { pos: [x, -.005, z], esc: [.9, .04, .9] });
  for (const [a, b] of LADOS) atual.add(cubo, mat(borda, .65), { pos: [x + a * .43, .07, z + b * .43], esc: [a ? .12 : .98, .16, b ? .12 : .98] });
  for (const a of [-1, 1]) for (const b of [-1, 1]) atual.add(cubo, luz('#ffd86a', .9), { pos: [x + a * .43, .19, z + b * .43], esc: [.13, .09, .13] });
}

// entrada: prepara o que os desenhos acima usam e monta o mapa
export function montaEspecial(o, id, sinal, janela) { atual = o; casa = sinal; arenaEspecial(o, id, sinal, janela); atual = casa = null; }
