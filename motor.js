// LabirinTON: tower defense onde AS TORRES FORMAM O CAMINHO. Mapa vazio, 1 entrada, 1 saída.
// Os inimigos sempre seguem o caminho MAIS CURTO; cada torre colocada vira parede e o caminho é recalculado.
// Não pode fechar o caminho por completo. A simulação roda aqui, num worker do próprio navegador; a página só desenha.
import './torres.js?v=b6e148eee0';
import './lotes.js?v=b6e148eee0';
import './selecao.js?v=b6e148eee0';
import './antidotos.js?v=b6e148eee0';
import './carac.js?v=b6e148eee0';
import './caminhos.js?v=b6e148eee0';
import './guia.js?v=b6e148eee0';
import './mapas.js?v=b6e148eee0';
import { reorganiza } from './magia.js?v=b6e148eee0';
import { gasta, socorro, horaDoTom, sobeCaminhos, PLANO, PLANO_ESTRUTURA } from './robo.js?v=b6e148eee0';
import { caminho as rota } from './improvisa.js?v=b6e148eee0';
const { TOWERS, ESTAGIOS, LOTES, SELECAO, CAR, CAM, GUIA, TABULEIROS, ANTIDOTOS, ANTIDOTO_CUSTO, ANTIDOTO_NIVEL } = globalThis;
const COLS = 22, ROWS = 14, CS = 40, DT = 1 / 30;
const dist2d = (x, y) => Math.sqrt(x * x + y * y); // com cem bichos vivos o Math.hypot pesa muito mais
const SPAWN = [0, 6], EXIT = [21, 7];
// O mapa cresce: a grade é sempre 22 x 14 e o que muda é a janela em jogo, no meio dela. Assim nenhuma torre troca de casa quando o mapa cresce.
// c e r = quantas casas a janela perde de cada lado; vida = quanto da vida da horda vale nesse tamanho (caminho menor, menos tempo atirando)
const MAPAS = {
  p: { nome: 'Pequeno', c: 4, r: 2, vida: [[10, 1], [16, .85]] },
  m: { nome: 'Médio', c: 2, r: 1, vida: [[1, 1]] },
  g: { nome: 'Grande', c: 0, r: 0, vida: [[1, 1]] },
};
// quando cresce: ao vencer um chefe (horda de 5 em 5), com experiência bastante (1 por bicho abatido na partida); na horda de garantia cresce de qualquer jeito
const CRESCE = { p: { para: 'm', de: 10, garante: 15, quer: 300 }, m: { para: 'g', de: 20, garante: 25, quer: 2300 } };
const area = { c0: 0, c1: COLS - 1, r0: 0, r1: ROWS - 1 };
// muda a janela e os dois portões; SPAWN e EXIT são os mesmos vetores para todo mundo que já os guardou
function poeArea(tam, forma = G ? G.forma : null) {
  const { c, r } = MAPAS[tam]; Object.assign(area, { c0: c, c1: COLS - 1 - c, r0: r, r1: ROWS - 1 - r }); FORMA = forma ? TABULEIROS.POR[forma] : null;
  SPAWN[0] = area.c0; EXIT[0] = area.c1; SPAWN[1] = FORMA ? FORMA.e : 6; EXIT[1] = FORMA ? FORMA.s : 7;
}
// tabuleiro da campanha em jogo (mapas.js): o que fica fora do recorte é pedra. Sem ele, o mapa é o retângulo de sempre
let FORMA = null; const recorte = (c, r) => !!FORMA && TABULEIROS.pedra(FORMA.id, c, r);
const casasAbertas = () => FORMA && FORMA.id !== 'classico' ? FORMA.casas : (area.c1 - area.c0 - 1) * (area.r1 - area.r0 - 1);
// as laterais são muro (só a entrada e a saída são abertas): a área de construção é a de dentro, 20 x 12
const muro = (c, r) => (c <= area.c0 || r <= area.r0 || c >= area.c1 || r >= area.r1 || recorte(c, r)) && !(c === SPAWN[0] && r === SPAWN[1]) && !(c === EXIT[0] && r === EXIT[1]);
// vida e dano 10 vezes menores. Partida salva sem esta marca está na escala antiga e é convertida ao abrir.
const ESCALA = 10, CASCA = 1 / ESCALA; // a casca é escrita em pontos da escala antiga (3 a 10)
function paraEscalaNova(d) {
  if (d.escala === ESCALA) return d;
  const div = (o, ...ks) => { for (const k of ks) if (o && typeof o[k] === 'number') o[k] /= ESCALA; }, vida = z => { div(z, 'hp', 'maxhp'); for (const k in z.por || {}) z.por[k] /= ESCALA; };
  for (const x of d.towers) { div(x, 'dano'); div(x.bonus, 'dps'); div(x.mae, 'dps'); }
  for (const v of Object.values(d.porTipo || {})) div(v, 'dano');
  for (const z of [...(d.zombies || []), ...(d.queue || []), ...(d.cuspidas || []).map(c => c.dados)]) vida(z);
  div(d.bombatom, 'tirou'); d.escala = ESCALA; return d;
}
// número pequeno vai com uma casa depois da vírgula; vida arredonda para cima, para nunca mostrar 0 com o bicho vivo
const casa1 = v => v >= 100 ? Math.round(v) : +v.toFixed(1), vidaNaTela = v => v >= 100 ? Math.ceil(v) : Math.ceil(v * 10 - 1e-6) / 10;
const REGRAS = 3; // muda quando as regras mudam o bastante para o recorde não valer mais
// poderes de cada lote: [soldado 1, soldado 2, chefe]; vid/vel = multiplicadores de vida e velocidade
const P = (vid, vel, o = {}) => ({ vid, vel, ...o });
const MEC = [
  [P(1, 1), P(.7, 1.45), P(1, 1)],
  [P(1, .9, { arm: 3 }), P(.9, 1, { arm: 3 }), P(1, 1, { arm: 6, cascaCai: 1 })],
  [P(1, 1, { divide: 1 }), P(1.2, .95, { divide: 1 }), P(1, .9, { solta: 4 })],
  [P(1, 1, { ciclo: [2, 6] }), P(.7, 1.45, { inicio: 1 }), P(1, .9, { quartos: 1.5 })],
  [P(1.1, 1, { muco: 2 }), P(.7, 1.3, { faisca: 1 }), P(1, .9, { pulso: 6 })],
  [P(1, 1, { termo: 1 }), P(.9, 1.1, { termo: 1, brasa: 1 }), P(1, .95, { termo: 1, febre: 10 })],
  [P(.9, 1, { oculto: 1 }), P(.8, 1.2, { sombra: 1 }), P(1, .9, { sombra: 1, teleporta: 6 })],
  [P(.9, 1.1, { pula: 1 }), P(.5, 1.6), P(1, 1, { pulaFerido: 1 })],
  [P(1, 1, { cura: .05 }), P(1.8, .75), P(1, .8, { regen: .02 })],
  [P(1, 1, { elo: 1 }), P(1.1, 1, { elo: 1 }), P(1, .85, { tapete: 1 })],
  [P(1, 1, { acido: 5 }), P(1.2, .9, { entope: 5 }), P(1, .9, { ferrugem: 1 })],
  [P(1, 1, { camaleao: 1 }), P(1.1, 1, { hibrido: 1 }), P(1, .9, { troca: 8 })],
];
const junta = (lote, i, extra = {}) => ({ ...MEC[lote - 1][i], ...extra });
MEC.push(
  [junta(1, 0, { arm: 6 }), junta(1, 1, { arm: 6 }), junta(1, 2, { arm: 9, cascaVolta: 1 })],
  [junta(3, 0, { inicio: 1 }), junta(4, 0, { divide: 1 }), junta(3, 2, { inicio: 3, ciclo: [2, 8] })],
  [junta(5, 1, { termo: 1 }), junta(6, 0, { muco: 2 }), junta(5, 2, { termo: 1, pulso: 5 })],
  [junta(8, 0, { sombra: 1 }), junta(7, 1), junta(7, 2, { pulaFerido: 1 })],
  [junta(9, 0, { arm: 6 }), junta(10, 0, { arm: 6 }), junta(9, 2, { regen: .03, elo: 1 })],
  [junta(11, 0, { camaleao: 1 }), junta(12, 0, { acido: 5 }), junta(11, 2, { troca: 8 })],
  [junta(4, 0, { faisca: 1 }), junta(8, 0, { arm: 8 }), junta(12, 2, { quartos: 2, pulso: 8 })],
  [junta(12, 1, { elo: 1 }), junta(9, 1, { elo: 1, cura: .03, arm: 8 }), P(1.4, .85, { arm: 10, cascaCai: 1, quartos: 2, pulso: 7, troca: 9 })],
);
// boosters de emergência: liberam ao longo do jogo; cada chefão vencido dá +1 carga (até 3)
const BOOSTERS = { gelo: { nome: 'Gelo total', unlock: 6, dur: 6 }, turbo: { nome: 'Turbo', unlock: 11, dur: 8 }, bomba: { nome: 'Antibiótico', unlock: 16, dur: 0 }, magia: { nome: 'Reorganizar', unlock: 1, dur: 0, fixo: 3 }, tom: { nome: 'Bombatom', unlock: 21, dur: 0, porHorda: 1 }, quarentena: { nome: 'Quarentena', unlock: 10, dur: 8 }, vitamina: { nome: 'Vitamina', unlock: 10, dur: 0 } };
// os números de cada booster num lugar só: a regra e o cartão da tela leem daqui
// Melhorias da loja, só com dinheiro do jogo e só nesta partida. Força: mais dano, tempo ou vidas. Carga: cabe mais uma, e ela já vem cheia.
const MELHORA = { forca: [2000, 13000, 130000, 1100000, 9000000], carga: [42000, 3000000] };
const MELHORA_DE = { magia: { forca: [], carga: [13000, 1100000] }, tom: { forca: [], carga: [30000000] } };
const precosMelhora = (id, que) => (MELHORA_DE[id] || MELHORA)[que], melhoria = (id, que) => ((G.melhora || {})[id] || {})[que] || 0;
const tetoDe = id => (BOOSTERS[id].fixo || BOOSTERS[id].porHorda || 3) + melhoria(id, 'carga'); // quantas cargas cabem
const bombaTira = () => [.4 + .04 * melhoria('bomba', 'forca'), .15 + .02 * melhoria('bomba', 'forca')].map(v => +v.toFixed(2)), vitaminaDa = () => (5 + melhoria('vitamina', 'forca')) * (G.escada ? 5 * volume(G.wave) : 1); // um quarto das vidas do começo, nas duas regras
const duraBooster = id => BOOSTERS[id].dur + (BOOSTERS[id].dur ? melhoria(id, 'forca') : 0) + (BOOSTERS[id].dur && G.towers.some(t => t.cam === 'quartel' && t.grau >= 3) ? 2 : 0);
const isolavel = z => z.kind === 'chefe' || !!z.sub; // quem a Quarentena segura
// bombatom:inicio
// uma carga a cada TOM_CADA hordas, contando da que libera, sem acumular
const TOM_CADA = 10, voltaDoTom = (n = G.wave + (G.phase === 'running' ? 1 : 0)) => { const de = BOOSTERS.tom.unlock; return n <= de ? de : de + Math.ceil((n - de) / TOM_CADA) * TOM_CADA; };
// BOMBATOM: o booster mais forte do jogo. Elimina todo mundo que está no mapa, sem olhar vida, escudo, imunidade nem casco de entrada.
// Quem se divide ou solta filhote ao morrer cai junto com os filhotes (por isso a volta só para com o mapa vazio), e quem foi cuspido e ainda está no ar também. Quem ainda não entrou continua vindo.
function bombatom() {
  const r = { horda: G.wave, bichos: 0, abates: 0, tirou: 0, chefe: null, pesado: null, comum: null };
  for (const k of G.cuspidas || []) { const p = cc(k.c, k.r); G.zombies.push(nasce(k.dados, { x: p.x, y: p.y, tc: k.c, tr: k.r })); }
  G.cuspidas = []; const onde = G.zombies.map(z => [Math.round(z.x), Math.round(z.y)]); // a tela só enfeita uma amostra: com 200 bichos no mapa seria poluição
  let aVista = G.escada && ESC.tomAbre ? G.zombies.length : Infinity;
  while (G.zombies.length && aVista-- > 0) {
    const z = G.zombies.shift(); if (z.morto) continue;
    r.bichos++; r.abates++; r.tirou += Math.max(0, z.hp); r[z.kind === 'chefe' || z.sub || z.bonus ? 'chefe' : z.passo === 'pesado' ? 'pesado' : 'comum'] = 100;
    z.hp = 0; z.morto = 1; G.money += z.reward; G.stats.kills++; morreu(z);
  }
  G.caidos = []; r.tirou = Math.round(r.tirou); G.bombatom = r; return onde.filter((_, i) => i % Math.ceil(onde.length / 24) === 0);
}
// bombatom:fim
const medalhaPrata = n => G.escada ? 10 * volume(n) : 2; // vidas que ainda dão prata
const semCargas = () => ({ cargas: { gelo: 0, turbo: 0, bomba: 0, magia: 3, tom: 0, quarentena: 0, vitamina: 0 }, ate: { gelo: 0, turbo: 0, bomba: 0, magia: 0, tom: 0, quarentena: 0, vitamina: 0 } });
if (LOTES.length < 40) LOTES.push(...CAR.LOTES_NOVOS); GUIA.liga({ LOTES, CAR, SELECAO });
for (const l of CAR.LOTES_NOVOS) { const id = CAR.deQuem(MEC.length, 2); MEC.push([P(1, 1), P(1, 1), P(1, .9, { ...CAR.REIS[id] })]); }
// 1 a 100: os 20 lotes de sempre; dali em diante os 10 mundos, dois lotes cada, que se repetem depois da 200
const loteDe = n => n <= 100 ? Math.floor((n - 1) / 5) % 20 : 20 + Math.floor((n - 101) / 5) % 20;
const nomeDe = z => G.selecao && z.voa && (z.bonus || z.premio) ? z.bonus ? 'Passarinho dourado' : 'Voador' : z.purifica ? 'Purificador' : z.necro ? 'Ressuscitador' : (z.sub ? 'Sub ' : '') + (z.sel ? SEL[z.sel - 1].nome : z.especie ? NOVOS[z.especie].nome : z.bicho ? CAR.FICHA[z.bicho][0] : criatura(z.lote, z.bi)[0]);
// o voador que protege o bando é o bicho comum da horda, com asas (nas de chefe, o da horda anterior)
const degrauDe = z => z.sel && !z.bonus ? SEL[z.sel - 1].d : G.selecao && z.voa && z.premio ? SEL[(G.wave - (G.wave % 5 ? 1 : 2)) % 100].d : 0;
const criatura = (lote, i) => (i === 2 ? LOTES[lote][4] : LOTES[lote][3][i]);
const DIRS = [[1, 0], [0, 1], [0, -1], [-1, 0]];
let G;
const cc = (c, r) => ({ x: c * CS + CS / 2, y: r * CS + CS / 2 });
const inb = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;

// cada horda enfrentada (vencida ou perdida) dá metade do XP que falta no degrau: em 2 hordas a torre evolui, lutando é antes.
// No último estágio vira maestria: +1 por horde (+2 se lutou muito), +5% de força e +10% de perfuração cada. O bicho cresce 20% por horda.
const MAESTRIA_DANO = 1.05, MAESTRIA_PERFURA = .1, MAESTRIA_TETO = 70, MAESTRIA_TETO_APOIO = 30; // sem teto, a Suporte chegaria ao mapa inteiro
const maestriaDe = t => t.lvl >= 6 ? Math.min(TOWERS[t.type].apoio && !t.mae ? MAESTRIA_TETO_APOIO : MAESTRIA_TETO, t.maestria || 0) : 0;
const HORDA_NECRO = 70, SUB_VIDA = 8, NECRO_VIDA = 22, NECRO_FILHO = .8, NECRO_MAX = 24, NECRO_RITMO = 3.5;
function treina() {
  for (const t of G.towers) {
    const up = TOWERS[t.type].up, u = up[t.lvl];
    if (u) { const passo = u.xp - (t.lvl ? up[t.lvl - 1].xp : 0); if (t.xp < u.xp) t.xp = Math.min(u.xp, t.xp + passo / 2); }
    if (t.lvl >= 6) { t.maestria = (t.maestria || 0) + 1 + (t.marca != null && t.xp - t.marca >= 100 ? 1 : 0); t.marca = t.xp; calcula(t); }
  }
}
// torre mãe: os 8 tipos de torre a até 2 casas, em qualquer estágio, viram uma só, que devora tudo num raio de meio mapa (Suporte, Mago e outra mãe também)
const MAE_ALCANCE = 280, MAE_PERTO = 2, MAE_LEVA = .8;
// freios da torre mãe (plano 101-200): ela continua devorando tudo, mas a maestria entra uma vez só e o apoio, a sugada e a Maldição têm teto
const MAE_VEL = 1, MAE_ALC = .25, MAE_SUGA = .006, MAE_MALD = 4;
const passiva = (t, id) => !t.mae && ANTIDOTOS[id].torre === t.type && t.lvl >= ANTIDOTOS[id].passiva;
function tem(t, id) { if (G.semAntidoto > G.time) return false; return t.spec === id || passiva(t, id) || !!(t.mae && t.mae.curas.includes(id)); }
// a torre mãe atira mesmo quando nasceu de uma Suporte
const soApoia = t => !!TOWERS[t.type].apoio && !t.mae;
function faltaParaMae(t, de = G.towers) {
  if (t.mae) return null;
  const tenho = new Set([t.type, ...de.filter(v => !v.mae && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) <= MAE_PERTO).map(v => v.type)]);
  return Object.keys(TOWERS).filter(f => !tenho.has(f));
}
const alcanceDaMae = t => G.towers.filter(v => v !== t && dist2d(v.x - t.x, v.y - t.y) <= MAE_ALCANCE * (area.c1 - area.c0 + 1) / COLS); // no mapa menor ela engole menos, senão não sobra labirinto; o tiro continua com o alcance inteiro
function criaMae(t) {
  const vao = alcanceDaMae(t), todas = [t, ...vao];
  for (const v of todas) { v.down = 0; const { cam, grau } = v; v.cam = null; v.grau = 0; if (!v.mae) calcula(v); v.cam = cam; v.grau = grau; }
  const de = vao.map(v => ({ x: v.x, y: v.y, lvl: v.lvl, tipo: v.type }));
  const maior = f => Math.max(0, ...todas.map(v => f(v) || 0)), ritmos = todas.filter(v => v.maldDura).map(v => v.maldCd);
  const maestria = Math.min(MAESTRIA_TETO, maior(v => v.maestria));
  t.mae = {
    v: 3,
    tipos: [...new Set(todas.flatMap(v => v.mae ? v.mae.tipos || Object.keys(ESPECIAIS) : [v.type]))],
    // dano por segundo dela inteiro, mais 80% do de cada torre engolida de propósito. O de outra mãe entra cru, sem maestria, grau nem alvos: multiplicar de novo crescia sem limite
    dps: todas.reduce((n, v) => n + (v === t ? 1 : MAE_LEVA) * (v.mae ? v.mae.dps : v.dmg / v.rate * v.alvos / Math.pow(MAESTRIA_DANO, maestriaDe(v))), 0), slow: Math.min(1, ...todas.filter(v => v.slow).map(v => v.slow)),
    slowT: maior(v => v.slowT), cristal: Math.min(.03, todas.reduce((n, v) => n + (v.cristal || 0), 0)), empurra: maior(v => v.empurra), quente: todas.some(v => v.quente) ? 1 : 0,
    curas: [...new Set(todas.flatMap(v => [v.spec, ...(v.mae ? v.mae.curas : Object.keys(ANTIDOTOS).filter(id => passiva(v, id)))]).filter(Boolean))],
    aoe: maior(v => v.mae || v.type === 'cannon' ? v.aoe : 0), plasma: maior(v => v.plasma),
    vel: maior(v => v.vel), perf: maior(v => v.perf), ouro: maior(v => v.ouro), alc: maior(v => v.alc),
    suga: maior(v => v.suga), fraco: maior(v => v.fraco), maldDura: maior(v => v.maldDura), maldDef: maior(v => v.maldDef), maldCd: ritmos.length ? Math.min(...ritmos) : 0,
  };
  if (t.mae.slow >= 1) t.mae.slow = 0;
  for (const v of vao) { t.spent += v.spent; t.kills += v.kills; t.dano += v.dano; t.dano0 = (t.dano0 || 0) + (v.dano0 || 0); t.ganhou = (t.ganhou || 0) + (v.ganhou || 0); t.fundidas += 1 + v.fundidas; G.occ[v.r][v.c] = 0; }
  const n = topo(t.type); t.lvl = Math.max(n, ...[t, ...vao].map(v => v.lvl)); t.xp = Math.max(t.xp, TOWERS[t.type].up[n - 1].xp); // a mãe nasce no estágio máximo
  G.towers = G.towers.filter(v => !vao.includes(v)); t.maestria = maestria; t.cam = null; t.grau = 0; t.marca = t.xp; G.estrutura = null; calcula(t); recompute();
  ev({ type: 'merge', mae: 1, id: t.id, tipo: t.type, x: t.x, y: t.y, de }); return vao.length;
}
// o jogo inteiro vira texto e a página guarda no aparelho: dá para fechar no meio da horda e continuar depois
// a fila de uma horda grande tem milhares de bichos e poucos tipos diferentes: guarda um molde de cada e a ordem em que saem. Quem voltou pelo Reorganizar tem vida própria e vira um molde só dele
const semRefeitos = (k, v) => k === 'cristais' || k === 'ap' ? undefined : v;
// iguais também na ordem dos campos: o texto dos dois sai idêntico
function mesmo(a, b) {
  if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a), q = Object.keys(b); if (k.length !== q.length) return false; for (let i = 0; i < k.length; i++) if (k[i] !== q[i] || !mesmo(a[k[i]], b[k[i]])) return false; return true;
}
function encolhe(fila) {
  const porVida = new Map(), moldes = [], ordem = fila.map(z => { let l = porVida.get(z.hp); if (!l) porVida.set(z.hp, l = []); let i = l.find(i => mesmo(moldes[i], z)); if (i === undefined) l.push(i = moldes.push(z) - 1); return i; });
  return moldes.length * 2 < ordem.length ? { moldes, ordem } : fila; // sem repetição não compensa: fica como sempre foi
}
// cada bicho sai com o objeto dele, como saía da fila inteira
const estica = f => { if (Array.isArray(f)) return f; const t = f.moldes.map(m => JSON.stringify(m)); return f.ordem.map(i => JSON.parse(t[i])); };
// com a fila encolhida, "vagas" vai embrulhada: a versão de antes não sabe esticar a fila e acharia a horda vazia; assim ela recusa a partida, que fica guardada
const foto = () => { const queue = encolhe(G.queue), vagas = [...J.vagas]; return JSON.stringify({ regras: REGRAS, vagas: queue === G.queue ? vagas : { lista: vagas }, G: { ...G, D: null, events: [], log: G.log.slice(-10), queue } }, semRefeitos); }; // cristais e apoio se refazem sozinhos em instantes
const salvar = () => postMessage({ salva: foto() });
// campanha: mapas vencidos, recordes e torres prontas ganhas. Fica fora da partida, para sobreviver ao jogo novo
const campanha = { venceu: {}, premio: {}, recorde: {} }, gravaCampanha = () => postMessage({ campanha: JSON.stringify(campanha) });
// ponto de retorno da tela de derrota: a partida no começo do bloco de 10 hordas
let bloco = null, blocoHorda = 0;
const poeBloco = texto => { try { const d = JSON.parse(texto); if (d && d.regras === REGRAS) { bloco = texto; blocoHorda = d.G.wave; } } catch (e) {} };
function guardaBloco() { if (G.desafio) return; bloco = foto(); blocoHorda = G.wave; postMessage({ bloco }); }
function limpaBloco() { if (!bloco) return; bloco = null; blocoHorda = 0; postMessage({ bloco: '' }); }
// partida que a pessoa mandou guardar: uma só, separada do salvamento automático
let ponto = null, contada = null, conta = null; const resumo = p => { if (p === contada) return conta; contada = p; try { const d = JSON.parse(p); conta = d && d.regras === REGRAS ? { horda: d.G.wave, torres: d.G.towers.length } : null; } catch (e) { conta = null; } return conta; };
// por que uma partida salva não abre; null = abre
function defeito(texto) {
  let d; try { d = JSON.parse(texto); } catch (e) { return 'cortada'; }
  if (!d || typeof d !== 'object') return 'cortada'; if (d.regras !== REGRAS) return 'regras'; if (!d.G || !Array.isArray(d.G.towers) || !(d.G.wave > 0)) return 'cortada';
  return d.G.towers.some(t => !TOWERS[t.type]) ? 'torre' : null;
}
// o que a página conta de uma partida guardada, mesmo da que não abre
const olhaPartida = texto => ({ motivo: defeito(texto), horda: +(/"wave":([0-9]+)/.exec(texto) || [])[1] || 0 });
// devolve por que não abriu (a partida em jogo fica zerada) ou null. Quem chama decide o que fazer com o texto: aqui nada é descartado
function carregar(texto) {
  const ruim = defeito(texto); if (ruim) return ruim;
  try { const d = JSON.parse(texto); if (d.G.queue) d.G.queue = estica(d.G.queue); paraEscalaNova(d.G); const zero = G.porTipo; Object.assign(G, d.G); G.curva = d.G.curva || 1; Object.assign(G, camposNovos(d.G)); G.porTipo = { ...zero, ...d.G.porTipo }; poeArea(G.mapa); if (!d.G.occ) { G.occ = ocupacao(); for (const t of G.towers) G.occ[t.r][t.c] = t.id; } // foto sem a grade: refaz pelas torres
    const b = d.G.boost || {}; G.boost = { cargas: { ...semCargas().cargas, ...b.cargas }, ate: { ...semCargas().ate, ...b.ate } }; for (const id of ['quarentena', 'vitamina']) if (!(id in (b.cargas || {})) && G.wave >= BOOSTERS[id].unlock) G.boost.cargas[id] = 1; // booster novo numa partida antiga começa com 1
    for (const t of G.towers) calcula(t); recompute(); J.vagas = new Set((d.vagas && d.vagas.lista) || d.vagas || []); return null; } catch (e) { reset(); return 'erro'; }
}
// ---------- torres: os números saem sempre do estágio + o que foi absorvido - os efeitos dos inimigos ----------
function novaTorre(id, type, c, r) {
  const p = cc(c, r), t = { id, type, c, r, x: p.x, y: p.y, lvl: 0, xp: 0, bonus: { dps: 0, range: 0, aoe: 0, slow: 0 }, fundidas: 0, spec: null, cam: null, grau: 0, gastoCam: 0, cd: 0, kills: 0, dano: 0, spent: TOWERS[type].cost, off: 0, down: 0, lento: 0 };
  calcula(t); return t;
}
function calcula(t) {
  if (t.spec && passiva(t, t.spec)) t.spec = null; // o que foi comprado antes virou de graça: a marca sai e a torre volta a fundir
  const d = TOWERS[t.type], nivel = Math.max(0, t.lvl - (t.down > G.time ? 1 : 0));
  const s = { fator: d.fator || 1, dmg: d.dmg, rate: d.rate, range: d.range, aoe: d.aoe, slow: d.slow, slowT: d.slowT || 0, empurra: d.empurra || 0, alvos: 1, fura: 0, quente: 0, vel: d.vel || 0, perf: d.perf || 0, ouro: d.ouro || 0, alc: d.alc || 0, cristal: d.cristal || 0, plasma: 0, suga: d.suga || 0, fraco: d.fraco || 0, maldDura: 0, maldCd: 0, maldDef: 0, maldAlvos: 1, mata: 0, leque: 0, congela: 0, sol: 0, tornado: 0, brado: 0 };
  for (const u of d.up.slice(0, nivel)) { const { cost, xp, ...resto } = u; Object.assign(s, resto); }
  if (nova() && AJUSTE[t.type]) { s.dmg *= AJUSTE[t.type].dmg; s.range *= AJUSTE[t.type].range; } // antes da fusão: o que foi absorvido já vem cortado
  s.cristal *= 1 + Math.min(.6, t.fundidas * .05); s.dmg += t.bonus.dps * s.rate; s.range += t.bonus.range; s.aoe += t.bonus.aoe; if (s.slow) s.slow = Math.max(.08, s.slow - t.bonus.slow);
  if (t.mae) Object.assign(s, { fator: 1, range: MAE_ALCANCE, rate: .25, dmg: t.mae.dps * .25, alvos: 6, aoe: 0, fura: 1, slow: t.mae.slow, slowT: t.mae.slowT, cristal: t.mae.cristal || 0, empurra: t.mae.empurra, quente: t.mae.quente, mata: 0, leque: 0, congela: 0, sol: 0, tornado: 0, brado: 0 });
  if (t.mae && t.mae.v >= 2) { const { aoe, plasma, vel, perf, ouro, alc, suga, fraco, maldDura, maldDef, maldCd } = t.mae; Object.assign(s, { aoe, plasma, vel: Math.min(MAE_VEL, vel), perf, ouro, alc: Math.min(MAE_ALC, alc), suga: Math.min(MAE_SUGA, suga), fraco, maldDura, maldDef, maldCd: maldCd && Math.max(MAE_MALD, maldCd) }); }
  const m = maestriaDe(t);
  s.dmg *= Math.pow(MAESTRIA_DANO, m); s.perfura = Math.min(1, m * MAESTRIA_PERFURA); s.cristal *= Math.pow(MAESTRIA_DANO, m);
  if (d.apoio && !t.mae) { const k = Math.pow(MAESTRIA_DANO, m); s.vel *= k; s.ouro *= k; s.alc *= k; s.perf = Math.min(1, s.perf * k); s.perfura = 0; } // na suporte a maestria engorda o apoio
  aplicaCaminho(s, t);
  if (nova() && s.slow) s.slow = Math.max(GELO_PISO, s.slow);
  const teto = alcanceTeto(); s.range = Math.min(teto, s.range); if (s.aoe) s.aoe = Math.min(teto, s.aoe);
  Object.assign(t, s);
}
// fusão: a torre absorve as vizinhas (as 8 casas em volta) DA MESMA FAMÍLIA; elas somem e o labirinto abre
const FUSAO_MAX = 24;
const vizinhas = (t, de = G.towers) => de.filter(v => v !== t && !v.spec && !v.mae && !t.mae && (v.cam || null) === (t.cam || null) && !TOWERS[t.type].apoio && v.type === t.type && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1);
// as torres a até MAE_PERTO casas, na ordem de G.towers: a tela pergunta três vezes pelas vizinhas de cada torre, e varrer o mapa inteiro em cada pergunta pesa com cem torres
const pertoDe = t => { const l = []; for (const v of G.towers) if (v.c - t.c <= MAE_PERTO && t.c - v.c <= MAE_PERTO && v.r - t.r <= MAE_PERTO && t.r - v.r <= MAE_PERTO) l.push(v); return l; };
const cabem = (t, lado = vizinhas(t)) => { let cabe = FUSAO_MAX - t.fundidas; return lado.slice().sort((a, b) => b.lvl - a.lvl || b.xp - a.xp).filter(v => { const n = 1 + v.fundidas; if (n > cabe) return false; cabe -= n; return true; }); };
function funde(t) {
  const alvo = cabem(t); // conta também o que cada vizinha já tinha absorvido

  if (!alvo.length) return 0;
  const de = alvo.map(v => ({ x: v.x, y: v.y, lvl: v.lvl }));
  for (const v of alvo) {
    const antes = v.down; v.down = 0; calcula(v); v.down = antes;
    { const { cam, grau } = v; v.cam = null; v.grau = 0; calcula(v); t.bonus.dps += v.dmg / v.rate / Math.pow(MAESTRIA_DANO, maestriaDe(v)); v.cam = cam; v.grau = grau; t.grau = Math.max(t.grau || 0, grau || 0); t.gastoCam = (t.gastoCam || 0) + (v.gastoCam || 0); } // sem multiplicar pelos alvos: em corrente isso crescia sem limite
    t.bonus.range = Math.min(32, t.bonus.range + 4); if (t.aoe) t.bonus.aoe = Math.min(32, t.bonus.aoe + 4); if (t.type === 'ice') t.bonus.slow = Math.min(.12, t.bonus.slow + .02);
    t.xp += v.xp; t.spent += v.spent; t.fundidas += 1 + v.fundidas; t.kills += v.kills; t.dano += v.dano; t.dano0 = (t.dano0 || 0) + (v.dano0 || 0);
    G.occ[v.r][v.c] = 0;
  }
  G.towers = G.towers.filter(v => !alvo.includes(v)); calcula(t); recompute(); ev({ type: 'merge', id: t.id, tipo: t.type, x: t.x, y: t.y, de }); return alvo.length;
}
// um botão só evolui (não mexe no desenho do mapa), outro só funde; sempre da torre mais forte para a mais fraca
function fundeEEvolui(who, fundir) {
  const forca = t => t.rate ? t.dmg / t.rate * (t.alvos || 1) : 0, ordem = () => [...G.towers].sort((a, b) => forca(b) - forca(a) || b.dano - a.dano);
  const antes = pathCells().length - 1; let fundidas = 0, evoluidas = 0, gasto = 0;
  if (fundir) for (const t of ordem()) if (G.towers.includes(t)) fundidas += funde(t);
  const guardado = 0; // fundir não gasta nada
  for (const t of fundir ? [] : ordem()) {
    let subiu = 0;
    for (let u; (u = subida(t)) && !precoEvo(t) && !(u.onda > G.wave) && t.xp >= u.xp && G.money >= u.cost;) { G.money -= u.cost; G.porTipo[t.type].gasto += u.cost; t.lvl++; t.spent += u.cost; gasto += u.cost; subiu++; calcula(t); missoesDeEstagio(t); }
    // quem já escolheu um caminho também sobe de grau
    while (t.cam) { const r = mudaCaminho(t, null, who); if (!r.ok) break; gasto += r.custo; subiu++; }
    if (subiu) evoluidas++;
  }
  G.money += guardado;
  if (!fundidas && !evoluidas) return { ok: false, error: fundir ? 'nada para fundir agora (não há vizinhas iguais)' : G.towers.some(t => precoEvo(t) && t.xp >= TOWERS[t.type].up[t.lvl].xp) ? 'nada para evoluir agora (falta XP, dinheiro ou comprar as evoluções na loja)' : 'nada para evoluir agora (falta XP ou dinheiro)' };
  const depois = pathCells().length - 1;
  say(who, `fundiu ${fundidas} e evoluiu ${evoluidas} torres por $${GRANA(gasto)} · caminho: ${antes} -> ${depois} passos`);
  return { ok: true, fundidas, evoluidas, gasto, guardado, antes, depois, money: G.money };
}
// ---------- desafio do dia ----------
// o mesmo mapa para todo mundo no dia: pedras sorteadas pela data. A pedra é parede de graça, mas ali não entra torre
const PEDRAS_GRUPOS = 7;
let DIA = null; // 'AAAA-MM-DD' quando quem vai rodar é o desafio
function pedrasDoDia(dia) {
  let s = 2166136261; for (const l of 'labirinton ' + dia) s = Math.imul(s ^ l.charCodeAt(0), 16777619) >>> 0;
  const sorte = n => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) % n; };
  const occ = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => muro(c, r) ? -1 : 0)), pedras = [];
  // perto da entrada e da saída não vai pedra, e nenhuma pode fechar o caminho
  const poe = (c, r) => { if (c < 3 || c > COLS - 4 || r < 1 || r > ROWS - 2 || occ[r][c]) return false; occ[r][c] = -1; if (bfs(occ)[SPAWN[1]][SPAWN[0]] === Infinity) { occ[r][c] = 0; return false; } pedras.push([c, r]); return true; };
  for (let grupos = 0, tenta = 0; grupos < PEDRAS_GRUPOS && tenta < 300; tenta++) {
    const c = 3 + sorte(COLS - 6), r = 1 + sorte(ROWS - 2), [dc, dr] = DIRS[sorte(4)], n = 1 + sorte(3);
    if (pedras.some(([x, y]) => Math.max(Math.abs(x - c), Math.abs(y - r)) < 3) || !poe(c, r)) continue;
    grupos++; for (let i = 1; i < n; i++) poe(c + dc * i, r + dr * i);
  }
  return pedras;
}
// tira as pedras que estiverem no mapa e põe as do desafio que veio (ou nenhuma)
function poePedras(desafio) {
  for (const [c, r] of G.desafio?.pedras || []) G.occ[r][c] = 0;
  G.desafio = desafio || null; for (const [c, r] of desafio?.pedras || []) G.occ[r][c] = -1;
}
// todo mundo começa igual: Normal, 20 vidas, sem ressuscitar. O recorde é o do dia
function comecaDesafio(antes) {
  Object.assign(G, { nivel: 'normal', lives: 20, coracoes: 0, humano: true, recorde: antes && antes.dia === DIA ? G.recorde : 0, recordeAntigo: 0 });
  poePedras({ dia: DIA, pedras: pedrasDoDia(DIA) });
}
const trocaDesafio = () => ({ ok: false, error: 'na página o desafio abre recarregando' });
// desafio-servidor:fim

// partida sem estes campos é do mapa inteiro
const ocupacao = () => { const o = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => muro(c, r) ? -2 : 0)); for (const [c, r] of G ? G.velhas : []) o[r][c] = VELHA; for (const e of G ? G.entulhos : []) o[e.r][e.c] = ENTULHO; return o; };
const VELHA = -3; // pedra da muralha antiga: segura o caminho como uma torre, e sai quando se constrói em cima
// o mapa ganha uma volta de casas. A muralha antiga só fica de pé onde a falta dela encurtaria o caminho
function cresce(para) {
  const antes = pathCells().length - 1, de = G.mapa, { c0, c1, r0, r1 } = area, anel = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (muro(c, r)) anel.push([c, r]);
  G.mapa = para; poeArea(para);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (G.occ[r][c] === -2 && !muro(c, r)) G.occ[r][c] = 0;
  for (const [c, r] of anel) G.occ[r][c] = VELHA;
  G.velhas = [...G.velhas, ...anel]; recompute(); const cheio = pathCells().length;
  for (const [c, r] of G.velhas) { G.occ[r][c] = 0; if (bfs(G.occ)[SPAWN[1]][SPAWN[0]] + 1 < cheio) G.occ[r][c] = VELHA; }
  recompute(); for (const t of G.towers) calcula(t); // o teto do alcance é do mapa novo
  const { nome } = MAPAS[para];
  ev({ type: 'cresce', de, para, pedras: G.velhas }); say('sistema', `O MAPA CRESCEU: agora é o ${nome} · caminho: ${antes} -> ${pathCells().length - 1} passos`);
}
// XP de quem joga: 1 por bicho abatido na partida. Abre as torres na loja e faz o mapa crescer; zera no jogo novo.
// Os números são os abates de quem chega à horda d.unlock sem deixar quase nada passar; duas hordas depois a torre abre de qualquer jeito, para ninguém ficar trancado
const XP_LOJA = { arrow: 0, gun: 30, ice: 50, push: 75, cannon: 100, support: 170, sniper: 210, mage: 260 };
const aberta = tipo => G.stats.kills >= XP_LOJA[tipo] || G.wave >= TOWERS[tipo].unlock + 2 || !!G.loja && G.liberadas.includes(tipo), abertas = () => Object.keys(TOWERS).filter(aberta);
let avisadas = null, avisadasDe = null, avisadasEm = '';
function novidades() {
  const k = G.stats.kills + ',' + G.wave; if (avisadasDe === G && avisadasEm === k) return;
  const tem = abertas(), novas = avisadasDe === G ? tem.filter(t => !avisadas.includes(t)) : []; avisadas = tem; avisadasDe = G; avisadasEm = k;
  if (novas.length) say('sistema', (G.loja ? 'Torre nova na loja: ' : 'Torre nova liberada: ') + novas.map(t => TOWERS[t].nome).join(', '));
}
// o próximo prêmio da barrinha de XP
function xpDaTela() {
  const tem = G.stats.kills, x = G.mapaModo === 'cresce' && CRESCE[G.mapa], alvos = Object.keys(TOWERS).filter(t => !aberta(t)).map(t => ({ quer: XP_LOJA[t], nome: TOWERS[t].nome, tipo: 'torre' }));
  if (x) alvos.push({ quer: x.quer, nome: MAPAS[x.para].nome, tipo: 'mapa' });
  const alvo = alvos.sort((a, b) => a.quer - b.quer)[0]; if (!alvo) return null;
  return { tem, de: Math.max(0, ...[...Object.values(XP_LOJA), CRESCE.p.quer].filter(n => n < alvo.quer)), ...alvo };
}
// o que falta para crescer, para a tela
function faltaCrescer() {
  const x = G.mapaModo === 'cresce' && CRESCE[G.mapa]; if (!x) return null;
  return { para: x.para, nome: MAPAS[x.para].nome, tem: Math.min(x.quer, G.stats.kills), quer: x.quer, de: x.de, garante: x.garante };
}
// Quem joga escolhe se o mapa cresce. O robô não é perguntado, e com o play contínuo a partida não para: sem resposta até o fim da horda seguinte, ele cresce como sempre cresceu.
function talvezCresca(feita) {
  const q = G.perguntaMapa; if (q) { if (q.sim != null || G.auto || !G.humano) resolveMapa(q.sim !== false); return; }
  const x = G.mapaModo === 'cresce' && CRESCE[G.mapa];
  if (!x || feita % 5 !== 0 || !(feita >= x.garante || feita >= x.de && G.stats.kills >= x.quer)) return;
  if (G.humano) G.perguntaMapa = { para: x.para }; else cresce(x.para);
}
function resolveMapa(sim) {
  G.perguntaMapa = null; passos.length = 0;
  if (sim) { const { para } = CRESCE[G.mapa]; G.mapaModo = 'cresce'; G.mantido = 0; cresce(para); }
  else { G.mapaModo = G.mapa; G.mantido = 1; say('sistema', `O mapa fica no tamanho ${MAPAS[G.mapa].nome}`); } // daqui em diante vale a regra do tamanho fixo, com o desconto de vida dele
}
// a pergunta, para a tela
const perguntaDoMapa = () => {
  const q = G.perguntaMapa; if (!q) return null; const [h, v] = MAPAS[G.mapa].vida.at(-1);
  return { de: G.mapa, para: q.para, sim: q.sim ?? null, menos: Math.round(100 * (1 - v)), desde: h };
};
// metas do robô no tamanho em jogo: 100 passos e 128 torres nas 240 casas do Grande
const robotico = () => { const k = casasAbertas() / 240; return { meta: Math.round(100 * k), max: Math.round(128 * k), veda: FORMA && FORMA.veda || [], rota: !!(FORMA && FORMA.rota) }; };
const vidaDoMapa = n => FORMA && FORMA.vida ? liga(FORMA.vida, n) : G.mapaModo === 'cresce' ? 1 : liga(MAPAS[G.mapa].vida, n); // só o tamanho fixo tem desconto: quem cresce ganha espaço

// ================= CAMPANHA: 18 tabuleiros, 6 por dificuldade =================
let PROXIMA = null; // o que a tela de começo escolheu para a partida que vai nascer
function comecaTabuleiro(a) {
  const m = TABULEIROS.POR[a.forma]; if (!m) return { ok: false, error: 'tabuleiro não existe' };
  if (G.desafio) return { ok: false, error: 'saia do desafio do dia para começar outra partida' };
  if (!TABULEIROS.aberto(m.id, campanha.venceu)) return { ok: false, error: `${TABULEIROS.trava(m.id, campanha.venceu)} para abrir` };
  if (a.tam && !MAPAS[a.tam] && a.tam !== 'cresce') return { ok: false, error: 'tamanho: cresce|' + Object.keys(MAPAS).join('|') };
  if (a.levar && !campanha.premio[a.levar]) return { ok: false, error: 'você não tem essa torre pronta' };
  const quer = a.tam || G.mapaProx, tam = TABULEIROS.tamanhos(m.id).includes(quer) ? quer : TABULEIROS.padrao(m.id); if (a.tam) G.mapaProx = a.tam; // o tamanho escolhido fica para as próximas, em qualquer tabuleiro
  G.nivel = TABULEIROS.GRUPOS[m.g].nivel || m.g; PROXIMA = { forma: m.id === 'classico' || tam === 'g' ? m.id : m.id + ':' + tam, levar: a.levar || null }; const r = executa({ type: 'reset', who: a.who });
  say('sistema', `Tabuleiro ${m.nome} (${TABULEIROS.GRUPOS[m.g].nome}, ${tam === 'cresce' ? 'cresce' : MAPAS[tam].nome}): vença o chefe da horda ${TABULEIROS.META}`); return { ...r, forma: m.id };
}
// a torre pronta que veio para esta partida e ainda não foi colocada
const naMao = tipo => { const m = G.levar && TABULEIROS.POR[G.levar]; return m && (!tipo || m.premio.tipo === tipo) ? m.premio : null; };
// na loja, a torre pronta aparece liberada, de graça e com o alcance do estágio dela
const prontaNaTela = k => { const p = naMao(k); if (!p) return {}; const t = novaTorre(0, k, 0, 0); t.lvl = p.estagio - 1; calcula(t); return { liberada: true, comprada: true, cost: 0, pronta: p.estagio, range: Math.round(t.range) }; };
function venceTabuleiro() {
  if (!FORMA || G.venceu || G.desafio || G.wave !== TABULEIROS.META) return;
  G.venceu = 1; const m = FORMA, id = m.base, tam = G.mapaModo, v = campanha.venceu[id], abriu = !v && m.depois, ganhou = !campanha.premio[id] && !(G.linha && (campanha.pago || {})[id] === G.linha), soma = u => ({ vezes: (u ? u.vezes : 0) + 1, vidas: Math.max(+G.lives.toFixed(1), u ? u.vidas : 0), tempo: Math.min(Math.round(G.time), u ? u.tempo : Infinity) });
  // por = as marcas de cada tamanho. Vitória guardada antes disso foi no tamanho padrão
  const por = v ? v.por || { [TABULEIROS.padrao(id)]: { vezes: v.vezes, vidas: v.vidas, tempo: v.tempo } } : {};
  campanha.venceu[id] = { ...soma(v), por: { ...por, [tam]: soma(por[tam]) } }; if (ganhou) { campanha.premio[id] = 1; (campanha.pago || (campanha.pago = {}))[id] = G.linha; } (campanha.ganho || (campanha.ganho = {}))[id] = tam; gravaCampanha(); // ganho = em que tamanho a última torre pronta foi ganha
  if (G.humano) G.auto = false; // a festa não pode ser atropelada pela horda 101
  ev({ type: 'vitoria', forma: id, tam, vidas: +G.lives.toFixed(1), tempo: Math.round(G.time), abriu: abriu || null, ganhou }); say('sistema', `VITÓRIA em ${m.nome}! Chefe da horda ${TABULEIROS.META} vencido`);
}
function anotaRecorde() { if (!FORMA || G.desafio) return; const k = TABULEIROS.chave(FORMA.base, G.mapaModo); if (!(campanha.recorde[k] >= G.wave)) { campanha.recorde[k] = G.wave; gravaCampanha(); } }

function reset() {
  const forma = DIA ? null : PROXIMA ? PROXIMA.forma : G ? G.forma || null : null, levar = !DIA && PROXIMA ? PROXIMA.levar : null; PROXIMA = null; // recomeçar fica no mesmo tabuleiro
  const mapaProx = G ? G.mapaProx : 'cresce', mapaModo = DIA ? 'g' : forma && forma !== 'classico' ? TABULEIROS.POR[forma].tam : mapaProx, mapa = MAPAS[mapaModo] ? mapaModo : 'p'; poeArea(mapa, forma); // o desafio do dia é sempre no mapa inteiro
  const recorde = G ? G.recorde : 0, recordeAntigo = G ? G.recordeAntigo : 0, antes = G && G.desafio;
  G = { linha: Date.now(), gratis: 1, forma, levar, venceu: 0, mapaProx, mapaModo, mapa, velhas: [], escala: ESCALA, curva: 2, duro: 1, duplas: true, loja: 1, liberadas: [], tempera: 0, temperado: 0, brava: false, bravaNaHorda: false, medalhas: {}, perdasBloco: 0, medDesde: 1, alem: 1, mesada: 1, selecao: 1, escada: 1, chefes: 1, rijo: 1, entulhos: [], congela: 0, nivel: G ? G.nivel || 'normal' : 'normal', oferenda: 0, guia: {}, vazou: 0, vazados: {}, registro: 0, almas: 0, vidasMago: 0, coracoes: 3, boost: semCargas(), tick: 0, time: 0, phase: 'idle', wave: 1, money: 140, lives: ESC.vidas[G ? G.nivel || 'normal' : 'normal'], speed: G ? G.speed || 1 : 1, humano: G ? G.humano : true, estrutura: null, auto: false, nextId: 1, seq: 0, towers: [], zombies: [], queue: [], spawnT: 0, events: [], log: [], stats: { kills: 0, leaked: 0 }, over: null, pensando: '', narracao: '', narraN: 0, audio: null, dicas: [], pressao: 1, avanco: 0, ultimoAvanco: null, recorde, recordeAntigo, porTipo: Object.fromEntries(Object.keys(TOWERS).map(k => [k, { dano: 0, abates: 0, gasto: 0 }])), occ: Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => muro(c, r) ? -2 : 0)) };
  if (DIA) comecaDesafio(antes);
  recompute(); say('sistema', `Jogo novo. Dinheiro ${GRANA(G.money)}, vidas ${G.lives}, horda ${G.wave}. Construa o labirinto com as torres!`);
}
// na tela e na voz, quem joga tem nome: Claude, ou você
const chamaClaude = m => String(m || '').replace(/\bjogador\b/gi, G.humano ? 'você' : 'Claude');
function say(who, msg, c, r) { G.log.push({ n: ++G.seq, t: +G.time.toFixed(1), who, msg, c, r }); if (G.log.length > 200) G.log.shift(); }
function ev(e) { e.seq = ++G.seq; e.t = G.time; G.events.push(e); if (G.events.length > 300) G.events.shift(); }

// distância (em casas) de cada casa até a saída, com as torres como parede
function bfs(occ) {
  const trilho = FORMA && FORMA.trilho; // rota fixa: fora da estrada é como parede para quem anda
  const D = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity)); const q = [[EXIT[0], EXIT[1]]]; D[EXIT[1]][EXIT[0]] = 0;
  for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; for (const [dc, dr] of DIRS) { const nc = c + dc, nr = r + dr; if (inb(nc, nr) && !occ[nr][nc] && (!trilho || trilho[nr * COLS + nc]) && D[nr][nc] === Infinity) { D[nr][nc] = D[r][c] + 1; q.push([nc, nr]); } } }
  return D;
}
function recompute() { G.D = bfs(G.occ); if (G.velhas.length) G.velhas = G.velhas.filter(([c, r]) => G.occ[r][c] === VELHA); }
function pathCells(D = G.D) { // caminho mais curto da entrada à saída
  const p = []; let [c, r] = SPAWN; if (D[r][c] === Infinity) return p; p.push([c, r]);
  while (D[r][c] > 0) { let best = null; for (const [dc, dr] of DIRS) { const nc = c + dc, nr = r + dr; if (inb(nc, nr) && D[nr][nc] < D[r][c] && (!best || D[nr][nc] < D[best[1]][best[0]])) best = [nc, nr]; } [c, r] = best; p.push([c, r]); }
  return p;
}
function casaAberta(c, r) {
  if (!G.occ[r][c] && G.D[r][c] < Infinity) return [c, r]; let m = SPAWN.slice(), perto = Infinity;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!G.occ[y][x] && G.D[y][x] < Infinity && G.D[y][x] > 0 && dist2d(x - c, y - r) < perto) { perto = dist2d(x - c, y - r); m = [x, y]; }
  return m;
}
function nextCell(c, r) { let best = null, bd = Infinity; for (const [dc, dr] of DIRS) { const nc = c + dc, nr = r + dr; if (inb(nc, nr) && G.D[nr][nc] < bd) { bd = G.D[nr][nc]; best = [nc, nr]; } } return best; }

function canPlace(type, c, r, mover) {
  const d = TOWERS[type]; if (!d) return 'tipo desconhecido (' + Object.keys(TOWERS).join('|') + ')';
  const pronta = !mover && naMao(type);
  if (!mover && !pronta && !aberta(type)) return `${d.nome} abre com ${XP_LOJA[type]} de XP (você tem ${G.stats.kills})`;
  if (!mover && !pronta && !comprada(type)) return `compre a torre ${d.nome} antes ($${GRANA(d.libera, 1)})`;
  if (!Number.isInteger(c) || !Number.isInteger(r) || !inb(c, r)) return `fora do mapa (col 0..${COLS - 1}, row 0..${ROWS - 1})`;
  if ((c === SPAWN[0] && r === SPAWN[1]) || (c === EXIT[0] && r === EXIT[1])) return 'casa da entrada/saída é livre';
  if (muro(c, r)) return c < area.c0 || c > area.c1 || r < area.r0 || r > area.r1 ? G.mapaModo === 'cresce' ? 'fora do mapa: ele ainda vai crescer até aí' : 'fora do mapa' : recorte(c, r) ? 'aqui é pedra do tabuleiro, torre não entra' : 'é o muro lateral, torre não entra aí';
  if (FORMA && TABULEIROS.veda(FORMA.id, c, r)) return FORMA.rota ? 'aqui é a estrada dos bichos: construa ao lado' : 'aqui é passagem: o bicho anda, torre não entra';
  const era = G.occ[r][c]; if (era === ENTULHO) return 'aqui tem entulho: toque para reconstruir'; if (G.zombies.some(z => z.mola && (z.mola.fase === 'mira' || z.mola.fase === 'voo') && z.mola.c === c && z.mola.r === r)) return 'o Barão Mola vai cair aqui'; if (G.zombies.some(z => rolando(z) && z.tc === c && z.tr === r)) return 'o Tatu-bolão vai voltar para cá'; if (era && era !== VELHA) return G.desafio && G.desafio.pedras.some(([x, y]) => x === c && y === r) ? 'aqui tem uma pedra' : 'já tem torre aqui';
  if (!mover && !pronta && G.money < d.cost) return `dinheiro insuficiente (custa ${d.cost}, tem ${G.money})`;
  for (const z of G.zombies.filter(z => !z.voa)) { const zc = Math.floor(z.x / CS), zr = Math.floor(z.y / CS); if ((zc === c && zr === r) || (z.tc === c && z.tr === r)) return 'tem um zumbi nessa casa'; }
  G.occ[r][c] = -1; const D = bfs(G.occ); G.occ[r][c] = era;
  if (D[SPAWN[1]][SPAWN[0]] === Infinity) return 'fecharia a única saída: tem que sobrar sempre um caminho';
  for (const z of G.zombies) if (!z.voa && !z.aereo && D[z.tr][z.tc] === Infinity) return 'prenderia um zumbi que já está no mapa';
  return null;
}
// o que aconteceria se a torre entrasse: rota = caminho novo, só quando muda; fecha = ela taparia a passagem
function testa(type, c, r) {
  const error = canPlace(type, c, r); if (error) return { ok: false, error, fecha: /^(fecharia|prenderia)/.test(error) };
  const era = G.occ[r][c]; G.occ[r][c] = -1; const novo = pathCells(bfs(G.occ)); G.occ[r][c] = era;
  return { ok: true, error: null, rota: novo.join() === pathCells().join() ? null : novo };
}
const MULTIDAO = 1.8; // mais bicho, menos vida cada
// e a multidão cresce até a 100: 2 vezes na 20, 5 na 60, 10 na 100. Vida, prêmio e estrago são repartidos: a horda inteira vale o mesmo
const { multidao } = GUIA; // a tabela mora no guia.js, que também precisa dela
// da 80 à 100 a tropa comum vai ficando mais leve: sem isso a 99 passava de 8 minutos
const alivio = n => n <= 80 ? 1 : 1 - .0425 * (n - 80);
// ================= REFORÇOS (lote D) =================
// Difícil com menos vidas e golpes combinados só valem em jogo novo (a partida guarda os campos; sem eles fica como antes).
// Têmpera, horda brava e medalhas também existem em partida antiga, porque nada muda sem a pessoa tocar.
// DURO_CURVA e DURO_FIM em 1 dão a curva cheia do Normal no Difícil; medido com 10 vidas, o jogador simples perdia a partida entre a 22 e a 26, então ficou o mesmo desconto de antes
const VIDAS_DURO = 10, DURO_CURVA = .75, DURO_FIM = .75;
// Perdeu vida, ou usou 3 boosters ou mais na mesma horda, o automático cria uma torre mãe antes da próxima. O pedido fica de pé até ela
// nascer. Depois do primeiro (G.juntaMaes) ele junta quantas mães couberem. A Bombatom conta como os outros
const APERTO = 3;
function apertou() {
  const porque = (G.vazou || 0) > 0 ? 'vidas' : (G.usados || 0) >= APERTO ? 'usou' : null; G.usados = 0;
  if (porque) { G.juntaMaes = 1; if (!G.humano) G.pedeMae = porque; }
}
const vidaCheia = () => G.escada ? (ESC.vidas[G.nivel] || 99) * volume(G.wave) : G.duro && G.nivel === 'dificil' ? VIDAS_DURO : 20;
const camposNovos = d => ({ linha: d.linha || 0, gratis: d.gratis || 0, forma: d.forma && TABULEIROS.POR[d.forma] ? d.forma : null, venceu: d.venceu || 0, levar: d.levar && campanha.premio[d.levar] ? d.levar : null, mapaProx: d.mapaProx || 'cresce', mapaModo: d.mapaModo || 'g', mapa: d.mapa || 'g', velhas: d.velhas || [], perguntaMapa: d.perguntaMapa || null, melhora: d.melhora || {}, gastoMelhora: d.gastoMelhora || 0, mantido: d.mantido || 0, alem: d.alem ?? (d.wave <= ALEM_DE ? 1 : 0), mesada: d.mesada ?? (d.wave < MUNDO_DE ? 1 : 0), chefes: d.chefes || 0, selecao: d.selecao || 0, escada: d.escada || 0, rijo: d.rijo || 0, entulhos: d.entulhos || [], duro: d.duro || 0, duplas: !!d.duplas, loja: d.loja || 0, liberadas: d.liberadas || [], tempera: d.tempera || 0, temperado: d.temperado || 0, brava: !!d.brava, bravaNaHorda: !!d.bravaNaHorda, medalhas: d.medalhas || {}, perdasBloco: d.perdasBloco || 0,
  usados: d.usados || 0, juntaMaes: d.juntaMaes || 0, pedeMae: d.pedeMae || null,
  medDesde: d.medDesde ?? (d.wave || 1) + (d.phase === 'running' ? 1 : 0) }); // bloco que já vinha no meio não dá medalha: o que se perdeu antes não foi anotado
// Loja: só em jogo novo. Cada torre é comprada uma vez por partida antes do primeiro uso (a Flecha já vem),
// e cada família solta uma vez as evoluções do 5º estágio em diante. Os preços moram no torres.js
const LOJA_EVO_DE = 3; // up[3] é a subida que leva ao 5º estágio
const comprada = tipo => !G.loja || tipo === 'arrow' || G.liberadas.includes(tipo);
const precoEvo = t => G.loja && !t.mae && t.lvl >= LOJA_EVO_DE && TOWERS[t.type].up[t.lvl] && !G.liberadas.includes(t.type + '+') ? TOWERS[t.type].liberaEvo : 0;
// Têmpera: o destino do dinheiro que sobra. Cada compra dá mais 3% de dano ao tabuleiro e custa 25% a mais que a anterior
const TEMPERA_DANO = .03, TEMPERA_BASE = 10000, TEMPERA_SOBE = 1.25;
const temperou = () => 1 + TEMPERA_DANO * (G.tempera || 0);
const precoTempera = () => Math.round(TEMPERA_BASE * Math.pow(TEMPERA_SOBE, G.tempera || 0));
// Horda brava: a próxima vem com o dobro de vida; se nada passar, paga uma carga do booster que estiver mais em falta
const BRAVA_DE = 6, BRAVA_VIDA = 2;
const premioBrava = horda => Object.entries(BOOSTERS).filter(([id, d]) => !d.fixo && !d.porHorda && horda >= d.unlock && G.boost.cargas[id] < tetoDe(id)).sort((a, b) => G.boost.cargas[a[0]] - G.boost.cargas[b[0]])[0];
// Medalha a cada 10 hordas, pelas vidas perdidas no bloco: ouro nenhuma (o contador não mexeu), prata até 2, bronze o resto
function medalhaDoBloco(feita) {
  if (feita % 10 !== 0) return;
  if ((G.medDesde || 1) <= feita - 9) { const p = G.perdasBloco || 0, m = p < .05 ? 'ouro' : p < medalhaPrata(feita) + .05 ? 'prata' : 'bronze'; G.medalhas = { ...G.medalhas, [feita]: m }; say('sistema', `MEDALHA de ${m} nas hordas ${feita - 9} a ${feita}`); }
  G.perdasBloco = 0; G.medDesde = feita + 1;
}
// ================= CURVA 2: só em jogo novo (a partida guarda o campo; sem ele tudo continua como antes) =================
const nova = () => G.curva === 2;
// nenhuma torre, nem a mãe, cobre mais de um quarto das casas abertas do mapa, com todos os bônus somados: perto de 4,4 casas no Grande, 3,6 no Médio e 2,8 no Pequeno.
// Vale também para a explosão e para a partida salva. O mapa cresceu, o teto cresce junto
const ALCANCE_FATIA = .25;
const alcanceTeto = () => Math.floor(CS * Math.sqrt(ALCANCE_FATIA * casasAbertas() / Math.PI));
const AJUSTE = { sniper: { dmg: .55, range: 1 } };   // o Atirador sozinho não resolve o jogo
// os números que a tela mostra para as torres ajustadas
const ajustada = (d, a = { dmg: 1, range: 1 }) => { const teto = alcanceTeto(), f = o => ({ ...o, ...(o.dmg != null ? { dmg: o.dmg * a.dmg } : {}), ...(o.range != null ? { range: Math.min(teto, o.range * a.range) } : {}) }); return { ...f(d), up: d.up.map(f) }; };
const GELO_PISO = .35, CUBO_FOLGA = 5;               // o Gelo trava no máximo 65%; saiu do cubo, fica uns segundos sem congelar de novo
// medida no motor, horda a horda: cada lote tem uma folga diferente (o dos curandeiros, 41-45, aguenta quase nada a mais)
const FORCA_COMUM = [[8, 1], [10, 1.8], [13, 3.2], [16, 4], [20, 4.4], [22, 4.6], [25, 4.3], [26, 3.5], [27, 3.9], [29, 5], [30, 5.5], [31, 12], [34, 15], [36, 19], [39, 19], [40, 16], [41, 1.8], [45, 1.8], [46, 4.5], [50, 4.5], [51, 3.5], [55, 2.2], [56, 1], [59, 0.8], [62, 0.7], [63, 0.45], [65, 0.42], [66, 0.34], [70, 0.34], [71, 0.4], [75, 0.45], [76, 0.38], [80, 0.38], [81, 0.16], [85, 0.16], [86, 0.25], [90, 0.3], [95, 0.5], [100, 0.7]];
const CURVA_NIVEL = { facil: 1, normal: 1, dificil: .75 }; // quanto da curva vale em cada dificuldade (o Difícil já multiplica a vida por 1,4)
const FIM_DIFICIL = .75;
const TETO_NOVO = 120;                               // bichos vivos ao mesmo tempo; o resto espera na porta
const ESCOLTA = .1;                                  // vida somada da escolta do chefão, em fatia de uma horda comum
const liga = (tab, n) => { if (n <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (n <= tab[i][0]) { const [a, x] = tab[i - 1], [b, y] = tab[i]; return x + (y - x) * (n - a) / (b - a); } return tab[tab.length - 1][1]; };
// toda horda vem com mais bicho que a anterior. A vida e o ouro são repartidos: mais bicho não é mais vida somada nem mais dinheiro
// abaixo de 1 é o fim, onde a horda arrastava: ali o Difícil (vida x1,4) também alivia, senão passava de 9 minutos
const forca = n => { const m = liga(FORCA_COMUM, n), duro = G.duro && G.nivel === 'dificil'; return m > 1 ? 1 + (m - 1) * (duro ? DURO_CURVA : CURVA_NIVEL[G.nivel] ?? 1) : G.nivel === 'dificil' ? m * (duro ? DURO_FIM : FIM_DIFICIL) : m; };
const qtdDe = n => n <= 100 ? Math.round(Math.min(60, 6 + 2 * n) * MULTIDAO * multidao(n)) : 1080 + 6 * (n - 100) + (G.alem ? (ALEM_BICHOS - 6) * Math.max(0, n - ALEM_DE) : 0);
// e cada horda leva um pouco mais para sair que a anterior (segundos a 1x)
const saidaDe = n => n <= 100 ? 30 + 1.1 * n : 140 + .6 * (n - 100);
const nivelDe = () => NIVEIS[G.nivel] || 1;
// Começo mais firme, só em jogo novo (G.rijo): da 1 à 8 os bichos caíam logo na entrada. O reforço vai sumindo até a 9, onde a curva de sempre já alcança.
// Grandes = chefe da 5 e da 10 e os subchefes
const RIJO_TROPA = [[1, 2.6], [2, 3.6], [3, 3.8], [4, 4.6], [5, 4], [6, 3], [7, 3.4], [8, 2.3], [9, 1.25], [10, 1.1], [11, 1]], RIJO_GRANDE = [[3, 2.6], [5, 3], [6, 1.7], [8, 1.7], [9, 1.1], [10, 1.2], [12, 1.1], [15, 1.1], [17, 1]];
const rijo = (n, grande) => G.rijo ? 1 + (liga(grande ? RIJO_GRANDE : RIJO_TROPA, n) - 1) * (G.nivel !== 'dificil' ? 1 : n < 8 ? .5 : 0) : 1; // o Difícil já tem metade das vidas: meio reforço até a 7, senão quem joga simples cai no chefe da 10
const CURVA = 70, CRESCE_FIM = 1.10;
// HORDA DURA: a cada terço de cem hordas (33, 66, 100, 133...) vem uma bem mais difícil, para gastar booster e dinheiro e rever a estratégia
// quantas vezes a vida: logo depois da 100 os caminhos multiplicam o dano das torres, e na 133 menos que 4 passava em branco (medido com o robô no Colab)
const duraVida = n => n <= 100 ? 2 : n === 133 ? 4 : 2.5, dura = n => !!G.mesada && [33, 66, 0].includes(n % 100);
const waveInfo = n => ({ count: Math.min(60, 6 + 2 * n), hp: vidaDoMapa(n) * 18 / ESCALA * Math.pow(1.2, Math.min(n, CURVA) - 1) * Math.pow(CRESCE_FIM, Math.max(0, Math.min(n, 100) - CURVA)) * cresceMundo(n) * (dura(n) ? duraVida(n) : 1), speed: Math.min(70, 40 + 1.2 * n), interval: Math.max(0.35, 0.8 - 0.01 * n) });
// DIFICULDADE: vida = base da horda (+20% por horda) x bônus do dinheiro x bônus da estratégia
//  depois da horda 70 a vida cresce 10%: com 20% o chefão levava 4 a 5 minutos para cair
//  dinheiro: tudo que o jogador já acumulou (caixa + investido), em escala logarítmica: $8000 = +26%, $90000 = +100%
//  estratégia: depois da horda 15, se a horda anterior morreu cedo no labirinto, a pressão sobe (+5% ou +2%) e não desce mais
const acumulado = () => G.money + (G.temperado || 0) + (G.gastoMelhora || 0) + Object.values(G.porTipo).reduce((s, v) => s + v.gasto, 0);
const bonusDinheiro = () => G.wave > 100 && G.congela ? G.congela : 1 + Math.log10(1 + acumulado() / 10000);
// prêmio por abate: cresce junto com o jogo e, depois da horda 10, em porcentagem, como a vida dos inimigos
const CRESCE_PREMIO = 1.10;
const premioDe = n => Math.round((3 + n / 4) * Math.pow(CRESCE_PREMIO, Math.max(0, n - 10)));
// ================= MUNDOS: hordas 101 a 200 (depois da 200 os dez mundos voltam mais fortes) =================
// a vida da horda parte da vida da 100 desta partida, com os bônus do dinheiro e da estratégia congelados.
// Cresce 2,8 vezes a cada 20 hordas, quase o que um grau novo dá às torres: mais depressa nas 10 primeiras, quando o grau acabou de liberar
const MUNDO_DE = 101, VIDA_MUNDO = .3, PCT_MUNDO = .1, OURO_101 = 35e6, CRESCE_OURO = 1.04, TETO_VIVOS = 120;
// da 201 em diante (G.alem): 35% a mais a cada 10 hordas, para a 300 pedir 20 vezes a vida da 200, e não 172. Quem já tinha passado da 200 fica na curva em que estava
const ALEM_DE = 200, ALEM_VIDA = 20, ALEM_BICHOS = 12;
const cresceMundo = n => { if (n <= MUNDO_DE) return 1; if (n > ALEM_DE && G.alem) return cresceMundo(ALEM_DE) * Math.pow(ALEM_VIDA, (n - ALEM_DE) / 100); const o = (n - MUNDO_DE) % 20; return Math.pow(2.8, Math.floor((n - MUNDO_DE) / 20)) * (o <= 10 ? Math.pow(1.9, o / 10) : 1.9 * Math.pow(2.8 / 1.9, (o - 10) / 10)); };
const hordaDe = n => CAR.HORDAS[(n - MUNDO_DE) % 100], vidaDoMundo = n => 60 * waveInfo(n).hp * VIDA_MUNDO, pct = () => G.wave >= MUNDO_DE ? PCT_MUNDO : 1;
const TRACO_PODER = { apagao: { faisca: .6 }, corrosivo: { acido: 5 }, cura: { cura: .02 }, divide: { divide: 1 }, grupo: { elo: 1 }, salto: { pula: 1 }, escudo: { ciclo: [2, 6] }, invisivel: { sombra: 1 } };
const TRACO_VIDA = { vento: 1.3, veloz: .7, couraca: .85 }, TRACO_VEL = { vento: .85, veloz: 1.9, couraca: .9 };
// quanto cada família bate num bicho com essas características; a torre mãe usa a média das 7 que atiram
const tabelaDe = car => ({ ...Object.fromEntries(CAR.ATACAM.map(k => [k, CAR.mult(car, k)])), mae: CAR.multMae(car) });
const temTraco = (z, k) => !!z.car && z.car.includes(k);
// ouro da horda é fixo e já conta o bônus da Suporte: 15% no chefe, 85% na tropa
function ouroDoMundo(n) {
  if (G.mesada) return GUIA.ouroDaHorda(n, G.selecao);
  apoia(); // partida recém-aberta ainda não tem quem apoia quem
  const at = G.towers.filter(t => !soApoia(t)), sup = at.length ? at.reduce((s, t) => s + (t.ap ? t.ap.ouro : 0), 0) / at.length : 0;
  return OURO_101 * Math.pow(CRESCE_OURO, n - MUNDO_DE) / (1 + sup);
}
// de onde sai o ouro da horda com a mesada: subchefe, voador, dourado e vitória tiram a parte deles, e a tropa e o chefão ficam com o resto
const PARTE = { sub: .1, voador: .04, dourado: .1, vitoria: .02 };
const temSub = n => n % 3 === 0 && n % 5 !== 0, temVoador = n => VOADOR_NAS.includes(n % 5) && n >= 8, temDourado = n => n % 5 === 2 && n >= DOURADO_DE;
const daMesada = n => !!G.mesada && n >= MUNDO_DE, premioDo = (quem, n, antes) => daMesada(n) ? Math.round(ouroDoMundo(n) * PARTE[quem]) : antes;
const daTropa = n => daMesada(n) ? 1 - PARTE.vitoria - (temSub(n) ? PARTE.sub : 0) - (temVoador(n) ? PARTE.voador : 0) - (temDourado(n) ? PARTE.dourado : 0) : 1;
// 10% do caixa, e nunca menos que 10% do que a horda paga: gastar tudo antes não deixa a oferenda de graça
const precoOferenda = () => Math.ceil(Math.max(G.money, ouroDoMundo(G.wave)) * .1);
function filaDoMundo(n) {
  const h = hordaDe(n), w = waveInfo(n), q = [], lotes = CAR.fila(h), vt = vidaDoMundo(n) * h.vida * bonusDinheiro() * G.pressao * (NIVEIS[G.nivel] || 1), ouro = ouroDoMundo(n) * daTropa(n);
  // o caminho dá o ritmo: a tropa sai ao longo de duas travessias, de 100 a 150 s
  const travessia = Math.max(1, pathCells().length - 1) * CS / w.speed, pausa = Math.max(100, Math.min(150, travessia * 2)) / lotes.length;
  // curva 2: os mesmos grupos, repartidos em mais bichos (o chefão e o Agoureiro continuam um a um)
  const fixo = b => b === 'final' || b === 'agoureiro', sozinhos = lotes.reduce((s, l) => s + (fixo(l.g.bicho) ? l.n : 0), 0), todos = lotes.reduce((s, l) => s + l.n, 0);
  const fator = nova() ? Math.max(1, (qtdDe(n) - sozinhos) / Math.max(1, todos - sozinhos)) : 1, saida = saidaDe(n), passo = saida * .65 / Math.max(1, qtdDe(n));
  let conta = 0, saiu = 0;
  for (const { g, n: antes } of lotes) { const f = fixo(g.bicho) ? 1 : fator; let k = antes; if (f > 1) { conta += antes * fator; k = Math.round(conta) - saiu; saiu += k; }
  for (let i = 0; i < k; i++) {
    const rei = g.bicho === 'final', id = rei ? CAR.MUNDOS[h.m].b[h.d === 10 ? 5 : 4][0] : g.bicho, [lote, bi] = CAR.ONDE[id], car = rei ? [] : g.tracos, p = {};
    let hp = vt * g.parte / (g.qtd * f), speed = w.speed; for (const c of car) { Object.assign(p, TRACO_PODER[c]); hp *= TRACO_VIDA[c] || 1; speed *= TRACO_VEL[c] || 1; }
    const z = { lote, bi, kind: 'normal', bicho: id, car, mt: car.length ? tabelaDe(car) : null, p, hp, speed: Math.min(speed, 120), reward: Math.max(1, Math.round(ouro * (rei ? .15 : g.parte * .85) / (g.qtd * f))), leak: .5 / f, ritmo: 1, gap: nova() ? (i === k - 1 ? saida * .35 / lotes.length : passo) : i === k - 1 ? Math.max(.4, pausa - (k - 1) * .11) : .11 };
    if (car[0] === 'miudo') Object.assign(z, { miudo: 1, speed: Math.min(130, w.speed * 1.7), leak: .1 / f });
    if (id === 'agoureiro') Object.assign(z, { kind: 'voador', voa: 1, agouro: 1, leak: 1, speed: w.speed * 1.1 });
    if (rei) Object.assign(z, { kind: 'chefe', final: h.final, speed: w.speed * .55, leak: 5, p: { ...CAR.REIS[id] } });
    q.push(z);
  } }
  if (G.mesada) { const soma = q.reduce((s, z) => s + z.reward, 0); let deu = 0, conta = 0; for (const z of q) { conta += z.reward; const v = Math.round(ouro * conta / soma); z.reward = v - deu; deu = v; } } // a horda sem chefão também paga a parte inteira
  return provaDeMagia(q, n);
}
const resumoTracos = car => car.map(k => CAR.T[k].nome.toLowerCase()).join(', ');
const melhoresContra = car => { const m = tabelaDe(car); return CAR.ATACAM.filter(k => m[k] >= 1.9).sort((a, b) => m[b] - m[a]).slice(0, 3); };
// o que a tela mostra de cada grupo da horda. Só depende do número dela: monta uma vez, porque a tela pede três hordas a cada leitura
const doMundo = new Map();
function bichosDoMundo(n) {
  if (doMundo.has(n)) return doMundo.get(n);
  const h = hordaDe(n), l = h.grupos.map(g => { const [lote, i] = CAR.ONDE[g.bicho]; return { lote, i, id: g.bicho, nome: CAR.FICHA[g.bicho][0], qtd: g.qtd, tracos: g.tracos, bons: melhoresContra(g.tracos), poder: g.tracos.map(k => CAR.T[k].faz).join(' '), curto: resumoTracos(g.tracos) + (melhoresContra(g.tracos).length ? ' · use ' + melhoresContra(g.tracos).map(k => TOWERS[k].nome).join(', ') : ''), antidotos: [] }; });
  if (h.final) { const id = CAR.MUNDOS[h.m].b[h.d === 10 ? 5 : 4][0], [lote, i] = CAR.ONDE[id], f = CAR.FICHA[id]; l.unshift({ lote, i, id, nome: f[0], qtd: 1, tracos: [], bons: [], poder: f[6], curto: f[6], antidotos: [] }); }
  doMundo.set(n, l); return l;
}
// ---------- poderes dos guardiões e chefões ----------
const perdeuQuarto = z => { const q = Math.max(1, Math.ceil(4 * z.hp / z.maxhp)); if (q < (z.qr ?? 4)) { z.qr = q; return true; } return false; };
const maisPerto = (z, k) => G.towers.filter(t => !t.mae).sort((a, b) => dist2d(a.x - z.x, a.y - z.y) - dist2d(b.x - z.x, b.y - z.y)).slice(0, k);
const onda = (z, r) => ev({ type: 'pulso', x: z.x, y: z.y, r });
const GOLPES = {
  pulso: z => { for (const t of torresPerto(z, 85)) desliga(t, 2); onda(z, 85); },
  teia: z => { for (const t of maisPerto(z, 3)) t.lento = Math.max(t.lento, G.time + encurta(t, 4)); onda(z, 110); },
  congela: z => { for (const t of maisPerto(z, 2)) desliga(t, 3); onda(z, 110); },
  pedra: z => { const t = torresPerto(z, 200).filter(v => !v.mae).sort((a, b) => b.dmg / b.rate - a.dmg / a.rate)[0]; if (t) desliga(t, 3); onda(z, 200); },
  febre: z => { for (const t of G.towers) if (t.type === 'ice' && !tem(t, 'frio')) desliga(t, 4); onda(z, 140); },
  cura: z => { for (const o of G.zombies) if (!o.voa && !(o.semCura > G.time) && dist2d(o.x - z.x, o.y - z.y) <= 90) o.hp = Math.min(o.maxhp, o.hp + o.maxhp * (o === z ? .01 : .15)); onda(z, 90); },
  escudo: z => { z.imuneAte = z.idade + 1.5; },
};
function sombraDe(z, id, parte) { // a sombra de outro chefão: um subchefe com o poder dele
  const [lote, bi] = CAR.ONDE[id], p = { ...CAR.REIS[id] }; delete p.fases; delete p.racha; delete p.revive;
  return nasce({ lote, bi, kind: 'sub', sub: 1, eco: 1, bicho: id, sombraDe: 1, p, hp: z.maxhp * parte, speed: waveInfo(G.wave).speed * .7, reward: 2, leak: 2, rastro: z.rastro }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr });
}
function poderDeRei(z, novos, ciclo) {
  const p = z.p;
  for (const k of ['teia', 'congela', 'pedra']) if (p[k] && ciclo(p[k])) GOLPES[k](z);
  if (p.corta && ciclo(p.corta)) { G.semAntidoto = G.time + 4; onda(z, 160); }
  if (p.cabecas && ciclo(6)) GOLPES[['pulso', 'cura', 'febre', 'pedra', 'teia', 'congela', 'escudo', 'pulso'][Math.floor(z.idade / 6) % 8]](z);
  if (p.caes && ciclo(5)) GOLPES[['pulso', 'febre', 'cura'][Math.floor(z.idade / 5) % 3]](z);
  if (p.revive && ciclo(4) && (z.trouxe || 0) < p.revive && (G.caidos || []).length) { const c = G.caidos.pop(); z.trouxe = (z.trouxe || 0) + 1; novos.push(nasce({ ...c, hp: c.maxhp * .5, maxhp: c.maxhp * .5, filho: 1, reward: 1, rastro: z.rastro }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); onda(z, 60); }
  if (perdeuQuarto(z)) {
    if (p.corre) z.speed *= 1 + p.corre;
    if (p.janela) { z.janela = G.time + p.janela; say('sistema', `${CAR.FICHA[z.bicho][0]} perdeu um tentáculo: leva o dobro do dano por ${p.janela} s`); }
    if (p.parede) z.podePular = 1;
    if (p.fases) { const m = [2, 5, 8][3 - z.qr] ?? 0; novos.push(sombraDe(z, CAR.MUNDOS[m].b[5][0], .15)); say('sistema', `Tifão chamou a sombra de ${CAR.MUNDOS[m].b[5][1]}`); }
  }
}
// quanto do dano um guardião com placas deixa passar, quem está com a janela aberta leva em dobro
const guardaDoRei = z => (z.p.placas ? 1 - .15 * Math.min(3, Math.floor(4 * Math.max(0, z.hp) / z.maxhp + .001)) * (z.p.placas > 1 ? 1 : .8) : 1) * (z.janela > G.time ? 2 : 1);
const ritmoDoRei = z => (z.p.ferido ? 1 + z.p.ferido * (1 - z.hp / z.maxhp) : 1) * (z.p.asas && z.idade % 14 > 10 ? 1.7 : 1);
const noAr = z => !!z.p.asas && z.idade % 14 > 10; // Quetzalcóatl voando baixo: gelo e vento não pegam
// ---------- AGOUREIRO: voa sem rumo por 45 s, escurece as torres num quadrado de 3 por 3 e vai embora pela saída ----------
const AGOURO_FICA = 45, AGOURO_NUVEM = 3, AGOURO_CURTO = .5;
function agoureiro(z, dt, i) {
  z.voo = (z.voo || 0) + dt; const sai = z.voo > AGOURO_FICA;
  if (!sai && (!z.ponto || dist2d(z.ponto.x - z.x, z.ponto.y - z.y) < 8)) z.ponto = { x: CS * (area.c0 + 2 + Math.random() * (area.c1 - area.c0 - 3)), y: CS * (area.r0 + 2 + Math.random() * (area.r1 - area.r0 - 3)) };
  const a = sai ? cc(EXIT[0], EXIT[1]) : z.ponto, dx = a.x - z.x, dy = a.y - z.y, d = dist2d(dx, dy) || 1, s = Math.min(d, z.speed * dt);
  z.x += dx / d * s; z.y += dy / d * s; z.tc = Math.max(0, Math.min(COLS - 1, Math.floor(z.x / CS))); z.tr = Math.max(0, Math.min(ROWS - 1, Math.floor(z.y / CS)));
  for (const t of G.towers) if (Math.abs(z.tc - t.c) <= 1 && Math.abs(z.tr - t.r) <= 1) { if (!(t.nuvem > G.time)) t.debuff = Math.random() < .5 ? 'lenta' : 'fraca'; t.nuvem = Math.max(t.nuvem || 0, G.time + (t.ap ? AGOURO_CURTO : AGOURO_NUVEM)); }
  if (sai && d < 6) { G.zombies.splice(i, 1); escapou(z); }
}
// coração em pedaços: miúdo leva um décimo, comum meio, agoureiro um inteiro; chefe leva tudo
// partida perdida antes deste registro não mostra quem vazou nem a torre: nada é deduzido
function derrota() {
  const viu = G.registro === G.wave, vazaram = viu ? Object.values(G.vazados || {}).filter(v => v.vidas > 0).sort((a, b) => b.vidas - a.vidas || b.n - a.n) : [];
  let torre = null;
  if (viu) {
    const nela = t => Math.max(0, t.dano - (t.dano0 || 0)), total = G.towers.reduce((n, t) => n + nela(t), 0), t = G.towers.reduce((m, t) => !m || nela(t) > nela(m) ? t : m, null);
    if (t && nela(t) > 0) torre = { type: t.type, lvl: t.lvl, mae: !!t.mae, nome: TOWERS[t.type].nome, estagio: t.mae ? 'Torre Mãe' : ESTAGIOS[t.type][t.lvl], col: t.c, row: t.r, pct: Math.round(100 * nela(t) / total) };
  }
  return { vazaram: vazaram.slice(0, 3), mais: Math.max(0, vazaram.length - 3), torre, dica: dicaDaDerrota(vazaram, torre), bloco: bloco && blocoHorda <= G.wave ? blocoHorda : 0 };
}
// uma dica só, a primeira que se aplica ao que está na partida
function dicaDaDerrota(vazaram, torre) {
  if (vazaram.some(v => v.kind === 'chefe')) return (G.escada ? `O chefão sozinho leva ${GRANA(ESC.chefeCusta * volume(G.wave))} vidas.` : 'O chefão sozinho acaba a partida.') + ' Ponha torres de dano no fim do caminho e guarde um booster para ele.';
  const tem = id => G.wave >= BOOSTERS[id].unlock && G.boost.cargas[id] > 0, temSub = G.zombies.some(isolavel) || vazaram.some(v => v.nome.startsWith('Sub '));
  const guardados = ['gelo', 'turbo', 'bomba', 'tom', ...(temSub ? ['quarentena'] : [])].filter(tem).map(id => BOOSTERS[id].nome);
  if (guardados.length) return `Sobrou booster sem usar: ${guardados.join(', ')}. Use quando os bichos passarem da metade do caminho.`;
  if (tem('vitamina')) return `Sobrou ${BOOSTERS.vitamina.nome}: ela devolve ${GRANA(vitaminaDa())} vidas. Toque nela assim que começar a perder, no meio da horda.`;
  const prontas = G.towers.filter(t => { const u = !t.mae && TOWERS[t.type].up[t.lvl]; return u && !precoEvo(t) && !(u.onda > G.wave) && t.xp >= u.xp && u.cost <= G.money; }).length;
  if (prontas) return `Sobrou dinheiro: havia ${prontas === 1 ? '1 torre pronta' : prontas + ' torres prontas'} para evoluir. Toque em evoluir antes de chamar a horda.`;
  if (torre && torre.type === 'mage' && vazaram.some(v => v.semMagia)) return 'Passaram bichos à prova de magia e o Mago não os fere. Reforce as outras torres.';
  const falta = antidotosDe(loteDe(G.wave), G.wave % 5 === 0, G.wave).find(id => !G.towers.some(t => t.spec === id || passiva(t, id) || t.mae && t.mae.curas.includes(id)));
  if (falta) { const a = ANTIDOTOS[falta]; return `Nenhuma torre tinha o antídoto ${a.nome}, contra ${a.alvo}. Ele vai na torre ${TOWERS[a.torre].nome}, do ${ANTIDOTO_NIVEL + 1}º estágio em diante.`; }
  return `O caminho tinha ${Math.max(0, pathCells().length - 1)} passos. Quanto mais voltas, mais tempo os bichos ficam debaixo das torres.`;
}

// a tela de derrota conta quem passou: um registro por tipo de bicho, zerado a cada horda
function anotaVazado(z, vidas) {
  const k = z.lote + ',' + z.bi + ',' + z.kind + (z.sub ? ',sub' : '') + (z.necro ? ',necro' : '') + (z.especie ? ',' + z.especie : '') + (z.sel ? ',s' + z.sel : '');
  const v = (G.vazados || (G.vazados = {}))[k] || (G.vazados[k] = { nome: nomeDe(z), degrau: degrauDe(z), especie: z.especie, lote: z.lote, bi: z.bi, kind: z.kind, n: 0, vidas: 0, semMagia: 0 });
  v.n++; v.vidas = +(v.vidas + vidas).toFixed(nova() ? 4 : 2); if (z.semMagia) v.semMagia++;
}
function escapou(z) {
  if (G.escada) z.leak = z.kind === 'chefe' ? ESC.chefeCusta * volume(G.wave) : z.sub ? ESC.subCusta * volume(G.wave) : z.leak;
  const tinha = G.lives;
  const casas = nova() ? 4 : 2; // com muito bicho cada um tira pouquinho: arredondar em 2 casas mudaria a conta
  G.lives = z.kind === 'chefe' && !G.escada ? 0 : Math.max(0, +(G.lives - z.leak).toFixed(casas)); anotaVazado(z, +(tinha - G.lives).toFixed(casas)); G.perdasBloco = +((G.perdasBloco || 0) + tinha - G.lives).toFixed(4); G.stats.leaked++; G.vazou = +((G.vazou || 0) + z.leak).toFixed(casas); ev({ type: 'leak' });
  if (G.lives > 0) return;
  G.lives = 0; G.over = z.kind === 'chefe' ? 'o chefão escapou na horda ' + G.wave : 'perdeu na horda ' + G.wave; G.recorde = Math.max(G.recorde, G.wave - 1); say('sistema', 'Fim de jogo: ' + G.over); salvar();
}
const PORTAO_CONSERTA = 3;
function consertaPortao() {
  if (G.escada) return ganhaVidas(); if (G.wave < MUNDO_DE || !G.vazou || G.lives >= vidaCheia()) return;
  const v = Math.min(PORTAO_CONSERTA, G.vazou, vidaCheia() - G.lives); G.lives = +(G.lives + v).toFixed(2); say('sistema', `o portão foi consertado: agora ${TABULEIROS.vidas(G.lives)} ♥`);
}
// dificuldade escolhida no menu: só muda entre hordas
const NIVEIS = { facil: .7, normal: 1, dificil: 1.4 };
// ================= CAMINHOS das torres: escolha na horda 101, cinco graus =================
// o topo de sempre: o estágio que só libera numa horda tardia fica de fora (caminhos e Torre Mãe partem daqui)
const topo = type => TOWERS[type].up.filter(u => !u.onda).length;
// o que a tela e o robô enxergam da próxima subida: o estágio ainda trancado por horda não é oferecido (vai só a horda em que abre)
// a torre mãe ignora quase tudo do estágio: só oferece (e só cobra) o que muda algum número dela, como a Maldição em 2 alvos da mãe Mago
function maeParada(t) { if (!t.mae || !TOWERS[t.type].up[t.lvl]) return false; const a = { ...t, down: 0 }, b = { ...t, down: 0, lvl: t.lvl + 1 }; calcula(a); calcula(b); return Object.keys(b).every(k => k === 'lvl' || k === 'onda' || a[k] === b[k]); }
const subida = t => maeParada(t) ? undefined : TOWERS[t.type].up[t.lvl];
const proximo = t => { const u = subida(t), tranca = u && u.onda > G.wave ? u.onda : 0, livre = u && !tranca ? u : null;
  return { next_upgrade_cost: livre ? livre.cost : null, next_upgrade_xp: livre ? livre.xp : null, trava: tranca, liberar: livre ? precoEvo(t) : 0 }; };
const noTopo = t => t.lvl >= topo(t.type), descontoDe = t => 1 - Math.max(0, ...G.towers.filter(s => s.cam === 'tesouro' && s.grau >= 3 && s !== t && dist2d(s.x - t.x, s.y - t.y) <= s.range).map(s => s.grau >= 5 ? .2 : .1));
function precoDoGrau(t, cam = t.cam, g = (t.grau || 0) + 1) { return Math.round(CAM.precoGrau(cam, g, G.mesada) * descontoDe(t)); }
function motivoCaminho(t, cam) {
  if (t.mae) return 'a torre mãe não escolhe caminho: ela recebe parte da força do melhor grau do mapa';
  if (G.wave < MUNDO_DE) return `os caminhos liberam na horda ${MUNDO_DE}`;
  if (!noTopo(t)) return 'a torre precisa estar no último estágio';
  if (cam && (!CAM.CAMINHOS[cam] || CAM.CAMINHOS[cam].torre !== t.type)) return 'esse caminho não é desta torre';
  if (!cam && !t.cam) return 'escolha primeiro o caminho';
  if (!cam && t.grau >= 5) return 'já está no grau 5';
  if (!cam && t.grau >= CAM.grauMax(G.wave)) return `o grau ${t.grau + 1} libera na horda ${CAM.GRAUS[t.grau].horda}`;
  return null;
}
const melhorGrau = () => Math.max(0, ...G.towers.map(t => t.grau || 0));
function mudaCaminho(t, cam, who) {
  const troca = cam && t.cam, erro = cam && cam === t.cam ? 'a torre já segue esse caminho' : motivoCaminho(t, cam); if (erro) return { ok: false, error: erro };
  const custo = troca ? Math.round((t.gastoCam || 0) * .5) : precoDoGrau(t, cam || t.cam); if (G.money < custo) return { ok: false, error: `dinheiro insuficiente (custa ${custo}, tem ${G.money})` };
  const antes = melhorGrau(); G.money -= custo; G.porTipo[t.type].gasto += custo; if (!troca) { t.gastoCam = (t.gastoCam || 0) + custo; t.spent += custo; t.grau = (t.grau || 0) + 1; } if (cam) t.cam = cam;
  if (melhorGrau() !== antes) for (const v of G.towers) if (v.mae) calcula(v);
  calcula(t); const c = CAM.CAMINHOS[t.cam]; say(who, `${troca ? 'trocou o caminho de' : t.grau === 1 ? 'escolheu o caminho de' : 'subiu o grau de'} ${TOWERS[t.type].nome} #${t.id}: ${c.nome}, ${c.graus[t.grau - 1]} (grau ${t.grau}) por $${GRANA(custo, 1)}`, t.c, t.r);
  return { ok: true, custo, cam: t.cam, grau: t.grau, money: G.money };
}
const passoDe = (g, l) => l[g - 1]; // valor de cada um dos 5 graus
function aplicaCaminho(s, t) {
  const g = t.grau || 0, c = t.cam && CAM.CAMINHOS[t.cam]; s.reforco = 0; if (t.mae) { s.dmg *= CAM.forcaMae(melhorGrau()); return; } if (!g || !c) return;
  s.dmg *= 1 + (CAM.forca(g) - 1) * c.peso;
  switch (t.cam) {
    case 'chuva': s.alvos = passoDe(g, [4, 4, 5, 6, 8]); break;
    case 'furadeira': s.fura = 1; break;
    case 'enxame': s.alvos = passoDe(g, [2, 3, 4, 5, 7]); break;
    case 'geleira': s.range *= passoDe(g, [1.1, 1.15, 1.2, 1.25, 1.3]); s.aoe *= passoDe(g, [1.1, 1.2, 1.3, 1.4, 1.5]); s.slow = Math.max(.08, s.slow - .01 * g); break;
    case 'estilhaco': s.slow = Math.min(.6, s.slow + .25); s.dmg *= 2.5; break;
    case 'aurora': s.slowT += .4 * g; break;
    case 'terremoto': s.aoe *= passoDe(g, [1.15, 1.25, 1.35, 1.45, 1.55]); break;
    case 'tita': s.aoe *= .65; break;
    case 'tornado': s.empurra *= passoDe(g, [1.1, 1.2, 1.3, 1.4, 1.5]); if (g >= 3) s.alvos = 2; break;
    case 'navalha': s.empurra *= .3; s.dmg *= 3; break;
    case 'trovoada': s.empurra *= .6; s.dmg *= 2; break;
    case 'quartel': s.reforco = passoDe(g, [.15, .25, .35, .45, .6]); break;
    case 'tesouro': s.ouro *= passoDe(g, [1.2, 1.35, 1.5, 1.7, 2]); break;
    case 'hipnose': s.maldDura += passoDe(g, [1, 2, 3, 4, 5]); break;
    case 'vampiro': s.suga *= passoDe(g, [1.3, 1.6, 2, 2.5, 3]); break;
    case 'praga': s.maldDef = Math.min(.7, s.maldDef + .05 * g); s.fraco += passoDe(g, [.03, .06, .1, .1, .1]); break;
  }
}
const FOGO_DURA = 3;
// dano extra do caminho em cada bicho atingido
function golpeDoCaminho(z, t) {
  const g = t.grau || 0; if (!g) return 1; const lento = z.slowF < 1, rei = z.kind === 'chefe';
  switch (t.cam) {
    case 'caca': if (t.foco === z.id) t.focoN = Math.min(10, (t.focoN || 0) + 1); else { t.foco = z.id; t.focoN = 0; } if (g >= 3 && (!rei || g >= 5)) z.marcado = G.time + 2; return 1 + t.focoN * .02 * (g + 1);
    case 'estilhaco': return g >= 3 && lento ? 1.3 : 1;
    case 'tita': return z.sub || rei && (z.final !== 'chefao' ? g >= 3 : g >= 5) ? (g >= 3 ? 2 : 1) : 1;
    case 'carrasco': return g >= 3 && z.hp < z.maxhp * .3 ? 2 : 1;
    case 'navalha': return g >= 5 && (z.speed > waveInfo(G.wave).speed * 1.3) ? 2 : 1;
  }
  return 1;
}
// efeitos que vêm depois do tiro; "bate" fere um vizinho com parte do dano
function depoisDoTiro(z, t, tg, bate) {
  if (ehIsca(z) && t.cam !== 'fogo') return; // o que sobra do tiro não passa da isca para o chão
  const g = t.grau || 0, perto = (raio, k) => G.zombies.filter(o => o !== z && !o.voa && !o.morto && Math.abs(o.x - z.x) <= raio && Math.abs(o.y - z.y) <= raio && dist2d(o.x - z.x, o.y - z.y) <= raio && dentro(t, o)).slice(0, k); if (!g) return;
  switch (t.cam) {
    case 'fogo': z.queima = { ate: G.time + FOGO_DURA, dps: t.dmg / t.rate * .35, de: t.id, passa: g >= 5 }; if (g >= 3) z.semCura = G.time + FOGO_DURA; break;
    case 'furadeira': if (g >= 3) for (const o of perto(60, g >= 5 ? 3 : 1)) bate(o, .7); break;
    case 'estilhaco': if (g >= 5 && z === tg) for (const o of perto(60, 4)) bate(o, .4); break;
    case 'terremoto': if (g >= 5 && !z.tonto && z.kind !== 'chefe') { z.tonto = 1; z.parado = G.time + 1; } break;
    case 'prisma': if (z === tg) for (const o of G.zombies.filter(o => o !== z && !o.voa && !o.morto && naReta(t, z, o)).slice(0, 5)) bate(o, .6); break;
    case 'navalha': if (g >= 3 && z === tg) for (const o of G.zombies.filter(o => o !== z && !o.voa && !o.morto && naReta(t, z, o)).slice(0, 4)) bate(o, .6); break;
    case 'trovoada': if (z === tg) { let de = z; const feitos = new Set([z]); for (let i = 0; i < passoDe(g, [2, 3, 4, 5, 7]); i++) { let o = null, m = 90; for (const v of G.zombies) if (!v.voa && !v.morto && !feitos.has(v) && dentro(t, v)) { const d = dist2d(v.x - de.x, v.y - de.y); if (d < m) { m = d; o = v; } } if (!o) break; feitos.add(o); bate(o, .7); de = o; } } break;
  }
}
const naReta = (t, a, o) => { const dx = a.x - t.x, dy = a.y - t.y, n = dist2d(dx, dy) || 1, k = ((o.x - t.x) * dx + (o.y - t.y) * dy) / n; return k > 0 && dentro(t, o) && Math.abs((o.x - t.x) * dy - (o.y - t.y) * dx) / n <= 16; };
// fogo aceso e congelada da Geleira, uma vez por passo
function caminhosNoTempo(vidaRef) {
  if (G.wave < MUNDO_DE) return; let algum = false;
  for (const z of [...G.zombies]) {
    const f = z.queima; if (!f || f.ate <= G.time || z.morto) continue; const t = porTorre(f.de); if (!t) continue;
    if (z.imune) continue; const tirou = Math.min(z.hp, f.dps * temperou() * DT * exposto(z) * (z.mt ? z.mt[t.type] : 1)); z.hp -= tirou; t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10;
    if (z.hp <= 0) { algum = true; if (f.passa) { const o = G.zombies.find(o => o !== z && !o.morto && !o.voa && !(o.queima && o.queima.ate > G.time) && dist2d(o.x - z.x, o.y - z.y) <= 70 && dentro(t, o)); if (o) o.queima = { ...f, ate: G.time + FOGO_DURA }; } abate(z, t); }
  }
  for (const t of G.towers) if (t.cam === 'geleira' && t.grau >= 5 && !t.isca && t.off <= G.time) {
    // carregada, a nevasca espera ter bicho no alcance: soltava a cada 10 s mesmo com o caminho vazio em volta
    t.nevasca = Math.max(0, (t.nevasca ?? 10) - DT); if (t.nevasca > 0) continue; const pega = G.zombies.filter(z => !z.voa && !z.morto && z.kind !== 'chefe' && dentro(t, z)); if (!pega.length) continue;
    t.nevasca = 10; for (const z of pega) z.parado = G.time + 1; ev({ type: 'pulso', tower: t.id, x: t.x, y: t.y, r: Math.round(alcanceDe(t)), gelo: 1 });
  }
  if (algum) G.zombies = G.zombies.filter(z => !z.morto);
}
const porTorre = id => G.towers.find(t => t.id === id);
// quanto dura numa torre o efeito ruim de um inimigo: a Suporte por perto encurta, o Santuário encurta mais
const encurta = (t, s) => G.wave < MUNDO_DE ? s : s * (t.ap ? .5 : 1) * (t.ap && t.ap.santo ? 1 - .1 * Math.min(5, t.ap.santo) : 1);
// ================= fim dos mundos e caminhos =================
function antidotosDe(lote, chefao, n = 0) {
  if (G.escada && n) return antidotosDoPoder([...(chefao ? [donoDoBloco(n)] : []), ...(n > 100 ? tiposPos(n) : tiposDaSel(n)).map(t => t.e)].flatMap(poderDaSel));
  if (n >= MUNDO_DE) { const p = hordaDe(n).grupos.flatMap(g => g.tracos.flatMap(k => Object.keys(TRACO_PODER[k] || {}))); if (chefao) p.push(...Object.keys(MEC[lote][2])); return Object.keys(ANTIDOTOS).filter(id => ANTIDOTOS[id].contra.some(k => p.includes(k))); }
  const poderes = (chefao ? [0, 1, 2] : [0, 1]).flatMap(i => Object.keys(MEC[lote][i]));
  return Object.keys(ANTIDOTOS).filter(id => ANTIDOTOS[id].contra.some(k => poderes.includes(k)));
}
// montar a fila custa caro com mil bichos: o resumo de cada horda é contado uma vez, na força 1, e só multiplicado depois
const resumos = new Map();
function resumoDaHorda(n) {
  const chave = (nova() ? n + 'c2' + (G.duro ? 'd' : '') : n) + G.nivel + (G.chefes ? 'n' : '') + (G.rijo ? 'r' : '') + (G.alem ? 'a' : '') + (G.selecao ? 's' : '') + G.mapaModo + G.mapa + (G.forma || ''); // a vida também muda com o tabuleiro
  let r = resumos.get(chave); if (r) return r;
  const { money, pressao, congela, wave, porTipo } = G; Object.assign(G, { pressao: 1, congela: 1, wave: Math.max(101, wave) }); // com a força congelada em 1
  const q = buildQueue(n); Object.assign(G, { money, pressao, congela, wave, porTipo });
  const chefe = q.find(z => z.kind === 'chefe'), qtd = [0, 0, 0]; if (n < MUNDO_DE) for (const z of q) qtd[z.bi]++;
  if (G.escada) { // a horda vale o que tem dentro: conta e soma também os guardados
    const v = volume(n); r = { micro: 0, chefe: chefe ? chefe.hp + (chefe.cheio ? chefe.cheio.vida : 0) + (chefe.cornu ? chefe.cornu.vida * CORNU.vezes * CORNU.leva : 0) : null, total: 0, sem: 0, qtd, tipos: {} };
    for (const z of q) { if (z === chefe || !z.esc) continue; const d = dentroEsc(z.esc.n); r.micro += d.q * v; r.total += z.esc.u * d.v; r.tipos[z.esc.n] = (r.tipos[z.esc.n] || 0) + v; }
    r.micro = Math.round(r.micro) + (chefe ? 1 : 0); r.total += r.chefe || 0; resumos.set(chave, r); return r;
  }
  r = { micro: q.length, chefe: chefe ? chefe.hp : null, total: q.reduce((v, z) => v + z.hp, 0), sem: q.filter(z => z.semMagia).length, qtd };
  resumos.set(chave, r); return r;
}
const chefeDaVez = n => G.selecao ? NOVOS[n <= 100 && SEL[n - 1] && SEL[n - 1].especie] || null : G.chefes && NOVOS[CHEFES_NOVOS[n]] || null;
// os bichos de uma horda da seleção, do chefe ao comum, como a tela mostra. "especie" dN é o corpo do lugar N da escada (corpos100.js)
const donoDoBloco = n => SEL[(Math.ceil(n / 5) * 5 - 1) % 100];
function bichosDaSel(n, tipos) {
  const poe = (e, qtd) => ({ lote: e.lote, i: e.chefe ? 2 : e.bi % 2, id: 's' + e.n, sel: e.n, especie: 'd' + e.d, nome: e.nome, qtd, tracos: e.tracos || [], bons: [], poder: e.frase, curto: e.etiquetas.filter(t => t !== 'chefe' && t !== 'divide em dois').join(', ') + (e.chefe ? '' : ESC.solta[e.n] ? ` · solta ${ESC.solta[e.n][1]} ${SEL[ESC.solta[e.n][0] - 1].nome}` : ''), antidotos: antidotosDoPoder(poderDaSel(e)) });
  return [...(n % 5 ? [] : [poe(donoDoBloco(n), 1)]), ...Object.entries(tipos || {}).sort((a, b) => b[0] - a[0]).map(([k, q]) => poe(SEL[k - 1], q))];
}
const poderDaSel = e => Object.keys(e.chefe && !e.mundo && MEC[e.lote] ? MEC[e.lote][2] : e.p || {}).concat((e.tracos || []).flatMap(k => Object.keys(TRACO_PODER[k] || {}))), antidotosDoPoder = p => Object.keys(ANTIDOTOS).filter(id => ANTIDOTOS[id].contra.some(k => p.includes(k)));
const naSel = (n, q) => !G.escada ? {} : { selecao: 1, chefe_nome: donoDoBloco(n).nome, chefe_especie: 'd' + donoDoBloco(n).d, chefe_tres: donoDoBloco(n).especie || null, lote_nome: n <= 100 ? SEL[n - 1].nome : 'Multidão', lote_tema: n <= 100 ? SEL[n - 1].frase : 'Todos os bichos de volta, cada vez mais numerosos', bichos: bichosDaSel(n, q.tipos), volume: volume(n) };
function proximaHorda(n = G.wave) {
  const w = waveInfo(n), din = bonusDinheiro(), f = din * G.pressao, q = resumoDaHorda(n), L = loteDe(n), fim = n % 5 === 0;
  return { horda: n, voador: n >= 8 && VOADOR_NAS.includes(n % 5), dourado: n >= DOURADO_DE && n % 5 === 2, sub: n % 3 === 0 && n % 5 !== 0, micro: q.micro, vida_cada: casa1(n >= MUNDO_DE || nova() ? (q.total - (q.chefe || 0)) * f / (q.micro - (q.chefe ? 1 : 0)) : w.hp * alivio(n) * f * nivelDe() / MULTIDAO / multidao(n)), vida_chefe: q.chefe ? casa1(G.chefes && (G.escada ? donoDoBloco(n).especie : CHEFES_NOVOS[n]) === 'rainha' ? vidaDaRainha(q.chefe * f) : q.chefe * f) : null, vida_total: casa1(q.total * f), vida_base: casa1(w.hp), bonus_dinheiro: +din.toFixed(2), bonus_estrategia: +G.pressao.toFixed(2), acumulado: acumulado(), ultimo_avanco: G.ultimoAvanco,
    chefe_nome: (chefeDaVez(Math.ceil(n / 5) * 5) || {}).nome || null, chefe_especie: G.chefes && CHEFES_NOVOS[Math.ceil(n / 5) * 5] || null, lote: L + 1, lote_nome: LOTES[L][0], lote_tema: LOTES[L][1], como: LOTES[L][5], chefao: fim, anti: n >= ANTI_DE && n < MUNDO_DE, sem_magia: q.sem, tatica: taticaDe(n), dura: dura(n), antidotos: antidotosDe(L, fim, n), mundo: n >= MUNDO_DE ? hordaDe(n).m + 1 : 0,
    bichos: n >= MUNDO_DE ? bichosDoMundo(n) : [0, 1, 2].map(i => ({ i, nome: n === HORDA_NECRO && i === 2 ? 'Ressuscitador' : criatura(L, i)[0], poder: criatura(L, i)[6], curto: n === HORDA_NECRO && i === 2 ? 'traz bichos mortos de volta' : poderCurto(MEC[L][i], i === 2), ...(i === 2 && chefeDaVez(n) ? { nome: chefeDaVez(n).nome, poder: chefeDaVez(n).texto, curto: chefeDaVez(n).curto, especie: CHEFES_NOVOS[n] } : i === 2 && rola(n) ? { poder: BOLA_DIZ + criatura(L, i)[6], curto: 'rola e deixa torre lenta' } : {}), qtd: q.qtd[i], antidotos: Object.keys(ANTIDOTOS).filter(id => ANTIDOTOS[id].contra.some(k => k in MEC[L][i])) })), ...naSel(n, q) };
}
// o poder em poucas palavras, tirado dos números da própria regra
const CURTO = { arm: v => `casca: -${String(v / ESCALA).replace('.', ',')} por tiro`, cascaCai: () => 'perde a casca e corre', cascaVolta: () => 'casca volta 1 vez', divide: () => 'divide em 2', solta: v => `solta filhote a cada ${v} s`, ciclo: v => `escudo ${v[0]} s a cada ${v[1]} s`, inicio: v => `escudo no 1º${v > 1 ? ' ao ' + v + 'º' : ''} segundo`, quartos: v => `escudo ${String(v).replace('.', ',')} s a cada 1/4 de vida`, muco: v => `ao morrer, apaga torre ${v} s`, faisca: v => `apaga torre ${v} s`, pulso: v => `apaga torres a cada ${v} s`, termo: () => 'ignora o gelo', brasa: () => 'ferido, corre', febre: v => `apaga o Gelo a cada ${v} s`, oculto: () => 'invisível longe do Gelo', sombra: () => 'some 2 s a cada 5 s', teleporta: v => `teleporta a cada ${v} s`, pula: () => 'pula 1 parede', pulaFerido: () => 'ferido, pula 1 parede', cura: v => `cura vizinhos ${Math.round(v * 100)}%`, regen: v => `se cura ${Math.round(v * 100)}% por s`, elo: () => 'em grupo, meio dano', tapete: () => 'escudo do grupo', acido: v => `torre -1 estágio por ${v} s`, entope: v => `torre lenta por ${v} s`, ferrugem: () => 'tira estágio da torre', camaleao: () => 'resiste a quem mais bate', hibrido: () => 'poder sorteado', troca: v => `troca resistência a cada ${v} s` };
const poderCurto = (m, chefe) => { const f = Object.keys(CURTO).filter(k => m[k]).map(k => CURTO[k](m[k])); if (!f.length) f.push(m.vel > 1.2 ? 'rápido' : m.vid > 1.3 ? 'muita vida, lento' : chefe ? 'muita vida' : 'sem poder'); return f.join(' · '); };
function inimigo(lote, bi, hp, speed, reward, extra = {}) {
  const m = MEC[lote][bi];
  return { lote, bi, kind: bi === 2 ? 'chefe' : 'normal', hp: hp * m.vid, speed: speed * m.vel, reward, leak: bi === 2 ? 5 : 1, p: { ...m }, ...extra };
}
// táticas: cada horda sai em blocos, com respiro entre eles. "ritmo" estica ou aperta o intervalo, "pausa" é o respiro (s).
const TATICAS = ['Pelotões', 'Muralha', 'Isca', 'Sanduíche', 'Blitz'];
const taticaDe = n => G.escada ? n % 5 === 0 ? 'Guarda do chefe' : 'Um solta o outro' : n >= MUNDO_DE ? hordaDe(n).receitas.map(r => CAR.RECEITAS[r].nome).join(' + ') : n % 5 === 0 ? 'Guarda do chefe' : n < 3 ? 'Fila' : TATICAS[(n + Math.floor(n / 5)) % TATICAS.length];
function emTaticas(q, n) {
  const nome = taticaDe(n);
  const bloco = (l, ritmo, pausa = 0) => l.map((z, i) => ({ ...z, ritmo, pausa: i === l.length - 1 ? pausa : 0 }));
  const emGrupos = (l, k, ritmo, pausa) => { const r = []; for (let i = 0; i < l.length; i += k) r.push(...bloco(l.slice(i, i + k), ritmo, pausa)); return r; };
  if (nome === 'Guarda do chefe') { const chefe = q.filter(z => z.bi === 2), escolta = q.filter(z => z.bi !== 2); return [...bloco(escolta.slice(0, 3), 1, 2), ...bloco(chefe, 1, 1.5), ...bloco(escolta.slice(3), 1)]; }
  // o mais resistente para a velocidade que tem faz o papel de tanque
  const L = loteDe(n), peso = i => MEC[L][i].vid / MEC[L][i].vel, forte = peso(0) >= peso(1) ? 0 : 1;
  const tanques = q.filter(z => z.bi === forte), ligeiros = q.filter(z => z.bi !== forte), meio = Math.ceil(tanques.length / 2);
  if (nome === 'Muralha') return [...bloco(tanques, 1.1, 2.5), ...bloco(ligeiros, .7)];
  if (nome === 'Isca') return [...bloco(ligeiros, .55, 4), ...bloco(tanques, 1.1)];
  if (nome === 'Sanduíche') return [...bloco(tanques.slice(0, meio), 1.1, 1.5), ...bloco(ligeiros, .7, 1.5), ...bloco(tanques.slice(meio), 1.1)];
  if (nome === 'Blitz') return emGrupos(q, 6, .35, 2.5);
  if (nome === 'Pelotões') return emGrupos(q, 8, .8, 3);
  return bloco(q, 1.3);
}

// ================= SELEÇÃO DOS 100: um bicho novo por horda =================
const SEL = SELECAO.lista, SEL_FORCA = SELECAO.forca, SEL_POS = SELECAO.pos;
const forcaSel = n => { const m = liga(SEL_FORCA, n), duro = G.duro && G.nivel === 'dificil'; return m > 1 ? 1 + (m - 1) * (duro ? DURO_CURVA : CURVA_NIVEL[G.nivel] ?? 1) : G.nivel === 'dificil' ? m * (duro ? DURO_FIM : FIM_DIFICIL) : m; };
// "começo mais firme" do jogo (G.rijo, desde o commit 6ee5eaf). Chefe e subchefe são os mesmos e levam o reforço do jogo; a tropa é outra e leva o desta tabela, medida para dar o mesmo trabalho. Num motor sem ele, vale 1
const SEL_RIJO = SELECAO.rijo, rijoSel = (n, grande) => typeof rijo !== 'function' || !G.rijo ? 1 : grande ? rijo(n, 1) : 1 + (liga(SEL_RIJO, n) - 1) * (G.nivel !== 'dificil' ? 1 : n < 8 ? .5 : 0), rolaSel = n => typeof rola === 'function' && rola(n);
// quem vem na horda: o estreante com peso 2 (4 se for enxame) e os 3 comuns anteriores com peso 1; na do chefe, os 4 últimos por igual
function tiposDaSel(n) {
  const l = []; for (let k = n; k >= 1 && l.length < 4; k--) if (!SEL[k - 1].chefe) l.push(SEL[k - 1]);
  return l.map((e, i) => ({ e, peso: !SEL[n - 1].chefe && !i ? (e.enxame ? 4 : 2) : 1 }));
}
function bichoSel(e, hp, vel, reward, leak, vida = e.vida) {
  const z = { lote: e.lote, bi: e.bi, kind: 'normal', sel: e.n, car: e.tracos, mt: { ...e.mt }, p: { ...e.p }, hp: hp * vida, speed: vel * e.vel, reward, leak };
  for (const c of e.tracos) Object.assign(z.p, TRACO_PODER[c]);
  if (e.mundo) z.bicho = e.id; if (e.imune.includes('gelo')) z.antigelo = 1; if (e.imune.includes('magia')) z.semMagia = 1; return z;
}
// chefe e subchefe: os da Clareira vêm da tabela MEC, os dos mundos trazem o poder de CAR.REIS
function reiSel(e, hp, vel, reward, kind) {
  const z = e.mundo ? { lote: e.lote, bi: e.bi, bicho: e.id, p: { ...CAR.REIS[e.id] }, hp, speed: vel } : inimigo(e.lote, 2, hp, vel, reward);
  Object.assign(z, { kind, reward, leak: kind === 'sub' ? 2 : 5, sel: e.n }); if (kind === 'sub') { z.sub = 1; for (const k of ['solta', 'fases', 'racha', 'revive']) delete z.p[k]; } return z;
}
const reiDaVez = n => SEL[Math.ceil(n / 5) * 5 - 1];
function subSel(n, hp, vel, reward) { let b = (Math.ceil(n / 5) * 5 - 1) % 100 + 1; while (SEL[b - 1].especie || SEL[b - 1].necro) b -= 5; return reiSel(SEL[b - 1], hp, vel, reward, 'sub'); }
// reparte "total" bichos entre os tipos, na proporção dos pesos, bem misturados
function repartidos(tipos, total, faz) {
  const soma = tipos.reduce((s, t) => s + t.peso, 0), conta = tipos.map(() => 0), q = [];
  for (let i = 0; i < total; i++) { let j = 0, m = -Infinity; tipos.forEach((t, k) => { const f = (i + 1) * t.peso / soma - conta[k]; if (f > m + 1e-9) { m = f; j = k; } }); q.push(faz(tipos[j].e, i, conta[j]++)); }
  return q;
}
const vidaPos = e => e.vp ?? e.vida; // depois da 100 a vida de cada um é acertada pela dureza medida (dureza.json)
const mediaSel = (tipos, vida = e => e.vida) => tipos.reduce((s, t) => s + t.peso * vida(t.e), 0) / tipos.reduce((s, t) => s + t.peso, 0);
// a ordem: 3 estreantes puxam a fila; depois a tática da horda, com "tanque" = quem tem mais vida para a velocidade que tem
function ordemSel(q, n, tipos, chefe) {
  const nome = n > 100 ? TATICAS[n % 5] : taticaDe(n), puxa = []; if (chefe) return [...q.slice(0, 3), chefe, ...q.slice(3)];
  if (n <= 100) for (let i = 0; i < q.length && puxa.length < 3; i++) if (q[i].sel === tipos[0].e.n) puxa.push(...q.splice(i--, 1));
  const peso = t => t.e.vida / t.e.vel, tq = tipos.slice().sort((a, b) => peso(b) - peso(a)).slice(0, Math.ceil(tipos.length / 3)).map(t => t.e.n), tanques = q.filter(z => tq.includes(z.sel)), resto = q.filter(z => !tq.includes(z.sel)), meio = Math.ceil(tanques.length / 2);
  if (nome === 'Muralha') return [...puxa, ...tanques, ...resto]; if (nome === 'Isca') return [...puxa, ...resto, ...tanques];
  if (nome === 'Sanduíche') return [...puxa, ...tanques.slice(0, meio), ...resto, ...tanques.slice(meio)]; return [...puxa, ...q];
}
function filaDaSelecao(n) {
  if (n > 100) return filaPos(n);
  const w = waveInfo(n), dono = SEL[n - 1], premio = premioDe(n), tropa = dono.chefe ? 6 : w.count, tipos = tiposDaSel(n); w.hp *= bonusDinheiro() * G.pressao * nivelDe();
  const total = Math.round(qtdDe(n)), mais = total / (tropa * MULTIDAO), cada = Math.max(1, Math.round(premio / MULTIDAO)) / mais;
  const vidaTropa = forcaSel(n) * rijoSel(n) * (dono.chefe ? Math.max(tropa, w.count * ESCOLTA) / tropa : 1), base = w.hp * alivio(n) * vidaTropa / MULTIDAO / mais / mediaSel(tipos);
  const q = repartidos(tipos, total, (e, i, k) => { const z = bichoSel(e, base, w.speed, Math.floor((i + 1) * cada) - Math.floor(i * cada), +(1 / mais).toFixed(4)); if (Math.floor((k + 1) / mais) === Math.floor(k / mais)) for (const p of ATACA_TORRE) delete z.p[p]; return z; });
  let chefe = null;
  if (dono.chefe) { const L = loteDe(n), hp = w.hp * Math.min(18, 4 + n * .45) * rijoSel(n, 1) * (rolaSel(n) ? BOLA.vida : 1); chefe = dono.necro ? necro(n, L, w) : dono.especie ? chefeNovo(n, L, w, { hp: base, leak: +(1 / mais).toFixed(4) }) : Object.assign(reiSel(dono, hp, w.speed * .6, 100 + 4 * n, 'chefe'), rolaSel(n) ? { bola: 1 } : {}); }
  return ordemSel(q, n, tipos, chefe);
}
// ---------- da 101 em diante, tudo por conta: 2 fracos, 2 médios e 2 fortes por horda, em rodízio, e os 20 chefes de novo ----------
const SEL_CLASSES = ['fraco', 'medio', 'forte'].map(c => SEL.filter(e => e.classe === c));
const entre = (tab, n) => { if (n <= tab[0][0]) return tab[0].slice(1); for (let i = 1; i < tab.length; i++) if (n <= tab[i][0]) { const a = tab[i - 1], b = tab[i], t = (n - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * t); } return tab[tab.length - 1].slice(1); };
// depois da 100 só o volume cresce: cada bicho desenhado é um bando de volume(n) bichos (na 200, uns 226). A vida do bando é a da curva; o que ele custa e o que a horda limpa devolve crescem junto
const volume = n => n <= 100 ? 1 : Math.max(1, Math.round(curvaPos(n) / curvaPos(101)));
const velPos = n => Math.min(SEL_POS.velTeto, 1 + SEL_POS.velPorHorda * (n - 100)), qtdPos = () => SEL_POS.qtd;
const pessoalPos = n => { const m0 = (G.congela || bonusDinheiro()) * G.pressao; return SEL_POS.alvo * Math.pow(m0 / SEL_POS.alvo, Math.max(0, 1 - (n - 101) / SEL_POS.converge)); };
// a vida do bicho médio: tabela curta de nós [horda, vida], ligada em proporção (não em linha reta); depois do último nó sobe sempre a mesma porcentagem por horda, sem fim
const curvaPos = n => { const t = SEL_POS.tab, u = t[t.length - 1]; return n >= u[0] ? u[1] * Math.pow(SEL_POS.cresce, n - u[0]) : Math.exp(liga(t.map(([a, b]) => [a, Math.log(b)]), n)); };
const medioPos = n => curvaPos(n) * pessoalPos(n) / SEL_POS.alvo * (SEL_POS.mult || 1) * (NIVEIS[G.nivel] || 1) * (dura(n) ? duraVida(n) : 1);
function tiposPos(n) { const mix = entre(SEL_POS.mistura, n), k = n - 101; return SEL_CLASSES.flatMap((l, c) => [0, 1].map(i => ({ e: l[(2 * k + i) % l.length], peso: mix[c] / 2 }))); }
function filaPos(n) {
  const w = waveInfo(n), tipos = tiposPos(n), total = qtdPos(n), medio = medioPos(n), vel = w.speed * velPos(n), rei = n % 5 === 0 ? SEL[(n - 101) % 100] : null, fatia = !rei ? 0 : n % 10 ? .3 : .4, vt = total * medio * mediaSel(tipos, vidaPos) * (rei ? .8 : 1), ouro = ouroDoMundo(n), mais = total / SEL_POS.ataca;
  const saida = SEL_POS.saida, gap = saida / total;
  const q = repartidos(tipos, total, (e, i, k) => { const z = bichoSel(e, medio * (rei ? .8 : 1) * (1 - fatia), vel, Math.max(1, Math.round(ouro * .85 * (1 - fatia) / total)), +((e.classe === 'fraco' ? .2 : .5) * 1080 / total).toFixed(4), vidaPos(e)); if (Math.floor((k + 1) / mais) === Math.floor(k / mais)) for (const p of ATACA_TORRE) delete z.p[p]; return z; });
  let chefe = null;
  if (rei) { const hp = vt * fatia, L = loteDe(n);
    if (rei.necro) chefe = { ...necro(n, L, w), hp }; else if (rei.especie) { chefe = inimigo(0, 2, 1, w.speed * .55, 1); Object.assign(chefe, { hp: hp * (rei.especie === 'mola' ? MOLA : RAINHA).vida, especie: rei.especie, p: {}, lote: L }); if (rei.especie === 'rainha') Object.assign(chefe, { voa: 1, aereo: 1, voo: 0, levas: 0, cria: { hp: medio * .8 * (1 - fatia), leak: +(270 / total).toFixed(4), speed: w.speed } }); }
    else chefe = reiSel(rei, hp, w.speed * .55, 1, 'chefe');
    chefe.reward = Math.round(ouro * .15); chefe.final = n % 10 ? 'guardiao' : 'chefao'; }
  const pronta = ordemSel(q, n, tipos, chefe), leva = Math.ceil(pronta.length / 16); pronta.forEach((z, i) => { z.gap = i % leva === leva - 1 ? gap * .65 + saida * .35 / 16 : gap * .65; }); return pronta;
}
// fúria: a horda que se arrasta não vira empate. Passados 4 minutos, todos ganham 1% de velocidade por segundo, até o dobro
const furia = () => G.selecao && G.wave > 100 ? 1 + Math.min(1, .01 * Math.max(0, G.time - (G.inicioHorda ?? G.time) - SEL_POS.furiaEm)) : 1;
// o Ressuscitador escolhe entre os bichos da seleção que já passaram, pelo que as torres DESTE mapa têm mais dificuldade de matar
function elencoSel() {
  const nota = e => { const mt = e.mt; let bruto = 0, util = 0; for (const t of G.towers) { if (soApoia(t) || !t.dmg) continue; const d = t.dmg / t.rate; bruto += d; util += d * (t.mae ? mt.mae : mt[t.type]); } return e.vida * e.vel * bruto / (util || 1); };
  const blocos = []; for (let b = 0; b < 14; b++) { const l = SEL.slice(b * 5, b * 5 + 5).filter(e => !e.chefe).map(e => ({ e, nota: nota(e), lote: e.lote, bi: e.bi, rei: SEL[b * 5 + 4] })).sort((x, y) => y.nota - x.nota); blocos.push(l[0]); }
  return blocos.sort((x, y) => y.nota - x.nota).slice(0, 6);
}
function cuspidaSel(z, b, frente, vidaFator, sub) {
  const w = waveInfo(Math.min(G.wave, 100)), { c, r } = pontoFraco(frente), p = cc(c, r), hp = (G.wave > 100 ? medioPos(G.wave) * 2 : w.hp * bonusDinheiro() * G.pressao) * vidaFator, rei = b.rei.especie || b.rei.necro ? SEL[4] : b.rei;
  const dados = sub ? Object.assign(reiSel(rei, hp, w.speed * .8, 2, 'sub'), { eco: 1 }) : bichoSel(b.e, hp, w.speed * .8, 2, 1); dados.rastro = [[c, r]]; G.cuspidas.push({ t: G.time + .9, dados, c, r }); ev({ type: 'cuspe', x: z.x, y: z.y, x2: p.x, y2: p.y, lote: b.lote, bi: b.bi, degrau: SEL[dados.sel - 1].d });
}
// ================= fim da seleção =================

// ================= ESCADA: o bicho que morre solta o degrau de baixo =================
const ESC = SELECAO.escada, ESC_MEMO = {};
const dentroEsc = n => ESC_MEMO[n] || (ESC_MEMO[n] = (s => { const d = s ? dentroEsc(s[0]) : null; return { q: 1 + (d ? s[1] * d.q : 0), v: ESC.peso[n] + (d ? s[1] * d.v : 0) }; })(ESC.solta[n]));
const pagaEsc = v => { G.trocoEsc = (G.trocoEsc || 0) + v; const p = Math.floor(G.trocoEsc + 1e-9); G.trocoEsc -= p; return p; };
// u = vida de 1 ponto de peso; rw e lk = dinheiro e vidas de UM bicho; m = quantos ele vale (filhotes juntados com a tela cheia)
function bichoEsc(n, u, vel, rw, lk, m = 1, poder = 1) {
  const z = bichoSel(SEL[n - 1], u * ESC.peso[n] * m, vel, 0, 0, 1); z.esc = { n, u, vel, rw, lk, m, poder }; z.reward = pagaEsc(rw * m); z.leak = +(lk * m * dentroEsc(n).q).toFixed(4);
  delete z.p.divide; if (!poder) for (const p of ATACA_TORRE) delete z.p[p]; return z;
}
function abreEsc(z) {
  const d = z.esc, s = ESC.solta[d.n]; if (!s) return; G.abriu = (G.abriu || 0) + 1;
  const cabe = Math.max(1, Math.min(s[1], ESC.cheio - G.zombies.length)), m = d.m * s[1] / cabe;
  for (let i = 0; i < cabe; i++) { const f = bichoEsc(s[0], d.u, d.vel, d.rw, d.lk, m, i ? 0 : d.poder); f.speed *= 1 + (i - (cabe - 1) / 2) * .05; f.rastro = z.rastro; if (z.furado) f.furado = 1; G.nasceu = (G.nasceu || 0) + 1; G.zombies.push(nasce(f, { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); }
}
// o chefe abre em dois do último forte que estreou antes dele, com o que cada um tem dentro. Cada chefe solta sempre os mesmos, também depois da 100
function abreChefe(z) {
  const c = z.cheio; if (!c || z.aereo) return; const v = dentroEsc(c.n).v * ESC.chefeSolta, vale = ESC.vale * volume(G.wave);
  for (let i = 0; i < ESC.chefeSolta; i++) { const f = bichoEsc(c.n, c.vida / v, c.vel, 0, vale, 1, 1); f.speed *= 1 + (i - .5) * .08; f.rastro = z.rastro; G.nasceu = (G.nasceu || 0) + 1; G.zombies.push(nasce(f, { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); }
}
const fatorEsc = n => liga(ESC.k, n);
const ultimoForte = n => { if (ESC.doChefe) return ESC.doChefe[n]; let m = 1; for (const e of SEL) if (e.classe === 'forte' && e.n < n) m = e.n; return m; };
// reparte: a parte de cada tipo é em BICHOS (ele mais os de dentro), então a horda tem os mesmos bichos de antes, só que guardados
function maesEsc(tipos, total, vida, vel, ouro, lk, tempo, ataca) {
  const soma = tipos.reduce((s, t) => s + t.peso, 0), maes = tipos.map(t => ({ e: t.e, peso: total * t.peso / soma / dentroEsc(t.e.n).q })), n = Math.max(1, Math.round(maes.reduce((s, t) => s + t.peso, 0))), quem = repartidos(maes, n, e => e.n), pts = quem.reduce((s, k) => s + dentroEsc(k).v, 0), qs = quem.reduce((s, k) => s + dentroEsc(k).q, 0);
  const u = vida * ESC.mult / pts, passo = Math.max(1, Math.round(n / Math.max(1, ataca))); const q = quem.map((k, i) => { const z = bichoEsc(k, u, vel, ouro / qs, lk, 1, i % passo ? 0 : 1); z.gap = tempo * ESC.porta / n; return z; }); return q;
}
function filaEscada(n) {
  if (n > 100) return filaEscPos(n);
  const w = waveInfo(n), dono = SEL[n - 1], tropa = dono.chefe ? 6 : w.count, tipos = tiposDaSel(n), total = Math.round(qtdDe(n)); w.hp *= bonusDinheiro() * G.pressao * nivelDe();
  const vida = tropa * w.hp * alivio(n) * forcaSel(n) * rijoSel(n) * fatorEsc(n) * (dono.chefe ? Math.max(tropa, w.count * ESCOLTA) / tropa : 1), q = maesEsc(tipos, total, vida, w.speed, Math.max(1, Math.round(premioDe(n) / MULTIDAO)) * MULTIDAO * tropa, ESC.vale, total * w.interval, tropa * MULTIDAO);
  let chefe = null;
  if (dono.chefe) { const L = loteDe(n), hp = w.hp * Math.min(18, 4 + n * .45) * rijoSel(n, 1) * (rolaSel(n) ? BOLA.vida : 1); chefe = dono.necro ? necro(n, L, w) : dono.especie ? chefeNovo(n, L, w, { hp: vida / total, leak: 1 }) : Object.assign(reiSel(dono, hp, w.speed * .6, 100 + 4 * n, 'chefe'), rolaSel(n) ? { bola: 1 } : {}); if (!dono.necro && !dono.especie) { chefe.sel = n; chefe.cheio = { n: ultimoForte(n), vida: chefe.hp * ESC.chefeDentro, vel: w.speed }; chefe.hp *= 1 - ESC.chefeDentro; if (n === 100) comCornucopia(chefe); } }
  if (chefe) chefe.sel = n; return chefe ? [...q.slice(0, 2), chefe, ...q.slice(2)] : q;
}
function filaEscPos(n) {
  const w = waveInfo(n), tipos = tiposPos(n), total = qtdPos(n), medio = medioPos(n), vel = w.speed * velPos(n), rei = n % 5 === 0 ? SEL[(n - 101) % 100] : null, fatia = !rei ? 0 : n % 10 ? .3 : .4, vt = total * medio * fatorEsc(n) * mediaSel(tipos, vidaPos) * (rei ? .8 : 1), ouro = ouroDoMundo(n) * daTropa(n);
  const q = maesEsc(tipos, total, vt * (1 - fatia), vel, ouro * (rei ? .85 : 1), ESC.vale * volume(n), SEL_POS.saida, SEL_POS.ataca); let chefe = null;
  if (rei) { const hp = vt * fatia, L = loteDe(n); if (rei.necro) chefe = { ...necro(n, L, w), hp }; else if (rei.especie) { chefe = inimigo(0, 2, 1, w.speed * .55, 1); Object.assign(chefe, { hp: hp * (rei.especie === 'mola' ? MOLA : RAINHA).vida, especie: rei.especie, p: {}, lote: L }); if (rei.especie === 'rainha') Object.assign(chefe, { voa: 1, aereo: 1, voo: 0, levas: 0, cria: { hp: medio * .8 * (1 - fatia), leak: 1, speed: w.speed } }); }
    else { chefe = reiSel(rei, hp, w.speed * .55, 1, 'chefe'); chefe.cheio = { n: ultimoForte(rei.n), vida: chefe.hp * ESC.chefeDentro, vel }; chefe.hp *= 1 - ESC.chefeDentro; if (rei.n === 100) comCornucopia(chefe); }
    chefe.reward = Math.round(ouro * .15); chefe.final = n % 10 ? 'guardiao' : 'chefao'; chefe.sel = rei.n; }
  return chefe ? [...q.slice(0, 2), chefe, ...q.slice(2)] : q;
}
// Vidas de volta, do jeito mais simples: horda sem ninguém passar devolve ESC.limpa, e cada Suporte apoiando 3 torres ou mais devolve 1. Sem teto; depois da 100 as duas crescem com o volume
function ganhaVidas() {
  apoia(); const uteis = G.towers.filter(t => soApoia(t) && t.off <= G.time && t.cobre >= ESC.cura.apoia).length, v = ((G.vazou ? 0 : ESC.limpa) + Math.min(ESC.cura.teto, uteis * ESC.cura.cada)) * volume(G.wave);
  if (v > 0) { G.lives = +(G.lives + v).toFixed(4); G.curou = (G.curou || 0) + v; say('sistema', `+${GRANA(v)} ♥ ${G.vazou ? 'das Suportes' : 'horda sem ninguém passar'}`); }
}
// PACIENTE ZERO: anda pelo labirinto e a cornucópia solta 4 pequenos a cada 5 s no meio do mapa, 10 vezes. A vida dos 40 sai da dele (CORNU.parte), então a horda não fica mais dura
const CORNU = { cada: 5, leva: 4, vezes: 10, parte: .2, de: .1, ate: .85 };
function cornucopia(z) {
  const k = z.cornu, caminho = pathCells(), passos = Math.max(1, caminho.length - 1), andou = 1 - G.D[z.tr][z.tc] / passos; if (k.n >= CORNU.vezes || andou < CORNU.de || andou > CORNU.ate || G.time < (k.em || 0)) return;
  k.em = G.time + CORNU.cada; const e = SEL_CLASSES[0][k.n % SEL_CLASSES[0].length], meio = Math.max(passos * .4, Math.min(passos * .6, passos * andou + 3)); G.cuspidas = G.cuspidas || [];
  for (let i = 0; i < CORNU.leva; i++) {
    const [c, r] = caminho[Math.min(passos - 2, Math.round(Math.max(meio, passos * andou) + i * 1.5))], p = cc(c, r), dados = bichoEsc(e.n, k.vida / ESC.peso[e.n], waveInfo(100).speed, 0, ESC.vale * volume(G.wave), 1, 0); dados.rastro = [[c, r]];
    G.cuspidas.push({ t: G.time + .9 + i * .15, dados, c, r }); ev({ type: 'cuspe', x: z.x, y: z.y, x2: p.x, y2: p.y, lote: e.lote, bi: e.bi, degrau: e.d });
  }
  k.n++;
}
const comCornucopia = chefe => { chefe.cornu = { n: 0, vida: chefe.hp * CORNU.parte / (CORNU.vezes * CORNU.leva) }; chefe.hp *= 1 - CORNU.parte; return chefe; };
// ================= fim da escada =================

const buildQueue = n => G.escada ? filaEscada(n) : G.selecao ? filaDaSelecao(n) : n >= MUNDO_DE ? filaDoMundo(n) : ritmos(emTaticas(filaBase(n), n), n);
// SUBCHEFE: a cada 3 hordas sem chefão, um chefe em miniatura do lote. Quem o derruba dá aula às torres vizinhas.
function subchefe(n) {
  if (G.selecao) { const w = waveInfo(n); return n > 100 ? subSel(n, qtdPos(n) * medioPos(n) * mediaSel(tiposPos(n), vidaPos) * .15, w.speed * .7 * velPos(n), premioDo('sub', n, premioDe(n) * 8)) : subSel(n, w.hp * bonusDinheiro() * G.pressao * nivelDe() * SUB_VIDA * rijoSel(n, 1), w.speed * .7, premioDe(n) * 8); }
  const w = waveInfo(n), s = inimigo(loteDe(n), 2, w.hp * bonusDinheiro() * G.pressao * nivelDe() * SUB_VIDA * rijo(n, 1), w.speed * .7, premioDo('sub', n, premioDe(n) * 8), { sub: 1 });
  delete s.p.solta; delete s.p.fases; delete s.p.racha; s.kind = 'sub'; s.leak = 2; if (n >= MUNDO_DE) s.bicho = CAR.deQuem(s.lote, 2); return s;
}
function aula(z) {
  let n = 0;
  for (const t of G.towers) {
    if (dist2d(t.x - z.x, t.y - z.y) > 130) continue;
    const up = TOWERS[t.type].up, u = subida(t); n++;
    if (u) { const passo = u.xp - (t.lvl ? up[t.lvl - 1].xp : 0); t.xp = Math.min(u.xp, t.xp + passo / 2); }
    if (!u || u.onda > G.wave) { t.maestria = (t.maestria || 0) + 1; calcula(t); }
  }
  ev({ type: 'aula', x: z.x, y: z.y, r: 130, n }); say('sistema', `subchefe abatido! ${n} torres por perto ganharam experiência`);
}
// O RESSUSCITADOR: traz de volta bichos de qualquer lote já visto, escolhendo os que as torres do mapa têm mais dificuldade de matar
function necro(n, L, w) {
  return { lote: L, bi: 2, kind: 'chefe', necro: 1, p: {}, hp: w.hp * NECRO_VIDA, speed: w.speed * .45, reward: 100 + 4 * n, leak: 5 };
}
function notaContra(L, bi) { // quanto maior, pior para nós
  const m = MEC[L][bi]; let bruto = 0, util = 0, gelo = 0;
  for (const t of G.towers) {
    if (soApoia(t) || !t.dmg) continue;
    const dps = t.dmg / t.rate; bruto += dps; if (t.slow) gelo += dps;
    util += (m.arm ? Math.max(t.fator * CASCA, t.dmg - t.fator * CASCA * m.arm * (1 - (t.perfura || 0))) : t.dmg) / t.rate;
  }
  let nota = m.vid * m.vel * bruto / (util || 1);
  if (m.termo) nota *= 1 + .8 * gelo / (bruto || 1);
  if (m.ciclo) nota *= m.ciclo[1] / (m.ciclo[1] - m.ciclo[0]);
  if (m.sombra) nota *= 1.6; if (m.oculto) nota *= 1.8; if (m.pula || m.pulaFerido) nota *= 1.6; if (m.divide) nota *= 1.7; if (m.elo) nota *= 1.6;
  if (m.camaleao || m.troca) nota *= 1.5; if (m.cura || m.regen) nota *= 1.4;
  if (m.muco || m.faisca || m.acido || m.entope || m.ferrugem || m.pulso) nota *= 1.25;
  return nota;
}
function elenco() { // o pior bicho de cada lote já visto; ficam os 6 piores
  const todos = [];
  for (let L = 0; L <= loteDe(HORDA_NECRO); L++) todos.push([0, 1].map(bi => ({ lote: L, bi, nota: notaContra(L, bi) })).sort((a, b) => b.nota - a.nota)[0]);
  return todos.sort((a, b) => b.nota - a.nota).slice(0, 6);
}
function pontoFraco(frente) { // ele lê o mapa: mira o trecho do caminho com menos torre atirando
  const rota = pathCells(), de = Math.floor(rota.length * (frente ? .4 : .05)), ate = Math.floor(rota.length * (frente ? .7 : .35));
  const faixa = rota.slice(de, ate).map(([c, r]) => {
    const p = cc(c, r); let f = 0;
    for (const t of G.towers) if (t.dmg && !soApoia(t) && dist2d(p.x - t.x, p.y - t.y) <= t.range) f += t.dmg / t.rate;
    return { c, r, f };
  }).sort((a, b) => a.f - b.f).slice(0, 6);
  return faixa[Math.floor(Math.random() * faixa.length)];
}
function cuspir(z, b, frente, vidaFator, sub) {
  if (G.selecao) return cuspidaSel(z, b, frente, vidaFator, sub);
  const w = waveInfo(G.wave), { c, r } = pontoFraco(frente), p = cc(c, r), bi = sub ? 2 : b.bi;
  const dados = inimigo(b.lote, bi, w.hp * bonusDinheiro() * G.pressao * vidaFator, w.speed * .8, 2, { rastro: [[c, r]] });
  if (sub) { delete dados.p.solta; delete dados.p.teleporta; Object.assign(dados, { kind: 'sub', sub: 1, eco: 1, leak: 2 }); }
  G.cuspidas.push({ t: G.time + .9, dados, c, r });
  ev({ type: 'cuspe', x: z.x, y: z.y, x2: p.x, y2: p.y, lote: b.lote, bi });
}
function ressuscita(z) {
  if (!z.elenco) { z.elenco = G.selecao ? elencoSel() : elenco(); z.cuspiu = 0; G.cuspidas = G.cuspidas || []; say('sistema', `o Ressuscitador olhou o mapa e escolheu: ${z.elenco.map(b => b.e ? b.e.nome : criatura(b.lote, b.bi)[0]).join(', ')}`); }
  if (Math.floor(z.idade / NECRO_RITMO) !== Math.floor((z.idade - DT) / NECRO_RITMO) && z.cuspiu < NECRO_MAX) { cuspir(z, z.elenco[z.cuspiu % z.elenco.length], z.cuspiu % 2 === 0, NECRO_FILHO); z.cuspiu++; }
  if (!z.louco && z.hp < z.maxhp * .3) {
    z.louco = 1; z.speed *= 1.35; say('sistema', 'O RESSUSCITADOR ENLOUQUECEU! Vem subchefe por todo lado');
    for (let i = 0; i < 5; i++) cuspir(z, z.elenco[i % z.elenco.length], i % 2 === 0, SUB_VIDA * .5, true);
  }
}
// três passos em toda horda, de 5 em 5: um veloz (corre 40% mais, aguenta 40% menos) e um pesado (25% mais lento, 30% mais vida)
const PASSO_BICHO = { veloz: { speed: 1.4, hp: .6 }, pesado: { speed: .75, hp: 1.3 } };
function ritmos(q, n) {
  let i = 0;
  for (const z of q) { if (z.kind === 'chefe') continue; const k = i++ % 5, passo = k === 1 ? 'veloz' : k === 3 ? 'pesado' : null; if (passo) { z.passo = passo; z.speed *= PASSO_BICHO[passo].speed; z.hp *= PASSO_BICHO[passo].hp; } }
  return provaDeMagia(antigelo(q, n), n);
}
// em toda horda depois que o Mago aparece, um em cada MAGIA_CADA é à prova de magia: o Mago não fere, não suga, não enfraquece nem enfeitiça
const MAGIA_DE = 10, MAGIA_CADA = 4;
function provaDeMagia(q, n) {
  if (n < MAGIA_DE) return q;
  let i = 0; for (const z of q) if (z.kind !== 'chefe' && i++ % MAGIA_CADA === 2) z.semMagia = 1;
  return q;
}
// a partir desta horda vêm velozes imunes a gelo e o Purificador, o anti-buff
const ANTI_DE = 63, PURIFICA_CICLO = 8, PURIFICA_DURA = 3, PURIFICA_RAIO = 95;
function antigelo(q, n) { // a previsão olha a horda pedida, não a atual
  if (n < ANTI_DE) return q;
  let i = 0; const raro = Math.round(27 * multidao(n));
  for (const z of q) {
    if (z.kind === 'chefe') continue;
    i++;
    if (i % raro === 9) { z.purifica = 1; z.antigelo = 1; z.speed *= 1.35; z.hp *= 1.1; }
    else if (i % 6 === 2) { z.antigelo = 1; z.speed *= 1.45; z.hp *= .7; }
  }
  return q;
}
// o pulso do Purificador: por 3 s, quem está perto perde o gelo, os cristais e não pode ser empurrado
function purifica() {
  for (const p of G.zombies) {
    if (!p.purifica || p.morto) continue;
    p.limpando = p.idade % PURIFICA_CICLO < PURIFICA_DURA;
    if (!p.limpando) continue;
    for (const z of G.zombies) if (dist2d(z.x - p.x, z.y - p.y) <= PURIFICA_RAIO) { z.limpo = G.time + .15; z.slowF = 1; z.slowLeft = 0; if (z.cristais) z.cristais.clear(); }
  }
}
const semGelo = z => z.antigelo || z.limpo > G.time;
// a saída da horda é esticada (até 1,6x) para ter bicho do começo ao fim do labirinto: mira 70% do tempo de atravessar, de 25 a 70 s
function folgaDe(q) {
  const w = waveInfo(G.wave), atravessa = Math.max(0, pathCells().length - 1) * CS / w.speed, sai = q.reduce((s, z) => s + w.interval * (z.ritmo || 1) + (z.pausa || 0), 0);
  return Math.max(1, Math.min(1.6, Math.min(70, Math.max(25, atravessa * .7)) / sai));
}
// a horda sai em levas com pausa, durante o tempo que o bicho mais lento leva para atravessar: sempre tem bicho no mapa
function espalha(q) {
  const w = waveInfo(G.wave), cam = Math.max(1, pathCells().length - 1) * CS;
  const lento = cam / Math.min(w.speed, ...q.map(z => z.speed)), comum = cam / w.speed;
  const total = nova() ? saidaDe(G.wave) : Math.max(40, Math.min(110, Math.max(lento - comum * .5, comum * .9)));
  const levas = Math.max(5, Math.min(nova() ? 16 : 12, Math.round(total / 9))), por = Math.max(1, Math.ceil(q.length / levas));
  const junto = Math.min(.35, total / levas * (nova() ? .65 : .4) / por), pausa = Math.max(.5, total / levas - junto * por);
  q.forEach((z, i) => { z.gap = i % por === por - 1 ? junto + pausa : junto; });
}
// sobrou 1 ou 2 e não vem mais ninguém: o tempo corre mais rápido (não muda o equilíbrio); perto da saída volta ao normal
function finalzinho() {
  if (G.phase !== 'running' || G.humano || G.queue.length || !G.zombies.length || G.zombies.length > 2 || G.zombies.some(z => z.bonus) || (G.cuspidas && G.cuspidas.length)) return false;
  const cam = Math.max(1, pathCells().length - 1) * CS;
  return !G.zombies.some(z => z.especie) && G.zombies.every(z => z.voa || restoAte(z) > cam * .3);
}
// voador: é a isca. Muita vida, voa por cima do bando veloz e quem o tem no alcance larga tudo para atirar nele.
// Abatido dá 1 carga do booster que carrega. Um a cada 5 hordas (8, 13, 18...). O dourado e o agoureiro não são isca.
// O Reorganizar só vem de vez em quando (18, 38, 58...) e só para quem está sem nenhum.
const ehIsca = z => !!z.voa && !z.bonus && !z.agouro && !z.aereo;
const noMorro = t => !!FORMA && TABULEIROS.alto(FORMA.id, t.c, t.r);
const alcanceDe = t => t.range * (1 + (t.ap ? t.ap.alc : 0) + (noMorro(t) ? TABULEIROS.MORRO : 0));
// nada que a torre faz passa do alcance dela: explosão, estilhaço, pulo de bicho em bicho, chão quente, tornado, maldição e especiais.
// Só o booster, que é do jogador, vale no mapa todo
const dentro = (t, z) => dist2d(z.x - t.x, z.y - t.y) <= alcanceDe(t);
// a vida dele acompanha o poder das torres: o maior entre o dano de quem anda o caminho junto com o bando e o de quem cruza o mapa reto
// (nunca menos do que já aguentava). Defesa que se mantém ainda derruba antes do fim; Gelo (segura) e Turbo (dobra os tiros) adiantam
const ISCA_VIDA = [.55, .8], ISCA_RETO = [.75, 1.05], ISCA_PISO = 10, BANDO_PARTE = .15, BANDO_MIN = 6, BANDO_MAX = 18, BANDO_GAP = .08;
function danoNoCaminho(velocidade) {
  const rota = pathCells(); let total = 0;
  for (const t of G.towers) {
    if (soApoia(t) || !t.dmg) continue;
    const alc = alcanceDe(t); let dentro = 0;
    for (const [c, r] of rota) if (dist2d(c * CS + CS / 2 - t.x, r * CS + CS / 2 - t.y) <= alc) dentro++;
    total += t.dmg / t.rate * (1 + (t.ap ? t.ap.vel : 0)) * (1 + (t.ap ? t.ap.dano : 0)) * dentro * CS / velocidade;
  }
  return total;
}
// os mais velozes da horda saem juntos, logo atrás da isca: é o bando que ela cobre
function cobertura(q) {
  const isca = q.find(ehIsca); if (!isca) return;
  const soltos = q.filter(z => !z.voa && z.kind === 'normal'), n = Math.min(soltos.length, Math.max(BANDO_MIN, Math.min(BANDO_MAX, Math.round(soltos.length * BANDO_PARTE))));
  const bando = soltos.slice().sort((a, b) => b.speed - a.speed).slice(0, n), dele = new Set(bando), resto = [];
  for (const z of q) {
    if (z === isca) continue;
    if (!dele.has(z)) resto.push(z);
    else if (z.gap > .5 && resto.length) resto[resto.length - 1].gap = (resto[resto.length - 1].gap || 0) + z.gap - BANDO_GAP; // a pausa entre levas fica
  }
  const junto = bando.reduce((v, z) => v + z.speed, 0) / (n || 1); // mesmo passo (a média, ninguém ganha velocidade no total): espalhado, metade ficava fora da cobertura
  for (const z of bando) { z.coberto = 1; z.hp /= rijo(G.wave); z.gap = BANDO_GAP; z.speed = junto; }
  if (n) bando[n - 1].gap = 1.5;
  apoia();
  const sorte = ([a, b]) => a + Math.random() * (b - a);
  isca.hp = Math.max(waveInfo(G.wave).hp * ISCA_PISO, n ? danoNoCaminho(junto) * sorte(ISCA_VIDA) : 0, danoNoVoo(isca.speed) * sorte(ISCA_RETO));
  isca.gap = .4;
  resto.splice(Math.floor(resto.length * .35), 0, isca, ...bando);
  q.length = 0; for (const z of resto) q.push(z);
}
// a isca paira por cima do meio do bando. Bando morto, adota o próximo: o bicho mais adiantado e quem anda perto dele. Só sai quando não há mais ninguém na horda
const ADOTA_PERTO = 5 * CS, anda = o => !o.morto && (!o.voa || !!o.aereo);
function rumoDaIsca(z) {
  let vivos = G.zombies.filter(o => o.coberto && anda(o)).sort((a, b) => restoAte(a) - restoAte(b));
  if (!vivos.length && !G.queue.some(o => o.coberto)) {
    const fila = G.zombies.filter(anda).map(o => [o, restoAte(o)]).sort((a, b) => a[1] - b[1]);
    vivos = fila.filter(x => x[1] - fila[0][1] <= ADOTA_PERTO).slice(0, BANDO_MAX).map(x => x[0]); for (const o of vivos) o.coberto = 1;
    if (!fila.length && G.queue.some(anda)) return { x: z.x, y: z.y, vel: 0 };
  }
  const meio = vivos[vivos.length >> 1];
  if (meio) return { x: meio.x, y: meio.y, vel: Math.max(z.speed, meio.speed * 1.2) };
  if (G.queue.some(o => o.coberto)) return { x: z.x, y: z.y, vel: 0 };
  return { ...cc(EXIT[0], EXIT[1]), vel: z.speed, sai: true };
}
function danoNoVoo(velocidade) {
  const a = cc(SPAWN[0], SPAWN[1]), b = cc(EXIT[0], EXIT[1]), tempo = dist2d(b.x - a.x, b.y - a.y) / velocidade;
  let total = 0;
  for (const t of G.towers) {
    if (soApoia(t) || !t.dmg) continue;
    const alc = t.range * (1 + (t.ap ? t.ap.alc : 0)); let dentro = 0;
    for (let i = 0; i < 40; i++) if (dist2d(a.x + (b.x - a.x) * (i + .5) / 40 - t.x, a.y + (b.y - a.y) * (i + .5) / 40 - t.y) <= alc) dentro++;
    total += t.dmg / t.rate * (1 + (t.ap ? t.ap.vel : 0)) * tempo * dentro / 40;
  }
  return total;
}
const premioVoador = n => {
  if (n % 5 === 3 && Math.floor(n / 5) % 4 === 3 && !G.boost.cargas.magia) return 'magia';
  const livres = ['gelo', 'turbo', 'bomba', 'quarentena', 'vitamina'].filter(id => n >= BOOSTERS[id].unlock), comVaga = livres.filter(id => G.boost.cargas[id] < tetoDe(id)), de = comVaga.length ? comVaga : livres;
  return de[(Math.floor(n / 5) * 3 + n % 5) % de.length];
};
function voador(n) {
  const w = waveInfo(n);
  return { lote: loteDe(n), bi: 0, kind: 'voador', voa: 1, premio: premioVoador(n), p: {}, hp: w.hp * ISCA_PISO, speed: w.speed * .8, reward: premioDo('voador', n, premioDe(n) * 3), leak: 0 }; // a vida de verdade sai em cobertura()
}
// PASSARINHO DOURADO: mais raro e bem mais duro que o voador comum. Entra, dá 2 voltas e meia sobre o mapa e foge pela saída.
// Derrubado: 90% de chance de buster triplo (3 unidades sorteadas), senão 1. Comum: hordas terminadas em 1, 3, 4, 6, 8 e 9; dourado: 2 e 7.
const VOADOR_NAS = [1, 3, 4], DOURADO_DE = 12, DOURADO_ENTRA = 3, DOURADO_VOLTAS = 26, DOURADO_SAI = 2, DOURADO_T = DOURADO_ENTRA + DOURADO_VOLTAS + DOURADO_SAI;
const DOURADO_VIDA = [.9, 1.4], DOURADO_TRIPLO = .9;
function rotaDourado(s) {
  const cx = COLS * CS / 2, cy = ROWS * CS / 2, a = cc(SPAWN[0], SPAWN[1]), b = cc(EXIT[0], EXIT[1]);
  const rx = 280 * (area.c1 - area.c0 + 1) / COLS, ry = 160 * (area.r1 - area.r0 + 1) / ROWS, orbita = f => ({ x: cx - rx * Math.cos(f * 5 * Math.PI), y: cy - ry * Math.sin(f * 5 * Math.PI) }); // começa à esquerda, termina à direita
  const reta = (p, q, f) => ({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f });
  if (s < DOURADO_ENTRA) return reta(a, orbita(0), s / DOURADO_ENTRA);
  if (s < DOURADO_ENTRA + DOURADO_VOLTAS) return orbita((s - DOURADO_ENTRA) / DOURADO_VOLTAS);
  return reta(orbita(1), b, Math.min(1, (s - DOURADO_ENTRA - DOURADO_VOLTAS) / DOURADO_SAI));
}
// quanto dano as torres dão nele ao longo do voo inteiro (as torres no alcance atiram nele além dos bichos do chão)
function danoDourado() {
  let total = 0; const pts = Array.from({ length: 120 }, (_, i) => rotaDourado(DOURADO_T * (i + .5) / 120));
  apoia();
  for (const t of G.towers) {
    if (soApoia(t) || !t.dmg) continue;
    const alc = t.range * (1 + (t.ap ? t.ap.alc : 0)); let dentro = 0;
    for (const p of pts) if (dist2d(p.x - t.x, p.y - t.y) <= alc) dentro++;
    total += t.dmg / t.rate * (1 + (t.ap ? t.ap.vel : 0)) * DOURADO_T * dentro / 120;
  }
  return total;
}
function dourado(n) {
  const w = waveInfo(n);
  return { lote: loteDe(n), bi: 0, kind: 'voador', voa: 1, bonus: 1, voo: 0, p: {}, hp: Math.max(w.hp * .4, danoDourado() * (DOURADO_VIDA[0] + Math.random() * (DOURADO_VIDA[1] - DOURADO_VIDA[0]))), speed: w.speed * .8, reward: premioDo('dourado', n, premioDe(n) * 10), leak: 0 };
}
function premiaDourado(z) {
  const triplo = Math.random() < DOURADO_TRIPLO, nomes = [];
  for (let i = 0; i < (triplo ? 3 : 1); i++) {
    const vaga = ['gelo', 'turbo', 'bomba', 'quarentena', 'vitamina', 'magia'].filter(id => G.wave >= BOOSTERS[id].unlock && G.boost.cargas[id] < tetoDe(id));
    if (!vaga.length) break;
    const id = vaga[Math.floor(Math.random() * vaga.length)]; G.boost.cargas[id]++; nomes.push(BOOSTERS[id].nome);
  }
  ev({ type: 'premio3', x: z.x, y: z.y, triplo, nomes });
  say('sistema', nomes.length ? `PASSARINHO DOURADO abatido! ${triplo ? 'Buster triplo' : 'Veio um buster só'}: +${nomes.join(', +')}` : 'PASSARINHO DOURADO abatido, mas o estoque de boosters já está cheio');
}
// quem ataca torre não se multiplica: 1 em cada tantos leva o poder, senão todas ficariam desligadas o tempo todo
const ATACA_TORRE = ['muco', 'faisca', 'acido', 'entope'];
function filaBase(n) {
  const w = waveInfo(n), q = [], L = loteDe(n), k = (n - 1) % 5, premio = premioDe(n), tropa = k === 4 ? 6 : w.count; w.hp *= bonusDinheiro() * G.pressao * nivelDe();
  // curva 2: o chefão também vem com a multidão inteira; vida somada (vidaTropa), ouro e estrago não mudam por ter mais bicho
  const mais = nova() ? qtdDe(n) / (tropa * MULTIDAO) : multidao(n), cada = Math.max(1, Math.round(premio / MULTIDAO)) / mais;
  const vidaTropa = !nova() ? 1 : forca(n) * (k === 4 ? Math.max(tropa, w.count * ESCOLTA) / tropa : 1);
  const comum = i => { const z = inimigo(L, k === 4 ? i % 2 : (k < 2 ? i % 3 === 1 : i % 2 === 1) ? 1 : 0, w.hp * alivio(n) * vidaTropa * rijo(n) / MULTIDAO / mais, w.speed, Math.floor((i + 1) * cada) - Math.floor(i * cada), { leak: +(1 / mais).toFixed(nova() ? 4 : 2) }); if (Math.floor((i + 1) / mais) === Math.floor(i / mais)) for (const p of ATACA_TORRE) delete z.p[p]; return z; };
  if (k === 4) q.push(n === HORDA_NECRO ? necro(n, L, w) : chefeDaVez(n) ? chefeNovo(n, L, w, comum(0)) : inimigo(L, 2, w.hp * Math.min(18, 4 + n * .45) * rijo(n, 1) * (rola(n) ? BOLA.vida : 1), w.speed * .6, 100 + 4 * n, rola(n) ? { bola: 1 } : {})); // chefe com escolta
  for (let i = 0, t = Math.round(tropa * MULTIDAO * mais); i < t; i++) q.push(comum(i));
  return q;
}
// híbrido nasce com um poder de um lote anterior, escolhido pela ordem de nascimento
const HERDADOS = [{ arm: 4 }, { divide: 1 }, { ciclo: [2, 6] }, { muco: 2 }, { termo: 1 }, { sombra: 1 }, { pula: 1 }, { cura: .04 }, { elo: 1 }, { acido: 4 }];
function nasce(dados, pos) {
  const p = { ...dados.p }, herda = p.hibrido && !dados.herdado ? HERDADOS[G.nextId % HERDADOS.length] : null; if (herda) Object.assign(p, herda);
  if (dados.especie === 'mola') dados = { ...dados, mola: molaNova({ maxhp: dados.maxhp || dados.hp }, dados.mola) };
  if (dados.bola) dados = { ...dados, bola: bolaNova(dados.bola) };
  return { ...dados, p, rastro: dados.rastro ? dados.rastro.slice() : [[SPAWN[0], SPAWN[1]]], herdado: herda ? Object.keys(herda) : dados.herdado || null, semCura: 0, dissolvido: false, visto: false, id: G.nextId++, maxhp: dados.maxhp || dados.hp, x: pos.x, y: pos.y, tc: pos.tc, tr: pos.tr, slowF: 1, slowLeft: 0, idade: 0, campo: dados.campo || 0, maldito: 0, sugado: 0, pctEm: 0, amaldicoado: false, imune: false, imuneAte: p.inicio || 0, invis: false, res: null, tocou: [], por: {} };
}
// ---------- desfazer: os 10 últimos movimentos de quem joga, até a próxima horda ----------
// parado, a partida volta inteira como estava; com a horda andando, só dá para tirar a torre que acabou de colocar
const passos = [], MUDA = ['place', 'sell', 'merge', 'upgrade', 'treina', 'spec', 'mae', 'troca', 'caminho', 'grauTodas', 'caminhoTodas', 'tudo', 'fundirTodas', 'tempera', 'melhora', 'libera', 'reconstroi'];
function act(a) {
  if (a.type === 'desfazer') return desfaz(a);
  const deQuemJoga = (a.who || 'claude') !== 'claude' && MUDA.includes(a.type), antes = deQuemJoga && (G.phase === 'idle' || a.type === 'place') ? { tipo: a.type, onda: G.wave, foto: G.phase === 'idle' ? foto() : null, dinheiro: G.money, levar: G.levar, pedra: a.type === 'place' && G.velhas.find(([c, r]) => c === a.col && r === a.row) } : null; // com a horda andando, só colocar torre tem volta
  const res = executa(a);
  if (res.ok && ['place', 'upgrade', 'treina', 'spec', 'sell', 'merge', 'mae', 'troca', 'caminho', 'grauTodas', 'caminhoTodas', 'tudo', 'fundirTodas', 'oferenda', 'nivel', 'reset', 'advance', 'mao', 'tempera', 'melhora', 'libera', 'brava', 'duplas', 'mapa', 'crescer', 'comeca', 'reconstroi', 'boost'].includes(a.type) && G.phase === 'idle') salvar();
  if (res.ok) {
    if (antes) { antes.id = res.id; antes.custo = antes.dinheiro - G.money; if (!antes.foto) antes.gasto = G.towers.find(t => t.id === res.id).spent; passos.push(antes); if (passos.length > 10) passos.shift(); }
    else if (MUDA.includes(a.type) && !deQuemJoga || a.type === 'boost' && a.id === 'magia' || ['start_wave', 'reset', 'comeca', 'voltar', 'bloco', 'espaco', 'apagaEspaco', 'revive', 'mao'].includes(a.type)) passos.length = 0; // o robô mexeu ou a partida virou outra
  }
  return res;
}
// voltar a um ponto em que a torre pronta ainda estava na mão devolve o prêmio, só se foi essa mesma partida que o gastou: outra partida não o ganha de novo
function devolvePronta(texto) {
  const d = JSON.parse(texto), { levar, linha } = d.G || d, usada = campanha.usada || {}; if (!levar || campanha.premio[levar] || (usada[levar] || 0) !== (linha || 0)) return;
  campanha.premio[levar] = 1; delete usada[levar]; gravaCampanha();
}
function desfaz(a) {
  if ((a.who || 'claude') === 'claude') return { ok: false, error: 'desfazer é de quem joga' };
  while (passos.length && G.phase !== 'idle' && !passos.at(-1).foto && !G.towers.some(t => t.id === passos.at(-1).id)) passos.pop(); // essa torre já foi vendida ou absorvida
  const p = passos.at(-1); if (!p || p.onda !== G.wave || G.over) return { ok: false, error: 'nada para desfazer' };
  if (G.phase === 'idle' && p.foto) {
    const { seq, nextId, tick, time, speed, humano, auto, recorde, log, events, brava, duplas, nivel, lives, mapaProx } = G; // dificuldade e tamanho do próximo mapa não são jogada: ficam como a pessoa deixou
    carregar(p.foto); Object.assign(G, { seq, nextId, tick, time, speed, humano, auto, recorde, log, events, brava, duplas, nivel, lives, mapaProx });
  } else if (p.tipo === 'place' && !p.foto) {
    const t = G.towers.find(v => v.id === p.id); if (!t) return { ok: false, error: 'essa torre já não está no tabuleiro' };
    if (t.spent !== p.gasto || t.mae) return { ok: false, error: 'essa torre já foi evoluída: dá para vender' };
    G.towers = G.towers.filter(v => v !== t); G.occ[t.r][t.c] = 0; if (p.pedra && p.pedra[0] === t.c && p.pedra[1] === t.r) { G.occ[t.r][t.c] = VELHA; G.velhas.push(p.pedra); } // a pedra da muralha antiga volta junto
    G.money += p.custo; G.porTipo[t.type].gasto -= p.custo; recompute();
  } else return { ok: false, error: 'isso só dá para desfazer entre uma horda e outra' };
  if (p.levar && !G.levar) { campanha.premio[p.levar] = 1; gravaCampanha(); G.levar = p.levar; } // a torre pronta volta para a mão
  passos.pop(); say(a.who, 'desfez o último movimento'); if (G.phase === 'idle') salvar(); return { ok: true };
}
// o que a lista de partidas mostra de cada uma
const resumoDaPartida = () => ({ tem: G.towers.length > 0 || G.wave > 1, forma: FORMA ? FORMA.base : 'classico', tam: G.mapaModo, nivel: G.nivel, horda: G.wave, vidas: +G.lives.toFixed(1), torres: G.towers.length, over: !!G.over });
function executa(a) {
  const who = a.who || 'claude';
  if (a.type === 'desafio') return trocaDesafio(a);
  if (G.desafio && (['guardar', 'voltar', 'bloco', 'revive', 'nivel', 'espacos', 'espaco', 'apagaEspaco'].includes(a.type) || a.type === 'mao' && !a.on)) return { ok: false, error: a.type === 'mao' ? 'no desafio do dia é você que joga' : 'isso não vale no desafio do dia' };
  if (a.type === 'mao') { if (G.humano && !a.on) G.estrutura = null; G.humano = !!a.on; say('sistema', G.humano ? 'você assumiu os controles' : 'o Claude voltou a jogar'); return { ok: true, humano: G.humano }; }
  // a exceção é o pedido do jogo: para a mãe nova não engolir a antiga, o robô pode mudar a antiga de lugar
  if (who === 'claude' && ['sell', 'merge', 'spec'].includes(a.type) && G.towers.some(v => (v.id === a.id || v.id === a.com) && v.mae)) return { ok: false, error: 'só quem joga cria ou mexe na torre mãe' };
  if (who === 'claude' && G.estrutura) {
    if (a.type === 'place' && !a.reforco && !G.estrutura.some(([c, r]) => c === a.col && r === a.row)) return { ok: false, error: 'fora da estrutura do jogador' };
  }
  // com a pessoa jogando, nada do robô mexe na partida
  if (G.humano && who === 'claude' && ['place', 'upgrade', 'spec', 'sell', 'merge', 'mae', 'troca', 'caminho', 'grauTodas', 'caminhoTodas', 'tudo', 'fundirTodas', 'oferenda', 'nivel', 'start_wave', 'boost', 'revive', 'reset', 'speed', 'say', 'auto', 'tempera', 'melhora', 'libera', 'brava', 'duplas', 'mapa', 'crescer', 'comeca', 'reconstroi'].includes(a.type)) return { ok: false, error: 'humano' };
  if (G.over && !['reset', 'comeca', 'voltar', 'bloco', 'espacos', 'espaco', 'apagaEspaco', 'revive', 'say', 'narra', 'roteiro', 'voz', 'dica', 'speed'].includes(a.type)) return { ok: false, error: 'jogo terminou: ' + G.over };
  switch (a.type) {
    case 'place': {
      const err = canPlace(a.tower, a.col, a.row); if (err) { if (err.startsWith('fecharia') || err.startsWith('prenderia')) say('sistema', `BLOQUEADO para ${who} em (col ${a.col}, row ${a.row}): ${err}`, a.col, a.row); return { ok: false, error: err }; }
      const d = TOWERS[a.tower], pronta = naMao(a.tower), custo = pronta ? 0 : d.cost; G.money -= custo;
      const t = novaTorre(G.nextId++, a.tower, a.col, a.row);
      if (pronta) { t.pronta = t.lvl = pronta.estagio - 1; t.xp = d.up[t.lvl - 1].xp; t.spent = 0; calcula(t); delete campanha.premio[G.levar]; (campanha.usada || (campanha.usada = {}))[G.levar] = G.linha; G.levar = null; gravaCampanha(); } // de graça: não rende dinheiro na venda
      G.porTipo[a.tower].gasto += custo;
      G.towers.push(t); G.occ[a.row][a.col] = t.id; recompute(); if (a.reforco && G.estrutura) G.estrutura.push([a.col, a.row]);
      say(who, `colocou ${d.nome} #${t.id} em (col ${a.col}, row ${a.row}) por $${GRANA(custo, 1)} · caminho agora tem ${pathCells().length - 1} passos${a.note ? ' · ' + a.note : ''}`, a.col, a.row);
      return { ok: true, id: t.id, money: G.money, path_steps: pathCells().length - 1 };
    }
    case 'libera': { // loja: compra a torre (com evo, as evoluções altas da família) uma vez na partida
      const d = TOWERS[a.tower]; if (!G.loja || !d) return { ok: false, error: d ? 'nesta partida tudo já vem liberado' : 'torre não existe' };
      const chave = a.tower + (a.evo ? '+' : ''), custo = a.evo ? d.liberaEvo : d.libera;
      if (a.evo ? G.liberadas.includes(chave) : comprada(a.tower)) return { ok: false, error: 'já está comprada' };
      if (!aberta(a.tower)) return { ok: false, error: `${d.nome} abre com ${XP_LOJA[a.tower]} de XP (você tem ${G.stats.kills})` };
      if (a.evo && !comprada(a.tower)) return { ok: false, error: `compre a torre ${d.nome} antes` };
      if (G.money < custo) return { ok: false, error: `dinheiro insuficiente (custa ${custo})` };
      G.money -= custo; G.porTipo[a.tower].gasto += custo; G.liberadas = [...G.liberadas, chave];
      say(who, `comprou na loja ${a.evo ? 'as evoluções altas de ' : 'a torre '}${d.nome} por $${GRANA(custo, 1)}`); return { ok: true, money: G.money };
    }
    case 'treina': { // dinheiro parado vira experiência, só o que falta para o próximo estágio
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const u = TOWERS[t.type].up[t.lvl]; if (!u || t.mae) return { ok: false, error: 'não precisa de treino' };
      if (u.onda && G.wave < u.onda) return { ok: false, error: `libera na horda ${u.onda}` };
      if (precoEvo(t)) return { ok: false, error: `compre antes as evoluções de ${TOWERS[t.type].nome} ($${GRANA(precoEvo(t), 1)})` };
      const falta = Math.ceil(u.xp - t.xp); if (falta <= 0) return { ok: false, error: 'já tem a experiência' };
      const custo = falta * 20; if (G.money < custo) return { ok: false, error: `dinheiro insuficiente (custa ${custo})` };
      G.money -= custo; G.porTipo[t.type].gasto += custo; t.xp = u.xp;
      say(who, `treinou ${TOWERS[t.type].nome} #${t.id} por $${GRANA(custo, 1)}`, t.c, t.r); return { ok: true, money: G.money };
    }
    case 'upgrade': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const u = subida(t); if (!u) return { ok: false, error: t.mae ? 'a torre mãe já está no máximo' : 'já está no último estágio' };
      if (u.onda && G.wave < u.onda) return { ok: false, error: `o estágio ${ESTAGIOS[t.type][t.lvl + 1]} libera na horda ${u.onda}` };
      if (precoEvo(t)) return { ok: false, error: `compre antes as evoluções de ${TOWERS[t.type].nome} ($${GRANA(precoEvo(t), 1)})` };
      if (t.xp < u.xp) return { ok: false, error: `falta XP (precisa ${u.xp}, tem ${Math.floor(t.xp)})` };
      if (G.money < u.cost) return { ok: false, error: `dinheiro insuficiente (custa ${u.cost}, tem ${G.money})` };
      G.money -= u.cost; G.porTipo[t.type].gasto += u.cost; t.lvl++; t.spent += u.cost; calcula(t); missoesDeEstagio(t);
      say(who, `evoluiu ${TOWERS[t.type].nome} #${t.id} para ${ESTAGIOS[t.type][t.lvl]} (estágio ${t.lvl + 1}) por $${GRANA(u.cost, 1)}${a.note ? ' · ' + a.note : ''}`, t.c, t.r); return { ok: true, lvl: t.lvl, money: G.money };
    }
    case 'tudo': return fundeEEvolui(who);
    case 'fundirTodas': return fundeEEvolui(who, true);
    case 'spec': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const d = ANTIDOTOS[a.spec]; if (!d || d.torre !== t.type) return { ok: false, error: 'antídoto que não serve nesta torre' };
      if (t.spec === a.spec) return { ok: false, error: 'a torre já tem esse antídoto' };
      if (passiva(t, a.spec)) return { ok: false, error: `${d.nome} já é passiva nesta torre` };
      if (t.lvl < ANTIDOTO_NIVEL) return { ok: false, error: `precisa estar no estágio ${ANTIDOTO_NIVEL + 1}` };
      if (G.money < ANTIDOTO_CUSTO) return { ok: false, error: `dinheiro insuficiente (custa ${ANTIDOTO_CUSTO}, tem ${G.money})` };
      G.money -= ANTIDOTO_CUSTO; G.porTipo[t.type].gasto += ANTIDOTO_CUSTO; t.spent += ANTIDOTO_CUSTO; t.spec = a.spec;
      say(who, `especializou ${TOWERS[t.type].nome} #${t.id} em ${d.nome} por $${GRANA(ANTIDOTO_CUSTO, 1)}`, t.c, t.r); return { ok: true, money: G.money };
    }
    case 'troca': {
      const t = G.towers.find(t => t.id === a.id), o = G.towers.find(t => t.id === a.com);
      if (t && a.col != null) { // vai para uma casa vazia: a antiga fica livre, desde que continue havendo saída
        const { c, r } = t; G.occ[r][c] = 0;
        const erro = canPlace(t.type, a.col, a.row, true); if (erro) { G.occ[r][c] = t.id; return { ok: false, error: erro }; }
        Object.assign(t, { c: a.col, r: a.row, ...cc(a.col, a.row), cd: 0 }); G.occ[a.row][a.col] = t.id; recompute();
        say(who, `mudou ${TOWERS[t.type].nome} #${t.id} de lugar · caminho agora tem ${pathCells().length - 1} passos`, t.c, t.r); return { ok: true };
      }
      if (!t || !o || t === o) return { ok: false, error: 'escolha duas torres diferentes' };
      const { c, r, x, y } = t;
      Object.assign(t, { c: o.c, r: o.r, x: o.x, y: o.y }); Object.assign(o, { c, r, x, y }); G.occ[t.r][t.c] = t.id; G.occ[o.r][o.c] = o.id;
      say(who, `trocou de lugar ${TOWERS[t.type].nome} #${t.id} e ${TOWERS[o.type].nome} #${o.id}`, t.c, t.r); return { ok: true };
    }
    case 'mae': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      if (G.phase === 'running') return { ok: false, error: 'torre mãe só se cria entre uma horda e outra' };
      const falta = faltaParaMae(t); if (!falta) return { ok: false, error: 'essa torre já é uma torre mãe' };
      if (falta.length) return { ok: false, error: 'falta a até 2 casas: ' + falta.map(f => TOWERS[f].nome).join(', ') };
      const maes = G.towers.filter(o => o.mae).length, n = criaMae(t); G.pedeMae = null; missao('mae', 1); if (G.towers.filter(o => o.mae).length <= maes) missao('mae2', 1); say(who, `criou a TORRE MÃE a partir de ${TOWERS[t.type].nome} #${t.id}: absorveu ${n} torres`, t.c, t.r); return { ok: true, absorvidas: n };
    }
    case 'caminho': { const t = porTorre(a.id); if (!t) return { ok: false, error: 'torre não existe' }; return mudaCaminho(t, a.cam || null, who); }
    case 'grauTodas': { // sobe um grau em todas as torres do mesmo caminho, da mais forte para a mais fraca, enquanto der o dinheiro
      let n = 0, gasto = 0; const cam = a.cam, l = G.towers.filter(t => t.cam === cam).sort((x, y) => x.grau - y.grau || y.dano - x.dano); if (!l.length) return { ok: false, error: 'nenhuma torre nesse caminho' };
      let erro = null; for (const t of l) { const r = mudaCaminho(t, null, who); if (r.ok) { n++; gasto += r.custo; } else erro = erro || r.error; } return n ? { ok: true, subiram: n, gasto, money: G.money } : { ok: false, error: erro };
    }
    case 'caminhoTodas': { // põe no caminho escolhido todas as torres da família que ainda não têm caminho
      const c = CAM.CAMINHOS[a.cam]; if (!c) return { ok: false, error: 'esse caminho não existe' }; let n = 0, erro = null;
      for (const t of G.towers.filter(t => t.type === c.torre && !t.cam && !t.mae).sort((x, y) => y.dano - x.dano)) { const r = mudaCaminho(t, a.cam, who); if (r.ok) n++; else erro = erro || r.error; } return n ? { ok: true, subiram: n, money: G.money } : { ok: false, error: erro || 'todas já têm caminho' };
    }
    case 'oferenda': { // uma vez por mundo: 10% do caixa por uma carga de booster
      const m = Math.floor((G.wave - MUNDO_DE) / 10) + 1, d = BOOSTERS[a.booster]; if (m < 1) return { ok: false, error: `a oferenda libera na horda ${MUNDO_DE}` }; if (G.oferenda >= m) return { ok: false, error: 'a oferenda deste mundo já foi feita' };
      if (!d || d.porHorda) return { ok: false, error: 'escolha um booster' }; if (G.boost.cargas[a.booster] >= tetoDe(a.booster)) return { ok: false, error: 'esse booster já está cheio' };
      const custo = precoOferenda(); if (G.money < custo) return { ok: false, error: `dinheiro insuficiente (custa $${GRANA(custo, 1)})` }; G.money -= custo; G.oferenda = m; G.boost.cargas[a.booster]++; say(who, `fez uma oferenda de $${GRANA(custo, 1)}: +1 ${d.nome}`); return { ok: true, money: G.money };
    }
    case 'nivel': if (G.forma) return { ok: false, error: 'neste tabuleiro a dificuldade é ' + TABULEIROS.GRUPOS[TABULEIROS.GRUPOS[FORMA.g].nivel || FORMA.g].nome }; if (!NIVEIS[a.nivel]) return { ok: false, error: 'nível: ' + Object.keys(NIVEIS).join('|') }; if (G.phase === 'running') return { ok: false, error: 'a dificuldade só muda entre uma horda e outra' }; G.nivel = a.nivel; if (G.duro && G.wave === 1 && !G.stats.leaked) G.lives = vidaCheia(); return { ok: true, nivel: G.nivel };
    case 'merge': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const n = funde(t); if (!n) return { ok: false, error: t.fundidas >= FUSAO_MAX ? 'esta torre já está no limite de 24 absorvidas' : vizinhas(t).length ? 'as vizinhas já absorveram demais: passaria de 24' : 'não há torre igual encostada' };
      say(who, `fundiu ${n} ${TOWERS[t.type].nome}(s) em ${TOWERS[t.type].nome} #${t.id} · caminho agora tem ${pathCells().length - 1} passos`, t.c, t.r);
      return { ok: true, absorvidas: n, fundidas: t.fundidas, path_steps: pathCells().length - 1 };
    }
    case 'melhora': { // loja dos boosters: que = 'forca' ou 'carga'
      const d = BOOSTERS[a.id], n = d && melhoria(a.id, a.que); if (!d || a.que !== 'forca' && a.que !== 'carga') return { ok: false, error: 'melhora: id do booster e que = forca|carga' };
      if (G.wave < d.unlock) return { ok: false, error: `${d.nome} libera na horda ${d.unlock}` };
      const p = precosMelhora(a.id, a.que)[n]; if (!p) return { ok: false, error: 'já está no máximo' }; if (G.money < p) return { ok: false, error: `dinheiro insuficiente (custa $${GRANA(p, 1)})` };
      G.money -= p; G.gastoMelhora = (G.gastoMelhora || 0) + p; G.melhora = { ...G.melhora, [a.id]: { ...(G.melhora || {})[a.id], [a.que]: n + 1 } }; if (a.que === 'carga') G.boost.cargas[a.id]++;
      say(who, `melhorou o booster ${d.nome}: ${a.que === 'carga' ? 'mais uma carga' : 'força ' + (n + 1)} por $${GRANA(p, 1)}`); return { ok: true, money: G.money };
    }
    case 'tempera': { // a: max = compra tudo o que o caixa pagar
      let n = 0; while (G.money >= precoTempera() && (a.max ? n < 200 : n < 1)) { const p = precoTempera(); G.money -= p; G.temperado = (G.temperado || 0) + p; G.tempera = (G.tempera || 0) + 1; n++; }
      if (!n) return { ok: false, error: `dinheiro insuficiente (custa ${precoTempera()})` };
      say(who, `temperou o tabuleiro ${n > 1 ? n + ' vezes' : ''}: dano +${Math.round((temperou() - 1) * 100)}%`); return { ok: true, tempera: G.tempera, money: G.money };
    }
    case 'brava': {
      const quer = a.on ?? !G.brava, horda = G.wave + (G.phase === 'running' ? 1 : 0);
      if (quer && horda < BRAVA_DE) return { ok: false, error: `a horda brava libera na horda ${BRAVA_DE}` };
      if (quer && !premioBrava(horda)) return { ok: false, error: 'os boosters já estão cheios: não há o que ganhar' };
      G.brava = !!quer; return { ok: true, brava: G.brava };
    }
    case 'duplas': G.duplas = !!(a.on ?? !G.duplas); return { ok: true, duplas: G.duplas };
    case 'boost': {
      const d = BOOSTERS[a.id]; if (!d) return { ok: false, error: 'booster: ' + Object.keys(BOOSTERS).join('|') };
      if (G.wave < d.unlock) return { ok: false, error: `${d.nome} libera na horda ${d.unlock}` };
      const magia = a.id === 'magia', gratis = magia && !!G.gratis; // o Reorganizar grátis do começo sai antes das cargas e não volta
      if (!G.boost.cargas[a.id] && !gratis) return { ok: false, error: `${d.nome} ${d.porHorda ? `já foi usado: volta na horda ${voltaDoTom()}` : 'sem carga (chefão vencido dá mais uma)'}` };
      if (G.phase !== 'running' && !magia) return { ok: false, error: 'booster só com a horda em andamento' };
      if (magia && !G.towers.length) return { ok: false, error: 'não há torre para reorganizar' };
      if (G.boost.ate[a.id] > G.time) return { ok: false, error: `${d.nome} já está ativo` };
      if (a.id === 'quarentena' && !G.zombies.some(isolavel)) return { ok: false, error: 'não há chefão nem subchefe em campo' };
      if (a.id === 'vitamina' && !G.escada && G.lives >= vidaCheia()) return { ok: false, error: 'as vidas já estão cheias' };
      const plano = magia && planoReorganiza(); if (magia && !plano) return { ok: false, error: 'já está organizado: nenhuma torre mudaria de lugar, e a carga continua guardada' };
      if (gratis) G.gratis = 0; else G.boost.cargas[a.id]--;
      G.boost.ate[a.id] = G.time + duraBooster(a.id);
      if (a.id === 'turbo') for (const t of G.towers) { t.off = 0; t.down = 0; t.lento = 0; t.caida = false; t.cd = 0; calcula(t); }
      if (magia) { reorganizaTudo(plano); J.vagas.clear(); G.estrutura = null; } // depois de reorganizar o desenho já não é o da pessoa: a trava cai
      if (G.phase === 'running') G.usados = (G.usados || 0) + 1; // fora da horda não é aperto
      const onde = a.id === 'tom' ? bombatom() : undefined;
      if (a.id === 'vitamina') G.lives = G.escada ? G.lives + vitaminaDa() : Math.min(vidaCheia(), G.lives + vitaminaDa());
      if (a.id === 'bomba') {
        for (const z of [...G.zombies]) { const tira = bombaTira()[z.kind === 'chefe' || z.bonus ? 1 : 0]; z.hp -= z.maxhp * tira; if (z.esc) z.esc = { ...z.esc, u: z.esc.u * (1 - tira) }; // o remédio chega também em quem está dentro
          if (z.hp <= 0) { z.morto = 1; G.money += z.reward; G.stats.kills++; morreu(z); } }
        G.zombies = G.zombies.filter(z => !z.morto);
      }
      ev({ type: 'boost', id: a.id, nome: d.nome, onde }); say(who, `BOOSTER ${d.nome} ativado · restam ${G.boost.cargas[a.id]}`); return { ok: true, cargas: G.boost.cargas[a.id] };
    }
    case 'sell': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      G.occ[t.r][t.c] = 0; G.towers = G.towers.filter(x => x !== t); const v = Math.floor(t.spent * 0.7); G.money += v; G.porTipo[t.type].gasto -= t.spent; recompute();
      say(who, `vendeu torre #${t.id} por $${GRANA(v)} (o caminho muda de novo)`, t.c, t.r); return { ok: true, money: G.money };
    }
    case 'say': G.pensando = chamaClaude(a.msg).slice(0, 400); say(who, G.pensando); return { ok: true };
    case 'pensa': G.pensaMs = Math.max(0, Math.min(10000, +a.ms || 0)); G.pensaAte = Date.now() + G.pensaMs; return { ok: true };
    case 'start_wave': {
      if (G.phase === 'running') return { ok: false, error: 'horda já em andamento' };
      if (G.wave >= MUNDO_DE && !G.congela) G.congela = bonusDinheiro(); G.phase = 'running'; G.avanco = 0; G.vidasMago = 0; G.subEnfeiticado = 0; G.queue = buildQueue(G.wave); G.folga = folgaDe(G.queue); G.vazados = {}; G.registro = G.wave; for (const t of G.towers) t.dano0 = t.dano; if (temVoador(G.wave)) G.queue.splice(Math.floor(G.queue.length * .35), 0, voador(G.wave)); if (temDourado(G.wave)) G.queue.splice(Math.floor(G.queue.length * .3), 0, dourado(G.wave)); G.cuspidas = []; G.plasmas = []; if (temSub(G.wave)) G.queue.splice(Math.floor(G.queue.length * .6), 0, subchefe(G.wave)); if (G.wave < MUNDO_DE) espalha(G.queue); else if (G.selecao) for (const z of G.queue) if (!z.gap) z.gap = .1; cobertura(G.queue); for (const z of G.queue) if (z.especie === 'rainha') z.hp = vidaDaRainha(z.hp); G.vazou = 0; G.caidos = []; G.semAntidoto = 0; if (G.wave >= MUNDO_DE && G.wave % 5 === 0 && G.wave % 10 === 0 && G.towers.some(t => t.cam === 'quartel' && t.grau >= 5)) G.turboDoRei = 1; G.spawnT = .7; G.inicioHorda = G.time; if (G.wave === voltaDoTom(G.wave)) G.boost.cargas.tom = Math.min(tetoDe('tom'), G.boost.cargas.tom + 1); G.bravaNaHorda = !!G.brava && G.wave >= BRAVA_DE; G.brava = false; if (G.bravaNaHorda) for (const z of G.queue) if (!z.bonus) { z.hp *= z.especie === 'rainha' ? RAINHA.brava : BRAVA_VIDA; // a vida dela já é medida pela defesa: o dobro não daria tempo
  if (z.maxhp) z.maxhp *= BRAVA_VIDA; } say(who, `chamou a horda ${G.bravaNaHorda ? 'BRAVA ' : ''}${G.wave} · lote ${LOTES[loteDe(G.wave)][0]} (${G.queue.length} inimigos)`); return { ok: true, wave: G.wave, zumbis: G.queue.length };
    }
    case 'reconstroi': return reconstroi(a);
    case 'speed': { const v = Number(a.value); if (!(v >= 0 && v <= 20)) return { ok: false, error: 'valor 0..20 (0 = pausa)' }; G.speed = v; say(who, 'velocidade ' + v + 'x'); return { ok: true }; }
    case 'auto': G.auto = !!a.on; say(who, 'auto-hordas ' + (G.auto ? 'ligado' : 'desligado')); if (G.auto && G.phase === 'idle' && !G.over) act({ type: 'start_wave', who }); return { ok: true };
    case 'advance': {
      const sec = Math.min(Number(a.seconds) || 1, 600); const w0 = G.wave; let n = Math.round(sec / DT);
      while (n-- > 0 && !G.over) { tick(); if (a.until_wave_end !== false && G.phase === 'idle' && G.wave !== w0) break; }
      return { ok: true, time: +G.time.toFixed(1), wave: G.wave, phase: G.phase, money: G.money, lives: G.lives };
    }
    case 'revive': {
      if (G.over && G.coracoes > 0) treina(); // a horda perdida também ensina
      if (!G.over) return { ok: false, error: 'o jogo não terminou' };
      if (!G.coracoes) return { ok: false, error: 'sem corações: agora só jogo novo' };
      G.coracoes--; G.over = null; G.auto = false; G.lives = vidaCheia(); G.bravaNaHorda = false; G.zombies = []; G.queue = []; G.cuspidas = []; G.phase = 'idle'; G.avanco = 0;
      for (const e of G.entulhos.filter(e => e.horda === G.wave)) levanta(e); // o que caiu na horda perdida volta de graça
      for (const t of G.towers) { t.off = 0; t.down = 0; t.lento = 0; t.caida = false; t.cd = 0; calcula(t); }
      // volta com uma carga a mais de cada booster liberado, senão a mesma horda derruba de novo
      for (const [id, d] of Object.entries(BOOSTERS)) { G.boost.ate[id] = 0; if (!d.fixo && !d.porHorda && G.wave >= d.unlock) G.boost.cargas[id] = Math.min(tetoDe(id), G.boost.cargas[id] + 1); }
      G.usados = 0; G.juntaMaes = 1; if (!G.humano) G.pedeMae = 'vidas';
      ev({ type: 'revive', restam: G.coracoes }); say(who, `RESSUSCITOU na horda ${G.wave} · restam ${G.coracoes} coração(ões)`); salvar(); return { ok: true, coracoes: G.coracoes };
    }
    case 'mapa': // tamanho do mapa: vale para a próxima partida; se a de agora ainda nem começou, já vale nela
      if (!MAPAS[a.modo] && a.modo !== 'cresce') return { ok: false, error: 'mapa: cresce|' + Object.keys(MAPAS).join('|') };
      if (G.desafio) return { ok: false, error: 'o desafio do dia é sempre no mapa inteiro' };
      if (FORMA && FORMA.id !== 'classico') return { ok: false, error: 'este tabuleiro tem tamanho fixo' };
      G.mapaProx = a.modo; if (G.wave === 1 && !G.towers.length && G.phase === 'idle' && !G.over) { PROXIMA = { forma: G.forma || null, levar: G.levar }; passos.length = 0; reset(); } return { ok: true, modo: a.modo, ja: G.mapaModo === a.modo && G.wave === 1 && !G.towers.length };
    case 'crescer': // resposta à pergunta do mapa; quem preferiu manter pode aumentar mais tarde
      if (!G.perguntaMapa && !(G.mantido && a.sim && CRESCE[G.mapa])) return { ok: false, error: 'o mapa não está para crescer' };
      if (G.phase === 'running') { G.perguntaMapa = { para: CRESCE[G.mapa].para, sim: !!a.sim }; return { ok: true, depois: true }; }
      resolveMapa(!!a.sim); return { ok: true, mapa: G.mapa };
    case 'comeca': return comecaTabuleiro(a);
    case 'reset': reset(); J.vagas.clear(); J.absorveu = 0; limpaBloco(); return { ok: true };
    case 'bloco': { if (!bloco || blocoHorda > G.wave) return { ok: false, error: 'não há ponto guardado' }; if (defeito(bloco)) return { ok: false, error: 'o ponto guardado não abre nesta versão do jogo' }; const recorde = G.recorde, humano = G.humano; devolvePronta(bloco); reset(); carregar(bloco); G.recorde = Math.max(G.recorde, recorde); G.humano = humano; G.auto = false; salvar(); say(who, `voltou para a horda ${G.wave}`); return { ok: true, horda: G.wave }; }
    case 'guardar': ponto = foto(); postMessage({ ponto }); return { ok: true, ...resumo(ponto) };
    case 'voltar': { if (!ponto) return { ok: false, error: 'não há partida salva' }; const recorde = G.recorde, humano = G.humano, antes = foto(); if (defeito(ponto)) return { ok: false, error: 'a partida salva não abre nesta versão do jogo; ela continua guardada' }; devolvePronta(ponto); reset(); if (carregar(ponto)) { carregar(antes); return { ok: false, error: 'a partida salva não abre nesta versão do jogo; ela continua guardada' }; } G.recorde = Math.max(G.recorde, recorde); G.humano = humano; limpaBloco(); return { ok: true, ...resumo(ponto) }; }
  }
  return { ok: false, error: 'ação desconhecida: ' + a.type };
}
// ================= CHEFES NOVOS: Barão Mola (pula-pula) e Rainha Zum-Zum (voadora) =================
// Só em jogo novo (G.chefes). Todo o estado deles é dado simples, para o salvamento no meio da horda guardar inteiro.
const CHEFES_NOVOS = { 40: 'mola', 50: 'rainha', 65: 'mola', 75: 'rainha', 85: 'mola', 95: 'rainha' };
// o que acontece com a torre esmagada: 'entulho' (segue como parede e dá para reconstruir) ou 'some' (a casa abre e o caminho pode encurtar)
const QUEBRA = 'entulho', ENTULHO = -4, REFAZ_PRECO = .3;
const NOVOS = {
  mola: { nome: 'Barão Mola', texto: 'Com o escudo ele só anda. Quebre o escudo e ele voa para trás. Sem escudo, pula e esmaga torre: olhe a marca no chão.', curto: 'escudo · pula e esmaga torre' },
  rainha: { nome: 'Rainha Zum-Zum', texto: 'Voa por cima do labirinto e solta vespas, que vão reto para a saída, e formigas, que andam pelos corredores.', curto: 'voa · solta vespa e formiga' },
  vespa: { nome: 'Vespa' }, formiga: { nome: 'Formiga' },
};
// escudo = parte da vida que ele aguenta; passeio = segundos de escudo antes de pular sozinho; volta = parte do caminho que ele perde quando o escudo quebra;
// uma torre a cada "cada" segundos em campo, até o teto (parte das torres do tabuleiro); perto = última parte do caminho em que ele nunca cai
// vespaVida = parte da vida da rainha; formigaVida = vezes a do bicho comum da horda; custa = vidas que cada inseto tira se escapar
// rainha: vida = parte da de um chefe comum, mas nunca mais que "conta" x o dano que as torres conseguem dar na rota dela (canhão, tornado e gelo não pegam em quem voa)
const MOLA = { vida: 1, escudo: .12, passeio: 10, volta: .15, tonto: 1.6, pulos: 3, mira: 1.3, voo: .6, cada: 8, teto: .08, perto: .25 };
const RAINHA = { vida: .5, conta: .36, custa: 1, piso: .001, brava: 1.25, dura: 70, cada: 6, aviso: 1.2, levas: 9, para: .82, vespas: 3, formigas: 4, vespaVida: .15, vespaVel: .9, formigaVida: 3, perto: .3 };
function chefeNovo(n, L, w, comum) {
  const especie = CHEFES_NOVOS[n], z = inimigo(L, 2, w.hp * Math.min(18, 4 + n * .45), w.speed * .6, 100 + 4 * n);
  z.hp = w.hp * Math.min(18, 4 + n * .45) * (especie === 'mola' ? MOLA : RAINHA).vida;
  Object.assign(z, { especie, p: {}, speed: w.speed * .6 });
  if (especie === 'rainha') Object.assign(z, { voa: 1, aereo: 1, voo: 0, levas: 0, cria: { hp: comum.hp, leak: comum.leak, speed: w.speed } });
  return z;
}
const pisca = (z, gelado) => z.parado > G.time || z.cubo > G.time || G.boost.ate.quarentena > G.time ? 0 : (gelado ? .4 : 1) * Math.max(.5, z.slowF); // Gelo atrasa, Quarentena segura
// ---------- Barão Mola ----------
const molaNova = (z, antes) => ({ fase: 'escudo', esc: z.maxhp * MOLA.escudo, escMax: z.maxhp * MOLA.escudo, t: MOLA.passeio, pulos: 0, tirou: antes ? antes.tirou : 0 });
const tetoDaMola = () => Math.max(2, Math.round((G.towers.length + G.entulhos.length) * MOLA.teto));
const vizinhoLivre = (c, r) => DIRS.some(([dc, dr]) => inb(c + dc, r + dr) && G.D[r + dr][c + dc] < Infinity);
function miraMola(z) { // escolhe a esmo entre as casas a 2 ou 3 de distância, nas oito direções
  const m = z.mola, c0 = Math.floor(z.x / CS), r0 = Math.floor(z.y / CS), limite = G.D[SPAWN[1]][SPAWN[0]] * MOLA.perto, casas = [];
  const pode = Math.min(tetoDaMola(), Math.floor(z.campo / MOLA.cada)) > m.tirou;
  for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) for (const k of [2, 3]) {
    const c = c0 + dc * k, r = r0 + dr * k; if (!dc && !dr || !inb(c, r) || muro(c, r)) continue;
    const o = G.occ[r][c]; if (o < 0 || o > 0 && !pode || !vizinhoLivre(c, r)) continue;
    const d = o ? Math.min(...DIRS.map(([x, y]) => inb(c + x, r + y) ? G.D[r + y][c + x] : Infinity)) : G.D[r][c]; if (d === Infinity || d < limite) continue;
    casas.push([c, r]);
  }
  if (!casas.length) { Object.assign(m, molaNova(z, m)); return; }
  const [c, r] = casas[Math.floor(Math.random() * casas.length)]; Object.assign(m, { fase: 'mira', t: MOLA.mira, c, r });
  ev({ type: 'mira', id: z.id, x: c * CS + CS / 2, y: r * CS + CS / 2, dura: MOLA.mira });
}
function decolaMola(z, fase, c, r, dura) { Object.assign(z.mola, { fase, t: dura, dura, x0: z.x, y0: z.y, c, r }); z.rastro = []; if (!G.occ[r][c]) { z.tc = c; z.tr = r; } }
function pousaMola(z) {
  const m = z.mola, { c, r } = m, t = G.towers.find(t => t.c === c && t.r === r); Object.assign(z, { x: cc(c, r).x, y: cc(c, r).y, rastro: [] });
  if (t && t.mae) { ev({ type: 'quica', id: z.id, x: z.x, y: z.y }); say('sistema', 'o Barão Mola quicou na torre mãe: ela não quebra'); }
  else if (t) { m.tirou++; esmaga(t); ev({ type: 'esmaga', id: z.id, x: z.x, y: z.y, tipo: t.type }); } else ev({ type: 'pousa', id: z.id, x: z.x, y: z.y });
  if (!G.occ[r][c] && G.D[r][c] < Infinity) { z.tc = c; z.tr = r; } else { const nx = nextCell(c, r); if (nx && G.D[nx[1]][nx[0]] < Infinity) { z.tc = nx[0]; z.tr = nx[1]; } else m.pulos = Math.max(m.pulos, 2); }
  if (--m.pulos > 0 || t && t.mae) miraMola(z); else Object.assign(m, molaNova(z, m));
}
// devolve true quando ele não está andando pelo caminho
function andaMola(z, gelado) {
  const m = z.mola, noAlto = m.fase === 'voo' || m.fase === 'lancado'; m.t -= DT * (noAlto ? 1 : pisca(z, gelado));
  if (m.fase === 'escudo') { if (m.t > 0) return false; m.esc = 0; m.pulos = MOLA.pulos; miraMola(z); return m.fase !== 'escudo'; }
  if (noAlto) { const p = cc(m.c, m.r), k = Math.min(1, 1 - m.t / m.dura); z.x = m.x0 + (p.x - m.x0) * k; z.y = m.y0 + (p.y - m.y0) * k; }
  if (m.t > 0) return true;
  if (m.fase === 'mira') { decolaMola(z, 'voo', m.c, m.r, MOLA.voo); ev({ type: 'pula', id: z.id, x: z.x, y: z.y }); }
  else if (m.fase === 'voo') pousaMola(z);
  else if (m.fase === 'lancado') { Object.assign(m, { fase: 'tonto', t: MOLA.tonto }); z.tc = m.c; z.tr = m.r; }
  else { m.pulos = MOLA.pulos; miraMola(z); }
  return true;
}
// o escudo leva o dano no lugar dele; quebrou, ele é jogado para trás pelo caminho
function escudoDaMola() {
  for (const z of G.zombies) {
    const m = z.mola; if (!m || z.morto || !(m.esc > 0)) continue;
    const levou = z.antes - z.hp; if (!(levou > 0)) continue;
    z.hp = z.antes; m.esc -= levou; if (m.esc > 0) continue;
    m.esc = 0; const rota = pathCells(), total = rota.length - 1, [c, r] = rota[Math.max(0, total - Math.min(total, G.D[z.tr][z.tc] + Math.max(4, Math.round(total * MOLA.volta))))];
    ev({ type: 'escudo', id: z.id, x: z.x, y: z.y }); decolaMola(z, 'lancado', c, r, .7); say('sistema', 'o escudo do Barão Mola quebrou: ele voou para trás');
  }
}
// ---------- Tatu-bolão rolando (chefe da horda 20, só em jogo novo) ----------
// Fecha na entrada, rola em linha reta por cima das torres, bate na parede e volta para onde estava. Torre atropelada atira na metade do ritmo por uns segundos.
// entra = segundos de casco na entrada, contados no relógio de quem joga (em 4x duram 4 vezes mais no jogo), para dar tempo da apresentação; piso = vida que ele não perde nesse casco
const BOLA = { vida: 1.35, entra: 5, piso: .6, casco: .3, rolando: .5, mira: .9, vel: 230, anda: 6, lerda: 4, min: 3 }, HORDA_BOLA = 20, BOLA_DIZ = 'Vira bola, rola por cima das torres e deixa elas lentas. ';
const rola = n => !!G.rijo && n === HORDA_BOLA, rolando = z => !!z.bola && z.bola.fase !== 'anda';
const bolaNova = antes => { const e = antes.fase ? 0 : BOLA.entra * Math.max(1, G.speed || 1); return { fase: 'anda', t: antes.fase ? BOLA.anda : .8, esc: e, escMax: e || 1, dx: 0, dy: 0 }; }; // devolvido à fila pelo Reorganizar, ele não ganha outro casco
const cascoDaBola = z => z.bola.esc > 0 ? BOLA.casco : rolando(z) ? BOLA.rolando : 1;
function miraBola(z) { // das quatro direções, a que atropela mais torres; empate, a mais comprida
  const c0 = Math.floor(z.x / CS), r0 = Math.floor(z.y / CS); let m = null;
  for (const [dx, dy] of DIRS) { let c = c0, r = r0, n = 0, k = 0; while (inb(c + dx, r + dy) && !muro(c + dx, r + dy) && !(c + dx === EXIT[0] && r + dy === EXIT[1]) && !(c + dx === SPAWN[0] && r + dy === SPAWN[1])) { c += dx; r += dy; k++; if (G.occ[r][c] > 0) n++; } if (k >= BOLA.min && (!m || n * 100 + k > m.nota)) m = { nota: n * 100 + k, dx, dy, k }; }
  const b = z.bola; if (!m) { b.t = BOLA.anda; return; }
  Object.assign(b, { fase: 'mira', t: BOLA.mira, dx: m.dx, dy: m.dy, x0: z.x, y0: z.y, longe: (m.dx ? Math.abs(cc(c0 + m.dx * m.k, r0).x - z.x) : Math.abs(cc(c0, r0 + m.dy * m.k).y - z.y)) + 8, feito: 0 });
}
// devolve true quando ele não está andando pelo caminho
function andaBola(z, gelado) {
  const b = z.bola; b.esc = Math.max(0, b.esc - DT); b.t -= DT * pisca(z, gelado);
  if (b.fase === 'anda') { if (b.t > 0) return false; miraBola(z); return rolando(z); }
  if (b.fase === 'mira') { if (b.t <= 0) { b.fase = 'vai'; ev({ type: 'rola', id: z.id, x: z.x, y: z.y }); } return true; }
  b.feito += BOLA.vel * DT * pisca(z, gelado) * (b.fase === 'vai' ? 1 : -1);
  if (b.fase === 'vai' && b.feito >= b.longe) { b.feito = b.longe; b.fase = 'volta'; ev({ type: 'bate', id: z.id, x: b.x0 + b.dx * b.longe, y: b.y0 + b.dy * b.longe }); }
  const fim = b.fase === 'volta' && b.feito <= 0; if (fim) b.feito = 0;
  z.x = b.x0 + b.dx * b.feito; z.y = b.y0 + b.dy * b.feito;
  for (const t of G.towers) if (!t.mae && Math.abs(t.x - z.x) < 24 && Math.abs(t.y - z.y) < 24 && !protegida(t)) t.lento = Math.max(t.lento || 0, G.time + encurta(t, BOLA.lerda));
  if (fim) Object.assign(b, { fase: 'anda', t: BOLA.anda, dx: 0, dy: 0 });
  return true;
}
function pisoDaBola() { for (const z of G.zombies) if (z.bola && !z.morto && z.bola.esc > 0) z.hp = Math.max(z.hp, Math.min(z.antes ?? z.hp, z.maxhp * BOLA.piso)); }
// ---------- torre esmagada ----------
function esmaga(t) {
  G.towers = G.towers.filter(v => v !== t); const vira = QUEBRA === 'entulho'; G.occ[t.r][t.c] = vira ? ENTULHO : 0;
  if (vira) G.entulhos.push({ c: t.c, r: t.r, horda: G.wave, t: { ...t, ap: null } });
  recompute(); say('sistema', `o Barão Mola esmagou ${TOWERS[t.type].nome} #${t.id}${vira ? `: reconstruir custa $${GRANA(precoRefaz(G.entulhos.at(-1)), 1)}` : ''}`, t.c, t.r);
}
const precoRefaz = e => Math.max(1, Math.round(e.t.spent * REFAZ_PRECO));
function levanta(e) {
  G.entulhos = G.entulhos.filter(v => v !== e); const t = { ...e.t, off: 0, down: 0, lento: 0, caida: false, cd: 0, isca: false };
  G.towers.push(t); G.occ[e.r][e.c] = t.id; calcula(t); recompute(); ev({ type: 'refaz', x: t.x, y: t.y }); return t;
}
function reconstroi(a) { // uma casa, ou todas que o dinheiro der, da mais cara para a mais barata
  const l = a.todas ? G.entulhos.slice().sort((x, y) => y.t.spent - x.t.spent) : G.entulhos.filter(e => e.c === a.col && e.r === a.row); if (!l.length) return { ok: false, error: 'não há entulho aí' };
  let n = 0, gasto = 0; for (const e of l) { const p = precoRefaz(e); if (p > G.money) continue; G.money -= p; gasto += p; G.porTipo[e.t.type].gasto += p; levanta(e); n++; }
  if (!n) return { ok: false, error: `dinheiro insuficiente (custa $${GRANA(Math.min(...l.map(precoRefaz)), 1)})` };
  say(a.who || 'claude', `reconstruiu ${n} torre${n > 1 ? 's' : ''} por $${GRANA(gasto)}`); return { ok: true, n, custo: gasto };
}
// ---------- Rainha Zum-Zum ----------
function rotaDaRainha(k) { // três passadas em S por cima da janela em jogo, da entrada à saída, sempre no mesmo tempo
  const a = cc(SPAWN[0], SPAWN[1]), b = cc(EXIT[0], EXIT[1]), e = (area.c0 + 3) * CS, d = (area.c1 - 2) * CS, y = q => (area.r0 + (area.r1 - area.r0 + 1) * q) * CS;
  const p = [a, { x: e, y: y(.24) }, { x: d, y: y(.24) }, { x: d, y: y(.5) }, { x: e, y: y(.5) }, { x: e, y: y(.78) }, { x: d, y: y(.78) }, b], t = p.slice(1).map((v, i) => dist2d(v.x - p[i].x, v.y - p[i].y));
  let falta = Math.max(0, Math.min(1, k)) * t.reduce((s, v) => s + v, 0); for (let i = 0; i < t.length; i++) { if (falta <= t[i] || i === t.length - 1) { const q = Math.min(1, falta / t[i]); return { x: p[i].x + (p[i + 1].x - p[i].x) * q, y: p[i].y + (p[i + 1].y - p[i].y) * q }; } falta -= t[i]; }
}
// mesma ideia do Voador: quem investiu só em torre de chão ainda tem chance, quem tem defesa boa contra o ar derruba cedo
function vidaDaRainha(cheia) {
  apoia(); let dano = 0; const n = 60, pontos = Array.from({ length: n }, (_, i) => rotaDaRainha((i + .5) / n));
  for (const t of G.towers) { if (soApoia(t) || !t.dmg) continue; const alc = alcanceDe(t); let dentro = 0; for (const p of pontos) if (dist2d(p.x - t.x, p.y - t.y) <= alc) dentro++; dano += t.dmg / t.rate * (1 + (t.ap ? t.ap.vel : 0)) * (1 + (t.ap ? t.ap.dano : 0)) * RAINHA.dura * dentro / n; }
  return Math.min(cheia, Math.max(cheia * RAINHA.piso, dano * temperou() * RAINHA.conta));
}
function voaNovo(z, i, step, novos, gelado) {
  if (z.especie === 'rainha') {
    const antes = z.voo; z.voo += DT * (z.parado > G.time || z.cubo > G.time || G.boost.ate.quarentena > G.time ? 0 : gelado ? .4 : 1);
    if (z.voo >= RAINHA.dura) { G.zombies.splice(i, 1); escapou(z); return; }
    Object.assign(z, rotaDaRainha(z.voo / RAINHA.dura)); const passou = s => Math.floor((z.voo + s) / RAINHA.cada) !== Math.floor((antes + s) / RAINHA.cada);
    if (z.levas < RAINHA.levas && z.voo < RAINHA.dura * RAINHA.para) { if (passou(RAINHA.aviso)) ev({ type: 'choca', id: z.id, x: z.x, y: z.y, tipo: z.levas % 2 ? 'vespa' : 'formiga', dura: RAINHA.aviso }); if (passou(0)) desova(z, novos); }
  } else { // vespa: reto para a saída, por cima de tudo
    const a = cc(EXIT[0], EXIT[1]), dx = a.x - z.x, dy = a.y - z.y, d = dist2d(dx, dy);
    if (d <= step) { G.zombies.splice(i, 1); escapou(z); return; }
    z.x += dx / d * step; z.y += dy / d * step;
  }
  z.tc = Math.max(0, Math.min(COLS - 1, Math.floor(z.x / CS))); z.tr = Math.max(0, Math.min(ROWS - 1, Math.floor(z.y / CS)));
}
function desova(z, novos) {
  const vespa = z.levas++ % 2 === 1, k = z.cria, bravo = G.bravaNaHorda ? BRAVA_VIDA : 1, n = vespa ? RAINHA.vespas : RAINHA.formigas;
  const bicho = i => ({ ...inimigo(z.lote, vespa ? 1 : 0, 1, k.speed, 1, { filho: 1 }), p: {}, especie: vespa ? 'vespa' : 'formiga', leak: RAINHA.custa, hp: vespa ? Math.max(k.hp * bravo, z.maxhp * RAINHA.vespaVida) : k.hp * bravo * RAINHA.formigaVida, speed: k.speed * (vespa ? RAINHA.vespaVel : 1) * (1 + (i % 3 - 1) * .08), ...(vespa ? { voa: 1, aereo: 1 } : {}) });
  if (vespa) { for (let i = 0; i < n; i++) { const g = i / n * 6.283, x = z.x + Math.cos(g) * 18, y = z.y + Math.sin(g) * 18; novos.push(nasce(bicho(i), { x, y, tc: z.tc, tr: z.tr })); } }
  else { // formiga cai na casa livre mais perto, nunca no fim do caminho
    const limite = G.D[SPAWN[1]][SPAWN[0]] * RAINHA.perto, casas = []; for (let r = area.r0; r <= area.r1; r++) for (let c = area.c0; c <= area.c1; c++) if (!G.occ[r][c] && G.D[r][c] < Infinity && G.D[r][c] >= limite) { const p = cc(c, r); casas.push([dist2d(p.x - z.x, p.y - z.y), c, r]); }
    casas.sort((a, b) => a[0] - b[0]); G.cuspidas = G.cuspidas || [];
    for (let i = 0; i < n && casas.length; i++) { const [, c, r] = casas[i % Math.min(3, casas.length)], p = cc(c, r); G.cuspidas.push({ t: G.time + .9 + i * .25, dados: { ...bicho(i), rastro: [[c, r]] }, c, r }); if (i < 3) ev({ type: 'cuspe', x: z.x, y: z.y, x2: p.x, y2: p.y, lote: z.lote, bi: 0, especie: 'formiga' }); }
  }
  ev({ type: 'desova', id: z.id, x: z.x, y: z.y, tipo: vespa ? 'vespa' : 'formiga' });
}
const passosAereos = z => z.especie === 'rainha' ? (1 - z.voo / RAINHA.dura) : Math.min(1, restoAte(z) / ((EXIT[0] - SPAWN[0]) * CS)); // parte do trajeto que falta, para a linha do tempo da tela
const chefeNaTela = z => z.bola ? { especie: null, escudo: z.bola.esc > 0 ? +(z.bola.esc / z.bola.escMax).toFixed(3) : null, fase: z.bola.fase === 'anda' ? null : z.bola.fase, rumo: z.bola.dx || z.bola.dy ? [z.bola.dx, z.bola.dy] : null } : ({ especie: z.especie || null, escudo: z.mola ? +(Math.max(0, z.mola.esc) / z.mola.escMax).toFixed(3) : null, fase: z.mola ? z.mola.fase : null, cai: z.mola && (z.mola.fase === 'mira' || z.mola.fase === 'voo') ? [z.mola.c, z.mola.r, +Math.max(0, z.mola.t).toFixed(2)] : null });
const CENTRO = (c, r) => ({ x: cc(c, r).x, y: cc(c, r).y, tc: c, tr: r });
const restoAte = z => z.especie === 'rainha' ? (1 - z.voo / RAINHA.dura) * Math.max(1, G.D[SPAWN[1]][SPAWN[0]]) * CS : z.bonus ? (DOURADO_T - z.voo) * z.speed : z.voa ? dist2d(cc(EXIT[0], EXIT[1]).x - z.x, cc(EXIT[0], EXIT[1]).y - z.y) : G.D[z.tr][z.tc] * CS + dist2d(cc(z.tc, z.tr).x - z.x, cc(z.tc, z.tr).y - z.y); // quanto falta até a saída
// vento: empurra o bicho de volta pelo caminho que ele já andou. Cada bicho aguenta poucos empurrões, senão nunca sairia.
const podeEmpurrar = z => !z.voa && !z.mola && !rolando(z) && !temTraco(z, 'vento') && !noAr(z) && !(z.maldito > G.time) && !(z.limpo > G.time) && !(z.vento > G.time) && (z.empurroes || 0) < 4 + (z.maisVento || 0);
function empurra(z, d) {
  if (z.mola || rolando(z)) return; // só a quebra do escudo joga ele para trás
  if (z.kind === 'chefe') d *= .35;
  while (d > 0 && z.rastro.length) {
    const [c, r] = z.rastro[z.rastro.length - 1];
    if (G.occ[r][c]) { z.rastro = []; break; }
    const p = cc(c, r), dx = p.x - z.x, dy = p.y - z.y, dist = dist2d(dx, dy);
    if (dist > d) { z.x += dx / dist * d; z.y += dy / dist * d; break; }
    z.x = p.x; z.y = p.y; d -= dist; z.rastro.pop(); z.tc = c; z.tr = r;
  }
}
// onde cada torre ficaria; null quando nada sairia do lugar
function planoReorganiza() {
  const fora = []; if (G.mapa !== 'g' || FORMA) for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (muro(c, r)) fora.push([c, r]);
  const g = { cols: COLS, rows: ROWS, spawn: SPAWN, exit: EXIT, area, veda: FORMA && FORMA.veda || [], rota: !!(FORMA && FORMA.rota), alto: FORMA && FORMA.alto || [], morro: TABULEIROS.MORRO, pedras: [...fora, ...(G.desafio?.pedras || []), ...G.velhas, ...G.entulhos.map(e => [e.c, e.r])] };
  let m = reorganiza(G.towers, g); // sobrou muralha antiga: testa também sem ela, e fica o que machuca mais
  if (G.velhas.length) { const s = reorganiza(G.towers, { ...g, pedras: g.pedras.filter(p => !G.velhas.includes(p)), minimo: pathCells().length }); if (s.lugar && s.nota > m.nota) m = { ...s, semVelhas: true }; }
  return m.semVelhas || G.towers.some(t => { const [c, r] = m.lugar.get(t.id); return c !== t.c || r !== t.r; }) ? m : null;
}
// as torres trocam de lugar e quem ainda está vivo volta para a entrada, com a vida que tinha; quem morreu não volta
function reorganizaTudo(m) {
  const movs = []; if (m.semVelhas) { for (const [c, r] of G.velhas) G.occ[r][c] = 0; G.velhas = []; }
  for (const t of G.towers) G.occ[t.r][t.c] = 0;
  for (const t of G.towers) {
    const [c, r] = m.lugar.get(t.id), p = cc(c, r);
    movs.push({ id: t.id, x: t.x, y: t.y }); Object.assign(t, { c, r, x: p.x, y: p.y, cd: 0 }); G.occ[r][c] = t.id;
  }
  recompute();
  const voltam = G.zombies.slice().sort((a, b) => a.rastro.length - b.rastro.length).reverse().map(z => ({ ...z, rastro: null, empurroes: 0, vento: 0, ritmo: .8, pausa: 0, voo: 0 }));
  G.queue.unshift(...voltam); G.zombies = []; G.spawnT = 2.5;
  ev({ type: 'magia', movs });
}
const torresPerto = (z, raio) => G.towers.filter(t => dist2d(z.x - t.x, z.y - t.y) <= raio);
const protegida = t => G.towers.some(i => tem(i, 'isolante') && Math.abs(i.c - t.c) <= 2 && Math.abs(i.r - t.r) <= 2);
const abrigada = t => G.wave >= MUNDO_DE && G.towers.some(a => a.cam === 'aurora' && a.grau >= 5 && a !== t && dist2d(a.x - t.x, a.y - t.y) <= a.range);
const desliga = (t, s) => { if (!t.mae && !protegida(t) && !(t.off > G.time + s) && !abrigada(t)) t.off = Math.max(t.off, G.time + encurta(t, s)); };
function poderes(z, novos) {
  const p = z.p, ciclo = s => Math.floor(z.idade / s) !== Math.floor((z.idade - DT) / s);
  z.idade += DT; z.campo += DT; if (z.kind === 'chefe' && !z.cansou && z.campo > CANSA_DE) { z.cansou = 1; say('sistema', `${z.necro ? 'o Ressuscitador' : z.especie ? NOVOS[z.especie].nome : criatura(z.lote, z.bi)[0]} cansou: a cada segundo leva mais dano`); }
  if (z.necro) ressuscita(z); else if (z.cornu) cornucopia(z);
  if (z.bicho && (z.kind === 'chefe' || z.sub)) poderDeRei(z, novos, ciclo);
  if (z.car && !z.doido && z.hp < z.maxhp * .3 && temTraco(z, 'surto')) { z.doido = 1; z.speed *= 2; }
  const antes = z.imune;
  z.imune = z.idade < z.imuneAte || (p.ciclo ? z.idade % p.ciclo[1] > p.ciclo[1] - p.ciclo[0] : false);
  if (antes && !z.imune && p.ciclo && p.divide && !z.filho && !z.dissolvido) { p.divide = 0; novos.push(nasce({ ...z, hp: z.hp * .5, maxhp: z.maxhp * .5, filho: 1, reward: 1 }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); z.hp *= .5; z.maxhp *= .5; }
  z.invis = !z.visto && ((p.sombra && z.idade % 5 > 3) || (p.oculto && !G.towers.some(t => t.type === 'ice' && t.off <= G.time && dist2d(z.x - t.x, z.y - t.y) <= t.range)));
  if (p.regen && !(z.semCura > G.time)) z.hp = Math.min(z.maxhp, z.hp + z.maxhp * p.regen * DT);
  if (p.cura && ciclo(2)) for (const o of G.zombies) if (o !== z && !(o.semCura > G.time) && !(o.curadoEm > G.time - 1.95) && dist2d(o.x - z.x, o.y - z.y) <= 70) { o.hp = Math.min(o.maxhp, o.hp + o.maxhp * p.cura); o.curadoEm = G.time; } // cura não acumula: com vários curandeiros juntos a horda ficava imortal
  if (p.pulso && ciclo(p.pulso)) { for (const t of torresPerto(z, 85)) desliga(t, 2); ev({ type: 'pulso', x: z.x, y: z.y, r: 85 }); }
  if (p.febre && ciclo(p.febre)) { for (const t of G.towers) if (t.type === 'ice' && !tem(t, 'frio')) desliga(t, 4); ev({ type: 'pulso', x: z.x, y: z.y, r: 140 }); }
  if (p.solta && !z.dissolvido && ciclo(p.solta) && (z.soltou || 0) < 12) { z.soltou = (z.soltou || 0) + 1; novos.push(nasce(inimigo(z.lote, 0, z.maxhp / 40, waveInfo(G.wave).speed, 1, { filho: 1, rastro: z.rastro }), { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); }
  if (p.teleporta && !z.visto && !(z.maldito > G.time) && ciclo(p.teleporta) && !(G.boost.ate.gelo > G.time) && !(G.boost.ate.quarentena > G.time && isolavel(z))) { let c = z.tc, r = z.tr; for (let i = 0; i < 3 && G.D[r][c] > 1; i++) { z.rastro.push([c, r]); [c, r] = nextCell(c, r); } Object.assign(z, CENTRO(c, r)); }
  for (const t of G.towers) {
    if (Math.abs(t.x - z.x) > 44 || Math.abs(t.y - z.y) > 44 || z.tocou.includes(t.id)) continue;
    if (p.faisca) desliga(t, p.faisca);
    const salva = (p.acido || p.entope || p.ferrugem) && protegida(t);
    if (p.acido && !salva) t.down = Math.max(t.down, G.time + encurta(t, p.acido));
    if (p.entope && !salva) t.lento = G.time + p.entope;
    if (p.ferrugem && !salva && t.lvl > 0 && (z.roeu || 0) < 3) { t.lvl--; calcula(t); z.roeu = (z.roeu || 0) + 1; say('sistema', `a ferrugem tirou um estágio de ${TOWERS[t.type].nome} #${t.id}`, t.c, t.r); }
    z.tocou.push(t.id);
  }
}
// pular parede: se do outro lado de uma torre o caminho fica bem mais curto, o bicho salta (uma vez só)
function tentaPulo(z) {
  if (z.pulou && !z.podePular || z.visto || !(z.podePular || z.p.pula || (z.p.pulaFerido && z.hp < z.maxhp / 2))) return false;
  for (const [dc, dr] of DIRS) {
    const wc = z.tc + dc, wr = z.tr + dr, lc = z.tc + 2 * dc, lr = z.tr + 2 * dr;
    if (inb(lc, lr) && G.occ[wr][wc] > 0 && !G.occ[lr][lc] && G.D[lr][lc] <= G.D[z.tr][z.tc] - 6) { z.pulou = 1; z.podePular = 0; z.rastro = []; z.tc = lc; z.tr = lr; ev({ type: 'pulo', x: z.x, y: z.y, x2: lc * CS + CS / 2, y2: lr * CS + CS / 2, nome: criatura(z.lote, z.bi)[0] }); return true; }
  }
  return false;
}
// a lentidão do gelo num bicho: vale para o tiro comum e para o raio da torre mãe
function gela(z, t) {
  const geleira = t.cam === 'geleira' && t.grau >= 3;
  if (t.slow && !z.imune && !z.voa && !noAr(z) && (!semGelo(z) || geleira && z.antigelo)) { const f = z.antigelo || temTraco(z, 'gelo') ? (geleira || !z.antigelo ? (1 + t.slow) / 2 : 1) : z.p.termo && !tem(t, 'frio') ? (t.quente ? (1 + t.slow) / 2 : 1) : t.slow; if (f < 1) { if (z.slowF === 1 && t.type === 'ice') t.xp += 1; z.slowF = Math.min(z.slowF, z.kind === 'chefe' ? Math.max(f, .4) : f); /* chefão resiste ao gelo, senão a horda se arrasta por minutos */ z.slowLeft = Math.max(z.slowLeft, t.slowT); } }
}
// a torre mãe solta o especial de uma das torres que engoliu (em rodízio) e, a cada 15 s, todos juntos
const ESP_CADA = 2.5, SUPER_CADA = 15, SUPER_BONUS = 1.5;
const ESPECIAIS = { arrow: 'flechas', gun: 'misseis', ice: 'gelo', cannon: 'meteoro', sniper: 'laser', push: 'tornado' };
// quantos segundos do dano por segundo da mãe cada especial tira de cada bicho atingido
const ESP_DANO = { flechas: .5, misseis: .8, gelo: .4, meteoro: 1, laser: 2, laserResto: .7, tornado: .3 };
const FLECHAS_RAIO = 70, MISSEIS_MAX = 8, GELO_LARG = 30, METEORO_RAIO = 80, LASER_LARG = 18, TORNADO_RAIO = 70;
function especial(t, vidaRef, turbo) {
  if (t.isca || t.off > G.time && !turbo) return;
  const alc = alcanceDe(t);
  const vistos = G.zombies.filter(z => !z.voa && !z.invis && !z.morto && dist2d(z.x - t.x, z.y - t.y) <= alc);
  if (!vistos.length) return; // os relógios só andam com bicho no alcance
  t.esp = (t.esp ?? ESP_CADA) - DT; t.sup = (t.sup ?? SUPER_CADA) - DT;
  const tudo = t.sup <= 0;
  if (!tudo && (t.esp > 0 || t.sup < .5)) return; // colado no especial grande, o pequeno espera
  const tipos = Object.keys(ESPECIAIS).filter(k => !t.mae.tipos || t.mae.tipos.includes(k));
  let solta = tipos;
  if (tudo) { t.sup += SUPER_CADA; t.esp = ESP_CADA; }
  else { t.esp += ESP_CADA; t.vez = t.vez || 0; solta = [tipos[t.vez++ % tipos.length]]; }
  vistos.sort((a, b) => restoAte(a) - restoAte(b));
  const D = t.dmg / t.rate * (tudo ? SUPER_BONUS : 1), partes = [];
  for (const tipo of solta) { const p = golpe(ESPECIAIS[tipo], t, vistos.filter(z => !z.morto), D, vidaRef, alc); if (p) partes.push(p); }
  G.zombies = G.zombies.filter(z => !z.morto);
  if (partes.length) ev({ type: 'especial', tower: t.id, alc: Math.round(alc), qual: tudo ? 'tudo' : partes[0].q, x: t.x, y: t.y, partes });
}
function golpe(q, t, vivos, D, vidaRef, alc) {
  if (!vivos.length) return null;
  const chao = () => G.zombies.filter(z => !z.voa && !z.morto && dist2d(z.x - t.x, z.y - t.y) <= alc), R = Math.round;
  const ferir = (z, f) => { const tirou = fere(z, { ...t, dmg: D * f, fura: 1 }); t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10; if (z.hp <= 0) abate(z, t); };
  const emVolta = (a, raio) => chao().filter(z => dist2d(z.x - a.x, z.y - a.y) <= raio);
  // linha da mãe até o fim do alcance, passando pelo alvo
  const ate = a => { const d = dist2d(a.x - t.x, a.y - t.y) || 1; return { x: t.x + (a.x - t.x) / d * alc, y: t.y + (a.y - t.y) / d * alc }; };
  const naLinha = (b, larg) => { const dx = b.x - t.x, dy = b.y - t.y, n = dx * dx + dy * dy || 1; return chao().filter(z => { const k = Math.max(0, Math.min(1, ((z.x - t.x) * dx + (z.y - t.y) * dy) / n)); return dist2d(z.x - t.x - dx * k, z.y - t.y - dy * k) <= larg; }); };
  const area = (a, raio) => ({ q, x: R(a.x), y: R(a.y), r: raio });
  if (q === 'flechas') {
    const p = area(vivos[0], FLECHAS_RAIO);
    for (const z of emVolta(p, p.r)) ferir(z, ESP_DANO.flechas);
    return p;
  }
  if (q === 'misseis') {
    const alvos = vivos.slice(0, MISSEIS_MAX), para = alvos.map(z => [R(z.x), R(z.y)]);
    for (const z of alvos) ferir(z, ESP_DANO.misseis);
    return { q, ate: para };
  }
  if (q === 'gelo') {
    const b = ate(vivos[0]);
    for (const z of naLinha(b, GELO_LARG)) { ferir(z, ESP_DANO.gelo); if (!z.morto) gela(z, t); }
    return { q, x2: R(b.x), y2: R(b.y) };
  }
  if (q === 'meteoro') {
    let alvo = vivos[0], mais = 0;
    for (const a of vivos) { let n = 0; for (const z of vivos) if (dist2d(z.x - a.x, z.y - a.y) <= METEORO_RAIO) n++; if (n > mais) { mais = n; alvo = a; } }
    const p = area(alvo, METEORO_RAIO);
    for (const z of emVolta(p, p.r)) ferir(z, ESP_DANO.meteoro);
    return p;
  }
  if (q === 'laser') {
    const alvo = vivos.reduce((a, z) => z.hp > a.hp ? z : a), b = ate(alvo), ax = R(alvo.x), ay = R(alvo.y);
    for (const z of naLinha(b, LASER_LARG)) ferir(z, z === alvo ? ESP_DANO.laser : ESP_DANO.laserResto);
    return { q, x2: R(b.x), y2: R(b.y), ax, ay };
  }
  const p = area(vivos[0], TORNADO_RAIO);
  for (const z of emVolta(p, p.r)) {
    ferir(z, ESP_DANO.tornado);
    if (!z.morto && t.empurra && podeEmpurrar(z)) { empurra(z, t.empurra); z.falta = restoAte(z); z.vento = G.time + 2.5; z.empurroes = (z.empurroes || 0) + 1; t.xp += 1.5; }
  }
  return p;
}
// Maldição do Mago: em vez de tirar vida, deixa quem o enfeitiçado toca com as defesas menores, para todas as torres baterem juntas.
// Não soma entre magos: vale a maior. Quem tem couraça ou resistência fica com ela menor; quem não tem defesa nenhuma leva a mais. Uma coisa ou outra
const MALD_FRACO_DURA = 4;
const enfraquecido = z => (z.defAte > G.time ? z.defMenos : 0);
// couraça ou resistência valendo agora (escudo temporário e invisibilidade não contam)
const temDefesa = z => z.p.arm > 0 || (z.car ? z.car.some(k => CAR.T[k].g === 'Resistência') : false) || !!z.res || (!!z.p.elo && G.zombies.filter(o => o !== z && o.p.elo && dist2d(o.x - z.x, o.y - z.y) <= 60).length >= 2) || (!!z.p.tapete && G.zombies.some(o => o !== z && dist2d(o.x - z.x, o.y - z.y) <= 90));
const passaPor = (fracao, z) => 1 - (1 - fracao) * (1 - enfraquecido(z)); // fatia do dano que atravessa uma resistência
const exposto = z => { const m = enfraquecido(z); return (m && !temDefesa(z) ? 1 + m : 1) * cansaco(z) * (z.marcado > G.time ? 1.15 : 1) * (z.p.placas || z.janela ? guardaDoRei(z) : 1) * (z.bola ? cascoDaBola(z) : 1); };
// CANSAÇO (chefe cai em 2 ou 3 minutos, até contra a torre mãe sozinha). Depois de CANSA_DE segundos em campo
// o chefe leva cada vez mais dano: dobra a cada CANSA_DOBRA segundos.
const CANSA_DE = 75, CANSA_DOBRA = 10;
const cansaco = z => (z.kind === 'chefe' || z.sub) && z.campo > CANSA_DE ? Math.pow(2, (z.campo - CANSA_DE) / CANSA_DOBRA) : 1;
function fere(z, t) {
  if (tem(t, 'frio') && z.p.brasa) z.acendeu = 1;
  if (z.imune && !t.fura && !tem(t, 'rompe') && !(t.cam === 'terremoto' && t.grau >= 3)) return 0;
  if (z.semMagia && t.type === 'mage' && !t.mae) return 0;
  let d = t.dmg;
  if (t.ap && t.ap.dano) d *= 1 + t.ap.dano;
  if (t.nuvem > G.time && t.debuff === 'fraca') d *= .5;
  if (z.mt) { const m = t.mae ? z.mt.mae : z.mt[t.type]; d *= m < 1 ? passaPor(m, z) : m; }
  if (t.grau) d *= golpeDoCaminho(z, t);
  if (z.res === t.type && !t.mae && !tem(t, 'anti')) d *= passaPor(.4, z);
  if (tem(t, 'broca') && z.p.arm) { z.p.arm = 0; z.voltou = 1; }
  if (tem(t, 'cauterio')) z.semCura = G.time + 3;
  if (tem(t, 'solvente')) z.dissolvido = true;
  if (tem(t, 'anti') && z.herdado) { for (const k of z.herdado) delete z.p[k]; z.herdado = null; }
  if (z.p.arm && !t.fura) d = Math.max((t.fator || 1) * CASCA, d - (t.fator || 1) * CASCA * z.p.arm * (1 - Math.min(1, (t.perfura || 0) + (t.ap ? t.ap.perf : 0))) * (1 - enfraquecido(z)));
  if (z.p.elo && !tem(t, 'solvente') && G.zombies.filter(o => o !== z && o.p.elo && dist2d(o.x - z.x, o.y - z.y) <= 60).length >= 2) d *= passaPor(.5, z);
  if (z.p.tapete && !tem(t, 'solvente')) d *= passaPor(1 - Math.min(.7, .12 * G.zombies.filter(o => o !== z && dist2d(o.x - z.x, o.y - z.y) <= 90).length), z);
  if (z.sugado > G.time) d *= 1 + (z.fraco || 0);
  d *= exposto(z) * temperou();
  const tirou = Math.min(z.hp, d); z.hp -= d; if (ESC.canhao && z.esc && t.type === 'cannon' && !t.mae) z.esc = { ...z.esc, u: z.esc.u * (1 - ESC.canhao * tirou / z.maxhp) };
  z.por[t.type] = (z.por[t.type] || 0) + tirou;
  if (z.p.camaleao && !z.res && z.hp < z.maxhp * .7) z.res = Object.keys(z.por).sort((a, b) => z.por[b] - z.por[a])[0];
  if (z.p.cascaCai && z.p.arm && z.hp < z.maxhp / 2) { z.p.arm = 0; z.speed *= 1.4; }
  if (z.p.cascaVolta && !z.voltou && z.hp < z.maxhp / 2) { z.voltou = 1; z.imuneAte = z.idade + 3; }
  if (z.p.brasa && !z.acendeu && z.hp < z.maxhp / 2) { z.acendeu = 1; z.speed *= 1.5; }
  if (z.p.quartos) { const q = Math.ceil(4 * z.hp / z.maxhp); if (q < (z.quarto ?? 4) && z.hp > 0) z.imuneAte = z.idade + z.p.quartos; z.quarto = q; }
  return tirou;
}
// quem está no alcance de uma suporte ligada leva o melhor de cada atributo
function apoia() {
  const fontes = G.towers.filter(s => soApoia(s) && s.off <= G.time);
  for (const s of fontes) s.cobre = 0;
  for (const t of G.towers) {
    t.ap = null; if (soApoia(t)) continue;
    if (t.mae && t.mae.v >= 2 && (t.vel || t.perf || t.ouro || t.alc)) t.ap = { vel: t.vel, perf: t.perf, ouro: t.ouro, alc: t.alc, dano: 0, santo: 0, de: t.ouro ? t : null }; // o que ela devorou das Suportes
    for (const s of fontes) if (dist2d(s.x - t.x, s.y - t.y) <= s.range) {
      s.cobre++; const a = t.ap || (t.ap = { vel: 0, perf: 0, ouro: 0, alc: 0, dano: 0, santo: 0, de: null });
      a.vel = Math.max(a.vel, s.vel); a.perf = Math.max(a.perf, s.perf); a.alc = Math.max(a.alc, s.alc); if (s.reforco > a.dano) a.dano = s.reforco; if (s.cam === 'santuario') a.santo = Math.max(a.santo, s.grau); if (s.ouro > a.ouro) { a.ouro = s.ouro; a.de = s; }
      if (s.bradoAte > G.time) a.brado = 1;
    }
    if (t.ap && t.ap.brado) { t.ap.dano += BRADO_DANO; t.ap.alc += BRADO_ALCANCE; t.ap.ouro += BRADO_OURO; }
    if (t.ap) t.ap.alc = Math.min(t.ap.alc, alcanceTeto() / t.range - 1); // o apoio também não passa do teto
  }
}
// cada torre de gelo que acerta deixa uma camada de cristal por 4 s; quanto mais camadas, mais cada uma rende (+10%)
const CRISTAL_DURA = 4, CRISTAL_TETO = .006;
function cristaliza() {
  const vidaRef = (G.escada && ESC.xp ? fatorEsc(G.wave) : 1) * waveInfo(G.wave).hp * bonusDinheiro() * G.pressao, porId = new Map(G.towers.map(t => [t.id, t]));
  for (const z of [...G.zombies]) {
    if (!z.cristais || z.morto) continue;
    const vivas = []; let soma = 0;
    for (const [id, c] of z.cristais) if (c.ate > G.time && porId.has(id)) { vivas.push([porId.get(id), c]); soma += c.f; } else z.cristais.delete(id);
    if (!vivas.length || z.imune) continue;
    const taxa = Math.min(CRISTAL_TETO, soma * (1 + .1 * (vivas.length - 1))) * (z.cubo > G.time ? 2 : 1) * (z.necro ? .45 : z.kind === 'chefe' ? .25 : 1) * (z.res === 'ice' ? passaPor(.4, z) : 1) * exposto(z);
    const tirou = Math.min(z.hp, z.maxhp * taxa * temperou() * pct() * (z.mt ? Math.min(2, z.mt.ice) : 1) * DT); z.hp -= tirou;
    for (const [t, c] of vivas) { const parte = tirou * c.f / soma; t.dano += parte; G.porTipo[t.type].dano += parte; t.xp += parte / vidaRef * 10; }
    if (z.hp <= 0) abate(z, vivas[0][0]);
  }
  G.zombies = G.zombies.filter(z => !z.morto);
}
function abate(z, t) {
  if (z.bola && z.bola.esc > 0) { z.hp = .01; return; } // entrando de casco fechado: não cai antes de se apresentar
  if (z.mola && z.mola.esc > 0) { z.hp = .01; return; } // com escudo ele não morre: o golpe inteiro vai para o escudo
  if (z.car && !z.levantou && !(z.sugado > G.time) && t.type !== 'mage' && temTraco(z, 'morto')) { z.levantou = 1; z.hp = z.maxhp * .4; z.imune = true; z.imuneAte = z.idade + 1; ev({ type: 'levanta', x: z.x, y: z.y }); return; }
  z.morto = 1; G.money += z.reward; G.stats.kills++; t.kills++; G.porTipo[t.type].abates++; morreu(z);
  if (t.ap && t.ap.de) { let extra = Math.round(z.reward * t.ap.ouro);
    if (nova()) { G.troco = (G.troco || 0) + z.reward * t.ap.ouro; extra = Math.floor(G.troco); G.troco -= extra; } // bicho que paga 1 não pode arredondar o bônus para 100% ou 0
    G.money += extra; t.ap.de.ganhou = (t.ap.de.ganhou || 0) + extra; }
  if (t.grau >= 5) { if (t.cam === 'carrasco') t.cd = 0; if (t.cam === 'eclipse') t.lua = Math.min(1.6, (t.lua || 1) + .02); }
}
function tick() {
  G.tick++; G.time += DT;
  if (G.phase === 'running') {
    G.spawnT -= DT;
    if (G.queue.length && G.spawnT <= 0 && G.zombies.length < (nova() ? TETO_NOVO : TETO_VIVOS)) {
      const z = G.queue.shift(), p = cc(SPAWN[0], SPAWN[1]), nx = nextCell(SPAWN[0], SPAWN[1]);
      G.zombies.push(nasce(z, { x: p.x, y: p.y, tc: nx[0], tr: nx[1] })); G.spawnT = (nova() ? Math.max(G.spawnT, -DT) : 0) + (z.gap || (waveInfo(G.wave).interval * (z.ritmo || 1) + (z.pausa || 0)) * (G.folga || 1));
      if (z.kind === 'chefe' && G.turboDoRei) { G.turboDoRei = 0; G.boost.ate.turbo = Math.max(G.boost.ate.turbo, G.time + 4); }
      if (z.bonus) { ev({ type: 'bonus' }); say('sistema', `PASSARINHO DOURADO no ar! Ele dá voltas por ${DOURADO_T} s: derrube antes que fuja e ganhe o buster triplo`); }
      else if (z.agouro) say('sistema', 'AGOUREIRO no ar! Ele enfraquece as torres por onde passa');
      else if (z.especie) say('sistema', `${NOVOS[z.especie].nome.toUpperCase()} entrou! ${NOVOS[z.especie].texto}`);
      else if (z.voa) say('sistema', `VOADOR no ar! Ele puxa o tiro das torres e cobre o bando veloz. Derrube para ganhar +1 ${BOOSTERS[z.premio].nome}`);
    }
  }
  for (let i = (G.cuspidas || []).length - 1; i >= 0; i--) { // o que o Ressuscitador cuspiu aterrissa; se fecharam a casa enquanto ele vinha pelo ar, cai na mais perto que tenha saída
    const k = G.cuspidas[i]; if (G.time < k.t) continue; G.cuspidas.splice(i, 1);
    [k.c, k.r] = casaAberta(k.c, k.r); const p = cc(k.c, k.r), nx = nextCell(k.c, k.r); G.zombies.push(nasce(k.dados, { x: p.x, y: p.y, tc: nx[0], tr: nx[1] }));
  }
  const novos = [], gelado = G.boost.ate.gelo > G.time, turbo = G.boost.ate.turbo > G.time;
  const radares = G.towers.filter(t => (tem(t, 'radar') || t.cam === 'aurora' && t.grau >= 3) && t.off <= G.time);
  for (let i = G.zombies.length - 1; i >= 0; i--) {
    const z = G.zombies[i]; if (z.mola || z.bola) z.antes = z.hp; z.visto = radares.some(t => dist2d(z.x - t.x, z.y - t.y) <= t.range); poderes(z, novos);
    if (z.p.troca) { const tipos = Object.keys(TOWERS).filter(k => !TOWERS[k].apoio); z.res = tipos[Math.floor(z.idade / z.p.troca) % tipos.length]; }
    if (z.slowLeft > 0) { z.slowLeft -= DT; if (z.slowLeft <= 0) z.slowF = 1; }
    let step = z.parado > G.time ? 0 : furia() * z.speed * z.slowF * (z.p.ferido || z.p.asas ? ritmoDoRei(z) : 1) * DT * (gelado ? (z.kind === 'chefe' ? .4 : 0) : 1) * (z.cubo > G.time ? 0 : 1);
    if (G.boost.ate.quarentena > G.time && isolavel(z)) step = 0;
    if (z.bonus) { // dá voltas no mapa; o Gelo total segura ele no ar e para a contagem
      if (!gelado) z.voo += DT;
      if (z.voo >= DOURADO_T) { G.zombies.splice(i, 1); ev({ type: 'fugiu', x: z.x, y: z.y }); say('sistema', 'o PASSARINHO DOURADO fugiu com o buster triplo'); }
      else { Object.assign(z, rotaDourado(z.voo)); z.tc = Math.floor(z.x / CS); z.tr = Math.floor(z.y / CS); }
      continue;
    }
    if (z.agouro) { agoureiro(z, gelado || z.cubo > G.time ? 0 : DT, i); continue; }
    if (z.aereo) { voaNovo(z, i, step, novos, gelado); continue; }
    if (z.mola && andaMola(z, gelado)) continue;
    if (z.bola && andaBola(z, gelado)) continue;
    if (z.voa) { // voa sem olhar o labirinto: atrás do bando dele e, sem bando, até a saída
      const a = rumoDaIsca(z), dx = a.x - z.x, dy = a.y - z.y, dist = dist2d(dx, dy), passo = gelado ? 0 : a.vel * DT;
      if (a.sai && dist <= passo) { G.zombies.splice(i, 1); ev({ type: 'fugiu', x: z.x, y: z.y }); say('sistema', `o voador escapou levando o ${BOOSTERS[z.premio].nome}`); }
      else { if (dist > 0) { const s = Math.min(1, passo / dist); z.x += dx * s; z.y += dy * s; } z.tc = Math.floor(z.x / CS); z.tr = Math.floor(z.y / CS); }
      continue;
    }
    if (z.maldito > G.time) { empurra(z, step); continue; } // amaldiçoado volta pelo caminho que já fez
    while (step > 0) {
      const t = cc(z.tc, z.tr), dx = t.x - z.x, dy = t.y - z.y, dist = dist2d(dx, dy);
      if (dist > step) { z.x += dx / dist * step; z.y += dy / dist * step; break; }
      z.x = t.x; z.y = t.y; step -= dist;
      if (z.tc === EXIT[0] && z.tr === EXIT[1]) { G.zombies.splice(i, 1); escapou(z); break; }
      z.rastro.push([z.tc, z.tr]); if (z.rastro.length > 12) z.rastro.shift();
      if (tentaPulo(z)) continue;
      const nx = nextCell(z.tc, z.tr); z.tc = nx[0]; z.tr = nx[1];
    }
  }
  G.zombies.push(...novos);
  const total = Math.max(1, (pathCells().length - 1) * CS);
  for (const z of G.zombies) { z.falta = restoAte(z); if (!z.voa) G.avanco = Math.max(G.avanco, 1 - z.falta / total); }
  const vidaRef = (G.escada && ESC.xp ? fatorEsc(G.wave) : 1) * waveInfo(G.wave).hp * bonusDinheiro() * G.pressao; // 10 XP = a vida de um inimigo comum desta horda
  apoia();
  const iscas = G.zombies.filter(ehIsca);
  for (const t of G.towers) { const a = alcanceDe(t); t.isca = !soApoia(t) && iscas.some(z => dist2d(z.x - t.x, z.y - t.y) <= a); }
  purifica(); cristaliza();
  for (const t of G.towers) {
    if (t.down) { const ativo = t.down > G.time; if (ativo !== !!t.caida) { t.caida = ativo; calcula(t); } }
    if (t.mae) especial(t, vidaRef, turbo);
    t.cd -= DT; if (soApoia(t) || t.cd > 0 || (t.off > G.time && !turbo)) continue;
    // alvo: o mais adiantado que dá para ferir; escudo fechado só se não houver outro
    const [vistos, ar] = mira(t, t.cam === 'prisma' && t.grau >= 3 ? (t.grau >= 5 ? 3 : 2) : t.alvos);
    if (!vistos.length && !ar.length) continue; t.cd = (Math.ceil(t.rate / t.fator * (turbo ? .5 : t.lento > G.time || t.nuvem > G.time && t.debuff === 'lenta' ? 2 : 1) / (1 + (t.ap ? t.ap.vel : 0)) / calorDe(t) / DT - 1e-6) * t.fator - .5) * DT;
    const mortos = G.stats.kills;
    const nova = t.mae && t.mae.v >= 2, atingidos = nova && t.aoe ? new Set() : null; // na mãe a explosão alcança mais bichos, mas cada um leva um tiro só por salva
    const bate = (o, parte) => { if (o.morto) return; const tirou = fere(o, { ...t, grau: 0, dmg: t.dmg * parte }); t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10; if (o.hp <= 0) abate(o, t); };
    for (const tg of vistos.concat(ar)) {
      ev({ type: 'shot', mae: !!t.mae, tower: t.id, alvo: tg.id, kind: t.mae && TOWERS[t.type].apoio ? 'arrow' : t.type, x1: t.x, y1: t.y, x2: tg.x, y2: tg.y, aoe: t.aoe, voa: tg.voa });
      const alvos = t.aoe && !tg.voa ? G.zombies.filter(z => !z.voa && dist2d(z.x - tg.x, z.y - tg.y) <= t.aoe && dentro(t, z)) : [tg];
      for (const z of alvos) {
        if (z.morto || atingidos?.has(z)) continue;
        atingidos?.add(z);
        const tirou = fere(z, t); t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10;
        gela(z, t); if (t.grau) depoisDoTiro(z, t, tg, bate); if (t.cam === 'tornado' && t.grau >= 5) z.maisVento = 2;
        if (t.empurra && z.hp > 0 && podeEmpurrar(z)) { empurra(z, t.empurra); z.falta = restoAte(z); z.vento = G.time + 2.5; z.empurroes = (z.empurroes || 0) + 1; t.xp += 1.5; } // o vento ganha XP empurrando
        if (t.cristal && !z.imune && !semGelo(z)) (z.cristais || (z.cristais = new Map())).set(t.id, { ate: G.time + CRISTAL_DURA, f: t.cristal });
        if (t.suga) suga(z, t, vidaRef);
        if (t.maldAte > G.time && !z.semMagia && !z.imune) { z.defMenos = Math.max(enfraquecido(z), t.maldForca * (z.kind === 'chefe' ? SUGA_CHEFE : 1)); z.defAte = G.time + MALD_FRACO_DURA; }
        if (z.hp <= 0) abate(z, t);
      }
      const principal = !nova || tg === vistos[0]; // estilhaço e plasma da mãe saem uma vez por salva, não um por alvo
      if ((nova ? t.aoe && principal : t.type === 'cannon') && !tg.voa) estilhacos(t, tg, vidaRef);
      if (t.plasma && principal && !tg.voa) { (G.plasmas || (G.plasmas = [])).push({ de: t.id, x: tg.x, y: tg.y, t0: G.time, dura: t.cam === 'eclipse' ? 1 + .3 * t.grau : 1, raio: PLASMA_RAIO * (t.cam === 'eclipse' ? t.lua || 1 : 1), segura: t.cam === 'eclipse' && t.grau >= 3 ? 1 : 0 }); if (G.plasmas.length > PLASMA_MAX) G.plasmas.shift(); }
      if (t.sol && principal && !tg.voa) { (G.sois || (G.sois = [])).push({ de: t.id, x: tg.x, y: tg.y, t0: G.time }); if (G.sois.length > SOL_MAX) G.sois.shift(); }
    }
    especialDoOitavo(t, vistos.filter(z => !z.aereo), ar);
    if (G.stats.kills !== mortos) G.zombies = G.zombies.filter(z => !z.morto);
  }
  queimaPlasma(vidaRef); caminhosNoTempo(vidaRef); oitavo(vidaRef);
  maldicoes(vidaRef);
  escudoDaMola(); pisoDaBola();
  if (G.duplas && G.tick % 10 === 0) duplas(vidaRef);
  novidades();
  if (!G.over && G.phase === 'running' && !G.queue.length && !G.zombies.length && !(G.cuspidas && G.cuspidas.length)) {
    G.phase = 'idle'; const b = premioDo('vitoria', G.wave, 20 + 3 * G.wave); G.money += b; say('sistema', `horda ${G.wave} vencida (+$${GRANA(b)})`); treina(); G.towers.forEach(missoesDeEstagio); if (G.wave >= MUNDO_DE && !G.vazou) missao('limpa', G.wave); consertaPortao(); if (G.wave >= MUNDO_DE && G.wave % 10 === 0 && G.lives < vidaCheia() && G.towers.some(t => t.cam === 'santuario' && t.grau >= 5)) G.lives = Math.min(vidaCheia(), G.lives + 1); G.recorde = Math.max(G.recorde, G.wave); if (G.wave === 100) G.congela = bonusDinheiro(); anotaRecorde(); venceTabuleiro(); G.wave++; medalhaDoBloco(G.wave - 1); talvezCresca(G.wave - 1);
    if (G.bravaNaHorda) { G.bravaNaHorda = false; const p = !G.vazou && premioBrava(G.wave - 1); if (p) { G.boost.cargas[p[0]]++; say('sistema', `horda brava vencida: +1 ${p[1].nome}`); } else say('sistema', G.vazou ? 'horda brava: passou bicho, sem prêmio' : 'horda brava vencida: boosters já estavam cheios'); }
    for (const [id, d] of Object.entries(BOOSTERS)) {
      if (d.fixo) continue;
      if (d.unlock === G.wave) { G.boost.cargas[id] = 1; say('sistema', `Booster liberado: ${d.nome}`); }
      else if (!d.porHorda && G.wave > d.unlock && (G.wave - 1) % 5 === 0) G.boost.cargas[id] = Math.min(tetoDe(id), G.boost.cargas[id] + 1);
    }
    apertou();
    const av = Math.max(0, Math.min(1, G.avanco)), sobe = G.wave <= 15 || G.wave >= MUNDO_DE ? 1 : av < 0.35 ? 1.05 : av < 0.65 ? 1.02 : 1; G.pressao *= sobe; G.ultimoAvanco = Math.round(av * 100);
    say('sistema', `eles chegaram só até ${G.ultimoAvanco}% do caminho${sobe > 1 ? ` · pressão da estratégia +${Math.round((sobe - 1) * 100)}%` : ''}`); salvar();
    const inicioDoBloco = Math.floor((G.wave - 1) / 10) * 10 + 1; if (G.wave > 10 && (G.wave === inicioDoBloco || blocoHorda < inicioDoBloco)) guardaBloco();
    if (G.auto) act({ type: 'start_wave', who: 'auto' });
  }
}
// os alvos de uma torre: os k mais adiantados que ela vê, sem ordenar a multidão inteira, e tudo o que voa ao alcance
function mira(t, k) {
  const alc = alcanceDe(t), a2 = alc * alc, ar = [], top = [], chave = t.cam === 'carrasco' ? z => -z.hp : t.empurra ? z => podeEmpurrar(z) ? 0 : 1 : tem(t, 'rompe') ? () => 0 : z => z.imune ? 1 : 0;
  for (const z of G.zombies) {
    const x = z.x - t.x, y = z.y - t.y; if (x * x + y * y > a2) continue;
    if (z.voa && !z.aereo) { if (!z.morto) ar.push(z); continue; } if (z.invis) continue;
    const c = chave(z), f = z.falta ?? restoAte(z); let i = top.length; while (i > 0 && (top[i - 1].c > c || top[i - 1].c === c && top[i - 1].f > f)) i--;
    if (i < k) { top.splice(i, 0, { c, f, z }); if (top.length > k) top.pop(); }
  }
  return [ar.some(ehIsca) ? [] : top.map(o => o.z), ar];
}
// Febril: acelera enquanto atira, esfria parada
const calorDe = t => { if (t.cam !== 'febril') return 1; const g = t.grau; t.calor = G.time - (t.ultimo ?? -9) > 1.5 ? 1 : Math.min([1.4, 1.7, 2, 2.5, 3][g - 1], (t.calor || 1) + .05); t.ultimo = G.time; return t.calor; };
const PLASMA_RAIO = 75, PLASMA_DURA = 2.5, PLASMA_MAX = 40;
function queimaPlasma(vidaRef) {
  if (!G.plasmas || !G.plasmas.length) return;
  G.plasmas = G.plasmas.filter(p => G.time - p.t0 < PLASMA_DURA * (p.dura || 1));
  for (const p of G.plasmas) {
    const t = G.towers.find(t => t.id === p.de); if (!t) continue;
    const dps = t.dmg * (.06 + .24 * (G.time - p.t0) / (PLASMA_DURA * (p.dura || 1))) * (t.cam === 'eclipse' ? 1.6 : 1); // progressivo: começa fraco e vai esquentando
    for (const z of G.zombies) {
      if (z.voa || z.morto || z.imune || dist2d(z.x - p.x, z.y - p.y) > (p.raio || PLASMA_RAIO) || !dentro(t, z)) continue;
      if (p.segura && z.kind !== 'chefe' && !semGelo(z)) { z.slowF = Math.min(z.slowF, .7); z.slowLeft = Math.max(z.slowLeft, .3); }
      const tirou = Math.min(z.hp, dps * temperou() * DT * exposto(z) * (z.mt ? t.mae ? z.mt.mae : z.mt[t.type] : 1)); z.hp -= tirou; t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10; z.por[t.type] = (z.por[t.type] || 0) + tirou;
      if (z.hp <= 0) abate(z, t);
    }
  }
  G.zombies = G.zombies.filter(z => !z.morto);
}
// ---------- 8º estágio (proposta): um especial por família, fora o tiro normal ----------
const MATA_X = 6, MATA_CAI = .8, MATA_RAIO = 40;                       // Constelação: a cada 5 flechas, uma gigante no mais forte
const LEQUE_PULSOS = 12, LEQUE_PASSO = .15, LEQUE_ABRE = Math.PI / 4;   // Chuva de Aço: leque de 90 graus
const CONGELA_CADA = 12, CONGELA_JUNTA = 4;                            // Zero Absoluto: espera juntar pelo menos 4 (ou o chefe, ou os últimos)
const SOL_MAX = 40, SOL_DPS = .25;                                     // Sol de Bolso: o chão fica quente
const TOR_CADA = 7, TOR_VEL = 110, TOR_VAI = 360, TOR_RAIO = 44, TOR_X = 4, TOR_LONGE = 240, TOR_BEIRA = 20; // Olho do Furacão
const BRADO_CADA = 15, BRADO_DANO = .3, BRADO_ALCANCE = .2, BRADO_OURO = .5; // Cidadela
function golpe8(z, t, dmg, vidaRef) {
  const tirou = fere(z, { ...t, dmg }); t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10;
  if (z.hp <= 0) abate(z, t);
}
// chamado a cada vez que a torre atira
function especialDoOitavo(t, vistos, ar) {
  // a mira só guarda os alvos do tiro: a flecha gigante e a onda de gelo olham todo mundo no alcance
  const noAlcance = () => { const a = alcanceDe(t), a2 = a * a; return G.zombies.filter(z => !z.voa && !z.invis && !z.morto && (z.x - t.x) * (z.x - t.x) + (z.y - t.y) * (z.y - t.y) <= a2); };
  if (t.mata && (t.n8 = (t.n8 || 0) + 1) % t.mata === 0) {
    const z = noAlcance().concat(ar).filter(z => !z.morto && !z.imune).sort((a, b) => b.hp - a.hp)[0];
    if (z) { (G.quedas || (G.quedas = [])).push({ de: t.id, alvo: z.id, x: z.x, y: z.y, em: G.time + MATA_CAI }); ev({ type: 'mata', tower: t.id, alvo: z.id, x: Math.round(z.x), y: Math.round(z.y), dur: MATA_CAI }); }
  }
  if ((t.ate8 || 0) > G.time) return;
  if (t.leque) {
    const z = vistos[0] || ar[0]; if (!z) return;
    const ang = Math.atan2(z.y - t.y, z.x - t.x); t.ate8 = G.time + t.leque;
    (G.rajadas || (G.rajadas = [])).push({ de: t.id, ang, prox: G.time, n: LEQUE_PULSOS });
    ev({ type: 'leque', tower: t.id, x: t.x, y: t.y, ang: +ang.toFixed(3), abre: LEQUE_ABRE, r: Math.round(t.range * (1 + (t.ap ? t.ap.alc : 0))), dur: LEQUE_PULSOS * LEQUE_PASSO });
  } else if (t.congela && vistos.length) {
    const r = t.range * (1 + (t.ap ? t.ap.alc : 0));
    const todos = noAlcance();
    if (todos.length < Math.min(CONGELA_JUNTA, G.zombies.length + G.queue.length) && !todos.some(z => z.kind === 'chefe')) return;
    t.ate8 = G.time + CONGELA_CADA;
    for (const z of G.zombies) {
      if (z.voa || z.morto || z.imune || semGelo(z) || Math.hypot(z.x - t.x, z.y - t.y) > r) continue;
      if (z.kind !== 'chefe' && !z.sub && !z.necro && !(nova() && z.descongela > G.time)) { z.cubo = G.time + t.congela; if (nova()) z.descongela = z.cubo + CUBO_FOLGA; } // chefes não param, mas levam o cristal
      (z.cristais || (z.cristais = new Map())).set(t.id, { ate: G.time + CRISTAL_DURA, f: t.cristal });
    }
    ev({ type: 'zero', tower: t.id, x: t.x, y: t.y, r: Math.round(r) });
  } else if (t.tornado && vistos.length) {
    // nasce no bicho da frente e sobe o caminho ao contrário, na direção da entrada
    const z = vistos[0], p = pathCells().map(([c, r]) => cc(c, r)); let i = 0;
    p.forEach((q, j) => { if (Math.hypot(q.x - z.x, q.y - z.y) < Math.hypot(p[i].x - z.x, p[i].y - z.y)) i = j; });
    // só o trecho que cabe no alcance: ele some na borda, e espera o bicho entrar um pouco mais se ainda não há caminho
    const beira = alcanceDe(t) - TOR_BEIRA, cabe = q => dist2d(q.x - t.x, q.y - t.y) <= beira, volta = p.slice(0, i).reverse(), fim = volta.findIndex(q => !cabe(q)), rota = fim < 0 ? volta : volta.slice(0, fim);
    if (!cabe(z) || !rota.length) return;
    t.ate8 = G.time + t.tornado;
    (G.tornados || (G.tornados = [])).push({ id: ++G.seq, de: t.id, x: z.x, y: z.y, rota: [{ x: z.x, y: z.y }, ...rota], i: 1, andou: 0, t0: G.time, pegou: [] });
    ev({ type: 'tornado', tower: t.id, x: t.x, y: t.y, x2: Math.round(z.x), y2: Math.round(z.y) });
  }
}
// o que continua acontecendo depois do tiro
function oitavo(vidaRef) {
  // roda a cada passo da simulação: o mapa das torres só é montado quando há o que procurar
  const mortos = G.stats.kills; let mapa = null;
  const torre = id => (mapa || (mapa = new Map(G.towers.map(t => [t.id, t])))).get(id);
  G.quedas = (G.quedas || []).filter(q => {
    const t = torre(q.de), alvo = G.zombies.find(z => z.id === q.alvo && !z.morto); if (alvo && t && dentro(t, alvo)) { q.x = alvo.x; q.y = alvo.y; }
    if (G.time < q.em) return true;
    if (t) for (const z of [...G.zombies]) if (!z.morto && Math.hypot(z.x - q.x, z.y - q.y) <= MATA_RAIO && dentro(t, z)) golpe8(z, t, t.dmg * MATA_X, vidaRef);
    ev({ type: 'mata_caiu', tower: q.de, x: Math.round(q.x), y: Math.round(q.y) }); return false;
  });
  G.rajadas = (G.rajadas || []).filter(q => {
    const t = torre(q.de); if (!t) return false;
    if (G.time < q.prox) return true;
    q.prox += LEQUE_PASSO; const r = t.range * (1 + (t.ap ? t.ap.alc : 0));
    for (const z of [...G.zombies]) {
      if (z.morto || z.invis || Math.hypot(z.x - t.x, z.y - t.y) > r) continue;
      let a = Math.atan2(z.y - t.y, z.x - t.x) - q.ang; a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) <= LEQUE_ABRE) golpe8(z, t, t.dmg, vidaRef);
    }
    return --q.n > 0;
  });
  G.sois = (G.sois || []).filter(p => { const t = torre(p.de); return t && G.time - p.t0 < (t.sol || 0); });
  const chaos = G.sois.map(p => { const t = torre(p.de); return { x: p.x, y: p.y, r2: t.aoe * t.aoe, dps: t.dmg * SOL_DPS, dono: t }; });
  if (chaos.length) for (const z of G.zombies) {
    if (z.voa || z.morto || z.imune) continue;
    let dono = null, dps = 0; // chãos quentes não somam: vale o mais forte
    for (const c of chaos) if (c.dps > dps) { const dx = z.x - c.x, dy = z.y - c.y; if (dx * dx + dy * dy <= c.r2 && dentro(c.dono, z)) { dono = c.dono; dps = c.dps; } }
    if (!dono) continue;
    const resiste = (z.res === dono.type ? passaPor(.4, z) : 1) * (z.mt ? (z.mt[dono.type] < 1 ? passaPor(z.mt[dono.type], z) : z.mt[dono.type] ?? 1) : 1) * exposto(z);
    const tirou = Math.min(z.hp, dps * resiste * temperou() * DT); z.hp -= tirou; dono.dano += tirou; G.porTipo[dono.type].dano += tirou; dono.xp += tirou / vidaRef * 10; z.por[dono.type] = (z.por[dono.type] || 0) + tirou;
    if (z.hp <= 0) abate(z, dono);
  }
  G.tornados = (G.tornados || []).filter(o => {
    const t = torre(o.de); if (!t) return false;
    let passo = TOR_VEL * DT;
    while (passo > 0 && o.i < o.rota.length) { const q = o.rota[o.i], d = Math.hypot(q.x - o.x, q.y - o.y); if (d > passo) { o.x += (q.x - o.x) / d * passo; o.y += (q.y - o.y) / d * passo; o.andou += passo; passo = 0; } else { o.x = q.x; o.y = q.y; o.i++; o.andou += d; passo -= d; } }
    for (const z of [...G.zombies]) {
      if (!Array.isArray(o.pegou)) o.pegou = []; // lista, que o salvamento guarda; partida salva antes trazia {} aqui e quebrava o jogo
      if (z.voa || z.morto || o.pegou.includes(z.id) || Math.hypot(z.x - o.x, z.y - o.y) > TOR_RAIO || !dentro(t, z)) continue;
      o.pegou.push(z.id); golpe8(z, t, t.dmg * TOR_X, vidaRef);
      if (z.morto || z.maldito > G.time || z.limpo > G.time || (z.empurroes || 0) >= 6) continue;
      const longe = z.kind !== 'chefe' && (t.jogados = (t.jogados || 0) + 1) % 4 === 0, x1 = z.x, y1 = z.y; // um em cada quatro voa longe
      empurra(z, t.empurra); if (longe) for (let d = t.empurra; d < TOR_LONGE && dentro(t, z); d += 20) empurra(z, 20); // o voo longo acaba na borda do alcance
      z.vento = G.time + 2.5; z.empurroes = (z.empurroes || 0) + 1; t.xp += 1.5;
      ev({ type: 'arremesso', id: z.id, x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(z.x), y2: Math.round(z.y), longe });
    }
    return o.andou < TOR_VAI && o.i < o.rota.length && dentro(t, o);
  });
  if (G.phase === 'running' && G.zombies.length) for (const s of G.towers) {
    // só toca quando tem bicho chegando, para não gastar o chamado à toa
    if (!s.brado || !s.cobre || s.off > G.time || (s.ate8 || 0) > G.time || !G.zombies.some(z => Math.hypot(z.x - s.x, z.y - s.y) <= s.range)) continue;
    s.ate8 = G.time + BRADO_CADA; s.bradoAte = G.time + s.brado;
    ev({ type: 'brado', tower: s.id, x: s.x, y: s.y, r: s.range, dur: s.brado });
  }
  if (G.stats.kills !== mortos) G.zombies = G.zombies.filter(z => !z.morto);
}
// estilhaços do canhão: passam do raio da explosão e ferem quem está em volta, com parte do dano
const ESTILHACO_ALEM = 70, ESTILHACO_DANO = .4, ESTILHACO_MAX = 8;
function estilhacos(t, tg, vidaRef) {
  const perto = G.zombies.filter(z => { if (z.voa || z.morto) return false; const d = dist2d(z.x - tg.x, z.y - tg.y); return d > t.aoe && d <= t.aoe + ESTILHACO_ALEM && dentro(t, z); }).slice(0, t.cam === 'fogos' ? [9, 10, 12, 14, 16][t.grau - 1] : ESTILHACO_MAX);
  if (!perto.length) return;
  ev({ type: 'estilhaco', tower: t.id, x: Math.round(tg.x), y: Math.round(tg.y), ate: perto.map(z => [Math.round(z.x), Math.round(z.y)]) });
  for (const z of perto) {
    const tirou = fere(z, { ...t, dmg: t.dmg * (t.cam === 'fogos' ? .65 : ESTILHACO_DANO) }); t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10;
    if (z.hp <= 0) abate(z, t);
    if (t.cam === 'fogos' && t.grau >= 5) for (const o of G.zombies) if (o !== z && !o.voa && !o.morto && dist2d(o.x - z.x, o.y - z.y) <= 30 && dentro(t, o)) { const d = fere(o, { ...t, grau: 0, dmg: t.dmg * .2 }); t.dano += d; G.porTipo[t.type].dano += d; if (o.hp <= 0) abate(o, t); }
  }
}
// MAGO: suga a vida, deixa o bicho fraco, rouba um coração a cada tantas mortes e amaldiçoa
const almasPrecisa = () => Math.round((G.wave >= MUNDO_DE ? 150 * (nova() ? qtdDe(G.wave) / 1080 : 1) : 15 * multidao(G.wave)) * (G.towers.some(t => t.cam === 'vampiro' && t.grau >= 3) ? .6 : 1)), vidasMax = () => G.towers.some(t => t.cam === 'vampiro' && t.grau >= 5) ? 3 : MAGO_VIDAS_HORDA;
const MAGO_VIDAS_HORDA = 2, SUGA_DURA = .9, SUGA_CHEFE = .25;
const MALD_MAX = 3, MALD_RAIO = 34;
function suga(z, t, vidaRef) {
  if (z.imune || z.semMagia) return;
  z.fraco = z.sugado > G.time ? Math.max(z.fraco || 0, t.fraco) : t.fraco;
  z.sugado = G.time + SUGA_DURA;
  if (z.voa || z.hp <= 0) return;
  // a fatia da vida cheia não soma: vários magos no mesmo bicho dividem o mesmo relógio
  const passou = z.pctEm ? Math.min(t.rate, G.time - z.pctEm) : t.rate; z.pctEm = G.time;
  const tirou = Math.min(z.hp, z.maxhp * t.suga * temperou() * passou * (z.kind === 'chefe' ? SUGA_CHEFE : 1) * (z.res === 'mage' ? passaPor(.4, z) : 1) * pct() * (z.mt ? Math.min(2, z.mt.mage) : 1) * exposto(z));
  z.hp -= tirou; t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10; z.por[t.type] = (z.por[t.type] || 0) + tirou;
}
// morreu sendo sugado: a alma conta. Filhote não conta, senão vira fábrica de vida
function colhe(z) {
  if (!(z.sugado > G.time) || z.filho) return;
  const cheias = almasPrecisa(); G.almas = Math.min(cheias, (G.almas || 0) + 1);
  if (G.almas < cheias || G.lives <= 0 || !G.escada && G.lives >= vidaCheia() || (G.vidasMago || 0) >= vidasMax()) return;
  G.almas = 0; G.vidasMago = (G.vidasMago || 0) + 1; G.lives = G.escada ? G.lives + volume(G.wave) : Math.min(vidaCheia(), +(G.lives + 1).toFixed(2));
  ev({ type: 'coracao', x: Math.round(z.x), y: Math.round(z.y) }); say('sistema', `o Mago roubou uma vida: +1 ♥ (agora ${TABULEIROS.vidas(G.lives)})`);
}
// Maldição: o comum mais adiantado dá meia-volta e morde os amigos. Chefe, subchefe, Ressuscitador e voador nunca; cada bicho uma vez só
const amaldicoavel = (z, t) => (z.kind === 'normal' || z.sub && t && t.cam === 'hipnose' && t.grau >= 5 && !G.subEnfeiticado) && !temTraco(z, 'amuleto') && !z.semMagia && !z.voa && !z.necro && !z.morto && !z.invis && !z.imune && !z.amaldicoado && z.rastro.length >= 2;
function maldicoes(vidaRef) {
  const turbo = G.boost.ate.turbo > G.time;
  let ativos = G.zombies.filter(z => z.maldito > G.time).length;
  for (const t of G.towers) {
    if (!t.maldDura || t.isca || ativos >= MALD_MAX || (t.maldPronto || 0) > G.time || (t.off > G.time && !turbo)) continue;
    // o Senhor do Eclipse amaldiçoa mais de um de uma vez, dentro do mesmo teto
    for (let k = 0; k < (t.maldAlvos || 1) && ativos < MALD_MAX; k++) {
    let alvo = null; for (const z of G.zombies) if (amaldicoavel(z, t) && dentro(t, z) && (!alvo || restoAte(z) < restoAte(alvo))) alvo = z;
      if (!alvo) break;
    if (alvo.sub) G.subEnfeiticado = 1;
    t.maldPronto = G.time + t.maldCd; ativos++;
    Object.assign(alvo, { amaldicoado: true, maldito: G.time + t.maldDura, maldDe: t.id, maldDef: t.maldDef, trava: t.cam === 'hipnose' && t.grau >= 3 ? 1 : 0, praga: t.cam === 'praga' && t.grau >= 5 ? 1 : 0, mordidos: [] });
    ev({ type: 'maldicao', tower: t.id, x1: t.x, y1: t.y, x: Math.round(alvo.x), y: Math.round(alvo.y) });
    }
  }
  for (const z of G.zombies) {
    if (!(z.maldito > G.time) || z.morto) continue;
    for (const o of G.zombies) {
      if (o === z || o.voa || o.morto || o.imune || o.semMagia || o.maldito > G.time || z.mordidos.includes(o.id) || dist2d(o.x - z.x, o.y - z.y) > MALD_RAIO) continue;
      z.mordidos.push(o.id); if (z.trava && o.kind !== 'chefe') o.parado = G.time + 1;
      o.defMenos = Math.max(enfraquecido(o), (z.maldDef || 0) * (o.kind === 'chefe' ? SUGA_CHEFE : 1)); o.defAte = G.time + MALD_FRACO_DURA;
    }
  }
}
// ================= GOLPES COMBINADOS: duas torres encostadas, as duas do 4º estágio em diante =================
// a = a torre de apoio do par, b = a que solta o golpe (nas flechas malditas é a Flecha, que recebe a fraqueza do Mago)
const DUPLAS = [
  { id: 'avalanche', nome: 'Avalanche', a: 'ice', b: 'cannon' }, { id: 'estilhaco', nome: 'Estilhaço', a: 'ice', b: 'sniper' },
  { id: 'nevasca', nome: 'Nevasca', a: 'ice', b: 'push' }, { id: 'maldita', nome: 'Flechas malditas', a: 'mage', b: 'arrow' },
];
const DUPLA_LVL = 3, DUPLA_CD = 20, DUPLA_MAX = 8, DUPLA_SEG = 8, AVALANCHE_AREA = 1.5, AVALANCHE_PRENDE = 1, CACOS_SEG = 3, CACOS_RAIO = 60, NEVASCA_DURA = 3, MALDITA_DURA = 5;
// cada torre entra numa dupla só; um par de cada tipo por vez, para um tipo não levar as oito vagas
function pares() {
  const por = {}, usadas = new Set(), lista = [];
  for (const t of G.towers) if (!t.mae && t.lvl >= DUPLA_LVL) (por[t.type] || (por[t.type] = [])).push(t);
  for (const l of Object.values(por)) l.sort((x, y) => y.lvl - x.lvl || y.dmg - x.dmg || x.id - y.id);
  for (let achou = true; achou && lista.length < DUPLA_MAX;) {
    achou = false;
    for (const d of DUPLAS) {
      if (lista.length >= DUPLA_MAX) break;
      for (const b of por[d.b] || []) {
        if (usadas.has(b.id)) continue;
        const a = (por[d.a] || []).find(a => !usadas.has(a.id) && Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1); if (!a) continue;
        usadas.add(a.id); usadas.add(b.id); lista.push([d, a, b]); achou = true; break;
      }
    }
  }
  return lista;
}
function golpeDuplo(d, a, b, vidaRef) {
  const alc = alcanceDe(b), perto = G.zombies.filter(z => !z.voa && !z.invis && !z.morto && !z.imune && dist2d(z.x - b.x, z.y - b.y) <= alc);
  if (!perto.length) return false;
  const emVolta = (o, r) => G.zombies.filter(z => !z.voa && !z.morto && dist2d(z.x - o.x, z.y - o.y) <= r && dist2d(z.x - b.x, z.y - b.y) <= alc);
  const ferir = (z, seg) => { const tirou = fere(z, { ...b, grau: 0, dmg: b.dmg / b.rate * seg }); b.dano += tirou; G.porTipo[b.type].dano += tirou; b.xp += tirou / vidaRef * 10; if (z.hp <= 0) abate(z, b); };
  const conta = (x, y, r) => ev({ type: 'dupla', tower: b.id, q: d.id, x: a.x, y: a.y, x2: b.x, y2: b.y, ax: Math.round(x), ay: Math.round(y), r: Math.round(r) });
  if (d.id === 'avalanche') { // onde a bola de neve pega mais gente
    const r = b.aoe * AVALANCHE_AREA; let alvo = perto[0], mais = 0;
    for (const o of perto) { let n = 0; for (const z of perto) if (dist2d(z.x - o.x, z.y - o.y) <= r) n++; if (n > mais) { mais = n; alvo = o; } }
    const x = alvo.x, y = alvo.y;
    for (const z of emVolta({ x, y }, r)) { ferir(z, DUPLA_SEG); if (!z.morto && z.kind === 'normal' && !semGelo(z)) z.parado = Math.max(z.parado || 0, G.time + AVALANCHE_PRENDE); }
    conta(x, y, r); return true;
  }
  if (d.id === 'estilhaco') { // só estoura bicho que já está no gelo
    let alvo = null; for (const z of perto) if (z.slowF < 1 && (!alvo || z.hp > alvo.hp)) alvo = z;
    if (!alvo) return false;
    const x = alvo.x, y = alvo.y, cacos = emVolta(alvo, CACOS_RAIO).filter(z => z !== alvo);
    ferir(alvo, DUPLA_SEG); for (const z of cacos) ferir(z, CACOS_SEG);
    conta(x, y, CACOS_RAIO); return true;
  }
  if (d.id === 'nevasca') { // o vento leva o gelo a todo mundo no alcance
    let n = 0; for (const z of perto) { gela(z, a); if (z.slowF < 1) { z.slowLeft = Math.max(z.slowLeft, NEVASCA_DURA); n++; } }
    if (!n) return false;
    conta(b.x, b.y, alc); return true;
  }
  b.maldAte = G.time + MALDITA_DURA; b.maldForca = a.maldDef || .2; conta(b.x, b.y, 24); return true;
}
function duplas(vidaRef) {
  if (G.phase !== 'running' || !G.zombies.length) return;
  const turbo = G.boost.ate.turbo > G.time, mortos = G.stats.kills;
  for (const [d, a, b] of pares()) {
    if ((a.dupPronto || 0) > G.time || (b.dupPronto || 0) > G.time || !turbo && (a.off > G.time || b.off > G.time)) continue;
    if (golpeDuplo(d, a, b, vidaRef)) a.dupPronto = b.dupPronto = G.time + DUPLA_CD;
  }
  if (G.stats.kills !== mortos) G.zombies = G.zombies.filter(z => !z.morto);
}
function reforcos() {
  const lista = pares(), ini = Math.floor((G.wave - 1) / 10) * 10 + 1;
  return { duro: G.duro, vida_cheia: vidaCheia(), tempera: G.tempera || 0, tempera_pct: Math.round((temperou() - 1) * 100), tempera_preco: precoTempera(), brava: !!G.brava, brava_agora: !!G.bravaNaHorda && G.phase === 'running', brava_de: BRAVA_DE,
    duplas: !!G.duplas, pares: lista.map(([d, a, b]) => [d.id, a.id, b.id]), medalhas: G.medalhas || {}, bloco: [ini, ini + 9, +(G.perdasBloco || 0).toFixed(1), (G.medDesde || 1) <= ini, medalhaPrata(ini + 9)] };
}
// ================= GUIA: conta cada bicho pego e paga a meta na hora =================
function contaNoGuia(z) {
  if (!G.selecao && z.especie && z.kind === 'chefe') contaNoGuia({ kind: 'chefe', lote: z.lote, bi: 2 }); // a ficha do chefe que ele substituiu também fecha
  const id = GUIA.chave(z); if (!id) return; GUIA.fichas(); const f = GUIA.fichas.por[id]; if (!f) return;
  const g = G.guia || (G.guia = {}), n = g[id] = (g[id] || 0) + 1, passo = f.passos.find(p => p.meta === n); if (id === 'necro' && n === 1) g.novo = 1; if (!passo) return;
  const ouro = GUIA.bonus(passo, g); G.money += ouro; ev({ type: 'guia', id, nome: f.nome, meta: n, ouro }); say('sistema', `GUIA: ${n} ${f.nome} · +$${GRANA(ouro)}`);
}
// missão das torres: "marca" é o que não pode pagar duas vezes (o tipo da torre, a horda)
function missao(id, marca) {
  const m = GUIA.TORRES.find(t => t.id === id), g = G.guia || (G.guia = {}), k = 't-' + id, feitas = g[k] || (g[k] = []);
  if (feitas.length >= (m.meta || m.vezes) || feitas.includes(marca)) return;
  feitas.push(marca); if (m.meta && feitas.length < m.meta) return;
  const ouro = GUIA.ouroT(m, G.wave); G.money += ouro; ev({ type: 'guia', id: k, nome: m.nome, meta: 0, ouro }); say('sistema', `MISSÃO: ${m.nome} · +$${GRANA(ouro)}`);
}
function missoesDeEstagio(t) { if (t.mae || t.pronta && t.lvl <= t.pronta) return; // a que já veio pronta não paga missão
  if (t.lvl >= 3) missao('e4', t.type); if (t.lvl >= 6) missao('e7', t.type); if (t.lvl >= 7) { missao('e8', t.type); missao('oito', t.type); } }
function morreu(z) {
  colhe(z); contaNoGuia(z);
  if (z.defAte > G.time && z.defMenos && G.towers.some(t => t.cam === 'praga' && t.grau >= 5)) { const o = G.zombies.find(o => o !== z && !o.morto && !o.voa && !(o.defAte > G.time) && dist2d(o.x - z.x, o.y - z.y) <= 60); if (o) { o.defMenos = z.defMenos * (o.kind === 'chefe' ? SUGA_CHEFE : 1); o.defAte = G.time + MALD_FRACO_DURA; } }
  if (z.agouro) { say('sistema', 'AGOUREIRO derrubado!'); return; }
  if (z.car && !z.filho && !z.miudo && G.caidos && G.caidos.length < 12 && (G.selecao || G.wave % 10 === 0)) G.caidos.push(z.esc ? { ...z, esc: null } : z);
  if (z.p.racha && !z.filho) for (let i = 0; i < 2; i++) G.zombies.push(nasce({ ...z, kind: 'sub', sub: 1, eco: 1, filho: 1, qr: undefined, p: { pulso: 8 }, hp: z.maxhp * .25, maxhp: z.maxhp * .25, reward: 2, leak: 2, speed: z.speed * (1.1 + i * .15) }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr }));
  if (z.sub && !z.eco) aula(z);
  if (z.bonus) return premiaDourado(z);
  if (z.aereo) return;
  if (z.voa) {
    const nome = BOOSTERS[z.premio].nome, tinha = G.boost.cargas[z.premio]; G.boost.cargas[z.premio] = Math.min(tetoDe(z.premio), tinha + 1);
    ev({ type: 'premio', x: z.x, y: z.y, id: z.premio, nome }); say('sistema', tinha >= 3 ? `VOADOR abatido, mas o ${nome} já está no máximo` : `VOADOR abatido! +1 ${nome}`); return;
  }
  if (z.esc) abreEsc(z); else if (z.cheio) abreChefe(z);
  if (z.p.muco) { const t = torresPerto(z, 62)[0]; if (t) desliga(t, z.p.muco); }
  if (z.p.divide && !z.filho && !z.dissolvido && G.zombies.length < (nova() ? TETO_NOVO : TETO_VIVOS) * 1.5) for (let i = 0; i < 2; i++) G.zombies.push(nasce({ ...z, hp: z.maxhp * .35, maxhp: z.maxhp * .35, filho: 1, reward: nova() ? Math.min(1, z.reward) : 1, speed: z.speed * (1 + i * .12) }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr }));
}
let ativa = false; // só anda com a página aberta e à vista, ou em segundo plano com o automático jogando
// no aparelho fraco, com horda grande em 10x, os passos não cabem no intervalo: o jogo anda um pouco mais devagar em vez de deixar os botões sem resposta
setInterval(() => { relogio(); if (!ativa || voo || G.over || G.speed <= 0) return; G.acelerado = finalzinho(); const ate = performance.now() + 60; for (let i = 0, n = Math.max(Math.round(G.speed), G.acelerado ? 6 : 0); i < n && !G.over; i++) { tick(); if (performance.now() > ate) break; } }, 33);

function state() {
  const p = pathCells(), extras = reforcos(), parDe = new Map();
  if (G.duplas) for (const [id, a, b] of extras.pares) { const n = DUPLAS.find(d => d.id === id).nome; parDe.set(a, n); parDe.set(b, n); }
  return { mapa: { modo: G.mapaModo, prox: G.mapaProx, tam: G.mapa, area: [area.c0, area.r0, area.c1, area.r1], velhas: G.velhas, falta: faltaCrescer(), pergunta: perguntaDoMapa(), mantido: !!G.mantido && !!CRESCE[G.mapa], teto: alcanceTeto(), forma: G.forma || null }, entulhos: G.entulhos.map(e => ({ c: e.c, r: e.r, tipo: e.t.type, lvl: e.t.lvl, preco: precoRefaz(e) })), chefes: G.chefes, selecao: G.selecao, escada: G.escada, campanha: { ...campanha, levar: G.levar || null, venceuEsta: !!G.venceu }, xp: xpDaTela(), desafio: G.desafio || null, loja: G.loja ? G.liberadas : null, extras, pede_mae: G.pedeMae || null, junta_maes: !!G.juntaMaes, mesada: G.mesada || 0, tick: G.tick, time: +G.time.toFixed(2), phase: G.phase, wave: G.wave, money: G.money, lives: +G.lives.toFixed(1), vida_cheia: vidaCheia(), guia: G.guia || {}, nivel: G.nivel || 'normal', oferenda: G.wave >= MUNDO_DE && G.oferenda < Math.floor((G.wave - MUNDO_DE) / 10) + 1 && precoOferenda(), grau_max: CAM.grauMax(G.wave), speed: G.speed, acelerado: !!G.acelerado && G.phase === 'running', pensa: G.pensaAte > Date.now() ? G.pensaMs : 0, plasmas: (G.plasmas || []).map(p => [Math.round(p.x), Math.round(p.y), +(G.time - p.t0).toFixed(2), Math.round(p.raio || PLASMA_RAIO), p.de]), sois: (G.sois || []).map(p => [Math.round(p.x), Math.round(p.y), +(G.time - p.t0).toFixed(2), G.towers.find(t => t.id === p.de)?.aoe || 80, p.de]), tornados: (G.tornados || []).map(o => [o.id, Math.round(o.x), Math.round(o.y), +(G.time - o.t0).toFixed(2), o.de]), auto: G.auto, over: G.over, derrota: G.over ? derrota() : null, humano: !!G.humano, salvo: resumo(ponto), estrutura: G.estrutura, coracoes: G.coracoes, almas: [G.almas || 0, almasPrecisa()], stats: G.stats, pensando: G.pensando, narracao: G.narracao, narra_n: G.narraN, audio: G.audio, dicas: (G.dicas || []).slice(-5), bombatom: G.bombatom || null, recorde: G.recorde, recorde_antigo: G.recordeAntigo, boosters: Object.entries(BOOSTERS).map(([id, d]) => ({ id, nome: d.nome, unlock: d.unlock, dur: d.dur, dura: duraBooster(id), tira: id === 'bomba' ? bombaTira() : id === 'vitamina' ? vitaminaDa() : null, teto: tetoDe(id), melhora: ['forca', 'carga'].map(q => { const l = precosMelhora(id, q), n = melhoria(id, q); return { tem: n, max: l.length, preco: l[n] || 0 }; }), fixo: d.fixo || 0, por_horda: d.porHorda || 0, volta: d.porHorda ? voltaDoTom() : 0, cada: d.porHorda ? TOM_CADA : 0, cargas: G.boost.cargas[id] + (id === 'magia' && G.gratis ? 1 : 0), gratis: id === 'magia' && G.gratis ? 1 : 0, ativo: +Math.max(0, G.boost.ate[id] - G.time).toFixed(1) })), proxima: proximaHorda(), seguintes: [G.wave + 1, G.wave + 2].map(n => proximaHorda(n)),
    por_tipo: Object.fromEntries(Object.entries(G.porTipo).map(([k, v]) => [k, { ...v, dano: Math.round(v.dano), torres: G.towers.filter(t => t.type === k).length }])),
    grid: { cols: COLS, rows: ROWS, cell: CS, spawn: SPAWN, exit: EXIT, ...robotico() }, path: p, path_steps: Math.max(0, p.length - 1), queue_restante: G.queue.length, vazou: G.vazou || 0,
    towers: (apoia(), G.towers).map(t => { const perto = pertoDe(t), lado = vizinhas(t, perto), falta = faltaParaMae(t, perto); return { apoio: t.ap ? { vel: t.ap.vel, perf: t.ap.perf, ouro: t.ap.ouro, alc: t.ap.alc, dano: t.ap.dano || 0 } : null, brado: +Math.max(0, (t.bradoAte || 0) - G.time).toFixed(1), alc: t.alc, vel: t.vel, perf: t.perf, ouro: t.ouro, cristal: t.cristal, cobre: t.cobre || 0, ganhou: t.ganhou || 0, dupla: parDe.get(t.id) || null, id: t.id, type: t.type, suga: t.suga, fraco: t.fraco, maldDura: t.maldDura, maldDef: t.maldDef, maldCd: t.maldCd, alvos: t.alvos, fura: t.fura, slow: t.slow, col: t.c, row: t.r, lvl: t.lvl, estagio: ESTAGIOS[t.type][t.lvl], xp: Math.floor(t.xp), range: Math.round(alcanceDe(t)), morro: noMorro(t) ? 1 : 0, empurra: t.empurra, dmg: casa1(t.dmg), rate: t.rate, aoe: t.aoe, fundidas: t.fundidas, spec: t.spec, cam: t.cam || null, grau: t.grau || 0, grau_custo: t.cam && t.grau < 5 ? precoDoGrau(t) : null, grau_trava: t.cam && t.grau < 5 ? motivoCaminho(t, null) : null, cam_troca: t.cam ? Math.round((t.gastoCam || 0) * .5) : null, topo: noTopo(t) && !t.mae, nuvem: t.nuvem > G.time ? t.debuff : null, maestria: t.maestria || 0, absorvido: t.bonus.dps, perfura: t.perfura || 0, mae: !!t.mae, mae_falta: falta, mae_leva: falta?.length === 0 ? alcanceDaMae(t).length : 0, vizinhas_iguais: cabem(t, lado).length, vizinhas_total: lado.length, off: t.off > G.time, down: t.down > G.time, lerda: t.lento > G.time, kills: t.kills, venda: Math.floor(t.spent * 0.7), dano: Math.round(t.dano), ...proximo(t) }; }),
    zombies: G.zombies.map(z => ({ cubo: z.cubo > G.time, antigelo: !!z.antigelo, purifica: !!z.purifica, limpando: !!(z.purifica && z.limpando), bicho: z.bicho || null, tracos: z.car || null, miudo: !!z.miudo, agouro: !!z.agouro, queima: !!(z.queima && z.queima.ate > G.time), noar: noAr(z), janela: z.janela > G.time, semMagia: !!z.semMagia, cansado: cansaco(z) > 1, id: z.id, kind: z.kind, sub: !!z.sub, necro: !!z.necro, louco: !!z.louco, lote: z.lote, bi: z.bi, nome: nomeDe(z), degrau: degrauDe(z), vale: G.escada && G.wave > 100 && !z.bonus && !z.voa ? volume(G.wave) * (z.esc ? z.esc.m : 1) : 1, ...chefeNaTela(z), filho: !!z.filho, imune: z.imune, invis: !!z.invis, casca: !!z.p.arm || temTraco(z, 'couraca') || z.p.placas > 0, cristais: z.cristais ? z.cristais.size : 0, lento: z.slowF < 1, soprado: z.vento > G.time + 1.9, maldito: z.maldito > G.time, rachado: z.defAte > G.time, sugado: z.sugado > G.time, res: z.res, hp: vidaNaTela(z.hp), maxhp: vidaNaTela(z.maxhp), x: Math.round(z.x), y: Math.round(z.y), col: Math.floor(z.x / CS), row: Math.floor(z.y / CS), resto_px: Math.round(z.aereo ? passosAereos(z) * Math.max(0, p.length - 1) * CS : z.voa ? restoAte(z) : G.D[z.tr][z.tc] * CS), voa: !!z.voa, aereo: !!z.aereo, bonus: !!z.bonus, foge: z.bonus ? +(DOURADO_T - z.voo).toFixed(1) : null, preso: G.boost.ate.quarentena > G.time && isolavel(z), premio: z.premio || null, passo: z.passo || null, isca: ehIsca(z), puxando: ehIsca(z) ? G.towers.filter(t => t.isca).length : 0 })),
    ajuste: nova() ? AJUSTE : null, tower_defs: Object.fromEntries(Object.entries(TOWERS).map(([k, d]) => [k, { ...ajustada(d, nova() ? AJUSTE[k] : undefined), liberada: aberta(k), xp_abre: XP_LOJA[k], comprada: comprada(k), ...prontaNaTela(k), evo_comprada: !G.loja || G.liberadas.includes(k + '+') }])), events: G.events.filter((e, i) => e.type !== 'shot' || i >= G.events.length - 40), log: G.log.slice(-40) };
}

// ---------- robô: joga quando a pessoa entrega os controles ----------
const espera = ms => new Promise(r => setTimeout(r, ms)), PARA = Symbol('humano');
const manda = a => { const r = act({ who: 'claude', ...a }); if (r.error === 'humano') throw PARA; return r; };
const perto = (a, b) => a.type === b.type && Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1;
const GRADE = { cols: COLS, rows: ROWS, cell: CS, spawn: SPAWN, exit: EXIT, get meta() { return robotico().meta; }, get max() { return robotico().max; }, get veda() { return robotico().veda; }, get rota() { return robotico().rota; } };
// o robô trabalha em fatias: a cada poucos milissegundos devolve o worker à tela, para os cliques e o estado serem atendidos na hora
const FATIA = 40, TETO = 6000; let alvo = null, fatia = 0, gasto = 0, recusas = 0;
const agora = () => performance.now(), cobra = () => { const t = agora(); gasto += t - fatia; fatia = t; };
function comeca() { alvo = { jogo: G, onda: G.wave, fase: G.phase }; fatia = agora(); gasto = 0; recusas = 0; }
// pegaram o controle, soltaram a horda ou a partida virou outra: o que estava sendo planejado morre aqui
const confere = () => { if (G.humano || G !== alvo.jogo || G.wave !== alvo.onda || G.phase !== alvo.fase) throw PARA; };
async function folego() { if (voo) { await respira(); return confere(); } if (agora() - fatia < FATIA) return; cobra(); do await espera(G.speed > 0 && ativa ? 0 : 100); while (!voo && (G.speed <= 0 || !ativa)); fatia = agora(); confere(); }
// pausa que encolhe com a velocidade; mudar a velocidade no meio vale na hora, e no pausado ela espera
let sobra = 0;
// voando, o relógio é o do jogo: a pausa vira passos dados na hora
async function pausa(ms) { if (voo) { passa(ms); await respira(); return confere(); } cobra(); let feito = Math.min(sobra, ms); for (let antes = agora(); feito < ms;) { await espera(Math.min(30, Math.max(4, (ms - feito) / Math.max(1, G.speed)))); if (voo) throw PARA; const t = agora(); if (ativa && G.speed > 0) feito += (t - antes) * Math.max(1, G.speed); antes = t; confere(); } sobra = Math.max(0, sobra - ms, feito - ms); fatia = agora(); }
let rotaDe = null, rota_ = null, ocupaDe = null, ocupa_ = null, maeDe = null, maeN = 0, mae_ = 0;
const J = { TOWERS, grid: GRADE, partida: 0, vagas: new Set(), estrutura: () => G.estrutura, pede: () => proximaHorda().antidotos,
  folego, parar: () => recusas > 40 || (cobra(), gasto > TETO),
  // caminho, ocupação e reserva só se refazem quando o mapa muda (G.D é trocado a cada mudança)
  caminho: () => G.D === rotaDe ? rota_ : (rotaDe = G.D, rota_ = pathCells()),
  // com uma torre mãe ao alcance de quem joga, o robô não gasta o caixa do labirinto novo
  get reserva() { if (G.towers.some(t => t.mae)) return 0; if (G.D !== maeDe || G.towers.length !== maeN) { maeDe = G.D; maeN = G.towers.length; mae_ = G.towers.some(t => { const f = faltaParaMae(t); return f && !f.length; }) ? 2500 : 0; } return mae_; },
  get G() { if (G.D !== ocupaDe) { ocupaDe = G.D; ocupa_ = G.occ.map(l => l.slice()); } return { wave: G.wave, money: Math.max(0, G.money - J.reserva), towers: G.towers, occ: ocupa_, pedeMae: G.pedeMae, juntaMaes: G.juntaMaes, mesada: G.mesada, loja: G.loja ? G.liberadas : null, precoTempera: precoTempera(), largura: area.c1 - area.c0 + 1, abertas: abertas() }; },
  // casa de torre absorvida fica vazia até o fim da partida (ou até o Reorganizar)
  act: async a => {
    if (a.type === 'place') { const occ = G.occ.map(l => l.slice()); occ[a.row][a.col] = 1; if (!rota(occ, GRADE)) return { ok: false, error: 'fecharia o caminho' }; } // confere antes, sem piscar BLOQUEADO na tela
    const alvo = a.type === 'merge' && G.towers.find(t => t.id === a.id), vizinhas = alvo ? G.towers.filter(v => perto(v, alvo)) : [], r = manda(a); if (r.ok) { for (const v of vizinhas) if (!G.occ[v.r][v.c]) J.vagas.add(v.c + ',' + v.r); recusas = 0; await pausa(a.type === 'place' ? 120 : 260); } else { recusas++; await folego(); } return r; } };
// no meio da horda: evolui a torre que alcança mais bichos, ou funde nela vizinhas que não alcançam nenhum, sem encurtar o caminho
function reforco() {
  const z = G.zombies.filter(z => !z.voa && z.hp > 0); if (!z.length) return;
  const alcanca = t => z.filter(b => Math.hypot(b.x - t.x, b.y - t.y) <= t.range).length, sobe = t => TOWERS[t.type].up[t.lvl];
  const torres = G.towers.filter(t => !t.mae).map(t => ({ t, n: alcanca(t) })).sort((a, b) => b.n - a.n || b.t.dmg - a.t.dmg).map(x => x.t);
  const pronta = torres.find(t => sobe(t) && !precoEvo(t) && t.xp >= sobe(t).xp && sobe(t).cost <= J.G.money); if (pronta) return void manda({ type: 'upgrade', id: pronta.id });
  for (const t of torres) {
    if (!alcanca(t)) return; const saem = G.towers.filter(v => v !== t && perto(v, t) && !v.spec && !v.mae); if (!saem.length || saem.some(alcanca)) continue;
    const occ = J.G.occ.map(l => l.slice()); for (const v of saem) occ[v.r][v.c] = 0; const p = rota(occ, GRADE); if (!p || p.length < pathCells().length) continue;
    if (manda({ type: 'merge', id: t.id }).ok) return void saem.forEach(v => { if (!G.occ[v.r][v.c]) J.vagas.add(v.c + ',' + v.r); });
  }
}
// dinheiro muito além do necessário paga o treino das torres que cobrem mais caminho
async function investe(max) {
  const cobre = t => J.caminho().filter(([x, y]) => Math.hypot(x - t.c, y - t.r) * CS <= t.range).length;
  for (let n = 0; n < max && !G.over && J.G.money > 100000 && !J.parar(); n++) {
    await folego();
    const x = G.towers.filter(t => !t.mae && !precoEvo(t) && TOWERS[t.type].up[t.lvl] && !(TOWERS[t.type].up[t.lvl].onda > G.wave)).map(t => ({ t, v: cobre(t) * (TOWERS[t.type].cost + t.dmg * 10) })).sort((a, b) => b.v - a.v)[0]; if (!x) return;
    if (x.t.xp < TOWERS[x.t.type].up[x.t.lvl].xp && !manda({ type: 'treina', id: x.t.id }).ok) return;
    if (!manda({ type: 'upgrade', id: x.t.id }).ok) return; await pausa(120);
  }
}
let pensa = 0; const PENSA_MS = 3200; // quanto o robô fica pensando antes de agir; a barrinha da tela usa este número
async function robo() {
  let passo = 0;
  for (;;) {
    if (voo) { if (pousa()) continue; await respira(); if (voo) passa(G.phase === 'running' ? Math.max(60 * G.speed, 300) : 60 * G.speed); } // a mesma volta, sem esperar o relógio
    else await espera(G.phase === 'running' ? Math.max(60, 300 / Math.max(1, G.speed)) : 60);
    if (!voo && !ativa || G.humano || G.speed <= 0) continue;
    try {
      comeca();
      // perdeu: em segundo plano o automático ressuscita enquanto houver coração. Sem coração, ou com a pessoa olhando, desliga e fica na tela de derrota; quem decide o que fazer é a pessoa
      if (G.over && (longe || voo) && G.coracoes > 0) manda({ type: 'revive' });
      else if (G.over) { G.humano = true; G.estrutura = null; }
      else if (G.phase !== 'running') {
        pensa = PENSA_MS; await pausa(PENSA_MS);
        // um erro no plano não pode prender a partida entre duas hordas: a horda é chamada de qualquer jeito
        try { await gasta(J, G.estrutura ? PLANO_ESTRUTURA : PLANO); await investe(60); if (G.wave >= 101) await sobeCaminhos(J, 40); tempera(); } catch (e) { if (e === PARA) throw e; console.error('robô:', e); }
        await pausa(700); const r = manda({ type: 'start_wave' }); if (!r.ok) { console.error('robô: a horda não saiu:', r.error); await pausa(3000); }
      }
      else { if (++passo % 6 === 0) { reforco(); await investe(2); } const e = state(), id = socorro({ total: e.path_steps * CS, vidas: e.lives, cheia: e.extras.vida_cheia, boosters: e.boosters, zumbis: e.zombies.filter(z => !z.voa || z.aereo).map(z => ({ resto: z.resto_px, chefe: z.kind === 'chefe', forte: z.sub })) }); if (id) manda({ type: 'boost', id });
        if (e.boosters.some(b => b.id === 'tom' && b.cargas > 0) && horaDoTom({ sobra: e.boosters.find(b => b.id === 'tom').volta === e.wave + 1, total: e.path_steps * CS, faltam: e.queue_restante, zumbis: e.zombies.filter(z => !z.voa || z.aereo).map(z => ({ resto: z.resto_px, chefe: z.kind === 'chefe', forte: z.sub, vida: z.hp / z.maxhp })) })) manda({ type: 'boost', id: 'tom' }); }
    } catch (e) { if (e !== PARA) console.error('robô:', e); } finally { pensa = 0; }
  }
}

// o que passar muito do que as evoluções pedem vira têmpera (dano para o tabuleiro todo), senão junta parado
function tempera() { for (let n = 0; n < 60 && !G.over && J.G.money - precoTempera() >= 200000; n++) if (!manda({ type: 'tempera' }).ok) return; }
// joga a horda inteira numa cópia da partida, sem comprar nada nem usar booster
function preve(partida) {
  reset(); carregar(partida); G.humano = true; G.auto = false;
  const vidas = G.lives, n = G.wave; if (G.phase === 'idle') { const r = act({ who: 'voce', type: 'start_wave' }); if (!r.ok) return r; }
  for (let i = 0; i < 60000 && G.wave === n && !G.over; i++) tick();
  return { venceu: !G.over && G.wave > n, perdeu: vidas - Math.max(0, G.lives), vidas };
}
// ---------- segundo plano: só com o automático jogando ----------
// Escondida, a página pede para ele seguir. Onde o navegador deixa o worker andar, o jogo anda ao vivo; o tempo em que o navegador segurou o relógio fica anotado
// e, na volta, é jogado adiantado (voo), pelo mesmo robô e as mesmas regras. O salvamento de fim de horda continua valendo o caminho todo
const VAO = 500, DIVIDA_MIN = 5000, VOO_HORDAS = 50, VOO_CONTA = 45000, VOO_FATIA = 60;
let longe = null, voo = null, pouso = null;
const retrato = hora => ({ onda: G.wave, vidas: +G.lives.toFixed(1), coracoes: G.coracoes, dinheiro: G.money, hora: hora || Date.now() });
function relogio() { if (!longe) return; const t = Date.now(), d = t - longe.visto; longe.visto = t; if (d > VAO && G.speed > 0 && !G.over && !G.humano) longe.divida += d; }
const relata = (a, fim) => ({ de: a.onda, onda: G.wave, hordas: G.wave - a.onda, vidas: [a.vidas, +G.lives.toFixed(1)], revividas: a.coracoes - G.coracoes, coracoes: G.coracoes, dinheiro: [a.dinheiro, G.money], fora: Date.now() - a.hora, derrota: !!G.over, fim: fim || null });
function saiu(hora) { if (voo) return false; longe = null; if (G.humano || G.desafio || G.over || G.speed <= 0) return false; longe = { antes: retrato(hora), visto: hora || Date.now(), divida: 0 }; return true; }
function voltou() {
  if (!longe) return null; relogio(); const l = longe; longe = null;
  if (l.divida < DIVIDA_MIN || G.over || G.humano || G.speed <= 0) return { resumo: relata(l.antes) };
  pouso = null; voo = { antes: l.antes, passos: Math.round(l.divida * .03 * G.speed), feitos: 0, resto: 0, conta: 0, desde: agora(), parar: false }; return { voando: true };
}
function passa(ms) { voo.resto += ms * .03; while (voo.resto >= 1 && voo.feitos < voo.passos && !G.over) { tick(); voo.resto--; voo.feitos++; } }
// de tempos em tempos devolve o worker: a página pergunta o andamento e pode mandar parar
async function respira() { const t = agora(); if (t - voo.desde < VOO_FATIA) return; voo.conta += t - voo.desde; await espera(0); if (voo) voo.desde = agora(); } // partida trocada no meio: quem percebe é o confere()
function pousa() {
  const limite = voo.parar ? 'parou' : voo.conta >= VOO_CONTA || G.wave - voo.antes.onda >= VOO_HORDAS ? 'limite' : null;
  // caiu e ainda há coração: ressuscita antes de encerrar, a não ser que a pessoa tenha mandado parar
  if (!(G.humano || G.speed <= 0 || voo.parar || (limite || voo.feitos >= voo.passos) && !(G.over && G.coracoes > 0))) return false;
  pouso = relata(voo.antes, limite); voo = null; salvar(); return true;
}
const andamento = () => voo ? { parte: Math.min(1, Math.max(voo.feitos / voo.passos, (G.wave - voo.antes.onda) / VOO_HORDAS, voo.conta / VOO_CONTA)), hordas: G.wave - voo.antes.onda } : { resumo: pouso };
// ---------- conversa com a página: { n, q, d } vira { n, r } ----------
let andaRobo = false;
const RESPONDE = {
  confere: olhaPartida,
  saiu: d => { ativa = saiu(d); return ativa; }, voltou: () => voltou(), andamento: () => andamento(), chega: () => { if (voo) voo.parar = true; return true; },
  inicio: ({ partida, guardada, bloco: ini, desafio, campanha: ganhos }) => { try { Object.assign(campanha, JSON.parse(ganhos || '{}')); } catch (e) {} DIA = desafio || null; longe = voo = null; reset(); passos.length = 0; bloco = null; blocoHorda = 0; J.vagas.clear(); const recusa = partida ? carregar(partida) : null;
    // desafio de outro dia só continua se estava no meio; senão vem o de hoje
    if (DIA && (!G.desafio || G.desafio.dia !== DIA && (G.over || G.wave === 1 && !G.towers.length))) reset();
    G.humano = true; G.auto = false; ponto = DIA ? null : guardada; if (ini && !DIA) poeBloco(ini); if (!andaRobo) { andaRobo = true; robo(); } return { recusa, horda: G.wave, torres: G.towers.length, dia: G.desafio ? G.desafio.dia : null }; },
  ativa: v => { ativa = v; return true; }, estado: () => ({ ...state(), pensa }), act: a => act(a), foto, preve: d => preve(d), resumo: () => resumoDaPartida(),
  // troca a partida em jogo por outra (ou por nenhuma). Recorde, prêmios e tabuleiros abertos são da pessoa, não do espaço
  troca: ({ partida, guardada, bloco: b }) => { longe = voo = null; const recorde = G.recorde, antes = foto(); reset();J.vagas.clear(); if (partida) { const ruim = carregar(partida); if (ruim) { carregar(antes); return ruim; } } bloco = null; blocoHorda = 0; passos.length = 0; G.recorde = Math.max(G.recorde, recorde); G.humano = true; G.auto = false; ponto = guardada || null; if (b) poeBloco(b); return null; },
  pode: a => testa(a.type, a.col, a.row),
};
onmessage = ({ data: { n, q, d } }) => { let r; try { r = RESPONDE[q](d); } catch (e) { r = { ok: false, error: String(e) }; } postMessage({ n, r }); };
