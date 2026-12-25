// Antídotos: especializações de torre. Cada uma combate um grupo de habilidades dos inimigos.
// Vale para as regras, o robô e a tela. "contra" usa os nomes dos poderes em MEC (motor.js).
(function (raiz) {
  // passiva: deste nível em diante (0 a 7) a torre já faz isso sozinha, sem comprar e sem marcar a torre, que assim continua podendo fundir
  const ANTIDOTOS = {
    cauterio: { nome: 'Cauterizadora', torre: 'arrow', letra: 'C', cor: '#ff6b6b', contra: ['cura', 'regen'], alvo: 'quem se cura', faz: 'Quem leva o tiro fica 3 segundos sem poder se curar.', passiva: 7 },
    broca: { nome: 'Broca', torre: 'gun', letra: 'B', cor: '#ffd8a8', contra: ['arm', 'cascaCai', 'cascaVolta'], alvo: 'casca', faz: 'Atravessa a casca e arranca de vez, sem o bicho acelerar.' },
    anti: { nome: 'Antimutante', torre: 'gun', letra: 'M', cor: '#f783ac', contra: ['camaleao', 'hibrido', 'troca'], alvo: 'mutantes', faz: 'Ignora a resistência dos mutantes e apaga o poder herdado dos híbridos.' },
    frio: { nome: 'Gelo seco', torre: 'ice', letra: 'S', cor: '#e3fafc', contra: ['termo', 'brasa', 'febre'], alvo: 'febre', faz: 'Deixa lento até quem ignora o gelo, não congela com a onda de calor e apaga a brasa.' },
    solvente: { nome: 'Dissolvente', torre: 'cannon', letra: 'D', cor: '#8ce99a', contra: ['divide', 'solta', 'elo', 'tapete'], alvo: 'divisores e grupos', faz: 'Quem ele atinge não se divide nem solta filhote, e o escudo de grupo não vale contra ele.' },
    isolante: { nome: 'Isolante', torre: 'cannon', letra: 'I', cor: '#ffd43b', contra: ['muco', 'faisca', 'pulso', 'acido', 'entope', 'ferrugem'], alvo: 'apagão e corrosão', faz: 'Protege as torres a até 2 casas contra apagão, ácido, entupimento e ferrugem.' },
    rompe: { nome: 'Rompe-escudo', torre: 'sniper', letra: 'E', cor: '#74c0fc', contra: ['ciclo', 'inicio', 'quartos'], alvo: 'escudo', faz: 'Acerta mesmo com o escudo fechado.' },
    radar: { nome: 'Radar', torre: 'sniper', letra: 'R', cor: '#69db7c', contra: ['oculto', 'sombra', 'teleporta', 'pula', 'pulaFerido'], alvo: 'invisíveis e saltadores', faz: 'Dentro do alcance dele ninguém some, teleporta nem pula parede.' },
  };
  Object.assign(raiz, { ANTIDOTOS, ANTIDOTO_CUSTO: 200, ANTIDOTO_NIVEL: 2 }); // nível 2 = terceiro estágio da torre
})(globalThis);
