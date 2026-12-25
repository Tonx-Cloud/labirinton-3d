// Guia dos inimigos na tela, igual no 2D e no 3D: grade de 2 colunas, um card por bicho com quantos já pegou e quanto falta.
// Tocar no card abre as informações. A contagem e o ouro ficam na simulação; aqui só se mostra.
(function () {
  const { fichas, situacao, TORRES, ouroT } = window.GUIA, { MUNDOS, T } = window.CAR; let L = null, aba = 0, aberto = null, antes = null, some = 0; const fila = [], fotos = {};
  document.head.insertAdjacentHTML('beforeend', `<style>
#guia{position:fixed;inset:0;z-index:80;background:#070c14;color:#f4f8fc;font:600 17px/1.3 system-ui,sans-serif;display:flex;flex-direction:column}
#guia *{box-sizing:border-box}#guia header{display:flex;align-items:center;gap:12px;padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top));border-bottom:1px solid #2b3c51}
#guia h2{margin:0;font-size:24px;flex:1}#guia header small{color:#cfdbe8;font-size:16px}
#guia button{font:inherit;color:inherit;cursor:pointer;position:static;float:none;width:auto;height:auto;margin:0}
#guia .g-x{width:48px;height:48px;border-radius:12px;border:1px solid #50667f;background:#22344a;font-size:22px;padding:0;flex:none}
#guia .g-abas{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:10px 16px;flex:none}#guia .g-abas button{white-space:nowrap;min-height:44px;padding:0 14px;border-radius:22px;border:2px solid #3a4d63;background:#121d2a;font-weight:700}#guia .g-abas button.on{border-color:var(--c,#ffd43b);color:var(--c,#ffd43b)}
#guia .g-corpo{flex:1;overflow-y:auto;padding:6px 16px 28px;width:100%;max-width:760px;margin:0 auto}
#guia .g-grade{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#guia .g-card{display:block;text-align:center;padding:10px 10px 12px;border-radius:16px;border:2px solid #2b3c51;background:#111b28;min-width:0}#guia .g-card.feito{border-color:#ffd43b}
#guia .g-foto{height:104px;display:flex;align-items:center;justify-content:center}#guia .g-foto canvas{max-width:100%;height:100%;width:auto;object-fit:contain}
#guia .g-card b{display:block;font-size:18px;line-height:1.15;min-height:2.3em}#guia .g-tem{display:block;margin-top:4px;color:#cfdbe8}#guia .g-tem i{font-style:normal;font-weight:800;color:#f4f8fc;font-size:21px}
#guia .g-barra{display:block;height:8px;border-radius:4px;background:#2b3c51;margin:7px 0;overflow:hidden}#guia .g-barra i{display:block;height:100%;background:var(--c,#51cf66)}
#guia .g-falta{display:block;font-size:16px;color:#ffd43b;font-weight:700}#guia .g-falta.nao{color:#aebccb}
#guia .g-ficha{position:absolute;inset:0;background:#05080dcc;display:flex;align-items:flex-end;justify-content:center}#guia .g-ficha>div{width:100%;max-width:760px;max-height:88%;overflow-y:auto;background:#152131;border-radius:22px 22px 0 0;border-top:3px solid var(--c);padding:16px 20px 28px}
#guia .g-ficha .g-foto{height:150px}#guia .g-ficha h2{text-align:center;color:var(--c);font-size:27px}#guia .g-ficha h3{margin:16px 0 4px;font-size:18px;color:#9ec5ff;background:none;padding:0}#guia .g-ficha p{margin:4px 0;font-size:18px}#guia .g-ficha .g-x{float:right}
#guia .g-meta{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid #2b3c51;font-size:18px}#guia .g-meta.ok{color:#8ce99a}
#guia .g-ref{border:2px solid #2b3c51;border-radius:16px;background:#111b28;padding:12px 14px;margin-bottom:12px}#guia .g-ref h3{margin:0 0 4px;font-size:21px;color:#ffd43b;background:none;padding:0}#guia .g-ref p{margin:4px 0}#guia .g-ref p.nota{color:#aebccb;font-size:16px}
#guia .g-ref button{display:block;width:100%;min-height:58px;margin-top:8px;border-radius:14px;border:2px solid #50667f;background:#22344a;font-weight:800;font-size:19px}#guia .g-ref button.sim{background:#2f9e44;border-color:#8ce99a}#guia .g-ref button.fogo{background:#c2410c;border-color:#ffa94d}#guia .g-ref button:disabled{opacity:.45;cursor:default}
#guia .g-medalhas{display:flex;flex-wrap:wrap;gap:8px}#guia .g-medalhas span{border:2px solid #3a4d63;border-radius:12px;padding:5px 10px;white-space:nowrap;font-weight:800}
#s-money,#s-wave,#s-rec{cursor:pointer;position:relative}#s-money.pode::after,#s-wave.brava::before,#s-rec.medalha::after{position:absolute;font-size:13px;line-height:1;pointer-events:none}#s-money.pode::after{content:'⚒';color:#fff;right:-2px;bottom:-3px;text-shadow:0 0 3px #000}#s-wave.brava{color:#ffa94d!important;box-shadow:0 0 0 2px #ff922b}#s-wave.brava::before{content:'🔥';left:-3px;top:-3px}#s-rec.medalha::after{content:attr(data-m);right:-2px;bottom:-4px;font-size:16px}
#g-aviso{display:none!important;position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:75;max-width:min(88vw,460px);padding:12px 18px;border-radius:14px;border:2px solid #ffd43b;background:#0b131df2;color:#f4f8fc;font:700 18px/1.3 system-ui,sans-serif;text-align:center;pointer-events:none}#g-aviso b{color:#ffd43b}
.g-abre{display:block;width:100%!important;height:auto!important;position:static!important;float:none!important;margin:14px 0 4px!important;padding:12px!important;border-radius:12px!important;border:2px solid #ffd43b!important;background:#22344a!important;color:#ffd43b!important;font:800 1.05em system-ui,sans-serif!important;cursor:pointer}
.vertical #guia{zoom:1.75}.vertical #g-aviso{zoom:1.75}
#s-sair{display:none}html.desafio #s-sair{display:inline-block;cursor:pointer;background:#1971c2;color:#fff;white-space:nowrap}
html.desafio #s-cor,html.desafio :is(#b-guarda,#b-volta,#b-mao){display:none!important}
html.desafio #s-wave{white-space:nowrap}html.desafio #s-wave:not(.brava){box-shadow:0 0 0 2px #51cf66}html.desafio #s-wave:not(.brava)::before{content:'🎯 '}
/* em pé o "sair" ocupa mais que os corações: as pílulas apertam para o recorde não sair da tela */
html.desafio.movel.pe #topo .stats{gap:2px}html.desafio.movel.pe #topo .stats span{font-size:21px;padding:0 5px}html.desafio.movel.pe #s-money{min-width:0}html.desafio.movel.pe #s-rec{font-size:18px}
#menu .grade>.g-volta{grid-column:1/-1;text-align:center;background:#1971c2}#fim button[data-desafio]{background:#1971c2}.row.opina .g-volta{flex:1 0 100%;order:-1;background:#1971c2}html.desafio .row.opina{flex-wrap:wrap}
#g-conf{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:#05070bcc;color:#f4f8fc;font:600 18px/1.35 system-ui,sans-serif}
#g-conf>div{box-sizing:border-box;width:min(92vw,420px);max-height:92vh;overflow:auto;padding:16px 18px;border:3px solid #ffd43b;border-radius:18px;background:#0c141f;text-align:center}
#g-conf h3{margin:0;font-size:23px;color:#ffd43b;justify-content:center}#g-conf p{margin:10px 0}#g-conf textarea{box-sizing:border-box;width:100%;height:130px;margin-top:10px;font:600 16px system-ui,sans-serif}
#g-conf button{display:block;width:100%;height:auto;min-height:52px;position:static;margin-top:10px;padding:8px;border-radius:14px;border:2px solid #50667f;background:#22344a;color:#fff;font:800 18px system-ui,sans-serif;cursor:pointer}
</style>`);
  const abas = [['⚒ Reforços', 'extras', '#ffd43b'], ['Hordas 1 a 50', f => f.grupo === 'antes' && f.n <= 50, '#8ce99a'], ['Hordas 51 a 100', f => f.grupo === 'antes' && f.n > 50, '#ffd43b'], ...MUNDOS.map((m, i) => [m.nome, f => f.grupo === i, m.cor]), ['Torres', null, '#38d9a9']];
  const g = () => L.estado().guia || {}, inteiro = v => v.toLocaleString('pt-BR'), ouro = v => '$' + L.num(v), quando = f => f.ate === f.n ? 'horda ' + f.n : f.ate ? `hordas ${f.n} a ${f.ate}` : `a partir da horda ${f.n}`;
  const passou = f => f.ate && L.estado().wave > f.ate;
  function foto(f) { const k = f.id; if (!fotos[k]) fotos[k] = L.retrato(f); const c = document.createElement('canvas'); c.width = fotos[k].width; c.height = fotos[k].height; c.getContext('2d').drawImage(fotos[k], 0, 0); return c; }
  function resumo(f) {
    const s = situacao(f, g()[f.id]);
    return { s, html: `<span class="g-tem">Já pegou <i>${inteiro(s.tem)}</i></span><span class="g-barra"><i style="width:${Math.min(100, 100 * s.tem / s.meta)}%"></i></span><span class="g-falta ${s.falta && passou(f) ? 'nao' : ''}">${!s.falta ? '★ Completo' : passou(f) ? 'Já passou nesta partida' : `${s.falta === 1 ? 'Falta' : 'Faltam'} ${inteiro(s.falta)} para ${ouro(s.ouro)}`}</span>` };
  }
  const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { olho.unobserve(e.target); fila.push(e.target); if (fila.length === 1) requestAnimationFrame(revela); } }, { rootMargin: '250px' }) : null;
  // um retrato por quadro: montar todos de uma vez travaria o celular
  function revela() { const q = fila.shift(); if (q && q.isConnected) q.append(foto(q.f)); if (fila.length) requestAnimationFrame(revela); }
  // ---------- reforços: têmpera, horda brava, golpes combinados e medalhas ----------
  const DUPLAS = [['avalanche', 'Avalanche', 'Gelo + Canhão', 'Uma bola de neve cai onde há mais bicho, explode numa área 1,5 vez maior e prende os comuns por 1 s.'], ['estilhaco', 'Estilhaço', 'Gelo + Atirador', 'O tiro quebra um bicho que está no gelo, e os cacos ferem quem está perto.'], ['nevasca', 'Nevasca', 'Gelo + Vento', 'O vento leva o gelo a todo mundo no alcance por 3 s.'], ['maldita', 'Flechas malditas', 'Flecha + Mago', 'Por 5 s as flechas deixam nos bichos a fraqueza do Mago.']];
  const MEDALHA = { ouro: '🥇', prata: '🥈', bronze: '🥉' };
  const botaoRef = (acao, classe, texto, preso) => `<button data-ref="${acao}" class="${classe}" ${preso ? 'disabled' : ''}>${texto}</button>`;
  const chaveExtras = S => { const e = S.extras; return e ? JSON.stringify([S.money >= e.tempera_preco, e.tempera, e.brava, e.brava_agora, e.duplas, e.pares.map(p => p[0]), e.medalhas, e.bloco, S.humano, S.wave >= e.brava_de - (S.phase === 'running' ? 1 : 0)]) : ''; };
  function reforcos() {
    const S = L.estado(), e = S.extras; if (!e) return '<div class="g-ref"><p>Os reforços aparecem quando o jogo for atualizado.</p></div>';
    const auto = !S.humano, cedo = S.wave + (S.phase === 'running' ? 1 : 0) < e.brava_de, medalhas = Object.entries(e.medalhas).sort((a, b) => a[0] - b[0]), [ini, fim, perdas, vale] = e.bloco;
    return (auto ? '<div class="g-ref"><p>Com o automático jogando, aqui é só para olhar.</p></div>' : '') +
    `<div class="g-ref"><h3>⚒ Têmpera</h3><p>Destino para o dinheiro que sobra: cada compra dá <b>+3% de dano</b> ao tabuleiro inteiro e custa 25% a mais que a anterior.</p><p>Agora: nível <b>${e.tempera}</b> (+${e.tempera_pct}%) · caixa <b data-caixa>${ouro(S.money)}</b></p>${botaoRef('tempera', 'sim', 'Temperar por ' + ouro(e.tempera_preco), auto || S.money < e.tempera_preco)}${botaoRef('tempera-max', '', 'Comprar tudo o que o caixa pagar', auto || S.money < e.tempera_preco)}</div>
    <div class="g-ref"><h3>🔥 Horda brava</h3><p>A próxima horda vem com o <b>dobro de vida</b>. Se nenhum bicho passar, você ganha uma carga de booster.</p>${e.brava_agora ? '<p><b>Esta horda é brava.</b></p>' : ''}${cedo ? `<p class="nota">Libera na horda ${e.brava_de}.</p>` : botaoRef('brava', e.brava ? 'fogo' : '', e.brava ? '🔥 Armada para a próxima · tocar para desarmar' : 'Armar horda brava', auto)}</div>
    <div class="g-ref"><h3>⚡ Golpes combinados</h3><p>Duas torres encostadas, as duas do 4º estágio em diante. Recarga de 20 s, no máximo 8 duplas.</p>${DUPLAS.map(([id, nome, quem, faz]) => { const n = e.pares.filter(p => p[0] === id).length; return `<p><b>${nome}</b> (${quem})${e.duplas && n ? ` · ${n} no tabuleiro` : ''}<br>${faz}</p>`; }).join('')}${botaoRef('duplas', e.duplas ? 'sim' : '', e.duplas ? 'Ligados · tocar para desligar' : 'Ligar os golpes nesta partida', auto)}</div>
    <div class="g-ref"><h3>🏅 Medalhas</h3><p class="nota">Uma a cada 10 hordas. 🥇 sem perder vida, 🥈 perdendo até 2, 🥉 o resto.</p><div class="g-medalhas">${medalhas.length ? medalhas.map(([h, m]) => `<span>${MEDALHA[m]} ${h - 9} a ${h}</span>`).join('') : '<span>nenhuma ainda</span>'}</div><p>${vale ? `Hordas ${ini} a ${fim}: ${perdas ? `perdeu ${String(perdas).replace('.', ',')} ♥ até agora` : 'nenhuma vida perdida até agora'}.` : `Hordas ${ini} a ${fim} já estavam no meio: a contagem começa no bloco seguinte.`}</p></div>`;
  }
  function pinta() {
    const q = document.getElementById('guia'); if (!q) return; const [, serve, cor] = abas[aba], corpo = q.querySelector('.g-corpo'), rolou = corpo.dataset.aba === String(aba) ? corpo.scrollTop : 0; q.style.setProperty('--c', cor); corpo.dataset.aba = aba;
    q.querySelectorAll('.g-abas button').forEach((b, i) => b.classList.toggle('on', i === aba)); const l = fichas(); if (serve === 'extras') { q.querySelector('header small').textContent = ''; corpo.innerHTML = reforcos(); corpo.scrollTop = rolou; return; }
    q.querySelector('header small').textContent = `${l.filter(f => !situacao(f, g()[f.id]).falta).length} de ${l.length} completos`;
    const grade = document.createElement('div'); grade.className = 'g-grade'; corpo.replaceChildren(grade);
    if (!serve) for (const m of TORRES) {
      const tem = (g()['t-' + m.id] || []).length, fim = m.meta || m.vezes, d = document.createElement('div'); d.className = 'g-card' + (tem >= fim ? ' feito' : '');
      d.innerHTML = `<b>${m.nome}</b><span class="g-tem"><i>${tem}</i> de ${fim}</span><span class="g-barra"><i style="width:${100 * tem / fim}%"></i></span><span class="g-falta">${tem >= fim ? '★ Completo' : ouro(ouroT(m, L.estado().wave)) + (m.vezes > 1 ? ' cada' : '')}</span>`; grade.append(d);
    } else for (const f of l.filter(serve)) {
      const { s, html } = resumo(f), b = document.createElement('button'); b.className = 'g-card' + (s.falta ? '' : ' feito'); b.dataset.id = f.id; b.innerHTML = `<div class="g-foto"></div><b>${f.nome}</b>${html}`; b.onclick = () => abreFicha(f); grade.append(b);
      const q = b.firstChild; q.f = f; if (fotos[f.id] || !olho) q.append(foto(f)); else olho.observe(q);
    }
    corpo.scrollTop = rolou;
  }
  function abreFicha(f) {
    fechaFicha(); aberto = f; const { s, html } = resumo(f), d = document.createElement('div'); d.className = 'g-ficha'; const tracos = (f.tracos || []).filter(t => T[t] && t !== 'miudo' && t !== 'agouro');
    d.innerHTML = `<div><button class="g-x" aria-label="fechar">✕</button><div class="g-foto"></div><h2>${f.nome}</h2><p style="text-align:center">${f.cl === 'chefao' ? 'Chefão' : f.cl === 'guardiao' ? 'Guardião' : f.cl === 'chefe' ? 'Chefe' : 'Aparece'} · ${quando(f)}</p>
      <h3>O que ele faz</h3><p>${f.texto}</p>${tracos.length ? `<h3>Pode vir assim</h3>${tracos.map(t => `<p>${T[t].faz}</p>`).join('')}` : ''}
      <h3>Sua contagem</h3><p style="text-align:center">${html}</p>${s.falta && passou(f) ? '<p>Ele só volta em um jogo novo.</p>' : ''}
      <h3>Bônus</h3>${f.passos.map(p => `<div class="g-meta ${s.tem >= p.meta ? 'ok' : ''}"><span>${s.tem >= p.meta ? '★ ' : ''}Pegar ${inteiro(p.meta)}</span><b>${ouro(p.ouro)}</b></div>`).join('')}</div>`;
    d.querySelector('.g-foto').append(foto(f)); d.onclick = e => { if (e.target === d || e.target.closest('.g-x')) { e.stopPropagation(); fechaFicha(); } }; document.getElementById('guia').append(d);
  }
  function fechaFicha() { aberto = null; document.querySelector('#guia .g-ficha')?.remove(); }
  function fecha() { fechaFicha(); document.getElementById('guia')?.remove(); fila.length = 0; }
  function abre(qual) {
    fecha(); const n = L.estado().wave; aba = qual === 'extras' ? 0 : n > 100 ? 3 + Math.floor((n - 101) / 10) % 10 : n > 50 ? 2 : 1;
    const q = document.createElement('div'); q.id = 'guia'; q.innerHTML = `<header><h2>${qual === 'extras' ? 'Reforços' : 'Guia dos inimigos'}</h2><small></small><button class="g-x" aria-label="fechar">✕</button></header><div class="g-abas">${abas.map(([n, , c]) => `<button style="--c:${c}">${n}</button>`).join('')}</div><div class="g-corpo"></div>`;
    q.querySelector('.g-x').onclick = fecha; q.querySelectorAll('.g-abas button').forEach((b, i) => { b.onclick = () => { aba = i; pinta(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }; });
    document.body.append(q); pinta(); q.querySelector('.g-abas .on').scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-guia]')) { e.preventDefault(); e.stopPropagation(); abre(); } }, true);
  // os números da barra também abrem os reforços: não há botão novo nem nada por cima do tabuleiro
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('[data-ref]');
    if (c) { e.preventDefault(); e.stopPropagation(); if (c.disabled) return; const a = c.dataset.ref; L.joga(a.startsWith('tempera') ? { type: 'tempera', max: a === 'tempera-max' } : { type: a }); return; }
    const botao = e.target.closest && e.target.closest('[data-extras]'), numero = e.target.closest && e.target.closest('#s-money,#s-wave,#s-rec'); // o botão abre até com servidor antigo (diz que falta atualizar)
    if (L && L.estado() && (botao || numero && L.estado().extras)) { e.preventDefault(); e.stopPropagation(); if (document.querySelector('#menu.on')) document.getElementById('m-x').click(); abre('extras'); }
  }, true);
  // ---------- compartilhar o resultado e desafio do dia ----------
  const ENDERECO = 'https://tonx-cloud.github.io/labirinton-3d/';
  // na página publicada trocar de partida é recarregar; no jogo com servidor é uma ação e a tela recarrega depois
  const trocaPartida = vai => window.TROCA_DESAFIO ? window.TROCA_DESAFIO(vai) : L.joga({ type: 'desafio', on: vai }).then(r => { if (r && r.ok) location.reload(); });
  // só número e data: nada de quem joga
  function resultado(S) {
    const n = Math.max(S.wave, (S.recorde || 0) + 1), d = S.desafio;
    return d ? { texto: `LabirinTON, desafio do dia ${d.dia.slice(8)}/${d.dia.slice(5, 7)}: cheguei na horda ${n}. O mapa é o mesmo para todo mundo. Passa de mim?`, url: ENDERECO + '?desafio' }
      : { texto: `LabirinTON: cheguei na horda ${n}. Aqui o labirinto é feito pelas torres. Passa de mim?`, url: ENDERECO };
  }
  function caixa(titulo, html, opcoes) {
    document.getElementById('g-conf')?.remove(); const q = document.createElement('div'); q.id = 'g-conf'; q.innerHTML = `<div><h3>${titulo}</h3>${html}</div>`;
    for (const [nome, f] of opcoes) { const b = document.createElement('button'); b.textContent = nome; b.onclick = () => { q.remove(); if (f) f(); }; q.firstChild.append(b); } document.body.append(q);
  }
  async function copia(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch (e) {}
    const a = document.createElement('textarea'); a.value = texto; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  // só roda no toque do botão
  async function compartilha(botao) {
    const { texto, url } = resultado(L.estado());
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'LabirinTON', text: texto, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    if (await copia(texto + '\n' + url)) { const antes = botao.dataset.rotulo || (botao.dataset.rotulo = botao.textContent); botao.textContent = '✔ Copiado: é só colar'; setTimeout(() => { botao.textContent = antes; }, 2500); }
    else caixa('Copie o texto', `<textarea readonly>${texto}\n${url}</textarea>`, [['Fechar']]);
  }
  let modo;
  function desafioNaTela(S) {
    const op = document.getElementById('b-opina'), tem = S.desafio !== undefined, no = !!S.desafio; document.documentElement.classList.toggle('desafio', no);
    if (op && !document.querySelector('[data-comp]')) { op.insertAdjacentHTML('beforebegin', '<button data-desafio></button><button data-comp>📤 Compartilhar</button>'); modo = null; }
    const b = op && op.parentNode.querySelector('[data-desafio]');
    if (b && modo !== (tem ? no : '')) {
      modo = tem ? no : ''; b.hidden = !tem; b.dataset.desafio = no ? '0' : '1'; b.textContent = no ? '↩ Voltar para a minha partida' : '🎯 Desafio do dia'; b.classList.toggle('g-volta', no); if (no) op.parentNode.prepend(b); // no desafio, voltar é a primeira coisa do menu
      const novo = document.getElementById('b-novo'); if (novo && no) novo.textContent = '↻ Recomeçar o desafio';
    }
    // no lugar dos corações (no desafio não se ressuscita) fica a saída, à vista no placar
    const cor = document.getElementById('s-cor'); if (no && cor && !document.getElementById('s-sair')) cor.insertAdjacentHTML('afterend', '<span id="s-sair" title="voltar para a minha partida">↩ sair</span>');
    const bt = S.over && document.querySelector('#fim .bt'); if (bt && !bt.querySelector('[data-comp]')) {
      bt.insertAdjacentHTML('beforeend', '<button data-comp>📤 Compartilhar</button>' + (no ? '<button data-desafio="0">↩ Voltar para a minha partida</button>' : ''));
      const n = bt.querySelector('#novo'); if (n && no) n.textContent = '↻ Tentar o desafio de novo';
    }
  }
  document.addEventListener('click', e => {
    const q = e.target.closest && e.target.closest('[data-comp],[data-desafio],#s-sair'); if (!q || !L || !L.estado()) return; e.preventDefault(); e.stopPropagation();
    if (q.matches('[data-comp]')) return void compartilha(q);
    if (q.id === 's-sair') return caixa('Sair do desafio?', '<p>O desafio fica guardado e a sua partida normal volta como estava.</p>', [['↩ Voltar para a minha partida', () => trocaPartida(false)], ['Continuar no desafio']]);
    const fechar = document.getElementById('m-x'); if (fechar && document.querySelector('#menu.on')) fechar.click();
    trocaPartida(q.dataset.desafio === '1');
  }, true);
  let chave = '', medalhasAntes = null, tiraMedalha = 0;
  function reforcosNaBarra(S) {
    const e = S.extras, el = id => document.getElementById(id); if (!e) return;
    el('s-money')?.classList.toggle('pode', !!S.humano && S.money >= e.tempera_preco); el('s-wave')?.classList.toggle('brava', e.brava || e.brava_agora);
    // medalha nova aparece uns segundos ao lado do recorde
    const tem = Object.keys(e.medalhas), rec = el('s-rec'); if (medalhasAntes !== null && rec) { const nova = tem.filter(h => !medalhasAntes.includes(h)); if (nova.length === 1) { rec.dataset.m = MEDALHA[e.medalhas[nova[0]]]; rec.classList.add('medalha'); clearTimeout(tiraMedalha); tiraMedalha = setTimeout(() => rec.classList.remove('medalha'), 10000); } } medalhasAntes = tem;
    const q = document.getElementById('guia'); if (!q || abas[aba][1] !== 'extras') { chave = ''; return; }
    const k = chaveExtras(S); if (k !== chave) { chave = k; pinta(); } else { const c = q.querySelector('[data-caixa]'); if (c && c.textContent !== ouro(S.money)) c.textContent = ouro(S.money); }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('guia')) { e.stopPropagation(); aberto ? fechaFicha() : fecha(); } }, true);
  // meta batida: aviso curto, um de cada vez
  const avisos = [];
  function avisa() { if (some || !avisos.length) return; if (document.querySelector('#sel.on, #menu.on, #pergunta.on')) { some = setTimeout(() => { some = 0; avisa(); }, 700); return; } const q = document.createElement('div'); q.id = 'g-aviso'; q.innerHTML = avisos.shift(); document.body.append(q); if (L.som) L.som(); some = setTimeout(() => { q.remove(); some = 0; avisa(); }, 2600); }
  window.TELAGUIA = {
    liga(o) { L = o; }, abre: () => abre(), fecha, botao: '<button class="g-abre" data-guia="1">Guia dos inimigos</button>',
    passo(S) {
      reforcosNaBarra(S); desafioNaTela(S);
      const a = S.guia || {}, k = JSON.stringify(a); if (k === antes) return; const v = antes && JSON.parse(antes); antes = k; if (!v) return;
      for (const id in a) {
        if (id.startsWith('t-')) { const m = TORRES.find(t => 't-' + t.id === id), x = a[id].length, y = (v[id] || []).length; if (m && x > y && (!m.meta || x >= m.meta)) avisos.push(`${m.nome}<br><b>+${ouro(ouroT(m, S.wave) * (m.meta ? 1 : x - y))}</b>`); continue; }
        const f = fichas().find(f => f.id === id); if (f && a[id] > (v[id] || 0)) for (const p of f.passos) if (p.meta <= a[id] && p.meta > (v[id] || 0)) avisos.push(`${inteiro(p.meta)} ${f.nome}<br><b>+${ouro(p.ouro)}</b>`);
      }
      if (avisos.length > 4) avisos.splice(0, avisos.length - 4); avisa();
      const q = document.getElementById('guia'); if (q) for (const b of q.querySelectorAll('.g-card[data-id]')) { const f = fichas.por[b.dataset.id]; if (a[f.id] !== v[f.id]) { const { s, html } = resumo(f); b.classList.toggle('feito', !s.falta); while (b.children.length > 2) b.lastChild.remove(); b.insertAdjacentHTML('beforeend', html); } }
    },
  };
})();
