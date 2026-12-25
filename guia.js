// Guia dos inimigos: quantos já foram pegos, metas e ouro de cada um, mais as missões das torres. Vale para as regras e para a tela.
(function (raiz) {
// a multidão cresce até a 100: 2 vezes na 20, 5 na 60, 10 na 100. Vida, prêmio e estrago são repartidos: a horda inteira vale o mesmo
const MULTI = [[10, 1], [20, 2], [60, 5], [100, 10]];
const multidao = n => { if (n <= 10) return 1; if (n >= 100) return 10; const i = MULTI.findIndex(([h]) => n <= h), [a, x] = MULTI[i - 1], [b, y] = MULTI[i]; return x + (y - x) * (n - a) / (b - a); };
const premio = n => Math.round((3 + n / 4) * Math.pow(1.10, Math.max(0, n - 10))), tropa = n => n % 5 === 0 ? 11 : Math.min(60, 6 + 2 * n) * 1.8;
// quanto uma horda rende por abate: o ouro de cada meta é uma parte da renda da horda em que o bicho estreia
const renda = n => n > 100 ? 35e6 * Math.pow(1.04, n - 101) : n % 5 === 0 ? 100 + 4 * n + premio(n) * 6 : premio(n) / 1.8 * tropa(n);
const bonito = v => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / p) * p; };
const PAGA = { comum: [.06, .1, .16], miudo: [.05, .08, .12], agoureiro: [.1, .2, .3], voador: [.1, .2, .3], guardiao: [.35], chefao: [.6], chefe: [.5] };
const META = { comum: [100, 300, 600], miudo: [1000, 2500, 5000], agoureiro: [1, 4, 10], voador: [1, 5, 15], guardiao: [1], chefao: [1], chefe: [1] };
// a chave de um bicho na contagem; sombra, filhote, subchefe e ressuscitado não contam
const chave = z => z.especie && !z.filho ? z.especie : z.filho || z.eco || z.sub ? null : z.necro ? (z.kind === 'chefe' ? 'necro' : null) : z.bonus ? 'dourado' : z.bicho ? z.bicho : z.voa ? 'voador' : 'l' + z.lote + 'b' + z.bi;
let prontas = null;
function fichas() {
  if (prontas) return prontas;
  const { LOTES, CAR } = fichas.de, L = [];
  const poe = (f, metas = META[f.cl]) => L.push({ ...f, passos: metas.map((meta, i) => ({ meta, ouro: bonito(renda(f.n) * PAGA[f.cl][i]) })) });
  LOTES.slice(0, 20).forEach((l, i) => {
    const h = i * 5 + 1; let total = 0; for (let n = h; n < h + 5; n++) total += tropa(n) * multidao(n) / 2;
    l[3].forEach((b, bi) => poe({ id: 'l' + i + 'b' + bi, nome: b[0], texto: b[6], lote: i, bi, grupo: 'antes', cl: 'comum', n: h, ate: h + 4 }, [.2, .5, .85].map((k, j) => Math.min(META.comum[j], bonito(total * k)))));
    if (i < 19) poe({ id: 'l' + i + 'b2', nome: l[4][0], texto: l[4][6], lote: i, bi: 2, grupo: 'antes', cl: 'chefe', n: h + 4, ate: h + 4 });
  });
  poe({ id: 'necro', nome: 'Ressuscitador', texto: 'Traz bichos mortos de volta e cospe os que já caíram.', lote: 19, bi: 2, necro: 1, grupo: 'antes', cl: 'chefe', n: 100, ate: 100 });
  poe({ id: 'mola', nome: 'Barão Mola', texto: 'Com escudo só anda. Quebrou, voa para trás. Sem escudo, pula e esmaga torre: olhe a marca no chão.', lote: 7, bi: 2, especie: 'mola', grupo: 'antes', cl: 'chefe', n: 40 });
  poe({ id: 'rainha', nome: 'Rainha Zum-Zum', texto: 'Voa por cima de tudo e solta vespas e formigas. A vespa vai reto para a saída.', lote: 9, bi: 2, especie: 'rainha', grupo: 'antes', cl: 'chefe', n: 50 });
  poe({ id: 'voador', nome: 'Voador', texto: 'Muita vida e um bando veloz junto. Torre que o alcança só atira nele. Derrubado, dá um booster.', lote: 0, bi: 0, voa: 1, grupo: 'antes', cl: 'voador', n: 8 });
  poe({ id: 'dourado', nome: 'Passarinho dourado', texto: 'Dá voltas no mapa e foge. Derrubado, dá três boosters.', lote: 7, bi: 1, voa: 1, grupo: 'antes', cl: 'voador', n: 37 });
  const pri = {}, vem = {};
  for (const h of CAR.HORDAS) for (const g of h.grupos) { pri[g.bicho] = pri[g.bicho] || h.n; vem[g.bicho] = vem[g.bicho] || new Set(); (g.tracos || []).forEach(t => vem[g.bicho].add(t)); }
  CAR.MUNDOS.forEach((m, i) => {
    const novo = (id, nome, texto, cl, n) => { const [lote, bi] = CAR.ONDE[id]; poe({ id, nome, texto, lote, bi, grupo: i, cl, n, tracos: [...(vem[id] || [])] }); };
    m.b.forEach((b, j) => novo(b[0], b[1], b[2], j === 4 ? 'guardiao' : j === 5 ? 'chefao' : 'comum', j === 4 ? 105 + i * 10 : j === 5 ? 110 + i * 10 : pri[b[0]] || 101 + i * 10));
    const id = CAR.GENTE[i][4]; novo(id, CAR.MIUDOS[id], CAR.T.miudo.faz, 'miudo', pri[id] || 101 + i * 10);
    if (!i) novo('agoureiro', 'Agoureiro', CAR.T.agouro.faz, 'agoureiro', pri.agoureiro || 101);
  });
  fichas.por = Object.fromEntries(L.map(f => [f.id, f]));
  return prontas = L;
}
// a missão paga pela horda em que foi cumprida, até o teto dela: evoluir cedo não vira fortuna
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
// onde a contagem está: quantos já pegou, qual a próxima meta e quanto falta
const situacao = (f, tem = 0) => { const p = f.passos.find(p => tem < p.meta); return { tem, falta: p ? p.meta - tem : 0, meta: p ? p.meta : f.passos[f.passos.length - 1].meta, ouro: p ? p.ouro : 0, feitas: f.passos.filter(p => tem >= p.meta).length }; };
Object.assign(raiz, { GUIA: { fichas, chave, situacao, TORRES, ouroT, multidao, renda, liga: de => { fichas.de = de; } } });
if (raiz.LOTES && raiz.CAR) raiz.GUIA.liga(raiz); // na página os dados já estão carregados
})(globalThis);
