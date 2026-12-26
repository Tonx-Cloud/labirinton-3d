// LabirinTON: narrador que acompanha a partida. Entra no lugar de FALAS.cria e tem a mesma cara: olha(S), ocupado(), calar(), liga(v), ligada.
// Toda frase já vem gravada inteira, com o número dentro. O relatório é uma fila de frases curtas, e cada número é lido na hora em que a frase começa.
// Falas em falas/n-*.mp3 (lista em LOCUTOR.lista(); mudou um texto aqui, rode gera_falas.py de novo, que fica na pasta do 2D).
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
    perdidas: { v: faixa(1, 20), t: [n => n === 1 ? 'Uma vida perdida.' : `${maiuscula(extenso(n, true))} vidas perdidas.`, n => n === 1 ? 'Nisso, foi embora uma vida.' : `Nisso, foram embora ${extenso(n, true)} vidas.`, n => n === 1 ? 'Lá se foi uma vida.' : `Lá se foram ${extenso(n, true)} vidas.`] },
    vidas: { v: faixa(1, 20), t: [n => n === 1 ? 'Resta só uma vida.' : `${maiuscula(extenso(n, true))} vidas na mão.`, n => n === 1 ? 'Ainda temos uma vida.' : `Ainda temos ${extenso(n, true)} vidas.`, n => n === 1 ? 'Sobrou uma vida só.' : `Sobraram ${extenso(n, true)} vidas.`] },
    escapou: { v: faixa(1, 20), t: [n => n === 1 ? 'Escapou! Só resta uma vida!' : `Escapou! Agora são ${extenso(n, true)} vidas!`, n => n === 1 ? 'Ai! Passou! É a última vida!' : `Ai, passou! Ficamos com ${extenso(n, true)} vidas!`, n => n === 1 ? 'Furou a defesa! Só temos uma vida!' : `Furou a defesa! Restam ${extenso(n, true)} vidas!`] },
    caixa: { v: CAIXAS, t: [n => `No caixa, uns ${extenso(n)}.`, n => `E o caixa tem cerca de ${extenso(n)}.`] },
    recorde: { v: faixa(1, 5), t: [n => n === 1 ? 'Só mais uma horda para bater o recorde!' : `Faltam ${extenso(n, true)} hordas para bater o recorde!`, n => n === 1 ? 'O recorde está a uma horda daqui!' : `O recorde está a ${extenso(n, true)} hordas daqui!`] },
  };
  // leitura do tabuleiro: o que mudou e a chance, que vem de partidas simuladas de verdade, dez ou pelo menos cinco (n = quantas em cada dez deram certo)
  Object.assign(NUM, {
    novas: { v: faixa(1, 20), t: [n => n === 1 ? 'Uma torre nova.' : `${maiuscula(extenso(n, true))} torres novas.`] },
    subiu: { v: faixa(1, 30), t: [n => n === 1 ? 'Uma evolução.' : `${maiuscula(extenso(n, true))} evoluções.`] },
    fundiu: { v: faixa(1, 20), t: [n => n === 1 ? 'Uma torre fundida.' : `${maiuscula(extenso(n, true))} torres fundidas.`] },
    maes: { v: faixa(1, 5), t: [n => n === 1 ? 'Nasceu uma torre mãe!' : `Nasceram ${extenso(n, true)} torres mães!`] },
    saiu: { v: faixa(1, 20), t: [n => n === 1 ? 'Uma torre a menos.' : `${maiuscula(extenso(n, true))} torres a menos.`] },
    chance: { v: faixa(0, 10), t: [n => n === 10 ? 'Fiz os testes: essa defesa passou em todos.' : n === 0 ? 'Fiz os testes: essa defesa não passou em nenhum.' : `Chance de passar com essa defesa: ${extenso(n * 10)} por cento.`] },
    ilesa: { v: faixa(0, 10), t: [n => n === 10 ? 'E sem perder nenhuma vida!' : n === 0 ? 'Mas sempre perdendo vida.' : `Sem perder vida: ${extenso(n * 10)} por cento.`] },
  });
  const FIXAS = {
    furou: ['Escapou bicho! Segura a defesa!', 'Ai, passou! Olha as vidas!', 'Furou a defesa!'], // com mais vidas do que há número gravado
    leitura: ['Olhando o tabuleiro:', 'Vamos ver essa defesa:', 'Deixa eu ver como ficou:', 'Conferindo as torres:'],
    mudou: ['As torres mudaram de lugar.', 'Teve torre que mudou de casa.', 'A defesa foi rearrumada.'],
    limpo: ['Nenhuma vida perdida!', 'E ninguém escapou.', 'Zero vida perdida.', 'Defesa perfeita!', 'Nem um arranhão!'],
    chefe: ['Olha o chefão entrando!', 'Chegou o chefão! Segura!', 'Fique esperto: é o chefão!', 'Lá vem o grandão!', 'Prepara, que o chefe chegou!'],
    chefecaiu: ['Caiu o chefão!', 'Derrubou o chefão! Que beleza!', 'O grandão foi para o chão!', 'Chefão derrotado! Mandou bem!'],
    recordenovo: ['É recorde! Ninguém tinha chegado tão longe!', 'Recorde novo! E segue o jogo!', 'Passou do recorde! Que partida!', 'Nunca chegou tão alto. Recorde!'],
    parado: ['Tem dinheiro parado aí. Dá para comprar torre.', 'O caixa está cheio. Bora gastar?', 'Dinheiro guardado não derruba bicho!', 'Está sobrando dinheiro. Melhora uma torre!', 'Com esse caixa dá para reforçar a defesa.'],
    passou: ['Essa passou limpa!', 'Não passou ninguém!', 'Muralha fechada!', 'Ninguém furou a defesa!', 'Segurou todo mundo!'],
    comeco: ['Bora começar!', 'Portão aberto. Vamos nessa!', 'Partiu! Segura o portão!', 'Lá vêm eles. Boa sorte!'],
    fim: ['Acabou! Foi uma bela briga.', 'Eles passaram. Mas dá para tentar de novo!', 'Fim de jogo. Na próxima vai!', 'Dessa vez eles venceram. Quer a revanche?'],
    // meio do caminho e porta de saída: saem logo depois do nome ("Tom!" + "Cuidado!"), e fazem sentido sozinhas
    meio: ['Cuidado!', 'Olho vivo!', 'Passaram do meio do mapa!', 'Abre o olho, que eles estão avançando!', 'Atenção no meio do caminho!', 'Reforça o fim do caminho!', 'Segura aí, que vem chegando!'],
    porta: ['Está quase na saída!', 'Olha a porta! Vai escapar!', 'Estão chegando na saída!', 'Agora ou nunca!'],
    chefemeio: ['O chefão já passou do meio!', 'Cuidado, o chefão está avançando!', 'Olho no chefão!', 'O grandão passou da metade!'],
    ultimo: ['Só falta um!', 'É o último! Não deixa escapar!', 'Sobrou um teimoso!'],
    ufa: ['Ufa! Foi por pouco!', 'Essa foi na trave!', 'Pegou bem na porta!', 'Que susto! Segurou!'],
    // outras versões dos avisos de quem vem (a primeira é a de falas.js)
    vchefe: ['Horda de chefão! Se prepara!', 'Desta vez tem chefão!'],
    vsub: ['Vem um subchefe junto.', 'Olho, que tem subchefe!'],
    vvoa: ['Desta vez tem bicho que voa.', 'Olha para cima: vem voador!'],
    vouro: ['O passarinho dourado vem aí!', 'Tem passarinho de ouro na área!'],
  };
  const DO_VEM = { '15-chefao': 'vchefe', '15-sub': 'vsub', '15-voador': 'vvoa', '15-dourado': 'vouro' };
  // nome e gênero de cada torre; o arquivo da primeira versão não leva número
  const TORRES = { arrow: ['Flecha', 1], gun: ['Metralha', 1], ice: ['Gelo', 0], cannon: ['Canhão', 0], sniper: ['Atirador', 0], push: ['Vento', 0], support: ['Suporte', 0], mage: ['Mago', 0] };
  const TORRE_DIZ = [n => `${n} ${n === 'Flecha' || n === 'Metralha' ? 'nova' : 'novo'} no tabuleiro!`, (n, f) => `Lá vem mais ${f ? 'uma' : 'um'} ${n}!`, (n, f) => `Olha ${f ? 'a' : 'o'} ${n} chegando na defesa!`];
  const arqTorre = (k, i) => `n-torre${i || ''}-${k}`;
  // só entram aqui os nomes já gravados; o nome digitado nunca sai do aparelho
  const NOMES = 'Jogador Jogadora Campeão Campeã Adriana Adriano Alan Alessandra Alex Alexandre Alice Aline Amanda Ana André Andréia Antônia Antônio Arthur Augusto Beatriz Benedito Bernardo Bianca Brenda Bruna Bruno Caio Camila Carla Carlos Carolina Cauã Cecília César Cíntia Clara Cláudia Cláudio Cristiano Cristina Daniel Daniela Davi Débora Diego Diogo Douglas Eduarda Eduardo Elaine Eliane Elisa Enzo Érica Everton Fábio Fabiana Felipe Fernanda Fernando Flávia Flávio Francisca Francisco Gabriel Gabriela Geraldo Giovana Guilherme Gustavo Heitor Helena Henrique Hugo Igor Isabela Isadora Ísis Jéssica João Joaquim Jorge José Joana Júlia Juliana Júlio Karina Kauã Larissa Laura Leandro Leonardo Letícia Lívia Lorena Lucas Luana Lúcia Luciana Luciano Luís Luiz Luíza Manuela Marcela Marcelo Márcia Márcio Marcos Maria Mariana Marina Mário Marta Mateus Matheus Maurício Miguel Milena Mônica Murilo Natália Nicolas Nicole Otávio Patrícia Paula Paulo Pedro Priscila Rafael Rafaela Raimundo Raquel Raul Rebeca Regina Renan Renata Renato Ricardo Roberta Roberto Rodrigo Rogério Rosa Samuel Sandra Sara Sérgio Silvia Simone Sofia Sônia Tatiana Thiago Tiago Valentina Valéria Vanessa Vera Vicente Vinícius Vítor Victor Vitória Viviane Wagner Wellington Wesley William Yasmin Yuri Tom Toninho Tony'.split(' ');
  const COMO = { ton: 'tom' }; // apelido que soa igual a um nome já gravado usa a gravação dele, sem sair do aparelho
  // vozinha de cada bicho: [fala, tom em Hz no gerador, velocidade no gerador, tom depois (1 = igual), voz]
  const BICHOS = {
    'Lebre mutante': ['Pula, pula, pula!', 40, 20, 1.45, 'F'],
    'Javali parrudo': ['Ronc! Sai da frente!', -20, 5, 0.78, 'M'],
    'Zebra relâmpago': ['Piscou, passei!', 25, 30, 1.3, 'F'],
    'Aranha de gelo': ['Frio? Eu nasci nele.', 30, 5, 1.35, 'F'],
    'Beija-flor cata-vento': ['Zuim! Nem o vento me pega!', 50, 30, 1.55, 'F'],
    'Sapo feiticeiro': ['Abracadabra, croac!', -5, 5, 0.95, 'M'],
    'Raposa gelada': ['Que friozinho gostoso!', 25, 15, 1.3, 'F'],
    'Pangolim-folha': ['Fechei as escamas!', 5, 10, 1.15, 'M'],
    'Esquilo cata-vento': ['Roda, roda, cata-vento!', 45, 30, 1.5, 'F'],
    'Louva-a-deus camuflado': ['Você não me viu.', 15, -10, 1.2, 'M'],
    'Carneiro campeão': ['Cabeçada de campeão!', -10, 20, 0.88, 'M'],
    'Naja encantada': ['Sss, dança comigo.', 10, -10, 1.12, 'F'],
    'Harpia da ventania': ['O vento é meu!', 30, 15, 1.25, 'F'],
    'Verme da areia': ['Estou aí embaixo.', -30, -15, 0.72, 'M'],
    'Gênio encantado': ['Três desejos? Nenhum!', 0, 10, 0.95, 'M'],
    'Tatuzinho de espelho': ['Olha você em mim!', 35, 15, 1.42, 'M'],
    'Dimetrodonte gelado': ['Minha vela não congela.', -15, -5, 0.84, 'M'],
    'Medusa amaldiçoada': ['Olha nos meus olhos.', 5, -10, 1.08, 'F'],
    'Crocodilo faraó': ['Nhac! Ordem do faraó!', -25, 10, 0.76, 'M'],
    'Camelo encantado': ['Atravessei um deserto por isso.', -10, -15, 0.86, 'M'],
    'Camaleão camuflado': ['Agora sou da cor do chão.', 20, -5, 1.22, 'M'],
    'Pinguim da nevasca': ['Escorregando com estilo!', 35, 25, 1.4, 'M'],
    'Peixe-espada furioso': ['En garde!', 10, 25, 1.1, 'M'],
    'Narval da neve': ['Chifrada gelada!', 15, 15, 1.18, 'M'],
    'Oni encantado': ['Vou esmagar tudo!', -35, 0, 0.7, 'M'],
    'Ermitão de cristal': ['Casa nova, casa brilhante.', 20, -5, 1.28, 'M'],
    'Mariposa da lua': ['Cadê a luz?', 35, 0, 1.4, 'F'],
    'Peixe-abissal fantasma': ['Vem ver a minha luzinha.', -15, -15, 0.8, 'M'],
    'Arraia da tempestade': ['Trovão debaixo da asa!', 5, 20, 1.05, 'F'],
    'Cavalo-marinho gelado': ['Galopando na onda fria!', 35, 20, 1.38, 'M'],
    'Mamute da nevasca': ['O chão treme comigo.', -40, -20, 0.66, 'M'],
    'Espantalho': ['Quem disse que eu fico parado?', 0, -5, 0.98, 'M'],
    'Touro de ferro': ['Cadê o pano vermelho?', -30, 15, 0.72, 'M'],
    'Robô de guerra': ['Alvo localizado.', -20, -5, 0.82, 'M'],
    'Assombração': ['Buuu! Assustou?', 20, -20, 1.25, 'F'],
    'Cometa': ['Saiam de baixo!', 10, 30, 1.12, 'M'],
    'Mapinguari parrudo': ['A mata inteira tem medo de mim.', -40, -10, 0.68, 'M'],
    'Minotauro encantado': ['De labirinto eu entendo!', -30, 0, 0.72, 'M'],
    'Salamandra do vulcão': ['Está quente, está quente!', 25, 30, 1.3, 'F'],
    'Aracne das sombras': ['Caiu na minha teia.', -5, -15, 0.92, 'F'],
    'Hidra suprema': ['Corta uma, nasce outra!', -25, -5, 0.76, 'M'],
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
    'Termófilo': ['Gelo? Que gelo?', 10, 15, 1.2, 'M'],
    'Brasa': ['Tô pegando fogo!', 35, 30, 1.3, 'F'],
    'Febrão': ['Que febre, que febre!', -25, -5, .75, 'M'],
    'Transparente': ['Não tem ninguém aqui.', 25, -10, 1.3, 'F'],
    'Sombra': ['Tô aqui... não tô mais.', -15, -15, .86, 'F'],
    'Espectro': ['Buuu! Atravessei.', -30, -5, .7, 'F'],
    'Pulga': ['Coça, coça!', 45, 35, 1.55, 'M'],
    'Cisco': ['Caí no seu olho!', 50, 30, 1.5, 'M'],
    'Grilo-rei': ['Cri, cri, majestade!', 15, -5, .9, 'M'],
    'Enfermeiro': ['Toma esse curativo!', 15, 10, 1.15, 'F'],
    'Cacho': ['Um por todos!', -15, -5, .85, 'M'],
    'Hospital': ['Tem leito para todos.', -10, -10, .76, 'F'],
    'Colônia': ['Juntinhos, juntinhos!', 35, 20, 1.4, 'F'],
    'Filamento': ['Vem cá, me abraça!', 5, -5, 1.2, 'F'],
    'Tapete': ['Pise, se puder.', -25, -10, .7, 'M'],
    'Ácido': ['Vou derreter tudo!', 20, 15, 1.2, 'M'],
    'Verme': ['Entupiu, entupiu!', 30, 0, 1.35, 'M'],
    'Ferrugem': ['Nhec, enferrujou!', -30, 0, .76, 'M'],
    'Camaleão': ['Já peguei o seu jeito.', 5, -5, 1.15, 'M'],
    'Híbrido': ['Tenho um truque novo.', -5, 10, 1.06, 'F'],
    'Mutante Zero': ['Nada me pega duas vezes.', -30, -10, .7, 'M'],
    'Vírus de elmo': ['Atchim de armadura!', 25, 15, 1.3, 'M'],
    'Bactéria de colete': ['Colete posto, pé na pista!', 30, 25, 1.3, 'F'],
    'Coronão de Aço': ['O rei de aço voltou!', -30, 0, .68, 'M'],
    'Geminada de cisto': ['Somos duas, fechadinhas.', 40, 5, 1.35, 'F'],
    'Cisto duplo': ['Abriu, virou dois!', 10, 15, 1.25, 'M'],
    'Matriarca Lacrada': ['Mamãe está lacrada.', -20, -15, .8, 'F'],
    'Faísca quente': ['Tizz! Queimou!', 50, 35, 1.45, 'F'],
    'Termófilo viscoso': ['Escorrega no quentinho.', -10, -10, .94, 'M'],
    'Curto-circuito': ['Alta tensão!', -15, 30, .82, 'M'],
    'Pulga fantasma': ['Pulei e sumi!', 35, 15, 1.45, 'F'],
    'Sombra ligeira': ['Nem me viu passar.', 0, 35, 1.1, 'F'],
    'Espectro Grilo': ['Cri, cri, do além.', -25, -5, .76, 'M'],
    'Enfermeiro blindado': ['Plantão de capacete.', -15, 0, .88, 'M'],
    'Colônia firme': ['Ninguém solta ninguém!', 0, 10, 1.08, 'F'],
    'Hospital de Campanha': ['Cura para a tropa inteira!', -15, -5, .74, 'F'],
    'Ácido mutante': ['Aprendi a corroer.', -5, -10, .96, 'M'],
    'Camaleão azedo': ['Hoje acordei azedo.', 15, -15, 1.05, 'M'],
    'Ferrugem Zero': ['A sua torre vai ranger.', -30, -20, .63, 'M'],
    'Cisto elétrico': ['Choque no casulo!', 45, 25, 1.35, 'M'],
    'Pulga de ferro': ['Pulo pesado!', -20, 10, .9, 'M'],
    'Surto': ['Mudei de ideia!', 30, 30, 1.2, 'M'],
    'Herdeiro': ['Herdei a confusão.', 20, 0, 1.18, 'M'],
    'Guarda real': ['Caminho para o chefe!', -10, 5, .8, 'M'],
    'Paciente Zero': ['Tudo começou comigo.', -30, -25, .62, 'M'],
    'Saúva': ['Em fila, companheiras!', 30, 15, 1.35, 'F'],
    'Besouro-couraça': ['Toc, toc, é aço!', -20, 0, .84, 'M'],
    'Louva-a-deus': ['Silêncio... e golpe!', 0, -20, .9, 'F'],
    'Gafanhoto': ['Hop! Passei por cima.', 35, 20, 1.3, 'M'],
    'Vespa': ['Zzz, vou picar!', 50, 35, 1.6, 'F'],
    'Aracne, a tecelã': ['Caiu na minha teia.', -20, -15, .84, 'F'],
    'Raptor': ['Caçada em bando!', 20, 30, 1.15, 'M'],
    'Tricerátopo': ['Três chifres a caminho!', -25, 5, .78, 'M'],
    'Tiranossauro': ['Tremam com o meu rugido!', -30, -15, .6, 'M'],
    'Anquilossauro': ['Cauda de porrete!', -20, -10, .73, 'M'],
    'Dino-ovo': ['Choquei em dobro!', 40, 15, 1.5, 'M'],
    'Quetzalcóatl': ['Voo, rastejo e volto.', 10, -10, .92, 'F'],
    'Piranha': ['Nhac, nhac, nhac!', 45, 25, 1.4, 'F'],
    'Caranguejo': ['De ladinho eu vou.', 0, 0, 1.22, 'M'],
    'Tubarão-martelo': ['Hora da martelada!', -20, 0, .72, 'M'],
    'Água-viva': ['Encostou, levou choque.', 25, -10, 1.25, 'F'],
    'Moreia': ['Vou por baixo.', -15, -20, .9, 'F'],
    'Kraken': ['Do fundo do mar eu venho!', -30, -20, .58, 'M'],
    'Saci': ['Cadê o meu gorro?', 30, 25, 1.28, 'M'],
    'Curupira': ['Meus pés vão te enganar.', 25, 10, 1.2, 'M'],
    'Mapinguari': ['Couro grosso!', -28, -5, .68, 'M'],
    'Mula sem cabeça': ['Fogo, galope e poeira!', 10, 30, .95, 'F'],
    'Lobisomem': ['É lua cheia!', -10, 0, .82, 'M'],
    'Boitatá': ['Cobra de fogo passando!', -15, -5, .76, 'F'],
    'Múmia': ['Só mais um cochilo.', -20, -25, .83, 'M'],
    'Escaravelho': ['Rolando pelo deserto.', 15, 5, 1.3, 'M'],
    'Esfinge': ['Decifre, se puder.', -15, -20, .7, 'F'],
    'Escorpião': ['Cuidado com o ferrão.', -5, -5, .9, 'M'],
    'Gato sagrado': ['Miau. Pode me adorar.', 40, -5, 1.3, 'F'],
    'Anúbis': ['Levantem, caídos!', -30, -5, .72, 'M'],
    'Lobo da neve': ['A matilha chegou.', -5, 10, .92, 'M'],
    'Guerreiro congelado': ['Frio não me assusta.', -20, -5, .86, 'M'],
    'Iéti': ['Que abraço gelado!', -25, 10, .76, 'M'],
    'Gigante de gelo': ['Passos de geleira.', -30, -30, .64, 'M'],
    'Corvo': ['Croá! Sumi!', 20, 15, 1.12, 'M'],
    'Fenrir': ['Quanto mais apanho, mais corro.', -25, 10, .74, 'M'],
    'Sátiro': ['Dancem com a minha flauta!', 25, 10, 1.18, 'M'],
    'Harpia': ['Por cima do muro!', 45, 20, 1.25, 'F'],
    'Medusa': ['Olhe bem para mim.', -5, -20, .93, 'F'],
    'Ciclope': ['Um olho só me basta.', -25, -15, .76, 'M'],
    'Esqueleto-soldado': ['Clac, clac, escudo!', 30, 15, 1.08, 'M'],
    'Minotauro': ['Parede? Atravesso!', -28, 10, .72, 'M'],
    'Kappa': ['Água na cuca!', 35, 0, 1.35, 'M'],
    'Raposa kitsune': ['Qual de mim é a certa?', 30, 10, 1.22, 'F'],
    'Oni, o ogro': ['Chega de remédio!', -30, -5, .65, 'M'],
    'Tanuki': ['Adivinha quem eu sou?', 10, 5, 1.26, 'M'],
    'Lanterna-fantasma': ['Acendi, apaguei.', 20, -20, 1.12, 'F'],
    'Yamata no Orochi': ['Oito cabeças famintas!', -30, 5, .64, 'F'],
    'Morcego-vampiro': ['Só um golinho...', 15, -15, 1.4, 'M'],
    'Abóbora': ['Vou estourar!', -5, 20, 1.3, 'F'],
    'Colosso Remendado': ['Remendado, mas de pé.', -28, 0, .66, 'M'],
    'Zumbi': ['Miolos, miolos!', -25, -10, .82, 'M'],
    'Armadura vazia': ['Oco e barulhento.', -10, -15, .72, 'F'],
    'Cérbero': ['Três cabeças!', -20, 25, .72, 'M'],
    'Disco voador': ['Leve-me ao seu líder.', 50, -5, 1.2, 'M'],
    'Robô': ['Bip bop. Avançar.', 0, 5, 1.0, 'M'],
    'Titã de Ferro': ['Três camadas de ferro!', -30, -15, .57, 'M'],
    'Meteoro vivo': ['Sai de baixo!', 10, 35, 1.0, 'M'],
    'Sombra do vazio': ['Eu venho do nada.', -30, -25, .68, 'F'],
    'Tifão, o pai dos monstros': ['Filhos, comigo!', -30, -10, .58, 'M'],
    'Pulgão': ['Só uma folhinha.', 50, 10, 1.55, 'F'],
    'Agoureiro': ['Mau sinal, mau sinal...', -20, -10, .9, 'F'],
    'Dino-rato': ['Miudinho e faminto!', 40, 30, 1.45, 'M'],
    'Isópode': ['Enrola e desenrola.', 20, 10, 1.45, 'M'],
    'Fogo-fátuo': ['Me segue no escuro.', 35, -15, 1.38, 'F'],
    'Praga de gafanhotos': ['Cadê a plantação?', 45, 30, 1.35, 'M'],
    'Caco de gelo': ['Tlim! Bem afiado!', 50, 15, 1.5, 'F'],
    'Serpentinha': ['Sss, passando.', 25, -10, 1.42, 'F'],
    'Espírito errante': ['Onde fica a saída?', 15, -20, 1.33, 'F'],
    'Aranhinha': ['Oito patinhas!', 50, 20, 1.42, 'F'],
    'Nanorrobô': ['Pequeno e programado.', 30, 5, 1.55, 'M'],
    'Barão Mola': ['Bóing! Lá vai o barão!', -15, 5, .86, 'M'],
    'Rainha Zum-Zum': ['Zum, zum, a rainha chegou!', 20, 0, 1.12, 'F'],
    'Formiga': ['Marchando, marchando!', 35, 25, 1.5, 'M'],
    'Purificador': ['Vou limpar os seus bônus.', 0, -10, .88, 'F'],
    'Ressuscitador': ['Acordem todos!', -30, -5, .74, 'M'],
    'Passarinho dourado': ['Piu! Eu sou de ouro!', 50, 20, 1.6, 'F'],
    'Voador': ['Entrega pelo alto!', 30, 15, 1.22, 'M'],
  };
  // que voz um bicho do jogo usa: o passarinho dourado e o voador com reforço levam o nome de um bicho do lote, e o subchefe fala como o chefe dele
  const quemFala = z => z.bonus ? 'Passarinho dourado' : z.voa && z.premio ? 'Voador' : String(z.nome).replace(/^Sub /, '');
  function faixa(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
  function maiuscula(s) { return s[0].toUpperCase() + s.slice(1); }
  const chave = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // tudo o que precisa ser gravado
  function lista() {
    const l = [];
    for (const [k, { v, t }] of Object.entries(NUM)) for (const n of v) t.forEach((f, i) => l.push({ arquivo: `n-${k}${i}-${n}`, texto: f(n) }));
    for (const [k, t] of Object.entries(FIXAS)) t.forEach((texto, i) => l.push({ arquivo: `n-${k}${i}`, texto }));
    for (const [k, [nome, fem]] of Object.entries(TORRES)) TORRE_DIZ.forEach((f, i) => l.push({ arquivo: arqTorre(k, i), texto: f(nome, fem) }));
    for (const n of NOMES) l.push({ arquivo: `n-nome-${chave(n)}`, texto: n + '!' });
    for (const [nome, [texto, tom, vel, depois, voz]] of Object.entries(BICHOS)) l.push({ arquivo: 'n-voz-' + chave(nome), texto, tom, vel, depois, voz });
    return l;
  }

  // ---------- quando falar ----------
  // por velocidade do jogo: silêncio mínimo entre falas (s), segundos e hordas entre relatórios, frases por relatório, pausa entre frases (s), bichos com vozinha por horda
  // (chefe e subchefe falam em qualquer velocidade e não entram nessa conta)
  const RITMO = [
    { ate: 1, silencio: 9, segundos: 55, hordas: 2, frases: 5, pausa: .16, bichos: Infinity },
    { ate: 2, silencio: 11, segundos: 60, hordas: 3, frases: 4, pausa: .13, bichos: Infinity },
    { ate: 4, silencio: 12, segundos: 50, hordas: 4, frases: 3, pausa: .1, bichos: 2 },
    { ate: Infinity, silencio: 12, segundos: 40, hordas: 5, frases: 2, pausa: .07, bichos: 0 },
  ];
  const ritmo = v => RITMO.find(r => v <= r.ate);
  // prioridade e validade (s): passou da validade, a fala é jogada fora em vez de sair atrasada. De 70 para cima não espera o silêncio mínimo
  const TIPOS = { fim: [100, 6], escapou: [95, 3], perto: [90, 1.5], chefemeio: [89, 3], meio: [88, 2.5], ultimo: [87, 4], chefe: [85, 12], sub: [84, 12], ouro: [83, 12], recordenovo: [80, 8], ufa: [75, 3], resumo: [72, 8], comeco: [60, 30], relatorio: [50, 40], leitura: [48, 25], novato: [45, 12], parado: [40, 15], torre: [30, 8], vem: [25, 10], voz: [10, 10] };
  // alertas: quanto do caminho o bicho já andou (0 a 1)
  const MEIO = .5, PORTA = .8, QUASE = .88;
  // segundos de relógio entre um aviso e o próximo do mesmo tipo (em "muitas" caem pela metade). CAMPO: quanto um tipo de bicho fica no mapa até falar de novo
  const MEIO_CADA = 30, PORTA_CADA = 20, UFA_CADA = 45, NOME_CADA = 20, CAMPO = 20, REPRISE_CADA = 16;
  // a vozinha não espera o silêncio do narrador: entra com a boca livre, este tanto de segundos depois da fala anterior
  const URGENTE = 70, RESPIRO = .4;
  // quanto ele fala, à escolha de quem joga (labirinton-conversa). so: só estes tipos; vezes: divide o silêncio e o tempo entre relatórios; mais: frases e vozinhas a mais
  const CONVERSA = { poucas: { nome: 'poucas', so: ['comeco', 'chefe', 'sub', 'escapou', 'fim'], vezes: 1, mais: 0 }, normal: { nome: 'normal', vezes: 1, mais: 0 }, muitas: { nome: 'muitas', vezes: 2, mais: 1 } };

  // opcoes: base, volume(), outraFalando(), aoMudar(falando) como em FALAS.cria; conversa: ajuste do programa, multiplica a escolha de quem joga
  function cria(o) {
    const F = raiz.FALAS, agora = () => performance.now() / 1000;
    let quanto = 'normal', vezes = 1; const poeQuanto = k => { quanto = CONVERSA[k] ? k : 'normal'; vezes = (o.conversa || 1) * CONVERSA[quanto].vezes; }, cabe = tipo => !CONVERSA[quanto].so || CONVERSA[quanto].so.includes(tipo);
    try { poeQuanto(localStorage.getItem('labirinton-conversa')); } catch (e) { poeQuanto('normal'); }
    let ligada = true, ctx = null, ganho = null, fala = null, fonte = null, livre = 0, livreBicho = 0, corte = false, ultimaVersao = {}, h = null, ultimoDono = 0;
    const ditas = new Map(), sons = new Map(), fila = new Map(), registro = [];
    try { ligada = localStorage.getItem('labirinton-falas') !== '0'; } catch (e) {}
    const abre = () => { if (!ctx) { ctx = new (raiz.AudioContext || raiz.webkitAudioContext)({ latencyHint: 'interactive' }); ganho = ctx.createGain(); ganho.connect(ctx.destination); FIXO.forEach(carrega); } if (ctx.state === 'suspended') ctx.resume(); };
    const FIXO = [...['chefe', 'chefecaiu', 'recordenovo', 'limpo', 'passou', 'comeco', 'fim', 'parado', 'meio', 'porta', 'chefemeio', 'ultimo', 'ufa', 'furou'].flatMap(k => FIXAS[k].map((_, i) => `n-${k}${i}`)), ...Object.keys(F.AVISOS).filter(k => /^perto/.test(k)).map(k => '15-' + k)];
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
    const um = (k, arquivos) => { const a = arquivos[versao(k, arquivos.length)]; return () => a; };
    const doVem = a => { const k = DO_VEM[a]; return k ? um(k, [a, ...FIXAS[k].map((_, i) => `n-${k}${i}`)]) : () => a; };
    const num = (k, valor) => { const i = versao(k, NUM[k].t.length); return S => { const n = valor(S); return n !== null && NUM[k].v.includes(n) ? `n-${k}${i}-${n}` : null; }; };

    const pede = (tipo, pedacos, extra = {}) => { if (!cabe(tipo)) return; const [pri, vale] = TIPOS[tipo]; fila.set(extra.chave || tipo, { tipo, pri, ate: agora() + vale, nasceu: performance.now(), pedacos, ...extra }); };
    const seguidas = S => S.wave - h.autoDe;                       // hordas vencidas desde que o automático ligou
    const vidas = S => Math.max(0, Math.ceil(S.lives));
    function nome() { // lido na hora de falar: a pessoa pode ter acabado de digitar
      let n = ''; try { n = (localStorage.getItem('labirinton-nome') || '').trim(); } catch (e) {}
      if (!n) return null; const tem = NOMES.map(chave), k = [chave(n), chave(n.split(/\s+/)[0])].map(x => COMO[x] || x).find(x => tem.includes(x)); // nome composto: vale o primeiro
      return k ? 'n-nome-' + k : null;
    }
    // o nome volta de tempos em tempos: nunca duas vezes em menos de 40 s
    const chama = () => agora() - h.nomeEm < 40 ? null : nome(); // só pergunta: quem marca a hora é toca(), porque o escolhe() consulta a frase várias vezes antes de ela sair
    const grita = () => agora() - h.nomeEm < NOME_CADA / vezes ? null : nome(); // no aperto o nome pode voltar antes
    function relatorio(S, r) {
      const p = [], automatico = S.auto || S.humano === false, n = chama;
      if (automatico && seguidas(S) >= 2) { const houve = num('perdidas', () => h.perdidas), limpo = fixa('limpo'); p.push(num('auto', seguidas), s => h.perdidas ? houve(s) : cabe('resumo') ? null : limpo(s)); } // decide na hora de falar: pode escapar bicho no meio do relatório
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
        const nomeArq = fala.pedacos.shift()(S);
        if (CONVERSA[quanto].mais && fala.tipo !== 'resumo' && /^(n-(vidas|limpo|passou)|15-(vidas|ressur|boosters))/.test(nomeArq || '') && agora() - (ditas.get(nomeArq) ?? -1e9) < 120) continue; // falando mais, não repete a mesma notícia em seguida
        const s = nomeArq && carrega(nomeArq); if (!s || !s.pronto) continue; // número mudou e a frase nova ainda não chegou: pula, não fala o velho
        const f = fonte = ctx.createBufferSource(), v = Math.max(0, Math.min(1, o.volume())); f.buffer = s.buf; f.connect(ganho); ganho.gain.value = v * (fala.baixo ? .75 : 1);
        if (/^n-nome-/.test(nomeArq)) h.nomeEm = agora();
        const t = ctx.currentTime + (fala.comecou ? ritmo(S.speed || 1).pausa : 0); f.start(t, s.de, s.dur);
        if (!fala.comecou) { fala.comecou = true; if (!fala.baixo) o.aoMudar && o.aoMudar(true); }
        ditas.set(nomeArq, agora()); registro.push({ t: performance.now(), tipo: fala.tipo, arquivo: nomeArq, espera: Math.round(performance.now() - fala.nasceu), saida: Math.round(((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1000), dur: +s.dur.toFixed(2), wave: S.wave, vel: S.speed, vidas: S.lives, dinheiro: S.money }); if (registro.length > 400) registro.shift();
        f.onended = () => { if (fonte === f) { fonte = null; toca(ultimoS); } }; return;
      }
      if (fala) { if (corte && fala.tipo === 'relatorio' && fala.pedacos.length) pede('relatorio', fala.pedacos); const b = fala.baixo; if (fala.comecou) livreBicho = agora() + RESPIRO; livre = b || fala.curta ? Math.max(livre, agora() + RESPIRO) : agora() + (!fala.comecou && CONVERSA[quanto].mais ? 1.2 : ritmo((ultimoS || S).speed || 1).silencio / vezes); fala = null; corte = false; if (!b) o.aoMudar && o.aoMudar(false); }
    }
    let ultimoS = null;

    function calar() { fila.clear(); corte = false; const f = fonte; fonte = null; if (f) { f.onended = null; f.stop(); } if (fala) { fala = null; o.aoMudar && o.aoMudar(false); } }

    function percebe(S) {
      const v = vidas(S), r = ritmo(S.speed || 1), automatico = S.auto || S.humano === false, correndo = S.phase === 'running', t = agora();
      if (!h || S.wave < h.wave || S.wave > h.wave + 1 || S.time < h.tempo - 1) { fila.clear(); livre = 0; h = { tempo: S.time, nomeEm: -1e9, wave: S.wave, vidas: v, cru: S.lives, perdeu: 0, over: S.over, autoDe: S.wave, automatico, perdidas: 0, relatouHorda: S.wave, relatouEm: t, vistos: new Set(), bichos: 0, chefe: false, relogio: t, meio: false, meioEm: 0, meioDito: -1e9, porta: false, portaEm: 0, chefeMeio: false, ultimo: false, maior: 0, ufaEm: 0, naPorta: [], abates: 0, vazados: 0, resto: 0, campo: new Map(), reprisou: new Map(), repetiuEm: t, torres: new Set(S.towers.map(x => x.id)), dinheiro: S.money, semGastar: 0, paradoEm: -1e9, recorde: S.recorde, bateu: S.recorde > (S.recorde_antigo || 0) && S.wave > S.recorde, lote: null, explicados: new Set(), explicouNa: 0, relatos: 0, saudou: false, temas: 0 }; return; }
      h.tempo = S.time;
      // saúda quando dá para ouvir: com o som ligado e sem tela por cima. Antes saía no primeiro toque e se perdia atrás da tela de título
      if (!h.saudou && ctx && ctx.state === 'running' && ligada && o.volume() > 0 && !tapado()) { h.saudou = true; pede('comeco', [chama, fixa('comeco'), num('horda', s => s.wave)]); }
      if (automatico !== h.automatico) { h.automatico = automatico; h.autoDe = S.wave; h.perdidas = 0; h.relatouHorda = S.wave; h.relatouEm = t; }
      if (S.over && !h.over) { fila.clear(); corte = !!fala; pede('fim', [fixa('fim')]); } h.over = S.over; if (S.over) return;
      if (v < h.vidas) { h.perdidas += h.vidas - v; h.vazou = true; } h.vidas = v;
      if (S.lives < h.cru - .001) h.perdeu += h.cru - S.lives; h.cru = S.lives; // a Vitamina e o Mago devolvem vida no meio da horda: conta o que saiu, não a diferença do fim
      if (h.vazou && t > (h.escapouEm || 0)) { h.vazou = false; h.escapouEm = t + 7; pede('escapou', [vidas(S) > 20 ? fixa('furou') : num('escapou', vidas)]); }
      // ufa: um bicho que estava na porta sumiu porque morreu (não vazou nem voltou para a fila pelo Reorganizar)
      const mortos = (S.stats || {}).kills || 0, vazados = (S.stats || {}).leaked || 0;
      if (h.naPorta.length && mortos > h.abates && vazados === h.vazados && !(S.queue_restante > h.resto) && t > h.ufaEm && h.naPorta.some(id => !S.zombies.some(z => z.id === id))) { h.ufaEm = t + UFA_CADA / vezes; pede('ufa', [fixa('ufa')]); }
      h.abates = mortos; h.vazados = vazados; h.resto = S.queue_restante;
      if (S.wave !== h.wave) { // virou a horda
        const limpa = !h.perdeu, foram = Math.round(h.perdeu); h.wave = S.wave; h.perdeu = 0; h.vistos.clear(); h.bichos = 0; h.meio = h.porta = h.chefeMeio = h.ultimo = false; h.maior = 0;
        h.semGastar = S.money >= h.dinheiro ? h.semGastar + 1 : 0; h.dinheiro = S.money;
        // resumo da horda que acabou. Em 4x ou mais ele espera o silêncio, senão falaria sem parar
        pede('resumo', limpa ? h.chefe ? [chama, fixa('chefecaiu'), fixa('limpo')] : [fixa(versao('limpa', 2) ? 'passou' : 'limpo')] : [...(foram ? [num('perdidas', () => foram)] : []), num('vidas', vidas)], (S.speed || 1) > 2 ? { pri: 55 } : {}); h.chefe = false;
        if (!h.bateu && S.recorde > h.recorde && h.recorde >= 5) { h.bateu = true; pede('recordenovo', [chama, fixa('recordenovo')]); } h.recorde = S.recorde;
      }
      // quem já passou do meio e quem está na porta (o dourado não conta: não tira vida)
      const vivos = correndo ? S.zombies.filter(z => !z.bonus).map(z => [z, F.andou(z, S)]) : [], lider = Math.max(0, ...vivos.map(x => x[1]));
      h.naPorta = vivos.filter(x => x[1] >= QUASE).map(x => x[0].id); h.maior = Math.max(h.maior, vivos.length);
      if (!h.chefeMeio && vivos.some(([z, a]) => z.kind === 'chefe' && a >= MEIO)) { h.chefeMeio = h.meio = true; h.meioDito = t; h.meioEm = t + MEIO_CADA / vezes; pede('chefemeio', [grita, fixa('chefemeio')]); }
      if (lider >= MEIO && !h.meio && t > h.meioEm) { h.meio = true; h.meioDito = t; h.meioEm = t + MEIO_CADA / vezes; pede('meio', [grita, um('meio', ['15-perto2', ...FIXAS.meio.map((_, i) => `n-meio${i}`)])]); }
      if (lider >= PORTA && !h.porta && t > h.portaEm && t - h.meioDito > 4) { h.porta = true; h.portaEm = t + PORTA_CADA / vezes; pede('perto', [grita, um('porta', ['15-perto1', '15-perto3', '15-perto4', ...FIXAS.porta.map((_, i) => `n-porta${i}`)])]); }
      if (!h.ultimo && S.queue_restante === 0 && vivos.length === 1 && h.maior >= 5 && lider >= MEIO) { h.ultimo = true; pede('ultimo', [fixa('ultimo')]); }
      // bicho que não sai do mapa fala de novo: conta o tempo de jogo andando de cada tipo e dá a vez a quem está há mais tempo sem repetir
      const passo = correndo && S.speed !== 0 ? Math.min(1, t - h.relogio) : 0, emCampo = new Set(S.zombies.map(quemFala).filter(q => BICHOS[q])); h.relogio = t;
      for (const q of h.campo.keys()) if (!emCampo.has(q)) h.campo.delete(q);
      for (const q of emCampo) h.campo.set(q, (h.campo.get(q) || 0) + passo);
      if (r.bichos + CONVERSA[quanto].mais > 0 && t - h.repetiuEm >= REPRISE_CADA / vezes) {
        let vez = null; for (const [q, s] of h.campo) if (s >= CAMPO && (!vez || (h.reprisou.get(q) || 0) < (h.reprisou.get(vez) || 0))) vez = q;
        if (vez) { h.campo.set(vez, 0); h.reprisou.set(vez, t); h.repetiuEm = t; pede('voz', [() => 'n-voz-' + chave(vez)], { chave: 'voz:' + vez, baixo: true }); }
      }
      // bichos entrando: chefão com aviso e a voz dele, subchefe com a voz, os outros com a vozinha na primeira vez que aparecem na horda
      if (correndo) for (const z of S.zombies) {
        const quem = quemFala(z), visto = z.bonus || z.voa && z.premio ? quem : z.nome; if (h.vistos.has(visto)) continue; h.vistos.add(visto); h.campo.set(quem, 0);
        const voz = BICHOS[quem] ? [() => 'n-voz-' + chave(quem)] : [];
        if (z.kind === 'chefe') { h.chefe = true; pede('chefe', [fixa('chefe'), ...voz], { chave: 'chefe:' + visto }); }
        else if (!voz.length) continue;
        else if (z.kind === 'sub') pede('sub', voz, { chave: 'sub:' + visto, curta: true });
        else if (z.bonus) pede('ouro', voz, { chave: 'ouro', curta: true }); // o passarinho fala em qualquer velocidade: é raro e vale prêmio
        else if (h.bichos < r.bichos + CONVERSA[quanto].mais) { h.bichos++; pede('voz', voz, { chave: 'voz:' + visto, baixo: true }); }
      }
      const novas = S.towers.filter(x => !h.torres.has(x.id)); if (novas.length) { novas.forEach(x => h.torres.add(x.id)); if (S.humano === false && t > ultimoDono) { ultimoDono = t + 45; const tipo = novas[0].type; if (TORRES[tipo]) pede('torre', [um('torre-' + tipo, TORRE_DIZ.map((_, i) => arqTorre(tipo, i)))]); } }
      // dinheiro parado: três hordas sem gastar e dá para pagar a torre mais cara já liberada
      const T = raiz.TOWERS, cara = T ? Math.max(...Object.entries(T).filter(([k, x]) => S.tower_defs ? S.tower_defs[k].liberada : x.unlock <= S.wave).map(([, x]) => x.cost)) : Infinity;
      if (S.humano !== false && h.semGastar >= 3 && S.money >= cara && t - h.paradoEm > 150) { h.paradoEm = t; pede('parado', [fixa('parado'), num('caixa', s => perto(s.money))]); }
      // quem vem: no automático só quando muda a família de bichos; na mão, a cada intervalo (no máximo a cada 45 s)
      const p = S.proxima; if (p && !correndo && !automatico && t - (h.vemEm || -1e9) > 45 / vezes) { h.vemEm = t; const tema = ['vem', 'tela'][h.temas++ % 2]; pede('vem', F.pedacos(tema, S, null).slice(0, r.frases).map(x => x[0] === '15-abre' ? num('vem', s => s.wave) : doVem(x[0]))); }
      if (p && p.lote !== h.lote) { h.lote = p.lote; h.explicados = new Set(); h.explicouNa = 0; }
      if (automatico && r.frases > 2 && p && h.explicouNa !== S.wave) { h.explicouNa = S.wave; const b = (p.bichos || []).find(b => b.qtd !== 0 && (b.i !== 2 || p.chefao) && !h.explicados.has(b.nome)); if (b) { h.explicados.add(b.nome); const l = F.pedacos('vem', { ...S, humano: false, proxima: { bichos: [b] } }, null); pede('novato', [num('horda', s => s.wave), ...l.map(x => () => x[0])]); } else if (r.frases > 3) pede('novato', [num('horda', s => s.wave)]); }
      if (S.wave - h.relatouHorda >= Math.ceil(r.hordas / vezes) && t - h.relatouEm > r.segundos / vezes) { h.relatouHorda = S.wave; h.relatouEm = t; pede('relatorio', relatorio(S, r)); }
    }

    // ---------- leitura do tabuleiro: só fala quando algo mudou, com a defesa quieta, e a chance vem da simulação (o.preve) ----------
    const QUIETO = 4, retrato = S => new Map(S.towers.map(x => [x.id, { lvl: x.lvl + (x.grau || 0), mae: !!x.mae, fundidas: x.fundidas || 0, onde: x.c + ',' + x.r }]));
    const assina = S => S.towers.map(x => [x.id, x.lvl, x.grau, x.mae, x.c, x.r, x.cam, x.spec]).join(';');
    let leu = null; // { linha: última horda vista, dito: tabuleiro da última leitura, ass, desde, em, conta }
    function mudancas(de, para) {
      let novas = 0, subiu = 0, fundiu = 0, maes = 0, mudou = 0, saiu = 0; for (const k of de.keys()) if (!para.has(k)) saiu++;
      for (const [k, x] of para) { const a = de.get(k); if (!a) { novas++; continue; } fundiu += Math.max(0, x.fundidas - a.fundidas); if (x.mae && !a.mae) maes++; else subiu += Math.max(0, x.lvl - a.lvl); if (x.onde !== a.onde) mudou++; }
      return [['maes', maes], ['novas', novas], ['fundiu', fundiu], ['subiu', subiu], ...(fundiu || maes ? [] : [['saiu', saiu]]), ['mudou', mudou]].filter(([, n]) => n);
    }
    function le(S) {
      const t = agora(); if (leu && t - leu.olhou < .5) return;
      if (!leu || S.wave < leu.horda || S.wave > leu.horda + 1) { leu = { horda: S.wave, dito: retrato(S), ass: assina(S), desde: t, em: t, olhou: t, conta: 0, fora: false }; return; }
      leu.olhou = t; leu.horda = S.wave; const ass = assina(S); if (ass !== leu.ass) { leu.ass = ass; leu.desde = t; leu.fora = true; leu.conta++; fila.delete('leitura'); return; }
      const r = ritmo(S.speed || 1), corre = S.phase === 'running';
      if (!leu.fora || S.over || (S.speed || 1) > 4 || t - leu.desde < QUIETO || t - leu.em < (corre ? r.segundos : 25) / vezes || !cabe('leitura') || !ligada || !(o.volume() > 0) || !ctx || document.hidden || tapado()) return;
      const lista = mudancas(leu.dito, retrato(S)), wave = S.wave, conta = ++leu.conta, eu = leu; leu.em = t; leu.fora = false; leu.dito = retrato(S); if (!lista.length) return;
      // a chance só vale para esta defesa e esta horda: mudou uma das duas, a frase é pulada
      const vale = s => leu === eu && eu.conta === conta && s.wave === wave, diz = res => {
        if (!vale(ultimoS || S)) return; const certas = res && res.length >= 5 ? res.slice(0, res.length >= 10 ? 10 : 5) : null, em10 = f => certas && certas.filter(f).length * 10 / certas.length, passou = em10(x => x.venceu), ilesa = em10(x => x.venceu && !x.perdeu);
        const p = [fixa('leitura'), ...lista.slice(0, Math.max(1, r.frases - 2)).map(([k, n]) => k === 'mudou' ? fixa('mudou') : num(k, () => n))];
        if (certas) { p.push(num('chance', s => vale(s) ? passou : null)); if (passou >= 5) p.push(num('ilesa', s => vale(s) ? ilesa : null)); } pede('leitura', p);
      };
      if (o.preve) Promise.resolve().then(() => o.preve()).then(diz, () => diz(null)); else diz(null);
    }

    function escolhe(S) {
      const t = agora(); let melhor = null, bicho = null; // as vozinhas fazem fila à parte, na ordem em que os bichos chegaram
      for (const [k, f] of fila) { if (t > f.ate) { fila.delete(k); continue; } if (f.tipo === 'voz') bicho = bicho || [k, f]; else if (!melhor || f.pri > melhor[1].pri) melhor = [k, f]; }
      const carregados = f => f.pedacos.map(p => p(S)).filter(a => typeof a === 'string').map(carrega); // adianta o carregamento enquanto espera a vez
      const partes = melhor ? carregados(melhor[1]) : [], dele = bicho ? carregados(bicho[1]) : [];
      const diz = ([k, f]) => { fila.delete(k); fala = f; corte = false; toca(S); };
      if (fala) {
        if (!melhor || melhor[1].pri < URGENTE || melhor[1].pri <= fala.pri || fala.tipo === 'chefe') return; // o anúncio do chefão vai até o fim, com a voz dele
        if (!fala.baixo && melhor[1].tipo === 'sub' && melhor[1].ate - t > 6) return; // o subchefe espera o narrador acabar; só corta quando está para perder a vez
        if (!fala.baixo || !fonte) { corte = true; return; } // termina a frase que está na boca e larga o resto
        fonte.onended = null; fonte.stop(); fonte = null; fala = null; // a vozinha se cala na hora para o aviso urgente
      }
      if (melhor && pode(S, melhor[1], partes, t)) return diz(melhor);
      const naVez = melhor && livre > t && livre - t < 1.5 && melhor[1].ate >= livre; // o narrador está para falar: a vozinha espera a vez dele
      if (bicho && !naVez && t >= livreBicho && S.speed !== 0 && dele.every(s => s && (s.pronto || s.falhou))) diz(bicho);
    }
    function pode(S, f, partes, t) {
      const cansou = f.tipo === 'relatorio' && performance.now() - f.nasceu > 8000; // relatório que já esperou muito não perde a vez para outra leva de avisos
      if (f.pri < URGENTE && (t < (cansou ? livre - ritmo(S.speed || 1).silencio / vezes + 2 : livre) || S.speed === 0)) return false;
      if ((f.tipo === 'relatorio' || f.tipo === 'leitura') && S.phase === 'running' && S.zombies.some(z => F.andou(z, S) > .75)) return false; // não conversa na hora do aperto
      return !(partes.some(s => s && !s.pronto && !s.falhou) && (f.pri < URGENTE || !partes[0].pronto)); // o urgente só espera a primeira frase
    }

    const tapado = () => !!document.querySelector('#abre,#abertura,#comeco'); // tela de título ou de nova partida por cima do jogo
    function olha(S) {
      if (!S || !S.proxima) return; ultimoS = S; percebe(S); le(S);
      // deixa na mão a frase de vida perdida, que não pode esperar rede
      if (ctx) { const quem = nome(); if (typeof quem === 'string') carrega(quem); const v = vidas(S); for (let k = Math.max(1, v - 5); k < v; k++) for (let i = 0; i < NUM.escapou.t.length; i++) if (NUM.escapou.v.includes(k)) carrega(`n-escapou${i}-${k}`); if (S.phase !== 'running' || S.auto) { const p = S.proxima; [...(p.bichos || []).map(b => b.nome), ...(p.dourado ? ['Passarinho dourado'] : []), ...(p.voador ? ['Voador'] : []), ...(p.chefe_especie === 'rainha' ? ['Vespa', 'Formiga'] : [])].forEach(n => BICHOS[n] && carrega('n-voz-' + chave(n))); } }
      if (!ligada || !(o.volume() > 0) || !ctx || ctx.state !== 'running' || tapado() || (o.outraFalando && o.outraFalando())) return;
      escolhe(S);
    }
    const api = { olha, calar, registro, ocupado: () => !!fala && !fala.baixo, get quanto() { return quanto; },
      // vale na hora: o que não cabe no nível novo sai da fila, e a conversa em andamento acaba na frase que já está na boca
      conversa(k) { poeQuanto(k); try { localStorage.setItem('labirinton-conversa', quanto); } catch (e) {} for (const [k, f] of [...fila]) if (!cabe(f.tipo)) fila.delete(k); if (fala && !cabe(fala.tipo)) fala.pedacos.length = 0; livre = Math.min(livre, agora() + ritmo((ultimoS || {}).speed || 1).silencio / vezes); },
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
  const N = { cria, campoNome, NOMES, lista, extenso, perto, quemFala, BICHOS, NUM, FIXAS, RITMO, TIPOS, chave };
  if (typeof module !== 'undefined' && module.exports) module.exports = N; else raiz.LOCUTOR = N;
})(typeof window !== 'undefined' ? window : globalThis);
