// Medição de uso com o Google Analytics 4: só no link oficial, sem login e sem nada que a pessoa escreva. O mesmo arquivo está no
// site, no LabirinTON 3D e na Voz do Céu; o Fim de tarde tem o dele, com a mesma chave: desligou em um, vale para os quatro.
// O tempo de jogo e a volta em outro dia o GA4 conta sozinho. Sem internet ou com o Google bloqueado, nada muda no jogo.
(function () {
  const ID = 'G-HS8BFKZ2H7', CHAVE = 'jogos-do-ton:medicao', { jogo, caminho } = document.currentScript.dataset, q = new URLSearchParams(location.search);
  // só a página principal; fora também robô de teste, moldura, live e filmagem
  const vale = location.hostname === 'tonx-cloud.github.io' && [caminho, caminho + 'index.html'].includes(location.pathname)
    && !navigator.webdriver && window.parent === window && !['live', 'vertical', 'assistir', 'video'].some(k => q.has(k));
  let ligada = true, parada = false, comecou = false, posto = false; try { ligada = localStorage.getItem(CHAVE) !== 'nao'; } catch (e) {}
  const ja = new Set(), avisos = [];

  // de qual postagem a pessoa veio: só as três marcas do link, e só letra minúscula, número, - e _ (texto livre, e-mail ou endereço não passam)
  const marcas = new URLSearchParams(); for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) { const v = q.get(k); if (/^[a-z0-9_-]{1,30}$/.test(v || '')) marcas.set(k, v); }
  const origem = String(marcas) && '?' + marcas;
  // o biscoito vale para os quatro, para a mesma pessoa não virar quatro visitantes; apagar precisa repetir a pasta e o domínio
  const apaga = () => { for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (n === '_ga' || n === '_ga_' + ID.slice(2)) for (const d of ['', `;domain=${location.hostname}`, `;domain=.${location.hostname}`]) document.cookie = `${n}=;max-age=0;path=/${d}`; } };
  const semBusca = u => { try { const x = new URL(u); return x.origin + x.pathname; } catch (e) { return ''; } };
  const poe = () => { if (!ligada || posto) return; posto = true; const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); };
  // o que já estava na fila do Google (ou do contador do LabirinTON) na hora de desligar também não sai
  let cortou = false;
  function corta() {
    if (cortou) return; cortou = true; const fora = u => { u = String(u && u.url || u); return (!ligada || parada && u.includes('cloudflare')) && /^https:\/\/[^/]*(google-analytics|analytics\.google|doubleclick|cloudflareinsights)\.(com|net)\//.test(u); };
    const f = window.fetch, b = navigator.sendBeacon; window.fetch = function (u) { return fora(u) ? Promise.resolve(new Response(null, { status: 204 })) : f.apply(window, arguments); };
    if (b) navigator.sendBeacon = function (u) { return fora(u) || b.apply(navigator, arguments); };
  }
  function comeca() {
    window['ga-disable-' + ID] = !ligada || parada; if (!vale) return; if (!ligada || parada) corta(); if (!ligada) return apaga(); if (parada) return;
    if (!comecou) {
      comecou = true; window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      // a etiqueta desta conta se configura sozinha ao carregar e ignora o gtag('config') da página: só vale o 'set' feito antes do 'js'.
      // E o page_view automático não leva o nome do jogo; por isso ele é desligado aqui e mandado à mão, uma vez
      gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
      gtag('set', { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_path: '/', page_location: location.origin + location.pathname + origem, page_referrer: semBusca(document.referrer) });
      gtag('js', new Date()); gtag('event', 'page_view', { jogo });
      addEventListener('load', poe); // depois de o jogo abrir
    }
    if (document.readyState === 'complete') poe();
  }
  const pinta = () => { for (const [texto, botao] of avisos) { texto.textContent = ligada ? 'Medimos o uso com o Google Analytics, sem pedir seu nome. ' : 'Medição de uso desligada nos jogos do Ton. '; botao.textContent = ligada ? 'Desligar' : 'Ligar'; botao.setAttribute('aria-label', (ligada ? 'Desligar' : 'Ligar') + ' a medição de uso'); } };
  const muda = liga => { ligada = liga; comeca(); pinta(); };

  window.Medicao = {
    mede: () => vale && ligada && !parada,
    // cada par nome e valor vai uma vez por abertura da página; o começo, uma vez só
    envia(nome, dados = {}) { const k = nome === 'comecou_a_jogar' ? nome : nome + JSON.stringify(dados); if (!vale || !ligada || parada || !comecou || ja.has(k)) return; ja.add(k); gtag('event', nome, { jogo, ...dados }); },
    pausa(sim) { if (parada !== !!sim) { parada = !!sim; comeca(); } }, // o jogo está jogando sozinho: nada sai
    // aviso com o botão de desligar; fora do link oficial não há o que avisar
    aviso(lugar) {
      if (!vale || !lugar) return; const texto = document.createElement('span'), botao = document.createElement('button'); botao.type = 'button';
      botao.onclick = () => { try { if (ligada) localStorage.setItem(CHAVE, 'nao'); else localStorage.removeItem(CHAVE); } catch (e) {} muda(!ligada); };
      lugar.append(texto, botao); lugar.hidden = false; avisos.push([texto, botao]); pinta();
    },
  };
  addEventListener('storage', e => { if (e.key === CHAVE) muda(e.newValue !== 'nao'); }); // desligou em outra aba
  // depois dos programas da página: a Voz do Céu avisa antes disso se já abriu no automático
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comeca); else comeca();
})();
