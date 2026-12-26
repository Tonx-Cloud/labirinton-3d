// Os 24 caminhos das torres (3 por família, 5 graus cada). Escolha libera na horda 101; os outros graus, nas hordas 121, 141, 161 e 181.
(function (raiz) {
// cada caminho: id, nome, cor, o que faz, nome dos 5 graus, poder do grau 3, poder do grau 5
const FAMILIAS = [
 { t: 'arrow', nome: 'Flecha', ess: 'Muitos tiros precisos', preco: 1.5, c: [
  ['caca', 'Caçadora', '#51cf66', 'Cada tiro seguido no mesmo alvo dói mais.', ['Mateira', 'Rastreadora', 'Olho de Águia', 'Matadora de Feras', 'Lenda da Caça'], 'Marca o alvo: todas as torres batem 15% mais nele.', 'Marca também o chefão.'],
  ['chuva', 'Chuva', '#4dabf7', 'Atira em vários ao mesmo tempo.', ['Garoa', 'Aguaceiro', 'Temporal', 'Tempestade', 'Dilúvio'], 'Acerta 5 alvos.', 'Acerta 8 alvos.'],
  ['fogo', 'Fogo', '#ff922b', 'O alvo queima por 3 segundos.', ['Brasa', 'Tocha', 'Labareda', 'Incêndio', 'Fênix Eterna'], 'Quem queima não se cura.', 'O fogo passa para um vizinho.']] },
 { t: 'gun', nome: 'Metralha', ess: 'Cadência alta', preco: 2, c: [
  ['furadeira', 'Furadeira', '#ced4da', 'Arranca a casca e atravessa.', ['Verruma', 'Broca Dupla', 'Tuneladora', 'Rompe-Rocha', 'Fura-Mundo'], 'Atravessa 2 bichos.', 'Atravessa 4 bichos.'],
  ['enxame', 'Enxame', '#ffd43b', 'Espalha os tiros entre muitos.', ['Zangão', 'Colmeia', 'Nuvem', 'Praga', 'Rainha'], 'Acerta 4 alvos.', 'Acerta 7 alvos.'],
  ['febril', 'Febril', '#ff6b35', 'Acelera enquanto atira.', ['Aquecida', 'Fervendo', 'Rubra', 'Derretida', 'Coração de Lava'], 'Chega ao dobro da velocidade.', 'Chega ao triplo da velocidade.']] },
 { t: 'ice', nome: 'Gelo', ess: 'Controlar o ritmo', preco: 2.5, c: [
  ['geleira', 'Geleira', '#74c0fc', 'Área maior e mais lentidão.', ['Sereno', 'Friagem', 'Nevoeiro', 'Geleira', 'Inverno sem Fim'], 'Freia pela metade até quem é imune ao gelo.', 'Congela 1 segundo a cada 10.'],
  ['estilhaco', 'Estilhaço', '#e7f5ff', 'Troca lentidão por dano.', ['Lasca', 'Ponta', 'Lança', 'Chuva de Lanças', 'Coroa de Cristal'], 'Bicho lento leva 30% mais.', 'Quebra e fere os vizinhos.'],
  ['aurora', 'Aurora', '#63e6be', 'Revela os escondidos e protege.', ['Lampejo', 'Véu', 'Cortina', 'Aurora', 'Céu do Norte'], 'Mostra os invisíveis.', 'As torres vizinhas não são desligadas.']] },
 { t: 'cannon', nome: 'Canhão', ess: 'Pancada em área', preco: 3, c: [
  ['terremoto', 'Terremoto', '#c9854a', 'Explosão bem maior.', ['Tremor', 'Abalo', 'Fenda', 'Terremoto', 'Fim do Chão'], 'Derruba escudo aberto.', 'Atordoa 1 segundo, uma vez por bicho.'],
  ['tita', 'Mata-Titã', '#ffd43b', 'Área menor, pancada enorme.', ['Marreta', 'Bigorna', 'Aríete', 'Quebra-Muralha', 'Mata-Titã'], 'Dano dobrado em guardião e subchefe.', 'Dano dobrado em chefão.'],
  ['fogos', 'Fogos', '#f783ac', 'Mais estilhaços coloridos.', ['Rojão', 'Girândola', 'Cascata', 'Queima de Fogos', 'Réveillon'], 'Solta 12 estilhaços.', 'Cada estilhaço explode de novo.']] },
 { t: 'sniper', nome: 'Atirador', ess: 'Longe e certeiro', preco: 5, c: [
  ['carrasco', 'Carrasco', '#9775fa', 'Mira sempre no mais forte.', ['Sentença', 'Mira Fria', 'Veredito', 'Carrasco', 'Última Palavra'], 'Dano dobrado abaixo de 30% de vida.', 'Abateu? Atira de novo na hora.'],
  ['prisma', 'Prisma', '#66d9e8', 'O raio atravessa em linha.', ['Reflexo', 'Facho', 'Prisma', 'Espectro', 'Luz Partida'], 'O raio se divide em 2.', 'O raio se divide em 3.'],
  ['eclipse', 'Eclipse', '#e0a800', 'A bola de plasma dura mais.', ['Penumbra', 'Meia-Lua', 'Lua Negra', 'Eclipse', 'Sol Apagado'], 'A bola puxa os bichos de leve.', 'A bola cresce a cada abate.']] },
 { t: 'push', nome: 'Vento', ess: 'Empurrar', preco: 2.5, c: [
  ['tornado', 'Tornado', '#ced4da', 'Empurra mais longe.', ['Pé de Vento', 'Redemoinho', 'Funil', 'Tornado', 'Olho do Mundo'], 'Pega 2 grupos.', 'Mais 2 empurrões por bicho.'],
  ['navalha', 'Navalha', '#ff6b6b', 'Troca empurrão por corte.', ['Corte', 'Lâmina', 'Foice', 'Vendaval de Lâminas', 'Mil Cortes'], 'Corta em linha.', 'Dano dobrado em bicho rápido.'],
  ['trovoada', 'Trovoada', '#66d9e8', 'O raio salta entre os bichos.', ['Faísca', 'Relâmpago', 'Trovão', 'Trovoada', 'Fúria do Céu'], 'Dá 4 saltos.', 'Dá 7 saltos.']] },
 { t: 'support', nome: 'Suporte', ess: 'Melhorar as vizinhas', preco: 4, c: [
  ['quartel', 'Quartel', '#ff6b6b', 'As vizinhas batem mais forte.', ['Sentinela', 'Pelotão', 'Quartel', 'Fortaleza', 'Alto-Comando'], 'Booster dura 2 segundos a mais.', 'Turbo de 4 segundos no começo do chefão.'],
  ['tesouro', 'Tesouro', '#ffd43b', 'Mais dinheiro por abate.', ['Cofrinho', 'Mercado', 'Banco Real', 'Casa da Moeda', 'El Dorado'], 'Evoluir vizinha custa 10% menos.', 'Evoluir vizinha custa 20% menos.'],
  ['santuario', 'Santuário', '#f8f9fa', 'Protege as vizinhas.', ['Vela', 'Capela', 'Templo', 'Catedral', 'Luz Eterna'], 'Torre desligada volta na metade do tempo.', 'Recupera 1 vida por chefão vencido.']] },
 { t: 'mage', nome: 'Mago', ess: 'Sugar e enfeitiçar', preco: 5, c: [
  ['hipnose', 'Hipnose', '#22b8cf', 'O bicho muda de lado por mais tempo.', ['Sussurro', 'Transe', 'Marionete', 'Hipnose', 'Dono da Mente'], 'O enfeitiçado bloqueia a passagem.', 'Enfeitiça um subchefe por horda.'],
  ['vampiro', 'Vampiro', '#e03131', 'Suga mais vida.', ['Gota', 'Sanguessuga', 'Sede', 'Banquete', 'Lua de Sangue'], 'As almas viram vida mais depressa.', 'Até 3 vidas por horda, com teto de 20.'],
  ['praga', 'Praga', '#94d82d', 'Enfraquece os bichos.', ['Azar', 'Maldição', 'Agouro', 'Praga', 'Profecia'], 'O alvo leva 35% mais de todas.', 'Ao morrer, passa a fraqueza ao vizinho.']] },
];
const GRAUS = [{ horda: 101, mult: 1 }, { horda: 121, mult: 3.5 }, { horda: 141, mult: 8 }, { horda: 161, mult: 18 }, { horda: 181, mult: 40 }];
// força do grau: 3,2 vezes a cada grau; a vida dos bichos cresce 2,8 vezes em 20 hordas
const FORCA_1 = 3, FORCA_GRAU = 3.2, FORCA_MAE = .25;
const forca = g => g ? FORCA_1 * Math.pow(FORCA_GRAU, g - 1) : 1, forcaMae = g => 1 + (forca(g) - 1) * FORCA_MAE;
// quem acerta muitos bate menos em cada um; quem controla, menos ainda
const PESO = { chuva: .6, enxame: .6, terremoto: .7, fogos: .7, prisma: .75, tornado: .5, geleira: .5, aurora: .5, trovoada: .8, tita: 1.4 };
const CAMINHOS = {}; for (const f of FAMILIAS) for (const [id, nome, cor, faz, graus, tres, cinco] of f.c) CAMINHOS[id] = { id, torre: f.t, nome, cor, faz, graus, tres, cinco, preco: f.preco * 1e6, peso: PESO[id] || 1 };
const doTipo = t => Object.values(CAMINHOS).filter(c => c.torre === t);
// com a mesada da 101 em diante (guia.js) entra muito menos dinheiro: os graus encolhem junto, menos do que ele, para faltar a quem não tem torre rendendo
const PRECO_MESADA = 1 / 60;
const precoGrau = (id, g, mesada) => Math.round(CAMINHOS[id].preco * GRAUS[g - 1].mult * (mesada ? PRECO_MESADA : 1)), grauMax = horda => GRAUS.filter(g => horda >= g.horda).length;
Object.assign(raiz, { CAM: { CAMINHOS, GRAUS, doTipo, precoGrau, grauMax, forca, forcaMae } });
})(globalThis);
