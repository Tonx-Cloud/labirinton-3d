// Kit de modelagem: junta peças simples numa geometria só (1 desenho por modelo) e um material único
// que lê de cada vértice a cor, a aspereza, o metal e o brilho, mais a animação (balanço e giros).
import * as T from '../vendor/three.module.min.js?v=81343f7363';
export { T };
// quem pediu menos movimento no aparelho não recebe tremor nem clarão forte
export const CALMO = matchMedia('(prefers-reduced-motion:reduce)');
export const PI = Math.PI, PI2 = PI * 2;
export const uni = { uT: { value: 0 }, uGelo: { value: 0 }, uTurbo: { value: 0 } };

// ---------- materiais prontos ----------
export const mat = (cor, r = .6, m = 0, e = 0, o = {}) => ({ cor, r, m, e, ...o });
export const M = {
  madeira: mat('#a8703c', .72), madeiraEsc: mat('#6b4423', .8), aco: mat('#c3ccd6', .3, .9), acoEsc: mat('#59636f', .38, .85), preto: mat('#2a2f38', .45, .7),
  ouro: mat('#ffc63a', .24, 1, .12), bronze: mat('#cf9350', .3, .95), branco: mat('#f1f3f5', .35, .1), corda: mat('#ffffff', .6, 0, .5), pena: mat('#69db7c', .7, 0, .15),
};
// brancos do gelo puxados para o azul: sob luz forte o branco puro perdia as facetas
const FRIO = { '#ffffff': '#c4e4ff', '#eaf6ff': '#a9d8ff', '#e2f3ff': '#b4dcff', '#d8efff': '#a9d6ff', '#d5eeff': '#9fd2ff', '#d6edff': '#96cdff', '#cfeaff': '#9ad0ff', '#bfe2ff': '#7fc0fb', '#a8d6ff': '#6cb4f7' };
export const luz = (cor, e = 2.2) => mat(cor, .4, 0, e);
export const gelo = (cor = '#9bd7ff', e = .32) => mat(FRIO[cor] || cor, .1, .05, e * .55);

// ---------- montagem ----------
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e3 = new T.Euler(), n3 = new T.Matrix3(), v3 = new T.Vector3(), c3 = new T.Color();
export class Obra {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.f = []; this.h = []; this.x = []; this.anima = false; this.extra = {}; this.fino = .85; } // fino = quanto das divisões das peças redondas manter; anima = guarda a parte móvel de cada vértice (bichos)
  // o.pos, o.rot, o.esc posicionam; fx = [ondula, balança, giroY, giroX]; hx = altura do eixo do giroX
  add(geo, mt, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, [x, y, z] = o.pos || [0, 0, 0], s = o.esc ?? 1, [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
    e3.set(...(o.rot || [0, 0, 0]), o.ordem || 'XYZ'); m4.compose(v3.set(x, y, z), q4.setFromEuler(e3), new T.Vector3(sx, sy, sz)); n3.getNormalMatrix(m4);
    c3.set(mt.cor); const fx = { ...this.extra, ...o }.fx || [0, 0, 0, 0], hx = o.hx ?? this.extra.hx ?? 0, vira = sx * sy * sz < 0;
    for (let i = 0; i < P.count; i++) {
      const k = vira ? i - i % 3 + [0, 2, 1][i % 3] : i;
      v3.fromBufferAttribute(P, k).applyMatrix4(m4); this.p.push(v3.x, v3.y, v3.z);
      if (this.anima) { const mv = o.mv ?? this.extra.mv; this.x.push(...(mv ? mv(v3.x, v3.y, v3.z) : [0, 0, 0, 0])); } // o.mv(x, y, z) = [tipo de peça, peso, fase, medida já em unidades do mapa]
      const a = o.ao ? .5 + .5 * Math.min(1, Math.max(0, v3.y / o.ao)) : 1; this.c.push(c3.r * a, c3.g * a, c3.b * a);
      v3.fromBufferAttribute(N, k).applyMatrix3(n3).normalize(); this.n.push(v3.x, v3.y, v3.z);
      this.m.push(mt.r, mt.m, mt.e); this.f.push(...fx); this.h.push(hx);
    }
    return this;
  }
  com(extra, f) { const antes = this.extra; this.extra = { ...antes, ...extra }; f(this); this.extra = antes; return this; }
  fim(escala = 1) {
    // vértices iguais viram um só (com índice): a placa de vídeo faz a conta de cada um uma vez, e não três a seis
    const listas = [[this.p, 3], [this.n, 3], [this.c, 3], [this.m, 3], [this.f, 4], [this.h, 1], ...(this.anima ? [[this.x, 4]] : [])], visto = new Map(), idx = [], fica = [], q = v => Math.round(v * 200);
    for (let i = 0, n = this.h.length; i < n; i++) { let k = ''; for (const [l, t] of listas) for (let j = 0; j < t; j++) k += q(l[i * t + j]) + ','; let v = visto.get(k); if (v === undefined) { visto.set(k, v = fica.length); fica.push(i); } idx.push(v); }
    const vivos = []; for (let i = 0; i < idx.length; i += 3) if (idx[i] !== idx[i + 1] && idx[i + 1] !== idx[i + 2] && idx[i] !== idx[i + 2]) vivos.push(idx[i], idx[i + 1], idx[i + 2]);
    const g = new T.BufferGeometry(), a = (nome, l, t, Tipo, f, norma) => { const v = new Tipo(fica.length * t); fica.forEach((i, o) => { for (let j = 0; j < t; j++) v[o * t + j] = f ? f(l[i * t + j]) : l[i * t + j]; }); g.setAttribute(nome, new T.BufferAttribute(v, t, norma)); };
    a('position', this.p, 3, Float32Array, v => v * escala); a('normal', this.n, 3, Float32Array); a('color', this.c, 3, Float32Array); a('mat', this.m, 3, Float32Array); a('fx', this.f, 4, Float32Array); a('hx', this.h, 1, Float32Array, v => v * escala); if (this.anima) a('mexe', this.x, 4, Float32Array);
    g.setIndex(vivos); g.computeBoundingSphere(); return g;
  }
  // atalhos
  caixa(w, h, d, mt, o, ch) { return this.add(caixa(w, h, d, ch), mt, o); }
  bola(r, mt, o, seg = 14) { seg = Math.max(5, Math.round(seg * this.fino)); return this.add(new T.SphereGeometry(r, seg, Math.ceil(seg * .7)), mt, o); }
  toro(r, tubo, mt, o, seg = 24, arco = PI2) { return this.add(new T.TorusGeometry(r, tubo, this.fino < .8 ? 4 : 5, Math.round(seg * this.fino), arco), mt, o); }
  cone(r, h, mt, o, seg = 8) { return this.add(new T.ConeGeometry(r, h, seg), mt, o); }
  cil(r1, r2, h, mt, o, seg = 12) { return this.add(new T.CylinderGeometry(r1, r2, h, seg), mt, o); }
  torno(perfil, mt, o, seg = 16) { return this.add(new T.LatheGeometry(perfil.map(([r, y]) => new T.Vector2(r, y)), seg), mt, o); }
  // cilindro entre dois pontos
  barra(a, b, r, mt, o = {}, seg = 7, r2 = r) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r2, r, d.length(), seg);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray());
    return this.add(g, mt, o);
  }
  // cano deitado no eixo X, com boca
  cano(x, y, z, comp, r, mt, boca = M.preto, o = {}, seg = 12) {
    const g = perfil => new T.LatheGeometry(perfil.map(([a, b]) => new T.Vector2(a, b)), seg).rotateZ(-PI / 2).translate(x, y, z);
    this.add(g([[0, 0], [r * 1.1, 0], [r * 1.15, comp * .12], [r, comp * .3], [r * .92, comp * .86]]), mt, o);
    this.add(g([[r * .92, comp * .84], [r * 1.25, comp * .86], [r * 1.25, comp], [r * .72, comp], [r * .6, comp * .9], [0, comp * .88]]), boca, o);
    return this;
  }
  tubo(pts, r, mt, o, seg = 14, lados = 6) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, lados), mt, o); }
  // chapa: contorno em [x, z] levantado no eixo Y
  chapa(pts, h, mt, o, ch = .6) { return this.add(chapa(pts, h, ch), mt, o); }
  cristal(r, h, mt, o = {}, lados = 6) { return this.add(new T.LatheGeometry([[0, 0], [r * .8, 0], [r, h * .22], [r * .86, h * .72], [0, h]].map(p => new T.Vector2(...p)), lados).toNonIndexed(), mt, { ...o, }); }
}
const cacheG = new Map();
export function caixa(w, h, d, ch = Math.min(w, h, d) * .14) {
  const k = [w, h, d, ch].join(); if (cacheG.has(k)) return cacheG.get(k);
  const x = w / 2 - ch, y = h / 2 - ch, s = new T.Shape(); s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * ch, bevelEnabled: true, bevelSize: ch, bevelThickness: ch, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -d / 2 + ch); cacheG.set(k, g); return g;
}
export function chapa(pts, h, ch = .6) {
  const s = new T.Shape(); pts.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z)); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.01, h - 2 * ch), bevelEnabled: ch > 0, bevelSize: ch, bevelOffset: -ch, bevelThickness: ch, bevelSegments: 1, curveSegments: 1 }); g.rotateX(-PI / 2); g.translate(0, ch, 0); return g;
}

// ---------- material único ----------
const GIRO = `
attribute vec3 mat; attribute vec4 fx; attribute float hx; attribute vec4 inst;
uniform float uT; varying vec3 vMat; varying vec4 vInst;
vec3 giraY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 giraX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}`;
// inst = (fase, clarão, apagada, extra) ; extra: torres = calma (1 = parada, sem brilho) / bichos = congelado.
// Na torre a fase é o relógio dela: parada, o relógio não anda e nada gira nem pulsa
export function materialUnico({ bicho = false, rim = .25 } = {}) {
  const giroX = bicho ? 'uT*fx.w' : '(uT+inst.x)*fx.w', giroY = bicho ? 'uT*fx.z+inst.x*step(9.,abs(fx.z))' : '(uT+inst.x)*fx.z';
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  // sem uma chave própria, o three.js reaproveita o programa das torres nos bichos e o tom de congelado some
  m.customProgramCacheKey = () => 'unico' + bicho + rim;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GIRO)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        if(fx.w!=0.)objectNormal=giraX(objectNormal,${giroX}); if(fx.z!=0.)objectNormal=giraY(objectNormal,${giroY});`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMat=mat; vInst=inst; float ft=uT+inst.x;
        if(fx.w!=0.){transformed.y-=hx;transformed=giraX(transformed,${giroX});transformed.y+=hx;}
        if(fx.z!=0.)transformed=giraY(transformed,${giroY});
        if(fx.x!=0.)transformed+=normal*fx.x*(sin(ft*2.6+position.x*9.+position.y*7.)+.6*sin(ft*3.7+position.z*11.));
        if(fx.y!=0.)transformed.xz+=fx.y*vec2(sin(ft*6.+position.y*9.+position.x*5.),cos(ft*5.+position.y*8.+position.z*5.));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMat; varying vec4 vInst; uniform float uT,uGelo,uTurbo;')
      // pouco azul na tinta (bicho laranja com muito azul vira lilás claro e perde as listras): quem diz que está gelado é a borda e o gelo nos pés
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${bicho ? 'float fr=max(vInst.w,uGelo*.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.46,1.),fr*.18);' : 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))*.35),vInst.z*.85);'}`)
      .replace('#include <emissivemap_fragment>', `
        float borda=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
        totalEmissiveRadiance+=diffuseColor.rgb*vMat.z*(1.-vInst.z*.95)${bicho ? '' : '*.72*(1.-.8*vInst.w)*(1.+uTurbo*(1.-vInst.w)*(.5+.5*sin(uT*16.+vInst.x)))'};
        totalEmissiveRadiance+=diffuseColor.rgb*borda*${rim.toFixed(2)};
        ${bicho ? 'totalEmissiveRadiance+=vec3(.25,.6,1.)*fr*borda*.9;' : ''}
        totalEmissiveRadiance+=vec3(1.)*vInst.y;`)
      // reflexo de estúdio calculado na hora (painel quente, painel frio, céu e chão): mesmo papel de um mapa de ambiente, por uma fração do custo
      .replace('#include <envmap_fragment>', `
        {vec3 V=normalize(vViewPosition),R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;float ru=vMat.x,me=vMat.y,liso=1.-ru,k=mix(3.,70.,liso*liso);
        vec3 F0=mix(vec3(.05),diffuseColor.rgb,me),F=F0+(1.-F0)*pow(1.-clamp(dot(normal,V),0.,1.),5.)*liso;
        vec3 am=mix(vec3(.16,.14,.15),vec3(.34,.5,.78),smoothstep(-.35,.75,R.y));
        am+=vec3(1.,.9,.74)*pow(max(dot(R,vec3(-.55,.78,.3)),0.),k)*mix(1.,5.5,liso)+vec3(.45,.68,1.)*pow(max(dot(R,vec3(.72,.5,.48)),0.),k*.6)*mix(.5,2.4,liso);
        outgoingLight=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*(1.-me*.8)+totalEmissiveRadiance+am*F*(.45+.55*clamp(dot(reflectedLight.directDiffuse,vec3(1.))/(dot(diffuseColor.rgb,vec3(1.))*.5+.001),0.,1.));}`);
  };
  return m;
}
// malha instanciada com lista refeita a cada quadro: zera(), poe(matriz, fase, clarão, apagada, extra), envia()
export class Lote {
  constructor(geo, material, max, sombra = true) {
    this.g = geo.clone(); this.i = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.i.setUsage(T.DynamicDrawUsage); this.g.setAttribute('inst', this.i);
    this.m = new T.InstancedMesh(this.g, material, max); this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.m.frustumCulled = false; this.m.castShadow = sombra; this.m.receiveShadow = sombra; this.m.count = 0; this.max = max; this.n = 0;
  }
  zera() { this.n = 0; }
  poe(matriz, a = 0, b = 0, c = 0, d = 0) { if (this.n >= this.max) return; matriz.toArray(this.m.instanceMatrix.array, this.n * 16); this.i.setXYZW(this.n++, a, b, c, d); }
  envia() {
    this.m.count = this.n; this.m.visible = this.n > 0; if (!this.n) return;
    for (const [at, k] of [[this.m.instanceMatrix, 16], [this.i, 4]]) { at.clearUpdateRanges(); at.addUpdateRange(0, this.n * k); at.needsUpdate = true; }
  }
}
// sorteio repetível, para o cenário sair igual toda vez
export function semente(n) { return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
