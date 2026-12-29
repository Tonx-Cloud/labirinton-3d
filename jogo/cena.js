// Cenário: câmera, luz, arena de pedra, caminho iluminado, portões e o acabamento da imagem (brilho, contraste, vinheta).
import { T, Obra, M, mat, luz, uni, materialUnico, Lote, caixa, semente, PI, PI2, CALMO } from './kit.js?v=b6e148eee0';
import { TEMAS, cenarioDaHorda } from './temas.js?v=b6e148eee0';
import { montaEspecial, FUNDO } from './especiais3d.js?v=b6e148eee0';
import { montaRota, arRota, TEMAS_ROTA } from './rota3d.js?v=b6e148eee0';
Object.assign(TEMAS, TEMAS_ROTA);

export const QUALIDADES = {
  alta: { nome: 'Alta', pixel: 1, amostras: 4, cadaSombra: 2, sombra: 2048, brilho: true, particulas: 1 },
  media: { nome: 'Média', pixel: .8, amostras: 2, cadaSombra: 4, sombra: 1024, brilho: true, particulas: .6 },
  baixa: { nome: 'Baixa', pixel: .66, amostras: 0, cadaSombra: 4, sombra: 1024, brilho: false, particulas: .3 },
  leve: { nome: 'Leve', pixel: .55, amostras: 0, cadaSombra: 4, sombra: 0, brilho: false, particulas: .15 },
};
export const COLS = 22, ROWS = 14;
export const X = px => px / 40 - COLS / 2, Z = py => py / 40 - ROWS / 2;

const TELA = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`;

// emPe: a câmera olha pela ponta da saída, então a entrada fica em cima e a saída embaixo
const ROTA = .7;
export const INCLINA = [45, 85]; // de quase deitada até quase de cima, em graus
export function criaCena(canvas, emPe = false) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.setPixelRatio(1); renderer.autoClear = false; renderer.info.autoReset = false;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(17, 16 / 9, 15, 130);
  const unico = materialUnico();
  // cenário em uso. ?skin=gelo prende um deles, para conferir
  const preso = TEMAS[new URLSearchParams(location.search).get('skin')] ? new URLSearchParams(location.search).get('skin') : null;
  let cenario = preso || 'castelo', K = TEMAS[cenario];

  const sol = new T.DirectionalLight(...K.sol); sol.position.set(emPe ? 9 : -9, 20, 9); sol.target.position.set(0, 0, 0); cena.add(sol, sol.target);
  Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 10.5, bottom: -10.5, near: 5, far: 42 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 2.5;
  const contra = new T.DirectionalLight(...K.contra); contra.position.set(emPe ? -9 : 9, 7, emPe ? -7 : -10); const ceu = new T.HemisphereLight(...K.ceu); cena.add(contra, ceu); // luz fria por trás: recorta a silhueta das torres

  // nem todo celular desenha em textura de ponto flutuante: usa a melhor que esta placa aceitar. A primeira gasta metade da memória da segunda
  const gl = renderer.getContext(), aceita = (f, fmt, tipo) => { const t = gl.createTexture(), b = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f, 4, 4, 0, fmt, tipo, null); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.deleteFramebuffer(b); gl.deleteTexture(t); return ok; };
  const LEVE = aceita(gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT) ? { type: T.HalfFloatType, format: 'RGB', internalFormat: 'R11F_G11F_B10F' } : aceita(gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT) ? { type: T.HalfFloatType } : { type: T.UnsignedByteType }; renderer.resetState();

  // ---------- arena ----------
  const rnd = semente(77);
  // jan = janela em jogo dentro da grade de 22 x 14; o mapa pequeno é um pedaço do meio, e o mundo não muda de lugar quando ele cresce
  const jan = { c0: 0, r0: 0, c1: COLS - 1, r1: ROWS - 1 }, x0 = () => jan.c0 - 10.5, x1 = () => jan.c1 - 10.5, z0 = () => jan.r0 - 6.5, z1 = () => jan.r1 - 6.5;
  // forma = tabuleiro da campanha (mapas.js); porta = linha da entrada e da saída, que muda com ele
  let forma = null, especial = null, ar = null; const gate = { e: 6, s: 7 }, { pedra, vazio: semNada, sinal } = window.TABULEIROS; // especial = mapa desenhado à mão: cenário fixo e obstáculos próprios
  const aberto = (c, r) => (c === jan.c0 && r === gate.e) || (c === jan.c1 && r === gate.s), foraDaqui = (c, r) => c < jan.c0 || r < jan.r0 || c > jan.c1 || r > jan.r1, muro = (c, r) => !foraDaqui(c, r) && (c === jan.c0 || r === jan.r0 || c === jan.c1 || r === jan.r1 || pedra(forma, c, r) && !semNada(forma, c, r)) && !aberto(c, r);
  const tochas = [], acende = () => { tochas.length = 0; if (especial && especial.rota) return; for (const c of [3, 8, 13, 18]) if (c > jan.c0 && c < jan.c1) tochas.push([c - 10, z0()]); for (const z of [-3, 3]) for (const [x, g] of [[x0(), gate.e], [x1(), gate.s]]) if (Math.abs(z - (g - 6.5)) > 1.8) tochas.push([x, z]); }; acende(); // tocha não entra no arco
  const vazio = new T.InstancedBufferAttribute(new Float32Array(4), 4);
  const peca = (obra, material, pai) => { const m = new T.InstancedMesh(obra.fim().setAttribute('inst', vazio), material, 1); m.setMatrixAt(0, new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; pai.add(m); return m; };
  function arena() {
  if (especial && especial.rota) { const o = new Obra(); montaRota(o, especial, K); return peca(o, unico, cena); } // rota fixa: moldura, chão e terreno próprios
  const estatico = new Obra(), TIJOLO = K.tijolo; // claro e escuro por casa, para contar colunas e linhas de relance
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (muro(c, r) && !(especial && sinal(forma, c, r))) { // obstáculo de mapa especial tem desenho próprio
    estatico.caixa(.975, .5, .975, mat(TIJOLO[(r + c) % 2], .82, 0), { pos: [c - 10.5, .25, r - 6.5], ao: .4 }, .045); // um bloco só por casa: sem degrau nem emenda no meio
  }
  // torres de canto e tochas
  for (const [x, z] of [[x0(), z0()], [x1(), z0()], [x0(), z1()], [x1(), z1()]]) { estatico.cil(.6, .68, .85, mat(K.canto[0], .85), { pos: [x, .42, z] }, 10); estatico.cil(.7, .64, .18, mat(K.canto[1], .75), { pos: [x, .9, z] }, 10); for (let i = 0; i < 6; i++) estatico.caixa(.2, .2, .2, mat(K.canto[1], .8), { pos: [x + Math.cos(i * PI / 3) * .56, 1.06, z + Math.sin(i * PI / 3) * .56], rot: [0, -i * PI / 3, 0] }); K.enfeite?.(estatico, x, z); }
  for (const [x, z] of tochas) { estatico.cil(.13, .07, .34, M.acoEsc, { pos: [x, .66, z] }, 8); estatico.toro(.14, .025, M.ouro, { pos: [x, .82, z], rot: [PI / 2, 0, 0] }, 12); for (let i = 0; i < 3; i++) estatico.cone(.1 - i * .02, .3 + i * .05, luz(K.chama[i], 2 + i * .5), { pos: [x, .98 + i * .03, z], fx: [0, .02, 0, 0] }, 7); }
  // plataforma; nos mapas especiais ela desce, para caber o barranco da água e da lava
  const larg = x1() - x0() + 1, fundura = z1() - z0() + 1, desce = especial ? FUNDO : 0;
  if (especial) montaEspecial(estatico, forma, (c, r) => sinal(forma, c, r), [jan.c0, jan.r0, jan.c1, jan.r1]);
  if (especial) for (let r = jan.r0; r <= jan.r1; r++) for (let c = jan.c0; c <= jan.c1; c++) if (!sinal(forma, c, r)) estatico.caixa(1, FUNDO, 1, mat(K.base[0], .9), { pos: [c - 10.5, -.11 - FUNDO / 2, r - 6.5] }, .01); // sob a muralha de fora
  estatico.caixa(larg + .7, .5, fundura + .7, mat(K.base[0], .6, .3), { pos: [0, -.31 - desce, 0] }, .12); estatico.caixa(larg + 1.1, .5, fundura + 1.1, mat(K.base[1], .5, .5), { pos: [0, -.72 - desce, 0] }, .15);
  for (const s of [-1, 1]) { estatico.caixa(larg + .9, .07, .07, luz(K.base[2], 1.3), { pos: [0, -.42 - desce, s * (fundura / 2 + .42)] }, .01); estatico.caixa(.07, .07, fundura + .9, luz(K.base[2], 1.3), { pos: [s * (larg / 2 + .42), -.42 - desce, 0] }, .01); }
  return peca(estatico, unico, cena);
  }
  let pedraArena = arena();
  // portais medievais: dois pilares de pedra e um arco de aduelas. Cada um é um grupo, para virar um pouco para a câmera na tela deitada
  const R = .9, H0 = 1.3;
  function arco(cor) {
    const o = new Obra(), x = 0, z = 0, PEDRAS = K.pedras;
    for (const s of [-1, 1]) {
      o.caixa(.7, .22, .62, mat(PEDRAS[1], .9, 0), { pos: [x, .11, z + s * R], ao: .3 }, .04); // soco
      for (let k = 0; k < 3; k++) o.caixa(.56, .36, .48, mat(PEDRAS[k % 2], .88, 0), { pos: [x, .4 + k * .36, z + s * R] }, .04);
      o.caixa(.68, .13, .6, mat(PEDRAS[0], .8, 0), { pos: [x, H0 + .04, z + s * R] }, .02); // capitel
    }
    for (let k = 0; k < 9; k++) { const a = PI * (k + .5) / 9, giro = [PI / 2 - a, 0, 0];
      o.caixa(.56, .42, PI * R / 9 * .97, mat(PEDRAS[k % 2], .88, 0), { pos: [x, H0 + .08 + Math.sin(a) * R, z + Math.cos(a) * R], rot: giro }, .03);
      o.caixa(.58, .045, PI * (R - .23) / 9 * .7, luz(cor, 1.7), { pos: [x, H0 + .08 + Math.sin(a) * (R - .23), z + Math.cos(a) * (R - .23)], rot: giro }, .01); }
    o.caixa(.66, .56, .32, mat(PEDRAS[2], .7, 0), { pos: [x, H0 + .12 + R, z] }, .04); // pedra-chave
    o.bola(.17, luz(cor, 2.8), { pos: [x, H0 + .6 + R, z] }, 10);
    return o;
  }
  const portais = [[-10.5, -.5, '#37e06b'], [10.5, .5, '#ff4343']].map(([px, pz, cor]) => { const g = new T.Group(); g.position.set(px, 0, pz); cena.add(g); g.userData = { cor, pedra: peca(arco(cor), unico, g) }; return g; });

  // ---------- porta da entrada: duas folhas de madeira ferrada, presas na face do arco que dá para o labirinto ----------
  // PORTA: 'fica' = abre e fica aberta · 'some' = abre e some
  const PORTA = new URLSearchParams(location.search).get('porta') || 'fica', ABERTA = 1.85, VAO = .64, NASCE = 1.38;
  const matPorta = materialUnico({ rim: .2 }); matPorta.transparent = true;
  const folhas = [-1, 1].map(lado => { // lado = em que pilar está a dobradiça
    const o = new Obra(), topo = u => NASCE + Math.sqrt(Math.max(0, VAO * VAO - (VAO - u) ** 2)); // u = distância da dobradiça: fechadas, as duas formam o arco
    const tabua = (u0, u1, esp) => { const s = new T.Shape(); s.moveTo(u0, .05); s.lineTo(u1, .05); for (let i = 0; i <= 5; i++) { const u = u1 - (u1 - u0) * i / 5; s.lineTo(u, topo(u)); } s.closePath(); return new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }).translate(0, 0, -esp / 2).rotateY(-PI / 2); };
    const poe = (geo, mt) => o.add(geo, mt, { esc: [1, 1, -lado] });
    poe(tabua(0, VAO, .08), mat('#3c2414', .85));
    for (let k = 0; k < 4; k++) poe(tabua(k * VAO / 4 + .012, (k + 1) * VAO / 4 - .012, .13), mat(k % 2 ? '#a96f38' : '#cf9552', .75));
    for (const y of [.34, 1.14]) { o.caixa(.18, .12, VAO - .03, M.acoEsc, { pos: [0, y, -lado * (VAO - .03) / 2] }, .02); for (const u of [.09, .31, .53]) for (const s of [-1, 1]) o.bola(.038, M.ouro, { pos: [s * .1, y, -lado * u] }, 6); }
    for (let i = 0; i < 6; i++) { const a = i * VAO / 6, b = (i + 1) * VAO / 6; o.barra([0, topo(a), -lado * a], [0, topo(b), -lado * b], .045, M.ouro, {}, 5); }
    o.barra([0, .06, -lado * (VAO - .02)], [0, NASCE + VAO - .02, -lado * (VAO - .02)], .03, M.acoEsc, {}, 5);
    for (const s of [-1, 1]) o.toro(.095, .024, M.ouro, { pos: [s * .11, .76, -lado * (VAO - .15)], rot: [0, PI / 2, 0] }, 12);
    const p = new T.Group(); p.position.set(.2, 0, lado * VAO); portais[0].add(p); peca(o, matPorta, p); return { p, lado };
  });
  let apertado = false;
  let abre = 0, alvoAbre = 0, sumida = 0, pressa = 1;
  function poePorta() {
    const a = abre * abre * (3 - 2 * abre) * ABERTA;
    for (const f of folhas) { f.p.rotation.y = -f.lado * a; f.p.position.y = -sumida * .7; f.p.visible = sumida < .99; }
    matPorta.opacity = 1 - sumida;
  }
  // aberta = horda em andamento; vel = velocidade do jogo; jaEsta = primeira leitura, sem animação
  function porta(aberta, vel, jaEsta) {
    pressa = Math.max(1, vel || 1); const alvo = aberta ? 1 : 0;
    if (jaEsta) { alvoAbre = abre = alvo; sumida = PORTA === 'some' ? alvo : 0; poePorta(); return; }
    if (alvo === alvoAbre) return; alvoAbre = alvo; if (!alvo && sumida > 0) abre = 0; // a que sumiu volta já fechada
  }

  // ---------- setinhas: verdes entrando pela porta, vermelhas saindo ----------
  const chapaSeta = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }).rotateX(-PI / 2); };
  const gSeta = chapaSeta([[.3, 0], [-.08, .58], [-.38, .58], [0, 0], [-.38, -.58], [-.08, -.58]]), gBorda = chapaSeta([[.43, 0], [-.01, .68], [-.57, .68], [-.13, 0], [-.57, -.68], [-.01, -.68]]);
  const setas = [['#2dff6a', 0], ['#ff2f2f', 1]].flatMap(([cor, saida]) => [0, 1, 2].map(i => {
    const g = new T.Group(), frente = new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(1.25), transparent: true, depthWrite: false }), tras = new T.MeshBasicMaterial({ color: '#04100a', transparent: true, depthWrite: false });
    const b = new T.Mesh(gBorda, tras), f = new T.Mesh(gSeta, frente); b.position.y = -.06; b.renderOrder = 2; f.renderOrder = 3; g.add(b, f); portais[saida].add(g); return { g, frente, tras, saida, i }; // filha do arco: vira junto com ele
  }));
  function andaSetas() {
    // distância até o meio do arco. Em pé elas começam bem acima dele, senão o próprio arco esconde
    // no quadro 1080x1920 (classe vertical) não sobra folga: elas passam por cima do arco, sem encolher o tabuleiro
    const justo = apertado || document.documentElement.classList.contains('vertical'), trecho = justo ? [[-2.0, -.8], [.3, 1.3]] : emPe ? [[-2.95, -1.4], [.65, 2.15]] : [[-1.05, .15], [-.15, 1.05]];
    const alto = !emPe && !justo; // deitado não há lado livre entre o arco e os painéis: elas correm por cima dos arcos
    for (const s of setas) { const p = (uni.uT.value * .75 + s.i / 3) % 1, [a, b] = trecho[s.saida], some = Math.min(1, p / .22, (1 - p) / .22); s.g.position.set(a + (b - a) * p, alto ? 3.1 : .3, 0); s.g.scale.setScalar(alto ? .85 : 1); s.frente.opacity = some; s.tras.opacity = some * .8; s.frente.depthTest = s.tras.depthTest = !justo; }
  }

  // ---------- coordenadas gravadas no alto do muro: colunas A a T, linhas 1 a 12 ----------
  const letras = document.createElement('canvas'); letras.width = 768; letras.height = 384; const pintaLetras = () => { const g = letras.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 768, 384); g.font = '800 68px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 32; i++) { const s = i < 20 ? String.fromCharCode(65 + i) : i - 19 + '', x = i % 8 * 96 + 48, y = (i >> 3) * 96 + 47; g.fillStyle = '#00000055'; g.fillText(s, x + 2, y + 11); g.fillStyle = K.letra[0]; for (let k = 7; k > 0; k--) g.fillText(s, x, y + k); g.fillStyle = K.letra[1]; g.fillText(s, x, y); } }; pintaLetras(); // letra em relevo: sombra, lateral escura e face clara
  const txLetras = new T.CanvasTexture(letras); txLetras.colorSpace = T.SRGBColorSpace; txLetras.anisotropy = 4;
  // na primeira página de um navegador recém-aberto a folha pode sair vazia, ou chegar vazia à placa, e não há aviso: confere, pinta de novo se preciso e manda outra vez
  const mandaLetras = () => { const d = letras.getContext('2d').getImageData(0, 0, 768, 96).data; let tem = false; for (let i = 3; i < d.length && !tem; i += 4) tem = d[i] > 0; if (!tem) pintaLetras(); txLetras.needsUpdate = true; };
  for (const s of [1, 3, 8, 20, 40]) setTimeout(mandaLetras, s * 1000);
  const placas = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: txLetras, transparent: true, depthWrite: false, opacity: .78 })); placas.renderOrder = 1; placas.frustumCulled = false; cena.add(placas);
  const gravaCoordenadas = () => { // sempre de pé para quem olha, nas duas posições da tela
    const lado = emPe ? .43 : .33; placas.material.opacity = 1; const p = [], u = [], idx = [], poe = (i, x, z) => { const n = p.length / 3; for (const [d, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [dx, dz] = emPe ? [b, -d] : [d, b]; p.push(x + dx * lado, .56, z + dz * lado); u.push((i % 8 + (d + 1) / 2) / 8, 1 - ((i >> 3) + (b + 1) / 2) / 4); } idx.push(n, n + 2, n + 1, n, n + 3, n + 2); };
    for (let c = jan.c0 + 1; c < jan.c1; c++) for (const z of [z0(), z1()]) poe(c - 1, c - 10.5, z); // a letra da casa não muda quando o mapa cresce
    for (let r = jan.r0 + 1; r < jan.r1; r++) { if (!aberto(jan.c0, r)) poe(19 + r, x0(), r - 6.5); if (!aberto(jan.c1, r)) poe(19 + r, x1(), r - 6.5); }
    const g = placas.geometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(idx);
  }; gravaCoordenadas();

  // ---------- piso: uma laje por casa; as do caminho ficam mais claras ----------
  const piso = new T.InstancedMesh(caixa(.972, .12, .972, .03), new T.MeshLambertMaterial(), COLS * ROWS); piso.receiveShadow = true; piso.frustumCulled = false;
  const corPiso = [], alvoPiso = [], tomPiso = [], m4 = new T.Matrix4(), c0 = new T.Color();
  const assoalha = () => { for (let i = 0; i < COLS * ROWS; i++) { const c = i % COLS, r = Math.floor(i / COLS); m4.makeTranslation(c - 10.5, -.06 + (muro(c, r) ? 0 : (rnd() - .5) * .012), r - 6.5); if (foraDaqui(c, r) || semNada(forma, c, r) || especial && sinal(forma, c, r) === '~') m4.makeScale(0, 0, 0); piso.setMatrixAt(i, m4); } piso.instanceMatrix.needsUpdate = true; }; assoalha();
  for (let i = 0; i < COLS * ROWS; i++) { const c = i % COLS, r = Math.floor(i / COLS); tomPiso.push(.98 + rnd() * .04); const b = new T.Color(K.piso[(c + r) % 2 ? 0 : 1]).multiplyScalar(tomPiso[i]); corPiso.push(b); alvoPiso.push(b.clone()); piso.setColorAt(i, b); }
  cena.add(piso);

  // ---------- caminho: faixa com setas correndo para a saída ----------
  // ROTA: quanto do caminho aparece por cima do chão (1 = cheio). Baixo de propósito: o cenário tem que aparecer por baixo.
  // no chão ela entra com potência 1,5 porque a mistura é feita em luz, e na tela 0,7 de luz ainda parecia 0,8
  const uCam = { uT: uni.uT, uNovo: { value: 0 }, uTam: { value: 1 }, uCor: { value: new T.Vector3(...K.seta) }, uForca: { value: K.forca * ROTA } };
  const matCam = new T.ShaderMaterial({ uniforms: uCam, transparent: true, depthWrite: false, vertexShader: `attribute float ao;varying vec2 vUv;void main(){vUv=vec2(uv.x,ao);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float uT,uNovo,uTam,uForca;uniform vec3 uCor;void main(){float d=abs(vUv.x);float x=vUv.y*1.6-uT*1.5+d*.55;float f=fract(x);float seta=smoothstep(.0,.06,f)*smoothstep(.36,.28,f)*smoothstep(.62,.52,d);
     float beira=smoothstep(.74,.84,d)*smoothstep(1.,.92,d);float onda=exp(-pow((vUv.y-uNovo*uTam*1.3)*.55,2.))*step(uNovo,.999);
     vec3 c=uCor;float a=(seta*.17+beira*.06+.015*step(d,.92))*uForca+onda*.32;gl_FragColor=vec4(c*(.8+seta*.15+onda*1.5),min(a,1.));}` });
  const faixa = new T.Mesh(new T.BufferGeometry(), matCam); faixa.position.y = .022; faixa.renderOrder = 1; faixa.frustumCulled = false; cena.add(faixa);
  let chave = '';
  function caminho(p) {
    const k = p.join(';'); if (k === chave) return; const primeira = !chave; chave = k; if (p.length < 2) { faixa.visible = false; return; } faixa.visible = true;
    // cantos arredondados: troca a quina por uma curva curta
    const P = p.map(([c, r]) => [c - 10.5, r - 6.5]), pts = [P[0]];
    for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]]; if (a[0] + c[0] === 2 * b[0] && a[1] + c[1] === 2 * b[1]) { pts.push(b); continue; } const A = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], C = [(c[0] + b[0]) / 2, (c[1] + b[1]) / 2]; for (let j = 0; j <= 6; j++) { const t = j / 6, q = 1 - t; pts.push([q * q * A[0] + 2 * q * t * b[0] + t * t * C[0], q * q * A[1] + 2 * q * t * b[1] + t * t * C[1]]); } }
    pts.push(P[P.length - 1]);
    const pos = [], uv = [], ao = [], idx = []; let L = 0; const w = .3;
    pts.forEach((v, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; if (i) L += Math.hypot(v[0] - pts[i - 1][0], v[1] - pts[i - 1][1]); for (const s of [-1, 1]) { pos.push(v[0] - dz / l * w * s, 0, v[1] + dx / l * w * s); uv.push(s, 0); ao.push(L); } if (i) { const n = i * 2; idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('ao', new T.Float32BufferAttribute(ao, 1)); g.setIndex(idx); faixa.geometry.dispose(); faixa.geometry = g; matCam.side = T.DoubleSide;
    uCam.uTam.value = L; uCam.uNovo.value = primeira ? 1 : 0;
    trilha = new Set(p.map(([c, r]) => r * COLS + c)); tinge();
  }
  // casa com torre fica escura, a livre fica clara: dá para ver de relance onde ainda cabe
  let trilha = new Set(), cheias = new Set(), kCheias = '';
  function tinge() { alvoPiso.forEach((a, i) => { a.copy(corPiso[i]); if (trilha.has(i)) a.lerp(c0.set(K.trilha[0]), K.trilha[1] * ROTA ** 1.5); if (cheias.has(i)) a.multiplyScalar(.42); }); pisoVivo = 60; }
  function ocupa(casas) { const k = casas.join(); if (k === kCheias) return; kCheias = k; cheias = new Set(casas); tinge(); }
  let pisoVivo = 0, indo = null;
  function anda(dt) {
    if (indo) { indo.t = Math.min(1, indo.t + dt / 1.4); const q = indo.t, k = q * q * (3 - 2 * q); hx = indo.hx + (indo.ax - indo.hx) * k; hz = indo.hz + (indo.az - indo.hz) * k; medeCantos(); if (regiao) enquadra(regiao); pedraArena.position.y = -.7 * (1 - k) ** 2; renderer.shadowMap.needsUpdate = true; if (q === 1) indo = null; }
    if (abre !== alvoAbre) { abre = alvoAbre ? Math.min(1, abre + dt * pressa / .45) : Math.max(0, abre - dt / .6); }
    if (PORTA === 'some') sumida = alvoAbre && abre === 1 ? Math.min(1, sumida + dt * pressa / .35) : !alvoAbre ? Math.max(0, sumida - dt / .3) : sumida;
    poePorta(); andaSetas(); if (ar) { ar.g.visible = Q.particulas > .2; ar.anda(); }
    if (uCam.uNovo.value < 1) uCam.uNovo.value = Math.min(1, uCam.uNovo.value + dt * .9);
    if (pisoVivo > 0) { pisoVivo--; for (let i = 0; i < alvoPiso.length; i++) { piso.getColorAt(i, c0); c0.lerp(alvoPiso[i], pisoVivo ? .12 : 1); piso.setColorAt(i, c0); } piso.instanceColor.needsUpdate = true; }
  }

  // ---------- fundo: corrente sanguínea desfocada, bem escura para não disputar com o labirinto ----------
  // desenhado numa textura pequena, a cada 6 quadros: é borrado mesmo, e em tela cheia custava mais que as torres
  const cenaF = new T.Scene(), rtF = new T.WebGLRenderTarget(320, 180, { ...LEVE, depthBuffer: false });
  const fundo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: uni.uT, uProp: { value: 16 / 9 }, f0: { value: new T.Vector3(...K.fundo[0]) }, f1: { value: new T.Vector3(...K.fundo[1]) }, f2: { value: new T.Vector3(...K.fundo[2]) }, f3: { value: new T.Vector3(...K.fundo[3]) } }, vertexShader: TELA,
    fragmentShader: `varying vec2 vUv;uniform float uT,uProp;uniform vec3 f0,f1,f2,f3;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
     void main(){vec2 p=(vUv-.5)*vec2(uProp,1.);vec3 c=mix(f0,f1,smoothstep(-.6,.7,p.x+p.y*.6));
     for(int k=0;k<2;k++){float s=k==0?3.2:5.5;vec2 q=p*s+vec2(uT*(k==0?.05:.09),sin(uT*.1+float(k))*.2),i=floor(q),f=fract(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h(i+g),h(i+g+7.));float r=.22+.3*h(i+g+3.),d=length((g+o-f)*vec2(1.,1.35));float disco=smoothstep(r,r*.55,d),miolo=smoothstep(r*.2,r*.7,d);c+=mix(f2,f3,h(i+g+11.))*disco*(.35+.65*miolo)*(k==0?.5:.28);}}
     gl_FragColor=vec4(c*(1.-.5*dot(p,p)),1.);}` }));
  fundo.frustumCulled = false; cenaF.add(fundo);
  const telaF = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, uniforms: { t: { value: rtF.texture } }, vertexShader: TELA, fragmentShader: 'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}' })); telaF.renderOrder = 50; telaF.frustumCulled = false; cena.add(telaF); // por último: só preenche o que sobrou

  // ---------- acabamento ----------
  let Q = QUALIDADES.alta, alvo = null, niveis = [], L = 1, A = 1;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; const camQ = new T.Camera();
  const passe = (frag, u) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: TELA, fragmentShader: 'varying vec2 vUv;' + frag });
  const desce = passe(`uniform sampler2D t;uniform vec2 px;uniform float corte;void main(){vec3 c=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+o*px).rgb;}c/=8.;
     if(corte>0.){c=min(c,vec3(14.));float b=max(c.r,max(c.g,c.b));c*=smoothstep(corte,corte+.9,b);}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, corte: { value: 0 } });
  const sobe = passe(`uniform sampler2D t;uniform vec2 px;uniform float f;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vUv+o*px).rgb*2.;}c+=texture2D(t,vUv+vec2(px.x*2.,0.)).rgb+texture2D(t,vUv-vec2(px.x*2.,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y*2.)).rgb+texture2D(t,vUv-vec2(0.,px.y*2.)).rgb;gl_FragColor=vec4(c/12.*f,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, f: { value: 1 } });
  sobe.blending = T.AdditiveBlending; sobe.transparent = true;
  const uFim = { t: { value: null }, b: { value: null }, fb: { value: .5 }, uT: uni.uT, uGelo: uni.uGelo, uTurbo: uni.uTurbo, clarao: { value: 0 }, dano: { value: 0 }, vida: { value: 0 }, escuro: { value: 0 }, foco: { value: new T.Vector3(.5, .5, 1) } };
  const fim = passe(`uniform sampler2D t,b;uniform float fb,uT,uGelo,uTurbo,clarao,dano,vida,escuro;uniform vec3 foco;
     vec3 tom(vec3 c){float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.72)return c;float d=1.-.72;float n=1.-d*d/(p+d-.72);c*=n/p;float g=1.-1./(.12*(p-n)+1.);return mix(c,vec3(n),g);}
     void main(){vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*fb;vec2 q=vUv-.5;float v=dot(q,q);
     if(escuro>0.)c*=1.-escuro*smoothstep(.12,.55,length((vUv-foco.xy)*vec2(foco.z,1.)));
     c=mix(c,c*vec3(.72,.95,1.25)+vec3(.0,.02,.05),uGelo*.6);c+=vec3(.15,.45,.7)*uGelo*smoothstep(.2,.5,v)*.5;c+=vec3(1.,.42,.06)*uTurbo*smoothstep(.22,.5,v)*.55;c+=vec3(1.,.05,.08)*dano*smoothstep(.1,.5,v)*1.2;c+=vec3(1.,.2,.45)*vida*(.12+v);c+=clarao;
     c=tom(c*1.12);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12);c*=1.-v*.38;gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`, uFim);
  const desenha = (m, onde) => { quad.material = m; renderer.setRenderTarget(onde); renderer.render(quad, camQ); };

  function qualidade(nome) {
    Q = QUALIDADES[nome]; const s = Q.sombra; sol.castShadow = !!s; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
    if (s) { sol.shadow.mapSize.set(s, s); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } } renderer.shadowMap.needsUpdate = true;
    cena.traverse(o => { if (o.material) o.material.needsUpdate = true; }); tamanho(L, A, escalaPx); return Q;
  }
  // w x h = tamanho do quadro em medidas da página; k = quantos pixels reais cada medida ocupa
  let escalaPx = 1, regiao = null;
  function tamanho(w, h, k = 1) {
    L = w; A = h; escalaPx = k; const e = Math.min(k, 1.5) * Q.pixel, W = Math.max(64, Math.round(w * e)), H = Math.max(64, Math.round(h * e));
    renderer.setSize(W, H, false); if (alvo) alvo.dispose(); niveis.forEach(n => n.dispose());
    alvo = new T.WebGLRenderTarget(W, H, { ...LEVE, samples: Q.amostras }); niveis = [];
    if (Q.brilho) for (let i = 2; i <= 5; i++) niveis.push(new T.WebGLRenderTarget(Math.max(2, W >> i), Math.max(2, H >> i), { ...LEVE, depthBuffer: false }));
    fundo.material.uniforms.uProp.value = uFim.foco.value.z = w / h; if (regiao) enquadra(regiao);
  }
  // acha a distância em que a arena inteira cabe na região livre da tela (entre os painéis)
  const cantos = Array.from({ length: 10 }, () => new T.Vector3()), FOLGA = [new T.Vector3(), new T.Vector3()], PONTAS = [new T.Vector3(), new T.Vector3()]; // PONTAS: vistos quase de cima, os arcos passam da borda
  // hx e hz = metade da largura e da fundura que a câmera mostra; no crescimento elas correm de um tamanho ao outro
  let hx = 11, hz = 7;
  function medeCantos() {
    let i = 0; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, .55]) cantos[i++].set(x * (hx + .1), y, z * (hz + .1));
    const ze = gate.e - 6.5, zs = gate.s - 6.5; cantos[8].set(.5 - hx, 2.7, ze); cantos[9].set(hx - .5, 2.7, zs); // o topo dos portais também tem de caber
    FOLGA[0].set(-hx - 2.6, .3, ze); FOLGA[1].set(hx + 1.7, .3, zs); PONTAS[0].set(-hx - 2, 0, ze); PONTAS[1].set(hx + 2, 0, zs);
  } medeCantos();
  // e, em pé no celular, o lugar das setinhas, que ficam fora do tabuleiro
  // (FOLGA, medida em medeCantos)
  const VIRADA = .55; // quanto os arcos viram para a câmera na tela deitada (radianos); 0 = retos, como antes
  const v3 = new T.Vector3(); let camBase = new T.Vector3();
  // inclinação da câmera em graus: 90 seria olhar bem de cima. Zero = a de fábrica, uma com a tela em pé e outra deitada
  let inclinada = 0; const elev = () => inclinada || (emPe ? 64 : 56);
  function inclina(g) { inclinada = 0; if (g && g !== elev()) inclinada = Math.max(INCLINA[0], Math.min(INCLINA[1], g)); if (regiao) enquadra(regiao); return inclinada; }
  function enquadra(r) {
    regiao = r; const ELEV = elev() * PI / 180; cam.aspect = L / A; const virada = emPe ? 0 : +(new URLSearchParams(location.search).get('virada') ?? VIRADA); portais[0].rotation.y = -virada; portais[1].rotation.y = virada; cam.clearViewOffset(); let lo = 20, hi = 330, cx = 0, cy = 0;
    for (let i = 0; i < 26; i++) {
      const d = (lo + hi) / 2; cam.position.set(emPe ? Math.cos(ELEV) * d : 0, Math.sin(ELEV) * d, emPe ? 0 : Math.cos(ELEV) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9; for (const c of elev() > 66 ? [...cantos, ...PONTAS] : cantos) { v3.copy(c).project(cam); const x = (v3.x + 1) / 2 * L, y = (1 - v3.y) / 2 * A; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 - x0 > r.w || y1 - y0 > r.h) lo = d; else hi = d; cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    }
    cam.far = Math.max(130, hi + 40); // o tabuleiro pequeno (card da torre aberto em pé) fica longe da câmera
    ox = cx - (r.x + r.w / 2); oy = cy - (r.y + r.h / 2);
    // tela baixa: o tabuleiro não encolhe por causa das setinhas; sem folga acima e abaixo, elas passam por cima do arco
    apertado = emPe && !FOLGA.every(c => { v3.copy(c).project(cam); const y = (1 - v3.y) / 2 * A - oy; return y >= r.y && y <= r.y + r.h; }); lente(); camReta.copy(cam.position); poeGiro();
  }
  // lente: aproxima a imagem já enquadrada. x, y = canto do recorte, sempre dentro do tabuleiro
  const vista = { z: 1, x: 0, y: 0, giro: 0 }, borda = { x0: 0, x1: 0, y0: 0, y1: 0 }, camReta = new T.Vector3(), EIXO = new T.Vector3(0, 1, 0); let ox = 0, oy = 0;
  // gira a câmera em volta do tabuleiro; toque e placas continuam certos porque saem da mesma câmera
  function poeGiro() { camBase.copy(camReta).applyAxisAngle(EIXO, vista.giro); cam.position.copy(camBase); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); mede(); aplica(); }
  // até onde vai o tabuleiro na página, sem contar a lente: girado ou inclinado, ele ocupa outro lugar
  function mede() {
    let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9; for (const x of [-hx, hx]) for (const z of [-hz, hz]) { const [px, py] = projeta(x, 0, z), a = px / vista.z + vista.x, b = py / vista.z + vista.y; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    Object.assign(borda, { x0, x1, y0, y1 });
  }
  const gira = d => { vista.giro += d; poeGiro(); };
  // ao soltar os dedos, encaixa no zoom normal e no ângulo reto que estiver pertinho
  // e, se o gesto foi de afastar, não deixa o tabuleiro mais fora do lugar do que estava quando ele começou
  const foto = () => ({ z: vista.z, s: sobras() });
  function assenta(inicio) { const r = regiao; if (vista.z < inicio.z * .9) { segura(inicio.s, 1); aplica(); } if (Math.abs(vista.z - 1) < .06) { zoom(1, r.x + r.w / 2, r.y + r.h / 2, true); if (Math.hypot(vista.x, vista.y) < r.w * .04) { vista.x = vista.y = 0; aplica(); } } const q = Math.round(vista.giro / (PI / 2)) * PI / 2; if (Math.abs(vista.giro - q) < .12) { vista.giro = q % (2 * PI); poeGiro(); } }
  const reinicia = () => { vista.z = 1; vista.x = vista.y = vista.giro = 0; aplica(); poeGiro(); };
  const lente = () => cam.setViewOffset(L, A, ox + vista.x, oy + vista.y, L / vista.z, A / vista.z);
  function aplica() {
    const r = regiao, q = 1 / vista.z, mx = (r.x + r.w / 2) * q, my = (r.y + r.h / 2) * q; // qualquer borda do tabuleiro chega ao meio da tela, e para ali
    vista.x = Math.max(borda.x0 - mx, Math.min(borda.x1 - mx, vista.x)); vista.y = Math.max(borda.y0 - my, Math.min(borda.y1 - my, vista.y)); lente();
  }
  // quanto a vista passou do quadro cheio. Só o arrasto cria essa sobra: afastar a lente sem ter arrastado volta ao tabuleiro inteiro
  function sobra(v, a, t) { const q = 1 / vista.z, p = a - a * q, s = a + t - (a + t) * q; return v - Math.max(Math.min(p, s), Math.min(Math.max(p, s), v)); } // afastado (q > 1) os limites se invertem
  function segura(antes, f) { const r = regiao, corta = (v, a, t, s) => { const n = sobra(v, a, t), m = s * f / vista.z; return v - n + (m > 0 ? Math.max(0, Math.min(m, n)) : Math.min(0, Math.max(m, n))); }; vista.x = corta(vista.x, r.x, r.w, antes[0]); vista.y = corta(vista.y, r.y, r.h, antes[1]); }
  const sobras = () => { const r = regiao; return [sobra(vista.x, r.x, r.w) * vista.z, sobra(vista.y, r.y, r.h) * vista.z]; };
  // o ponto (x, y) da página continua embaixo do dedo
  function zoom(z, x = 0, y = 0, livre) { z = Math.max(.55, Math.min(4.5, z)); const d = 1 / vista.z - 1 / z, s = sobras(); vista.x += x * d; vista.y += y * d; vista.z = z; if (!livre) segura(s, 1); aplica(); }
  // a câmera que segue o bicho pede "preso": ela não sai do quadro cheio, e devolve aos poucos o que a pessoa tinha arrastado
  const move = (dx, dy, preso) => { const s = preso && sobras(); vista.x -= dx / vista.z; vista.y -= dy / vista.z; if (preso) segura(s, .85); aplica(); };
  const mexida = () => Math.abs(vista.z - 1) > .03 || vista.giro !== 0 || Math.hypot(vista.x, vista.y) > 1;
  let tremor = 0, quadro = 0, quadroF = 0;
  const ritmo = { sombra: 1, brilho: 1 }; // com a tela cheia a sombra é refeita menos vezes: é a cena inteira pintada de novo
  const treme = f => { if (!CALMO.matches) tremor = Math.max(tremor, f); };
  // quadro de perto: a mesma cena vista de outra câmera, pintada num canto da tela (medidas da página)
  const camP = new T.PerspectiveCamera(24, .8, 1, 60); let rtP = null, quadroP = 0;
  function perto(p) {
    const e = renderer.domElement.width / L, w = Math.round(p.w * e), h = Math.round(p.h * e); if (!rtP || rtP.width !== w || rtP.height !== h) { if (rtP) rtP.dispose(); rtP = new T.WebGLRenderTarget(w, h, { ...LEVE, samples: Math.min(2, Q.amostras) }); quadroP = 0; }
    if (quadroP++ % 2 === 0) { camP.aspect = w / h; camP.position.set(p.cx, 9.2, p.cz + 7.2); camP.lookAt(p.cx, .2, p.cz + .45); camP.updateProjectionMatrix(); p.forca.value = .22; const some = p.some.filter(o => o.visible); for (const o of some) o.visible = false; renderer.setRenderTarget(rtP); renderer.clear(); renderer.render(cena, camP); p.forca.value = 1; for (const o of some) o.visible = true; }
    const esc = uFim.escuro.value; uFim.escuro.value = 0; uFim.t.value = rtP.texture; uFim.b.value = null; uFim.fb.value = 0; renderer.setViewport(Math.round(p.x * e), renderer.domElement.height - Math.round((p.y + p.h) * e), w, h); desenha(fim, null); renderer.setViewport(0, 0, renderer.domElement.width, renderer.domElement.height); uFim.escuro.value = esc;
  }
  function render(dt, p) {
    renderer.info.reset(); tremor *= Math.exp(-dt * 6); if (tremor > .002) { cam.position.set(camBase.x + (Math.random() - .5) * tremor, camBase.y + (Math.random() - .5) * tremor, camBase.z); } else cam.position.copy(camBase);
    uFim.clarao.value *= Math.exp(-dt * 7); uFim.dano.value *= Math.exp(-dt * 2.2); uFim.vida.value *= Math.exp(-dt * 1.4);
    if (Q.sombra && quadro++ % (Q.cadaSombra * ritmo.sombra) === 0) renderer.shadowMap.needsUpdate = true;
    if (quadroF++ % 6 === 0) { renderer.setRenderTarget(rtF); renderer.render(cenaF, camQ); }
    renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(cena, cam);
    if (Q.brilho && ritmo.brilho) {
      let de = alvo; niveis.forEach((n, i) => { desce.uniforms.t.value = de.texture; desce.uniforms.px.value.set((i ? 1 : 1.5) / de.width, (i ? 1 : 1.5) / de.height); desce.uniforms.corte.value = i ? 0 : .95; desenha(desce, n); de = n; });
      for (let i = niveis.length - 1; i > 0; i--) { sobe.uniforms.t.value = niveis[i].texture; sobe.uniforms.px.value.set(.5 / niveis[i].width, .5 / niveis[i].height); sobe.uniforms.f.value = .82; desenha(sobe, niveis[i - 1]); }
    }
    uFim.t.value = alvo.texture; uFim.b.value = Q.brilho && ritmo.brilho ? niveis[0].texture : null; uFim.fb.value = Q.brilho ? .3 * ritmo.brilho : 0; desenha(fim, null); if (p) perto(p);
  }
  // recorte do tabuleiro de agora em outra qualidade, copiado para um quadrinho; a vista volta, a qualidade quem chama devolve
  function amostra(nome, x, z, cv) {
    const antes = { ...vista }, treme0 = tremor; tremor = 0; if (QUALIDADES[nome] !== Q) qualidade(nome); if (Q.sombra) renderer.shadowMap.needsUpdate = true;
    vista.z = 2.4; vista.x = vista.y = 0; lente(); let [px, py] = projeta(x, .3, z); const larg = Math.min(regiao.w, regiao.h) * .62, alto = larg * cv.height / cv.width;
    vista.x += (px - L / 2) / vista.z; vista.y += (py - A / 2) / vista.z; lente(); render(0);
    const e = renderer.domElement.width / L; cv.getContext('2d').drawImage(renderer.domElement, (L - larg) / 2 * e, (A - alto) / 2 * e, larg * e, alto * e, 0, 0, cv.width, cv.height);
    Object.assign(vista, antes); lente(); tremor = treme0;
  }
  const eixos = v => { placas.visible = v; };
  // ponto do mundo -> posição na página
  const projeta = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * L, (1 - v3.y) / 2 * A]; };
  const raio = new T.Raycaster(), chao = new T.Plane(new T.Vector3(0, 1, 0), 0), nd = new T.Vector2();
  function casa(x, y, alt = .28) { nd.set(x / L * 2 - 1, 1 - y / A * 2); raio.setFromCamera(nd, cam); chao.constant = -alt; const p = raio.ray.intersectPlane(chao, v3); return p ? { c: Math.floor(p.x + COLS / 2), r: Math.floor(p.z + ROWS / 2) } : null; }

  // ---------- retratos: desenha um modelo num quadrinho, para a loja, a tabela e a legenda ----------
  const cenaR = new T.Scene(), s2 = new T.DirectionalLight('#fff0d8', 2.6); s2.position.set(-3, 6, 5); cenaR.add(s2, new T.HemisphereLight('#cfe0ff', '#3a3230', .9));
  const camR = new T.PerspectiveCamera(24, 1, .1, 20), tons = v => { const c = Math.min(1, v * 1.15 / (1 + Math.max(0, v - .75) * .75)); return 255 * Math.pow(Math.max(0, c), 1 / 2.2); };
  function pintaRetrato(cv, partes, N, { alto = 0, dist = 2.9, elev = 42, brilho = 1 } = {}) {
    const rt = new T.WebGLRenderTarget(N, N, { type: T.UnsignedByteType, colorSpace: T.SRGBColorSpace, samples: 4 }), ms = partes.map(([g, m]) => { const ge = g.clone().setAttribute('inst', vazio), i = new T.InstancedMesh(ge, unico, 1); i.setMatrixAt(0, m || new T.Matrix4()); i.frustumCulled = false; cenaR.add(i); return i; });
    const e = elev * PI / 180; camR.position.set(0, alto + Math.sin(e) * dist, Math.cos(e) * dist); camR.lookAt(0, alto, 0); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(cenaR, camR);
    const b = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, b); renderer.setRenderTarget(null); rt.dispose(); ms.forEach(i => { cenaR.remove(i); i.geometry.dispose(); i.dispose(); });
    let tem = false; for (let i = 3; i < b.length && !tem; i += 4) tem = b[i] > 0; if (!tem) return false;
    const g = cv.getContext('2d'), im = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, d = (y * N + x) * 4, al = b[a + 3] / 255 || 1; for (let k = 0; k < 3; k++) im.data[d + k] = tons((b[a + k] / 255) ** 2.2 / al * brilho); im.data[d + 3] = b[a + 3]; }
    g.putImageData(im, 0, 0); return true;
  }
  // na primeira página de um navegador recém-aberto a placa pode devolver o quadrinho vazio. Guardado assim, o ícone ficava em branco a partida toda:
  // o vazio entra na fila, é pedido de novo até sair, e então pinta também as cópias que já estão na tela
  const vazios = []; let relogioR = 0;
  function tentaDeNovo() {
    relogioR = 0; let n = 0; for (; vazios.length; n++) { const v = vazios[0]; if (!pintaRetrato(v.cv, ...v.pedido)) break; vazios.shift(); mandaLetras(); for (const c of v.cv.copias) c.getContext('2d').drawImage(v.cv, 0, 0); v.cv.copias = null; }
    if (vazios.length && (n || ++vazios[0].vezes < 60)) relogioR = setTimeout(tentaDeNovo, 500);
  }
  function retrato(partes, N = 144, o) {
    const cv = document.createElement('canvas'); cv.width = cv.height = N; if (pintaRetrato(cv, partes, N, o)) return cv;
    cv.copias = []; vazios.push({ cv, pedido: [partes, N, o], vezes: 0 }); relogioR = relogioR || setTimeout(tentaDeNovo, 300); return cv;
  }
  // chão da cor do mundo, da horda 101 em diante; sem mundo, volta à laje de sempre
  const lajes = corPiso.map(c => c.clone()); let chaoDe = null; const COR_DO_MUNDO = .22; // no cenário de cada faixa, a cor do mundo só dá o tom: forte demais brigava com o chão
  function mundo(cor) { if ((cor || null) === chaoDe) return; chaoDe = cor || null; corPiso.forEach((c, i) => { c.copy(lajes[i]); if (cor) c.lerp(c0.set(cor), COR_DO_MUNDO); }); const k = chave; if (!k) return; chave = ''; caminho(k.split(';').map(v => v.split(',').map(Number))); uCam.uNovo.value = 1; }
  // troca o cenário entre as hordas: refaz só a pedra e as cores; torres, bichos e câmera não são tocados
  function poeCenario(nome) {
    if (preso || nome === cenario) return; cenario = nome; K = TEMAS[nome];
    for (const [l, [cor, força]] of [[sol, K.sol], [contra, K.contra]]) { l.color.set(cor); l.intensity = força; }
    ceu.color.set(K.ceu[0]); ceu.groundColor.set(K.ceu[1]); ceu.intensity = K.ceu[2];
    const tira = (pai, m) => { pai.remove(m); m.geometry.dispose(); m.dispose(); };
    tira(cena, pedraArena); pedraArena = arena();
    for (const g of portais) { tira(g, g.userData.pedra); g.userData.pedra = peca(arco(g.userData.cor), unico, g); }
    pintaLetras(); txLetras.needsUpdate = true;
    uCam.uCor.value.set(...K.seta); uCam.uForca.value = K.forca * ROTA;
    ['f0', 'f1', 'f2', 'f3'].forEach((n, i) => fundo.material.uniforms[n].value.set(...K.fundo[i])); quadroF = 0;
    lajes.forEach((l, i) => l.set(K.piso[(i % COLS + Math.floor(i / COLS)) % 2 ? 0 : 1]).multiplyScalar(tomPiso[i]));
    const cor = chaoDe; chaoDe = undefined; mundo(cor); if (!chave) { lajes.forEach((l, i) => { alvoPiso[i].copy(corPiso[i]); }); pisoVivo = 1; }
    renderer.shadowMap.needsUpdate = true;
  }
  const horda = n => poeCenario(especial ? especial.tema : cenarioDaHorda(n)); // o mapa especial não muda de cenário
  // muda a janela em jogo. anima = o mapa cresceu agora: a câmera se afasta e a muralha nova sobe do chão
  function area([c0, r0, c1, r1], anima, qual = null) {
    if (qual === forma && c0 === jan.c0 && r0 === jan.r0 && c1 === jan.c1 && r1 === jan.r1) return; Object.assign(jan, { c0, r0, c1, r1 }); forma = qual; const T = window.TABULEIROS.POR[qual]; especial = T && T.desenho ? T : null; if (ar) { cena.remove(ar.g); ar.solta(); ar = null; } if (especial && especial.rota) { ar = arRota(especial.id, unico); cena.add(ar.g); } gate.e = T ? T.e : 6; gate.s = T ? T.s : 7; acende();
    cena.remove(pedraArena); pedraArena.geometry.dispose(); pedraArena.dispose(); pedraArena = arena();
    portais[0].position.x = x0(); portais[1].position.x = x1(); portais[0].position.z = gate.e - 6.5; portais[1].position.z = gate.s - 6.5; gravaCoordenadas(); assoalha(); renderer.shadowMap.needsUpdate = true;
    const ax = (c1 - c0 + 1) / 2, az = (r1 - r0 + 1) / 2; if (anima) indo = { t: 0, hx, hz, ax, az }; else { indo = null; hx = ax; hz = az; medeCantos(); if (regiao) enquadra(regiao); }
  }
  const vira = v => { emPe = v; sol.position.set(v ? 9 : -9, 20, 9); gravaCoordenadas(); renderer.shadowMap.needsUpdate = true; };
  return { vira, renderer, cena, cam, amostra, eixos, ocupa, ritmo, unico, horda, area, jan, gate, dentro: (c, r) => c > jan.c0 && c < jan.c1 && r > jan.r0 && r < jan.r1 && !pedra(forma, c, r), get chama() { return K.chama; }, get cenario() { return cenario; }, caminho, anda, tamanho, enquadra, inclina, get elev() { return elev(); }, mexida, vista, zoom, move, gira, foto, assenta, reinicia, qualidade, render, projeta, casa, treme, porta, retrato, tochas, tela: uFim, get Q() { return Q; }, get regiao() { return regiao; }, get dims() { return [L, A]; }, mundo };
}
