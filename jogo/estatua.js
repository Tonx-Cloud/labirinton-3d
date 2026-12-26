// Estátua da carta: a torre escolhida em pé num pedestal, girando devagar, com luz de estúdio e sombra.
// Tem um desenhista próprio e pequeno, criado só na primeira vez que uma carta aparece. Sem WebGL sobrando, poe() devolve false e fica a foto.
import { T, materialUnico, Lote, PI, PI2 } from './kit.js?v=aad61ae244';
import { modeloBicho, modeloNecro, modeloAsa, modeloCasca, cascaClareira, animaMaterial, animaLote, jeitoDeAndar, criaGestos, RITMO } from './bichos3d.js?v=aad61ae244';
import { MODELO_NOVO, RITMO_NOVO, andarNovo, modeloPassarinho } from './chefes3d.js?v=aad61ae244';
import { modeloTorre, modeloCoroa, modeloJoia, dourada, COR } from './torres3d.js?v=aad61ae244';

const RAIO = .85, ELEV = 23 * PI / 180, N = 1000, GUARDA = 10;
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
    return { onda, pintor, tela, cena, cam, aro, luzes, pos, unico: materialUnico(), parado: new T.InstancedBufferAttribute(new Float32Array(4), 4), feitos: new Map() };
  }
  const peca = geo => { const m = new T.InstancedMesh(geo.clone().setAttribute('inst', E.parado), E.unico, 1); m.setMatrixAt(0, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; return m; };
  function modelo(tipo, lvl, mae) {
    const k = tipo + lvl + (mae ? 'mae' : ''); let f = E.feitos.get(k); if (f) { E.feitos.delete(k); E.feitos.set(k, f); return f; }
    const m = modeloTorre(tipo, lvl), banho = mae ? dourada : g => g, grupo = new T.Group(), base = peca(banho(m.base)), cabeca = peca(banho(m.cabeca));
    cabeca.position.y = m.altura; cabeca.rotation.y = m.vira ? -.75 : 0; grupo.add(base, cabeca); f = { grupo, cor: mae ? '#ffc21f' : COR[tipo], mae, joias: [], pontos: null, prop: 0 };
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
  // ---------- o bicho do guia: o mesmo corpo, andar e gestos do tabuleiro, sozinho no pedestal ----------
  const RB = .46, CICLO = 3.2, gestos = criaGestos({ fx: {} }), M = new T.Matrix4(), POS = new T.Vector3(), GIRO = new T.Quaternion(), ANG = new T.Euler(), TAM3 = new T.Vector3(); let quieto = false, poucos = () => false, voltaTorre = null, aberta = 0, vez0 = 0;
  const matriz = (y, rx, ry, rz, sx, sy, sz) => M.compose(POS.set(0, y, 0), GIRO.setFromEuler(ANG.set(rx, ry, rz, 'YZX')), TAM3.set(sx, sy, sz));
  function modeloVivo(f) {
    const k = 'bicho ' + f.id; let v = E.feitos.get(k); if (v) { E.feitos.delete(k); E.feitos.set(k, v); return v; }
    if (!E.pele) E.pele = animaMaterial(materialUnico({ bicho: true, rim: .5 }));
    const b = f.especie ? MODELO_NOVO[f.especie]() : f.necro ? modeloNecro(false) : f.id === 'dourado' ? modeloPassarinho() : modeloBicho(f.lote, f.bi), esc = RB / b.r, ouro = f.id === 'dourado', lote = animaLote(new Lote(b.geo, E.pele, 1)), grupo = new T.Group(), voa = f.voa || f.especie === 'rainha' ? .4 : 0; grupo.add(lote.m);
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
  function troca(f, luz) { if (f !== atual) { if (atual) E.cena.remove(atual.grupo); E.cena.add(f.grupo); atual = f; E.aro.material.color.set(f.cor); E.luzes.material.color.set(f.cor).lerp(new T.Color('#ffffff'), .35); E.pintor.toneMappingExposure = luz; } }
  function abre() { if (!E) { E = monta(); vigia.observe(E.tela); } }
  function orbita(f, s) {
    f.joias.forEach((j, i) => { const a = s * .9 + i * PI / 4; j.position.set(Math.cos(a) * .96, f.altoJoia + .08 * Math.sin(s * 2 + i), Math.sin(a) * .96); j.rotation.y = -a; }); f.coroa.rotation.y = s * .8; f.coroa.position.y = f.altoCoroa + .05 * Math.sin(s * 2.4);
  }
  function enquadra(f, prop) {
    const { cam } = E;
    if (f.prop !== prop) {
      const v = new T.Vector3(); let alto = 0; for (const [, y] of f.pontos) alto = Math.max(alto, y); const meio = alto * .45; cam.clearViewOffset(); cam.aspect = 1; cam.position.set(0, meio + Math.sin(ELEV) * 8.5, Math.cos(ELEV) * 8.5); cam.lookAt(0, meio, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      let x1 = 0, y0 = 9e9, y1 = -9e9; for (const [r, y] of f.pontos) for (const [x, z] of [[r, 0], [0, r], [0, -r], [r * .707, r * .707]]) { v.set(x, y, z).project(cam); x1 = Math.max(x1, Math.abs(v.x)); y0 = Math.min(y0, -v.y); y1 = Math.max(y1, -v.y); }
      const topo = (y0 + 1) / 2 * N, baixo = (y1 + 1) / 2 * N, h = Math.max(baixo - topo, x1 * N / prop) * 1.05, H = h * 1.1; f.prop = prop; // 10% de folga, toda em cima: é para onde a torre cresce no pulo
      f.vista = [N / 2 - H * prop / 2, (topo + baixo) / 2 - h / 2 - (H - h), H * prop, H]; f.olho = cam.position.clone(); f.meio = meio;
    }
    cam.position.copy(f.olho); cam.lookAt(0, f.meio, 0); cam.setViewOffset(N, N, ...f.vista);
  }
  function mede() { const r = E.tela.parentElement.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, leve ? 1.5 : 2, 900 / Math.max(1, r.width)), w = Math.round(r.width * k), h = Math.round(r.height * k); if (w > 8 && h > 8 && (w !== L || h !== A)) E.pintor.setSize(L = w, A = h, false); }
  // o quadro muda de tamanho quando os textos da carta entram, quando a tela gira e quando a janela muda
  const vigia = new ResizeObserver(() => { if (E.tela.parentElement) { mede(); antes = 0; } });
  return {
    // põe a estátua dentro de um quadro da página; id = torre do mapa (para dar o pulo quando ela evolui)
    poe(onde, tipo, lvl, mae, id = null) {
      if (falhou) return false; voltaTorre = [onde, tipo, lvl, mae, id]; if (aberta) return true; // o guia está por cima com um bicho: a torre volta quando ele fechar
      try {
        abre(); const f = modelo(tipo, lvl, !!mae); troca(f, mae ? .82 : 1);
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
    anda(dt, ms) {
      seg += dt; if (!atual || !L || !E.tela.offsetWidth || ms - antes < (leve ? 45 : 30)) return; antes = ms;
      const p = seg - subiu, pulo = p < .42 ? 1 + .12 * Math.sin(p / .42 * PI) : 1; enquadra(atual, L / A); if (atual.bicho) vive(atual, seg); else { atual.grupo.rotation.y = .55 + seg * .65; atual.grupo.scale.setScalar(pulo); } if (atual.mae) orbita(atual, seg);
      for (let i = 0; i < 12; i++) { const a = (atual.bicho ? 0 : seg * .9) + i * PI2 / 12; E.pos.setXYZ(i, Math.cos(a) * 1.02, .02 + .05 * Math.sin(seg * 2.5 + i), Math.sin(a) * 1.02); } E.pos.needsUpdate = true;
      E.pintor.render(E.cena, E.cam);
    },
  };
}
