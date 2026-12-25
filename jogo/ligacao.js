// Fala com a simulação (motor.js), que roda num worker, e guarda a partida no aparelho.
import { comEspera } from './pensador.js?v=a7a7325ab5';
const w = new Worker(new URL('../motor.js?v=a7a7325ab5', import.meta.url), { type: 'module' }), espera = new Map(); let n = 0;
// o desafio do dia abre pelo endereço (?desafio) e guarda em chaves próprias: a partida normal não é lida nem escrita enquanto ele está aberto
export const DESAFIO = new URLSearchParams(location.search).has('desafio'), hoje = () => new Date().toLocaleDateString('sv');
const chave = k => 'labirinton-' + (DESAFIO && ['partida', 'guardada', 'bloco'].includes(k) ? 'desafio-' : '') + k;
export const guarda = { le(k) { try { return localStorage.getItem(chave(k)); } catch (e) { return null; } }, poe(k, v) { try { localStorage.setItem(chave(k), v); } catch (e) {} } };
export function trocaDesafio(abre) { const u = new URL(location.href); if (abre) u.searchParams.set('desafio', '1'); else u.searchParams.delete('desafio'); location.assign(u); }
w.onmessage = ({ data }) => { if (data.salva) { guarda.poe('partida', data.salva); return; } if (data.ponto) { guarda.poe('guardada', data.ponto); return; } if (data.campanha) { guarda.poe('campanha', data.campanha); return; } if (data.bloco !== undefined) { guarda.poe('bloco', data.bloco); return; } const f = espera.get(data.n); espera.delete(data.n); if (f) f(data.r); };
w.onerror = e => { document.getElementById('falha').textContent = 'O jogo não conseguiu começar neste navegador. Atualize o navegador e tente de novo. (' + (e.message || 'worker') + ')'; };
export const motor = (q, d) => new Promise(r => { espera.set(++n, r); w.postMessage({ n, q, d }); });
export const act = a => comEspera(motor('act', { who: 'voce', ...a })).then(r => { if ((a.type === 'start_wave' || a.type === 'boost' || a.type === 'auto' && a.on) && r.ok) motor('foto').then(f => guarda.poe('partida', f)); return r; });
// a partida de antes da escala nova é convertida ao abrir; a original fica guardada para poder voltar
const velha = guarda.le('partida'); if (velha && !velha.includes('"escala":') && !guarda.le('antes-escala')) guarda.poe('antes-escala', velha);
export const inicio = motor('inicio', { partida: guarda.le('partida'), guardada: guarda.le('guardada'), bloco: guarda.le('bloco'), campanha: guarda.le('campanha'), desafio: DESAFIO ? hoje() : null });
