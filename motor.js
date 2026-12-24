// LabirinTON: tower defense onde AS TORRES FORMAM O CAMINHO. Mapa vazio, 1 entrada, 1 saída.
// Os inimigos sempre seguem o caminho MAIS CURTO; cada torre colocada vira parede e o caminho é recalculado.
// Não pode fechar o caminho por completo. A simulação roda aqui, num worker do próprio navegador; a página só desenha.
import './torres.js';
import './lotes.js';
import './antidotos.js';
import { reorganiza } from './magia.js';
import { gasta, socorro, PLANO, PLANO_ESTRUTURA } from './robo.js';
const { TOWERS, ESTAGIOS, LOTES, ANTIDOTOS, ANTIDOTO_CUSTO, ANTIDOTO_NIVEL } = globalThis;
const COLS = 22, ROWS = 14, CS = 40, DT = 1 / 30;
const SPAWN = [0, 6], EXIT = [21, 7];
// as laterais são muro (só a entrada e a saída são abertas): a área de construção é a de dentro, 20 x 12
const muro = (c, r) => (c === 0 || r === 0 || c === COLS - 1 || r === ROWS - 1) && !(c === SPAWN[0] && r === SPAWN[1]) && !(c === EXIT[0] && r === EXIT[1]);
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
const BOOSTERS = { gelo: { nome: 'Gelo total', unlock: 6, dur: 6 }, turbo: { nome: 'Turbo', unlock: 11, dur: 8 }, bomba: { nome: 'Antibiótico', unlock: 16, dur: 0 }, magia: { nome: 'Reorganizar', unlock: 1, dur: 0, fixo: 3 } };
const semCargas = () => ({ cargas: { gelo: 0, turbo: 0, bomba: 0, magia: 3 }, ate: { gelo: 0, turbo: 0, bomba: 0, magia: 0 } });
const loteDe = n => Math.floor((n - 1) / 5) % LOTES.length;
const criatura = (lote, i) => (i === 2 ? LOTES[lote][4] : LOTES[lote][3][i]);
const DIRS = [[1, 0], [0, 1], [0, -1], [-1, 0]];
let G;
const cc = (c, r) => ({ x: c * CS + CS / 2, y: r * CS + CS / 2 });
const inb = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;

// cada horda enfrentada (vencida ou perdida) dá metade do XP que falta no degrau: em 2 hordas a torre evolui, lutando é antes.
// No último estágio vira maestria: +1 por horde (+2 se lutou muito), +5% de força e +10% de perfuração cada. O bicho cresce 20% por horda.
const MAESTRIA_DANO = 1.05, MAESTRIA_PERFURA = .1;
function treina() {
  for (const t of G.towers) {
    const up = TOWERS[t.type].up, u = up[t.lvl];
    if (u) { const passo = u.xp - (t.lvl ? up[t.lvl - 1].xp : 0); if (t.xp < u.xp) t.xp = Math.min(u.xp, t.xp + passo / 2); }
    else { t.maestria = (t.maestria || 0) + 1 + (t.marca != null && t.xp - t.marca >= 100 ? 1 : 0); t.marca = t.xp; calcula(t); }
  }
}
// torre mãe: uma de cada família no estágio máximo, a até 2 casas, viram uma só que engole tudo num raio de meio mapa
const MAE_ALCANCE = 280;
function tem(t, id) { return t.spec === id || !!(t.mae && t.mae.curas.includes(id)); }
const noMaximo = t => t.lvl >= TOWERS[t.type].up.length;
function faltaParaMae(t) {
  if (t.mae || TOWERS[t.type].apoio || !noMaximo(t)) return null;
  const tenho = new Set([t.type, ...G.towers.filter(v => !v.mae && noMaximo(v) && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) <= 2).map(v => v.type)]);
  return Object.keys(TOWERS).filter(f => !TOWERS[f].apoio && !tenho.has(f));
}
const alcanceDaMae = t => G.towers.filter(v => v !== t && !v.mae && !TOWERS[v.type].apoio && Math.hypot(v.x - t.x, v.y - t.y) <= MAE_ALCANCE);
function criaMae(t) {
  const vao = alcanceDaMae(t), todas = [t, ...vao];
  for (const v of todas) { v.down = 0; calcula(v); }
  const de = vao.map(v => ({ x: v.x, y: v.y, lvl: v.lvl, tipo: v.type }));
  t.mae = {
    dps: todas.reduce((n, v) => n + v.dmg / v.rate * v.alvos, 0), slow: Math.min(1, ...todas.filter(v => v.slow).map(v => v.slow)),
    slowT: Math.max(0, ...todas.map(v => v.slowT)), cristal: Math.min(.03, todas.reduce((n, v) => n + (v.cristal || 0), 0)), empurra: Math.max(0, ...todas.map(v => v.empurra)), quente: todas.some(v => v.quente) ? 1 : 0,
    curas: [...new Set(todas.map(v => v.spec).filter(Boolean))],
  };
  if (t.mae.slow >= 1) t.mae.slow = 0;
  for (const v of vao) { t.spent += v.spent; t.kills += v.kills; t.dano += v.dano; t.fundidas += 1 + v.fundidas; G.occ[v.r][v.c] = 0; }
  G.towers = G.towers.filter(v => !vao.includes(v)); t.maestria = 0; t.marca = t.xp; G.estrutura = null; calcula(t); recompute();
  ev({ type: 'merge', mae: 1, id: t.id, tipo: t.type, x: t.x, y: t.y, de }); return vao.length;
}
// o jogo inteiro vira texto e a página guarda no aparelho: dá para fechar no meio da horda e continuar depois
const foto = () => JSON.stringify({ regras: REGRAS, vagas: [...J.vagas], G: { ...G, D: null, events: [], log: G.log.slice(-10) } }, (k, v) => k === 'cristais' || k === 'ap' ? undefined : v); // cristais e apoio se refazem sozinhos em instantes
const salvar = () => postMessage({ salva: foto() });
// partida que a pessoa mandou guardar: uma só, separada do salvamento automático
let ponto = null, contada = null, conta = null; const resumo = p => { if (p === contada) return conta; contada = p; try { const d = JSON.parse(p); conta = d && d.regras === REGRAS ? { horda: d.G.wave, torres: d.G.towers.length } : null; } catch (e) { conta = null; } return conta; };
function carregar(texto) {
  try { const d = JSON.parse(texto); if (d.regras !== REGRAS || !d.G.towers) return; const zero = G.porTipo; Object.assign(G, d.G); G.porTipo = { ...zero, ...d.G.porTipo }; for (const t of G.towers) calcula(t); recompute(); J.vagas = new Set(d.vagas || []); } catch (e) { reset(); }
}
// ---------- torres: os números saem sempre do estágio + o que foi absorvido - os efeitos dos inimigos ----------
function novaTorre(id, type, c, r) {
  const p = cc(c, r), t = { id, type, c, r, x: p.x, y: p.y, lvl: 0, xp: 0, bonus: { dps: 0, range: 0, aoe: 0, slow: 0 }, fundidas: 0, spec: null, cd: 0, kills: 0, dano: 0, spent: TOWERS[type].cost, off: 0, down: 0, lento: 0 };
  calcula(t); return t;
}
function calcula(t) {
  const d = TOWERS[t.type], nivel = Math.max(0, t.lvl - (t.down > G.time ? 1 : 0));
  const s = { dmg: d.dmg, rate: d.rate, range: d.range, aoe: d.aoe, slow: d.slow, slowT: d.slowT || 0, empurra: d.empurra || 0, alvos: 1, fura: 0, quente: 0, vel: d.vel || 0, perf: d.perf || 0, ouro: d.ouro || 0, alc: d.alc || 0, cristal: d.cristal || 0 };
  for (const u of d.up.slice(0, nivel)) { const { cost, xp, ...resto } = u; Object.assign(s, resto); }
  s.cristal *= 1 + Math.min(.6, t.fundidas * .05); s.dmg += t.bonus.dps * s.rate; s.range += t.bonus.range; s.aoe += t.bonus.aoe; if (s.slow) s.slow = Math.max(.08, s.slow - t.bonus.slow);
  if (t.mae) Object.assign(s, { range: MAE_ALCANCE, rate: .25, dmg: t.mae.dps * .25, alvos: 6, aoe: 0, fura: 1, slow: t.mae.slow, slowT: t.mae.slowT, cristal: t.mae.cristal || 0, empurra: t.mae.empurra, quente: t.mae.quente });
  const m = t.lvl >= d.up.length ? t.maestria || 0 : 0;
  s.dmg *= Math.pow(MAESTRIA_DANO, m); s.perfura = Math.min(1, m * MAESTRIA_PERFURA); s.cristal *= Math.pow(MAESTRIA_DANO, m);
  if (d.apoio) { const k = Math.pow(MAESTRIA_DANO, m); s.vel *= k; s.ouro *= k; s.alc *= k; s.perf = Math.min(1, s.perf * k); s.perfura = 0; } // na suporte a maestria engorda o apoio
  Object.assign(t, s);
}
// fusão: a torre absorve as vizinhas (as 8 casas em volta) DA MESMA FAMÍLIA; elas somem e o labirinto abre
const FUSAO_MAX = 24;
const vizinhas = t => G.towers.filter(v => v !== t && !v.spec && !v.mae && !t.mae && !TOWERS[t.type].apoio && v.type === t.type && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1);
const cabem = t => { let cabe = FUSAO_MAX - t.fundidas; return vizinhas(t).sort((a, b) => b.lvl - a.lvl || b.xp - a.xp).filter(v => { const n = 1 + v.fundidas; if (n > cabe) return false; cabe -= n; return true; }); };
function funde(t) {
  const alvo = cabem(t); // conta também o que cada vizinha já tinha absorvido

  if (!alvo.length) return 0;
  const de = alvo.map(v => ({ x: v.x, y: v.y, lvl: v.lvl }));
  for (const v of alvo) {
    const antes = v.down; v.down = 0; calcula(v); v.down = antes;
    t.bonus.dps += v.dmg / v.rate / Math.pow(MAESTRIA_DANO, v.maestria || 0); // sem multiplicar pelos alvos: em corrente isso crescia sem limite
    t.bonus.range = Math.min(32, t.bonus.range + 4); if (t.aoe) t.bonus.aoe = Math.min(32, t.bonus.aoe + 4); if (t.type === 'ice') t.bonus.slow = Math.min(.12, t.bonus.slow + .02);
    t.xp += v.xp; t.spent += v.spent; t.fundidas += 1 + v.fundidas; t.kills += v.kills; t.dano += v.dano;
    G.occ[v.r][v.c] = 0;
  }
  G.towers = G.towers.filter(v => !alvo.includes(v)); calcula(t); recompute(); ev({ type: 'merge', id: t.id, tipo: t.type, x: t.x, y: t.y, de }); return alvo.length;
}
function reset() {
  const recorde = G ? G.recorde : 0, recordeAntigo = G ? G.recordeAntigo : 0;
  G = { coracoes: 3, boost: semCargas(), tick: 0, time: 0, phase: 'idle', wave: 1, money: 140, lives: 20, speed: G ? G.speed || 1 : 1, humano: G ? G.humano : true, estrutura: null, auto: false, nextId: 1, seq: 0, towers: [], zombies: [], queue: [], spawnT: 0, events: [], log: [], stats: { kills: 0, leaked: 0 }, over: null, pensando: '', narracao: '', narraN: 0, audio: null, dicas: [], pressao: 1, avanco: 0, ultimoAvanco: null, recorde, recordeAntigo, porTipo: Object.fromEntries(Object.keys(TOWERS).map(k => [k, { dano: 0, abates: 0, gasto: 0 }])), occ: Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => muro(c, r) ? -2 : 0)) };
  recompute(); say('sistema', 'Jogo novo. Dinheiro 140, vidas 20, horda 1. Construa o labirinto com as torres!');
}
// na tela e na voz, quem joga tem nome: Claude, ou você
const chamaClaude = m => String(m || '').replace(/\bjogador\b/gi, G.humano ? 'você' : 'Claude');
function say(who, msg, c, r) { G.log.push({ n: ++G.seq, t: +G.time.toFixed(1), who, msg, c, r }); if (G.log.length > 200) G.log.shift(); }
function ev(e) { e.seq = ++G.seq; e.t = G.time; G.events.push(e); if (G.events.length > 300) G.events.shift(); }

// distância (em casas) de cada casa até a saída, com as torres como parede
function bfs(occ) {
  const D = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity)); const q = [[EXIT[0], EXIT[1]]]; D[EXIT[1]][EXIT[0]] = 0;
  for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; for (const [dc, dr] of DIRS) { const nc = c + dc, nr = r + dr; if (inb(nc, nr) && !occ[nr][nc] && D[nr][nc] === Infinity) { D[nr][nc] = D[r][c] + 1; q.push([nc, nr]); } } }
  return D;
}
function recompute() { G.D = bfs(G.occ); }
function pathCells(D = G.D) { // caminho mais curto da entrada à saída
  const p = []; let [c, r] = SPAWN; if (D[r][c] === Infinity) return p; p.push([c, r]);
  while (D[r][c] > 0) { let best = null; for (const [dc, dr] of DIRS) { const nc = c + dc, nr = r + dr; if (inb(nc, nr) && D[nr][nc] < D[r][c] && (!best || D[nr][nc] < D[best[1]][best[0]])) best = [nc, nr]; } [c, r] = best; p.push([c, r]); }
  return p;
}
function nextCell(c, r) { let best = null, bd = Infinity; for (const [dc, dr] of DIRS) { const nc = c + dc, nr = r + dr; if (inb(nc, nr) && G.D[nr][nc] < bd) { bd = G.D[nr][nc]; best = [nc, nr]; } } return best; }

function canPlace(type, c, r) {
  const d = TOWERS[type]; if (!d) return 'tipo desconhecido (' + Object.keys(TOWERS).join('|') + ')';
  if (G.wave < d.unlock) return `${d.nome} só aparece na horda ${d.unlock}`;
  if (!Number.isInteger(c) || !Number.isInteger(r) || !inb(c, r)) return `fora do mapa (col 0..${COLS - 1}, row 0..${ROWS - 1})`;
  if ((c === SPAWN[0] && r === SPAWN[1]) || (c === EXIT[0] && r === EXIT[1])) return 'casa da entrada/saída é livre';
  if (muro(c, r)) return 'é o muro lateral, torre não entra aí';
  if (G.occ[r][c]) return 'já tem torre aqui';
  if (G.money < d.cost) return `dinheiro insuficiente (custa ${d.cost}, tem ${G.money})`;
  for (const z of G.zombies) { const zc = Math.floor(z.x / CS), zr = Math.floor(z.y / CS); if ((zc === c && zr === r) || (z.tc === c && z.tr === r)) return 'tem um zumbi nessa casa'; }
  G.occ[r][c] = -1; const D = bfs(G.occ); G.occ[r][c] = 0;
  if (D[SPAWN[1]][SPAWN[0]] === Infinity) return 'fecharia a única saída: tem que sobrar sempre um caminho';
  for (const z of G.zombies) if (D[z.tr][z.tc] === Infinity) return 'prenderia um zumbi que já está no mapa';
  return null;
}
const waveInfo = n => ({ count: Math.min(60, 6 + 2 * n), hp: 18 * Math.pow(1.2, n - 1), speed: Math.min(70, 40 + 1.2 * n), interval: Math.max(0.35, 0.8 - 0.01 * n) });
// DIFICULDADE: vida = base da horda (+20% por horda) x bônus do dinheiro x bônus da estratégia
//  dinheiro: tudo que o jogador já acumulou (caixa + investido), em escala logarítmica: $8000 = +26%, $90000 = +100%
//  estratégia: depois da horda 15, se a horda anterior morreu cedo no labirinto, a pressão sobe (+5% ou +2%) e não desce mais
const acumulado = () => G.money + Object.values(G.porTipo).reduce((s, v) => s + v.gasto, 0);
const bonusDinheiro = () => 1 + Math.log10(1 + acumulado() / 10000);
// prêmio por abate: cresce junto com o jogo e, depois da horda 10, em porcentagem, como a vida dos inimigos
const CRESCE_PREMIO = 1.10;
const premioDe = n => Math.round((3 + n / 4) * Math.pow(CRESCE_PREMIO, Math.max(0, n - 10)));
function antidotosDe(lote, chefao) {
  const poderes = (chefao ? [0, 1, 2] : [0, 1]).flatMap(i => Object.keys(MEC[lote][i]));
  return Object.keys(ANTIDOTOS).filter(id => ANTIDOTOS[id].contra.some(k => poderes.includes(k)));
}
function proximaHorda(n = G.wave) {
  const w = waveInfo(n), din = bonusDinheiro(), q = buildQueue(n), L = loteDe(n), chefe = q.find(z => z.bi === 2);
  return { horda: n, micro: q.length, vida_cada: Math.round(w.hp * din * G.pressao), vida_chefe: chefe ? Math.round(chefe.hp) : null, vida_total: Math.round(q.reduce((s, z) => s + z.hp, 0)), vida_base: Math.round(w.hp), bonus_dinheiro: +din.toFixed(2), bonus_estrategia: +G.pressao.toFixed(2), acumulado: acumulado(), ultimo_avanco: G.ultimoAvanco,
    lote: L + 1, lote_nome: LOTES[L][0], lote_tema: LOTES[L][1], como: LOTES[L][5], chefao: n % 5 === 0, tatica: taticaDe(n), antidotos: antidotosDe(L, n % 5 === 0),
    bichos: [0, 1, 2].map(i => ({ i, nome: criatura(L, i)[0], poder: criatura(L, i)[6], curto: poderCurto(MEC[L][i], i === 2), qtd: q.filter(z => z.bi === i).length, antidotos: Object.keys(ANTIDOTOS).filter(id => ANTIDOTOS[id].contra.some(k => k in MEC[L][i])) })) };
}
// o que vem depois: só o que já é certo (a vida depende do dinheiro e da pressão que ainda vão mudar)
function fichaHorda(n) {
  const L = loteDe(n), chefao = n % 5 === 0;
  return { horda: n, tatica: taticaDe(n), lote: L + 1, lote_nome: LOTES[L][0], chefao, micro: chefao ? 7 : waveInfo(n).count, antidotos: antidotosDe(L, chefao), bichos: (chefao ? [2, 0, 1] : [0, 1]).map(i => ({ i, nome: criatura(L, i)[0], poder: criatura(L, i)[6] })) };
}
// o poder em poucas palavras, tirado dos números da própria regra
const CURTO = { arm: v => `casca: -${v} por tiro`, cascaCai: () => 'perde a casca e corre', cascaVolta: () => 'casca volta 1 vez', divide: () => 'divide em 2', solta: v => `solta filhote a cada ${v} s`, ciclo: v => `escudo ${v[0]} s a cada ${v[1]} s`, inicio: v => `escudo no 1º${v > 1 ? ' ao ' + v + 'º' : ''} segundo`, quartos: v => `escudo ${String(v).replace('.', ',')} s a cada 1/4 de vida`, muco: v => `ao morrer, apaga torre ${v} s`, faisca: v => `apaga torre ${v} s`, pulso: v => `apaga torres a cada ${v} s`, termo: () => 'ignora o gelo', brasa: () => 'ferido, corre', febre: v => `apaga o Gelo a cada ${v} s`, oculto: () => 'invisível longe do Gelo', sombra: () => 'some 2 s a cada 5 s', teleporta: v => `teleporta a cada ${v} s`, pula: () => 'pula 1 parede', pulaFerido: () => 'ferido, pula 1 parede', cura: v => `cura vizinhos ${Math.round(v * 100)}%`, regen: v => `se cura ${Math.round(v * 100)}% por s`, elo: () => 'em grupo, meio dano', tapete: () => 'escudo do grupo', acido: v => `torre -1 estágio por ${v} s`, entope: v => `torre lenta por ${v} s`, ferrugem: () => 'tira estágio da torre', camaleao: () => 'resiste a quem mais bate', hibrido: () => 'poder sorteado', troca: v => `troca resistência a cada ${v} s` };
const poderCurto = (m, chefe) => { const f = Object.keys(CURTO).filter(k => m[k]).map(k => CURTO[k](m[k])); if (!f.length) f.push(m.vel > 1.2 ? 'rápido' : m.vid > 1.3 ? 'muita vida, lento' : chefe ? 'muita vida' : 'sem poder'); return f.join(' · '); };
function inimigo(lote, bi, hp, speed, reward, extra = {}) {
  const m = MEC[lote][bi];
  return { lote, bi, kind: bi === 2 ? 'chefe' : 'normal', hp: hp * m.vid, speed: speed * m.vel, reward, leak: bi === 2 ? 5 : 1, p: { ...m }, ...extra };
}
// táticas: cada horda sai em blocos, com respiro entre eles. "ritmo" estica ou aperta o intervalo, "pausa" é o respiro (s).
const TATICAS = ['Pelotões', 'Muralha', 'Isca', 'Sanduíche', 'Blitz'];
const taticaDe = n => n % 5 === 0 ? 'Guarda do chefe' : n < 3 ? 'Fila' : TATICAS[(n + Math.floor(n / 5)) % TATICAS.length];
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
const buildQueue = n => emTaticas(filaBase(n), n);
function filaBase(n) {
  const w = waveInfo(n), q = [], L = loteDe(n), k = (n - 1) % 5, premio = premioDe(n); w.hp *= bonusDinheiro() * G.pressao;
  if (k === 4) { // chefe com escolta
    q.push(inimigo(L, 2, w.hp * Math.min(18, 4 + n * .45), w.speed * .6, 100 + 4 * n));
    for (let i = 0; i < 6; i++) q.push(inimigo(L, i % 2, w.hp, w.speed, premio));
    return q;
  }
  for (let i = 0; i < w.count; i++) q.push(inimigo(L, (k < 2 ? i % 3 === 1 : i % 2 === 1) ? 1 : 0, w.hp, w.speed, premio));
  return q;
}
// híbrido nasce com um poder de um lote anterior, escolhido pela ordem de nascimento
const HERDADOS = [{ arm: 4 }, { divide: 1 }, { ciclo: [2, 6] }, { muco: 2 }, { termo: 1 }, { sombra: 1 }, { pula: 1 }, { cura: .04 }, { elo: 1 }, { acido: 4 }];
function nasce(dados, pos) {
  const p = { ...dados.p }, herda = p.hibrido ? HERDADOS[G.nextId % HERDADOS.length] : null; if (herda) Object.assign(p, herda);
  return { ...dados, p, rastro: dados.rastro ? dados.rastro.slice() : [[SPAWN[0], SPAWN[1]]], herdado: herda ? Object.keys(herda) : dados.herdado || null, semCura: 0, dissolvido: false, visto: false, id: G.nextId++, maxhp: dados.maxhp || dados.hp, x: pos.x, y: pos.y, tc: pos.tc, tr: pos.tr, slowF: 1, slowLeft: 0, idade: 0, imune: false, imuneAte: p.inicio || 0, invis: false, res: null, tocou: [], por: {} };
}
function act(a) {
  const res = executa(a);
  if (res.ok && ['place', 'upgrade', 'spec', 'sell', 'merge', 'mae', 'troca', 'reset', 'advance', 'mao'].includes(a.type) && G.phase === 'idle') salvar();
  return res;
}
function executa(a) {
  const who = a.who || 'claude';
  if (a.type === 'mao') { if (G.humano && !a.on) G.estrutura = G.towers.length >= 30 ? G.towers.map(t => [t.c, t.r]) : null; G.humano = !!a.on; say('sistema', G.humano ? 'você assumiu os controles' : 'o Claude voltou a jogar'); return { ok: true, humano: G.humano }; }
  if (who === 'claude' && (a.type === 'mae' || (['sell', 'merge', 'spec', 'troca'].includes(a.type) && G.towers.some(v => (v.id === a.id || v.id === a.com) && v.mae)))) return { ok: false, error: 'só quem joga cria ou mexe na torre mãe' };
  if (who === 'claude' && G.estrutura) {
    if (a.type === 'place' && !a.reforco && !G.estrutura.some(([c, r]) => c === a.col && r === a.row)) return { ok: false, error: 'fora da estrutura do jogador' };
  }
  // com a pessoa jogando, nada do robô mexe na partida
  if (G.humano && who === 'claude' && ['place', 'upgrade', 'spec', 'sell', 'merge', 'mae', 'troca', 'start_wave', 'boost', 'revive', 'reset', 'speed', 'say', 'auto'].includes(a.type)) return { ok: false, error: 'humano' };
  if (G.over && !['reset', 'voltar', 'revive', 'say', 'narra', 'roteiro', 'voz', 'dica', 'speed'].includes(a.type)) return { ok: false, error: 'jogo terminou: ' + G.over };
  switch (a.type) {
    case 'place': {
      const err = canPlace(a.tower, a.col, a.row); if (err) { if (err.startsWith('fecharia') || err.startsWith('prenderia')) say('sistema', `BLOQUEADO para ${who} em (col ${a.col}, row ${a.row}): ${err}`, a.col, a.row); return { ok: false, error: err }; }
      const d = TOWERS[a.tower]; G.money -= d.cost;
      const t = novaTorre(G.nextId++, a.tower, a.col, a.row);
      G.porTipo[a.tower].gasto += d.cost;
      G.towers.push(t); G.occ[a.row][a.col] = t.id; recompute(); if (a.reforco && G.estrutura) G.estrutura.push([a.col, a.row]);
      say(who, `colocou ${d.nome} #${t.id} em (col ${a.col}, row ${a.row}) por $${d.cost} · caminho agora tem ${pathCells().length - 1} passos${a.note ? ' · ' + a.note : ''}`, a.col, a.row);
      return { ok: true, id: t.id, money: G.money, path_steps: pathCells().length - 1 };
    }
    case 'upgrade': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const u = TOWERS[t.type].up[t.lvl]; if (!u) return { ok: false, error: 'já está no último estágio' };
      if (t.xp < u.xp) return { ok: false, error: `falta XP (precisa ${u.xp}, tem ${Math.floor(t.xp)})` };
      if (G.money < u.cost) return { ok: false, error: `dinheiro insuficiente (custa ${u.cost}, tem ${G.money})` };
      G.money -= u.cost; G.porTipo[t.type].gasto += u.cost; t.lvl++; t.spent += u.cost; calcula(t);
      say(who, `evoluiu ${TOWERS[t.type].nome} #${t.id} para ${ESTAGIOS[t.type][t.lvl]} (estágio ${t.lvl + 1}) por $${u.cost}${a.note ? ' · ' + a.note : ''}`, t.c, t.r); return { ok: true, lvl: t.lvl, money: G.money };
    }
    case 'spec': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const d = ANTIDOTOS[a.spec]; if (!d || d.torre !== t.type) return { ok: false, error: 'antídoto que não serve nesta torre' };
      if (t.spec === a.spec) return { ok: false, error: 'a torre já tem esse antídoto' };
      if (t.lvl < ANTIDOTO_NIVEL) return { ok: false, error: `precisa estar no estágio ${ANTIDOTO_NIVEL + 1}` };
      if (G.money < ANTIDOTO_CUSTO) return { ok: false, error: `dinheiro insuficiente (custa ${ANTIDOTO_CUSTO}, tem ${G.money})` };
      G.money -= ANTIDOTO_CUSTO; G.porTipo[t.type].gasto += ANTIDOTO_CUSTO; t.spent += ANTIDOTO_CUSTO; t.spec = a.spec;
      say(who, `especializou ${TOWERS[t.type].nome} #${t.id} em ${d.nome} por $${ANTIDOTO_CUSTO}`, t.c, t.r); return { ok: true, money: G.money };
    }
    case 'troca': {
      const t = G.towers.find(t => t.id === a.id), o = G.towers.find(t => t.id === a.com);
      if (!t || !o || t === o) return { ok: false, error: 'escolha duas torres diferentes' };
      const { c, r, x, y } = t;
      Object.assign(t, { c: o.c, r: o.r, x: o.x, y: o.y }); Object.assign(o, { c, r, x, y }); G.occ[t.r][t.c] = t.id; G.occ[o.r][o.c] = o.id;
      say(who, `trocou de lugar ${TOWERS[t.type].nome} #${t.id} e ${TOWERS[o.type].nome} #${o.id}`, t.c, t.r); return { ok: true };
    }
    case 'mae': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      if (G.phase === 'running') return { ok: false, error: 'torre mãe só se cria entre uma horda e outra' };
      const falta = faltaParaMae(t); if (!falta) return { ok: false, error: 'só uma torre no estágio máximo vira torre mãe' };
      if (falta.length) return { ok: false, error: 'falta perto, no estágio máximo: ' + falta.map(f => TOWERS[f].nome).join(', ') };
      const n = criaMae(t); say(who, `criou a TORRE MÃE a partir de ${TOWERS[t.type].nome} #${t.id}: absorveu ${n} torres`, t.c, t.r); return { ok: true, absorvidas: n };
    }
    case 'merge': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      const n = funde(t); if (!n) return { ok: false, error: t.fundidas >= FUSAO_MAX ? 'esta torre já está no limite de 24 absorvidas' : vizinhas(t).length ? 'as vizinhas já absorveram demais: passaria de 24' : 'não há torre igual encostada' };
      say(who, `fundiu ${n} ${TOWERS[t.type].nome}(s) em ${TOWERS[t.type].nome} #${t.id} · caminho agora tem ${pathCells().length - 1} passos`, t.c, t.r);
      return { ok: true, absorvidas: n, fundidas: t.fundidas, path_steps: pathCells().length - 1 };
    }
    case 'boost': {
      const d = BOOSTERS[a.id]; if (!d) return { ok: false, error: 'booster: ' + Object.keys(BOOSTERS).join('|') };
      if (G.wave < d.unlock) return { ok: false, error: `${d.nome} libera na horda ${d.unlock}` };
      if (!G.boost.cargas[a.id]) return { ok: false, error: `${d.nome} sem carga (chefão vencido dá mais uma)` };
      if (G.phase !== 'running') return { ok: false, error: 'booster só com a horda em andamento' };
      if (G.boost.ate[a.id] > G.time) return { ok: false, error: `${d.nome} já está ativo` };
      G.boost.cargas[a.id]--; G.boost.ate[a.id] = G.time + d.dur;
      if (a.id === 'turbo') for (const t of G.towers) { t.off = 0; t.down = 0; t.lento = 0; t.caida = false; t.cd = 0; calcula(t); }
      if (a.id === 'magia') { if (!G.towers.length) { G.boost.cargas.magia++; return { ok: false, error: 'não há torre para reorganizar' }; } reorganizaTudo(); J.vagas.clear(); G.estrutura = null; } // depois de reorganizar o desenho já não é o da pessoa: a trava cai
      if (a.id === 'bomba') {
        for (const z of [...G.zombies]) { z.hp -= z.maxhp * (z.kind === 'chefe' ? .15 : .4); if (z.hp <= 0) { z.morto = 1; G.money += z.reward; G.stats.kills++; morreu(z); } }
        G.zombies = G.zombies.filter(z => !z.morto);
      }
      ev({ type: 'boost', id: a.id, nome: d.nome }); say(who, `BOOSTER ${d.nome} ativado · restam ${G.boost.cargas[a.id]}`); return { ok: true, cargas: G.boost.cargas[a.id] };
    }
    case 'sell': {
      const t = G.towers.find(t => t.id === a.id); if (!t) return { ok: false, error: 'torre não existe' };
      G.occ[t.r][t.c] = 0; G.towers = G.towers.filter(x => x !== t); const v = Math.floor(t.spent * 0.7); G.money += v; G.porTipo[t.type].gasto -= t.spent; recompute();
      say(who, `vendeu torre #${t.id} por $${v} (o caminho muda de novo)`, t.c, t.r); return { ok: true, money: G.money };
    }
    case 'say': G.pensando = chamaClaude(a.msg).slice(0, 400); say(who, G.pensando); return { ok: true };
    case 'start_wave': {
      if (G.phase === 'running') return { ok: false, error: 'horda já em andamento' };
      G.phase = 'running'; G.avanco = 0; G.queue = buildQueue(G.wave); G.spawnT = 0; say(who, `chamou a horda ${G.wave} · lote ${LOTES[loteDe(G.wave)][0]} (${G.queue.length} inimigos)`); return { ok: true, wave: G.wave, zumbis: G.queue.length };
    }
    case 'speed': { const v = Number(a.value); if (!(v >= 0 && v <= 20)) return { ok: false, error: 'valor 0..20 (0 = pausa)' }; G.speed = v; say(who, 'velocidade ' + v + 'x'); return { ok: true }; }
    case 'auto': G.auto = !!a.on; say(who, 'auto-hordas ' + (G.auto ? 'ligado' : 'desligado')); return { ok: true };
    case 'advance': {
      const sec = Math.min(Number(a.seconds) || 1, 600); const w0 = G.wave; let n = Math.round(sec / DT);
      while (n-- > 0 && !G.over) { tick(); if (a.until_wave_end !== false && G.phase === 'idle' && G.wave !== w0) break; }
      return { ok: true, time: +G.time.toFixed(1), wave: G.wave, phase: G.phase, money: G.money, lives: G.lives };
    }
    case 'revive': {
      if (G.over && G.coracoes > 0) treina(); // a horda perdida também ensina
      if (!G.over) return { ok: false, error: 'o jogo não terminou' };
      if (!G.coracoes) return { ok: false, error: 'sem corações: agora só jogo novo' };
      G.coracoes--; G.over = null; G.lives = 20; G.zombies = []; G.queue = []; G.phase = 'idle'; G.avanco = 0;
      for (const t of G.towers) { t.off = 0; t.down = 0; t.lento = 0; t.caida = false; t.cd = 0; calcula(t); }
      // volta com uma carga a mais de cada booster liberado, senão a mesma horda derruba de novo
      for (const [id, d] of Object.entries(BOOSTERS)) { G.boost.ate[id] = 0; if (!d.fixo && G.wave >= d.unlock) G.boost.cargas[id] = Math.min(3, G.boost.cargas[id] + 1); }
      ev({ type: 'revive', restam: G.coracoes }); say(who, `RESSUSCITOU na horda ${G.wave} · restam ${G.coracoes} coração(ões)`); salvar(); return { ok: true, coracoes: G.coracoes };
    }
    case 'reset': reset(); J.vagas.clear(); J.absorveu = 0; return { ok: true };
    case 'guardar': ponto = foto(); postMessage({ ponto }); return { ok: true, ...resumo(ponto) };
    case 'voltar': { if (!ponto) return { ok: false, error: 'não há partida salva' }; const recorde = G.recorde, humano = G.humano; reset(); carregar(ponto); G.recorde = Math.max(G.recorde, recorde); G.humano = humano; return { ok: true, ...resumo(ponto) }; }
  }
  return { ok: false, error: 'ação desconhecida: ' + a.type };
}
const CENTRO = (c, r) => ({ x: cc(c, r).x, y: cc(c, r).y, tc: c, tr: r });
const restoAte = z => G.D[z.tr][z.tc] * CS + Math.hypot(cc(z.tc, z.tr).x - z.x, cc(z.tc, z.tr).y - z.y); // quanto falta até a saída
// vento: empurra o bicho de volta pelo caminho que ele já andou. Cada bicho aguenta poucos empurrões, senão nunca sairia.
const podeEmpurrar = z => !(z.vento > G.time) && (z.empurroes || 0) < 4;
function empurra(z, d) {
  if (z.kind === 'chefe') d *= .35;
  while (d > 0 && z.rastro.length) {
    const [c, r] = z.rastro[z.rastro.length - 1];
    if (G.occ[r][c]) { z.rastro = []; break; }
    const p = cc(c, r), dx = p.x - z.x, dy = p.y - z.y, dist = Math.hypot(dx, dy);
    if (dist > d) { z.x += dx / dist * d; z.y += dy / dist * d; break; }
    z.x = p.x; z.y = p.y; d -= dist; z.rastro.pop(); z.tc = c; z.tr = r;
  }
}
// as torres trocam de lugar e quem ainda está vivo volta para a entrada, com a vida que tinha; quem morreu não volta
function reorganizaTudo() {
  const m = reorganiza(G.towers, { cols: COLS, rows: ROWS, spawn: SPAWN, exit: EXIT }), movs = [];
  for (const t of G.towers) G.occ[t.r][t.c] = 0;
  for (const t of G.towers) {
    const [c, r] = m.lugar.get(t.id), p = cc(c, r);
    movs.push({ id: t.id, x: t.x, y: t.y }); Object.assign(t, { c, r, x: p.x, y: p.y, cd: 0 }); G.occ[r][c] = t.id;
  }
  recompute();
  const voltam = G.zombies.slice().sort((a, b) => a.rastro.length - b.rastro.length).reverse().map(z => ({ ...z, rastro: null, empurroes: 0, vento: 0, ritmo: .8, pausa: 0 }));
  G.queue.unshift(...voltam); G.zombies = []; G.spawnT = 2.5;
  ev({ type: 'magia', movs });
}
const torresPerto = (z, raio) => G.towers.filter(t => Math.hypot(z.x - t.x, z.y - t.y) <= raio);
const protegida = t => G.towers.some(i => tem(i, 'isolante') && Math.abs(i.c - t.c) <= 2 && Math.abs(i.r - t.r) <= 2);
const desliga = (t, s) => { if (!t.mae && !protegida(t)) t.off = Math.max(t.off, G.time + s); };
function poderes(z, novos) {
  const p = z.p, ciclo = s => Math.floor(z.idade / s) !== Math.floor((z.idade - DT) / s);
  z.idade += DT;
  const antes = z.imune;
  z.imune = z.idade < z.imuneAte || (p.ciclo ? z.idade % p.ciclo[1] > p.ciclo[1] - p.ciclo[0] : false);
  if (antes && !z.imune && p.ciclo && p.divide && !z.filho && !z.dissolvido) { p.divide = 0; novos.push(nasce({ ...z, hp: z.hp * .5, maxhp: z.maxhp * .5, filho: 1, reward: 1 }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); z.hp *= .5; z.maxhp *= .5; }
  z.invis = !z.visto && ((p.sombra && z.idade % 5 > 3) || (p.oculto && !G.towers.some(t => t.type === 'ice' && t.off <= G.time && Math.hypot(z.x - t.x, z.y - t.y) <= t.range)));
  if (p.regen && !(z.semCura > G.time)) z.hp = Math.min(z.maxhp, z.hp + z.maxhp * p.regen * DT);
  if (p.cura && ciclo(2)) for (const o of G.zombies) if (o !== z && !(o.semCura > G.time) && !(o.curadoEm > G.time - 1.95) && Math.hypot(o.x - z.x, o.y - z.y) <= 70) { o.hp = Math.min(o.maxhp, o.hp + o.maxhp * p.cura); o.curadoEm = G.time; } // cura não acumula: com vários curandeiros juntos a horda ficava imortal
  if (p.pulso && ciclo(p.pulso)) { for (const t of torresPerto(z, 85)) desliga(t, 2); ev({ type: 'pulso', x: z.x, y: z.y, r: 85 }); }
  if (p.febre && ciclo(p.febre)) { for (const t of G.towers) if (t.type === 'ice' && !tem(t, 'frio')) desliga(t, 4); ev({ type: 'pulso', x: z.x, y: z.y, r: 140 }); }
  if (p.solta && !z.dissolvido && ciclo(p.solta) && (z.soltou || 0) < 12) { z.soltou = (z.soltou || 0) + 1; novos.push(nasce(inimigo(z.lote, 0, z.maxhp / 40, waveInfo(G.wave).speed, 1, { filho: 1, rastro: z.rastro }), { x: z.x, y: z.y, tc: z.tc, tr: z.tr })); }
  if (p.teleporta && !z.visto && ciclo(p.teleporta) && !(G.boost.ate.gelo > G.time)) { let c = z.tc, r = z.tr; for (let i = 0; i < 3 && G.D[r][c] > 1; i++) { z.rastro.push([c, r]); [c, r] = nextCell(c, r); } Object.assign(z, CENTRO(c, r)); }
  for (const t of G.towers) {
    if (Math.abs(t.x - z.x) > 44 || Math.abs(t.y - z.y) > 44 || z.tocou.includes(t.id)) continue;
    if (p.faisca) desliga(t, p.faisca);
    const salva = (p.acido || p.entope || p.ferrugem) && protegida(t);
    if (p.acido && !salva) t.down = G.time + p.acido;
    if (p.entope && !salva) t.lento = G.time + p.entope;
    if (p.ferrugem && !salva && t.lvl > 0 && (z.roeu || 0) < 3) { t.lvl--; z.roeu = (z.roeu || 0) + 1; say('sistema', `a ferrugem tirou um estágio de ${TOWERS[t.type].nome} #${t.id}`, t.c, t.r); }
    z.tocou.push(t.id);
  }
}
// pular parede: se do outro lado de uma torre o caminho fica bem mais curto, o bicho salta (uma vez só)
function tentaPulo(z) {
  if (z.pulou || z.visto || !(z.p.pula || (z.p.pulaFerido && z.hp < z.maxhp / 2))) return false;
  for (const [dc, dr] of DIRS) {
    const wc = z.tc + dc, wr = z.tr + dr, lc = z.tc + 2 * dc, lr = z.tr + 2 * dr;
    if (inb(lc, lr) && G.occ[wr][wc] > 0 && !G.occ[lr][lc] && G.D[lr][lc] <= G.D[z.tr][z.tc] - 6) { z.pulou = 1; z.rastro = []; z.tc = lc; z.tr = lr; ev({ type: 'pulo', x: z.x, y: z.y, x2: lc * CS + CS / 2, y2: lr * CS + CS / 2, nome: criatura(z.lote, z.bi)[0] }); return true; }
  }
  return false;
}
function fere(z, t) {
  if (tem(t, 'frio') && z.p.brasa) z.acendeu = 1;
  if (z.imune && !t.fura && !tem(t, 'rompe')) return 0;
  let d = t.dmg;
  if (z.res === t.type && !t.mae && !tem(t, 'anti')) d *= .4;
  if (tem(t, 'broca') && z.p.arm) { z.p.arm = 0; z.voltou = 1; }
  if (tem(t, 'cauterio')) z.semCura = G.time + 3;
  if (tem(t, 'solvente')) z.dissolvido = true;
  if (tem(t, 'anti') && z.herdado) { for (const k of z.herdado) delete z.p[k]; z.herdado = null; }
  if (z.p.arm && !t.fura) d = Math.max(1, d - z.p.arm * (1 - Math.min(1, (t.perfura || 0) + (t.ap ? t.ap.perf : 0))));
  if (z.p.elo && !tem(t, 'solvente') && G.zombies.filter(o => o !== z && o.p.elo && Math.hypot(o.x - z.x, o.y - z.y) <= 60).length >= 2) d *= .5;
  if (z.p.tapete && !tem(t, 'solvente')) d *= 1 - Math.min(.7, .12 * G.zombies.filter(o => o !== z && Math.hypot(o.x - z.x, o.y - z.y) <= 90).length);
  const tirou = Math.min(z.hp, d); z.hp -= d;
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
  const fontes = G.towers.filter(s => TOWERS[s.type].apoio && s.off <= G.time);
  for (const s of fontes) s.cobre = 0;
  for (const t of G.towers) {
    t.ap = null; if (TOWERS[t.type].apoio) continue;
    for (const s of fontes) if (Math.hypot(s.x - t.x, s.y - t.y) <= s.range) {
      s.cobre++; const a = t.ap || (t.ap = { vel: 0, perf: 0, ouro: 0, alc: 0, de: null });
      a.vel = Math.max(a.vel, s.vel); a.perf = Math.max(a.perf, s.perf); a.alc = Math.max(a.alc, s.alc); if (s.ouro > a.ouro) { a.ouro = s.ouro; a.de = s; }
    }
  }
}
// cada torre de gelo que acerta deixa uma camada de cristal por 4 s; quanto mais camadas, mais cada uma rende (+10%)
const CRISTAL_DURA = 4, CRISTAL_TETO = .006;
function cristaliza() {
  const vidaRef = waveInfo(G.wave).hp * bonusDinheiro() * G.pressao, porId = new Map(G.towers.map(t => [t.id, t]));
  for (const z of [...G.zombies]) {
    if (!z.cristais || z.morto) continue;
    const vivas = []; let soma = 0;
    for (const [id, c] of z.cristais) if (c.ate > G.time && porId.has(id)) { vivas.push([porId.get(id), c]); soma += c.f; } else z.cristais.delete(id);
    if (!vivas.length || z.imune) continue;
    const taxa = Math.min(CRISTAL_TETO, soma * (1 + .1 * (vivas.length - 1))) * (z.kind === 'chefe' ? .25 : 1) * (z.res === 'ice' ? .4 : 1);
    const tirou = Math.min(z.hp, z.maxhp * taxa * DT); z.hp -= tirou;
    for (const [t, c] of vivas) { const parte = tirou * c.f / soma; t.dano += parte; G.porTipo[t.type].dano += parte; t.xp += parte / vidaRef * 10; }
    if (z.hp <= 0) abate(z, vivas[0][0]);
  }
  G.zombies = G.zombies.filter(z => !z.morto);
}
function abate(z, t) {
  z.morto = 1; G.money += z.reward; G.stats.kills++; t.kills++; G.porTipo[t.type].abates++; morreu(z);
  if (t.ap && t.ap.de) { const extra = Math.round(z.reward * t.ap.ouro); G.money += extra; t.ap.de.ganhou = (t.ap.de.ganhou || 0) + extra; }
}
function tick() {
  G.tick++; G.time += DT;
  if (G.phase === 'running') {
    G.spawnT -= DT;
    if (G.queue.length && G.spawnT <= 0) {
      const z = G.queue.shift(), p = cc(SPAWN[0], SPAWN[1]), nx = nextCell(SPAWN[0], SPAWN[1]);
      G.zombies.push(nasce(z, { x: p.x, y: p.y, tc: nx[0], tr: nx[1] })); G.spawnT = waveInfo(G.wave).interval * (z.ritmo || 1) + (z.pausa || 0);
    }
  }
  const novos = [], gelado = G.boost.ate.gelo > G.time, turbo = G.boost.ate.turbo > G.time;
  const radares = G.towers.filter(t => tem(t, 'radar') && t.off <= G.time);
  for (let i = G.zombies.length - 1; i >= 0; i--) {
    const z = G.zombies[i]; z.visto = radares.some(t => Math.hypot(z.x - t.x, z.y - t.y) <= t.range); poderes(z, novos);
    if (z.p.troca) { const tipos = Object.keys(TOWERS).filter(k => !TOWERS[k].apoio); z.res = tipos[Math.floor(z.idade / z.p.troca) % tipos.length]; }
    if (z.slowLeft > 0) { z.slowLeft -= DT; if (z.slowLeft <= 0) z.slowF = 1; }
    let step = z.speed * z.slowF * DT * (gelado ? (z.kind === 'chefe' ? .4 : 0) : 1);
    while (step > 0) {
      const t = cc(z.tc, z.tr), dx = t.x - z.x, dy = t.y - z.y, dist = Math.hypot(dx, dy);
      if (dist > step) { z.x += dx / dist * step; z.y += dy / dist * step; break; }
      z.x = t.x; z.y = t.y; step -= dist;
      if (z.tc === EXIT[0] && z.tr === EXIT[1]) { G.lives -= z.kind === 'chefe' ? G.lives : z.leak; G.stats.leaked++; G.zombies.splice(i, 1); ev({ type: 'leak' }); if (G.lives <= 0) { G.lives = 0; G.over = z.kind === 'chefe' ? 'o chefão escapou na horda ' + G.wave : 'perdeu na horda ' + G.wave; G.recorde = Math.max(G.recorde, G.wave - 1); say('sistema', 'Fim de jogo: ' + G.over); salvar(); } break; }
      z.rastro.push([z.tc, z.tr]); if (z.rastro.length > 12) z.rastro.shift();
      if (tentaPulo(z)) continue;
      const nx = nextCell(z.tc, z.tr); z.tc = nx[0]; z.tr = nx[1];
    }
  }
  G.zombies.push(...novos);
  const total = Math.max(1, (pathCells().length - 1) * CS);
  for (const z of G.zombies) G.avanco = Math.max(G.avanco, 1 - restoAte(z) / total);
  const vidaRef = waveInfo(G.wave).hp * bonusDinheiro() * G.pressao; // 10 XP = a vida de um inimigo comum desta horda
  apoia();
  cristaliza();
  for (const t of G.towers) {
    if (t.down) { const ativo = t.down > G.time; if (ativo !== !!t.caida) { t.caida = ativo; calcula(t); } }
    t.cd -= DT; if (TOWERS[t.type].apoio || t.cd > 0 || (t.off > G.time && !turbo)) continue;
    // alvo: o mais adiantado que dá para ferir; escudo fechado só se não houver outro
    const vistos = G.zombies.filter(z => !z.invis && Math.hypot(z.x - t.x, z.y - t.y) <= t.range * (1 + (t.ap ? t.ap.alc : 0))).sort((a, b) => (t.empurra ? podeEmpurrar(b) - podeEmpurrar(a) : tem(t, 'rompe') ? 0 : a.imune - b.imune) || restoAte(a) - restoAte(b));
    if (!vistos.length) continue; t.cd = t.rate * (turbo ? .5 : t.lento > G.time ? 2 : 1) / (1 + (t.ap ? t.ap.vel : 0));
    for (const tg of vistos.slice(0, t.alvos)) {
      ev({ type: 'shot', mae: !!t.mae, tower: t.id, kind: t.type, x1: t.x, y1: t.y, x2: tg.x, y2: tg.y, aoe: t.aoe });
      const alvos = t.aoe ? G.zombies.filter(z => Math.hypot(z.x - tg.x, z.y - tg.y) <= t.aoe) : [tg];
      for (const z of alvos) {
        if (z.morto) continue;
        const tirou = fere(z, t); t.dano += tirou; G.porTipo[t.type].dano += tirou; t.xp += tirou / vidaRef * 10;
        if (t.slow && !z.imune) { const f = z.p.termo && !tem(t, 'frio') ? (t.quente ? (1 + t.slow) / 2 : 1) : t.slow; if (f < 1) { if (z.slowF === 1 && t.type === 'ice') t.xp += 1; z.slowF = Math.min(z.slowF, z.kind === 'chefe' ? Math.max(f, .4) : f); /* chefão resiste ao gelo, senão a horda se arrasta por minutos */ z.slowLeft = Math.max(z.slowLeft, t.slowT); } }
        if (t.empurra && z.hp > 0 && podeEmpurrar(z)) { empurra(z, t.empurra); z.vento = G.time + 2.5; z.empurroes = (z.empurroes || 0) + 1; t.xp += 1.5; } // o vento ganha XP empurrando
        if (t.cristal && !z.imune) (z.cristais || (z.cristais = new Map())).set(t.id, { ate: G.time + CRISTAL_DURA, f: t.cristal });
        if (z.hp <= 0) abate(z, t);
      }
    }
    G.zombies = G.zombies.filter(z => !z.morto);
  }
  if (!G.over && G.phase === 'running' && !G.queue.length && !G.zombies.length) {
    G.phase = 'idle'; const b = 20 + 3 * G.wave; G.money += b; say('sistema', `horda ${G.wave} vencida (+$${b})`); treina(); G.recorde = Math.max(G.recorde, G.wave); G.wave++;
    for (const [id, d] of Object.entries(BOOSTERS)) {
      if (d.fixo) continue;
      if (d.unlock === G.wave) { G.boost.cargas[id] = 1; say('sistema', `Booster liberado: ${d.nome}`); }
      else if (G.wave > d.unlock && (G.wave - 1) % 5 === 0) G.boost.cargas[id] = Math.min(3, G.boost.cargas[id] + 1);
    }
    const av = Math.max(0, Math.min(1, G.avanco)), sobe = G.wave <= 15 ? 1 : av < 0.35 ? 1.05 : av < 0.65 ? 1.02 : 1; G.pressao *= sobe; G.ultimoAvanco = Math.round(av * 100);
    say('sistema', `eles chegaram só até ${G.ultimoAvanco}% do caminho${sobe > 1 ? ` · pressão da estratégia +${Math.round((sobe - 1) * 100)}%` : ''}`); salvar();
    const novas = Object.values(TOWERS).filter(d => d.unlock === G.wave).map(d => d.nome); if (novas.length) say('sistema', 'Torre nova liberada: ' + novas.join(', '));
    if (G.auto) act({ type: 'start_wave', who: 'auto' });
  }
}
function morreu(z) {
  if (z.p.muco) { const t = torresPerto(z, 62)[0]; if (t) desliga(t, z.p.muco); }
  if (z.p.divide && !z.filho && !z.dissolvido) for (let i = 0; i < 2; i++) G.zombies.push(nasce({ ...z, hp: z.maxhp * .35, maxhp: z.maxhp * .35, filho: 1, reward: 1, speed: z.speed * (1 + i * .12) }, { x: z.x, y: z.y, tc: z.tc, tr: z.tr }));
}
let ativa = false; // só anda com a página aberta e à vista
setInterval(() => { if (!ativa || G.over || G.speed <= 0) return; for (let i = 0, n = Math.round(G.speed); i < n && !G.over; i++) tick(); }, 33);

function state() {
  const p = pathCells();
  return { tick: G.tick, time: +G.time.toFixed(2), phase: G.phase, wave: G.wave, money: G.money, lives: G.lives, speed: G.speed, auto: G.auto, over: G.over, humano: !!G.humano, salvo: resumo(ponto), estrutura: G.estrutura, coracoes: G.coracoes, stats: G.stats, pensando: G.pensando, narracao: G.narracao, narra_n: G.narraN, audio: G.audio, dicas: (G.dicas || []).slice(-5), recorde: G.recorde, recorde_antigo: G.recordeAntigo, boosters: Object.entries(BOOSTERS).map(([id, d]) => ({ id, nome: d.nome, unlock: d.unlock, dur: d.dur, fixo: d.fixo || 0, cargas: G.boost.cargas[id], ativo: +Math.max(0, G.boost.ate[id] - G.time).toFixed(1) })), proxima: proximaHorda(), seguintes: [G.wave + 1, G.wave + 2].map(n => proximaHorda(n)),
    por_tipo: Object.fromEntries(Object.entries(G.porTipo).map(([k, v]) => [k, { ...v, dano: Math.round(v.dano), torres: G.towers.filter(t => t.type === k).length }])),
    grid: { cols: COLS, rows: ROWS, cell: CS, spawn: SPAWN, exit: EXIT }, path: p, path_steps: Math.max(0, p.length - 1), queue_restante: G.queue.length,
    towers: (apoia(), G.towers).map(t => ({ apoio: t.ap ? { vel: t.ap.vel, perf: t.ap.perf, ouro: t.ap.ouro, alc: t.ap.alc } : null, alc: t.alc, vel: t.vel, perf: t.perf, ouro: t.ouro, cristal: t.cristal, cobre: t.cobre || 0, ganhou: t.ganhou || 0, id: t.id, type: t.type, alvos: t.alvos, fura: t.fura, slow: t.slow, col: t.c, row: t.r, lvl: t.lvl, estagio: ESTAGIOS[t.type][t.lvl], xp: Math.floor(t.xp), range: Math.round(t.range * (1 + (t.ap ? t.ap.alc : 0))), empurra: t.empurra, dmg: Math.round(t.dmg), rate: t.rate, aoe: t.aoe, fundidas: t.fundidas, spec: t.spec, maestria: t.maestria || 0, perfura: t.perfura || 0, mae: !!t.mae, mae_falta: faltaParaMae(t), mae_leva: faltaParaMae(t)?.length === 0 ? alcanceDaMae(t).length : 0, vizinhas_iguais: cabem(t).length, vizinhas_total: vizinhas(t).length, off: t.off > G.time, down: t.down > G.time, kills: t.kills, venda: Math.floor(t.spent * 0.7), dano: Math.round(t.dano), next_upgrade_cost: (TOWERS[t.type].up[t.lvl] || {}).cost ?? null, next_upgrade_xp: (TOWERS[t.type].up[t.lvl] || {}).xp ?? null })),
    zombies: G.zombies.map(z => ({ id: z.id, kind: z.kind, lote: z.lote, bi: z.bi, nome: criatura(z.lote, z.bi)[0], filho: !!z.filho, imune: z.imune, invis: !!z.invis, casca: !!z.p.arm, cristais: z.cristais ? z.cristais.size : 0, lento: z.slowF < 1, soprado: z.vento > G.time + 1.9, res: z.res, hp: Math.ceil(z.hp), maxhp: Math.ceil(z.maxhp), x: Math.round(z.x), y: Math.round(z.y), col: Math.floor(z.x / CS), row: Math.floor(z.y / CS), resto_px: Math.round(G.D[z.tr][z.tc] * CS) })),
    tower_defs: Object.fromEntries(Object.entries(TOWERS).map(([k, d]) => [k, { ...d, liberada: G.wave >= d.unlock }])), events: G.events.filter((e, i) => e.type !== 'shot' || i >= G.events.length - 40), log: G.log.slice(-40) };
}

// ---------- robô: joga quando a pessoa entrega os controles ----------
const espera = ms => new Promise(r => setTimeout(r, ms)), PARA = Symbol('humano');
const manda = a => { const r = act({ who: 'claude', ...a }); if (r.error === 'humano') throw PARA; return r; };
const perto = (a, b) => a.type === b.type && Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1;
const J = { TOWERS, partida: 0, vagas: new Set(), caminho: () => pathCells(), estrutura: () => G.estrutura, pede: () => proximaHorda().antidotos,
  // com uma torre mãe ao alcance de quem joga, o robô não gasta o caixa do labirinto novo
  get reserva() { return !G.towers.some(t => t.mae) && G.towers.some(t => { const f = faltaParaMae(t); return f && !f.length; }) ? 2500 : 0; },
  get G() { return { wave: G.wave, money: Math.max(0, G.money - J.reserva), towers: G.towers, occ: G.occ.map(l => l.map(v => (v > 0 ? v : 0))) }; },
  // casa de torre absorvida fica vazia até o fim da partida (ou até o Reorganizar)
  act: async a => { const alvo = a.type === 'merge' && G.towers.find(t => t.id === a.id), vizinhas = alvo ? G.towers.filter(v => perto(v, alvo)) : [], r = manda(a); if (r.ok) for (const v of vizinhas) if (!G.occ[v.r][v.c]) J.vagas.add(v.c + ',' + v.r); await espera(a.type === 'place' ? 120 : 260); return r; } };
async function robo() {
  for (;;) {
    await espera(300); if (!ativa || G.humano || G.speed <= 0) continue;
    try {
      if (G.over) { await espera(5000); if (!G.humano) manda({ type: G.coracoes ? 'revive' : 'reset' }); }
      else if (G.phase !== 'running') { await gasta(J, G.estrutura ? PLANO_ESTRUTURA : PLANO); await espera(1500); manda({ type: 'start_wave' }); }
      else { const e = state(), id = socorro({ total: e.path_steps * CS, vidas: e.lives, boosters: e.boosters, zumbis: e.zombies.map(z => ({ resto: z.resto_px, chefe: z.kind === 'chefe' })) }); if (id) manda({ type: 'boost', id }); }
    } catch (e) { if (e !== PARA) throw e; }
  }
}

// ---------- conversa com a página: { n, q, d } vira { n, r } ----------
const RESPONDE = {
  inicio: ({ partida, guardada }) => { reset(); if (partida) carregar(partida); ponto = guardada; robo(); return { horda: G.wave, torres: G.towers.length }; },
  ativa: v => { ativa = v; return true; }, estado: () => state(), act: a => act(a), foto,
  pode: a => { const e = canPlace(a.type, a.col, a.row); return { ok: !e, error: e }; },
};
onmessage = ({ data: { n, q, d } }) => { let r; try { r = RESPONDE[q](d); } catch (e) { r = { ok: false, error: String(e) }; } postMessage({ n, r }); };
