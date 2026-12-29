// Tela do LabirinTON 3D: lê o estado da simulação (motor.js) e desenha. Nenhuma regra mora aqui.
import { T, uni, Lote, Obra, M, mat, luz, gelo, PI, CALMO } from './kit.js?v=412d719eb8';
import { criaImagem } from './imagem.js?v=412d719eb8';
import { criaCena, QUALIDADES, X, Z, INCLINA } from './cena.js?v=412d719eb8';
import { modeloTorre, modeloCoroa, modeloLosango, modeloJoia, modeloMataDragao, dourada, COR, BORDA } from './torres3d.js?v=412d719eb8';
import { modeloBicho, modeloCasca, cascaClareira, modeloNecro, modeloAsa, modeloCachecol, modeloArgola, animaMaterial, animaLote, jeitoDeAndar, jeitoDeMorrer, RITMO, criaGestos } from './bichos3d.js?v=412d719eb8';
import { modeloDoDegrau, TOTAL } from './corpos100.js?v=412d719eb8';
for (let n = 1; n <= TOTAL; n++) MODELO_NOVO['d' + n] = () => modeloDoDegrau(n); // retrato pede o corpo pelo nome dN
import { MODELO_NOVO, RITMO_NOVO, andarNovo, modeloEntulho, modeloPassarinho } from './chefes3d.js?v=412d719eb8';
import { Particulas, Riscos, Marcas, Barras, Selos, Colunas, matEscudo, matFantasma, Nevoa, malhaRedemoinho, matRedemoinho, matContorno, CubosGelo, Tornados, forca, criaReforcos } from './efeitos.js?v=412d719eb8';
import { som, somEvolucao, ligarSom } from './som.js?v=412d719eb8';
import { motor, act, inicio, guarda, DESAFIO, hoje, trocaDesafio, assume, poeDeLado, recupera, guardaFunciona, minhaVez } from './ligacao.js?v=412d719eb8';
import { criaFundo } from './fundo.js?v=412d719eb8';
import { materialUnico } from './kit.js?v=412d719eb8';
import { POSES } from './pensador.js?v=412d719eb8';
import { comEspera } from './pensador.js?v=412d719eb8';
import { criaEstatua } from './estatua.js?v=412d719eb8';
import { criaPainel } from './painel.js?v=412d719eb8';
import { criaParidade } from './paridade.js?v=412d719eb8';
import './falas.js?v=412d719eb8';
import './locutor.js?v=412d719eb8';
import './estilo.js?v=412d719eb8';
import { vibra, TAM, chaveTamanho } from './aparelho.js?v=412d719eb8';
import { volumeFala, abaixa } from './som.js?v=412d719eb8';

const el = id => document.getElementById(id);
const par = new URLSearchParams(location.search), agora = () => uni.uT.value, bicho = s => s.replace(/zumbi/g, 'micróbio');
// na tela os números saem abreviados (12,3k, 1,4M)
const num = v => v < 100 ? String(Math.round(v * 10) / 10).replace('.', ',') : GRANA(Math.round(v));
const abrevia = s => s.replace(/(\d+(?:,\d+)?) (?:milhão|milhões)\b/g, '$1M').replace(/(\d+(?:,\d+)?) mil\b/g, (s, n) => num(1000 * n.replace(',', '.'))).replace(/(?<![$\d.])(?:\d{1,3}(?:\.\d{3})+|\d{4,})/g, n => num(+n.replace(/\./g, '')));
// movel = celular ou janela pequena: segue a posição do aparelho. V = tela em pé: a câmera olha pela saída. gira() leva "direita, para baixo" da tela para o mundo
const raiz = document.documentElement, movel = par.has('movel') || matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 520; let V = movel ? innerHeight > innerWidth : par.has('vertical'), RUMO = V ? PI / 2 : 0;
const gira = (d, b) => V ? [b, -d] : [d, b], fixo = () => movel || V || raiz.classList.contains('live'), caixinha = () => movel || V;
// com o robô jogando, a tela só assiste
const podeMexer = () => !!(S && S.humano) || !fixo();
let avisoT = 0; const aviso = (m, bom) => { const q = el('aviso'); q.textContent = bicho(m); q.classList.toggle('bom', !!bom); q.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => q.classList.remove('on'), 2500); };
const joga = a => act(a).then(r => { if (!r.ok) { aviso(r.error); if (/^(fecharia|prenderia)/.test(r.error || '') && S) rotaAviso = { p: S.path, cor: '#ff4040', ate: agora() + 1.6 }; } return r; });
// o caminho aparece por cima do chão quando a pessoa mexe nele: amarelo no traçado novo, vermelho quando a torre taparia a passagem
let rotaAviso = null, rotaAnt = '';
function linhaDaRota(p, cor, alfa) {
  let a = p[0]; for (let i = 1; i < p.length; i++) { const b = p[i], n = p[i + 1]; if (n && (n[0] - b[0]) * (b[1] - a[1]) === (n[1] - b[1]) * (b[0] - a[0])) continue; fx.risco.poe(a[0] - 10.5, .14, a[1] - 6.5, b[0] - 10.5, .14, b[1] - 6.5, cor, .2, alfa, 1.5); a = b; }
}
// torre que ainda não foi solta: a mesma, transparente; escura quando ali não dá
const matPrevia = Object.assign(materialUnico({ rim: .3 }), { transparent: true, opacity: .6, depthWrite: false }), previas = {};
function poePrevia(tipo, x, z, ok, lvl = 0) {
  const l = loteTorre(tipo, lvl), p = porte(l), k = tipo + lvl; if (!previas[k]) { const v = previas[k] = { b: new Lote(l.b.g, matPrevia, 1, false), c: new Lote(l.c.g, matPrevia, 1, false) }; for (const q of [v.b, v.c]) { q.m.renderOrder = 4; soltos.push(q); cena.add(q.m); } }
  const v = previas[k]; v.b.poe(monta(x, .04, z, 0, RUMO, 0, p.b, p.by, p.b), 0, 0, ok ? 0 : 1, 1); v.c.poe(monta(x, .04 + p.y, z, 0, .5, 0, p.c, p.cy, p.c), 0, 0, ok ? 0 : 1, 1);
}
function desenhaEscolha(t) {
  if (rotaAviso && t < rotaAviso.ate) linhaDaRota(rotaAviso.p, rotaAviso.cor, Math.min(.85, (rotaAviso.ate - t) * 1.2));
  if (!hov || !podeMexer() || S.over || !C.dentro(hov.c, hov.r) || ocup.has(hov.r * 22 + hov.c) || window.TABULEIROS.veda(S.mapa?.forma, hov.c, hov.r)) return;
  const [x, z] = casaXZ(hov.c, hov.r), c = hov.ok == null ? '#ffffff' : hov.ok ? '#51ff7a' : '#ff5a5a';
  fx.chao.poe(x, .05, z, .5, c, .4, 4); fx.chao.poe(x, .06, z, .5, c, 1, 2); fx.topo.poe(x, .2, z, S.tower_defs[pick].range / 40 * (window.TABULEIROS.alto(S.mapa?.forma, hov.c, hov.r) ? 1 + window.TABULEIROS.MORRO : 1), c, .7, 3); poePrevia(pick, x, z, hov.ok !== false, (S.tower_defs[pick].pronta || 1) - 1);
  if (hov.rota) linhaDaRota(hov.rota, '#ffd43b', .75); if (hov.fecha) linhaDaRota(S.path, '#ff4040', .9);
}
const C = criaCena(el('c'), V), cena = C.cena;
TELACAM.liga({ estado: () => S, joga, num: v => num(v), som: () => som('mundo') });
TELACOMECO.liga({ estado: () => S, joga, act, comecou: tipo => { C.reinicia(); aoVer(); sel = troca = null; menu(false); if (tipo) { pick = tipo; aviso('Toque numa casa para colocar a torre pronta', true); } } });
TELAGUIA.liga({ estado: () => S, recado: h => recado(h, 3200), joga, num: v => num(v), som: () => som('mundo'), torre: (t, l) => l && window.RETRATO_T && RETRATO_T(t, l) || fotoT(t, l, 256), retrato: f => { const m = f.degrau ? modeloDoDegrau(f.degrau) : f.especie ? MODELO_NOVO[f.especie]() : f.necro ? modeloNecro(false) : f.id === 'dourado' ? modeloPassarinho() : modeloBicho(f.lote, f.bi), k = (m.vira ? .36 : .46) / m.r; const p = [[m.geo, new T.Matrix4().makeRotationY(m.vira ? .95 : .15).scale(new T.Vector3(k, k, k))]]; if (f.voa) { const g = modeloAsa(), y = m.vira ? .95 : .15, r = m.r * k; for (const l of [-1, 1]) p.push([g, new T.Matrix4().makeRotationFromEuler(new T.Euler(0, y + (l < 0 ? Math.PI : 0), .45, 'YZX')).scale(new T.Vector3(r * 2.5, r * 2.5, r * 2.5)).setPosition(Math.cos(y) * l * r * .6, r * .3, -Math.sin(y) * l * r * .6)]); } return C.retrato(p, 240, { alto: .06, dist: cabeNoRetrato(p, .06, 28, 5, .96), elev: 28 }); }, anima: (onde, f, quieto) => estatua.bicho(onde, f, { quieto, leve: () => !TAM.ef.arcos }) });
const fx = { part: new Particulas(cena), risco: new Riscos(cena), mira: new Riscos(cena, 24, true), chao: new Marcas(cena), topo: new Marcas(cena, 80, true), barra: new Barras(cena), selo: new Selos(cena), coluna: new Colunas(cena) };
// todo efeito de torre é desenhado entre corta(torre) e corta(): o que passaria do alcance dela não aparece
const corta = (o, r = o && o.d.range / 40) => { fx.part.corte = fx.risco.corte = fx.chao.corte = fx.topo.corte = o ? [o.x, o.z, r + .03] : null; };
// onda de habilidade: anel fino, transparente e curto. Várias juntas tapavam o tabuleiro: aparecem até duas de cada fila,
// e as outras (ou todas, no Leve e no Mínimo) viram um lampejo no chão. O efeito no jogo vale para todas
const filas = { poder: [], tiro: [] };
function ondaFina(x, z, r, c, fila = 'poder') {
  const t = agora(), a = TAM.ef.arcos, cabe = a === 1 ? 2 : a > .2 ? 1 : 0, f = filas[fila] = filas[fila].filter(q => q > t);
  if (f.length >= cabe) return fx.chao.onda(x, z, .15, .7, c, .25, { tipo: 1, esp: 1.4, forca: .5 });
  f.push(t + .45); fx.chao.onda(x, z, .3, r, c, .45, { tipo: 5, esp: .07, forca: .55 });
}
let S = null, pick = 'arrow', sel = null, hov = null, primeiro = true;
const falas = window.LOCUTOR.cria({ nomeNoAparelho: true, preve: () => import('./previsao.js?v=412d719eb8').then(m => m.chance()), base: new URL('../falas/', import.meta.url).href, volume: volumeFala, outraFalando: () => !!window.outraVoz?.(), aoMudar: v => { abaixa(v); if (!v) window.retomaVoz?.(); } }); window.falando = falas.ocupado;
window.LOCUTOR.campoNome(document.getElementById('comeca') || document.getElementById('volumes')); // na abertura do celular; no PC, dentro do menu
let dtq = .016; const paridade = criaParidade({ fx, corta, ondaFina, texto, epico, som, C, el, chance: n => chance(n, dtq) });

// ---------- modelos em lote: um lote por estágio de torre e um por tipo de bicho ----------
// os inimigos são pintados de novo por cima dos efeitos (sem gastar outra lista), com contorno: nada pode escondê-los
const lotesT = {}, lotesB = {}, matB = materialUnico({ bicho: true, rim: .55 }), fantasma = matFantasma(), matFrente = Object.assign(materialUnico({ bicho: true, rim: .45 }), { transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), bordaB = [matContorno('#fff4d0', .085, 0), matContorno('#05070b', .04, -.07)];
for (const m of [matB, fantasma, matFrente, ...bordaB]) animaMaterial(m); // o corpo se mexe na placa de vídeo: contorno e fantasma têm de se mexer junto
const gestos = criaGestos({ fx }); // defesa contra tiro e o gesto de cada poder
const espelho = (l, m, ordem) => { const e = new T.InstancedMesh(l.g, m, 1); e.instanceMatrix = l.m.instanceMatrix; e.frustumCulled = false; e.renderOrder = ordem; cena.add(e); return e; };
const assenta = geo => { const p = geo.attributes.position, c = geo.attributes.color; for (let i = 0; i < p.count; i++) { const k = .42 + .58 * Math.min(1, Math.max(0, p.getY(i) / .32)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return geo; }; // a base escurece perto do chão: volume sem custo por quadro
const loteTorre = (tipo, lvl, mae) => { const k = tipo + lvl + (mae ? 'mae' : ''); if (!lotesT[k]) { const m = modeloTorre(tipo, lvl), n = mae ? 4 : 260, v = mae ? dourada : g => g; lotesT[k] = { ...m, mae: !!mae, b: new Lote(assenta(v(m.base).clone()), C.unico, n), c: new Lote(v(m.cabeca), C.unico, n) }; cena.add(lotesT[k].b.m, lotesT[k].c.m); } return lotesT[k]; };
// degrau = lugar na escada dos 100 (corpos100.js): quem chega com ele usa o corpo e o tamanho daquele lugar
const loteBicho = (lote, bi, necro, ouro, novo, degrau) => { const k = degrau && !ouro ? 'degrau' + degrau + (necro || '') : novo ? 'novo' + novo : necro ? 'necro' + necro : (ouro ? 'ouro' : '') + (lote * 3 + bi); if (!lotesB[k]) { let m = degrau && !ouro && necro !== 2 ? modeloDoDegrau(degrau) : novo ? MODELO_NOVO[novo]() : necro ? modeloNecro(necro === 2) : ouro ? modeloPassarinho() : modeloBicho(lote, bi); lotesB[k] = { ...m, l: animaLote(new Lote(m.geo, matB, 200)), f: animaLote(new Lote(m.geo, fantasma, 200, false)) }; lotesB[k].f.m.renderOrder = 4; cena.add(lotesB[k].l.m, lotesB[k].f.m); const l = lotesB[k].l; lotesB[k].copias = [espelho(l, bordaB[0], 10), espelho(l, bordaB[1], 11), espelho(l, matFrente, 12)]; } return lotesB[k]; };
const cascaC = new Lote(cascaClareira(), C.unico, 200), casca = new Lote(modeloCasca(), C.unico, 200), escudo = new Lote(new T.SphereGeometry(1, 24, 16), matEscudo(), 200, false); escudo.m.renderOrder = 5;
const bala = new Lote(new Obra().bola(1, mat('#2b3038', .3, .8), {}, 12).fim(), C.unico, 60), dardo = new Lote(new Obra().barra([-.24, 0, 0], [.1, 0, 0], .02, mat('#ffe8c2', .5, 0, .3), {}, 5).cone(.06, .15, M.aco, { pos: [.16, 0, 0], rot: [0, 0, -PI / 2] }, 5).caixa(.1, .012, .11, M.pena, { pos: [-.21, 0, 0] }, .002).caixa(.1, .11, .012, M.pena, { pos: [-.21, 0, 0] }, .002).fim(), C.unico, 140), caco = new Lote(new Obra().cristal(.075, .34, gelo('#cfeaff', 1.1), { pos: [-.17, 0, 0], rot: [0, 0, -PI / 2] }, 5).fim(), C.unico, 80);
const nevoa = new Nevoa(cena), giroG = malhaRedemoinho(), brisa = new Lote(giroG, matRedemoinho(.3), 260, false), ventania = new Lote(giroG, matRedemoinho(.45), 460, false);
// gelo preso no bicho lento: coroa de cristais nos pés (e não uma bolha, que já quer dizer escudo)
const geada = new Lote((() => { const o = new Obra(); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7, c = Math.cos(a), s = Math.sin(a), h = i % 2 ? .62 : .95; o.cristal(.17, h, gelo(i % 2 ? '#cfeaff' : '#7cc4ff', 1), { pos: [c * .95, 0, s * .95], rot: [s * .55, 0, -c * .55] }, 5); } return o.fim(); })(), C.unico, 200);
// cristal cravado: cada camada é um losango em volta do bicho
const losango = new Lote(modeloLosango(), C.unico, 900, false), coroa = new Lote(modeloCoroa(), C.unico, 8), joia = new Lote(modeloJoia(), C.unico, 40), asa = new Lote(modeloAsa(), C.unico, 40), cachecol = new Lote(modeloCachecol(), C.unico, 90), argola = new Lote(modeloArgola(), C.unico, 30);
const soltos = [cascaC, casca, escudo, bala, dardo, caco, brisa, ventania, geada, losango, coroa, joia, asa, cachecol, argola]; for (const l of soltos) cena.add(l.m); for (const l of [brisa, ventania]) l.m.renderOrder = 5;

// ---------- 8º estágio: o que cada especial desenha (a regra mora no servidor) ----------
// Com muitas torres no 8º o tabuleiro sumia debaixo dos efeitos (pedido do Ton: ver os bichos e as torres). Só poucos de cada tipo ganham o desenho
// inteiro; os outros ficam num traço fino. Nada aqui muda dano nem alcance.
// Quanto aparece é a pessoa que escolhe na caixa de tamanhos (TAM.ef, em aparelho.js)
const cubos = new CubosGelo(cena), ventos = new Tornados(cena), mataL = new Lote(modeloMataDragao(), C.unico, 24), solL = new Lote(new Obra().bola(1, luz('#ffb703', 2.3), {}, 16).fim(), C.unico, 60);
for (const l of [mataL, solL]) { soltos.push(l); cena.add(l.m); }
// pedras do desafio do dia: parede que já vem no mapa, baixa para não esconder bicho
const pedras = new Lote(new Obra().add(new T.DodecahedronGeometry(.43), mat('#8b93a1', .92, 0), { pos: [-.03, .2, -.02], esc: [1, .72, 1] }).add(new T.DodecahedronGeometry(.22), mat('#6c7482', .92, 0), { pos: [.22, .11, .22] }).fim(), C.unico, 60);
soltos.push(pedras); cena.add(pedras.m);
// muralha antiga: o que sobrou de pé quando o mapa cresceu. Bloco baixo e quebrado, para não se confundir com o muro nem com torre
const muralha = new Lote(new Obra().caixa(.9, .34, .9, mat('#8a8478', .95, 0), { pos: [0, .17, 0], ao: .4 }, .06).caixa(.42, .16, .4, mat('#a49c8c', .95, 0), { pos: [-.2, .4, .18], rot: [0, .2, 0] }, .04).caixa(.3, .12, .34, mat('#756f64', .95, 0), { pos: [.22, .39, -.2], rot: [0, -.35, 0] }, .04).fim(), C.unico, 140);
soltos.push(muralha); cena.add(muralha.m);
// torre esmagada pelo Barão Mola; refaz = o entulho já tocado uma vez
const entulhoL = new Lote(modeloEntulho(), C.unico, 60); soltos.push(entulhoL); cena.add(entulhoL.m); let refaz = null; let mapaVisto = null;
let matas = [], leques = [], rajada = [], avisoVoo = -9; const tvis = new Map();
function limpaOitavo() { matas = []; leques = []; rajada = []; tvis.clear(); ventos.zera(); }
function evento8(e, t, x, z) {
  const ef = TAM.ef;
  const v = Math.max(1, S.speed), o = torres.get(e.tower);
  if (e.type === 'mata') { matas.push({ o, t0: t, dur: e.dur / v, alvo: e.alvo, x, z }); if (o) { fx.risco.poe(o.x, 1.4, o.z, o.x, 5, o.z, '#ffe9a8', .2, 1, 2); fx.part.estouro(o.x, 1.5, o.z, 10, ['#ffffff', '#ffd43b'], { vel: 1.2, sobe: 3, vida: .5 }); } som('sniper'); }
  else if (e.type === 'leque') { if (o) leques.push({ o, ang: -e.ang, abre: e.abre, r: e.r / 40, t0: t, dur: Math.max(.5, e.dur / v), resto: 0 }); som('gun'); }
  else if (e.type === 'zero') { ondaFina(x, z, e.r / 40, '#a5d8ff'); fx.part.estouro(x, 1.3, z, 8, ['#ffffff', '#a5d8ff'], { vel: 1.6, sobe: .6, grav: -3, vida: .5, tam: .12 }); if (o) o.evoluiu = t; som('gelo'); }
  else if (e.type === 'tornado') { if (o) { const x2 = X(e.x2), z2 = Z(e.y2); fx.risco.raio(o.x, 1.5, o.z, x2, .6, z2, '#e9eef7', .14, .8, .5, 7); corta(o); fx.chao.onda(x2, z2, .2, 1.5, '#e9eef7', .6); corta(); } som('push'); }
  else if (e.type === 'arremesso') { const b = bichos.get(e.id); if (b) b.voo = { t0: t, dur: (e.longe ? .95 : .5) / Math.min(2, v), x1: X(e.x1), z1: Z(e.y1), x2: X(e.x2), z2: Z(e.y2), alt: e.longe ? 3.6 : 1.1, longe: e.longe }; if (e.longe && t - avisoVoo > 1.6) avisoVoo = t, texto('ARREMESSADO!', X(e.x1), 2.4, Z(e.y1), '#ffd3e2', '', 1.3); }
  else if (e.type === 'brado') { ondaFina(x, z, e.r / 40, '#ffd43b'); if (ef.inteiros > 1) fx.coluna.nova(x, z, '#ffd43b', .5, 4, 1); fx.part.estouro(x, 1.6, z, 14, ['#ffd43b', '#fff3bf'], { vel: 3.4, sobe: 1.6, grav: -2, vida: 1.2, tam: .16 }); texto('CIDADELA! +FORÇA +ALCANCE +$', x, 2.6, z, '#ffd43b', 'gde', 2.2); som('evolui'); }
}
// golpe combinado, discreto de propósito: um fio curto entre as duas torres e uma marca fina onde o golpe cai
const COR_DUPLA = { avalanche: '#eaf6ff', estilhaco: '#9bdcff', nevasca: '#cfe8ff', maldita: '#c77dff' };
function dupla(e) {
  const c = COR_DUPLA[e.q] || '#ffffff', ax = X(e.x), az = Z(e.y), bx = X(e.x2), bz = Z(e.y2), x = X(e.ax), z = Z(e.ay), r = e.r / 40;
  corta(torres.get(e.tower)); fx.risco.raio(ax, 1.35, az, bx, 1.35, bz, c, .07, .7, .35, 3);
  if (e.q === 'avalanche' || e.q === 'estilhaco') { fx.risco.raio(bx, 1.35, bz, x, .35, z, c, e.q === 'avalanche' ? .16 : .08, .75, .3, e.q === 'avalanche' ? 2 : 4); fx.part.estouro(x, .3, z, 8, ['#ffffff', c], { vel: e.q === 'avalanche' ? 2.2 : 3, grav: -5, vida: .45, tam: .12 }); }
  if (e.q === 'nevasca') ondaFina(x, z, r, c); else fx.chao.onda(x, z, .2, Math.min(r, 3), c, .5, { tipo: 5, esp: .06, forca: .4 });
  corta();
}
// chefes novos: o que cada aviso do motor desenha
function eventoNovo(e, t, x, z) {
  const o = bichos.get(e.id);
  if (e.type === 'pula') { som('push'); fx.part.estouro(x, .1, z, 12, '#ffe066', { vel: 1.8, vida: .5 }); }
  else if (e.type === 'pousa' || e.type === 'quica') { fx.chao.onda(x, z, .2, 1.5, '#ffd43b', .6, { esp: .2 }); fx.part.estouro(x, .1, z, 12, '#8d7f70', { brilho: 0, chato: 1, vel: 1.8, grav: 0, vida: .6, tam: .25, alfa: .5 }); C.treme(.08); if (e.type === 'quica') som('push'); }
  else if (e.type === 'esmaga') { som('bomba'); vibra(); C.treme(.3); fx.chao.onda(x, z, .2, 2.2, '#ff5a3c', .8, { esp: .3 }); fx.part.estouro(x, .4, z, 26, ['#8b93a1', '#5d636e', COR[e.tipo] || '#ffffff'], { vel: 3.2, sobe: 2.2, grav: -9, vida: .9, tam: .2, brilho: 0 }); fx.part.estouro(x, .2, z, 10, '#8d7f70', { brilho: 0, chato: 1, vel: 2, grav: 0, vida: .9, tam: .4, alfa: .5 }); }
  else if (e.type === 'escudo') { som('gelo'); C.treme(.18); fx.part.estouro(x, 1.3, z, 34, ['#4fe3ff', '#ffffff', '#1c9bd6'], { vel: 4.2, sobe: 1.4, grav: -7, vida: .9, tam: .2 }); fx.chao.onda(x, z, .3, 2.6, '#4fe3ff', .7, { esp: .25 }); }
  else if (e.type === 'choca') { if (o) o.choca = t + e.dura / Math.max(1, S.speed); }
  else if (e.type === 'desova') { som('cospe'); fx.part.estouro(x, VOO, z, 16, e.tipo === 'vespa' ? ['#ffd21f', '#ffffff'] : ['#ff6b4a', '#ffd21f'], { vel: 2.2, vida: .6 }); }
  else if (e.type === 'rola') { som('push'); fx.part.estouro(x, .2, z, 8, '#8d7f70', { brilho: 0, chato: 1, vel: 1.6, grav: 0, vida: .6, tam: .3, alfa: .5 }); }
  else if (e.type === 'bate') { som('push'); C.treme(.12); fx.chao.onda(x, z, .2, 1.4, '#74c0fc', .6, { esp: .2 }); fx.part.estouro(x, .4, z, 10, ['#8b93a1', '#5d636e'], { vel: 2, sobe: 1.4, grav: -8, vida: .7, tam: .15, brilho: 0 }); }
  else if (e.type === 'refaz') { som('constroi'); fx.chao.onda(x, z, .2, 1.1, '#7dffa5', .7); fx.coluna.nova(x, z, '#7dffa5', .4, 2); }
}
// a casa em que o Barão Mola vai cair: alvo vermelho que fecha conforme a hora chega
function marcaDoPulo(d, t, b) {
  const [c, r, falta] = d.cai, [x, z] = casaXZ(c, r), k = d.fase === 'voo' ? 0 : Math.min(1, falta / 1.3), pisca = .75 + .25 * Math.sin(t * 16);
  fx.chao.poe(x, .06, z, .72, '#ff2b2b', .5 * pisca, 1, 1); fx.topo.poe(x, .3, z, .62, '#ff3b3b', 1, 0, .16); fx.topo.poe(x, .3, z, .62 + 1.1 * k, '#ffd43b', .95, 0, .09);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) fx.risco.poe(x + a * .5, .4, z + b * .5, x + a * .95, .4, z + b * .95, '#ff3b3b', .12, 1, 1.6);
  // arco tracejado por cima dele: mostra o rumo mesmo quando o alvo fica escondido atrás do corpo
  if (d.fase === 'mira') for (let i = 0; i < 9; i++) { const p = q => [b.x + (x - b.x) * q, .6 + Math.sin(q * PI) * 3.6, b.z + (z - b.z) * q], a = (i + t * 2 % 1) / 9.6; fx.risco.poe(...p(a), ...p(a + .06), '#ffd43b', .17, 1, 1.6); }
}
// a rainha e as vespas: asas de verdade, sombra no chão e um fio até ela para saber em que casa está
function desenhaAereo(b, d, y, r, t) {
  const rainha = d.especie === 'rainha', bate = .25 + .8 * Math.sin(t * (rainha ? 26 : 34) + b.fase), q = r * (rainha ? 1.75 : 2.4), cor = rainha ? '#c77dff' : '#ff5a4a';
  for (const s of [-1, 1]) for (const j of rainha ? [0, 1] : [0]) asa.poe(monta(b.x + Math.cos(b.yaw) * s * r * .5 - Math.sin(b.yaw) * r * .3 * j, y + r * (.45 - j * .25), b.z - Math.sin(b.yaw) * s * r * .5 - Math.cos(b.yaw) * r * .3 * j, 0, b.yaw + (s < 0 ? PI : 0) + (j ? s * .5 : 0), j ? -bate * .8 : bate, q * (j ? .8 : 1)), b.fase + j);
  fx.chao.poe(b.x, .05, b.z, r * (rainha ? 1.3 : 1.1), '#000000', .55, 1, 1, .5); fx.chao.poe(b.x, .06, b.z, r * (rainha ? 1.5 : 1.35), cor, .9, 0, .12); if (rainha) fx.risco.poe(b.x, .1, b.z, b.x, y - r, b.z, cor, .05, .4, 1.2);
  const chefe = d.kind === 'chefe', topo = y + r * (chefe ? 2.1 : 1.6) + .1, cheia = d.hp / d.maxhp; if (b === vivoDono) donoBarra = [b.x, topo + .25, b.z, r]; else if (chefe || cheia < .995) fx.barra.poe(b.x, topo, b.z, chefe ? 1.47 : .6, chefe ? .21 : .1, cheia, cheia > .5 ? '#3ddc5a' : cheia > .25 ? '#ffb01f' : '#ff3b3b');
  if (b.choca > t) { const k = (b.choca - t) / 1.2; fx.topo.poe(b.x, y - .3, b.z, r * (1.4 + 1.6 * k), '#ffb21c', 1, 0, .12); if (Math.random() < .5) fx.part.uma(b.x + (Math.random() - .5) * r * 2, y, b.z + (Math.random() - .5) * r * 2, 0, .6, 0, '#ffd21f', { vida: .4, grav: 0, tam: .16 }); }
}
let vivoDono = null;
// bicho que o tornado jogou: sobe rodopiando em arco e cai lá atrás
function jogado(b, t) {
  const u = b.voo, k = (t - u.t0) / u.dur;
  if (k >= 1) { b.voo = null; fx.part.estouro(u.x2, .1, u.z2, u.longe ? 16 : 7, '#8d7f70', { brilho: 0, chato: 1, vel: 1.8, grav: 0, vida: .7, tam: .3, alfa: .5 }); fx.chao.onda(u.x2, u.z2, .1, u.longe ? 1.1 : .6, '#e9eef7', .5); return null; }
  b.x = u.x1 + (u.x2 - u.x1) * k; b.z = u.z1 + (u.z2 - u.z1) * k; const y = Math.sin(k * PI) * u.alt;
  if (u.longe) for (let i = 1; i <= 3; i++) { const q = Math.max(0, k - i * .07), p = Math.max(0, k - (i - 1) * .07), em = s => [u.x1 + (u.x2 - u.x1) * s, .4 + Math.sin(s * PI) * u.alt, u.z1 + (u.z2 - u.z1) * s]; fx.risco.poe(...em(q), ...em(p), '#e9eef7', .26 - i * .06, .8 - i * .2, 1.2); }
  return { y, giro: k * PI * (u.longe ? 8 : 3) };
}
// gelo do Zero Absoluto: o cubo cresce em volta do bicho e estilhaça quando solta
let nCubo = 0;
function cuboGelo(b, d, t, y, r) {
  // com muitos presos no mesmo canto, os cubos sobrepostos escondiam os bichos: passou do limite, fica só o anel azul no pé
  if (d.cubo && nCubo++ >= TAM.ef.cubos) { b.cuboEm = null; fx.chao.poe(b.x, .05, b.z, r * 1.5, '#9bdcff', .9, 0, .16); return; }
  if (d.cubo) { if (b.cuboEm == null) { b.cuboEm = t; fx.part.estouro(b.x, y + r, b.z, 6, ['#ffffff', '#a5d8ff'], { vel: 1.4, vida: .4 }); } const k = Math.min(1, (t - b.cuboEm) / .16), s = (r * 2.15 + .1) * (1.5 - .5 * k); cubos.poe(monta(b.x, .02, b.z, 0, .08 + (b.fase % 1) * .16, 0, s, (y + r * 1.75) * (1.3 - .3 * k), s)); fx.chao.poe(b.x, .05, b.z, s * .9, '#9bdcff', .7, 1, 1.2); }
  else if (b.cuboEm != null) { b.cuboEm = null; fx.part.estouro(b.x, y + r * .6, b.z, 14, ['#ffffff', '#a5d8ff', '#4dabf7'], { vel: 2.4, grav: -8, vida: .55, tam: .14 }); }
}
function moedas(b) {
  if (!S.towers.some(d => d.brado > 0 && Math.hypot(d.col - 10.5 - b.x, d.row - 6.5 - b.z) <= d.range / 40 + 3)) return;
  for (let i = 0; i < 9; i++) fx.part.uma(b.x + (Math.random() - .5) * .3, .5, b.z + (Math.random() - .5) * .3, (Math.random() - .5) * 1.6, 2.4 + Math.random() * 1.6, (Math.random() - .5) * 1.6, i % 3 ? '#ffd43b' : '#fff3bf', { vida: .9, grav: -7, freio: .8, tam: .17 });
}
function antesDasTorres(t, dt) {
  cubos.zera(); nCubo = 0;
  // Chuva de Aço: a cabeça varre o leque e despeja chumbo nele
  let nLeque = 0;
  leques = leques.filter(q => {
    const k = (t - q.t0) / q.dur, o = q.o; if (k >= 1) return false; o.alvo = q.ang + Math.sin(k * PI * 5) * q.abre * .85;
    const [b, y] = boca(loteTorre(o.d.type, o.d.lvl));
    const inteiro = nLeque++ < TAM.ef.inteiros; q.resto += dt * (inteiro ? 90 : 35) * Math.min(1, fx.part.taxa) * Math.max(.15, TAM.ef.dose); for (; q.resto >= 1; q.resto--) { const a = q.ang + (Math.random() * 2 - 1) * q.abre; rajada.push({ x: o.x + Math.cos(a) * b, z: o.z - Math.sin(a) * b, y, a, r: q.r - b, t0: t - Math.random() * dt }); }
    if (inteiro) for (const s of [-1, 1]) { const a = q.ang + s * q.abre; fx.risco.poe(o.x, .1, o.z, o.x + Math.cos(a) * q.r, .1, o.z - Math.sin(a) * q.r, '#ffb03b', .06, .35 * (1 - k * .5), 1); }
    let p = null; if (inteiro) for (let i = 0; i <= 12; i++) { const a = q.ang - q.abre + i * q.abre / 6, v = [o.x + Math.cos(a) * q.r, .1, o.z - Math.sin(a) * q.r]; if (p) fx.risco.poe(...p, ...v, '#ffb03b', .05, .3 * (1 - k * .5), 1); p = v; }
    fx.chao.poe(o.x, .06, o.z, .6, '#ffb03b', .35, 1, 1); if (chance(12, dt)) fx.part.uma(o.x + Math.cos(o.alvo) * b, y, o.z - Math.sin(o.alvo) * b, 0, 0, 0, '#fff3bf', { vida: .08, tam: .55, grav: 0 });
    if (chance(14, dt)) fx.part.uma(o.x, y, o.z, (Math.random() - .5) * 2.2, 2.2, (Math.random() - .5) * 2.2, '#ffc63a', { vida: .7, grav: -11, freio: .5, tam: .1 });
    return true;
  });
}
function desenhaOitavo(t, dt) {
  rajada = rajada.filter(b => { const d = (t - b.t0) * 13, cx = Math.cos(b.a), cz = -Math.sin(b.a), y = b.y + (.42 - b.y) * Math.min(1, d / b.r); if (d >= b.r) { if (Math.random() < .3) fx.part.estouro(b.x + cx * b.r, .25, b.z + cz * b.r, 2, ['#ffe08a', '#ffffff'], { vel: 1.4, vida: .2, tam: .09 }); return false; } const d0 = Math.max(0, d - 1.1); fx.risco.poe(b.x + cx * d0, y, b.z + cz * d0, b.x + cx * d, y, b.z + cz * d, '#ffd76b', .09, .7, 1.8, 1); return true; });
  // Constelação: a flecha mata-dragão despenca girando no mais forte e fica cravada um instante
  const ESC = 2, MEIO = .55 * ESC;
  matas = matas.filter(m => {
    corta(m.o); const alc = m.o ? m.o.d.range / 40 : 99;
    const k = (t - m.t0) / m.dur;
    if (k < 1) {
      const b = bichos.get(m.alvo); if (b && (!m.o || Math.hypot(b.x - m.o.x, b.z - m.o.z) <= alc)) { m.x = b.x; m.z = b.z; } const y = .15 + 5.4 * (1 - k * k), giro = t * 15;
      mataL.poe(monta(m.x, y + MEIO, m.z, 0, giro, .1, ESC), 0);
      fx.risco.poe(m.x, y + MEIO * 2 + 3.2, m.z, m.x, y + MEIO * 2, m.z, '#ffe9a8', .34, .3 + .7 * k, 1.5, 1);
      for (let s = 0; s < 1; s++) { let p = null; for (let i = 0; i <= 10; i++) { const q = i / 10, a = giro * .7 + s * PI + q * 5.5, r = .34 + .2 * q, v = [m.x + Math.cos(a) * r, y + q * 2.6, m.z + Math.sin(a) * r]; if (p) fx.risco.poe(...p, ...v, s ? '#8dffb0' : '#fff3bf', .06, (1 - q) * .9, 1.5); p = v; } }
      fx.topo.poe(m.x, .25, m.z, .55 + (1 - k) * 1.5, '#ff6b3d', .95, 0, .09); fx.chao.poe(m.x, .06, m.z, .3 + k * .7, '#000000', .0, 1, 1); return true;
    }
    if (!m.bateu) { m.bateu = t; C.treme(.2); som('cannon'); fx.chao.onda(m.x, m.z, .2, 1.5, '#ffd43b', .45, { esp: .2, forca: .7 }); fx.part.estouro(m.x, .2, m.z, 16, ['#ffd43b', '#ffffff', '#ff922b'], { vel: 4, sobe: 2.2, grav: -6, vida: .8, tam: .18 }); fx.part.estouro(m.x, .15, m.z, 16, '#8d7f70', { brilho: 0, chato: 1, vel: 2.6, grav: 0, vida: 1, tam: .45, alfa: .6, raio: .3 }); }
    const s = t - m.bateu; if (s > 1.2) return false;
    mataL.poe(monta(m.x, MEIO * .8 - Math.max(0, s - .7) * 2.4, m.z, 0, m.t0 * 7, .2 + Math.sin(s * 40) * .05 * Math.max(0, 1 - s * 3), ESC), 0);
    for (let i = 0; i < 8; i++) { let a = i * PI / 4 + (m.t0 % 1), x = m.x, z = m.z; for (let j = 0; j < 3; j++) { const x2 = x + Math.cos(a) * .42, z2 = z + Math.sin(a) * .42; fx.risco.poe(x, .08, z, x2, .08, z2, '#ff9d2e', .09 - j * .022, Math.max(0, 1 - s / 1.1), 1.7); x = x2; z = z2; a += (j % 2 ? -1 : 1) * .55; } }
    return true;
  });
  // Sol de Bolso: o chão fica em brasa, com um solzinho rodando em cima
  const passou = Math.min(.15, t - lidoEm) * S.speed;
  corta(); let nSol = 0; const postos = []; // as brasas caem empilhadas no mesmo canto: em cima de outra já desenhada, não repete
  for (const [px, py, i, raio, de] of S.sois || []) {
    const x = X(px), z = Z(py); if (TAM.ef.brasas < 40 && (nSol >= TAM.ef.brasas || postos.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.5))) continue; postos.push([x, z]); corta(torres.get(de));
    const inteiro = nSol++ < TAM.ef.inteiros, k = Math.min(1, (i + passou) / 2), r = raio / 40, a = 1 - k ** 3;
    fx.chao.poe(x, .08, z, r * (.97 + .04 * Math.sin(t * 9 + px)), '#ffb03b', (inteiro ? .32 : .18) * a, 0, .07);
    if (!inteiro) continue;
    fx.chao.poe(x, .07, z, r * .8, '#ff5a12', .2 * a, 1, .8, 1);
    for (let j = 0; j < 3; j++) { let g = px * .37 + j * 2.399, bx = x, bz = z; for (let n = 0; n < 3; n++) { const c = r * (.2 + ((j * 7 + n * 3 + px) % 5) * .035), bx2 = bx + Math.cos(g) * c, bz2 = bz + Math.sin(g) * c; fx.risco.poe(bx, .09, bz, bx2, .09, bz2, '#ffca3a', .05 - n * .01, .45 * a * (.7 + .3 * Math.sin(t * 11 + j)), 1.1); bx = bx2; bz = bz2; g += n % 2 ? .7 : -.7; } }
    const ys = 1.15 + .1 * Math.sin(t * 6 + px); solL.poe(monta(x, ys, z, 0, t * 3, 0, .14 * a + .02), px);
    for (let j = 0; j < 5; j++) { const g = t * 2.6 + j * PI * .4, q = .26 * a + .03; fx.risco.poe(x + Math.cos(g) * .15 * a, ys, z + Math.sin(g) * .15 * a, x + Math.cos(g) * q, ys, z + Math.sin(g) * q, '#ffb703', .06, .6 * a, 1.2); }
    if (chance(7 * a, dt)) { const g = Math.random() * 6.28, q = Math.random() * r; fx.part.uma(x + Math.cos(g) * q, .1, z + Math.sin(g) * q, 0, 1.3, 0, Math.random() < .5 ? '#ff6b22' : '#ffd43b', { vida: .55, grav: 1.2, tam: .24 }); }
  }
  // Olho do Furacão: o tornado anda pelo caminho, do chão até a nuvem
  corta(); const tem = new Set();
  for (const [id, px, py, , de] of S.tornados || []) {
    tem.add(id); let v = tvis.get(id);
    if (!v) { const usados = new Set([...tvis.values()].map(v => v.i)); let i = 0; while (usados.has(i)) i++; tvis.set(id, v = { i, x: X(px), z: Z(py), nasceu: t }); } v.o = torres.get(de) || v.o;
    const q = 1 - Math.exp(-dt * 12); v.x += (X(px) - v.x) * q; v.z += (Z(py) - v.z) * q; v.morre = null;
  }
  ventos.zera(); let nVento = 0;
  for (const [id, v] of tvis) {
    if (!tem.has(id) && v.morre == null) v.morre = t;
    const f = Math.min(1, (t - v.nasceu) / .35) * (v.morre == null ? 1 : Math.max(0, 1 - (t - v.morre) / .5)); if (v.morre != null && f <= 0) { tvis.delete(id); continue; }
    corta(v.o); const tam = v.o ? Math.max(0, Math.min(1, (v.o.d.range / 40 - Math.hypot(v.x - v.o.x, v.z - v.o.z)) / 1.02)) : 1; // perto da borda ele encolhe para caber no alcance
    fx.chao.poe(v.x, .06, v.z, .9 * f * tam, '#e9eef7', .3 * f, 0, .1);
    if (nVento++ >= TAM.ef.inteiros) continue;
    ventos.poe(v.i, v.x, v.z, f, .6 * tam, TAM.ef.luz);
    // riscos de vento subindo em espiral, por fora do funil
    for (let n = 0; n < 8; n++) { const h = (n * .137 + t * .6) % 1, r = (.15 + .85 * h ** 2.1) * (.4 + .6 * f), a = -t * 10 + n * 2.4, em = g => [v.x + Math.cos(g) * r + Math.sin(h * 4.2 + t * 3.1) * .25 * h, h * 3.7 * (.3 + .7 * f) + .05, v.z + Math.sin(g) * r + Math.cos(h * 3.4 + t * 2.3) * .3 * h]; fx.risco.poe(...em(a), ...em(a - .35), n % 3 ? '#e9eef7' : '#ffc2d8', .03 + h * .04, .45 * f, 1); }
    ventania.poe(monta(v.x, .12, v.z, 0, -t * 11, 0, .8 * f * tam));
    if (chance(12 * f, dt)) { const a = Math.random() * 6.28; fx.part.uma(v.x + Math.cos(a) * .5, .1, v.z + Math.sin(a) * .5, Math.sin(a) * 2.6, .5, -Math.cos(a) * 2.6, '#9a8b78', { brilho: 0, vida: .9, grav: .4, tam: .34, alfa: .55 }); }
    if (chance(8 * f, dt)) { const a = Math.random() * 6.28, h = Math.random() * 2; fx.part.uma(v.x + Math.cos(a) * (.3 + h * .25), h, v.z + Math.sin(a) * (.3 + h * .25), Math.sin(a) * 3, 1.6, -Math.cos(a) * 3, Math.random() < .5 ? '#6b4423' : '#59636f', { brilho: 0, vida: .7, grav: -2, tam: .12 }); }
  }
  // Cidadela: enquanto o chamado dura, o alcance fica dourado e as torres ajudadas sobem de força
  corta(); let nBrado = 0;
  for (const d of S.towers) {
    const o = torres.get(d.id); if (!o) continue;
    if (d.brado > 0) { const inteiro = nBrado++ < Math.min(2, TAM.ef.inteiros - 1); if (inteiro) fx.topo.poe(o.x, .2, o.z, d.range / 40, '#ffd43b', .25, 3); fx.chao.poe(o.x, .05, o.z, .6, '#ffd43b', inteiro ? .45 : .25, 0, .09); }
    if (d.apoio && d.apoio.dano && TAM.ef.arcos === 1) { for (let i = 0; i < 1; i++) { const p = (t * .9 + o.fase + i * .5) % 1, y = 1.7 + p * 1.1, [ex, ez] = gira(.34, 0), a = Math.sin(p * PI); fx.risco.poe(o.x - ex * .7, y - .2, o.z - ez * .7, o.x, y, o.z, '#ffe066', .08, a * .6, 1.4); fx.risco.poe(o.x, y, o.z, o.x + ex * .7, y - .2, o.z + ez * .7, '#ffe066', .08, a * .6, 1.4); } }
  }
  cubos.envia();
}
// Senhor do Eclipse: um raio só, em zigue-zague e tremendo, preso no bicho
let raiosNoQuadro = 0;
function raioTremido(s, k, t) {
  const b = bichos.get(s.alvo); if (b) { s.x = b.x; s.z = b.z; } else if (s.visto) return false; s.visto = !!b;
  const o = s.o, g = o.giro, por = porte(loteTorre('mage', 7)), hx = 10 * 1.1 / 40 * por.c, hz = -9 * 1.1 / 40 * por.c, ax = o.x + hx * Math.cos(g) + hz * Math.sin(g), az = o.z - hx * Math.sin(g) + hz * Math.cos(g), ay = por.y + 31 * 1.1 / 40 * por.cy, by = s.h + .08;
  const dx = s.x - ax, dz = s.z - az, l = Math.hypot(dx, dz) || 1, px = -dz / l, pz = dx / l, pts = [[ax, ay, az]], n = 6;
  for (let i = 1; i < n; i++) { const p = i / n, z = (i % 2 ? 1 : -1) * (.2 + .06 * Math.sin(t * 23 + i * 3)) + (Math.random() - .5) * .13; pts.push([ax + dx * p + px * z, ay + (by - ay) * p + (i % 2 ? .14 : -.14) + (Math.random() - .5) * .13, az + dz * p + pz * z]); }
  pts.push([s.x, by, s.z]);
  if (raiosNoQuadro++ >= (limpo ? Math.min(1, TAM.ef.inteiros) : TAM.ef.inteiros)) { for (let i = 0; i < n; i++) fx.risco.poe(...pts[i], ...pts[i + 1], '#c77dff', .05, .45, 1.2); return k < 1; }
  for (let i = 0; i < n; i++) { fx.risco.poe(...pts[i], ...pts[i + 1], '#8a2be2', .17, .45, 1.2); fx.risco.poe(...pts[i], ...pts[i + 1], '#c77dff', .075, .7, 1.6); fx.risco.poe(...pts[i], ...pts[i + 1], '#ffffff', .03, .8, 2); }
  for (let i = 1; i < n; i += 2) if (Math.random() < .15) { const q = pts[i]; fx.risco.raio(...q, q[0] + (Math.random() - .5) * .9, q[1] - .1 - Math.random() * .4, q[2] + (Math.random() - .5) * .9, '#c77dff', .05, .8, .18, 3); }
  for (const [x, y, z, q] of [[ax, ay, az, .2], [s.x, by, s.z, .28]]) fx.part.uma(x, y, z, 0, 0, 0, '#d9b3ff', { vida: .07, tam: q, grav: 0 });
  fx.chao.poe(s.x, .06, s.z, .42 + .05 * Math.sin(t * 30), '#b266ff', .45, 0, .07); if (Math.random() < .5) fx.part.estouro(s.x, by, s.z, 2, ['#e0c3ff', '#ffffff'], { vel: 2.2, vida: .25, tam: .1 });
  return k < 1;
}

// ---------- textos que voam ----------
// o que importa é ver os bichos e as torres: nada de texto por cima do tabuleiro, só a resposta a um toque que não deu (pedido do Ton)
function texto(t, x, y, z, cor, classe = '', dur = 1.5) { if (t !== 'BLOQUEADO') return; if (t.endsWith('PAREDE!') && [...el('textos').children].some(n => n.textContent === t)) return; // vários pulando juntos: um aviso basta
  const d = document.createElement('div'); d.className = 'voa ' + classe; d.textContent = t; d.style.color = cor; d.style.setProperty('--d', dur + 's'); const [px, py] = C.projeta(x, y, z), w = largura(); el('textos').appendChild(d); const m = d.offsetWidth / 2 + 14; d.style.left = Math.max(m, Math.min(w - m, px)) + 'px'; d.style.top = Math.max(movel ? (V ? 190 : 40) : V ? 270 : fixo() ? 146 : 36, py) + 'px'; if (comZoom() || m * 2 > w) cabeNaTela(d, px, py); // sem zoom, só o que não cabe na largura (celular em pé)
  setTimeout(() => d.remove(), dur * 1000); while (el('textos').children.length > 18) el('textos').children[2].remove(); }
const largura = () => !V && !movel && fixo() ? 1288 : C.dims[0];
// com o zoom ligado o ponto do aviso pode estar fora da tela: o texto é puxado para dentro, encolhe se for largo demais e não cai em cima de outro
const comZoom = () => raiz.classList.contains('cam') || C.vista.z > 1.01 || C.mexida();
function cabeNaTela(d, px, py) {
  const r = C.regiao; if (!r) return; const anuncio = d.classList.contains('epico'); if (anuncio) d.style.animationName = 'sobe'; // a entrada do anúncio começa em 2,2x e cortaria as pontas
  const cabe = (r.w - 24) / 1.12; if (d.offsetWidth > cabe) d.style.fontSize = parseFloat(getComputedStyle(d).fontSize) * cabe / d.offsetWidth + 'px';
  const l = d.offsetWidth, h = d.offsetHeight, cima = r.y + h / 2 + 36, baixo = r.y + r.h * .74; // 36 = o quanto ele sobe; embaixo fica o botão do zoom
  // o crescimento da entrada (1,12x) puxa o texto para a esquerda: por isso a folga é maior desse lado
  const x = anuncio ? r.x + r.w / 2 + l * .06 : Math.max(r.x + l * .62 + 8, Math.min(r.x + r.w - l * .5 - 8, px)); let y = anuncio ? r.y + r.h * .28 : Math.max(cima, Math.min(baixo, py));
  for (let i = 0; i < 8; i++) { const o = [...el('textos').children].find(o => o !== d && Math.abs(parseFloat(o.style.top) - y) < (o.offsetHeight + h) / 2 && Math.abs(parseFloat(o.style.left) - x) < (o.offsetWidth + l) / 2); if (!o) break; y = parseFloat(o.style.top) + (o.offsetHeight + h) / 2 + 2; if (y > baixo) y = cima; }
  d.style.left = x + 'px'; d.style.top = y + 'px';
}

// ---------- memória entre um estado e outro ----------
const torres = new Map(), bichos = new Map(); let tiros = [], fusoes = [], pulos = [], ultimoPoll = 0, lidoEm = 0, passo = .1, seenLog = 0, seenEv = 0, kills = 0, fria = 0, quente = 0;
const reforcos = criaReforcos({ fx, C, X, Z, el, TAM, som, bichos, torres, estado: () => S });
const noAlto = d => d && (d.fase === 'voo' || d.fase === 'lancado'), rolando = d => d && (d.fase === 'vai' || d.fase === 'volta');
const casaXZ = (c, r) => [c - 10.5, r - 6.5];
function novoJogo() { rotaAnt = ''; rotaAviso = null; limpaOitavo(); torres.clear(); bichos.clear(); tiros = []; fusoes = []; seenLog = seenEv = 0; mortos = []; gestos.zera(); sel = troca = mae = raio = null; estilhas = []; cuspes = []; pragas = []; falas.calar(); paridade.zera(); el('log').textContent = ''; painel.limpa(); primeiro = true; }

function lendo() {
  const t = agora(), agoraMs = performance.now(); lidoEm = t; if (ultimoPoll) passo += (Math.min(.4, (agoraMs - ultimoPoll) / 1000) - passo) * .2; ultimoPoll = agoraMs;
  if (S.log.length && S.log[S.log.length - 1].n < seenLog) novoJogo();
  const kr = S.path.join(); if (rotaAnt && kr !== rotaAnt && S.humano && !primeiro) rotaAviso = { p: S.path, cor: '#ffd43b', ate: t + 1.6 }; rotaAnt = kr; C.ocupa([...S.towers.map(d => d.row * 22 + d.col), ...(S.entulhos || []).map(e => e.r * 22 + e.c)]);
  C.caminho(S.path); C.porta(S.phase === 'running', S.speed, primeiro); nevoeiro(agoraMs);
  // torres: nasceu, evoluiu, saiu
  const vivas = new Set(), fundidas = new Set(S.events.filter(e => e.seq > seenEv && e.type === 'merge').flatMap(e => e.de.map(v => v.x + ',' + v.y)));
  for (const d of S.towers) {
    vivas.add(d.id); let o = torres.get(d.id); const [x, z] = casaXZ(d.col, d.row);
    if (!o) { torres.set(d.id, o = { x, z, giro: .5, alvo: .5, nasceu: primeiro ? -9 : t, evoluiu: -9, tiro: -9, fase: Math.random() * 6 }); if (!primeiro) { fx.chao.onda(x, z, .3, .95, COR[d.type], .5, { atraso: .28 }); fx.part.estouro(x, .06, z, 12, '#8d7f70', { brilho: 0, chato: 1, vel: 1.6, grav: 0, vida: .7, tam: .3, alfa: .5, raio: .4, atraso: .28 }); } }
    else if (d.lvl > o.d.lvl && !primeiro) { o.evoluiu = t; const c = BORDA[d.lvl]; fx.coluna.nova(x, z, c, .5, 2.6 + d.lvl * .2); fx.chao.onda(x, z, .3, 1.5, c, .7); fx.part.estouro(x, .5, z, 22 + d.lvl * 3, [c, '#ffffff', COR[d.type]], { vel: 2.2, sobe: 1.6, grav: -2, vida: 1, tam: .13 }); evolucoes.push([d.estagio, x, z, c]); somEvolucao(d.type, d.lvl); }
    if (!o.preso && (o.x !== x || o.z !== z)) { o.de = [o.x, o.z]; o.moveu = t + .35 + Math.random() * .25; o.x = x; o.z = z; }
    o.d = d;
  }
  const familiaEm = {}; for (const [id, o] of torres) if (!vivas.has(id)) { familiaEm[(o.d.col * 40 + 20) + ',' + (o.d.row * 40 + 20)] = o.d.type; if (!fundidas.has((o.d.col * 40 + 20) + ',' + (o.d.row * 40 + 20))) fx.part.estouro(o.x, .3, o.z, 16, ['#ffd43b', '#8d7f70'], { vel: 1.8, sobe: 1, vida: .7 }); torres.delete(id); if (sel === id) sel = null; }
  // no máximo dois nomes de estágio por vez, para não encavalar texto
  if (evolucoes.length) { for (const [n, x, z, c] of evolucoes.splice(0).slice(-2)) texto('⬆ ' + n, x, 1.2, z, c, '', 1.8); }

  // eventos
  if (S.mapa && mapaVisto !== S.mapa.tam + (S.mapa.forma || '')) { const cresceu = mapaVisto && !primeiro && S.events.some(e => e.type === 'cresce' && e.seq > seenEv); mapaVisto = S.mapa.tam + (S.mapa.forma || ''); C.area(S.mapa.area, cresceu, S.mapa.forma); if (cresceu) { C.treme(.3); som('funde'); vibra(); for (const [c, r] of S.mapa.velhas) { const [x, z] = casaXZ(c, r); fx.part.estouro(x, .3, z, 5, ['#8a8478', '#c9c0ae'], { vel: 1.2, sobe: 1.2 }); } recado(S.mapa.velhas.length ? '🗺 <b>O mapa cresceu!</b> Nas pedras cinza dá para construir.' : '🗺 <b>O mapa cresceu!</b>'); } }
  let atirou = null; const novos = S.events.filter(e => e.seq > seenEv), rearrumou = novos.some(e => e.type === 'magia'), t0ev = Math.min(...novos.filter(e => e.type === 'shot').map(e => e.t));
  for (const e of novos) {
    const golpe = GOLPES.has(e.type); if (golpe) dose(1, 1, 1, 1); else pleno();
    seenEv = e.seq; const x = e.x != null ? X(e.x) : 0, z = e.y != null ? Z(e.y) : 0;
    if (primeiro) continue;
    if (e.type === 'boost' && e.id === 'tom') { ouroAte = t + .2; nOuro = 0; } if (reforcos.evento(e, t) || paridade.evento(e, t)) continue;
    if (e.type === 'shot') { const o = torres.get(e.tower); if (!o) continue; o.ativo = t; if (e.kind === 'mage') { const q = tiros.find(s => s.o === o && s.alvo === e.alvo); if (q) { q.t0 = Math.max(q.t0, t - .1); continue; } } tiros.push({ o, alvo: e.alvo, mae: e.mae, kind: e.kind, lvl: o.d.lvl, x: X(e.x2), z: Z(e.y2), aoe: e.aoe / 40, h: e.voa ? VOO : bichos.get(e.alvo)?.d.kind === 'chefe' ? 1.45 : .4, voa: e.voa, t0: t + Math.min(passo, (e.t - t0ev) / Math.max(1, S.speed)) }); atirou = e.kind; som(e.kind); }
    else if (e.type === 'estilhaco') estilhas.push({ o: torres.get(e.tower), x, z, ate: e.ate.map(([a, b]) => [X(a), Z(b)]), t0: t + .2 });
    else if (e.type === 'coracao') { som('coracao'); C.tela.vida.value = .45; texto('+1 ♥ ROUBADO', x, 1.4, z, '#ff8fab', 'gde', 2.2); fx.part.estouro(x, .5, z, 26, ['#ff4d6d', '#ffd0dc'], { vel: 1.8, sobe: 1.8, grav: .6, vida: 1.2, tam: .16 }); fx.chao.onda(x, z, .2, 1.4, '#ff4d6d', .8); }
    else if (e.type === 'maldicao') { som('maldicao'); pragas.push({ o: torres.get(e.tower), x: X(e.x1), z: Z(e.y1), x2: x, z2: z, t0: t }); }
    else if (e.type === 'cuspe') { som('cospe'); const boca = bocaDe(x, z); cuspes.push({ x: boca ? boca.x : x, z: boca ? boca.z : z, y0: boca && boca.y, degrau: e.degrau, x2: X(e.x2), z2: Z(e.y2), lote: e.lote, bi: e.bi, novo: e.especie, t0: t }); }
    else if (['mira', 'pula', 'pousa', 'esmaga', 'quica', 'escudo', 'choca', 'desova', 'refaz', 'rola', 'bate'].includes(e.type)) eventoNovo(e, t, x, z);
    else if (e.type === 'aula') { som('evolui'); fx.chao.onda(x, z, .4, e.r / 40, '#ffd43b', 1.2, { esp: .3 }); fx.coluna.nova(x, z, '#ffd43b', .6, 3.6); fx.part.estouro(x, .5, z, 34, ['#ffd43b', '#ffffff'], { vel: 3, sobe: 1.4, vida: 1 }); texto('+XP em ' + e.n + ' torres', x, 1.5, z, '#ffe98a', 'gde', 2.2); }
    else if (e.type === 'premio') { som(e.id); epico('+1 ' + e.nome.toUpperCase() + '!', '#ffd43b'); fx.part.estouro(x, VOO, z, 40, ['#ffd43b', '#ffffff'], { vel: 3.2, vida: 1 }); }
    else if (e.type === 'fugiu') texto('O VOADOR ESCAPOU', x, 1.2, z, '#c9d6e4', '', 2);
    else if (e.type === 'leak') { som('vazou'); vibra(); C.tela.dano.value = 1; C.treme(.12); { const sx = C.jan.c1 - 10.5; fx.chao.onda(sx, .5, .3, 2.6, '#ff3b3b', .8); fx.part.estouro(sx, .4, .5, 24, ['#ff5a5a', '#ffb0b0'], { vel: 2.6 }); } }
    else if (e.type === 'pulso') { const r = (e.r || 46) / 40; ondaFina(x, z, r, e.gelo ? '#a5d8ff' : r > 3 ? '#ff7a2b' : '#b48cff'); if (!e.gelo) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; relampagos.push([x, .5, z, x + Math.cos(a) * .9, .3, z + Math.sin(a) * .9, r > 3 ? '#ff9d2e' : '#c9a6ff', t + .3]); } } // sem gelo = é golpe de inimigo, que desliga torre
    else if (e.type === 'pulo') { pulos.push({ x1: x, z1: z, x2: X(e.x2), z2: Z(e.y2), t0: t }); fx.part.estouro(x, .1, z, 14, '#ffe066', { vel: 2, vida: .6 }); texto(e.nome.toUpperCase() + ' PULOU A PAREDE!', (x + X(e.x2)) / 2, 1.9, (z + Z(e.y2)) / 2, '#ffd43b', 'gde', 2.6); }
    else if (e.type === 'vitoria') { if (!primeiro) { epico('🏆 VITÓRIA!', '#ffd43b'); som('venceu'); TELACOMECO.vitoria(e); } }
    else if (e.type === 'revive') { epico('✚ RESSUSCITOU!', '#7dffa5'); C.tela.vida.value = 1; som('venceu'); for (let i = 0; i < 4; i++) fx.chao.onda(0, 0, .5, 15, '#ff4d6d', 1.5, { atraso: i * .22, esp: .6 }); for (const o of torres.values()) fx.part.estouro(o.x, .3, o.z, 3, ['#ff6b8b', '#ffffff'], { vel: .6, sobe: 1.6, grav: .4, vida: 1.6, tam: .16 }); fx.coluna.nova(0, 0, '#ff4d6d', 2.4, 7, 1.6); }
    else if (e.type === 'magia') { som('magia'); C.tela.clarao.value = CALMO.matches ? 0 : .9; epico('✨ REORGANIZAR!', '#f0b3ff'); for (let i = CALMO.matches ? 3 : 0; i < 3; i++) fx.chao.onda(0, 0, .5, 15, '#e599f7', 1.2, { atraso: .3 + i * .2, esp: .6 }); }
    else if (e.type === 'mata' || e.type === 'leque' || e.type === 'zero' || e.type === 'tornado' || e.type === 'arremesso' || e.type === 'brado') evento8(e, t, x, z);
    else if (e.type === 'dupla') dupla(e);
    else if (e.type === 'merge' && e.mae) { sel = null; painel.solta(); som('suga'); mae = { id: e.id, x, z, t0: t, pecas: e.de.map(v => { const dx = X(v.x) - x, dz = Z(v.y) - z, d = Math.hypot(dx, dz); return { d, a: Math.atan2(dz, dx), type: v.tipo, lvl: v.lvl, espera: Math.min(.35, d / 20) }; }) }; }
    else if (e.type === 'merge') { som('funde'); fusoes.push({ id: e.id, tipo: e.tipo, x, z, de: e.de.map(v => ({ x: X(v.x), z: Z(v.y), lvl: v.lvl, tipo: familiaEm[v.x + ',' + v.y] || e.tipo })), t0: t }); }
  }
  pleno(); reforcos.lido(S); if (tiros.length > 160) tiros = tiros.slice(-160);

  // bichos
  const vistos = new Set(); let morreram = 0;
  for (const d of S.zombies) {
    vistos.add(d.id); const x = X(d.x), z = Z(d.y); let b = bichos.get(d.id);
    if (!b) { bichos.set(d.id, b = { x, z, ax: x, az: z, dx: 1, dz: 0, clarao: 0, fase: Math.random() * 6, nasceu: t, lento: 0, ciclo: Math.random() * 20, andando: 1, dor: 0, rabo: 0, doeu: 0 }); }
    else if (d.soprado && !b.d.soprado) { b.soprado = t + .55; for (let i = 0; i < 3; i++) { const o = (i - 1) * .22; fx.part.uma(b.x + o, .3, b.z + o, (x - b.x) * 2.5, .5, (z - b.z) * 2.5, '#ffd3e2', { vida: .5, grav: 0, tam: .16 }); } }
    else if (!b.voo && !noAlto(d) && !noAlto(b.d) && !rolando(d) && !rolando(b.d) && Math.hypot(x - b.bx, z - b.bz) > 1.9 + S.speed * .12) { fx.part.estouro(b.x, .4, b.z, 16, ['#8ef0ff', '#ffffff'], { vel: 1.6 }); fx.risco.n < 800 && relampagos.push([b.x, .4, b.z, x, .4, z, '#8ef0ff', t + .35]); b.x = x; b.z = z; fx.part.estouro(x, .4, z, 16, ['#8ef0ff', '#ffffff'], { vel: 1.6 }); }
    if (b.d && d.hp < b.d.hp) { b.clarao = Math.min(.55, .2 + (b.d.hp - d.hp) / d.maxhp); if (t - b.doeu > .3) { b.doeu = t; b.dor = 1; } } // encolhe e fecha o olho, sem virar tremedeira no tiro contínuo
    if (b.d && b.d.casca && !d.casca) fx.part.estouro(x, .4, z, 18, ['#dfe6ee', '#8b97a5'], { vel: 2.6, vida: .8, tam: .15, brilho: 0, grav: -7 });
    if (b.d && b.d.imune && !d.imune) fx.part.estouro(x, .4, z, 10, '#8fd0ff', { vel: 1.8, vida: .4 });
    b.ax = b.x; b.az = b.z; b.bx = x; b.bz = z; b.t0 = t; b.d = d;
  }
  for (const [id, b] of bichos) if (!vistos.has(id)) {
    bichos.delete(id); if (rearrumou) { fx.part.estouro(b.x, .4, b.z, 8, ['#e599f7', '#ffffff'], { vel: 1.2, sobe: 1.4, grav: 0, vida: .8 }); continue; } if (Math.hypot(b.bx - (C.jan.c1 - 10.5), b.bz - .5) < .8 || primeiro) continue; morreram++; moedas(b);
    if (t < ouroAte) { if (nOuro++ < 6 + 18 * TAM.ef.dose) fx.part.estouro(b.x, .35, b.z, 8, ['#ffd43b', '#fff3bf', '#ffb800'], { vel: 1.6, sobe: 1.5, grav: -1.2, vida: .9, tam: .13 }); continue; } // Bombatom: só poeira de ouro, sem um estouro por bicho
    const chefe = b.d.kind === 'chefe', m = b.l || modeloBicho(b.d.lote, b.d.bi), k = chefe ? 3 : b.d.sub ? 2 : 1;
    if (b.l && !b.d.invis && mortos.length < 40) mortos.push({ l: b.l, x: b.x, z: b.z, y: b.y, esc: b.esc, yaw: b.yaw, ciclo: b.ciclo, fase: b.fase, chefe, t0: agora(), dur: chefe ? 1.5 : .55 });
    fx.part.estouro(b.x, .35, b.z, 12 * k, [m.cor, '#ffffff'], { vel: 2.2 + k * .5, vida: .6 + k * .15, tam: .13 + k * .02, sobe: .6 }); fx.part.estouro(b.x, .3, b.z, 5 * k, m.cor, { brilho: 0, vel: .9 * k, grav: .3, vida: .8, tam: .3 * Math.sqrt(k), alfa: .5 }); fx.chao.onda(b.x, b.z, .1, .55 * k, m.cor, .4 + k * .12); fx.chao.onda(b.x, b.z, .5 * k, .55 * k, m.cor, 2.4, { tipo: 1, esp: 1.2, forca: .3 });
    if (chefe) { C.treme(.4); C.tela.clarao.value = .25; fx.coluna.nova(b.x, b.z, m.cor, 1, 5, 1.2); epico(b.d.especie ? b.d.nome.toUpperCase() + ' DERROTAD' + (b.d.especie === 'rainha' ? 'A!' : 'O!') : b.d.necro ? 'RESSUSCITADOR DERROTADO!' : 'CHEFÃO DERROTADO!', '#ffd43b'); }
  }
  gestos.lido(novos, bichos, torres, mortos, t, primeiro);
  if (!primeiro && S.stats.kills > kills) som('morte'); kills = S.stats.kills;
  TELACAM.passo(S); TELAGUIA.passo(S); avisaDura(); C.horda(S.wave); C.mundo((TELACAM.piso(S) || {}).chao);
  falas.olha(S); hud(); primeiro = false;
}
const evolucoes = []; let relampagos = [], ouroAte = 0, nOuro = 0, epicoAte = 0, mortos = [];
function epico(t, c) { if (performance.now() < epicoAte) return; epicoAte = performance.now() + 1100; texto(t, 0, 1, 0, c, 'epico', 1.9); }

// ---------- quadro a quadro ----------
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e3 = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
const monta = (x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => m4.compose(v3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz, 'YZX')), s3.set(sx, sy, sz));
const suave = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const chance = (porSegundo, dt) => Math.random() < porSegundo * dt * fx.part.taxa;

const ALTA = 1.25, ARMA = 1.12, ARMA_Y = 1.7; // a arma é o destaque, mas cabe na casa
// no tabuleiro a torre tem metade do tamanho (pedido do Ton) e fica com o eixo no centro da casa: qualquer deslocamento
// para compensar a câmera aparece como torre fora do lugar quando a pessoa gira ou aproxima
let MINI = .5 * TAM.torre; TAM.mudou = () => { MINI = .5 * TAM.torre; };
// porte = medidas da torre dentro da casa, seja qual for o tamanho escolhido: nem a base nem a arma girando passam da borda,
// e a altura para em uma casa, senão a ponta cobre a casa de trás com a câmera inclinada. A torre mãe pode 30% mais
const MEIA = .49, ALTO_MAX = 1, DA_MAE = 1.3;
const longe = (geo, f) => { const p = geo.attributes.position; let r = 0; for (let i = 0; i < p.count; i++) r = Math.max(r, f(Math.abs(p.getX(i)), Math.abs(p.getZ(i)))); return r; };
function porte(l) {
  if (l.p && l.p.de === MINI) return l.p; l.raioB ??= longe(l.base, Math.max); l.raioC ??= longe(l.cabeca, Math.hypot);
  const m = l.mae ? DA_MAE : 1, b = Math.min(MINI, MEIA / l.raioB), c = Math.min(MINI * m, MEIA * m / (l.raioC * ARMA)), alto = l.altura * ALTA * b + l.topo * ARMA_Y * c, v = Math.min(1, ALTO_MAX * m / alto);
  return l.p = { de: MINI, b, c: c * ARMA, by: b * ALTA * v, cy: c * ARMA_Y * v, y: l.altura * b * ALTA * v, alto: alto * v };
}
const boca = m => { const p = porte(m); return [m.boca[0] * p.c, p.y + (m.boca[1] - m.altura) * p.cy]; }; // de onde sai o tiro: frente e altura
function poeTorre(d, x, y, z, giro, esc, fase, clarao, apagada, calma, recuo = 0, torce = 0) {
  const l = loteTorre(d.type, d.lvl, d.mae), p = porte(l), atras = recuo * MINI; l.b.poe(monta(x, y, z, 0, torce + RUMO, 0, p.b * esc, p.by * esc, p.b * esc), fase, clarao, apagada, calma);
  l.c.poe(monta(x - Math.cos(giro) * atras, y + p.y * esc, z + Math.sin(giro) * atras, 0, giro + torce, recuo * 1.2, p.c * esc, p.cy * esc, p.c * esc), fase, clarao, apagada, calma); return l;
}
// torre mãe: as absorvidas entram girando no redemoinho dourado; clarão, facho de luz, e ela surge
const SUGA = 2.6, SURGE = 2.4; let mae = null;
const escalaMae = (id, t) => { if (!mae || mae.id !== id) return 1; const k = (t - mae.t0 - SUGA) / .8; return k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 3 + Math.sin(k * PI * 2.5) * (1 - k) * .45; };
function desenhaMae(t, dt) {
  const u = C.tela; if (!mae) return; const m = mae, s = t - m.t0, { x, z } = m; if (s > SUGA + SURGE) { mae = null; u.escuro.value = 0; return; }
  const [px, py] = C.projeta(x, .6, z), [w, h] = C.dims; u.foco.value.x = px / w; u.foco.value.y = 1 - py / h;
  if (s < SUGA) {
    const q = s / SUGA; u.escuro.value = .62 * Math.min(1, q * 3); if (s > SUGA - .55 && !m.toque) { m.toque = 1; som('mae'); }
    for (let b = 0; b < 5; b++) { let a = null; for (let i = 0; i <= 16; i++) { const p = i / 16, g = b * PI * .4 - p * 4 + t * 7, r = .2 + p * (1.1 + 5.4 * q), v = [x + Math.cos(g) * r, .1 + (1 - p) ** 2 * 1.6 * q, z + Math.sin(g) * r]; if (a) fx.risco.poe(...a, ...v, p < .3 ? '#fff3bf' : '#ffc21f', .2, (.3 + .6 * q) * (1 - p * .7), 1.7); a = v; } }
    for (const p of m.pecas) {
      const onde = k => { const g = k * k, a = p.a + g * PI * 3.2, r = p.d * (1 - g); return [x + Math.cos(a) * r, Math.sin(k * PI) * .5 + g * 1.1, z + Math.sin(a) * r, g]; }, k = Math.max(0, Math.min(1, (q - p.espera) / (1 - p.espera))); if (k >= 1) continue;
      const [a, y, c, g] = onde(k); poeTorre(p, a, y, c, g * PI * 4, 1 - .72 * g, 0, g * .5, 0, 0, 0, g * PI * 4); fx.chao.poe(x + Math.cos(p.a) * p.d, .04, z + Math.sin(p.a) * p.d, .47, '#ffd43b', 1 - q, 2);
      if (k > .05) { let v = [a, y + .3, c]; for (let j = 1; j < 4; j++) { const [e, f, i] = onde(Math.max(0, k - j * .035)), n = [e, f + .3, i]; fx.risco.poe(...n, ...v, '#ffe98a', .16 - j * .03, .7 - j * .18, 1.6); v = n; } }
    }
    fx.topo.poe(x, .9, z, .4 + 1.5 * q + .12 * Math.sin(t * 17), '#ffe9a0', .5 + .5 * q, 1, 1.3, 2.4); if (chance(50, dt)) { const a = Math.random() * 6.28, r = 1.5 + Math.random() * 2.5; fx.part.uma(x + Math.cos(a) * r, .2, z + Math.sin(a) * r, -Math.cos(a) * r * 1.8, 1, -Math.sin(a) * r * 1.8, '#ffd43b', { vida: .7, grav: 1, tam: .14, freio: 1 }); }
    return;
  }
  const k = (s - SUGA) / SURGE; u.escuro.value = .62 * Math.max(0, 1 - k * 1.3);
  if (!m.boom) {
    m.boom = 1; u.clarao.value = CALMO.matches ? .15 : .95; C.treme(.35); fx.coluna.nova(x, z, '#ffc21f', 1.5, 13, SURGE); fx.coluna.nova(x, z, '#fff6d0', .75, 15, SURGE * .9); for (let i = 0; i < 4; i++) fx.chao.onda(x, z, .4, 7.5, i % 2 ? '#ffffff' : '#ffd43b', 1.2, { atraso: i * .16, esp: .5 });
    fx.part.estouro(x, .7, z, 90, ['#ffd43b', '#ffffff', '#ffb800'], { vel: 5, sobe: 2.4, vida: 1.5, tam: .2 }); texto('👑 TORRE MÃE!', x, 2.4, z, '#ffd43b', 'gde', SURGE); texto('absorveu ' + m.pecas.length + ' torres', x, -.6, z + (V ? 0 : 1), '#fff3bf', '', SURGE);
  }
  for (let i = 0; i < 14; i++) { const a = i * PI / 7 + t * .9, r = .9 + 2.6 * Math.sin(Math.min(1, k * 2) * PI / 2) * (i % 2 ? 1 : .65); fx.risco.poe(x + Math.cos(a) * .7, .12, z + Math.sin(a) * .7, x + Math.cos(a) * r, .12, z + Math.sin(a) * r, '#ffd43b', .16, (1 - k) * .9, 1.8); }
  if (chance(45, dt)) fx.part.uma(x + (Math.random() - .5) * 2.4, .2, z + (Math.random() - .5) * 2.4, 0, 2.6, 0, Math.random() < .5 ? '#fff3bf' : '#ffd43b', { vida: 1.2, grav: 0, tam: .14 });
}
// a setinha verde marca só as três que mais vale evoluir agora, na mesma ordem em que o robô evolui: família e dano já feito
const PESO_SETA = { cannon: 5, support: 4.5, sniper: 4, mage: 3.8, push: 3.5, ice: 3, gun: 2, arrow: 1 };
const comSeta = () => new Set(S.towers.filter(d => d.next_upgrade_cost != null && d.xp >= d.next_upgrade_xp && S.money >= d.next_upgrade_cost + (d.liberar || 0) && !d.mae && !d.off).sort((a, b) => PESO_SETA[b.type] - PESO_SETA[a.type] || b.dano - a.dano).slice(0, 3).map(d => d.id));
function desenhaTorres(t, dt, turbo) {
  const setas = comSeta();
  for (const [id, o] of torres) {
    const d = o.d, l = loteTorre(d.type, d.lvl); o.giro = l.vira ? suave(o.giro, o.alvo, 1 - Math.exp(-dt * 14)) : d.type === 'support' ? RUMO : 0;
    const surge = d.mae ? escalaMae(id, t) : 1; if (!surge) continue;
    const n = (t - o.nasceu) / .32, cai = n < 1 ? (1 - n * n) * 2.6 : 0, ev = (t - o.evoluiu) / .55, pop = ev < 1 ? 1 + .32 * Math.sin(ev * PI) : 1, pouso = n > 1 && n < 1.6 ? 1 - .14 * Math.sin((n - 1) / .6 * PI) : 1;
    const mv = o.de ? Math.max(0, (t - o.moveu) / 1.4) : 1, sm = mv < 1 ? mv * mv * (3 - 2 * mv) : 1, ox = mv < 1 ? o.de[0] + (o.x - o.de[0]) * sm : o.x, oz = mv < 1 ? o.de[1] + (o.z - o.de[1]) * sm : o.z; if (o.de && mv >= 1) { o.de = null; fx.chao.onda(o.x, o.z, .3, .9, COR[d.type], .5); }
    const f = fusoes.find(f => f.id === id), kf = f ? (t - f.t0 - .7) / .5 : 2, incha = kf > 0 && kf < 1 ? 1 + .5 * Math.sin(kf * PI) : 1;
    const luta = t - (o.ativo ?? -9) < .8; o.calma = (o.calma ?? 1) + ((luta ? TAM.ef.calma : 1) - (o.calma ?? 1)) * Math.min(1, dt * 5); o.relogio = (o.relogio ?? o.fase) + (luta ? dt : 0); // só se mexe e acende quem está atirando
    const rec = Math.max(0, 1 - (t - o.tiro) / .16) * (d.type === 'cannon' ? .13 : d.type === 'sniper' ? .11 : d.type === 'ice' || d.type === 'mage' ? 0 : .05), pronta = d.next_upgrade_xp && d.xp >= d.next_upgrade_xp;
    poeTorre(d, ox, cai + Math.sin(sm * PI) * 1.7 + (o.alta ? .9 : 0), oz, o.giro, pop * incha * surge, o.relogio - uni.uT.value, ev < 1 ? (1 - ev) * .8 : 0, d.off ? 1 : d.down ? .35 : 0, o.calma, rec);
    if (o.de) { if (chance(14, dt)) fx.part.uma(ox, .4 + Math.sin(sm * PI) * 1.7, oz, 0, .2, 0, '#e599f7', { vida: .6, grav: 0, tam: .13 }); continue; }
    if (d.type === 'push' && !d.off) { const perto = luta; o.vel = (o.vel || 0) + ((perto ? 7.5 : 0) - (o.vel || 0)) * Math.min(1, dt * 4); o.gira = (o.gira || 0) - o.vel * dt; if (perto) ventania.poe(monta(o.x, .5, o.z, 0, o.gira, 0, Math.min(d.range / 40, limpo ? .5 + TAM.ef.luz : 1.5))); }
    if (d.mae) { // rainha do mapa: banhada a ouro, coroa, joias em órbita e resplendor no chão; com bicho no alcance ela acende
      if (luta) { o.raios = (o.raios || 0) + dt * 1.9; o.orbita = (o.orbita || 0) + dt * 2.6; }
      if (luta) for (let i = 0; i < 12; i++) { const a = o.raios + i * PI / 6, r = (i % 2 ? 1.25 : 1.7) * MINI; fx.risco.poe(o.x + Math.cos(a) * .3, .1, o.z + Math.sin(a) * .3, o.x + Math.cos(a) * r, .1, o.z + Math.sin(a) * r, '#ffd43b', .12, .75 * TAM.ef.luz, 1.3); }
      for (let i = 0; i < 8; i++) { const a = o.orbita + i * PI / 4, q = (.15 + .03 * Math.sin(t * 5 + i * 2)) * MINI; joia.poe(monta(o.x + Math.cos(a) * Math.min(.62, 1.02 * MINI), (l.altura + .28 + .08 * Math.sin((o.orbita || 0) + i)) * MINI, o.z + Math.sin(a) * Math.min(.62, 1.02 * MINI), 0, -a, 0, q, q * 1.5, q), i); }
      if (luta && TAM.ef.inteiros > 1) for (let i = 0; i < 2; i++) { const p = (t / .9 + i * .5) % 1; fx.chao.poe(o.x, .07, o.z, (.85 + p * 1.9) * MINI, '#ffd43b', .7 * (1 - p), 0, .08); }
      coroa.poe(monta(o.x, Math.min((l.altura + Math.min(1.25, l.topo * 1.3) + .2) * MINI, porte(loteTorre(d.type, d.lvl, true)).alto * .85) + (mae ? 5 * Math.max(0, 1 - (t - mae.t0 - SUGA) / 1.1) ** 2 : 0), o.z, 0, (o.raios || 0) * .4, 0, 1.45 * MINI)); if (luta) fx.chao.poe(o.x, .05, o.z, 2.1 * MINI, '#ffb800', .75 * TAM.ef.luz, 1, 1.3);
      if (luta && chance(10 * TAM.ef.dose, dt)) fx.part.uma(o.x + (Math.random() - .5) * .6, .2, o.z + (Math.random() - .5) * .6, 0, .7, 0, '#ffd43b', { vida: 1.1, grav: 0, tam: .08 });
    }
    const minha = id === (raio ?? sel); // o que é detalhe da torre (caminho, apoio, fusão, MAX) só aparece na escolhida
    const [gx, gz] = gira(0, .4), bx = o.x + gx, bz = o.z + gz, by = .2, lado = (r, b) => { const [i, j] = gira(r, b); return [o.x + i, o.z + j]; };
    if (d.next_upgrade_xp) fx.barra.poe(bx, by, bz, .58, .115, d.xp / d.next_upgrade_xp, pronta ? (Math.sin(t * 7) > 0 ? '#ffffff' : '#ffc400') : '#38c9e6');
    if (setas.has(id)) { const [i, j] = lado(.27, -.2); fx.selo.poe('evo', i, .55 + .04 * Math.sin(t * 5), j, .42); } // só evolução: fusão quase sempre dá
    if (d.spec) { const [i, j] = lado(-.27, -.2); fx.selo.poe(d.spec, i, .42, j, .34); }
    if (d.lerda && !d.off && !d.nuvem) fx.selo.poe('lerda', o.x, .5, o.z, .38);
    if (d.nuvem) { fx.chao.poe(o.x, .06, o.z, .45, '#845ef7', .9, 0, .1); fx.selo.poe('nuvem', o.x, .55, o.z, .36); }
    if (d.cam) { const c = TELACAM.cor(d), [i, j] = lado(.14, -.34); if (minha) fx.chao.poe(o.x, .045, o.z, .36, c, .9, 0, .07); fx.selo.poe('g' + d.grau, i, .42, j, minha ? .46 : .28, minha ? 1 : .7); }
    else if (d.next_upgrade_cost == null && !d.mae && minha) { const [i, j] = lado(.14, -.3); fx.selo.poe('max', i, .4, j, .44); }
    if (d.apoio && minha) { const [i, j] = lado(-.3, .14); fx.selo.poe('apoio', i, .3, j, .23); }
    if (d.fundidas && !d.mae && minha) { const [i, j] = lado(.29, .12); fx.selo.poe('+' + d.fundidas, i, .3, j, .34); }
    if (d.off) { fx.selo.poe('off', o.x, .45, o.z, .46 + .05 * Math.sin(t * 9)); if (chance(5, dt)) fx.part.estouro(o.x, .5, o.z, 2, '#c9a6ff', { vel: 1.1, vida: .3, tam: .09 }); }
    else if (d.down) { const [i, j] = lado(-.28, .0); fx.selo.poe('down', i, .48, j, .32); if (chance(4, dt)) fx.part.estouro(o.x, .4, o.z, 1, '#c6f03c', { vel: .5, vida: .6, tam: .12 }); }
    if (turbo > .5 && luta && chance(3 * TAM.ef.dose, dt)) fx.part.uma(o.x + (Math.random() - .5) * .7, .3, o.z + (Math.random() - .5) * .7, 0, 2.4, 0, '#ffa94d', { vida: .45, grav: 0, tam: .11 });
    if (d.lvl >= 5 && !limpo && luta && chance(1.6 * TAM.ef.dose, dt)) fx.part.uma(o.x + (Math.random() - .5) * .6, .4, o.z + (Math.random() - .5) * .6, 0, .7, 0, BORDA[d.lvl], { vida: .9, grav: 0, tam: .08 });
    const nc = painel.naCarta; if (nc && nc.id === id && !sel) { const k = Math.min(1, (performance.now() - nc.desde) / 500); fx.topo.poe(o.x, .3, o.z, .74 + (1 - k) * 1.5 + .04 * Math.sin(t * 6), '#ffffff', 1, 0, .1); fx.topo.poe(o.x, .3, o.z, .86 + (1 - k) * 1.5, COR[d.type], .9, 0, .1); }
    if (id === troca) { fx.topo.poe(o.x, .3, o.z, d.range / 40, '#ffffff', 1, 3); fx.topo.poe(o.x, .3, o.z, .74 + .05 * Math.sin(t * 7), '#51ff7a', 1, 0, .12); }
    if (minha) { fx.topo.poe(o.x, .3, o.z, d.range / 40, d.type === 'support' && !d.mae ? '#38d9a9' : '#ffffff', .9, 3); fx.topo.poe(o.x, .3, o.z, .72 + .04 * Math.sin(t * 6), '#ffd43b', 1, 0, .09); }
  }
  // fusão: as absorvidas voam em espiral para a escolhida e somem no clarão
  fusoes = fusoes.filter(f => t - f.t0 < 1.5);
  for (const f of fusoes) {
    const k = (t - f.t0) / .7, c = COR[f.tipo];
    for (const v of f.de) { if (t - f.t0 < 1.4) fx.chao.poe(v.x, .04, v.z, .47, '#ffd43b', Math.max(0, 1 - (t - f.t0) / 1.4), 2); if (k < 1) { const q = k * k, x = v.x + (f.x - v.x) * q, z = v.z + (f.z - v.z) * q, y = Math.sin(k * PI) * 1.1 + q * .4; poeTorre({ type: v.tipo, lvl: v.lvl }, x, y, z, 0, 1 - q * .7, 0, q * .8, 0, 0, 0, q * 7); fx.risco.raio(x, y + .4, z, f.x, .55, f.z, c, .12, 1, .3); } }
    if (k >= 1 && !f.boom) { f.boom = 1; fx.chao.onda(f.x, f.z, .2, 2.6, '#ffd43b', .8, { esp: .3 }); fx.chao.onda(f.x, f.z, .2, 1.9, '#ffffff', .6, { atraso: .08 }); fx.chao.onda(f.x, f.z, .2, 1.4, '#66e4ff', .7, { atraso: .18 }); fx.coluna.nova(f.x, f.z, '#ffd43b', .7, 4, 1); fx.part.estouro(f.x, .5, f.z, 46, ['#ffd43b', '#ffffff', c], { vel: 3.6, sobe: 1, vida: 1, tam: .16 }); C.treme(.1); texto('FUSÃO! +' + f.de.length, f.x, 1.5, f.z, '#ffd43b', 'gde', 1.7); }
  }
}
// altura do pulo: só quem está sobre uma casa com torre (ou seja, pulando a parede) sai do chão
let ocup = new Set();
// alcance de torre só aparece quando ela está escolhida ou com bicho por perto
const VOO = 2.05, temBicho = (x, z, r) => { for (const b of bichos.values()) if (Math.abs(b.x - x) <= r && Math.abs(b.z - z) <= r && Math.hypot(b.x - x, b.z - z) <= r) return true; return false; };
let nevoaEm = 0; function nevoeiro(ms) { if (ms - nevoaEm < 240) return; nevoaEm = ms; nevoa.pinta(S.towers.filter(d => d.type === 'ice' && !d.off && (d.id === sel || TAM.ef.arcos === 1 && temBicho(d.col - 10.5, d.row - 6.5, d.range / 40)))); }
function altura(x, z) { const c = Math.floor(x + 11), r = Math.floor(z + 7); let h = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (ocup.has((r + j) * 22 + c + i)) { const d = Math.max(Math.abs(c + i - 10.5 - x), Math.abs(r + j - 6.5 - z)); if (d < .85) h = Math.max(h, 1.25 * Math.sqrt(1 - (d / .85) ** 2)); } return h; }
function desenhaBichos(t, dt, gelado) {
  ocup = new Set([...S.towers.map(d => d.row * 22 + d.col), ...(S.desafio?.pedras || []).map(([c, r]) => r * 22 + c), ...(S.entulhos || []).map(e => e.r * 22 + e.c)]); const vivos = [...bichos.values()], dono = vivoDono = vivos.find(b => b.d.kind === 'chefe') || vivos.find(b => b.d.sub); donoBarra = null; const elos = [], multidao = bichos.size > 14; // com muita gente na tela, o enfeite de cada um some e fica o bicho
  for (const b of bichos.values()) {
    const d = b.d, k = Math.min(1.15, (t - b.t0) / Math.max(.05, passo * 1.12)), px = b.x, pz = b.z; b.x = b.ax + (b.bx - b.ax) * k; b.z = b.az + (b.bz - b.az) * k;
    const voo = b.voo ? jogado(b, t) : null;
    const vx = b.x - px, vz = b.z - pz, v = Math.hypot(vx, vz), soprado = d.soprado || b.soprado > t; if (v > .001 && !soprado) { const q = 1 - Math.exp(-dt * 7); b.dx += (vx / v - b.dx) * q; b.dz += (vz / v - b.dz) * q; const ex = b.bx - b.ax, ez = b.bz - b.az, alvo = Math.hypot(ex, ez) > .004 ? Math.atan2(ex, ez) : (b.dir ?? 0) + (b.falta || 0); b.falta = Math.atan2(Math.sin(alvo - (b.dir ?? alvo)), Math.cos(alvo - (b.dir ?? alvo))) * Math.exp(-dt * 5 - v * 2.5); b.dir = alvo - b.falta; } // vira de frente para onde anda, pelo trecho inteiro entre dois estados (de quadro a quadro tremia); a curva acompanha a distância, para não atrasar em 4x
    const necro = d.necro ? (d.louco ? 2 : 1) : 0, novo = d.especie, l = b.l = loteBicho(d.lote, d.bi, necro, d.bonus, novo, d.degrau), chefe = d.kind === 'chefe', m = l.marcas, nasce = Math.min(1, (t - b.nasceu) / (chefe ? .8 : .25)), esc = (d.degrau && !d.bonus ? (chefe ? 1.2 : 1.12) * (l.estica || 1) : (d.bonus ? 1.5 : chefe ? 1.2 : d.sub ? .74 : 1.12) * (d.filho && !novo ? .66 : 1) * (d.passo === 'veloz' ? .84 : d.passo === 'pesado' ? 1.24 : 1)) * nasce * TAM.bicho, cong = gelado > .3 || d.cubo;
    // passo contado pela distância andada: devagar no gelo, parado quando congelado; com o jogo pausado sobra um balanço leve
    const forma = l.forma, raioB = l.r * esc, dir = b.dir ?? RUMO; b.falta ??= 0;
    if (!cong) b.ciclo += Math.min(v * (RITMO_NOVO[novo] || RITMO[forma] || 11) * (d.passo === 'veloz' ? 1.25 : d.passo === 'pesado' ? .7 : 1), dt * 22) + dt * (chefe ? 3.5 : 2);
    b.andando += ((cong ? 0 : v > dt * .05 ? 1 : .5) - b.andando) * Math.min(1, dt * 6); b.dor *= Math.exp(-dt * 8);
    b.lento += ((d.lento ? 1 : 0) - b.lento) * Math.min(1, dt * 8); b.clarao *= Math.exp(-dt * 12);
    const p = jeitoDeAndar(forma, m, b.ciclo, b.andando, raioB); if (novo) andarNovo(novo, p, b.ciclo, b.andando, raioB); const dor = b.dor, corre = (m.has('rastro') || d.passo === 'veloz' ? 2 : 1) * b.andando; let bravo = 0;
    if (dor > .02) { p.sy *= 1 - .3 * dor; p.sx *= 1 + .24 * dor; p.sz *= 1 + .2 * dor; p.rz += Math.sin(t * 47 + b.fase) * .26 * dor; }
    if (chefe && !cong) { // o chefe respira e de vez em quando ruge
      const q = (t * .21 + b.fase) % 1, folego = 1 + .05 * Math.sin(t * 2.2 + b.fase); p.sx *= folego; p.sy *= folego; p.sz *= folego;
      if (q < .17) { bravo = Math.sin(q / .17 * PI); p.sx *= 1 + .13 * bravo; p.sy *= 1 + .2 * bravo; p.sz *= 1 + .13 * bravo; p.rz += Math.sin(t * 34) * .11 * bravo; p.rx -= .22 * bravo; if (!b.rugiu) { b.rugiu = 1; fx.chao.onda(b.x, b.z, .4, raioB * 3.4, l.cor, .7, { esp: .22 }); } } else b.rugiu = 0;
    }
    if (novo === 'mola') { // agacha na mira, estica no ar e cambaleia quando perde o escudo
      const alvo = d.fase === 'voo' ? Math.sin(Math.min(1, Math.max(0, 1 - (d.cai ? d.cai[2] : 0) / .6)) * PI) * 2.6 : d.fase === 'lancado' ? 2.2 : 0; b.alto = (b.alto || 0) + (alvo - (b.alto || 0)) * Math.min(1, dt * 14);
      if (d.fase === 'mira') { const q = Math.min(1, 1 - d.cai[2] / 1.3); p.y = 0; p.rx = 0; p.sy = 1 - .3 * q + .04 * Math.sin(t * 40) * q; p.sx = p.sz = 1 + .16 * q; }
      else if (noAlto(d)) { p.y = 0; p.sy = 1.12; p.sx = p.sz = .94; if (d.fase === 'lancado') p.ry += t * 16; }
      else if (d.fase === 'tonto') { p.y = 0; p.rz = Math.sin(t * 7) * .3; p.ry = Math.sin(t * 3) * .5; }
      if (d.cai) marcaDoPulo(d, t, b);
    }
    const gira3 = rolando(d); if (gira3) b.volta = (b.volta || 0) + v / raioB; else if (b.volta) b.volta = 0; // Tatu-bolão: o corpo gira conforme a distância rolada
    if (gira3) { p.y = p.rx = p.rz = p.ry = 0; p.sx = p.sz = 1; p.sy = .94; } else if (d.rumo && d.fase === 'mira') { p.y = 0; p.sy = .8 + .02 * Math.sin(t * 30); p.sx = p.sz = 1.1; for (const [c, larg] of [['#04121f', .3], ['#4dd8ff', .16]]) for (let i = 0; i < 3; i++) { const q = 1.45 + .62 * i + .14 * Math.sin(t * 9), [mx, mz] = d.rumo; for (const s of [-1, 1]) fx.mira.poe(b.x + mx * (q - .42) - mz * s * .5, .6, b.z + mz * (q - .42) + mx * s * .5, b.x + mx * q, .6, b.z + mz * q, c, larg, 1, 1); } }
    const g = gestos.pose(b, d, p, t, dt, raioB);
    const y = (voo ? voo.y : 0) + l.chao * esc * p.sy + .03 + p.y * (d.voa || necro || chefe ? .35 : 1) + (d.voa ? VOO + .1 * Math.sin(t * 3 + b.fase) : necro ? .25 + .1 * Math.sin(t * 2.4) : soprado ? .12 : novo === 'mola' ? b.alto + 2.5 * (1 - nasce) ** 2 : chefe ? 1.05 + .16 * Math.sin(t * 2.4) + 2.5 * (1 - nasce) ** 2 : altura(b.x, b.z));
    const yaw = dir + p.ry + (voo ? voo.giro : soprado ? t * 13 : 0), incx = p.rx + (gira3 ? b.volta : .1 * corre) + (voo ? voo.giro * .6 : 0), incz = p.rz - (gira3 ? 0 : Math.max(-1, Math.min(1, b.falta)) * .3 * corre) + (soprado ? .35 : 0), bx = b.x - b.dx * .1 * dor, bz = b.z - b.dz * .1 * dor;
    b.y = y; b.esc = esc; b.yaw = yaw;
    b.rabo += (Math.max(-1.2, Math.min(1.2, b.falta)) - b.rabo) * Math.min(1, dt * 5); // na curva a cauda atrasa um pouco; na reta fica para trás sozinha, porque o corpo já aponta para a frente
    monta(bx, y, bz, incx, yaw, incz, esc * p.sx, esc * p.sy, esc * p.sz);
    const lt = d.invis ? l.f : l.l; if (d.invis) lt.poe(m4, b.fase); else lt.poe(m4, b.fase, b.clarao, 0, b.lento * .95);
    lt.anda(b.ciclo, b.andando, cong ? 0 : Math.max((t * .8 + b.fase * 1.7) % 3.3 < .16 ? 1 : 0, Math.min(1, dor * 1.6), bravo * .6), b.rabo); lt.gesto(g[0], l.vira ? Math.max(g[1], bravo) : g[1], g[2], g[3]);
    const r = l.r * esc; cuboGelo(b, d, t, y, r);
    if (d.aereo) { desenhaAereo(b, d, y, r, t); continue; }
    if (d.voa && d.bonus) { paridade.dourado(b, y, r, t, asa, monta); continue; }
    if (d.voa) { // voador: asas batendo, sombra dourada no chão e o booster que ele carrega
      const bate = .2 + .95 * Math.sin(t * 17 + b.fase), q = r * 2.5; for (const s of [-1, 1]) asa.poe(monta(b.x + Math.cos(yaw) * s * r * .6, y + r * .3, b.z - Math.sin(yaw) * s * r * .6, 0, yaw + (s < 0 ? PI : 0), bate, q), b.fase);
      if (d.puxando) { const p = (t * 1.25 + b.fase) % 1; fx.topo.poe(b.x, .3, b.z, 1.6, '#ff5d8f', .4, 0, .05); fx.topo.poe(b.x, .3, b.z, 1.6 - 1.05 * p, '#ff5d8f', .2 + .7 * p, 0, .09); } // isca: o anel se fecha nele
      if (d.premio) fx.selo.poe('premio-' + d.premio, b.x, y + r + .55, b.z, .62); fx.barra.poe(b.x, y + r + .16, b.z, .8, .12, d.hp / d.maxhp, '#ffd43b'); fx.chao.poe(b.x, .06, b.z, .5, '#ffd43b', .8, 2); fx.risco.poe(b.x, .1, b.z, b.x, y - r, b.z, '#ffd43b', .05, .5, 1.2); continue;
    }
    if (d.passo === 'veloz') { fx.chao.poe(b.x, .05, b.z, r * 1.5, '#4fe3ff', .8, 0, .09); for (const s of [-.16, .16]) fx.risco.poe(b.x - b.dx * .8 - b.dz * s, y, b.z - b.dz * .8 + b.dx * s, b.x - b.dx * .2 - b.dz * s, y, b.z - b.dz * .2 + b.dx * s, '#9bf0ff', .06, .8, 1.3, 1); }
    else if (d.passo === 'pesado') { fx.chao.poe(b.x, .05, b.z, r * 1.42, '#ff9a3d', .9, 0, .16); fx.chao.poe(b.x, .05, b.z, r * 1.75, '#ff9a3d', .6, 0, .07); }
    if (d.sub) { fx.chao.poe(b.x, .05, b.z, r * 1.7 + .05 * Math.sin(t * 5), '#ffd43b', 1, 0, .13); fx.selo.poe('sub', b.x, y + r * 1.75 + .42, b.z, .42); }
    if (d.casca && !d.invis) (d.lote < 5 ? cascaC : casca).poe(monta(bx, y, bz, incx, yaw, incz, r * 1.02 * p.sx, r * 1.02 * p.sy, r * 1.02 * p.sz), 0, b.clarao);
    if (d.escudo > 0) { escudo.poe(monta(b.x, y + r * .1, b.z, 0, 0, 0, r * (2.05 + .05 * Math.sin(t * 5))), b.fase); fx.barra.poe(b.x, y + r * 2.75, b.z, 1.3, .15, d.escudo, '#4fe3ff'); }
    if (d.fase === 'tonto') for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; fx.topo.poe(b.x + Math.cos(a) * r * 1.1, y + r * 1.9, b.z + Math.sin(a) * r * 1.1, .13, '#ffe45c', 1, 1, 1, 2.4); }
    if (d.imune) escudo.poe(monta(b.x, y, b.z, 0, 0, 0, r * (1.62 + .05 * Math.sin(t * 5))), b.fase);
    const topo = y + r * (chefe ? 2.1 : 1.75) + .1, cheia = d.hp / d.maxhp;
    if (b === dono) donoBarra = [b.x, topo + .25, b.z, r]; else if (chefe || d.sub || cheia < .995) fx.barra.poe(b.x, topo, b.z, chefe ? 1.47 : d.sub ? .775 : multidao ? .48 : .66, chefe ? .21 : multidao && !d.sub ? .08 : .115, cheia, cheia > .5 ? '#3ddc5a' : cheia > .25 ? '#ffb01f' : '#ff3b3b');
    const marca = !multidao || chefe || d.sub;
    if (d.res && marca) { const [i, j] = gira(chefe ? .8 : .47, 0); fx.selo.poe('res-' + d.res, b.x + i, topo, b.z + j, .32); }
    if (chefe) { fx.chao.poe(b.x, .05, b.z, r * 2.1 + .06 * Math.sin(t * 4), '#ff3b3b', .8, 0, .12); fx.chao.poe(b.x, .045, b.z, r * 2.6, l.cor, .5, 1, 1.1); }
    if (soprado && !voo) ventania.poe(monta(b.x, y + r * .35, b.z, 0, -t * 15, 0, r * 2.5));
    if (d.lento) { const g = r * 1.15; if (!multidao) geada.poe(monta(b.x, .02, b.z, 0, b.fase, 0, g, g * .55, g), b.fase); if (!multidao) fx.chao.poe(b.x, .045, b.z, r * 1.8, '#7cc4ff', .4, 1, .9); if (!multidao && chance(3, dt)) fx.part.uma(b.x + (Math.random() - .5) * .4, y, b.z, 0, .3, 0, '#d8f0ff', { vida: .7, grav: -.6, tam: .09 }); }
    if (d.cristais) { const n = Math.min(multidao ? 1 : 8, d.cristais); for (let i = 0; i < n; i++) { const a = i * PI * 2 / n + t * .9 + b.fase, q = r * 1.28 + .1; losango.poe(monta(b.x + Math.cos(a) * q, y + r * .25 + .05 * Math.sin(t * 3 + i * 2), b.z + Math.sin(a) * q, 0, -a, 0, chefe ? .26 : multidao ? .13 : .17), i); } if (n > 2 && !multidao && chance(n * .5, dt)) fx.part.uma(b.x, y + r * .4, b.z, (Math.random() - .5) * 1.4, .8, (Math.random() - .5) * 1.4, '#bfe6ff', { vida: .4, grav: -3, tam: .1 }); }
    // o gelo não pega nestes: cachecol e floco riscado. O Purificador tem a argola branca e, quando limpa, um pulso até onde alcança
    if (d.antigelo && !d.purifica && !d.invis) { cachecol.poe(monta(b.x, y - r * .3, b.z, 0, Math.atan2(-b.dz, b.dx), 0, r * .98), b.fase); if (marca) fx.selo.poe('antigelo', ...(([i, j]) => [b.x + i, topo, b.z + j])(gira(-.46, 0)), .34); }
    if (d.semMagia && !d.invis && marca) { const [i, j] = gira(-.46, d.antigelo ? .36 : 0); fx.selo.poe('semmagia', b.x + i, topo, b.z + j, .36); fx.chao.poe(b.x, .05, b.z, r * 1.5, '#b197fc', .7, 0, .08); }
    if (d.purifica) {
      argola.poe(monta(b.x, y + r * 1.25 + .05 * Math.sin(t * 3), b.z, .12 * Math.sin(t * 2), t * 1.6, 0, r * .95), b.fase, d.limpando ? .5 : 0); fx.chao.poe(b.x, .05, b.z, r * 1.6, '#ffffff', .8, 0, .1); fx.selo.poe('antigelo', ...(([i, j]) => [b.x + i, topo + .2, b.z + j])(gira(-.5, 0)), .36);
      if (d.limpando) { fx.chao.poe(b.x, .055, b.z, 2.375, '#e7f5ff', .4, 0, .06); for (const i of [0, .5]) { const p = (t / .9 + i) % 1; fx.chao.poe(b.x, .06, b.z, .2 + 2.17 * p, '#ffffff', .45 * (1 - p), 0, .08); } if (chance(16, dt)) { const a = Math.random() * 6.28, q = Math.random() * 2.2; fx.part.uma(b.x + Math.cos(a) * q, .15, b.z + Math.sin(a) * q, 0, 1.2, 0, '#ffffff', { vida: .7, grav: 0, tam: .11 }); } }
    }
    if (d.preso) reforcos.preso(b, y, r, t);
    if (d.rachado && !d.maldito) paridade.rachado(b, y, r, t);
    if (d.maldito) paridade.aliado(b, y, r, t, topo, multidao);
    else if (d.sugado) fx.chao.poe(b.x, .05, b.z, r * 1.5, '#ff2f6d', .75, 0, .09);
    if (d.invis) continue;
    const e = chefe ? 2.4 : 1, rx = () => b.x + (Math.random() - .5) * r * 1.6;
    if (m.has('chama') && chance(9 * e, dt)) fx.part.uma(rx(), y + r * .7, b.z - r * .3, 0, 1, 0, Math.random() < .5 ? '#ff7a2b' : '#ffd43b', { vida: .5, grav: 1, tam: .17 * e ** .4 });
    if (m.has('gota') && chance(4 * e, dt)) fx.part.uma(rx(), y, b.z + r * .5, 0, 0, 0, l.cor, { vida: .8, grav: -4, tam: .13, brilho: 0 });
    if (m.has('rastro')) for (const s of [-.22, 0, .22]) fx.risco.poe(b.x - b.dx * .85 - b.dz * s, y, b.z - b.dz * .85 + b.dx * s, b.x - b.dx * .25 - b.dz * s, y, b.z - b.dz * .25 + b.dx * s, l.cor, .07, .7, 1.2, 1);
    if (m.has('raio') && chance(5 * e, dt)) { const a = Math.random() * 6.28; relampagos.push([b.x, y, b.z, b.x + Math.cos(a) * r * 2.2, .1, b.z + Math.sin(a) * r * 2.2, '#ffe45c', t + .1]); }
    if (m.has('cruz') && (t + b.fase) % 2 < dt) { fx.chao.onda(b.x, b.z, .2, 1.75, '#5dff8f', .8, { forca: 1.1 }); fx.part.estouro(b.x, y + r, b.z, 5, '#7dffa5', { vel: .5, sobe: .9, grav: .3, vida: .9 }); }
    if (m.has('elo')) elos.push([b.x, y, b.z, l.cor]);
  }
  for (let i = 0; i < elos.length; i++) for (let j = i + 1, n = 0; j < elos.length && n < 1; j++) if (Math.hypot(elos[i][0] - elos[j][0], elos[i][2] - elos[j][2]) < 1.5) { n++; fx.risco.poe(...elos[i].slice(0, 3), ...elos[j].slice(0, 3), elos[i][3], .07, .4 + .2 * Math.sin(t * 6 + i), 1); }
}
// cada um morre do seu jeito; o chefe treme e incha antes de estourar
function desenhaMortos(t) {
  if (!mortos.length) return; mortos = mortos.filter(c => t - c.t0 < c.dur);
  for (const c of mortos) {
    const k = (t - c.t0) / c.dur, ag = c.chefe && k < .5, q = jeitoDeMorrer(c.l.forma, c.chefe ? Math.max(0, (k - .5) / .5) : k, c.l.r * c.esc), e = c.esc * (c.chefe ? 1 + .45 * Math.min(1, k * 2) : 1), treme = ag ? Math.sin(t * 55) * .09 : 0;
    c.l.l.poe(monta(c.x + treme, c.y + q.y, c.z, q.rx, c.yaw + q.ry, q.rz + treme * 2, e * q.sx, e * q.sy, e * q.sz), c.fase, ag ? (Math.sin(t * 30) > 0 ? .5 : 0) : Math.max(0, .6 - k * 1.6));
    c.l.l.anda(c.ciclo + (t - c.t0) * 18, 1, 1, 0); c.l.l.gesto(0, 1, 0, .3);
    if (c.chefe && !ag && !c.boom) { c.boom = 1; C.treme(.3); fx.part.estouro(c.x, c.y, c.z, 45, [c.l.cor, '#ffffff', '#ffd43b'], { vel: 4, sobe: 1.2, vida: 1, tam: .2 }); fx.chao.onda(c.x, c.z, .3, 3.2, c.l.cor, .8, { esp: .35 }); }
  }
}
// muitos tiros ao mesmo tempo: menos luz e menos detalhe, para sobrar tela para os inimigos
// a escolha da pessoa multiplica tudo que é golpe de torre; pleno() devolve a força normal para bicho, marca de escolha e aviso
const dose = (r, p, d, c) => { const { luz, dose: q } = TAM.ef; fx.risco.k = r * luz; fx.part.k = p * luz; fx.part.dose = d * q; fx.chao.k = c * luz; fx.chao.luz = fx.topo.luz = luz; fx.chao.grande = fx.topo.grande = TAM.ef.arcos; };
const pleno = () => { fx.risco.k = fx.part.k = fx.part.dose = fx.chao.k = fx.chao.luz = fx.topo.luz = 1; fx.chao.grande = fx.topo.grande = TAM.ef.arcos; };
const GOLPES = new Set(['shot', 'mata', 'leque', 'zero', 'tornado', 'arremesso', 'dupla', 'brado', 'especial']);
// da horda 30 em diante, ou com o caminho cheio, o enfeite dá lugar a bicho e torre
let limpo = false;
function desenhaTiros(t) {
  raiosNoQuadro = 0; let voando = 0;
  const cheio = tiros.length > 35; if (limpo) dose(.55, .5, cheio ? .35 : .55, cheio ? .3 : .45); else if (cheio) dose(.6, .65, .55, .6); else dose(.88, .9, .95, .85);
  const DUR = { arrow: .14, gun: .07, ice: .16, cannon: .24, sniper: .3, push: .3, mage: .5 };
  tiros = tiros.filter(s => {
    corta(s.o); if (s.mae && escalaMae(s.o.d.id, t) < .5) return false;
    const k = (t - s.t0) / (s.mae ? .2 : s.kind === 'mage' && s.lvl === 7 ? Math.max(.5, s.o.d.rate / Math.max(1, S.speed) + .12) : DUR[s.kind]); if (k < 0) return true; const { o, lvl } = s, m = loteTorre(s.kind, lvl), c = COR[s.kind];
    if (!s.saiu) {
      s.saiu = 1; o.tiro = t; o.alvo = Math.atan2(-(s.z - o.z), s.x - o.x); const cx = Math.cos(o.alvo), cz = -Math.sin(o.alvo); const [frente, ay] = boca(m); Object.assign(s, { ax: o.x + cx * frente, ay, az: o.z + cz * frente });
      if (s.mae) ; else if (s.kind === 'cannon') { fx.part.estouro(s.ax, s.ay, s.az, 6, lvl === 6 ? '#7ff0ff' : lvl === 7 ? '#ffe066' : '#ffb03b', { vel: lvl === 7 ? 2.4 : 1.4, vida: TAM.ef.dose === 1 ? .22 : .12, tam: (lvl === 7 ? .42 : .24) * TAM.ef.luz }); fx.part.estouro(s.ax, s.ay, s.az, 3, '#776f69', { brilho: 0, vel: .7, grav: .8, vida: .7, tam: .3, alfa: .35 }); }
      else if (s.kind !== 'ice' && s.kind !== 'push' && s.kind !== 'mage') fx.part.uma(s.ax, s.ay, s.az, cx, 0, cz, s.kind === 'gun' ? '#ffd76b' : c, { vida: TAM.ef.dose === 1 ? .1 : .06, tam: (s.kind === 'sniper' ? .6 : .3) * TAM.ef.luz, grav: 0 });
    }
    if (!s.mae && ++voando > TAM.ef.tiros) return false; // tiro demais: a torre mira e dá o coice, mas o risco não aparece
    if (s.mae) { // feixe dourado que sai do alto da coroa
      const a = Math.max(0, 1 - k), alto = (m.altura + 1.1) * MINI; fx.risco.poe(o.x, alto, o.z, s.x, s.h, s.z, '#ffb800', .3 * (.5 + a * .5), a, 1.1); fx.risco.poe(o.x, alto, o.z, s.x, s.h, s.z, '#ffe98a', .1, a, 2.6);
      if (k < 1) return true; fx.part.estouro(s.x, s.h, s.z, 6, ['#ffd43b', '#ffffff'], { vel: 2, vida: .3, tam: .13 }); return false;
    }
    if (s.kind === 'mage' && lvl === 7) return raioTremido(s, k, t);
    if (s.kind === 'mage') { // fio de vida puxado do bicho para o cajado: ondula, segue o alvo e traz as gotas de volta
      const b = bichos.get(s.alvo); if (b) { s.x = b.x; s.z = b.z; } const dx = s.x - s.ax, dz = s.z - s.az, l = Math.hypot(dx, dz) || 1, n = cheio ? 6 : 12, al = Math.max(0, Math.min(1, (1 - k) * 4)), em = p => { const w = Math.sin(p * PI) * Math.sin(p * 9 + k * 7 + s.o.fase) * (.1 + lvl * .013); return [s.ax + dx * p - dz / l * w, s.ay + (s.h - s.ay) * p + Math.sin(p * PI) * .18, s.az + dz * p + dx / l * w]; };
      let a = em(0); for (let i = 1; i <= n; i++) { const v = em(i / n); fx.risco.poe(...a, ...v, '#ff2f6d', (.09 + lvl * .012) * (limpo ? .45 : 1), al * (limpo ? .6 : .85), 1.7); if (!cheio && !limpo) fx.risco.poe(...a, ...v, '#ffd0dc', .03, al * .8, 1.6); a = v; }
      for (let i = 0; i < (cheio ? 1 : 3); i++) { const p = 1 - (k * 1.4 + i / 3) % 1, v = em(p), u = em(Math.min(1, p + .1)); fx.risco.poe(...u, ...v, i % 2 ? '#8dffb0' : '#ffb3c8', (.17 + lvl * .012) * (limpo ? .55 : 1), al, 2, 1); }
      return k < 1;
    }
    const q = Math.min(1, k), x = s.ax + (s.x - s.ax) * q, z = s.az + (s.z - s.az) * q; let y = s.ay + (s.h - s.ay) * q; const yaw = Math.atan2(-(s.z - s.az), s.x - s.ax);
    if (s.kind === 'sniper') { const cor = ['#d9c7ff', '#d9c7ff', '#c4a2ff', '#66e4ff', '#ff5a5a', '#8ef4ff', '#e08bff', '#c77dff'][lvl], a = 1 - q; if (lvl === 7 && !limpo) fx.risco.poe(s.ax, s.ay, s.az, s.x, s.h, s.z, '#7048e8', .26 * a, a * .5, 1.2); fx.risco.poe(s.ax, s.ay, s.az, s.x, s.h, s.z, cor, (.09 + lvl * .02) * (.4 + a * .6) * (limpo ? .45 : 1), a * (limpo ? .7 : 1), 1.6 + lvl * .12); if (lvl >= 5 && !cheio && !limpo) fx.risco.raio(s.ax, s.ay, s.az, s.x, s.h, s.z, cor, .06, a, .3, 6); }
    else if (s.kind === 'cannon' && lvl === 7) { y += Math.sin(q * PI) * .8; solL.poe(monta(x, y, z, 0, t * 9, 0, .1 + .14 * TAM.ef.luz), 0); for (let j = 0; j < 4; j++) { const g = t * 12 + j * PI / 2; fx.risco.poe(x + Math.cos(g) * .18, y + Math.sin(g) * .18, z + Math.sin(g) * .1, x + Math.cos(g) * .3, y + Math.sin(g) * .3, z + Math.sin(g) * .17, '#ff922b', .07, .7, 1.3); } fx.risco.poe(x - (s.x - s.ax) * .26, y - .08, z - (s.z - s.az) * .26, x, y, z, '#ff7a1a', .22, .6, 1.3, 1); fx.part.uma(x, y, z, 0, 0, 0, '#ffb703', { vida: .12, tam: .26, grav: 0 }); }
    else if (s.kind === 'cannon') { y += Math.sin(q * PI) * .7; if (lvl === 6) { fx.part.uma(x, y, z, 0, 0, 0, '#7ff0ff', { vida: .25, tam: .42, grav: 0 }); } bala.poe(monta(x, y, z, 0, 0, 0, .085 + lvl * .01)); fx.risco.poe(x - (s.x - s.ax) * .14, y - .04, z - (s.z - s.az) * .14, x, y, z, lvl === 6 ? '#66e4ff' : '#ff9d2e', .16, .8, 1.6, 1); }
    else if (s.kind === 'push') { // ondas de ar em arco, abrindo no caminho até o bicho
      const cor = ['#ffdeeb', '#fcc2d7', '#faa2c1', '#f783ac', '#ff78a8', '#ff5f98', '#ffffff', '#e9eef7'][lvl], ux = Math.cos(yaw), uz = -Math.sin(yaw), dist = Math.hypot(s.x - s.ax, s.z - s.az) + .3;
      for (let i = 0; i < (cheio ? 1 : 2 + Math.floor(Math.min(lvl, 3) / 2)); i++) { const p = q * 1.5 - i * .17; if (p < 0 || p > 1) continue; const r = .2 + lvl * .05 + p * .3, cx = s.ax + ux * (p * dist - r * .6), cz = s.az + uz * (p * dist - r * .6); let a = null; for (let j = -3; j <= 3; j++) { const g = j * .32, b = [cx + (ux * Math.cos(g) - uz * Math.sin(g)) * r, y, cz + (uz * Math.cos(g) + ux * Math.sin(g)) * r]; if (a) fx.risco.poe(...a, ...b, cor, .09 + lvl * .012, 1 - p * .7, 1.5); a = b; } }
    }
    else if (s.kind === 'ice') { caco.poe(monta(x, y, z, 0, yaw, 0, 1 + lvl * .1)); fx.risco.poe(x - Math.cos(yaw) * .5, y, z + Math.sin(yaw) * .5, x, y, z, '#9bdcff', .13, .8, 1.5, 1); }
    else if (s.kind === 'arrow') { if (lvl >= 5) fx.risco.poe(x - Math.cos(yaw) * .8, y, z + Math.sin(yaw) * .8, x, y, z, lvl === 6 ? '#ff6b35' : lvl === 7 ? '#8fd0ff' : '#ffd43b', .22, 1, 2.4, 1); else fx.risco.poe(x - Math.cos(yaw) * .5, y, z + Math.sin(yaw) * .5, x, y, z, '#8dffab', .08, .6, 1.3, 1); dardo.poe(monta(x, y, z, 0, yaw, 0, 1.1 + lvl * .06)); }
    else { const cor = lvl === 6 ? '#8eeaff' : lvl >= 4 ? '#ff7b5a' : '#ffe08a'; fx.risco.poe(x - Math.cos(yaw) * .6, y, z + Math.sin(yaw) * .6, x, y, z, cor, .075 + lvl * .008, 1, 2.2, 1); }
    if (k < 1) return true;
    // impacto
    if (s.voa) fx.part.estouro(s.x, s.h, s.z, 5, ['#ffffff', c], { vel: 1.8, vida: .3, tam: .13 });
    else if (s.kind === 'cannon' && lvl === 7) { ondaFina(s.x, s.z, s.aoe, '#ffd43b', 'tiro'); fx.part.estouro(s.x, .3, s.z, 8, ['#ff7a1a', '#ffd43b', '#ffffff'], { vel: 2 + s.aoe, sobe: 1.2, vida: .55, tam: .24 }); }
    else if (s.kind === 'cannon') { const p = lvl === 6; ondaFina(s.x, s.z, s.aoe, p ? '#5fe6ff' : '#ff9d2e', 'tiro'); if (limpo) fx.part.estouro(s.x, .3, s.z, 5, p ? ['#8ef4ff', '#ffffff'] : ['#ff7a1a', '#ffd43b'], { vel: 1.6 + s.aoe, vida: .3, tam: .14 }); else { fx.part.estouro(s.x, .3, s.z, 12, p ? ['#8ef4ff', '#ffffff'] : ['#ff7a1a', '#ffd43b', '#ffffff'], { vel: 1.6 + s.aoe, vida: .45, tam: .2 }); fx.part.estouro(s.x, .25, s.z, 4, '#6b625c', { brilho: 0, vel: .8, grav: .9, vida: .9, tam: .42, alfa: .4 }); } }
    else if (s.kind === 'ice') { ondaFina(s.x, s.z, s.aoe, '#8fd4ff', 'tiro'); fx.part.estouro(s.x, .3, s.z, 7, ['#d8f0ff', '#7cc4ff'], { vel: 1.4, vida: .5, tam: .11 }); }
    else if (s.kind === 'push') { const r = Math.max(s.aoe, .55), cor = lvl === 7 ? '#e9eef7' : lvl >= 5 ? '#ff78a8' : '#ffc2d8'; ondaFina(s.x, s.z, r, cor, 'tiro'); if (lvl >= 3 && lvl < 7 && !cheio) redemoinhos.push({ o, x: s.x, z: s.z, r, lvl, t0: t }); fx.part.estouro(s.x, .3, s.z, 4 + lvl, ['#ffffff', cor], { vel: 1.5, vida: .45, tam: .11, grav: 0 }); }
    else if (s.kind === 'sniper') fx.part.estouro(s.x, .4, s.z, 8, ['#ffffff', c], { vel: 2.2, vida: .3, tam: .13 });
    else fx.part.estouro(s.x, .4, s.z, s.kind === 'gun' ? 1 : 3, s.kind === 'gun' ? '#ffe08a' : lvl >= 5 ? '#ffb03b' : '#b6ffc8', { vel: 1.6, vida: .22, tam: .1 });
    return false;
  });
  // do quarto estágio em diante o vento deixa um redemoinho onde bate
  redemoinhos = redemoinhos.filter(w => t - w.t0 < .5).slice(-12); for (const w of redemoinhos) { corta(w.o); const k = (t - w.t0) / .5; for (let b = 0; b < (w.lvl >= 5 ? 3 : 2); b++) { let a = null; for (let i = 0; i <= 8; i++) { const g = b * PI + i * .5 + k * 11, r = w.r * (.15 + i / 9), p = [w.x + Math.cos(g) * r, .08 + i * .06 * (w.lvl - 2), w.z + Math.sin(g) * r]; if (a) fx.risco.poe(...a, ...p, b === 2 ? '#8eeaff' : '#ffb3cf', .09, 1 - k, 1.4); a = p; } } }
  corta(); dose(1, 1, 1, 1);
}
// quem cospe pela cornucópia (modelo com `cospe`) solta da boca dela, e não do meio do corpo
function bocaDe(x, z) { for (const b of bichos.values()) if (b.l?.cospe && Math.hypot(b.x - x, b.z - z) < 1.5) { const [a, y, c] = b.l.cospe.map(v => v * b.esc), s = Math.sin(b.yaw), q = Math.cos(b.yaw); return { x: b.x + a * q + c * s, y: b.y + y, z: b.z - a * s + c * q }; } return null; }
let redemoinhos = [], estilhas = [], cuspes = [], pragas = [];
function desenhaExtras(t, dt) {
  // maldição: a praga roxa sai do mago em arco e cai no bicho da frente
  pragas = pragas.filter(e => t - e.t0 < .4); for (const e of pragas) { corta(e.o); const em = q => [e.x + (e.x2 - e.x) * q, 1.1 - .7 * q + Math.sin(q * PI) * .9, e.z + (e.z2 - e.z) * q], k = Math.min(1, (t - e.t0) / .3); if (k < 1) { fx.risco.poe(...em(Math.max(0, k - .25)), ...em(k), '#c05bff', .3, 1, 2, 1); fx.topo.poe(...em(k), .26, '#e599f7', 1, 1, 1.2); } else if (!e.boom) { e.boom = 1; fx.chao.onda(e.x2, e.z2, .1, 1.1, '#c05bff', .6, { esp: .2 }); fx.part.estouro(e.x2, .5, e.z2, 18, ['#c05bff', '#ffffff'], { vel: 2, vida: .6 }); texto('AMALDIÇOADO!', e.x2, 1.3, e.z2, '#f0b3ff', '', 1.5); } }
  // canhão: estilhaços em brasa saem da explosão até cada bicho atingido
  estilhas = estilhas.filter(e => t - e.t0 < .34).slice(-Math.ceil(TAM.ef.tiros / 4)); for (const e of estilhas) { corta(e.o); const k = (t - e.t0) / .34; if (k < 0) continue; for (const [a, b] of e.ate) { const p = Math.max(0, k - .3), en = q => [e.x + (a - e.x) * q, .35 + Math.sin(q * PI) * .45, e.z + (b - e.z) * q]; fx.risco.poe(...en(p), ...en(k), '#ffc21f', limpo ? .07 : .15, limpo ? .7 : 1, 2.2, 1); bala.poe(monta(...en(k), t * 20, 0, 0, .05)); } if (!e.boom) { e.boom = 1; fx.part.estouro(e.x, .35, e.z, 8, ['#ff922b', '#ffd43b'], { vel: 4, vida: .35, tam: .12 }); } }
  // bola de plasma no chão: esquenta e se espalha por 2,5 s
  const passou = Math.min(.15, t - lidoEm) * S.speed; for (const [px, py, i, , de] of S.plasmas || []) { corta(torres.get(de)); const k = Math.min(1, (i + passou) / 2.5), x = X(px), z = Z(py), a = 1 - k * k; fx.chao.poe(x, .07, z, .4 + k * .6, '#b04dff', .32 * a, 1, 1); fx.chao.poe(x, .08, z, .3 + 1.57 * k, '#a06bff', .22 * a, 0, .06); if (chance(1, dt)) fx.part.uma(x + (Math.random() - .5) * k, .15, z + (Math.random() - .5) * k, 0, 1.1, 0, '#e0a3ff', { vida: .6, grav: 0, tam: .12 }); }
  corta();
  // o que o Ressuscitador cospe vem rodando pelo ar até o ponto fraco do labirinto
  cuspes = cuspes.filter(e => t - e.t0 < 1.4); for (const e of cuspes) {
    const k = (t - e.t0) / .9; if (k < 1) { const l = loteBicho(e.lote, e.bi, 0, 0, e.novo, e.degrau), x = e.x + (e.x2 - e.x) * k, z = e.z + (e.z2 - e.z) * k, y = (e.y0 ?? .8) * (1 - k) + .8 * k + Math.sin(k * PI) * (e.y0 ? 1.4 : 2.6), sai = e.y0 ? Math.min(1, .45 + k * 1.4) : 1; l.l.poe(monta(x, y, z, 0, t * 9, t * 7, (e.degrau ? 1.12 : e.bi === 2 ? .7 : .9) * sai)); l.l.anda(t * 14, 1, 0, 0); l.l.gesto(0, 1); if (chance(40, dt)) fx.part.uma(x, y, z, 0, 0, 0, '#7dffcf', { vida: .5, grav: 0, tam: .2 }); fx.chao.poe(e.x2, .06, e.z2, .35 + .7 * (1 - k), '#7dffcf', 1, 0, .12); }
    else if (!e.boom) { e.boom = 1; fx.chao.onda(e.x2, e.z2, .2, 1.2, '#7dffcf', .5); fx.part.estouro(e.x2, .3, e.z2, 14, ['#7dffcf', '#ffffff'], { vel: 2 }); }
  }
}

let antes = 0, quadros = 0, marcoFps = 0, fps = 0, lentos = 0; const teto = +par.get('fps') || 60;
function quadro(ms) {
  requestAnimationFrame(quadro); if (ms - antes < 1000 / teto - 2) return; const dt = Math.min(.1, (ms - antes) / 1000); antes = ms; if (!S) return; if (FUNDO.cobre) return void (marcoFps = ms, quadros = 0); desenha(dt); quadros++; if (ms - marcoFps > 1000) { fps = quadros * 1000 / (ms - marcoFps); quadros = 0; marcoFps = ms; medeFps(); }
}
function desenha(dt) {
  uni.uT.value += dt; const t = agora(); limpo = S.wave >= 30 || bichos.size > 14; const cheia = bichos.size > 14, ef = TAM.ef, borda = !cheia || ef.borda; C.ritmo.sombra = limpo ? ef.sombra : 1; C.ritmo.brilho = ef.brilho;
  const bo = id => (S.boosters.find(b => b.id === id) || {}).ativo > 0 ? 1 : 0; fria += (bo('gelo') - fria) * Math.min(1, dt * 5); quente += (bo('turbo') - quente) * Math.min(1, dt * 5); uni.uGelo.value = fria; uni.uTurbo.value = quente;
  for (const l of Object.values(lotesT)) { l.b.zera(); l.c.zera(); } for (const l of Object.values(lotesB)) { l.l.zera(); l.f.zera(); } for (const l of soltos) l.zera(); for (const k of ['risco', 'mira', 'chao', 'topo', 'barra', 'selo']) fx[k].zera();
  for (const [c, r] of S.mapa?.velhas || []) { const [x, z] = casaXZ(c, r); muralha.poe(monta(x, 0, z, 0, (c * 5 + r * 3) % 4 * Math.PI / 2, 0, 1)); }
  for (const e of S.entulhos || []) { const [x, z] = casaXZ(e.c, e.r); entulhoL.poe(monta(x, 0, z, 0, (e.c * 5 + e.r * 3) % 4 * PI / 2, 0, 1)); fx.chao.poe(x, .07, z, .5, COR[e.tipo] || '#ffffff', refaz && refaz.c === e.c && refaz.r === e.r && t < refaz.ate ? 1 : .55, 0, .1); if (S.money >= e.preco) fx.topo.poe(x, .72, z, .13 + .02 * Math.sin(t * 5), '#7dffa5', .95, 1, 1.2); }
  for (const [c, r] of S.desafio?.pedras || []) { const [x, z] = casaXZ(c, r); pedras.poe(monta(x, 0, z, 0, (c * 7 + r * 13) % 6, 0, 1)); }
  pleno(); desenhaEscolha(t); C.anda(dt); dose(1, 1, 1, 1); antesDasTorres(t, dt); pleno(); desenhaTorres(t, dt, quente); desenhaMae(t, dt); desenhaBichos(t, dt, fria); desenhaMortos(t); gestos.desenha(t); poeChefe(); desenhaTiros(t); desenhaExtras(t, dt); desenhaOitavo(t, dt); dtq = dt; paridade.quadro(t); paridade.limpa(); pleno(); reforcos.quadro(t, dt);
  relampagos = relampagos.filter(r => r[7] > t).slice(-60); for (const r of relampagos) fx.risco.raio(...r.slice(0, 7), .1, .6, .2, 4);
  pulos = pulos.filter(p => t - p.t0 < 2.4); for (const p of pulos) { let a = null; for (let i = 0; i <= 14; i++) { const k = i / 14, b = [p.x1 + (p.x2 - p.x1) * k, .4 + Math.sin(k * PI) * 1.2, p.z1 + (p.z2 - p.z1) * k]; if (a && i % 2) fx.risco.poe(...a, ...b, '#ffd43b', .14, Math.min(1, (2.4 - (t - p.t0)) * 1.2), 1.8); a = b; } }
  for (const [x, z] of C.tochas) { fx.chao.poe(x, .47, z, .95 + .08 * Math.sin(t * 9 + x), C.chama[1], .42, 1, 1.2, .8); if (chance(3, dt)) fx.part.uma(x + (Math.random() - .5) * .12, 1.1, z, (Math.random() - .5) * .2, .8, 0, C.chama[1], { vida: .7, grav: .2, tam: .09 }); }
  if (fria > .3 && chance(70, dt)) fx.part.uma((Math.random() - .5) * 22, 4, (Math.random() - .5) * 15, .5, -1.4, .3, '#e8f7ff', { vida: 2.4, grav: -.5, tam: .13, freio: .3 });
  fx.chao.vive(t); fx.topo.vive(t); fx.coluna.anda(t);
  for (const l of Object.values(lotesT)) { l.b.envia(); l.c.envia(); } for (const l of Object.values(lotesB)) { l.l.envia(); l.f.envia(); l.l.m.castShadow = borda; for (const [i, e] of l.copias.entries()) { e.count = l.l.m.count; e.visible = l.l.m.visible && (i > 0 || borda); } } for (const l of soltos) l.envia(); for (const k of ['part', 'risco', 'mira', 'chao', 'topo', 'barra', 'selo']) fx[k].envia();
  C.render(dt, olhaPerto(dt)); if (!raiz.classList.contains('deperto') || estatua.vivo) estatua.anda(dt, performance.now());
}
// se a máquina não acompanha (menos de 24 quadros por 6 segundos), desce um degrau de qualidade sozinha
function medeFps() { if (par.has('medir')) { const i = C.renderer.info.render; el('fps').style.display = 'block'; el('fps').textContent = `${fps.toFixed(0)} fps · ${i.calls} desenhos · ${(i.triangles / 1000).toFixed(0)} mil triângulos`; } if (document.hidden || par.has('q') || !document.hasFocus() && fps < 5) { lentos = 0; return; } lentos = fps < 24 ? lentos + 1 : 0; if (lentos >= 6) { lentos = 0; const o = Object.keys(QUALIDADES), i = o.indexOf(qual); if (i < o.length - 1) mudaQ(o[i + 1]); } }

// ---------- quadro de perto: com a horda andando, o lugar da carta vira uma câmera em cima de quem está na frente ----------
const lente = { ok: false, cx: 0, cz: 0, x: 1294, y: 6, w: 300, h: 376, forca, some: [fx.selo.m, ventania.m, nevoa.m] }; let pertoKey = '', pertoEm = 0;
function olhaPerto(dt) {
  let f = null; const pode = !V && !movel && fixo() && S.phase === 'running' && !S.over && !mae && painel.vitrine; if (pode) for (const b of bichos.values()) if (!b.d.invis && !b.d.voa && (!f || b.d.resto_px < f.d.resto_px)) f = b;
  // entre um bicho e outro o quadro espera um pouco, para não ficar trocando com a carta
  if (f) pertoEm = performance.now(); const fica = !f && pode && lente.ok && performance.now() - pertoEm < 2500; raiz.classList.toggle('deperto', !!f || fica); if (fica) return lente; if (!f) { lente.ok = false; return null; }
  let x = 0, z = 0, n = 0; for (const b of bichos.values()) if (!b.d.voa && !b.d.invis && Math.hypot(b.x - f.x, b.z - f.z) < 2) { x += b.x; z += b.z; n++; } x = Math.max(-9.6, Math.min(9.6, x / n)); z = Math.max(-5, Math.min(5, z / n));
  if (!lente.ok || Math.hypot(x - lente.cx, z - lente.cz) > 4) { lente.cx = x; lente.cz = z; lente.ok = true; } else { const q = 1 - Math.exp(-dt * 5); lente.cx += (x - lente.cx) * q; lente.cz += (z - lente.cz) * q; }
  const vida = Math.round(100 * S.zombies.reduce((v, d) => v + d.hp, 0) / Math.max(1, S.zombies.reduce((v, d) => v + d.maxhp, 0))), andou = Math.round(100 * Math.max(0, Math.min(1, 1 - f.d.resto_px / Math.max(1, S.path_steps * 40)))), vivos = S.zombies.length + S.queue_restante, k = [f.d.nome, f.d.kind, vida, andou, vivos].join();
  if (k !== pertoKey) { pertoKey = k; el('p-vivos').textContent = vivos + ' vivos'; el('p-nome').textContent = (f.d.kind === 'chefe' ? '👑 ' : '') + bicho(f.d.nome); el('p-vida').textContent = 'vida total ' + vida + '%'; el('p-anda').textContent = andou + '% do caminho'; el('p-barra').style.width = andou + '%'; el('p-barra').style.background = andou > 80 ? '#ff6b6b' : ''; }
  return lente;
}
// ---------- robô pensador: no centro do tabuleiro, quando é a vez do Claude e nada muda por um tempo ----------
const PENSA = 900;
let roboChave = '', roboDesde = 0, roboOn = null;
document.head.insertAdjacentHTML('beforeend', '<style>@keyframes trabalha{from{transform:translateX(-100%)}to{transform:translateX(100%)}}#robo.canto{transform:translate(-50%,-100%) scale(.6);transform-origin:50% 100%}</style>');
function mostraRobo() {
  // o bonequinho fica do começo ao fim do cálculo: no meio enquanto pensa, depois embaixo, sem tapar o que ele está montando
  const on = !!(S.pensa && !S.humano && !S.over && S.phase === 'idle' && S.speed > 0), q = el('robo'), r = C.regiao, pensar = Math.round((S.pensa || 0) / Math.max(1, S.speed || 1));
  if (on !== roboOn) { roboOn = on; q.classList.toggle('on', on); if (on) { roboDesde = performance.now(); q.innerHTML = '<div>' + POSES[Math.floor(Math.random() * POSES.length)] + '</div><b>pensando</b><i class="tempo"><u style="animation:enche-tempo ' + pensar + 'ms linear both,trabalha 1.1s ease-in-out ' + pensar + 'ms infinite"></u></i>'; } }
  if (on && r) { const canto = performance.now() - roboDesde > pensar + 250; q.classList.toggle('canto', canto); q.style.left = r.x + r.w / 2 + 'px'; q.style.top = r.y + (canto ? r.h - 4 : r.h / 2) + 'px'; }
}

// ---------- painéis ----------
// a câmera se afasta o quanto o modelo pedir: arma comprida ou torre alta não encosta na borda do retrato (abertura de 24 graus, a mesma da câmera dos retratos)
const cabeNoRetrato = (partes, alto, elev, dist, folga) => { const v = new T.Vector3(), a = elev * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), k = Math.tan(12 * Math.PI / 180) * folga; for (const [g, mt] of partes) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mt); v.y -= alto; dist = Math.max(dist, Math.max(Math.abs(v.x), Math.abs(v.y * c - v.z * s)) / k + v.y * s + v.z * c); } } return dist; };
const foto = (tipo, lvl = 0, N = 128) => { const m = modeloTorre(tipo, lvl); m.cabeca.computeBoundingBox(); const alt = m.altura + m.cabeca.boundingBox.max.y; const partes = [[m.base, new T.Matrix4().makeRotationY(-.5)], [m.cabeca, new T.Matrix4().makeRotationY(tipo === 'mage' ? -.95 : .15).setPosition(0, m.altura, 0)]]; return C.retrato(partes, N, { alto: alt * .4, dist: cabeNoRetrato(partes, alt * .4, 36, 2.7 + alt * 1.15, lvl === 7 ? .86 : .96), elev: 36 }); };
const copia = c => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); if (c.copias) c.copias.push(n); return n; }; // copias: retrato que ainda não saiu pinta estas quando sair
const fotosT = {}, fotoT = (t, l, N = 192) => copia(fotosT[t + l + N] || (fotosT[t + l + N] = foto(t, l, N)));
const geoCasca = modeloCasca(), geoCascaC = cascaClareira(); const fotoB = (lote, bi, novo) => copia(fotosB[novo || lote * 3 + bi] || (fotosB[novo || lote * 3 + bi] = tiraB(lote, bi, novo))), fotosB = {}, tiraB = (lote, bi, novo) => { const m = novo ? MODELO_NOVO[novo]() : modeloBicho(lote, bi), k = (m.vira ? .36 : .46) / m.r; const p = [[m.geo, new T.Matrix4().makeRotationY(m.vira ? .95 : .15).scale(new T.Vector3(k, k, k))], ...(m.marcas.has('casca') ? [[lote < 5 ? geoCascaC : geoCasca, new T.Matrix4().makeScale(.47, .47, .47)]] : [])]; return C.retrato(p, 144, { alto: .08, dist: cabeNoRetrato(p, .08, 32, 4, .96), elev: 32 }); };
let fimKey = '';
const estatua = criaEstatua({ leve: C.Q.nome === 'Baixa' || C.Q.nome === 'Leve' });
const painel = criaPainel({ el, act, C, COR, BORDA, fotoT, fotoB, estatua, modeloBicho: (l, i, e) => /^d\d/.test(e) ? MODELO_NOVO[e]() : modeloBicho(l, i), num, curto: num, emPe: () => V, caixinha, fixo, podeMexer, joga, aviso, pega: () => S, sel: () => sel, seleciona: id => { sel = id; }, trocar: id => { troca = id; sel = null; }, escolhe: k => { pick = k; } });
const poe = (id, h) => { const q = el(id); if (q.dado !== h) q.innerHTML = q.dado = h; };
const VELS = [1, 2, 4, 10]; let faseAnt = '', velAntes = 1;
const pausa = () => act({ type: 'speed', value: S.speed === 0 ? velAntes : 0 });
let abriu = false;
function hud() {
  // ao carregar o jogo o automático vem desligado (pedido do Ton); a janela de transmissão fica como está
  if (!abriu) { abriu = true; if (!par.has('live') && !par.has('vertical')) { if (!S.humano) act({ type: 'mao', on: true }); if (S.auto) act({ type: 'auto', on: false }); } }
  if (caixinha() && S.phase === 'running' && faseAnt === 'idle') sel = S.humano ? null : sel; faseAnt = S.phase;
  raiz.classList.toggle('jogando', !!S.humano); el('b-mao').className = S.humano ? '' : 'on'; el('quem').textContent = S.humano ? 'você joga' : S.estrutura ? 'Claude jogando · seu labirinto' : 'Claude jogando';
  if (S.speed > 0) velAntes = S.speed; el('vel-txt').textContent = velAntes + 'x'; el('b-vel').className = S.speed > 1 ? 'on' : '';
  const parado = S.speed === 0, bp = el('b-pausa'); bp.classList.toggle('on', parado); bp.querySelector('small').textContent = parado ? 'parado' : 'pausa';
  TELAGUIA.placar(S);
  el('s-path').textContent = 'caminho: ' + S.path_steps + ' passos' + (S.phase === 'running' ? ' · faltam ' + (S.queue_restante + S.zombies.length) + ' micróbios' : '');
  const bs = el('b-start'); bs.disabled = !!S.over; bs.classList.toggle('correndo', S.phase === 'running' && !S.auto); bs.classList.toggle('seguido', !!S.auto); const segue = S.auto || S.phase === 'running', cara = [segue ? '🔁' : '▶', S.auto ? 'parar' : segue ? 'sem parar' : '']; if (bs.firstChild.textContent !== cara[0]) bs.firstChild.textContent = cara[0]; if (bs.lastChild.textContent !== cara[1]) bs.lastChild.textContent = cara[1]; el('b-auto').className = S.auto ? 'on' : '';
  // o botão do automático fica pulsando enquanto ele calcula: mostra que está trabalhando e que é ali que se desliga
  if (S.pensa && !S.humano && !S.over && S.phase === 'idle' && S.speed > 0) el('b-mao').dataset.calculando = 1; else delete el('b-mao').dataset.calculando;
  el('corre').hidden = !S.acelerado; painel.pinta(pick, usa); pintaTroca(); mostraRobo();
  const ch = S.zombies.find(z => z.kind === 'chefe') || S.zombies.find(z => z.sub); el('chefe').classList.toggle('on', !!ch && !S.over); if (ch) { el('chefe').style.setProperty('--k', ch.kind === 'chefe' ? .7 : .5); el('chefe').firstChild.textContent = `${ch.kind === 'chefe' ? '👑' : '⭐'} ${ch.nome}  ·  ${num(ch.hp)}`; el('chefe').querySelector('i').style.width = 100 * ch.hp / ch.maxhp + '%'; poeChefe(); }
  for (const l of S.log) if (l.n > seenLog) {
    seenLog = l.n; const m = l.msg, d = document.createElement('div'); d.className = m.startsWith('BLOQUEADO') ? 'erro' : l.who; d.textContent = bicho(`[${l.t}s] ${l.who}: ${m}`); el('log').appendChild(d); if (el('log').children.length > 120) el('log').firstChild.remove(); el('log').scrollTop = 1e9; if (primeiro) continue; painel.acao(m);
    som(m.startsWith('BLOQUEADO') ? 'bloqueado' : m.startsWith('colocou') ? 'constroi' : m.startsWith('especializou') ? 'evolui' : m.startsWith('vendeu') ? 'vende' : m.startsWith('trocou') ? 'troca' : m.startsWith('chamou') ? 'horda' : m.includes(' vencida') ? 'venceu' : m.startsWith('Fim de jogo') ? 'fim' : '');
    if (m.startsWith('VOADOR no ar')) epico('🕊 VOADOR! ' + m.replace(/.*ganhar /, 'VALE ').toUpperCase(), '#ffd43b'); if (m.startsWith('o Ressuscitador olhou')) epico('☠ O RESSUSCITADOR', '#c9a6ff'); if (m.startsWith('O RESSUSCITADOR ENLOUQUECEU')) epico('☠ ELE ENLOUQUECEU!', '#ff7b7b');
    if (m.includes(' vencida')) epico('HORDA VENCIDA!', '#8dffab');
    if (l.c != null) { const [x, z] = casaXZ(l.c, l.r); if (m.startsWith('BLOQUEADO')) { fx.chao.onda(x, z, .5, 1, '#ff4b4b', .8); texto('BLOQUEADO', x, .8, z, '#ff7b7b'); } else if (m.startsWith('vendeu')) texto('+$' + ((m.match(/por \$([\d.,]+[A-Za-z]*)/) || [])[1] || 0), x, .8, z, '#ffd43b'); else if (m.startsWith('especializou')) { const a = Object.values(ANTIDOTOS).find(a => m.includes(' em ' + a.nome + ' ')); if (a) { fx.coluna.nova(x, z, a.cor, .5, 3); fx.chao.onda(x, z, .3, 1.6, a.cor, .9); texto('Antídoto: ' + a.nome, x, 1.1, z, a.cor, 'gde', 2); } } else if (m.startsWith('a ferrugem')) texto('FERRUGEM: -1 estágio', x, 1.1, z, '#ff9a4a', '', 2); }
  }
  const sv = S.salvo; el('b-volta').disabled = !sv; el('b-volta').textContent = sv ? `📂 Voltar à salva (horda ${sv.horda})` : '📂 Nenhuma partida salva'; el('b-guarda').disabled = !!S.over;
  const d = S.over ? S.derrota : null, kf = S.over ? [S.over, S.coracoes, !!sv, d && d.bloco].join() : ''; if (kf !== fimKey) { fimKey = kf; const f = el('fim'); f.style.display = S.over ? 'flex' : 'none'; if (S.over) telaDaDerrota(f, d, sv); }
}
// a derrota explica o que aconteceu, só com o que o jogo anotou na horda
function telaDaDerrota(f, d, sv) {
  sel = null; painel.solta();
  const vaz = d && d.vazaram.length ? `<section><h3>Quem vazou</h3>${d.vazaram.map((v, i) => `<div class="vz"><i data-v="${i}"></i><span><b>${num(v.n)}× ${v.nome}</b> −${window.TABULEIROS.perdidas(v.vidas)} ♥</span></div>`).join('')}${d.mais ? `<p>e mais ${d.mais} tipo${d.mais > 1 ? 's' : ''}</p>` : ''}</section>` : '';
  const t = d && d.torre, torre = t ? `<section><h3>Torre que mais bateu</h3><div class="vz"><i data-t></i><span><b>${t.estagio}</b> (${t.nome}), casa ${String.fromCharCode(64 + t.col)}${t.row}<br>${t.pct}% do dano da horda</span></div></section>` : '';
  f.innerHTML = `<div class="ov">${S.over}</div><small>${num(S.stats.kills)} abates · recorde: horda ${S.recorde}</small><div class="dr">${vaz}${torre}${d ? `<section class="dica"><h3>Dica</h3><p>${d.dica}</p></section>` : ''}</div><div class="bt">${S.coracoes > 0 ? `<button id="rev">✚ Ressuscitar (${S.coracoes})</button>` : ''}${d && d.bloco ? `<button id="bloco">↻ Tentar de novo da horda ${d.bloco}</button>` : ''}${sv ? `<button id="fvolta">📂 Voltar à salva (horda ${sv.horda})</button>` : ''}<button id="novo">Jogo novo</button></div>`;
  if (vaz) f.querySelectorAll('[data-v]').forEach(i => { const v = d.vazaram[+i.dataset.v]; i.append(fotoB(v.lote, v.bi, v.degrau ? 'd' + v.degrau : v.especie)); });
  if (torre) f.querySelector('[data-t]').append(fotoT(t.type, t.lvl));
  el('novo').onclick = novo; if (sv) el('fvolta').onclick = volta; if (el('rev')) el('rev').onclick = () => act({ type: 'revive' }); if (el('bloco')) el('bloco').onclick = () => act({ type: 'bloco' });
}
// ---------- trocar de lugar: cada torre mostra quantas casas do caminho ficariam no alcance da escolhida ----------
let troca = null, kTroca = '', pegou = null; // pegou: o gesto que está arrastando uma torre
const cobertura = (c, r, alc) => S.path.reduce((n, [x, y]) => n + (Math.hypot(x - c, y - r) * 40 <= alc ? 1 : 0), 0);
function pintaTroca() {
  const m = troca != null && S.towers.find(d => d.id === troca); if (!m) troca = null; const q = el('trocas'), k = m ? [m.id, RUMO, largura(), C.dims, C.vista.z, C.vista.x, C.vista.y, C.elev, S.path.length, !!pegou, S.towers.map(d => d.id * 1e4 + d.col * 100 + d.row)].join() : ''; if (k === kTroca) return; kTroca = k; q.textContent = ''; q.classList.toggle('on', !!m); if (!m) return;
  const notas = S.towers.map(d => ({ d, n: cobertura(d.col, d.row, m.range) })), aqui = cobertura(m.col, m.row, m.range), corte = (notas.filter(x => x.d !== m).sort((a, b) => b.n - a.n)[4] || { n: 0 }).n;
  for (const { d, n } of notas) { const e = document.createElement('b'), [px, py] = C.projeta(...((p => [p[0], .75, p[1]])(casaXZ(d.col, d.row)))), g = C.regiao; if (C.mexida() && g && (px < g.x || px > g.x + g.w || py < g.y || py > g.y + g.h)) continue; e.textContent = n; e.className = d === m ? 'eu' : n >= corte && n > aqui ? 'boa' : ''; e.style.left = (C.mexida() ? Math.max(18, Math.min(C.dims[0] - 18, px)) : px) + 'px'; e.style.top = py + 'px'; q.append(e); }
  const f = document.createElement('p'); f.innerHTML = `${pegou ? 'Arraste e solte' : 'Toque em outra torre ou numa casa vazia'}: muda <b>${m.mae ? 'Torre Mãe' : ESTAGIOS[m.type][m.lvl]}</b>${pegou ? '' : '<small>número = casas do caminho ao alcance · dourado: melhores</small>'}`; q.append(f);
}
const usa = i => { const x = S && S.boosters[i]; if (x) joga({ type: 'boost', id: x.id }); };

// ---------- controles ----------
const cv = el('c'), casaDe = e => { const r = cv.getBoundingClientRect(), [w, h] = C.dims; return C.casa((e.clientX - r.left) / r.width * w, (e.clientY - r.top) / r.height * h, 0); };
const mira = async e => { const h = casaDe(e); if (!h) { hov = null; return; } if (!hov || h.c !== hov.c || h.r !== hov.r) { hov = h; const q = await motor('pode', { type: pick, col: h.c, row: h.r }); Object.assign(h, { ok: q.ok, rota: q.rota, fecha: q.fecha }); el('dica').textContent = q.ok ? 'pode colocar aqui' : bicho('não dá: ' + q.error); } };
const naTela = e => { const r = cv.getBoundingClientRect(), [w, h] = C.dims; return [(e.clientX - r.left) / r.width * w, (e.clientY - r.top) / r.height * h]; };
// segurar numa torre mostra só o raio dela, até soltar, mexer o dedo ou entrar o segundo dedo
let raio = null, espera = 0; const SEGURA = 350, largaRaio = () => { clearTimeout(espera); raio = null; };
function segura(e) { const h = casaDe(e), d = h && S && S.towers.find(d => d.col === h.c && d.row === h.r), g = gesto; if (d) espera = setTimeout(() => { if (gesto === g && !g.andou && !g.fora) { g.segurou = true; raio = d.id; hov = null; if (troca == null && podeMexer() && !S.over) pegaTorre(g, d.id); } }, SEGURA); }
// segurar numa torre já pega ela: arrastar leva para uma casa vazia ou para cima de outra (troca as duas); soltar sem arrastar não muda nada
function pegaTorre(g, id) { g.arrasta = id; pegou = g; troca = id; sel = null; painel.solta(); pintaTroca(); vibra(); }
const voltaTorre = id => { const o = torres.get(id), d = S.towers.find(t => t.id === id); if (o && d) { o.preso = o.alta = false; o.de = null; [o.x, o.z] = casaXZ(d.col, d.row); } };
function levaTorre(g, e) {
  if (!g.levou && Math.hypot(e.clientX - g.x, e.clientY - g.y) <= 9) return; g.levou = true;
  const d = S.towers.find(t => t.id === g.arrasta), o = torres.get(g.arrasta); if (!d || !o) return;
  const h = casaDe(e), dentro = h && C.dentro(h.c, h.r), outra = dentro && S.towers.find(t => t.col === h.c && t.row === h.r && t !== d);
  const vaga = dentro && !outra && !(h.c === d.col && h.r === d.row) && !window.TABULEIROS.veda(S.mapa?.forma, h.c, h.r);
  if (g.sobre != null && g.sobre !== outra?.id) voltaTorre(g.sobre); g.sobre = outra ? outra.id : null; g.destino = outra ? { com: outra.id } : vaga ? { col: h.c, row: h.r } : null;
  o.preso = o.alta = true; o.de = null; [o.x, o.z] = outra || vaga ? casaXZ(h.c, h.r) : casaXZ(d.col, d.row);
  const p = outra && torres.get(outra.id); if (p) { p.preso = true; p.de = null; [p.x, p.z] = casaXZ(d.col, d.row); } // a outra já aparece no lugar de origem
}
function largaTorre(g, vale) {
  const id = g.arrasta, ids = [id, g.sobre].filter(x => x != null), muda = vale && g.destino && troca === id; g.arrasta = null; pegou = null; if (troca === id) troca = null; pintaTroca();
  if (!muda) return ids.forEach(voltaTorre);
  const solta = o => { o.preso = o.alta = false; }; joga({ type: 'troca', id, ...g.destino }).then(r => ids.forEach(x => { const o = torres.get(x); if (!o) return; if (r.ok) solta(o); else voltaTorre(x); }));
}
cv.oncontextmenu = e => e.preventDefault();
// um dedo: toque coloca ou escolhe; com a tela aproximada, arrastar move o mapa. Dois dedos aproximam e nunca colocam torre
const dedos = new Map(); let gesto = null; const meio = () => { const [a, b] = [...dedos.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])), g: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
const mexido = C.mexida;
cv.onpointerdown = e => {
  if (e.button) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} dedos.set(e.pointerId, naTela(e));
  if (dedos.size === 1) { gesto = { x: e.clientX, y: e.clientY, andou: false, pinca: null, fora: false }; if (e.pointerType !== 'mouse') mira(e); segura(e); } else if (dedos.size === 2 && gesto) { largaRaio(); if (gesto.arrasta != null) largaTorre(gesto, false); gesto.pinca = meio(); gesto.foto ||= C.foto(); gesto.fora = true; hov = null; }
};
cv.onpointermove = e => {
  if (!dedos.has(e.pointerId)) { if (e.pointerType === 'mouse') mira(e); return; } const [ax, ay] = dedos.get(e.pointerId), p = naTela(e); dedos.set(e.pointerId, p); if (!gesto) return;
  if (gesto.pinca) { if (dedos.size < 2) return; const m = meio(), a = gesto.pinca; C.move(m.x - a.x, m.y - a.y); C.zoom(C.vista.z * m.d / a.d, m.x, m.y, true); const dg = Math.atan2(Math.sin(m.g - a.g), Math.cos(m.g - a.g)); gesto.torcido = (gesto.torcido || 0) + dg; if (gesto.girando) C.gira(dg); else if (Math.abs(gesto.torcido) > .14) gesto.girando = true; gesto.pinca = m; aoVer(); return; } // só gira depois de torcer uns 8 graus: aproximar não entorta o mapa
  if (gesto.arrasta != null) return levaTorre(gesto, e);
  if (Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) > 9 && !gesto.andou) { gesto.andou = true; largaRaio(); }
  if (mexido() && !gesto.fora) { if (!gesto.andou) return; hov = null; C.move(p[0] - ax, p[1] - ay); aoVer(); } else if (!gesto.fora && !gesto.segurou) mira(e);
};
cv.onpointerup = e => { if (!dedos.delete(e.pointerId) || !gesto) return; const g = gesto; if (dedos.size) return; gesto = null; largaRaio(); if (g.arrasta != null) largaTorre(g, true); if (g.pinca) { C.assenta(g.foto); aoVer(); } if (!g.segurou && !g.fora && !(g.andou && mexido())) clica(e); if (e.pointerType !== 'mouse') hov = null; };
cv.onpointercancel = e => { largaRaio(); if (gesto?.arrasta != null) largaTorre(gesto, false); dedos.delete(e.pointerId); if (!dedos.size) gesto = null; hov = null; }; cv.onpointerleave = () => { hov = null; };
cv.addEventListener('wheel', e => { e.preventDefault(); C.zoom(C.vista.z * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0018), ...naTela(e)); hov = null; aoVer(); }, { passive: false });
function clica(e) {
  if (!S) return;
  if (troca != null) { // vale o número mais perto do toque: ele flutua um pouco acima da base da torre
    const de = troca, r = cv.getBoundingClientRect(), [w, H] = C.dims, x = (e.clientX - r.left) / r.width * w, y = (e.clientY - r.top) / r.height * H; const [ax, ay] = C.projeta(-.5, .75, 0), [bx, by] = C.projeta(.5, .75, 0); let com = null, vaga = null, perto = Math.max(20, Math.hypot(bx - ax, by - ay) * .8);
    for (const d of S.towers) { const [c, l] = casaXZ(d.col, d.row), [px, py] = C.projeta(c, .75, l), q = Math.hypot(px - x, py - y); if (q < perto) { perto = q; com = d.id; } }
    // casa vazia vale quando o toque caiu mais perto do chão dela que de qualquer torre
    const v = casaDe(e); if (v && C.dentro(v.c, v.r) && !window.TABULEIROS.veda(S.mapa?.forma, v.c, v.r) && !S.towers.some(d => d.col === v.c && d.row === v.r)) { const [px, py] = C.projeta(v.c - 10.5, .05, v.r - 6.5); if (com == null || Math.hypot(px - x, py - y) < perto) vaga = v; }
    troca = null; pintaTroca(); if (vaga) joga({ type: 'troca', id: de, col: vaga.c, row: vaga.r }); else if (com != null && com !== de) joga({ type: 'troca', id: de, com }); return;
  }
  const h = casaDe(e); if (!h || !C.dentro(h.c, h.r)) { sel = null; painel.solta(); return; } const hit = S.towers.find(t => t.col === h.c && t.row === h.r); if (hit) { painel.solta(); sel = hit.id; return; }
  const cacos = (S.entulhos || []).find(e => e.c === h.c && e.r === h.r); if (cacos && sel == null) { // dois toques: o primeiro mostra o preço, o segundo reconstrói
    const t = agora(); if (refaz && refaz.c === h.c && refaz.r === h.r && t < refaz.ate) { refaz = null; joga({ type: 'reconstroi', col: h.c, row: h.r }); } else { refaz = { c: h.c, r: h.r, ate: t + 3 }; aviso(`${S.tower_defs[cacos.tipo].nome} destruída · reconstruir por $${GRANA(cacos.preco, 1)}: toque de novo`, true); } return; }
  const aberta = caixinha() && sel != null; sel = null; painel.solta(); if (aberta || !podeMexer()) return; joga({ type: 'place', tower: pick, col: h.c, row: h.r });
}
el('b-vel').onclick = () => act({ type: 'speed', value: S.speed === 0 ? velAntes : VELS[(VELS.indexOf(S.speed) + 1) % VELS.length] }); el('b-pausa').onclick = pausa; el('b-start').onclick = () => play(); el('b-auto').onclick = () => act({ type: 'auto', on: !S.auto });
// ---------- menu: o que se usa pouco; aberto, o jogo espera ----------
function menu(abre) { motor('ativa', jogando && !abre && !document.hidden); if (abre && S?.mapa) { const T = window.TABULEIROS.POR[S.mapa.forma]; el('b-mapa').textContent = '🗺 Mapa: ' + MAPA[S.mapa.prox]; el('b-partidas').hidden = !!S.desafio; el('b-mapa').hidden = !!S.desafio || !!T && T.id !== 'classico'; } el('menu').classList.toggle('on', abre); }
el('b-menu').onclick = () => menu(!el('menu').classList.contains('on')); el('m-x').onclick = () => menu(false); el('menu').onclick = e => { if (e.target === el('menu')) menu(false); };
ABASMENU.monta({ caixa: document.querySelector('#menu .cx'), cabeca: document.querySelector('#menu header'), grupos: ['.grade'], itens: ['.cx>label', '#volumes'] });
function pergunta(titulo, frase, opcoes) {
  const q = el('pergunta'), cx = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'); cx.className = 'cx'; h.textContent = titulo; p.textContent = frase; cx.append(h, p);
  for (const [nome, classe, f] of [...opcoes, ['Cancelar', '', null]]) { const b = document.createElement('button'); b.textContent = nome; b.className = classe; b.onclick = () => { q.classList.remove('on'); if (f) f(); }; cx.append(b); } q.replaceChildren(cx); q.classList.add('on');
}
const recomeca = async () => { await act({ type: 'reset' }); C.reinicia(); aoVer(); menu(false); };
const salva = async () => { const r = await joga({ type: 'guardar' }); if (r.ok) aviso('Partida salva na horda ' + r.horda, true); return r.ok; };
const volta = async () => { const r = await joga({ type: 'voltar' }); if (r.ok) { C.reinicia(); aoVer(); menu(false); aviso('Voltou para a horda ' + r.horda, true); } };
el('b-guarda').onclick = () => { if (S.salvo && S.salvo.horda > S.wave) pergunta('Trocar a partida salva?', `A salva está na horda ${S.salvo.horda} e a de agora está na horda ${S.wave}. Só cabe uma.`, [['Salvar a de agora', 'perigo', salva]]); else salva(); };
el('b-volta').onclick = () => pergunta('Voltar para a partida salva?', `Horda ${S.salvo.horda}, ${S.salvo.torres} torres. A partida de agora (horda ${S.wave}) será perdida.`, [['Voltar para a salva', 'ok', volta]]);
function novo() {
  if (S.desafio) { if (S.over) recomeca(); else pergunta('Recomeçar o desafio?', `Ele volta para a horda 1, sem as torres de agora. A sua partida normal não muda.`, [['Recomeçar o desafio', 'perigo', recomeca]]); return; }
  TELACOMECO.abre(); // a própria tela avisa que a partida de agora vai embora e oferece guardar
}
el('b-novo').onclick = novo; el('b-partidas').onclick = () => TELACOMECO.partidas();
// recado que mora no lugar do card da horda, para nunca tapar o tabuleiro; com os menus recolhidos vai no aviso comum
// a horda dura avisa antes de vir, enquanto ainda dá para gastar e guardar booster
let duraVista = 0; const avisaDura = () => { const p = S.proxima; if (p && p.dura && S.phase !== 'running' && duraVista !== p.horda) { duraVista = p.horda; setTimeout(() => S.phase !== 'running' && recado(`🔥 <b>Horda ${p.horda} é dura.</b> Gaste e guarde boosters!`, 6000), 700); } };
let recadoT = 0; function recado(html, ms = 4500) {
  const h = el('hordas'); let q = el('recado'); if (!h.offsetWidth) return aviso(html.replace(/<[^>]+>/g, ''), true);
  if (!q) { q = document.createElement('div'); q.id = 'recado'; q.onclick = () => q.remove(); } if (q.parentElement !== h.parentElement) h.before(q);
  q.innerHTML = '<span>' + html + '</span>'; q.style.cssText = `left:${h.offsetLeft}px;top:${h.offsetTop}px;width:${h.offsetWidth}px;min-height:${h.offsetHeight}px`;
  // o card muda de lugar quando a tela se arruma (entrada do jogo, celular virado): o recado confere e acompanha
  const segue = () => { if (!q.isConnected) return; const H = h.getBoundingClientRect(), Q = q.getBoundingClientRect(), k = Q.width / q.offsetWidth || 1; if (Math.abs(H.left - Q.left) + Math.abs(H.top - Q.top) + Math.abs(H.width - Q.width) > 2) Object.assign(q.style, { left: q.offsetLeft + (H.left - Q.left) / k + 'px', top: q.offsetTop + (H.top - Q.top) / k + 'px', width: H.width / k + 'px', minHeight: H.height / k + 'px' }); setTimeout(segue, 250); }; segue();
  clearTimeout(recadoT); recadoT = setTimeout(() => q.remove(), ms);
}

// tamanho do mapa: a escolha é para a próxima partida; se a de agora ainda nem começou, já vale nela
const MAPA = { cresce: 'Cresce', p: 'Pequeno', m: 'Médio', g: 'Grande' };
el('b-mapa').onclick = () => {
  const m = S.mapa, agora = S.wave === 1 && !S.towers.length, muda = modo => async () => { const r = await joga({ type: 'mapa', modo }); if (r.ok) aviso(agora ? 'Mapa: ' + MAPA[modo] : `Mapa ${MAPA[modo]} no próximo jogo novo`, true); };
  pergunta('Tamanho do mapa', (agora ? '' : 'A partida de agora não muda: vale quando você começar um jogo novo. ') + (m.falta ? `Seu mapa fica ${m.falta.nome} ao vencer um chefe com ${m.falta.quer} de XP: você tem ${m.falta.tem}. Cada bicho abatido vale 1.` : 'Cresce: começa pequeno e aumenta conforme você abate bichos e vence chefes. Nos outros, o tamanho fica fixo.'), Object.entries(MAPA).map(([k, n]) => [(m.prox === k ? '✔ ' : '') + n, m.prox === k ? 'ok' : '', muda(k)]));
};
// o link já leva o aparelho e a horda preenchidos; a pessoa só conta o que achou
el('b-opina').onclick = () => {
  const aparelho = !matchMedia('(pointer:coarse)').matches ? 'Computador' : Math.min(screen.width, screen.height) >= 600 ? 'Tablet' : 'Celular';
  window.open(`https://docs.google.com/forms/d/e/1FAIpQLSdKNfwdMYj0LBuV5LBgd9zvtDnSnzHerQeLT1bDBYmtJexEVw/viewform?usp=pp_url&entry.1218592180=${aparelho}&entry.1868432197=${S?.wave ?? ''}`, '_blank', 'noopener');
};
// evoluir não muda o desenho do mapa; fundir abre espaços, e com a horda rodando não há como desfazer: aí pergunta antes
const todas = type => joga({ type }).then(r => { if (r.ok) { sel = troca = null; painel.solta(); aviso(type === 'tudo' ? `Evoluiu ${r.evoluidas} por $${GRANA(r.gasto)}.` : `Fundiu ${r.fundidas}. Caminho: ${r.antes} → ${r.depois} passos.${S.phase === 'running' ? '' : ' Não era isso? Toque em ↩.'}`, true); } });
el('b-evo').onclick = () => todas('tudo');
el('b-fundir').onclick = () => S && S.phase === 'running' ? pergunta('Fundir tudo?', 'Com a horda rodando não dá para desfazer. Fundir abre espaços no labirinto.', [['⧉ Fundir', 'ok', () => todas('fundirTodas')]]) : todas('fundirTodas');
// parado, um toque solta a horda e dois seguidos já ligam o play contínuo; com a horda rodando, um toque liga, sem pressa; ligado, um toque desliga
let toquePlay = 0, ligouEm = 0;
function play() {
  const agora = Date.now(), duplo = agora - toquePlay < 600; toquePlay = agora;
  if (agora - ligouEm < 600) return; // quem ainda toca duas vezes não desliga o que acabou de ligar
  if (S.auto) { toquePlay = 0; return void act({ type: 'auto', on: false }); }
  if (duplo || S.phase === 'running') { toquePlay = 0; ligouEm = agora; return void act({ type: 'auto', on: true }); } // quem avisa é a legenda do botão: aviso na tela cobria o tabuleiro
  joga({ type: 'start_wave' });
}
el('b-desf').onclick = () => joga({ type: 'desfazer' }).then(r => { if (r.ok) { sel = troca = null; painel.solta(); aviso('desfeito'); } });
el('b-mao').onclick = () => { menu(false); sel = troca = null; painel.solta(); act({ type: 'mao', on: !S.humano }); };
// vira sem recarregar: a partida continua de onde está
function vira(v) { V = v; RUMO = V ? PI / 2 : 0; sel = troca = null; hov = null; C.vira(V); C.reinicia(); arruma(); painel.refaz(); }
function arruma() { const c = raiz.classList; c.toggle('movel', movel); c.toggle('pe', movel && V); c.toggle('deitado', movel && !V); c.toggle('vertical', !movel && V); c.toggle('live', !movel && !V && live); el('b-virar').textContent = V ? '🖥 Deitar a tela' : '📱 Tela em pé'; el('b-live').className = live ? 'on' : ''; escala(); scrollTo(0, 0); }
// no celular quem manda é a posição do aparelho: o botão pede tela cheia e gira, onde o navegador deixa (Android)
el('b-virar').onclick = async () => { menu(false); if (!movel) return vira(!V); const alvo = V ? 'landscape' : 'portrait'; try { if (!document.fullscreenElement) await raiz.requestFullscreen(); await screen.orientation.lock(alvo); } catch (e) { aviso('Vire o celular: a tela acompanha'); } };
let qual = 'alta'; function mudaQ(q) { qual = q; fx.part.taxa = C.qualidade(q).particulas; aoVer(); el('b-q').textContent = '🎨 Imagem: ' + QUALIDADES[q].nome; guarda.poe('q3d', q); }
// o recorte mostra a torre mais evoluída que estiver no tabuleiro; sem torre, a porta de entrada
const janelaImagem = criaImagem({ C, escolhida: () => qual, escolhe: q => { if (q !== qual) mudaQ(q); }, aoFim: aoVer,
  alvo: () => { const d = (S ? [...S.towers] : []).sort((a, b) => !!b.mae - !!a.mae || b.lvl - a.lvl)[0], o = d && torres.get(d.id); return o ? { x: o.x, z: o.z } : { x: C.jan.c0 - 9.5, z: C.gate.e - 6.5 }; } });
el('b-q').onclick = () => janelaImagem.abre();
chaveTamanho(() => menu(false), { faixa: INCLINA, graus: () => C.elev, poe: g => { const v = C.inclina(g); if (S) aoVer(); return v; } });
function escala(soQuadro) {
  const b = document.body, f = fixo(), [W, H] = movel ? (V ? [540, Math.round(540 * innerHeight / innerWidth)] : [Math.round(540 * innerWidth / innerHeight), 540]) : V ? [1080, 1920] : [1600, 900]; let k = 1; b.style.width = movel ? W + 'px' : ''; b.style.height = movel ? H + 'px' : ''; if (f) { k = Math.min(innerWidth / W, innerHeight / H); b.style.transform = `translate(${(innerWidth - W * k) / 2}px,${(innerHeight - H * k) / 2}px) scale(${k})`; } else b.style.transform = '';
  const w = f ? W : el('mapa').clientWidth, a = f ? H : el('mapa').clientHeight; if (soQuadro !== true) C.tamanho(w, a, k * devicePixelRatio); C.enquadra(movel ? (V ? { x: 3, y: 112, w: W - 6, h: H - 112 - (semBarras() ? Math.max(72, fichaBaixa().h + 69) : Math.max(185, fichaBaixa().h + 91)) - folga() } : (document.documentElement.classList.contains('recolhido') ? { x: 96, y: 4, w: W - 96 - Math.max(40, fichaBaixa().w), h: H - 8 } : { x: 190, y: 4, w: W - 190 - Math.max(208, fichaBaixa().w), h: H - 12 - Math.max(54, el('bolas') ? el('bolas').offsetHeight : 0) })) : V ? { x: 6, y: 232, w: 1068, h: 1516 - cardEmPe() } : f ? { x: 10, y: 98, w: 1274, h: 790 } : { x: 6, y: 6, w: w - 12, h: a - 12 }); aoVer();
}
// ficha aberta: o tabuleiro se ajeita no espaço que sobra, para nada dele ficar escondido
function fichaBaixa() { const t = el('tam').classList.contains('on'), q = el(t ? 'tam' : 'sel'), b = t || q.classList.contains('on'); return { h: b ? q.offsetHeight + 6 : 0, w: b ? q.offsetWidth + 6 : 0 }; }
// tela em pé do computador: o card fica embaixo e o tabuleiro sobe para o espaço que sobra
function cardEmPe() { const q = el('sel'); return raiz.classList.contains('vertical') && q.classList.contains('on') ? q.getBoundingClientRect().height * 1080 / document.body.getBoundingClientRect().width + 8 : 0; }
// espaço da barrinha de gestos do aparelho, na medida do quadro de 540
const fresta = document.createElement('div'); fresta.style.cssText = 'position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)'; document.documentElement.append(fresta); function folga() { return fresta.offsetHeight * 540 / innerWidth; }
// barras de baixo recolhidas (celular em pé): some a das torres e a do play vira uma fileira baixa de botões
function semBarras() { return raiz.classList.contains('pe') && raiz.classList.contains('sem-barras'); }
let rodape = ''; const vesRodape = () => { const f = JSON.stringify([fichaBaixa(), folga(), semBarras()]); if (f !== rodape) { rodape = f; raiz.style.setProperty('--folga', folga() + 'px'); raiz.style.setProperty('--rodape', Math.max(semBarras() ? -3 : 88, fichaBaixa().h - 6) + folga() + 'px'); escala(true); } }, olhaFicha = new ResizeObserver(vesRodape); addEventListener('resize', () => requestAnimationFrame(vesRodape)); for (const n of ['sel', 'tam']) olhaFicha.observe(el(n));
// tudo que está preso a um ponto do mapa acompanha a lente
function aoVer() {
  const z1 = C.vista.z; poeChefe(); fx.part.u.uEsc.value = z1 * C.renderer.domElement.height / (2 * Math.tan(8.5 * PI / 180));
  if (S) pintaTroca();
}
// a barra do chefe anda grudada em cima dele
let donoBarra = null, barraEmbaixo = false;
function poeChefe() {
  const b = el('chefe'); if (!donoBarra || !b.classList.contains('on')) return;
  let [px, py] = C.projeta(...donoBarra); const r = C.regiao || { x: 0, y: 0, w: C.dims[0], h: C.dims[1] }, w = b.offsetWidth, h = b.offsetHeight;
  // na entrada, no alto do mapa, não há espaço em cima dele e a barra tapava a cabeça: aí ela vai para a frente dos pés até caber de novo
  const falta = r.y + h - py; barraEmbaixo = falta > (barraEmbaixo ? -6 : 6); if (barraEmbaixo) py = C.projeta(donoBarra[0], 0, donoBarra[2] + donoBarra[3] * 2.4)[1] + h + 4;
  b.style.left = Math.max(r.x + w / 2, Math.min(r.x + r.w - w / 2, px)) + 'px'; b.style.top = Math.max(r.y + h, Math.min(r.y + r.h * (comZoom() ? .8 : 1), py)) + 'px'; // nunca sai do mapa
}
let live = guarda.le('live') !== '0'; el('b-live').onclick = () => { live = !live; guarda.poe('live', live ? '1' : '0'); arruma(); painel.refaz(); };
addEventListener('resize', () => { if (movel && innerHeight > innerWidth !== V) vira(!V); else escala(); }); addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(); if (k === 'escape') { sel = troca = null; menu(false); el('pergunta').classList.remove('on'); painel.solta(); } else if (k && '1234567'.includes(k)) usa(+k - 1); else if (!V && k === 'l') el('b-live').click(); else if (k === 'g') el('b-q').click(); else if (k === '0') { C.reinicia(); aoVer(); } else if (k === 'm') el('b-menu').click(); else if (k === 'p') pausa();
  // atalhos de quem joga: Q W E R T Y A escolhem a torre, U evolui, F funde, V vende, espaço chama a horda
  if (!S || !S.humano) return; const i = k.length === 1 ? 'qwertyas'.indexOf(k) : -1, t = sel && S.towers.find(t => t.id === sel);
  if (i >= 0) painel.pega(i); else if (k === ' ') { e.preventDefault(); joga({ type: 'start_wave' }); } else if (t && k === 'u') joga({ type: 'upgrade', id: t.id }); else if (t && k === 'f') joga({ type: 'merge', id: t.id }); else if (t && k === 'v') { joga({ type: 'sell', id: t.id }); sel = null; } });

let erroVisto = '';
async function poll() { try { if (!FUNDO.quieto) { S = await motor('estado'); lendo(); } } catch (e) { if (String(e) !== erroVisto) { erroVisto = String(e); console.error('leitura do jogo:', e); } } setTimeout(poll, 80); }
const qIni = par.get('q') || guarda.le('q3d'); C.tamanho(1600, 900, 1); // placa integrada (Intel) começa na Média; as outras, na Alta
const gl = C.renderer.getContext(), nomeGpu = String(gl.getParameter((gl.getExtension('WEBGL_debug_renderer_info') || {}).UNMASKED_RENDERER_WEBGL || gl.RENDERER));
mudaQ(QUALIDADES[qIni] ? qIni : movel ? 'baixa' : /Intel/i.test(nomeGpu) ? 'media' : 'alta');
arruma();
// fora da vista o jogo para e a partida fica guardada no aparelho; com o automático jogando, ele segue (fundo.js)
let jogando = false; const guardaPartida = async () => guarda.poe('partida', await motor('foto'));
const FUNDO = criaFundo({ motor, act, guarda, desafio: DESAFIO, jogando: () => jogando, automatico: () => !!S && !S.humano && !S.over && S.speed > 0, menuAberto: () => el('menu').classList.contains('on'), minhaVez, releitura: novoJogo });
document.addEventListener('visibilitychange', () => { if (document.hidden && jogando) guardaPartida(); FUNDO.visibilidade(); }); setInterval(() => { if (jogando && (!document.hidden || FUNDO.longe)) guardaPartida(); }, 10000);
// antes de trocar de partida, a que está aberta é guardada como está
window.TROCA_DESAFIO = async vai => { if (jogando) { await motor('ativa', false); await guardaPartida(); jogando = false; } trocaDesafio(vai); };
// outra janela passou a jogar esta partida: esta para e não grava mais nada
const CASA = el('abertura').parentElement; addEventListener('outra-janela', () => {
  jogando = false; motor('ativa', false); FUNDO.larga(); ligarSom(false); const d = document.createElement('div'); d.id = 'abertura'; d.className = 'outra';
  d.innerHTML = '<div class="cx"><p><b>O jogo continuou em outra janela</b></p><p>Esta parou aqui e não grava mais nada, para não apagar o que foi jogado na outra.</p><button id="comeca">↻ Recarregar e jogar aqui</button></div>'; CASA.append(d); d.querySelector('button').onclick = () => location.reload();
});
const NAO_ABRE = { cortada: 'o que estava salvo chegou incompleto', regras: 'ela é de outra versão das regras', torre: 'ela tem uma torre que esta versão não conhece', erro: 'ela tem algo que esta versão não conhece' };
inicio.then(({ horda, torres, dia, recusa, hordaRecusada, lado }) => {
  const nova = !torres && horda === 1, velho = DESAFIO && dia !== hoje(), b = el('comeca'), abre = async () => { ligarSom(true); guarda.poe('som', '1'); await assume(); if (!el('abertura')) return; el('abertura').remove(); jogando = true; motor('ativa', true); FUNDO.retoma(); };
  b.textContent = DESAFIO ? '🎯 ' + (nova ? 'Jogar o desafio' : 'Continuar na horda ' + horda) : nova ? '▶ Jogar' : '▶ Continuar na horda ' + horda; b.disabled = false; b.onclick = nova && !DESAFIO ? async () => { await abre(); while (!S) await new Promise(r => setTimeout(r, 50)); TELACOMECO.abre(); } : abre;
  if (nova && !DESAFIO) el('nome-jogador')?.parentElement.remove(); // a tela de começo já pergunta o nome
  if (recusa) { // a partida salva continua onde estava até a pessoa escolher
    const cx = el('abertura').querySelector('.cx'), z = el('zera'), segue = b.onclick; cx.querySelector('ul').hidden = true; b.textContent = DESAFIO ? '▶ Começar o de hoje' : '▶ Começar outra partida';
    b.onclick = () => poeDeLado('partida') ? segue() : el('falha').textContent = 'Não há lugar no aparelho para guardar a partida antiga. Nada foi apagado.'; z.hidden = false; z.textContent = '↻ Tentar de novo'; z.onclick = () => location.reload();
  }
  el('falha').textContent = guardaFunciona() ? '' : 'Este navegador não deixa o jogo guardar nada: dá para jogar, mas a partida se perde ao fechar. Costuma ser janela anônima ou bloqueio de dados de sites.';
  const espera = (lado || []).filter(x => x.motivo).length; for (const x of (lado || []).filter(x => !x.motivo).slice(0, 2)) { const r = document.createElement('button'); r.className = 'recupera'; r.textContent = `↩ Recuperar a partida da horda ${x.horda}`; r.onclick = async () => { if (!await recupera(x.q, nova)) el('falha').textContent = 'Não há lugar no aparelho para trocar de partida. Nada foi apagado.'; }; el('outro').after(r); }
  if (espera && !recusa) { const p = document.createElement('p'); p.className = 'espera'; p.textContent = espera === 1 ? 'Há 1 partida antiga guardada que esta versão não abre. Ela não foi apagada.' : `Há ${espera} partidas antigas guardadas que esta versão não abre. Elas não foram apagadas.`; el('falha').before(p); }
  const outro = el('outro'); outro.hidden = false; outro.textContent = DESAFIO ? '↩ Voltar para a minha partida' : '🎯 Desafio do dia'; outro.onclick = () => window.TROCA_DESAFIO(!DESAFIO);
  if (DESAFIO) el('abertura').querySelector('.cx p').innerHTML = `<b>🎯 Desafio do dia ${dia.slice(8)}/${dia.slice(5, 7)}</b><br>O mapa já vem com pedras e é o mesmo para todo mundo. Sempre no Normal e sem ressuscitar. A sua partida normal fica guardada.`;
  if (recusa) el('abertura').querySelector('.cx p').innerHTML = `<b>A sua partida${hordaRecusada ? ' da horda ' + hordaRecusada : ''} não abriu</b><br>Motivo: ${NAO_ABRE[recusa]}. Ela não foi apagada: fica guardada neste aparelho e volta a aparecer aqui quando o jogo conseguir abrir.`;
  if (!recusa) if (!nova || velho || !DESAFIO && guarda.le('espaco')) { const z = el('zera'); z.hidden = false; z.textContent = '🗂 Partidas'; if (DESAFIO) z.textContent = velho ? 'Começar o de hoje' : 'Recomeçar o desafio';
    z.onclick = !DESAFIO ? async () => { await abre(); menu(true); while (!S) await new Promise(r => setTimeout(r, 50)); TELACOMECO.partidas(); } : () => pergunta(z.textContent + '?', `O desafio da horda ${horda} é apagado. A sua partida normal não muda.`, [['Apagar e começar do zero', 'perigo', async () => { await assume(); await act({ type: 'reset' }); await act({ type: 'mao', on: true }); abre(); }]]); }
});
window.LAB = { C, bichos, fx, falas, aoVer, modeloTorre, modeloBicho, get S() { return S; }, get lider() { let f = null; for (const b of bichos.values()) if (!b.d.invis && (!f || b.d.resto_px < f.d.resto_px)) f = b; return f && { x: f.x, z: f.z }; }, get fps() { return fps; }, foto, fotoB, epico, texto, desenha, seleciona: id => { sel = id; } };
poll(); requestAnimationFrame(quadro);
import('./previsao.js?v=412d719eb8'); // botão de detalhes da horda

// o aparelho não aceitou guardar: avisa na hora e, se continuar, a cada 2 minutos
let avisouLugar = -1e9; addEventListener('sem-lugar', ({ detail }) => { if (detail !== 'guardada' && performance.now() - avisouLugar < 120000) return; avisouLugar = performance.now(); setTimeout(() => aviso(detail === 'guardada' ? 'Não coube no aparelho: continua valendo a salva anterior' : detail === 'bloco' ? 'Pouco lugar no aparelho: a volta à horda da derrota não ficou guardada' : 'Sem lugar no aparelho: a partida de agora NÃO está sendo guardada'), 300); });

import('./recolher.js?v=412d719eb8'); // celular deitado: recolher os painéis
import('./camera.js?v=412d719eb8'); // câmera no bicho da frente
import('./cardhorda.js?v=412d719eb8'); // card da horda no celular em pé
import('./tutorial.js?v=412d719eb8'); // primeira partida: três flechas e o play
