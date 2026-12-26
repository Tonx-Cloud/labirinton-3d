// Continuar em segundo plano (versão publicada; no PC quem joga é o servidor, que não depende da página).
// A simulação (motor.js) joga; aqui ficam o botão do menu, o aviso de saída e de volta e a tela do resumo.
const CSS = `#fundo-tela{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#05070bd9;color:#f4f8fc;font:600 22px/1.3 system-ui,'Segoe UI',sans-serif;text-align:center}
:is(.live,.vertical,.movel) #fundo-tela{position:absolute}
#fundo-tela .cx{box-sizing:border-box;width:min(92%,600px);max-height:94%;overflow:auto;padding:20px;border:3px solid var(--ouro);border-radius:24px;background:#0c141f;box-shadow:0 20px 60px #000}
.vertical:not(.movel) #fundo-tela .cx{zoom:1.7}
#fundo-tela h3{margin:0 0 14px;font-size:27px;line-height:1.2;text-transform:none;letter-spacing:0;color:#fff;background:none}
#fundo-tela dl{display:grid;grid-template-columns:auto 1fr;gap:8px 16px;margin:0;text-align:left}#fundo-tela dt{color:#c9d6e4}#fundo-tela dd{margin:0;text-align:right;font-weight:800;color:var(--ouro);font-variant-numeric:tabular-nums}
#fundo-tela p{margin:12px 0 0;font-size:19px}#fundo-tela .barra{height:22px;border:1px solid #50667f;border-radius:99px;background:#1a2737;overflow:hidden}#fundo-tela .barra i{display:block;width:0;height:100%;background:var(--ouro)}
#fundo-tela button{width:100%;min-height:70px;margin-top:16px;border:0;border-radius:16px;background:#2f9e44;color:#fff;font:800 24px system-ui,'Segoe UI',sans-serif}`;
const CURTO = 20000; // uma espiada em outra tela não precisa de resumo

export function criaFundo({ motor, act, guarda, desafio, jogando, automatico, menuAberto, minhaVez, releitura }) {
  let ligado = guarda.le('fundo') !== '0', fora = false, voando = false, cartao = false, saidas = 0, tela = null;
  const anda = () => motor('ativa', jogando() && !document.hidden && !menuAberto() && !cartao);
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);

  const botao = document.createElement('button'), opina = document.getElementById('b-opina'); botao.id = 'b-fundo'; botao.hidden = desafio;
  const pinta = () => { botao.textContent = '🌙 Auto fora da tela: ' + (ligado ? 'joga' : 'pausa'); botao.className = ligado ? 'on' : ''; };
  botao.onclick = () => { ligado = !ligado; guarda.poe('fundo', ligado ? '1' : '0'); pinta(); }; pinta(); opina.parentElement.insertBefore(botao, opina);

  const fecha = () => { if (tela) tela.remove(); tela = null; cartao = false; };
  function abre(html) {
    if (!tela) { tela = document.createElement('div'); tela.id = 'fundo-tela'; document.getElementById('menu').parentElement.append(tela); }
    tela.innerHTML = '<div class="cx">' + html + '</div>'; return tela;
  }
  const hordas = n => n === 1 ? '1 horda' : n + ' hordas';
  function resumo(r) {
    const vidas = v => window.TABULEIROS.vidas(v), GRANA = window.GRANA;
    const linhas = [['Hordas', r.hordas ? `${r.de} → ${r.onda}` : `segue na ${r.onda}`], ['Vidas', `${vidas(r.vidas[0])} → ${vidas(r.vidas[1])}`], ['Ressurreições usadas', `${r.revividas} (restam ${r.coracoes})`], ['Dinheiro', `$${GRANA(r.dinheiro[0])} → $${GRANA(r.dinheiro[1])}`]];
    const nota = [r.derrota ? `Caiu na horda ${r.onda}${r.coracoes ? '' : ' e as ressurreições acabaram'}.` : '', r.fim === 'limite' ? 'O tempo fora era maior do que dá para jogar de uma vez: parei aqui.' : r.fim === 'parou' ? 'Você mandou parar: o resto do tempo fora não foi jogado.' : ''].filter(Boolean).join(' ');
    abre(`<h3>O automático ${r.hordas ? 'jogou ' + hordas(r.hordas) : 'não terminou nenhuma horda'} enquanto você esteve fora</h3><dl>${linhas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${nota ? `<p>${nota}</p>` : ''}<button>Continuar</button>`).querySelector('button').onclick = () => { fecha(); anda(); };
    cartao = true;
  }
  // de volta: a saída só se fecha quando a simulação responde, para a tela não reler no meio do caminho o que ficou para trás
  async function volta() {
    if (!fora) return anda();
    if (!minhaVez()) { fora = false; return; } // outra janela passou a jogar: esta não simula nada
    const vez = saidas; let r = await motor('voltou'), voou = false; guarda.tira('saida');
    if (r && r.voando) {
      voou = voando = true; fecha(); const q = abre('<h3>⏩ Jogando o tempo que você ficou fora</h3><div class="barra"><i></i></div><p></p><button>Parar aqui</button>');
      q.querySelector('button').onclick = () => motor('chega');
      for (;;) {
        await new Promise(ok => setTimeout(ok, 150)); r = await motor('andamento'); if (!voando) return; if ('resumo' in r) break;
        q.querySelector('.barra i').style.width = 100 * r.parte + '%'; q.querySelector('p').textContent = hordas(r.hordas) + ' até agora';
      }
      voando = false; fecha();
    }
    if (vez === saidas) fora = false;
    const x = r && r.resumo;
    if (r) releitura(); // o que aconteceu longe não vira chuva de efeitos e sons atrasados
    if (x && (voou || x.derrota || x.revividas || x.hordas > 0 && x.fora >= CURTO)) resumo(x);
    anda();
  }
  return {
    get quieto() { return fora || voando; }, get cobre() { return voando; }, get longe() { return fora; }, get cartao() { return cartao; },
    visibilidade() {
      if (!jogando()) return void motor('ativa', false);
      if (voando) return; // o que está sendo jogado adiantado segue por conta própria
      if (!document.hidden) return void volta();
      if (!ligado || desafio) return void motor('ativa', false);
      fora = true; saidas++; motor('saiu');
      if (automatico()) guarda.poe('saida', JSON.stringify({ h: Date.now(), e: guarda.le('espaco') || '1' }));
    },
    // o navegador pode jogar a página fora para poupar memória e abrir de novo na volta: aí o tempo fora também conta. Fechar o jogo não conta
    async retoma() {
      const s = guarda.le('saida'); guarda.tira('saida');
      if (!s || !ligado || desafio || !document.wasDiscarded) return;
      const d = JSON.parse(s); if (d.e !== (guarda.le('espaco') || '1')) return;
      await act({ type: 'mao', on: false }); fora = true; saidas++; await motor('saiu', d.h); await volta();
    },
    // outra janela assumiu a partida: nada continua aqui
    larga() { fora = voando = false; fecha(); motor('chega'); },
  };
}
