// Página evolucao.html: retrato 3D das 64 torres e de todos os inimigos, com os números de cada estágio.
import { T } from './kit.js?v=aad61ae244';
import { criaCena } from './cena.js?v=aad61ae244';
import { modeloTorre, COR } from './torres3d.js?v=aad61ae244';
import { evolucao } from './timbres.js?v=aad61ae244';
import { modeloBicho, fichaBicho } from './bichos3d.js?v=aad61ae244';
const C = criaCena(document.getElementById('oficina')), M4 = () => new T.Matrix4(), el = id => document.getElementById(id);
const partes = (tipo, i, x = 0, z = 0) => { const m = modeloTorre(tipo, i), g = tipo === 'mage' ? -.95 : m.vira ? .45 : 0; return [[m.base, M4().setPosition(x, 0, z)], [m.cabeca, M4().makeRotationY(g).setPosition(x, m.altura, z)]]; };
const num = v => v < 100 ? String(Math.round(v * 10) / 10).replace('.', ',') : GRANA(Math.round(v)), respira = () => new Promise(r => setTimeout(r));
let ac = null, ruido = null;
function toca(tipo, i) { if (!ac) { ac = new AudioContext(); ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; } ac.resume(); evolucao(ac, ac.destination, ruido, tipo, i); }
const PODER = { suga: v => `suga ${(v * 100).toFixed(2).replace('.', ',')}% da vida por segundo`, fraco: v => `quem é sugado leva +${Math.round(v * 100)}% de todas as torres`, maldDura: v => `Maldição: um comum vira aliado por ${String(v).replace('.', ',')} s`, maldDef: v => `quem o aliado toca perde ${Math.round(v * 100)}% da defesa`, plasma: () => 'deixa bola de plasma que queima quem passa', empurra: v => `empurra ${(v / 40).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} casa`, alvos: v => `atira em ${v} alvos`, fura: () => 'fura casca e escudo', quente: () => 'fere e segura os que resistem ao frio', cristal: v => `cristal: ${(v * 100).toFixed(2).replace('.', ',')}% da vida por segundo`, mata: v => `a cada ${v} tiros, flecha mata-dragão no mais forte`, leque: v => `rajada em leque a cada ${v} s`, congela: v => `onda que prende os comuns em cubo de gelo por ${v} s`, sol: v => `o tiro deixa o chão em brasa por ${v} s`, tornado: v => `tornado a cada ${v} s`, brado: v => `chamado de ${v} s: mais força, alcance e dinheiro`, maldAlvos: v => `amaldiçoa ${v} de uma vez`, onda: v => `libera na horda ${v}` }, pct = v => '+' + Math.round(v * 100) + '%';
for (const [tipo, d] of Object.entries(TOWERS)) {
  const h = document.createElement('h2'); h.textContent = `${d.nome} · abre na loja lá pela horda ${d.unlock}`; h.style.color = COR[tipo];
  const fila = document.createElement('div'); fila.className = 'fila'; el('familias').append(h, fila);
  const s = { ...d };
  for (let i = 0; i < ESTAGIOS[tipo].length; i++) {
    const u = i ? d.up[i - 1] : null; if (u) Object.assign(s, u);
    const card = document.createElement('div'); card.className = 'card'; card.appendChild(C.retrato(partes(tipo, i), 300, i === 7 && ['arrow', 'push', 'support', 'mage'].includes(tipo) ? { alto: .72, dist: 5.6, elev: 36 } : ['push', 'support', 'mage'].includes(tipo) ? { alto: .6, dist: 5, elev: 36 } : { alto: .44, dist: 4, elev: 36 }));
    const poderes = Object.keys(PODER).filter(k => (u || d)[k]).map(k => PODER[k]((u || d)[k]));
    card.insertAdjacentHTML('beforeend', `<div class="nome">${i + 1}. ${ESTAGIOS[tipo][i]}</div>${d.apoio ? `<small>rapidez ${pct(s.vel)} · alcance ${pct(s.alc)}</small><small>fura ${Math.round(s.perf * 100)}% da casca · dinheiro ${pct(s.ouro)}</small>` : `<small>força ${num(s.dmg)} · alcance ${num(s.range)}</small><small>${(1 / s.rate).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} tiros por segundo</small>`}<small class="ouro">${u ? `$${GRANA(u.cost, 1)} + ${num(u.xp)} XP` : `comprar: $${GRANA(d.cost, 1)}`}</small>${[...poderes, ...(tipo === 'cannon' && !i ? ['estilhaços ferem quem está em volta'] : [])].map(p => `<small>✦ ${p}</small>`).join('')}`);
    if (i) { const b = document.createElement('button'); b.textContent = '♪ ouvir'; b.onclick = () => toca(tipo, i); card.append(b); }
    fila.appendChild(card);
  }
  await respira();
}
for (const [id, lista] of [['antes', [[1, 1, 2], [0, 0, 1], [2, 0, 1], [0, 1, 1], [2, 2, 1]]], ['depois', [[1, 1, 2]]]]) el(id).getContext('2d').drawImage(C.retrato(lista.flatMap(([x, z, l]) => partes('cannon', l, x - 1, z - 1)), 360, { alto: .1, dist: 8.6, elev: 52 }), 0, 0);
// de 21 em diante são os dez mundos (dois lotes cada) e, no fim, os miúdos com o Agoureiro
for (let l = 0; l < LOTES.length; l++) {
  const h = document.createElement('h2'), fila = document.createElement('div'); h.textContent = l < 20 ? `Lote ${l + 1} · ${LOTES[l][0]}` : l < 40 ? `Mundo ${Math.floor((l - 20) / 2) + 1} · ${LOTES[l][0]}, parte ${l % 2 + 1}` : LOTES[l][0]; h.style.color = LOTES[l][2]; fila.className = 'fila tres'; el('inimigos').append(h, fila);
  for (let b = 0; b < (l < 40 ? 3 : l === 40 ? 2 : 1); b++) {
    const f = fichaBicho(l, b), m = modeloBicho(l, b), card = document.createElement('div'); card.className = 'card';
    // quem tem asa aberta ou rabo comprido encolhe um pouco no quadrinho, para não sair cortado
    const p = m.geo.attributes.position; let longe = 0; for (let i = 0; i < p.count; i++) longe = Math.max(longe, Math.abs(p.getX(i)), Math.abs(p.getY(i)), Math.abs(p.getZ(i))); const k = Math.min(.42 / m.r, .8 / longe);
    card.appendChild(C.retrato([[m.geo, M4().makeScale(k, k, k)]], 240, { alto: .08, dist: 4, elev: 35 })); card.insertAdjacentHTML('beforeend', `<div class="nome">${b === 2 ? '👑 ' : ''}${f[0]}</div><small>${f[6]}</small>`); fila.appendChild(card);
  }
  await respira();
}
