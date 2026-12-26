// Os dois portões da linha do tempo da horda, iguais no 2D e no 3D. Tudo em em: o tamanho da letra manda no tamanho do portão.
// Entrada: portão de pedra com quantos bichos ainda vão entrar; sem ninguém atrás dele, as grades descem.
// Saída: arco com o céu dentro. Começa noite e amanhece conforme a horda cai; a porta se abre com um bicho perto, e perder vida acende tudo de vermelho.
(function (raiz) {
  const PERTO = .8; // fração do caminho a partir da qual a porta da saída se abre
  const svg = (w, h, s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${s}</svg>`)}")`;
  const TRACO = 'stroke="#1b120c" stroke-width="2" stroke-linejoin="round"', JUNTA = 'stroke="#4a3b34" stroke-width="1.4" fill="none"';
  const torre = x => `<path d="M${x + 1} 95V9h7v6h6V9h6v6h6V9h5v86z" fill="#a89a89" ${TRACO}/><path d="M${x + 3} 11h3v82h-3z" fill="#d3c6b3"/><path d="M${x + 2} 30h28M${x + 2} 48h28M${x + 2} 66h28M${x + 2} 82h28M${x + 17} 30v18M${x + 10} 48v18M${x + 22} 66v16M${x + 13} 82v12" ${JUNTA}/>`;
  const joia = (x, c) => `<circle cx="${x}" cy="39" r="5" fill="${c}" stroke="#1b120c" stroke-width="2"/><circle cx="${x - 1.5}" cy="37.5" r="1.6" fill="#fff" fill-opacity=".8"/>`;
  // três fatias: as torres não esticam, só o meio
  const ENTRADA = svg(104, 96, `<path d="M30 14h6v6h9v-6h14v6h9v-6h6v18H30z" fill="#bfb2a2" ${TRACO}/><path d="M32 26h40" ${JUNTA}/>${torre(0)}${torre(72)}${joia(16, '#43c463')}${joia(88, '#43c463')}`);
  const cunhas = [[3, 46, 17, 48], [9, 27, 22, 36], [22, 12, 31, 24], [36, 5, 38, 19], [52, 4, 52, 18], [68, 5, 66, 19], [82, 12, 73, 24], [95, 27, 82, 36], [101, 46, 87, 48], [3, 64, 17, 64], [3, 80, 17, 80], [101, 64, 87, 64], [101, 80, 87, 80]].map(p => `M${p[0]} ${p[1]}L${p[2]} ${p[3]}`).join('');
  const SAIDA = svg(104, 96, `<path fill-rule="evenodd" d="M2 95V44Q2 3 44 3H60Q102 3 102 44V95H87V46Q87 18 60 18H44Q17 18 17 46V95z" fill="#a89a89" ${TRACO}/><path d="M5 60V44Q5 6 44 6H60" fill="none" stroke="#d3c6b3" stroke-width="3"/><path d="${cunhas}" ${JUNTA}/>`);
  const ESTRELAS = svg(60, 40, [[6, 8, 1.4], [15, 20, 1], [24, 6, 1.1], [33, 15, 1.7], [42, 5, 1], [51, 12, 1.4], [57, 24, 1], [28, 28, .9], [46, 25, 1.1], [10, 31, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join(''));
  const MORROS = svg(60, 24, '<path d="M0 24V11Q9 2 19 9T40 7T60 11V24z" fill="#22405e"/><path d="M0 24V18Q13 9 28 16T60 17V24z" fill="#12301f"/>');
  const CSS = `
.ptao{position:relative;flex:none;height:2em;display:flex;align-items:center;justify-content:center;font:800 24px/1 'Segoe UI',system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff;box-sizing:border-box;transition:width .4s ease-in-out}
.ptao::after{content:'';position:absolute;inset:0;border-style:solid;border-width:.67em;border-image:${ENTRADA} 32 fill / .67em / 0 stretch;pointer-events:none}
.ptao.entra{width:calc(var(--n,1) * .6em + 1.5em)}
.ptao.entra::after{border-image:${ENTRADA} 0 33 0 33 / 0 .69em 0 .69em / 0 stretch;border-width:0 .69em}
.ptao.entra::before{content:'';position:absolute;left:.6em;right:.6em;top:.26em;height:.42em;background:${svg(20, 20, '<path d="M0 1h6v7h8V1h6v18H0z" fill="#bfb2a2" stroke="#1b120c" stroke-width="2"/>')} 0 0/.42em 100% repeat-x;z-index:1}
.ptao.entra .vao{position:absolute;left:.62em;right:.62em;top:.62em;bottom:0;background:radial-gradient(ellipse 80% 90% at 50% 100%,#2f8a42,#0f2a17 75%);overflow:hidden}
.ptao .grade{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#8d97a3 0 .08em,#0000 .08em .25em),repeating-linear-gradient(0deg,#5f6a77 0 .07em,#0000 .07em .34em);transform:translateY(-82%);transition:transform .5s cubic-bezier(.5,0,.7,1)}
.ptao.vazia .grade{transform:none}
.ptao .num{position:relative;z-index:2;margin-top:.5em;text-shadow:0 0 3px #06140a,0 2px 2px #06140a,0 0 5px #06140a}
.ptao.sai{width:calc(2.3em + var(--n,0) * .55em)}
.ptao.sai::after{border-image:${SAIDA} 44 44 0 44 / .92em .92em 0 .92em / 0 stretch;border-width:.92em .92em 0;z-index:3}
.ptao.sai::before{content:'';position:absolute;left:50%;top:.13em;width:.22em;height:.22em;margin-left:-.11em;box-sizing:border-box;border:.04em solid #1b120c;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffc2b8 15%,#e0483c 45%);z-index:4}
.ptao .ceu{position:absolute;left:.26em;right:.26em;top:.3em;bottom:0;overflow:hidden;border-radius:.7em .7em 0 0;background:linear-gradient(#0a1030,#27306b 60%,#5b4a8a)}
.ptao .ceu>*{position:absolute;inset:0}
.ptao .estrelas{background:${ESTRELAS} 0 0/1.6em auto repeat;animation:ptao-brilha 2.6s ease-in-out infinite alternate}
.ptao .manha{background:linear-gradient(#3f7fc4,#ffb36b 62%,#ffe2a0);opacity:var(--dia,0);transition:opacity 1s linear}
.ptao .sol{inset:auto!important;left:50%!important;bottom:.3em!important;width:.72em;height:.72em;margin-left:-.36em;border-radius:50%;background:radial-gradient(#fff7cf 35%,#ffd257 60%,#ffd25700 72%);transform:translateY(calc(.95em - var(--dia,0) * 1.05em));transition:transform 1s linear}
.ptao .morros{inset:auto 0 0 0!important;height:.62em;background:${MORROS} 50% 100%/1.7em 100% repeat-x}
.ptao .clarao{background:radial-gradient(#ff8a70,#d01818);opacity:0}
.ptao .folha{position:absolute;z-index:2;bottom:0;width:calc(50% - .3em);height:.86em;background:linear-gradient(90deg,#0000 46%,#3b2210 46% 54%,#0000 54%),linear-gradient(#0000 18%,#5f6a77 18% 28%,#0000 28% 70%,#5f6a77 70% 80%,#0000 80%),#a86b35;border:.05em solid #1b120c;box-sizing:border-box;border-radius:.1em .1em 0 0;transition:transform .45s ease-in-out}
.ptao .folha.e{left:.3em;transform-origin:0 50%}.ptao .folha.d{right:.3em;transform-origin:100% 50%}
.ptao.sai.abre .folha{transform:scaleX(.24)}
.ptao.sai .num{z-index:4;margin-top:.72em;color:#fff;text-shadow:0 0 3px #4a0808,0 2px 2px #4a0808,0 0 6px #4a0808}
.ptao.sai .num:empty{display:none}
.ptao.dano{animation:ptao-tranco .5s}.ptao.dano .clarao{animation:ptao-clarao 1.1s ease-out}
@keyframes ptao-brilha{from{opacity:1}to{opacity:.45}}
@keyframes ptao-clarao{0%{opacity:1}35%{opacity:.85}100%{opacity:0}}
@keyframes ptao-tranco{25%{transform:translateX(-.12em)}50%{transform:translateX(.12em)}75%{transform:translateX(-.06em)}}
@media (prefers-reduced-motion:reduce){.ptao .estrelas,.ptao.dano{animation:none}}`;
  const curto = n => n >= 1e6 ? String(Math.floor(n / 1e5) / 10).replace('.', ',') + 'M' : n >= 1e5 ? String(Math.floor(n / 1e4) / 100).replace('.', ',') + 'M' : n >= 1e4 ? Math.floor(n / 1e3) + 'k' : String(n);
  const no = (classe, html) => { const n = document.createElement('span'); n.className = classe; n.innerHTML = html; return n; };
  let pronto = false;
  function monta() {
    if (!pronto) { pronto = true; const e = document.createElement('style'); e.textContent = CSS; document.head.append(e); }
    const e = no('ptao entra', '<i class="vao"><i class="grade"></i></i><b class="num"></b>'), s = no('ptao sai', '<i class="ceu"><i class="estrelas"></i><i class="manha"></i><i class="sol"></i><i class="morros"></i><i class="clarao"></i></i><i class="folha e"></i><i class="folha d"></i><b class="num"></b>');
    e.title = 'bichos que ainda vão entrar'; s.title = 'saída: amanhece conforme a horda cai; o número é quanto de vida você perdeu nesta horda';
    return [e, s];
  }
  // só toca na página quando algo mudou de verdade
  function pinta(q, S) {
    const e = q.querySelector('.ptao.entra'), s = q.querySelector('.ptao.sai'); if (!e || !s) return;
    const poe = (n, k, v, f) => { if (n[k] !== v) { n[k] = v; f(v); } }, vivos = S.zombies.filter(z => !z.bonus), faltam = S.queue_restante + vivos.length;
    s.total = Math.max(s.total || 0, S.proxima && S.proxima.micro || 0, faltam);
    const t = S.queue_restante ? curto(S.queue_restante) : ''; poe(e, 'texto', t, v => { if (v) e.lastChild.textContent = v; e.lastChild.style.visibility = v ? '' : 'hidden'; e.style.setProperty('--n', v.length || 1); e.classList.toggle('vazia', !v); });
    const total = Math.max(1, S.path_steps * S.grid.cell); let andou = 0; for (const z of vivos) andou = Math.max(andou, 1 - z.resto_px / total);
    poe(s, 'perto', andou >= PERTO, v => s.classList.toggle('abre', v));
    poe(s, 'dia', Math.round(20 * (1 - faltam / Math.max(1, s.total))) / 20, v => s.style.setProperty('--dia', v));
    const p = S.vazou > 0 ? '−' + (S.vazou < 10 ? String(+S.vazou.toFixed(1)).replace('.', ',') : Math.round(S.vazou)) : ''; poe(s, 'texto', p, v => { s.lastChild.textContent = v; s.style.setProperty('--n', Math.max(0, v.length - 1)); });
    if (s.vidas != null && S.lives < s.vidas) { s.classList.remove('dano'); void s.offsetWidth; s.classList.add('dano'); } s.vidas = S.lives;
  }
  raiz.PORTOES = { monta, pinta, PERTO };
})(globalThis);
