// Janela da imagem: o próprio tabuleiro de agora, desenhado em cada qualidade, para escolher tocando.
// Também liga e desliga as letras e os números do muro. A escolha das coordenadas fica guardada no aparelho.
import { QUALIDADES } from './cena.js?v=bfc3bd455d';

const CHAVE = 'labirinton-coordenadas';
// o que muda em cada uma, conferido com a tabela QUALIDADES
const DIZ = { alta: 'Nitidez cheia, sombra fina e brilho', media: '80% da nitidez, sombra mais simples', baixa: '66% da nitidez, sem brilho', leve: '55% da nitidez, sem sombra nem brilho' };
const estilo = document.createElement('style');
estilo.textContent = `
#imagem{display:none;position:fixed;inset:0;z-index:33;align-items:center;justify-content:center;background:#05070be6;color:#f4f8fc;font-family:'Segoe UI',system-ui,sans-serif}#imagem.on{display:flex}:is(.live,.vertical,.movel) #imagem{position:absolute}
#imagem .cx{box-sizing:border-box;width:900px;max-width:96%;max-height:97%;overflow:auto;background:#0c141f;border:3px solid var(--ouro);border-radius:24px;padding:16px 18px;box-shadow:0 20px 60px #000}
#imagem header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}#imagem h3{font-size:30px;margin:0}#imagem .x{width:64px;height:64px;padding:0;font-size:26px;flex:none}
#imagem .op{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
#imagem .op button{display:flex;flex-direction:column;align-items:stretch;min-width:0;padding:6px;border:3px solid #33445a;border-radius:16px;background:#16212f;color:inherit;text-align:left;white-space:normal;cursor:pointer}#imagem .op button.on{border-color:#51cf66;background:#16331f}
#imagem canvas{display:block;width:100%;aspect-ratio:3/2;border-radius:10px;background:#0a1018}#imagem .op b{font-size:22px;line-height:1.3;margin-top:4px}#imagem .op .on b::after{content:' ✓';color:#69db7c}#imagem .op small{font-size:17px;line-height:1.2;color:#c9d6e4;font-weight:500}
#imagem .eixos{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;min-height:66px;margin-top:12px;padding:6px 14px;border-radius:16px;font-size:21px;line-height:1.15;text-align:left;white-space:normal}#imagem .eixos i{flex:none;position:relative;width:64px;height:36px;border-radius:18px;background:#4b5a6b}#imagem .eixos i::after{content:'';position:absolute;left:4px;top:4px;width:28px;height:28px;border-radius:50%;background:#fff}#imagem .eixos.on i{background:#23803a}#imagem .eixos.on i::after{left:32px}
.movel.pe #imagem .op{grid-template-columns:1fr 1fr}.movel.pe #imagem .cx{padding:12px}
.deitado #imagem .cx{padding:8px 14px}.deitado #imagem header{margin-bottom:4px}
.vertical:not(.movel) #imagem .cx{width:1000px;padding:28px}.vertical:not(.movel) #imagem .op{grid-template-columns:1fr 1fr;gap:20px}.vertical:not(.movel) #imagem h3{font-size:50px}.vertical:not(.movel) #imagem .x{width:100px;height:100px;font-size:42px}.vertical:not(.movel) #imagem .op b{font-size:40px}.vertical:not(.movel) #imagem .op small{font-size:30px}.vertical:not(.movel) #imagem .eixos{min-height:120px;font-size:36px}`;
document.head.append(estilo);

// alvo() = ponto do tabuleiro que aparece no recorte; escolhida() = qualidade em uso; escolhe(q) troca
export function criaImagem({ C, alvo, escolhida, escolhe, aoFim }) {
  let ver = true; try { ver = localStorage.getItem(CHAVE) !== '0'; } catch (e) {} C.eixos(ver);
  const q = document.createElement('div'); q.id = 'imagem'; q.innerHTML = `<div class="cx"><header><h3>🎨 Imagem</h3><button class="x" title="fechar" aria-label="fechar">✕</button></header><div class="op">${Object.entries(QUALIDADES).map(([k, v]) => `<button data-q="${k}"><canvas width="360" height="240"></canvas><b>${v.nome}</b><small>${DIZ[k]}</small></button>`).join('')}</div><button class="eixos"><span>Letras e números no muro</span><i></i></button></div>`;
  document.body.append(q); const eixos = q.querySelector('.eixos'), ops = [...q.querySelectorAll('.op button')]; let vez = 0;
  const pinta = () => { for (const b of ops) b.classList.toggle('on', b.dataset.q === escolhida()); eixos.classList.toggle('on', ver); eixos.setAttribute('aria-pressed', ver); };
  const fecha = () => { q.classList.remove('on'); vez++; };
  function abre() {
    pinta(); q.classList.add('on'); const minha = ++vez, p = alvo(), fila = [...ops];
    // uma por quadro: trocar a qualidade refaz sombra e telas, e as quatro de uma vez travariam o celular
    (function tira() {
      const b = fila.shift(); if (minha !== vez || !b) { if (minha === vez) aoFim(); return; }
      const atual = escolhida(), c = b.querySelector('canvas'); C.amostra(b.dataset.q, p.x, p.z, c); if (atual !== b.dataset.q) C.qualidade(atual);
      requestAnimationFrame(tira);
    })();
  }
  q.onclick = e => {
    if (e.target === q || e.target.closest('.x')) return fecha();
    const b = e.target.closest('[data-q]'); if (b) { escolhe(b.dataset.q); return pinta(); }
    if (e.target.closest('.eixos')) { ver = !ver; try { localStorage.setItem(CHAVE, ver ? '1' : '0'); } catch (e) {} C.eixos(ver); pinta(); }
  };
  addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  return { abre, fecha };
}
