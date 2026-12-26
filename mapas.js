// Os 18 tabuleiros da campanha: 6 por dificuldade, todos na grade de 22 x 14. Vale para o servidor (regras) e para a tela.
// tem(c, r) diz se a casa existe; c = 1..20 (de cima para baixo no celular em pé), r = 1..12. O resto é pedra.
// e e s = entrada e saída. vida (opcional) = quanto da vida da horda vale neste tabuleiro: [[horda, fração], ...], para acertar a dificuldade medida.
(function (raiz) {
  const COLS = 22, ROWS = 14;
  // estagio = o da torre que o mapa dá de prêmio
  const GRUPOS = { facil: { nome: 'Fácil', estagio: 4 }, normal: { nome: 'Normal', estagio: 6 }, dificil: { nome: 'Difícil', estagio: 7 }, especial: { nome: 'Especial', estagio: 7, nivel: 'normal' }, rota: { nome: 'Rota fixa', estagio: 6, nivel: 'normal' } };
  const PREMIOS = ['arrow', 'sniper', 'cannon', 'ice', 'mage', 'support']; // na ordem dos mapas de cada grupo
  const LISTA = [
    { id: 'serpentina', g: 'facil', nome: 'Serpentina', diz: 'Quatro salões, com passagens em lados trocados', tem: (c, r) => c === 5 || c === 15 ? r >= 10 : c === 10 ? r <= 3 : true, e: 3, s: 3 },
    { id: 'ondas', g: 'facil', nome: 'Ondas', diz: 'Duas pedras grandes entram pelos lados', tem: (c, r) => !((c - 6) ** 2 / 7 + (r - 13) ** 2 / 90 < 1 || (c - 15) ** 2 / 7 + r ** 2 / 90 < 1), e: 10, s: 3 },
    { id: 'colunas', g: 'facil', nome: 'Colunas', diz: 'Pilares que já servem de parede', tem: (c, r) => !([3, 4, 9, 10, 15, 16].includes(c) && [3, 4, 9, 10].includes(r) || [6, 7, 12, 13, 18].includes(c) && [6, 7].includes(r)), e: 6, s: 7 },
    { id: 'vaivem', g: 'facil', nome: 'Vai e Volta', diz: 'Desce, sobe e desce de novo', tem: (c, r) => !((r === 9 && c <= 17) || (r === 4 && c >= 4)), e: 11, s: 2 },
    { id: 'lagos', g: 'facil', nome: 'Dois Lagos', diz: 'Feche um lado de cada lago e o bicho dá a volta', tem: (c, r) => !((c >= 4 && c <= 8 && r >= 3 && r <= 10 && !((c === 4 || c === 8) && (r === 3 || r === 10))) || (c >= 13 && c <= 17 && r >= 3 && r <= 10 && !((c === 13 || c === 17) && (r === 3 || r === 10)))), e: 6, s: 7 },
    { id: 'caracol', g: 'facil', nome: 'Caracol', diz: 'O bicho dá a volta no gancho antes da porta', tem: (c, r) => !((c === 5 && r <= 8) || (r === 8 && c >= 5 && c <= 12) || (c === 17 && r >= 4)), e: 2, s: 10 },
    { id: 'classico', g: 'normal', nome: 'Clássico', diz: 'Aberto: cabe qualquer desenho de parede', tem: () => true, e: 6, s: 7 },
    { id: 'ilhas', g: 'normal', nome: 'Três Ilhas', diz: 'Três blocos ligados por duas pontes', tem: (c, r) => c <= 6 || c >= 15 || (c >= 8 && c <= 13) || (c === 7 && r >= 2 && r <= 4) || (c === 14 && r >= 9 && r <= 11), e: 9, s: 4 },
    { id: 'ampulheta', g: 'normal', nome: 'Ampulheta', diz: 'Largo nas pontas, garganta no meio', tem: (c, r) => Math.abs(r - 6.5) < Math.min(6, Math.max(2, Math.ceil(Math.abs(c - 10.5) * .75 - .6))), e: 6, s: 7 },
    { id: 'anel', g: 'normal', nome: 'Anel', diz: 'Um lago no meio que ninguém atravessa', tem: (c, r) => !(c >= 7 && c <= 14 && r >= 5 && r <= 8) && !((c <= 2 || c >= 19) && (r <= 2 || r >= 11)), e: 6, s: 7 },
    { id: 'xis', g: 'normal', nome: 'Xis', diz: 'O cruzamento é o melhor lugar do mapa', tem: (c, r) => Math.abs(Math.abs((c - 10.5) / 9.5 * 5.5) - Math.abs(r - 6.5)) <= 2.1, e: 10, s: 3 },
    { id: 'trevo', g: 'normal', nome: 'Trevo', diz: 'Salão largo no meio, corredor nas pontas', tem: (c, r) => (c <= 7 && r >= 4 && r <= 9) || (c >= 14 && r >= 4 && r <= 9) || (c >= 6 && c <= 15), e: 6, s: 7 },
    { id: 'desfiladeiro', g: 'dificil', nome: 'Desfiladeiro', diz: 'Corredor reto de 4 casas: o menor de todos', tem: (c, r) => r >= 5 && r <= 8, e: 6, s: 7 },
    { id: 'raio', g: 'dificil', nome: 'Relâmpago', diz: 'Três trechos retos em degrau', tem: (c, r) => c <= 7 ? r >= 7 && r <= 11 : c <= 9 ? r >= 4 && r <= 11 : c <= 13 ? r >= 4 && r <= 8 : c <= 15 ? r >= 2 && r <= 8 : r >= 2 && r <= 6, e: 9, s: 4 },
    { id: 'diamante', g: 'dificil', nome: 'Diamante', diz: 'A defesa boa fica toda no centro', tem: (c, r) => Math.abs(c - 10.5) / 12 + Math.abs(r - 6.5) / 4.8 <= 1.02, e: 6, s: 7 },
    { id: 'ilhotas', g: 'dificil', nome: 'Ilhotas', diz: 'Quatro ilhas pequenas e pontes curtas', tem: (c, r) => (c <= 4 && r >= 2 && r <= 6) || (c >= 5 && c <= 6 && r >= 5 && r <= 6) || (c >= 7 && c <= 10 && r >= 5 && r <= 10) || (c >= 11 && c <= 12 && r >= 7 && r <= 8) || (c >= 13 && c <= 16 && r >= 3 && r <= 8) || (c >= 17 && c <= 18 && r >= 6 && r <= 7) || (c >= 19 && r >= 5 && r <= 9), e: 4, s: 7 },
    { id: 'osso', g: 'dificil', nome: 'Osso', diz: 'Dois salões e um cabo de 3 casas', tem: (c, r) => c <= 4 || c >= 17 ? r >= 2 && r <= 11 : r >= 5 && r <= 7, e: 6, s: 6 },
    { id: 'taca', g: 'dificil', nome: 'Taça', diz: 'Largo na entrada, estreito até perto do fim', tem: (c, r) => c <= 7 ? Math.abs(r - 6.5) < 5 - Math.max(0, c - 4) : c <= 16 ? Math.abs(r - 6.5) < 2 : Math.abs(r - 6.5) < 3, e: 6, s: 7 },
  ];
  // ---------- os 5 mapas especiais: desenhados à mão, tamanho fixo ----------
  // 12 linhas (r = 1..12) de 20 casas (c = 1..20). . chão · # e o obstáculo (não passa nem constrói) · ~ líquido (idem)
  // = passagem (o bicho anda, torre não entra) · ^ morro (constrói, e a torre alcança mais longe)
  const MORRO = .25, ABRE_ESPECIAL = 3;
  const ESPECIAIS = [
    { id: 'pontes', nome: 'Rio das Pontes', tema: 'floresta', diz: 'O rio só se cruza pelas duas pontes, e nelas não se constrói', e: 6, s: 7, desenho: [
      '........~~..........',
      '.##.....~~......#...',
      '..#.....==......##..',
      '........~~..........',
      '.........~~.........',
      '.....o...~~....##...',
      '....oo...~~....#....',
      '.........~~.........',
      '..........~~.....o..',
      '..##......==....oo..',
      '..#.......~~........',
      '..........~~........'] },
    { id: 'templo', nome: 'Templo em Ruínas', tema: 'deserto', diz: 'As paredes caídas já formam corredores; na praça de mosaico não se constrói', e: 3, s: 10, desenho: [
      '....#...............',
      '....#.........#.....',
      '....#...###...#.....',
      '....#..o....o.#.....',
      '....#...====..#.....',
      '........====........',
      '........====........',
      '.....#..====...#....',
      '.....#.o....o..#....',
      '.....#...###...#....',
      '.....#.........#....',
      '...............#....'] },
    { id: 'serra', nome: 'Serra Gelada', tema: 'gelo', diz: 'Duas cristas de rocha e morros: torre no morro alcança 25% mais longe', e: 4, s: 9, desenho: [
      '##....#...........##',
      '#.....##...........#',
      '.......#.^^.........',
      '...^^..#......^^....',
      '.......##..#........',
      '........#..#........',
      '........#..#......o.',
      '..o.....#..##.......',
      '..........^^#...^^..',
      '.....^^.....#.......',
      '#...........##.....#',
      '##...........#....##'] },
    { id: 'cratera', nome: 'Cratera', tema: 'vulcao', diz: 'A crosta corta a lava em linha reta: feche a boca dela e o bicho dá a volta', e: 7, s: 7, desenho: [
      '##................##',
      '#..................#',
      '.......~~~~~~.......',
      '...o..~~~~~~~~..o...',
      '......~~~~~~~~......',
      '......~~~^^~~~......',
      '......========......',
      '......~~~^^~~~......',
      '......~~~~~~~~......',
      '...o...~~~~~~...o...',
      '#..................#',
      '##................##'] },
    { id: 'pantano', nome: 'Pântano da Névoa', tema: 'castelo', diz: 'Poças de lama furam as suas paredes: o bicho anda nelas e torre não entra', e: 8, s: 5, desenho: [
      '~~~......==......~~~',
      '~~....#.......#...~~',
      '...==....#.......#..',
      '...==.......==......',
      '.#.......#..==......',
      '.....==.....==..o...',
      '..o..==..#.......==.',
      '.........==......==.',
      '....#....==...#.....',
      '..==...........==...',
      '~~==...#......#==.~~',
      '~~~.......==.....~~~'] },
  ];
  for (const m of ESPECIAIS) LISTA.push({ ...m, g: 'especial', tem: (c, r) => '.=^'.includes(m.desenho[r - 1][c - 1]) });
  // ---------- os 5 mapas de rota fixa: o bicho só anda na estrada (=) e a pessoa constrói ao lado ----------
  // a estrada tem uma casa de largura e nunca encosta nela mesma; # o * são paisagem, ~ é água ou céu. O que muda nas regras está em trilho (abaixo)
  const ROTAS = [
    { id: 'vale', nome: 'Vale da Serra', tema: 'valeR', vida: [[1, .8], [25, .88], [60, 1]], diz: 'A estrada desce a serra em zigue-zague: cada torre entre duas voltas pega o bicho duas vezes', e: 6, s: 8, desenho: [
      '#####......~~~.....o',
      '###...=====~~~=====.',
      '##....=...=.~.=...=.',
      '#.....=...=...=...=.',
      '....o.=...=...=...=.',
      '===...=.o.=...=...=.',
      '..=...=...=...=...=.',
      'o.=...=...=.o.=...==',
      '##=...=...=...=.*...',
      '##=...=...=...=.....',
      '##=====.#.=====....o',
      '##.....###.....ooo.o'] },
    { id: 'ceu', nome: 'Ilhas do Céu', tema: 'ceuR', diz: 'Três ilhas acima das nuvens, ligadas por pontes de arco-íris', e: 2, s: 5, desenho: [
      '.....~~~......~~..~~',
      '=====.~~.====.~~....',
      '....=.~~.=..=.~~....',
      '..o.=.~..=..=.~.....',
      '....=.~..=..=~~..===',
      '.====.~o.=.o=~~..=..',
      '.=....~..=..=~~..=..',
      '~=....~~.=..=.~.o=..',
      '.=..o~~~.=..=.~~.=.*',
      '.=...~~~.=..=.~~.=..',
      '.=========..======..',
      '~.....~~..~~..~~...~'] },
    { id: 'praia', nome: 'Praia do Farol', tema: 'praiaR', diz: 'O deque passa por cima do mar: ali só dá para defender da areia', e: 10, s: 9, desenho: [
      '~~~~~~~~~~~~~~~~~~~~',
      '~...~~~~..~.~~~~~~.*',
      '...======..========.',
      '...=~~~~=..=......=.',
      '...=.~~.=..=.o....=.',
      '.o.=....=..=....o.=.',
      '...=....=..=......=.',
      '...=....=..=====..=.',
      '...=.o..=......=..==',
      '====....=......=....',
      '........========....',
      'o.....o...o.*....o.o'] },
    { id: 'canion', nome: 'Cânion do Trem', tema: 'canionR', diz: 'Os bichos seguem o trilho entre os paredões; o miolo da volta é o melhor lugar', e: 11, s: 2, desenho: [
      '#...................',
      '#.==========..======',
      '#.=........=..=.....',
      '##=..##....=o.=.o.##',
      '##=..###*..=..=....#',
      '#.=........=..=====.',
      '#.=........=......=o',
      '..=======..=...##.=.',
      'o...o...=o.=...##.=#',
      '........=..=......=#',
      '=========..========#',
      '.....o...##..o.....#'] },
    { id: 'bosque', nome: 'Bosque Encantado', tema: 'bosqueR', diz: 'O caminho abraça o lago da lua: da margem, a torre vê três lados', e: 6, s: 10, desenho: [
      '##.........##.....##',
      '#.=========..=====.#',
      '#.=....o..=..=...=.#',
      '..=.......=..=...=..',
      '..=..======..=...=..',
      '===..=.......=.o.=..',
      '....o=..~~~..=...=.o',
      '.....=.~~~~..=...=..',
      '...o.=.~~~.o.=.*.=..',
      '#....=.......=...===',
      '##...=========......',
      '###......o.....o..##'] },
  ];
  for (const m of ROTAS) LISTA.push({ ...m, g: 'rota', rota: true, tem: (c, r) => '.=^'.includes(m.desenho[r - 1][c - 1]) });
  // Tamanhos menores: o mesmo desenho sem estas colunas e linhas, [[colunas], [linhas]]. Foram procuradas para manter as mesmas paredes, os mesmos lagos e
  // passagem de 2 casas ou mais. O Grande é o tabuleiro inteiro. O Clássico não entra aqui: é um retângulo, e o tamanho dele é só a janela.
  const TAMANHOS = { p: { nome: 'Pequeno', c: 4, r: 2 }, m: { nome: 'Médio', c: 2, r: 1 }, g: { nome: 'Grande', c: 0, r: 0 } };
  const TIRA = {
    serpentina: { m: [[2, 3, 4, 18], [4, 9]], p: [[2, 3, 4, 9, 16, 17, 18, 20], [2, 5, 8, 9]] },
    ondas: { m: [[5, 6, 12, 16], [2, 8]], p: [[5, 6, 9, 14, 15, 16, 18, 19], [1, 2, 8, 11]] },
    colunas: { m: [[2, 8, 10, 16], [4, 10]], p: [[2, 3, 4, 15, 16, 17, 18, 19], [1, 4, 9, 12]] },
    vaivem: { m: [[4, 8, 13, 17], [5, 8]], p: [[4, 5, 7, 9, 12, 14, 16, 17], [1, 5, 8, 12]] },
    lagos: { m: [[4, 7, 14, 17], [4, 9]], p: [[2, 5, 7, 8, 13, 14, 16, 19], [4, 5, 8, 9]] },
    caracol: { m: [[6, 8, 13, 15], [3, 6]], p: [[2, 4, 7, 8, 9, 12, 14, 19], [1, 5, 6, 11]] },
    ilhas: { m: [[3, 8, 13, 18], [3, 8]], p: [[4, 5, 6, 9, 10, 18, 19, 20], [2, 5, 8, 11]] },
    ampulheta: { m: [[2, 10, 11, 19], [1, 12]], p: [[2, 6, 9, 10, 11, 12, 15, 19], [1, 4, 9, 12]] },
    anel: { m: [[3, 6, 15, 18], [5, 8]], p: [[2, 7, 8, 9, 12, 13, 14, 19], [3, 5, 8, 10]] },
    xis: { m: [[3, 8, 13, 18], [6, 7]], p: [[1, 2, 7, 10, 11, 14, 19, 20], [1, 5, 8, 12]] },
    trevo: { m: [[6, 8, 13, 15], [3, 10]], p: [[1, 5, 7, 9, 12, 14, 17, 19], [2, 5, 8, 11]] },
    desfiladeiro: { m: [[3, 8, 13, 18], [4, 9]], p: [[2, 4, 7, 9, 12, 15, 17, 20], [2, 4, 9, 11]] },
    raio: { m: [[3, 9, 14, 18], [1, 8]], p: [[2, 5, 8, 9, 12, 14, 17, 19], [1, 3, 8, 12]] },
    diamante: { m: [[2, 7, 14, 19], [4, 9]], p: [[2, 4, 7, 10, 11, 14, 17, 19], [1, 2, 11, 12]] },
    ilhotas: { m: [[3, 4, 17, 18], [3, 9]], p: [[2, 4, 5, 6, 11, 12, 19, 20], [2, 5, 8, 11]] },
    osso: { m: [[5, 8, 13, 16], [3, 9]], p: [[5, 6, 7, 9, 12, 14, 15, 16], [1, 3, 9, 12]] },
    taca: { m: [[2, 9, 12, 15], [1, 12]], p: [[2, 4, 9, 10, 12, 13, 15, 19], [1, 3, 10, 12]] },
  };
  const POR = {};
  for (const m of LISTA) {
    const irmaos = LISTA.filter(x => x.g === m.g), i = irmaos.indexOf(m); POR[m.id] = m;
    m.antes = i ? irmaos[i - 1].id : null; m.depois = irmaos[i + 1] ? irmaos[i + 1].id : null;
    m.premio = { tipo: PREMIOS[i], estagio: GRUPOS[m.g].estagio };
    m.casa = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => c > 0 && r > 0 && c < COLS - 1 && r < ROWS - 1 && !!m.tem(c, r)));
    m.casas = m.casa.flat().filter(Boolean).length; m.base = m.id; m.tam = 'g';
    // passagem e morro, como "c,r": o motor, o robô, o Reorganizar e as telas perguntam por aqui
    if (m.desenho) { const onde = sinal => m.desenho.flatMap((l, i) => [...l].flatMap((x, j) => x === sinal ? [(j + 1) + ',' + (i + 1)] : [])); m.veda = onde('='); m.alto = onde('^'); m.casas -= m.veda.length; }
    // trilho = onde o bicho pode pisar, por casa (linha x 22 + coluna); só existe nos mapas de rota fixa
    if (m.rota) { m.trilho = new Uint8Array(COLS * ROWS); for (const k of [...m.veda, '0,' + m.e, (COLS - 1) + ',' + m.s]) { const [c, r] = k.split(',').map(Number); m.trilho[r * COLS + c] = 1; } }
    // o menor é outro tabuleiro para as regras ('anel:p'), com a campanha do tabuleiro de base
    for (const [t, [cols, lins]] of Object.entries(TIRA[m.id] || {})) {
      const { c: dc, r: dr } = TAMANHOS[t], C = Array.from({ length: COLS - 2 }, (_, i) => i + 1).filter(c => !cols.includes(c)), R = Array.from({ length: ROWS - 2 }, (_, i) => i + 1).filter(r => !lins.includes(r));
      const casa = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => !!(R[r - dr - 1] && C[c - dc - 1] && m.casa[R[r - dr - 1]][C[c - dc - 1]])));
      POR[m.id + ':' + t] = { ...m, id: m.id + ':' + t, tam: t, casa, casas: casa.flat().filter(Boolean).length, e: R.indexOf(m.e) + dr + 1, s: R.indexOf(m.s) + dr + 1 };
    }
  }
  const pedra = (id, c, r) => !!POR[id] && c > 0 && r > 0 && c < COLS - 1 && r < ROWS - 1 && !POR[id].casa[r][c];
  // pedra longe de qualquer casa: não se vê muralha ali, só o vazio
  const vazio = (id, c, r) => { if (!pedra(id, c, r) || POR[id].desenho) return false; for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (POR[id].casa[y][x]) return false; return true; };
  const veda = (id, c, r) => !!POR[id] && !!POR[id].veda && POR[id].veda.includes(c + ',' + r), alto = (id, c, r) => !!POR[id] && !!POR[id].alto && POR[id].alto.includes(c + ',' + r);
  const sinal = (id, c, r) => POR[id] && POR[id].desenho && c > 0 && r > 0 && c < COLS - 1 && r < ROWS - 1 ? POR[id].desenho[r - 1][c - 1] : null;
  // o primeiro de cada dificuldade começa aberto; vencer a horda 100 abre o seguinte. O primeiro especial pede 3 tabuleiros vencidos, quaisquer.
  // Os de rota fixa nascem todos abertos (Ton, 26/12): a condição para liberar cada um fica para depois
  const vencidos = venceu => LISTA.filter(m => !m.desenho && (venceu || {})[m.id]).length;
  const aberto = (id, venceu) => !!POR[id] && (POR[id].rota ? true : POR[id].antes ? !!(venceu || {})[POR[id].antes] : !POR[id].desenho || vencidos(venceu) >= ABRE_ESPECIAL);
  // o que falta para abrir, em uma frase (a tela põe o negrito)
  const trava = (id, venceu) => POR[id].antes ? `vença o chefe da horda 100 em ${POR[POR[id].antes].nome}` : `vença o chefe da horda 100 em ${ABRE_ESPECIAL} tabuleiros quaisquer (você tem ${vencidos(venceu)})`;
  // onde a primeira partida ensina a pôr três flechas: atravessadas num trecho reto do caminho, com passagem sobrando ao lado
  const trio = (path, mapa) => {
    if (mapa && POR[mapa.forma] && POR[mapa.forma].rota) return null; // na rota fixa torre não atravessa o caminho
    const [c0, r0, c1, r1] = mapa ? mapa.area : [0, 0, COLS - 1, ROWS - 1], livre = (c, r) => c > c0 && c < c1 && r > r0 && r < r1 && !pedra(mapa && mapa.forma, c, r) && !veda(mapa && mapa.forma, c, r);
    return path.find(([c, r], i) => c >= c0 + 4 && path[i - 1] && path[i + 1] && path[i - 1][1] === r && path[i + 1][1] === r && livre(c, r - 1) && livre(c, r + 1) && [-1, 1].some(l => [-1, 0, 1].every(d => livre(c + d, r + 2 * l)))) || null;
  };
  // tamanho: 'cresce' (só o Clássico), 'p', 'm' ou 'g'. O padrão é o de sempre: o Clássico cresce e os outros abrem inteiros
  const padrao = id => id === 'classico' ? 'cresce' : 'g', tamanhos = id => id === 'classico' ? ['cresce', 'p', 'm', 'g'] : [...Object.keys(TIRA[id] || {}).reverse(), 'g'];
  // a chave do recorde: o tamanho padrão usa o nome do tabuleiro, como nos recordes antigos
  const chave = (id, tam) => tam === padrao(id) ? id : id + ':' + tam;
  // quantas casas o tabuleiro tem de ponta a ponta, medidas no desenho: [de comprido, de largo, total]. O Cresce mede o tamanho final
  const medidas = (id, tam) => {
    if (id === 'classico') { const { c, r } = TAMANHOS[tam] || TAMANHOS.g, a = COLS - 2 - 2 * c, b = ROWS - 2 - 2 * r; return [a, b, a * b]; }
    const m = POR[id + ':' + tam] || POR[id], cs = [], rs = []; m.casa.forEach((l, r) => l.forEach((x, c) => { if (x) { cs.push(c); rs.push(r); } }));
    return [Math.max(...cs) - Math.min(...cs) + 1, Math.max(...rs) - Math.min(...rs) + 1, m.casas];
  };
  // a conta usa pedaço de vida (cada bicho pequeno tira um pouquinho); na tela o que resta sobe para o inteiro: 0,3 ainda é 1 vida
  const vidas = v => Math.ceil(v - 1e-6), perdidas = v => v > 0 && v < 1 ? 'menos de 1' : String(Math.round(v));
  raiz.TABULEIROS = { MORRO, veda, alto, sinal, trava, medidas, vidas, perdidas, trio, TAMANHOS, padrao, tamanhos, chave, LISTA, GRUPOS, POR, pedra, vazio, aberto, META: 100 };
})(globalThis);
