// Famílias de torres: números e nome de cada estágio. A simulação usa os números, a tela usa os nomes e os desenhos.
(function (raiz) {
  // XP necessário para evoluir do estágio i para o i+1 (10 XP = dano equivalente à vida de um inimigo comum da horda)
  const XP = [10, 30, 70, 150, 300, 550];
  const TOWERS = {
    arrow: { nome: 'Flecha', letra: 'F', unlock: 1, cost: 25, range: 100, dmg: 7, rate: 0.55, aoe: 0, slow: 0, up: [
      { cost: 15, dmg: 11, rate: 0.5 }, { cost: 30, dmg: 18, rate: 0.45, range: 115 }, { cost: 60, dmg: 30, rate: 0.4, range: 125 },
      { cost: 120, dmg: 48, rate: 0.38, alvos: 2 }, { cost: 250, dmg: 80, rate: 0.36, range: 135 }, { cost: 500, dmg: 135, rate: 0.32, range: 145, alvos: 3 },
      { cost: 30000, dmg: 216, range: 160, mata: 5, onda: 90 }] },
    gun: { nome: 'Metralha', letra: 'M', unlock: 3, cost: 70, range: 90, dmg: 4, rate: 0.14, aoe: 0, slow: 0, up: [
      { cost: 40, dmg: 6 }, { cost: 70, dmg: 9, rate: 0.12 }, { cost: 110, dmg: 14, rate: 0.1 },
      { cost: 220, dmg: 22, fura: 1 }, { cost: 440, dmg: 34, range: 105 }, { cost: 880, dmg: 52, rate: 0.09, range: 115 },
      { cost: 52000, dmg: 83, range: 125, leque: 8, onda: 90 }] },
    ice: { nome: 'Gelo', letra: 'G', unlock: 4, cost: 60, range: 90, dmg: 2, rate: 1.0, aoe: 40, slow: 0.5, slowT: 1.5, up: [
      { cost: 30, slow: 0.4, slowT: 2 }, { cost: 55, slow: 0.3, slowT: 2.5, range: 105 }, { cost: 90, slow: 0.2, slowT: 3, range: 120, aoe: 55 },
      { cost: 180, dmg: 20, aoe: 65, quente: 1 }, { cost: 360, dmg: 45, rate: 0.9, range: 135 }, { cost: 720, dmg: 90, slow: 0.15, range: 150, aoe: 80 },
      { cost: 44000, dmg: 144, range: 160, congela: 1, onda: 90 }] },
    cannon: { nome: 'Canhão', letra: 'C', unlock: 6, cost: 120, range: 120, dmg: 25, rate: 1.4, aoe: 45, slow: 0, up: [
      { cost: 60, dmg: 40 }, { cost: 100, dmg: 65, aoe: 55 }, { cost: 170, dmg: 110, aoe: 65 },
      { cost: 330, dmg: 180, aoe: 70 }, { cost: 650, dmg: 300, range: 135, aoe: 75 }, { cost: 1250, dmg: 520, rate: 1.2, aoe: 85 },
      { cost: 75000, dmg: 830, range: 145, aoe: 90, sol: 2, onda: 90 }] },
    sniper: { nome: 'Atirador', letra: 'A', unlock: 9, cost: 180, range: 160, dmg: 90, rate: 2.0, aoe: 0, slow: 0, up: [
      { cost: 90, dmg: 140, range: 170 }, { cost: 150, dmg: 220, rate: 1.6, range: 180 }, { cost: 240, dmg: 380, rate: 1.3, range: 190 },
      { cost: 460, dmg: 650, fura: 1, range: 200 }, { cost: 900, dmg: 1100, range: 210 }, { cost: 1700, dmg: 2000, rate: 1.1, range: 225 },
      { cost: 5000, dmg: 3200, range: 240, plasma: 1 }] },
    // vento: quase não fere, mas empurra o bicho de volta pelo caminho (empurra = px; 40 px é uma casa)
    push: { nome: 'Vento', letra: 'V', unlock: 5, cost: 90, range: 80, dmg: 3, rate: 1.8, aoe: 0, slow: 0, empurra: 30, up: [
      { cost: 45, empurra: 40 }, { cost: 80, empurra: 50, range: 90 }, { cost: 130, empurra: 55, aoe: 40 },
      { cost: 260, dmg: 20, empurra: 65, rate: 1.6 }, { cost: 520, dmg: 40, empurra: 75, aoe: 60, range: 110 }, { cost: 1000, dmg: 90, empurra: 100, aoe: 80, rate: 1.3 },
      { cost: 60000, dmg: 144, range: 125, tornado: 7, onda: 90 }] },
    // suporte: não atira. Quem está no alcance atira mais rápido (vel), ignora parte da casca (perf) e rende mais por abate (ouro). Não soma: vale a melhor.
    support: { nome: 'Suporte', letra: 'S', unlock: 8, cost: 150, range: 90, dmg: 0, rate: 1, aoe: 0, slow: 0, apoio: 1, vel: .1, perf: .15, ouro: .1, up: [
      { cost: 100, vel: .14, perf: .2, ouro: .15 }, { cost: 180, vel: .18, perf: .25, ouro: .2, range: 100 }, { cost: 300, vel: .22, perf: .3, ouro: .28, range: 110 },
      { cost: 500, vel: .27, perf: .4, ouro: .36, range: 115 }, { cost: 800, vel: .32, perf: .5, ouro: .45, range: 125 }, { cost: 1300, vel: .4, perf: .6, ouro: .6, range: 140 },
      { cost: 78000, vel: .5, perf: .7, ouro: .75, range: 160, brado: 6, onda: 90 }] },
    // mago: suporte que suga. suga = fatia da vida cheia por segundo; fraco = quanto o sugado leva a mais dos tiros de todas as torres.
    // Do 4º estágio em diante lança a Maldição (dura maldDura s, de maldCd em maldCd s, quem ele toca fica com as defesas maldDef menores: couraça e resistências; sem defesa nenhuma, leva maldDef a mais).
    mage: { nome: 'Mago', letra: 'W', unlock: 10, cost: 200, range: 100, dmg: 8, rate: .5, aoe: 0, slow: 0, suga: .002, fraco: .08, up: [
      { cost: 120, dmg: 14, suga: .0025, fraco: .1 }, { cost: 220, dmg: 24, suga: .003, fraco: .12, range: 110 },
      { cost: 380, dmg: 42, suga: .0035, fraco: .15, maldDura: 3, maldCd: 14, maldDef: .2 },
      { cost: 700, dmg: 75, suga: .004, fraco: .18, alvos: 2, range: 120, maldDura: 3.5, maldCd: 13, maldDef: .25 },
      { cost: 1300, dmg: 135, suga: .005, fraco: .21, range: 130, maldDura: 4, maldCd: 12, maldDef: .3 },
      { cost: 2400, dmg: 250, suga: .006, fraco: .25, alvos: 3, range: 140, maldDura: 5, maldCd: 10, maldDef: .4 },
      { cost: 144000, dmg: 400, suga: .007, fraco: .3, range: 150, maldDura: 6, maldCd: 9, maldDef: .45, maldAlvos: 2, onda: 90 }] },
  };
  // cristal: fração da vida máxima do bicho que cada torre de gelo arranca por segundo (as camadas somam)
  [.0015, .002, .0025, .003, .004, .005, .0065, .008].map(v => v * .2).forEach((v, i) => { if (i) TOWERS.ice.up[i - 1].cristal = v; else TOWERS.ice.cristal = v; });
  [.08, .1, .12, .14, .17, .2, .25, .3].forEach((v, i) => { if (i) TOWERS.support.up[i - 1].alc = v; else TOWERS.support.alc = v; });
  // pedido do Ton: menos tiro na tela. Quem mais enchia atira mais devagar e bate mais forte na mesma proporção (dano por segundo igual).
  // Gelo, vento, mago e atirador ficam como estavam: lentidão, empurrão, sugada e maldição dependem de quantas vezes acertam.
  for (const [k, f] of Object.entries({ arrow: 2, gun: 3, cannon: 1.5 })) { TOWERS[k].fator = f; for (const e of [TOWERS[k], ...TOWERS[k].up]) { if (e.rate) e.rate = +(e.rate * f).toFixed(3); if (e.dmg) e.dmg = +(e.dmg * f).toFixed(1); } }
  // dano e vida 10 vezes menores; os números acima ficam na escala antiga
  for (const d of Object.values(TOWERS)) for (const e of [d, ...d.up]) if (e.dmg) e.dmg = +(e.dmg / 10).toFixed(3);
  for (const d of Object.values(TOWERS)) d.up.forEach((u, i) => { u.xp = XP[i] ?? 900; });
  const ESTAGIOS = {
    arrow: ['Arco', 'Arco longo', 'Besta', 'Balista', 'Balista gêmea', 'Arco solar', 'Fênix', 'Constelação'],
    gun: ['Metralhadora', 'Cano duplo', 'Cano triplo', 'Giratória', 'Perfuradora', 'Vulcão', 'Furacão', 'Chuva de Aço'],
    ice: ['Cristal', 'Floco', 'Geada', 'Nevasca', 'Lança de gelo', 'Iceberg', 'Era glacial', 'Zero Absoluto'],
    cannon: ['Canhão', 'Canhão de bronze', 'Obus', 'Morteiro', 'Canhão duplo', 'Artilharia', 'Canhão de plasma', 'Sol de Bolso'],
    push: ['Abanador', 'Ventilador', 'Soprador', 'Turbina', 'Vendaval', 'Ciclone', 'Tufão', 'Olho do Furacão'],
    support: ['Tenda', 'Barraca', 'Oficina', 'Armazém', 'Banco', 'Tesouraria', 'Farol dourado', 'Cidadela'],
    mage: ['Aprendiz', 'Feiticeiro', 'Bruxo', 'Amaldiçoador', 'Ceifador de almas', 'Arquimago', 'Grão-mago', 'Senhor do Eclipse'],
    sniper: ['Rifle', 'Rifle com luneta', 'Rifle pesado', 'Fuzil de trilho', 'Laser', 'Feixe iônico', 'Olho cósmico', 'Lua de Plasma'],
  };
  // loja: libera = preço de comprar a torre uma vez na partida; liberaEvo = preço para soltar do 5º estágio em diante
  for (const [k, [libera, liberaEvo]] of Object.entries({ arrow: [0, 20], gun: [20, 30], ice: [15, 25], cannon: [30, 50], sniper: [45, 60], push: [20, 35], support: [40, 70], mage: [60, 100] })) Object.assign(TOWERS[k], { libera, liberaEvo });
  // dinheiro na tela, sempre por aqui: até 99.999 o número inteiro; de 100 mil a 1 milhão, em M com até 2 casas (0,1 M; 0,99 M); daí em diante, 3 algarismos e a letra (1,01 M; 10,1 M; 101 M; depois B, T, Qa, Qi...).
  // Arredonda para baixo, para nunca mostrar mais do que a pessoa tem; preço e o que falta (cima) arredondam para cima, para não parecer que já dá para comprar. O espaço não quebra linha
  const LETRAS = ['M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  const GRANA = (v, cima) => {
    v = Math.max(0, Math.floor(+v || 0)); if (v < 1e5) return String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    if (v < 1e6) { const c = cima ? Math.ceil(v / 1e4) : Math.floor(v / 1e4); if (c < 100) return String(c / 100).replace('.', ',') + '\u00a0M'; v = 1e6; }
    let i = 0, x = v / 1e6; while (x >= 1000 && i < LETRAS.length - 1) { x /= 1000; i++; }
    const casas = x >= 100 ? 0 : x >= 10 ? 1 : 2, n = Math.floor(x * 10 ** casas * (1 + 1e-12)) / 10 ** casas;
    return (x >= 1e4 ? x.toExponential(2) : n.toFixed(casas)).replace('.', ',') + '\u00a0' + LETRAS[i];
  };
  // o número comprido diminui a letra até caber na caixinha dele e na fileira; só mede quando o tamanho do texto muda
  GRANA.cabe = q => {
    const pai = q.parentElement, k = pai.textContent.length + ',' + q.textContent.length + ',' + pai.clientWidth; if (!pai.clientWidth || q.medida === k) return; q.medida = k; q.style.fontSize = '';
    for (let f = parseFloat(getComputedStyle(q).fontSize), min = f * .6; f > min && (q.scrollWidth > q.clientWidth + 1 || pai.scrollWidth > pai.clientWidth + 1); f -= .5) q.style.fontSize = f - .5 + 'px';
  };
  Object.assign(raiz, { TOWERS, ESTAGIOS, GRANA }); globalThis.GRANA = GRANA;
})(globalThis);
