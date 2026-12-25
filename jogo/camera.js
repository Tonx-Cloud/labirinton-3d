// Câmera no bicho da frente: ligada, a lente do próprio jogo aproxima e persegue quem está mais perto da saída.
const PERTO = 2.7, raiz = document.documentElement;
const estilo = document.createElement('style');
estilo.textContent = `
.cam .placa{display:none!important}
#b-cam svg{display:block;width:26px;height:26px;margin:0 auto}#b-cam .traco{stroke:#fff;stroke-width:5}#b-cam.menos .em-pe,#b-cam:not(.tudo) .todo,#b-cam.tudo .lupa{display:none}#b-cam .todo{stroke:#ffe3a8;stroke-width:6;stroke-linejoin:round}#b-cam .todo.fora{stroke:#1b120c;stroke-width:12}
#botoes #b-cam{display:inline-flex;flex-direction:column;align-items:center;justify-content:center}#botoes #b-cam small{font-size:12px;line-height:1}.vertical #botoes #b-cam svg{width:36px;height:36px}
.cam #chefe span{white-space:normal;overflow:visible}.cam.vertical #corre{bottom:214px}`;
document.head.append(estilo);
const b = document.createElement('button'); b.id = 'b-cam'; b.innerHTML = `<span><svg viewBox="0 0 48 48" fill="none" stroke-linecap="round"><g class="lupa"><path d="M31 31l10.5 10.5" stroke="#1b120c" stroke-width="12"/><path d="M32 32l9.5 9.5" stroke="#c98a4b" stroke-width="7"/><circle cx="20" cy="20" r="15" fill="#0b2540" fill-opacity=".75" stroke="#1b120c" stroke-width="8"/><circle cx="20" cy="20" r="15" stroke="#ffe3a8" stroke-width="4.6"/><path class="traco" d="M12.5 20h15"/><path class="traco em-pe" d="M20 12.5v15"/></g><path class="todo fora" d="M8 18V8h10M30 8h10v10M40 30v10H30M18 40H8V30"/><path class="todo" d="M8 18V8h10M30 8h10v10M40 30v10H30M18 40H8V30"/></svg></span><small></small>`; document.getElementById('b-menu').before(b); // no celular ela vai para a coluna de bolinhas
let on = false, antes = 0, vista = null;
// o desenho mostra o que o toque vai fazer: mais aproxima; menos tira o zoom, mesmo o feito com os dedos; as setas trazem de volta o tabuleiro arrastado ou girado
const ROTULO = { mais: ['zoom', 'zoom no bicho da frente'], menos: ['normal', 'tirar o zoom'], tudo: ['ver tudo', 'mostrar o tabuleiro inteiro'] };
const estado = () => !window.LAB ? 'mais' : on || LAB.C.vista.z > 1.03 ? 'menos' : LAB.C.mexida() ? 'tudo' : 'mais';
function pintaLupa() {
  const e = estado(); if (e === vista) return; if (coluna && raiz.classList.contains('pe')) guarda(e === 'menos'); vista = e;
  b.classList.toggle('menos', e === 'menos'); b.classList.toggle('tudo', e === 'tudo'); b.lastChild.textContent = ROTULO[e][0]; b.title = b.ariaLabel = ROTULO[e][1];
}
const meio = () => { const r = LAB.C.regiao; return [r.x + r.w / 2, r.y + r.h / 2]; };
b.onclick = () => { on = estado() === 'mais'; raiz.classList.toggle('cam', on); if (!on) LAB.C.reinicia(); LAB.aoVer(); pintaLupa(); };
// quem mexe com os dedos quer escolher a vista: a perseguição solta e o zoom fica como a pessoa deixar
const cv = document.getElementById('c'), dedos = new Map();
const larga = () => { if (!on) return; on = false; raiz.classList.remove('cam'); };
cv.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size > 1) larga(); });
cv.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 9) larga(); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => dedos.delete(e.pointerId));
cv.addEventListener('wheel', larga, { passive: true });
// no celular, boosters e zoom formam uma coluna de bolinhas na esquerda; a primeira recolhe os boosters
let coluna = null, abre = null, cargas = -1, fechado = false;
// com zoom, em pé, os boosters somem de cima das casas; o lugar deles fica, para a lupa não fugir do dedo, e o botão de cima mostra de novo.
// Com o robô jogando a coluna fica recolhida: abre sozinha quando ele usa um booster e recolhe de novo. Na mão, quem joga abre e fecha
const VER = 4500, ESPIA = 8000; let guardado = false, mostraAte = 0, ultimo = null, aberta = null;
const robo = () => !!LAB.S && !LAB.S.humano, vendo = () => robo() ? performance.now() < mostraAte : !fechado && !guardado;
function guarda(sim) { guardado = sim; pintaColuna(); }
function pintaColuna() {
  const v = vendo(), pe = raiz.classList.contains('pe'), vago = !v && pe && (robo() || guardado && !fechado); // vago = some mas segura o lugar
  const k = v + '|' + vago; if (k === aberta) return; aberta = k;
  coluna.classList.toggle('guardado', vago); coluna.classList.toggle('fechado', !v && !vago); abre.firstChild.innerHTML = v ? SETA : '🚀';
}
function olhaUso() {
  let n = 0; for (const e of LAB.S?.events || []) if (e.type === 'boost') n = Math.max(n, e.seq);
  if (ultimo !== null && n > ultimo && robo()) mostraAte = performance.now() + VER; ultimo = LAB.S ? n : null;
}
const SETA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4 21.5 18.5h-19z"/></svg>'; // desenhada, e não letra: a letra ▲ vem fora do meio e muda de aparelho para aparelho
function montaColuna() {
  coluna = document.createElement('div'); coluna.id = 'bolas';
  abre = document.createElement('button'); abre.id = 'b-bst'; abre.title = 'mostrar ou recolher os boosters'; abre.innerHTML = '<span></span><kbd></kbd>';
  coluna.append(abre, document.getElementById('boosters'), b); document.body.append(coluna);
  try { fechado = localStorage.getItem('labirinton-bolas') === 'fechado'; } catch (e) {}
  aberta = null; pintaColuna(); abre.onclick = () => {
    if (robo()) { mostraAte = vendo() ? 0 : performance.now() + ESPIA; return pintaColuna(); }
    if (guardado) { fechado = false; return guarda(false); } fechado = !fechado; pintaColuna(); try { localStorage.setItem('labirinton-bolas', fechado ? 'fechado' : 'aberto'); } catch (e) {}
  };
}
function contaCargas() { // recolhido, o número diz quantas cargas há para usar
  const S = LAB.S, n = S ? S.boosters.reduce((t, x) => t + (S.wave >= x.unlock ? x.cargas : 0), 0) : 0;
  coluna.classList.toggle('tem-gratis', !!S && S.boosters.some(x => x.gratis)); if (n !== cargas) { cargas = n; abre.lastChild.textContent = n; }
}
(function segue(agora) {
  requestAnimationFrame(segue); const k = 1 - Math.exp(-Math.min(.1, (agora - antes) / 1000) * 3.5); antes = agora;
  if (!coluna && raiz.classList.contains('movel') && document.getElementById('boosters')) montaColuna();
  if (coluna) { contaCargas(); olhaUso(); pintaColuna(); }
  pintaLupa();
  const C = LAB.C; if (!on || !C.regiao) return;
  const f = LAB.lider, [cx, cy] = meio();
  C.zoom(C.vista.z + ((f ? PERTO : 1) - C.vista.z) * k, cx, cy);
  if (f) { const [px, py] = C.projeta(f.x, .4, f.z); C.move((cx - px) * k, (cy - py) * k, true); }
})(0);
