// Câmera no bicho da frente: ligada, a lente do próprio jogo aproxima e persegue quem está mais perto da saída.
const PERTO = 2.7, raiz = document.documentElement;
const estilo = document.createElement('style');
estilo.textContent = `
#b-cam{position:absolute;z-index:9;left:6px;bottom:122px;width:92px;height:84px;border-radius:18px;border:4px solid #ffd43b;background:#1971c2;color:#fff;font:800 17px system-ui,sans-serif;padding:0;cursor:pointer;box-shadow:0 6px 18px #000c}
#b-cam span{display:block;font-size:36px;line-height:1.15}
.deitado #b-cam{left:196px;bottom:6px}.deitado.recolhido #b-cam{left:42px}
.cam #b-cam{background:#1f8a3c}.cam .placa{display:none!important}
.cam #chefe span{white-space:normal;overflow:visible}.cam.vertical #corre{bottom:214px}`;
document.head.append(estilo);
const b = document.createElement('button'); b.id = 'b-cam'; b.innerHTML = '<span>🔍</span>zoom'; b.title = 'câmera no bicho da frente'; document.body.append(b);
let on = false, antes = 0;
const meio = () => { const r = LAB.C.regiao; return [r.x + r.w / 2, r.y + r.h / 2]; };
b.onclick = () => { on = !on; raiz.classList.toggle('cam', on); b.lastChild.textContent = on ? 'sair' : 'zoom'; if (!on) LAB.C.zoom(1, ...meio()); };
// quem mexe com os dedos quer escolher a vista: a perseguição solta e o zoom fica como a pessoa deixar
const cv = document.getElementById('c'), dedos = new Map();
const larga = () => { if (!on) return; on = false; raiz.classList.remove('cam'); b.lastChild.textContent = 'zoom'; };
cv.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size > 1) larga(); });
cv.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 9) larga(); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => dedos.delete(e.pointerId));
cv.addEventListener('wheel', larga, { passive: true });
// no celular, boosters e zoom formam uma coluna de bolinhas na esquerda; a primeira recolhe os boosters
let coluna = null, abre = null, cargas = -1;
function montaColuna() {
  coluna = document.createElement('div'); coluna.id = 'bolas';
  abre = document.createElement('button'); abre.id = 'b-bst'; abre.title = 'mostrar ou recolher os boosters'; abre.innerHTML = '<span></span><kbd></kbd>';
  coluna.append(abre, document.getElementById('boosters'), b); document.body.append(coluna);
  const poe = f => { coluna.classList.toggle('fechado', f); abre.firstChild.textContent = f ? '🚀' : '▲'; };
  let fechado = false; try { fechado = localStorage.getItem('labirinton-bolas') === 'fechado'; } catch (e) {}
  poe(fechado); abre.onclick = () => { fechado = !fechado; poe(fechado); try { localStorage.setItem('labirinton-bolas', fechado ? 'fechado' : 'aberto'); } catch (e) {} };
}
function contaCargas() { // recolhido, o número diz quantas cargas há para usar
  const S = LAB.S, n = S ? S.boosters.reduce((t, x) => t + (S.wave >= x.unlock ? x.cargas : 0), 0) : 0;
  if (n !== cargas) { cargas = n; abre.lastChild.textContent = n; }
}
(function segue(agora) {
  requestAnimationFrame(segue); const k = 1 - Math.exp(-Math.min(.1, (agora - antes) / 1000) * 3.5); antes = agora;
  if (!coluna && raiz.classList.contains('movel') && document.getElementById('boosters')) montaColuna();
  if (coluna) contaCargas();
  const C = LAB.C; if (!on || !C.regiao) return;
  const f = LAB.lider, [cx, cy] = meio();
  C.zoom(C.vista.z + ((f ? PERTO : 1) - C.vista.z) * k, cx, cy);
  if (f) { const [px, py] = C.projeta(f.x, .4, f.z); C.move((cx - px) * k, (cy - py) * k); }
})(0);
