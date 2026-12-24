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
#g-aviso{display:none!important;position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:75;max-width:min(88vw,460px);padding:12px 18px;border-radius:14px;border:2px solid #ffd43b;background:#0b131df2;color:#f4f8fc;font:700 18px/1.3 system-ui,sans-serif;text-align:center;pointer-events:none}#g-aviso b{color:#ffd43b}
.g-abre{display:block;width:100%!important;height:auto!important;position:static!important;float:none!important;margin:14px 0 4px!important;padding:12px!important;border-radius:12px!important;border:2px solid #ffd43b!important;background:#22344a!important;color:#ffd43b!important;font:800 1.05em system-ui,sans-serif!important;cursor:pointer}
.vertical #guia{zoom:1.75}.vertical #g-aviso{zoom:1.75}
</style>`);
  const abas = [['Hordas 1 a 50', f => f.grupo === 'antes' && f.n <= 50, '#8ce99a'], ['Hordas 51 a 100', f => f.grupo === 'antes' && f.n > 50, '#ffd43b'], ...MUNDOS.map((m, i) => [m.nome, f => f.grupo === i, m.cor]), ['Torres', null, '#38d9a9']];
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
  function pinta() {
    const q = document.getElementById('guia'); if (!q) return; const [, serve, cor] = abas[aba], corpo = q.querySelector('.g-corpo'), rolou = corpo.dataset.aba === String(aba) ? corpo.scrollTop : 0; q.style.setProperty('--c', cor); corpo.dataset.aba = aba;
    q.querySelectorAll('.g-abas button').forEach((b, i) => b.classList.toggle('on', i === aba)); const l = fichas();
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
  function abre() {
    fecha(); const n = L.estado().wave; aba = n > 100 ? 2 + Math.floor((n - 101) / 10) % 10 : n > 50 ? 1 : 0;
    const q = document.createElement('div'); q.id = 'guia'; q.innerHTML = `<header><h2>Guia dos inimigos</h2><small></small><button class="g-x" aria-label="fechar">✕</button></header><div class="g-abas">${abas.map(([n, , c]) => `<button style="--c:${c}">${n}</button>`).join('')}</div><div class="g-corpo"></div>`;
    q.querySelector('.g-x').onclick = fecha; q.querySelectorAll('.g-abas button').forEach((b, i) => { b.onclick = () => { aba = i; pinta(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }; });
    document.body.append(q); pinta(); q.querySelector('.g-abas .on').scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-guia]')) { e.preventDefault(); e.stopPropagation(); abre(); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('guia')) { e.stopPropagation(); aberto ? fechaFicha() : fecha(); } }, true);
  // meta batida: aviso curto, um de cada vez
  const avisos = [];
  function avisa() { if (some || !avisos.length) return; if (document.querySelector('#sel.on, #menu.on, #pergunta.on')) { some = setTimeout(() => { some = 0; avisa(); }, 700); return; } const q = document.createElement('div'); q.id = 'g-aviso'; q.innerHTML = avisos.shift(); document.body.append(q); if (L.som) L.som(); some = setTimeout(() => { q.remove(); some = 0; avisa(); }, 2600); }
  window.TELAGUIA = {
    liga(o) { L = o; }, abre, fecha, botao: '<button class="g-abre" data-guia="1">Guia dos inimigos</button>',
    passo(S) {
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
