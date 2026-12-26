// Botão ✱ no card da horda: o que vem, o poder do tabuleiro e a chance, medida simulando a própria horda.
const el = (tag, html = '', id = '') => { const e = document.createElement(tag); if (id) e.id = id; e.innerHTML = html; return e; };
const curto = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e5 ? String(Math.floor(n / 1e4) / 100).replace('.', ',') + ' M' : n >= 1e4 ? Math.round(n / 1e3) + ' mil' : (n < 100 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString('pt-BR');
const estilo = el('style', `
#b-info{position:absolute;z-index:4;border-radius:14px;border:2px solid #4b6079;background:#22344a;color:#ffd43b;font:900 30px system-ui,sans-serif;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
.pe #b-info{right:3px;top:114px;width:44px;height:56px}.pe #hordas{right:51px!important}
.vertical #b-info{right:8px;top:154px;width:66px;height:72px;font-size:42px}.vertical #hordas{width:990px!important;grid-template-columns:516px 466px!important}
.deitado #b-info{left:143px;top:304px;width:42px;height:42px}
/* dentro da moldura de 1600: no canto do quadro da horda atual, cuja primeira linha abre espaço para ele */
.live #b-info{left:1550px;top:391px;width:40px;height:32px;font-size:24px}.live .escolheu #b-info{top:485px}.live .hz.ja .l1{padding-right:46px}
#info{position:fixed;inset:4% 3%;z-index:60;overflow:auto;background:#111a26f7;border:2px solid #ffd43b;border-radius:18px;padding:16px;color:#eef4fb;font:600 clamp(17px,2.6vmin,32px)/1.35 system-ui,sans-serif;box-shadow:0 10px 50px #000}
#info h2{margin:0 0 8px;font-size:1.35em;color:#ffd43b}#info h3{margin:14px 0 4px;font-size:1em;color:#9fc4ff;text-transform:uppercase}
#info ul{margin:0;padding-left:1.1em}#info li{margin:4px 0}#info .chance{font-size:2.6em;font-weight:900;line-height:1.1}
#info button{position:sticky;top:0;float:right;font-size:1.3em;width:2em;height:2em;border-radius:12px;border:0;background:#c92a2a;color:#fff}`);
const botao = el('button', '✱', 'b-info'); botao.title = 'detalhes da horda';
let vez = 0, sim = null;
const fecha = () => { vez++; sim?.terminate(); sim = null; document.getElementById('info')?.remove(); };
async function abre() {
  fecha(); const minha = ++vez, S = window.LAB.S, p = S.proxima;
  const atiram = S.towers.filter(t => t.dmg > 0 && (t.mae || t.type !== 'support' && t.type !== 'push')), forca = atiram.reduce((s, t) => s + t.dmg * (t.alvos || 1) / t.rate, 0);
  const q = el('div', `<button aria-label="fechar">✕</button><h2>${p.chefao ? '👑 ' : ''}Horda ${p.horda}: ${p.lote_nome}</h2>
    <h3>Bichos</h3><ul>${p.bichos.filter(b => b.qtd).map(b => `<li><b>${b.qtd}× ${b.nome}</b>: ${b.poder}</li>`).join('')}</ul>
    <h3>Vida somada dos bichos</h3><div><b>${curto(p.vida_total)}</b> · ${p.micro} bichos, ${curto(p.vida_cada)} cada${p.vida_chefe ? ` · chefão ${curto(p.vida_chefe)}` : ''}</div>
    ${p.antidotos.length ? `<h3>Antídoto</h3><div>${p.antidotos.map(id => ANTIDOTOS[id].nome).join(', ')}</div>` : ''}
    <h3>Tática deles</h3><div>${p.tatica}</div>${p.sub ? '<div>⭐ Tem subchefe: quem o derruba dá XP às torres vizinhas.</div>' : ''}${p.sem_magia ? `<div>🛡 <b>${p.sem_magia}</b> à prova de magia: o Mago não os fere, não suga e não enfeitiça. Use as outras torres.</div>` : ''}${p.voador ? '<div>🕊 Tem voador: ele puxa o tiro das torres que o alcançam para o bando veloz passar. Derrube e ganhe um booster.</div>' : ''}
    ${TELACAM.extras(S)}
    ${TELAGUIA.botao}
    <h3>Seu tabuleiro agora</h3><div><b>${S.towers.length}</b> torres · <b>${curto(forca)}</b> de dano por segundo somado</div>
    <h3>Chance sem comprar nem usar nada</h3><div id="chance">calculando…</div>`, 'info');
  document.body.append(q); q.querySelector('button').onclick = fecha;
  const alvo = q.querySelector('#chance'), L = await import('./ligacao.js?v=67311adf96').catch(() => null);
  if (!L) { alvo.textContent = 'o cálculo existe na versão do celular'; return; }
  if (L.preve) { // no PC quem simula é o servidor do jogo
    const r = await L.preve().catch(() => ({})); if (minha !== vez) return;
    if (!r.res?.length) { alvo.textContent = r.error || 'não deu para calcular'; return; }
    const venceu = r.res.filter(x => x.venceu).length, limpo = r.res.filter(x => x.venceu && !x.perdeu).length, vidas = r.res.reduce((s, x) => s + x.perdeu, 0) / r.res.length, pct = Math.round(100 * venceu / r.res.length);
    alvo.innerHTML = `<div class="chance" style="color:${pct >= 80 ? '#51ff7a' : pct >= 40 ? '#ffd43b' : '#ff6b6b'}">${pct}%</div>
      venceu ${venceu} de ${r.res.length} simulações · sem perder vida em ${limpo}<br>perde ${window.TABULEIROS.perdidas(vidas)} de ${window.TABULEIROS.vidas(r.res[0].vidas)} vidas em média`;
    return;
  }
  const partida = await L.motor('foto'); if (minha !== vez) return;
  sim = new Worker(new URL('../motor.js?v=67311adf96', import.meta.url), { type: 'module' });
  const res = [], inicio = performance.now(), TOTAL = 10;
  sim.onmessage = ({ data }) => {
    if (minha !== vez || data.n === undefined) return; // o motor também manda o salvamento: ignorar
    if (data.r.ok === false) { alvo.textContent = 'não deu para calcular'; return; }
    res.push(data.r); const venceu = res.filter(r => r.venceu), limpo = res.filter(r => r.venceu && !r.perdeu).length, vidas = res.reduce((s, r) => s + r.perdeu, 0) / res.length;
    const acabou = res.length >= TOTAL || performance.now() - inicio > 9000, pct = Math.round(100 * venceu.length / res.length);
    alvo.innerHTML = `<div class="chance" style="color:${pct >= 80 ? '#51ff7a' : pct >= 40 ? '#ffd43b' : '#ff6b6b'}">${pct}%</div>
      venceu ${venceu.length} de ${res.length} simulações · sem perder vida em ${limpo}<br>perde ${window.TABULEIROS.perdidas(vidas)} de ${window.TABULEIROS.vidas(data.r.vidas)} vidas em média${acabou ? '' : '<br><small>ainda simulando…</small>'}`;
    if (acabou) { sim.terminate(); sim = null; } else sim.postMessage({ n: res.length, q: 'preve', d: partida });
  };
  sim.onerror = () => { alvo.textContent = 'não deu para calcular neste aparelho'; };
  sim.postMessage({ n: 0, q: 'preve', d: partida });
}
botao.onclick = abre;
// trocou a dificuldade com o painel aberto: espera a tela receber o estado novo e refaz vida e chance
document.addEventListener('labirinton-nivel', async e => {
  if (!document.getElementById('info')) return; const minha = vez;
  for (let i = 0; i < 60 && window.LAB.S.nivel !== e.detail; i++) await new Promise(r => setTimeout(r, 50));
  const q = document.getElementById('info'); if (!q || minha !== vez) return; const rolou = q.scrollTop; abre(); document.getElementById('info').scrollTop = rolou;
});
// sem motor no aparelho (tela do OBS) não há o que calcular: nem o botão nem o espaço dele aparecem
import('./ligacao.js?v=67311adf96').then(() => { document.head.append(estilo); document.getElementById('hordas').before(botao); }, () => {});
