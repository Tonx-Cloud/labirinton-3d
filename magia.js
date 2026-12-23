// Booster Reorganizar: mapeia as torres como estão agora e acha o arranjo em que o conjunto rende mais.
// Regra de ouro: o caminho nunca fica mais curto do que estava.
import { caminho } from './improvisa.js';

const vazia = g => Array.from({ length: g.rows }, () => Array(g.cols).fill(0));
const ocupa = (casas, g) => { const occ = vazia(g); for (const [c, r] of casas) occ[r][c] = 1; return occ; };
const alcance = (p, c, r, raio) => p.reduce((s, [x, y]) => s + (Math.hypot(x - c, y - r) <= raio ? 1 : 0), 0);

// zigue-zague feito para a quantidade de torres que existe: paredes em pé com a passagem alternando; a sobra entra onde mais alonga
function zigzag(n, g) {
  const casas = [], alto = g.rows - 2;
  for (let c = 2, i = 0; casas.length + alto - 1 <= n && c <= g.cols - 3; c += 2, i++)
    for (let r = 1; r <= alto; r++) if (r !== (i % 2 ? 1 : alto)) casas.push([c, r]);
  const occ = ocupa(casas, g);
  while (casas.length < n) {
    const p = caminho(occ, g);
    let melhor = null;
    for (let r = 1; r <= alto; r++) for (let c = 1; c <= g.cols - 2; c++) {
      if (occ[r][c]) continue;
      occ[r][c] = 1; const q = caminho(occ, g); occ[r][c] = 0;
      if (!q) continue;
      const nota = 1000 * q.length + alcance(p, c, r, 2.6);
      if (!melhor || nota > melhor.nota) melhor = { nota, c, r };
    }
    if (!melhor) return null;
    occ[melhor.r][melhor.c] = 1; casas.push([melhor.c, melhor.r]);
  }
  return casas;
}

// em cada desenho, a torre mais cara por alcance escolhe a casa primeiro
function reorganiza(torres, g) {
  const atual = torres.map(t => [t.c, t.r]), antes = caminho(ocupa(atual, g), g).length;
  const ordem = torres.slice().sort((a, b) => b.spent / b.range - a.spent / a.range);
  let melhor = null;
  for (const casas of [atual, zigzag(torres.length, g)]) {
    const p = casas && caminho(ocupa(casas, g), g);
    if (!p || p.length < antes) continue;
    const livres = casas.slice(), lugar = new Map();
    let nota = 0;
    for (const t of ordem) {
      let onde = 0, cobre = -1;
      livres.forEach(([c, r], i) => { const q = alcance(p, c, r, t.range / 40); if (q > cobre) { cobre = q; onde = i; } });
      lugar.set(t.id, livres.splice(onde, 1)[0]); nota += t.spent * cobre;
    }
    nota *= p.length; // caminho comprido: mais tempo debaixo de tiro
    if (!melhor || nota > melhor.nota) melhor = { nota, lugar, passos: p.length - 1 };
  }
  return melhor;
}
export { reorganiza, zigzag };
