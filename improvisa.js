// Construtor sem planta: cada casa é escolhida na hora, olhando só 2 jogadas à frente.
// O sorteio entre as melhores opções faz cada partida sair com um labirinto diferente.
const DIRS = [[1, 0], [0, 1], [0, -1], [-1, 0]];
const GRADE = { cols: 22, rows: 14, spawn: [0, 6], exit: [21, 7] };
const RAIO = 2.6; // casas que uma torre simples alcança, mais ou menos

// caminho mais curto da entrada à saída com as torres como parede; null se a casa fechar tudo
function caminho(occ, g = GRADE) {
  const muro = (c, r) => (c === 0 || r === 0 || c === g.cols - 1 || r === g.rows - 1) && !(c === g.spawn[0] && r === g.spawn[1]) && !(c === g.exit[0] && r === g.exit[1]);
  const livre = (c, r) => c >= 0 && c < g.cols && r >= 0 && r < g.rows && !muro(c, r) && !occ[r][c];
  const D = occ.map(l => l.map(() => -1)), fila = [g.exit]; D[g.exit[1]][g.exit[0]] = 0;
  for (let i = 0; i < fila.length; i++) { const [c, r] = fila[i]; for (const [dc, dr] of DIRS) if (livre(c + dc, r + dr) && D[r + dr][c + dc] < 0) { D[r + dr][c + dc] = D[r][c] + 1; fila.push([c + dc, r + dr]); } }
  let [c, r] = g.spawn; if (D[r][c] < 0) return null;
  const p = [[c, r]];
  while (D[r][c] > 0) { const [dc, dr] = DIRS.find(([dc, dr]) => livre(c + dc, r + dr) && D[r + dr][c + dc] === D[r][c] - 1); c += dc; r += dr; p.push([c, r]); }
  return p;
}

// quanto vale pôr uma torre em cada casa livre, partindo do mapa como está
function notas(occ, g, base, veta) {
  const cheio = (c, r) => c <= 0 || r <= 0 || c >= g.cols - 1 || r >= g.rows - 1 || !!occ[r][c];
  const lista = [];
  for (let r = 1; r < g.rows - 1; r++) for (let c = 1; c < g.cols - 1; c++) {
    if (occ[r][c] || (veta && veta.has(c + ',' + r))) continue;
    occ[r][c] = -1; const p = caminho(occ, g); occ[r][c] = 0;
    if (!p) continue;
    const alcanca = p.filter(([x, y]) => Math.hypot(x - c, y - r) <= RAIO).length;
    const vizinhas = DIRS.filter(([dc, dr]) => cheio(c + dc, r + dr)).length;
    const reta = DIRS.some(([dc, dr]) => cheio(c + dc, r + dr) && cheio(c + 2 * dc, r + 2 * dr)); // continua uma parede
    let blocos = 0; for (const dc of [-1, 1]) for (const dr of [-1, 1]) if (occ[r][c + dc] && occ[r + dr][c] && occ[r + dr][c + dc]) blocos++;
    lista.push({ c, r, v: 6 * (p.length - base) + alcanca + (reta ? 7 : vizinhas === 1 ? 3 : 0) - (vizinhas >= 3 ? 6 : 0) - 8 * blocos });
  }
  return lista.sort((a, b) => b.v - a.v);
}

let cache = { chave: null, casa: null };
function escolhe(occ, g = GRADE, sorte = Math.random, veta) {
  const chave = occ.map(l => l.map(v => (v ? 1 : 0)).join('')).join('|') + '#' + (veta ? veta.size : 0);
  if (chave === cache.chave) return cache.casa;
  const mapa = occ.map(l => l.slice()), base = caminho(mapa, g).length;
  const jogadas = notas(mapa, g, base, veta).slice(0, 12).map(a => {
    mapa[a.r][a.c] = -1;
    const b = notas(mapa, g, caminho(mapa, g).length, veta)[0]; // o segundo passo, e para por aí
    mapa[a.r][a.c] = 0;
    return { ...a, total: a.v + .7 * (b ? b.v : 0) + sorte() * 5 };
  }).sort((a, b) => b.total - a.total);
  const i = sorte(), x = jogadas[i < .6 ? 0 : i < .85 ? 1 : 2] || jogadas[0];
  cache = { chave, casa: x ? [x.c, x.r] : null };
  return cache.casa;
}
// parede que mais alonga o caminho por torre gasta: testa fileiras de até 9 casas em cada direção, fora das casas vetadas
function alonga(occ, g = GRADE, veta, max = 9) {
  const mapa = occ.map(l => l.slice()), base = caminho(mapa, g).length;
  let melhor = null;
  for (let r = 1; r < g.rows - 1; r++) for (let c = 1; c < g.cols - 1; c++) for (const [dc, dr] of DIRS) {
    const postas = [];
    for (let x = c, y = r; postas.length < max && x > 0 && y > 0 && x < g.cols - 1 && y < g.rows - 1; x += dc, y += dr) {
      if (mapa[y][x]) continue; // torre que já existe faz parte da parede
      if (veta && veta.has(x + ',' + y)) break;
      mapa[y][x] = -1; postas.push([x, y]);
      const p = caminho(mapa, g);
      if (!p) { mapa[y][x] = 0; postas.pop(); break; }
      const ganho = (p.length - base) / postas.length;
      if (ganho > 0 && (!melhor || ganho > melhor.ganho)) melhor = { ganho, casas: postas.slice() };
    }
    for (const [x, y] of postas) mapa[y][x] = 0;
  }
  if (melhor) return melhor;
  // várias rotas do mesmo tamanho: nenhuma fileira sozinha alonga, então fecha uma delas, continuando uma parede
  const cheio = (c, r) => c <= 0 || r <= 0 || c >= g.cols - 1 || r >= g.rows - 1 || !!mapa[r][c];
  const fecha = caminho(mapa, g).slice(1, -1)
    .filter(([c, r]) => c > 0 && r > 0 && c < g.cols - 1 && r < g.rows - 1 && !(veta && veta.has(c + ',' + r)))
    .filter(([c, r]) => { mapa[r][c] = -1; const p = caminho(mapa, g); mapa[r][c] = 0; return p; })
    .map(([c, r]) => ({ casa: [c, r], n: DIRS.filter(([dc, dr]) => cheio(c + dc, r + dr)).length }))
    .sort((a, b) => (a.n > 2) - (b.n > 2) || b.n - a.n)[0];
  return fecha ? { ganho: 0, casas: [fecha.casa] } : null;
}
export { escolhe, caminho, alonga };
