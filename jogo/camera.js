// Câmera no bicho da frente: ligada, a lente do próprio jogo aproxima e persegue quem está mais perto da saída.
const PERTO = 2.7, raiz = document.documentElement;
const estilo = document.createElement('style');
estilo.textContent = `
#b-cam{position:absolute;z-index:9;left:6px;top:178px;width:66px;height:66px;border-radius:16px;border:3px solid #4b6079;background:#22344acc;font-size:32px;padding:0;cursor:pointer}
.deitado #b-cam{left:196px;top:6px}.deitado.recolhido #b-cam{left:42px}
.cam #b-cam{border-color:#ffd43b;background:#1f8a3ccc}.cam .placa{display:none!important}`;
document.head.append(estilo);
const b = document.createElement('button'); b.id = 'b-cam'; b.textContent = '🎥'; b.title = 'câmera no bicho da frente'; document.body.append(b);
let on = false, antes = 0;
const meio = () => { const r = LAB.C.regiao; return [r.x + r.w / 2, r.y + r.h / 2]; };
b.onclick = () => { on = !on; raiz.classList.toggle('cam', on); if (!on) LAB.C.zoom(1, ...meio()); };
(function segue(agora) {
  requestAnimationFrame(segue); const k = 1 - Math.exp(-Math.min(.1, (agora - antes) / 1000) * 3.5); antes = agora;
  const C = LAB.C; if (!on || !C.regiao) return;
  const f = LAB.lider, [cx, cy] = meio();
  C.zoom(C.vista.z + ((f ? PERTO : 1) - C.vista.z) * k, cx, cy);
  if (f) { const [px, py] = C.projeta(f.x, .4, f.z); C.move((cx - px) * k, (cy - py) * k); }
})(0);
