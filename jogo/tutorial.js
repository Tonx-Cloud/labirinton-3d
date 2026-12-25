// Primeira partida de quem não tem partida salva: três flechas, o caminho dá a volta, play. A frase mora onde fica o card da horda, nunca sobre o tabuleiro.
import { guarda, inicio, DESAFIO } from './ligacao.js?v=b8d7de7168';

// lido antes de qualquer jogada: depois disso o jogo já começou a gravar
const nova = !DESAFIO && !guarda.le('partida') && !guarda.le('tutorial');

const el = id => document.getElementById(id), L = () => window.LAB;
const PASSOS = ['Toque na casa que pisca para pôr uma Flecha', 'Agora ponha mais duas nas casas que piscam', 'O caminho deu a volta nas torres. Toque em ▶'];

function comeca() {
  const estilo = document.createElement('style');
  estilo.textContent = `
#tut{position:absolute;z-index:6;display:flex;align-items:center;gap:8px;box-sizing:border-box;padding:4px 6px 4px 10px;background:#101b29;border:3px solid #ffd43b;border-radius:14px;color:#fff;font:800 20px/1.15 system-ui,sans-serif}
#tut span{flex:1}#tut button{flex:none;font:800 18px system-ui,sans-serif;min-width:74px;min-height:48px;border-radius:12px;border:2px solid #4b6079;background:#22344a;color:#fff}
.deitado #tut{flex-direction:column;justify-content:center;text-align:center;font-size:21px}.deitado #tut span{flex:none}
.tut-casa{position:absolute;z-index:3;pointer-events:none;border:4px solid #ffd43b;border-radius:50%;box-shadow:0 0 0 2px #000,0 0 16px 4px #ffd43bcc;animation:tut-pisca .8s ease-in-out infinite alternate}
#b-start.tut-aqui{outline:4px solid #ffd43b;outline-offset:1px;animation:tut-brilha .8s ease-in-out infinite alternate}
@keyframes tut-brilha{from{box-shadow:0 0 2px 0 #ffd43b}to{box-shadow:0 0 16px 8px #ffd43b}}
@keyframes tut-pisca{from{transform:scale(.82)}to{transform:scale(1.12)}}`;
  document.head.append(estilo);
  const caixa = document.createElement('div'); caixa.id = 'tut'; caixa.innerHTML = '<span></span><button>Pular</button>';
  const texto = caixa.firstChild, marcas = [0, 1, 2].map(() => Object.assign(document.createElement('div'), { className: 'tut-casa' }));
  let casas = null, fim = false;
  const acaba = () => { fim = true; guarda.poe('tutorial', '1'); caixa.remove(); marcas.forEach(m => m.remove()); el('b-start').classList.remove('tut-aqui'); };
  caixa.lastChild.onclick = acaba;

  function anda() {
    if (fim) return; requestAnimationFrame(anda);
    const S = L()?.S; if (!S || el('abertura')) return;
    if (S.phase === 'running' || S.wave > 1) return acaba();
    if (!casas) { // uma coluna de três atravessada no caminho: é o que mais mostra a volta
      const c = S.path.find(([x]) => x === (S.mapa ? S.mapa.area[0] : 0) + 4); if (!c) return; casas = [[c[0], c[1]], [c[0], c[1] - 1], [c[0], c[1] + 1]];
    }
    const h = el('hordas'), tela = el('c'), n = S.towers.length, passo = n === 0 ? 0 : n < 3 ? 1 : 2;
    if (caixa.parentElement !== h.parentElement) h.before(caixa);
    caixa.style.display = h.offsetWidth ? '' : 'none'; // menus recolhidos: ficam só as casas piscando
    for (const [k, v] of [['left', h.offsetLeft], ['top', h.offsetTop], ['width', h.offsetWidth], ['minHeight', h.offsetHeight]]) if (caixa.style[k] !== v + 'px') caixa.style[k] = v + 'px';
    if (texto.textContent !== PASSOS[passo]) texto.textContent = PASSOS[passo];
    el('b-start').classList.toggle('tut-aqui', passo === 2);
    const { C } = L(), [w, a] = C.dims, fx = tela.offsetWidth / w, fy = tela.offsetHeight / a, ocupada = new Set(S.towers.map(t => t.col + ',' + t.row));
    casas.forEach(([col, row], i) => {
      const m = marcas[i], mostra = passo < 2 && !ocupada.has(col + ',' + row) && (passo === 1 || i === 0);
      if (!mostra) { m.remove(); return; }
      if (m.parentElement !== tela.parentElement) tela.after(m);
      const x = col - 11 + .5, z = row - 7 + .5, [px, py] = C.projeta(x, .1, z), [qx, qy] = C.projeta(x + 1, .1, z), lado = Math.hypot((qx - px) * fx, (qy - py) * fy);
      m.style.width = m.style.height = lado + 'px'; m.style.left = tela.offsetLeft + px * fx - lado / 2 - 4 + 'px'; m.style.top = tela.offsetTop + py * fy - lado / 2 - 4 + 'px';
    });
  }
  anda();
}

if (nova) inicio.then(r => { if (!r.torres && r.horda === 1) comeca(); });
