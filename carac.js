// Características dos inimigos, matriz torre x característica e gerador das hordas 101 a 200.
// Mundos 101 a 200. Vale para as regras, o robô e as telas do 2D e do 3D.
(function (raiz) {
const TORRES = ['arrow', 'gun', 'ice', 'cannon', 'sniper', 'push', 'mage', 'support'];
const NOME_T = { arrow: 'Flecha', gun: 'Metralha', ice: 'Gelo', cannon: 'Canhão', sniper: 'Atirador', push: 'Vento', mage: 'Mago', support: 'Suporte' };
const FORTE = 2, FRACO = .35, PISO = .25, TETO = 3;
// id: nome, grupo, cor, custo (pontos de perigo), estreia (horda), efeito, fortes, fracos, por que o contra funciona, existe hoje?
const T = {
  miudo:     { nome: 'Miúdo', g: 'Correria', cor: '#ffe066', custo: 0, de: 101, faz: 'Pequeno, muito rápido, morre fácil. Vem aos montes.', forte: ['cannon', 'gun'], fraco: ['sniper', 'mage'], como: 'Explosão e leque pegam vários de uma vez.' },
  veloz:     { nome: 'Veloz', g: 'Correria', cor: '#ffa94d', custo: 2, de: 105, faz: 'Corre quase o dobro.', forte: ['ice', 'push'], fraco: ['sniper', 'cannon'], como: 'O Gelo freia e o Vento devolve.' },
  gelo:      { nome: 'Resistente ao gelo', g: 'Resistência', cor: '#ff8787', custo: 2, de: 102, faz: 'O Gelo freia só metade e o cristal quase não fere.', forte: ['arrow', 'cannon'], fraco: ['ice'], como: 'Flecha e Canhão batem em dobro.' },
  vento:     { nome: 'Resistente ao vento', g: 'Resistência', cor: '#63e6be', custo: 2, de: 103, faz: 'Pesado e preso ao chão. Não é empurrado e tem 30% mais vida.', forte: ['ice', 'sniper'], fraco: ['push'], como: 'É lento: o Atirador acerta em cheio e o Gelo prende.' },
  couraca:   { nome: 'Couraça', g: 'Resistência', cor: '#ced4da', custo: 3, de: 101, faz: 'A placa segura quase todo tiro leve.', forte: ['sniper', 'gun'], fraco: ['arrow', 'push'], como: 'Atirador e Metralha têm perfuração.' },
  explosao:  { nome: 'Resistente à explosão', g: 'Resistência', cor: '#fab005', custo: 2, de: 104, faz: 'Explosão e estilhaço quase não ferem.', forte: ['arrow', 'gun'], fraco: ['cannon'], como: 'Tiro direto entra em dobro.' },
  salto:     { nome: 'Saltador', g: 'Truque', cor: '#a9e34b', custo: 3, de: 106, faz: 'Pula ou passa por baixo de uma parede.', forte: ['push', 'gun'], fraco: ['cannon'], como: 'O Vento derruba no meio do pulo.' },
  grupo:     { nome: 'Bando unido', g: 'Truque', cor: '#38d9a9', custo: 2, de: 107, faz: 'Com 3 juntos, cada um leva metade do dano.', forte: ['cannon', 'push'], fraco: ['arrow'], como: 'O Canhão acerta todos e o Vento separa.' },
  agouro:    { nome: 'Agoureiro', g: 'Contra as torres', cor: '#845ef7', custo: 4, de: 108, faz: 'Voa sem rumo e enfraquece as torres embaixo dele, num quadrado de 3 por 3.', forte: ['arrow', 'support'], fraco: ['cannon', 'push'], como: 'A Flecha bate em dobro no ar. O Suporte limpa a nuvem.' },
  divide:    { nome: 'Divide', g: 'Truque', cor: '#f783ac', custo: 2, de: 111, faz: 'Ao morrer, vira dois menores.', forte: ['cannon', 'ice'], fraco: ['sniper'], como: 'Explosão e cristal pegam os filhotes.' },
  espelho:   { nome: 'Espelhado', g: 'Resistência', cor: '#d0ebff', custo: 2, de: 116, faz: 'Desvia o raio do Atirador.', forte: ['cannon', 'push'], fraco: ['sniper'], como: 'Pancada em área quebra o espelho.' },
  apagao:    { nome: 'Apagador', g: 'Contra as torres', cor: '#b197fc', custo: 3, de: 121, faz: 'Encosta e desliga a torre por 1 segundo.', forte: ['sniper', 'support'], fraco: ['gun'], como: 'O Atirador mata de longe. O Suporte religa na metade do tempo.' },
  cura:      { nome: 'Curandeiro', g: 'Truque', cor: '#69db7c', custo: 3, de: 126, faz: 'Cura quem está em volta.', forte: ['arrow', 'mage'], fraco: ['ice'], como: 'A Flecha queima a ferida. O Mago suga mais do que ele cura.' },
  amuleto:   { nome: 'Amuleto', g: 'Resistência', cor: '#e599f7', custo: 2, de: 131, faz: 'Não é enfeitiçado e quase não é sugado.', forte: ['arrow', 'gun'], fraco: ['mage'], como: 'Tiro comum quebra o amuleto.' },
  morto:     { nome: 'Morto-vivo', g: 'Truque', cor: '#c0eb75', custo: 3, de: 141, faz: 'Cai e levanta uma vez, com 40% da vida.', forte: ['mage', 'cannon'], fraco: ['gun'], como: 'O Mago leva a alma e ele não levanta.' },
  corrosivo: { nome: 'Corrosivo', g: 'Contra as torres', cor: '#e8590c', custo: 3, de: 146, faz: 'Passa ao lado e baixa um estágio da torre por 5 segundos.', forte: ['mage', 'support'], fraco: ['ice'], como: 'O Suporte protege. O Mago segura longe.' },
  invisivel: { nome: 'Invisível', g: 'Truque', cor: '#99e9f2', custo: 3, de: 151, faz: 'Some por 2 segundos a cada 5.', forte: ['ice', 'mage'], fraco: ['arrow'], como: 'O Gelo revela e o Mago enxerga a alma.' },
  escudo:    { nome: 'Escudo', g: 'Truque', cor: '#74c0fc', custo: 3, de: 161, faz: 'Fica protegido por 2 segundos a cada 6.', forte: ['push', 'gun'], fraco: ['cannon'], como: 'A Metralha gasta o escudo. O Vento ganha tempo.' },
  escama:    { nome: 'Escama lisa', g: 'Resistência', cor: '#94d82d', custo: 3, de: 166, faz: 'Flecha e bala escorregam.', forte: ['ice', 'mage'], fraco: ['arrow', 'gun'], como: 'Frio e feitiço não escorregam.' },
  surto:     { nome: 'Surto', g: 'Correria', cor: '#ff6b6b', custo: 3, de: 171, faz: 'Quase morto, corre o dobro.', forte: ['sniper', 'mage'], fraco: ['gun'], como: 'Precisa cair de uma vez: Atirador. O Mago tira a força.' },
};
const IDS = Object.keys(T);
const mult = (tracos, torre) => Math.max(PISO, Math.min(TETO, tracos.reduce((m, k) => m * (T[k].forte.includes(torre) ? FORTE : T[k].fraco.includes(torre) ? FRACO : 1), 1)));
const ATACAM = TORRES.filter(t => t !== 'support');
// a mãe devora as 8 famílias: vale a média das 7 que atacam
const multMae = tracos => ATACAM.reduce((s, t) => s + mult(tracos, t), 0) / ATACAM.length;

// bichos de cada mundo: [id, nome, características próprias]; depois o miúdo do mundo
const GENTE = [
  [['sauva', ['grupo']], ['besouro', ['couraca']], ['gafanhoto', ['salto']], ['vespa', ['veloz', 'gelo']], 'pulgao'],
  [['raptor', ['veloz']], ['tricera', ['vento']], ['anquilo', ['couraca', 'explosao']], ['dinoovo', ['divide']], 'compy'],
  [['piranha', ['grupo']], ['caranguejo', ['couraca']], ['aguaviva', ['apagao']], ['moreia', ['salto']], 'isopode'],
  [['saci', ['salto']], ['curupira', ['vento']], ['mula', ['gelo', 'veloz']], ['lobisomem', ['cura']], 'fogofatuo'],
  [['mumia', ['morto']], ['escaravelho', ['grupo', 'couraca']], ['escorpiao', ['corrosivo']], ['gato', ['veloz']], 'gafanhotinho'],
  [['lobo', ['veloz']], ['draugr', ['gelo']], ['gigante', ['vento', 'explosao']], ['corvo', ['invisivel']], 'caco'],
  [['satiro', ['amuleto']], ['harpia', ['salto']], ['ciclope', ['couraca', 'vento']], ['esqueleto', ['escudo']], 'serpentinha'],
  [['kappa', ['cura', 'escama']], ['kitsune', ['divide', 'amuleto']], ['tanuki', ['surto']], ['lanterna', ['invisivel']], 'espirito'],
  [['morcego', ['cura', 'veloz']], ['abobora', ['apagao']], ['zumbi', ['morto']], ['armadura', ['escama', 'espelho']], 'aranhinha'],
  [['disco', ['salto', 'espelho']], ['robo', ['couraca', 'escudo']], ['meteoro', ['veloz', 'explosao']], ['sombravazio', ['amuleto', 'surto']], 'nanobot'],
];
const RECEITAS = {
  enxurrada: { nome: 'Enxurrada', faz: 'Ondas de miúdos sem parar.' },
  muralha:   { nome: 'Muralha', faz: 'Os resistentes vão na frente e tomam os tiros. Os miúdos passam atrás.' },
  isca:      { nome: 'Isca', faz: 'Os velozes puxam os tiros para o fundo. Os fortes entram atrás.' },
  tesoura:   { nome: 'Tesoura', faz: 'Dois lotes juntos, com resistências diferentes. Uma torre só não resolve.' },
  nevoeiro:  { nome: 'Mau tempo', faz: 'O Agoureiro escurece um canto e a correria vem logo depois.' },
  conta:     { nome: 'Conta-gotas', faz: 'Lotes pequenos a cada poucos segundos, do começo ao fim.' },
};
const slots = n => n <= 120 ? 1 : n <= 150 ? 2 : 3;   // quantas características, no máximo, somando as do bicho
function monta() {
  // soma, por torre, de vida x multiplicador: a escolha de cada horda puxa a balança de volta para o meio
  const soma = Object.fromEntries(ATACAM.map(t => [t, 0])), vezes = Object.fromEntries(IDS.map(k => [k, 0])); let peso = 0;
  const hs = [];
  for (let n = 101; n <= 200; n++) {
    const m = Math.floor((n - 101) / 10), d = (n - 101) % 10 + 1, final = d === 10 ? 'chefao' : d === 5 ? 'guardiao' : null;
    const gente = GENTE[m], par = d <= 5 ? [0, 1] : [2, 3], livres = IDS.filter(k => T[k].de <= n && !['miudo', 'agouro'].includes(k));
    const estreia = IDS.filter(k => T[k].de === n && k !== 'miudo');
    const lotes = [], usadosAqui = new Set();
    // três grupos fortes: os 2 bichos da vez e, da metade do mundo em diante, um convidado do mundo anterior
    const elenco = par.map(i => ({ bicho: gente[i][0], base: gente[i][1], papel: i % 2 }));
    if (m > 0 && d % 3 === 0) { const c = GENTE[m - 1][(n * 7) % 4]; elenco.push({ bicho: c[0], base: c[1], papel: 2 }); }
    elenco.forEach((e, i) => {
      let tr = e.base.filter(k => T[k].de <= n); if (tr.length > slots(n)) tr = tr.slice(0, slots(n));
      if (i === 0) for (const k of estreia) if (k !== 'agouro' && !tr.includes(k)) { tr = tr.length >= slots(n) ? [k] : [...tr, k]; }
      while (tr.length < slots(n)) {
        let melhor = null;
        for (const k of livres) {
          if (tr.includes(k)) continue; const novo = [...tr, k];
          if (tr.concat(k).filter(x => T[x].g === 'Correria').length > 1) continue;
          const ms = ATACAM.map(t => mult(novo, t)); if (ms.filter(v => v >= 1).length < 3 || !ms.some(v => v >= 1.9)) continue; // sempre sobra resposta
          const media = (soma2 => { const s = ATACAM.map((t, j) => (soma2[t] + ms[j] * .2) / (peso + .2)), a = s.reduce((x, y) => x + y) / s.length; return Math.sqrt(s.reduce((x, y) => x + (y - a) ** 2, 0) / s.length) / a; })(soma);
          const nota = media * 30 + vezes[k] * .22 + (usadosAqui.has(k) ? 1.5 : 0) + ((n * 31 + k.length * 17 + i * 7) % 10) * .03;
          if (!melhor || nota < melhor.nota) melhor = { k, nota };
        }
        if (!melhor) break; tr = [...tr, melhor.k]; usadosAqui.add(melhor.k);
      }
      tr.forEach(k => { usadosAqui.add(k); vezes[k]++; }); e.tracos = tr;
      ATACAM.forEach(t => soma[t] += mult(tr, t) * .25);
    });
    peso += elenco.length * .25;
    ATACAM.forEach(t => soma[t] += mult(['miudo'], t) * .15); peso += .15;
    const receitas = final ? ['conta', d === 10 ? 'nevoeiro' : 'muralha'] : [['enxurrada', 'muralha'], ['conta', 'isca'], ['tesoura', 'enxurrada'], ['muralha', 'conta'], [], ['isca', 'enxurrada'], ['tesoura', 'conta'], ['nevoeiro', 'enxurrada'], ['nevoeiro', 'tesoura']][d - 1];
    const agouros = n < 108 ? 0 : (receitas.includes('nevoeiro') ? 2 : n % 4 === 0 ? 1 : 0) + (n > 150 && receitas.includes('nevoeiro') ? 1 : 0);
    // quantidades: hoje a horda comum tem 108; a meta é 10 vezes. Na de chefão, hoje são 11 na escolta
    const total = final ? 540 : 1080, q = { miudo: Math.round(total * .58), veloz: 0 };
    const resto = total - q.miudo - agouros, porEl = elenco.map((e, i) => Math.floor(resto / elenco.length) + (i < resto % elenco.length ? 1 : 0));
    const fatiaChefe = final === 'chefao' ? .4 : final ? .3 : 0;
    hs.push({ n, m, d, final, receitas, estreia, agouros, total: total + (final ? 1 : 0), vida: final ? .8 : 1, fatiaChefe,
      grupos: [{ bicho: gente[4], tracos: ['miudo'], qtd: q.miudo, parte: (1 - fatiaChefe) * .14 }, ...elenco.map((e, i) => ({ bicho: e.bicho, tracos: e.tracos, qtd: porEl[i], parte: (1 - fatiaChefe) * (.83 - (agouros ? .03 * agouros : 0)) / elenco.length })), ...(agouros ? [{ bicho: 'agoureiro', tracos: ['agouro'], qtd: agouros, parte: (1 - fatiaChefe) * .03 * agouros }] : [])] });
  }
  return hs;
}
// a fila de saída: lotes pequenos (8 a 40), cada um com um respiro
function fila(h) {
  const lotes = [], [mi, ...fortes] = h.grupos, ag = fortes.find(g => g.bicho === 'agoureiro'), fs = fortes.filter(g => g !== ag);
  const corta = (g, k) => { const r = []; let f = g.qtd; while (f > 0) { const n = Math.min(k, f); r.push({ g, n }); f -= n; } return r; };
  const M = corta(mi, 24), F = fs.map(g => corta(g, 12));
  let i = 0; const muralha = h.receitas.includes('muralha'), isca = h.receitas.includes('isca');
  if (isca) lotes.push(M.shift());
  while (M.length || F.some(f => f.length)) {
    const f = F[i % F.length]; const a = f.shift(), b = h.receitas.includes('tesoura') ? F[(i + 1) % F.length].shift() : null, mm = i % 1 === 0 ? M.shift() : null;
    if (muralha) { if (a) lotes.push(a); if (mm) lotes.push(mm); } else { if (mm) lotes.push(mm); if (a) lotes.push(a); }
    if (b) lotes.push(b); i++;
  }
  if (ag) for (let k = 0; k < ag.qtd; k++) lotes.splice(Math.floor(lotes.length * (k + 1) / (ag.qtd + 1.5)), 0, { g: ag, n: 1 });
  if (h.final) lotes.splice(Math.floor(lotes.length * .3), 0, { g: { bicho: 'final', tracos: [], parte: h.fatiaChefe, qtd: 1 }, n: 1 });
  return lotes;
}
const MUNDOS = [
 { nome: 'Jardim Gigante', cor: '#8ce99a', chao: '#1f4a2a', trilha: '#a88a55', enfeite: 'folha', muda: 'Mundo de aprender: aqui se escolhe o primeiro caminho de cada torre.',
  b: [['sauva', 'Saúva', 'Anda em fila e protege a de trás.'], ['besouro', 'Besouro-couraça', 'Casca que segura tiro fraco.'], ['gafanhoto', 'Gafanhoto', 'Pula uma parede.'], ['vespa', 'Vespa', 'Muito rápida e ignora o gelo.'], ['louva', 'Louva-a-deus', 'Fica imune 1,5 segundo a cada quarto de vida perdido.'], ['aracne', 'Aracne, a tecelã', 'A teia deixa 3 torres com metade da velocidade.', 'Mitologia grega']] },
 { nome: 'Vale dos Dinossauros', cor: '#ffa94d', chao: '#4a3a1c', trilha: '#c2a26a', enfeite: 'osso', muda: 'Corredor reto vira perigo. Curva passa a valer ouro.',
  b: [['raptor', 'Raptor', 'Corre em bando.'], ['tricera', 'Tricerátopo', 'Dispara quando pega uma reta.'], ['anquilo', 'Anquilossauro', 'Casca muito grossa.'], ['dinoovo', 'Dino-ovo', 'Ao morrer, nascem dois.'], ['trex', 'Tiranossauro', 'O rugido desliga as torres perto dele por 2 segundos.'], ['quetzal', 'Quetzalcóatl', 'A serpente emplumada ora voa baixo, ora anda.', 'Mitologia mexicana antiga']] },
 { nome: 'Fundo do Mar', cor: '#4dabf7', chao: '#0f3a5c', trilha: '#c9b98a', enfeite: 'coral', muda: 'A defesa perto da saída fica obrigatória.',
  b: [['piranha', 'Piranha', 'São muitas, mas fracas.'], ['caranguejo', 'Caranguejo', 'Tem casca e anda devagar.'], ['aguaviva', 'Água-viva', 'O choque desliga a torre ao lado.'], ['moreia', 'Moreia', 'Mergulha: só apanha depois da metade.'], ['martelo', 'Tubarão-martelo', 'Ferido, corre mais.'], ['kraken', 'Kraken', 'Tem 4 tentáculos. Cada um que cai abre dano dobrado.', 'Lenda nórdica']] },
 { nome: 'Mata Encantada', cor: '#51cf66', chao: '#153a20', trilha: '#8a6a40', enfeite: 'arvore', muda: 'O Vento deixa de servir para tudo.',
  b: [['saci', 'Saci', 'Vira redemoinho e reaparece mais à frente.'], ['curupira', 'Curupira', 'Pés virados: o Vento empurra ele para a frente.'], ['mula', 'Mula sem cabeça', 'É fogo puro e ignora o gelo.'], ['lobisomem', 'Lobisomem', 'Cura a própria vida.'], ['mapinguari', 'Mapinguari', 'Muita vida e pele que segura tiro fraco.'], ['boitata', 'Boitatá', 'O rastro de fogo apaga as torres de Gelo.', 'Folclore brasileiro']] },
 { nome: 'Areias do Egito', cor: '#ffd43b', chao: '#6b5426', trilha: '#e0c68c', enfeite: 'piramide', muda: 'Metade da jornada. Os caídos podem voltar.',
  b: [['mumia', 'Múmia', 'Levanta uma vez, com meia vida.'], ['escaravelho', 'Escaravelho', 'Reparte o dano com os vizinhos.'], ['escorpiao', 'Escorpião', 'O veneno baixa a torre por 5 segundos.'], ['gato', 'Gato sagrado', 'Muito rápido e tem duas vidas curtas.'], ['esfinge', 'Esfinge', 'Troca de resistência a cada 8 segundos.'], ['anubis', 'Anúbis', 'Ressuscita até 12 bichos caídos.', 'Mitologia egípcia']] },
 { nome: 'Inverno Nórdico', cor: '#a5d8ff', chao: '#5c7d99', trilha: '#dbe9f4', enfeite: 'pinheiro', muda: 'O Gelo perde força. O dano direto precisa segurar.',
  b: [['lobo', 'Lobo da neve', 'Bando veloz.'], ['draugr', 'Guerreiro congelado', 'Imune ao gelo.'], ['gigante', 'Gigante de gelo', 'Lento e com muita vida.'], ['corvo', 'Corvo', 'Invisível longe das torres de Gelo.'], ['ieti', 'Iéti', 'Congela 2 torres por vez.'], ['fenrir', 'Fenrir', 'Fica mais rápido a cada quarto de vida.', 'Mitologia nórdica']] },
 { nome: 'Labirinto Grego', cor: '#e7f5ff', chao: '#4a5a74', trilha: '#d8d2c0', enfeite: 'coluna', muda: 'O desenho do labirinto vira o centro do jogo.',
  b: [['satiro', 'Sátiro', 'A flauta acelera os amigos.'], ['harpia', 'Harpia', 'Pula uma parede.'], ['ciclope', 'Ciclope', 'Pesado e com casca.'], ['esqueleto', 'Esqueleto-soldado', 'O escudo abre e fecha.'], ['medusa', 'Medusa', 'Vira pedra a torre mais forte à vista, por 3 segundos.'], ['minotauro', 'Minotauro', 'Atravessa uma parede a cada quarto de vida.', 'Mitologia grega']] },
 { nome: 'Lua do Japão', cor: '#f783ac', chao: '#33264a', trilha: '#b8a3b8', enfeite: 'torii', muda: 'Cópias enganam a mira. O dano em área volta a brilhar.',
  b: [['kappa', 'Kappa', 'Se cura perto da saída.'], ['kitsune', 'Raposa kitsune', 'Cria 2 cópias falsas.'], ['tanuki', 'Tanuki', 'Se disfarça e troca de resistência.'], ['lanterna', 'Lanterna-fantasma', 'Some e aparece.'], ['oni', 'Oni, o ogro', 'Corta o efeito dos antídotos por 4 segundos.'], ['orochi', 'Yamata no Orochi', '8 cabeças, cada uma com um poder já visto.', 'Lenda japonesa']] },
 { nome: 'Noite do Terror', cor: '#b197fc', chao: '#1d1a33', trilha: '#6f6685', enfeite: 'lapide', muda: 'Dois poderes no mesmo bicho.',
  b: [['morcego', 'Morcego-vampiro', 'Suga e se cura.'], ['abobora', 'Abóbora', 'Explode e apaga a torre ao lado.'], ['zumbi', 'Zumbi', 'Levanta uma vez.'], ['armadura', 'Armadura vazia', 'Imune a Flecha e Metralha.'], ['colosso', 'Colosso Remendado', 'Ao cair, vira dois.'], ['cerbero', 'Cérbero', '3 cabeças: uma apaga torres, uma solta fogo, uma cura.', 'Mitologia grega']] },
 { nome: 'Fim do Mundo', cor: '#ff6b6b', chao: '#0d1030', trilha: '#5a4a7a', enfeite: 'planeta', muda: 'Prova final. Depois da 200, os mundos voltam mais fortes.',
  b: [['disco', 'Disco voador', 'Teleporta.'], ['robo', 'Robô', 'A casca volta uma vez.'], ['meteoro', 'Meteoro vivo', 'Rapidíssimo.'], ['sombravazio', 'Sombra do vazio', 'Um poder sorteado de cada mundo.'], ['tita', 'Titã de Ferro', 'Três camadas de casca.'], ['tifao', 'Tifão, o pai dos monstros', '4 fases. Cada uma chama a sombra de um chefão anterior.', 'Mitologia grega']] },
];
const HORDAS = monta();
const MIUDOS = { pulgao: 'Pulgão', compy: 'Dino-rato', isopode: 'Isópode', fogofatuo: 'Fogo-fátuo', gafanhotinho: 'Praga de gafanhotos', caco: 'Caco de gelo', serpentinha: 'Serpentinha', espirito: 'Espírito errante', aranhinha: 'Aranhinha', nanobot: 'Nanorrobô' };
// corpo simples de cada bicho (forma do lotes.js, raio, cor, cor escura, marcas)
const CORPO = {
  sauva: ['cadeia', 11, '#c0562b', '#5c1f0a', 'elo'], besouro: ['diatomacea', 12, '#5b6ea8', '#1b2238', ''], gafanhoto: ['tardigrado', 11, '#8fae3e', '#2c3a0e', 'mola'], vespa: ['flagelo', 10, '#f0b429', '#4a2e05', 'rastro'], louva: ['tardigrado', 22, '#7bc043', '#27491a', 'coroa'], aracne: ['polvo', 24, '#7d5a8c', '#2a1736', 'coroa'],
  raptor: ['flagelo', 11, '#d98841', '#5e2f0d', 'rastro'], tricera: ['tardigrado', 13, '#8c9a6b', '#353d22', ''], anquilo: ['diatomacea', 13, '#a9895a', '#43311a', ''], dinoovo: ['dupla', 12, '#e8dcbd', '#7a6338', ''], trex: ['tardigrado', 24, '#a5612d', '#431f0a', 'coroa'], quetzal: ['cadeia', 23, '#2fb37a', '#0e4b33', 'coroa'],
  piranha: ['bacilo', 10, '#e8590c', '#5c2104', 'elo'], caranguejo: ['diatomacea', 12, '#f06548', '#6e1c0e', ''], aguaviva: ['polvo', 11, '#c5a3ff', '#5f3dc4', 'raio'], moreia: ['cadeia', 11, '#7a8f3c', '#2b3511', 'mola'], martelo: ['bacilo', 23, '#8296ab', '#2c3947', 'coroa'], kraken: ['polvo', 25, '#b3364a', '#4b0d18', 'coroa'],
  saci: ['flagelo', 11, '#d6336c', '#3b0f1c', 'mola'], curupira: ['espinho', 11, '#ff7a1a', '#6b2a00', ''], mula: ['tardigrado', 12, '#ff6b35', '#5c1408', 'chama'], lobisomem: ['espinho', 12, '#8d7a68', '#2d241b', 'cruz'], mapinguari: ['esporo', 24, '#7a4a2a', '#2f190a', 'coroa'], boitata: ['cadeia', 24, '#ff922b', '#8a2b00', 'coroa chama'],
  mumia: ['bacilo', 12, '#e6dbb8', '#7c6b3a', ''], escaravelho: ['diatomacea', 11, '#1fa2a8', '#0a4245', 'elo'], escorpiao: ['cadeia', 11, '#b08a2e', '#463305', 'gota'], gato: ['flagelo', 10, '#d9b26a', '#54401a', 'rastro'], esfinge: ['tardigrado', 24, '#e0b84c', '#6b4e10', 'coroa dna'], anubis: ['fago', 24, '#4a5068', '#14161f', 'coroa'],
  lobo: ['flagelo', 11, '#dbe9f4', '#5c7d99', 'rastro'], draugr: ['espinho', 12, '#7fb2d9', '#234a6b', ''], gigante: ['cacho', 14, '#a5d8ff', '#33658c', ''], corvo: ['estrela', 10, '#5b6478', '#14171f', 'invisivel'], ieti: ['cacho', 24, '#f1f7fc', '#7d9cb8', 'coroa'], fenrir: ['espinho', 25, '#6b7f99', '#1e2a3a', 'coroa'],
  satiro: ['dupla', 11, '#b07f4f', '#442a12', 'dna'], harpia: ['estrela', 11, '#c98fb5', '#54274a', 'mola'], ciclope: ['ameba', 13, '#c2a27c', '#5b4125', ''], esqueleto: ['fago', 11, '#eef0e4', '#6f7360', 'escudo'], medusa: ['polvo', 23, '#69a85c', '#1f4417', 'coroa'], minotauro: ['tardigrado', 25, '#8f4b32', '#371408', 'coroa mola'],
  kappa: ['tardigrado', 11, '#51a36b', '#1c4a2b', 'cruz'], kitsune: ['flagelo', 11, '#ff9d4d', '#7a3300', 'dna'], tanuki: ['ameba', 12, '#a08260', '#3d2c18', ''], lanterna: ['esporo', 11, '#ff6b4a', '#7a1a08', 'invisivel'], oni: ['espinho', 24, '#e03131', '#5a0b0b', 'coroa'], orochi: ['cadeia', 25, '#3f9e8f', '#0f4038', 'coroa'],
  morcego: ['estrela', 10, '#8d6fc0', '#2f1d50', 'rastro'], abobora: ['cacho', 12, '#ff922b', '#7a3500', 'raio'], zumbi: ['ameba', 12, '#8fb573', '#34492a', ''], armadura: ['fago', 12, '#aab4c4', '#3b4454', ''], colosso: ['cacho', 25, '#7d9a72', '#2d3f28', 'coroa'], cerbero: ['espinho', 25, '#8a2f3a', '#300a10', 'coroa chama'],
  disco: ['esporo', 11, '#9be7ff', '#256075', 'mola'], robo: ['diatomacea', 12, '#c0c8d4', '#4a5360', 'escudo'], meteoro: ['espinho', 11, '#ff6b35', '#5b1a08', 'chama rastro'], sombravazio: ['ameba', 12, '#7048e8', '#1a0f45', 'dna'], tita: ['fago', 25, '#9aa7b8', '#2f3947', 'coroa'], tifao: ['polvo', 26, '#ff4d4d', '#4a0010', 'coroa chama raio'],
  pulgao: ['esporo', 7, '#b2f27a', '#4b7a1f', 'rastro'], compy: ['flagelo', 7, '#c9a24d', '#5b430f', 'rastro'], isopode: ['bacilo', 7, '#9fc5dc', '#355a70', 'rastro'], fogofatuo: ['estrela', 6, '#74f0c9', '#17795a', 'rastro'], gafanhotinho: ['flagelo', 7, '#d2b44a', '#665212', 'rastro'], caco: ['estrela', 7, '#d6f0ff', '#5a93b5', 'rastro'], serpentinha: ['cadeia', 6, '#a3d15c', '#3f5e15', 'rastro'], espirito: ['ameba', 7, '#e5dbff', '#7c63b8', 'rastro'], aranhinha: ['polvo', 6, '#b197fc', '#3b2a66', 'rastro'], nanobot: ['fago', 6, '#8ff0ff', '#1f6573', 'rastro'],
  agoureiro: ['estrela', 13, '#845ef7', '#231245', 'raio'],
};
// poder de cada guardião (horda de final 5) e chefão (final 0): chaves lidas pelo motor
const REIS = {
  louva: { quartos: 1.5 }, aracne: { teia: 8 }, trex: { pulso: 7 }, quetzal: { asas: 1 }, martelo: { ferido: .8 }, kraken: { janela: 5 }, mapinguari: { placas: 1 }, boitata: { febre: 9 }, esfinge: { troca: 8 }, anubis: { revive: 12 },
  ieti: { congela: 9 }, fenrir: { corre: .25 }, medusa: { pedra: 8 }, minotauro: { parede: 1 }, oni: { corta: 10 }, orochi: { cabecas: 1 }, colosso: { racha: 1 }, cerbero: { caes: 1 }, tita: { placas: 3 }, tifao: { fases: 1 },
};
// cada mundo vira 2 lotes de 5 hordas (20 a 39) e 1 lote extra só com o miúdo e o agoureiro (40 a 49): assim as telas desenham sem saber de mundo
const FICHA = {}, ONDE = {}, LOTES_NOVOS = [], tr = l => l.map(k => T[k].faz).join(' ');
const ficha = (id, nome, texto) => (FICHA[id] = [nome, ...CORPO[id], texto]);
MUNDOS.forEach((m, i) => m.b.forEach(b => ficha(b[0], b[1], b[2])));
for (const [i, g] of GENTE.entries()) { const id = g[4]; ficha(id, MIUDOS[id], T.miudo.faz); }
ficha('agoureiro', 'Agoureiro', T.agouro.faz);
MUNDOS.forEach((m, i) => { for (const p of [0, 2]) { const L = 20 + LOTES_NOVOS.length, rei = m.b[p ? 5 : 4], s = [m.b[p], m.b[p + 1]]; s.forEach((b, k) => { ONDE[b[0]] = [L, k]; }); ONDE[rei[0]] = [L, 2]; LOTES_NOVOS.push([m.nome, m.muda, m.cor, s.map(b => FICHA[b[0]]), FICHA[rei[0]], m.muda]); } });
MUNDOS.forEach((m, i) => { const id = GENTE[i][4]; ONDE[id] = [40 + i, 0]; if (!i) ONDE.agoureiro = [40, 1]; LOTES_NOVOS.push(['Miúdos: ' + m.nome, T.miudo.faz, m.cor, [FICHA[id], FICHA.agoureiro], FICHA[id], '']); });
const deQuem = (lote, bi) => Object.keys(ONDE).find(id => ONDE[id][0] === lote && ONDE[id][1] === bi);
if (raiz.LOTES && raiz.LOTES.length < 40) raiz.LOTES.push(...LOTES_NOVOS);
Object.assign(raiz, { CAR: { T, IDS, TORRES, NOME_T, ATACAM, mult, multMae, HORDAS, RECEITAS, GENTE, fila, FORTE, FRACO, PISO, TETO, MUNDOS, MIUDOS, REIS, FICHA, ONDE, LOTES_NOVOS, deQuem } });
})(globalThis);
