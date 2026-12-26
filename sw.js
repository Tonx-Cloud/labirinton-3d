// Guarda o jogo no aparelho para abrir sem internet. Com internet, a página vem sempre da rede: versão nova chega na hora, como antes.
// O jogo é baixado inteiro e conferido arquivo por arquivo, numa gaveta com o nome da versão: ou está completo, ou não é usado.
// Falas e músicas são guardadas conforme tocam. Aqui ninguém encosta nas partidas (localStorage e IndexedDB).
// pacote:inicio (preenchido por offline.py; vazio, nada é guardado e o jogo só abre com internet)
const VERSAO = 'bf65bf1f30', ARQUIVOS = {"antidotos.js?v=10feb2648a":"462626de2c804f99","caminhos.js?v=10feb2648a":"dc8f3b22dd92a8a0","carac.js?v=10feb2648a":"8b67334e2263d4aa","evolucao.html":"9f4ab6cc6ff35e2a","guia.js?v=10feb2648a":"1da394902425df1e","icone-192.png":"d3c8e4545644d40d","icone-512.png":"a08550081bae7e26","icone-mascara-512.png":"7d1fc95e3df2ace7","icone.svg":"f3e9f5d3435324d8","improvisa.js?v=10feb2648a":"9317e8e9a8f79a18","index.html":"7915eea9ad93716f","lotes.js?v=10feb2648a":"7ba731fb634d9f87","magia.js?v=10feb2648a":"018e3b839fa54fbd","manifest.webmanifest":"8831abc8b08ab31a","mapas.js?v=10feb2648a":"355576d1c00bedec","motor.js?v=10feb2648a":"1e840c577fbd690c","retratos2d.js?v=10feb2648a":"092013906e171b5e","robo.js?v=10feb2648a":"6fb3bc5a5e6fea78","selecao.js?v=10feb2648a":"29771b65df2e4afc","sons.json":"867b7fc1fc5eb260","tela-abas.js?v=10feb2648a":"052e12ec2612057b","tela-abre.js?v=10feb2648a":"8ca910f933bcba38","tela-caminhos.js?v=10feb2648a":"07135b55cfddc81f","tela-comeco.js?v=10feb2648a":"29ef5954e77b9272","tela-guia.js?v=10feb2648a":"2584d8187127f608","torres.js?v=10feb2648a":"27f681c670ae99ef","arte/abre-bichos.webp":"5cc62cf76dc70ab8","arte/abre-torres.webp":"e19a8de7bf31e63d","jogo/aparelho.js?v=10feb2648a":"cd378075afe535f0","jogo/bichos3d.js?v=10feb2648a":"f78693040c3af2ca","jogo/camera.js?v=10feb2648a":"d1ccdfee142687db","jogo/cardhorda.js?v=10feb2648a":"03fde868d1be8fea","jogo/cardtorre.js?v=10feb2648a":"ddc825c7bb9a108b","jogo/cena.js?v=10feb2648a":"9ec5ebb21583f5bc","jogo/chefes3d.js?v=10feb2648a":"e097f5cc66276aab","jogo/clareira.js?v=10feb2648a":"a3d9eaabdb93be2b","jogo/corpos100.js?v=10feb2648a":"3c2c4ad432a51086","jogo/efeitos.js?v=10feb2648a":"0af7ba44dc2f6ddc","jogo/especiais3d.js?v=10feb2648a":"3ad042c1bd60686b","jogo/estatua.js?v=10feb2648a":"992904cf1ed43fe3","jogo/estilo.js?v=10feb2648a":"4fc40b8f001bfbaa","jogo/falas.js?v=10feb2648a":"1bcce0630b00b18d","jogo/fundo.js?v=10feb2648a":"b60a99b91050d4e2","jogo/galeria.js?v=10feb2648a":"445200b2cceba928","jogo/imagem.js?v=10feb2648a":"03673a43737dcba8","jogo/kit.js?v=10feb2648a":"157a506ab3f8ddc6","jogo/ligacao.js?v=10feb2648a":"f8b324732d7274ce","jogo/locutor.js?v=10feb2648a":"d1ac5be5d254a498","jogo/main.js?v=10feb2648a":"eb3047f91592f647","jogo/mundos3d.js?v=10feb2648a":"15ba6a63c2467c00","jogo/painel.js?v=10feb2648a":"a50b2920e6f1f1e4","jogo/paridade.js?v=10feb2648a":"c48270cdea85755e","jogo/pensador.js?v=10feb2648a":"71373ec546e3516b","jogo/portoes.js?v=10feb2648a":"280edcab610b4a82","jogo/previsao.js?v=10feb2648a":"f9c99f0b177a000d","jogo/recolher.js?v=10feb2648a":"77e86b104883082b","jogo/rota3d.js?v=10feb2648a":"7e45ebd9704324f9","jogo/som.js?v=10feb2648a":"4d0906955320ad8d","jogo/tamanhos100.js?v=10feb2648a":"9112b4afb0788f05","jogo/temas.js?v=10feb2648a":"e9b1cc679a6bdcb8","jogo/timbres.js?v=10feb2648a":"70db2f0a424d3527","jogo/torres3d.js?v=10feb2648a":"b2fadfa0cc7feab7","jogo/tutorial.js?v=10feb2648a":"f4ae8608ee872cf1","vendor/three.module.min.js?v=10feb2648a":"8da856fd9ddfe38f"};
// pacote:fim
// o domínio é dividido com outros projetos: só mexe em gaveta com estes nomes
const JOGO = 'labirinton3d-jogo-', MEU = JOGO + VERSAO, SOM = 'labirinton3d-som', COMPLETO = 'guardado-inteiro', VELHAS = 'versoes-velhas';
const ESPERA = 4000, FOLGA = 30e6; // quanto a rede pode demorar antes de abrir a cópia guardada; espaço que os sons deixam livre para as partidas
const PASTA = new URL('./', location.href), CAMINHOS = new Set(Object.keys(ARQUIVOS).map(a => a.split('?')[0]));
const nada = () => undefined, dorme = ms => new Promise(r => setTimeout(r, ms)), semLugar = e => !!e && e.name === 'QuotaExceededError';

// ---------- baixar o jogo ----------
let inteiro = false, baixando = null;
async function pronto() { try { return inteiro || (inteiro = !!VERSAO && await caches.has(MEU) && !!await (await caches.open(MEU)).match(COMPLETO)); } catch (e) { return false; } }
const impressao = async corpo => [...new Uint8Array(await crypto.subtle.digest('SHA-256', corpo))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
async function pega(gaveta, url, soma) {
  if (await gaveta.match(url)) return; // o que já desceu antes de a rede cair não desce de novo
  // o arquivo que não mudou vem da gaveta da versão anterior; o servidor pode ainda estar entregando o velho: só entra o que confere
  for (const busca of [() => caches.match(url), () => fetch(url), () => fetch(url, { cache: 'reload' })]) {
    const r = await busca(); if (!r) continue; if (!r.ok) throw Error(url + ': ' + r.status);
    const corpo = await r.arrayBuffer(); if (await impressao(corpo) === soma) return gaveta.put(url, new Response(corpo, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } }));
  }
  throw Error('não confere: ' + url);
}
async function baixaTudo() {
  const gaveta = await caches.open(MEU), fila = Object.entries(ARQUIVOS); let erro = null;
  const um = async () => { for (let x; !erro && (x = fila.shift());) try { await pega(gaveta, ...x); } catch (e) { erro = erro || e; } };
  await Promise.all(Array.from({ length: 6 }, um)); if (erro) throw erro;
  await gaveta.put(COMPLETO, new Response('1')); inteiro = true;
}
function baixa() {
  if (!VERSAO) return Promise.reject(Error('sem pacote'));
  if (!baixando) baixando = baixaTudo().catch(async e => { // sem lugar: os sons saem para caber o jogo; se nem assim couber, devolve o espaço
    if (!semLugar(e)) throw e;
    try { if (!await caches.delete(SOM)) throw e; await baixaTudo(); } catch (e2) { if (semLugar(e2)) await caches.delete(MEU); throw e2; }
  }).finally(() => { baixando = null; });
  return baixando;
}
// ---------- tirar o que ficou velho ----------
// Velho é o que já existia quando esta versão assumiu. A lista fica anotada: sem ela, daria para confundir com a próxima versão, que pode estar baixando
const anotaVelhas = async () => { const l = (await caches.keys()).filter(n => n.startsWith(JOGO) && n !== MEU); await (await caches.open(MEU)).put(VELHAS, new Response(JSON.stringify(l))); };
async function limpa() {
  if (!await pronto()) return; const g = await caches.open(MEU), nota = await g.match(VELHAS); if (!nota) return;
  for (const n of await nota.json()) await caches.delete(n);
  if (await caches.has(SOM)) { const valem = new Set(Object.entries(await listaDeSons()).map(([a, h]) => new URL(a + '?h=' + h, PASTA).href)), t = await caches.open(SOM); for (const k of await t.keys()) if (!valem.has(k.url)) await t.delete(k); }
  await g.delete(VELHAS);
}

// versão nova que não desceu inteira: a anterior continua valendo e o navegador tenta de novo na próxima visita. Sem anterior, entra assim mesmo e o jogo segue só pela internet
addEventListener('install', e => e.waitUntil(baixa().catch(erro => { if (VERSAO && registration.active) throw erro; }).then(() => skipWaiting())));
// com janela aberta ainda na versão velha, a limpeza fica para a próxima vez que a página abrir
addEventListener('activate', e => e.waitUntil((async () => { await clients.claim(); if (VERSAO) try { await anotaVelhas(); if (!(await clients.matchAll({ type: 'window' })).length) await limpa(); } catch (erro) {} })()));
// a página pergunta se o jogo está guardado; se faltou algo, é a hora de completar
addEventListener('message', e => { if (e.data !== 'guardado?') return; const diz = v => e.source && e.source.postMessage({ guardado: v });
  e.waitUntil((async () => { if (await pronto()) return diz(true); diz(false); try { await baixa(); diz(true); } catch (erro) {} })()); });

// ---------- responder ----------
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== PASTA.origin || !u.pathname.startsWith(PASTA.pathname)) return;
  const caminho = u.pathname.slice(PASTA.pathname.length);
  if (r.mode === 'navigate') return e.respondWith(pagina(e, caminho || 'index.html'));
  if (/^(falas|musica)\/[^/]+$/.test(caminho)) return e.respondWith(som(e, caminho));
  if (CAMINHOS.has(caminho)) e.respondWith(arquivo(r, caminho, u.search)); // o resto segue o caminho normal do navegador
});
const guardado = (url, o) => caches.open(MEU).then(g => g.match(url, o)).catch(nada);
// a rede, se responder a tempo; senão a cópia guardada; sem cópia, espera a rede
async function redeOuCopia(rede, copia) {
  const r = await Promise.race([rede.catch(nada), dorme(ESPERA)]); if (r && (r.ok || r.type === 'opaqueredirect')) return r;
  return await copia() || rede;
}
async function pagina(e, nome) {
  e.waitUntil(limpa().catch(nada)); const rede = fetch(new Request(e.request, { cache: 'no-cache' })); rede.catch(nada);
  try { return ARQUIVOS[nome] && await pronto() ? await redeOuCopia(rede, () => guardado(nome)) : await rede; } catch (erro) { return semInternet(); }
}
// o carimbo ?v= diz de que versão é o pedido: o da minha sai da gaveta; o de outra nunca recebe arquivo meu
async function arquivo(r, caminho, busca) {
  if (ARQUIVOS[caminho + busca] && busca) return await guardado(caminho + busca) || fetch(r);
  if (/[?&]v=/.test(busca)) return await caches.match(r.url).catch(nada) || fetch(r);
  const rede = fetch(r); rede.catch(nada); return await pronto() ? redeOuCopia(rede, () => guardado(caminho, { ignoreSearch: true })) : rede;
}

// ---------- falas e músicas ----------
let sons = null, cheio = false;
const listaDeSons = async () => sons || (await pronto() ? sons = await (await guardado('sons.json')).json() : {});
async function cabe() { if (cheio) return false; try { const { quota, usage } = await navigator.storage.estimate(); return quota - usage > FOLGA; } catch (e) { return true; } }
const inicioFim = (faixa, total) => { const [, a, b] = /bytes=(\d*)-(\d*)/.exec(faixa) || [0, '0', '']; return a ? [+a, b ? Math.min(+b, total - 1) : total - 1] : [Math.max(0, total - b), total - 1]; };
const parte = (corpo, de, ate, total, tipo) => new Response(corpo, { status: 206, headers: { 'Content-Type': tipo || 'audio/mpeg', 'Content-Range': `bytes ${de}-${ate}/${total}`, 'Content-Length': String(ate - de + 1), 'Accept-Ranges': 'bytes' } });
// o tocador pede pedaços do arquivo (Range); a gaveta só guarda inteiro, então o corte é feito aqui
async function corta(r, faixa) {
  if (!faixa) return r; const b = await r.blob(), [de, ate] = inicioFim(faixa, b.size);
  return de > ate ? new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + b.size } }) : parte(b.slice(de, ate + 1), de, ate, b.size, r.headers.get('Content-Type'));
}
async function som(e, caminho) {
  const faixa = e.request.headers.get('range'); let gaveta = null, chave = null;
  try { const h = (await listaDeSons())[caminho]; if (h) { chave = caminho + '?h=' + h; gaveta = await caches.open(SOM); const r = await gaveta.match(chave); if (r) return corta(r, faixa); } } catch (erro) { gaveta = null; }
  try {
    if (!gaveta || !await cabe()) return await fetch(e.request);
    const r = await fetch(e.request.url); if (r.status !== 200) return r;
    e.waitUntil(gaveta.put(chave, r.clone()).catch(erro => { if (semLugar(erro)) cheio = true; }));
    const total = +r.headers.get('Content-Length'); if (faixa && /bytes=0-$/.test(faixa) && total && !r.headers.get('Content-Encoding')) return parte(r.body, 0, total - 1, total, r.headers.get('Content-Type')); // toca enquanto baixa
    return corta(r, faixa);
  } catch (erro) { // sem internet: a fala fica muda; no lugar da música que falta toca outra que já esteja aqui, senão o rodízio pararia nela
    if (gaveta && caminho.startsWith('musica/')) { const k = (await gaveta.keys()).find(k => k.url.includes('/musica/')), r = k && await gaveta.match(k); if (r) return corta(r, faixa); }
    return new Response(null, { status: 504 });
  }
}
const semInternet = () => new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LabirinTON</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#070a10;color:#f4f8fc;font:600 20px system-ui;text-align:center"><p>Sem internet agora.<br>O jogo ainda não terminou de ser guardado neste aparelho.<br>Abra uma vez com internet e espere o aviso na tela inicial.<br>As suas partidas não foram mexidas.<br><br><a href="" style="display:inline-block;padding:14px 26px;border-radius:14px;background:#2f9e44;color:#fff;text-decoration:none">Tentar de novo</a></p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
