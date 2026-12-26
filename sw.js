// O Chrome ainda pede um service worker que responda pedidos para oferecer a instalação dentro da página.
// Este não guarda nada: a página vem sempre da rede, já conferida com o servidor, para ninguém ficar preso numa versão velha.
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return; // o resto segue o caminho normal do navegador
  e.respondWith(fetch(new Request(e.request, { cache: 'no-cache' })).catch(() => new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LabirinTON</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#070a10;color:#f4f8fc;font:600 20px system-ui;text-align:center"><p>Sem internet agora.<br>A sua partida continua guardada neste aparelho.<br><br><a href="" style="display:inline-block;padding:14px 26px;border-radius:14px;background:#2f9e44;color:#fff;text-decoration:none">Tentar de novo</a></p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
