// Tela inicial (versão publicada): o que o jogo já tem, num lugar só, e o caminho de volta para ela no meio da partida.
// Com ela aberta a simulação fica parada: Continuar retoma do ponto exato. Quem pausa, guarda e troca de partida é o main.js; aqui é só a tela.
import { DESAFIO, hoje, guarda, assume, poeDeLado, recupera, guardaFunciona } from './ligacao.js?v=8d95c0f110';
import { som } from './som.js?v=8d95c0f110';
const el = id => document.getElementById(id), casa = el('abertura'), { POR, GRUPOS } = window.TABULEIROS;
const NAO_ABRE = { cortada: 'o que estava salvo chegou incompleto', regras: 'ela é de outra versão das regras', torre: 'ela tem uma torre que esta versão não conhece', erro: 'ela tem algo que esta versão não conhece' };

// jogo: { estado, act, pergunta, opina, entra(primeira), sai(), somLigado, ligaSom }
export function criaInicio(jogo) {
  let recusa = null, emJogo = false, querSom = true, antes = '', pronta = false;
  const aberta = () => casa.isConnected, camada = () => document.querySelector('#comeco,#guia');
  const dita = (id, icone, nome, sub) => { const b = el(id); b.innerHTML = `<i>${icone}</i><span><b></b><small></small></span>`; b.querySelector('b').textContent = nome; const s = b.querySelector('small'); s.textContent = sub || ''; s.hidden = !sub; b.hidden = false; };
  const mostra = (id, sim) => { el(id).hidden = !sim; };
  const dia = d => `${d.slice(8)}/${d.slice(5, 7)}`;
  const temPartida = S => emJogo || S.towers.length > 0 || S.wave > 1;
  function onde(S) {
    const m = S.mapa && POR[S.mapa.forma], horda = (S.over ? 'Acabou na horda ' : 'Horda ') + S.wave;
    return S.desafio ? `${horda} · dia ${dia(S.desafio.dia)}` : m ? `${horda} · ${POR[m.base]?.nome || m.nome}, ${GRUPOS[m.g].nome}` : horda;
  }
  function pinta() {
    const S = jogo.estado(); if (!S || !aberta()) return;
    const tem = !recusa && temPartida(S), k = JSON.stringify([tem, onde(S), querSom, recusa]); if (k === antes) return; antes = k;
    const velho = DESAFIO && S.desafio && S.desafio.dia !== hoje();
    dita('comeca', '▶', recusa ? DESAFIO ? 'Começar o de hoje' : 'Começar outra partida' : tem ? 'Continuar' : DESAFIO ? 'Jogar o desafio' : 'Jogar', tem ? onde(S) : ''); el('comeca').disabled = false;
    // com uma partida que não abriu, nada que troque ou grave partida aparece: ela continua guardada até a pessoa escolher
    if (tem && !DESAFIO) dita('i-nova', '➕', 'Nova partida'); else mostra('i-nova', false);
    if (!DESAFIO && !recusa) dita('i-partidas', '🗂\uFE0F', 'Partidas salvas'); else mostra('i-partidas', false);
    if (recusa) dita('zera', '↻', 'Tentar de novo'); else if (DESAFIO && (tem || velho)) dita('zera', '↻', velho ? 'Começar o de hoje' : 'Recomeçar o desafio'); else mostra('zera', false);
    dita('outro', DESAFIO ? '↩' : '🎯', DESAFIO ? 'Voltar para a minha partida' : 'Desafio do dia');
    if (!recusa) dita('i-guia', '📖', 'Torres e inimigos'); else mostra('i-guia', false);
    dita('i-som', querSom ? '🔊' : '🔇', querSom ? 'Som ligado' : 'Som desligado'); dita('i-como', '❓', 'Como jogar'); dita('b-opina-inicio', '💬', 'Dar opinião');
  }
  const ligaSom = () => { if (jogo.somLigado() !== querSom) jogo.ligaSom(querSom); guarda.poe('som', querSom ? '1' : '0'); };
  // esta janela passa a ser a dona da partida: sem isso nada do que mudar por aqui seria gravado
  let minha = false; const dona = async () => { if (!minha) { await assume(); minha = true; } jogo.mexeu(); };
  async function entra() {
    if (!aberta()) return; ligaSom(); await dona(); if (!aberta()) return;
    const primeira = !pronta; pronta = true; emJogo = true; casa.classList.remove('ajuda'); casa.remove(); jogo.entra(primeira);
  }
  async function abreNova() { ligaSom(); await dona(); window.TELACOMECO.abre(); }

  el('comeca').onclick = () => {
    if (recusa) { if (!poeDeLado('partida')) { el('falha').textContent = 'Não há lugar no aparelho para guardar a partida antiga. Nada foi apagado.'; return; } recusa = null; el('i-diz').innerHTML = LEMA; pinta(); }
    return DESAFIO || temPartida(jogo.estado()) ? entra() : abreNova();
  };
  el('i-nova').onclick = abreNova;
  el('i-partidas').onclick = async () => { ligaSom(); await dona(); window.TELACOMECO.partidas(); };
  el('i-guia').onclick = async () => { await dona(); window.TELAGUIA.abre(); };
  el('outro').onclick = () => window.TROCA_DESAFIO(!DESAFIO);
  el('zera').onclick = () => {
    if (recusa) return location.reload(); const S = jogo.estado();
    jogo.pergunta(el('zera').querySelector('b').textContent + '?', `O desafio da horda ${S.wave} é apagado. A sua partida normal não muda.`, [['Apagar e começar do zero', 'perigo', async () => { await dona(); await jogo.act({ type: 'reset' }); await jogo.act({ type: 'mao', on: true }); entra(); }]]);
  };
  el('i-som').onclick = () => { querSom = !querSom; ligaSom(); if (querSom) som('evolui'); pinta(); };
  el('i-como').onclick = () => casa.classList.add('ajuda'); el('i-fecha').onclick = () => casa.classList.remove('ajuda');
  el('b-opina-inicio').onclick = jogo.opina;

  // nesta tela as teclas do jogo não valem (espaço chamaria a horda por trás). Esc fecha o que estiver por cima dela
  document.addEventListener('keydown', e => { if (!aberta() || casa.classList.contains('outra')) return; if (e.key === 'Escape') { el('pergunta').classList.remove('on'); casa.classList.remove('ajuda'); } e.stopPropagation(); });
  setInterval(pinta, 300); // a partida pode mudar por baixo: trocada, apagada ou começada na lista

  const LEMA = el('i-diz').innerHTML;
  // r = o que a ligação respondeu ao abrir o que estava guardado
  function liga(r) {
    recusa = r.recusa || null; const lado = r.lado || [], falha = el('falha');
    falha.textContent = guardaFunciona() ? '' : 'Este navegador não deixa o jogo guardar nada: dá para jogar, mas a partida se perde ao fechar. Costuma ser janela anônima ou bloqueio de dados de sites.';
    for (const x of lado.filter(x => !x.motivo).slice(0, 2)) { const b = document.createElement('button'); b.className = 'recupera'; b.innerHTML = `<i>↩</i><span><b>Recuperar a partida</b><small>Horda ${x.horda}</small></span>`; b.onclick = async () => { if (!await recupera(x.q, !temPartida(jogo.estado()))) falha.textContent = 'Não há lugar no aparelho para trocar de partida. Nada foi apagado.'; }; el('outro').after(b); }
    const espera = lado.filter(x => x.motivo).length;
    if (espera && !recusa) { const p = document.createElement('p'); p.className = 'espera'; p.textContent = espera === 1 ? 'Há 1 partida antiga guardada que esta versão não abre. Ela não foi apagada.' : `Há ${espera} partidas antigas guardadas que esta versão não abre. Elas não foram apagadas.`; falha.before(p); }
    if (DESAFIO) el('i-diz').innerHTML = `<b>🎯 Desafio do dia ${dia(r.dia)}</b><br>O mapa já vem com pedras e é o mesmo para todo mundo. Sempre no Normal e sem ressuscitar. A sua partida normal fica guardada.`;
    if (recusa) el('i-diz').innerHTML = `<b>A sua partida${r.hordaRecusada ? ' da horda ' + r.hordaRecusada : ''} não abriu</b><br>Motivo: ${NAO_ABRE[recusa]}. Ela não foi apagada: fica guardada neste aparelho e volta a aparecer aqui quando o jogo conseguir abrir.`;
    const t = setInterval(() => { if (jogo.estado()) { clearInterval(t); pinta(); } }, 50);
  }
  return {
    liga, entra, get aberta() { return aberta(); },
    // volta para cá no meio da partida
    async abre() { if (aberta()) return; querSom = jogo.somLigado(); antes = ''; await jogo.sai(); jogo.lugar.append(casa); pinta(); casa.querySelector('.cx').scrollTop = 0; },
    // partida trocada nas telas de nova partida e de partidas salvas: só entra no jogo quando elas saem da frente
    comecou() { if (!aberta()) return; emJogo = false; setTimeout(() => { if (!camada()) entra(); }, 0); },
    larga() { casa.remove(); },
  };
}
