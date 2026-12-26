// Card da torre escolhida (celular em pé, celular deitado e tela em pé do computador), no desenho do Ton: a torre 3D é o destaque,
// com o nome, os quadrinhos e o DPS por cima da cena. Aqui só se mostra e se pede a jogada; quem calcula é a simulação.
const estilo = document.createElement('style');
estilo.textContent = `
#sel{--ouro:#ffd43b;--txt:#fdf6ee;--fraco:#e3d2c4;--verde:#8ff09b;--placa:#2a1a14;--borda:#8d6c58}
#sel.on{position:absolute;z-index:10;display:flex;flex-direction:column;gap:5px;padding:5px;border:3px solid var(--b);border-radius:20px;box-shadow:0 10px 40px #000d;color:var(--txt);font:15.5px/1.25 'Segoe UI',system-ui,sans-serif;user-select:none;-webkit-user-select:none;
 background:linear-gradient(#0000 calc(100% - 2px),#2e1d17 0) 0 0/100% 40px,linear-gradient(90deg,#0000 calc(100% - 2px),#2e1d17 0) 0 0/40px 100%,#46312a}
#sel,#sel *{box-sizing:border-box}
#sel button:not([data-tc]){font:800 16.5px/1.1 'Segoe UI',system-ui,sans-serif;color:var(--txt);background:var(--placa);border:3px solid var(--borda);border-radius:14px;cursor:pointer;padding:0;min-width:0;min-height:0;text-shadow:none;-webkit-tap-highlight-color:transparent}
#sel button:disabled{opacity:.5;cursor:default}
.pe #sel.on{left:3px;right:3px;bottom:calc(3px + var(--folga,0px))}
.deitado #sel.on{top:3px;bottom:3px;right:3px;width:372px;justify-content:space-between}
.deitado #sel.on.mini{top:auto;width:204px}
.vertical #sel.on{zoom:1.5;left:93px;width:534px;bottom:120px}
#sel .k-tit{display:flex;align-items:center;justify-content:space-between;gap:6px;flex:none;min-height:26px;padding:0 4px}
#sel .k-nome{font:900 21px/1.1 Georgia,serif;white-space:nowrap;text-shadow:0 2px 3px #000}
#sel .k-nome small{font:800 15.5px 'Segoe UI',system-ui,sans-serif;color:var(--fraco);margin-left:8px}
#sel .k-absv{font-size:15.5px;font-weight:800;white-space:nowrap;background:var(--placa);border:2px solid var(--borda);border-radius:10px;padding:0 9px}
#sel .k-absv b{font-size:20px;color:var(--ouro)}
#sel .k-cena{position:relative;flex:none;border-radius:14px;overflow:hidden;background:#0c141f}
#sel .palco{position:absolute;inset:0;height:auto;background:none;box-shadow:none;cursor:pointer}
#sel .k-bloco{display:flex;align-items:center;gap:6px;height:66px;padding:0 8px;text-align:left;line-height:1.05}
#sel .k-bloco i{font-style:normal;font-size:25px;flex:none;width:34px;text-align:center;color:#fff}
#sel .k-bloco span{display:block;min-width:0}
#sel .k-bloco small{display:block;font-size:15.5px;font-weight:800;text-transform:uppercase;color:var(--fraco);white-space:nowrap}
#sel .k-bloco b{display:block;font-size:23px;font-weight:900;white-space:nowrap}
#sel .k-bloco u{text-decoration:none;font-size:15.5px;font-weight:800}
#sel .k-bloco.novo b{color:var(--verde)}
#sel .k-cena>.k-bloco{position:absolute;z-index:2;top:3px}
#sel .k-cena>.b-alc{left:3px}#sel .k-cena>.b-ab{right:3px}
#sel button.k-seta{position:absolute;z-index:3;width:66px;height:80px;font-size:23px;background:#000b;border-color:var(--ouro);color:var(--ouro)}#sel .k-seta.e{left:3px}#sel .k-seta.d{right:3px}
#sel .k-pontos{position:absolute;z-index:2;left:0;right:0;bottom:4px;display:flex;justify-content:center;gap:9px;pointer-events:none}
#sel .k-pontos i{width:13px;height:13px;border-radius:50%;background:#1b110c;box-shadow:inset 0 0 0 2px #dcc4a4}#sel .k-pontos i.on{background:var(--ouro)}#sel .k-pontos i.tem{box-shadow:0 0 0 3px var(--verde)}
#sel .k-cena>:is(#ver,#fx,#volta-est){position:absolute;z-index:3;width:66px;height:66px;font-size:20px;background:#000b}
#sel .k-cena>:is(#ver,#volta-est){left:3px}#sel .k-cena>#fx{right:3px}
#sel .k-cena>#volta-est{font-size:19px;line-height:1;white-space:nowrap;background:var(--verde);color:#07210c;border-color:#fff}
#sel #volta-est small{display:block;font-size:15.5px}
#sel .k-meio{display:flex;align-items:center;gap:4px;flex:none}
#sel .k-centro{flex:1;min-width:0;text-align:center;line-height:1}
#sel .k-dps{font-size:46px;font-weight:900;color:color-mix(in srgb,var(--f) 88%,#fff);line-height:.98;-webkit-text-stroke:5px #2a1208;paint-order:stroke fill;white-space:nowrap}
#sel .k-rot{font-size:15.5px;font-weight:900;text-shadow:0 2px 3px #000}
#sel .k-centro em{display:block;font-style:normal;font-size:15.5px;font-weight:900;margin-top:3px;text-shadow:0 2px 3px #000}
#sel .k-centro small{display:block;font-size:15.5px;font-weight:800;margin-top:2px;color:var(--fraco);text-shadow:0 1px 2px #000}
#sel .ouro{color:var(--ouro)!important}#sel .verde{color:var(--verde)!important}
#sel .k-efs{display:flex;align-items:center;gap:2px;flex:none;background:var(--placa);border:2px solid var(--borda);border-radius:14px;padding:1px 2px;min-height:72px}
#sel .k-efs>i{flex:1}
#sel button.k-ef{width:66px;height:66px;flex:none;font-size:30px;border:0;background:none}
#sel button.k-ef.mais{font-size:18.5px;color:var(--ouro)}
#sel button.k-atalho{width:76px;height:66px;flex:none;border-color:var(--ouro);line-height:1}
#sel .k-atalho b{display:block;font-size:24px;color:var(--ouro)}#sel .k-atalho small{display:block;font-size:15.5px;font-weight:800;white-space:nowrap}
#sel button.k-atalho.on{animation:k-pisca 1s infinite alternate;background:#5a4210}
@keyframes k-pisca{to{box-shadow:0 0 14px 3px var(--ouro)}}
#sel .k-bts{display:flex;gap:5px;flex:none}
#sel .k-bts>button{flex:1 1 0;height:66px;border-color:#000a;box-shadow:inset 0 -5px 0 #0006;white-space:nowrap}
#sel .k-bts em{font-style:normal}#sel .k-bts span{display:block}
#sel .k-bts small{display:block;font-size:15.5px;font-weight:700;margin-top:3px}
#sel #up{background:#2f8a42}#sel #fu{background:#7a4fb0}#sel #tr{background:#2f6397}#sel #vd{background:#a5352c}
#sel .k-bts.mae>i{flex:none;width:56px}
#sel .k-bts.mae #vd{flex:0 0 132px;background:var(--placa);border-color:#e0685e;color:#ffb3ab}
#sel .k-bts.mae #vd.arma,#sel button.arma#mae{background:#c92a2a;color:#fff}
#sel .k-bts.um #assumir{background:#ffd23b;color:#2a1a05;font-size:20px;border-color:#a87a10}
/* em pé: uma cena só, alta, com tudo por cima. Em tela baixa quem cede é a cena, até os botões do lado caberem */
#sel .k-cena.alta{height:clamp(276px,calc(var(--alto,977px) - 567px),404px)}
#sel .alta>.k-bloco{width:132px;gap:4px;padding:0 6px;background:#2a1a14d9}
#sel .alta>.k-bloco i{width:28px;font-size:19px}
#sel .alta>.k-bloco.baixo{top:auto;bottom:3px;width:142px;gap:3px;padding:0 4px}#sel .alta>.baixo.e{left:3px}#sel .alta>.baixo.d{right:3px}
#sel .alta>:is(#ver,#volta-est,#fx){top:72px}
#sel .alta>button.k-seta{top:max(141px,calc(50% - 34px));height:min(80px,calc(100% - 210px))}
#sel .k-cab{position:absolute;z-index:2;top:2px;left:138px;right:138px;display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;text-align:center}
#sel .k-cab .k-nome{line-height:1}#sel .k-cab .k-nome small{display:none}
#sel .k-cab .k-absv{background:#2a1a14cc;border:0;line-height:1.25}#sel .k-cab .k-absv b{font-size:18px}
#sel .alta .k-pontos{position:static;margin-bottom:4px}
#sel .alta>.k-centro{position:absolute;z-index:2;left:146px;right:146px;bottom:3px;pointer-events:none}
#sel .alta .k-rot{margin-left:5px}
/* deitado: a cena em cima e os números embaixo */
#sel .larga{flex:1 1 0;min-height:200px}
#sel .larga>.k-bloco{width:124px;gap:3px;padding:0 5px;background:#2a1a14ee}
#sel.deit .k-bloco i{display:none}
#sel .k-meio>.k-bloco{width:104px;height:66px;flex:none;padding:0 4px}#sel .k-meio .k-bloco b{font-size:20px}
#sel .larga>button.k-seta{top:69px;height:64px}
#sel .larga>:is(#ver,#volta-est,#fx){bottom:3px;height:64px}
#sel .k-estado{flex:none;text-align:center;line-height:1.1;margin-top:-4px}
#sel .k-estado :is(em,small){display:inline;font-style:normal;font-weight:900;font-size:15.5px;text-shadow:0 2px 3px #000}
#sel .k-estado small{color:var(--fraco);font-weight:800}#sel .k-estado small:not(:empty)::before{content:' · '}
#sel.deit :is(.k-dps,.k-rot){display:block}#sel.deit .k-dps{font-size:34px}
#sel.deit .k-nome{font-size:19.5px;line-height:1}#sel.deit .k-nome small{display:block;margin:0}#sel.deit .k-absv b{font-size:18.5px}
#sel.deit .k-bts em{display:none}#sel.deit .k-bts>button{font-size:15.5px}#sel.deit .k-bts small{white-space:normal;line-height:1}#sel.deit .k-bts.mae>i{width:24px}
/* recolhida */
#sel.mini :is(#ver,#fx){width:66px;height:66px;flex:none;font-size:19px}
#sel.mini .k-tit .k-nome{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
#sel .k-linha{display:flex;align-items:center;justify-content:center;gap:10px;flex:none}
#sel .k-linha .k-dps{font-size:34px}#sel .k-linha :is(span,em){font-style:normal;font-size:15.5px;font-weight:900}
#sel.deit.mini{gap:4px}
#sel.deit.mini .k-tit{flex-wrap:wrap;justify-content:center}#sel.deit.mini .k-tit .k-nome{flex:1 1 100%;text-align:center}
#sel.deit.mini .k-linha{flex-wrap:wrap;gap:0 8px}#sel.deit.mini .k-linha em{flex-basis:100%;text-align:center}
#sel.deit.mini .k-bts{flex-wrap:wrap}#sel.deit.mini .k-bts>button{flex:1 1 46%}#sel.deit.mini .k-bts>i{display:none}#sel.deit.mini .k-bts.mae #vd{flex:1 1 100%;margin-top:26px}
/* explicação de um toque e as folhas do que é raro */
#sel button.k-dica{position:absolute;z-index:20;left:8px;right:8px;top:44px;padding:12px 14px;border-color:var(--ouro);background:#120b08f7;text-align:left;font-size:18.5px;font-weight:700;line-height:1.25;white-space:normal}
#sel .k-dica span{display:block;margin-bottom:8px}#sel .k-dica b{color:var(--ouro)}
#sel .k-dica small{display:block;font-size:15.5px;text-align:center;color:var(--fraco)}
#sel .k-folha{position:absolute;z-index:30;inset:0;border-radius:16px;background:#1b110d;padding:8px;display:flex;flex-direction:column;gap:8px;overflow:auto;font-size:17.5px;font-weight:700;text-align:center}
#sel .k-ftit{display:flex;align-items:center;justify-content:space-between;flex:none}#sel .k-ftit b{font:900 21px Georgia,serif;flex:1}
#sel #ff{width:66px;height:66px;font-size:20px;flex:none}
#sel .k-folha p{margin:4px 0;font-size:17.5px}
#sel #mae{min-height:80px;font-size:20px;border-color:var(--ouro);flex:none}
#sel .k-anti{display:flex;flex-direction:column;gap:8px}#sel .k-anti button{min-height:74px;padding:6px 10px;text-align:left}#sel .k-anti small{display:block;font-size:15.5px;font-weight:600;margin-top:4px}
#sel .k-folha .tcam{margin:0;font-size:16.5px}#sel .k-folha .tcam button{min-height:67px}`;
document.head.append(estilo);

// troca só o que mudou: no meio da horda os números mudam a toda hora, e refazer os botões engoliria o toque
function acerta(velho, novo) {
  const palco = n => n.nodeType === 1 && n.classList.contains('palco');
  if (velho.nodeName !== novo.nodeName || velho.id !== novo.id || palco(velho) !== palco(novo)) { velho.replaceWith(novo); return; }
  if (velho.nodeType !== 1) { if (velho.data !== novo.data) velho.data = novo.data; return; }
  for (const a of [...velho.attributes]) if (!novo.hasAttribute(a.name)) velho.removeAttribute(a.name);
  for (const a of novo.attributes) if (velho.getAttribute(a.name) !== a.value) velho.setAttribute(a.name, a.value);
  if (palco(velho)) return;
  filhos(velho, novo);
}
function filhos(velho, novo) {
  const a = [...velho.childNodes], b = [...novo.childNodes];
  b.forEach((x, i) => { if (a[i]) acerta(a[i], x); else velho.append(x); }); for (const x of a.slice(b.length)) x.remove();
}

// t = a torre como a simulação manda. As regras de cada botão são as mesmas da carta do computador e chegam prontas em "r"
export function criaCard(r) {
  const { el, COR, BORDA, num, pega, estatua, fotoT, joga, seleciona, trocar, tabela, fim } = r;
  const FORMATO = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }), NOTA = v => FORMATO.format(v), curto = num, preco = v => '$' + GRANA(v, 1);
  const casasN = v => NOTA(v / 40), casas = v => casasN(v) + (v > 40 ? ' casas' : ' casa'), pct = v => '+' + Math.round(v * 100) + '%', fatia = v => (v * 100).toFixed(2).replace(/0$/, '').replace('.', ',') + '%';
  const forcaM = (n, teto) => curto(Math.round((1.05 ** Math.min(teto, n) - 1) * 100)), porSeg = (t, n) => n.dmg / n.rate * (n.alvos || 1) * (1 + (t.apoio ? t.apoio.vel : 0));
  // o que é da tela: estágio espiado, folha e explicação abertas, venda da torre mãe esperando o segundo toque. O recolhido vale para as próximas torres
  const st = { id: null, L: null, mini: false, folha: null, dica: null, vende: -1e9 };
  let ultimo = '', noPalco = '', quadro = null, pintou = -1e9, nivelPintado = -1;

  // ---------- a mesma torre em outro estágio: guarda o que ela absorveu, a maestria (só vale do 7º em diante, com o teto do jogo), o caminho e o apoio ----------
  function noEstagio(t, L) {
    if (L === t.lvl) return t; const S = pega(), a = tabela(t.type, Math.max(0, t.lvl - (t.down ? 1 : 0))), b = tabela(t.type, L), teto = S.mapa && S.mapa.teto || Infinity;
    const fus = t.absorvido || 0, alc = 1 + (t.apoio ? t.apoio.alc : 0), m = t.lvl >= 6 && L < 6 ? 1.05 ** -Math.min(t.type === 'support' ? 30 : 70, t.maestria || 0) : 1, soma = k => t[k] - a[k];
    return { ...b, dmg: (b.dmg + fus * b.rate) * (a.dmg + fus * a.rate ? t.dmg / (a.dmg + fus * a.rate) : 1) * m, alvos: t.cam && t.alvos !== a.alvos ? t.alvos : b.alvos, rate: b.rate * t.rate / a.rate,
      range: Math.min(teto, b.range + t.range / alc - a.range) * alc, aoe: b.aoe && t.aoe ? Math.min(teto, b.aoe + soma('aoe')) : b.aoe, slow: b.slow && t.slow ? Math.max(S.ajuste ? .35 : .08, b.slow + (t.cam === 'estilhaco' ? soma('slow') : Math.min(0, soma('slow')))) : b.slow,
      empurra: a.empurra ? b.empurra * t.empurra / a.empurra : b.empurra, vel: a.vel ? b.vel * t.vel / a.vel * m : b.vel };
  }

  // ---------- os efeitos que a torre tem: um ícone cada, com a explicação ----------
  function efeitos(t, v, S) {
    const f = [], poe = (ic, nome, texto) => f.push({ ic, nome, texto }), sup = t.type === 'support' && !t.mae;
    if (t.maestria && t.lvl >= 6) poe('💪', 'Maestria', `Maestria ${t.maestria}: ` + (sup ? `apoio +${forcaM(t.maestria, 30)}%` : `força +${forcaM(t.maestria, 70)}%, fura ${Math.round((t.perfura || 0) * 100)}%`));
    if (v.alvos > 1) poe('🎯', 'Alvos', `Acerta ${v.alvos} alvos.`);
    if (t.fura) poe('🔨', 'Fura', 'Fura casca e escudo.');
    if (v.slow && v.slow < 1 && t.type !== 'support') poe('❄️', 'Lentidão', `Lentidão de ${Math.round((1 - v.slow) * 100)}%.`);
    if (v.aoe) poe('💥', 'Explosão', `Explosão de ${casas(v.aoe)}.`);
    if (v.empurra) poe('🌀', 'Empurrão', `Empurra ${casas(v.empurra)} para trás.`);
    if (t.suga) poe('❤️', 'Suga', `Suga ${fatia(t.suga)} da vida por segundo` + (t.fraco ? `; o sugado leva +${Math.round(t.fraco * 100)}% de todas as torres.` : '.') + (S.almas ? ` Próximo coração: ${S.almas[0]} de ${S.almas[1]} almas.` : ''));
    if (t.maldDura) poe('💀', 'Maldição', `Maldição de ${NOTA(t.maldDura)} s a cada ${NOTA(t.maldCd)} s: quem o aliado toca perde ${Math.round((t.maldDef || 0) * 100)}% da defesa.`);
    if (t.cristal) poe('💎', 'Cristal', `Cristal: ${fatia(t.cristal)} da vida por segundo, soma.`);
    if (t.apoio && t.apoio.vel > 0) poe('⚡', 'Apoiada', `Apoiada: ${pct(t.apoio.vel)} rapidez.`);
    const ant = t.spec ? ANTIDOTOS[t.spec] : null; if (ant) poe('✅', ant.nome, `Antídoto ${ant.nome}: ${ant.faz}`);
    if (t.dupla) poe('🔗', 'Dupla', `Faz a dupla ${t.dupla}.`);
    return f;
  }
  // ---------- os quatro quadrinhos ----------
  function blocos(t, v, L) {
    const sup = t.type === 'support' && !t.mae, up = r.subida(t, t.type, t.lvl), novo = L !== t.lvl, trava = r.trancada(up);
    const alc = { id: 'alc', ic: '◎', r: sup ? 'Raio' : 'Alcance', v: casasN(v.range), u: v.range > 40 ? 'casas' : 'casa', novo, x: `Alcance de ${casas(v.range)}. Está na casa ${r.casa(t)}.` };
    const ab = sup ? { id: 'ab', ic: '🏰', r: 'Apoia', v: curto(t.cobre), u: 'torres', x: `Apoia ${t.cobre} torres.` } : { id: 'ab', ic: '☠️', r: 'Abates', v: curto(t.kills), x: `${curto(t.kills)} bichos derrubados.` + (t.dano ? ` Dano total ${curto(t.dano)}.` : '') };
    const xp = { id: 'xp', ic: '⭐', r: 'XP', v: curto(t.xp), u: up && !trava && !t.mae && t.xp < up.xp ? 'de ' + GRANA(up.xp, 1) : '', x: !up ? `${curto(t.xp)} de experiência. Estágio máximo.` : trava ? `Próximo estágio libera na horda ${up.onda}.` : t.xp >= up.xp ? `Pronta para evoluir: ${preco(up.cost)}.` : `XP ${curto(t.xp)} de ${GRANA(up.xp, 1)}. Sobe por ${preco(up.cost)}.` };
    let e;
    if (sup) e = { ic: '💰', r: 'Rendeu', v: '$' + GRANA(t.ganhou), x: `Já rendeu $${GRANA(t.ganhou)}.` };
    else if (t.maldDura) e = { ic: '💀', r: 'Maldição', v: NOTA(t.maldCd), u: 's', x: `Maldição de ${NOTA(t.maldDura)} s a cada ${NOTA(t.maldCd)} s.` };
    else if (t.type === 'cannon' && v.aoe) e = { ic: '💥', r: 'Explosão', v: casasN(v.aoe), u: v.aoe > 40 ? 'casas' : 'casa', novo, x: `Explosão de ${casas(v.aoe)}.` };
    else if (t.type === 'ice' && v.slow) e = { ic: '❄️', r: 'Lentidão', v: Math.round((1 - v.slow) * 100) + '%', novo, x: `Lentidão de ${Math.round((1 - v.slow) * 100)}%.` };
    else if (t.type === 'push' && !t.mae) e = { ic: '🌀', r: 'Empurra', v: casasN(v.empurra), u: v.empurra > 40 ? 'casas' : 'casa', novo, x: `Empurra ${casas(v.empurra)} para trás.` };
    else { const q = (1 + (t.apoio ? t.apoio.vel : 0)) / v.rate; e = { ic: '⚡', r: 'Tiros/s', v: NOTA(q), novo, x: `${NOTA(q)} tiros por segundo.` }; }
    e.id = 'esp'; return [alc, ab, xp, e];
  }
  // ---------- o número grande ----------
  function centro(t, v, L, deit) {
    const sup = t.type === 'support' && !t.mae, vento = t.type === 'push' && !t.mae, max = t.mae ? r.parada(t) : t.lvl >= fim(t.type) - 1;
    const val = n => sup ? pct(n.vel) : vento ? casasN(n.empurra) : curto(porSeg(t, n)), rot = sup ? 'rapidez' : vento ? 'empurrão (casas)' : 'DPS';
    if (L !== t.lvl) { const u = L === t.lvl + 1 ? TOWERS[t.type].up[L - 1] : null; return { v: val(v), rot, previa: 1, l1: `${L > t.lvl ? 'COMO FICA' : 'COMO ERA'} ${L + 1}/${fim(t.type)}`, l2: `a sua: ${val(t)}` + (u ? `${deit ? ' · ' : '<br>'}pede ${preco(u.cost)} e ${GRANA(u.xp, 1)} XP` : '') }; }
    let l1 = '', l2 = '';
    if (max) l1 = '★ NO MÁXIMO ★';
    else if (!t.mae) { const p = noEstagio(t, t.lvl + 1); l1 = '▲ vira ' + ESTAGIOS[t.type][t.lvl + 1]; if (!sup && !vento) { const a = porSeg(t, t), b = porSeg(t, p); if (b - a >= .05) l2 = `+${curto(b - a)} DPS (+${curto(Math.round(100 * (b - a) / Math.max(1, a)))}%)`; } else l2 = sup ? `rapidez ${pct(p.vel)}` : `empurra ${casas(p.empurra)}`; }
    if (t.maestria && t.lvl >= 6) l2 = l2 || (sup ? `maestria ${t.maestria}` : `maestria ${t.maestria} · fura ${Math.round((t.perfura || 0) * 100)}%`);
    return { v: val(t), rot, l1, l2, max };
  }
  // ---------- botões ----------
  const vendendo = () => performance.now() - st.vende < 6000;
  function botoes(t, S) {
    if (!S.humano) return '<div class="k-bts um"><button id="assumir">🎮 Assumir o controle</button></div>';
    const up = r.subida(t, t.type, t.lvl), a = r.motivoSobe(t, up).replace('libera na ', 'na '), tr = r.treino(t, up), arma = t.mae && vendendo();
    const muda = '<button id="tr"><span><em>⇄ </em>Trocar</span><small>de lugar</small></button>';
    // a torre mãe não funde; evoluir só quando o jogo oferece. O Vender dela fica afastado e pede um segundo toque
    const vender = `<button id="vd" class="${arma ? 'arma' : ''}"><span>${arma ? 'Confirmar' : 'Vender'}</span><small>+$${GRANA(t.venda)}</small></button>`;
    const evoluir = !up ? '' : tr ? `<button id="up" ${S.money < tr ? 'disabled' : ''}><span><em>🎓 </em>Treinar</span><small>${preco(tr)}</small></button>` : t.liberar ? `<button id="up" ${a ? 'disabled' : ''}><span><em>🔓 </em>Comprar</span><small>${a || preco(t.liberar)}</small></button>` : `<button id="up" ${a ? 'disabled' : ''}><span><em>⬆ </em>Evoluir</span><small>${a || preco(up.cost)}</small></button>`;
    if (t.mae) return `<div class="k-bts mae">${evoluir}${muda}<i></i>${vender}</div>`;
    const b = t.type === 'support' ? null : t.vizinhas_iguais ? '' : t.fundidas >= 24 ? 'no limite' : t.vizinhas_total ? 'passa de 24' : 'sem igual';
    const fundir = b === null ? '' : `<button id="fu" ${b ? 'disabled' : ''}><span><em>⧉ </em>Fundir ${t.vizinhas_iguais || ''}</span><small>${b || 'cabem'}</small></button>`;
    return `<div class="k-bts">${evoluir}${fundir}${muda}${vender}</div>`;
  }
  // o que é raro abre uma folha: torre mãe, caminho (da horda 101 em diante) e antídoto
  const antidotosDa = t => Object.entries(ANTIDOTOS).filter(([, x]) => x.torre === t.type);
  function atalhos(t, S) {
    if (!S.humano || t.mae) return []; const a = [];
    if (r.prontaMae(t) || r.faltaMae(t)) a.push({ f: 'mae', ic: '👑', nome: 'Mãe', on: r.prontaMae(t) });
    if (TELACAM.bloco(t, S)) a.push({ f: 'caminho', ic: '✦', nome: t.cam ? 'Grau ' + t.grau : 'Caminho', on: S.wave >= 101 && !t.cam });
    if (antidotosDa(t).length) a.push({ f: 'anti', ic: '✚', nome: 'Antídoto' });
    return a;
  }
  function folha(t, S) {
    let h = '';
    if (st.folha === 'mae') h = r.prontaMae(t) ? `<p>Cria a torre mãe a partir desta: ${t.mae_leva} torres somem.</p><button id="mae" class="${r.armou(t.id) ? 'arma' : ''}">${r.textoMae(t)}</button>` + (S.phase === 'running' ? '<p>Só se cria entre uma horda e outra.</p>' : '') : `<p>${r.faltaMae(t)}</p>`;
    if (st.folha === 'caminho') h = TELACAM.bloco(t, S);
    if (st.folha === 'anti') h = `<div class="k-anti">${antidotosDa(t).map(([id, x]) => { const tem = t.spec === id || t.lvl >= x.passiva, cedo = t.lvl < ANTIDOTO_NIVEL; return `<button data-s="${id}" style="border-color:${x.cor}" ${cedo || tem ? 'disabled' : ''}><b>${tem ? '✔ ' : ''}${x.nome}${t.lvl >= x.passiva ? ': passiva ativa' : t.spec === id ? '' : ' · $' + ANTIDOTO_CUSTO}</b><small>${cedo ? 'só a partir do estágio ' + (ANTIDOTO_NIVEL + 1) : x.faz}</small></button>`; }).join('')}</div>`;
    return `<div class="k-folha"><div class="k-ftit"><b>${{ mae: 'Torre mãe', caminho: 'Caminho', anti: 'Antídotos' }[st.folha]}</b><button id="ff" aria-label="voltar">✕</button></div>${h}</div>`;
  }

  // ---------- o card ----------
  const bloco = (b, classe = '') => `<button class="k-bloco b-${b.id} ${b.novo ? 'novo' : ''} ${classe}" data-x="${b.id}"><i>${b.ic}</i><span><small>${b.r}</small><b>${b.v}${b.u ? ` <u>${b.u}</u>` : ''}</b></span></button>`;
  function card(t, S, deit) {
    const L = st.L ?? t.lvl, v = noEstagio(t, L), bl = blocos(t, v, L), c = centro(t, v, L, deit), previa = L !== t.lvl, at = atalhos(t, S);
    if (st.folha && !at.some(a => a.f === st.folha)) st.folha = null;
    const absor = t.mae ? `absorveu <b>${curto(t.fundidas)}</b>` : t.type === 'support' ? 'não funde' : `absorveu <b>${t.fundidas}</b>/24`, familia = TOWERS[t.type].nome + (previa || t.mae ? '' : ' ' + (t.lvl + 1));
    const nome = `<div class="k-nome">${t.mae ? 'Torre Mãe' : ESTAGIOS[t.type][L]}<small>${familia}</small></div>`, xis = '<button id="fx" aria-label="fechar">✕</button>', aberta = st.folha ? folha(t, S) : '';
    if (st.mini) return `<div class="k-tit">${nome}<div class="k-absv">${absor}</div><button id="ver" aria-label="abrir o card">▲</button>${xis}</div><div class="k-linha"><b class="k-dps">${c.v}</b><span>${c.rot}</span><em class="${c.max ? 'ouro' : ''}">${c.l1}</em></div>${botoes(t, S)}${aberta}`;
    const ef = efeitos(t, v, S), setas = t.mae ? '' : `<button class="k-seta e" data-v="${L - 1}" ${L ? '' : 'disabled'} aria-label="estágio anterior">◀</button><button class="k-seta d" data-v="${L + 1}" ${L < fim(t.type) - 1 ? '' : 'disabled'} aria-label="próximo estágio">▶</button>`, pontos = t.mae ? '' : `<div class="k-pontos">${ESTAGIOS[t.type].map((_, k) => `<i class="${k === L ? 'on' : ''} ${k === t.lvl ? 'tem' : ''}"></i>`).join('')}</div>`;
    // cabem todos os atalhos; os efeitos que sobrarem vão para o "+N"
    const cabem = Math.max(1, Math.floor(((deit ? 352 : 514) - 78 * at.length) / 68)), mostra = ef.length > cabem ? ef.slice(0, cabem - 1) : ef, resto = ef.length - mostra.length;
    const efs = `<div class="k-efs">${mostra.map((e, k) => `<button class="k-ef" data-e="${k}" aria-label="${e.nome}">${e.ic}</button>`).join('')}${resto ? `<button class="k-ef mais" data-e="todos">+${resto}</button>` : ''}<i></i>${at.map(a => `<button class="k-atalho ${a.on ? 'on' : ''}" data-f="${a.f}"><b>${a.ic}</b><small>${a.nome}</small></button>`).join('')}</div>`;
    let dica = ''; if (st.dica != null) { const l = st.dica === 'todos' ? ef : [bl.find(b => b.id === st.dica) || ef[st.dica]].filter(Boolean); if (l.length) dica = `<button class="k-dica">${l.map(e => `<span><b>${e.ic} ${e.nome || e.r}</b> ${e.texto || e.x}</span>`).join('')}<small>toque para fechar</small></button>`; }
    const estado = `<em class="${c.previa ? 'verde' : c.max ? 'ouro' : ''}">${c.l1}</em><small>${c.l2}</small>`, canto = previa ? '<button id="volta-est" aria-label="voltar para a sua">↩<small>a sua</small></button>' : '<button id="ver" aria-label="recolher">▼</button>', numero = `<b class="k-dps">${c.v}</b><span class="k-rot">${c.rot}</span>`, fecha = efs + botoes(t, S) + dica + aberta;
    if (!deit) return `<div class="k-cena alta"><div class="palco"></div><div class="k-cab">${nome}<div class="k-absv">${familia} · ${absor}</div></div>${bloco(bl[0])}${bloco(bl[1])}${bloco(bl[2], 'baixo e')}${bloco(bl[3], 'baixo d')}${setas}${canto}${xis}<div class="k-centro">${pontos}${numero}${estado}</div></div>${fecha}`;
    return `<div class="k-tit">${nome}<div class="k-absv">${absor}</div></div><div class="k-cena larga"><div class="palco"></div>${bloco(bl[0])}${bloco(bl[1])}${setas}${pontos}${canto}${xis}</div><div class="k-meio">${bloco(bl[2])}<div class="k-centro">${numero}</div>${bloco(bl[3])}</div><div class="k-estado">${estado}</div>${fecha}`;
  }
  function toque(e) {
    const b = e.target.closest('button'), S = pega(), t = S && S.towers.find(t => t.id === st.id); if (!t) return;
    if (!b) { if (e.target.closest('.palco')) estatua.toca(); return; } if (b.dataset.tc) return;
    const d = b.dataset, id = t.id; if (b.id !== 'vd') st.vende = -1e9;
    if (b.id === 'fx') return seleciona(null); if (b.id === 'tr') return trocar(id);
    if (b.id === 'assumir') return joga({ type: 'mao', on: true }); if (b.id === 'up') { st.L = null; return r.sobe(id); } if (b.id === 'fu') return joga({ type: 'merge', id });
    if (b.id === 'vd') { if (t.mae && !vendendo()) st.vende = performance.now(); else { st.vende = -1e9; joga({ type: 'sell', id }); return seleciona(null); } }
    if (d.s) return joga({ type: 'spec', id, spec: d.s }); if (b.id === 'mae') r.criaMae(id);
    if (b.id === 'ver') { st.mini = !st.mini; st.dica = st.L = st.folha = null; } if (b.id === 'ff') st.folha = null; if (b.id === 'volta-est') st.L = st.dica = null;
    if (d.v != null) { const L = Math.max(0, Math.min(fim(t.type) - 1, +d.v)); st.L = L === t.lvl ? null : L; st.dica = null; }
    if (d.x) st.dica = st.dica === d.x ? null : d.x; if (d.e) st.dica = d.e; if (d.f) { st.folha = d.f; st.dica = null; } if (b.classList.contains('k-dica')) st.dica = null;
    pintou = -1e9; pinta(t);
  }
  function pinta(t) {
    // no meio da horda os números mudam a toda hora: quatro vezes por segundo bastam. Toque, outra torre ou outro estágio aparecem na hora
    const agora = performance.now(); if (pega().phase === 'running' && st.id === t.id && nivelPintado === t.lvl && agora - pintou < 250) return; pintou = agora; nivelPintado = t.lvl;
    const S = pega(), q = quadro = el('sel'), deit = document.documentElement.classList.contains('deitado');
    if (st.id !== t.id) { Object.assign(st, { id: t.id, L: null, folha: null, dica: null, vende: -1e9 }); q.scrollTop = 0; }
    if (st.L === t.lvl || t.mae) st.L = null; q.onclick = toque;
    const classe = 'on' + (deit ? ' deit' : '') + (st.mini ? ' mini' : ''); if (q.className !== classe) q.className = classe;
    const poe = (k, v) => { if (q.style.getPropertyValue(k) !== v) q.style.setProperty(k, v); }; poe('--f', COR[t.type]); poe('--b', t.mae ? '#ffc21f' : BORDA[t.lvl] || COR[t.type]); if (document.documentElement.classList.contains('pe')) poe('--alto', Math.round(540 * innerHeight / innerWidth) + 'px');
    const h = card(t, S, deit); if (h !== ultimo || !q.firstChild) { ultimo = h; const m = document.createElement('template'); m.innerHTML = h; filhos(q, m.content); }
    const onde = q.querySelector('.palco'); if (!onde) { noPalco = ''; return; }
    const L = st.L ?? t.lvl, v = noEstagio(t, L), k = [t.id, t.type, L, t.mae, v.rate, v.aoe, t.apoio && t.apoio.vel, deit].join();
    if (k !== noPalco || !onde.firstChild) { noPalco = k; if (!estatua.poe(onde, t.type, L, t.mae, st.L == null ? t.id : null, { rate: v.rate, aoe: v.aoe, apoioVel: t.apoio ? t.apoio.vel : 0 }, deit ? [.04, 0, 1.02] : [.12, .18, 1.02])) onde.replaceChildren(fotoT(t.type, L, 320)); }
    estatua.cobre(!!st.folha);
  }
  return { pinta, some() { if (quadro && quadro.firstChild) { quadro.textContent = ''; quadro.className = ''; } ultimo = noPalco = ''; st.id = null; pintou = -1e9; } };
}
