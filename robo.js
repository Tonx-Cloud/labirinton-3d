// Robô que joga sozinho, sem labirinto decorado: cada casa é decidida na hora, olhando 1 jogada à frente.
const PESO = { support: 4.5, mage: 3.8, cannon: 5, sniper: 4, push: 3.5, ice: 3, gun: 2, arrow: 1 };
const PLANO = { dupla: true, mae: true, grupo: '', base: 8, ritmo: 3, fortes: 1.2, teto: 40, ordem: ['gun', 'ice', 'push', 'sniper', 'cannon', 'sniper', 'gun', 'cannon', 'sniper'], evoluiFlecha: 90, evoluiAntes: true, agrupa: 3, funde: true, forja: true, antidotos: { cada: 4, flechas: 12 } };
import { escolhe, alongaPassos, caminho as rota } from './improvisa.js?v=b6e148eee0';
import './antidotos.js?v=b6e148eee0';
import './caminhos.js?v=b6e148eee0';
const LABIRINTO_NOVO = 2500; // 100 flechas: o caixa que tem que existir antes de abrir o muro
// a loja abre por XP: quem sabe o que está aberto é o motor
const abriu = (J, tipo) => J.G.abertas ? J.G.abertas.includes(tipo) : J.G.wave >= J.TOWERS[tipo].unlock;
const META = J => J.grid.meta || 100; // caminho mínimo: abaixo disso, parede antes de qualquer melhoria
const TETO = J => J.grid.max || 128; // torres no mapa; acima disso o labirinto fica sem corredor
const { ANTIDOTOS, ANTIDOTO_CUSTO, ANTIDOTO_NIVEL } = globalThis;
const fundiu = new Set();
// quantas vizinhas cabem mesmo (teto de 24): contar as que não cabem travava a fusão e deixava o dinheiro parado
const encostadas = (s, t) => { let cabe = 24 - t.fundidas, n = 0; for (const v of s.filter(v => v !== t && !v.spec && !v.mae && !t.mae && v.type === t.type && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1).sort((a, b) => b.lvl - a.lvl || b.xp - a.xp)) { if (1 + v.fundidas <= cabe) { cabe -= 1 + v.fundidas; n++; } } return n; };

// J = { G (estado atual), TOWERS, caminho(), act(ação) }
// Trocas de lugar: há teto por horda e uma torre não volta a uma casa de onde saiu há menos de TROCA_MEMORIA hordas,
// então nenhuma sequência de trocas se repete.
const TROCAS_POR_HORDA = 8, TROCA_MEMORIA = 5;
const MAE_RAIO = 280, MAE_MINIMO = 20, MAE_LEVA = .8, MAE_REFAZ = .25; // alcance que a mãe devora (px) e o mínimo de torres que justifica criar uma
const ACOES = 120; // teto de compras por rodada, para a rodada não se arrastar na tela
const FUNDEM = ['arrow', 'gun', 'cannon', 'sniper'], CONTROLE = ['ice', 'push', 'mage']; // quem segura o bicho não é engolido
function memoriaDeTrocas(J, onda = J.G.wave) { // J.G monta um objeto novo a cada leitura: aqui se lê uma vez só
  let m = J.trocas;
  if (!m || onda < m.wave) m = J.trocas = { wave: onda, n: 0, saiu: new Map() };
  if (onda > m.wave) { m.wave = onda; m.n = 0; }
  return m;
}
// t vai para a casa [c, r]; se há outra torre (o) lá, ela vem para a casa de t
function podeTrocar(J, t, [c, r], o, onda = J.G.wave) {
  const m = memoriaDeTrocas(J, onda), voltou = (id, c, r) => onda - (m.saiu.get(id + '@' + c + ',' + r) ?? -99) < TROCA_MEMORIA;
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
  const andando = !!J.G.andando; // com a horda na rua não se move, não se funde e não se cria torre mãe
  J.vagas && J.vagas.clear(); // casa esvaziada por fusão volta a receber torre
  // casas que o robô não usa: as que ficaram vagas por fusão e as de passagem dos mapas especiais
  const vetadas = () => J.grid.veda?.length ? new Set([...(J.vagas || []), ...J.grid.veda]) : J.vagas, veda = k => !!vetadas()?.has(k);
  await J.act({ type: 'reconstroi', todas: 1 }); // torre que o Barão Mola esmagou volta antes de qualquer compra: custa uma parte do que valia
  // folego devolve o controle à tela de tempos em tempos; parar encerra a rodada quando o tempo de pensar acabou
  const folego = J.folego || (async () => {}), parar = J.parar || (() => false);
  // cobertura de cada casa fica guardada enquanto o caminho não muda: sem isso, cada ação refazia a conta para todas as torres e casas
  let medido = null; const cob = new Map(), pas = new Map(), guardado = (m, c, r, alc, conta) => { const rota = J.caminho(); if (rota !== medido) { medido = rota; cob.clear(); pas.clear(); } const k = c + r * 32 + alc * 1024; let v = m.get(k); if (v === undefined) m.set(k, v = conta(rota, (alc / 40) ** 2 + 1e-9)); return v; };
  const cobre = ([c, r], alc) => guardado(cob, c, r, alc, (rota, q) => { let n = 0; for (const [x, y] of rota) if ((x - c) * (x - c) + (y - r) * (y - r) <= q) n++; return n; });
  // passadas: quantas vezes o caminho volta a entrar no alcance, com um intervalo no meio
  const passadas = (c, r, alc) => guardado(pas, c, r, alc, (rota, q) => { let n = 0, ult = -99; for (let i = 0; i < rota.length; i++) { const x = rota[i][0] - c, y = rota[i][1] - r; if (x * x + y * y <= q) { if (i - ult > 5) n++; ult = i; } } return n; });
  const alonga = async (...a) => { const passos = alongaPassos(...a); for (;;) { const x = passos.next(); if (x.done) return x.value; await folego(); } };
  // o grupo: o gelo segura o bicho mais tempo no trecho, a tenda acelera quem atira perto dela, o canhão pega vários de uma vez.
  // valor do tabuleiro = dano de cada torre x casas do caminho que ela alcança, com o tempo a mais do gelo e a ajuda da tenda.
  // letras de o.grupo: j = juntar os grupos trocando torres de lugar, f = só fundir se esse valor não cair
  const agrupa = l => !!o.grupo && o.grupo.includes(l), LENTO = 2, AREA = 40, GRUPO_TROCAS = 8, GRUPO_GANHO = 1.003;
  const mudo = t => t.type === 'support' || t.type === 'push' || t.type === 'ice', forcaDe = t => (t.dmg || 0) / (t.rate || 1) * (t.alvos || 1) * (1 + (t.aoe || 0) / AREA);
  const base = t => (t.range || J.TOWERS[t.type].range) / (1 + (t.apoio ? t.apoio.alc || 0 : 0)), casas2 = px => (px / 40) ** 2 + 1e-9; // a tela manda o alcance já com a tenda; o motor, sem ela
  function retrato(torres) {
    const rota = J.caminho(), gelos = torres.filter(t => t.type === 'ice' && !t.mae).map(t => [t.c, t.r, casas2(base(t))]), tendas = torres.filter(t => t.type === 'support' && !t.mae).map(t => ({ c: t.c, r: t.r, q: casas2(base(t)), vel: t.vel || J.TOWERS.support.vel, alc: t.alc || 0 }));
    const tempo = rota.map(([x, y]) => gelos.some(([c, r, q]) => (x - c) * (x - c) + (y - r) * (y - r) <= q) ? LENTO : 1), feito = new Map();
    const em = (t, c, r) => { // quanto a torre t rende na casa [c, r]
      if (mudo(t) && !t.mae) return 0; const k = t.id * 1024 + c * 32 + r; let v = feito.get(k); if (v !== undefined) return v;
      let vel = 0, alc = 0; for (const f of tendas) if ((f.c - c) * (f.c - c) + (f.r - r) * (f.r - r) <= f.q) { vel = Math.max(vel, f.vel); alc = Math.max(alc, f.alc); }
      const q = casas2(base(t) * (1 + alc)); v = 0; for (let i = 0; i < rota.length; i++) { const x = rota[i][0] - c, y = rota[i][1] - r; if (x * x + y * y <= q) v += tempo[i]; }
      feito.set(k, v *= forcaDe(t) * (1 + vel)); return v;
    };
    return { em, total: torres.reduce((n, t) => n + em(t, t.c, t.r), 0) };
  }
  // trocar duas torres de lugar não custa nada e não muda o labirinto: a cada rodada, as trocas que mais sobem o valor
  const juntaGrupos = async () => {
    for (let n = 0; n < GRUPO_TROCAS; n++) {
      const s = J.G.towers.map(t => ({ ...t })), m = retrato(s); let melhor = null;
      for (let i = 0; i < s.length; i++) { await folego(); for (let j = i + 1; j < s.length; j++) {
        const a = s[i], b = s[j]; if (a.mae || b.mae || a.type === b.type && a.lvl === b.lvl && a.fundidas === b.fundidas) continue; let v;
        if ([a, b].some(t => t.type === 'ice' || t.type === 'support')) { [a.c, b.c, a.r, b.r] = [b.c, a.c, b.r, a.r]; v = retrato(s).total; [a.c, b.c, a.r, b.r] = [b.c, a.c, b.r, a.r]; } // mexeu no gelo ou na tenda: muda a conta de todas
        else v = m.total + m.em(a, b.c, b.r) + m.em(b, a.c, a.r) - m.em(a, a.c, a.r) - m.em(b, b.c, b.r);
        if (v > m.total * GRUPO_GANHO && (!melhor || v > melhor.v)) melhor = { v, id: a.id, com: b.id };
      } }
      if (!melhor || parar() || !(await J.act({ type: 'troca', id: melhor.id, com: melhor.com })).ok) return;
    }
  };
  const muro = t => t.lvl <= 3 && !t.grau; // flecha que ainda é só parede: pode dar lugar a outra torre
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
  const perto = (a, b) => a !== b && Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)) === 1;
  // antídotos: para o lote que vem, garante algumas torres de cada especialização pedida
  const especializa = async () => {
    const pede = J.pede ? J.pede() : [];
    for (const id of pede) {
      const a = ANTIDOTOS[id], s = J.G.towers, quero = a.torre === 'arrow' ? o.antidotos.flechas : o.antidotos.cada;
      if (J.G.money < ANTIDOTO_CUSTO || s.filter(t => t.spec === id || t.type === a.torre && !t.mae && t.lvl >= a.passiva).length >= quero) continue;
      // o isolante vale pelas torres fortes que protege; os outros, pelo tanto de caminho que alcançam
      const protege = t => s.filter(v => v.type !== 'arrow' && Math.abs(v.c - t.c) <= 2 && Math.abs(v.r - t.r) <= 2 && !s.some(i => i.spec === 'isolante' && Math.abs(i.c - v.c) <= 2 && Math.abs(i.r - v.r) <= 2)).length;
      const vale = t => id === 'isolante' ? protege(t) : cobre([t.c, t.r], J.TOWERS[t.type].range);
      const t = s.filter(t => t.type === a.torre && !t.mae && t.lvl >= ANTIDOTO_NIVEL && !(t.lvl >= a.passiva) && (!t.spec || !pede.includes(t.spec))).sort((x, y) => vale(y) - vale(x))[0];
      if (t && (await J.act({ type: 'spec', id: t.id, spec: id })).ok) return true;
    }
    return false;
  };
  const noTeto = t => { const u = J.TOWERS[t.type].up[t.lvl]; return t.type !== 'support' && (!u || u.onda > J.G.wave); };
  const posiciona = async () => {
    const { towers: s, wave: onda, occ: mapa } = J.G;
    const apoios = s.filter(f => f.type === 'support' && !f.mae).map(f => ({ c: f.c, r: f.r, alc: f.alc || 0, q: ((f.range || J.TOWERS.support.range) / 40) ** 2 + 1e-9 }));
    // alcance que a torre teria NAQUELA casa (o apoio da tenda muda de lugar para lugar). Medir tudo com o alcance de onde ela está fazia o par ir e voltar.
    const alcEm = (t, c, r) => { let mais = 0; for (const f of apoios) if (f.alc > mais && (f.c - c) ** 2 + (f.r - r) ** 2 <= f.q) mais = f.alc; return (t.range || J.TOWERS[t.type].range) / (1 + (t.apoio ? t.apoio.alc || 0 : 0)) * (1 + mais); };
    // torre no máximo em lugar fraco e casa vazia boa perto da rota: constrói uma flecha na vaga e troca as duas
    const vazias = [];
    for (let r = 1; r < mapa.length - 1; r++) for (let c = 1; c < mapa[r].length - 1; c++)
      if (!mapa[r][c] && !recusadas.has(c + ',' + r) && !veda(c + ',' + r)) vazias.push([c, r]);
    const passos = J.caminho().length, ve = cobre;
    for (const t of s.filter(t => noTeto(t) && !t.mae && t.type !== 'support')) {
      await folego();
      const aqui = ve([t.c, t.r], alcEm(t, t.c, t.r));
      for (const v of vazias.filter(v => ve(v, alcEm(t, ...v)) - aqui >= 4 && podeTrocar(J, t, v, null, onda))) {
        const alc = alcEm(t, ...v);
        const occ = J.G.occ.map(l => l.slice()); occ[t.r][t.c] = 0; occ[v[1]][v[0]] = t.id;
        const nova = rota(occ, J.grid);
        if (!nova || nova.length < passos || nova.filter(([x, y]) => Math.hypot(x - v[0], y - v[1]) * 40 <= alc).length - aqui < 4) continue;
        const foi = await troca(J, { id: t.id, col: v[0], row: v[1] });
        if (foi) return true;
        if (foi === false) recusadas.add(v.join());
      }
    }
    if (vazias.length && s.length < TETO(J) && J.G.money >= J.TOWERS.arrow.cost)
      for (const t of s.filter(t => noTeto(t) && !t.mae && !['support', 'ice', 'push', 'arrow'].includes(t.type)).sort((a, b) => b.fundidas - a.fundidas || b.dano - a.dano)) {
        const aqui = cobre([t.c, t.r], alcEm(t, t.c, t.r));
        const boa = vazias.filter(v => podeTrocar(J, t, v, null, onda)).map(v => ({ v, n: cobre(v, alcEm(t, ...v)) })).sort((a, b) => b.n - a.n)[0];
        if (!boa || boa.n - aqui < 4) continue;
        if (!(await J.act({ type: 'place', tower: 'arrow', col: boa.v[0], row: boa.v[1], reforco: 1 })).ok) { recusadas.add(boa.v.join()); return true; }
        const nova = J.G.towers.find(o => o.c === boa.v[0] && o.r === boa.v[1]);
        if (nova) await troca(J, { id: t.id, com: nova.id });
        return true;
      }
    if (agrupa('j')) return false; // daqui para baixo, quem decide é juntaGrupos
    // a tenda vai para onde alcança mais torres no máximo ainda sem apoio (troca de lugar, sem custo)
    const sd = J.TOWERS.support;
    for (const f of s.filter(t => t.type === 'support' && !t.mae && !juntoDaMae(t))) {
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
      const v = s.filter(v => (v.type === 'arrow' || v.type === 'gun') && !v.mae && podeTrocar(J, c, [v.c, v.r], v, onda)).map(v => ({ v, n: cobre([v.c, v.r], alcEm(c, v.c, v.r)) })).sort((a, b) => b.n - a.n)[0];
      if (v && v.n - aqui >= 3 && (await troca(J, { id: c.id, com: v.v.id }))) return true;
    }
    return false;
  };
  // põe flechas em fileiras que alongam o caminho, até a meta; devolve se colocou alguma
  const refaz = async meta => {
    let pos = false;
    for (let fileiras = 0; fileiras < 15 && J.caminho().length - 1 < meta && J.G.towers.length < TETO(J); fileiras++) {
      if (parar()) break;
      const parede = await alonga(J.G.occ, J.grid, vetadas());
      if (!parede) break;
      let n = 0;
      for (const casa of parede.casas) { if (J.G.money < J.TOWERS.arrow.cost || J.G.towers.length >= TETO(J) || !(await poe('arrow', casa))) break; n++; pos = true; }
      if (n < parede.casas.length) break;
    }
    return pos;
  };
  // ---------- o dinheiro que sobra vira ataque ----------
  // quanto cada torre ataca: dano por segundo x casas do caminho que ela alcança
  const alcanceDe = t => t.range || J.TOWERS[t.type].range, area = (aoe, fura) => (1 + Math.min(2, (aoe || 0) / 40)) * (fura ? 1.5 : 1);
  const tiro = t => (t.dmg || 0) / (t.rate || 1) * (t.mae ? 1 : t.alvos || 1); // é o que a torre mãe soma ao engolir
  const semCaminho = t => t.grau && t.cam ? tiro(t) / (1 + (CAM.forca(t.grau) - 1) * CAM.CAMINHOS[t.cam].peso) : tiro(t);
  const ataque = t => (t.dmg || 0) / (t.rate || 1) * (t.alvos || 1) * area(t.aoe, t.fura) * cobre([t.c, t.r], alcanceDe(t));
  const corte = tipo => tipo === 'sniper' ? .55 : 1; // o motor corta o dano do Atirador
  const tabela = new Map(), estagio = (tipo, lvl) => { const k = tipo + lvl; let s = tabela.get(k); if (!s) tabela.set(k, s = J.TOWERS[tipo].up.slice(0, lvl).reduce((s, u) => ({ ...s, ...u }), J.TOWERS[tipo])); return s; };
  const porAlvo = (tipo, s) => s.dmg * corte(tipo) / s.rate, alto = tipo => J.TOWERS[tipo].up.filter(u => !u.onda).length;
  // fusão sem mexer no desenho: a torre engole as iguais encostadas e, na mesma hora, cada casa volta a ter torre
  const juntas = t => { let cabe = 24 - t.fundidas; return J.G.towers.filter(v => perto(v, t) && v.type === t.type && !v.spec && !v.mae && (v.cam || null) === (t.cam || null)).sort((a, b) => b.lvl - a.lvl || b.xp - a.xp).filter(v => { if (1 + v.fundidas > cabe) return false; cabe -= 1 + v.fundidas; return true; }); };
  const semFusao = new Set();
  const funde = async () => {
    if (!o.funde || andando) return false;
    const fortes = J.G.towers.filter(t => FUNDEM.includes(t.type) && !t.mae && t.fundidas < 24 && t.lvl >= 3 && !semFusao.has(t.id)).sort((a, b) => quente(b) - quente(a) || ataque(b) - ataque(a));
    for (const t of fortes) {
      const saem = juntas(t);
      // só entra quem já cresceu, e nunca quem acerta mais alvos que a torre que fica
      if (!saem.length || saem.some(v => v.lvl < 3 || v.lvl > t.lvl || (v.alvos || 1) > (t.alvos || 1)) || J.G.money - guardar < saem.length * J.TOWERS.arrow.cost) continue;
      const casas = saem.map(v => [v.c, v.r]);
      if (!(await J.act({ type: 'merge', id: t.id })).ok) { semFusao.add(t.id); continue; }
      for (const [c, r] of casas) if (!J.G.occ[r][c] && !(J.G.money - guardar >= preco(t.type) && await poe(t.type, [c, r]))) await poe('arrow', [c, r]);
      J.vagas.clear(); return true;
    }
    return false;
  };
  // evolui, pagando o treino que faltar
  const sobe = async id => {
    const atual = () => J.G.towers.find(t => t.id === id), t = atual(); if (!t || !(await solta(t))) return false;
    const u = J.TOWERS[t.type].up[t.lvl]; if (atual().xp < u.xp && !(await J.act({ type: 'treina', id })).ok) return false;
    return (await J.act({ type: 'upgrade', id })).ok;
  };
  // recruta: uma torre nova encostada numa forte, criada já no máximo, para a forte engolir em seguida
  const recruta = (forte, caixa) => {
    const tipo = forte.type, topo = alto(tipo), up = J.TOWERS[tipo].up.slice(0, topo), casas = [];
    for (let y = forte.r - 1; y <= forte.r + 1; y++) for (let x = forte.c - 1; x <= forte.c + 1; x++) {
      if (J.G.occ[y]?.[x] === undefined || x === forte.c && y === forte.r) continue;
      const t = J.G.towers.find(v => v.c === x && v.r === y);
      if (t ? t.type === 'arrow' && tipo !== 'arrow' && !t.spec && !t.fundidas && t.lvl <= 2 : !J.G.occ[y][x] && J.G.towers.length < TETO(J)) casas.push({ casa: [x, y], sai: t });
    }
    const x = casas.filter(x => !recusadas.has(x.casa.join())).sort((a, b) => !!a.sai - !!b.sai)[0]; if (!x) return null;
    const custo = preco(tipo) + up.reduce((n, u) => n + u.cost, 0) + 20 * up[topo - 1].xp + (J.G.loja && !J.G.loja.includes(tipo + '+') ? J.TOWERS[tipo].liberaEvo : 0) - (x.sai ? Math.floor(.7 * (x.sai.spent || 0)) : 0);
    if (custo > caixa) return null;
    return { v: porAlvo(tipo, estagio(tipo, topo)) * (forte.alvos || 1) * area(forte.aoe, forte.fura) * cobre([forte.c, forte.r], alcanceDe(forte)), custo, k: 'r' + forte.id, faz: async () => {
      if (x.sai && !(await J.act({ type: 'sell', id: x.sai.id })).ok) return false;
      if (!(await poe(tipo, x.casa))) { recusadas.add(x.casa.join()); if (x.sai) await poe('arrow', x.casa); return false; }
      const id = J.G.towers.find(t => t.c === x.casa[0] && t.r === x.casa[1]).id;
      for (let t; (t = J.G.towers.find(t => t.id === id)) && t.lvl < topo && !parar();) if (!(await sobe(id))) break;
      forjas++; return true;
    } };
  };
  // o que dá para comprar agora, com o ganho de ataque e o preço de cada coisa
  const opcoes = (caixa, fora) => {
    const G = J.G, s = G.towers, V = s.map(ataque), total = V.reduce((n, v) => n + v, 0), media = total / Math.max(1, V.filter(v => v > 0).length), lista = [];
    const cob = s.map(t => cobre([t.c, t.r], alcanceDe(t))), cobMedia = Math.max(1, cob.reduce((n, v) => n + v, 0) / Math.max(1, s.length));
    const aoRedor = t => s.reduce((n, v, i) => n + (v !== t && Math.hypot(v.c - t.c, v.r - t.r) * 40 <= alcanceDe(t) ? V[i] : 0), 0);
    const trancadas = {}; for (const t of s) if (tranca(t)) trancadas[t.type] = (trancadas[t.type] || 0) + 1;
    s.forEach((t, i) => {
      const u = !t.mae && J.TOWERS[t.type].up[t.lvl]; if (!u || u.onda > G.wave || fora.has('u' + t.id)) return;
      const falta = Math.max(0, Math.ceil(u.xp - t.xp)); if (falta && andando) return;
      if (u.cost + 20 * falta + tranca(t) > caixa) return;
      const a = estagio(t.type, t.lvl), d = estagio(t.type, t.lvl + 1);
      let v;
      if (t.type === 'support') v = ((d.vel - a.vel) + (d.alc - a.alc)) * aoRedor(t);
      else {
        v = ((t.dmg || 0) / (t.rate || 1) + porAlvo(t.type, d) - porAlvo(t.type, a)) * Math.max(t.alvos || 1, d.alvos || 1) * area((t.aoe || 0) + (d.aoe || 0) - (a.aoe || 0), t.fura || d.fura) * cobre([t.c, t.r], alcanceDe(t) + (d.range - a.range)) - V[i];
        if (CONTROLE.includes(t.type)) v += .5 * media * cob[i] / cobMedia; // quem segura o bicho ajuda todas
      }
      if (v > 0) lista.push({ v, custo: u.cost + 20 * falta + tranca(t) / (trancadas[t.type] || 1), k: 'u' + t.id, faz: () => sobe(t.id) });
    });
    if (G.precoTempera && G.precoTempera <= caixa && !fora.has('tempera')) lista.push({ v: .03 * total, custo: G.precoTempera, k: 'tempera', faz: async () => (await J.act({ type: 'tempera' })).ok });
    const grauMax = CAM.grauMax(G.wave);
    if (grauMax && !andando) {
      const melhor = Math.max(0, ...s.map(t => t.grau || 0)), nasMaes = s.reduce((n, t, i) => n + (t.mae ? V[i] : 0), 0);
      s.forEach((t, i) => {
        const g = (t.grau || 0) + 1; if (t.mae || g > grauMax || t.lvl < alto(t.type) || fora.has('g' + t.id)) return;
        const cam = t.cam || CAMINHO_DE[t.type].reduce((a, b) => s.filter(v => v.cam === b).length < s.filter(v => v.cam === a).length ? b : a), custo = CAM.precoGrau(cam, g, G.mesada); if (custo > caixa) return;
        const peso = CAM.CAMINHOS[cam].peso, ganho = (CAM.forca(g) - CAM.forca(g - 1)) * peso / (1 + (CAM.forca(g - 1) - 1) * peso);
        const v = (t.type === 'support' ? .3 * aoRedor(t) : V[i] * ganho) + (g > melhor ? nasMaes * (CAM.forcaMae(g) / CAM.forcaMae(melhor) - 1) : 0);
        if (v > 0) lista.push({ v, custo, k: 'g' + t.id, faz: async () => (await J.act({ type: 'caminho', id: t.id, cam: t.cam ? null : cam })).ok });
      });
    }
    if (o.forja && !andando) {
      const fortes = s.filter(t => FUNDEM.includes(t.type) && !t.mae && t.fundidas < 24 && t.lvl >= alto(t.type) && !fora.has('r' + t.id)).sort((a, b) => (b.alvos || 1) * cobre([b.c, b.r], alcanceDe(b)) - (a.alvos || 1) * cobre([a.c, a.r], alcanceDe(a)));
      for (const t of fortes) { const x = recruta(t, caixa); if (x) { lista.push(x); break; } }
    }
    return lista;
  };
  // gasta no que mais aumenta o ataque por moeda, até não haver mais o que melhorar
  const aplica = async () => {
    const fora = new Set();
    for (let n = 0; n < (o.acoes || ACOES) && !parar(); n++) {
      await folego();
      if (await funde()) continue;
      const G = J.G, caixa = G.money - guardar;
      // com dinheiro para todas as que já têm experiência, o botão que evolui tudo faz numa ação só
      const prontas = guardar ? [] : G.towers.filter(t => { const u = !t.mae && J.TOWERS[t.type].up[t.lvl]; return u && !(u.onda > G.wave) && t.xp >= u.xp && !tranca(t); });
      if (prontas.length >= 4 && !fora.has('tudo') && caixa >= prontas.reduce((n, t) => n + J.TOWERS[t.type].up[t.lvl].cost, 0)) { if ((await J.act({ type: 'tudo' })).ok) continue; fora.add('tudo'); }
      const x = opcoes(caixa, fora).sort((a, b) => b.v / b.custo - a.v / a.custo)[0];
      if (!x) break;
      if (!(await x.faz())) fora.add(x.k);
    }
  };
  if (agrupa('j')) await juntaGrupos();
  // Perdeu vida ou usou 3 boosters na mesma horda, o jogo pede uma torre mãe. Daí em diante ele junta quantas couberem, em pontos diferentes. A nova devora tudo em volta, então antes a antiga sai de perto (troca de lugar: o labirinto não muda)
  const maes = () => J.G.towers.filter(t => t.mae), longe = (a, b) => Math.hypot(a.c - b.c, a.r - b.r) * 40;
  const fazMae = async () => {
    const raio = MAE_RAIO * (J.G.largura || 22) / 22; // como no servidor: no mapa menor a mãe engole menos
    const pedida = J.G.pedeMae; if (!pedida && !J.G.juntaMaes) return false;
    const familias = Object.keys(J.TOWERS), ao = (v, c, r) => Math.max(Math.abs(v.c - c), Math.abs(v.r - r)) <= 2;
    const tinha = maes(), caixa = J.G.money + (J.reserva || 0);
    if (caixa < 1000 || familias.some(f => !J.G.towers.some(t => t.type === f && !t.mae) && !abriu(J, f))) return false;
    const plano = t => { // quem já está por perto, o que falta e quem pode ceder o lugar (família repetida, a mais fraca primeiro)
      const viz = J.G.towers.filter(v => !v.mae && ao(v, t.c, t.r)), n = {}; for (const v of viz) n[v.type] = (n[v.type] || 0) + 1;
      const cede = viz.filter(v => v.id !== t.id).sort((a, b) => (b.type === 'arrow') - (a.type === 'arrow') || a.lvl - b.lvl || a.fundidas - b.fundidas).filter(v => n[v.type] > 1 && n[v.type]-- > 1);
      return { falta: familias.filter(f => !viz.some(v => v.type === f)), cede };
    };
    const nas = J.G.towers.filter(t => !t.mae);
    let centro = null;
    for (const t of nas) {
      await folego();
      const some = nas.filter(v => v !== t && longe(v, t) <= raio);
      // mãe pedida pelo jogo (perdeu vida, gastou booster) sai mesmo sem ganho; a que ele junta depois, só quando bate mais que as torres que somem e o caixa já paga um bom pedaço delas de novo
      if (caixa < some.length * J.TOWERS.arrow.cost + 500 || !pedida && (caixa < MAE_REFAZ * some.reduce((n, v) => n + (v.spent ?? (v.venda || 0) / .7), 0) || some.length < MAE_MINIMO || some.filter(v => v.lvl >= 3).length < MAE_MINIMO / 2)) continue;
      // cada mãe antiga que está no raio precisa de um lugar fora dele
      if (tinha.some(m => longe(m, t) <= raio) && nas.filter(v => longe(v, t) > raio && v.type !== 'support').length < tinha.length) continue;
      const p = plano(t); if (p.cede.length < p.falta.length) continue;
      // a mãe bate em 6 ao mesmo tempo com a soma de todas, mas quem é engolida perde o caminho (101+). Só vale se atacar bem mais do que tudo o que some
      const dentro = new Set(some), resto = Math.max(0, ...J.G.towers.filter(v => v !== t && !dentro.has(v)).map(v => v.grau || 0));
      const nova = 6 * (semCaminho(t) + MAE_LEVA * some.reduce((n, x) => n + semCaminho(x), 0)) * cobre([t.c, t.r], 175) * CAM.forcaMae(resto), antes = some.reduce((n, x) => n + ataque(x), 0) + ataque(t);
      if (!pedida && nova < antes) continue;
      const v = nova - antes - p.falta.length;
      if (!centro || v > centro.v) centro = { t, v, ...p };
    }
    if (!centro) return false;
    const { c, r, id } = centro.t;
    for (const m of maes().filter(m => longe(m, { c, r }) <= raio)) {
      const vai = J.G.towers.filter(v => !v.mae && v.id !== id && v.type !== 'support' && longe(v, { c, r }) > raio)
        .sort((a, b) => maes().some(x => x !== m && longe(x, a) <= 120) - maes().some(x => x !== m && longe(x, b) <= 120) || cobre([b.c, b.r], m.range || 175) - cobre([a.c, a.r], m.range || 175))[0];
      if (!vai || !(await J.act({ type: 'troca', id: m.id, com: vai.id })).ok) return false;
    }
    for (const f of centro.falta) {
      const t = J.G.towers.find(v => v.id === id), sai = plano(t).cede[0], vem = J.G.towers.filter(v => v.type === f && !v.mae && !ao(v, c, r)).sort((a, b) => longe(a, t) - longe(b, t))[0]; if (!sai) return false;
      if (vem) { if (!(await J.act({ type: 'troca', id: vem.id, com: sai.id })).ok) return false; }
      else { const onde = [sai.c, sai.r]; if (J.G.money < preco(f) || !(await J.act({ type: 'sell', id: sai.id })).ok || !(await poe(f, onde))) return false; }
    }
    const casas = J.G.towers.filter(v => v.id !== id).map(v => [v.c, v.r]);
    if (!(await J.act({ type: 'mae', id })).ok) return false;
    // as casas que ela esvaziou voltam a ter torre, as mesmas casas: o caminho fica igualzinho
    for (const [x, y] of casas) if (!J.G.occ[y][x] && !(await poe('arrow', [x, y]))) break;
    J.vagas.clear();
    return true;
  };
  // cada torre mãe com uma Suporte junto
  const juntoDaMae = f => maes().some(m => longe(m, f) <= (f.range || J.TOWERS.support.range));
  const apoiaMaes = async () => {
    const sd = J.TOWERS.support; if (!abriu(J, 'support')) return;
    for (const m of maes()) {
      if (J.G.towers.some(f => f.type === 'support' && !f.mae && longe(f, m) <= (f.range || sd.range)) || J.G.money < preco('support')) continue;
      const casas = [];
      for (let y = m.r - 2; y <= m.r + 2; y++) for (let x = m.c - 2; x <= m.c + 2; x++) {
        if (J.G.occ[y]?.[x] === undefined || longe(m, { c: x, r: y }) > sd.range || x === m.c && y === m.r) continue;
        const t = J.G.towers.find(v => v.c === x && v.r === y);
        if (t ? t.type === 'arrow' && !t.spec && !t.fundidas && muro(t) : !J.G.occ[y][x]) casas.push({ casa: [x, y], sai: t, v: (t ? 1 : 0) + longe(m, { c: x, r: y }) / 400 });
      }
      for (const x of casas.sort((a, b) => a.v - b.v)) {
        if (x.sai && !(await J.act({ type: 'sell', id: x.sai.id })).ok) continue;
        if (await poe('support', x.casa)) break;
        if (x.sai) { await poe('arrow', x.casa); break; } // o muro não pode ficar aberto
      }
    }
  };
  if (o.mae && !andando && await fazMae()) await apoiaMaes();
  let forjas = 0, guardar = 0; // guardar: o que o caixa separa para a próxima torre forte
  const recusadas = new Set(); // casas que o servidor não aceitou (fechariam o caminho)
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
    const buracos = () => est.filter(([c, r]) => !J.G.occ[r][c] && !veda(c + ',' + r)).sort((a, b) => cobre(b, 120) - cobre(a, 120));
    const vazio = () => est ? buracos()[0] || null : J.G.towers.length >= TETO(J) ? null : escolhe(J.G.occ, J.grid, Math.random, vetadas());
    if (est && buracos().length) {
      const vagas = buracos(), fortes = s.filter(t => t.type !== 'arrow').length, ordem = o.ordem.filter(t => abriu(J, t));
      let tipo = fortes < o.teto && ordem.length ? ordem[fortes % ordem.length] : 'arrow';
      if (G.money < preco(tipo) + (vagas.length - 1) * J.TOWERS.arrow.cost) tipo = 'arrow';
      if (G.money < preco(tipo)) { guardar = preco(tipo); break; }
      if (await poe(tipo, vagas[0])) continue;
    }
    if (J.caminho().length - 1 < META(J) && !est && await refaz(META(J))) continue;
    if (o.antidotos && await especializa()) continue;
    // estratégia da torre Suporte: cada tenda vai onde alcança mais torres ainda sem apoio,
    // em casa vaga (aumenta o labirinto) ou no lugar de uma flecha de muro, e evolui antes das outras
    const sd = J.TOWERS.support, tendas = s.filter(t => t.type === 'support' && !t.mae);
    const apoiada = (c, r) => tendas.some(f => Math.hypot(c - f.c, r - f.r) * 40 <= (f.range || sd.range));
    if (abriu(J, 'support') && s.length >= 30) {
      if (await evolui(t => t.type === 'support')) continue;
      if (G.money >= preco('support') && tendas.length < (o.apoios ?? 10)) {
        const vale = ([c, r]) => s.reduce((n, t) => n + (t.type !== 'support' && !apoiada(t.c, t.r) && Math.hypot(t.c - c, t.r - r) * 40 <= sd.range ? 1 + t.lvl / 2 + t.fundidas / 6 + (t.type === 'arrow' ? 0 : 1) + (noTeto(t) ? 2 : 0) : 0), 0);
        const opcoes = [];
        if (s.length < TETO(J) && !est) for (let r = 1; r < G.occ.length - 1; r++) for (let c = 1; c < G.occ[r].length - 1; c++)
          if (!G.occ[r][c] && !recusadas.has(c + ',' + r) && !veda(c + ',' + r)) opcoes.push({ casa: [c, r] });
        for (const t of s.filter(t => t.type === 'arrow' && !t.spec && t.fundidas <= 2 && muro(t))) opcoes.push({ casa: [t.c, t.r], sai: t });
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
    if (md && abriu(J, 'mage') && s.length >= 20) {
      if (await evolui(t => t.type === 'mage' && t.lvl < 3 && G.money >= 2 * md.up[t.lvl].cost)) continue;
      if (s.filter(t => t.type === 'mage').length < (o.magos ?? Math.min(4, 1 + Math.floor(Math.max(0, G.wave - md.unlock) / 8))) && G.money >= md.cost + preco('mage')) {
        const opcoes = [];
        if (s.length < TETO(J) && !est) for (let r = 1; r < G.occ.length - 1; r++) for (let c = 1; c < G.occ[r].length - 1; c++)
          if (!G.occ[r][c] && !veda(c + ',' + r)) opcoes.push({ casa: [c, r] });
        for (const t of s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && t.lvl <= 2 && !t.grau)) opcoes.push({ casa: [t.c, t.r], sai: t });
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
    if (await funde()) continue;
    const falta = vazio(), meta = est ? est.length : Math.min(TETO(J), o.base + G.wave * o.ritmo);
    const feitos = s.length, fortes = s.filter(t => t.type !== 'arrow').length;
    // dinheiro sobrando com o labirinto pronto: toda flecha simples pode virar torre forte, sem teto
    const sobra = G.money >= 2000 && !falta;
    // mapa cheio e sem vento: a flecha simples que mais vê o caminho dá lugar a uma torre de vento
    if (!falta && abriu(J, 'push') && G.money >= preco('push') && s.filter(t => t.type === 'push').length < 4) {
      const sai = s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && muro(t)).sort((a, b) => a.lvl - b.lvl || cobre([b.c, b.r], J.TOWERS.push.range) - cobre([a.c, a.r], J.TOWERS.push.range))[0];
      if (sai) { const onde = [sai.c, sai.r]; if ((await J.act({ type: 'sell', id: sai.id })).ok && await poe('push', onde)) continue; }
    }
    // passagem dupla: a flecha simples dali vira gelo, se não há gelo por perto, ou torre forte
    if (o.dupla) {
      const vezes = t => passadas(t.c, t.r, 100);
      const alvo = s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && muro(t) && vezes(t) >= 2).sort((a, b) => vezes(b) - vezes(a) || cobre([b.c, b.r], 100) - cobre([a.c, a.r], 100))[0];
      if (alvo) {
        const semGelo = !s.some(v => v.type === 'ice' && Math.max(Math.abs(v.c - alvo.c), Math.abs(v.r - alvo.r)) <= 2);
        const tipo = semGelo ? 'ice' : ['cannon', 'sniper', 'cannon', 'gun'][fortes % 4], d = J.TOWERS[tipo];
        if (abriu(J, tipo) && G.money >= preco(tipo)) { const onde = [alvo.c, alvo.r]; if ((await J.act({ type: 'sell', id: alvo.id })).ok && await poe(tipo, onde)) continue; }
      }
    }
    if (o.evoluiAntes && (feitos >= meta || !falta) && await evolui(t => t.type !== 'arrow')) continue;
    if (G.wave >= 3 && feitos >= Math.min(meta, 14) && fortes < (sobra ? TETO(J) : Math.min(o.teto, Math.floor(G.wave * o.fortes)))) {
      const ordem = o.ordem.filter(t => abriu(J, t)), tipo = (J.G.loja && ordem.find(t => !s.some(v => v.type === t))) || ordem[fortes % ordem.length], d = J.TOWERS[tipo]; // na loja a compra atrasa: primeiro uma de cada
      if (d) {
        if (G.money < preco(tipo)) { guardar = preco(tipo); break; }
        const vale = t => cobre([t.c, t.r], d.range) + (apoiada(t.c, t.r) ? 4 : 0) + (o.agrupa || 0) * s.filter(v => v.type === tipo && Math.max(Math.abs(v.c - t.c), Math.abs(v.r - t.r)) === 1).length;
        const troca = s.filter(t => t.type === 'arrow' && !t.spec && !t.fundidas && t.lvl <= 1).sort((a, b) => vale(b) - vale(a))[0];
        const onde = feitos < meta && falta ? falta : troca ? [troca.c, troca.r] : falta;
        if (onde) { if (J.G.occ[onde[1]][onde[0]] > 0) await J.act({ type: 'sell', id: troca.id }); if (await poe(tipo, onde)) continue; }
      }
    }
    if (falta && feitos < meta) { if (G.money < J.TOWERS.arrow.cost) { guardar = J.TOWERS.arrow.cost; break; } if (await poe('arrow', falta)) continue; } // com o labirinto por fazer, o troco espera a próxima parede
    if (o.evoluiFlecha && s.length >= o.evoluiFlecha && await evolui(t => t.type === 'arrow')) continue;
    if (await evolui(t => t.type !== 'arrow')) continue;
    if (await evolui(() => true)) continue;
    if (falta) { if (G.money < J.TOWERS.arrow.cost) break; if (await poe('arrow', falta)) continue; }
    break;
  }
  await apoiaMaes();
  await aplica();
  return forjas;
}
// bombatom:inicio
// Bombatom volta a cada 10 hordas e não acumula: fica guardado para o aperto. Na última horda antes de voltar (v.sobra) a carga se perderia, então vale gastar no melhor momento. v = { total, faltam, sobra, zumbis: [{ resto, chefe, forte, vida }] }
function horaDoTom(v) {
  const perto = f => v.zumbis.filter(z => z.resto <= v.total * f), chefe = v.zumbis.find(z => z.chefe);
  if (!v.sobra) return perto(.15).length >= 4 ? 'muitos bichos na porta da saída' : chefe && chefe.resto <= v.total * .2 ? 'o chefão está chegando na saída' : null;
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
  if (v.vidas <= (v.cheia > 20 ? v.cheia * .75 : (v.cheia || 20) - 5) && tem('vitamina')) return 'vitamina'; // no Difícil cheio são 10, não 20
  if (perto(.45).some(z => z.chefe || z.forte) && tem('quarentena')) return 'quarentena';
  if (grave(.4) && tem('turbo')) return 'turbo';
  if (grave(.25) && tem('gelo')) return 'gelo';
  if (grave(.18) && tem('bomba')) return 'bomba';
  if (grave(.15) && tem('tom')) return 'tom'; // só volta a cada 10 hordas: vai depois dos outros
  // último recurso: nada ativo e os bichos quase saindo
  if (grave(.15) && tem('magia') && !v.boosters.some(b => b.ativo > 0)) return 'magia';
  return null;
}
// com o labirinto do jogador travado: mais fusão e mais gelo foi o que mais longe chegou no simulador
const PLANO_ESTRUTURA = { ...PLANO, fortes: 3, teto: 90, ordem: ['ice', 'cannon', 'sniper', 'gun', 'cannon', 'sniper', 'ice', 'push'] };
// caminhos (da horda 101 em diante): primeiro todo mundo no grau de baixo, depois os graus altos nas que mais trabalharam
const { CAM } = globalThis;
const CAMINHO_DE = { arrow: ['caca', 'fogo'], gun: ['febril', 'furadeira'], ice: ['estilhaco', 'geleira'], cannon: ['terremoto', 'fogos', 'tita'], sniper: ['carrasco', 'prisma'], push: ['navalha', 'trovoada'], support: ['quartel', 'santuario', 'tesouro'], mage: ['praga', 'vampiro', 'hipnose'] };
async function sobeCaminhos(J, max = 400) {
  let n = 0; const feitos = new Set();
  while (n < max) {
    const teto = CAM.grauMax(J.G.wave), l = J.G.towers.filter(t => !t.mae && t.lvl >= J.TOWERS[t.type].up.filter(u => !u.onda).length && (t.grau || 0) < teto && !feitos.has(t.id)).map(t => {
      const op = CAMINHO_DE[t.type], conta = c => J.G.towers.filter(v => v.cam === c).length, cam = t.cam || op.reduce((a, b) => conta(b) < conta(a) ? b : a);
      return { t, cam, preco: CAM.precoGrau(cam, (t.grau || 0) + 1, J.G.mesada) };
    }).filter(x => x.preco <= J.G.money).sort((a, b) => (a.t.grau || 0) - (b.t.grau || 0) || (b.t.type === 'support') - (a.t.type === 'support') || b.t.dano - a.t.dano);
    if (!l.length) return n;
    const { t, cam } = l[0]; if ((await J.act({ type: 'caminho', id: t.id, cam: t.cam ? null : cam })).ok) n++; else feitos.add(t.id);
  }
  return n;
}
export { horaDoTom, gasta, PLANO, PLANO_ESTRUTURA, socorro, sobeCaminhos };

