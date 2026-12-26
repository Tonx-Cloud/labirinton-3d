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
#cresce{position:fixed;inset:0;z-index:33;display:flex;align-items:center;justify-content:center;background:#05070bcc;font:600 20px/1.35 system-ui,sans-serif;color:#f4f8fc}#cresce .cx{box-sizing:border-box;width:620px;max-width:94%;max-height:96%;overflow:auto;padding:18px 20px;background:#0c141f;border:3px solid #ffd43b;border-radius:24px}
#cresce h3{margin:0 0 8px;font-size:1.4em;color:#ffd43b;text-align:center}#cresce p{margin:0 0 12px;text-align:center}#cresce button{display:block;box-sizing:border-box;width:100%;min-height:66px;margin-top:10px;padding:10px 14px;border:2px solid #66809e;border-radius:16px;background:#22344a;color:#fff;font:600 1em/1.3 system-ui,sans-serif;text-align:left;cursor:pointer}#cresce button b{display:block;font-size:1.15em}#cresce button.sim{background:#23803a;border-color:#8ce99a}
.deitado #cresce .cx{width:900px;padding:12px 18px}.vertical:not(.movel) #cresce{font-size:34px}.vertical:not(.movel) #cresce .cx{width:960px}.vertical:not(.movel) #cresce button{min-height:120px}
#cresce-aviso{position:absolute;z-index:14;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:2px 8px;background:#101b29;border:3px solid #ffd43b;border-radius:12px;color:#fff;font:800 20px/1.1 system-ui,sans-serif}#cresce-aviso span{flex:1 1 auto;cursor:pointer;text-decoration:underline}#cresce-aviso button{flex:0 1 auto;min-height:46px;min-width:0;padding:0 10px;border:2px solid #66809e;border-radius:10px;background:#22344a;color:#fff;font:800 1em system-ui,sans-serif;cursor:pointer;position:relative}#cresce-aviso button::after{content:'';position:absolute;inset:-8px -2px}#cresce-aviso button.sim{background:#23803a;border-color:#8ce99a}.deitado #cresce-aviso button{flex:1 1 100%}.vertical:not(.movel) #cresce-aviso{font-size:36px}
.tcx{display:flex;gap:.4em;flex-wrap:wrap}#info .tcx button,.tcx button{position:static;float:none;width:auto;height:auto;flex:1 1 28%;padding:.5em;border-radius:.6em;border:2px solid #4b6079;background:#22344a;color:#f4f8fc;font:700 1em system-ui,sans-serif}#info .tcx button,.tcx button{min-height:48px}.movel #info .tcx button{min-height:62px}#info .tcx button.on,.tcx button.on{border-color:#ffd43b;color:#ffd43b}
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
    return `<h3>Tamanho do mapa</h3><div class="tcx">${Object.entries(MAPA).filter(([k]) => k !== 'm').map(([k, n]) => `<button data-tc="mapa" data-n="${k}" class="${m.prox === k ? 'on' : ''}" ${S.humano ? '' : 'disabled'}>${n}</button>`).join('')}</div><small>${S.wave === 1 && !S.towers.length ? 'Já vale nesta partida.' : `Vale no próximo jogo novo. Nesta partida: ${MAPA[m.modo]}${m.modo === 'cresce' ? ' (agora ' + MAPA[m.tam] + ')' : ''}.`}</small>${m.mantido ? `<div class="tcx"><button data-tc="cresce" data-n="1" ${S.humano ? '' : 'disabled'}>🗺 Aumentar o mapa ${S.phase === 'running' ? 'no fim desta horda' : 'agora'}</button></div>` : ''}${f ? `<div>🗺 Fica ${f.nome} ao vencer um chefe com ${f.quer} de XP (você tem ${f.tem}; cada bicho abatido vale 1), da horda ${f.de} em diante. Na horda ${f.garante} cresce de qualquer jeito.</div>` : ''}`;
  }
  // ---------- o mapa pode crescer: quem joga decide ----------
  let explicou = false; const tira = id => { const q = document.getElementById(id); if (q) q.remove(); };
  function perguntaMapa(S) {
    const m = S.mapa, q = m && m.pergunta, ocupada = document.querySelector('#abre,#abertura,#comeco,#vitoria,#fim.on');
    if (!q || q.sim !== null || S.over || !S.humano || ocupada) { if (!q) explicou = false; tira('cresce'); tira('cresce-aviso'); return; }
    const andando = S.phase === 'running' || S.auto;
    if (!andando || explicou) { tira('cresce-aviso'); if (!document.getElementById('cresce')) explica(q, andando); return; }
    tira('cresce'); const h = document.getElementById('hordas'); if (!h || !h.offsetWidth) return; let a = document.getElementById('cresce-aviso');
    if (!a) { a = document.createElement('div'); a.id = 'cresce-aviso'; a.innerHTML = '<span data-tc="explica" role="button">🗺 Aumentar o mapa?</span><button class="sim" data-tc="cresce" data-n="1">Aumentar</button><button data-tc="cresce" data-n="">Manter</button>'; h.before(a); }
    a.style.cssText = `left:${h.offsetLeft}px;top:${h.offsetTop}px;width:${h.offsetWidth}px;min-height:${h.offsetHeight}px`;
  }
  function explica(q, andando) {
    const T = window.TABULEIROS, d = t => { const [a, l, n] = T.medidas('classico', t); return `${MAPA[t]} (${a}×${l}, ${n} casas)`; }, e = document.createElement('div'); e.id = 'cresce'; e.setAttribute('role', 'dialog');
    e.innerHTML = `<div class="cx"><h3>🗺 O mapa pode crescer</h3><p>De ${d(q.de)} para ${d(q.para)}.${andando ? ' O jogo continua: sem resposta, ele aumenta no fim da próxima horda.' : ''}</p>
      <button class="sim" data-tc="cresce" data-n="1"><b>Aumentar</b>Mais casas para torres e caminho mais comprido. A entrada e a saída se afastam, e pedaços da muralha antiga ficam de pé; dá para construir neles.</button>
      <button data-tc="cresce" data-n=""><b>Manter este tamanho</b>Nada sai do lugar.${q.menos ? ` Os bichos passam a ter a vida do mapa ${MAPA[q.de]}: até ${q.menos}% a menos, da horda ${q.desde} em diante.` : ''} Se mudar de ideia, aumente em ✱, "Tamanho do mapa".</button></div>`;
    document.body.append(e);
  }
  function extras(S = L.estado()) {
    const parado = S.phase !== 'running' && S.humano && !S.desafio && !(S.mapa && S.mapa.forma);
    return `<h3>Dificuldade</h3><div class="tcx">${Object.entries(NIVEL).map(([k, n]) => `<button data-tc="nivel" data-n="${k}" class="${S.nivel === k ? 'on' : ''}" ${parado ? '' : 'disabled'}>${n}</button>`).join('')}</div>${S.extras && S.extras.duro ? '<small>Difícil: bichos com mais vida que no Normal, e a partida começa com 10 vidas em vez de 20.</small>' : ''}${parado ? '' : S.desafio ? '<small> No desafio do dia é sempre Normal.</small>' : S.mapa && S.mapa.forma ? '<small> É a do tabuleiro escolhido no começo.</small>' : '<small> Muda entre uma horda e outra.</small>'}
      ${mapas(S)}
      ${S.oferenda ? `<h3>Oferenda do mundo</h3><div>Uma vez por mundo: uma carga por <b>$${GRANA(S.oferenda, 1)}</b> (10% do caixa ou do que a horda paga, o que for maior).</div><div class="tcx">${S.boosters.filter(b => !b.por_horda && !b.fixo).map(b => `<button data-tc="oferenda" data-b="${b.id}" ${S.humano && b.cargas < 3 && S.money >= S.oferenda ? '' : 'disabled'}>${b.nome}</button>`).join('')}</div>` : ''}`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-tc]'); if (!b || !L || b.disabled) return; e.preventDefault(); e.stopPropagation(); const d = b.dataset, id = +d.id;
    if (d.tc === 'cam') { trocando = null; L.joga({ type: 'caminho', id, cam: d.cam }); }
    if (d.tc === 'grau') L.joga({ type: 'caminho', id });
    if (d.tc === 'todas') L.joga({ type: 'grauTodas', cam: d.cam });
    if (d.tc === 'troca') trocando = trocando === id ? null : id;
    if (d.tc === 'nivel') L.joga({ type: 'nivel', nivel: d.n }).then(r => { if (r && r.ok) { for (const x of b.parentNode.children) x.classList.toggle('on', x === b); document.dispatchEvent(new CustomEvent('labirinton-nivel', { detail: d.n })); } });
    if (d.tc === 'mapa') L.joga({ type: 'mapa', modo: d.n }).then(r => { if (r && r.ok) for (const x of b.parentNode.children) x.classList.toggle('on', x === b); });
    if (d.tc === 'cresce') { explicou = false; b.disabled = true; tira('cresce'); tira('cresce-aviso'); L.joga({ type: 'crescer', sim: !!d.n }); }
    if (d.tc === 'explica') { explicou = true; tira('cresce-aviso'); explica(L.estado().mapa.pergunta, true); }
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
    passo(S) { perguntaMapa(S); const i = mundoDe(S); if (mundo === null) mundo = i; if (i !== mundo) { mundo = i; if (i >= 0) abre(i); } },
    piso(S) { const i = mundoDe(S); return i < 0 ? null : MUNDOS[i % 10]; },
    cor: t => t.cam ? CAMINHOS[t.cam].cor : null,
  };
})();
