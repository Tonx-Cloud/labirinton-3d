// Famílias de torres: números e nome de cada estágio. A simulação usa os números, a tela usa os nomes e os desenhos.
(function (raiz) {
  // XP necessário para evoluir do estágio i para o i+1 (10 XP = dano equivalente à vida de um inimigo comum da horda)
  const XP = [10, 30, 70, 150, 300, 550];
  const TOWERS = {
    arrow: { nome: 'Flecha', letra: 'F', unlock: 1, cost: 25, range: 100, dmg: 7, rate: 0.55, aoe: 0, slow: 0, up: [
      { cost: 15, dmg: 11, rate: 0.5 }, { cost: 30, dmg: 18, rate: 0.45, range: 115 }, { cost: 60, dmg: 30, rate: 0.4, range: 125 },
      { cost: 120, dmg: 48, rate: 0.38, alvos: 2 }, { cost: 250, dmg: 80, rate: 0.36, range: 135 }, { cost: 500, dmg: 135, rate: 0.32, range: 145, alvos: 3 }] },
    gun: { nome: 'Metralha', letra: 'M', unlock: 3, cost: 70, range: 90, dmg: 4, rate: 0.14, aoe: 0, slow: 0, up: [
      { cost: 40, dmg: 6 }, { cost: 70, dmg: 9, rate: 0.12 }, { cost: 110, dmg: 14, rate: 0.1 },
      { cost: 220, dmg: 22, fura: 1 }, { cost: 440, dmg: 34, range: 105 }, { cost: 880, dmg: 52, rate: 0.09, range: 115 }] },
    ice: { nome: 'Gelo', letra: 'G', unlock: 4, cost: 60, range: 90, dmg: 2, rate: 1.0, aoe: 40, slow: 0.5, slowT: 1.5, up: [
      { cost: 30, slow: 0.4, slowT: 2 }, { cost: 55, slow: 0.3, slowT: 2.5, range: 105 }, { cost: 90, slow: 0.2, slowT: 3, range: 120, aoe: 55 },
      { cost: 180, dmg: 20, aoe: 65, quente: 1 }, { cost: 360, dmg: 45, rate: 0.9, range: 135 }, { cost: 720, dmg: 90, slow: 0.15, range: 150, aoe: 80 }] },
    cannon: { nome: 'Canhão', letra: 'C', unlock: 6, cost: 120, range: 120, dmg: 25, rate: 1.4, aoe: 45, slow: 0, up: [
      { cost: 60, dmg: 40 }, { cost: 100, dmg: 65, aoe: 55 }, { cost: 170, dmg: 110, aoe: 65 },
      { cost: 330, dmg: 180, aoe: 70 }, { cost: 650, dmg: 300, range: 135, aoe: 75 }, { cost: 1250, dmg: 520, rate: 1.2, aoe: 85 }] },
    sniper: { nome: 'Atirador', letra: 'A', unlock: 9, cost: 180, range: 260, dmg: 90, rate: 2.0, aoe: 0, slow: 0, up: [
      { cost: 90, dmg: 140 }, { cost: 150, dmg: 220, rate: 1.6 }, { cost: 240, dmg: 380, rate: 1.3 },
      { cost: 460, dmg: 650, fura: 1 }, { cost: 900, dmg: 1100, range: 300 }, { cost: 1700, dmg: 2000, rate: 1.1, range: 340 }] },
    // vento: quase não fere, mas empurra o bicho de volta pelo caminho (empurra = px; 40 px é uma casa)
    push: { nome: 'Vento', letra: 'V', unlock: 5, cost: 90, range: 80, dmg: 3, rate: 1.8, aoe: 0, slow: 0, empurra: 30, up: [
      { cost: 45, empurra: 40 }, { cost: 80, empurra: 50, range: 90 }, { cost: 130, empurra: 55, aoe: 40 },
      { cost: 260, dmg: 20, empurra: 65, rate: 1.6 }, { cost: 520, dmg: 40, empurra: 75, aoe: 60, range: 110 }, { cost: 1000, dmg: 90, empurra: 100, aoe: 80, rate: 1.3 }] },
  };
  for (const d of Object.values(TOWERS)) d.up.forEach((u, i) => { u.xp = XP[i]; });
  const ESTAGIOS = {
    arrow: ['Arco', 'Arco longo', 'Besta', 'Balista', 'Balista gêmea', 'Arco solar', 'Fênix'],
    gun: ['Metralhadora', 'Cano duplo', 'Cano triplo', 'Giratória', 'Perfuradora', 'Vulcão', 'Furacão'],
    ice: ['Cristal', 'Floco', 'Geada', 'Nevasca', 'Lança de gelo', 'Iceberg', 'Era glacial'],
    cannon: ['Canhão', 'Canhão de bronze', 'Obus', 'Morteiro', 'Canhão duplo', 'Artilharia', 'Canhão de plasma'],
    push: ['Abanador', 'Ventilador', 'Soprador', 'Turbina', 'Vendaval', 'Ciclone', 'Tufão'],
    sniper: ['Rifle', 'Rifle com luneta', 'Rifle pesado', 'Fuzil de trilho', 'Laser', 'Feixe iônico', 'Olho cósmico'],
  };
  Object.assign(raiz, { TOWERS, ESTAGIOS });
})(globalThis);
