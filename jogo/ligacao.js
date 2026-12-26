// Fala com a simulação (motor.js), que roda num worker, e guarda a partida no aparelho.
import { comEspera } from './pensador.js?v=bfc3bd455d';
const w = new Worker(new URL('../motor.js?v=bfc3bd455d', import.meta.url), { type: 'module' }), espera = new Map(); let n = 0;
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
export const guarda = { le(k) { try { return localStorage.getItem(chave(k)); } catch (e) { return null; } }, poe(k, v) {
  if (TRES.includes(k) && !podeGravar()) return false;
  const grava = () => { try { localStorage.setItem(chave(k), v); return true; } catch (e) { return false; } }; if (grava()) return true;
  // sem lugar: o ponto de retorno da derrota sai para caber a partida, que vale mais. Se nem assim couber, a tela avisa
  if (['partida', 'guardada', 'campanha', 'espaco'].includes(k) && this.le('bloco')) { this.tira('bloco'); if (grava()) { dispatchEvent(new CustomEvent('sem-lugar', { detail: 'bloco' })); return true; } } dispatchEvent(new CustomEvent('sem-lugar', { detail: k })); return false; }, tira(k) { try { localStorage.removeItem(chave(k)); } catch (e) {} } };
export function trocaDesafio(abre) { const u = new URL(location.href); if (abre) u.searchParams.set('desafio', '1'); else u.searchParams.delete('desafio'); location.assign(u); }
w.onmessage = ({ data }) => { if (data.salva) { guarda.poe('partida', data.salva); return; } if (data.ponto) { guarda.poe('guardada', data.ponto); return; } if (data.campanha) { guarda.poe('campanha', data.campanha); return; } if (data.bloco !== undefined) { guarda.poe('bloco', data.bloco); return; } const f = espera.get(data.n); espera.delete(data.n); if (f) f(data.r); };
w.onerror = e => { if (!e.message) return window.NAO_BAIXOU(); document.getElementById('falha').textContent = 'O jogo não conseguiu começar neste navegador. Atualize o navegador e tente de novo. (' + e.message + ')'; };
export const guardaFunciona = () => { const sim = crua('teste', '1'); some('teste'); return sim; };
export const minhaVez = () => !larga(); // esta janela ainda é a que joga a partida
let andando = false; // a tela pede o estado desde o primeiro quadro: até a partida estar aberta, o pedido espera aqui, senão volta um erro no lugar da partida
let abriu; const aberta = new Promise(r => { abriu = r; }), manda = (q, d) => new Promise(r => { if (q === 'ativa') andando = d; espera.set(++n, r); w.postMessage({ n, q, d }); });
export const motor = (q, d) => q === 'inicio' || q === 'confere' ? manda(q, d) : aberta.then(() => manda(q, d));
// ---------- espaços: mais de uma partida guardada ----------
// A que está em jogo mora no localStorage, como sempre; as outras ficam no IndexedDB, que aguenta partidas de 1 MB. A ficha é o resumo que a lista mostra
const ESPACOS = 5, espacoAtivo = () => +guarda.le('espaco') || 1;
const banco = () => new Promise((ok, falha) => { const p = indexedDB.open('labirinton', 1); p.onupgradeneeded = () => { p.result.createObjectStore('fichas', { keyPath: 'n' }); p.result.createObjectStore('partidas', { keyPath: 'n' }); }; p.onsuccess = () => ok(p.result); p.onerror = () => falha(p.error); });
const noBanco = async (modo, faz) => { const b = await banco(); return new Promise((ok, falha) => { const t = b.transaction(['fichas', 'partidas'], modo), r = faz(t.objectStore('fichas'), t.objectStore('partidas')); t.oncomplete = () => { b.close(); ok(r && r.result); }; t.onerror = t.onabort = () => { b.close(); falha(t.error); }; }); };
async function listaEspacos() { const f = await noBanco('readonly', a => a.getAll()), ativo = espacoAtivo(), agora = await motor('resumo'); return { ok: true, ativo, lista: Array.from({ length: ESPACOS }, (_, i) => { const n = i + 1, e = n === ativo ? { ...agora, data: null } : f.find(x => x.n === n); return e && e.tem ? { ...e, n } : { n, tem: false }; }) }; }
async function poePartida(d) { if (!podeGravar()) throw 0; if (await motor('troca', d)) throw 0; for (const k of TRES) guarda.tira(k); for (const k of TRES) if (d[k]) guarda.poe(k, d[k]); }
// a cópia de segurança de antes da escala nova ocupava lugar da partida: muda para o banco, e só sai daqui depois de gravada lá
const copia = DESAFIO ? null : guarda.le('antes-escala'); if (copia) noBanco('readwrite', (f, p) => p.put({ n: 'antes-escala', partida: copia })).then(() => guarda.tira('antes-escala')).catch(() => {});
const ESPACO = {
  espacos: listaEspacos,
  async espaco(n) {
    const de = espacoAtivo(); if (n === de) return listaEspacos(); if (!(n >= 1 && n <= ESPACOS)) return { ok: false, error: 'espaço: 1 a ' + ESPACOS };
    const andava = andando; await motor('ativa', false);
    try {
      const partida = await motor('foto'), resumo = await motor('resumo'), nova = await noBanco('readonly', (f, p) => p.get(n));
      if (nova && nova.partida && (await motor('confere', nova.partida)).motivo) return { ok: false, error: 'esta partida não abre nesta versão do jogo; ela continua guardada' };
      // a de agora só sai de cena depois de gravada: se o aparelho não tiver lugar, nada muda
      await noBanco('readwrite', (f, p) => { if (resumo.tem) { f.put({ ...resumo, n: de, data: Date.now() }); p.put({ n: de, partida, guardada: guarda.le('guardada') || '', bloco: guarda.le('bloco') || '' }); } else { f.delete(de); p.delete(de); } });
      await poePartida(nova || {}); guarda.poe('espaco', n);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // pede para o navegador não limpar as partidas quando faltar espaço
    } finally { await motor('ativa', andava); }
    return listaEspacos();
  },
  async apagaEspaco(n) { if (n === espacoAtivo()) await poePartida({}); else await noBanco('readwrite', (f, p) => { f.delete(n); p.delete(n); }); return listaEspacos(); },
};
export const act = a => ESPACO[a.type] ? DESAFIO ? Promise.resolve({ ok: false, error: 'isso não vale no desafio do dia' }) : ESPACO[a.type](+a.n).catch(() => ({ ok: false, error: 'este navegador não deixou guardar mais de uma partida' })) : comEspera(motor('act', { who: 'voce', ...a })).then(r => { if ((a.type === 'start_wave' || a.type === 'boost' || a.type === 'auto' && a.on) && r.ok) motor('foto').then(f => guarda.poe('partida', f)); return r; });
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
