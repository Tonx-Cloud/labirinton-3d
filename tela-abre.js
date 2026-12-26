// Abertura do jogo (uns 2,6 s, um toque pula) e os botões "Instalar o jogo" e "Tela cheia". Igual no 2D e no 3D.
// Entra logo no começo da página e só usa animação de CSS: roda por cima enquanto o jogo carrega, sem esperar nem atrasar.
(function () {
  const raiz = document.documentElement, busca = new URLSearchParams(location.search), DURA = 2600;
  // ---------- abertura: uma vez por visita; nas telas da live não entra. ?abertura mostra de novo, ?abertura=1200 congela nesse instante (para fotografar)
  const pedida = busca.has('abertura'), parada = busca.get('abertura') ? +busca.get('abertura') : null; let vista = false;
  try { vista = !!sessionStorage.getItem('labirinton-abriu'); sessionStorage.setItem('labirinton-abriu', '1'); } catch (e) {}
  if (pedida || !vista && !busca.has('live') && !busca.has('vertical')) {
    // [quadro da folha, x, y, lado] em pé e deitado, na medida --u; bichos do fundo para a frente
    const TORRES = [[0, 3, 0, 31, 3, 0, 24], [1, 34, 0, 31, 27, 0, 24], [2, 66, 0, 31, 51, 0, 24], [3, 3, 27, 31, 75, 0, 24], [4, 34, 27, 31, 99, 0, 24], [5, 66, 27, 31, 123, 0, 24]];
    const BICHOS = [[1, -3, 78, 40, 6, 45, 34], [4, 65, 81, 37, 113, 45, 30], [0, -1, 98, 44, 29, 46, 38], [2, 59, 98, 44, 84, 46, 38], [3, 27, 88, 47, 57, 45, 37]];
    const pos = ([, x, y, l, X, Y, L], i) => `--x:${x};--y:${y};--l:${l};--X:${X};--Y:${Y};--L:${L};--i:${i}`, q = document.createElement('div'); q.id = 'abre'; q.setAttribute('role', 'img'); q.setAttribute('aria-label', 'LabirinTON'); q.title = 'toque para pular';
    q.innerHTML = `<style>
#abre{position:fixed;inset:0;z-index:2147483000;overflow:hidden;cursor:pointer;background:radial-gradient(circle at 50% 46%,#1d3b33,#0c1622 48%,#070a10 80%);color:#f4f8fc;font-family:system-ui,'Segoe UI',sans-serif;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;--u:min(1vw,.68vh)}
#abre .palco{position:absolute;left:50%;top:50%;width:calc(var(--u)*100);height:calc(var(--u)*140);transform:translate(-50%,-50%)}
#abre .palco>*{position:absolute}#abre :is(.ab-t,.ab-b){left:calc(var(--x)*var(--u));top:calc(var(--y)*var(--u));width:calc(var(--l)*var(--u));height:calc(var(--l)*var(--u));overflow:hidden;opacity:0}
#abre :is(.ab-t,.ab-b) i{display:block;height:100%;background-repeat:no-repeat}#abre .ab-t i{width:600%;background-size:100% 100%;transform:translateX(calc(var(--q)*-100%/6))}#abre .ab-b i{width:800%;background-size:100% 500%;background-position:0 calc(var(--q)*25%)}
#abre h1{left:0;right:0;top:calc(var(--u)*58);margin:0;text-align:center;white-space:nowrap;font-size:calc(var(--u)*14.5);font-weight:900;line-height:1.25;letter-spacing:-.01em;text-shadow:0 .05em 0 #000,0 0 .5em #000a}#abre h1 b{display:inline-block;color:#ffd43b;font-size:1.2em;font-weight:900;line-height:1}
#abre p{left:0;right:0;top:calc(var(--u)*78);margin:0;text-align:center;font-size:calc(var(--u)*5);font-weight:700;color:#cfe3d8}
@media (orientation:landscape){#abre{--u:min(.66vw,1.18vh)}#abre .palco{width:calc(var(--u)*150);height:calc(var(--u)*82)}#abre :is(.ab-t,.ab-b){left:calc(var(--X)*var(--u));top:calc(var(--Y)*var(--u));width:calc(var(--L)*var(--u));height:calc(var(--L)*var(--u))}#abre h1{top:calc(var(--u)*22)}#abre p{top:calc(var(--u)*40.5)}}
@keyframes ab-some{to{opacity:0;visibility:hidden}}@keyframes ab-nome{from{opacity:0;transform:scale(.7)}60%{opacity:1;transform:scale(1.05)}to{opacity:1;transform:none}}@keyframes ab-ton{0%{transform:none}40%{transform:scale(1.16) rotate(-3deg)}to{transform:none}}@keyframes ab-surge{from{opacity:0}to{opacity:1}}
@keyframes ab-torre{from{opacity:0;transform:translateY(-45%) scale(.8)}65%{opacity:1;transform:translateY(5%) scale(1.03,.95)}to{opacity:1;transform:none}}@keyframes ab-vem{from{opacity:0;transform:translateY(30%) scale(.35)}25%{opacity:1}to{opacity:1;transform:none}}@keyframes ab-passo{to{transform:translateX(-100%)}}
#abre.vai{animation:ab-some .3s ${DURA - 300}ms ease-in both}#abre h1{animation:ab-nome .5s ease-out both}#abre p{animation:ab-surge .4s .45s both}#abre.vai h1 b{animation:ab-ton .45s 1.5s ease-in-out both}
#abre.arte .ab-t{animation:ab-torre .42s calc(150ms + var(--i)*80ms) ease-out both}#abre.arte .ab-b{animation:ab-vem .85s calc(620ms + var(--i)*110ms) cubic-bezier(.2,.7,.3,1) both}#abre.arte .ab-b i{animation:ab-passo .62s steps(8) infinite}
@media (prefers-reduced-motion:reduce){#abre.vai{animation-duration:.01s;animation-delay:1.6s}#abre :is(h1,p),#abre.vai h1 b,#abre.arte .ab-b i{animation:none}#abre.arte :is(.ab-t,.ab-b){animation:none;opacity:1}}
</style><div class="palco">${TORRES.map((t, i) => `<div class="ab-t" style="--q:${t[0]};${pos(t, i)}"><i></i></div>`).join('')}<h1>Labirin<b>TON</b></h1><p>As torres formam o labirinto</p>${BICHOS.map((b, i) => `<div class="ab-b" style="--q:${b[0]};${pos(b, i)}"><i></i></div>`).join('')}</div>`;
    const fecha = () => { q.remove(); removeEventListener('keydown', tecla, true); }, tecla = e => { e.stopPropagation(); e.preventDefault(); fecha(); }; let andou = false;
    // o relógio começa com a arte aberta; se ela demorar, o nome segue sozinho e a arte entra quando chegar
    const vai = () => { if (andou) return; andou = true; q.classList.add('vai'); if (parada === null) setTimeout(fecha, matchMedia('(prefers-reduced-motion:reduce)').matches ? 1650 : DURA + 50); };
    const folhas = ['torres', 'bichos'].map(n => { const im = new Image(); im.src = `arte/abre-${n}.webp`; q.querySelectorAll(n === 'torres' ? '.ab-t i' : '.ab-b i').forEach(i => { i.style.backgroundImage = `url(${im.src})`; }); return im.decode(); });
    Promise.all(folhas).then(() => { q.classList.add('arte'); vai(); if (parada !== null) requestAnimationFrame(() => { for (const a of q.getAnimations({ subtree: true })) { a.pause(); a.currentTime = parada; } q.dataset.pronta = '1'; }); }, () => {});
    if (parada === null) setTimeout(vai, 700);
    q.onclick = fecha; addEventListener('keydown', tecla, true); raiz.append(q);
  }

  // ---------- instalar e tela cheia
  const TELA = '(display-mode: fullscreen),(display-mode: standalone),(display-mode: minimal-ui)', noApp = navigator.standalone === true || !document.fullscreenElement && matchMedia(TELA).matches;
  let convite = null, guardado = null; // guardado: null = ainda não se sabe
  const botoes = [], notas = [], podeCheia = !noApp && !!document.fullscreenEnabled;
  const mostra = () => { for (const [b, tipo] of botoes) if (tipo === 'instala') b.hidden = noApp || !convite; else { b.hidden = !podeCheia; b.textContent = document.fullscreenElement ? '⛶ Sair da tela cheia' : '⛶ Tela cheia'; }
    for (const n of notas) { n.hidden = guardado === null || !noApp && !convite; n.textContent = guardado ? 'Já dá para jogar sem internet. As falas e músicas que ainda não tocaram neste aparelho ficam de fora até a internet voltar.' : 'O jogo ainda não está guardado neste aparelho: por enquanto, só abre com internet.'; } };
  const instala = async () => { const c = convite; if (!c) return; convite = null; mostra(); await c.prompt(); }; // cada convite só serve uma vez: o navegador manda outro se a pessoa recusar
  const cheia = () => { const p = document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen({ navigationUI: 'hide' }); if (p) p.catch(() => {}); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; mostra(); });
  addEventListener('appinstalled', () => { convite = null; mostra(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }); // pede para o navegador não limpar as partidas nem o jogo quando faltar espaço
  document.addEventListener('fullscreenchange', mostra);
  function poe(onde, antes) {
    if (!onde) return; const l = [['cheia', cheia, '⛶ Tela cheia'], ['instala', instala, '📲 Instalar o jogo']].map(([tipo, faz, txt]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bt-app ' + tipo; b.textContent = txt; b.hidden = true; b.onclick = faz; botoes.push([b, tipo]); return b; });
    if (antes) antes.before(...l); else onde.append(...l);
  }
  document.head.insertAdjacentHTML('beforeend', '<style>.bt-app[hidden],.nota-app[hidden]{display:none!important}#abertura .nota-app{margin:8px 0;font-size:18px;color:#cfe3d8}.vertical #abertura .nota-app{font-size:28px}#abertura .cx{position:relative}html #abertura button.bt-app{min-height:62px;padding:6px 14px;font-size:21px;background:#22344a}html.vertical #abertura button.bt-app{font-size:34px}html.deitado #abertura button.bt-app{position:absolute;top:10px;font-size:20px;margin:0}.deitado #abertura .cheia{left:12px}.deitado #abertura .instala{right:12px}</style>');
  document.addEventListener('DOMContentLoaded', () => {
    const c = document.querySelector('#abertura .cx'); poe(c, c && c.querySelector('small'));
    if (c) { const n = document.createElement('p'); n.className = 'nota-app'; n.hidden = true; notas.push(n); const s = c.querySelector('small'); if (s) s.before(n); else c.append(n); }
    poe(document.querySelector('#menu .grade') || document.querySelector('#topo .row.opina')); mostra();
  });
  // o jogo se guarda no aparelho para abrir sem internet (sw.js). Só começa depois de a página carregar, para não disputar a rede com ela
  if (location.protocol === 'https:' && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) {
    // voz nova: a gaveta de sons ainda tem as falas antigas até o sw.js novo assumir, e as duas vozes sairiam misturadas. Uma vez por gravação, elas saem
    const VOZ = '3', limpaVoz = async () => { try { if (localStorage.getItem('labirinton-voz') === VOZ) return; if (await caches.has('labirinton3d-som')) { const g = await caches.open('labirinton3d-som'); for (const k of await g.keys()) if (k.url.includes('/falas/')) await g.delete(k); } localStorage.setItem('labirinton-voz', VOZ); } catch (e) {} };
    limpaVoz();
    const sw = navigator.serviceWorker, liga = () => { sw.register('sw.js').catch(() => {}); sw.ready.then(r => r.active.postMessage('guardado?')).catch(() => {}); };
    sw.addEventListener('message', e => { if (e.data && 'guardado' in e.data) { guardado = e.data.guardado; mostra(); } });
    if (document.readyState === 'complete') liga(); else addEventListener('load', liga);
  }
})();
