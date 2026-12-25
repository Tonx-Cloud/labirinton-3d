// Cenários: só cores, luz e um enfeite nos cantos. O tamanho das casas, a câmera e as regras não mudam.
import { mat, luz, M, PI, PI2 } from './kit.js?v=54615053bd';
const C = Math.cos, S = Math.sin;

// pedido do Ton: o cenário troca a cada tantas hordas, nesta ordem, e depois o ciclo se repete
export const CENARIO_A_CADA = 25;
export const ORDEM = ['floresta', 'deserto', 'gelo', 'vulcao', 'marmore'];
export const cenarioDaHorda = horda => ORDEM[Math.floor((Math.max(1, horda || 1) - 1) / CENARIO_A_CADA) % ORDEM.length];

export const TEMAS = {
  castelo: { nome: 'Castelo', tijolo: ['#5d4a40', '#33241e'], canto: ['#6d5143', '#96705a'], pedras: ['#bfb2a2', '#8f8378', '#d6c9b8'], base: ['#2c3440', '#1b212a', '#ffb13b'], piso: ['#1f2835', '#1c2430'], trilha: ['#c59a45', .08], seta: [1, .86, .55], forca: 1,
    letra: ['#3a2117', '#f7e2bc'], chama: ['#ff5a1f', '#ff9d2e', '#ffe07a'], sol: ['#fff0d8', 3.6], contra: ['#9fc4ff', 2.4], ceu: ['#b9d2ff', '#4a3a34', .86], fundo: [[.012, .022, .045], [.05, .014, .03], [.16, .02, .035], [.03, .07, .15]] },
  floresta: { nome: 'Clareira', tijolo: ['#5b6250', '#39422f'], canto: ['#5d6650', '#7d8a68'], pedras: ['#a9ad97', '#7d836e', '#c3c7af'], base: ['#3a2b1c', '#241a10', '#a6e05a'], piso: ['#28342b', '#232e26'], trilha: ['#a98a62', .34], seta: [1, .93, .62], forca: 1.15,
    letra: ['#1e2614', '#f3f0c4'], chama: ['#ff7a1f', '#ffb52e', '#ffef9a'], sol: ['#fff2cf', 3.7], contra: ['#a8e0c8', 2.1], ceu: ['#c6e4d6', '#3d4a2c', .86], fundo: [[.008, .03, .022], [.02, .035, .012], [.03, .10, .03], [.05, .09, .02]],
    enfeite(o, x, z) { o.cil(.11, .14, .4, mat('#5b3d22', .9), { pos: [x, 1.25, z] }, 6); for (let i = 0; i < 3; i++) o.cone(.62 - i * .15, .62, mat(['#2f6b34', '#3a7f3d', '#4c9a48'][i], .85), { pos: [x, 1.6 + i * .34, z], rot: [0, i, 0], fx: [0, .008, 0, 0] }, 7); } },
  deserto: { nome: 'Ruína no deserto', tijolo: ['#a5793f', '#7a5429'], canto: ['#a87c42', '#caa05e'], pedras: ['#d9bd8a', '#b3925d', '#ead3a4'], base: ['#6b4a26', '#432d16', '#3fd0c4'], piso: ['#41382f', '#3a322a'], trilha: ['#d6b888', .42], seta: [.98, .95, .8], forca: 1.3,
    letra: ['#4a2c10', '#fff0cc'], chama: ['#ff6a1f', '#ffac2e', '#fff0a0'], sol: ['#ffe2ae', 3.7], contra: ['#8fc6e0', 2.0], ceu: ['#e2dccb', '#6a4a2a', .8], fundo: [[.05, .028, .014], [.09, .04, .012], [.16, .08, .02], [.10, .045, .02]],
    enfeite(o, x, z) { o.cil(.2, .3, .9, mat('#d2ae6c', .8), { pos: [x, 1.4, z], rot: [0, PI / 4, 0] }, 4); o.cone(.24, .28, M.ouro, { pos: [x, 1.98, z], rot: [0, PI / 4, 0] }, 4); } },
  gelo: { nome: 'Lago congelado', tijolo: ['#7f9db8', '#55718c'], canto: ['#7e9cb8', '#b6d2e6'], pedras: ['#dcebf5', '#a3bfd4', '#f2f9ff'], base: ['#3c5670', '#22354a', '#63d8ff'], piso: ['#1f2f42', '#1a293a'], trilha: ['#a9c6da', .3], seta: [.9, .98, 1], forca: 1.25,
    letra: ['#17324a', '#ffffff'], chama: ['#1f8bff', '#4cc4ff', '#d8f7ff'], sol: ['#f2f6ff', 3.5], contra: ['#ffc9a0', 1.7], ceu: ['#cfe6ff', '#38506a', .92], fundo: [[.012, .035, .07], [.02, .03, .08], [.03, .10, .17], [.05, .07, .17]],
    enfeite(o, x, z) { for (let i = 0; i < 5; i++) { const a = i * PI2 / 5; o.cristal(.17, i ? .6 + (i % 2) * .3 : 1.25, mat('#9ad8ff', .1, .05, .35), { pos: [x + (i ? C(a) * .3 : 0), 1.0, z + (i ? S(a) * .3 : 0)], rot: i ? [S(a) * .35, 0, -C(a) * .35] : [0, 0, 0] }); } } },
  vulcao: { nome: 'Boca do vulcão', tijolo: ['#4a3f42', '#2a2427'], canto: ['#483c3f', '#655559'], pedras: ['#7c6c6c', '#544849', '#98867f'], base: ['#2a1d1c', '#170f0f', '#ff5a1c'], piso: ['#28272b', '#232226'], trilha: ['#b0603a', .3], seta: [1, .62, .22], forca: 1.9,
    letra: ['#1a0d0a', '#ffdcae'], chama: ['#ff3a0f', '#ff7a1e', '#ffd05a'], sol: ['#ffe2c8', 3.5], contra: ['#ff8a5a', 2.2], ceu: ['#c4b8c8', '#5a261a', .84], fundo: [[.035, .012, .012], [.09, .02, .006], [.20, .04, .01], [.11, .02, .01]],
    enfeite(o, x, z) { o.cone(.56, .85, mat('#3a2f33', .9), { pos: [x, 1.4, z] }, 7); o.cil(.17, .22, .16, luz('#ff5a14', 2.4), { pos: [x, 1.78, z] }, 7); for (let i = 0; i < 3; i++) { const a = i * 2.1 + .6; o.barra([x + C(a) * .15, 1.78, z + S(a) * .15], [x + C(a) * .5, 1.08, z + S(a) * .5], .05, luz('#ff6a1c', 1.8), {}, 4); } } },
  marmore: { nome: 'Templo de mármore', tijolo: ['#b9b3a8', '#8d877e'], canto: ['#bdb6aa', '#ddd7cb'], pedras: ['#efe9dd', '#c2bbae', '#fffaf0'], base: ['#4d5b72', '#303b4d', '#ffcf5a'], piso: ['#363441', '#302e3a'], trilha: ['#e2d3b0', .36], seta: [1, .95, .78], forca: 1.3,
    letra: ['#5a4a2c', '#fffdf4'], chama: ['#ff8a1f', '#ffc23e', '#fff3b4'], sol: ['#fff4dc', 3.3], contra: ['#a9c8ff', 2.2], ceu: ['#d4e2ff', '#4a5266', .86], fundo: [[.03, .05, .10], [.05, .05, .11], [.12, .13, .22], [.08, .11, .22]],
    enfeite(o, x, z) { o.cil(.2, .23, .62, mat('#ece5d8', .5), { pos: [x, 1.38, z] }, 10); o.caixa(.58, .12, .58, mat('#ffffff', .5), { pos: [x, 1.74, z] }, .03); o.bola(.2, M.ouro, { pos: [x, 1.98, z] }, 10); } },
};
