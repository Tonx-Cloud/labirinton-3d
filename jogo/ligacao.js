// Fala com a simulação (motor.js), que roda num worker, e guarda a partida no aparelho.
import { comEspera } from './pensador.js?v=52a1f09f28';
const w = new Worker(new URL('../motor.js?v=52a1f09f28', import.meta.url), { type: 'module' }), espera = new Map(); let n = 0;
// o desafio do dia abre pelo endereço (?desafio) e guarda em chaves próprias: a partida normal não é lida nem escrita enquanto ele está aberto
export const DESAFIO = new URLSearchParams(location.search).has('desafio'), hoje = () => new Date().toLocaleDateString('sv');
const TRES = ['partida', 'guardada', 'bloco'], chave = k => 'labirinton-' + (DESAFIO && (TRES.includes(k) || k === 'vez' || k.startsWith('recusada-')) ? 'desafio-' : '') + k;
const crua = (k, v) => { try { localStorage.setItem(chave(k), v); return true; } catch (e) { return false; } }, some = k => { try { localStorage.removeItem(chave(k)); } catch (e) {} };
// ---------- duas janelas (abas, ou o aplicativo e uma aba): só grava a que começou a jogar por último ----------
// Toda gravação carimba a "vez". Se o carimbo guardado não é o meu, outra janela gravou depois: esta para, senão a partida velha apagaria a nova
let minha = null, dona = false; const vez = () => guarda.le('vez'), carimba = () => { crua('vez', Date.now() + '-' + Math.random().toString(36).slice(2, 8)); minha = vez(); };
const outraGravou = () => { const v = vez(); return !!v && v !== minha; };
const larga = () => { if (dona && outraGravou()) { dona = false; dispatchEvent(new CustomEvent('outra-janela')); } return !dona; };
const podeGravar = () => { if (larga()) return false; carimba(); return true; };
addEventListener('storage', larga); addEventListener('pageshow', larga); document.addEventListener('visibilitychange', larga);
// chamada ao apertar Jogar: relê a partida se outra janela gravou enquanto esta estava na abertura
export async function assume() { while (outraGravou()) { minha = vez(); const r = await motor('inicio', oGuardado()); if (r.recusa) { location.reload(); return new Promise(() => {}); } } dona = true; carimba(); }
export const guarda = { le(k) { try { return localStorage.getItem(chave(k)); } catch (e) { return null; } }, poe(k, v) { return TRES.includes(k) && !podeGravar() ? false : crua(k, v); } };
export function trocaDesafio(abre) { const u = new URL(location.href); if (abre) u.searchParams.set('desafio', '1'); else u.searchParams.delete('desafio'); location.assign(u); }
w.onmessage = ({ data }) => { if (data.salva) { guarda.poe('partida', data.salva); return; } if (data.ponto) { guarda.poe('guardada', data.ponto); return; } if (data.campanha) { guarda.poe('campanha', data.campanha); return; } if (data.bloco !== undefined) { guarda.poe('bloco', data.bloco); return; } const f = espera.get(data.n); espera.delete(data.n); if (f) f(data.r); };
w.onerror = e => { document.getElementById('falha').textContent = 'O jogo não conseguiu começar neste navegador. Atualize o navegador e tente de novo. (' + (e.message || 'worker') + ')'; };
// a tela pede o estado desde o primeiro quadro: até a partida estar aberta, o pedido espera aqui, senão volta um erro no lugar da partida
let abriu; const aberta = new Promise(r => { abriu = r; }), manda = (q, d) => new Promise(r => { espera.set(++n, r); w.postMessage({ n, q, d }); });
export const motor = (q, d) => q === 'inicio' || q === 'confere' ? manda(q, d) : aberta.then(() => manda(q, d));
export const act = a => comEspera(motor('act', { who: 'voce', ...a })).then(r => { if ((a.type === 'start_wave' || a.type === 'boost' || a.type === 'auto' && a.on) && r.ok) motor('foto').then(f => guarda.poe('partida', f)); return r; });
// a partida de antes da escala nova é convertida ao abrir; a original fica guardada para poder voltar
const velha = guarda.le('partida'); if (velha && !velha.includes('"escala":') && !guarda.le('antes-escala')) guarda.poe('antes-escala', velha);
const oGuardado = () => ({ partida: guarda.le('partida'), guardada: guarda.le('guardada'), bloco: guarda.le('bloco'), campanha: guarda.le('campanha'), desafio: DESAFIO ? hoje() : null });
// ---------- partida que esta versão não abre: sai de lado com nome próprio e nunca é apagada ----------
export function poeDeLado(k) {
  const t = guarda.le(k); if (!t) return true; let i = 1, q = 'recusada-' + k; while (guarda.le(q)) q = `recusada-${k}-${++i}`;
  if (crua(q, t)) { some(k); return true; } some(k); if (crua(q, t)) return true; crua(k, t); return false; // sem lugar para as duas: muda de nome; se nem assim, fica onde estava
}
const deLado = () => { try { const p = chave('recusada-'); return Object.keys(localStorage).filter(q => q.startsWith(p)).map(q => 'recusada-' + q.slice(p.length)).sort(); } catch (e) { return []; } };
// troca a partida em jogo pela que estava de lado; a em jogo, se tiver algo, fica no lugar dela
export async function recupera(q, vazia) {
  await assume(); const t = guarda.le(q), atual = guarda.le('partida'); if (!t) return false; some(q);
  if (crua('partida', t) && (vazia || !atual || crua(q, atual))) { dona = false; location.reload(); return true; }
  if (atual) crua('partida', atual); else some('partida'); crua(q, t); return false;
}
export const inicio = (async () => {
  minha = vez();
  for (const k of ['guardada', 'bloco']) { const t = guarda.le(k); if (t && (await motor('confere', t)).motivo) poeDeLado(k); }
  const lado = []; for (const q of deLado()) { const f = await motor('confere', guarda.le(q)), k = q.split('-')[1]; if (!f.motivo && k !== 'partida' && !guarda.le(k)) { if (crua(k, guarda.le(q))) some(q); } else if (k !== 'bloco') lado.push({ q, ...f }); }
  const r = await motor('inicio', oGuardado()); abriu(); return { ...r, lado, ...(r.recusa ? { hordaRecusada: (await motor('confere', guarda.le('partida'))).horda } : {}) };
})();
