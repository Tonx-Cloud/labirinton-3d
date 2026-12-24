// LabirinTON: o narrador fica calado durante a horda e só anuncia a próxima: quais bichos vêm e o poder de cada um.
// Falas gravadas em falas/15-*.mp3. Mudou nome ou poder de bicho? Grave de novo com gera_anuncios.py.
(function (raiz) {
  const AVISOS = {
    abre: 'Próxima horda. Vêm aí:',
    chefao: 'Cuidado: é horda de chefão.',
    sub: 'E tem subchefe no meio.',
    voador: 'Atenção: vem voador pelo alto.',
    dourado: 'E o passarinho dourado vai aparecer.',
  };
  const marca = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const bicho = b => { const texto = `${b.nome}. ${b.poder}`; return [`15-b${marca(texto)}`, texto]; };
  const aviso = k => [`15-${k}`, AVISOS[k]];
  // os arquivos do anúncio de uma horda, na ordem em que tocam: [[nome, texto]]
  function pedacos(p) {
    const vem = (p.bichos || []).filter(b => b.qtd !== 0);
    return [aviso('abre'), ...(p.chefao ? [aviso('chefao')] : []), ...vem.map(bicho), ...['sub', 'voador', 'dourado'].filter(k => p[k]).map(aviso)];
  }

  // opcoes: base (pasta dos mp3), volume() de 0 a 1 (0 = som desligado), outraFalando(), aoMudar(falando)
  function cria(o) {
    let ligada = true, tocando = null, resto = [], anunciada = 0;
    try { ligada = localStorage.getItem('labirinton-falas') !== '0'; } catch (e) {}
    function proxima() {
      const nome = resto.shift(); if (!nome) { tocando = null; o.aoMudar && o.aoMudar(false); return; }
      const a = tocando = new Audio(o.base + nome + '.mp3'); a.volume = Math.max(0, Math.min(1, o.volume())); o.aoMudar && o.aoMudar(true);
      const fim = () => { if (tocando === a) proxima(); }; a.onended = fim; a.onerror = fim; // um arquivo que faltar não derruba o resto do anúncio
      a.play().catch(() => { if (tocando === a) { resto = []; proxima(); } });
    }
    function calar() { resto = []; anunciada = 0; if (tocando) { tocando.pause(); tocando = null; o.aoMudar && o.aoMudar(false); } }
    function olha(S) {
      if (!S || !S.proxima) return;
      // a horda começou: termina a frase que está na boca e não diz mais nada
      if (S.phase === 'running' || S.over) { resto = []; anunciada = 0; return; }
      if (S.proxima.horda === anunciada || !ligada || !(o.volume() > 0) || (o.outraFalando && o.outraFalando())) return;
      calar(); anunciada = S.proxima.horda; resto = pedacos(S.proxima).map(x => x[0]); proxima();
    }
    const api = {
      olha, ocupado: () => !!tocando, calar, get ligada() { return ligada; },
      liga(v) { ligada = v; try { localStorage.setItem('labirinton-falas', v ? '1' : '0'); } catch (e) {} if (!v) calar(); },
    };
    const botao = typeof document !== 'undefined' && document.getElementById('b-falas');
    if (botao) { const pinta = () => { botao.textContent = ligada ? '🗯 Falas ligadas' : '🗯 Falas mudas'; botao.className = ligada ? 'on' : ''; }; botao.onclick = () => { api.liga(!ligada); pinta(); }; pinta(); }
    return api;
  }
  const F = { AVISOS, pedacos, cria };
  if (typeof module !== 'undefined' && module.exports) module.exports = F; else raiz.FALAS = F;
})(typeof window !== 'undefined' ? window : globalThis);
