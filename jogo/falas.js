// LabirinTON: o narrador fica calado durante a horda. Entre uma e outra, só de vez em quando, e um assunto por vez:
// o que vem, como foi a última horda, ou quanto resta de vidas, ressurreições e boosters.
// Falas gravadas em falas/15-*.mp3. Mudou nome ou poder de bicho? Grave de novo com gera_anuncios.py.
(function (raiz) {
  const AVISOS = {
    abre: 'Próxima horda. Vêm aí:',
    chefao: 'Cuidado: é horda de chefão.',
    sub: 'E tem subchefe no meio.',
    voador: 'Atenção: vem voador pelo alto.',
    dourado: 'E o passarinho dourado vai aparecer.',
    limpa: 'A última horda passou limpa. Nenhum bicho escapou.',
  };
  const TEMAS = ['vem', 'resumo', 'tela'];
  // frases com número: tipo -> [maior número gravado, texto]
  const NUMEROS = {
    perdeu: [20, n => n === 1 ? 'Na última horda escapou bicho. Lá se foi uma vida.' : `Na última horda escapou bicho. Lá se foram ${n === 2 ? 'duas' : n} vidas.`],
    vidas: [20, n => n === 1 ? 'Resta só uma vida.' : `Vidas na mão: ${n === 2 ? 'duas' : n}.`],
    ressurreicoes: [20, n => n === 0 ? 'Nenhuma ressurreição guardada.' : n === 1 ? 'Uma ressurreição guardada.' : `${n === 2 ? 'Duas' : n} ressurreições guardadas.`],
    boosters: [60, n => n === 0 ? 'E nenhum booster sobrando.' : n === 1 ? 'E um booster na mão.' : `E ${n} boosters na mão.`],
  };
  const numero = (tipo, n) => { const [teto, frase] = NUMEROS[tipo], i = Math.max(0, Math.min(teto, Math.ceil(n))); return [`15-${tipo}-${i}`, frase(i)]; };
  const marca = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const bicho = b => { const texto = `${b.nome}. ${b.poder}`; return [`15-b${marca(texto)}`, texto]; };
  const aviso = k => [`15-${k}`, AVISOS[k]];
  // os arquivos de um assunto, na ordem em que tocam: [[nome, texto]]
  function pedacos(tema, S, perdidas) {
    if (tema === 'resumo') return [perdidas > 0 ? numero('perdeu', perdidas) : aviso('limpa')];
    if (tema === 'tela') return [numero('vidas', S.lives), numero('ressurreicoes', S.coracoes), numero('boosters', (S.boosters || []).reduce((n, b) => n + (b.cargas || 0), 0))];
    const p = S.proxima, vem = (p.bichos || []).filter(b => b.qtd !== 0);
    // no automático a horda começa logo e corta o resto: sem a abertura, o primeiro que se ouve já é o bicho
    return [...(S.humano === false ? [] : [aviso('abre')]), ...(p.chefao ? [aviso('chefao')] : []), ...vem.map(bicho), ...['sub', 'voador', 'dourado'].filter(k => p[k]).map(aviso)];
  }

  // opcoes: base (pasta dos mp3), volume() de 0 a 1 (0 = som desligado), outraFalando(), aoMudar(falando)
  function cria(o) {
    let ligada = true, tocando = null, resto = [], proximaEm = 0, tema = -1, falouNa = 0, horda = null, perdidas = null;
    try { ligada = localStorage.getItem('labirinton-falas') !== '0'; } catch (e) {}
    function proxima() {
      const nome = resto.shift(); if (!nome) { tocando = null; o.aoMudar && o.aoMudar(false); return; }
      const a = tocando = new Audio(o.base + nome + '.mp3'); a.volume = Math.max(0, Math.min(1, o.volume())); o.aoMudar && o.aoMudar(true);
      const fim = () => { if (tocando === a) proxima(); }; a.onended = fim; a.onerror = fim; // um arquivo que faltar não derruba o resto do anúncio
      a.play().catch(() => { if (tocando === a) { resto = []; proxima(); } });
    }
    function calar() { resto = []; if (tocando) { tocando.pause(); tocando = null; o.aoMudar && o.aoMudar(false); } }
    function olha(S) {
      if (!S || !S.proxima) return;
      // vidas no começo da horda: quando o número muda, sai o resultado dela (vale também com o play contínuo, sem intervalo)
      if (horda && S.wave !== horda.n) { if (S.wave > horda.n) perdidas = Math.max(0, Math.ceil(horda.vidas - S.lives)); horda = null; }
      // horda andando: termina a frase que está na boca e não diz mais nada
      if (S.phase === 'running') { if (!horda) horda = { n: S.wave, vidas: S.lives }; resto = []; return; }
      // no máximo uma fala por intervalo, e de 75 a 135 s entre elas em tempo real (igual em 1x e em 10x)
      if (S.over || tocando || !ligada || !(o.volume() > 0) || (o.outraFalando && o.outraFalando()) || S.wave === falouNa || Date.now() < proximaEm) return;
      do tema = (tema + 1) % TEMAS.length; while (TEMAS[tema] === 'resumo' && perdidas === null);
      falouNa = S.wave; proximaEm = Date.now() + 75000 + Math.random() * 60000;
      resto = pedacos(TEMAS[tema], S, perdidas).map(x => x[0]); proxima();
    }
    const api = {
      olha, ocupado: () => !!tocando, calar, get ligada() { return ligada; },
      liga(v) { ligada = v; try { localStorage.setItem('labirinton-falas', v ? '1' : '0'); } catch (e) {} if (!v) calar(); },
    };
    const botao = typeof document !== 'undefined' && document.getElementById('b-falas');
    if (botao) { const pinta = () => { botao.textContent = ligada ? '🗯 Falas ligadas' : '🗯 Falas mudas'; botao.className = ligada ? 'on' : ''; }; botao.onclick = () => { api.liga(!ligada); pinta(); }; pinta(); }
    return api;
  }
  const F = { AVISOS, NUMEROS, numero, pedacos, cria };
  if (typeof module !== 'undefined' && module.exports) module.exports = F; else raiz.FALAS = F;
})(typeof window !== 'undefined' ? window : globalThis);
