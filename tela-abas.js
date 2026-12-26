// Abas do menu ☰: cada item continua o mesmo botão, no mesmo lugar da página; a aba só mostra os da classe dela. Igual no 2D e no 3D.
(function () {
  const ABAS = [['jogo', '🎮', 'Jogo'], ['partidas', '💾', 'Partidas'], ['som', '🔊', 'Som'], ['visual', '👁', 'Visual'], ['ajuda', '📖', 'Ajuda']], GUARDA = 'labirinton-aba';
  // item (seletor) -> aba. O que não estiver aqui aparece em Jogo: um item novo nunca some por esquecimento
  const ONDE = { partidas: '#b-guarda,#b-volta,#b-partidas', som: '#b-som,#b-falas,#b-conversa,#b-narra,#b-vibra,#volumes,#vol,#vol-musica,#l-fala,#voz', visual: '#b-vem,#b-q,#b-live,#b-virar,#b-tam,#b-acesa,#ataques,#b-coord,.bt-app.cheia', ajuda: '#m-galeria,[data-guia],#b-opina,.bt-app.instala' };
  const abaDe = e => { if (e.querySelector('#nome-jogador')) return 'jogo'; for (const k in ONDE) if (e.matches(ONDE[k])) return k; const dentro = !e.matches('button,a,input') && Object.keys(ONDE).find(k => e.querySelector(ONDE[k])); return dentro || 'jogo'; };
  let atual = 'jogo'; try { const a = localStorage.getItem(GUARDA); if (ABAS.some(x => x[0] === a)) atual = a; } catch (e) {}
  document.head.insertAdjacentHTML('beforeend', `<style>.fora-da-aba{display:none!important}
.abas-menu{--k:1;position:sticky;top:0;z-index:2;display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--k)*6px);margin:0 0 calc(var(--k)*12px)}
.abas-menu.abas-menu button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--k)*3px);min-width:0;width:auto;min-height:calc(var(--k)*76px);margin:0;padding:calc(var(--k)*4px) 0;border:calc(var(--k)*2px) solid #3a4d63;border-radius:calc(var(--k)*14px);background:#121d2a;color:#f4f8fc;font:700 calc(var(--k)*20.5px)/1.1 system-ui,'Segoe UI',sans-serif;text-shadow:none;box-shadow:none;cursor:pointer}
.abas-menu.abas-menu button i{font-style:normal;font-size:calc(var(--k)*26px);line-height:1}.abas-menu.abas-menu button[aria-selected=true]{background:#ffd43b;border-color:#ffd43b;color:#1c1605}</style>`);
  // caixa = o quadro do menu; cabeca = depois de quem as abas entram; grupos = quem guarda os itens (os filhos deles) e itens = quem é item inteiro
  function monta({ caixa, cabeca, grupos, itens = [] }) {
    const barra = document.createElement('div'); barra.className = 'abas-menu'; barra.setAttribute('role', 'tablist');
    barra.innerHTML = ABAS.map(([k, i, n]) => `<button type="button" role="tab" data-aba="${k}"><i>${i}</i>${n}</button>`).join(''); cabeca.after(barra);
    const poe = (e, c) => { if (e.classList.contains('fora-da-aba') !== c) e.classList.toggle('fora-da-aba', c); };
    const pinta = () => {
      barra.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.aba === atual));
      for (const s of itens) caixa.querySelectorAll(s).forEach(e => poe(e, abaDe(e) !== atual));
      for (const s of grupos) caixa.querySelectorAll(s).forEach(g => { let algum = false; for (const e of g.children) { const fora = abaDe(e) !== atual; poe(e, fora); algum = algum || !fora; } poe(g, !algum); });
    };
    barra.onclick = e => { const b = e.target.closest('button'); if (!b) return; atual = b.dataset.aba; try { localStorage.setItem(GUARDA, atual); } catch (x) {} pinta(); caixa.scrollTop = 0; };
    pinta(); new MutationObserver(pinta).observe(caixa, { childList: true, subtree: true }); // botões que chegam depois (tela acesa, instalar) entram na aba deles
  }
  window.ABASMENU = { monta, abaDe };
})();
