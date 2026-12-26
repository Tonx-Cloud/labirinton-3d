// Tela de começo (nome, dificuldade, tabuleiro e torre pronta) e tela de vitória, iguais no 2D e no 3D.
// Os tabuleiros moram no mapas.js; o que já foi vencido e ganho vem no estado (S.campanha). Aqui só se mostra e se escolhe.
(function () {
  const { medidas, vidas, LISTA, GRUPOS, POR, TAMANHOS, aberto, trava: falta, padrao, tamanhos, chave, META } = window.TABULEIROS, NOME = 'labirinton-nome', ESCOLHA = 'labirinton-comeco'; let L = null, grupo = 'normal', mapa = 'classico', levar = null, tam = 'cresce', ocupado = false, espacos = null, apagando = 0;
  const le = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, poe = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  // medidas para o quadro de 540 do celular, que encolhe para caber no aparelho: 66 aqui são uns 47 px no dedo
  document.head.insertAdjacentHTML('beforeend', `<style>
#comeco,#vitoria{position:fixed;inset:0;z-index:82;background:#070c14;color:#f4f8fc;font:600 20px/1.25 system-ui,sans-serif;display:flex;flex-direction:column}
:is(#comeco,#vitoria) *{box-sizing:border-box}:is(#comeco,#vitoria) button{font:inherit;color:inherit;cursor:pointer;position:static;float:none;width:auto;height:auto;margin:0}
#comeco header{flex:none;display:flex;align-items:center;gap:12px;padding:8px 14px;padding-top:max(8px,env(safe-area-inset-top));border-bottom:1px solid #2b3c51}#comeco h2{flex:1;margin:0;font-size:28px;color:#ffd43b;background:none}
#comeco .c-x{flex:none;width:66px;height:66px;padding:0;border-radius:12px;border:1px solid #50667f;background:#22344a;font-size:28px}
#comeco .c-corpo{flex:1;min-height:0;overflow-y:auto;width:100%;max-width:760px;margin:0 auto;padding:10px 14px}
#comeco label{display:flex;align-items:center;gap:12px;margin:0 0 10px;font-size:21px;font-weight:700;color:#f4f8fc}#comeco input{flex:1 1 0;min-width:0;height:62px;margin:0;padding:0 14px;border:2px solid #50667f;border-radius:12px;background:#111b28;color:#fff;font:700 23px system-ui,sans-serif}
#comeco .c-niv{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:10px}#comeco .c-niv button{grid-column:span 2}#comeco .c-niv button:nth-child(n+4){grid-column:span 3}#comeco .c-niv button{min-height:66px;padding:0;border:2px solid #3a4d63;border-radius:14px;background:#121d2a;font-size:20px;font-weight:800}#comeco .c-niv button.on{border-color:#ffd43b;background:#ffd43b;color:#1c1605}
#comeco .c-tam{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}#comeco .c-tam button{min-width:0;min-height:64px;padding:0;border:2px solid #3a4d63;border-radius:14px;background:#121d2a;font-size:20px;font-weight:700}#comeco .c-tam button.on{border-color:#ffd43b;color:#ffd43b;background:#2b331d}#comeco .c-tam button{padding:6px 0;line-height:1.15}#comeco .c-tam :is(b,small){display:block;white-space:nowrap}#comeco .c-tam small{font-size:17px;font-weight:600;color:#dbe6f1}#comeco.largo .c-tam{grid-template-columns:repeat(2,1fr)}#comeco.largo .c-tam small{display:inline}#comeco.largo .c-tam small+small::before{content:' '}
#comeco .c-ir{flex:none;min-height:62px;padding:0 14px;border-radius:12px;border:1px solid #50667f;background:#22344a;font-size:20px;font-weight:700}
#comeco .c-lista{display:grid;gap:10px;align-content:start}#comeco.largo .c-corpo.c-lista{grid-template-columns:1fr 1fr;gap:10px}#comeco .c-esp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:92px;padding:10px;border:2px solid #5b7796;border-radius:16px;background:#1d2d42}#comeco .c-esp.on{border-color:#ffd43b}
#comeco .c-esp i{flex:none;width:38px;font:800 28px/1 system-ui,sans-serif;color:#ffd43b;text-align:center}#comeco .c-esp div{flex:1 1 200px;min-width:0;font-size:20px;line-height:1.25}#comeco .c-esp div b{display:block;font-size:22px}#comeco .c-esp div span{color:#cfdbe8}
#comeco .c-esp button{flex:none;min-height:66px;min-width:66px;padding:0 14px;border:2px solid #50667f;border-radius:14px;background:#22344a;font-size:21px;font-weight:800}
#comeco .c-mapas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#comeco .c-mapas button{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:8px 4px 6px;border:3px solid #5b7796;border-radius:16px;background:#1d2d42;text-align:center}
#comeco .c-mapas button.on{border-color:#ffd43b;background:#2b331d}#comeco .c-mapas svg{display:block;height:116px;max-width:100%}#comeco .c-mapas b{font-size:20px;line-height:1.1}#comeco .c-mapas .preso svg{opacity:.38}#comeco .c-mapas .preso b{color:#aebccb}
#comeco .c-mapas em{position:absolute;right:6px;top:6px;min-width:34px;height:34px;padding:0 6px;border-radius:17px;background:#000c;font:800 20px/34px system-ui,sans-serif}#comeco .c-mapas .feito em{background:#23803a;color:#fff}
#comeco .c-diz{min-height:78px;margin:10px 2px;font-size:20px;color:#dbe6f1}#comeco .c-diz b{color:#ffd43b}
#comeco .c-levar>span{display:block;margin:8px 2px 6px;font-size:20px;color:#cfdbe8}#comeco .c-levar>div{display:flex;gap:8px;overflow-x:auto;scrollbar-width:thin;touch-action:pan-x pan-y;padding-bottom:4px}#comeco .c-levar button{flex:none;min-height:62px;white-space:nowrap;padding:0 14px;border:2px solid #3a4d63;border-radius:14px;background:#121d2a;font-weight:700}#comeco .c-levar button.on{border-color:#ffd43b;color:#ffd43b}
#comeco footer{flex:none;width:100%;max-width:760px;margin:0 auto;padding:8px 14px max(10px,env(safe-area-inset-bottom))}#comeco footer p{margin:0 0 8px;font-size:19.6px;color:#ffc9a3}#comeco footer p.bom{color:#a6e9b5}#comeco footer div{display:flex;gap:8px}
:is(#comeco footer,#vitoria) button{flex:1;min-height:70px;padding:4px 10px;border:2px solid #50667f;border-radius:14px;background:#22344a;font-size:22px;font-weight:800;line-height:1.1}:is(#comeco,#vitoria) button.sim{background:#23803a;border-color:#8ce99a;color:#fff}#comeco button.perigo{background:#8f2d2d;border-color:#ff9c9c}
:is(#comeco,#vitoria) button:disabled{opacity:.45;cursor:default}
#comeco:not(.largo) .c-corpo{display:flex;flex-direction:column}#comeco:not(.largo) .c-corpo :is(label,.c-niv,.c-tam,.c-dir,.c-diz,.c-levar){flex-shrink:0}#comeco:not(.largo) .c-esq{display:contents}#comeco:not(.largo) .c-dir{order:1}#comeco:not(.largo) :is(.c-diz,.c-levar){order:2}
#comeco.largo .c-corpo,#comeco.largo footer{max-width:1180px}#comeco.largo .c-corpo{display:grid;grid-template-columns:minmax(300px,2fr) 3fr;gap:0 18px;align-content:start}#comeco.largo .c-dir{grid-column:2;grid-row:1;align-self:start}#comeco.largo .c-esq{grid-column:1;grid-row:1;min-width:0}#comeco.largo label{position:absolute;left:210px;right:260px;top:6px;margin:0}#comeco.largo .c-mapas svg{height:auto;width:100%;max-width:200px}#comeco.largo header{padding:4px 14px}#comeco.largo h2{font-size:25px}
#vitoria{align-items:center;justify-content:center;background:#070c14e8}#vitoria>div{width:min(94%,620px);max-height:96%;overflow-y:auto;padding:22px 20px;border:3px solid #ffd43b;border-radius:24px;background:#101a27;text-align:center}#vitoria h2{margin:0 0 6px;font-size:38px;line-height:1.05;color:#ffd43b;background:none}#vitoria p{margin:8px 0;font-size:22px}#vitoria p b{color:#ffd43b}#vitoria .c-bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}#vitoria .c-bt button{flex:1 1 220px}
.vertical:not(.movel) :is(#comeco,#vitoria){zoom:1.9}
</style>`);
  const largo = () => !document.documentElement.classList.contains('vertical') && innerWidth > innerHeight;
  // o tamanho que vale no tabuleiro: o escolhido, ou o padrão dele quando não existe ali
  const valeTam = id => tamanhos(id).includes(tam) ? tam : padrao(id), nomeTam = t => t === 'cresce' ? 'Cresce' : TAMANHOS[t].nome;
  // cor de cada sinal do desenho dos mapas especiais: # e o obstáculo, ~ água ou lava, = passagem, ^ morro
  const CORES = { pontes: { '#': '#1f4a2a', o: '#6f7a6c', '~': '#2f7fb0', '=': '#b98a4e' }, templo: { '#': '#a27a46', o: '#ecd29a', '=': '#2f9f96' }, serra: { '#': '#41586e', o: '#2f5c5e', '^': '#ffd86a' }, cratera: { '#': '#2a1d22', o: '#6b5a60', '~': '#e8540f', '=': '#8a6a68', '^': '#ffd86a' }, pantano: { '#': '#3a3128', o: '#b4b8bd', '~': '#2c6355', '=': '#8a7448' },
    vale: { '#': '#8e9aa6', o: '#2f6b38', '*': '#a83e2e', '~': '#2f86b8', '=': '#c8a06a' }, ceu: { o: '#e88ab0', '*': '#f0e6d2', '~': '#8fbbe8', '=': '#efe2b4' }, praia: { o: '#3f8f45', '*': '#ee5a48', '~': '#2a94b0', '=': '#a5713f', '.': '#cdb27c' }, canion: { '#': '#7d3520', o: '#4f8a4a', '*': '#ead0a0', '=': '#e0c4a0', '.': '#b06a44' }, bosque: { '#': '#b04a90', o: '#8fd8ff', '*': '#7ff5e6', '~': '#4a86e0', '=': '#a7a3d0', '.': '#3a6470' } };
  // o recorte do tabuleiro na posição em que a pessoa vai jogar: em pé a entrada fica em cima, deitado fica à esquerda
  function mini(m, deitado, t) {
    const { c: dc, r: dr } = TAMANHOS[t] || TAMANHOS.g, casa = (POR[m.id + ':' + t] || m).casa, { e, s } = POR[m.id + ':' + t] || m, dentro = (c, r) => c > dc && c < 21 - dc && r > dr && r < 13 - dr;
    const q = 10, P = (c, r) => deitado ? [c * q, r * q] : [(13 - r) * q, c * q], quad = (c, r) => { const [x, y] = P(c, r); return `M${x + .6} ${y + .6}h8.8v8.8h-8.8z`; }; let d = '';
    const cores = m.desenho && CORES[m.id], camadas = {};
    if (cores) m.desenho.forEach((l, i) => [...l].forEach((x, j) => { if (x !== '.') camadas[x] = (camadas[x] || '') + quad(j + 1, i + 1); }));
    for (let r = 0; r < 14; r++) for (let c = 0; c < 22; c++) if (casa[r][c] && dentro(c, r)) d += quad(c, r);
    return `<svg viewBox="0 0 ${deitado ? '220 140' : '140 220'}" aria-hidden="true"><path d="${d}" fill="${cores && cores['.'] || '#6f9a58'}"/>${Object.entries(camadas).map(([x, k]) => `<path d="${k}" fill="${cores[x]}"/>`).join('')}<path d="${quad(dc, e)}" fill="#37e06b"/><path d="${quad(21 - dc, s)}" fill="#ff5a4a"/></svg>`;
  }
  const nomeTorre = t => window.TOWERS[t].nome, relogio = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h${String(m).padStart(2, '0')}` : `${m}min${String(s % 60).padStart(2, '0')}`; };
  const camp = () => (L.estado() || {}).campanha || { venceu: {}, premio: {}, recorde: {} }, temPartida = S => !!S && !S.desafio && (S.towers.length > 0 || S.wave > 1);
  const caixa = () => document.getElementById('comeco');
  function primeiroAberto(g) { const v = camp().venceu, l = LISTA.filter(m => m.g === g && aberto(m.id, v)); return (l.find(m => !v[m.id]) || l[0] || LISTA.find(m => m.g === g)).id; } // o próximo a vencer

  // ---------- partidas guardadas ----------
  const ficha = n => espacos && espacos.lista.find(e => e.n === n), dia = d => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  // onde a partida nova nasce: no espaço de agora, se ele está vazio ou a partida acabou; senão no primeiro vazio; com tudo cheio, por cima da de agora
  const vago = () => { const S = L.estado(); if (!espacos || !temPartida(S) || S.over) return null; const e = espacos.lista.find(x => !x.tem); return e ? e.n : null; };
  async function busca() { try { const r = await L.act({ type: 'espacos' }); espacos = r && r.ok ? r : false; } catch (e) { espacos = false; } pinta(); }
  // a tela lê o jogo aos poucos: espera a leitura que já é da partida nova
  async function fresca() { for (let k = 0, i = 0, S = L.estado(); k < 2 && i < 50; i++) { await new Promise(r => setTimeout(r, 40)); if (L.estado() !== S) { S = L.estado(); k++; } } }
  function pintaLista(q) {
    q.classList.toggle('largo', largo()); const c = q.querySelector('.c-lista'); if (!espacos) { c.innerHTML = `<p>${espacos === false ? 'Aqui só cabe uma partida: este navegador não deixou guardar outras.' : 'Procurando as partidas...'}</p>`; return; } const trava = ocupado ? 'disabled' : '';
    c.innerHTML = espacos.lista.map(e => { const aqui = e.n === espacos.ativo;
      if (!e.tem) return `<div class="c-esp"><i>${e.n}</i><div>Vazio</div><button data-e="nova" data-n="${e.n}" class="sim" ${trava}>＋ Nova partida</button></div>`;
      if (apagando === e.n) return `<div class="c-esp"><i>${e.n}</i><div><b>Apagar a horda ${e.horda}?</b><span>Não dá para desfazer.</span></div><button data-e="apaga" data-n="${e.n}" class="perigo" ${trava}>Apagar</button><button data-e="nao" ${trava}>Não</button></div>`;
      return `<div class="c-esp${aqui ? ' on' : ''}"><i>${e.n}</i><div><b>${POR[e.forma] ? POR[e.forma].nome : ''}: horda ${e.horda}</b><span>${GRUPOS[e.nivel] ? GRUPOS[e.nivel].nome : ''}, ${nomeTam(e.tam)} · ♥ ${vidas(e.vidas)}<br>${e.over ? 'Acabou · ' : ''}${aqui ? 'Em jogo agora' : dia(e.data)}</span></div><button data-e="vai" data-n="${e.n}" class="sim" ${trava}>▶ ${e.over ? 'Abrir' : 'Continuar'}</button><button data-e="pede" data-n="${e.n}" aria-label="apagar" title="apagar" ${trava}>🗑</button></div>`; }).join('');
  }
  async function naLista(d) {
    const n = +d.n; if (d.e === 'pede') { apagando = n; return pinta(); } if (d.e === 'nao') { apagando = 0; return pinta(); }
    if (d.e === 'vai' && n === espacos.ativo) { fecha(); return void (L.comecou && L.comecou(null)); }
    ocupado = true; pinta(); let r; try { r = await L.joga({ type: d.e === 'apaga' ? 'apagaEspaco' : 'espaco', n }); } finally { ocupado = false; apagando = 0; }
    const mudou = r && r.ok && (d.e !== 'apaga' || n === espacos.ativo); if (r && r.ok) espacos = r; if (mudou && L.comecou) L.comecou(null);
    if (mudou && d.e === 'vai') fecha(); else if (mudou && d.e === 'nova') { await fresca(); abre(); } else pinta();
  }
  function partidas() {
    fecha(); if (!L.estado()) return; apagando = 0; const q = document.createElement('div'); q.id = 'comeco'; q.className = 'lista'; q.innerHTML = '<header><h2>Suas partidas</h2><button class="c-x" title="fechar" aria-label="fechar">✕</button></header><div class="c-corpo c-lista"></div><footer><p>Recorde, prêmios e tabuleiros abertos valem para todas.</p></footer>';
    q.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.classList.contains('c-x')) fecha(); else if (b.dataset.e) naLista(b.dataset); }; document.body.append(q); pinta(); busca();
  }
  function pinta() {
    const q = caixa(); if (!q) return; if (q.classList.contains('lista')) return pintaLista(q); const S = L.estado(), C = camp(), dir = q.querySelector('.c-dir'), esq = q.querySelector('.c-esq'), pe = q.querySelector('footer'), deita = largo(), m = POR[mapa], vale = valeTam(mapa), venceuAqui = C.venceu[mapa], v = venceuAqui && (venceuAqui.por ? venceuAqui.por[vale] : vale === padrao(mapa) ? venceuAqui : null), ok = aberto(mapa, C.venceu), rec = C.recorde[chave(mapa, vale)], z = TAMANHOS[vale] || TAMANHOS.p;
    const casas = mapa !== 'classico' ? (POR[mapa + ':' + vale] || m).casas : vale === 'cresce' ? m.casas : (20 - 2 * z.c) * (12 - 2 * z.r);
    q.classList.toggle('largo', deita);
    esq.querySelectorAll('[data-g]').forEach(b => { b.classList.toggle('on', b.dataset.g === grupo); b.setAttribute('aria-pressed', b.dataset.g === grupo); });
    esq.querySelectorAll('[data-t]').forEach(b => { const tem = tamanhos(mapa).includes(b.dataset.t); b.disabled = !tem; b.classList.toggle('on', b.dataset.t === vale); b.setAttribute('aria-pressed', b.dataset.t === vale); b.title = tem ? '' : 'só o Clássico cresce';
      // na ordem em que a pessoa vê a tela: em pé o tabuleiro fica de comprido para baixo
      const lado = t => { const [a, l] = medidas(mapa, t); return deita ? `${a}×${l}` : `${l}×${a}`; }, t = b.dataset.t; b.innerHTML = `<b>${nomeTam(t)}</b>` + (!tem ? '<small>só no</small><small>Clássico</small>' : t === 'cresce' ? `<small>de ${lado('p')}</small><small>até ${lado('g')}</small>` : `<small>${lado(t)}</small><small>${medidas(mapa, t)[2]} casas</small>`); });
    dir.innerHTML = LISTA.filter(x => x.g === grupo).map(x => { const livre = aberto(x.id, C.venceu), feito = C.venceu[x.id]; return `<button data-m="${x.id}" aria-pressed="${x.id === mapa}" class="${x.id === mapa ? 'on' : ''}${livre ? '' : ' preso'}${feito ? ' feito' : ''}">${mini(x, deita, valeTam(x.id))}<b>${x.nome}</b>${feito ? '<em>✓</em>' : livre ? '' : '<em>🔒</em>'}</button>`; }).join('');
    esq.querySelector('.c-tam').style.display = m.desenho ? 'none' : ''; // mapa especial tem um tamanho só
    esq.querySelector('.c-diz').innerHTML = !ok ? `<b>${m.nome}</b> está fechado: ${falta(m.id, C.venceu)} para abrir.`
      : `<b>${m.nome}</b>: ${m.diz}. ${vale === 'cresce' ? 'Começa pequeno e cresce até ' + casas : (m.desenho ? 'Tamanho fixo' : nomeTam(vale)) + ', ' + casas} casas.${rec ? ` Seu recorde neste tamanho: horda ${rec}.` : ''}<br>${v ? `Vencido ${v.vezes > 1 ? v.vezes + ' vezes' : 'uma vez'}, melhor tempo ${relogio(v.tempo)}. ` : ''}Vença a horda ${META} e ganhe: ${nomeTorre(m.premio.tipo)} no estágio ${m.premio.estagio}.`;
    const tenho = LISTA.filter(x => C.premio[x.id]); if (levar && !C.premio[levar]) levar = null;
    const fila = esq.querySelector('.c-levar'), rolou = fila.lastElementChild ? fila.lastElementChild.scrollLeft : 0;
    fila.innerHTML = tenho.length ? `<span>Levar torre pronta (usa uma vez):</span><div><button data-l="" class="${levar ? '' : 'on'}">Nenhuma</button>${tenho.map(x => `<button data-l="${x.id}" class="${levar === x.id ? 'on' : ''}">${nomeTorre(x.premio.tipo)} ${x.premio.estagio}</button>`).join('')}</div>` : ''; if (rolou) fila.lastElementChild.scrollLeft = rolou; // trocar a escolha não volta a fila ao começo
    const livre = vago(), perde = temPartida(S) && !livre, trava = ok && !ocupado ? '' : 'disabled';
    pe.innerHTML = perde ? `<p>Começar agora apaga a partida da horda ${S.wave}, com ${S.towers.length} ${S.towers.length === 1 ? 'torre' : 'torres'}.${S.over ? '' : S.salvo ? ` Salvar troca a que já está guardada (horda ${S.salvo.horda}).` : ''}</p><div>${S.over ? '' : `<button data-j="salva" class="sim" ${trava}>💾 Salvar e jogar</button>`}<button data-j="ja" class="perigo" ${trava}>Apagar e jogar</button></div>` : `${livre ? `<p class="bom">A partida da horda ${S.wave} continua guardada no espaço ${espacos.ativo}.</p>` : ''}<div><button data-j="ja" class="sim" ${trava}>▶ Jogar${livre ? ' no espaço ' + livre : ''}</button></div>`;
  }
  async function joga(salvar) {
    if (ocupado) return; ocupado = true; pinta();
    try {
      if (salvar) { const r = await L.joga({ type: 'guardar' }); if (!r || !r.ok) return; }
      const novo = salvar ? null : vago(); if (novo) { const r = await L.joga({ type: 'espaco', n: novo }); if (!r || !r.ok) return; espacos = r; }
      const r = await L.joga({ type: 'comeca', forma: mapa, tam, levar }); if (!r || !r.ok) return;
      poe(ESCOLHA, mapa); const tipo = levar && POR[levar].premio.tipo; levar = null; fecha(); if (L.comecou) L.comecou(tipo);
    } finally { ocupado = false; pinta(); }
  }
  function fecha() { const q = caixa(); if (q) q.remove(); }
  // forma = tabuleiro que já vem escolhido
  function abre(forma) {
    fecha(); const S = L.estado(); if (!S) return; const v = camp().venceu, atual = S.mapa && S.mapa.forma && POR[S.mapa.forma], quer = forma || (atual && atual.base) || le(ESCOLHA); tam = S.mapa && S.mapa.prox || 'cresce';
    mapa = POR[quer] && aberto(quer, v) ? quer : 'classico'; grupo = POR[mapa].g;
    const q = document.createElement('div'); q.id = 'comeco'; q.innerHTML = `<header><h2>Nova partida</h2><button class="c-ir">🗂 Partidas</button><button class="c-x" title="fechar" aria-label="fechar">✕</button></header><div class="c-corpo"><div class="c-esq"><label>Seu nome<input maxlength="6" autocomplete="off" placeholder="se quiser"></label><div class="c-niv">${Object.entries(GRUPOS).map(([k, g]) => `<button data-g="${k}">${g.nome}</button>`).join('')}</div><div class="c-tam" role="group" aria-label="Tamanho do tabuleiro">${['cresce', 'p', 'm', 'g'].map(t => `<button data-t="${t}">${nomeTam(t)}</button>`).join('')}</div><div class="c-levar"></div><div class="c-diz"></div></div><div class="c-dir c-mapas"></div></div><footer></footer>`;
    const i = q.querySelector('input'); i.value = le(NOME).slice(0, 6).trim(); i.oninput = () => { const n = i.value.replace(/[^\p{L}\p{M} '-]/gu, ''); if (n !== i.value) i.value = n; poe(NOME, n.trim()); const o = document.getElementById('nome-jogador'); if (o) o.value = n; };
    q.onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (b.classList.contains('c-x')) return fecha(); if (b.classList.contains('c-ir')) return partidas();
      if (d.g) { grupo = d.g; mapa = primeiroAberto(grupo); } else if (d.t) tam = d.t; else if (d.m) mapa = d.m; else if (d.l !== undefined) levar = d.l || null; else if (d.j) return void joga(d.j === 'salva');
      pinta();
    };
    document.body.append(q); pinta(); busca();
  }
  // e = evento da simulação: { forma, vidas, tempo, abriu, ganhou }
  function vitoria(e) {
    const velha = document.getElementById('vitoria'); if (velha) velha.remove(); const m = POR[e.forma], S = L.estado(), q = document.createElement('div'); q.id = 'vitoria';
    q.innerHTML = `<div><h2>Você venceu ${m.nome}!</h2><p>${e.tam && e.tam !== padrao(m.id) ? `Tamanho ${nomeTam(e.tam)}. ` : ''}Horda ${META} vencida em ${relogio(e.tempo)}, com ${vidas(e.vidas)} ${vidas(e.vidas) === 1 ? 'vida' : 'vidas'}.</p>${e.ganhou ? `<p>Prêmio: <b>${nomeTorre(m.premio.tipo)} no estágio ${m.premio.estagio}</b>, para levar em uma partida.</p>` : ''}${e.abriu ? `<p>Abriu o tabuleiro <b>${POR[e.abriu].nome}</b>.</p>` : ''}${S && S.humano ? `<div class="c-bt"><button data-v="segue">Continuar sem fim</button><button data-v="outro" class="sim">${m.depois ? 'Próximo tabuleiro' : 'Escolher tabuleiro'}</button></div>` : ''}</div>`;
    q.onclick = ev => { const b = ev.target.closest('[data-v]'); if (!b) return; q.remove(); if (b.dataset.v === 'outro') abre(m.depois); };
    document.body.append(q); if (!S || !S.humano) setTimeout(() => q.remove(), 7000); // com o robô jogando ninguém toca: some sozinha
  }
  // com a tela aberta, as teclas do jogo não valem
  document.addEventListener('keydown', e => { if (!caixa() && !document.getElementById('vitoria')) return; e.stopPropagation(); if (e.key === 'Escape') fecha(); }, true);
  addEventListener('resize', () => { if (caixa() && caixa().classList.contains('largo') !== largo()) pinta(); });
  window.TELACOMECO = { liga: l => { L = l; }, abre, partidas, fecha, vitoria };
})();
