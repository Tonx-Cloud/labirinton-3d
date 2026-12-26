// Booster Reorganizar: testa vários desenhos de labirinto, distribui as torres pelos dados de cada uma e fica com o que
// mais machuca: dano por segundo x tempo que o bicho passa no alcance. O caminho nunca fica mais curto do que estava.
import { caminho } from './improvisa.js?v=81343f7363';
const CS = 40;

// pedra do desafio do dia é parede que já está no mapa: nenhum desenho pode pôr torre em cima
const vazia = g => { const occ = Array.from({ length: g.rows }, () => Array(g.cols).fill(0)); for (const [c, r] of g.pedras || []) occ[r][c] = -1; return occ; };
const ocupa = (casas, g) => { const occ = vazia(g); for (const [c, r] of casas) occ[r][c] = 1; return occ; };
const perto = (p, c, r, raio) => p.reduce((s, [x, y]) => s + (Math.hypot(x - c, y - r) <= raio ? 1 : 0), 0);

// zigue-zague com paredes em pé: passo = distância entre paredes, ini = primeira coluna, fase = por onde começa a passagem
function zigzag(n, g, passo = 2, ini = 2, fase = 0) {
  const a = g.area || { c0: 0, c1: g.cols - 1, r0: 0, r1: g.rows - 1 }, casas = [], cima = a.r0 + 1, baixo = a.r1 - 1, pedra = vazia(g); // a = a janela em jogo, quando o mapa é menor que a grade
  const veda = new Set(g.veda || []); // passagem (ponte, lama, crosta): o caminho usa, torre não
  for (let c = a.c0 + ini, i = fase; casas.length + baixo - cima <= n && c <= a.c1 - 2; c += passo, i++)
    for (let r = cima; r <= baixo; r++) if (r !== (i % 2 ? cima : baixo) && !pedra[r][c] && !veda.has(c + ',' + r)) casas.push([c, r]);
  const occ = ocupa(casas, g);
  if (!caminho(occ, g)) return null;
  while (casas.length < n) { // a sobra entra onde mais alonga; empatou, onde mais enxerga o caminho
    const p = caminho(occ, g);
    let melhor = null;
    for (let r = cima; r <= baixo; r++) for (let c = a.c0 + 1; c < a.c1; c++) {
      if (occ[r][c] || veda.has(c + ',' + r)) continue;
      const noCaminho = p.some(([x, y]) => x === c && y === r);
      let tam = p.length;
      if (noCaminho) { occ[r][c] = 1; const q = caminho(occ, g); occ[r][c] = 0; if (!q) continue; tam = q.length; }
      const nota = 1000 * tam + perto(p, c, r, 2.6);
      if (!melhor || nota > melhor.nota) melhor = { nota, c, r };
    }
    if (!melhor) return null;
    occ[melhor.r][melhor.c] = 1; casas.push([melhor.c, melhor.r]);
  }
  return casas;
}

// rota fixa: não há parede para desenhar, só as casas que mais enxergam a estrada
function aoLado(n, g, raio) {
  const occ = vazia(g), veda = new Set(g.veda), p = caminho(occ, g), casas = [];
  for (let r = 1; r < g.rows - 1; r++) for (let c = 1; c < g.cols - 1; c++) if (!occ[r][c] && !veda.has(c + ',' + r)) casas.push([c, r, perto(p, c, r, raio)]);
  return casas.length < n ? null : casas.sort((a, b) => b[2] - a[2]).slice(0, n).map(([c, r]) => [c, r]);
}

// dano por segundo de verdade: vários alvos e área contam como mais gente apanhando
const forca = t => (t.dmg / t.rate || 0) * (t.alvos || 1) * (t.aoe ? 1 + Math.min(2, t.aoe / 40) : 1) + (t.cristal ? 50 : 0);
const controla = t => (t.slow > 0 && t.slow < 1) || t.empurra > 0;
const ehApoio = t => (t.vel || 0) > 0 && !t.dmg;

// distribui as torres nas casas de um desenho; devolve { lugar, nota }
function distribui(torres, casas, p, fixo, limite, g = {}) {
  const alto = new Set(g.alto || []), sobe = casas.map(([c, r]) => alto.has(c + ',' + r) ? 1 + g.morro : 1); // no morro a torre enxerga mais longe
  const n = torres.length, livre = casas.map(() => true), em = new Array(n);
  const cobre = new Map(); // raio -> [casa] = índices do caminho ao alcance
  const vistos = (i, raio) => {
    let linha = cobre.get(raio); if (!linha) cobre.set(raio, linha = []);
    return linha[i] || (linha[i] = p.reduce((l, [x, y], k) => (Math.hypot(x - casas[i][0], y - casas[i][1]) <= raio * sobe[i] && l.push(k), l), []));
  };
  const peso = p.map(() => 1); // tempo que o bicho fica em cada passo
  const soma = i => i.reduce((s, k) => s + peso[k], 0);
  const escolhe = (j, nota) => { let onde = -1, v = -Infinity; for (let i = 0; i < casas.length; i++) if (livre[i]) { const q = nota(i); if (q > v) { v = q; onde = i; } } em[j] = onde; livre[onde] = false; };
  const ordem = torres.map((t, j) => j);
  if (fixo) casas.forEach((_, i) => { em[i] = i; });
  // 1) quem segura o bicho espalha a lentidão pelo caminho
  for (const j of ordem.filter(j => controla(torres[j])).sort((a, b) => torres[b].range - torres[a].range)) {
    const t = torres[j], f = t.slow > 0 && t.slow < 1 ? Math.min(2.5, 1 / Math.max(.4, t.slow)) : 1.3, raio = t.range / CS;
    if (!fixo) escolhe(j, i => vistos(i, raio).reduce((s, k) => s + Math.max(0, f - peso[k]), 0) + vistos(i, raio).length * .01);
    for (const k of vistos(em[j], raio)) peso[k] = Math.max(peso[k], f);
  }
  if (!fixo) {
    // 2) as mais fortes escolhem primeiro onde o bicho passa mais tempo; 3) as tendas entram por último e as trocas acertam
    for (const j of ordem.filter(j => !controla(torres[j]) && !ehApoio(torres[j])).sort((a, b) => forca(torres[b]) - forca(torres[a]))) escolhe(j, i => soma(vistos(i, torres[j].range / CS)));
    for (const j of ordem.filter(j => ehApoio(torres[j]))) escolhe(j, i => ordem.reduce((s, k) => s + (em[k] != null && !ehApoio(torres[k]) && Math.hypot(casas[em[k]][0] - casas[i][0], casas[em[k]][1] - casas[i][1]) * CS <= torres[j].range ? forca(torres[k]) : 0), 0));
  }
  const tendas = ordem.filter(j => ehApoio(torres[j])), F = torres.map(forca);
  const bonus = i => { let m = 0; for (const s of tendas) if (Math.hypot(casas[em[s]][0] - casas[i][0], casas[em[s]][1] - casas[i][1]) * CS <= torres[s].range) m = Math.max(m, (torres[s].vel || 0) + (torres[s].alc || 0)); return 1 + m; };
  const vale = (j, i) => ehApoio(torres[j]) ? 0 : F[j] * soma(vistos(i, torres[j].range / CS)) * bonus(i);
  const total = () => ordem.reduce((s, j) => s + vale(j, em[j]), 0);
  if (!fixo) { // trocas de par que aumentam o dano; quem controla fica onde está, para o tempo de cada passo não mudar
    const moveis = ordem.filter(j => !controla(torres[j]));
    let nota = total(), semente = 1;
    const sorteia = () => moveis[(semente = (semente * 48271) % 2147483647) % moveis.length];
    for (const fim = Date.now() + limite; moveis.length > 1 && Date.now() < fim;) for (let v = 0; v < 200; v++) {
      const a = sorteia(), b = sorteia(); if (a === b) continue;
      const comTenda = ehApoio(torres[a]) || ehApoio(torres[b]);
      const antes = comTenda ? nota : vale(a, em[a]) + vale(b, em[b]);
      [em[a], em[b]] = [em[b], em[a]];
      const depois = comTenda ? total() : vale(a, em[a]) + vale(b, em[b]);
      if (depois > antes) nota += depois - antes; else [em[a], em[b]] = [em[b], em[a]];
    }
  }
  return { lugar: new Map(torres.map((t, j) => [t.id, casas[em[j]]])), nota: total() };
}

function reorganiza(torres, g) {
  const atual = torres.map(t => [t.c, t.r]), antes = Math.max(g.minimo || 0, caminho(ocupa(atual, g), g).length);
  const desenhos = [atual];
  if (g.rota) for (const raio of [2.6, 3.6]) desenhos.push(aoLado(torres.length, g, raio));
  else for (const [passo, ini, fase] of [[2, 2, 0], [2, 2, 1], [2, 3, 0], [2, 3, 1]]) desenhos.push(zigzag(torres.length, g, passo, ini, fase));
  const validos = desenhos.map(casas => casas && { casas, p: caminho(ocupa(casas, g), g) }).filter(d => d && d.p && d.p.length >= antes);
  const parado = distribui(torres, atual, caminho(ocupa(atual, g), g), true, 0, g); // como está agora, para comparar
  let melhor = g.minimo ? { nota: 0 } : { ...parado, passos: antes - 1 }; // com mínimo, ficar como está não serve
  for (const { casas, p } of validos) {
    const r = distribui(torres, casas, p, false, 200 / validos.length, g);
    if (r.nota > melhor.nota) melhor = { ...r, passos: p.length - 1 };
  }
  return { ...melhor, ganho: parado.nota ? melhor.nota / parado.nota : 1 };
}
export { reorganiza, zigzag };
