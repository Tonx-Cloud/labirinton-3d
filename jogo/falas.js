// LabirinTON: falas gravadas. O número de cada uma é o mesmo dos vídeos do NARRACOES.md.
// Para tirar uma frase, ponha o número em DESLIGADAS. Mudou um texto? Apague os mp3 dele em falas/ e rode gera_falas.py.
(function (raiz) {
  const DESLIGADAS = [];
  // duas versões quando a frase fala com quem joga: claude (no automático) e voce (quando é a pessoa)
  const FALAS = {
    1: { quando: 'abertura', partes: ['Portão aberto, horda {horda}.', 'São {vidas} vidas na mão, e eu quero terminar com todas.'] },
    2: { quando: 'ação', claude: 'Caiu um, caiu outro, caiu mais um. Pode deixar que eu perdi a conta.' },
    3: { quando: 'suspense', claude: 'Claude, eu não vou falar nada. Só olha onde ele está.', voce: 'Eu não vou falar nada. Só olha onde ele está.' },
    4: { quando: 'chefe entra', claude: 'Chegou {o_chefe}. Claude, agora é com você.', voce: 'Chegou {o_chefe}. Agora é com você.' },
    5: { quando: 'chefe perto da saída', pressao: 1, claude: '{o_chefe} passou de onde eu achava seguro. Claude, o que sobrou aí?', voce: '{o_chefe} passou de onde eu achava seguro. E você, o que sobrou aí?' },
    6: { quando: 'chefe na porta', pressao: 1, claude: 'É agora ou nunca! Solta o que tiver!' },
    7: { quando: 'torre-mãe', claude: 'Olha elas girando... e nasceu. A mãe chegou.' },
    8: { quando: 'Mago', claude: 'Pirou! Agora ele joga no nosso time.' },
    9: { quando: 'Gelo total', claude: 'Congelou geral! Aproveita que ninguém reclama.' },
    10: { quando: 'Reorganizar', claude: 'Volta todo mundo! Começa o passeio de novo.' },
    11: { quando: 'vitória', claude: 'Mais uma na conta. Claude, o caixa agradece.', voce: 'Mais uma na conta. O seu caixa agradece.' },
    12: { quando: 'queda', claude: 'Caiu, mas tem volta. Sacode a poeira.' },
    13: { quando: 'ressurreição', claude: 'Levantou! Restam {coracoes} corações. Gasta com carinho.' },
    14: { quando: 'pausa', claude: 'Dica de quem só fala: quanto mais volta o bicho dá, mais ele apanha.' },
  };
  // frases 12 sem coração sobrando seria mentira: aí ela não toca
  const CHEFES = { 'Coronão': 'o', 'Tatu-viral': 'o', 'Matriarca': 'a', 'Ovo de Ferro': 'o', 'Apagão': 'o', 'Febrão': 'o', 'Espectro': 'o', 'Grilo-rei': 'o', 'Hospital': 'o', 'Tapete': 'o', 'Ferrugem': 'a', 'Mutante Zero': 'o', 'Coronão de Aço': 'o', 'Matriarca Lacrada': 'a', 'Curto-circuito': 'o', 'Espectro Grilo': 'o', 'Hospital de Campanha': 'o', 'Ferrugem Zero': 'a', 'Surto': 'o', 'Paciente Zero': 'o', 'Ressuscitador': 'o' };
  const HORDAS = 150, VIDAS = 20, CORACOES = 12;
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
  const artigo = nome => `${CHEFES[nome]} ${nome}`;
  const restam = n => n === 0 ? 'Levantou! Era o último coração. Gasta com carinho.' : n === 1 ? 'Levantou! Resta um coração. Gasta com carinho.' : FALAS[13].claude.replace('{coracoes}', n);
  const vidas = n => n === 1 ? 'É uma vida só na mão, e eu quero terminar com ela.' : FALAS[1].partes[1].replace('{vidas}', n);

  // os arquivos de uma fala, na ordem em que tocam: [[nome, texto]]; vazio quando não há gravação para o caso
  function pedacos(n, v) {
    const f = FALAS[n], quem = f.voce && v.quem === 'voce' ? 'voce' : 'claude', sufixo = f.voce ? '-' + quem : '';
    if (n === 1) return v.horda >= 1 && v.horda <= HORDAS && v.vidas >= 1 && v.vidas <= VIDAS ? [[`01-horda-${v.horda}`, f.partes[0].replace('{horda}', v.horda)], [`01-vidas-${v.vidas}`, vidas(v.vidas)]] : [];
    if (n === 13) return v.coracoes >= 0 && v.coracoes <= CORACOES ? [[`13-${v.coracoes}`, restam(v.coracoes)]] : [];
    if (f[quem].includes('{o_chefe}')) return CHEFES[v.chefe] ? [[`${String(n).padStart(2, '0')}-${slug(v.chefe)}${sufixo}`, maiuscula(f[quem].replace('{o_chefe}', artigo(v.chefe)))]] : [];
    return [[`${String(n).padStart(2, '0')}${sufixo}`, f[quem]]];
  }
  // tudo o que precisa ser gravado
  function tudo() {
    const m = new Map(), poe = (n, v) => { for (const [a, t] of pedacos(n, v)) m.set(a, t); };
    for (const n of Object.keys(FALAS).map(Number)) for (const quem of ['claude', 'voce']) {
      if (n === 1) { for (let h = 1; h <= HORDAS; h++) poe(n, { horda: h, vidas: VIDAS }); for (let i = 1; i <= VIDAS; i++) poe(n, { horda: 1, vidas: i }); }
      else if (n === 13) for (let i = 0; i <= CORACOES; i++) poe(n, { coracoes: i });
      else if (FALAS[n].claude.includes('{o_chefe}')) for (const chefe of Object.keys(CHEFES)) poe(n, { quem, chefe });
      else poe(n, { quem });
    }
    return [...m].map(([arquivo, texto]) => ({ arquivo, texto }));
  }

  // cuida de quando falar. opcoes: base (pasta dos mp3), volume() de 0 a 1 (0 = som desligado), outraFalando(), aoMudar(falando)
  function cria(o) {
    let ligada = true, tocando = null, resto = [], ultima = 0, ultimaEm = -1e9, desdePressao = 9, pressaoEm = -1e9, pendente = null;
    try { ligada = localStorage.getItem('labirinton-falas') !== '0'; } catch (e) {}
    let antes = null, visto = 0, abriu = false, paradoEm = 0, ja = {}, abates = [];
    const ocupado = () => !!tocando || !!(o.outraFalando && o.outraFalando());
    function proxima() {
      const nome = resto.shift(); if (!nome) { tocando = null; o.aoMudar && o.aoMudar(false); return; }
      const a = tocando = new Audio(o.base + nome + '.mp3'); a.volume = Math.max(0, Math.min(1, o.volume())); o.aoMudar && o.aoMudar(true);
      const fim = () => { if (tocando === a) proxima(); }; a.onended = fim; a.onerror = () => { if (tocando === a) { resto = []; proxima(); } };
      a.play().catch(() => { if (tocando === a) { resto = []; proxima(); } });
    }
    function calar() { resto = []; if (tocando) { tocando.pause(); tocando = null; o.aoMudar && o.aoMudar(false); } pendente = null; }
    // uma fala por vez; se o momento passou, fica quieto. urgente espera um pouco a fala atual acabar
    function diz(n, v, urgente) {
      const agora = Date.now(), f = FALAS[n];
      if (!ligada || !(o.volume() > 0) || DESLIGADAS.includes(n) || n === ultima) return false;
      // cobrança: no máximo 1 a cada 6 falas e nunca duas em menos de 2 minutos (regra 5 do NARRACOES.md)
      if (f.pressao && (desdePressao < 5 || agora - pressaoEm < 120000)) return false;
      if (ocupado() || !urgente && agora - ultimaEm < 6000) { if (urgente) pendente = { n, v, ate: agora + 4000 }; return false; }
      const p = pedacos(n, v); if (!p.length) return false;
      ultima = n; ultimaEm = agora; desdePressao = f.pressao ? 0 : desdePressao + 1; if (f.pressao) pressaoEm = agora; pendente = null;
      resto = p.map(x => x[0]); proxima(); return true;
    }
    function olha(S) {
      if (!S || !S.events) return;
      const agora = Date.now(), topo = S.events.length ? S.events[S.events.length - 1].seq : 0, quem = S.humano ? 'voce' : 'claude';
      if (!antes || topo < visto - 50 || S.wave < antes.wave - 1) { antes = { wave: S.wave, phase: S.phase, over: S.over }; visto = topo; ja = {}; abates = []; paradoEm = agora; abriu = false; return; }
      if (S.wave !== antes.wave) { ja = {}; abates = []; }
      if (pendente && agora < pendente.ate) diz(pendente.n, pendente.v, true); else pendente = null;
      for (const e of S.events) if (e.seq > visto) {
        visto = e.seq;
        if (e.type === 'merge' && e.mae) diz(7, { quem }, true);
        else if (e.type === 'maldicao') { if (!ja.mago && diz(8, { quem })) ja.mago = 1; }
        else if (e.type === 'boost' && e.id === 'gelo') diz(9, { quem });
        else if (e.type === 'magia') diz(10, { quem });
        else if (e.type === 'revive') diz(13, { coracoes: S.coracoes }, true);
      }
      if (S.over && !antes.over) { if (S.coracoes > 0) diz(12, { quem }, true); }
      else if (antes.phase === 'running' && S.phase !== 'running' && !S.over && S.wave > antes.wave) { paradoEm = agora; diz(11, { quem }, true); }
      else if (antes.phase !== 'running' && S.phase === 'running') { if (!abriu || agora - paradoEm > 180000) diz(1, { horda: S.wave, vidas: S.lives }, true); abriu = true; }
      if (S.phase === 'running' && !S.over) {
        const total = Math.max(1, S.path_steps * 40), andou = z => 1 - z.resto_px / total, chefe = S.zombies.find(z => z.kind === 'chefe');
        abates = abates.filter(a => agora - a.em < 4000); abates.push({ em: agora, n: S.stats.kills });
        if (chefe) {
          const p = andou(chefe), v = { quem, chefe: chefe.nome };
          if (p >= .8) { if (!ja.porta && diz(6, v, true)) ja.porta = 1; }
          else if (p >= .65) { if (!ja.perto && diz(5, v, true)) ja.perto = 1; }
          else if (!ja.chefe && diz(4, v, true)) ja.chefe = 1;
        } else if (!ja.suspense && S.queue_restante === 0 && S.zombies.length && S.zombies.length <= 5 && S.zombies.some(z => andou(z) >= .6)) { if (diz(3, { quem })) ja.suspense = 1; }
        if (!ja.acao && S.stats.kills - abates[0].n >= 12 && diz(2, { quem })) ja.acao = 1;
        if (!ja.pausa && agora - ultimaEm > 30000 && agora - paradoEm > 30000 && diz(14, { quem })) ja.pausa = 1;
      }
      antes = { wave: S.wave, phase: S.phase, over: S.over };
    }
    const api = {
      olha, ocupado: () => !!tocando, calar, get ligada() { return ligada; },
      liga(v) { ligada = v; try { localStorage.setItem('labirinton-falas', v ? '1' : '0'); } catch (e) {} if (!v) calar(); },
    };
    const botao = typeof document !== 'undefined' && document.getElementById('b-falas');
    if (botao) { const marca = () => { botao.textContent = ligada ? '🗯 Falas ligadas' : '🗯 Falas mudas'; botao.className = ligada ? 'on' : ''; }; botao.onclick = () => { api.liga(!ligada); marca(); }; marca(); }
    return api;
  }
  const F = { FALAS, DESLIGADAS, CHEFES, pedacos, tudo, cria };
  if (typeof module !== 'undefined' && module.exports) module.exports = F; else raiz.FALAS = F;
})(typeof window !== 'undefined' ? window : globalThis);
