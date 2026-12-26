// Guia dos inimigos: quantos já foram pegos, metas e ouro de cada um, mais as missões das torres. Vale para as regras e para a tela.
(function (raiz) {
// a multidão cresce até a 100: 2 vezes na 20, 5 na 60, 10 na 100. Vida, prêmio e estrago são repartidos: a horda inteira vale o mesmo
const MULTI = [[10, 1], [20, 2], [60, 5], [100, 10]];
const multidao = n => { if (n <= 10) return 1; if (n >= 100) return 10; const i = MULTI.findIndex(([h]) => n <= h), [a, x] = MULTI[i - 1], [b, y] = MULTI[i]; return x + (y - x) * (n - a) / (b - a); };
const premio = n => Math.round((3 + n / 4) * Math.pow(1.10, Math.max(0, n - 10))), tropa = n => n % 5 === 0 ? 11 : Math.min(60, 6 + 2 * n) * 1.8;
// MESADA: da 101 em diante o que o jogo dá não depende de quantos bichos vêm. Cada bloco de 100 hordas dá, somado, uma vez e meia o que deu
// o bloco anterior; passar disso, só com torre que rende dinheiro. A soma das hordas 1 a 100 sai dos prêmios de lá: tropa, chefe, voador, dourado, subchefe e vitória
const MESADA = 1.5, MESADA_SOBE = Math.pow(MESADA, 1 / 100);
const daHorda = n => { const p = premio(n), t = n % 5 === 0 ? 6 : Math.min(60, 6 + 2 * n); return t * 1.8 * Math.max(1, Math.round(p / 1.8)) + (n % 5 === 0 ? 100 + 4 * n : 0) + (n >= 8 && [1, 3, 4].includes(n % 5) ? 3 * p : 0) + (n >= 12 && n % 5 === 2 ? 10 * p : 0) + (n % 3 === 0 && n % 5 ? 8 * p : 0) + 20 + 3 * n; };
const ATE_100 = Array.from({ length: 100 }, (_, i) => daHorda(i + 1)).reduce((s, v) => s + v, 0) * 1.131; // mais o guia e as missões até a 100 (medido: 10,3 milhões sobre 78,5)
const mesada = n => MESADA * ATE_100 * (MESADA_SOBE - 1) / (MESADA - 1) * Math.pow(MESADA_SOBE, n - 101);
// na primeira volta dos mundos (101 a 200) um quinto da mesada sai como prêmio do guia e das missões; depois sai tudo por horda
const GUIA_PARTE = .2, ouroDaHorda = (n, sel) => mesada(n) * (n <= 200 && !sel ? 1 - GUIA_PARTE : 1);
// quanto uma horda rende por abate: o ouro de cada meta é uma parte da renda da horda em que o bicho estreia
const renda = n => n > 100 ? ouroDaHorda(n) : n % 5 === 0 ? 100 + 4 * n + premio(n) * 6 : premio(n) / 1.8 * tropa(n);
const bonito = v => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / p) * p; };
const PAGA = { comum: [.06, .1, .16], miudo: [.05, .08, .12], sel: [.03, .05, .08], agoureiro: [.1, .2, .3], voador: [.1, .2, .3], guardiao: [.35], chefao: [.6], chefe: [.5] };
const META = { comum: [100, 300, 600], miudo: [1000, 2500, 5000], agoureiro: [1, 4, 10], voador: [1, 5, 15], guardiao: [1], chefao: [1], chefe: [1] };
// a chave de um bicho na contagem; sombra, filhote, subchefe e ressuscitado não contam
const chave = z => z.sel ? z.sub || z.eco || z.filho ? null : 's' + z.sel : z.especie && !z.filho ? z.especie : z.filho || z.eco || z.sub ? null : z.necro ? (z.kind === 'chefe' ? 'necro' : null) : z.bonus ? 'dourado' : z.bicho ? z.bicho : z.voa ? 'voador' : 'l' + z.lote + 'b' + z.bi;
let prontas = null;
function fichas() {
  if (prontas) return prontas;
  const { LOTES, CAR, SELECAO } = fichas.de, L = [];
  const poe = (f, metas = META[f.cl]) => L.push({ ...f, passos: metas.map((meta, i) => ({ meta, ouro: bonito(renda(f.base || f.n) * PAGA[f.cl][i]), ...(f.antes ? { antes: bonito(renda(f.antes) * PAGA[f.cl][i]) } : {}) })) });
  LOTES.slice(0, 20).forEach((l, i) => {
    const h = i * 5 + 1; let total = 0; for (let n = h; n < h + 5; n++) total += tropa(n) * multidao(n) / 2;
    l[3].forEach((b, bi) => poe({ id: 'l' + i + 'b' + bi, nome: b[0], texto: b[6], lote: i, bi, grupo: 'antes', cl: 'comum', n: h, ate: h + 4 }, [.2, .5, .85].map((k, j) => Math.min(META.comum[j], bonito(total * k)))));
    // na 70 quem vem é o Ressuscitador; nas hordas de CHEFES_NOVOS (server.js) este só vem em partida antiga, sem os chefes novos.
    if (h !== 66) poe({ id: 'l' + i + 'b2', nome: l[4][0], texto: l[4][6], lote: i, bi: 2, grupo: 'antes', cl: 'chefe', n: h + 4, ate: h + 4, trocado: [40, 50, 65, 75, 85, 95].includes(h + 4), antes: i === 19 ? 70 : 0 });
  });
  poe({ id: 'necro', nome: 'Ressuscitador', texto: 'Traz bichos mortos de volta e cospe os que já caíram.', lote: 13, bi: 2, necro: 1, grupo: 'antes', cl: 'chefe', n: 70, ate: 70, antes: 100 });
  poe({ id: 'mola', nome: 'Barão Mola', texto: 'Com escudo só anda. Quebrou, voa para trás. Sem escudo, pula e esmaga torre: olhe a marca no chão.', lote: 7, bi: 2, especie: 'mola', grupo: 'antes', cl: 'chefe', n: 40 });
  poe({ id: 'rainha', nome: 'Rainha Zum-Zum', texto: 'Voa por cima de tudo e solta vespas e formigas. A vespa vai reto para a saída.', lote: 9, bi: 2, especie: 'rainha', grupo: 'antes', cl: 'chefe', n: 50 });
  poe({ id: 'voador', nome: 'Voador', texto: 'Muita vida e um bando veloz junto. Torre que o alcança só atira nele. Derrubado, dá um booster.', lote: 0, bi: 0, voa: 1, grupo: 'antes', cl: 'voador', n: 8 });
  poe({ id: 'dourado', nome: 'Passarinho dourado', texto: 'Dá voltas no mapa e foge. Derrubado, dá três boosters.', lote: 7, bi: 1, voa: 1, grupo: 'antes', cl: 'voador', n: 12, base: 37 });
  const pri = {}, vem = {};
  for (const h of CAR.HORDAS) for (const g of h.grupos) { pri[g.bicho] = pri[g.bicho] || h.n; vem[g.bicho] = vem[g.bicho] || new Set(); (g.tracos || []).forEach(t => vem[g.bicho].add(t)); }
  CAR.MUNDOS.forEach((m, i) => {
    const novo = (id, nome, texto, cl, n) => { const [lote, bi] = CAR.ONDE[id]; poe({ id, nome, texto, lote, bi, grupo: i, cl, n, tracos: [...(vem[id] || [])] }); };
    m.b.forEach((b, j) => novo(b[0], b[1], b[2], j === 4 ? 'guardiao' : j === 5 ? 'chefao' : 'comum', j === 4 ? 105 + i * 10 : j === 5 ? 110 + i * 10 : pri[b[0]] || 101 + i * 10));
    const id = CAR.GENTE[i][4]; novo(id, CAR.MIUDOS[id], CAR.T.miudo.faz, 'miudo', pri[id] || 101 + i * 10);
    if (!i) novo('agoureiro', 'Agoureiro', CAR.T.agouro.faz, 'agoureiro', pri.agoureiro || 101);
  });
  // partida nova: os 100 da seleção, um por horda. São 80 comuns no lugar de 40, então cada um paga metade
  for (const e of SELECAO ? SELECAO.lista : []) {
    const f = { id: 's' + e.n, nome: e.nome, texto: e.frase, lote: e.lote, bi: e.bi, degrau: e.d, tres: e.especie, grupo: 'sel', cl: e.chefe ? 'chefe' : 'sel', n: e.n };
    if (e.chefe) poe(f); else { const total = tropa(e.n) * multidao(e.n); poe(f, [.3, 1, 2].map((k, j) => Math.min(META.comum[j], bonito(total * k)))); }
  }
  fichas.por = Object.fromEntries(L.map(f => [f.id, f]));
  return prontas = L;
}
// a missão paga pela horda em que foi cumprida, até o teto dela: evoluir cedo não vira fortuna
// o golpe que a ficha do guia mostra: [gesto, cor]. Vale a marca do bicho; nos dos mundos, o que o texto dele conta
const GOLPES = [['raio', 'joga', '#ffe45c'], ['gota', 'joga', '#b6ff3c'], ['chama', 'joga', '#ff7a2b'], ['cruz', 'alto', '#63ff8e'], ['invisivel', 'some', '#c9d6e4'], ['escudo', 'escudo', '#74c0fc'], ['casca', 'defende', '#cdd6df'], ['mola', 'salta', '#ffb052'], ['rastro', 'corre', '#9bf0ff'], ['elo', 'abre', '#ffd43b'], ['dna', 'gira', '#e599f7']];
const CONTA = [[/[Ii]nvisível|[Ss]ome |Mergulha|disfarça|redemoinho|Teleporta/, 'some', '#c9d6e4'], [/[Cc]ura|Ressuscita|Levanta/, 'alto', '#63ff8e'], [/torre|teia|veneno/, 'joga', '#ffd43b'], [/[Ii]mune|[Ee]scudo|[Cc]asca|pele/, 'escudo', '#74c0fc'], [/Pula|parede/, 'salta', '#ffb052'], [/dois|cópias|sombra|cabeças|resistência/, 'gira', '#e599f7'], [/rápid|Rapid|veloz|[Cc]orre|Dispara/, 'corre', '#9bf0ff']];
const golpe = (f, marcas) => { if (f.especie === 'mola') return ['pulo', '#ffb052']; if (f.especie || f.necro) return ['alto', f.necro ? '#b197fc' : '#ffd21f']; const m = GOLPES.find(g => marcas.includes(g[0])), g = m || CONTA.find(g => g[0].test(f.texto)); return g ? g.slice(1) : f.cl.startsWith('chef') || f.cl === 'guardiao' ? ['alto', '#ff6b6b'] : ['defende', '#cdd6df']; };
const visiveis = (chefes, sel) => fichas().filter(f => sel ? f.grupo === 'sel' || f.id === 'voador' || f.id === 'dourado' : f.grupo === 'sel' ? false : chefes ? !f.trocado : !f.especie);
const ouroT = (m, onda) => bonito(renda(Math.max(1, Math.min(m.n, onda))) * m.k);
const TORRES = [
  { id: 'e4', nome: 'Primeira de cada tipo no 4º estágio', vezes: 8, n: 20, k: .5 },
  { id: 'e7', nome: 'Primeira de cada tipo no 7º estágio', vezes: 8, n: 45, k: .5 },
  { id: 'e8', nome: 'Primeira de cada tipo na 8ª evolução', vezes: 8, n: 90, k: .4 },
  { id: 'oito', nome: 'As 8 torres diferentes na 8ª evolução', vezes: 1, meta: 8, n: 95, k: 1.5 },
  { id: 'mae', nome: 'Criar a primeira torre-mãe', vezes: 1, n: 60, k: 1 },
  { id: 'mae2', nome: 'Uma torre-mãe engolir outra', vezes: 1, n: 100, k: 1 },
  { id: 'limpa', nome: 'Vencer 10 hordas sem perder vida, da 101 em diante', vezes: 1, meta: 10, n: 101, k: .8 },
];
// o bônus de um passo. Até 25/12 o Ressuscitador (70) pagava o valor da 100, e o Paciente Zero (100) o da 70. Quem já recebeu assim (tem o Ressuscitador
// na conta sem o carimbo "novo", que o server.js põe na hora de pagar) termina com o par antigo: não recebe o prêmio grande duas vezes nem perde nada
const bonus = (p, g) => p.antes && g && g.necro && !g.novo ? p.antes : p.ouro;
// onde a contagem está: quantos já pegou, qual a próxima meta e quanto falta
const situacao = (f, tem = 0, g) => { const p = f.passos.find(p => tem < p.meta); return { tem, falta: p ? p.meta - tem : 0, meta: p ? p.meta : f.passos[f.passos.length - 1].meta, ouro: p ? bonus(p, g) : 0, feitas: f.passos.filter(p => tem >= p.meta).length }; };
Object.assign(raiz, { GUIA: { fichas, visiveis, bonus, golpe, chave, situacao, TORRES, ouroT, multidao, renda, mesada, ouroDaHorda, ATE_100, liga: de => { fichas.de = de; } } });
if (raiz.LOTES && raiz.CAR) raiz.GUIA.liga(raiz); // na página os dados já estão carregados
})(globalThis);
