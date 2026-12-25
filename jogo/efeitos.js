// Efeitos: partículas, riscos (tiros, raios, elos), ondas no chão, colunas de luz, barras e selos.
// Tudo em lote: cada tipo de efeito é um único desenho para a placa de vídeo, não importa quantos sejam.
import { T, uni, PI2 } from './kit.js?v=072a12facb';
const hex = {}; const cor = c => hex[c] || (hex[c] = new T.Color(c));
const instAttr = (g, nome, n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(nome, a); return a; };
const plano = () => { const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); return g; };
const envia = (g, attrs, n) => { g.instanceCount = n; for (const a of attrs) { a.clearUpdateRanges(); if (n) { a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } } };

// ---------- partículas: o processador só diz onde nasce; o movimento é conta da placa de vídeo ----------
// no quadro de perto os efeitos quase somem: o bicho é que importa
export const forca = { value: 1 };
export class Particulas {
  constructor(cena, max = 7000) {
    this.max = max; this.i = 0; this.taxa = 1; this.k = 1; this.dose = 1; // k = força da luz, dose = quantidade: caem quando há muito tiro
    const g = this.g = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.p = at('position', 3); this.v = at('vel', 3); this.c = at('cor', 4); this.d = at('dado', 4); this.e = at('jeito', 2); this.u = { uT: uni.uT, uEsc: { value: 900 }, uF: forca };
    this.d.array.fill(-99); this.sujo = [max, 0];
    const m = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 vel;attribute vec4 cor,dado;attribute vec2 jeito;uniform float uT,uEsc,uF;varying vec4 vC;varying float vA;
       void main(){float t=uT-dado.x,k=t/dado.y;if(t<0.||k>1.||dado.y<=0.){gl_Position=vec4(9.);gl_PointSize=0.;return;}
       vec3 p=position+vel*(1.-exp(-jeito.y*t))/jeito.y+vec3(0.,.5*dado.w*t*t,0.);if(p.y<.03&&dado.w<0.)p.y=.03;
       vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(dado.z*(jeito.x>.5?1.-k*.75:1.+k*1.6)*uEsc/-m.z,160.);vC=vec4(cor.rgb,cor.a*(1.-k*k)*smoothstep(0.,.06,k)*uF);vA=jeito.x;}`,
      fragmentShader: `varying vec4 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=vC.a*(vA>.5?pow(1.-d,1.6):(1.-d)*.8);vec3 c=vC.rgb*(vA>.5?1.+1.4*(1.-d):1.);gl_FragColor=vec4(c*a,a*(1.-vA));}` });
    const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; cena.add(o);
  }
  // brilho 1 = luz que soma; 0 = fumaça, poeira
  uma(...a) { if (this.dose < 1 && Math.random() > this.dose) return; this.nasce(...a); }
  nasce(x, y, z, vx, vy, vz, c, { vida = .6, tam = .12, grav = -3, brilho = 1, freio = 2.5, alfa = 1, atraso = 0, forca = 1.5 } = {}) {
    const i = this.i, k = cor(c); this.i = (i + 1) % this.max; this.sujo[0] = Math.min(this.sujo[0], i); this.sujo[1] = Math.max(this.sujo[1], i + 1);
    this.p.setXYZ(i, x, y, z); this.v.setXYZ(i, vx, vy, vz); const f = brilho ? forca : 1; this.c.setXYZW(i, k.r * f, k.g * f, k.b * f, alfa * this.k); this.d.setXYZW(i, uni.uT.value + atraso, vida, tam, grav); this.e.setXY(i, brilho, freio);
  }
  estouro(x, y, z, n, c, o = {}) {
    n = Math.ceil(n * this.taxa * this.dose); const f = o.vel ?? 2.4, cs = Array.isArray(c) ? c : [c];
    for (let i = 0; i < n; i++) { const a = Math.random() * PI2, s = Math.random() * (o.chato ? .35 : 1.4) - (o.chato ? 0 : .3), q = f * (.35 + Math.random() * .65), r = o.raio || 0; this.nasce(x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a) * q, s * q + (o.sobe || 0), Math.sin(a) * q, cs[i % cs.length], { ...o, vida: (o.vida || .6) * (.6 + Math.random() * .6), tam: (o.tam || .12) * (.6 + Math.random() * .7) }); }
  }
  envia() { if (this.sujo[1] <= this.sujo[0]) return; const [a, b] = this.sujo; for (const t of [this.p, this.v, this.c, this.d, this.e]) { t.clearUpdateRanges(); t.addUpdateRange(a * t.itemSize, (b - a) * t.itemSize); t.needsUpdate = true; } this.sujo = [this.max, 0]; }
}

// ---------- riscos: faixas de A até B sempre viradas para a câmera ----------
export class Riscos {
  constructor(cena, max = 900) {
    this.max = max; this.n = 0; this.k = 1; const g = this.g = plano(); this.a = instAttr(g, 'pa', max, 3); this.b = instAttr(g, 'pb', max, 3); this.c = instAttr(g, 'cor', max, 4); this.l = instAttr(g, 'larg', max, 2);
    const m = new T.ShaderMaterial({ uniforms: { uF: forca }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `uniform float uF;attribute vec3 pa,pb;attribute vec4 cor;attribute vec2 larg;varying vec4 vC;varying vec2 vUv;varying float vB;void main(){vec4 a=viewMatrix*vec4(pa,1.),b=viewMatrix*vec4(pb,1.);vec2 d=normalize(b.xy-a.xy+vec2(1e-5));vec4 p=mix(a,b,uv.x);p.xy+=vec2(-d.y,d.x)*(uv.y-.5)*larg.x+d*(uv.x-.5)*larg.x*.5;gl_Position=projectionMatrix*p;vC=vec4(cor.rgb,cor.a*uF);vUv=uv;vB=larg.y;}`,
      fragmentShader: `varying vec4 vC;varying vec2 vUv;varying float vB;void main(){float d=abs(vUv.y-.5)*2.;float q=pow(max(0.,1.-d),1.5);float cauda=mix(1.,vUv.x*vUv.x,vB);vec3 c=mix(vC.rgb,vec3(1.)*max(vC.r,max(vC.g,vC.b)),smoothstep(.62,.95,1.-d));gl_FragColor=vec4(c*q*cauda*vC.a,1.);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; cena.add(o);
  }
  zera() { this.n = 0; }
  // cauda 1 = some na direção de A (rastro); 0 = feixe inteiro
  poe(ax, ay, az, bx, by, bz, c, larg = .1, alfa = 1, forca = 2, cauda = 0) { const i = this.n; if (i >= this.max) return; this.n++; const k = cor(c); this.a.setXYZ(i, ax, ay, az); this.b.setXYZ(i, bx, by, bz); this.c.setXYZW(i, k.r * forca, k.g * forca, k.b * forca, alfa * this.k); this.l.setXY(i, larg, cauda); }
  raio(ax, ay, az, bx, by, bz, c, larg = .09, alfa = 1, treme = .22, n = 5) { let x = ax, y = ay, z = az; for (let i = 1; i <= n; i++) { const p = i / n, t = i < n ? treme : 0, X = ax + (bx - ax) * p + (Math.random() - .5) * t, Y = ay + (by - ay) * p + (Math.random() - .5) * t, Z = az + (bz - az) * p + (Math.random() - .5) * t; this.poe(x, y, z, X, Y, Z, c, larg, alfa, 2.4); x = X; y = Y; z = Z; } }
  envia() { envia(this.g, [this.a, this.b, this.c, this.l], this.n); }
}

// ---------- marcas deitadas no chão: 0 anel, 1 mancha de luz, 2 quadrado tracejado, 3 alcance da torre ----------
export class Marcas {
  constructor(cena, max = 800, porCima = false) {
    this.max = max; this.n = 0; const g = this.g = plano(); this.p = instAttr(g, 'onde', max, 4); this.c = instAttr(g, 'cor', max, 4); this.t = instAttr(g, 'tipo', max, 2);
    const m = new T.ShaderMaterial({ uniforms: { uT: uni.uT, uF: forca }, transparent: true, depthWrite: false, depthTest: !porCima, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `uniform float uF;attribute vec4 onde,cor;attribute vec2 tipo;varying vec4 vC;varying vec2 vP,vT;varying float vR;void main(){vP=(uv-.5)*2.;vC=vec4(cor.rgb,cor.a*(.4+.6*uF));vT=tipo;vR=onde.w;gl_Position=projectionMatrix*viewMatrix*vec4(onde.x+vP.x*onde.w,onde.y,onde.z+vP.y*onde.w,1.);}`,
      fragmentShader: `uniform float uT;varying vec4 vC;varying vec2 vP,vT;varying float vR;void main(){float d=length(vP),a=0.;
       if(vT.x<.5){float w=min(.45,vT.y/vR);a=smoothstep(1.,1.-w*.4,d)*smoothstep(1.-w*2.2,1.-w*.6,d)+.14*smoothstep(.3,1.,d)*step(d,1.);}
       else if(vT.x<1.5)a=pow(max(0.,1.-d),vT.y);
       else if(vT.x<2.5){vec2 q=abs(vP);float m=max(q.x,q.y);a=step(.86,m)*step(.5,fract((q.x>q.y?vP.y:vP.x)*3.+uT*2.));}
       else{float w=.05/vR;a=smoothstep(1.,1.-w,d)*smoothstep(1.-w*2.4,1.-w,d)+.022*step(d,1.);}
       gl_FragColor=vec4(vC.rgb*a*vC.a,1.);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = porCima ? 8 : 2; cena.add(o); this.vivas = []; this.k = 1; this.luz = this.grande = 1; // k = força da onda que nasce, luz = da marca posta agora, grande = dos arcos que varrem o tabuleiro
  }
  zera() { this.n = 0; }
  poe(x, y, z, raio, c, alfa = 1, tipo = 0, esp = .1, forca = 1.6) { const i = this.n; if (i >= this.max) return; this.n++; const k = cor(c); this.p.setXYZW(i, x, y, z, raio); this.c.setXYZW(i, k.r * forca, k.g * forca, k.b * forca, alfa * this.luz); this.t.setXY(i, tipo, esp); }
  // onda que cresce e some sozinha
  onda(x, z, r0, r1, c, dur = .6, o = {}) { this.vivas.push({ x, z, r0, r1, c, dur, t0: uni.uT.value + (o.atraso || 0), y: o.y ?? .05, esp: o.esp ?? .16, tipo: o.tipo ?? 0, forca: (o.forca ?? 2) * this.k * (r1 > 2.6 ? this.grande : 1) }); if (this.vivas.length > 160) this.vivas.shift(); }
  vive(t) { this.vivas = this.vivas.filter(v => t - v.t0 < v.dur); for (const v of this.vivas) { const k = (t - v.t0) / v.dur; if (k < 0) continue; const e = 1 - (1 - k) ** 3; this.poe(v.x, v.y, v.z, v.r0 + (v.r1 - v.r0) * e, v.c, 1 - k, v.tipo, v.tipo === 1 ? v.esp : v.esp * (1 - k * .6), v.forca); } }
  envia() { envia(this.g, [this.p, this.c, this.t], this.n); }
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
    const N = 8, K = 128, cv = document.createElement('canvas'); cv.width = cv.height = N * K; const g2 = cv.getContext('2d'); this.idx = {}; let i = 0;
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
    cel('antigelo', g => { disco(g, '#e7f5ff', '#1c7ed6'); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#1c7ed6'; g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * 34, d = Math.sin(a) * 34; g.moveTo(-c, -d); g.lineTo(c, d); } g.stroke(); g.lineWidth = 15; g.strokeStyle = '#f03e3e'; g.beginPath(); g.moveTo(-36, 36); g.lineTo(36, -36); g.stroke(); });
    cel('semmagia', g => { g.beginPath(); g.moveTo(0, -56); g.lineTo(48, -36); g.lineTo(42, 20); g.lineTo(0, 57); g.lineTo(-42, 20); g.lineTo(-48, -36); g.closePath(); g.fillStyle = '#e8d9ff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#5f3dc4'; g.stroke(); texto(g, 'M', 62, '#5f3dc4', 2); g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = '#f03e3e'; g.beginPath(); g.moveTo(-34, 34); g.lineTo(34, -34); g.stroke(); }); // à prova de magia
    cel('maldito', g => { disco(g, '#5f1f7a', '#e599f7'); texto(g, '↺', 84, '#ffffff', 2); });
    cel('sub', g => { disco(g, '#ffd43b'); texto(g, '★', 78, '#4a3300', 2); });
    cel('apoio', g => { disco(g, '#38d9a9'); texto(g, '$', 88, '#062a20'); });
    for (const [k, [ic, c]] of Object.entries({ gelo: ['❄', '#66e4ff'], turbo: ['⚡', '#ffa94d'], bomba: ['💊', '#ff7b7b'], magia: ['✨', '#e599f7'], tom: ['💣', '#ffd43b'], quarentena: ['⛔', '#b197fc'], vitamina: ['🍊', '#94d82d'] })) cel('premio-' + k, g => { disco(g, '#10161d', c); texto(g, ic, 62, c); });
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    this.max = max; this.n = 0; const g = this.g = plano(); this.p = instAttr(g, 'onde', max, 4); this.q = instAttr(g, 'qual', max, 2);
    const m = new T.ShaderMaterial({ uniforms: { t: { value: tx } }, transparent: true, depthWrite: false, depthTest: false, vertexShader: `attribute vec4 onde;attribute vec2 qual;varying vec2 vUv;varying float vA;void main(){float i=qual.x;vUv=(vec2(mod(i,8.),7.-floor(i/8.))+uv)/8.;vA=qual.y;vec4 m=viewMatrix*vec4(onde.xyz,1.);m.xy+=(uv-.5)*onde.w;gl_Position=projectionMatrix*m;}`, fragmentShader: `uniform sampler2D t;varying vec2 vUv;varying float vA;void main(){vec4 c=texture2D(t,vUv);gl_FragColor=vec4(c.rgb*.95,c.a*vA);}` });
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

// onda de gelo: uma crista que corre pelo chão como onda na água, deixando marolas atrás
export class OndasGelo {
  constructor(cena) {
    const geo = new T.RingGeometry(.02, 1, 96, 40).rotateX(-Math.PI / 2);
    this.l = Array.from({ length: 6 }, () => {
      const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { R: { value: 4 }, k: { value: 0 }, luz: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
        vertexShader: `uniform float R,k;varying float vA,vH,vD;void main(){vD=length(position.xz);float d=vD*R,f=(1.-pow(1.-min(1.,k*1.15),2.2))*R,atras=f-d;
          float crista=exp(-pow(atras/.24,2.)),marola=atras>0.?sin(atras*9.)*exp(-atras*.85):0.;vH=crista+marola*.5;
          vA=(crista+max(0.,marola)*.75+(atras>0.?.16:0.))*(1.-smoothstep(.72,1.,k))*(1.-smoothstep(.96,1.,vD));
          vec3 p=vec3(position.x*R,max(.015,crista*.5*(1.-k*.45)+marola*.19),position.z*R);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `uniform float luz;varying float vA,vH,vD;void main(){vec3 c=mix(vec3(.12,.42,.95),vec3(.86,.97,1.),smoothstep(.15,.95,vH));gl_FragColor=vec4(c,clamp(vA,0.,.9)*.5*luz);} // meia força: os bichos aparecem debaixo da onda` }));
      m.visible = false; m.frustumCulled = false; m.renderOrder = 4; cena.add(m); return m;
    }); this.i = 0;
  }
  ativas() { return this.l.filter(m => m.visible).length; }
  nova(x, z, raio, dur = 1.1, luz = 1) { const m = this.l[this.i++ % this.l.length]; m.position.set(x, .06, z); m.material.uniforms.R.value = raio; m.material.uniforms.luz.value = luz; m.userData = { t0: uni.uT.value, dur }; m.visible = true; }
  anda(t) { for (const m of this.l) if (m.visible) { const k = (t - m.userData.t0) / m.userData.dur; if (k >= 1) m.visible = false; else m.material.uniforms.k.value = k; } }
}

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
