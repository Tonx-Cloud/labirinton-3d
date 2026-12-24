// Som de evolução: cada família tem o seu instrumento e cada estágio (1 a 6) soa mais rico que o anterior.
// flecha = corda dedilhada | metralha = catraca e aço | gelo = sinos de vidro | canhão = tambor e metais | atirador = sintetizador | vento = sopro e flauta | suporte = moedas e caixa registradora | mago = coro e sinos de feitiço
const NOTA = n => 261.63 * 2 ** (n / 12), ESCALA = [0, 4, 7, 12, 16, 19, 24, 28];
export function evolucao(ac, saida, ruido, familia, grau) {
  const g = Math.max(1, Math.min(6, grau)), T0 = ac.currentTime + .01;
  const nota = (f1, f2, dur, tipo, vol, q = 0, corte = 0) => {
    const t = T0 + q, o = ac.createOscillator(), a = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur * .8);
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(vol, t + .006); a.gain.exponentialRampToValueAtTime(.0008, t + dur);
    if (corte) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; o.connect(f).connect(a); } else o.connect(a); a.connect(saida); o.start(t); o.stop(t + dur + .02);
  };
  const chiado = (dur, corte, vol, q = 0, tipo = 'bandpass', Q = 1) => {
    const t = T0 + q, s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = corte; f.Q.value = Q;
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(a).connect(saida); s.start(t, (q * 7.3) % .4); s.stop(t + dur);
  };
  const TOCA = {
    arrow() { // arpejo de corda dedilhada, uma nota a mais por grau; a flecha sai no fim
      const n = 2 + g, p = .075; for (let i = 0; i < n; i++) { const f = NOTA(7 + ESCALA[i]); nota(f, f, .34, 'triangle', .22, i * p); nota(f * 2, f * 2, .12, 'sawtooth', .05, i * p, 3200); chiado(.02, 4200, .12, i * p, 'highpass'); if (g >= 3) nota(f * 1.5, f * 1.5, .26, 'sine', .07, i * p + .02); }
      const fim = n * p; chiado(.16 + g * .03, 2600, .1 + g * .02, fim, 'bandpass', 2); if (g >= 5) for (const k of [0, 4, 7]) nota(NOTA(19 + k), NOTA(19 + k), .7, 'triangle', .1, fim);
      if (g === 6) { nota(NOTA(7), NOTA(31), .5, 'sawtooth', .1, fim, 2400); nota(98, 49, .6, 'sine', .4, fim); }
    },
    gun() { // catraca acelerando e batida de aço
      const n = 3 + g * 2, p = .055 - g * .003; for (let i = 0; i < n; i++) { chiado(.03, 1500 + i * 190, .9, i * p, 'bandpass', 5); nota(150 + i * 22, 120, .035, 'square', .2, i * p); }
      const fim = n * p; for (let i = 0; i < Math.min(4, g); i++) for (const h of [1, 2.41, 3.9]) nota(330 * (1 + i * .335) * h, 330 * (1 + i * .335) * h, .3 / h + g * .04, 'square', .07 / h, fim + i * .07);
      if (g >= 4) { chiado(.3, 700, .3, fim, 'lowpass'); nota(120, 45, .32, 'sine', .4, fim); } if (g === 6) for (let i = 0; i < 12; i++) chiado(.04, 2400 + i * 160, .2, fim + .3 + i * .03, 'bandpass', 3);
    },
    ice() { // sinos de vidro, bem agudos, com eco
      const n = 1 + g; for (let i = 0; i < n; i++) { const f = NOTA(24 + [0, 7, 12, 16, 19, 24, 28][i]), q = i * .09; for (const [h, v] of [[1, .14], [2.76, .05], [5.4, .022]]) nota(f * h, f * h * .998, (.5 + g * .07) / Math.sqrt(h), 'sine', v, q); if (g >= 3) nota(f, f, .3, 'sine', .045, q + .2); }
      if (g >= 2) chiado(.25 + g * .08, 7000, .05 + g * .012, .05, 'highpass'); if (g >= 5) { nota(NOTA(0), NOTA(12), .9, 'sine', .16, .1); nota(NOTA(7), NOTA(19), .9, 'sine', .1, .16); }
      if (g === 6) for (let i = 0; i < 8; i++) nota(NOTA(48 - i * 2), NOTA(46 - i * 2), .16, 'sine', .05, .65 + i * .045);
    },
    cannon() { // tambor de guerra e metais graves
      for (let i = 0; i < Math.min(4, 1 + Math.floor(g / 2)); i++) { nota(150, 42, .3, 'sine', .55, i * .13); chiado(.12, 420, .3, i * .13, 'lowpass'); }
      const n = 1 + Math.ceil(g / 2) + (g === 6 ? 1 : 0), ini = .1; for (let i = 0; i < n; i++) { const f = NOTA(-12 + [0, 7, 12, 16, 19][i]), q = ini + i * .12, d = i === n - 1 ? .35 + g * .07 : .2; nota(f, f, d, 'sawtooth', .17, q, 700 + g * 230); nota(f * 1.006, f * 1.006, d, 'sawtooth', .1, q, 700 + g * 230); if (g >= 3) nota(f * 1.5, f * 1.5, d, 'sawtooth', .07, q, 900 + g * 200); }
      if (g % 2 === 0) nota(NOTA(12), NOTA(12), .4, 'triangle', .09, ini + n * .12); if (g >= 5) { nota(90, 27, .9, 'sine', .6, ini + n * .12); chiado(.7, 600, .32, ini + n * .12, 'lowpass'); }
    },
    sniper() { // carga elétrica subindo e o apito do disparo
      const d = .18 + g * .05; nota(110, 440 + g * 160, d, 'sawtooth', .1, 0, 1200 + g * 500); if (g >= 2) nota(111, (440 + g * 160) * 1.5, d, 'square', .04, 0, 2200); chiado(d, 1800, .05 + g * .01, 0, 'bandpass', 4);
      for (let i = 0; i < Math.ceil(g / 2); i++) nota(NOTA(33 - i * 5), NOTA(9 - i * 5), .26, 'sine', .16, d + i * .08); for (let i = 0; i < g; i++) nota(NOTA(12 + [0, 3, 7, 10, 14, 19][i]), NOTA(12 + [0, 3, 7, 10, 14, 19][i]), .3 + g * .05, 'triangle', .07, d + .05 + i * .05);
      if (g >= 5) nota(70, 35, .6, 'sine', .45, d); if (g === 6) { nota(NOTA(24), NOTA(36), .8, 'sine', .09, d + .3); nota(NOTA(24) * 1.01, NOTA(36) * 1.01, .8, 'sine', .09, d + .3); }
    },
    push() { // sopro que cresce e flauta subindo; no topo, o assobio do tufão
      const n = 1 + g, p = .1; for (let i = 0; i < n; i++) { const f = NOTA(12 + [0, 2, 7, 9, 14, 19, 21][i]), q = .06 + i * p; nota(f * .94, f, .3 + g * .03, 'sine', .17, q); nota(f * 1.88, f * 2, .2, 'sine', .04, q); chiado(.16, f * 2, .16, q, 'bandpass', 3); }
      const s = .3 + g * .12; for (let i = 0; i < 5; i++) chiado(s * .5, 380 + i * (150 + g * 45), .1 + g * .022, i * s * .18, 'bandpass', 1.6);
      if (g >= 4) { nota(NOTA(0), NOTA(12), .6, 'triangle', .13, n * p); nota(NOTA(7), NOTA(19), .6, 'triangle', .09, n * p); } if (g >= 5) nota(NOTA(24), NOTA(36), .7, 'sine', .07, n * p);
      if (g === 6) { chiado(1, 520, .4, n * p, 'bandpass', .8); nota(120, 38, .8, 'sine', .4, n * p); for (let i = 0; i < 4; i++) nota(NOTA(31 + i % 2 * 3), NOTA(34 - i % 2 * 3), .22, 'sine', .07, n * p + .1 + i * .16); }
    },
    support() { // moedas caindo uma a uma e a gaveta da caixa registradora
      const n = 1 + g; for (let i = 0; i < n; i++) { const f = NOTA(24 + [0, 4, 7, 12, 16, 19, 24][i]), q = i * .08; nota(f, f, .07, 'square', .07, q); nota(f * 1.335, f * 1.335, .3 + g * .03, 'triangle', .15, q + .045); if (g >= 3) nota(f * 2.67, f * 2.67, .14, 'sine', .04, q + .045); }
      const fim = n * .08 + .06; chiado(.07, 1400, .5, fim, 'bandpass', 3); nota(NOTA(36), NOTA(36), .5 + g * .06, 'sine', .12, fim + .07); nota(NOTA(43), NOTA(43), .4 + g * .06, 'sine', .06, fim + .07);
      if (g >= 4) for (const k of [0, 4, 7, 12]) nota(NOTA(12 + k), NOTA(12 + k), .7, 'triangle', .08, fim + .12); if (g === 6) for (let i = 0; i < 10; i++) nota(NOTA(36 + (i * 7) % 12), NOTA(36 + (i * 7) % 12), .1, 'square', .035, fim + .25 + i * .05);
    },
    mage() { // coro que sobe em quintas e, no topo, o feitiço que gira
      const n = 1 + g; for (let i = 0; i < n; i++) { const f = NOTA(6 + [0, 3, 7, 10, 12, 15, 19][i]), q = i * .09; nota(f, f, .5, 'triangle', .13, q); nota(f * 1.5, f * 1.5, .42, 'sine', .08, q + .03); nota(f * 2.01, f * 1.99, .3, 'sine', .05, q + .05); }
      const fim = n * .09; if (g >= 3) for (const k of [0, 3, 7]) nota(NOTA(18 + k), NOTA(18 + k), .7 + g * .05, 'sine', .08, fim); if (g >= 4) { nota(NOTA(6), NOTA(-6), .8, 'sawtooth', .07, fim, 900); chiado(.6, 1400, .08, fim, 'bandpass', 5); }
      if (g === 6) for (let i = 0; i < 10; i++) nota(NOTA(30 + [0, 3, 7, 10][i % 4]), NOTA(30 + [0, 3, 7, 10][i % 4]), .16, 'sine', .06, fim + .2 + i * .06);
    },
  };
  TOCA[familia]();
  if (grau >= 7) { nota(55, 27, 1.8, 'sine', .5, .5); for (const [i, k] of [0, 7, 12, 15, 19].entries()) nota(NOTA(k), NOTA(k), 1.3, 'triangle', .09, .55 + i * .1); chiado(1.4, 900, .12, .5, 'bandpass', 2); } // Lua de Plasma: acorde fundo que fica no ar
}
