// Efeitos: partículas, riscos (tiros, raios, elos), ondas no chão, colunas de luz, barras e selos.
// Tudo em lote: cada tipo de efeito é um único desenho para a placa de vídeo, não importa quantos sejam.
import { T, uni, PI2, CALMO } from './kit.js?v=412d719eb8';
const hex = {}; const cor = c => hex[c] || (hex[c] = new T.Color(c));
const instAttr = (g, nome, n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(nome, a); return a; };
const plano = () => { const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); return g; };
const envia = (g, attrs, n) => { g.instanceCount = n; for (const a of attrs) { a.clearUpdateRanges(); if (n) { a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } } };

// ---------- partículas: o processador só diz onde nasce; o movimento é conta da placa de vídeo ----------
// no quadro de perto os efeitos quase somem: o bicho é que importa
export const forca = { value: 1 };
// corte = [x, z, raio] do alcance de quem soltou o efeito, ou null: o que cairia fora desse círculo não aparece (partícula, risco e marca)
const SEM = [0, 0, 0], FORA = 'if(vK.z>0.&&distance(vQ,vK.xy)>vK.z)discard;';
export class Particulas {
  constructor(cena, max = 7000) {
    this.max = max; this.i = 0; this.taxa = 1; this.k = 1; this.dose = 1; // k = força da luz, dose = quantidade: caem quando há muito tiro
    const g = this.g = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.p = at('position', 3); this.v = at('vel', 3); this.c = at('cor', 4); this.d = at('dado', 4); this.e = at('jeito', 2); this.q = at('corte', 3); this.corte = null; this.u = { uT: uni.uT, uEsc: { value: 900 }, uF: forca };
    this.d.array.fill(-99); this.sujo = [max, 0];
    const m = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 vel,corte;attribute vec4 cor,dado;attribute vec2 jeito;uniform float uT,uEsc,uF;varying vec4 vC;varying float vA;
       void main(){float t=uT-dado.x,k=t/dado.y;if(t<0.||k>1.||dado.y<=0.){gl_Position=vec4(9.);gl_PointSize=0.;return;}
       vec3 p=position+vel*(1.-exp(-jeito.y*t))/jeito.y+vec3(0.,.5*dado.w*t*t,0.);if(p.y<.03&&dado.w<0.)p.y=.03;if(corte.z>0.&&distance(p.xz,corte.xy)>corte.z){gl_Position=vec4(9.);gl_PointSize=0.;return;}
       vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(dado.z*(jeito.x>.5?1.-k*.75:1.+k*1.6)*uEsc/-m.z,160.);vC=vec4(cor.rgb,cor.a*(1.-k*k)*smoothstep(0.,.06,k)*uF);vA=jeito.x;}`,
      fragmentShader: `varying vec4 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=vC.a*(vA>.5?pow(1.-d,1.6):(1.-d)*.8);vec3 c=vC.rgb*(vA>.5?1.+1.4*(1.-d):1.);gl_FragColor=vec4(c*a,a*(1.-vA));}` });
    const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; cena.add(o);
  }
  // brilho 1 = luz que soma; 0 = fumaça, poeira
  uma(...a) { if (this.dose < 1 && Math.random() > this.dose) return; this.nasce(...a); }
  nasce(x, y, z, vx, vy, vz, c, { vida = .6, tam = .12, grav = -3, brilho = 1, freio = 2.5, alfa = 1, atraso = 0, forca = 1.5 } = {}) {
    const i = this.i, k = cor(c); this.i = (i + 1) % this.max; this.sujo[0] = Math.min(this.sujo[0], i); this.sujo[1] = Math.max(this.sujo[1], i + 1);
    this.p.setXYZ(i, x, y, z); this.v.setXYZ(i, vx, vy, vz); const f = brilho ? forca : 1; this.c.setXYZW(i, k.r * f, k.g * f, k.b * f, alfa * this.k); this.d.setXYZW(i, uni.uT.value + atraso, vida, tam, grav); this.e.setXY(i, brilho, freio); this.q.setXYZ(i, ...(this.corte || SEM));
  }
  estouro(x, y, z, n, c, o = {}) {
    n = Math.ceil(n * this.taxa * this.dose); const f = o.vel ?? 2.4, cs = Array.isArray(c) ? c : [c];
    for (let i = 0; i < n; i++) { const a = Math.random() * PI2, s = Math.random() * (o.chato ? .35 : 1.4) - (o.chato ? 0 : .3), q = f * (.35 + Math.random() * .65), r = o.raio || 0; this.nasce(x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a) * q, s * q + (o.sobe || 0), Math.sin(a) * q, cs[i % cs.length], { ...o, vida: (o.vida || .6) * (.6 + Math.random() * .6), tam: (o.tam || .12) * (.6 + Math.random() * .7) }); }
  }
  envia() { if (this.sujo[1] <= this.sujo[0]) return; const [a, b] = this.sujo; for (const t of [this.p, this.v, this.c, this.d, this.e, this.q]) { t.clearUpdateRanges(); t.addUpdateRange(a * t.itemSize, (b - a) * t.itemSize); t.needsUpdate = true; } this.sujo = [this.max, 0]; }
}

// ---------- riscos: faixas de A até B sempre viradas para a câmera ----------
export class Riscos {
  constructor(cena, max = 900, porCima) { // porCima: cor cheia e na frente de tudo, para aviso que não pode sumir atrás dos bichos
    this.max = max; this.n = 0; this.k = 1; const g = this.g = plano(); this.a = instAttr(g, 'pa', max, 3); this.b = instAttr(g, 'pb', max, 3); this.c = instAttr(g, 'cor', max, 4); this.l = instAttr(g, 'larg', max, 2); this.q = instAttr(g, 'corte', max, 3); this.corte = null;
    const m = new T.ShaderMaterial({ uniforms: { uF: forca }, transparent: true, depthWrite: false, depthTest: !porCima, blending: porCima ? T.NormalBlending : T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `uniform float uF;attribute vec3 pa,pb,corte;attribute vec4 cor;attribute vec2 larg;varying vec4 vC;varying vec2 vUv,vQ;varying vec3 vK;varying float vB;void main(){vQ=mix(pa.xz,pb.xz,uv.x);vK=corte;vec4 a=viewMatrix*vec4(pa,1.),b=viewMatrix*vec4(pb,1.);vec2 d=normalize(b.xy-a.xy+vec2(1e-5));vec4 p=mix(a,b,uv.x);p.xy+=vec2(-d.y,d.x)*(uv.y-.5)*larg.x+d*(uv.x-.5)*larg.x*.5;gl_Position=projectionMatrix*p;vC=vec4(cor.rgb,cor.a*uF);vUv=uv;vB=larg.y;}`,
      fragmentShader: porCima ? 'varying vec4 vC;void main(){gl_FragColor=vec4(vC.rgb,1.);}' : `varying vec4 vC;varying vec2 vUv,vQ;varying vec3 vK;varying float vB;void main(){${FORA}float d=abs(vUv.y-.5)*2.;float q=pow(max(0.,1.-d),1.5);float cauda=mix(1.,vUv.x*vUv.x,vB);vec3 c=mix(vC.rgb,vec3(1.)*max(vC.r,max(vC.g,vC.b)),smoothstep(.62,.95,1.-d));gl_FragColor=vec4(c*q*cauda*vC.a,1.);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = porCima ? 19 : 7; cena.add(o);
  }
  zera() { this.n = 0; }
  // cauda 1 = some na direção de A (rastro); 0 = feixe inteiro
  poe(ax, ay, az, bx, by, bz, c, larg = .1, alfa = 1, forca = 2, cauda = 0) { const i = this.n; if (i >= this.max) return; this.n++; const k = cor(c); this.a.setXYZ(i, ax, ay, az); this.b.setXYZ(i, bx, by, bz); this.c.setXYZW(i, k.r * forca, k.g * forca, k.b * forca, alfa * this.k); this.l.setXY(i, larg, cauda); this.q.setXYZ(i, ...(this.corte || SEM)); }
  raio(ax, ay, az, bx, by, bz, c, larg = .09, alfa = 1, treme = .22, n = 5) { let x = ax, y = ay, z = az; for (let i = 1; i <= n; i++) { const p = i / n, t = i < n ? treme : 0, X = ax + (bx - ax) * p + (Math.random() - .5) * t, Y = ay + (by - ay) * p + (Math.random() - .5) * t, Z = az + (bz - az) * p + (Math.random() - .5) * t; this.poe(x, y, z, X, Y, Z, c, larg, alfa, 2.4); x = X; y = Y; z = Z; } }
  envia() { envia(this.g, [this.a, this.b, this.c, this.l, this.q], this.n); }
}

// ---------- marcas deitadas no chão: 0 anel, 1 mancha de luz, 2 quadrado tracejado, 3 alcance da torre, 4 casa cheia, 5 anel fino sem miolo ----------
export class Marcas {
  constructor(cena, max = 800, porCima = false) {
    this.max = max; this.n = 0; const g = this.g = plano(); this.p = instAttr(g, 'onde', max, 4); this.c = instAttr(g, 'cor', max, 4); this.t = instAttr(g, 'tipo', max, 2); this.q = instAttr(g, 'corte', max, 3); this.corte = null;
    const m = new T.ShaderMaterial({ uniforms: { uT: uni.uT, uF: forca }, transparent: true, depthWrite: false, depthTest: !porCima, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `uniform float uF;attribute vec4 onde,cor;attribute vec2 tipo;attribute vec3 corte;varying vec4 vC;varying vec2 vP,vT,vQ;varying vec3 vK;varying float vR;void main(){vP=(uv-.5)*2.;vK=corte;vQ=onde.xz+vP*onde.w;vC=vec4(cor.rgb,cor.a*(.4+.6*uF));vT=tipo;vR=onde.w;gl_Position=projectionMatrix*viewMatrix*vec4(onde.x+vP.x*onde.w,onde.y,onde.z+vP.y*onde.w,1.);}`,
      fragmentShader: `uniform float uT;varying vec4 vC;varying vec2 vP,vT,vQ;varying vec3 vK;varying float vR;void main(){${FORA}float d=length(vP),a=0.;
       if(vT.x<.5){float w=min(.45,vT.y/vR);a=smoothstep(1.,1.-w*.4,d)*smoothstep(1.-w*2.2,1.-w*.6,d)+.14*smoothstep(.3,1.,d)*step(d,1.);}
       else if(vT.x<1.5)a=pow(max(0.,1.-d),vT.y);
       else if(vT.x<2.5){vec2 q=abs(vP);float m=max(q.x,q.y);a=step(.86,m)*step(.5,fract((q.x>q.y?vP.y:vP.x)*3.+uT*2.));}
       else if(vT.x<4.5&&vT.x>3.5)a=step(max(abs(vP.x),abs(vP.y)),.94);
       else if(vT.x>4.5)a=1.-smoothstep(vT.y*.5,vT.y,abs(d-1.+vT.y/vR)*vR);
       else{float w=.05/vR;a=smoothstep(1.,1.-w,d)*smoothstep(1.-w*2.4,1.-w,d)+.022*step(d,1.);}
       gl_FragColor=vec4(vC.rgb*a*vC.a,1.);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = porCima ? 8 : 2; cena.add(o); this.vivas = []; this.k = 1; this.luz = this.grande = 1; // k = força da onda que nasce, luz = da marca posta agora, grande = dos arcos que varrem o tabuleiro
  }
  zera() { this.n = 0; }
  poe(x, y, z, raio, c, alfa = 1, tipo = 0, esp = .1, forca = 1.6) { const i = this.n; if (i >= this.max) return; this.n++; const k = cor(c); this.p.setXYZW(i, x, y, z, raio); this.c.setXYZW(i, k.r * forca, k.g * forca, k.b * forca, alfa * this.luz); this.t.setXY(i, tipo, esp); this.q.setXYZ(i, ...(this.corte || SEM)); }
  // onda que cresce e some sozinha
  onda(x, z, r0, r1, c, dur = .6, o = {}) { this.vivas.push({ x, z, r0, r1, c, dur, t0: uni.uT.value + (o.atraso || 0), y: o.y ?? .05, esp: o.esp ?? .16, tipo: o.tipo ?? 0, forca: (o.forca ?? 2) * (CALMO.matches && r1 > 5 ? .3 : 1) * this.k * (r1 > 2.6 && o.tipo !== 5 ? this.grande : 1), corte: this.corte }); if (this.vivas.length > 160) this.vivas.shift(); }
  vive(t) { this.vivas = this.vivas.filter(v => t - v.t0 < v.dur); for (const v of this.vivas) { const k = (t - v.t0) / v.dur; if (k < 0) continue; const e = 1 - (1 - k) ** 3; this.corte = v.corte; this.poe(v.x, v.y, v.z, v.r0 + (v.r1 - v.r0) * e, v.c, 1 - k, v.tipo, v.tipo === 1 ? v.esp : v.esp * (1 - k * .6), v.forca); } this.corte = null; }
  envia() { envia(this.g, [this.p, this.c, this.t, this.q], this.n); }
}

// ---------- barras de vida e de XP: sempre de frente e por cima de tudo ----------
export class Barras {
  constructor(cena, max = 600) {
    this.max = max; this.n = 0; const g = this.g = plano(); this.p = instAttr(g, 'onde', max, 3); this.t = instAttr(g, 'tam', max, 3); this.c = instAttr(g, 'cor', max, 3);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false,
      vertexShader: `attribute vec3 onde,tam,cor;varying vec2 vP;varying vec3 vT,vC;void main(){vP=(uv-.5)*tam.xy;vT=tam;vC=cor;vec4 m=viewMatrix*vec4(onde,1.);m.xy+=vP;gl_Position=projectionMatrix*m;}`,
      fragmentShader: `varying vec2 vP;varying vec3 vT,vC;void main(){vec2 h=vT.xy*.5;float r=h.y;vec2 q=abs(vP)-h+r;float d=length(max(q,0.))-r;if(d>0.)discard;float b=vT.y*.2;vec3 c=vec3(.006,.008,.012);if(d<-b){float x=(vP.x+h.x-b)/(vT.x-2.*b);c=x<vT.z?vC*(1.+.5*smoothstep(-h.y,h.y,vP.y)):vec3(.045,.05,.06);}gl_FragColor=vec4(c,1.);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 20; cena.add(o);
  }
  zera() { this.n = 0; }
  poe(x, y, z, w, h, f, c) { const i = this.n; if (i >= this.max) return; this.n++; const k = cor(c); this.p.setXYZ(i, x, y, z); this.t.setXYZ(i, w, h, Math.max(0, Math.min(1, f))); this.c.setXYZ(i, k.r, k.g, k.b); }
  envia() { envia(this.g, [this.p, this.t, this.c], this.n); }
}

// ---------- selos: antídoto, torre apagada, nível baixado, número da fusão ----------
export class Selos {
  constructor(cena, max = 900) {
    const N = 9, K = 128, cv = document.createElement('canvas'); cv.width = cv.height = N * K; const g2 = cv.getContext('2d'); this.idx = {}; let i = 0;
    const cel = (nome, f) => { const x = i % N, y = Math.floor(i / N); this.idx[nome] = i++; g2.save(); g2.translate(x * K + K / 2, y * K + K / 2); f(g2); g2.restore(); };
    const disco = (g, c, borda = '#0b1015') => { g.beginPath(); g.arc(0, 0, 54, 0, PI2); g.fillStyle = c; g.fill(); g.lineWidth = 9; g.strokeStyle = borda; g.stroke(); };
    const texto = (g, t, tam, c, y = 5) => { g.font = `900 ${tam}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, 0, y); };
    for (const [id, a] of Object.entries(ANTIDOTOS)) cel(id, g => { disco(g, a.cor); texto(g, a.letra, 84, '#0b1015'); });
    cel('off', g => { disco(g, '#1a1330', '#c9b2ff'); g.beginPath(); g.moveTo(10, -40); g.lineTo(-24, 8); g.lineTo(-2, 8); g.lineTo(-10, 42); g.lineTo(26, -10); g.lineTo(3, -10); g.closePath(); g.fillStyle = '#ffe45c'; g.fill(); });
    cel('down', g => { disco(g, '#e8590c', '#fff'); g.beginPath(); g.moveTo(-28, -14); g.lineTo(28, -14); g.lineTo(0, 30); g.closePath(); g.fillStyle = '#fff'; g.fill(); });
    cel('evolui', g => { disco(g, '#ffd43b'); g.beginPath(); g.moveTo(-30, 12); g.lineTo(0, -32); g.lineTo(30, 12); g.lineTo(12, 12); g.lineTo(12, 32); g.lineTo(-12, 32); g.lineTo(-12, 12); g.closePath(); g.fillStyle = '#0b1015'; g.fill(); });
    cel('turbo', g => { disco(g, '#ff922b'); texto(g, '»', 104, '#0b1015', -4); });
    for (const [k, c] of Object.entries({ arrow: '#51cf66', gun: '#ced4da', ice: '#4dabf7', cannon: '#ff922b', sniper: '#b197fc', push: '#f783ac', mage: '#e0315f' })) cel('res-' + k, g => { g.beginPath(); g.moveTo(0, -54); g.lineTo(46, -36); g.lineTo(40, 22); g.lineTo(0, 56); g.lineTo(-40, 22); g.lineTo(-46, -36); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 9; g.strokeStyle = '#0b1015'; g.stroke(); texto(g, { arrow: 'F', gun: 'M', ice: 'G', cannon: 'C', sniper: 'A', push: 'V', mage: 'B' }[k], 64, '#0b1015'); });
    for (let n = 1; n <= 24; n++) cel('+' + n, g => { g.beginPath(); g.roundRect(-58, -36, 116, 72, 34); g.fillStyle = '#ffd43b'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0b1015'; g.stroke(); texto(g, '+' + n, 58, '#0b1015', 4); });
    cel('evo', g => { g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fillStyle = '#22c55e'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#06361a'; g.stroke(); g.beginPath(); g.moveTo(0, -38); g.lineTo(34, 0); g.lineTo(14, 0); g.lineTo(14, 34); g.lineTo(-14, 34); g.lineTo(-14, 0); g.lineTo(-34, 0); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); }); // já dá para evoluir
    cel('max', g => { g.beginPath(); g.roundRect(-60, -33, 120, 66, 18); g.fillStyle = '#ffd43b'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#4a3300'; g.stroke(); texto(g, 'MAX', 52, '#241a00', 4); });
    for (let n = 1; n <= 5; n++) cel('g' + n, g => { g.beginPath(); g.roundRect(-60, -24, 120, 48, 22); g.fillStyle = '#0b1015'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#f4f8fc'; g.stroke(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-42 + i * 21, 0, 8, 0, PI2); g.fillStyle = i < n ? '#ffd43b' : '#3b4754'; g.fill(); } });
    cel('nuvem', g => { disco(g, '#2b1757', '#b197fc'); texto(g, '☁', 78, '#e5dbff', 0); });
    cel('lerda', g => { disco(g, '#0b3a5e', '#74c0fc'); texto(g, '½', 88, '#e7f5ff', 4); }); // atira na metade do ritmo
    cel('antigelo', g => { disco(g, '#e7f5ff', '#1c7ed6'); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#1c7ed6'; g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * 34, d = Math.sin(a) * 34; g.moveTo(-c, -d); g.lineTo(c, d); } g.stroke(); g.lineWidth = 15; g.strokeStyle = '#f03e3e'; g.beginPath(); g.moveTo(-36, 36); g.lineTo(36, -36); g.stroke(); });
    cel('semmagia', g => { g.beginPath(); g.moveTo(0, -56); g.lineTo(48, -36); g.lineTo(42, 20); g.lineTo(0, 57); g.lineTo(-42, 20); g.lineTo(-48, -36); g.closePath(); g.fillStyle = '#e8d9ff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#5f3dc4'; g.stroke(); texto(g, 'M', 62, '#5f3dc4', 2); g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = '#f03e3e'; g.beginPath(); g.moveTo(-34, 34); g.lineTo(34, -34); g.stroke(); }); // à prova de magia
    cel('maldito', g => { disco(g, '#5f1f7a', '#e599f7'); texto(g, '↺', 84, '#ffffff', 2); });
    cel('sub', g => { disco(g, '#ffd43b'); texto(g, '★', 78, '#4a3300', 2); });
    cel('apoio', g => { disco(g, '#38d9a9'); texto(g, '$', 88, '#062a20'); });
    for (const [k, [ic, c]] of Object.entries({ gelo: ['❄', '#66e4ff'], turbo: ['⚡', '#ffa94d'], bomba: ['💊', '#ff7b7b'], magia: ['✨', '#e599f7'], tom: ['💣', '#ffd43b'], quarentena: ['⛔', '#b197fc'], vitamina: ['🍊', '#94d82d'] })) cel('premio-' + k, g => { disco(g, '#10161d', c); texto(g, ic, 62, c); });
    // reforços: desenhos grandes e sem disco, para se ler no celular
    const forma = (g, pontos, c) => { g.beginPath(); pontos.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#1a0f00'; g.stroke(); g.fillStyle = c; g.fill(); };
    cel('rf-raio', g => forma(g, [[12, -56], [-34, 8], [-6, 8], [-14, 56], [36, -12], [6, -12], [30, -56]], '#ffe23b'));
    cel('rf-remedio', g => { g.rotate(-Math.PI / 4); g.beginPath(); g.roundRect(-58, -27, 116, 54, 27); g.lineWidth = 16; g.strokeStyle = '#1a0508'; g.stroke(); g.fillStyle = '#ffffff'; g.fill(); g.beginPath(); g.roundRect(-58, -27, 58, 54, [27, 0, 0, 27]); g.fillStyle = '#ff2a3d'; g.fill(); });
    cel('rf-preso', g => { g.beginPath(); g.arc(0, 0, 52, 0, PI2); g.fillStyle = '#e03131'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-33, -11, 66, 22); });
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    this.max = max; this.n = 0; const g = this.g = plano(); this.p = instAttr(g, 'onde', max, 4); this.q = instAttr(g, 'qual', max, 2);
    const m = new T.ShaderMaterial({ uniforms: { t: { value: tx } }, transparent: true, depthWrite: false, depthTest: false, vertexShader: `attribute vec4 onde;attribute vec2 qual;varying vec2 vUv;varying float vA;void main(){float i=qual.x;vUv=(vec2(mod(i,${N}.),${N - 1}.-floor(i/${N}.))+uv)/${N}.;vA=qual.y;vec4 m=viewMatrix*vec4(onde.xyz,1.);m.xy+=(uv-.5)*onde.w;gl_Position=projectionMatrix*m;}`, fragmentShader: `uniform sampler2D t;varying vec2 vUv;varying float vA;void main(){vec4 c=texture2D(t,vUv);gl_FragColor=vec4(c.rgb*.95,c.a*vA);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 21; cena.add(o); this.m = o;
  }
  zera() { this.n = 0; }
  poe(nome, x, y, z, tam, alfa = 1) { const i = this.n; if (i >= this.max || !(nome in this.idx)) return; this.n++; this.p.setXYZW(i, x, y, z, tam); this.q.setXY(i, this.idx[nome], alfa); }
  envia() { envia(this.g, [this.p, this.q], this.n); }
}

// ---------- bolhas de escudo e fantasmas ----------
export const matEscudo = () => new T.ShaderMaterial({ uniforms: { uT: uni.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `attribute vec4 inst;varying vec3 vN,vV,vP;varying float vF;void main(){vP=position;vF=inst.x;vec4 m=viewMatrix*instanceMatrix*vec4(position,1.);vN=normalize((viewMatrix*instanceMatrix*vec4(normal,0.)).xyz);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform float uT;varying vec3 vN,vV,vP;varying float vF;void main(){float f=pow(1.-clamp(dot(normalize(vN),normalize(vV)),0.,1.),2.2);vec2 q=vec2(atan(vP.x,vP.z)*3.,vP.y*5.);vec2 h=abs(fract(q+vec2(step(1.,mod(q.y,2.))*.5,0.))-.5);float g=smoothstep(.42,.5,max(h.x,h.y));float p=.5+.5*sin(vP.y*6.-uT*5.+vF);gl_FragColor=vec4(vec3(.32,.72,1.)*(f*2.2+g*(.18+.35*p)+.1),1.);}` });
export const matFantasma = () => new T.ShaderMaterial({ uniforms: { uT: uni.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `attribute vec4 inst;attribute vec3 color;varying vec3 vN,vV,vC;varying float vY;void main(){vC=color;vec4 w=instanceMatrix*vec4(position,1.);vY=w.y+inst.x;vec4 m=viewMatrix*w;vN=normalize((viewMatrix*instanceMatrix*vec4(normal,0.)).xyz);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform float uT;varying vec3 vN,vV,vC;varying float vY;void main(){float f=pow(1.-min(1.,abs(dot(normalize(vN),normalize(vV)))),1.8);float l=.65+.35*sin(vY*30.-uT*7.);gl_FragColor=vec4(mix(vC,vec3(.5,.95,1.),.7)*(f*.85+.05)*l,1.);}` });

// contorno dos inimigos: a própria malha um pouco inchada, vista por dentro. A grossura é medida na tela; frente = 0 desenha só em volta do grupo, outro valor separa um bicho do vizinho
export const matContorno = (c, larg, frente) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(c) }, larg: { value: larg }, frente: { value: frente } }, side: T.BackSide, transparent: true, depthWrite: frente !== 0,
  vertexShader: `uniform float larg,frente;void main(){mat4 mv=viewMatrix*instanceMatrix;vec4 m=mv*vec4(position,1.);vec3 n=(mv*vec4(normal,0.)).xyz;m.xy+=normalize(n.xy+vec2(1e-5))*larg;m.z+=frente;gl_Position=projectionMatrix*m;}`, fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' });

// ---------- colunas de luz (evolução, fusão, ressurreição) ----------
export class Colunas {
  constructor(cena) { this.l = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, .5, 0), new T.ShaderMaterial({ uniforms: { c: { value: new T.Color() }, a: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform vec3 c;uniform float a;void main(){gl_FragColor=vec4(c*pow(max(0.,1.-vUv.y),1.7)*a*1.6,1.);}' })); m.visible = false; m.renderOrder = 5; cena.add(m); return m; }); this.i = 0; }
  nova(x, z, c, raio = .45, alto = 3, dur = .9) { const m = this.l[this.i++ % 10]; m.position.set(x, 0, z); m.material.uniforms.c.value.set(c); Object.assign(m.userData, { t0: uni.uT.value, raio, alto, dur }); m.visible = true; }
  anda(t) { for (const m of this.l) if (m.visible) { const u = m.userData, k = (t - u.t0) / u.dur; if (k >= 1) { m.visible = false; continue; } const e = Math.min(1, k * 5); m.scale.set(u.raio * (1 - k * .6), u.alto * e, u.raio * (1 - k * .6)); m.material.uniforms.a.value = 1 - k; } }
}

// ---------- névoa do gelo: o desenho do alcance é pintado uma vez numa textura (só refaz quando muda alguma torre de gelo); por quadro é um retângulo só ----------
export class Nevoa {
  constructor(cena) {
    this.cv = document.createElement('canvas'); this.cv.width = 880; this.cv.height = 560; this.tx = new T.CanvasTexture(this.cv); this.chave = '';
    const N = 256, f = document.createElement('canvas'); f.width = f.height = N; const g = f.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 60; i++) { const x = Math.random() * N, y = Math.random() * N, r = 16 + Math.random() * 38; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
    const tf = new T.CanvasTexture(f); tf.wrapS = tf.wrapT = T.RepeatWrapping;
    const m = new T.ShaderMaterial({ uniforms: { t: { value: this.tx }, f: { value: tf }, uT: uni.uT }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vUv;uniform sampler2D t,f;uniform float uT;void main(){vec4 n=texture2D(t,vUv);if(n.r+n.g<.01)discard;vec2 p=vUv*vec2(22.,14.);float s=texture2D(f,p*.13+vec2(uT*.022,uT*.013)).r*texture2D(f,p*.21-vec2(uT*.017,-uT*.026)).r;float a=n.r*(.08+s*1.1)*.5+n.g*.6;gl_FragColor=vec4(vec3(.36,.68,1.),min(a,.34));}` });
    this.m = new T.Mesh(new T.PlaneGeometry(22, 14).rotateX(-Math.PI / 2), m); this.m.position.y = .34; this.m.renderOrder = 3; this.m.visible = false; cena.add(this.m);
  }
  pinta(l) {
    const k = l.map(t => t.col + ',' + t.row + ',' + t.range).join(';'); if (k === this.chave) return; this.chave = k; this.m.visible = l.length > 0; if (!l.length) return;
    // vermelho = densidade da fumaça (mais forte perto da borda), verde = risco do alcance; "lighten" evita que alcances sobrepostos somem e tampem o labirinto
    const g = this.cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 880, 560); g.globalCompositeOperation = 'lighten';
    for (const t of l) { const x = t.col * 40 + 20, y = t.row * 40 + 20, R = t.range, q = g.createRadialGradient(x, y, R * .15, x, y, R); q.addColorStop(0, 'rgb(70,0,0)'); q.addColorStop(.85, 'rgb(215,0,0)'); q.addColorStop(1, 'rgb(0,0,0)'); g.beginPath(); g.arc(x, y, R, 0, PI2); g.fillStyle = q; g.fill(); g.setLineDash([5, 9]); g.strokeStyle = 'rgb(0,150,0)'; g.lineWidth = 1.8; g.stroke(); }
    this.tx.needsUpdate = true;
  }
}
// redemoinho: malha pronta de três braços deitados, repetida em lote (torre de vento e bicho soprado)
export function malhaRedemoinho() {
  const pos = [], idx = []; for (let b = 0; b < 3; b++) for (let i = 0; i <= 14; i++) { const p = i / 14, a = b * PI2 / 3 + p * 2.6, r = .34 + .62 * p, w = .075 * Math.sin(Math.PI * Math.min(1, p * 1.05 + .02)) + .008; for (const s of [-1, 1]) pos.push(Math.cos(a) * (r + w * s), p * .12, -Math.sin(a) * (r + w * s)); if (i) { const n = pos.length / 3; idx.push(n - 4, n - 3, n - 2, n - 3, n - 1, n - 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
export const matRedemoinho = alfa => new T.MeshBasicMaterial({ color: '#ffd9e6', transparent: true, opacity: alfa, depthWrite: false, side: T.DoubleSide });

// ---------- 8º estágio ----------
const RUIDO = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ruido(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,per),b=mod(i.x+1.,per);return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}`;

// bicho preso num cubo de gelo: vidro azulado com as arestas claras, dá para ver o bicho dentro
export class CubosGelo {
  constructor(cena, max = 220) {
    this.max = max; this.n = 0;
    const m = new T.ShaderMaterial({ uniforms: { uT: uni.uT }, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv;varying vec3 vN,vV,vP;void main(){vUv=uv;vP=position;vec4 w=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize((viewMatrix*modelMatrix*instanceMatrix*vec4(normal,0.)).xyz);vV=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`,
      fragmentShader: `uniform float uT;varying vec2 vUv;varying vec3 vN,vV,vP;void main(){vec2 q=abs(vUv-.5)*2.;float aresta=smoothstep(.8,.97,max(q.x,q.y));float f=pow(1.-abs(dot(normalize(vN),vV)),2.);
        float brilho=smoothstep(.06,0.,abs(vUv.x+vUv.y-.62))+.6*smoothstep(.03,0.,abs(vUv.x+vUv.y-.84));vec3 c=mix(vec3(.3,.66,1.),vec3(.93,.99,1.),clamp(aresta+brilho+f*.6,0.,1.));
        gl_FragColor=vec4(c,clamp(.3+f*.25+aresta*.68+brilho*.34,0.,.95));}` });
    this.m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), m, max); this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m.frustumCulled = false; this.m.renderOrder = 13; this.m.count = 0; cena.add(this.m);
  }
  zera() { this.n = 0; }
  poe(matriz) { if (this.n < this.max) this.m.setMatrixAt(this.n++, matriz); }
  envia() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; }
}

// tornado: três funis de vento, um dentro do outro, do chão até a nuvem; o eixo balança como um tubo de verdade
const ALTO_T = 6.2;
const VENTO_V = `uniform float uT,larg,fase;varying vec2 vUv;void main(){vUv=uv;float h=uv.y;float r=(.13+1.32*pow(h,2.1))*larg*(1.+.09*sin(h*23.-uT*14.+fase));
  vec3 p=vec3(position.x*r,h*${ALTO_T.toFixed(1)},position.z*r);p.x+=sin(h*4.2+uT*3.1)*.42*h+sin(h*9.-uT*5.)*.07;p.z+=cos(h*3.4+uT*2.3)*.3*h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const VENTO_F = `uniform float uT,larg,fase,forca,volta;uniform vec3 clara,escura;varying vec2 vUv;${RUIDO}
  void main(){float h=vUv.y;float u=vUv.x*10.+h*volta-uT*11.;float n=ruido(vec2(u,h*7.-uT*.8+fase),10.)*.65+ruido(vec2(u*2.,h*21.-uT*2.),20.)*.35;
    float faixa=smoothstep(.3,.72,n);vec3 c=mix(escura,clara,faixa);float a=(.34+.66*faixa)*forca*smoothstep(0.,.03,h)*(1.-smoothstep(.86,1.,h));gl_FragColor=vec4(c,a);}`;
const NUVEM_F = `uniform float uT,forca;varying vec2 vUv;${RUIDO}
  void main(){vec2 p=(vUv-.5)*2.;float d=length(p),a=atan(p.y,p.x);float u=(a/6.2832+.5)*12.+d*5.-uT*2.4;float n=ruido(vec2(u,d*5.-uT*.6),12.)*.6+ruido(vec2(u*2.,d*11.),24.)*.4;
    float alfa=(1.-smoothstep(.45,1.,d+.3*(.5-n)))*(.45+.55*n)*forca;gl_FragColor=vec4(mix(vec3(.16,.18,.25),vec3(.56,.6,.7),n),alfa);}`;
export class Tornados {
  constructor(cena, max = 8) {
    const tubo = new T.CylinderGeometry(1, 1, 1, 40, 48, true), nuvem = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    this.l = Array.from({ length: max }, () => {
      const g = new T.Group(), mats = [];
      [[1, 0, .5, 16, '#eef3fa', '#8d98ad'], [.68, 2.1, .45, 22, '#c6cedc', '#525c74'], [1.34, 4.4, .18, 10, '#ffffff', '#b9a9c4']].forEach(([larg, fase, forca, volta, clara, escura], i) => {
        const m = new T.ShaderMaterial({ uniforms: { uT: uni.uT, larg: { value: larg }, fase: { value: fase }, forca: { value: forca }, volta: { value: volta }, clara: { value: new T.Color(clara) }, escura: { value: new T.Color(escura) } }, vertexShader: VENTO_V, fragmentShader: VENTO_F, transparent: true, depthWrite: false, side: T.DoubleSide });
        m.userData.cheio = forca; mats.push(m); const o = new T.Mesh(tubo, m); o.frustumCulled = false; o.renderOrder = [15, 14, 16][i]; g.add(o);
      });
      for (const [r, y, forca] of [[1.7, ALTO_T * .93, .42], [1.2, ALTO_T * 1.02, .34]]) { const m = new T.ShaderMaterial({ uniforms: { uT: uni.uT, forca: { value: forca } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NUVEM_F, transparent: true, depthWrite: false, side: T.DoubleSide }); m.userData.cheio = forca; mats.push(m); const o = new T.Mesh(nuvem, m); o.scale.setScalar(r); o.position.y = y; o.frustumCulled = false; o.renderOrder = 17; g.add(o); }
      g.visible = false; cena.add(g); return { g, mats };
    });
  }
  // i = qual dos tornados, forca de 0 a 1 (nasce e morre), tamanho
  poe(i, x, z, forca, tam = 1, luz = 1) { const v = this.l[i]; if (!v) return; v.g.visible = forca > .01; v.g.position.set(x, 0, z); v.g.scale.set(tam * (.4 + .6 * forca), tam * (.3 + .7 * forca), tam * (.4 + .6 * forca)); for (const m of v.mats) m.uniforms.forca.value = m.userData.cheio * forca * luz; }
  zera() { for (const v of this.l) v.g.visible = false; }
}

// ---------- reforços: cada um com o seu desenho no tabuleiro, o nome por um instante e, se dura, uma barra que acaba junto ----------
const REFORCOS = {
  gelo: ['❄', '#8fe6ff', 'bichos parados, chefe mais lento'],
  turbo: ['⚡', '#ffa94d', 'torres atiram em dobro'],
  bomba: ['💊', '#ff7b7b', 'tira 40% da vida (chefe 15%)'],
  magia: ['✨', '#e599f7', 'torres trocando de lugar'],
  tom: ['💣', '#ffd43b', 'varreu o mapa'],
  quarentena: ['⛔', '#b197fc', 'chefe e subchefe presos'],
  vitamina: ['🍊', '#94d82d', 'vidas de volta'],
};
const CSS_REFORCOS = `.rf-nome{position:fixed;z-index:80;pointer-events:none;transform:translate(-50%,0);white-space:nowrap;text-align:center;background:#0b1015f2;border:2px solid var(--c);border-radius:14px;padding:2px 14px 3px;box-shadow:0 0 14px var(--c),0 3px 8px #000a}
.rf-nome b{display:block;color:var(--c);font:900 1em/1.15 system-ui,sans-serif}.rf-nome small{display:block;color:#fff;font:700 .65em/1.2 system-ui,sans-serif}
#textos .rf-barra{position:absolute;transform:translate(-50%,0);display:flex;align-items:center;gap:6px;height:24px;background:#0b1015e6;border:2px solid var(--c);border-radius:13px;padding:0 8px 0 6px}
#textos .rf-barra b{color:#fff;font:900 18px/1 system-ui,sans-serif;white-space:nowrap;min-width:52px}#textos .rf-barra i{flex:1;height:10px;background:#26313d;border-radius:6px;overflow:hidden}#textos .rf-barra u{display:block;height:100%;background:var(--c)}
#textos .rf-barra.fim{border-color:#fff}#textos .rf-barra.fim u{background:#fff}
.rf-voa{position:fixed;z-index:80;left:0;top:0;pointer-events:none;font:900 34px/1 system-ui,sans-serif;color:#94d82d;text-shadow:0 0 6px #000,0 2px 3px #000;transform:translate(-50%,-50%);white-space:nowrap}`;

export function criaReforcos({ fx, C, X, Z, el, TAM, som, bichos, torres, estado }) {
  const css = document.createElement('style'); css.textContent = CSS_REFORCOS; document.head.append(css);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), forte = () => .55 + .45 * TAM.ef.luz; // nem no Mínimo o reforço some
  const barras = {}, totais = {}; let cruzes = [], nomes = [], inicioQ = -9, vidas = null;
  const raioDe = b => b.l ? b.l.r * b.esc : .35;

  // até onde o tabuleiro vai na tela: o nome e a barra ficam na moldura de cima, fora do caminho
  function topo() {
    const j = C.jan, r = C.regiao; let x0 = 9e9, x1 = -9e9, y0 = 9e9;
    for (const x of [j.c0 - 11, j.c1 - 10]) for (const z of [j.r0 - 7, j.r1 - 6]) { const [px, py] = C.projeta(x, 0, z); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); }
    if (!r) return { x: (x0 + x1) / 2, y: Math.max(4, y0), w: x1 - x0 };
    x0 = Math.max(x0, r.x); x1 = Math.min(x1, r.x + r.w); return { x: (x0 + x1) / 2, y: Math.max(r.y + 2, y0), w: x1 - x0 };
  }
  // ponto do tabuleiro (medida da tela do jogo) na página
  const naPagina = (px, py) => { const q = el('c').getBoundingClientRect(), [w, h] = C.dims; return [q.left + px / w * q.width, q.top + py / h * q.height]; };
  // o nome fica acima do tabuleiro, por cima da fileira da horda, para não tapar o caminho; se não houver lugar, encosta no alto da tela
  function nome(id, texto, frase) {
    const [ico, cor, dito] = REFORCOS[id], d = document.createElement('div'); d.className = 'rf-nome'; d.style.setProperty('--c', cor);
    const b = document.createElement('b'), s = document.createElement('small'); b.textContent = ico + ' ' + texto.toUpperCase(); s.textContent = frase || dito; d.append(b, s);
    // fora do body, que no celular é reduzido por transform: aqui as medidas são as da tela de verdade
    d.style.fontSize = Math.max(20, 30 * el('c').getBoundingClientRect().width / C.dims[0]) + 'px'; nomes = nomes.filter(n => n.isConnected); document.documentElement.append(d); const a = topo(), [x, y] = naPagina(a.x, a.y), alto = d.offsetHeight;
    d.style.left = x + 'px'; d.style.top = Math.max(2, y - alto - 2) + nomes.length * (alto + 4) + 'px'; nomes.push(d);
    if (d.animate) d.animate(calmo.matches ? [{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }] : [{ opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, offset: .12 }, { opacity: 1, offset: .82 }, { opacity: 0, scale: .9 }], { duration: 2000, fill: 'forwards' });
    setTimeout(() => d.remove(), 2000);
  }

  // vitamina: os corações saem da saída e sobem para o contador de vidas
  function coracoes(ganho) {
    const alvo = el('s-lives'); if (!alvo) return;
    const de = naPagina(...C.projeta(C.jan.c1 - 10.5, .4, C.gate.s - 6.5));
    const a = alvo.getBoundingClientRect(), para = [a.left + a.width / 2, a.top + a.height / 2];
    const poe = (texto, x, y) => { const d = document.createElement('div'); d.className = 'rf-voa'; d.textContent = texto; d.style.left = x + 'px'; d.style.top = y + 'px'; document.documentElement.append(d); return d; };
    const n = calmo.matches ? 0 : TAM.ef.inteiros ? 6 : 3;
    for (let i = 0; i < n; i++) { const d = poe('♥', 0, 0), meio = [(de[0] + para[0]) / 2 + (i - n / 2) * 22, (de[1] + para[1]) / 2 - 30]; if (!d.animate) { d.remove(); continue; } d.animate([de, meio, para].map(([x, y], k) => ({ left: x + 'px', top: y + 'px', opacity: k === 2 ? .2 : 1, scale: [.9, 1.2, .8][k] })), { duration: 900, delay: i * 90, easing: 'ease-in-out', fill: 'both' }).onfinish = () => d.remove(); }
    setTimeout(() => {
      const d = poe(ganho ? '+' + ganho + ' ♥' : '♥', Math.min(innerWidth - 44, Math.max(44, para[0])), Math.min(innerHeight - 20, a.bottom + 14)); setTimeout(() => d.remove(), 1500);
      if (alvo.animate) alvo.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 9px #94d82d) brightness(1.7)', offset: .25 }, { filter: 'drop-shadow(0 0 7px #94d82d) brightness(1.4)', offset: .7 }, { filter: 'none' }], { duration: 1500 });
    }, n ? 800 : 0);
  }

  function evento(e, t) {
    if (e.type !== 'boost' || !REFORCOS[e.id]) return false;
    const luz = TAM.ef.luz, parado = calmo.matches;
    let frase = null;
    if (e.id !== 'magia') som(e.id); // o Reorganizar toca no evento das torres
    if (e.id === 'gelo') { if (!parado) fx.chao.onda(C.jan.c0 - 10.5, C.gate.e - 6.5, .4, 25, '#bfefff', 1.1, { tipo: 5, esp: .55, forca: 1 + luz }); }
    else if (e.id === 'turbo') { let i = 0; for (const o of torres.values()) { if (i++ >= 90) break; if (!parado) { fx.chao.onda(o.x, o.z, .2, 1.05, '#ffd43b', .55, { tipo: 5, esp: .09, forca: 1 + luz }); fx.part.estouro(o.x, .5, o.z, Math.ceil(6 * TAM.ef.dose), ['#ffd43b', '#ffa94d'], { vel: .8, sobe: 3, vida: .5, tam: .14 }); } } }
    else if (e.id === 'bomba') {
      let i = 0; const max = Math.round(20 + 60 * luz); for (const [id, b] of bichos) { if (b.d.invis) continue; if (i++ >= max) break; cruzes.push({ id, x: b.x, y: b.y || .4, z: b.z, r: raioDe(b), t0: t }); }
      if (!parado) { C.tela.clarao.value = .35 * luz; C.treme(.2); }
    } else if (e.id === 'tom') {
      const onde = (e.onde || []).slice(0, 24).map(([a, b]) => [X(a), Z(b)]);
      if (!parado) { fx.chao.onda(0, 0, .5, 15, '#ffc21f', 1.7, { tipo: 5, esp: .75, forca: 1.3 + luz }); fx.chao.onda(0, 0, .5, 15, '#fff3bf', 1.7, { tipo: 5, esp: .22, atraso: .14, forca: 1.3 + luz }); C.treme(.2); }
      // cada lugar onde caiu um bicho acende quando a onda passa por ele
      for (const [x, z] of onde) if (parado) fx.chao.onda(x, z, .7, .7, '#ffe066', 1.4, { tipo: 5, esp: .12, forca: 1 + luz }); else fx.chao.onda(x, z, .15, 1, '#ffe066', .8, { tipo: 5, esp: .15, atraso: Math.hypot(x, z) / 15 * .6, forca: 1.2 + luz });
    } else if (e.id === 'quarentena') inicioQ = t;
    else if (e.id === 'vitamina') { const s = estado(), ganho = vidas != null && s.lives > vidas ? s.lives - vidas : 0; if (ganho) frase = `+${GRANA(ganho)} ${ganho > 1 ? 'vidas' : 'vida'}`; coracoes(ganho); }
    nome(e.id, e.nome, frase);
    return true;
  }
  const lido = s => { vidas = s.lives; };

  // quanto falta do que dura: perto do fim pisca (com "reduzir movimento", só fica branco)
  const acabando = b => b.ativo < 2 || b.ativo / Math.max(1, estado().speed) < 1.2;
  const pisca = (b, t) => !acabando(b) || calmo.matches ? 1 : Math.sin(t * 16) > 0 ? 1 : .2;

  function barra(dt) {
    const S = estado(), a = topo(); let n = 0;
    for (const b of S.boosters) {
      if (!b.dur) continue; let q = barras[b.id];
      if (!(b.ativo > 0) || S.over) { if (q) { q.remove(); delete barras[b.id]; delete totais[b.id]; } continue; }
      totais[b.id] = Math.max(totais[b.id] || b.dur, b.ativo); const f = b.ativo / totais[b.id];
      if (!q || !q.isConnected) { q = barras[b.id] = document.createElement('div'); q.className = 'rf-barra'; q.style.setProperty('--c', REFORCOS[b.id][1]); q.innerHTML = '<b></b><i><u></u></i>'; q.f = f; el('textos').append(q); }
      q.f = f > q.f ? f : q.f + (f - q.f) * Math.min(1, dt * 10);
      const txt = REFORCOS[b.id][0] + ' ' + Math.ceil(b.ativo) + ' s'; if (q.firstChild.textContent !== txt) q.firstChild.textContent = txt;
      q.classList.toggle('fim', acabando(b)); q.style.opacity = pisca(b, performance.now() / 1000) < 1 ? .45 : 1; q.lastChild.firstChild.style.width = 100 * q.f + '%';
      q.style.left = a.x + 'px'; q.style.top = a.y + n++ * 27 + 'px'; q.style.width = Math.min(360, a.w * .62) + 'px';
    }
  }

  function quadro(t, dt) {
    const S = estado(), ativo = id => S.boosters.find(b => b.id === id && b.ativo > 0), k = forte(), parado = calmo.matches;
    // gelo: chão congelado embaixo de cada bicho
    const gelo = ativo('gelo');
    if (gelo) { const a = k * pisca(gelo, t); for (const b of bichos.values()) { if (b.d.invis) continue; const r = raioDe(b); fx.chao.poe(b.x, .07, b.z, r * 2.3, '#4db8ff', .7 * a, 1, .6); fx.chao.poe(b.x, .075, b.z, r * 1.8, '#e7f9ff', a, 5, .06); } }
    // turbo: raio em cima de cada torre e um aro girando no pé
    const turbo = ativo('turbo');
    if (turbo) {
      const a = k * pisca(turbo, t); let i = 0;
      for (const o of torres.values()) {
        if (o.d.off) continue; const pulo = parado ? 0 : .08 * Math.abs(Math.sin(t * 9 + o.fase));
        fx.selo.poe('rf-raio', o.x, .9 + pulo, o.z, .62, a); fx.chao.poe(o.x, .065, o.z, .55, '#ff922b', .9 * a, 5, .05);
        if (!parado && i++ < 80) for (const s of [0, Math.PI]) { const g = t * 11 + s + o.fase; let v = null; for (let j = 0; j <= 3; j++) { const h = g + j * .45, p = [o.x + Math.cos(h) * .5, .12, o.z + Math.sin(h) * .5]; if (v) fx.risco.poe(...v, ...p, '#ffd43b', .09, a * j / 3, 2); v = p; } }
      }
    }
    // antibiótico: um comprimido cai em cada bicho atingido
    cruzes = cruzes.filter(c => t - c.t0 < 1.5);
    for (const c of cruzes) {
      const b = bichos.get(c.id); if (b) { c.x = b.x; c.z = b.z; c.y = b.y || c.y; }
      const q = (t - c.t0) / 1.5, a = Math.min(1, (1 - q) * 3) * k, cai = parado ? 0 : Math.max(0, 1 - q * 5), h = c.y + c.r * 1.7 + .3 + cai * cai * 2.2;
      fx.selo.poe('rf-remedio', c.x, h, c.z, .66, a);
      fx.chao.poe(c.x, .07, c.z, c.r * (parado ? 1.9 : 1.4 + q * 1.4), '#ff4d5e', a, 5, .09);
    }
    barra(dt);
  }

  // quarentena: a grade desce em volta de quem está preso, com o sinal de proibido em cima, e pisca quando vai soltar
  function preso(b, y, r, t) {
    const em = estado().boosters.find(x => x.id === 'quarentena'), a = forte() * (em && em.ativo > 0 ? pisca(em, t) : 1), queda = calmo.matches ? 0 : Math.max(0, 1 - (t - inicioQ) / .45), sobe = queda * queda * 4, q = r * 1.9, alto = y + r * 1.9 + sobe;
    for (let i = 0; i < 10; i++) { const g = i * Math.PI / 5; fx.risco.poe(b.x + Math.cos(g) * q, .05 + sobe, b.z + Math.sin(g) * q, b.x + Math.cos(g) * q, alto, b.z + Math.sin(g) * q, '#9775fa', .15, a, 2.2); }
    fx.selo.poe('rf-preso', b.x, alto + .35, b.z, .85, a);
    fx.topo.poe(b.x, alto, b.z, q, '#b197fc', a, 0, .1); fx.chao.poe(b.x, .05, b.z, q * 1.15, '#9775fa', a, 0, .16);
  }
  return { evento, lido, quadro, preso };
}
