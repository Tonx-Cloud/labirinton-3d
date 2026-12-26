// LabirinTON: narrador que acompanha a partida. Entra no lugar de FALAS.cria e tem a mesma cara: olha(S), ocupado(), calar(), liga(v), ligada.
// Toda frase já vem gravada inteira, com o número dentro. O relatório é uma fila de frases curtas, e cada número é lido na hora em que a frase começa.
// Falas em falas/n-*.mp3 (lista em LOCUTOR.lista(); mudou um texto aqui, rode grava.py de novo).
(function (raiz) {
  // ---------- números por extenso (o gerador de voz erra o gênero quando recebe só o algarismo) ----------
  const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  function extenso(n, fem) {
    const u = k => fem && k === 1 ? 'uma' : fem && k === 2 ? 'duas' : U[k];
    if (n < 20) return u(n);
    if (n < 100) return D[n / 10 | 0] + (n % 10 ? ' e ' + u(n % 10) : '');
    if (n === 100) return 'cem';
    if (n < 1000) { const c = fem ? C[n / 100 | 0].replace(/os$/, 'as') : C[n / 100 | 0]; return c + (n % 100 ? ' e ' + extenso(n % 100, fem) : ''); }
    if (n < 1e6) { const m = Math.floor(n / 1000), r = n % 1000; return (m === 1 ? 'mil' : extenso(m) + ' mil') + (r ? (r < 100 || r % 100 === 0 ? ' e ' : ' ') + extenso(r) : ''); }
    const i = Math.floor(n / 1e6), r = n % 1e6; return extenso(i) + (i === 1 ? ' milhão' : ' milhões') + (r === 5e5 ? ' e meio' : r ? ' e ' + extenso(r) : '');
  }
  // dinheiro arredondado para o valor gravado mais perto: de 1,0 a 3,0 vai de 0,1 em 0,1 e daí até 9,5 vai de 0,5 em 0,5, em cada casa, até 9,5 milhões (erro de no máximo 8%)
  const CAIXAS = []; for (let d = 10; d <= 1e6; d *= 10) for (let k = 10; k < 100; k += k < 30 ? 1 : 5) CAIXAS.push(d * k / 10);
  const perto = v => v < CAIXAS[0] || v > CAIXAS[CAIXAS.length - 1] * 1.03 ? null : CAIXAS.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);

  // ---------- frases ----------
  // com número: nome -> { ate/valores, textos: uma função por versão }
  const NUM = {
    horda: { v: faixa(1, 200), t: [n => `Horda ${extenso(n)}.`] },
    vem: { v: faixa(1, 200), t: [n => `Horda ${extenso(n)}. Vêm aí:`] }, // no lugar de "Próxima horda. Vêm aí:"
    auto: { v: [...faixa(2, 30), ...faixa(7, 20).map(n => n * 5)], t: [n => `${maiuscula(extenso(n, true))} hordas seguidas no automático!`, n => `Já são ${extenso(n, true)} hordas no automático.`, n => `O automático segura há ${extenso(n, true)} hordas.`] },
    perdidas: { v: faixa(1, 20), t: [n => n === 1 ? 'Uma vida perdida.' : `${maiuscula(extenso(n, true))} vidas perdidas.`, n => n === 1 ? 'Nisso, foi embora uma vida.' : `Nisso, foram embora ${extenso(n, true)} vidas.`] },
    vidas: { v: faixa(1, 20), t: [n => n === 1 ? 'Resta só uma vida.' : `${maiuscula(extenso(n, true))} vidas na mão.`] },
    escapou: { v: faixa(1, 20), t: [n => n === 1 ? 'Escapou! Só resta uma vida!' : `Escapou! Agora são ${extenso(n, true)} vidas!`, n => n === 1 ? 'Ai! Passou! É a última vida!' : `Ai, passou! Ficamos com ${extenso(n, true)} vidas!`] },
    caixa: { v: CAIXAS, t: [n => `No caixa, uns ${extenso(n)}.`, n => `E o caixa tem cerca de ${extenso(n)}.`] },
    recorde: { v: faixa(1, 5), t: [n => n === 1 ? 'Só mais uma horda para bater o recorde!' : `Faltam ${extenso(n, true)} hordas para bater o recorde!`] },
  };
  const FIXAS = {
    limpo: ['Nenhuma vida perdida!', 'E ninguém escapou.', 'Zero vida perdida.'],
    chefe: ['Olha o chefão entrando!', 'Chegou o chefão! Segura!', 'Fique esperto: é o chefão!'],
    chefecaiu: ['Caiu o chefão!', 'Derrubou o chefão! Que beleza!'],
    recordenovo: ['É recorde! Ninguém tinha chegado tão longe!', 'Recorde novo! E segue o jogo!'],
    parado: ['Tem dinheiro parado aí. Dá para comprar torre.', 'O caixa está cheio. Bora gastar?', 'Dinheiro guardado não derruba bicho!'],
    passou: ['Essa passou limpa!', 'Não passou ninguém!', 'Muralha fechada!'],
    comeco: ['Bora começar!', 'Portão aberto. Vamos nessa!'],
    fim: ['Acabou! Foi uma bela briga.', 'Eles passaram. Mas dá para tentar de novo!'],
  };
  const TORRES = { arrow: 'Flecha nova', gun: 'Metralha nova', ice: 'Gelo novo', cannon: 'Canhão novo', sniper: 'Atirador novo', push: 'Vento novo', support: 'Suporte novo', mage: 'Mago novo' };
  // só entram aqui os nomes já gravados; o nome digitado nunca sai do aparelho
  const NOMES = 'Jogador Jogadora Campeão Campeã Adriana Adriano Alan Alessandra Alex Alexandre Alice Aline Amanda Ana André Andréia Antônia Antônio Arthur Augusto Beatriz Benedito Bernardo Bianca Brenda Bruna Bruno Caio Camila Carla Carlos Carolina Cauã Cecília César Cíntia Clara Cláudia Cláudio Cristiano Cristina Daniel Daniela Davi Débora Diego Diogo Douglas Eduarda Eduardo Elaine Eliane Elisa Enzo Érica Everton Fábio Fabiana Felipe Fernanda Fernando Flávia Flávio Francisca Francisco Gabriel Gabriela Geraldo Giovana Guilherme Gustavo Heitor Helena Henrique Hugo Igor Isabela Isadora Ísis Jéssica João Joaquim Jorge José Joana Júlia Juliana Júlio Karina Kauã Larissa Laura Leandro Leonardo Letícia Lívia Lorena Lucas Luana Lúcia Luciana Luciano Luís Luiz Luíza Manuela Marcela Marcelo Márcia Márcio Marcos Maria Mariana Marina Mário Marta Mateus Matheus Maurício Miguel Milena Mônica Murilo Natália Nicolas Nicole Otávio Patrícia Paula Paulo Pedro Priscila Rafael Rafaela Raimundo Raquel Raul Rebeca Regina Renan Renata Renato Ricardo Roberta Roberto Rodrigo Rogério Rosa Samuel Sandra Sara Sérgio Silvia Simone Sofia Sônia Tatiana Thiago Tiago Valentina Valéria Vanessa Vera Vicente Vinícius Vítor Victor Vitória Viviane Wagner Wellington Wesley William Yasmin Yuri Tom Toninho Tony'.split(' ');
  const COMO = { ton: 'tom' }; // apelido que soa igual a um nome já gravado usa a gravação dele, sem sair do aparelho
  // vozinha de cada bicho: [fala, tom em Hz no gerador, velocidade no gerador, tom depois (1 = igual), voz]
  const BICHOS = {
    'Coelho mutante': ['Pula, pula, pula!', 40, 20, 1.45, 'F'],
    'Potro de capim': ['Ninguém me pega!', 10, 25, 1.18, 'M'],
    'Galhadão': ['Abram alas!', -20, -10, .74, 'M'],
    'Caracol de pedra': ['Devagar... eu chego.', -10, -25, .92, 'M'],
    'Joaninha blindada': ['Tenho casca, viu?', 30, 10, 1.4, 'F'],
    'Jabuti-morro': ['Casca dura, meu filho.', -20, -20, .7, 'M'],
    'Sapo de duas cabeças': ['Eu primeiro! Não, eu!', 0, 15, 1.1, 'M'],
    'Lagarta-de-horta': ['Cortou? Multiplicou!', 20, 5, 1.25, 'F'],
    'Sapona': ['Vem, filhotada!', -30, 0, .78, 'F'],
    'Ouriço-folha': ['Fechei! Não entra!', 0, 20, 1.3, 'M'],
    'Esquilo da noz': ['Essa noz é minha!', 45, 30, 1.5, 'F'],
    'Tatu-bolão': ['Vou virar bola!', -10, 5, .82, 'M'],
    'Gambá fedido': ['Sentiu o cheirinho?', 0, -5, 1.1, 'M'],
    'Vaga-lume em curto': ['Bizz! Apaguei!', 50, 25, 1.55, 'F'],
    'Toupeirão': ['Quem apagou a luz?', -25, -10, .72, 'M'],
  };
  function faixa(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
  function maiuscula(s) { return s[0].toUpperCase() + s.slice(1); }
  const chave = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // tudo o que precisa ser gravado
  function lista() {
    const l = [];
    for (const [k, { v, t }] of Object.entries(NUM)) for (const n of v) t.forEach((f, i) => l.push({ arquivo: `n-${k}${i}-${n}`, texto: f(n) }));
    for (const [k, t] of Object.entries(FIXAS)) t.forEach((texto, i) => l.push({ arquivo: `n-${k}${i}`, texto }));
    for (const [k, nome] of Object.entries(TORRES)) l.push({ arquivo: `n-torre-${k}`, texto: `${nome} no tabuleiro!` });
    for (const n of NOMES) l.push({ arquivo: `n-nome-${chave(n)}`, texto: n + '!' });
    for (const [nome, [texto, tom, vel, depois, voz]] of Object.entries(BICHOS)) l.push({ arquivo: 'n-voz-' + chave(nome), texto, tom, vel, depois, voz });
    return l;
  }

  // ---------- quando falar ----------
  // por velocidade do jogo: silêncio mínimo entre falas (s), segundos e hordas entre relatórios, frases por relatório, pausa entre frases (s), bichos com vozinha por horda
  const RITMO = [
    { ate: 1, silencio: 9, segundos: 55, hordas: 2, frases: 5, pausa: .16, bichos: 2 },
    { ate: 2, silencio: 11, segundos: 60, hordas: 3, frases: 4, pausa: .13, bichos: 1 },
    { ate: 4, silencio: 12, segundos: 50, hordas: 4, frases: 3, pausa: .1, bichos: 1 },
    { ate: Infinity, silencio: 12, segundos: 40, hordas: 5, frases: 2, pausa: .07, bichos: 0 },
  ];
  const ritmo = v => RITMO.find(r => v <= r.ate);
  // prioridade e validade (s): passou da validade, a fala é jogada fora em vez de sair atrasada. De 70 para cima não espera o silêncio mínimo
  const TIPOS = { fim: [100, 6], escapou: [95, 3], perto: [90, 1.5], chefe: [85, 4], recordenovo: [80, 8], chefecaiu: [75, 4], comeco: [60, 30], relatorio: [50, 40], novato: [45, 12], parado: [40, 15], torre: [30, 8], vem: [25, 10], passou: [20, 4], voz: [10, 1.5] };
  const URGENTE = 70;
  // quanto ele fala, à escolha de quem joga (labirinton-conversa). so: só estes tipos; vezes: divide o silêncio e o tempo entre relatórios; mais: frases e vozinhas a mais
  const CONVERSA = { poucas: { nome: 'poucas', so: ['comeco', 'chefe', 'escapou', 'fim'], vezes: 1, mais: 0 }, normal: { nome: 'normal', vezes: 1, mais: 0 }, muitas: { nome: 'muitas', vezes: 2, mais: 1 } };

  // opcoes: base, volume(), outraFalando(), aoMudar(falando) como em FALAS.cria; conversa: ajuste do programa, multiplica a escolha de quem joga;
  // nomeNoAparelho: true deixa a voz do próprio aparelho dizer o nome que não foi gravado
  function cria(o) {
    const F = raiz.FALAS, agora = () => performance.now() / 1000;
    let quanto = 'normal', vezes = 1; const poeQuanto = k => { quanto = CONVERSA[k] ? k : 'normal'; vezes = (o.conversa || 1) * CONVERSA[quanto].vezes; }, cabe = tipo => !CONVERSA[quanto].so || CONVERSA[quanto].so.includes(tipo);
    try { poeQuanto(localStorage.getItem('labirinton-conversa')); } catch (e) { poeQuanto('normal'); }
    let ligada = true, ctx = null, ganho = null, fala = null, fonte = null, livre = 0, corte = false, ultimaVersao = {}, h = null, ultimoDono = 0;
    const ditas = new Map(), sons = new Map(), fila = new Map(), registro = [];
    try { ligada = localStorage.getItem('labirinton-falas') !== '0'; } catch (e) {}
    const abre = () => { if (!ctx) { ctx = new (raiz.AudioContext || raiz.webkitAudioContext)({ latencyHint: 'interactive' }); ganho = ctx.createGain(); ganho.connect(ctx.destination); FIXO.forEach(carrega); } if (ctx.state === 'suspended') ctx.resume(); };
    const FIXO = [...['chefe', 'chefecaiu', 'recordenovo', 'limpo', 'passou', 'comeco', 'fim', 'parado'].flatMap(k => FIXAS[k].map((_, i) => `n-${k}${i}`)), ...Object.keys(F.AVISOS).filter(k => /^perto/.test(k)).map(k => '15-' + k)];
    for (const e of ['pointerdown', 'pointerup', 'click']) addEventListener(e, abre); // no toque, o celular só libera o som quando o dedo sobe
    addEventListener('keydown', abre);

    // decodifica antes da hora e guarda onde o som começa e termina de verdade: os mp3 trazem silêncio nas pontas
    function carrega(nome) {
      if (!nome || !ctx || !ligada) return null; let s = sons.get(nome); if (s) { sons.delete(nome); sons.set(nome, s); return s; }
      s = { pronto: false, falhou: false }; sons.set(nome, s);
      if (sons.size > 160) for (const [k, v] of sons) if (v.pronto && !FIXO.includes(k)) { sons.delete(k); break; }
      fetch(o.base + nome + '.mp3' + (F.GRAVACAO || '')).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(b => {
        const d = b.getChannelData(0), som = v => Math.abs(v) > .012; let i = 0, j = d.length - 1; while (i < j && !som(d[i])) i++; while (j > i && !som(d[j])) j--;
        s.buf = b; s.de = Math.max(0, i / b.sampleRate - .02); s.dur = Math.min(b.duration, j / b.sampleRate + .06) - s.de; s.pronto = true;
      }).catch(() => { s.falhou = true; });
      return s;
    }
    // sorteia uma versão diferente da última (de um tipo de frase)
    const versao = (k, n) => { if (n < 2) return 0; let i; do i = Math.floor(Math.random() * n); while (i === ultimaVersao[k]); return ultimaVersao[k] = i; };
    const fixa = k => { const i = versao(k, FIXAS[k].length); return () => `n-${k}${i}`; };
    const num = (k, valor) => { const i = versao(k, NUM[k].t.length); return S => { const n = valor(S); return n !== null && NUM[k].v.includes(n) ? `n-${k}${i}-${n}` : null; }; };

    const pede = (tipo, pedacos, extra = {}) => { if (!cabe(tipo)) return; let [pri, vale] = TIPOS[tipo]; if (tipo === 'passou' && CONVERSA[quanto].mais) [pri, vale] = [35, 8]; fila.set(tipo, { tipo, pri, ate: agora() + vale, nasceu: performance.now(), pedacos, ...extra }); };
    const seguidas = S => S.wave - h.autoDe;                       // hordas vencidas desde que o automático ligou
    const vidas = S => Math.max(0, Math.ceil(S.lives));
    function nome() { // lido na hora de falar: a pessoa pode ter acabado de digitar
      let n = ''; try { n = (localStorage.getItem('labirinton-nome') || '').trim(); } catch (e) {}
      if (!n) return null; const tem = NOMES.map(chave), k = [chave(n), chave(n.split(/\s+/)[0])].map(x => COMO[x] || x).find(x => tem.includes(x)); if (k) return 'n-nome-' + k; // nome composto: vale o primeiro
      return o.nomeNoAparelho && vozLocal() ? { dizer: n } : null;
    }
    // o nome volta de tempos em tempos: nunca duas vezes em menos de 40 s
    const chama = () => agora() - h.nomeEm < 40 ? null : nome(); // só pergunta: quem marca a hora é toca(), porque o escolhe() consulta a frase várias vezes antes de ela sair
    function relatorio(S, r) {
      const p = [], automatico = S.auto || S.humano === false, n = chama;
      if (automatico && seguidas(S) >= 2) { const houve = num('perdidas', () => h.perdidas), limpo = fixa('limpo'); p.push(num('auto', seguidas), s => h.perdidas ? houve(s) : limpo(s)); } // decide na hora de falar: pode escapar bicho no meio do relatório
      else p.push(num('horda', s => s.wave));
      const falta = S.recorde + 2 - S.wave, resto = [];
      if (!h.bateu && S.recorde >= 5 && falta >= 1 && falta <= 5) resto.push(num('recorde', s => { const f = s.recorde + 2 - s.wave; return f >= 1 && f <= 5 ? f : null; }));
      if (h.perdidas || !automatico) resto.push(num('vidas', vidas));
      resto.push(num('caixa', s => perto(s.money)));
      p.push(...resto); p.length = Math.min(p.length, r.frases); if (h.relatos++ % 2 === 0) p.unshift(n); // o nome entra em um relatório sim, outro não, em qualquer velocidade
      return p;
    }

    function toca(S) {
      while (fala && fala.pedacos.length && !corte) {
        const nomeArq = fala.pedacos.shift()(S); if (nomeArq && nomeArq.dizer) { h.nomeEm = agora(); registro.push({ t: performance.now(), tipo: fala.tipo, arquivo: 'aparelho:' + nomeArq.dizer, wave: S.wave, vel: S.speed }); dizNome(nomeArq.dizer); return; }
        if (CONVERSA[quanto].mais && /^(n-(vidas|limpo|passou)|15-(vidas|ressur|boosters))/.test(nomeArq || '') && agora() - (ditas.get(nomeArq) ?? -1e9) < 120) continue; // falando mais, não repete a mesma notícia em seguida
        const s = nomeArq && carrega(nomeArq); if (!s || !s.pronto) continue; // número mudou e a frase nova ainda não chegou: pula, não fala o velho
        const f = fonte = ctx.createBufferSource(), v = Math.max(0, Math.min(1, o.volume())); f.buffer = s.buf; f.connect(ganho); ganho.gain.value = v * (fala.baixo ? .75 : 1);
        if (/^n-nome-/.test(nomeArq)) h.nomeEm = agora();
        const t = ctx.currentTime + (fala.comecou ? ritmo(S.speed || 1).pausa : 0); f.start(t, s.de, s.dur);
        if (!fala.comecou) { fala.comecou = true; if (!fala.baixo) o.aoMudar && o.aoMudar(true); }
        ditas.set(nomeArq, agora()); registro.push({ t: performance.now(), tipo: fala.tipo, arquivo: nomeArq, espera: Math.round(performance.now() - fala.nasceu), saida: Math.round(((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1000), dur: +s.dur.toFixed(2), wave: S.wave, vel: S.speed, vidas: S.lives, dinheiro: S.money }); if (registro.length > 400) registro.shift();
        f.onended = () => { if (fonte === f) { fonte = null; toca(ultimoS); } }; return;
      }
      if (fala) { if (corte && fala.tipo === 'relatorio' && fala.pedacos.length) pede('relatorio', fala.pedacos); const b = fala.baixo; livre = agora() + (b || !fala.comecou && CONVERSA[quanto].mais ? 1.2 : ritmo((ultimoS || S).speed || 1).silencio / vezes); fala = null; corte = false; if (!b) o.aoMudar && o.aoMudar(false); }
    }
    let ultimoS = null;
    function vozLocal() { const s = raiz.speechSynthesis; return s && s.getVoices().find(v => /^pt[-_]BR/i.test(v.lang) && v.localService); } // só voz que mora no aparelho: as outras mandam o texto para a internet
    function dizNome(n) { const u = new SpeechSynthesisUtterance(n), segue = () => { if (fonte === u) { fonte = null; clearTimeout(q); toca(ultimoS); } }, q = setTimeout(segue, 1500); fonte = u; u.voice = vozLocal(); u.lang = 'pt-BR'; u.rate = 1.1; u.volume = Math.min(1, o.volume()); u.onend = u.onerror = segue; fala.comecou = true; o.aoMudar && o.aoMudar(true); speechSynthesis.speak(u); }

    function calar() { fila.clear(); corte = false; const f = fonte; fonte = null; if (f && f.stop) { f.onended = null; f.stop(); } else if (f) speechSynthesis.cancel(); if (fala) { fala = null; o.aoMudar && o.aoMudar(false); } }

    function percebe(S) {
      const v = vidas(S), r = ritmo(S.speed || 1), automatico = S.auto || S.humano === false, correndo = S.phase === 'running', t = agora();
      if (!h || S.wave < h.wave || S.wave > h.wave + 1 || S.time < h.tempo - 1) { fila.clear(); livre = 0; h = { tempo: S.time, nomeEm: -1e9, wave: S.wave, vidas: v, over: S.over, autoDe: S.wave, automatico, perdidas: 0, relatouHorda: S.wave, relatouEm: t, vistos: new Set(), bichos: 0, chefe: false, alertou: false, alertaEm: 0, limpaV: v, torres: new Set(S.towers.map(x => x.id)), dinheiro: S.money, semGastar: 0, paradoEm: -1e9, recorde: S.recorde, bateu: S.recorde > (S.recorde_antigo || 0) && S.wave > S.recorde, lote: null, explicados: new Set(), explicouNa: 0, relatos: 0, saudou: false, temas: 0 }; return; }
      h.tempo = S.time;
      // saúda quando dá para ouvir: com o som ligado e sem tela por cima. Antes saía no primeiro toque e se perdia atrás da tela de título
      if (!h.saudou && ctx && ctx.state === 'running' && ligada && o.volume() > 0 && !tapado()) { h.saudou = true; pede('comeco', [chama, fixa('comeco'), num('horda', s => s.wave)]); }
      if (automatico !== h.automatico) { h.automatico = automatico; h.autoDe = S.wave; h.perdidas = 0; h.relatouHorda = S.wave; h.relatouEm = t; }
      if (S.over && !h.over) { fila.clear(); corte = !!fala; pede('fim', [fixa('fim')]); } h.over = S.over; if (S.over) return;
      if (v < h.vidas) { h.perdidas += h.vidas - v; h.vazou = true; } h.vidas = v;
      if (h.vazou && t > (h.escapouEm || 0)) { h.vazou = false; h.escapouEm = t + 7; pede('escapou', [num('escapou', vidas)]); }
      if (S.wave !== h.wave) { // virou a horda
        const limpa = v >= h.limpaV; h.wave = S.wave; h.limpaV = v; h.vistos.clear(); h.bichos = 0; h.alertou = false;
        h.semGastar = S.money >= h.dinheiro ? h.semGastar + 1 : 0; h.dinheiro = S.money;
        if (h.chefe) { h.chefe = false; if (limpa) pede('chefecaiu', [chama, fixa('chefecaiu')]); }
        else if (limpa && (CONVERSA[quanto].mais || Math.random() < .5)) pede('passou', [fixa('passou')]);
        if (!h.bateu && S.recorde > h.recorde && h.recorde >= 5) { h.bateu = true; pede('recordenovo', [chama, fixa('recordenovo')]); } h.recorde = S.recorde;
      }
      const lider = correndo ? Math.max(0, ...S.zombies.map(z => F.andou(z, S))) : 0;
      if (lider >= F.PERTO && !h.alertou && t > h.alertaEm) { h.alertou = true; h.alertaEm = t + 15; const i = versao('perto', 4) + 1; pede('perto', [() => '15-perto' + i]); }
      // bichos entrando: chefão com aviso, os outros com a vozinha deles
      if (correndo) for (const z of S.zombies) { if (h.vistos.has(z.nome) || z.bonus) continue; h.vistos.add(z.nome); const arq = BICHOS[z.nome] && 'n-voz-' + chave(z.nome);
        if (z.kind === 'chefe') { h.chefe = true; pede('chefe', [fixa('chefe'), ...(arq ? [() => arq] : [])]); } else if (arq && h.bichos < r.bichos + CONVERSA[quanto].mais) { h.bichos++; pede('voz', [() => arq], { baixo: true }); } }
      const novas = S.towers.filter(x => !h.torres.has(x.id)); if (novas.length) { novas.forEach(x => h.torres.add(x.id)); if (S.humano === false && t > ultimoDono) { ultimoDono = t + 45; const tipo = novas[0].type; pede('torre', [() => 'n-torre-' + tipo]); } }
      // dinheiro parado: três hordas sem gastar e dá para pagar a torre mais cara já liberada
      const T = raiz.TOWERS, cara = T ? Math.max(...Object.entries(T).filter(([k, x]) => S.tower_defs ? S.tower_defs[k].liberada : x.unlock <= S.wave).map(([, x]) => x.cost)) : Infinity;
      if (S.humano !== false && h.semGastar >= 3 && S.money >= cara && t - h.paradoEm > 150) { h.paradoEm = t; pede('parado', [fixa('parado'), num('caixa', s => perto(s.money))]); }
      // quem vem: no automático só quando muda a família de bichos; na mão, a cada intervalo (no máximo a cada 45 s)
      const p = S.proxima; if (p && !correndo && !automatico && t - (h.vemEm || -1e9) > 45 / vezes) { h.vemEm = t; const tema = ['vem', 'tela'][h.temas++ % 2]; pede('vem', F.pedacos(tema, S, null).slice(0, r.frases).map(x => x[0] === '15-abre' ? num('vem', s => s.wave) : () => x[0])); }
      if (p && p.lote !== h.lote) { h.lote = p.lote; h.explicados = new Set(); h.explicouNa = 0; }
      if (automatico && r.frases > 2 && p && h.explicouNa !== S.wave) { h.explicouNa = S.wave; const b = (p.bichos || []).find(b => b.qtd !== 0 && (b.i !== 2 || p.chefao) && !h.explicados.has(b.nome)); if (b) { h.explicados.add(b.nome); const l = F.pedacos('vem', { ...S, humano: false, proxima: { bichos: [b] } }, null); pede('novato', [num('horda', s => s.wave), ...l.map(x => () => x[0])]); } else if (r.frases > 3) pede('novato', [num('horda', s => s.wave)]); }
      if (S.wave - h.relatouHorda >= Math.ceil(r.hordas / vezes) && t - h.relatouEm > r.segundos / vezes) { h.relatouHorda = S.wave; h.relatouEm = t; pede('relatorio', relatorio(S, r)); }
    }

    function escolhe(S) {
      const t = agora(); let melhor = null; for (const [k, f] of fila) { if (t > f.ate) { fila.delete(k); continue; } if (!melhor || f.pri > melhor.pri) melhor = f; }
      if (!melhor) return;
      const partes = melhor.pedacos.map(p => p(S)).filter(a => typeof a === 'string').map(carrega); // adianta o carregamento enquanto espera a vez
      if (fala) { if (melhor.pri >= URGENTE && melhor.pri > fala.pri) corte = true; return; } // termina a frase que está na boca e larga o resto
      const cansou = melhor.tipo === 'relatorio' && performance.now() - melhor.nasceu > 8000; // relatório que já esperou muito não perde a vez para outra leva de avisos
      if (melhor.pri < URGENTE && (t < (cansou ? livre - ritmo(S.speed || 1).silencio / vezes + 2 : livre) || S.speed === 0)) return;
      if (melhor.tipo === 'relatorio' && S.phase === 'running' && S.zombies.some(z => F.andou(z, S) > .75)) return; // não conversa na hora do aperto
      if (partes.some(s => s && !s.pronto && !s.falhou) && (melhor.pri < URGENTE || !partes[0].pronto)) return; // o urgente só espera a primeira frase
      fila.delete(melhor.tipo); fala = melhor; corte = false; toca(S);
    }

    const tapado = () => !!document.querySelector('#abre,#abertura,#comeco'); // tela de título ou de nova partida por cima do jogo
    function olha(S) {
      if (!S || !S.proxima) return; ultimoS = S; percebe(S);
      // deixa na mão a frase de vida perdida, que não pode esperar rede
      if (ctx) { const quem = nome(); if (typeof quem === 'string') carrega(quem); const v = vidas(S); for (let k = Math.max(1, v - 5); k < v; k++) for (let i = 0; i < NUM.escapou.t.length; i++) if (NUM.escapou.v.includes(k)) carrega(`n-escapou${i}-${k}`); if (S.phase !== 'running' || S.auto) (S.proxima.bichos || []).forEach(b => BICHOS[b.nome] && carrega('n-voz-' + chave(b.nome))); }
      if (!ligada || !(o.volume() > 0) || !ctx || ctx.state !== 'running' || tapado() || (o.outraFalando && o.outraFalando())) return;
      escolhe(S);
    }
    const api = { olha, calar, registro, ocupado: () => !!fala && !fala.baixo, get quanto() { return quanto; },
      // vale na hora: o que não cabe no nível novo sai da fila, e a conversa em andamento acaba na frase que já está na boca
      conversa(k) { poeQuanto(k); try { localStorage.setItem('labirinton-conversa', quanto); } catch (e) {} for (const t of [...fila.keys()]) if (!cabe(t)) fila.delete(t); if (fala && !cabe(fala.tipo)) fala.pedacos.length = 0; livre = Math.min(livre, agora() + ritmo((ultimoS || {}).speed || 1).silencio / vezes); },
      get ligada() { return ligada; }, liga(v) { ligada = v; try { localStorage.setItem('labirinton-falas', v ? '1' : '0'); } catch (e) {} if (v) FIXO.forEach(carrega); else calar(); } };
    const botao = document.getElementById('b-falas');
    if (botao) { const pinta = () => { botao.textContent = ligada ? '🗯 Falas ligadas' : '🗯 Falas mudas'; botao.className = ligada ? 'on' : ''; }; botao.onclick = () => { api.liga(!ligada); pinta(); }; pinta();
      const b = document.createElement('button'), diz = () => { b.textContent = '💬 Quantas falas: ' + CONVERSA[quanto].nome; }, k = Object.keys(CONVERSA); b.id = 'b-conversa'; b.title = 'poucas: só a saudação, chefe, vida perdida e fim'; b.onclick = () => { api.conversa(k[(k.indexOf(quanto) + 1) % k.length]); diz(); }; diz(); botao.after(b); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) calar(); });
    return api;
  }

  // campo do nome na tela de abertura: opcional, fica só neste aparelho
  function campoNome(antesDe) {
    if (!antesDe || document.getElementById('nome-jogador')) return;
    const l = document.createElement('label'), i = document.createElement('input'); l.style.cssText = 'display:block;margin:12px 0;font-size:18px;font-weight:700;text-align:left'; l.textContent = 'Como o narrador te chama? (se quiser)';
    i.id = 'nome-jogador'; i.maxLength = 6; i.autocomplete = 'off'; i.placeholder = 'Seu nome'; i.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px;font-size:20px;border-radius:12px;border:2px solid #8a7a55;background:#fff;color:#222';
    try { i.value = (localStorage.getItem('labirinton-nome') || '').slice(0, 6).trim(); } catch (e) {}
    i.oninput = () => { const v = i.value.replace(/[^\p{L}\p{M} '-]/gu, ''); if (v !== i.value) i.value = v; try { v.trim() ? localStorage.setItem('labirinton-nome', v.trim()) : localStorage.removeItem('labirinton-nome'); } catch (e) {} };
    l.append(i); antesDe.before(l);
  }
  const N = { cria, campoNome, lista, extenso, perto, BICHOS, NUM, FIXAS, RITMO, TIPOS, chave };
  if (typeof module !== 'undefined' && module.exports) module.exports = N; else raiz.LOCUTOR = N;
})(typeof window !== 'undefined' ? window : globalThis);
