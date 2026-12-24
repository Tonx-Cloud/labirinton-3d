// Celular deitado: um botão recolhe os painéis e deixa uma barrinha de cada lado; tocar nela traz tudo de volta.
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
const troca = sim => { raiz.classList.toggle('recolhido', sim); localStorage.setItem(CHAVE, sim ? '1' : '0'); poe(); };
const botao = (id, classe, texto, sim, nome) => { const b = document.createElement('button'); if (id) b.id = id; b.className = classe; b.textContent = texto; b.title = nome; b.onclick = () => troca(sim); document.body.append(b); };
botao('b-recolher', '', '‹ recolher menus ›', true, 'recolher os painéis');
botao('', 'barrinha esq', '›', false, 'mostrar os painéis');
botao('', 'barrinha dir', '‹', false, 'mostrar os painéis');
if (localStorage.getItem(CHAVE) === '1') { raiz.classList.add('recolhido'); poe(); }
