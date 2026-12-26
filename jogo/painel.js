// Barra lateral e boosters: carta da torre, horda atual e as duas seguintes, quadro das famílias com as evoluções.
// Só mostra o que a simulação manda; os botões da carta chamam as mesmas ações de sempre.
const FAMILIAS = ['arrow', 'gun', 'ice', 'cannon', 'sniper', 'push', 'support', 'mage'], NOTA = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const no = (tag, html = '', classe = '') => { const n = document.createElement(tag); n.innerHTML = html; n.className = classe; return n; };

const fim = tipo => ESTAGIOS[tipo].length;
export function criaPainel({ el, act, C, COR, BORDA, fotoT, fotoB, estatua, modeloBicho, num, curto, emPe, caixinha, fixo, podeMexer, joga, aviso, pega, sel, seleciona, trocar, escolhe }) {
  let ficha = null, naCarta = null, kCarta = '', kHordas = '', kBoost = '', aberta = '', fecha = 0;
  const cor = (tipo, lvl) => BORDA[lvl] || COR[tipo], nivelMax = tipo => Math.max(0, ...pega().towers.filter(t => t.type === tipo).map(t => t.lvl));
  // números da torre num estágio, sem fusão: é a mesma soma que a simulação faz
  const tabela = (tipo, lvl) => { const d = TOWERS[tipo], s = { dmg: d.dmg, rate: d.rate, range: d.range, aoe: d.aoe, slow: d.slow, empurra: d.empurra || 0, alvos: 1, fura: 0, quente: 0, cristal: d.cristal || 0, vel: d.vel || 0, perf: d.perf || 0, ouro: d.ouro || 0, alc: d.alc || 0, suga: d.suga || 0, fraco: d.fraco || 0, maldDura: 0, maldCd: 0, maldDef: 0 }; for (const { cost, xp, ...u } of d.up.slice(0, lvl)) Object.assign(s, u); const a = pega()?.ajuste?.[tipo]; if (a) { s.dmg *= a.dmg; s.range *= a.range; } s.range = Math.min(s.range, pega()?.mapa?.teto || Infinity); return s; };
  const casas = v => NOTA(v / 40) + (v > 40 ? ' casas' : ' casa');
  const pct = v => '+' + Math.round(v * 100) + '%', cristal = v => (v * 100).toFixed(2).replace('.', ',') + '%', forcaM = n => Math.round((1.05 ** n - 1) * 100);
  const atributos = (n, d, tipo) => tipo === 'support' ? [['Rapidez', pct(n.vel)], ['Fura casca', Math.round(n.perf * 100) + '%'], ['Dinheiro', pct(n.ouro)], ['Alcance', pct(n.alc)], ...(d ? [['Apoia', d.cobre + ' torres'], ['Rendeu', '$' + GRANA(d.ganhou)]] : [])]
    : [n.empurra && !n.mae ? ['Empurra', casas(n.empurra)] : ['Força', num(n.dmg)], ['Alcance', NOTA(n.range / 40) + ' casas · área ' + areaCasas(n.range)], ['Tiros/s', NOTA((1 + (d && d.apoio ? d.apoio.vel : 0)) / n.rate)], ...(d ? [['Dano total', curto(d.dano)], ['Abates', num(d.kills)], ['Venda', '$' + GRANA(d.venda)]] : [])];
  const maestria = d => `Maestria ${d.maestria}: ` + (d.type === 'support' && !d.mae ? `apoio +${forcaM(d.maestria)}%` : `força +${forcaM(d.maestria)}%, fura ${Math.round(d.perfura * 100)}%`);
  // torre mãe: o botão pede um segundo toque, porque as outras torres somem
  let armada = null, armadaEm = 0; const armou = id => armada === id && performance.now() - armadaEm < 6000;
  const textoMae = d => armou(d.id) ? `Confirmar: somem ${d.mae_leva} torres` : '👑 Criar torre mãe', faltaMae = d => d.mae_falta && d.mae_falta.length ? '👑 Torre mãe: falta a até 2 casas: ' + d.mae_falta.map(f => TOWERS[f].nome).join(', ') : '', prontaMae = d => !!(d.mae_falta && !d.mae_falta.length);
  const criaMae = id => { if (!armou(id)) { armada = id; armadaEm = performance.now(); return; } armada = null; joga({ type: 'mae', id }).then(r => { if (r.ok) seleciona(null); }); };
  const fatia = v => (v * 100).toFixed(2).replace(/0$/, '').replace('.', ',') + '%';
  const efeitos = (t, d) => d && d.mae ? [`acerta ${t.alvos} alvos`, 'fura casca e escudo', t.slow && `lentidão ${Math.round((1 - t.slow) * 100)}%`, t.aoe && `explosão de ${casas(t.aoe)}`, t.suga && `suga ${fatia(t.suga)} da vida por segundo`, t.maldDura && `Maldição de ${NOTA(t.maldDura)} s`, t.cristal && 'cristal', t.empurra && 'empurra', `absorveu ${d.fundidas}`].filter(Boolean) : [t.vel && (d ? '' : `alcance das vizinhas ${pct(t.alc)}`), t.vel && `apoia num raio de ${casas(t.range)}`, t.cristal && `cristal: ${cristal(t.cristal)} da vida por segundo, soma`, d && d.apoio && `apoiada: ${pct(d.apoio.vel)} rapidez`, t.empurra && `empurra ${casas(t.empurra)} para trás`, t.suga && `suga ${fatia(t.suga)} da vida por segundo`, t.fraco && `sugado leva +${Math.round(t.fraco * 100)}% de todas as torres`, t.maldDura && `Maldição de ${NOTA(t.maldDura)} s a cada ${t.maldCd} s: quem o aliado toca perde ${Math.round((t.maldDef || 0) * 100)}% da defesa`, t.fura && 'fura casca e escudo', (t.plasma || d && d.type === 'sniper' && d.lvl === 7) && 'bola de plasma queima o chão', (d && d.type === 'cannon' || !d && t.aoe && t.slow >= 1 && !t.empurra) && 'estilhaços ferem em volta', t.alvos > 1 && `acerta ${t.alvos} alvos`, t.slow && `lentidão ${Math.round((1 - t.slow) * 100)}%`, t.aoe && `explosão de ${casas(t.aoe)}`, t.quente && 'age até em quem tem febre', t.mata && 'flecha mata-dragão a cada 5 tiros', t.leque && 'rajada em leque a cada 8 s', t.congela && 'onda que congela em cubo, cristal em dobro', t.sol && 'deixa o chão em brasa', t.tornado && 'solta um tornado', t.brado && 'chamado: mais força, alcance e dinheiro', t.maldAlvos > 1 && `amaldiçoa ${t.maldAlvos} de uma vez`, d && d.fundidas && `absorveu ${d.fundidas} torre${d.fundidas > 1 ? 's' : ''}`].filter(Boolean);
  function ganhos(tipo, l) {
    const a = tabela(tipo, l - 1), b = tabela(tipo, l), f = []; if (tipo === 'support') return `rapidez ${pct(b.vel)}, fura ${Math.round(b.perf * 100)}% da casca, alcance ${pct(b.alc)}, dinheiro ${pct(b.ouro)}${b.brado ? ', e de tempos em tempos um chamado: mais força, alcance e dinheiro' : ''}`; if (b.dmg > a.dmg) f.push(`força ${num(a.dmg)} → ${num(b.dmg)}`); if (b.rate < a.rate) f.push('mais rápida'); if (b.range > a.range) f.push('mais alcance'); if (b.alvos > a.alvos) f.push(`${b.alvos} alvos`);
    if (b.empurra > a.empurra) f.push(`empurra ${casas(b.empurra)}`); if (b.fura && !a.fura) f.push('fura casca e escudo'); if (b.aoe > a.aoe) f.push('explosão maior'); if (b.slow < a.slow) f.push(`lentidão ${Math.round((1 - b.slow) * 100)}%`); if (b.quente && !a.quente) f.push('age na febre'); if (b.suga > a.suga) f.push(`suga ${fatia(b.suga)} da vida/s`, `sugado leva +${Math.round(b.fraco * 100)}%`); if (b.maldDura && !a.maldDura) f.push(`Maldição: um comum vira aliado por ${NOTA(b.maldDura)} s e tira ${Math.round(b.maldDef * 100)}% da defesa de quem toca`); else if (b.maldDura > a.maldDura) f.push(`Maldição de ${NOTA(b.maldDura)} s a cada ${b.maldCd} s, defesa -${Math.round(b.maldDef * 100)}%`); if (b.plasma) f.push('deixa bola de plasma que queima quem passa'); if (b.cristal > a.cristal) f.push(`cristal ${cristal(b.cristal)}`); if (b.mata) f.push('a cada 5 tiros cai uma flecha mata-dragão no mais forte'); if (b.leque) f.push('rajada em leque a cada 8 s'); if (b.congela) f.push('a cada 12 s uma onda prende os comuns num cubo de gelo'); if (b.sol) f.push('o tiro deixa o chão em brasa'); if (b.tornado) f.push('solta um tornado que arrasta para trás'); if (b.maldAlvos > 1) f.push('amaldiçoa 2 de uma vez'); return f.join(', ');
  }

  // ---------- o essencial da torre: poder de agora e o que ela vira ----------
  const porSeg = (dmg, n, d) => dmg / n.rate * (n.alvos || 1) * (1 + (d && d.apoio ? d.apoio.vel : 0));
  function poder(tipo, lvl, d) {
    const st = tabela(tipo, lvl), n = d || st, mae = !!(d && d.mae), prox = !mae && lvl < fim(tipo) - 1 ? tabela(tipo, lvl + 1) : null, agora = porSeg(n.dmg, n, d); let mais = '';
    if (tipo === 'support' && !mae) { if (prox) mais = `rapidez ${pct(prox.vel)}`; } else if (tipo === 'push' && !mae) { if (prox) mais = `empurra ${casas(prox.empurra)}`; }
    // o que ela absorveu soma no dano; maestria e caminho multiplicam o total, então valem também para o estágio que vem
    else if (prox) { const fus = d && d.absorvido || 0, vezes = d ? d.dmg / (st.dmg + fus * st.rate) : 1, g = porSeg((prox.dmg + fus * prox.rate) * vezes, d && d.cam && d.alvos !== st.alvos ? { ...prox, alvos: d.alvos } : prox, d) - agora; mais = g >= .05 ? `+${num(g)} de dano (+${Math.round(100 * g / Math.max(1, agora))}%)` : ganhos(tipo, lvl + 1).split(', ')[0]; }
    const [rotulo, valor] = tipo === 'support' && !mae ? ['APOIO ÀS VIZINHAS', 'rapidez ' + pct(n.vel)] : tipo === 'push' && !mae ? ['EMPURRÃO', casas(n.empurra)] : ['DANO POR SEGUNDO', num(agora)];
    return { rotulo, valor, vira: prox ? '▲ vira ' + ESTAGIOS[tipo][lvl + 1] : '★ NO MÁXIMO ★', mais };
  }
  // a caixa é refeita a cada abate: o atraso pelo relógio faz o balanço seguir de onde estava
  const boia = meia => `style="animation-delay:-${Math.round(performance.now() + meia) % 3600}ms"`;
  const palco = (tipo, lvl, d) => `<div class="palco">${d ? `<div class="casa" ${boia(0)}><small>CASA</small>${casa(d)}</div>` : ''}<div class="nivel${d && d.mae || lvl >= fim(tipo) - 1 ? ' max' : ''}" ${boia(1800)}><small>NÍVEL</small>${d && d.mae ? 'MÃE' : lvl + 1}</div></div>`;
  const resumo = '<div class="rot"></div><div class="dps"></div><div class="vira"></div><div class="mais"></div>';
  const poeResumo = (q, tipo, lvl, d) => { const p = poder(tipo, lvl, d); for (const [k, v] of [['rot', p.rotulo], ['dps', p.valor], ['vira', p.vira], ['mais', p.mais]]) { const n = q.querySelector('.' + k); if (n.textContent !== v) n.textContent = v; } q.querySelector('.rot').dataset.c = { 'DANO POR SEGUNDO': 'DANO/S', 'APOIO ÀS VIZINHAS': 'APOIO' }[p.rotulo] || p.rotulo; q.querySelector('.vira').classList.toggle('max', !p.mais); };
  const poeEstatua = (q, tipo, lvl, d) => { const onde = q.querySelector('.palco'); if (!estatua.poe(onde, tipo, lvl, d && d.mae, d ? d.id : null)) onde.append(fotoT(tipo, lvl, 320)); };

  // ---------- carta ----------
  // a carta acompanha a torre em que se mexe; o que a pessoa clica fica até Esc, ✕ ou um minuto sem mouse
  const VERBO = { colocou: 'colocando', evoluiu: 'evoluindo', especializou: 'equipando', fundiu: 'fundindo', trocou: 'mudando', criou: 'coroando' }; let pendente = null, cartaz = null, clique = '', cliqueEm = 0, mouseEm = 0, acaoEm = -1e9, vitrineEm = 0;
  for (const ev of ['mousemove', 'pointerdown']) document.addEventListener(ev, () => { mouseEm = performance.now(); });
  function acao(m) { const a = m.match(/^(colocou|evoluiu|especializou|fundiu|trocou|criou) .*?#(\d+)/); if (!a) return; acaoEm = performance.now(); if (!(a[1] === 'colocou' && pendente && pendente.v !== 'colocou')) pendente = { v: a[1], id: +a[2] }; }
  const VITRINE = FAMILIAS.flatMap(k => ESTAGIOS[k].map((_, l) => [k, l])); let vitrine = false;
  function escolhida() {
    const S = pega(), acha = id => S.towers.find(t => t.id === id), agora = performance.now(), c = sel() || (ficha ? ficha.tipo + ficha.lvl : ''); let d;
    if (c !== clique) { clique = c; cliqueEm = agora; } if (c && agora - Math.max(cliqueEm, mouseEm) > 60000) { seleciona(null); ficha = null; clique = ''; }
    if (pendente && !acha(pendente.id)) pendente = null; if (pendente && (!cartaz || agora - cartaz.desde > (cartaz.v === 'colocou' ? 1200 : 2500))) { cartaz = { ...pendente, desde: agora }; pendente = null; }
    if (sel() && (d = acha(sel()))) return { d, tipo: d.type, lvl: d.lvl, titulo: 'escolhida', clicada: 1 }; if (ficha) return { ...ficha, titulo: 'ficha' };
    if (cartaz && agora - acaoEm < (S.phase === 'running' ? 4000 : 7000) && (d = acha(cartaz.id))) { vitrineEm = 0; return { d, tipo: d.type, lvl: d.lvl, titulo: (S.humano ? 'você ' : 'Claude ') + VERBO[cartaz.v], anel: 1 }; }
    // ninguém mexendo: a carta vira vitrine e passa estágio por estágio, família por família
    if (!vitrineEm) vitrineEm = agora; const [tipo, lvl] = VITRINE[Math.floor((agora - vitrineEm) / 3500) % VITRINE.length]; return { tipo, lvl, titulo: 'conheça as torres', vitrine: 1 };
  }
  const motivoFusao = t => t.mae ? 'torre mãe não funde' : t.type === 'support' ? 'suporte não funde' : t.vizinhas_iguais ? '' : t.fundidas >= 24 ? 'já no limite de 24' : t.vizinhas_total ? 'passaria de 24' : 'nenhuma igual encostada';
  const casa = t => String.fromCharCode(64 + t.col) + t.row; // coordenada gravada no muro
  // sem experiência, o botão de evoluir vira treino pago: $20 por ponto que falta, só até o próximo estágio
  // a torre mãe só mostra a subida que o motor oferece: nas outras, o 8º estágio não mudaria nada
  const parada = d => !!(d && d.mae && d.next_upgrade_cost == null && !d.trava), subida = (d, tipo, lvl) => parada(d) ? undefined : TOWERS[tipo].up[lvl];
  const trancada = up => !!(up && up.onda > pega().wave), treino = (t, up) => up && !trancada(up) && !t.mae && !t.liberar && t.xp < up.xp ? Math.ceil(up.xp - t.xp) * 20 : 0, sobe = id => { const t = pega().towers.find(t => t.id === id); if (t) joga(t.liberar ? { type: 'libera', tower: t.type, evo: true } : { type: treino(t, TOWERS[t.type].up[t.lvl]) ? 'treina' : 'upgrade', id }); };
  const motivoSobe = (t, up) => !up ? 'estágio máximo' : trancada(up) ? 'libera na horda ' + up.onda : t.liberar ? (pega().money < t.liberar ? 'falta dinheiro' : '') : t.xp < up.xp ? 'falta XP' : pega().money < up.cost ? 'falta dinheiro' : '';
  function carta() {
    const S = pega(), e = escolhida(), { d, tipo, lvl } = e; vitrine = !!e.vitrine; if (caixinha()) return caixa(e); const mexe = !!e.clicada && podeMexer(); naCarta = e.anel ? { id: d.id, desde: cartaz.desde } : null; const q = el('carta'), up = subida(d, tipo, lvl), n = d || tabela(tipo, lvl), k = [d && d.id, d && d.col, d && d.row, tipo, lvl, e.titulo, d && d.spec, d && d.fundidas, mexe, d && d.suga && S.almas[0], d && [d.mae, d.maestria, d.apoio && d.apoio.vel, prontaMae(d), TELACAM.chave(d, S), d.dupla]].join();
    if (k !== kCarta) {
      kCarta = k; kHordas = ''; el('lado').classList.toggle('escolheu', !!e.clicada); q.style.setProperty('--f', COR[tipo]); q.style.setProperty('--b', cor(tipo, lvl)); const a = d && d.spec && ANTIDOTOS[d.spec], fx = [...efeitos(n, d)]; if (n.quente == null && tabela(tipo, lvl).quente) fx.push('age até em quem tem febre');
      const mae = d && d.mae, tiros = d && (tipo !== 'support' || d.mae) ? `alcance ${NOTA(d.range / 40)} casas (área ${areaCasas(d.range)}) · ${NOTA((1 + (d.apoio ? d.apoio.vel : 0)) / d.rate)} tiros/s${d.suga ? `<br>suga ${fatia(d.suga)} da vida/s, sugado leva +${Math.round(d.fraco * 100)}% · ♥ em ${S.almas[1] - S.almas[0]} alma${S.almas[1] - S.almas[0] === 1 ? '' : 's'}` : ''}` : fx[0] || '';
      q.innerHTML = `<div class="miolo">${palco(tipo, lvl, d)}<div class="tipo">${TOWERS[tipo].nome} · ${e.titulo}${d && d.dupla ? ' · ⚡' + d.dupla : ''}</div><div class="nome">${mae ? 'Torre Mãe' : ESTAGIOS[tipo][lvl]}</div>${resumo}
       ${mexe ? `<div class="fx">${a ? `<b style="color:${a.cor}">Antídoto ${a.nome}</b> contra ${a.alvo}` : tiros}</div>` : ''}${d ? '<div class="xp"><i></i><span></span></div>' : ''}${e.clicada && !mexe ? `<div class="row">${ASSUMIR}</div>` : ''}
       ${mexe ? `<div class="row"><button id="up">⬆ Evoluir</button><button id="fu"></button><button id="vd">Vender</button><button id="fx" aria-label="fechar">✕</button></div><div class="row"><button id="tr">⇄ Trocar de lugar</button>${prontaMae(d) ? '<button id="mae"></button>' : ''}</div>${TELACAM.bloco(d, S)}<div class="pq"></div>${lvl >= ANTIDOTO_NIVEL && !a && tipo !== 'support' ? `<div class="row">${Object.entries(ANTIDOTOS).filter(([, x]) => x.torre === tipo).map(([id, x]) => `<button data-s="${id}" title="${x.faz}" style="border:2px solid ${x.cor}">${x.nome} $${GRANA(ANTIDOTO_CUSTO, 1)}</button>`).join('')}</div>` : ''}` : ''}</div>`;
      poeEstatua(q, tipo, lvl, d); if (el('assumir')) assume();
      q.onclick = () => { cliqueEm = performance.now(); }; if (mexe) { const id = d.id; el('tr').onclick = () => trocar(id); if (el('mae')) el('mae').onclick = () => criaMae(id); el('up').onclick = () => sobe(id); el('fu').onclick = () => joga({ type: 'merge', id }); el('vd').onclick = () => { joga({ type: 'sell', id }); seleciona(null); }; el('fx').onclick = () => seleciona(null); q.querySelectorAll('[data-s]').forEach(b => b.onclick = () => joga({ type: 'spec', id, spec: b.dataset.s })); }
    }
    poeResumo(q, tipo, lvl, d); if (mexe) el('vd').textContent = 'Vender\n$' + GRANA(d.venda);
    const x = q.querySelector('.xp'); if (x) { const tem = d ? d.xp : 0, pronta = !!(d && up && tem >= up.xp); x.classList.toggle('pronta', pronta); x.firstChild.style.width = (!up ? 100 : Math.min(100, 100 * tem / up.xp)) + '%'; x.lastChild.textContent = !up ? (d ? maestria(d) : 'ESTÁGIO MÁXIMO') : trancada(up) ? `próximo estágio libera na horda ${up.onda}` : d && d.liberar ? `as evoluções altas se compram uma vez: $${GRANA(d.liberar, 1)}` : pronta ? `pronta para evoluir: $${GRANA(up.cost, 1)}` : d ? `XP ${num(tem)} de ${num(up.xp)} · sobe por $${GRANA(up.cost, 1)}` : `próximo: ${num(up.xp)} XP e $${GRANA(up.cost, 1)}`; }
    if (mexe) { const a = motivoSobe(d, up), b = motivoFusao(d), pq = [a && !parada(d) && 'Evoluir: ' + a + (treino(d, up) ? ', o treino completa' : ''), b && 'Fundir: ' + b, faltaMae(d)].filter(Boolean).join(' · '); const tr = treino(d, up); el('up').style.display = parada(d) ? 'none' : ''; el('up').disabled = tr ? S.money < tr : !!a; const u2 = tr ? '🎓 Treinar\n$' + GRANA(tr, 1) : d.liberar ? '🔓 Comprar\n$' + GRANA(d.liberar, 1) : '⬆ Evoluir' + (up ? '\n$' + GRANA(up.cost, 1) : ''); if (el('up').textContent !== u2) el('up').textContent = u2; el('fu').disabled = !!b; el('fu').textContent = 'Fundir ' + d.vizinhas_iguais; if (el('mae')) { el('mae').textContent = textoMae(d); el('mae').className = armou(d.id) ? 'arma' : ''; } const q2 = q.querySelector('.pq'); if (q2.textContent !== pq) q2.textContent = pq; }
  }
  // tela em pé: a torre escolhida abre uma caixa por cima do mapa, com números, o que vem no próximo estágio e as ações
  let kCaixa = '';
  // no celular a ficha abre baixa, para o tabuleiro e o alcance continuarem à vista; um toque abre inteira
  let inteira = null; const dobrada = id => inteira === id ? '' : ' compacta';
  const curta = t => `nível ${t.mae ? 'MÃE' : t.lvl + 1} · ${casa(t)}${t.dupla ? ' · ⚡' + t.dupla : ''}${t.type === 'support' && !t.mae ? '' : ` · alcance ${NOTA(t.range / 40)}`}`;
  const VER = '<button id="ver"></button>';
  function dobra(q, id) {
    const v = q.querySelector('#ver'), poe = () => { v.textContent = q.classList.contains('compacta') ? '▲ tudo' : '▼ menos'; };
    const troca = () => { inteira = q.classList.contains('compacta') ? id : null; q.classList.toggle('compacta', inteira !== id); q.scrollTop = 0; poe(); };
    poe(); v.onclick = troca; q.onclick = e => { if (!e.target.closest('button') && (q.classList.contains('compacta') || e.target.closest('.palco'))) troca(); };
  }
  // com o automático jogando a ficha é só de leitura: monta uma vez e troca só os números, para o toque não se perder no meio da horda
  const numeros = (t, up) => { const n = (r, v) => `<div><small>${r}</small>${v}</div>`; return (t.type === 'support' && !t.mae ? n('APOIA', t.cobre + ' torres') + n('RENDEU', '$' + GRANA(t.ganhou)) : n('ALCANCE', NOTA(t.range / 40) + ' casas') + n('ABATES', num(t.kills))) + n('XP', !up || t.mae ? num(t.xp) : trancada(up) ? 'horda ' + up.onda : t.xp >= up.xp ? '<em>pronta para evoluir</em>' : num(t.xp) + ' / ' + num(up.xp)); };
  const conta = (t, up) => { const S = pega(); return [t.dupla && `⚡ faz a dupla ${t.dupla}`, !up && maestria(t), t.fundidas && `já absorveu ${t.fundidas}`, t.apoio && `apoiada: rapidez ${pct(t.apoio.vel)}`, t.suga && `suga ${fatia(t.suga)} da vida/s e o sugado leva +${Math.round(t.fraco * 100)}% de todas as torres`, t.suga && `próximo coração: ${S.almas[0]} de ${S.almas[1]} almas`, t.maldDura && `Maldição a cada ${t.maldCd} s`].filter(Boolean).join(' · '); };
  const ASSUMIR = '<button id="assumir">🎮 Assumir o controle</button>', assume = () => { el('assumir').onclick = () => joga({ type: 'mao', on: true }); };
  function soLe(q, t) {
    const up = subida(t, t.type, t.lvl), k = 'ler' + [t.id, t.lvl, t.mae, t.spec].join();
    if (k !== kCaixa) {
      kCaixa = k; q.style.setProperty('--b', cor(t.type, t.lvl)); q.style.setProperty('--f', COR[t.type]);
      q.innerHTML = `<button id="fx" title="fechar" aria-label="fechar">✕</button>${VER}${palco(t.type, t.lvl, t)}<div class="nome">${t.mae ? 'Torre Mãe' : ESTAGIOS[t.type][t.lvl]}</div><div class="ci"></div>${resumo}<div class="nums"></div><div class="xpb"><i></i></div><p></p><div class="bts um">${ASSUMIR}</div>`;
      q.className = 'on ler' + dobrada(t.id); dobra(q, t.id); poeEstatua(q, t.type, t.lvl, t); el('fx').onclick = () => seleciona(null); assume();
    }
    // o robô muda torre de lugar: a casa e o lado da ficha acompanham sem refazer os botões
    q.classList.add('on', 'ler'); q.classList.toggle('baixo', t.col < 11); const onde = q.querySelector('.casa'); if (onde && onde.lastChild.textContent !== casa(t)) onde.lastChild.textContent = casa(t);
    const ci = q.querySelector('.ci'), c = curta(t); if (ci.textContent !== c) ci.textContent = c; poeResumo(q, t.type, t.lvl, t); const nums = q.querySelector('.nums'), h = numeros(t, up); if (nums.dataset.h !== h) nums.innerHTML = nums.dataset.h = h;
    q.querySelector('.xpb i').style.width = (up ? Math.min(100, 100 * t.xp / up.xp) : 100) + '%'; const p = q.querySelector('p'), txt = conta(t, up); p.textContent = txt; p.hidden = !txt;
  }
  function caixa(e) {
    const S = pega(), q = el('sel'), t = e.clicada ? e.d : null; naCarta = e.anel ? { id: e.d.id, desde: cartaz.desde } : null; if (!t) { if (kCaixa) { kCaixa = ''; inteira = null; q.textContent = ''; q.className = ''; } return; }
    if (!S.humano) { soLe(q, t); return; }
    const up = subida(t, t.type, t.lvl), a = motivoSobe(t, up), b = motivoFusao(t), tr = treino(t, up), k = JSON.stringify([t.id, t.col, t.row, S.money >= tr, t.liberar, t.lvl, t.kills, t.dano, t.xp, t.fundidas, t.vizinhas_iguais, t.spec, a, b, t.maestria, t.mae_falta, t.mae_leva, armou(t.id), t.apoio, t.cobre, t.ganhou, t.dupla, TELACAM.chave(t, S), t.suga && S.almas[0]]); if (k === kCaixa) return; kCaixa = k;
    q.className = 'on' + (t.col < 11 ? ' baixo' : '') + dobrada(t.id); q.style.setProperty('--b', cor(t.type, t.lvl)); q.style.setProperty('--f', COR[t.type]);
    q.innerHTML = `<button id="fx" title="fechar" aria-label="fechar">✕</button>${VER}${palco(t.type, t.lvl, t)}<div class="nome">${t.mae ? 'Torre Mãe' : ESTAGIOS[t.type][t.lvl]}</div><div class="ci">${curta(t)}</div>${resumo}${TELACAM.bloco(t, S)}
     <div class="nums">${numeros(t, up)}</div>
     <div class="xpb"><i style="width:${up ? Math.min(100, 100 * t.xp / up.xp) : 100}%"></i></div>${t.fundidas || !up || t.apoio || t.suga || t.dupla ? `<p>${conta(t, up)}</p>` : ''}
     <div class="bts"><button id="up" ${parada(t) ? 'style="display:none"' : ''} ${(tr ? S.money < tr : a) ? 'disabled' : ''}>${tr ? `🎓 Treinar $${GRANA(tr, 1)}<small>completa o XP para evoluir</small>` : t.liberar ? `🔓 Comprar $${GRANA(t.liberar, 1)}<small>${a || 'evoluções altas da família'}</small>` : `⬆ Evoluir${up ? ' $' + GRANA(up.cost, 1) : ''}${a ? `<small>${a}</small>` : ''}`}</button><button id="fu" ${b ? 'disabled' : ''}>Fundir ${t.vizinhas_iguais}<small>${b || 'cabem nesta torre'}</small></button><button id="tr"><i>⇄ </i>Trocar<small>de lugar</small></button><button id="vd">Vender<small class="pr">+$${GRANA(t.venda)}</small></button></div>
     <div class="bts um">${prontaMae(t) ? `<button id="mae" class="${armou(t.id) ? 'arma' : ''}">${textoMae(t)}</button>` : ''}</div>${faltaMae(t) ? `<p class="falta">${faltaMae(t)}</p>` : ''}
     <div class="bts anti">${Object.entries(ANTIDOTOS).filter(([, x]) => x.torre === t.type).map(([id, x]) => `<button data-s="${id}" style="border:4px solid ${x.cor}" ${t.lvl < ANTIDOTO_NIVEL || t.spec === id || t.lvl >= x.passiva ? 'disabled' : ''}>${t.spec === id || t.lvl >= x.passiva ? '✔ ' : ''}${x.nome}${t.lvl >= x.passiva ? ': passiva ativa' : t.spec === id ? '' : ' $' + ANTIDOTO_CUSTO}<small>${t.lvl < ANTIDOTO_NIVEL ? 'só a partir do estágio ' + (ANTIDOTO_NIVEL + 1) : x.faz}</small></button>`).join('')}</div>`;
    dobra(q, t.id); poeEstatua(q, t.type, t.lvl, t); poeResumo(q, t.type, t.lvl, t); const id = t.id; el('fx').onclick = () => seleciona(null); el('tr').onclick = () => trocar(id); if (el('mae')) el('mae').onclick = () => criaMae(id); el('up').onclick = () => sobe(id); el('fu').onclick = () => joga({ type: 'merge', id }); el('vd').onclick = () => { joga({ type: 'sell', id }); seleciona(null); }; q.querySelectorAll('[data-s]').forEach(x => x.onclick = () => joga({ type: 'spec', id, spec: x.dataset.s }));
  }

  // ---------- placar das hordas: a atual com o poder de cada bicho, as duas seguintes resumidas ----------
  function hordas() {
    if (window.CARD && window.CARD(pega())) { kHordas = ''; return; }
    const S = pega(), lista = [S.proxima, ...(S.seguintes || [])], k = JSON.stringify([lista.map(p => [p.horda, p.vida_cada, p.vida_chefe]), S.phase]); if (k === kHordas) return; kHordas = k; const q = el('hordas'); q.textContent = '';
    lista.forEach((p, i) => {
      const h = no('div', '', 'hz ' + (i ? 'dep' : 'ja')), vem = p.bichos.filter(b => b.qtd).reverse(), ic = no('span', '', 'ic'); h.style.setProperty('--l', LOTES[p.lote - 1][2]); h.title = p.lote_nome + '\n' + vem.map(b => b.nome + ': ' + b.poder).join('\n');
      const l = no('div', `<b>${p.chefao ? '👑' : ''}${p.horda}</b>${i ? '' : `<em>${S.phase === 'running' ? 'AGORA' : 'A SEGUIR'}</em><span class="nm">${p.lote_nome}</span>`}`, 'l1'); for (const b of vem) ic.append(fotoB(b.lote ?? p.lote - 1, b.i, b.especie));
      l.append(ic); l.insertAdjacentHTML('beforeend', `<span class="q">${p.micro}× ♥${curto(p.vida_cada)}${p.vida_chefe ? ' 👑' + curto(p.vida_chefe) : ''}${p.sub ? ' ⭐' : ''}${p.voador ? ' 🕊' : ''}</span><span class="tat">⚔ ${p.tatica.replace(' do chefe', '')}</span><span class="ant">${p.antidotos.map(id => `<b style="background:${ANTIDOTOS[id].cor}">${p.antidotos.length > (emPe() && i ? 1 : 2) || emPe() && i && p.chefao ? ANTIDOTOS[id].letra : ANTIDOTOS[id].nome}</b>`).join('')}</span>`); h.append(l);
      if (!i) for (const b of vem) { const d = no('div', '', 'bx'); d.append(fotoB(b.lote ?? p.lote - 1, b.i, b.especie), no('div', `<b style="color:${b.i === 2 ? '#ffd43b' : modeloBicho(b.lote ?? p.lote - 1, b.i).cor}">${b.i === 2 ? '👑 ' : b.qtd + ' '}${b.nome}</b> <span>${b.curto}</span>`)); h.append(d); }
      if (!i && p.sub) h.append(no('div', '<div><b style="color:#ffd43b">⭐ Subchefe</b> <span>quem o derruba dá XP às torres vizinhas</span></div>', 'bx')); if (!i && p.anti) h.append(no('div', '<div><b style="color:#9fe8ff">❄ Antigelo e Purificador</b> <span>correm e não congelam; o Purificador limpa gelo e vento de quem está perto</span></div>', 'bx')); if (!i && p.sem_magia) h.append(no('div', `<div><b style="color:#b197fc">🛡 ${p.sem_magia} à prova de magia</b> <span>o Mago não os fere nem enfeitiça: use as outras torres</span></div>`, 'bx')); if (!i && p.voador) h.append(no('div', '<div><b style="color:#ffd43b">🕊 Voador</b> <span>derrube antes da saída e ganhe um booster</span></div>', 'bx'));
      q.append(h);
    });
    if (emPe()) { reveza(); return; }
    // deitado o cartão é baixo: um poder por vez, como na tela em pé. Mede com o mais comprido, para nenhum deles cortar
    const deit = deitado(); if (deit) { const p = [...q.querySelectorAll('.bx')], alt = p.map(e => e.offsetHeight), m = alt.indexOf(Math.max(...alt)); p.forEach((e, j) => { e.style.display = j === m ? 'flex' : 'none'; }); }
    // texto a mais encolhe até caber, nunca corta
    let z = 1.1; const poe = () => { for (const h of q.children) h.style.zoom = z; }; poe(); if (fixo()) while (z > .74 && q.scrollHeight > q.clientHeight + 1) { z -= .02; poe(); }
    if (deit) reveza();
  }
  // na tela em pé cabe um poder por vez: eles se revezam
  const deitado = () => document.documentElement.classList.contains('deitado');
  // horda nova começa pelo primeiro da lista, que é o chefão quando ele vem. Com uma tela por cima (abertura, título, começo) o tempo dele não conta
  let hordaDoPoder = 0, desde = 0;
  const reveza = () => { if (!emPe() && !deitado()) return; const p = [...el('hordas').querySelectorAll('.bx')], h = pega()?.wave; if (h !== hordaDoPoder || document.querySelector('#abre,#abertura,#comeco')) { hordaDoPoder = h; desde = Date.now(); } const i = Math.floor((Date.now() - desde) / 4000) % (p.length || 1); p.forEach((e, j) => { e.style.display = j === i ? 'flex' : 'none'; }); }; setInterval(reveza, 400);

  // ---------- famílias e evoluções ----------
  function abre(tipo) {
    if (caixinha()) return; clearTimeout(fecha); const q = el('evo'); q.classList.add('on'); if (aberta === tipo) return; aberta = tipo; q.innerHTML = `<b style="color:${COR[tipo]};font-size:20px">${TOWERS[tipo].nome}: os ${fim(tipo)} estágios</b><div class="fila" style="--n:${fim(tipo)}"></div>`;
    for (let l = 0; l < fim(tipo); l++) { const u = l && TOWERS[tipo].up[l - 1], c = no('div', `<b>${l + 1}. ${ESTAGIOS[tipo][l]}</b><i>$${GRANA(l ? u.cost : TOWERS[tipo].cost, 1)}${l ? ` + ${u.xp} XP` : ''}</i>${l ? ganhos(tipo, l) : tipo === 'support' ? `não atira: apoia quem está num raio de ${casas(tabela(tipo, 0).range)}. Rapidez ${pct(tabela(tipo, 0).vel)}, fura ${Math.round(tabela(tipo, 0).perf * 100)}% da casca, alcance ${pct(tabela(tipo, 0).alc)}, dinheiro ${pct(tabela(tipo, 0).ouro)}` : `força ${tabela(tipo, 0).dmg}, alcance ${NOTA(tabela(tipo, 0).range / 40)} casas${tipo === 'mage' ? `, suga ${fatia(tabela(tipo, 0).suga)} da vida/s, sugado leva +${Math.round(tabela(tipo, 0).fraco * 100)}%` : ''}`}`); c.style.setProperty('--b', cor(tipo, l)); c.prepend(fotoT(tipo, l)); c.onclick = () => { seleciona(null); ficha = { tipo, lvl: l }; }; q.lastChild.append(c); }
    for (const a of Object.values(ANTIDOTOS).filter(a => a.torre === tipo)) q.append(no('p', `<b style="background:${a.cor}">${a.letra} ${a.nome}</b> contra ${a.alvo}: ${a.faz}`));
  }
  const some = () => { clearTimeout(fecha); fecha = setTimeout(() => { el('evo').classList.remove('on'); }, 220); }; el('evo').onmouseenter = () => clearTimeout(fecha); el('evo').onmouseleave = some;
  // com a pessoa no controle o quadro vira loja: clicar escolhe a torre que o próximo clique no mapa coloca
  const aVenda = d => d.liberada && d.comprada === false; let naMira = null, desarma = 0; // naMira: a torre cujo botão está perguntando se é para comprar
  function pegaTorre(i) {
    const k = FAMILIAS[i], S = pega(), d = S.tower_defs[k]; seleciona(null); ficha = null;
    if (aVenda(d)) {
      clearTimeout(desarma);
      if (naMira === k && S.money >= d.libera) { naMira = null; joga({ type: 'libera', tower: k }).then(r => { if (r.ok) escolhe(k); }); }
      else { naMira = k; desarma = setTimeout(() => { naMira = null; familias(); }, 5000); }
      return familias();
    }
    naMira = null; escolhe(k); if (!d.liberada) aviso(`${TOWERS[k].nome} abre com ${d.xp_abre} de XP (você tem ${S.xp ? S.xp.tem : 0})`);
  }
  let escolhida_ = null;
  // em pé o botão é estreito: o nome comprido aperta na largura em vez de encolher inteiro
  const cabe = b => { const w = b.clientWidth - 2, pe = document.documentElement.classList.contains('pe'), q = b.querySelector('small'), poe = (n, x) => n.style.setProperty('--cabe', w > 9 ? Math.min(1, x) : 1);
    for (const n of b.querySelectorAll('span,b')) poe(n, (pe ? w - 10 : w) / n.offsetWidth);
    if (!pe) return; const n = b.querySelector('b'); if (b.classList.contains('avenda')) poe(n, (w - 32) / n.offsetWidth); else if (q.textContent) poe(q, 32 / q.offsetWidth); }, medeNomes = new ResizeObserver(l => l.forEach(e => cabe(e.target)));
  function familias(pick = escolhida_) {
    escolhida_ = pick; const S = pega(), q = el('tw'), total = Math.max(1, FAMILIAS.reduce((s, k) => s + S.por_tipo[k].dano, 0));
    if (!q.children.length) FAMILIAS.forEach((k, i) => { const b = no('button', '<b></b><span></span><small></small><kbd></kbd>', 'fam'); b.querySelector('kbd').textContent = 'QWERTYAS'[i]; b.prepend(fotoT(k, 0, 256)); b.onmouseenter = b.onfocus = () => abre(k); b.onmouseleave = b.onblur = some; b.onclick = () => { if (pega().humano) { pegaTorre(i); return; } escolhe(k); seleciona(null); ficha = ficha && ficha.tipo === k ? null : { tipo: k, lvl: nivelMax(k) }; }; q.append(b); medeNomes.observe(b); });
    FAMILIAS.forEach((k, i) => { const b = q.children[i], d = S.tower_defs[k], v = S.por_tipo[k], loja = S.humano || !fixo(), poe = (s, x) => { const n = b.querySelector(s); if (n.textContent !== x) { n.textContent = x; cabe(b); } }; const venda = !!S.humano && aVenda(d), pergunta = venda && naMira === k, preco = venda ? d.libera : d.cost; b.classList.toggle('trava', !d.liberada); b.classList.toggle('avenda', venda); b.classList.toggle('arma', pergunta); b.classList.toggle('cara', !!S.humano && d.liberada && S.money < preco); b.classList.toggle('on', S.humano ? pick === k && !venda : ficha ? ficha.tipo === k : !fixo() && pick === k); poe('b', !d.liberada ? d.xp_abre + ' XP' : S.humano ? d.pronta ? 'pronta ' + d.pronta : '$' + GRANA(preco, 1) : '×' + v.torres); poe('span', !pergunta ? TOWERS[k].nome : S.money < preco ? 'falta $' + GRANA(Math.ceil(preco - S.money), 1) : 'liberar?'); poe('small', venda || !d.liberada ? '' : S.humano ? (v.torres ? '×' + v.torres : '') : loja ? '$' + GRANA(d.cost, 1) : k === 'support' ? 'apoio' : Math.round(100 * v.dano / total) + '% dano'); });
  }

  // ---------- boosters: a espiral da borda mostra o tempo restante (ativo) ou quanto falta para a próxima carga ----------
  const ESPIRAL = Array.from({ length: 73 }, (_, i) => { const a = i / 36 * Math.PI * 2 - Math.PI / 2, r = 27.5 + i / 72 * 6; return (i ? 'L' : 'M') + (36 + Math.cos(a) * r).toFixed(2) + ' ' + (36 + Math.sin(a) * r).toFixed(2); }).join('');
  // a bomba de ouro do Bombatom, desenhada: o emoji preto sumia no botão escuro
  const BOMBA_OURO = `<img alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="tomOuro" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff6cf"/><stop offset=".28" stop-color="#ffd94a"/><stop offset=".68" stop-color="#e39a08"/><stop offset="1" stop-color="#7a4300"/></radialGradient></defs><path d="M40 18q5-11 13-7" fill="none" stroke="#f3e2b0" stroke-width="3.6" stroke-linecap="round"/><path class="faisca" d="M54 1l2.2 6.3 6.6 2.2-6.6 2.2L54 18l-2.2-6.3-6.6-2.2 6.6-2.2z" fill="#fff3bf" stroke="#ff922b" stroke-width="1.2"/><rect x="32" y="14" width="14" height="10" rx="3" transform="rotate(35 39 19)" fill="#b36b00" stroke="#4a2a00" stroke-width="1.6"/><circle cx="28" cy="38" r="22.5" fill="url(#tomOuro)" stroke="#4a2a00" stroke-width="2.6"/><path d="M12.5 33a16.5 16.5 0 0 1 9.5-10.5" fill="none" stroke="#fffbe8" stroke-width="3.6" stroke-linecap="round"/><path d="M18 31h20v6h-6.6v15h-6.8V37H18z" fill="#3a2000"/></svg>')}">`;
  function boosters(usa) {
    const S = pega(), q = el('boosters'), k = JSON.stringify([S.boosters.map(b => [b.cargas, b.ativo, b.gratis]), S.wave]); if (k === kBoost) return; kBoost = k; if (q.children.length !== S.boosters.length) q.textContent = ''; q.classList.toggle('muitos', S.boosters.length > 4);
    if (!q.children.length) S.boosters.forEach((b, i) => { const n = no('div', `<button title="tecla ${i + 1}" aria-label="${b.nome}"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="24"/><path class="trilho" d="${ESPIRAL}"/><path class="anel" pathLength="100" stroke-dasharray="100 200" d="${ESPIRAL}"/></svg><em>${{ gelo: '❄', turbo: '⚡', bomba: '💊', magia: '✨', tom: BOMBA_OURO, quarentena: '⛔', vitamina: '🍊' }[b.id]}</em><kbd></kbd></button><div><b>${b.nome}</b><span></span></div>`, 'bst'); n.style.setProperty('--c', { gelo: '#66e4ff', turbo: '#ffa94d', bomba: '#ff7b7b', magia: '#e599f7', tom: '#ffd43b', quarentena: '#b197fc', vitamina: '#94d82d' }[b.id]); n.querySelector('button').onclick = () => usa(i); q.append(n); });
    // Reorganizar tem 3 usos por partida; nos outros, carga só vem de duas formas: ao liberar o booster e a cada chefão vencido (hordas 5, 10, 15...), até 3
    S.boosters.forEach((b, i) => { const n = q.children[i], livre = S.wave >= b.unlock, ativo = b.ativo > 0, p = b.fixo ? Math.min(1, b.cargas / b.fixo) : b.por_horda && livre ? (b.cargas ? 1 : 1 - (b.volta - S.wave) / b.cada) : ativo ? b.ativo / b.dur : !livre ? (S.wave - 1) / (b.unlock - 1) : b.cargas >= 3 ? 1 : (S.wave - 1) % 5 / 5; n.classList.toggle('ativo', ativo); n.classList.toggle('gratis', !!b.gratis); n.classList.toggle('tem', livre && b.cargas > 0); n.querySelector('.anel').style.strokeDashoffset = 100 - 100 * p; n.querySelector('.anel').style.opacity = p > 0 ? 1 : 0; // no celular o nome não aparece: a bolinha trancada diz a horda em que libera
      const kbd = n.querySelector('kbd'), tranca = !livre && document.documentElement.classList.contains('movel'); n.classList.toggle('trancado', tranca); if (tranca) kbd.innerHTML = TELAGUIA.onda + b.unlock; else kbd.textContent = b.cargas; n.querySelector('div b').textContent = !fixo() ? b.nome : ativo ? Math.ceil(b.ativo) + ' s' : livre ? b.nome : 'horda ' + b.unlock; n.querySelector('span').textContent = b.gratis ? '1 é grátis' : b.fixo ? 'sem recarga' : ativo ? `ativo ${Math.ceil(b.ativo)} s` : !livre ? `libera na H${b.unlock}` : b.por_horda ? (b.cargas ? 'pronto' : `volta na H${b.volta}`) : b.cargas >= 3 ? 'cheio' : `+1 na H${Math.ceil(S.wave / 5) * 5}`; });
  }
  return { pinta(pick, usa) { carta(); hordas(); familias(pick); boosters(usa); }, acao, refaz() { kCarta = kHordas = kBoost = kCaixa = ''; el('sel').className = el('sel').textContent = ''; el('evo').classList.remove('on'); }, get naCarta() { return naCarta; }, get vitrine() { return vitrine; }, pega: pegaTorre, limpa() { ficha = pendente = cartaz = null; }, solta() { ficha = null; }, abre };
}

// quantas casas por quantas a torre cobre em linha reta (o alcance é redondo: os cantos ficam de fora)
function areaCasas(r) { const n = 2 * Math.floor(r / 40 + .001) + 1; return `${n}×${n}`; }
