// Card da horda no celular em pé. Parado: o caminho até o chefe (as cinco hordas do lote).
// Com a horda andando: uma linha do tempo, da entrada à saída, com cada bicho no ponto em que está. Toque: detalhes.
import './portoes.js?v=b6e148eee0';
const raiz = document.documentElement, el = id => document.getElementById(id);
const cria = (classe, html = '', tag = 'div') => { const n = document.createElement(tag); n.className = classe; n.innerHTML = html; return n; };
const estilo = document.createElement('style');
estilo.textContent = `
.cardh.pe #hordas{left:3px;right:69px!important;top:58px;height:52px;cursor:pointer}
.cardh .faixa{height:52px;display:flex;align-items:center;gap:8px;padding:0 9px 0 8px;background:var(--vidro);border:1px solid var(--linha);border-top-color:#66809e;border-radius:12px;font:800 26px 'Segoe UI',system-ui,sans-serif;color:#f4f8fc;white-space:nowrap;font-variant-numeric:tabular-nums}
.cardh .faixa canvas{flex:none}.cardh .faixa b{font-weight:800}
.cardh.pe #b-info{right:3px;top:58px;width:63px;height:52px;background:#2b3c51;border:1px solid #50667f;color:#f4f8fc;font-size:30px}
.cardh .trilho{position:relative;flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between}.cardh .trilho::before{content:'';position:absolute;left:10px;right:10px;top:50%;height:4px;margin-top:-2px;background:#50667f;border-radius:2px}
.cardh .no{position:relative;width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:99px;background:#05080d;border:2px solid #50667f;font-size:20px}
.cardh .no.foi{width:32px;height:32px;font-size:17px;color:#9fb0c3}.cardh .no.agora{width:auto;height:42px;padding:0 16px 0 4px;gap:4px;border:3px solid #f4f8fc;font-size:26px}
.cardh .no canvas{width:54px;height:54px;margin:-8px -4px -6px}.cardh .no.agora canvas+canvas{margin-left:-14px}
.cardh .no.rei{border-color:var(--ouro)}.cardh .no.rei:not(.agora){width:46px;height:46px;border-width:3px}.cardh .no.rei:not(.agora) canvas{width:50px;height:50px}
.cardh .no.dura{border-color:#ff4d4d;box-shadow:0 0 0 2px #ff4d4d66}.cardh .no.dura::after{content:'🔥';position:absolute;right:-9px;top:-11px;font-size:17px;line-height:1}
.cardh .ptao{font-size:22px}.cardh canvas.linha{flex:1;min-width:0;height:50px}
#cardh-mais{position:absolute;z-index:20;left:6px;right:6px;top:116px;display:flex;align-items:center;gap:12px;padding:10px 14px;background:#0b131df2;border:3px solid #66809e;border-radius:18px;font:600 21px/1.3 'Segoe UI',system-ui,sans-serif;color:#f4f8fc;box-shadow:0 12px 40px #000c}
#cardh-mais.rei{border-color:var(--ouro)}#cardh-mais canvas{flex:none;width:88px;height:88px}#cardh-mais b{font-size:25px}#cardh-mais .vida{height:12px;margin:5px 0;border-radius:9px;background:#ffffff26;overflow:hidden}#cardh-mais .vida i{display:block;height:100%;background:#e03131}`;
document.head.append(estilo);
const vem = p => p.bichos.filter(b => b.qtd && b.i !== 2).reverse(); // o chefão é desenhado à parte
const chefeDe = p => p.chefe_nome || p.bichos.find(b => b.i === 2)?.nome || globalThis.LOTES?.[p.lote - 1]?.[4]?.[0] || 'Chefão';
const corpo = z => z.degrau ? 'd' + z.degrau : z.especie; // dN: o corpo do lugar N da escada
const caras = {}, cara = (lote, bi, novo) => caras[novo || lote * 3 + bi] || (caras[novo || lote * 3 + bi] = window.LAB.fotoB(lote, bi, novo));
let chave = '', postos = [], aberto = null; // aberto: o bicho ou a horda que o toque abriu

const dura = h => [33, 66, 0].includes(h % 100), duras = () => !!window.LAB.S?.mesada; // as mesmas do motor (server.js, HORDA DURA)
function caminhoAteOChefe(p) {
  const ini = Math.floor((p.horda - 1) / 5) * 5 + 1, t = cria('trilho');
  for (let h = ini; h < ini + 5; h++) {
    const chefe = h === ini + 4, agora = h === p.horda, n = cria('no' + (agora ? ' agora' : h < p.horda ? ' foi' : '') + (chefe ? ' rei' : '') + (duras() && dura(h) ? ' dura' : ''), '', 'span'); n.dataset.h = h;
    if (agora) { if (chefe) n.append(window.LAB.fotoB(p.lote - 1, 2, p.chefe_especie)); else for (const b of vem(p).slice(p.mundo || p.selecao ? -3 : 0)) n.append(window.LAB.fotoB(b.lote ?? p.lote - 1, b.i, b.especie)); n.append(cria('', chefe ? chefeDe(p) : GRANA(p.micro), 'b')); }
    else if (chefe) n.append(window.LAB.fotoB(p.lote - 1, 2, p.chefe_especie)); else n.textContent = h < p.horda ? '✓' : h;
    t.append(n);
  }
  return t;
}

function linhaDoTempo(S, c) {
  const w = c.clientWidth, h = c.clientHeight; if (!w) return; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; }
  const g = c.getContext('2d'), total = Math.max(1, S.path_steps * 40), meio = h / 2; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, w, h);
  g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--trilho').trim() || '#50667f'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, meio); g.lineTo(w - 4, meio); g.stroke();
  const andou = z => Math.max(0, Math.min(1, 1 - z.resto_px / total));
  postos = [];
  // quem está mais perto da saída fica por cima; o chefe, acima de todos
  for (const z of [...S.zombies].sort((a, b) => (a.kind === 'chefe') - (b.kind === 'chefe') || andou(a) - andou(b))) {
    const chefe = z.kind === 'chefe', d = chefe ? 54 : z.sub ? 46 : 38, x = d / 2 + andou(z) * (w - d), y = meio + (chefe || z.sub ? 0 : (z.id % 3 - 1) * 7); postos.push({ id: z.id, x, d });
    if (chefe) { g.beginPath(); g.arc(x, y, d / 2 - 1, 0, 7); g.fillStyle = '#05080d'; g.fill(); g.strokeStyle = '#ffd43b'; g.lineWidth = 3; g.stroke(); }
    g.drawImage(cara(z.lote, z.bi, corpo(z)), x - d / 2, y - d / 2, d, d);
  }
}

// o detalhe do que foi tocado: um bicho (acompanha a vida dele) ou uma das hordas do caminho
function mostraMais(S) {
  let q = el('cardh-mais'); if (!aberto) { q?.remove(); return; }
  const p = S.proxima, z = aberto.id && S.zombies.find(v => v.id === aberto.id); if (aberto.id && !z) { aberto = null; q?.remove(); return; }
  if (!q) { q = cria(''); q.id = 'cardh-mais'; q.onclick = () => { aberto = null; q.remove(); }; document.body.append(q); }
  let lote, bi, html, chave, novo = null;
  if (z) {
    const b = p.bichos.find(v => z.degrau ? v.especie === corpo(z) : v.i === z.bi && (v.lote ?? p.lote - 1) === z.lote && (v.especie || null) === z.especie), pct = Math.round(100 * z.hp / z.maxhp); lote = z.lote; bi = z.bi; novo = corpo(z);
    html = `<b>${z.nome}${z.vale > 1 ? ' ×' + GRANA(z.vale) : ''}</b><div class="vida"><i style="width:${pct}%"></i></div>vida ${pct}% · faltam ${Math.ceil(z.resto_px / 40)} passos${b ? '<br>' + b.curto : ''}`; chave = 'z' + z.id;
  } else {
    const h = aberto.h, ficha = [p, ...(S.seguintes || [])].find(v => v.horda === h), chefe = h % 5 === 0; lote = p.lote - 1; bi = chefe ? 2 : 0; novo = chefe ? p.chefe_especie : null; chave = 'h' + h;
    html = h < p.horda ? `<b>Horda ${h}</b><br>já passou` : ficha ? `<b>Horda ${h}</b>: ${chefe ? chefeDe(ficha) : GRANA(ficha.micro) + ' bichos'}<br>${ficha.dura ? '🔥 HORDA DURA · ' : ''}${ficha.tatica}${ficha.antidotos.length ? ' · use ' + ficha.antidotos.map(a => ANTIDOTOS[a].nome).join(', ') : ''}` : `<b>Horda ${h}</b>: ${chefeDe(p)}<br>é o chefão do lote`;
  }
  q.classList.toggle('rei', !!z && z.kind === 'chefe' || !z && aberto.h % 5 === 0);
  if (q.dataset.k !== chave) { q.dataset.k = chave; q.replaceChildren(window.LAB.fotoB(lote, bi, novo), cria('')); q.lastChild.style.flex = '1'; q.html = ''; }
  if (q.html !== html) q.lastChild.innerHTML = q.html = html;
}

function toque(e) {
  const c = e.target.closest('canvas.linha'), n = e.target.closest('.no');
  let novo = null;
  if (c) { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.clientWidth, perto = postos.filter(v => Math.abs(v.x - x) < v.d / 2 + 14).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (perto) novo = { id: perto.id }; }
  else if (n && !n.classList.contains('agora')) novo = { h: +n.dataset.h };
  if (!novo) { aberto = null; el('cardh-mais')?.remove(); el('b-info')?.click(); return; }
  aberto = aberto && aberto.id === novo.id && aberto.h === novo.h ? null : novo; mostraMais(window.LAB.S);
}

window.CARD = S => {
  const deve = raiz.classList.contains('movel') && raiz.classList.contains('pe'); raiz.classList.toggle('cardh', deve); if (!deve) { if (chave) { chave = ''; aberto = null; el('cardh-mais')?.remove(); el('hordas').onclick = null; } return false; }
  const q = el('hordas'), p = S.proxima, roda = S.phase === 'running', k = (roda ? 'r' : 'p' + p.micro) + p.horda;
  if (k !== chave || !q.firstChild?.classList.contains('faixa')) {
    chave = k; const f = cria('faixa');
    aberto = null; if (roda) { const [entra, sai] = PORTOES.monta(); f.append(entra, cria('linha', '', 'canvas'), sai); }
    else f.append(caminhoAteOChefe(p));
    q.replaceChildren(f); q.onclick = toque;
    // nome comprido de chefão: diminui a letra e, se ainda não couber antes do ✱, quebra em duas linhas
    for (const n of f.querySelectorAll('.rei.agora')) { const passa = () => n.parentNode.scrollWidth > n.parentNode.clientWidth;
      for (let t = 26; t > 20 && passa(); t--) n.style.fontSize = t - 1 + 'px';
      if (passa()) { n.style.fontSize = '19px'; n.querySelector('b').style.cssText = 'white-space:normal;line-height:1.05;min-width:0'; n.style.minWidth = '0'; } }
  }
  if (roda) { PORTOES.pinta(q, S); linhaDoTempo(S, q.querySelector('canvas.linha')); }
  mostraMais(S);
  return true;
};
