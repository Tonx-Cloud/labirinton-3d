// Estátua da carta: a torre escolhida em pé num pedestal, girando devagar, com luz de estúdio e sombra.
// Tem um desenhista próprio e pequeno, criado só na primeira vez que uma carta aparece. Sem WebGL sobrando, poe() devolve false e fica a foto.
import { T, materialUnico, PI, PI2 } from './kit.js?v=a7a7325ab5';
import { modeloTorre, modeloCoroa, modeloJoia, dourada, COR } from './torres3d.js?v=a7a7325ab5';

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
    return { pintor, tela, cena, cam, aro, luzes, pos, unico: materialUnico(), parado: new T.InstancedBufferAttribute(new Float32Array(4), 4), feitos: new Map() };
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
    E.feitos.set(k, f); if (E.feitos.size > GUARDA) { const [velho, x] = E.feitos.entries().next().value; E.feitos.delete(velho); for (const o of x.grupo.children) { o.geometry.dispose(); o.dispose(); } }
    return f;
  }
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
      if (falhou) return false;
      try {
        if (!E) { E = monta(); vigia.observe(E.tela); } const f = modelo(tipo, lvl, !!mae); if (f !== atual) { if (atual) E.cena.remove(atual.grupo); E.cena.add(f.grupo); atual = f; E.aro.material.color.set(f.cor); E.luzes.material.color.set(f.cor).lerp(new T.Color('#ffffff'), .35); E.pintor.toneMappingExposure = mae ? .82 : 1; }
        if (id != null && nivel && nivel[0] === id && lvl > nivel[1]) subiu = seg; nivel = [id, lvl]; onde.append(E.tela); mede(); antes = 0; return true;
      } catch (e) { falhou = true; console.warn('estátua desligada:', e); return false; }
    },
    anda(dt, ms) {
      seg += dt; if (!atual || !L || !E.tela.offsetWidth || ms - antes < (leve ? 45 : 30)) return; antes = ms;
      const p = seg - subiu, pulo = p < .42 ? 1 + .12 * Math.sin(p / .42 * PI) : 1; enquadra(atual, L / A); atual.grupo.rotation.y = .55 + seg * .65; atual.grupo.scale.setScalar(pulo); if (atual.mae) orbita(atual, seg);
      for (let i = 0; i < 12; i++) { const a = seg * .9 + i * PI2 / 12; E.pos.setXYZ(i, Math.cos(a) * 1.02, .02 + .05 * Math.sin(seg * 2.5 + i), Math.sin(a) * 1.02); } E.pos.needsUpdate = true;
      E.pintor.render(E.cena, E.cam);
    },
  };
}
