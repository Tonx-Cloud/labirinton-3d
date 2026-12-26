// Estátua da carta: a torre escolhida em pé num pedestal, ora girando devagar, ora atirando, com raios de luz, faíscas, anel e colunas (pedido do Ton: a torre é o destaque).
// Tem um desenhista próprio e pequeno, criado só na primeira vez que uma carta aparece. Sem WebGL sobrando, poe() devolve false e fica a foto.
import { T, materialUnico, Lote, Obra, M as MAT, mat, luz, gelo, uni, CALMO, PI, PI2 } from './kit.js?v=81343f7363';
import { Particulas, Riscos, Marcas, malhaRedemoinho, matRedemoinho } from './efeitos.js?v=81343f7363';
import { modeloDoDegrau } from './corpos100.js?v=81343f7363';
import { modeloBicho, modeloNecro, modeloAsa, modeloCasca, cascaClareira, animaMaterial, animaLote, jeitoDeAndar, criaGestos, RITMO } from './bichos3d.js?v=81343f7363';
import { MODELO_NOVO, RITMO_NOVO, andarNovo, modeloPassarinho } from './chefes3d.js?v=81343f7363';
import { modeloTorre, modeloCoroa, modeloJoia, dourada, COR, BORDA } from './torres3d.js?v=81343f7363';

const RAIO = .85, ELEV = 23 * PI / 180, N = 1000, GUARDA = 10;
const DUR = { arrow: .14, gun: .07, ice: .16, cannon: .24, sniper: .3, push: .3, mage: .5 }; // tempo de voo do tiro, como no tabuleiro
export function criaEstatua({ leve = false } = {}) {
  let E = null, falhou = false, atual = null, seg = 0, antes = 0, subiu = -9, nivel = null, L = 0, A = 0;
  function monta() {
    // curva de tons dos retratos: segura as luzes sem lavar as cores
    T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure; return clamp(c*1.15/(1.+max(c-.75,0.)*.75),0.,1.); }');
    const pintor = new T.WebGLRenderer({ alpha: true, antialias: !leve, powerPreference: 'low-power' }), tela = pintor.domElement, cena = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
    tela.className = 'estatua'; tela.addEventListener('webglcontextlost', e => e.preventDefault());
    pintor.setPixelRatio(1); pintor.setClearColor(0, 0); pintor.toneMapping = T.CustomToneMapping; pintor.shadowMap.enabled = true; pintor.shadowMap.type = T.PCFSoftShadowMap;
    const sol = new T.DirectionalLight('#fff0d8', 3), contra = new T.DirectionalLight('#9fc4ff', 1.5); sol.position.set(-2.8, 4.6, 3); sol.target.position.set(0, .4, 0); contra.position.set(3.4, 2.2, -3);
    sol.castShadow = true; sol.shadow.mapSize.setScalar(leve ? 512 : 1024); sol.shadow.bias = -.0008; sol.shadow.normalBias = .015; sol.shadow.radius = 3; Object.assign(sol.shadow.camera, { left: -1.9, right: 1.9, top: 2.4, bottom: -1.6, near: 1, far: 12 });
    cena.add(sol, sol.target, contra, new T.HemisphereLight('#cfe0ff', '#3a3230', .95));
    // pedestal com o aro na cor da família
    const disco = (r1, r2, h, y, cor) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 56), new T.MeshLambertMaterial({ color: cor })); m.position.y = y; m.receiveShadow = true; cena.add(m); };
    disco(RAIO, RAIO + .02, .12, -.06, '#344154'); disco(RAIO + .09, RAIO + .12, .1, -.17, '#1b2430');
    const aro = new T.Mesh(new T.TorusGeometry(RAIO + .005, .022, 8, 72), new T.MeshBasicMaterial()); aro.rotation.x = PI / 2; aro.position.y = -.005; cena.add(aro);
    // luzinhas em volta do pedestal
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, a] of [[0, 1], [.16, 1], [.24, .5], [1, 0]]) gr.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const pos = new T.BufferAttribute(new Float32Array(36), 3), luzes = new T.Points(new T.BufferGeometry().setAttribute('position', pos), new T.PointsMaterial({ map: new T.CanvasTexture(c), size: .16, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); luzes.frustumCulled = false; cena.add(luzes);
    const onda = new T.Mesh(new T.RingGeometry(.93, 1, 48), new T.MeshBasicMaterial({ transparent: true, depthWrite: false })); onda.rotation.x = -PI / 2; onda.position.y = .015; onda.visible = false; cena.add(onda);
    const efeitos = new T.Group(); cena.add(efeitos); const fx = { part: new Particulas(efeitos, leve ? 700 : 1500), risco: new Riscos(efeitos, 400), chao: new Marcas(efeitos, 200) };
    return { efeitos, fx, tiros: null, fundos: new Map(), onda, pintor, tela, cena, cam, aro, luzes, pos, unico: materialUnico(), parado: new T.InstancedBufferAttribute(new Float32Array(4), 4), feitos: new Map() };
  }
  const peca = geo => { const m = new T.InstancedMesh(geo.clone().setAttribute('inst', E.parado), E.unico, 1); m.setMatrixAt(0, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; return m; };
  function modelo(tipo, lvl, mae) {
    const k = tipo + lvl + (mae ? 'mae' : ''); let f = E.feitos.get(k); if (f) { E.feitos.delete(k); E.feitos.set(k, f); return f; }
    const m = modeloTorre(tipo, lvl), banho = mae ? dourada : g => g, grupo = new T.Group(), base = peca(banho(m.base)), cabeca = peca(banho(m.cabeca));
    cabeca.position.y = m.altura; cabeca.rotation.order = 'YZX'; cabeca.rotation.y = m.vira ? -.75 : 0; grupo.add(base, cabeca); f = { tipo, lvl, m, cabeca, grupo, cor: mae ? '#ffc21f' : COR[tipo], mae, joias: [], pontos: null, prop: 0 };
    if (mae) { // coroa menor que a do mapa, para a torre aparecer
      cabeca.scale.setScalar(1.3); m.cabeca.computeBoundingBox(); f.coroa = peca(modeloCoroa()); f.coroa.scale.setScalar(1.35); f.altoCoroa = m.altura + m.cabeca.boundingBox.max.y * 1.3 + .02; f.coroa.position.y = f.altoCoroa; grupo.add(f.coroa);
      const joia = modeloJoia(); for (let i = 0; i < 8; i++) { const j = peca(joia); j.scale.set(.14, .21, .14); f.joias.push(j); grupo.add(j); } f.altoJoia = m.altura + .28; orbita(f, 0);
    }
    // contorno que cerca a torre em qualquer ângulo: o enquadramento não treme enquanto ela roda
    const faixas = new Map(), v = new T.Vector3(), anota = (r, y) => { const i = Math.round(y * 25), a = faixas.get(i); if (!a || r > a[0]) faixas.set(i, [r, y]); }; grupo.updateMatrixWorld(true);
    for (const o of grupo.children) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); anota(Math.hypot(v.x, v.z), v.y); } } anota(RAIO + .12, -.22); anota(RAIO + .02, 0); f.pontos = [...faixas.values()];
    E.feitos.set(k, f); limpa();
    return f;
  }
  // ---------- a torre em ação: dois segundos parada, quatro atirando. Modelo, efeitos e tiros são os do tabuleiro ----------
  let ritmo = .016, D = {}, tiros = [], prox = 0, tiro = -9, giro = -.75, ataca = false, desde = 0, roda = .55, ventoV = 0, ventoG = 0, lado = 1, prox2 = 0, visto = 0, modo = 'auto', coberta = false, FOLGA = [.09, 0, 1.05];
  const m4 = new T.Matrix4(), v3 = new T.Vector3(), s3 = new T.Vector3(), q4 = new T.Quaternion(), e3 = new T.Euler();
  const poeM = (x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => m4.compose(v3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz, 'YZX')), s3.set(sx, sy, sz));
  // raios de luz atrás da torre, na cor da família
  function fundo(cor) {
    let x = E.fundos.get(cor); if (x) return x; const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#0c141f'; g.fillRect(0, 0, 256, 256);
    const gr = g.createRadialGradient(128, 150, 0, 128, 150, 140); gr.addColorStop(0, cor + '70'); gr.addColorStop(1, cor + '00'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.save(); g.translate(128, 150); for (let i = 0; i < 16; i++) { g.rotate(PI2 / 16); const r = g.createLinearGradient(0, 0, 0, -200); r.addColorStop(0, cor + '55'); r.addColorStop(1, cor + '00'); g.fillStyle = r; g.beginPath(); g.moveTo(0, 0); g.lineTo(-13, -200); g.lineTo(13, -200); g.fill(); } g.restore();
    const h = g.createRadialGradient(128, 120, 0, 128, 120, 84); h.addColorStop(0, cor + '66'); h.addColorStop(1, cor + '00'); g.fillStyle = h; g.fillRect(0, 0, 256, 256);
    x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; E.fundos.set(cor, x); return x;
  }
  function municao() {
    const unico = E.unico, bala = new Lote(new Obra().bola(1, mat('#2b3038', .3, .8), {}, 12).fim(), unico, 20), dardo = new Lote(new Obra().barra([-.24, 0, 0], [.1, 0, 0], .02, mat('#ffe8c2', .5, 0, .3), {}, 5).cone(.06, .15, MAT.aco, { pos: [.16, 0, 0], rot: [0, 0, -PI / 2] }, 5).caixa(.1, .012, .11, MAT.pena, { pos: [-.21, 0, 0] }, .002).caixa(.1, .11, .012, MAT.pena, { pos: [-.21, 0, 0] }, .002).fim(), unico, 40), caco = new Lote(new Obra().cristal(.075, .34, gelo('#cfeaff', 1.1), { pos: [-.17, 0, 0], rot: [0, 0, -PI / 2] }, 5).fim(), unico, 20), solL = new Lote(new Obra().bola(1, luz('#ffb703', 2.3), {}, 16).fim(), unico, 20), ventania = new Lote(malhaRedemoinho(), matRedemoinho(.45), 8, false);
    for (const l of [bala, dardo, caco, solL, ventania]) E.efeitos.add(l.m); return { bala, dardo, caco, solL, ventania };
  }
  function solta() {
    lado = -lado; const [x, z] = [1.55 * lado, .8]; tiros.push({ x, z, h: .4, aoe: Math.min(1.2, D.aoe / 40), t0: seg, fase: Math.random() * 6 });
  }
  function raioTremido(s, k) {
    const hx = 10 * 1.1 / 40, hz = -9 * 1.1 / 40, ax = hx * Math.cos(giro) + hz * Math.sin(giro), az = -hx * Math.sin(giro) + hz * Math.cos(giro), ay = 31 * 1.1 / 40, by = s.h + .08;
    const dx = s.x - ax, dz = s.z - az, l = Math.hypot(dx, dz) || 1, px = -dz / l, pz = dx / l, pts = [[ax, ay, az]], n = 6;
    for (let i = 1; i < n; i++) { const p = i / n, z = (i % 2 ? 1 : -1) * (.2 + .06 * Math.sin(seg * 23 + i * 3)) + (Math.random() - .5) * .13; pts.push([ax + dx * p + px * z, ay + (by - ay) * p + (i % 2 ? .14 : -.14) + (Math.random() - .5) * .13, az + dz * p + pz * z]); }
    pts.push([s.x, by, s.z]);
    for (let i = 0; i < n; i++) { E.fx.risco.poe(...pts[i], ...pts[i + 1], '#8a2be2', .17, .45, 1.2); E.fx.risco.poe(...pts[i], ...pts[i + 1], '#c77dff', .075, .7, 1.6); E.fx.risco.poe(...pts[i], ...pts[i + 1], '#ffffff', .03, .8, 2); }
    for (const [x, y, z, q] of [[ax, ay, az, .2], [s.x, by, s.z, .28]]) E.fx.part.uma(x, y, z, 0, 0, 0, '#d9b3ff', { vida: .07, tam: q, grav: 0 });
    return k < 1;
  }
  function desenhaTiros() {
    const kind = atual.tipo, lvl = atual.lvl, m = atual.m, c = COR[kind], { bala, dardo, caco, solL } = E.tiros;
    tiros = tiros.filter(s => {
      const k = (seg - s.t0) / (atual.mae ? .2 : kind === 'mage' && lvl === 7 ? Math.max(.5, D.intervalo + .12) : DUR[kind]);
      if (!s.saiu) {
        s.saiu = 1; tiro = seg; const a = Math.atan2(-s.z, s.x), cx = Math.cos(a), cz = -Math.sin(a), [frente, ay] = m.boca; Object.assign(s, { ax: cx * frente, ay, az: cz * frente });
        if (atual.mae) ; else if (kind === 'cannon') { E.fx.part.estouro(s.ax, s.ay, s.az, 6, lvl === 6 ? '#7ff0ff' : lvl === 7 ? '#ffe066' : '#ffb03b', { vel: lvl === 7 ? 2.4 : 1.4, vida: .22, tam: lvl === 7 ? .42 : .24 }); E.fx.part.estouro(s.ax, s.ay, s.az, 3, '#776f69', { brilho: 0, vel: .7, grav: .8, vida: .7, tam: .3, alfa: .35 }); }
        else if (kind !== 'ice' && kind !== 'push' && kind !== 'mage') E.fx.part.uma(s.ax, s.ay, s.az, cx, 0, cz, kind === 'gun' ? '#ffd76b' : c, { vida: .1, tam: kind === 'sniper' ? .6 : .3, grav: 0 });
      }
      if (atual.mae) { const a = Math.max(0, 1 - k), alto = m.altura + 1.1; E.fx.risco.poe(0, alto, 0, s.x, s.h, s.z, '#ffb800', .3 * (.5 + a * .5), a, 1.1); E.fx.risco.poe(0, alto, 0, s.x, s.h, s.z, '#ffe98a', .1, a, 2.6); if (k < 1) return true; E.fx.part.estouro(s.x, s.h, s.z, 6, ['#ffd43b', '#ffffff'], { vel: 2, vida: .3, tam: .13 }); return false; }
      if (kind === 'mage' && lvl === 7) return raioTremido(s, k);
      if (kind === 'mage') {
        const dx = s.x - s.ax, dz = s.z - s.az, l = Math.hypot(dx, dz) || 1, n = 12, al = Math.max(0, Math.min(1, (1 - k) * 4)), em = p => { const w = Math.sin(p * PI) * Math.sin(p * 9 + k * 7 + s.fase) * (.1 + lvl * .013); return [s.ax + dx * p - dz / l * w, s.ay + (s.h - s.ay) * p + Math.sin(p * PI) * .18, s.az + dz * p + dx / l * w]; };
        let a = em(0); for (let i = 1; i <= n; i++) { const v = em(i / n); E.fx.risco.poe(...a, ...v, '#ff2f6d', .09 + lvl * .012, al * .85, 1.7); E.fx.risco.poe(...a, ...v, '#ffd0dc', .03, al * .8, 1.6); a = v; }
        for (let i = 0; i < 3; i++) { const p = 1 - (k * 1.4 + i / 3) % 1, v = em(p), u = em(Math.min(1, p + .1)); E.fx.risco.poe(...u, ...v, i % 2 ? '#8dffb0' : '#ffb3c8', .17 + lvl * .012, al, 2, 1); }
        return k < 1;
      }
      const q = Math.min(1, k), x = s.ax + (s.x - s.ax) * q, z = s.az + (s.z - s.az) * q; let y = s.ay + (s.h - s.ay) * q; const yaw = Math.atan2(-(s.z - s.az), s.x - s.ax);
      if (kind === 'sniper') { const cor = ['#d9c7ff', '#d9c7ff', '#c4a2ff', '#66e4ff', '#ff5a5a', '#8ef4ff', '#e08bff', '#c77dff'][lvl], a = 1 - q; if (lvl === 7) E.fx.risco.poe(s.ax, s.ay, s.az, s.x, s.h, s.z, '#7048e8', .26 * a, a * .5, 1.2); E.fx.risco.poe(s.ax, s.ay, s.az, s.x, s.h, s.z, cor, (.09 + lvl * .02) * (.4 + a * .6), a, 1.6 + lvl * .12); if (lvl >= 5) E.fx.risco.raio(s.ax, s.ay, s.az, s.x, s.h, s.z, cor, .06, a, .3, 6); }
      else if (kind === 'cannon' && lvl === 7) { y += Math.sin(q * PI) * .8; solL.poe(poeM(x, y, z, 0, seg * 9, 0, .24), 0); for (let j = 0; j < 4; j++) { const g = seg * 12 + j * PI / 2; E.fx.risco.poe(x + Math.cos(g) * .18, y + Math.sin(g) * .18, z + Math.sin(g) * .1, x + Math.cos(g) * .3, y + Math.sin(g) * .3, z + Math.sin(g) * .17, '#ff922b', .07, .7, 1.3); } E.fx.risco.poe(x - (s.x - s.ax) * .26, y - .08, z - (s.z - s.az) * .26, x, y, z, '#ff7a1a', .22, .6, 1.3, 1); E.fx.part.uma(x, y, z, 0, 0, 0, '#ffb703', { vida: .12, tam: .26, grav: 0 }); }
      else if (kind === 'cannon') { y += Math.sin(q * PI) * .7; if (lvl === 6) E.fx.part.uma(x, y, z, 0, 0, 0, '#7ff0ff', { vida: .25, tam: .42, grav: 0 }); bala.poe(poeM(x, y, z, 0, 0, 0, .085 + lvl * .01)); E.fx.risco.poe(x - (s.x - s.ax) * .14, y - .04, z - (s.z - s.az) * .14, x, y, z, lvl === 6 ? '#66e4ff' : '#ff9d2e', .16, .8, 1.6, 1); }
      else if (kind === 'push') { const cor = ['#ffdeeb', '#fcc2d7', '#faa2c1', '#f783ac', '#ff78a8', '#ff5f98', '#ffffff', '#e9eef7'][lvl], ux = Math.cos(yaw), uz = -Math.sin(yaw), dist = Math.hypot(s.x - s.ax, s.z - s.az) + .3; for (let i = 0; i < 2 + Math.floor(Math.min(lvl, 3) / 2); i++) { const p = q * 1.5 - i * .17; if (p < 0 || p > 1) continue; const r = .2 + lvl * .05 + p * .3, cx = s.ax + ux * (p * dist - r * .6), cz = s.az + uz * (p * dist - r * .6); let a = null; for (let j = -3; j <= 3; j++) { const g = j * .32, b = [cx + (ux * Math.cos(g) - uz * Math.sin(g)) * r, y, cz + (uz * Math.cos(g) + ux * Math.sin(g)) * r]; if (a) E.fx.risco.poe(...a, ...b, cor, .09 + lvl * .012, 1 - p * .7, 1.5); a = b; } } }
      else if (kind === 'ice') { caco.poe(poeM(x, y, z, 0, yaw, 0, 1 + lvl * .1)); E.fx.risco.poe(x - Math.cos(yaw) * .5, y, z + Math.sin(yaw) * .5, x, y, z, '#9bdcff', .13, .8, 1.5, 1); }
      else if (kind === 'arrow') { if (lvl >= 5) E.fx.risco.poe(x - Math.cos(yaw) * .8, y, z + Math.sin(yaw) * .8, x, y, z, lvl === 6 ? '#ff6b35' : lvl === 7 ? '#8fd0ff' : '#ffd43b', .22, 1, 2.4, 1); else E.fx.risco.poe(x - Math.cos(yaw) * .5, y, z + Math.sin(yaw) * .5, x, y, z, '#8dffab', .08, .6, 1.3, 1); dardo.poe(poeM(x, y, z, 0, yaw, 0, 1.1 + lvl * .06)); }
      else { const cor = lvl === 6 ? '#8eeaff' : lvl >= 4 ? '#ff7b5a' : '#ffe08a'; E.fx.risco.poe(x - Math.cos(yaw) * .6, y, z + Math.sin(yaw) * .6, x, y, z, cor, .075 + lvl * .008, 1, 2.2, 1); }
      if (k < 1) return true;
      const anel = (r, cr) => E.fx.chao.onda(s.x, s.z, .15, Math.max(.45, r), cr, .35);
      if (kind === 'cannon') { anel(s.aoe * .6, lvl === 6 ? '#5fe6ff' : '#ff9d2e'); E.fx.part.estouro(s.x, .3, s.z, 12, ['#ff7a1a', '#ffd43b', '#ffffff'], { vel: 1.6 + s.aoe, vida: .45, tam: .2 }); }
      else if (kind === 'ice') { anel(s.aoe * .6, '#8fd4ff'); E.fx.part.estouro(s.x, .3, s.z, 7, ['#d8f0ff', '#7cc4ff'], { vel: 1.4, vida: .5, tam: .11 }); }
      else if (kind === 'push') E.fx.part.estouro(s.x, .3, s.z, 4 + lvl, ['#ffffff', c], { vel: 1.5, vida: .45, tam: .11, grav: 0 });
      else if (kind === 'sniper') E.fx.part.estouro(s.x, .4, s.z, 8, ['#ffffff', c], { vel: 2.2, vida: .3, tam: .13 });
      else E.fx.part.estouro(s.x, .4, s.z, kind === 'gun' ? 1 : 3, kind === 'gun' ? '#ffe08a' : lvl >= 5 ? '#ffb03b' : '#b6ffc8', { vel: 1.6, vida: .22, tam: .1 });
      return false;
    });
  }
  function luta(dt) {
    const f = atual, m = f.m, { fx } = E, lotes = Object.values(E.tiros), g0 = f.grupo;
    const atira = f.tipo !== 'support' || f.mae, quer = atira && (modo === 'ataca' || modo === 'auto' && (seg - desde) % 6 > 2);
    if (quer !== ataca) { ataca = quer; if (quer) { prox = seg + .25; roda = ((g0.rotation.y % PI2) + PI2 + PI) % PI2 - PI; g0.rotation.y = roda; } else roda = g0.rotation.y || .55; }
    for (const e of [fx.risco, fx.chao, ...lotes]) e.zera();
    if (ataca) {
      g0.rotation.y += (0 - g0.rotation.y) * Math.min(1, dt * 8); D.intervalo = Math.max(.12, D.rate / (1 + (D.apoioVel || 0))); // cadência real desta torre
      if (seg >= prox) { solta(); prox = seg + D.intervalo; }
      if (tiros.length && m.vira) { const s = tiros[tiros.length - 1], a = Math.atan2(-s.z, s.x); let d = a - giro; d = Math.atan2(Math.sin(d), Math.cos(d)); giro += d * (1 - Math.exp(-dt * 14)); }
    } else { roda += dt * .65; g0.rotation.y = roda; let d = -.75 - giro; d = Math.atan2(Math.sin(d), Math.cos(d)); giro += d * Math.min(1, dt * 6); }
    desenhaTiros();
    const c = f.cor, forte = f.mae ? 1 : f.lvl / 7, dose = CALMO.matches ? 0 : leve ? .6 : 1;
    for (let k = dt * (14 + forte * 30) * dose; k > 0; k--) if (Math.random() < k) { const a = Math.random() * PI2, r = .45 + Math.random() * .5; fx.part.uma(Math.cos(a) * r, Math.random() * .3, Math.sin(a) * r, 0, .45 + Math.random() * .6, 0, Math.random() < .35 ? '#ffffff' : c, { vida: 1.1, grav: 0, tam: .045 + Math.random() * .07 }); }
    if (seg >= prox2) { prox2 = seg + 1.1; fx.chao.onda(0, 0, .55, 1.15, c, 1); }
    const n = f.mae ? 9 : f.lvl >= 5 ? 6 : 4; for (let i = 0; i < n; i++) { const a = seg * .5 + i * PI2 / n, x = Math.cos(a) * .86, z = Math.sin(a) * .86; fx.risco.poe(x, 0, z, x, .5 + forte * .9 + .15 * Math.sin(seg * 3 + i), z, c, .05 + forte * .03, .35, 1.4); }
    const rec = Math.max(0, 1 - (seg - tiro) / .16) * (f.tipo === 'cannon' ? .13 : f.tipo === 'sniper' ? .11 : f.tipo === 'ice' || f.tipo === 'mage' ? 0 : .05), g = m.vira ? giro : 0;
    f.cabeca.position.set(-Math.cos(g) * rec, m.altura, Math.sin(g) * rec); f.cabeca.rotation.set(0, g, rec * 1.2, 'YZX');
    if (f.tipo === 'push') { ventoV += ((ataca ? 7.5 : 0) - ventoV) * Math.min(1, dt * 4); ventoG -= ventoV * dt; if (ataca) E.tiros.ventania.poe(poeM(0, .5, 0, 0, ventoG, 0, 1.1)); }
    fx.chao.vive(uni.uT.value); for (const l of lotes) l.envia(); fx.part.envia(); fx.risco.envia(); fx.chao.envia();
  }
  // ---------- o bicho do guia: o mesmo corpo, andar e gestos do tabuleiro, sozinho no pedestal ----------
  const RB = .46, CICLO = 3.2, gestos = criaGestos({ fx: {} }), M = new T.Matrix4(), POS = new T.Vector3(), GIRO = new T.Quaternion(), ANG = new T.Euler(), TAM3 = new T.Vector3(); let quieto = false, poucos = () => false, voltaTorre = null, aberta = 0, vez0 = 0;
  const matriz = (y, rx, ry, rz, sx, sy, sz) => M.compose(POS.set(0, y, 0), GIRO.setFromEuler(ANG.set(rx, ry, rz, 'YZX')), TAM3.set(sx, sy, sz));
  function modeloVivo(f) {
    const k = 'bicho ' + f.id; let v = E.feitos.get(k); if (v) { E.feitos.delete(k); E.feitos.set(k, v); return v; }
    if (!E.pele) E.pele = animaMaterial(materialUnico({ bicho: true, rim: .5 }));
    const b = f.degrau ? modeloDoDegrau(f.degrau) : f.especie ? MODELO_NOVO[f.especie]() : f.necro ? modeloNecro(false) : f.id === 'dourado' ? modeloPassarinho() : modeloBicho(f.lote, f.bi), esc = RB / b.r, ouro = f.id === 'dourado', lote = animaLote(new Lote(b.geo, E.pele, 1)), grupo = new T.Group(), voa = f.voa || (f.tres || f.especie) === 'rainha' ? .4 : 0; grupo.add(lote.m);
    const x = { f, b, esc, lote, voa, asas: [], casca: null, golpe: GUIA.golpe(f, [...b.marcas]), chao: b.chao * esc + voa };
    if (f.voa) for (const s of [-1, 1]) { const a = peca(modeloAsa()); a.lado = s; x.asas.push(a); grupo.add(a); }
    if (b.marcas.has('casca') && !f.voa) grupo.add(x.casca = peca(f.lote < 5 ? cascaClareira() : modeloCasca()));
    x.escudo = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: '#74c0fc', transparent: true, opacity: .22, depthWrite: false })); x.escudo.visible = false; grupo.add(x.escudo);
    // enquadra pelo corpo de verdade, com folga em cima para o pulo
    const p = b.geo.attributes.position; let raio = RAIO + .12, alto = .6; for (let i = 0; i < p.count; i++) { raio = Math.max(raio, Math.min(1.5, Math.hypot(p.getX(i), p.getZ(i)) * esc)); alto = Math.max(alto, p.getY(i) * esc + x.chao); }
    v = { grupo, cor: ouro ? '#ffd43b' : b.cor, prop: 0, bicho: x, pontos: [[RAIO + .12, -.22], [RAIO + .02, 0], [raio * 1.08, alto * .45], [RB * 1.35, alto * 1.1 + (b.marcas.has('mola') ? 1.2 : ['salta', 'pulo'].includes(x.golpe[0]) ? .65 : .3)]] }; E.feitos.set(k, v); limpa(); return v;
  }
  function vive(v, t) {
    const x = v.bicho, { b, f, d, e } = x, dt = Math.min(.1, t - x.visto); x.visto = t; if (quieto && x.pronto) return; x.pronto = true;
    const volta = Math.floor((t - x.t0) / CICLO), q = (t - x.t0) % CICLO - 1.3, [tipo, cor] = x.golpe, bate = !quieto && q > 0 && q < 1.1, k = q / 1.1, novo = f.especie, chefe = f.cl.startsWith('chef') || f.cl === 'guardiao';
    if (bate && x.vez !== volta) {
      x.vez = volta; x.onda = t; if (tipo === 'joga') e.jogaAte = t + .6; else if (tipo === 'alto') e.cimaAte = t + .9; else if (tipo === 'abre') e.abreAte = t + .9; else if (tipo === 'gira') e.giraAte = t + .6; else if (tipo === 'defende' && e.gs) { e.gs.def = 0; e.gs.ate = t + .9; }
    }
    d.imune = bate && tipo === 'escudo'; d.passo = bate && tipo === 'corre' ? 'veloz' : null; const anda = quieto ? 0 : bate && ['pulo', 'defende', 'escudo', 'alto'].includes(tipo) ? .12 : 1; x.a += (anda - x.a) * Math.min(1, dt * 7);
    x.ciclo += dt * Math.min(14, (RITMO_NOVO[novo] || RITMO[b.forma] || 11) * .8) * (.25 + .75 * x.a) * (d.passo ? 1.9 : 1);
    const p = jeitoDeAndar(b.forma, b.marcas, x.ciclo, x.a, RB); if (novo) andarNovo(novo, p, x.ciclo, x.a, RB); const g = gestos.pose(e, d, p, t, dt, RB);
    if (chefe && !quieto) { const u = 1 + .04 * Math.sin(t * 2.2), r = bate && tipo === 'alto' ? Math.sin(k * PI) : 0; p.sx *= u * (1 + .1 * r); p.sy *= u * (1 + .14 * r); p.sz *= u * (1 + .1 * r); p.rz += Math.sin(t * 34) * .07 * r; } // respira e ruge
    if (bate && tipo === 'salta') p.y += Math.sin(k * PI) * .3;
    if (bate && tipo === 'pulo') { p.rx = 0; p.y = k < .4 ? 0 : Math.sin((k - .4) / .6 * PI) * .6; p.sy = k < .4 ? 1 - .75 * k : 1.08; p.sx = p.sz = k < .4 ? 1 + .4 * k : .96; }
    if (d.passo) p.rx += .22;
    const y = x.chao * p.sy + p.y + (x.voa && !quieto ? .05 * Math.sin(t * 3) : 0), ry = (b.vira ? .85 : 0) + (quieto ? .25 : .5 * Math.sin((t - x.t0) * .55)) + p.ry, s = x.esc;
    x.lote.zera(); x.lote.poe(matriz(y, p.rx, ry, p.rz, s * p.sx, s * p.sy, s * p.sz)); x.lote.anda(x.ciclo, x.a, !quieto && t * .8 % 3.3 < .16 ? 1 : 0, 0); x.lote.gesto(g[0], g[1], g[2], g[3]); x.lote.envia();
    for (const a of x.asas) { a.position.set(Math.cos(ry) * a.lado * RB * .6, y + RB * .3, -Math.sin(ry) * a.lado * RB * .6); a.rotation.set(0, ry + (a.lado < 0 ? PI : 0), quieto ? .3 : .2 + .95 * Math.sin(t * 17), 'YZX'); a.scale.setScalar(RB * (f.id === 'dourado' ? 2.9 : 2.5)); }
    if (x.casca) { x.casca.position.set(0, y, 0); x.casca.rotation.set(p.rx, ry, p.rz, 'YZX'); x.casca.scale.set(RB * 1.02 * p.sx, RB * 1.02 * p.sy, RB * 1.02 * p.sz); }
    x.escudo.visible = !!d.imune; x.escudo.position.set(0, y, 0); x.escudo.scale.setScalar(RB * 1.7);
    E.tela.style.opacity = bate && tipo === 'some' ? 1 - .75 * Math.sin(k * PI) : '';
    const o = x.onda == null ? 1 : (t - x.onda - (tipo === 'pulo' ? 1.05 : .1)) / .7; E.onda.visible = !quieto && !poucos() && o > 0 && o < 1; if (E.onda.visible) { E.onda.scale.setScalar(.45 + o * .5); E.onda.material.opacity = .8 * (1 - o); E.onda.material.color.set(cor); }
  }
  function limpa() { if (E.feitos.size <= GUARDA) return; const [velho, x] = E.feitos.entries().next().value; E.feitos.delete(velho); for (const o of x.grupo.children) { o.geometry.dispose(); if (o.dispose) o.dispose(); } }
  function troca(f, luz) { if (f !== atual) { if (atual) E.cena.remove(atual.grupo); E.cena.add(f.grupo); atual = f; E.aro.material.color.set(f.cor); E.luzes.material.color.set(f.cor).lerp(new T.Color('#ffffff'), .35); E.pintor.toneMappingExposure = luz; tiros = []; prox = seg + .15; tiro = -9; giro = -.75; desde = visto = seg; ataca = false; modo = 'auto'; }
    E.efeitos.visible = !f.bicho; E.luzes.visible = !!f.bicho; E.cena.background = f.bicho ? null : fundo(f.cor); }
  function abre() { if (!E) { E = monta(); vigia.observe(E.tela); } }
  function orbita(f, s) {
    f.joias.forEach((j, i) => { const a = s * .9 + i * PI / 4; j.position.set(Math.cos(a) * .96, f.altoJoia + .08 * Math.sin(s * 2 + i), Math.sin(a) * .96); j.rotation.y = -a; }); f.coroa.rotation.y = s * .8; f.coroa.position.y = f.altoCoroa + .05 * Math.sin(s * 2.4);
  }
  function enquadra(f, prop) {
    const { cam } = E;
    const [mT, mB, larga] = f.bicho ? [.0909, 0, 1.05] : FOLGA, qual = prop + '|' + mT + '|' + mB;
    if (f.prop !== qual) {
      const v = new T.Vector3(); let alto = 0; for (const [, y] of f.pontos) alto = Math.max(alto, y); const meio = alto * .45; cam.clearViewOffset(); cam.aspect = 1; cam.position.set(0, meio + Math.sin(ELEV) * 8.5, Math.cos(ELEV) * 8.5); cam.lookAt(0, meio, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      let x1 = 0, y0 = 9e9, y1 = -9e9; for (const [r, y] of f.pontos) for (const [x, z] of [[r, 0], [0, r], [0, -r], [r * .707, r * .707]]) { v.set(x, y, z).project(cam); x1 = Math.max(x1, Math.abs(v.x)); y0 = Math.min(y0, -v.y); y1 = Math.max(y1, -v.y); }
      const topo = (y0 + 1) / 2 * N, baixo = (y1 + 1) / 2 * N, h = Math.max(baixo - topo, x1 * N / prop) * larga, H = h / (1 - mT - mB); f.prop = qual; // no guia, 10% de folga toda em cima: é para onde o bicho cresce no pulo
      f.vista = [N / 2 - H * prop / 2, (topo + baixo) / 2 - h / 2 - mT * H, H * prop, H]; f.olho = cam.position.clone(); f.meio = meio;
    }
    cam.position.copy(f.olho); cam.lookAt(0, f.meio, 0); cam.setViewOffset(N, N, ...f.vista);
  }
  function mede() { const r = E.tela.parentElement.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, leve ? 1.5 : 2, 900 / Math.max(1, r.width)), w = Math.round(r.width * k), h = Math.round(r.height * k); if (w > 8 && h > 8 && (w !== L || h !== A)) E.pintor.setSize(L = w, A = h, false); }
  // o quadro muda de tamanho quando os textos da carta entram, quando a tela gira e quando a janela muda
  const vigia = new ResizeObserver(() => { if (E.tela.parentElement) { mede(); antes = 0; } });
  return {
    // põe a estátua dentro de um quadro da página; id = torre do mapa (para dar o pulo quando ela evolui)
    // dados = { rate, apoioVel, aoe } para a cadência e a explosão de verdade; folga = [em cima, embaixo, aperto] do quadro
    poe(onde, tipo, lvl, mae, id = null, dados = {}, folga) {
      if (falhou) return false; voltaTorre = [onde, tipo, lvl, mae, id, dados, folga]; if (aberta) return true; // o guia está por cima com um bicho: a torre volta quando ele fechar
      try {
        abre(); if (!E.tiros) E.tiros = municao(); D = { ...dados, rate: dados.rate || 1, aoe: dados.aoe || 0 }; FOLGA = folga || [.09, 0, 1.05]; const f = modelo(tipo, lvl, !!mae); troca(f, mae ? .82 : 1);
        if (id != null && nivel && nivel[0] === id && lvl > nivel[1]) subiu = seg; nivel = [id, lvl]; onde.append(E.tela); mede(); antes = 0; return true;
      } catch (e) { falhou = true; console.warn('estátua desligada:', e); return false; }
    },
    // bicho do guia num quadro da página. Devolve como parar, ou null se este aparelho não desenha a estátua
    bicho(onde, f, o) {
      if (falhou) return null;
      try {
        abre(); const v = modeloVivo(f), minha = aberta = ++vez0; quieto = !!o.quieto; poucos = o.leve; E.tela.style.opacity = '';
        Object.assign(v.bicho, { t0: seg, visto: seg, vez: -1, onda: null, pronto: false, ciclo: 0, a: quieto ? 0 : 1, e: { fase: 0 }, d: { lote: f.lote, bi: f.bi, necro: f.necro, hp: 1, maxhp: 1 } }); troca(v, 1); nivel = null; onde.append(E.tela); mede(); antes = 0;
        return () => { if (minha !== aberta) return; aberta = 0; E.onda.visible = false; E.tela.style.opacity = ''; E.tela.remove(); const t = voltaTorre; if (t && t[0].isConnected) this.poe(...t); };
      } catch (e) { falhou = true; aberta = 0; console.warn('bicho do guia desligado:', e); return null; }
    },
    get vivo() { return !!aberta; },
    // tocar na torre alterna entre atirar e ficar parada; com uma folha por cima ela nem é desenhada
    toca() { modo = ataca ? 'parada' : 'ataca'; }, cobre(sim) { coberta = sim; },
    anda(dt, ms) {
      seg += dt; ritmo += (dt - ritmo) * .06; // aparelho apertado: a estátua desenha menos vezes, para o tabuleiro não perder quadros
      if (!atual || !L || !E.tela.offsetWidth || coberta && !atual.bicho || ms - antes < (atual.bicho && leve ? 45 : ritmo > .036 ? 110 : ritmo > .024 ? 66 : 30)) return; antes = ms;
      const p = seg - subiu, pulo = p < .42 ? 1 + .12 * Math.sin(p / .42 * PI) : 1; enquadra(atual, L / A); if (atual.bicho) vive(atual, seg); else { luta(Math.min(.1, seg - visto)); atual.grupo.scale.setScalar(pulo); E.fx.part.u.uEsc.value = A / 2 * E.cam.projectionMatrix.elements[5]; } visto = seg; if (atual.mae) orbita(atual, seg);
      for (let i = 0; i < 12; i++) { const a = (atual.bicho ? 0 : seg * .9) + i * PI2 / 12; E.pos.setXYZ(i, Math.cos(a) * 1.02, .02 + .05 * Math.sin(seg * 2.5 + i), Math.sin(a) * 1.02); } E.pos.needsUpdate = true;
      E.pintor.render(E.cena, E.cam);
    },
  };
}
