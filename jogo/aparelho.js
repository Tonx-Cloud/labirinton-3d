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

export function chaveTamanho(fechaMenu, camera) {
  const css = document.createElement('style'), barra = document.createElement('div'), botao = document.createElement('button');
  // ocupa o lugar das torres à venda, nunca o do tabuleiro: em pé fica no rodapé (e o tabuleiro sobe), deitado e no PC fica na coluna da direita
  css.textContent = `#tam{position:fixed;left:6px;right:6px;bottom:3px;z-index:60;display:none;grid-template-columns:auto 44px 1fr 44px auto 44px 1fr 44px;gap:6px 4px;align-items:center;justify-items:center;padding:8px 10px;background:#2b2320;border:2px solid #ffd43b;border-radius:14px;color:#fff;font:700 16px system-ui,sans-serif;max-width:480px;margin:0 auto;box-sizing:border-box}#tam.on{display:grid}#tam button{width:100%;height:44px;padding:0;border:0;border-radius:10px;background:#4a3b34;color:#fff;font:700 22px system-ui,sans-serif}#tam button:disabled{opacity:.35}#tam .inc{grid-column:1/3}#tam input{grid-column:3/6;width:100%;height:44px;margin:0;accent-color:#ffd43b;touch-action:none}#tam #inclina-volta{grid-column:6/8;font-size:19px}#tam #inclina-volta:disabled{opacity:1;background:none}#tam .ok{background:#2f9e44}
.ajusta :is(#torres,#bolas,#sel,.barrinha.dir){visibility:hidden!important}
.movel #tam{grid-template-columns:auto 62px 1fr 62px auto 62px 1fr 62px;font-size:19px;max-width:540px;left:3px;right:3px}.movel #tam :is(button,input){height:62px}
.deitado #tam,.live #tam{left:auto;bottom:auto;align-content:center;margin:0}
.deitado #tam{right:3px;top:3px;width:202px;height:534px;grid-template-columns:62px 1fr 62px;gap:5px 4px}.deitado #tam :is(span,input){grid-column:1/-1}.deitado #tam #inclina-volta{grid-column:1/3}
.live #tam{right:auto;left:1294px;top:676px;width:300px;height:218px;padding:6px 12px;grid-template-columns:auto 50px 1fr 50px;gap:4px 8px}.live #tam .inc{grid-column:1}.live #tam input{grid-column:2/5}.live #tam #inclina-volta{grid-column:1/4}
.vertical:not(.movel) #tam{left:8px;right:8px;bottom:4px;max-width:none;font-size:28px}.vertical:not(.movel) #tam :is(button,input){height:66px;font-size:30px}`;
  barra.id = 'tam'; const abre = sim => { barra.classList.toggle('on', sim); document.documentElement.classList.toggle('ajusta', sim); };
  barra.innerHTML = ['torre', 'bicho'].map(k => `<span>${k === 'torre' ? 'Torre' : 'Bicho'}</span><button data-k="${k}" data-d="-1">−</button><b data-v="${k}"></b><button data-k="${k}" data-d="1">+</button>`).join('');
  // inclinação: guardada só quando sai da de fábrica, que é uma com a tela em pé e outra deitada
  const [de, ate] = camera.faixa, volta = document.createElement('button'), desliza = document.createElement('input'), nome = document.createElement('span');
  nome.className = 'inc'; nome.textContent = 'Inclinação'; Object.assign(desliza, { type: 'range', min: de, max: ate, step: 1, ariaLabel: 'Inclinação do tabuleiro' }); volta.id = 'inclina-volta'; volta.title = 'voltar à inclinação de fábrica'; const fecha = document.createElement('button'); fecha.className = 'ok'; fecha.textContent = '✓'; fecha.title = 'pronto'; barra.append(nome, desliza, volta, fecha);
  let salva = 0; try { salva = +localStorage.getItem('labirinton-inclina') || 0; } catch (e) {}
  const inclina = (g, guarda) => { salva = camera.poe(g); const v = camera.graus(); desliza.value = v; volta.textContent = salva ? `↺ ${v}°` : v + '°'; volta.disabled = !salva; if (guarda) try { if (salva) localStorage.setItem('labirinton-inclina', salva); else localStorage.removeItem('labirinton-inclina'); } catch (e) {} };
  desliza.oninput = () => inclina(+desliza.value, true); inclina(salva);
  const pinta = () => barra.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; barra.querySelector(`[data-v="${k}"]`).textContent = Math.round(TAM[k] * 100) + '%'; b.disabled = limita(TAM[k] + b.dataset.d * .1) === TAM[k]; });
  barra.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('ok')) return abre(false);
    if (b === volta) return inclina(0, true);
    const k = b.dataset.k; TAM[k] = limita(TAM[k] + b.dataset.d * .1); poeTam(k); TAM.mudou(); pinta();
  };
  botao.id = 'b-tam'; botao.textContent = '📏 Tamanhos e inclinação'; botao.onclick = () => { fechaMenu(); pinta(); inclina(salva); abre(true); };
  document.head.append(css); document.body.append(barra);
  const grade = document.querySelector('#menu .grade'); grade.insertBefore(botao, grade.querySelector('#b-opina'));
}
const poeTam = k => { try { localStorage.setItem('labirinton-tam-' + k, TAM[k]); } catch (e) {} };
