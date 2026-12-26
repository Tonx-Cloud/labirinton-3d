// Celular deitado: um botão recolhe os painéis e deixa uma barrinha de cada lado; tocar nela traz tudo de volta.
// Celular em pé: um botão na barra do play recolhe as duas barras de baixo; ficam só os botões soltos (velocidade, pausa, play, desfazer e o que traz as barras de volta).
// navegador que não deixa guardar: a preferência só não fica para a próxima vez
const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, anota = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const raiz = document.documentElement, CHAVE = 'labirinton-recolhido';
const estilo = document.createElement('style');
estilo.textContent = `
#b-recolher,.barrinha{display:none;position:absolute;z-index:9;border:2px solid #4b6079;background:#22344a;color:#fff;font-family:system-ui,sans-serif;font-weight:800;padding:0;cursor:pointer}
.deitado #hordas{height:190px}
.deitado #b-recolher{display:block;left:3px;top:496px;width:184px;height:41px;border-radius:12px;font-size:19px}
.deitado.recolhido :is(#topo,#hordas,#torres,#b-info,#b-recolher){display:none!important}
.deitado.recolhido .barrinha{display:block;top:4px;bottom:4px;width:32px;border-radius:12px;font-size:30px;color:#ffd43b}
.barrinha.esq{left:3px}.barrinha.dir{right:3px}
.deitado.recolhido #sel.on{left:40px}`;
document.head.append(estilo);
const poe = () => dispatchEvent(new Event('resize')); // o tabuleiro se reenquadra no espaço novo
const troca = sim => { raiz.classList.toggle('recolhido', sim); anota(CHAVE, sim ? '1' : '0'); poe(); };
const botao = (id, classe, texto, sim, nome) => { const b = document.createElement('button'); if (id) b.id = id; b.className = classe; b.textContent = texto; b.title = nome; b.onclick = () => troca(sim); document.body.append(b); };
botao('b-recolher', '', '‹ recolher menus ›', true, 'recolher os painéis');
botao('', 'barrinha esq', '›', false, 'mostrar os painéis');
botao('', 'barrinha dir', '‹', false, 'mostrar os painéis');
if (le(CHAVE) === '1') { raiz.classList.add('recolhido'); poe(); }
const BARRAS = 'labirinton-barras', b = document.createElement('button'); b.id = 'b-barras';
const seta = d => `<span><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></span>`;
const pinta = () => { const sem = raiz.classList.contains('sem-barras'); b.innerHTML = seta(sem ? 'M5 15l7-7 7 7' : 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5') + `<small>${sem ? 'barras' : 'mapa'}</small>`; b.title = sem ? 'mostrar as barras das torres e do play' : 'recolher as barras e aumentar o mapa'; };
b.onclick = () => { const sem = raiz.classList.toggle('sem-barras'); anota(BARRAS, sem ? '1' : '0'); pinta(); poe(); };
raiz.classList.toggle('sem-barras', le(BARRAS) === '1'); pinta(); document.getElementById('botoes').append(b); poe();
