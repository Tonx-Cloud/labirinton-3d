// Construtor sem planta: cada casa é escolhida na hora, olhando só 2 jogadas à frente.
// O sorteio entre as melhores opções faz cada partida sair com um labirinto diferente.
const DIRS = [[1, 0], [0, 1], [0, -1], [-1, 0]];
const GRADE = { cols: 22, rows: 14, spawn: [0, 6], exit: [21, 7] };
const RAIO = 2.6; // casas que uma torre simples alcança, mais ou menos

let pisaDe = null, pisa = null;
function trilho(g) { const v = g.veda; if (v !== pisaDe) { pisaDe = v; pisa = new Uint8Array(g.cols * g.rows); for (const k of v) { const [c, r] = k.split(','); pisa[r * g.cols + +c] = 1; } } return pisa; }
// Busca em vetores reaproveitados: o robô chama isto milhares de vezes entre duas hordas, e no celular era o que travava a tela
let D = new Int16Array(0), fila = new Int16Array(0), vaga = new Uint8Array(0);
function busca(occ, g) {
  const cols = g.cols, rows = g.rows, n = cols * rows, de = g.spawn[1] * cols + g.spawn[0], ate = g.exit[1] * cols + g.exit[0];
  if (D.length < n) { D = new Int16Array(n); fila = new Int16Array(n); vaga = new Uint8Array(n); }
  for (let r = 0, i = 0; r < rows; r++) { const l = occ[r], borda = r === 0 || r === rows - 1; for (let c = 0; c < cols; c++, i++) { vaga[i] = !borda && c > 0 && c < cols - 1 && !l[c] ? 1 : 0; D[i] = -1; } }
  if (g.rota) { const pisa = trilho(g); for (let i = 0; i < n; i++) if (!pisa[i]) vaga[i] = 0; } // rota fixa: só se anda na estrada
  vaga[de] = occ[g.spawn[1]][g.spawn[0]] ? 0 : 1; vaga[ate] = occ[g.exit[1]][g.exit[0]] ? 0 : 1;
  if (!vaga[de] || !vaga[ate]) return -1; // no mapa menor os portões são casas de dentro da grade, e o robô chega a testar neles
  D[ate] = 0; fila[0] = ate;
  for (let i = 0, fim = 1; i < fim && D[de] < 0; i++) {
    const x = fila[i], c = x % cols, d = D[x] + 1;
    if (c < cols - 1 && vaga[x + 1] && D[x + 1] < 0) { D[x + 1] = d; fila[fim++] = x + 1; }
    if (x + cols < n && vaga[x + cols] && D[x + cols] < 0) { D[x + cols] = d; fila[fim++] = x + cols; }
    if (x >= cols && vaga[x - cols] && D[x - cols] < 0) { D[x - cols] = d; fila[fim++] = x - cols; }
    if (c > 0 && vaga[x - 1] && D[x - 1] < 0) { D[x - 1] = d; fila[fim++] = x - 1; }
  }
  return D[de];
}
// quantas casas tem o caminho; 0 se as torres fecham tudo
const comprimento = (occ, g) => busca(occ, g) + 1;
// caminho mais curto da entrada à saída com as torres como parede; null se a casa fechar tudo
function caminho(occ, g = GRADE) {
  if (busca(occ, g) < 0) return null;
  const cols = g.cols, n = cols * g.rows; let x = g.spawn[1] * cols + g.spawn[0];
  const p = [g.spawn.slice()];
  while (D[x] > 0) { const c = x % cols, d = D[x] - 1; x = c < cols - 1 && vaga[x + 1] && D[x + 1] === d ? x + 1 : x + cols < n && vaga[x + cols] && D[x + cols] === d ? x + cols : x >= cols && vaga[x - cols] && D[x - cols] === d ? x - cols : x - 1; p.push([x % cols, x / cols | 0]); }
  return p;
}

const peca = v => v && v !== -2; // muro de fora não conta como bloco de torres
// quanto vale pôr uma torre em cada casa livre, partindo do mapa como está
function notas(occ, g, base, veta) {
  const cheio = (c, r) => c <= 0 || r <= 0 || c >= g.cols - 1 || r >= g.rows - 1 || !!occ[r][c];
  const lista = [];
  if (g.rota) { // rota fixa: a torre não muda o caminho, então só conta quanto dele ela alcança
    const p = caminho(occ, g);
    for (let r = 1; r < g.rows - 1; r++) for (let c = 1; c < g.cols - 1; c++) if (!occ[r][c] && !(veta && veta.has(c + ',' + r))) lista.push({ c, r, v: p.filter(([x, y]) => Math.hypot(x - c, y - r) <= RAIO).length });
    return lista.sort((a, b) => b.v - a.v);
  }
  for (let r = 1; r < g.rows - 1; r++) for (let c = 1; c < g.cols - 1; c++) {
    if (occ[r][c] || (veta && veta.has(c + ',' + r))) continue;
    occ[r][c] = -1; const p = caminho(occ, g); occ[r][c] = 0;
    if (!p) continue;
    const alcanca = p.filter(([x, y]) => Math.hypot(x - c, y - r) <= RAIO).length;
    const vizinhas = DIRS.filter(([dc, dr]) => cheio(c + dc, r + dr)).length;
    const reta = DIRS.some(([dc, dr]) => cheio(c + dc, r + dr) && cheio(c + 2 * dc, r + 2 * dr)); // continua uma parede
    let blocos = 0; for (const dc of [-1, 1]) for (const dr of [-1, 1]) if (peca(occ[r][c + dc]) && peca(occ[r + dr][c]) && peca(occ[r + dr][c + dc])) blocos++;
    lista.push({ c, r, v: 6 * (p.length - base) + alcanca + (reta ? 7 : vizinhas === 1 ? 3 : 0) - (vizinhas >= 3 ? 6 : 0) - 8 * blocos });
  }
  return lista.sort((a, b) => b.v - a.v);
}

let cache = { chave: null, casa: null };
function escolhe(occ, g = GRADE, sorte = Math.random, veta) {
  const chave = occ.map(l => l.map(v => (v ? 1 : 0)).join('')).join('|') + '#' + (veta ? veta.size : 0);
  if (chave === cache.chave) return cache.casa;
  const mapa = occ.map(l => l.slice()), base = caminho(mapa, g).length;
  // só uma jogada à frente
  const jogadas = notas(mapa, g, base, veta).slice(0, 12).map(a => ({ ...a, total: a.v + sorte() * 5 })).sort((a, b) => b.total - a.total);
  const i = sorte(), x = jogadas[i < .6 ? 0 : i < .85 ? 1 : 2] || jogadas[0];
  cache = { chave, casa: x ? [x.c, x.r] : null };
  return cache.casa;
}
// parede que mais alonga o caminho por torre gasta: testa fileiras de até 9 casas em cada direção, fora das casas vetadas
function* alongaPassos(occ, g = GRADE, veta, max = 9) {
  if (g.rota) return null;
  const mapa = occ.map(l => l.slice()), base = comprimento(mapa, g);
  let melhor = null;
  for (let r = 1; r < g.rows - 1; r++, yield) for (let c = 1; c < g.cols - 1; c++) for (const [dc, dr] of DIRS) {
    const postas = [];
    for (let x = c, y = r; postas.length < max && x > 0 && y > 0 && x < g.cols - 1 && y < g.rows - 1; x += dc, y += dr) {
      if (mapa[y][x]) continue; // torre que já existe faz parte da parede
      if (veta && veta.has(x + ',' + y)) break;
      mapa[y][x] = -1; postas.push([x, y]);
      const p = comprimento(mapa, g);
      if (!p) { mapa[y][x] = 0; postas.pop(); break; }
      const ganho = (p - base) / postas.length;
      if (ganho > 0 && (!melhor || ganho > melhor.ganho)) melhor = { ganho, casas: postas.slice() };
    }
    for (const [x, y] of postas) mapa[y][x] = 0;
  }
  if (melhor) return melhor;
  // várias rotas do mesmo tamanho: nenhuma fileira sozinha alonga, então fecha uma delas, continuando uma parede
  const cheio = (c, r) => c <= 0 || r <= 0 || c >= g.cols - 1 || r >= g.rows - 1 || !!mapa[r][c];
  const fecha = caminho(mapa, g).slice(1, -1)
    .filter(([c, r]) => c > 0 && r > 0 && c < g.cols - 1 && r < g.rows - 1 && !(veta && veta.has(c + ',' + r)))
    .filter(([c, r]) => { mapa[r][c] = -1; const p = comprimento(mapa, g); mapa[r][c] = 0; return p; })
    .map(([c, r]) => ({ casa: [c, r], n: DIRS.filter(([dc, dr]) => cheio(c + dc, r + dr)).length }))
    .sort((a, b) => (a.n > 2) - (b.n > 2) || b.n - a.n)[0];
  return fecha ? { ganho: 0, casas: [fecha.casa] } : null;
}
const alonga = (...a) => { const passos = alongaPassos(...a); for (;;) { const x = passos.next(); if (x.done) return x.value; } };
export { escolhe, caminho, alonga, alongaPassos };
