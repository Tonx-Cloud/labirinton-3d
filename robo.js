// Robô que joga sozinho, sem labirinto decorado: cada casa é decidida na hora, olhando 2 jogadas à frente.
const PESO = { support: 4.5, cannon: 5, sniper: 4, push: 3.5, ice: 3, gun: 2, arrow: 1 };
const PLANO = { dupla: true, base: 8, ritmo: 3, fortes: 1.2, teto: 40, ordem: ['gun', 'ice', 'push', 'sniper', 'cannon', 'sniper', 'gun', 'cannon', 'sniper'], evoluiFlecha: 90, evoluiAntes: true, agrupa: 3, funde: { de: 14, min: 3, reserva: 1 }, forja: { max: 12, reserva: 500 }, antidotos: { cada: 4, flechas: 12 } };
import { escolhe } from './improvisa.js';
import './antidotos.js';
const MAXIMO = 128; // torres no mapa; acima disso o labirinto fica sem corredor
const { ANTIDOTOS, ANTIDOTO_CUSTO, ANTIDOTO_NIVEL } = globalThis;
const fundiu = new Set();
// quantas vizinhas cabem mesmo (teto de 24): contar as que não cabem travava a fusão e deixava o dinheiro parado
const encostadas = (s, t) => { let cabe = 24 - t.fundidas, n = 0; for (const v of s.filter(v => v !== t && !v.spec && !v.mae && !t.mae && v.type === t.type && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1).sort((a, b) => b.lvl - a.lvl || b.xp - a.xp)) { if (1 + v.fundidas <= cabe) { cabe -= 1 + v.fundidas; n++; } } return n; };

// J = { G (estado atual), TOWERS, caminho(), act(ação) }
async function gasta(J, o = PLANO) {
  const cobre = ([c, r], alc) => J.caminho().filter(([x, y]) => Math.hypot(x - c, y - r) * 40 <= alc).length;
  // passadas: quantas vezes o caminho volta a entrar no alcance, com um intervalo no meio
  const passadas = (c, r, alc) => { let n = 0, ult = -99; J.caminho().forEach(([x, y], i) => { if (Math.hypot(x - c, y - r) * 40 <= alc) { if (i - ult > 5) n++; ult = i; } }); return n; };
  const quente = t => o.dupla && passadas(t.c, t.r, t.range || J.TOWERS[t.type].range) >= 2 ? 1 : 0;
  const pode = t => { const u = J.TOWERS[t.type].up[t.lvl]; return u && t.xp >= u.xp && J.G.money >= u.cost; };
  const evolui = async filtro => {
    const e = J.G.towers.filter(t => pode(t) && filtro(t)).sort((a, b) => quente(b) - quente(a) || PESO[b.type] - PESO[a.type] || b.dano - a.dano)[0];
    return !!e && (await J.act({ type: 'upgrade', id: e.id })).ok;
  };
  const poe = async (tipo, [col, row]) => (await J.act({ type: 'place', tower: tipo, col, row })).ok;
  // forja: uma torre nova ao lado de uma veterana absorve a veterana, herda o XP dela e já evolui até o máximo.
  // É como o dinheiro parado vira força, porque o XP não se gasta ao evoluir.
  const cheia = d => d.cost + d.up.reduce((n, u) => n + u.cost, 0);
  const perto = (a, b) => a !== b && Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1;
  const forja = async () => {
    for (const tipo of ['sniper', 'arrow']) {
      const d = J.TOWERS[tipo], s = J.G.towers;
      if (J.G.wave < d.unlock || J.G.money < cheia(d) + o.forja.reserva) continue;
      const vets = s.filter(t => t.type === tipo && !t.spec && t.fundidas < 24 && t.xp >= d.up[d.up.length - 1].xp).sort((a, b) => quente(b) - quente(a) || b.fundidas - a.fundidas || b.dano - a.dano);
      for (const v of vets) {
        let par = s.filter(t => t.type === tipo && perto(t, v) && !v.spec && 1 + v.fundidas <= 24 - t.fundidas).sort((a, b) => a.fundidas - b.fundidas || a.lvl - b.lvl)[0];
        if (!par) {
          const muro = s.filter(t => t.type === 'arrow' && !t.fundidas && !t.spec && t.lvl <= 3 && perto(t, v)).sort((a, b) => a.lvl - b.lvl)[0];
          if (!muro) continue;
          const onde = [muro.c, muro.r];
          if (!(await J.act({ type: 'sell', id: muro.id })).ok || !(await poe(tipo, onde))) continue;
          par = J.G.towers.find(t => t.c === onde[0] && t.r === onde[1]);
        }
        const vaga = [v.c, v.r];
        if (!(await J.act({ type: 'merge', id: par.id })).ok) continue;
        for (let u; (u = J.G.towers.find(t => t.id === par.id)) && d.up[u.lvl] && u.xp >= d.up[u.lvl].xp && J.G.money >= d.up[u.lvl].cost;) if (!(await J.act({ type: 'upgrade', id: u.id })).ok) break;
        if (!J.G.occ[vaga[1]][vaga[0]]) await poe(tipo, vaga);
        return true;
      }
    }
    return false;
  };
  // antídotos: para o lote que vem, garante algumas torres de cada especialização pedida
  const especializa = async () => {
    const pede = J.pede ? J.pede() : [];
    for (const id of pede) {
      const a = ANTIDOTOS[id], s = J.G.towers, quero = a.torre === 'arrow' ? o.antidotos.flechas : o.antidotos.cada;
      if (J.G.money < ANTIDOTO_CUSTO || s.filter(t => t.spec === id).length >= quero) continue;
      // o isolante vale pelas torres fortes que protege; os outros, pelo tanto de caminho que alcançam
      const protege = t => s.filter(v => v.type !== 'arrow' && Math.abs(v.c - t.c) <= 2 && Math.abs(v.r - t.r) <= 2 && !s.some(i => i.spec === 'isolante' && Math.abs(i.c - v.c) <= 2 && Math.abs(i.r - v.r) <= 2)).length;
      const vale = t => id === 'isolante' ? protege(t) : cobre([t.c, t.r], J.TOWERS[t.type].range);
      const t = s.filter(t => t.type === a.torre && !t.mae && t.lvl >= ANTIDOTO_NIVEL && (!t.spec || !pede.includes(t.spec))).sort((x, y) => vale(y) - vale(x))[0];
      if (t && (await J.act({ type: 'spec', id: t.id, spec: id })).ok) return true;
    }
    return false;
  };
  const posiciona = async () => {
    const s = J.G.towers;
    for (const c of s.filter(t => t.type === 'cannon' && !t.mae).sort((a, b) => b.lvl - a.lvl || b.fundidas - a.fundidas)) {
      const alc = c.range || J.TOWERS.cannon.range, aqui = cobre([c.c, c.r], alc);
      const v = s.filter(v => (v.type === 'arrow' || v.type === 'gun') && !v.mae).map(v => ({ v, n: cobre([v.c, v.r], alc) })).sort((a, b) => b.n - a.n)[0];
      if (v && v.n - aqui >= 3 && (await J.act({ type: 'troca', id: c.id, com: v.v.id })).ok) return true;
    }
    return false;
  };
  let forjas = 0;
  for (let guarda = 0; guarda < 2000; guarda++) {
    const G = J.G, s = G.towers;
    // uma fusão em algumas hordas, para mostrar a mecânica
    if (o.vitrine && o.vitrine.includes(G.wave) && !fundiu.has(J.partida + ':' + G.wave)) {
      const t = s.filter(t => t.fundidas < 12 && encostadas(s, t) >= 2).sort((a, b) => (b.type !== 'arrow') - (a.type !== 'arrow') || encostadas(s, b) - encostadas(s, a) || b.dano - a.dano)[0];
      fundiu.add(J.partida + ':' + G.wave);
      if (t && (await J.act({ type: 'merge', id: t.id })).ok) continue;
    }
    // estrutura do jogador: as casas são só as que a pessoa deixou, e nenhuma fica vaga
    const est = J.estrutura && J.estrutura();
    const buracos = () => est.filter(([c, r]) => !J.G.occ[r][c]).sort((a, b) => cobre(b, 120) - cobre(a, 120));
    const vazio = () => est ? buracos()[0] || null : J.G.towers.length >= MAXIMO ? null : escolhe(J.G.occ, J.grid);
    if (est && buracos().length) {
      const vagas = buracos(), fortes = s.filter(t => t.type !== 'arrow').length, ordem = o.ordem.filter(t => G.wave >= J.TOWERS[t].unlock);
      let tipo = fortes < o.teto && ordem.length ? ordem[fortes % ordem.length] : 'arrow';
      if (G.money < J.TOWERS[tipo].cost + (vagas.length - 1) * J.TOWERS.arrow.cost) tipo = 'arrow';
      if (G.money < J.TOWERS[tipo].cost) return forjas;
      if (await poe(tipo, vagas[0])) continue;
    }
    if (o.antidotos && await especializa()) continue;
    const sd = J.TOWERS.support;
    if (G.wave >= sd.unlock && G.money >= sd.cost && s.filter(t => t.type === 'support').length < (o.apoios ?? 6) && s.length >= 30) {
      const fontes = s.filter(t => t.type === 'support');
      const vale = v => s.reduce((n, t) => n + (t !== v && t.type !== 'support' && Math.hypot(t.c - v.c, t.r - v.r) * 40 <= sd.range && !fontes.some(f => Math.hypot(t.c - f.c, t.r - f.r) * 40 <= (f.range || sd.range)) ? 1 + t.lvl + t.fundidas : 0), 0);
      const sai = s.filter(t => t.type !== 'support' && !t.mae && !t.spec && !t.fundidas && t.lvl <= 3).sort((a, b) => vale(b) - vale(a) || PESO[a.type] - PESO[b.type] || a.lvl - b.lvl)[0];
      if (sai && vale(sai) >= 8) { const onde = [sai.c, sai.r]; if ((await J.act({ type: 'sell', id: sai.id })).ok && await poe('support', onde)) continue; }
    }
    // canhão vai para onde o caminho fica mais tempo no alcance: troca de lugar com uma flecha ou metralha (o desenho não muda)
    if (await posiciona()) continue;
    // fusão como estratégia: absorve vizinhas quando há dinheiro para repor o muro que abre
    if (o.funde && G.wave >= o.funde.de) {
      const t = s.filter(t => t.fundidas < 24 && encostadas(s, t) >= o.funde.min && G.money >= encostadas(s, t) * J.TOWERS.arrow.cost * o.funde.reserva)
        .sort((a, b) => quente(b) - quente(a) || (b.type !== 'arrow') - (a.type !== 'arrow') || b.lvl - a.lvl || b.dano - a.dano)[0];
      if (t) {
        const antes = s.filter(v => v !== t && v.type === t.type && perto(v, t)).map(v => [v.c, v.r]);
        if ((await J.act({ type: 'merge', id: t.id })).ok) {
          for (const onde of antes) if (!J.G.occ[onde[1]][onde[0]] && J.G.money >= J.TOWERS.arrow.cost) await poe('arrow', onde);
          continue;
        }
      }
    }
    const falta = vazio(), meta = est ? est.length : Math.min(MAXIMO, o.base + G.wave * o.ritmo);
    const feitos = s.length, fortes = s.filter(t => t.type !== 'arrow').length;
    // dinheiro sobrando com o labirinto pronto: toda flecha simples pode virar torre forte, sem teto
    const sobra = G.money >= 2000 && !falta;
    // mapa cheio e sem vento: a flecha simples que mais vê o caminho dá lugar a uma torre de vento
    if (!falta && G.wave >= J.TOWERS.push.unlock && G.money >= J.TOWERS.push.cost && s.filter(t => t.type === 'push').length < 4) {
      const sai = s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas).sort((a, b) => a.lvl - b.lvl || cobre([b.c, b.r], J.TOWERS.push.range) - cobre([a.c, a.r], J.TOWERS.push.range))[0];
      if (sai) { const onde = [sai.c, sai.r]; if ((await J.act({ type: 'sell', id: sai.id })).ok && await poe('push', onde)) continue; }
    }
    // passagem dupla: a flecha simples dali vira gelo, se não há gelo por perto, ou torre forte
    if (o.dupla) {
      const vezes = t => passadas(t.c, t.r, 100);
      const alvo = s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && vezes(t) >= 2).sort((a, b) => vezes(b) - vezes(a) || cobre([b.c, b.r], 100) - cobre([a.c, a.r], 100))[0];
      if (alvo) {
        const semGelo = !s.some(v => v.type === 'ice' && Math.max(Math.abs(v.c - alvo.c), Math.abs(v.r - alvo.r)) <= 2);
        const tipo = semGelo ? 'ice' : ['cannon', 'sniper', 'cannon', 'gun'][fortes % 4], d = J.TOWERS[tipo];
        if (G.wave >= d.unlock && G.money >= d.cost) { const onde = [alvo.c, alvo.r]; if ((await J.act({ type: 'sell', id: alvo.id })).ok && await poe(tipo, onde)) continue; }
      }
    }
    if (o.evoluiAntes && (feitos >= meta || !falta) && await evolui(t => t.type !== 'arrow')) continue;
    if (G.wave >= 3 && feitos >= Math.min(meta, 14) && fortes < (sobra ? MAXIMO : Math.min(o.teto, Math.floor(G.wave * o.fortes)))) {
      const ordem = o.ordem.filter(t => G.wave >= J.TOWERS[t].unlock), tipo = ordem[fortes % ordem.length], d = J.TOWERS[tipo];
      if (G.wave >= d.unlock) {
        if (G.money < d.cost) return forjas;
        const vale = t => cobre([t.c, t.r], d.range) + (o.agrupa || 0) * s.filter(v => v.type === tipo && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1).length;
        const troca = s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && t.lvl <= 1).sort((a, b) => vale(b) - vale(a))[0];
        const onde = feitos < meta && falta ? falta : troca ? [troca.c, troca.r] : falta;
        if (onde) { if (J.G.occ[onde[1]][onde[0]] > 0) await J.act({ type: 'sell', id: troca.id }); if (await poe(tipo, onde)) continue; }
      }
    }
    if (falta && feitos < meta) { if (G.money < J.TOWERS.arrow.cost) return forjas; if (await poe('arrow', falta)) continue; }
    if (o.evoluiFlecha && s.length >= o.evoluiFlecha && await evolui(t => t.type === 'arrow')) continue;
    if (await evolui(t => t.type !== 'arrow')) continue;
    if (await evolui(() => true)) continue;
    if (falta) { if (G.money < J.TOWERS.arrow.cost) return forjas; if (await poe('arrow', falta)) continue; }
    if (o.forja && forjas < o.forja.max && await forja()) { forjas++; continue; }
    return forjas;
  }
  return forjas;
}
// emergência: v = { total (px do caminho), vidas, zumbis: [{ resto, chefe }], boosters }; devolve o booster a usar ou null
function socorro(v) {
  const perto = f => v.zumbis.filter(z => z.resto <= v.total * f);
  const grave = f => { const p = perto(f); return p.some(z => z.chefe) || p.length >= Math.min(4, v.vidas); };
  const tem = id => { const b = v.boosters.find(b => b.id === id); return b.cargas > 0 && !(b.ativo > 0); };
  if (grave(.4) && tem('turbo')) return 'turbo';
  if (grave(.25) && tem('gelo')) return 'gelo';
  if (grave(.18) && tem('bomba')) return 'bomba';
  // último recurso: nada ativo e os bichos quase saindo
  if (grave(.15) && tem('magia') && !v.boosters.some(b => b.ativo > 0)) return 'magia';
  return null;
}
// com o labirinto do jogador travado: mais fusão e mais gelo foi o que mais longe chegou no simulador
const PLANO_ESTRUTURA = { ...PLANO, fortes: 3, teto: 90, funde: { de: 14, min: 2, reserva: 1 }, ordem: ['ice', 'cannon', 'sniper', 'gun', 'cannon', 'sniper', 'ice', 'push'] };
export { gasta, PLANO, PLANO_ESTRUTURA, socorro };

