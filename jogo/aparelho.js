// Jogo na mão: a tela não apaga no meio da horda e o aparelho treme de leve quando um bicho passa. As duas têm chave no menu.
const le = k => { try { return localStorage.getItem(k) !== '0'; } catch (e) { return true; } };
const poe = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} };
const liga = { acesa: le('labirinton-acesa'), vibra: le('labirinton-vibra') };
let trava = null, pedindo = false, parada = 99, ultima = 0;

export function vibra() {
  const t = performance.now(); if (!liga.vibra || !navigator.vibrate || t - ultima < 500) return;
  ultima = t; navigator.vibrate(70);
}

// a trava cai sozinha quando a pessoa sai da aba: o relógio pede de novo na volta
async function tela() {
  const S = window.LAB && window.LAB.S, quer = liga.acesa && parada < 8 && !!S && !S.over && document.visibilityState === 'visible';
  if (quer && !trava && !pedindo) {
    pedindo = true;
    try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } catch (e) {} // o aparelho pode recusar, como na economia de bateria
    pedindo = false;
  } else if (!quer && trava) { const t = trava; trava = null; t.release().catch(() => {}); }
}

function chave(id, rotulo, qual) {
  const b = document.createElement('button'), pinta = () => { b.textContent = `${rotulo}: ${liga[qual] ? 'sim' : 'não'}`; };
  b.id = id; b.onclick = () => { liga[qual] = !liga[qual]; poe('labirinton-' + qual, liga[qual]); pinta(); };
  pinta(); const grade = document.querySelector('#menu .grade'); grade.insertBefore(b, grade.querySelector('#b-opina')); // antes do botão largo do fim, para não abrir linha nova
}

if ('wakeLock' in navigator) {
  chave('b-acesa', '💡 Tela acesa', 'acesa');
  // entre uma horda e a seguinte ela continua acesa por uns segundos, sem piscar a trava
  setInterval(() => { const S = window.LAB && window.LAB.S; parada = S && S.phase === 'running' ? 0 : parada + 1; tela(); }, 1000);
}
if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) chave('b-vibra', '📳 Vibrar', 'vibra');

// tamanho das torres e dos bichos no tabuleiro, só no desenho: a conta do jogo não muda
const limita = v => Math.min(1.6, Math.max(.6, Math.round((+v || 1) * 10) / 10));
const leTam = k => { try { return limita(localStorage.getItem('labirinton-tam-' + k)); } catch (e) { return 1; } };
export const TAM = { torre: leTam('torre'), bicho: leTam('bicho'), mudou: () => {} };

// a barra fica no rodapé, por cima das torres à venda, para o tabuleiro continuar à vista enquanto ajusta
export function chaveTamanho(fechaMenu) {
  const css = document.createElement('style'), barra = document.createElement('div'), botao = document.createElement('button');
  css.textContent = '#tam{position:fixed;left:6px;right:6px;bottom:6px;z-index:60;display:none;grid-template-columns:auto 56px 64px 56px 1fr;gap:6px;align-items:center;justify-items:center;padding:8px 10px;background:#141c33f2;border:2px solid #ffd43b;border-radius:14px;color:#fff;font:700 16px system-ui,sans-serif;max-width:420px;margin:0 auto}#tam.on{display:grid}#tam button{width:100%;height:40px;border:0;border-radius:10px;background:#2b3a63;color:#fff;font:700 22px system-ui,sans-serif}#tam button:disabled{opacity:.35}#tam .ok{grid-column:5;grid-row:1/3;height:86px;background:#2f9e44}';
  barra.id = 'tam';
  barra.innerHTML = ['torre', 'bicho'].map(k => `<span>${k === 'torre' ? 'Torre' : 'Bicho'}</span><button data-k="${k}" data-d="-1">−</button><b data-v="${k}"></b><button data-k="${k}" data-d="1">+</button>${k === 'torre' ? '<button class="ok">✓</button>' : ''}`).join('');
  const pinta = () => barra.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; barra.querySelector(`[data-v="${k}"]`).textContent = Math.round(TAM[k] * 100) + '%'; b.disabled = limita(TAM[k] + b.dataset.d * .1) === TAM[k]; });
  barra.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('ok')) return barra.classList.remove('on');
    const k = b.dataset.k; TAM[k] = limita(TAM[k] + b.dataset.d * .1); poeTam(k); TAM.mudou(); pinta();
  };
  botao.id = 'b-tam'; botao.textContent = '📏 Tamanho das torres e bichos'; botao.onclick = () => { fechaMenu(); pinta(); barra.classList.add('on'); };
  document.head.append(css); document.body.append(barra);
  const grade = document.querySelector('#menu .grade'); grade.insertBefore(botao, grade.querySelector('#b-opina'));
}
const poeTam = k => { try { localStorage.setItem('labirinton-tam-' + k, TAM[k]); } catch (e) {} };
