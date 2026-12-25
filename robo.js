// Robô que joga sozinho, sem labirinto decorado: cada casa é decidida na hora, olhando 1 jogada à frente.
const PESO = { support: 4.5, mage: 3.8, cannon: 5, sniper: 4, push: 3.5, ice: 3, gun: 2, arrow: 1 };
const PLANO = { dupla: true, base: 8, ritmo: 3, fortes: 1.2, teto: 40, ordem: ['gun', 'ice', 'push', 'sniper', 'cannon', 'sniper', 'gun', 'cannon', 'sniper'], evoluiFlecha: 90, evoluiAntes: true, agrupa: 3, funde: { de: 14, min: 3, reserva: 1 }, forja: { max: 12, reserva: 500 }, antidotos: { cada: 4, flechas: 12 } };
import { escolhe, alongaPassos, caminho as rota } from './improvisa.js?v=8d8c26cf79';
import './antidotos.js?v=8d8c26cf79';
import './caminhos.js?v=8d8c26cf79';
const LABIRINTO_NOVO = 2500; // 100 flechas: o caixa que tem que existir antes de abrir o muro
const PASSOS_META = 100; // caminho mínimo: abaixo disso, parede antes de qualquer melhoria
const MAXIMO = 128; // torres no mapa; acima disso o labirinto fica sem corredor
const { ANTIDOTOS, ANTIDOTO_CUSTO, ANTIDOTO_NIVEL } = globalThis;
const fundiu = new Set();
// quantas vizinhas cabem mesmo (teto de 24): contar as que não cabem travava a fusão e deixava o dinheiro parado
const encostadas = (s, t) => { let cabe = 24 - t.fundidas, n = 0; for (const v of s.filter(v => v !== t && !v.spec && !v.mae && !t.mae && v.type === t.type && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1).sort((a, b) => b.lvl - a.lvl || b.xp - a.xp)) { if (1 + v.fundidas <= cabe) { cabe -= 1 + v.fundidas; n++; } } return n; };

// J = { G (estado atual), TOWERS, caminho(), act(ação) }
// Trocas de lugar: há teto por horda e uma torre não volta a uma casa de onde saiu há menos de TROCA_MEMORIA hordas,
// então nenhuma sequência de trocas se repete.
const TROCAS_POR_HORDA = 8, TROCA_MEMORIA = 5;
function memoriaDeTrocas(J) {
  let m = J.trocas;
  if (!m || J.G.wave < m.wave) m = J.trocas = { wave: J.G.wave, n: 0, saiu: new Map() };
  if (J.G.wave > m.wave) { m.wave = J.G.wave; m.n = 0; }
  return m;
}
// t vai para a casa [c, r]; se há outra torre (o) lá, ela vem para a casa de t
function podeTrocar(J, t, [c, r], o) {
  const m = memoriaDeTrocas(J), voltou = (id, c, r) => J.G.wave - (m.saiu.get(id + '@' + c + ',' + r) ?? -99) < TROCA_MEMORIA;
  return m.n < TROCAS_POR_HORDA && !voltou(t.id, c, r) && !(o && voltou(o.id, t.c, t.r));
}
// null = a trava segurou; false = o servidor recusou
async function troca(J, a) {
  const t = J.G.towers.find(v => v.id === a.id), o = a.com != null ? J.G.towers.find(v => v.id === a.com) : null;
  if (!t || (a.com != null && !o) || !podeTrocar(J, t, o ? [o.c, o.r] : [a.col, a.row], o)) return null;
  const de = [t, o].filter(Boolean).map(v => v.id + '@' + v.c + ',' + v.r);
  if (!(await J.act({ type: 'troca', ...a })).ok) return false;
  const m = memoriaDeTrocas(J); m.n++; for (const k of de) m.saiu.set(k, J.G.wave);
  return true;
}
async function gasta(J, o = PLANO) {
  // folego devolve o controle à tela de tempos em tempos; parar encerra a rodada quando o tempo de pensar acabou
  const folego = J.folego || (async () => {}), parar = J.parar || (() => false);
  // cobertura de cada casa fica guardada enquanto o caminho não muda: sem isso, cada ação refazia a conta para todas as torres e casas
  let medido = null; const cob = new Map(), pas = new Map(), guardado = (m, c, r, alc, conta) => { const rota = J.caminho(); if (rota !== medido) { medido = rota; cob.clear(); pas.clear(); } const k = c + r * 32 + alc * 1024; let v = m.get(k); if (v === undefined) m.set(k, v = conta(rota, (alc / 40) ** 2 + 1e-9)); return v; };
  const cobre = ([c, r], alc) => guardado(cob, c, r, alc, (rota, q) => { let n = 0; for (const [x, y] of rota) if ((x - c) * (x - c) + (y - r) * (y - r) <= q) n++; return n; });
  // passadas: quantas vezes o caminho volta a entrar no alcance, com um intervalo no meio
  const passadas = (c, r, alc) => guardado(pas, c, r, alc, (rota, q) => { let n = 0, ult = -99; for (let i = 0; i < rota.length; i++) { const x = rota[i][0] - c, y = rota[i][1] - r; if (x * x + y * y <= q) { if (i - ult > 5) n++; ult = i; } } return n; });
  const alonga = async (...a) => { const passos = alongaPassos(...a); for (;;) { const x = passos.next(); if (x.done) return x.value; await folego(); } };
  const quente = t => o.dupla && passadas(t.c, t.r, t.range || J.TOWERS[t.type].range) >= 2 ? 1 : 0;
  // loja: cada torre se compra uma vez por partida, e as evoluções do 5º estágio em diante também (J.G.loja traz o que já foi comprado)
  const tem = tipo => !J.G.loja || tipo === 'arrow' || J.G.loja.includes(tipo);
  const preco = tipo => J.TOWERS[tipo].cost + (tem(tipo) ? 0 : J.TOWERS[tipo].libera);
  const tranca = t => !J.G.loja || t.mae || t.lvl < 3 || J.G.loja.includes(t.type + '+') ? 0 : J.TOWERS[t.type].liberaEvo;
  const solta = async t => !tranca(t) || (await J.act({ type: 'libera', tower: t.type, evo: true })).ok;
  const pode = t => { const u = J.TOWERS[t.type].up[t.lvl]; return u && !(u.onda > J.G.wave) && t.xp >= u.xp && J.G.money >= u.cost + tranca(t); };
  const evolui = async filtro => {
    const e = J.G.towers.filter(t => pode(t) && filtro(t)).sort((a, b) => quente(b) - quente(a) || PESO[b.type] - PESO[a.type] || b.dano - a.dano)[0];
    return !!e && await solta(e) && (await J.act({ type: 'upgrade', id: e.id })).ok;
  };
  const poe = async (tipo, [col, row]) => (tem(tipo) || (await J.act({ type: 'libera', tower: tipo })).ok) && (await J.act({ type: 'place', tower: tipo, col, row })).ok;
  // forja: uma torre nova ao lado de uma veterana absorve a veterana, herda o XP dela e já evolui até o máximo.
  // É como o dinheiro parado vira força, porque o XP não se gasta ao evoluir.
  const cheia = d => d.cost + d.up.reduce((n, u) => n + u.cost, 0);
  const perto = (a, b) => a !== b && Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1;
  const forja = async () => {
    for (const tipo of ['sniper', 'arrow']) {
      const d = J.TOWERS[tipo], s = J.G.towers;
      if (J.absorveu === J.G.wave || J.G.wave < d.unlock || J.G.money < cheia(d) + LABIRINTO_NOVO) continue;
      const vets = s.filter(t => t.type === tipo && !t.spec && t.fundidas < 24 && t.xp >= d.up.filter(u => !(u.onda > J.G.wave)).at(-1).xp).sort((a, b) => quente(b) - quente(a) || b.fundidas - a.fundidas || b.dano - a.dano);
      for (const v of vets) {
        let par = s.filter(t => t.type === tipo && perto(t, v) && !v.spec && 1 + v.fundidas <= 24 - t.fundidas).sort((a, b) => a.fundidas - b.fundidas || a.lvl - b.lvl)[0];
        if (!par) {
          const muro = s.filter(t => t.type === 'arrow' && !t.fundidas && !t.spec && t.lvl <= 3 && perto(t, v)).sort((a, b) => a.lvl - b.lvl)[0];
          if (!muro) continue;
          const onde = [muro.c, muro.r];
          if (!(await J.act({ type: 'sell', id: muro.id })).ok || !(await poe(tipo, onde))) continue;
          par = J.G.towers.find(t => t.c === onde[0] && t.r === onde[1]);
        }
        const passos = J.caminho().length - 1;
        if (!(await daParaRefazer(par)) || !(await J.act({ type: 'merge', id: par.id })).ok) continue;
        J.absorveu = J.G.wave; await refaz(passos);
        for (let u; (u = J.G.towers.find(t => t.id === par.id)) && d.up[u.lvl] && !(d.up[u.lvl].onda > J.G.wave) && u.xp >= d.up[u.lvl].xp && J.G.money >= d.up[u.lvl].cost + tranca(u);) if (!(await solta(u)) || !(await J.act({ type: 'upgrade', id: u.id })).ok) break;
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
  const noTeto = t => { const u = J.TOWERS[t.type].up[t.lvl]; return t.type !== 'support' && (!u || u.onda > J.G.wave); };
  const posiciona = async () => {
    const s = J.G.towers;
    const apoios = s.filter(f => f.type === 'support' && !f.mae).map(f => ({ c: f.c, r: f.r, alc: f.alc || 0, q: ((f.range || J.TOWERS.support.range) / 40) ** 2 + 1e-9 }));
    // alcance que a torre teria NAQUELA casa (o apoio da tenda muda de lugar para lugar). Medir tudo com o alcance de onde ela está fazia o par ir e voltar.
    const alcEm = (t, c, r) => { let mais = 0; for (const f of apoios) if (f.alc > mais && (f.c - c) ** 2 + (f.r - r) ** 2 <= f.q) mais = f.alc; return (t.range || J.TOWERS[t.type].range) / (1 + (t.apoio ? t.apoio.alc || 0 : 0)) * (1 + mais); };
    // torre no máximo em lugar fraco e casa vazia boa perto da rota: constrói uma flecha na vaga e troca as duas
    const vazias = [], mapa = J.G.occ;
    for (let r = 1; r < mapa.length - 1; r++) for (let c = 1; c < mapa[r].length - 1; c++)
      if (!mapa[r][c] && !recusadas.has(c + ',' + r) && !(J.vagas && J.vagas.has(c + ',' + r))) vazias.push([c, r]);
    const passos = J.caminho().length, ve = cobre;
    for (const t of s.filter(t => noTeto(t) && !t.mae && t.type !== 'support')) {
      await folego();
      const aqui = ve([t.c, t.r], alcEm(t, t.c, t.r));
      for (const v of vazias.filter(v => ve(v, alcEm(t, ...v)) - aqui >= 4 && podeTrocar(J, t, v))) {
        const alc = alcEm(t, ...v);
        const occ = J.G.occ.map(l => l.slice()); occ[t.r][t.c] = 0; occ[v[1]][v[0]] = t.id;
        const nova = rota(occ, J.grid);
        if (!nova || nova.length < passos || nova.filter(([x, y]) => Math.hypot(x - v[0], y - v[1]) * 40 <= alc).length - aqui < 4) continue;
        const foi = await troca(J, { id: t.id, col: v[0], row: v[1] });
        if (foi) return true;
        if (foi === false) recusadas.add(v.join());
      }
    }
    if (vazias.length && s.length < MAXIMO && J.G.money >= J.TOWERS.arrow.cost)
      for (const t of s.filter(t => noTeto(t) && !t.mae && !['support', 'ice', 'push', 'arrow'].includes(t.type)).sort((a, b) => b.fundidas - a.fundidas || b.dano - a.dano)) {
        const aqui = cobre([t.c, t.r], alcEm(t, t.c, t.r));
        const boa = vazias.filter(v => podeTrocar(J, t, v)).map(v => ({ v, n: cobre(v, alcEm(t, ...v)) })).sort((a, b) => b.n - a.n)[0];
        if (!boa || boa.n - aqui < 4) continue;
        if (!(await J.act({ type: 'place', tower: 'arrow', col: boa.v[0], row: boa.v[1], reforco: 1 })).ok) { recusadas.add(boa.v.join()); return true; }
        const nova = J.G.towers.find(o => o.c === boa.v[0] && o.r === boa.v[1]);
        if (nova) await troca(J, { id: t.id, com: nova.id });
        return true;
      }
    // a tenda vai para onde alcança mais torres no máximo ainda sem apoio (troca de lugar, sem custo)
    const sd = J.TOWERS.support;
    for (const f of s.filter(t => t.type === 'support' && !t.mae)) {
      await folego();
      const q = ((f.range || sd.range) / 40) ** 2 + 1e-9, outras = s.filter(t => t.type === 'support' && !t.mae && t !== f).map(o => ({ c: o.c, r: o.r, q: ((o.range || sd.range) / 40) ** 2 + 1e-9 }));
      // quem ainda não tem apoio de outra tenda: a lista se faz uma vez, e não para cada casa testada
      const falta = s.filter(t => noTeto(t) && !outras.some(o => (t.c - o.c) ** 2 + (t.r - o.r) ** 2 <= o.q));
      // quem troca de lugar com a tenda passa a ficar na casa antiga dela
      const conta = (c, r, par) => { let n = 0; for (const t of falta) { const x = (t === par ? f.c : t.c) - c, y = (t === par ? f.r : t.r) - r; if (x * x + y * y <= q) n++; } return n; };
      const aqui = conta(f.c, f.r);
      const v = s.filter(v => v.type !== 'support' && v.type !== 'cannon' && !v.mae).map(v => ({ v, n: conta(v.c, v.r, v) })).sort((a, b) => b.n - a.n)[0];
      if (v && v.n - aqui >= 2 && (await troca(J, { id: f.id, com: v.v.id }))) return true;
    }
    for (const c of s.filter(t => t.type === 'cannon' && !t.mae).sort((a, b) => b.lvl - a.lvl || b.fundidas - a.fundidas)) {
      const aqui = cobre([c.c, c.r], alcEm(c, c.c, c.r));
      const v = s.filter(v => (v.type === 'arrow' || v.type === 'gun') && !v.mae && podeTrocar(J, c, [v.c, v.r], v)).map(v => ({ v, n: cobre([v.c, v.r], alcEm(c, v.c, v.r)) })).sort((a, b) => b.n - a.n)[0];
      if (v && v.n - aqui >= 3 && (await troca(J, { id: c.id, com: v.v.id }))) return true;
    }
    return false;
  };
  // simulação antes de absorver: sem as vizinhas, o caixa paga um labirinto do mesmo tamanho em casas novas?
  const daParaRefazer = async t => {
    const occ = J.G.occ.map(l => l.slice()), antes = J.caminho().length - 1;
    const saem = J.G.towers.filter(v => v.type === t.type && !v.spec && !v.mae && perto(v, t));
    const veta = new Set(J.vagas || []);
    for (const v of saem) { occ[v.r][v.c] = 0; veta.add(v.c + ',' + v.r); }
    let n = Math.min(Math.floor(J.G.money / J.TOWERS.arrow.cost), MAXIMO - J.G.towers.length + saem.length);
    const mede = () => rota(occ, J.grid).length - 1;
    while (n > 0 && mede() < antes) {
      const p = await alonga(occ, J.grid, veta);
      if (!p || p.casas.length > n) break;
      for (const [c, r] of p.casas) occ[r][c] = -1;
      n -= p.casas.length;
    }
    return mede() >= antes * .95;
  };
  // põe flechas em fileiras que alongam o caminho, até a meta; devolve se colocou alguma
  const refaz = async meta => {
    let pos = false;
    for (let fileiras = 0; fileiras < 15 && J.caminho().length - 1 < meta && J.G.towers.length < MAXIMO; fileiras++) {
      if (parar()) break;
      const parede = await alonga(J.G.occ, J.grid, J.vagas);
      if (!parede) break;
      let n = 0;
      for (const casa of parede.casas) { if (J.G.money < J.TOWERS.arrow.cost || J.G.towers.length >= MAXIMO || !(await poe('arrow', casa))) break; n++; pos = true; }
      if (n < parede.casas.length) break;
    }
    return pos;
  };
  let forjas = 0;
  const recusadas = new Set(); // casas que o servidor não aceitou (fechariam o caminho)
  const semRefazer = new Set(); // quem não passou na simulação de absorver não é simulada de novo nesta rodada
  for (let guarda = 0; guarda < 2000 && !parar(); guarda++) {
    await folego();
    const G = J.G, s = G.towers;
    // uma fusão em algumas hordas, para mostrar a mecânica
    if (o.vitrine && o.vitrine.includes(G.wave) && !fundiu.has(J.partida + ':' + G.wave)) {
      const t = s.filter(t => t.fundidas < 12 && encostadas(s, t) >= 2).sort((a, b) => (b.type !== 'arrow') - (a.type !== 'arrow') || encostadas(s, b) - encostadas(s, a) || b.dano - a.dano)[0];
      fundiu.add(J.partida + ':' + G.wave);
      if (t && (await J.act({ type: 'merge', id: t.id })).ok) continue;
    }
    // estrutura do jogador: as casas são só as que a pessoa deixou, e nenhuma fica vaga
    const est = J.estrutura && J.estrutura();
    const buracos = () => est.filter(([c, r]) => !J.G.occ[r][c] && !(J.vagas && J.vagas.has(c + ',' + r))).sort((a, b) => cobre(b, 120) - cobre(a, 120));
    const vazio = () => est ? buracos()[0] || null : J.G.towers.length >= MAXIMO ? null : escolhe(J.G.occ, J.grid, Math.random, J.vagas);
    if (est && buracos().length) {
      const vagas = buracos(), fortes = s.filter(t => t.type !== 'arrow').length, ordem = o.ordem.filter(t => G.wave >= J.TOWERS[t].unlock);
      let tipo = fortes < o.teto && ordem.length ? ordem[fortes % ordem.length] : 'arrow';
      if (G.money < preco(tipo) + (vagas.length - 1) * J.TOWERS.arrow.cost) tipo = 'arrow';
      if (G.money < preco(tipo)) return forjas;
      if (await poe(tipo, vagas[0])) continue;
    }
    if (J.caminho().length - 1 < PASSOS_META && !est && await refaz(PASSOS_META)) continue;
    if (o.antidotos && await especializa()) continue;
    // estratégia da torre Suporte: cada tenda vai onde alcança mais torres ainda sem apoio,
    // em casa vaga (aumenta o labirinto) ou no lugar de uma flecha de muro, e evolui antes das outras
    const sd = J.TOWERS.support, tendas = s.filter(t => t.type === 'support' && !t.mae);
    const apoiada = (c, r) => tendas.some(f => Math.hypot(c - f.c, r - f.r) * 40 <= (f.range || sd.range));
    if (G.wave >= sd.unlock && s.length >= 30) {
      if (await evolui(t => t.type === 'support')) continue;
      if (G.money >= preco('support') && tendas.length < (o.apoios ?? 10)) {
        const vale = ([c, r]) => s.reduce((n, t) => n + (t.type !== 'support' && !apoiada(t.c, t.r) && Math.hypot(t.c - c, t.r - r) * 40 <= sd.range ? 1 + t.lvl / 2 + t.fundidas / 6 + (t.type === 'arrow' ? 0 : 1) + (noTeto(t) ? 2 : 0) : 0), 0);
        const opcoes = [];
        if (s.length < MAXIMO && !est) for (let r = 1; r < G.occ.length - 1; r++) for (let c = 1; c < G.occ[r].length - 1; c++)
          if (!G.occ[r][c] && !recusadas.has(c + ',' + r) && !(J.vagas && J.vagas.has(c + ',' + r))) opcoes.push({ casa: [c, r] });
        for (const t of s.filter(t => t.type === 'arrow' && !t.spec && t.fundidas <= 2)) opcoes.push({ casa: [t.c, t.r], sai: t });
        const melhor = opcoes.map(x => ({ ...x, v: vale(x.casa) })).sort((a, b) => b.v - a.v || !!a.sai - !!b.sai)[0];
        if (melhor && melhor.v >= 10) {
          if (melhor.sai && !(await J.act({ type: 'sell', id: melhor.sai.id })).ok) recusadas.add(melhor.casa.join());
          else if (await poe('support', melhor.casa)) continue;
          else recusadas.add(melhor.casa.join());
        }
      }
    }
    // Num labirinto forte o bicho morre cedo, então o trecho perto da entrada pesa mais
    // Mago: um a partir da horda 10 e mais um a cada 8 hordas (até 4), só com sobra de caixa; é o dobro do preço na mão para não desfalcar a defesa
    const md = J.TOWERS.mage;
    if (md && G.wave >= md.unlock && s.length >= 20) {
      if (await evolui(t => t.type === 'mage' && t.lvl < 3 && G.money >= 2 * md.up[t.lvl].cost)) continue;
      if (s.filter(t => t.type === 'mage').length < (o.magos ?? Math.min(4, 1 + Math.floor((G.wave - md.unlock) / 8))) && G.money >= md.cost + preco('mage')) {
        const opcoes = [];
        if (s.length < MAXIMO && !est) for (let r = 1; r < G.occ.length - 1; r++) for (let c = 1; c < G.occ[r].length - 1; c++)
          if (!G.occ[r][c] && !(J.vagas && J.vagas.has(c + ',' + r))) opcoes.push({ casa: [c, r] });
        for (const t of s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && t.lvl <= 2)) opcoes.push({ casa: [t.c, t.r], sai: t });
        const rotaM = J.caminho(), cedo = ([c, r]) => rotaM.reduce((n, [x, y], i) => n + (Math.hypot(x - c, y - r) * 40 <= md.range ? 1 - .8 * i / rotaM.length : 0), 0);
        const melhor = opcoes.filter(x => !recusadas.has(x.casa.join())).map(x => ({ ...x, v: cedo(x.casa) + (apoiada(...x.casa) ? 1 : 0) - (x.sai ? .5 : 0) })).sort((a, b) => b.v - a.v)[0];
        if (melhor && melhor.v >= 3) {
          if ((!melhor.sai || (await J.act({ type: 'sell', id: melhor.sai.id })).ok) && await poe('mage', melhor.casa)) continue;
          recusadas.add(melhor.casa.join()); continue;
        }
      }
    }
    // canhão vai para onde o caminho fica mais tempo no alcance: troca de lugar com uma flecha ou metralha (o desenho não muda)
    if (await posiciona()) continue;
    // absorver abre o muro e as casas ficam vazias: só com caixa para espalhar torres num labirinto novo
    if (o.funde && G.wave >= o.funde.de && J.absorveu !== G.wave) {
      // ordena primeiro e simula um de cada vez, até o primeiro que serve: simular todos a cada ação era o mais caro da rodada
      let t = null;
      if (G.money >= LABIRINTO_NOVO) for (const c of s.filter(t => t.fundidas < 24 && !semRefazer.has(t.id) && encostadas(s, t) >= o.funde.min)
        .sort((a, b) => quente(b) - quente(a) || (b.type !== 'arrow') - (a.type !== 'arrow') || b.lvl - a.lvl || b.dano - a.dano)) {
        if (parar()) break;
        if (await daParaRefazer(c)) { t = c; break; }
        semRefazer.add(c.id);
      }
      const passos = J.caminho().length - 1;
      if (t && (await J.act({ type: 'merge', id: t.id })).ok) { J.absorveu = G.wave; await refaz(passos); continue; }
    }
    const falta = vazio(), meta = est ? est.length : Math.min(MAXIMO, o.base + G.wave * o.ritmo);
    const feitos = s.length, fortes = s.filter(t => t.type !== 'arrow').length;
    // dinheiro sobrando com o labirinto pronto: toda flecha simples pode virar torre forte, sem teto
    const sobra = G.money >= 2000 && !falta;
    // mapa cheio e sem vento: a flecha simples que mais vê o caminho dá lugar a uma torre de vento
    if (!falta && G.wave >= J.TOWERS.push.unlock && G.money >= preco('push') && s.filter(t => t.type === 'push').length < 4) {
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
        if (G.wave >= d.unlock && G.money >= preco(tipo)) { const onde = [alvo.c, alvo.r]; if ((await J.act({ type: 'sell', id: alvo.id })).ok && await poe(tipo, onde)) continue; }
      }
    }
    if (o.evoluiAntes && (feitos >= meta || !falta) && await evolui(t => t.type !== 'arrow')) continue;
    if (G.wave >= 3 && feitos >= Math.min(meta, 14) && fortes < (sobra ? MAXIMO : Math.min(o.teto, Math.floor(G.wave * o.fortes)))) {
      const ordem = o.ordem.filter(t => G.wave >= J.TOWERS[t].unlock), tipo = (J.G.loja && ordem.find(t => !s.some(v => v.type === t))) || ordem[fortes % ordem.length], d = J.TOWERS[tipo]; // na loja a compra atrasa: primeiro uma de cada
      if (G.wave >= d.unlock) {
        if (G.money < preco(tipo)) return forjas;
        const vale = t => cobre([t.c, t.r], d.range) + (apoiada(t.c, t.r) ? 4 : 0) + (o.agrupa || 0) * s.filter(v => v.type === tipo && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1).length;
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
// bombatom:inicio
// Bombatom recarrega sozinho a cada horda: vale gastar sempre, no melhor momento. v = { total, faltam, zumbis: [{ resto, chefe, forte, vida }] }
function horaDoTom(v) {
  const perto = f => v.zumbis.filter(z => z.resto <= v.total * f), chefe = v.zumbis.find(z => z.chefe);
  if (perto(.35).length >= 4) return 'muitos bichos perto da saída';
  if (chefe) return chefe.resto <= v.total * .5 ? 'o chefão passou da metade do caminho' : chefe.vida <= .35 ? 'o chefão está fraco, é hora de apertar' : null;
  if (perto(.5).some(z => z.forte)) return 'tem subchefe na metade final do caminho';
  return !v.faltam && v.zumbis.length >= 5 ? 'a horda inteira já entrou no labirinto' : null;
}
// bombatom:fim
// emergência: v = { total (px do caminho), vidas, zumbis: [{ resto, chefe }], boosters }; devolve o booster a usar ou null
function socorro(v) {
  const perto = f => v.zumbis.filter(z => z.resto <= v.total * f);
  const grave = f => { const p = perto(f); return p.some(z => z.chefe) || p.length >= Math.min(4, v.vidas); };
  const tem = id => { const b = v.boosters.find(b => b.id === id); return !!b && b.cargas > 0 && !(b.ativo > 0); };
  if (v.vidas <= (v.cheia || 20) - 5 && tem('vitamina')) return 'vitamina'; // no Difícil cheio são 10, não 20
  if (perto(.45).some(z => z.chefe || z.forte) && tem('quarentena')) return 'quarentena';
  if (grave(.4) && tem('tom')) return 'tom'; // recarrega de graça: vai antes dos que são raros
  if (grave(.4) && tem('turbo')) return 'turbo';
  if (grave(.25) && tem('gelo')) return 'gelo';
  if (grave(.18) && tem('bomba')) return 'bomba';
  // último recurso: nada ativo e os bichos quase saindo
  if (grave(.15) && tem('magia') && !v.boosters.some(b => b.ativo > 0)) return 'magia';
  return null;
}
// com o labirinto do jogador travado: mais fusão e mais gelo foi o que mais longe chegou no simulador
const PLANO_ESTRUTURA = { ...PLANO, fortes: 3, teto: 90, funde: { de: 14, min: 2, reserva: 1 }, ordem: ['ice', 'cannon', 'sniper', 'gun', 'cannon', 'sniper', 'ice', 'push'] };
// caminhos (da horda 101 em diante): primeiro todo mundo no grau de baixo, depois os graus altos nas que mais trabalharam
const { CAM } = globalThis;
const CAMINHO_DE = { arrow: ['caca', 'fogo'], gun: ['febril', 'furadeira'], ice: ['estilhaco', 'geleira'], cannon: ['terremoto', 'fogos', 'tita'], sniper: ['carrasco', 'prisma'], push: ['navalha', 'trovoada'], support: ['quartel', 'santuario', 'tesouro'], mage: ['praga', 'vampiro', 'hipnose'] };
async function sobeCaminhos(J, max = 400) {
  let n = 0; const feitos = new Set();
  while (n < max) {
    const teto = CAM.grauMax(J.G.wave), l = J.G.towers.filter(t => !t.mae && t.lvl >= J.TOWERS[t.type].up.filter(u => !u.onda).length && (t.grau || 0) < teto && !feitos.has(t.id)).map(t => {
      const op = CAMINHO_DE[t.type], conta = c => J.G.towers.filter(v => v.cam === c).length, cam = t.cam || op.reduce((a, b) => conta(b) < conta(a) ? b : a);
      return { t, cam, preco: CAM.precoGrau(cam, (t.grau || 0) + 1) };
    }).filter(x => x.preco <= J.G.money).sort((a, b) => (a.t.grau || 0) - (b.t.grau || 0) || (b.t.type === 'support') - (a.t.type === 'support') || b.t.dano - a.t.dano);
    if (!l.length) return n;
    const { t, cam } = l[0]; if ((await J.act({ type: 'caminho', id: t.id, cam: t.cam ? null : cam })).ok) n++; else feitos.add(t.id);
  }
  return n;
}
export { horaDoTom, gasta, PLANO, PLANO_ESTRUTURA, socorro, sobeCaminhos };

