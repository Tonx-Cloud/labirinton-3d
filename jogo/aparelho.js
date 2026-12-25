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
