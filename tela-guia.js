// Guia dos inimigos na tela, igual no 2D e no 3D: grade de 2 colunas, um card por bicho com quantos já pegou e quanto falta.
// Tocar no card abre as informações. A contagem e o ouro ficam na simulação; aqui só se mostra.
(function () {
  const { fichas, visiveis, situacao, bonus, TORRES, ouroT } = window.GUIA, { MUNDOS, T } = window.CAR; let L = null, aba = 0, aberto = null, antes = null, some = 0; const fila = [], fotos = {};
  document.head.insertAdjacentHTML('beforeend', `<style>
#guia{position:fixed;inset:0;z-index:80;background:#070c14;color:#f4f8fc;font:600 17px/1.3 system-ui,sans-serif;display:flex;flex-direction:column}
#guia *{box-sizing:border-box}#guia header{display:flex;align-items:center;gap:12px;padding:12px 16px;padding-top:max(12px,env(safe-area-inset-top));border-bottom:1px solid #2b3c51}
#guia h2{margin:0;font-size:24px;flex:1}#guia header small{color:#cfdbe8;font-size:16px}
#guia button{font:inherit;color:inherit;cursor:pointer;position:static;float:none;width:auto;height:auto;margin:0}
#guia .g-x{width:48px;height:48px;border-radius:12px;border:1px solid #50667f;background:#22344a;font-size:22px;padding:0;flex:none}
:is(.movel #guia,#guia.dedo) .g-x{width:66px;height:66px;font-size:28px}#guia .g-abas{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:10px 16px;flex:none}#guia .g-abas button{white-space:nowrap;min-height:44px;padding:0 14px;border-radius:22px;border:2px solid #3a4d63;background:#121d2a;font-weight:700}#guia .g-abas button[hidden]{display:none}#guia .g-abas button.on{border-color:var(--c,#ffd43b);color:var(--c,#ffd43b)}
#guia .g-corpo{flex:1;overflow-y:auto;padding:6px 16px 28px;width:100%;max-width:760px;margin:0 auto}
#guia .g-grade{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#guia .g-card{display:block;text-align:center;padding:10px 10px 12px;border-radius:16px;border:2px solid #5b7796;background:#1d2d42;min-width:0}#guia .g-card.feito{border-color:#ffd43b}
#guia .g-card .g-foto,#guia .g-ficha .g-foto{background:radial-gradient(ellipse 58% 56% at 50% 56%,color-mix(in srgb,color-mix(in srgb,var(--h,#fff) 50%,#fff) 34%,#0000),#0000)}#guia .g-foto{height:104px;display:flex;align-items:center;justify-content:center}#guia .g-foto canvas{max-width:100%;height:100%;width:auto;object-fit:contain}
#guia .g-card b{display:block;font-size:18px;line-height:1.15;min-height:2.3em}#guia .g-tem{display:block;margin-top:4px;color:#cfdbe8}#guia .g-tem i{font-style:normal;font-weight:800;color:#f4f8fc;font-size:21px}
#guia .g-barra{display:block;height:8px;border-radius:4px;background:#0a121c;box-shadow:0 0 0 1px #5b7796;margin:7px 0;overflow:hidden}#guia .g-barra i{display:block;height:100%;background:var(--c,#51cf66)}
#guia .g-falta{display:block;font-size:16px;color:#ffd43b;font-weight:700}#guia .g-falta.nao{color:#aebccb}
#guia .g-ficha{position:absolute;inset:0;background:#05080dcc;display:flex;align-items:flex-end;justify-content:center}#guia .g-ficha>div{width:100%;max-width:760px;max-height:88%;overflow-y:auto;background:#152131;border-radius:22px 22px 0 0;border-top:3px solid var(--c);padding:16px 20px 28px}
#guia .g-ficha .g-foto{height:clamp(170px,44vh,340px);position:relative}#guia .g-palco{position:absolute;inset:0 70px}#guia .g-palco canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#guia .g-ficha .g-seta{position:absolute;top:50%;width:64px;height:64px;margin-top:-32px;padding:0;border-radius:14px;border:2px solid #50667f;background:#22344a;font-size:30px;line-height:1}#guia .g-ficha .g-seta.vai{right:0}#guia .g-ficha .g-seta.volta{left:0}#guia .g-ficha h2{text-align:center;color:var(--c);font-size:27px}#guia .g-ficha h3{margin:16px 0 4px;font-size:18px;color:#9ec5ff;background:none;padding:0}#guia .g-ficha p{margin:4px 0;font-size:18px}#guia .g-ficha .g-x{float:right;position:sticky;top:0;z-index:2}
#guia .g-meta{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid #2b3c51;font-size:18px}#guia .g-meta.ok{color:#8ce99a;background:none}.movel #guia:not(.loja) :is(header small,.g-falta,.g-tem,.g-card b,.g-ficha p,.g-meta,.g-ficha h3,.g-ref p,.g-ref p.nota,.g-abas button){font-size:18.6px}.movel #guia:not(.loja) .g-abas button{min-height:62px}.movel #guia:not(.loja) .g-tem i{font-size:22px}
#guia .g-ref{border:2px solid #5b7796;border-radius:16px;background:#1d2d42;padding:12px 14px;margin-bottom:12px}#guia .g-ref h3{margin:0 0 4px;font-size:21px;color:#ffd43b;background:none;padding:0}#guia .g-ref p{margin:4px 0}#guia .g-ref p.nota{color:#aebccb;font-size:16px}
#guia .g-ref button{display:block;width:100%;min-height:58px;margin-top:8px;border-radius:14px;border:2px solid #50667f;background:#22344a;font-weight:800;font-size:19px}#guia .g-ref button.sim{background:#23803a;border-color:#8ce99a}#guia .g-ref button.fogo{background:#c2410c;border-color:#ffa94d}#guia .g-ref button:disabled{opacity:.45;cursor:default}
#guia .g-medalhas{display:flex;flex-wrap:wrap;gap:8px}#guia .g-medalhas span{border:2px solid #3a4d63;border-radius:12px;padding:5px 10px;white-space:nowrap;font-weight:800}
/* mostradores: todos iguais, o símbolo e o número ao lado, na mesma caixa */
#topo .stats>span{display:inline-flex;align-items:center;justify-content:center;gap:.18em;cursor:pointer;position:relative}#topo .stats i.s{font-style:normal;font-size:1.05em;line-height:1;padding:0;flex:none}#topo .stats i.s.gasto{filter:grayscale(1);opacity:.55}#topo .stats i.s svg{display:block;width:1.5em;height:1.5em;margin:-.3em -.1em}
#topo .stats>#s-wave,#topo .stats>#s-lives,#topo .stats>#s-cor{color:#fdeac4}#s-lives i.s{color:#ff8d80}#s-cor i.s{color:#8fe08c}#s-wave:has(.xp)>:is(i.s,b){position:relative;top:-3px}
#vem{position:absolute;z-index:5;box-sizing:border-box;overflow:hidden;padding:3px 8px;background:#101b29;border:2px solid var(--c,#8ce99a);border-radius:12px;color:#fff;font:600 18.6px/1.18 system-ui,sans-serif;cursor:pointer}#vem.rei{--c:#ffd43b}#vem .v-p{display:flex;align-items:center;gap:8px;min-height:44px}#vem .v-p>div{flex:1;min-width:0}#vem canvas{flex:none;width:46px;height:46px}#vem b{display:block;color:var(--c,#8ce99a);font-weight:800}
#vem.fila .v-p+.v-p{margin-top:6px;padding-top:6px;border-top:1px solid #33445a}#vem.alto{display:flex;align-items:center}#vem.alto .v-p{flex-direction:column;gap:2px;width:100%;text-align:center}#vem.alto .v-p>div{flex:none;width:100%}.vertical:not(.movel) #vem{font-size:34px}.vertical:not(.movel) #vem canvas{width:84px;height:84px}
#cbst{position:fixed;z-index:31;box-sizing:border-box;width:350px;padding:12px 14px;background:#0c141f;border:3px solid var(--c,#ffd43b);border-radius:18px;color:#f4f8fc;font:600 19px/1.3 system-ui,sans-serif;box-shadow:0 12px 40px #000c;cursor:pointer}#cbst b.n{display:block;font-size:1.25em;color:var(--c,#ffd43b)}#cbst p{margin:4px 0 8px}#cbst dl{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:0}#cbst dt{color:#b9c8d8}#cbst dd{margin:0;font-weight:800;text-align:right}.vertical:not(.movel) #cbst{width:640px;font-size:34px}
#boosters button{-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
#mostra{position:absolute;z-index:14;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 14px;background:#101b29;border:3px solid #ffd43b;border-radius:14px;color:#fff;font:600 18px/1.22 system-ui,sans-serif;box-shadow:0 8px 24px #000b}#mostra>div{flex:1 1 60%;min-width:0}#mostra b{display:block;font-size:1.3em;line-height:1.15;color:#ffd43b}#mostra button{flex:1 0 auto;min-height:48px;padding:0 14px;border-radius:12px;border:2px solid #8ce99a;background:#23803a;color:#fff;font:800 1em system-ui,sans-serif;cursor:pointer}
.movel #mostra{font-size:20px}.movel #mostra button{min-height:62px}.vertical #mostra{font-size:36px;padding:14px 26px}.vertical #mostra button{min-height:120px}.live:not(.vertical) #mostra{font-size:24px}
#s-money.pode::after,#s-wave.brava::before,#s-rec.medalha::after{position:absolute;font-size:13px;line-height:1;pointer-events:none}#s-money.pode::after{content:'⚒';color:#fff;right:-2px;bottom:-3px;text-shadow:0 0 3px #000}#s-wave.brava{color:#ffa94d!important;box-shadow:0 0 0 2px #ff922b}#s-wave.brava::before{content:'🔥';left:-3px;top:-3px}#s-rec.medalha::after{content:attr(data-m);right:-2px;bottom:-4px;font-size:16px}
.g-abre{display:block;width:100%!important;height:auto!important;position:static!important;float:none!important;margin:14px 0 4px!important;padding:12px!important;border-radius:12px!important;border:2px solid #ffd43b!important;background:#22344a!important;color:#ffd43b!important;font:800 1.05em system-ui,sans-serif!important;cursor:pointer}
.vertical #guia{zoom:1.75}
/* loja: vitrine de torres. Medidas para o quadro de 540 do celular, que encolhe para caber no aparelho */
#guia header .l-caixa{display:none;align-items:center;gap:8px;padding:6px 14px;border-radius:14px;background:#0b131d;font-size:27px;font-weight:800;color:#ffd43b}#guia.loja header .l-caixa{display:flex}#guia.loja header small{display:none}#guia .l-caixa svg{width:28px;height:28px}
#guia.loja .g-abas button{min-height:66px;font-size:20px}#guia.loja header{padding-bottom:4px}#guia.loja .g-corpo{max-width:1010px;padding:8px 12px 24px}#guia .l-aviso{margin:2px 4px 10px;font-size:20px;text-align:center;color:#cfdbe8}
#guia .l-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(228px,1fr));gap:12px}#guia .l-grade.evos{grid-template-columns:repeat(auto-fill,minmax(440px,1fr))}
#guia .m-n{display:block;margin:8px 0 4px;font-size:18.6px;font-weight:700;color:#cfdbe8}#guia .l-card{display:flex;flex-direction:column;min-width:0;padding:8px;border:2px solid #5b7796;border-radius:16px;background:#1d2d42;position:relative}#guia .l-card.pode{border-color:#ffd43b}
#guia .l-card h3{margin:0;padding:0 4px 4px;font-size:26px;line-height:1.15;color:#ffd43b;background:none;display:flex;justify-content:space-between;align-items:center}#guia .l-card h3 small{font-size:19.6px;font-weight:700;color:#cfdbe8}
#guia .l-nicho{position:relative;height:138px;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse 58% 62% at 36% 58%,color-mix(in srgb,var(--f) 62%,#0000),#0000),#0b131d;box-shadow:inset 0 -5px 0 var(--f),inset 0 6px 14px #000a}
#guia .l-foto{position:absolute;left:0;top:0;width:142px;height:138px}#guia .l-foto canvas{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 5px 4px #0009)}
#guia .l-nums{position:absolute;right:8px;top:6px;bottom:8px;width:98px;display:flex;flex-direction:column;justify-content:space-evenly;text-align:right}#guia .l-nums span{display:block;font-size:19.6px;line-height:1.05;color:#e6edf5;text-shadow:0 1px 2px #000,0 0 6px #000}#guia .l-nums b{display:block;font-size:26px;color:#fff}
#guia .l-card p{margin:0;padding:6px 4px;min-height:58px;font-size:20px;line-height:1.15;display:flex;align-items:center}#guia .evos .l-card p{min-height:0}
#guia .l-trava{position:absolute;left:5px;top:5px;width:36px;height:36px;filter:drop-shadow(0 2px 2px #000)}
#guia .l-card.presa .l-foto canvas,#guia .l-est.presa canvas{filter:brightness(.78) saturate(.85) drop-shadow(0 5px 4px #0009)}
#guia .l-bt{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:66px;margin-top:auto;padding:4px 10px;border-radius:14px;border:2px solid #50667f;background:#22344a;color:#fff;font-size:24px;font-weight:800;line-height:1.05;position:relative;text-align:center}#guia .l-bt svg{width:30px;height:30px;flex:none}#guia .l-bt b{font-size:30px}
#guia button.l-bt:disabled{opacity:1}#guia .l-bt.pode{background:#23803a;border-color:#8ce99a}#guia .l-bt.falta{background:#1a2431;color:#ffc9b5;flex-wrap:wrap;gap:0 9px;padding-bottom:14px}#guia .l-bt.falta b{color:#ffd43b}#guia .l-bt.falta i{position:absolute;left:12px;right:12px;bottom:7px;height:7px;border-radius:4px;background:linear-gradient(90deg,#ffd43b var(--p),#000a 0)}
#guia .l-bt.presa{background:#1a2431;color:#e6edf5}#guia .l-bt.tem{border-color:#0000;background:#12341d;color:#a5f0b5}
#guia .l-est{flex:1 1 0;min-width:0;text-align:center;position:relative}#guia .l-fila{display:flex;gap:7px}#guia .l-est .l-nicho{height:112px;background:radial-gradient(ellipse 70% 62% at 50% 58%,color-mix(in srgb,var(--f) 62%,#0000),#0000),#0b131d}#guia .l-est .l-foto{width:100%;height:108px}
#guia .l-est em{position:absolute;left:5px;top:4px;min-width:27px;height:27px;border-radius:14px;background:#000b;color:#fff;font:800 19.6px/27px system-ui,sans-serif}#guia .l-est small{display:flex;align-items:center;justify-content:center;min-height:44px;font-size:19.6px;line-height:1.05;font-weight:700}#guia .l-est .l-trava{left:auto;right:3px;top:4px;width:30px;height:30px}#guia .l-card p.l-custa{min-height:0;padding:0 4px 7px;display:block;white-space:nowrap;font-size:19.6px;font-weight:700}#guia .l-custa b{font-size:23px;color:#ffd43b}#guia .l-nums b small{font-size:19.6px;font-weight:700}#guia .evos .l-card p.l-nivel{padding:0 4px 7px;display:block}#guia .l-nivel b{font-size:22px;color:#fff}#guia .evos .l-card p.l-so{padding:0 4px 8px;gap:7px;justify-content:center}#guia .l-so svg{width:24px;height:24px;flex:none}
/* reforços: o mesmo cartão da loja, com as torres e o bicho que cada um envolve */
#guia.loja .g-abas button{flex:1 0 auto}#guia.loja .g-ref{max-width:760px;margin:0 auto 12px}#guia.loja .g-ref h3{font-size:26px}#guia.loja .g-ref p{font-size:20px;line-height:1.2;margin:8px 0}#guia .r-cena{display:flex;align-items:center;gap:10px;height:112px;padding:0 14px 0 6px;--f:#ffd43b}#guia .r-cena .l-foto,#guia .r-par .l-foto{position:relative;flex:0 1 92px;min-width:0;width:auto;height:104px}#guia .r-cena .g-foto{height:104px;flex:0 0 130px}#guia .r-num{margin-left:auto;text-align:right;font-size:19.6px;line-height:1.1;text-shadow:0 1px 2px #000}#guia .r-num b{display:block;font-size:30px;color:#fff}
#guia .r-golpes{display:grid;grid-template-columns:repeat(auto-fill,minmax(228px,1fr));gap:12px;margin:10px 0}#guia .r-golpes .l-card h3{font-size:23px}#guia .r-golpes .l-card p{align-items:flex-start}#guia .r-par{display:flex;align-items:center;justify-content:center;gap:2px;height:112px;background:linear-gradient(90deg,color-mix(in srgb,var(--f) 50%,#0000),color-mix(in srgb,var(--f2) 50%,#0000)),#0b131d}#guia .r-par>i{font:900 30px/1 system-ui,sans-serif;color:#fff;text-shadow:0 0 5px #000}#guia .r-par em{position:absolute;right:6px;top:6px;padding:2px 9px;border-radius:12px;background:#000c;font:800 19.6px/1.2 system-ui,sans-serif;color:#a5f0b5}
#guia.loja .g-medalhas span{font-size:20px}#guia.loja .g-ref button{min-height:66px;font-size:24px}#guia.loja .g-ref button.l-bt{display:flex}#guia.loja .g-ref .l-bt.falta{opacity:1}
/* compra feita: a torre salta e o selo carimba o cartão */
#guia .l-card.nova .l-foto canvas{animation:l-pula .7s cubic-bezier(.3,1.6,.5,1)}#guia .l-card.nova::after{content:'✔ Liberada!';position:absolute;left:50%;top:38%;z-index:2;padding:8px 18px;border:4px solid #fff;border-radius:12px;background:#2b8a3e;color:#fff;font-size:29px;font-weight:900;white-space:nowrap;pointer-events:none;animation:l-selo 1.5s ease-out both}
@keyframes l-pula{0%{transform:translateY(26px) scale(.6)}60%{transform:translateY(-10px) scale(1.12)}100%{transform:none}}@keyframes l-selo{0%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(2.2)}16%,72%{opacity:1;transform:translate(-50%,-50%) rotate(-9deg) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) rotate(-9deg) scale(1)}}
@media (prefers-reduced-motion:reduce){#guia .l-card.nova .l-foto canvas{animation:none}}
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
  const abas = [['⚒ Reforços', 'extras', '#ffd43b'], ['Loja', 'loja', '#38d9a9'], ['Evoluções', 'evos', '#38d9a9'], ['Hordas 1 a 50', f => (f.grupo === 'antes' || f.grupo === 'sel') && f.n <= 50, '#8ce99a'], ['Hordas 51 a 100', f => (f.grupo === 'antes' || f.grupo === 'sel') && f.n > 50, '#ffd43b'], ...MUNDOS.map((m, i) => [m.nome, f => f.grupo === i, m.cor, 1]), ['Torres', null, '#38d9a9']];
  const g = () => L.estado().guia || {}, inteiro = GRANA, ouro = v => '$' + GRANA(v), quando = f => f.ate === f.n ? 'horda ' + f.n : f.ate ? `hordas ${f.n} a ${f.ate}` : `a partir da horda ${f.n}`;
  const passou = f => f.ate && L.estado().wave > f.ate;
  function foto(f) { const k = f.id; if (!fotos[k]) fotos[k] = L.retrato(f); const c = document.createElement('canvas'); c.width = fotos[k].width; c.height = fotos[k].height; c.getContext('2d').drawImage(fotos[k], 0, 0); if (fotos[k].copias) fotos[k].copias.push(c); return c; }
  // a luz atrás do bicho é da cor do lote dele: bicho escuro não some no cartão escuro
  const luz = f => (window.LOTES[f.lote] || [])[2] || '#ffffff';
  function resumo(f) {
    const s = situacao(f, g()[f.id], g());
    return { s, html: `<span class="g-tem">Já pegou <i>${inteiro(s.tem)}</i></span><span class="g-barra">${s.tem ? `<i style="width:${Math.min(100, 100 * s.tem / s.meta)}%"></i>` : ''}</span><span class="g-falta ${s.falta && passou(f) ? 'nao' : ''}">${!s.falta ? '★ Completo' : passou(f) ? 'Já passou nesta partida' : `${s.falta === 1 ? 'Falta' : 'Faltam'} ${inteiro(s.falta, 1)} para ${ouro(s.ouro)}`}</span>` };
  }
  const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { olho.unobserve(e.target); fila.push(e.target); if (fila.length === 1) requestAnimationFrame(revela); } }, { rootMargin: '250px' }) : null;
  // um retrato de bicho por quadro: montar todos de uma vez travaria o celular
  function revela() { const q = fila.shift(); if (q && q.isConnected) q.append(foto(q.f)); if (fila.length) requestAnimationFrame(revela); }
  // ---------- reforços: têmpera, horda brava, golpes combinados e medalhas ----------
  const DUPLAS = [['avalanche', 'Avalanche', 'ice', 'cannon', 'Bola de neve que explode e prende os comuns por 1\u00a0s'], ['estilhaco', 'Estilhaço', 'ice', 'sniper', 'Quebra um bicho no gelo e os cacos ferem os vizinhos'], ['nevasca', 'Nevasca', 'ice', 'push', 'O vento leva o gelo a todos no alcance por 3\u00a0s'], ['maldita', 'Flechas malditas', 'arrow', 'mage', 'Por 5\u00a0s as flechas passam a fraqueza do Mago']];
  const MEDALHA = { ouro: '🥇', prata: '🥈', bronze: '🥉' };
  const botaoRef = (acao, classe, texto, preso) => `<button data-ref="${acao}" class="${classe}" ${preso ? 'disabled' : ''}>${texto}</button>`;
  const chaveExtras = S => { const e = S.extras; return e ? JSON.stringify([(S.boosters || []).map(b => [b.cargas, (b.melhora || []).map(m => [m.tem, S.money >= m.preco]), S.wave < b.unlock]), S.money >= e.tempera_preco, e.tempera, e.brava, e.brava_agora, e.duplas, e.pares.map(p => p[0]), e.medalhas, e.bloco, S.wave, S.phase, S.humano, S.wave >= e.brava_de - (S.phase === 'running' ? 1 : 0)]) : ''; };
  function reforcos() {
    const S = L.estado(), e = S.extras; if (!e) return '<div class="g-ref"><p>Os reforços aparecem quando o jogo for atualizado.</p></div>';
    const auto = !S.humano, vem = S.wave + (S.phase === 'running' ? 1 : 0), cedo = vem < e.brava_de, medalhas = Object.entries(e.medalhas).sort((a, b) => a[0] - b[0]), [ini, fim, perdas, vale] = e.bloco, preco = e.tempera_preco, pode = S.money >= preco;
    const foto1 = (k, l) => `<div class="l-foto" data-t="${k}" data-l="${l}"></div>`;
    return (auto ? '<p class="l-aviso">Com o automático jogando, aqui é só para olhar.</p>' : '') +
    `<div class="g-ref"><h3>⚒ Têmpera</h3><div class="l-nicho r-cena">${['arrow', 'gun', 'cannon'].map(k => foto1(k, 0)).join('')}<div class="r-num"><b>+${e.tempera_pct}%</b>de dano agora</div></div><p>Cada compra dá <b>+3% de dano</b> a todas as torres. A próxima sempre custa mais.</p>${pode ? `<button class="l-bt pode" data-ref="tempera" ${auto ? 'disabled' : ''}>${MOEDA}Temperar <b>${L.num(preco)}</b></button><button data-ref="tempera-max" ${auto ? 'disabled' : ''}>Comprar todas que der</button>` : botaoFalta(preco, S)}</div>
    ${melhorias(S, auto)}
    <div class="g-ref"><h3>🔥 Horda brava</h3><div class="l-nicho r-cena" style="--f:#ff6b35"><div class="g-foto" data-brava></div><div class="r-num"><b>2× vida</b>na próxima horda</div></div><p>Se nenhum bicho passar, você ganha uma <b>carga de booster</b>.</p>${e.brava_agora ? '<p><b>Esta horda é brava.</b></p>' : ''}${cedo ? `<div class="l-bt presa">${CADEADO('')}Horda ${e.brava_de}</div>` : botaoRef('brava', e.brava ? 'fogo' : '', e.brava ? '🔥 Armada · tocar para desarmar' : 'Armar horda brava', auto)}</div>
    <div class="g-ref"><h3>⚡ Golpes combinados</h3><p>Encoste duas torres do nível 4 em diante. O golpe volta a cada 20 s, em até 8 duplas.</p><div class="r-golpes">${DUPLAS.map(([id, nome, a, b, faz]) => { const n = e.duplas ? e.pares.filter(p => p[0] === id).length : 0; return `<div class="l-card" style="--f:${COR_T[a]};--f2:${COR_T[b]}"><h3>${nome}</h3><div class="l-nicho r-par">${foto1(a, 3)}<i>+</i>${foto1(b, 3)}${n ? `<em>${n} no jogo</em>` : ''}</div><p>${faz}</p></div>`; }).join('')}</div>${botaoRef('duplas', e.duplas ? 'sim' : '', e.duplas ? 'Ligados · tocar para desligar' : 'Ligar os golpes', auto)}</div>
    <div class="g-ref"><h3>🏅 Medalhas</h3><p>Uma a cada 10 hordas. 🥇 sem perder vida, 🥈 perdendo até ${GRANA(e.bloco[4] || 2)}, 🥉 o resto.</p><div class="g-medalhas">${medalhas.length ? medalhas.map(([h, m]) => `<span>${MEDALHA[m]} ${h - 9} a ${h}</span>`).join('') : '<span>nenhuma ainda</span>'}</div><p>${vale ? `Hordas ${ini} a ${fim}: ${perdas ? `perdeu ${window.TABULEIROS.perdidas(perdas)} ♥ até agora` : 'nenhuma vida perdida até agora'}.` : `Hordas ${ini} a ${fim} já estavam no meio: a contagem começa no bloco seguinte.`}</p></div>`;
  }
  // ---------- melhorias dos boosters ----------
  function melhorias(S, auto) {
    const l = (S.boosters || []).filter(b => b.melhora); if (!l.length) return '';
    const agora = b => b.id === 'bomba' ? `tira ${cem(b.tira[0])}, chefão ${cem(b.tira[1])}` : b.id === 'vitamina' ? `devolve ${GRANA(b.tira)} vidas` : b.dur ? `dura ${b.dura} s` : b.id === 'tom' ? 'elimina todos no mapa' : 'arruma as torres', sobe = { gelo: '+1 segundo', turbo: '+1 segundo', quarentena: '+1 segundo', bomba: '+4% de dano (+2% no chefão)', vitamina: L.estado().escada ? '+5 vidas' : '+1 vida' };
    const compra = (b, i) => { const m = b.melhora[i], que = ['forca', 'carga'][i], diz = i ? 'Mais 1 carga' : sobe[b.id]; if (!m.max) return ''; if (m.tem >= m.max) return `<div class="l-bt presa">${diz}: no máximo</div>`;
      return `<small class="m-n">${diz} · ${m.tem} de ${m.max}</small>` + (S.money >= m.preco ? `<button class="l-bt pode" data-ref="melhora:${b.id}:${que}" ${auto ? 'disabled' : ''}>${MOEDA}<b>${GRANA(m.preco, 1)}</b></button>` : botaoFalta(m.preco, S)); };
    return `<div class="g-ref"><h3>🚀 Boosters</h3><p>Vale até o fim da partida.</p><div class="r-golpes">${l.map(b => `<div class="l-card" style="--f:${COR_B[b.id]};--f2:${COR_B[b.id]}"><h3>${b.nome}</h3><p>${agora(b)} · ${b.fixo ? 'usos: ' + b.cargas : `cargas: ${b.cargas} de ${b.teto}`}</p>${S.wave < b.unlock ? `<div class="l-bt presa">${CADEADO('')}Horda ${b.unlock}</div>` : compra(b, 0) + compra(b, 1)}</div>`).join('')}</div></div>`;
  }
  // o chefe da próxima horda ilustra a horda brava
  function poeBravo(corpo) { const q = corpo.querySelector('[data-brava]'), S = L.estado(), n = S.wave + (S.phase === 'running' ? 1 : 0), l = visiveis(S.chefes, S.selecao).filter(f => f.n <= n && (!f.ate || f.ate >= n)), f = l.find(f => f.cl === 'chefe') || l[0]; if (q && f) q.append(foto(f)); }
  // ---------- loja: cada torre (e cada leva de evoluções altas) se compra uma vez por partida ----------
  const MOEDA = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17" r="14" fill="#8a5a0c"/><circle cx="16" cy="15" r="14" fill="#ffc93c"/><circle cx="16" cy="15" r="10.5" fill="#f2a71b"/><path d="M16 7.5v15M19.8 10.8c-1-1.3-2.3-1.8-3.9-1.8-2.2 0-3.8 1.1-3.8 2.9 0 4 7.9 2 7.9 6 0 1.9-1.7 3.1-4.1 3.1-1.8 0-3.2-.7-4.1-2" fill="none" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const CADEADO = classe => `<svg class="${classe}" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 15v-4.5a7 7 0 0 1 14 0V15" fill="none" stroke="#1a0f08" stroke-width="7"/><path d="M9 15v-4.5a7 7 0 0 1 14 0V15" fill="none" stroke="#e9eef3" stroke-width="3.6"/><rect x="4.5" y="14" width="23" height="16.5" rx="4" fill="#ffc93c" stroke="#1a0f08" stroke-width="2"/><circle cx="16" cy="21" r="2.6" fill="#1a0f08"/><path d="M16 21v5" stroke="#1a0f08" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  const CERTO = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#2b9a45"/><path d="M9 16.5l5 5 9-10.5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const FAZ = { arrow: 'Barata e boa para fazer parede', gun: 'Atira muito rápido', ice: 'Deixa lento quem está na área', cannon: 'Explode e pega vários de uma vez', sniper: 'Tiro forte, um alvo de cada vez', push: 'Sopra os bichos para trás', support: 'Não atira: fortalece as vizinhas', mage: 'Suga a vida e enfraquece' };
  const COR_T = { arrow: '#51cf66', gun: '#ced4da', ice: '#4dabf7', cannon: '#ff922b', sniper: '#b197fc', push: '#f783ac', support: '#38d9a9', mage: '#e0315f' };
  const virg = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }), naLoja = serve => serve === 'loja' || serve === 'evos', noBalcao = serve => serve === 'extras' || naLoja(serve);
  // os números do estágio, com o mesmo ajuste que as regras aplicam: tower_defs já vem ajustado
  const estagio = (d, l) => Object.assign({}, d, ...d.up.slice(0, l)), dano = n => n.dmg / n.rate * (n.alvos || 1);
  function principal(k, n) { return k === 'support' ? ['+' + Math.round(n.vel * 100) + '%', 'rapidez'] : k === 'push' ? [virg(n.empurra / 40), 'empurrão', 'casas'] : k === 'ice' ? ['-' + Math.round((1 - n.slow) * 100) + '%', 'velocidade'] : [L.num(dano(n)), 'dano/s']; }
  // o estado de um item da loja; falta = quanto dinheiro ainda não tem
  function itens(S, evo) {
    return Object.entries(S.tower_defs).map(([k, d]) => {
      const custo = evo ? d.liberaEvo : d.libera, tem = evo ? d.evo_comprada : d.comprada;
      return { k, d, custo, chave: evo ? k + '+' : k, falta: Math.max(0, Math.ceil(custo - S.money)), estado: tem ? 'tem' : !d.liberada ? 'presa' : evo && !d.comprada ? 'antes' : S.money < custo ? 'falta' : 'pode' };
    });
  }
  const botaoFalta = (custo, S) => `<button class="l-bt falta" disabled>${MOEDA}<b>${GRANA(custo, 1)}</b><span data-falta="${custo}">falta $${GRANA(Math.max(1, Math.ceil(custo - S.money)), 1)}</span><i style="--p:${100 * S.money / custo}%"></i></button>`;
  function botaoLoja(x, S) {
    const { estado: e, custo, d } = x;
    if (e === 'tem') return `<div class="l-bt tem">${CERTO}${x.k === 'arrow' && x.chave === 'arrow' ? 'Já é sua' : 'Liberada'}</div>`;
    if (e === 'presa') return `<div class="l-bt presa">${CADEADO('')}${d.xp_abre} de XP</div>`;
    if (e === 'antes') return `<button class="l-bt presa" data-aba-loja="1">${CADEADO('')}Libere a torre antes ›</button>`;
    if (e === 'falta') return botaoFalta(custo, S);
    return `<button class="l-bt pode" data-loja="${x.chave}" ${S.humano ? '' : 'disabled'}>${MOEDA}Liberar <b>${GRANA(custo, 1)}</b></button>`;
  }
  let tinha = null; // o que já estava comprado na última pintura: o que aparecer a mais ganha o carimbo
  const chaveLoja = S => JSON.stringify([S.humano, S.loja, S.loja && [false, true].map(evo => itens(S, evo).map(x => x.estado))]);
  function vitrine(corpo, evo) {
    const S = L.estado(); if (!S.loja) { corpo.innerHTML = '<div class="g-ref"><p>Nesta partida tudo já vem liberado. A loja aparece quando você começar um jogo novo.</p></div>'; return; }
    const novas = tinha ? S.loja.filter(c => !tinha.includes(c)) : []; tinha = [...S.loja]; if (novas.length && L.som) L.som();
    corpo.innerHTML = `<p class="l-aviso">${!S.humano ? 'Com o automático jogando, aqui é só para olhar.' : evo ? 'Libere e sua torre pode evoluir até o nível 8. Cada evolução é paga à parte.' : 'Libere uma vez. Depois pague cada torre que colocar.'}</p><div class="l-grade${evo ? ' evos' : ''}">${itens(S, evo).map(x => {
      const { k, d } = x, presa = x.estado === 'presa', n = estagio(d, evo ? 4 : 0), [v, r, casa] = principal(k, n), nome = window.ESTAGIOS[k];
      const meio = !evo ? `<div class="l-nicho"><div class="l-foto" data-t="${k}" data-l="0"></div>${presa ? CADEADO('l-trava') : ''}<div class="l-nums"><span><b>${v}${casa ? ' <small>' + casa + '</small>' : ''}</b>${r}</span><span><b>${virg(n.range / 40)} <small>casas</small></b>alcance</span></div></div><p>${FAZ[k]}</p><p class="l-custa">Cada uma custa <b>$${GRANA(d.cost, 1)}</b></p>`
        : `<div class="l-fila">${[4, 5, 6, 7].map(l => { const espera = d.up[l - 1].onda > S.wave ? d.up[l - 1].onda : 0, tr = x.estado !== 'tem' || espera; return `<div class="l-est${tr ? ' presa' : ''}"><div class="l-nicho"><div class="l-foto" data-t="${k}" data-l="${l}"></div>${tr ? CADEADO('l-trava') : ''}</div><em>${l + 1}</em><small>${nome[l]}</small></div>`; }).join('')}</div><p class="l-nivel">Nível 5: <b>${v}</b> · Nível 8: <b>${principal(k, estagio(d, 7))[0]}</b> ${casa ? casa + ' de ' : ''}${r}</p>${S.wave < 90 && d.up[6].onda ? `<p class="l-so">${CADEADO('')}Nível 8: só na horda ${d.up[6].onda}</p>` : ''}`;
      return `<div class="l-card ${x.estado}${novas.includes(x.chave) ? ' nova' : ''}" data-item="${x.chave}" style="--f:${COR_T[k]}"><h3>${d.nome}</h3>${meio}${botaoLoja(x, S)}</div>`;
    }).join('')}</div>`;
    poeTorres(corpo);
  }
  // as torres saem de uma folha já pronta: entram todas junto com a tela. Uma por quadro deixava quadro vazio por segundos, porque o jogo desenha atrás
  function poeTorres(corpo) { corpo.querySelectorAll('.l-foto[data-t]').forEach(q => { const t = q.dataset.t, l = +q.dataset.l, k = t + l, c = fotos[k] || L.torre(t, l), n = document.createElement('canvas'); if (!c.provisoria) fotos[k] = c; n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); q.replaceChildren(n); }); }
  function pinta() {
    const q = document.getElementById('guia'); if (!q) return; const [, serve, cor] = abas[aba], corpo = q.querySelector('.g-corpo'), rolou = corpo.dataset.aba === String(aba) ? corpo.scrollTop : 0; q.style.setProperty('--c', cor); corpo.dataset.aba = aba;
    q.querySelectorAll('.g-abas button').forEach((b, i) => { b.classList.toggle('on', i === aba); b.hidden = noBalcao(abas[i][1]) !== noBalcao(serve) || naLoja(abas[i][1]) && !L.estado().loja || abas[i][3] && !!L.estado().selecao; }); q.querySelector('h2').textContent = serve === 'extras' ? 'Reforços' : serve === 'evos' ? 'Evoluções' : serve === 'loja' ? 'Loja' : 'Guia dos inimigos'; q.classList.toggle('loja', noBalcao(serve)); const l = visiveis(L.estado().chefes, L.estado().selecao); if (serve === 'extras' || naLoja(serve)) { q.querySelector('header small').textContent = ''; if (naLoja(serve)) vitrine(corpo, serve === 'evos'); else { corpo.innerHTML = reforcos(); poeTorres(corpo); poeBravo(corpo); } q.querySelectorAll('[data-caixa]').forEach(c => { c.textContent = ouro(L.estado().money); }); corpo.scrollTop = rolou; return; }
    q.querySelector('header small').textContent = `${l.filter(f => !situacao(f, g()[f.id], g()).falta).length} de ${l.length} completos`;
    const grade = document.createElement('div'); grade.className = 'g-grade'; corpo.replaceChildren(grade);
    if (!serve) for (const m of TORRES) {
      const tem = (g()['t-' + m.id] || []).length, fim = m.meta || m.vezes, d = document.createElement('div'); d.className = 'g-card' + (tem >= fim ? ' feito' : '');
      d.innerHTML = `<b>${m.nome}</b><span class="g-tem"><i>${tem}</i> de ${fim}</span><span class="g-barra">${tem ? `<i style="width:${100 * tem / fim}%"></i>` : ''}</span><span class="g-falta">${tem >= fim ? '★ Completo' : ouro(ouroT(m, L.estado().wave)) + (m.vezes > 1 ? ' cada' : '')}</span>`; grade.append(d);
    } else for (const f of l.filter(serve)) {
      const { s, html } = resumo(f), b = document.createElement('button'); b.className = 'g-card' + (s.falta ? '' : ' feito'); b.dataset.id = f.id; b.style.setProperty('--h', luz(f)); b.innerHTML = `<div class="g-foto"></div><b>${f.nome}</b>${html}`; b.onclick = () => abreFicha(f); grade.append(b);
      const q = b.firstChild; q.f = f; if (fotos[f.id] || !olho) q.append(foto(f)); else olho.observe(q);
    }
    corpo.scrollTop = rolou;
  }
  // o bicho andando e fazendo o golpe dele. Só existe enquanto a ficha está aberta; com menos movimento pedido no aparelho, fica parado
  let para = null; const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  function vizinho(d) { const serve = abas[aba][1], l = typeof serve === 'function' ? visiveis(L.estado().chefes, L.estado().selecao).filter(serve) : []; if (l.length > 1) abreFicha(l[(l.indexOf(aberto) + d + l.length) % l.length]); }
  function abreFicha(f) {
    document.querySelector('#guia .g-ficha')?.remove(); aberto = f; const { s, html } = resumo(f), d = document.createElement('div'); d.className = 'g-ficha'; d.style.setProperty('--h', luz(f)); const tracos = (f.tracos || []).filter(t => T[t] && t !== 'miudo' && t !== 'agouro');
    d.innerHTML = `<div><button class="g-x" aria-label="fechar">✕</button><div class="g-foto"><button class="g-seta volta" aria-label="bicho anterior">‹</button><div class="g-palco"></div><button class="g-seta vai" aria-label="próximo bicho">›</button></div><h2>${f.nome}</h2><p style="text-align:center">${f.cl === 'chefao' ? 'Chefão' : f.cl === 'guardiao' ? 'Guardião' : f.cl === 'chefe' ? 'Chefe' : 'Aparece'} · ${quando(f)}</p>
      <h3>O que ele faz</h3><p>${f.texto}</p>${tracos.length ? `<h3>Pode vir assim</h3>${tracos.map(t => `<p>${T[t].faz}</p>`).join('')}` : ''}
      <h3>Sua contagem</h3><p style="text-align:center">${html}</p>${s.falta && passou(f) ? '<p>Ele só volta em um jogo novo.</p>' : ''}
      <h3>Bônus</h3>${f.passos.map(p => `<div class="g-meta ${s.tem >= p.meta ? 'ok' : ''}"><span>${s.tem >= p.meta ? '★ ' : ''}Pegar ${inteiro(p.meta)}</span><b>${ouro(bonus(p, g()))}</b></div>`).join('')}</div>`;
    const palco = d.querySelector('.g-palco'); d.onclick = e => { const s = e.target.closest('.g-seta'); if (s) { e.stopPropagation(); return vizinho(s.classList.contains('vai') ? 1 : -1); } if (e.target === d || e.target.closest('.g-x')) { e.stopPropagation(); fechaFicha(); } }; document.getElementById('guia').append(d);
    const solta = para; para = L.anima ? L.anima(palco, f, calmo.matches) : null; if (!para) { if (solta) solta(); palco.append(foto(f)); }
  }
  function fechaFicha() { aberto = null; if (para) { para(); para = null; } document.querySelector('#guia .g-ficha')?.remove(); }
  function fecha() { fechaFicha(); document.getElementById('guia')?.remove(); fila.length = 0; }
  function abre(qual) {
    fecha(); const n = L.estado().wave; tinha = null; aba = qual === 'extras' ? 0 : qual === 'loja' ? 1 : n > 100 ? 5 + Math.floor((n - 101) / 10) % 10 : n > 50 ? 4 : 3;
    const q = document.createElement('div'); q.id = 'guia'; q.innerHTML = `<header><h2></h2><small></small><span class="l-caixa">${MOEDA}<span data-caixa></span></span><button class="g-x" aria-label="fechar">✕</button></header><div class="g-abas">${abas.map(([n, , c]) => `<button style="--c:${c}">${n}</button>`).join('')}</div><div class="g-corpo"></div>`;
    q.querySelector('.g-x').onclick = fecha; q.querySelectorAll('.g-abas button').forEach((b, i) => { b.onclick = () => { aba = i; pinta(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }; });
    // navegador de celular sem modo celular (o 2D) abre a página com 980 de largura: volta ao quadro de 540, senão a letra some
    if (!document.documentElement.matches('.movel,.vertical,.live') && matchMedia('(pointer:coarse)').matches && innerWidth > screen.width * 1.2) { q.style.zoom = innerWidth / 540; q.classList.add('dedo'); }
    document.body.append(q); pinta(); q.querySelector('.g-abas .on').scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-guia]')) { e.preventDefault(); e.stopPropagation(); abre(); } }, true);
  // ---------- mostradores do topo: um desenho só para o 2D e o 3D, e o que cada um conta quando se toca nele ----------
  const ONDA = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M4 90C22 88 20 20 56 18C80 17 94 34 90 52C84 36 62 34 60 52C58 70 74 82 96 90Z" style="fill:#54cdeb;stroke:#0e3448;stroke-width:6;stroke-linejoin:round"/><path d="M30 50q5.5 7 11 0t11 0M20 66q11.5 7 23 0t23 0M14 80q18 7 36 0t36 0" style="fill:none;stroke:#bef0fa;stroke-width:7;stroke-linecap:round"/></svg>';
  // passos e troféu também são desenho próprio: o emoji muda de cor em cada sistema (no Windows o pé é roxo-escuro e sumia no marrom)
  const PASSOS = '<svg viewBox="0 0 100 100" aria-hidden="true"><g style="fill:#ffe9b8;stroke:#2b1a0c;stroke-width:6;stroke-linejoin:round"><path d="M26 34C42 34 49 50 44 70H13C5 50 11 34 26 34Z"/><path d="M15 77H43C44 90 38 97 29 97C20 97 14 90 15 77Z"/><path d="M74 3C90 3 96 19 88 39H57C51 19 58 3 74 3Z"/><path d="M57 46H86C87 59 81 66 72 66C63 66 57 59 57 46Z"/></g></svg>';
  const TROFEU = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 22H10C8 42 18 54 34 54M74 22H90C92 42 82 54 66 54" style="fill:none;stroke:#2b1a0c;stroke-width:15;stroke-linecap:round"/><path d="M26 22H10C8 42 18 54 34 54M74 22H90C92 42 82 54 66 54" style="fill:none;stroke:#ffb92e;stroke-width:7;stroke-linecap:round"/><path d="M24 10H76V34C76 54 66 62 57 65V76H70V92H30V76H43V65C34 62 24 54 24 34Z" style="fill:#ffd43b;stroke:#2b1a0c;stroke-width:5;stroke-linejoin:round"/><path d="M36 20V36C36 44 39 49 43 52" style="fill:none;stroke:#fff6d0;stroke-width:7;stroke-linecap:round"/></svg>';
  const CONTA = {
    's-money': S => [`$${GRANA(S.money)} em caixa`, 'Vem de bicho abatido e de horda vencida. Paga torres e evoluções.', S.extras && 'Reforços'],
    's-wave': S => { const x = S.xp; return [`Horda ${S.wave}`, !x ? 'Vença para ir à próxima. Toque no ✱ para ver o que vem nela.' : x.tem >= x.quer ? `${GRANA(x.tem)} de XP. Vença o próximo chefe: o mapa fica ${x.nome}.` : `${GRANA(x.tem)} de ${GRANA(x.quer, 1)} de XP para ${x.tipo === 'mapa' ? 'o mapa ' + x.nome : 'abrir ' + x.nome}. Cada bicho abatido vale 1.`]; },
    's-lives': S => { const n = TABULEIROS.vidas(S.lives); return S.escada ? [`${n} vidas`, 'Quem passa leva também a vida de quem está dentro dele. Horda sem ninguém passar devolve vidas.'] : [`${n}${S.vida_cheia ? ' de ' + S.vida_cheia : ''} vidas`, 'Bicho que chega à saída tira vida. Se for o chefão, a partida acaba na hora.']; },
    's-cor': S => S.coracoes ? [`${S.coracoes} ${S.coracoes === 1 ? 'ressurreição' : 'ressurreições'}`, `Se perder, uma delas refaz a mesma horda${S.vida_cheia ? ' com ' + S.vida_cheia + ' vidas' : ''}.`] : ['Sem ressurreição', 'Acabaram. A próxima derrota encerra a partida.'],
    's-passos': S => [`${S.path_steps} passos`, 'É o caminho da entrada até a saída. Quanto mais voltas, mais tempo de tiro.'],
    's-rec': S => [S.recorde ? `Recorde: ${S.recorde} ${S.recorde === 1 ? 'horda' : 'hordas'}` : 'Ainda sem recorde', 'É o máximo de hordas que você já venceu.', S.extras && 'Medalhas'],
  };
  const porNumero = (id, h) => { const q = document.getElementById(id); if (q && q.dado !== h) q.innerHTML = q.dado = h; };
  function placar(S) {
    const s = (simb, n, c = '') => `<i class="s${c}">${simb}</i><b>${n}</b>`, x = S.xp;
    porNumero('s-money', `<b>$${GRANA(S.money)}</b>`);
    porNumero('s-wave', s(ONDA, GRANA(S.wave)) + (x ? `<i class="xp" style="--p:${Math.max(0, Math.min(100, 100 * (x.tem - x.de) / (x.quer - x.de))).toFixed(0)}%"></i>` : ''));
    porNumero('s-lives', s('♥', GRANA(TABULEIROS.vidas(S.lives)))); porNumero('s-cor', s('✚', S.coracoes, S.coracoes ? '' : ' gasto'));
    porNumero('s-passos', s(PASSOS, GRANA(S.path_steps)) + '<small>passos</small>'); porNumero('s-rec', s(TROFEU, GRANA(S.recorde)));
    if (cartao && cartao.isConnected) escreve(S);
  }
  let cartao = null, engole = false;
  // deitado o quadro da horda fica perto do fim da tela: o cartão que passaria do pé dela sobe o que falta (o corpo pode estar em escala)
  const sobe = q => { const r = q.getBoundingClientRect(), fora = r.bottom + 6 - innerHeight; if (fora > 0 && q.offsetHeight) q.style.top = Math.max(0, q.offsetTop - fora * q.offsetHeight / r.height) + 'px'; };
  const fechaMostra = () => { cartao?.remove(); cartao = null; };
  // só o texto muda com o jogo andando: o botão fica no lugar, senão o toque nele se perderia
  const escreve = S => { const [t, p] = CONTA[cartao.de](S), h = `<b>${t}</b>${p}`, q = cartao.firstChild; if (q.dado !== h) q.innerHTML = q.dado = h; };
  function mostra(id) {
    const antes = cartao && cartao.isConnected && cartao.de; fechaMostra(); if (antes === id) return;
    const S = L.estado(), ab = CONTA[id](S)[2], h = document.getElementById('hordas'), q = cartao = document.createElement('div'); q.id = 'mostra'; q.de = id; q.setAttribute('role', 'status');
    q.innerHTML = '<div></div>' + (ab ? `<button data-extras="1">${ab}</button>` : ''); escreve(S);
    // mora no lugar do quadro da horda, logo abaixo da barra; onde esse quadro não aparece, fica embaixo do número tocado
    if (h && h.offsetWidth) { h.before(q); q.style.cssText = `left:${h.offsetLeft}px;top:${h.offsetTop}px;width:${h.offsetWidth}px;min-height:${h.offsetHeight}px`; sobe(q); }
    else { const r = document.getElementById(id).getBoundingClientRect(), w = Math.min(380, innerWidth - 16); document.body.append(q); q.style.cssText = `position:fixed;width:${w}px;left:${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px;top:${r.bottom + 6}px`; }
  }
  // qual número foi tocado; o toque que cai ao lado, dentro da barra, vale para o mais perto (a caixinha é menor que um dedo)
  function mostrador(e) {
    const t = e.target.closest ? e.target : null, fila = t && t.closest('#topo .stats'); if (!fila || t.closest('#s-sair')) return null;
    const l = [...fila.children].filter(c => CONTA[c.id] && c.offsetWidth).map(c => { const r = c.getBoundingClientRect(); return [Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)), c.id]; }).sort((a, b) => a[0] - b[0]);
    return l.length ? l[0][1] : null;
  }
  // tocar fora fecha. No tabuleiro esse toque só fecha, não põe torre; nos botões ele continua valendo, porque um booster não pode esperar
  const fora = e => {
    if (e.type === 'pointerdown') engole = false; if (engole) { if (e.type === 'click') engole = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.type !== 'pointerdown' || !cartao || !e.target.closest || e.target.closest('#mostra button,#topo .stats')) return;
    fechaMostra(); if (e.target.closest('#mapa,#mostra') || e.target.tagName === 'CANVAS') { engole = true; e.preventDefault(); e.stopImmediatePropagation(); }
  };
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']) window.addEventListener(t, fora, { capture: true, passive: false });
  document.addEventListener('click', e => {
    const item = e.target.closest && e.target.closest('[data-loja]');
    if (item) { e.preventDefault(); e.stopPropagation(); if (!item.disabled) L.joga({ type: 'libera', tower: item.dataset.loja.replace('+', ''), evo: item.dataset.loja.endsWith('+') }); return; }
    if (e.target.closest && e.target.closest('[data-aba-loja]')) { e.preventDefault(); e.stopPropagation(); aba = 1; pinta(); document.querySelector('#guia .g-corpo').scrollTop = 0; return; }
    const c = e.target.closest && e.target.closest('[data-ref]');
    if (c) { e.preventDefault(); e.stopPropagation(); if (c.disabled) return; const a = c.dataset.ref; const m = a.split(':'); L.joga(m[0] === 'melhora' ? { type: 'melhora', id: m[1], que: m[2] } : a.startsWith('tempera') ? { type: 'tempera', max: a === 'tempera-max' } : { type: a }); return; }
    const botao = e.target.closest && e.target.closest('[data-extras],[data-vitrine]'), id = !botao && mostrador(e); // o botão abre até com servidor antigo (diz que falta atualizar)
    if (L && L.estado() && id) { e.preventDefault(); e.stopPropagation(); return void mostra(id); }
    if (L && L.estado() && botao) { fechaMostra(); e.preventDefault(); e.stopPropagation(); if (document.querySelector('#menu.on')) document.getElementById('m-x').click(); abre(botao && botao.dataset.vitrine && L.estado().loja ? 'loja' : 'extras'); }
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
    const q = document.getElementById('guia'); if (!q || abas[aba][1] !== 'extras' && !naLoja(abas[aba][1])) { chave = ''; return; }
    const k = naLoja(abas[aba][1]) ? chaveLoja(S) + (S.wave >= 90) : chaveExtras(S); if (k !== chave) { chave = k; pinta(); return; }
    for (const c of q.querySelectorAll('[data-caixa]')) if (c.textContent !== ouro(S.money)) c.textContent = ouro(S.money);
    for (const c of q.querySelectorAll('[data-falta]')) { const tx = 'falta $' + GRANA(Math.max(1, Math.ceil(c.dataset.falta - S.money)), 1); if (c.textContent !== tx) { c.textContent = tx; c.nextSibling.style.setProperty('--p', 100 * S.money / c.dataset.falta + '%'); } }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('guia')) { e.stopPropagation(); aberto ? fechaFicha() : fecha(); } else if (aberto && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); vizinho(e.key === 'ArrowRight' ? 1 : -1); } }, true);
  // meta batida: aviso curto, um de cada vez
  const avisos = [];
  function avisa() { if (some || !avisos.length) return; if (document.querySelector('#sel.on, #menu.on, #pergunta.on')) { some = setTimeout(() => { some = 0; avisa(); }, 700); return; } L.recado(avisos.shift().replace('<br>', ' ')); if (L.som) L.som(); some = setTimeout(() => { some = 0; avisa(); }, 3400); }
  // ---------- o que vem na próxima horda: card curto no lugar do quadro da horda, ao fim de cada uma ----------
  let vemDe = null, vemAte = 0, vemRelogio = 0, vemLigado = true; try { vemLigado = localStorage.getItem('labirinton-vem') !== '0'; } catch (e) {}
  const tiraVem = () => { clearInterval(vemRelogio); const q = document.getElementById('vem'); if (q) q.remove(); };
  function paginas(S) {
    const p = S.proxima, vem = (p.bichos || []).filter(b => b.qtd), A = window.ANTIDOTOS || {}; fichas();
    const deQuem = b => fichas.por[b.id] || fichas.por[b.especie] || b.nome === 'Ressuscitador' && fichas.por.necro || fichas.por['l' + (p.lote - 1) + 'b' + b.i];
    const l = vem.map(b => ({ f: deQuem(b), t: `Horda ${p.horda}: ${p.chefao && (b.i === 2 || b.especie) ? '👑 ' : ''}${b.qtd > 1 ? GRANA(b.qtd) + '× ' : ''}${b.nome}`, d: b.curto || b.poder }));
    const mais = [p.sub && 'subchefe', p.voador && 'voador', p.dourado && 'passarinho dourado'].filter(Boolean), cura = (p.antidotos || []).map(a => A[a] && A[a].nome).filter(Boolean);
    if (mais.length || cura.length) l.push({ t: mais.length ? 'E ainda: ' + mais.join(', ') : 'Antídoto que ajuda', d: cura.length ? (mais.length ? 'Antídoto: ' : '') + cura.join(', ') : '' });
    return l;
  }
  function pagina(x) { const q = document.createElement('div'), t = document.createElement('div'), b = document.createElement('b'); q.className = 'v-p'; if (x.f) q.append(foto(x.f)); b.textContent = x.t; t.append(b, x.d || ''); q.append(t); return q; }
  function vemAi(S) {
    if (vemDe === null || S.wave < vemDe || S.wave > vemDe + 1) vemDe = S.wave; // partida aberta agora ou trocada: nada terminou
    const segue = S.auto || S.humano === false;
    if (S.wave > vemDe) { vemDe = S.wave; tiraVem(); vemAte = vemLigado && !S.over && !(segue && S.speed > 2) ? Date.now() + 5000 : 0; }
    if (S.over || S.phase === 'running' && !segue) { vemAte = 0; tiraVem(); return; }
    if (!vemAte) return; if (Date.now() > vemAte) { vemAte = 0; return; }
    const h = document.getElementById('hordas'); if (!h || !h.offsetWidth || document.querySelector('#recado,#cresce,#cresce-aviso,#mostra,#guia,#mundo,#abertura,#comeco,#vitoria,#menu.on,#sel.on')) return;
    vemAte = 0; let l = paginas(S); if (!l.length) return;
    // com as hordas em seguida o tempo é curto: uma página só, com tudo o que entra
    if (segue) l = [{ f: l[0].f, t: `Horda ${S.wave}`, d: S.proxima.bichos.filter(b => b.qtd).map(b => (b.qtd > 1 ? GRANA(b.qtd) + ' ' : '') + b.nome).join(', ') }];
    const q = document.createElement('div'), alta = h.offsetHeight >= 260; q.id = 'vem'; q.className = (S.proxima.chefao ? 'rei ' : '') + (alta ? 'fila' : h.offsetWidth < 260 ? 'alto' : ''); q.setAttribute('role', 'status'); q.title = 'toque para fechar'; q.onclick = e => { e.stopPropagation(); tiraVem(); };
    h.before(q); q.style.cssText = `left:${h.offsetLeft}px;top:${h.offsetTop}px;width:${h.offsetWidth}px;${alta ? 'max' : 'min'}-height:${h.offsetHeight}px`;
    let i = 0; const passa = () => { if (alta ? i : i >= l.length) return tiraVem(); q.replaceChildren(...(alta ? l : [l[i]]).map(pagina)); i++; q.style.top = h.offsetTop + 'px'; sobe(q); };
    passa(); vemRelogio = setInterval(passa, alta ? 9000 : segue ? 3500 : 2800);
  }
  { const b = document.getElementById('b-vem'), pinta = () => { b.textContent = '🔮 Próxima horda no fim: ' + (vemLigado ? 'sim' : 'não'); };
    if (b) { b.onclick = () => { vemLigado = !vemLigado; if (!vemLigado) tiraVem(); try { localStorage.setItem('labirinton-vem', vemLigado ? '1' : '0'); } catch (e) {} pinta(); }; pinta(); } }
  // ---------- segurar um booster (ou botão direito) abre o cartão dele; soltar depois disso não o usa ----------
  const COR_B = { gelo: '#66e4ff', turbo: '#ffa94d', bomba: '#ff7b7b', magia: '#e599f7', tom: '#ffd43b', quarentena: '#b197fc', vitamina: '#94d82d' }, cem = v => Math.round(v * 100) + '%';
  const FAZ_B = {
    gelo: () => ['Congela todos os bichos. O chefão não para: anda a 40% da velocidade.', 'nenhum', 'mapa inteiro'],
    turbo: () => ['As torres atiram no dobro da velocidade e voltam na hora se estavam desligadas, entupidas ou com ácido.', 'o dobro de tiros', 'todas as torres'],
    bomba: b => [`Tira ${cem(b.tira[0])} da vida cheia de cada bicho que está no mapa, e ${cem(b.tira[1])} da vida do chefão.`, `${cem(b.tira[0])} · chefão ${cem(b.tira[1])}`, 'mapa inteiro'],
    magia: () => ['Troca as torres de lugar para o conjunto render mais, sem encurtar o caminho. Quem está vivo volta para a entrada com a vida que tinha. Funciona também com a horda parada.', 'nenhum', 'todas as torres'],
    tom: () => ['Elimina todos os bichos que estão no mapa, chefão também. Quem ainda não entrou continua vindo.', 'elimina', 'mapa inteiro'],
    quarentena: () => ['Prende chefão e subchefe no lugar. As torres continuam atirando neles.', 'nenhum', 'chefão e subchefe'],
    vitamina: b => [`Devolve ${GRANA(b.tira)} vidas${L.estado().escada ? '' : ', sem passar do total'}.`, 'nenhum', 'suas vidas'],
  };
  let segura = 0, abriuB = false, deOnde = null; const tiraB = () => { const q = document.getElementById('cbst'); if (q) q.remove(); };
  function cartaoB(bt) {
    const S = L && L.estado(), item = bt.closest('#boosters>*'), b = S && S.boosters && S.boosters[[...document.getElementById('boosters').children].indexOf(item)]; if (!b || !FAZ_B[b.id]) return false; tiraB();
    const [faz, dano, onde] = FAZ_B[b.id](b), livre = S.wave >= b.unlock, dura = b.dura ?? b.dur, l = [['Dano', dano], ['Dura', dura ? dura + ' segundos' : 'na hora'], ['Alcança', onde], ['Cargas', b.fixo ? `${b.cargas}, sem recarga de chefão` : b.por_horda ? `${b.cargas} de ${b.teto || 1}` : `${b.cargas} de ${b.teto || 3}`],
      ['Recarrega', b.fixo ? 'não' : b.por_horda ? b.cada === 1 ? 'a cada horda' : `a cada ${b.cada} hordas` : '+1 a cada chefão vencido'], ['Libera', livre ? 'já liberado' : 'na horda ' + b.unlock]];
    const q = document.createElement('div'); q.id = 'cbst'; q.setAttribute('role', 'dialog'); q.style.setProperty('--c', COR_B[b.id] || '#ffd43b'); q.innerHTML = `<b class="n">${b.nome}</b><p>${faz}</p><dl>${l.map(([a, v]) => `<dt>${a}</dt><dd>${v}</dd>`).join('')}</dl>`; q.onclick = tiraB; document.body.append(q);
    // ao lado do botão, do lado que tem espaço; o quadro do celular e o da live são encolhidos, então as medidas passam para a escala dele
    const muda = getComputedStyle(document.body).transform !== 'none', c = muda ? document.body.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }, k = muda ? c.width / document.body.offsetWidth || 1 : 1, r = bt.getBoundingClientRect(), larg = c.width / k, alt = Math.min(c.height, innerHeight) / k, e = (r.left - c.left) / k, d = (r.right - c.left) / k, x = d + 10 + q.offsetWidth <= larg ? d + 10 : e - 10 - q.offsetWidth;
    q.style.left = Math.max(6, Math.min(x, larg - q.offsetWidth - 6)) + 'px'; q.style.top = Math.max(6, Math.min((r.top - c.top) / k - 20, alt - q.offsetHeight - 6)) + 'px'; return true;
  }
  const botaoB = e => e.target.closest && e.target.closest('#boosters button');
  addEventListener('pointerdown', e => {
    abriuB = false; clearTimeout(segura); if (!e.target.closest || !e.target.closest('#cbst')) tiraB();
    const b = botaoB(e); if (!b || e.button) return; deOnde = [e.clientX, e.clientY]; segura = setTimeout(() => { abriuB = cartaoB(b); }, 450);
  }, true);
  addEventListener('pointermove', e => { if (segura && !abriuB && deOnde && Math.hypot(e.clientX - deOnde[0], e.clientY - deOnde[1]) > 14) { clearTimeout(segura); segura = 0; } }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { clearTimeout(segura); segura = 0; }, true);
  addEventListener('click', e => { if (abriuB && botaoB(e)) { e.preventDefault(); e.stopImmediatePropagation(); } abriuB = false; }, true);
  addEventListener('contextmenu', e => { const b = botaoB(e); if (!b) return; e.preventDefault(); if (!document.getElementById('cbst')) cartaoB(b); }, true); // no toque o próprio aparelho manda este evento ao segurar
  window.TELAGUIA = {
    liga(o) { L = o; }, abre: () => abre(), fecha, botao: '<button class="g-abre" data-guia="1">Guia dos inimigos</button>',
    placar, onda: ONDA,
    passo(S) {
      vemAi(S); reforcosNaBarra(S); desafioNaTela(S); const vt = document.querySelector('[data-vitrine]'); if (vt && vt.hidden !== !S.loja) vt.hidden = !S.loja;
      const a = S.guia || {}, k = JSON.stringify(a); if (k === antes) return; const v = antes && JSON.parse(antes); antes = k; if (!v) return;
      for (const id in a) {
        if (id.startsWith('t-')) { const m = TORRES.find(t => 't-' + t.id === id), x = a[id].length, y = (v[id] || []).length; if (m && x > y && (!m.meta || x >= m.meta)) avisos.push(`${m.nome}<br><b>+${ouro(ouroT(m, S.wave) * (m.meta ? 1 : x - y))}</b>`); continue; }
        const f = fichas().find(f => f.id === id); if (f && a[id] > (v[id] || 0)) for (const p of f.passos) if (p.meta <= a[id] && p.meta > (v[id] || 0)) avisos.push(`${inteiro(p.meta)} ${f.nome}<br><b>+${ouro(bonus(p, a))}</b>`);
      }
      if (avisos.length > 4) avisos.splice(0, avisos.length - 4); avisa();
      const q = document.getElementById('guia'); if (q) for (const b of q.querySelectorAll('.g-card[data-id]')) { const f = fichas.por[b.dataset.id]; if (a[f.id] !== v[f.id]) { const { s, html } = resumo(f); b.classList.toggle('feito', !s.falta); while (b.children.length > 2) b.lastChild.remove(); b.insertAdjacentHTML('beforeend', html); } }
    },
  };
})();
