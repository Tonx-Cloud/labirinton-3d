// O que a tela 2D tinha e a 3D não: passarinho dourado, quarentena, aliado enfeitiçado, defesa quebrada,
// Bombatom e os especiais da torre mãe.
import { X, Z } from './cena.js?v=fab1c5f6fb';
import { PI } from './kit.js?v=fab1c5f6fb';

const NOMES = { flechas: ['Chuva de flechas', '#8ce99a'], misseis: ['Salva de mísseis', '#ffa94d'], gelo: ['Raio de gelo', '#a5d8ff'], meteoro: ['Bombardeio', '#ffc078'], laser: ['Laser perfurante', '#d0bfff'], tornado: ['Tornado', '#fcc2d7'], tudo: ['TUDO DE UMA VEZ!', '#ffd43b'] };
const DUR = 1.1;

export function criaParidade({ fx, corta, ondaFina, texto, epico, som, C, el, chance }) {
  let especiais = [];
  const camada = el('textos'), falas = new Map(), vistas = new Set(), feitico = new Map();

  // plaquinha que anda junto com o bicho (fala do aliado, contagem do passarinho)
  function fala(chave, txt, x, y, z, fundo, cor) {
    if (!chave.startsWith('foge')) return; // sem balão de bicho por cima do tabuleiro: só a contagem de fuga do passarinho
    let n = falas.get(chave); if (!n) { n = document.createElement('div'); n.style.cssText = 'position:absolute;transform:translate(-50%,-100%);font:800 13px system-ui,sans-serif;white-space:nowrap;padding:2px 7px;border-radius:9px;pointer-events:none'; camada.appendChild(n); falas.set(chave, n); }
    const [px, py] = C.projeta(x, y, z); n.style.background = fundo; n.style.color = cor; if (n.textContent !== txt) n.textContent = txt; const m = n.offsetWidth / 2 + 4; n.style.left = Math.max(m, Math.min(C.dims[0] - m, px)) + 'px'; n.style.top = py + 'px'; vistas.add(chave);
  }

  function evento(e, t) {
    if (e.type === 'especial') { especiais.push({ ...e, t0: t }); if (especiais.length > 6) especiais.shift(); som('esp_' + e.qual); if (e.qual === 'tudo') { texto(NOMES.tudo[0], X(e.x), 2.6, Z(e.y), NOMES.tudo[1], 'gde', 1.6); C.treme(.12); } return true; }
    if (e.type === 'bonus') { som('bonus'); epico('★ PASSARINHO DOURADO', '#ffd43b'); texto('derrube antes que fuja: buster triplo', 0, .2, 1.4, '#fff3bf', '', 3); return true; }
    if (e.type === 'premio3') { som('premio3'); epico(e.triplo ? '★ BUSTER TRIPLO!' : '★ PASSARINHO ABATIDO', '#ffd43b'); texto(e.nomes.length ? '+ ' + e.nomes.join('  + ') : 'estoque cheio', 0, .2, 1.4, '#fff3bf', '', 3); if (e.x != null) fx.part.estouro(X(e.x), 2, Z(e.y), 60, ['#ffd43b', '#ffffff', '#ffb800'], { vel: 4, vida: 1.2, tam: .18 }); return true; }
    if (e.type === 'boost' && (e.id === 'tom' || e.id === 'quarentena' || e.id === 'vitamina')) {
      som(e.id);
      if (e.id === 'tom') { fx.chao.onda(0, 0, .5, 15, '#ffc21f', 1.1, { esp: .55 }); fx.chao.onda(0, 0, .5, 15, '#fff3bf', 1.1, { atraso: .05, esp: .12 }); epico('BOMBATOM!', '#ffd43b'); C.treme(.2); } // cada bicho vira poeira de ouro em main.js
      else if (e.id === 'quarentena') epico('⛔ QUARENTENA!', '#b197fc');
      else { epico('🍊 VITAMINA! +5 VIDAS', '#94d82d'); C.tela.vida.value = .5; fx.part.estouro(C.jan.c1 - 10.5, .4, .5, 30, ['#94d82d', '#ffffff'], { vel: 2, sobe: 1.6, vida: 1.2 }); }
      return true;
    }
    return false;
  }

  // passarinho dourado: asas de ouro, contagem até a fuga e anel vermelho nos últimos 6 s
  function dourado(b, y, r, t, asa, monta, V, RUMO) {
    const d = b.d, fim = d.foge <= 6, bate = .25 + .7 * Math.sin(t * 15 + b.fase), q = r * 2.9;
    for (const s of [-1, 1]) asa.poe(monta(b.x + (V ? 0 : s * r * .9), y + r * .4, b.z + (V ? -s * r * .9 : 0), 0, RUMO + (s < 0 ? PI : 0), bate, q), b.fase);
    fx.barra.poe(b.x, y + r * 1.9, b.z, 1.25, .17, d.hp / d.maxhp, '#ffd43b');
    fx.chao.poe(b.x, .06, b.z, .8, fim ? '#ff6b6b' : '#ffd43b', .9, 2); fx.risco.poe(b.x, .1, b.z, b.x, y - r, b.z, '#ffd43b', .07, .6, 1.4);
    fx.topo.poe(b.x, y, b.z, r * 2 + (fim ? .12 * Math.sin(t * 12) : 0), fim ? '#ff6b6b' : '#ffd43b', .9, 0, .1);
    if (Math.random() < .5) fx.part.uma(b.x + (Math.random() - .5) * r * 2, y, b.z + (Math.random() - .5) * r * 2, 0, .2, 0, '#ffe066', { vida: .7, grav: -.8, tam: .12 });
    fala('foge' + d.id, Math.ceil(d.foge) + 's', b.x, y + r * 2.3, b.z, fim ? '#c92a2a' : '#14100acc', '#ffe066');
  }

  // quarentena: grade em volta de quem está preso
  function preso(b, y, r) {
    const q = r * 1.9, alto = y + r * 1.9;
    for (let i = 0; i < 10; i++) { const a = i * PI / 5; fx.risco.poe(b.x + Math.cos(a) * q, .05, b.z + Math.sin(a) * q, b.x + Math.cos(a) * q, alto, b.z + Math.sin(a) * q, '#b197fc', .06, .85, 1.4); }
    fx.topo.poe(b.x, alto, b.z, q, '#b197fc', .9, 0, .08); fx.chao.poe(b.x, .05, b.z, q, '#b197fc', .8, 0, .1);
  }

  // enfeitiçado: anel de aliado, raio na cabeça e a fala de quem virou a casaca
  function aliado(b, y, r, t, topo, multidao) {
    const d = b.d; let t0 = feitico.get(d.id); if (t0 === undefined) feitico.set(d.id, t0 = t); const dt = t - t0, pulso = 1 + .08 * Math.sin(t * 6);
    fx.chao.poe(b.x, .06, b.z, r * 1.6 * pulso, '#22d3ee', 1, 0, .15); fx.chao.poe(b.x, .05, b.z, r * 2.1, '#22d3ee', .45, 1, 1); fx.topo.poe(b.x, y + r * .2, b.z, r * 1.5 * pulso, '#ffffff', .5, 0, .06);
    if (dt < .5 || dt % 2.4 < .18) { const h = dt < .5 ? 2.4 : 1.2; fx.risco.raio(b.x + .25, y + r + h, b.z, b.x, y + r, b.z, '#ffd43b', .13, 1, .35, 5); fx.risco.raio(b.x + .25, y + r + h, b.z, b.x, y + r, b.z, '#ffffff', .05, 1, .2, 5); }
    if (chance(8)) fx.part.uma(b.x + (Math.random() - .5) * r, y, b.z + (Math.random() - .5) * r, 0, .9, 0, '#66e8ff', { vida: .6, grav: 0, tam: .12 });
    if (!multidao || dt < 2.2) fala('aliado' + d.id, dt < 2.2 ? 'tô doido, sai da frente!' : 'aliado', b.x, topo + .25, b.z, dt < 2.2 ? '#ffffffe6' : '#22d3eed9', '#062b33');
  }

  // defesa quebrada pelo aliado: estrela roxa rachando nos pés
  function rachado(b, y, r, t) {
    fx.chao.poe(b.x, .065, b.z, r * 1.85, '#e599f7', .75, 0, .07);
    for (let i = 0; i < 3; i++) { const a = t * 2 + i * PI * 2 / 3; fx.risco.poe(b.x + Math.cos(a) * r * 1.3, y + r * .5, b.z + Math.sin(a) * r * 1.3, b.x + Math.cos(a) * r * 1.9, y - r * .2, b.z + Math.sin(a) * r * 1.9, '#e599f7', .07, .9, 1.6); }
  }

  function golpe(p, e, k, t) {
    const ex = X(e.x), ez = Z(e.y), some = Math.min(1, (1 - k) * 2.5);
    if (p.q === 'flechas') {
      const x = X(p.x), z = Z(p.y), R = p.r / 40; fx.chao.poe(x, .06, z, R, '#51cf66', .7 * some, 0, .08);
      for (let i = 0; i < 22; i++) { const q = (k - (i % 6) * .07) / .4; if (q < 0) continue; const a = i * 2.4, d = R * Math.sqrt((i + .5) / 22), h = .1 + 4 * (1 - Math.min(1, q)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; fx.risco.poe(px + .08, h + .6, pz, px, h, pz, '#b2f2bb', .06, some, 1.6, 1); }
    } else if (p.q === 'misseis') {
      for (let i = 0; i < 8; i++) {
        const [ax, ay] = p.ate[i % p.ate.length], x = X(ax), z = Z(ay), lado = (i % 2 ? 1 : -1) * (.6 + i * .18), dx = x - ex, dz = z - ez, l = Math.hypot(dx, dz) || 1, mx = ex + dx / 2 - dz / l * lado, mz = ez + dz / 2 + dx / l * lado, q = Math.max(0, Math.min(1, (k - i * .025) / .55));
        const em = s => [(1 - s) ** 2 * ex + 2 * (1 - s) * s * mx + s * s * x, (1 - s) ** 2 * 1.8 + 2 * (1 - s) * s * 3.4 + s * s * .35, (1 - s) ** 2 * ez + 2 * (1 - s) * s * mz + s * s * z];
        if (q < 1) { let a = em(Math.max(0, q - .3)); for (let j = 1; j <= 4; j++) { const v = em(Math.max(0, q - .3 + j * .075)); fx.risco.poe(...a, ...v, j < 4 ? '#dee2e6' : '#ff7a1a', .05 + j * .025, .9, 1.5); a = v; } fx.topo.poe(...em(q), .13, '#ffd43b', 1, 1, 1.4); }
        else if (!e['boom' + i]) { e['boom' + i] = 1; fx.chao.onda(x, z, .1, .65, '#ffd43b', .4); fx.part.estouro(x, .35, z, 9, ['#ff922b', '#ffd43b', '#ffffff'], { vel: 2.2, vida: .4, tam: .15 }); }
      }
    } else if (p.q === 'gelo') {
      const g = Math.min(1, k / .2), x = ex + (X(p.x2) - ex) * g, z = ez + (Z(p.y2) - ez) * g;
      fx.risco.poe(ex, .5, ez, x, .5, z, '#74c0fc', 1.3, .2 * some, 1.2); fx.risco.poe(ex, .5, ez, x, .5, z, '#a5d8ff', .38, .6 * some, 1.6); fx.risco.poe(ex, .5, ez, x, .5, z, '#ffffff', .09, some, 2);
      if (chance(60)) { const s = Math.random() * g; fx.part.uma(ex + (X(p.x2) - ex) * s + (Math.random() - .5), .3, ez + (Z(p.y2) - ez) * s + (Math.random() - .5), 0, .6, 0, '#e7f5ff', { vida: .7, grav: -1, tam: .15 }); }
    } else if (p.q === 'meteoro') {
      const x = X(p.x), z = Z(p.y), R = p.r / 40;
      if (k < .45) { const q = k / .45, h = .3 + 6 * (1 - q * q); fx.chao.poe(x, .06, z, R, '#ff922b', .7 * q, 0, .08); fx.risco.poe(x, h + 1.4, z, x, h, z, '#ff922b', .42, .7, 1.6, 1); fx.topo.poe(x, h, z, .34, '#7a3b12', 1, 1, 1); fx.topo.poe(x, h, z, .42, '#ffa94d', .9, 0, .2); }
      else if (!e.boom) { e.boom = 1; fx.chao.onda(x, z, .3, R * 1.15, '#ffd43b', .6, { esp: .3 }); fx.chao.onda(x, z, .2, R, '#ff922b', .5, { tipo: 1, esp: 1.2, forca: .6 }); fx.part.estouro(x, .4, z, 34, ['#ff922b', '#ffd43b', '#ffffff'], { vel: 3.6, sobe: 1.2, vida: .7, tam: .2 }); C.treme(.14); }
    } else if (p.q === 'laser') {
      const x = X(p.x2), z = Z(p.y2), l = 1 + .18 * Math.sin(k * 60);
      fx.risco.poe(ex, .7, ez, x, .45, z, '#9775fa', .62 * l, .3 * some, 1.4); fx.risco.poe(ex, .7, ez, x, .45, z, '#b197fc', .24 * l, .7 * some, 1.8); fx.risco.poe(ex, .7, ez, x, .45, z, '#ffffff', .07, some, 2.4);
      fx.topo.poe(X(p.ax), .5, Z(p.ay), .25 + .6 * k, '#e5dbff', some, 0, .2);
    } else if (p.q === 'tornado') {
      const x = X(p.x), z = Z(p.y), R = p.r / 40, forte = Math.min(1, (1 - k) * 2.5, k * 6);
      for (let i = 0; i < 6; i++) { const a0 = k * (16 - i * 1.6) + i * 1.7, h = .1 + i * .28, r = R * (.18 + .16 * i); let a = null; for (let j = 0; j <= 9; j++) { const g = a0 + j * .43, v = [x + Math.cos(g) * r, h + j * .02, z + Math.sin(g) * r]; if (a) fx.risco.poe(...a, ...v, i % 2 ? '#ffffff' : '#f783ac', .09 - i * .008, forte * (.9 - i * .09), 1.5); a = v; } }
    }
  }

  function quadro(t) {
    especiais = especiais.filter(e => t - e.t0 < DUR);
    for (const e of especiais) {
      const k = (t - e.t0) / DUR;
      if (e.qual === 'tudo' && !e.anel) { e.anel = 1; ondaFina(X(e.x), Z(e.y), e.alc / 40, '#ffd43b'); }
      corta({ x: X(e.x), z: Z(e.y) }, e.alc / 40);
      for (const p of e.partes) golpe(p, e, k, t);
    }
    corta();
  }
  // no fim do quadro: some quem não apareceu
  function limpa() { for (const [k, n] of falas) if (!vistas.has(k)) { n.remove(); falas.delete(k); } vistas.clear(); }
  function zera() { especiais = []; feitico.clear(); vistas.clear(); limpa(); }
  return { evento, dourado, preso, aliado, rachado, quadro, limpa, zera };
}
