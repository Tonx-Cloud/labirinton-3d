// Caminhos e mundos na tela, igual no 2D e no 3D: escolha do caminho na carta da torre, abertura de cada mundo,
// oferenda e dificuldade. As regras ficam na simulação; aqui só se mostra e se pede a jogada.
(function () {
  const { CAMINHOS, GRAUS, doTipo } = window.CAM, { MUNDOS } = window.CAR; let L = null, trocando = null, mundo = null, some = 0;
  document.head.insertAdjacentHTML('beforeend', `<style>
.tcam{margin:.5em 0;text-align:left;font-size:max(1em,15px);line-height:1.25;white-space:normal}
.tcam .tc-l{display:flex;gap:.4em;flex-wrap:wrap}
.tcam button{flex:1 1 30%;min-width:6.6em;padding:.5em .45em;border-radius:.7em;border:2px solid var(--c,#66809e);background:#0b131d;color:#f4f8fc;font:700 1em/1.2 system-ui,sans-serif;text-align:left;cursor:pointer}
.tcam button:disabled{opacity:.5}.tcam button b{display:block;color:var(--c);font-size:1.08em}.tcam button small{display:block;margin-top:.2em;font-size:.92em;font-weight:600;color:#cfdbe8}
.tcam .tc-t{font-weight:800;color:var(--c,#f4f8fc)}.tcam .tc-t i{font-style:normal;color:#f4f8fc;font-weight:600}
.tcam .tc-g{display:flex;align-items:center;margin:.45em 0}.tcam .tc-g span{width:1em;height:1em;border-radius:50%;border:2px solid var(--c);flex:none}.tcam .tc-g span.on{background:var(--c)}.tcam .tc-g u{flex:1;height:2px;background:var(--c);opacity:.5}
.vertical #sel .tcam{font-size:27px}.tcam p{margin:.2em 0;font-size:.95em;font-weight:600;color:#cfdbe8}
#mundo{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;pointer-events:none;background:radial-gradient(circle,#05080dd9,#05080d99);opacity:0;transition:opacity .35s}
#mundo.on{opacity:1}#mundo div{text-align:center;padding:0 6vw;font-family:system-ui,sans-serif;color:#f4f8fc;transform:scale(.92);transition:transform .5s}#mundo.on div{transform:none}
#mundo small{display:block;font-weight:800;font-size:clamp(17px,3vmin,30px);letter-spacing:.12em}#mundo b{display:block;font-size:clamp(34px,8vmin,84px);line-height:1.05;color:var(--c);margin:.12em 0}#mundo p{margin:0 auto;max-width:24em;font-weight:600;font-size:clamp(18px,3vmin,30px)}
.tcx{display:flex;gap:.4em;flex-wrap:wrap}#info .tcx button,.tcx button{position:static;float:none;width:auto;height:auto;flex:1 1 28%;padding:.5em;border-radius:.6em;border:2px solid #4b6079;background:#22344a;color:#f4f8fc;font:700 1em system-ui,sans-serif}#info .tcx button.on,.tcx button.on{border-color:#ffd43b;color:#ffd43b}
</style>`);
  const preco = v => '$' + GRANA(v), noMundo = S => S.wave >= 101;
  const botao = (acao, extra, dentro, preso, cor) => `<button data-tc="${acao}" ${extra} ${cor ? `style="--c:${cor}"` : ''} ${preso ? 'disabled' : ''}>${dentro}</button>`;
  const cartas = (t, S, lista, custo) => `<div class="tc-l">${lista.map(c => botao('cam', `data-id="${t.id}" data-cam="${c.id}"`, `<b>${c.nome}</b>${c.faz}<small>${preco(custo(c))}</small>`, S.money < custo(c) || !S.humano, c.cor)).join('')}</div>`;
  function bloco(t, S = L.estado()) {
    if (!t || !t.topo) return '';
    if (!noMundo(S)) return S.wave >= 90 ? '<div class="tcam"><p>Na horda 101 esta torre escolhe um caminho.</p></div>' : '';
    const op = doTipo(t.type); if (!t.cam) return `<div class="tcam"><div class="tc-t">Escolha o caminho</div>${cartas(t, S, op, c => c.preco)}</div>`;
    const c = CAMINHOS[t.cam], n = S.towers.filter(v => v.cam === t.cam && v.grau < Math.min(5, S.grau_max)).length, trava = t.grau_trava || (S.money < t.grau_custo ? 'falta dinheiro' : '');
    return `<div class="tcam" style="--c:${c.cor}"><div class="tc-t">${c.nome} <i>· grau ${t.grau}, ${c.graus[t.grau - 1]}</i></div>
      <div class="tc-g">${GRAUS.map((_, i) => `${i ? '<u></u>' : ''}<span class="${i < t.grau ? 'on' : ''}"></span>`).join('')}</div>
      <p>${c.faz}${t.grau < 3 ? ` No grau 3: ${c.tres}` : ' ' + c.tres}${t.grau >= 5 ? ' ' + c.cinco : t.grau >= 3 ? ` No grau 5: ${c.cinco}` : ''}</p>
      <div class="tc-l">${t.grau < 5 ? botao('grau', `data-id="${t.id}"`, `⬆ ${c.graus[t.grau]}<small>${trava || preco(t.grau_custo)}</small>`, trava || !S.humano) : ''}${n > 1 ? botao('todas', `data-cam="${t.cam}"`, `⬆ Subir todas<small>${n} torres ${c.nome}</small>`, !S.humano) : ''}${botao('troca', `data-id="${t.id}"`, `⇄ Mudar caminho<small>${preco(t.cam_troca)}</small>`, !S.humano)}</div>
      ${trocando === t.id ? cartas(t, S, op.filter(o => o.id !== t.cam), () => t.cam_troca) : ''}</div>`;
  }
  // o que muda no bloco: entra na chave de quem redesenha a carta
  const chave = (t, S = L.estado()) => t && t.topo ? [t.cam, t.grau, t.grau_trava, trocando === t.id, S.humano, noMundo(S) ? doTipo(t.type).map(c => S.money >= c.preco).join() + (S.money >= t.grau_custo) + (S.money >= t.cam_troca) : S.wave >= 90].join() : '';
  const NIVEL = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' };
  const MAPA = { cresce: 'Cresce', p: 'Pequeno', m: 'Médio', g: 'Grande' };
  // tamanho do mapa: escolhe para a próxima partida; se a de agora nem começou, já vale nela
  function mapas(S) {
    const m = S.mapa; if (!m || S.desafio) return ''; const f = m.falta, T = m.forma && window.TABULEIROS.POR[m.forma];
    if (T && T.id !== 'classico') return `<h3>Tabuleiro</h3><div>${T.nome}: ${T.diz}.</div>`;
    return `<h3>Tamanho do mapa</h3><div class="tcx">${Object.entries(MAPA).filter(([k]) => k !== 'm').map(([k, n]) => `<button data-tc="mapa" data-n="${k}" class="${m.prox === k ? 'on' : ''}" ${S.humano ? '' : 'disabled'}>${n}</button>`).join('')}</div><small>${S.wave === 1 && !S.towers.length ? 'Já vale nesta partida.' : `Vale no próximo jogo novo. Nesta partida: ${MAPA[m.modo]}${m.modo === 'cresce' ? ' (agora ' + MAPA[m.tam] + ')' : ''}.`}</small>${f ? `<div>🗺 Fica ${f.nome} ao vencer um chefe com ${f.quer} de XP (você tem ${f.tem}; cada bicho abatido vale 1), da horda ${f.de} em diante. Na horda ${f.garante} cresce de qualquer jeito.</div>` : ''}`;
  }
  function extras(S = L.estado()) {
    const parado = S.phase !== 'running' && S.humano && !S.desafio && !(S.mapa && S.mapa.forma);
    return `<h3>Dificuldade</h3><div class="tcx">${Object.entries(NIVEL).map(([k, n]) => `<button data-tc="nivel" data-n="${k}" class="${S.nivel === k ? 'on' : ''}" ${parado ? '' : 'disabled'}>${n}</button>`).join('')}</div>${S.extras && S.extras.duro ? '<small>Difícil: bichos com mais vida que no Normal, e a partida começa com 10 vidas em vez de 20.</small>' : ''}${parado ? '' : S.desafio ? '<small> No desafio do dia é sempre Normal.</small>' : S.mapa && S.mapa.forma ? '<small> É a do tabuleiro escolhido no começo.</small>' : '<small> Muda entre uma horda e outra.</small>'}
      ${mapas(S)}
      ${S.oferenda ? `<h3>Oferenda do mundo</h3><div>Uma vez por mundo: uma carga por <b>$${L.num(S.oferenda)}</b> (10% do caixa ou do que a horda paga, o que for maior).</div><div class="tcx">${S.boosters.filter(b => !b.por_horda && !b.fixo).map(b => `<button data-tc="oferenda" data-b="${b.id}" ${S.humano && b.cargas < 3 && S.money >= S.oferenda ? '' : 'disabled'}>${b.nome}</button>`).join('')}</div>` : ''}`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-tc]'); if (!b || !L || b.disabled) return; e.preventDefault(); e.stopPropagation(); const d = b.dataset, id = +d.id;
    if (d.tc === 'cam') { trocando = null; L.joga({ type: 'caminho', id, cam: d.cam }); }
    if (d.tc === 'grau') L.joga({ type: 'caminho', id });
    if (d.tc === 'todas') L.joga({ type: 'grauTodas', cam: d.cam });
    if (d.tc === 'troca') trocando = trocando === id ? null : id;
    if (d.tc === 'nivel') L.joga({ type: 'nivel', nivel: d.n }).then(r => { if (r && r.ok) { for (const x of b.parentNode.children) x.classList.toggle('on', x === b); document.dispatchEvent(new CustomEvent('labirinton-nivel', { detail: d.n })); } });
    if (d.tc === 'mapa') L.joga({ type: 'mapa', modo: d.n }).then(r => { if (r && r.ok) for (const x of b.parentNode.children) x.classList.toggle('on', x === b); });
    if (d.tc === 'oferenda') L.joga({ type: 'oferenda', booster: d.b }).then(r => { if (r && r.ok) for (const x of b.parentNode.children) x.disabled = true; });
  }, true);
  const mundoDe = S => noMundo(S) ? Math.floor((S.wave - 101) / 10) : -1;
  function abre(i) {
    const m = MUNDOS[i % 10]; let q = document.getElementById('mundo'); if (!q) { q = document.createElement('div'); q.id = 'mundo'; document.body.append(q); }
    q.style.setProperty('--c', m.cor); q.innerHTML = `<div><small>MUNDO ${i % 10 + 1}${i > 9 ? ' · VOLTA ' + (Math.floor(i / 10) + 1) : ''}</small><b>${m.nome}</b><p>${m.muda}</p></div>`;
    requestAnimationFrame(() => q.classList.add('on')); clearTimeout(some); some = setTimeout(() => { q.classList.remove('on'); some = setTimeout(() => q.remove(), 400); }, 4000); if (L.som) L.som(i % 10);
  }
  window.TELACAM = {
    liga(o) { L = o; }, bloco, chave, extras, abre,
    // a cada estado novo: abre o mundo quando a horda entra nele
    passo(S) { const i = mundoDe(S); if (mundo === null) mundo = i; if (i !== mundo) { mundo = i; if (i >= 0) abre(i); } },
    piso(S) { const i = mundoDe(S); return i < 0 ? null : MUNDOS[i % 10]; },
    cor: t => t.cam ? CAMINHOS[t.cam].cor : null,
  };
})();
