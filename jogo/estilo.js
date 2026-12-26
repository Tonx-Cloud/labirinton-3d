// Estilo das janelas e dos botões: a pele de cada peça é esculpida na hora, em pedra, madeira ou ardósia, com a luz vindo do alto à esquerda.
// Só troca a pele (border-image): nenhuma medida, posição ou tamanho de botão muda.
const PX = 2; // a pele é desenhada no dobro do tamanho, para telas de muitos pontos
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// ruído que se repete a cada "per" pontos, para o meio da pele poder ser ladrilhado sem emenda
const sorte = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function ruido(x, y, cx, cy, per, s) { const nx = per / cx, ny = per / cy, X = x / cx, Y = y / cy, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = (a, n) => (a % n + n) % n, c = (a, b) => sorte(m(a, nx), m(b, ny), s); return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v; }
const GRAO = {
  pedra: (x, y, p) => .3 * ruido(x, y, 16, 16, p, 1) + .36 * ruido(x, y, 4, 4, p, 2) + .4 * ruido(x, y, 2, 2, p, 3),
  madeira: (x, y, p) => { const o = ruido(x, y, 32, 16, p, 7) * 10; return .6 * ruido(x, y + o, 64, 4, p, 4) + .4 * ruido(x, y + o, 32, 2, p, 5); },
  ardosia: (x, y, p) => .45 * ruido(x, y, 32, 4, p, 1) + .55 * ruido(x, y, 4, 2, p, 6),
  liso: () => .5,
};
const feitos = {}, grao1 = (nome, p) => feitos[nome + p] || (feitos[nome + p] = Float32Array.from({ length: p * p }, (_, i) => GRAO[nome](i % p, Math.floor(i / p), p)));
// desenho do meio dos painéis: devolve [profundidade da junta, claridade da peça]
const JUNTA = {
  blocos: (x, y, p) => { const l = p / 2, a = ((x % l) + l) % l, b = ((y % l) + l) % l, d = Math.min(a, b, l - a, l - b); return [suave(2.4, 0, d) * .7, (Math.floor(x / l) + Math.floor(y / l)) % 2 ? 1 : .9]; },
  tabuas: (x, y, p) => { const l = p / 4, b = ((y % l) + l) % l, d = Math.min(b, l - b); return [suave(2.6, 0, d), [1, .84, .94, .78][((Math.floor(y / l) % 4) + 4) % 4]]; },
};
// cor, grao, raio, bisel = largura da quina, aba = espessura que aparece embaixo, fundo = escavado, aro = moldura de metal, cravos = pregos nos cantos, redondo = medalhão
function esculpe({ cor, grao = 'pedra', forca = 1, raio = 20, bisel = 7, aba = 7, fundo = false, aro = null, larg = 5, cravos = null, junta = null, per = 64, b = 28, redondo = 0, brilho = .12, contorno = '#120c09' }) {
  const N = redondo || per + 2 * b, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data, C = rgb(cor), O = rgb(contorno), A = aro && rgb(aro), K = cravos && rgb(cravos), R = redondo ? N / 2 - 1 : raio;
  const dist = (x, y, h) => { if (redondo) return N / 2 - 1 - h / 2 - Math.hypot(x - N / 2, y - (N - h) / 2); const w = N / 2 - 1, k = (N - h) / 2 - 1, qx = Math.abs(x - N / 2) - w + R, qy = Math.abs(y - (N - h) / 2) - k + R; return R - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0); };
  const P = redondo ? 128 : per, G = grao1(grao, P), gr = (u, v) => G[((Math.round(v - .5) % P + P) % P) * P + (Math.round(u - .5) % P + P) % P], alt = (x, y) => gr(x - b, y - b, P) * .95 * forca - (junta ? JUNTA[junta](x - b, y - b, P)[0] * 3 : 0);
  // perfil da peça: sobe na quina e fica plana; escavado desce; o aro é um cordão de metal na beira
  const perfil = d => fundo ? -bisel * .8 * suave(1.5, 1.5 + bisel, d) : bisel * .8 * suave(1.5, 1.5 + bisel, d), cordao = d => { const t = (d - 2.5) / larg; return t > 0 && t < 1 ? Math.sqrt(1 - (2 * t - 1) ** 2) * larg * .55 : 0; };
  const L = [-.42, -.66, .62];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = x + .5, py = y + .5, dc = dist(px, py, 0), i = (y * N + x) * 4; if (dc <= 0) continue; const a = lim(dc + .2), dt = dist(px, py, aba); let r, k;
    if (dt <= 0) { const q = .42 + .1 * gr(x - b, y - b, P); r = (A || C).map(v => v * q); } // a lateral de baixo, na sombra
    else {
      const h = (u, v) => { const d = dist(u, v, aba); return (A ? cordao(d) + perfil(d - larg) : perfil(d)) + (A && d < larg + 3 ? 0 : alt(u, v)); }, e = 1, nx = h(px - e, py) - h(px + e, py), ny = h(px, py - e) - h(px, py + e), n = 1 / Math.hypot(nx, ny, 2), dot = (nx * L[0] + ny * L[1] + 2 * L[2]) * n, metal = A && dt > 2 && dt < larg + 3, [jt, cl] = junta ? JUNTA[junta](x - b, y - b, P) : [0, 1];
      const s = metal ? .35 + .8 * lim(dot) + 1.1 * lim(dot) ** 14 : .5 + .82 * lim(dot) + brilho * lim(dot) ** 10; r = (metal ? A : C).map(v => v * s * (metal ? 1 : cl * (1 - jt * .45) * (1 + (gr(x - b, y - b, P) - .55) * .34 * forca)));
      if (fundo) { const som = 1 - .5 * suave(14, 0, dist(px, py + 5, aba) - (A ? larg : 0)); r = r.map(v => v * som); }
      if (!metal) { const claro = suave(N, 0, y) * .1; r = r.map(v => v * (1 + claro)); }
    }
    const borda = suave(2.4, 1, dc); r = r.map((v, j) => v * (1 - borda) + O[j] * borda);
    if (K) for (const [ex, ey] of [[b * .5, b * .5], [N - b * .5, b * .5], [b * .5, N - b * .5 - aba], [N - b * .5, N - b * .5 - aba]]) { const dx = px - ex, dy = py - ey, q = Math.hypot(dx, dy); if (q < 5) { const l = lim(.62 - dx * .1 - dy * .13, .2, 1.5); r = K.map(v => v * l); } else if (q < 7) r = r.map(v => v * .55); }
    D[i] = lim(r[0], 0, 255); D[i + 1] = lim(r[1], 0, 255); D[i + 2] = lim(r[2], 0, 255); D[i + 3] = a * 255;
  }
  g.putImageData(im, 0, 0); return { url: `url(${c.toDataURL()})`, b };
}

// cores de estado iguais em todos os estilos: verde do portal da entrada, vermelho do portal da saída, azul das torres de gelo, ouro das tochas
const E = { verde: '#2f8a42', verm: '#a5352c', azul: '#2f6397', on: '#d99a26' };
export const ESTILOS = {
  1: { nome: 'Muralha', tx: '#fbe9c8', txBt: '#fff0d2', rel: '#2c1710', num: '#ffd257', fraco: '#dcc4a4', beira: '#96705a', trilho: '#8d6c58',
    painel: { cor: '#544440', junta: 'blocos', per: 128, raio: 16, aba: 6 }, janela: { cor: '#473833', junta: 'blocos', per: 128, raio: 26, aba: 8, aro: '#c99a3c', larg: 7 },
    ficha: { cor: '#1f1512', grao: 'liso', raio: 18, aba: 5, bisel: 3, aro: '#a98264', larg: 4 },
    bt: { cor: '#6e5142' }, cor: { grao: 'pedra' }, nicho: { cor: '#2a1c16', fundo: true, raio: 18, aba: 0, forca: .6 }, fam: { cor: '#65504a', raio: 18 }, bola: { cor: '#7d5d4e' } },
  2: { nome: 'Portão', tx: '#ffeccb', txBt: '#fff2da', rel: '#2b1507', num: '#ffd257', fraco: '#e2c69c', beira: '#7d8794', trilho: '#8b6a45',
    painel: { cor: '#5b3819', grao: 'madeira', junta: 'tabuas', per: 128, raio: 14, aba: 6, aro: '#5f6a77', larg: 6 }, janela: { cor: '#55341a', grao: 'madeira', junta: 'tabuas', per: 128, raio: 20, aba: 8, aro: '#69747f', larg: 9, cravos: '#e8b23a', b: 36 },
    ficha: { cor: '#21150b', grao: 'liso', raio: 16, aba: 5, bisel: 3, aro: '#a3743c', larg: 4 },
    bt: { cor: '#7c4d20', grao: 'madeira', raio: 14, forca: 1.2 }, cor: { grao: 'madeira', raio: 14, forca: .9 }, nicho: { cor: '#2c1a0d', grao: 'madeira', fundo: true, raio: 14, aba: 0, forca: .6 }, fam: { cor: '#7d5026', grao: 'madeira', raio: 14, forca: 1.1 }, bola: { cor: '#8a5a2b', grao: 'madeira', aro: '#7b8692', larg: 7 } },
  3: { nome: 'Ardósia e ouro', tx: '#f7ead0', txBt: '#fff3d9', rel: '#0c131c', num: '#ffd257', fraco: '#c4cbd3', beira: '#b88c37', trilho: '#7b6a42',
    painel: { cor: '#26303c', grao: 'ardosia', junta: 'blocos', per: 128, raio: 14, aba: 5, aro: '#b98a34', larg: 4 }, janela: { cor: '#222b37', grao: 'ardosia', junta: 'blocos', per: 128, raio: 24, aba: 8, aro: '#d0a03f', larg: 7 },
    ficha: { cor: '#0f161f', grao: 'liso', raio: 16, aba: 5, bisel: 3, aro: '#8c7440', larg: 4 },
    bt: { cor: '#455364', grao: 'ardosia', aro: '#b98a34', larg: 4, bisel: 5 }, cor: { grao: 'ardosia', aro: '#d0a03f', larg: 4, bisel: 5 }, nicho: { cor: '#111821', grao: 'ardosia', fundo: true, raio: 18, aba: 0, forca: .6 }, fam: { cor: '#33404f', grao: 'ardosia', raio: 18 }, bola: { cor: '#3a4757', grao: 'ardosia', aro: '#c4943a', larg: 6 } },
  4: { nome: 'Pedra do portal', tx: '#fbe9c8', txBt: '#2e1c13', rel: '#2c1710', num: '#ffd257', fraco: '#dcc9ae', beira: '#bfb2a2', trilho: '#a89a89', claro: true,
    painel: { cor: '#463730', junta: 'blocos', per: 128, raio: 16, aba: 6 }, janela: { cor: '#3c2e28', junta: 'blocos', per: 128, raio: 26, aba: 9, aro: '#c2b5a4', larg: 10, b: 34 },
    ficha: { cor: '#1c1411', grao: 'liso', raio: 18, aba: 5, bisel: 3, aro: '#b3a594', larg: 4 },
    bt: { cor: '#c4b4a4' }, cor: { grao: 'pedra' }, nicho: { cor: '#231813', fundo: true, raio: 18, aba: 0, forca: .6 }, fam: { cor: '#54433a', raio: 18, aro: '#b3a594', larg: 4 }, bola: { cor: '#5a483e', aro: '#c2b5a4', larg: 8 } },
};

const memoria = {};
function peles(n) {
  if (memoria[n]) return memoria[n]; const e = ESTILOS[n], t0 = performance.now(), v = {};
  v.painel = esculpe(e.painel); v.janela = esculpe(e.janela); v.bt = esculpe(e.bt); v.nicho = esculpe(e.nicho); v.fam = esculpe(e.fam); v.famon = esculpe({ ...e.fam, aro: '#ffcf4a', larg: 6 });
  // cartão das telas cheias: escuro e liso, para não se misturar com a parede de fundo e a letra ficar limpa
  v.ficha = esculpe(e.ficha); v.fichaon = esculpe({ ...e.ficha, aro: '#ffcf4a', larg: 6 });
  for (const k in E) v[k] = esculpe({ ...e.cor, cor: E[k], brilho: .2 });
  v.bola = esculpe({ ...e.bola, redondo: 128, aba: 8, bisel: 12 }); v.bolaAzul = esculpe({ ...e.bola, cor: E.azul, redondo: 128, aba: 8, bisel: 12, aro: '#e0a42c', larg: 7 });
  v.ms = performance.now() - t0; return memoria[n] = v;
}
const folha = n => {
  const e = ESTILOS[n], v = peles(n), r = 'html.estilo', pele = (k, larg = v[k].b / PX) => `background:none!important;border-color:transparent!important;border-style:solid;border-image:${v[k].url} ${v[k].b} fill / ${larg}px / 0 round!important;box-shadow:none!important;border-radius:0`, semBorda = 'border-width:0';
  const relevo = `text-shadow:0 1px 0 ${e.rel},0 2px 0 ${e.rel},0 3px 3px #0008`, relBt = e.claro ? `text-shadow:0 1px 0 #fff6` : relevo, colorido = `color:#fffaf0!important;text-shadow:0 1px 0 #0009,0 2px 2px #0008`, escuro = `color:#2a1604!important;text-shadow:none`;
  return `
${r}{--ouro:${e.num};--txt:${e.tx};--fraco:${e.fraco};--linha:${e.beira};--trilho:${e.trilho}}
${r} button{transition:transform .12s ease-out,filter .12s}${r} button:active:not(:disabled){transform:translateY(3px);filter:brightness(.86)}
${r} #sel button[data-s]{background:${e.bt.cor};color:${e.txBt}}
${r} :is(#topo,#torres){${pele('painel')}}
${r}.pe #botoes#botoes{${pele('painel')};background:${e.painel.cor}!important}
${r} .stats span{${pele('nicho', 10)};${relevo}}${r} #s-lives{color:#ff8d80}${r} #s-cor{color:#8fe08c}
${r} .stats .ic sup{background:#1b110c}
${r} :is(#botoes button,#menu .grade>*,#m-x,#sel button:not([data-s]),#pergunta button,#abertura button,#b-info#b-info){${pele('bt')};color:${e.txBt};${relBt}}
${r} :is(#b-start,#up,#b-guarda,.ok,#comeca)#b-start#b-start,${r} :is(#sel #up#up,#menu .grade>#b-guarda#b-guarda,#pergunta .ok.ok.ok,#abertura #comeca#comeca){${pele('verde')};${colorido}}
${r} :is(#sel #vd#vd,#pergunta .perigo.perigo.perigo){${pele('verm')};${colorido}}
${r} :is(#sel #tr#tr,#menu .grade>#b-opina#b-opina,#abertura #outro#outro,#botoes #b-mao.on.on,#botoes #b-start.seguido.seguido.seguido.seguido){${pele('azul')};${colorido}}
${r} :is(#botoes #b-pausa.on,#menu .grade>.on.on,#sel #mae#mae){${pele('on')};${escuro}}
${r} .cardh-x,${r}.cardh .faixa{${pele('painel')};color:${e.tx};${relevo}}
${r}.cardh .trilho::before{background:${e.trilho}}
${r}.cardh .no{${pele('nicho', 10)};${relevo}}${r}.cardh .no.agora{${pele('bt', 11)};color:${e.txBt};${relBt}}${r}.cardh .no.rei{${pele('famon', 11)};color:${e.tx};${relevo}}
${r}.deitado .hz{${pele('painel')};padding:6px 10px 8px;color:${e.tx}}${r} :is(#b-recolher,.barrinha){${pele('bt')};color:${e.txBt};${relBt}}
${r} #cardh-mais{${pele('janela')};color:${e.tx}}
${r} #tam{${pele('janela')};color:${e.tx};${relevo}}${r} #tam button{${pele('bt')};color:${e.txBt};${relBt}}${r} #tam .ok.ok{${pele('verde')};${colorido}}${r} #tam #inclina-volta:disabled{border-image:none!important;color:${e.tx}}
${r} .fam{${pele('fam')}}${r} .fam:is(.on,:hover){${pele('famon')}}${r} .fam b,${r} .fam span,${r} .fam small{${relevo}}${r} .fam span{color:${e.tx}}${r} .fam small{color:${e.tx}}${r} .fam.cara b{color:#ffab92}
${r}${r.slice(4)}.movel.movel #bolas #boosters .bst button,${r}${r.slice(4)}.movel.movel #bolas>#b-bst{background:${v.bola.url} 50%/100% 100% no-repeat;border-color:transparent;box-shadow:0 4px 8px #0009;color:${e.tx}}
${r}${r.slice(4)}.movel.movel #bolas>#b-cam{background:${v.bolaAzul.url} 50%/100% 100% no-repeat;border-color:transparent;box-shadow:0 4px 8px #0009}
${r} .bst circle{fill:#0000}${r} .bst.ativo circle{fill:var(--c)}${r} .bst .trilho{stroke:#0006}
${r}${r.slice(4)}.movel.movel #bolas kbd{background:${e.rel};color:${e.tx};border-color:${e.beira}}
${r} :is(#menu,#pergunta) .cx,${r} #abertura .cx{${pele('janela')};color:${e.tx}}${r} :is(#menu,#pergunta) h3{${relevo}}
${r} #volumes input::-webkit-slider-runnable-track{border-color:${e.beira};background:linear-gradient(90deg,var(--ouro) var(--v,50%),#1b110c 0)}${r} #volumes input::-webkit-slider-thumb{background:${v.bola.url} 50%/100% 100%;border:0}
${r} #sel#sel.on{${pele('janela')};color:${e.tx}}${r} #sel .nums div{${pele('nicho', 10)};${semBorda};${relevo}}${r} #sel .nome{color:${e.tx};${relevo}}${r} #sel :is(.rot,.ci,.casa small,.nivel small){color:${e.fraco}!important}${r} #sel .xpb{background:#1b110c}${r} #sel .xpb i{background:${e.num}}
${r} #sel .palco{box-shadow:inset 0 -4px 0 var(--b);background:radial-gradient(ellipse 60% 58% at 50% 60%,color-mix(in srgb,var(--f) 34%,#0000),#0000)}
${r} #guia{${pele('janela')};${semBorda};color:${e.tx}}${r} #guia header{border-bottom-color:${e.beira}}${r} #guia :is(h2,h3){color:${e.num};background:none;${relevo}}${r} #guia :is(header small,.g-tem,.nota,.g-ref p.nota){color:${e.fraco}}
${r} #guia button:not(.g-card){${pele('bt')};color:${e.txBt};${relBt}}${r} #guia .g-abas button{${pele('bt', 11)}}
${r} #guia .g-abas button.on{${pele('on', 11)};${escuro}}
${r} #guia .g-ref button.sim{${pele('verde')};${colorido}}${r} #guia .g-ref button.fogo{${pele('verm')};${colorido}}
${r} #guia :is(.g-ref,.g-card){${pele('ficha')};color:${e.tx};text-shadow:none}${r} #guia :is(.g-ref,.g-card) :is(h3,b){text-shadow:none}${r} #guia .g-card.feito{${pele('fichaon')};background:none!important}
${r} #guia .l-caixa{${pele('nicho', 10)};${relevo};color:${e.num}}${r} #guia .l-aviso{color:${e.tx};${relevo}}
${r} #guia .l-card{${pele('ficha', 9)};color:${e.tx}}${r} #guia .l-card.pode{${pele('fichaon', 11)}}${r} #guia .l-card h3 small{color:${e.fraco}}${r} #guia .l-card :is(h3,p){text-shadow:none}
${r} #guia .l-nicho{background:radial-gradient(ellipse 60% 64% at 36% 58%,color-mix(in srgb,var(--f) 70%,#0000),#0000),${e.rel}}${r} #guia .l-est .l-nicho{background:radial-gradient(ellipse 72% 64% at 50% 58%,color-mix(in srgb,var(--f) 70%,#0000),#0000),${e.rel}}
${r} #guia :is(.l-card,.g-ref) .l-bt.l-bt.pode{${pele('verde')};${colorido}}${r} #guia :is(.l-card,.g-ref) .l-bt.l-bt:is(.falta,.presa,.tem){${pele('nicho', 10)};${relevo}}${r} #guia :is(.l-card,.g-ref) .l-bt.l-bt.falta{color:#ffc9b5}${r} #guia .l-bt.falta b{color:${e.num}}${r} #guia :is(.l-card,.g-ref) .l-bt.l-bt.presa{color:${e.tx}}${r} #guia .l-bt.tem{color:#a9f2b6}
${r} #guia .g-medalhas span{${pele('nicho', 10)};${semBorda}}${r} #guia .g-barra{background:#0f0906;box-shadow:0 0 0 1px ${e.trilho}}${r} #guia .g-meta{border-top-color:${e.beira}}
${r} #guia .g-ficha>div{${pele('ficha')};color:${e.tx};text-shadow:none}${r} #guia .g-ficha :is(h2,h3,p){text-shadow:none}
${r} :is(#g-conf>div,#info#info){${pele('janela')};color:${e.tx}}${r} :is(#g-conf,#info) button{${pele('bt')};color:${e.txBt};${relBt}}${r} :is(#g-conf,#info) :is(h2,h3){color:${e.num};${relevo}}
${r} .g-abre.g-abre{${pele('bt')};color:${e.num}!important;${relBt}}
${r} #fim section{${pele('painel')};color:${e.tx}}${r} #fim .bt button{${pele('bt')};color:${e.txBt};${relBt}}${r} #fim .bt button#rev{${pele('verde')};${colorido}}${r} #fim .bt button[data-desafio]{${pele('azul')};${colorido}}
${r} #tut{${pele('painel')};color:${e.tx}}${r} #tut button{${pele('bt')};color:${e.txBt};${relBt}}
${r} #aviso{${pele('verm')};${semBorda};${colorido}}${r} #aviso.bom{${pele('verde')};${semBorda}}
`;
};
const no = document.createElement('style'); document.head.append(no);
export function poeEstilo(n) { document.documentElement.classList.toggle('estilo', !!ESTILOS[n]); if (document.head.lastChild !== no) document.head.append(no); no.textContent = ESTILOS[n] ? folha(n) : ''; return ESTILOS[n] ? { ms: +peles(n).ms.toFixed(1), kb: Math.round(no.textContent.length / 1024) } : null; }
window.ESTILO = poeEstilo;
// pedido do Ton: o estilo Muralha é o do jogo. ?estilo=0 volta ao liso (para conferir), ?estilo=2 a 4 mostram os outros
const q = new URLSearchParams(location.search).get('estilo') ?? '1';
if (document.readyState === 'complete') poeEstilo(q); else addEventListener('load', () => poeEstilo(q));
