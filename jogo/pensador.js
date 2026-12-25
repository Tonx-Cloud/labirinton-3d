// Robô pensador: a pose da estátua, parada, e outras animadas que entram de vez em quando, sorteadas.
const PENSADOR=`<svg class="pensador" viewBox="0 0 240 220" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M38 214 L52 176 L92 164 L124 180 L130 214 Z" fill="#59636e" stroke="#2f363d" stroke-width="4"/>
<path d="M92 160 L156 142" stroke="#1c7ed6" stroke-width="30"/><path d="M92 160 L156 142" stroke="#74c0fc" stroke-width="20"/>
<path d="M156 142 L152 196" stroke="#1c7ed6" stroke-width="26"/><path d="M156 142 L152 196" stroke="#74c0fc" stroke-width="16"/>
<path d="M146 204 H178" stroke="#1c7ed6" stroke-width="18"/>
<path d="M90 152 L112 100" stroke="#1c7ed6" stroke-width="52"/><path d="M90 152 L112 100" stroke="#a5d8ff" stroke-width="40"/>
<g transform="rotate(14 136 62)"><path d="M132 36 V16" stroke="#1c7ed6" stroke-width="5"/><circle class="luz" cx="132" cy="13" r="7" fill="#ffd43b"/>
<rect x="104" y="34" width="66" height="54" rx="17" fill="#a5d8ff" stroke="#1c7ed6" stroke-width="6"/>
<circle cx="135" cy="58" r="9" fill="#fff"/><circle cx="158" cy="58" r="9" fill="#fff"/><circle cx="138" cy="55" r="4.5" fill="#10161d"/><circle cx="161" cy="55" r="4.5" fill="#10161d"/>
<path d="M138 75 H156" stroke="#10161d" stroke-width="4"/></g>
<path d="M110 106 L156 138 L148 96" stroke="#1c7ed6" stroke-width="22"/><path d="M110 106 L156 138 L148 96" stroke="#d0ebff" stroke-width="13"/>
<circle cx="147" cy="94" r="12" fill="#d0ebff" stroke="#1c7ed6" stroke-width="5"/><circle cx="156" cy="138" r="8" fill="#1c7ed6"/>
<circle class="pt" cx="186" cy="50" r="6" fill="#fff"/><circle class="pt" cx="204" cy="34" r="9" fill="#fff"/><circle class="pt" cx="224" cy="14" r="12" fill="#fff"/></svg>`;
const POSES=(()=>{
 const A='#1c7ed6',B='#74c0fc',C='#a5d8ff',M='#d0ebff';
 const tubo=(d,w,cor=B)=>`<path d="${d}" stroke="${A}" stroke-width="${w}"/><path d="${d}" stroke="${cor}" stroke-width="${w-10}"/>`;
 const pedra='<path d="M38 214 L52 176 L92 164 L124 180 L130 214 Z" fill="#59636e" stroke="#2f363d" stroke-width="4"/>';
 const perna=tubo('M92 160 L156 142',30)+tubo('M156 142 L152 196',26)+`<path d="M146 204 H178" stroke="${A}" stroke-width="18"/>`;
 const tronco=tubo('M90 152 L112 100',52,C);
 const cabeca=(cima=0)=>`<path d="M132 36 V16" stroke="${A}" stroke-width="5"/><circle class="luz" cx="132" cy="13" r="7" fill="#ffd43b"/><rect x="104" y="34" width="66" height="54" rx="17" fill="${C}" stroke="${A}" stroke-width="6"/><g class="rosto"><circle cx="135" cy="58" r="9" fill="#fff"/><circle cx="158" cy="58" r="9" fill="#fff"/><g class="${cima?'olha':''}"><circle cx="138" cy="${cima?52:55}" r="4.5" fill="#10161d"/><circle cx="161" cy="${cima?52:55}" r="4.5" fill="#10161d"/></g><path d="M138 75 H156" stroke="#10161d" stroke-width="4"/></g>`;
 // cabeça em cubo para o giro: quatro faces deslocadas um quarto de volta e a tampa vista um pouco de cima
 const face=(k,miolo,cor)=>`<g class="face" style="animation-delay:calc(var(--volta)*${-k/4})"><rect x="107" y="38" width="60" height="52" rx="5" fill="${cor}" stroke="${A}" stroke-width="5"/>${miolo}</g>`;
 const lado=`<circle cx="137" cy="64" r="11" fill="${M}" stroke="${A}" stroke-width="4"/><circle cx="137" cy="64" r="3.5" fill="${A}"/>`;
 const cubo=(veloz='')=>`<g class="cubo${veloz}">`+
  face(0,'<circle cx="124" cy="60" r="9" fill="#fff"/><circle cx="150" cy="60" r="9" fill="#fff"/><circle cx="126" cy="58" r="4.5" fill="#10161d"/><circle cx="152" cy="58" r="4.5" fill="#10161d"/><path d="M126 77 H150" stroke="#10161d" stroke-width="4"/>',C)+
  face(1,lado,B)+face(2,`<path d="M121 54 H153 M121 64 H153 M121 74 H153" stroke="${A}" stroke-width="4"/>`,C)+face(3,lado,B)+
  `<g transform="translate(137 38) scale(1 .26)"><rect class="topo" x="-30" y="-30" width="60" height="60" rx="5" fill="${M}" stroke="${A}" stroke-width="7"/></g><path d="M137 38 V16" stroke="${A}" stroke-width="5"/><circle class="luz" cx="137" cy="13" r="7" fill="#ffd43b"/></g>`;
 const braco=(d,x,y)=>tubo(d,22,M)+`<circle cx="${x}" cy="${y}" r="12" fill="${M}" stroke="${A}" stroke-width="5"/>`;
 const pontos='<circle class="pt" cx="190" cy="50" r="6" fill="#fff"/><circle class="pt" cx="207" cy="34" r="9" fill="#fff"/><circle class="pt" cx="226" cy="14" r="12" fill="#fff"/>';
 const fumaca=(x,y,lado)=>[0,1,2].map(i=>`<circle class="fumo" style="animation-delay:${i*.45}s;--lado:${lado}" cx="${x}" cy="${y}" r="${13+i*3}" fill="#fff" stroke="#adb5bd" stroke-width="2"/>`).join('');
 const lampada=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-17 -15 l-7 -6 M0 -22 v-9 M17 -15 l7 -6" stroke="#ffd43b" stroke-width="4"/><circle r="13" fill="#ffe066" stroke="#f08c00" stroke-width="3"/><rect x="-6" y="11" width="12" height="10" rx="3" fill="#868e96"/></g>`;
 // a tira de símbolos sobe e para na última casa, que é a lâmpada
 const rolo=(x,extra)=>{const fig=['●','★','$','?','7','✚','♥'];let t='';for(let i=0;i<20;i++)t+=`<text x="13" y="${i*30+23}" text-anchor="middle" font-size="22" font-weight="900" fill="#10161d">${fig[i%fig.length]}</text>`;
  t+=`<g transform="translate(13 ${20*30+13}) scale(.62)"><circle r="13" fill="#ffe066" stroke="#f08c00" stroke-width="4"/><rect x="-6" y="11" width="12" height="10" rx="3" fill="#868e96"/></g>`;
  return `<rect x="${x}" y="41" width="28" height="32" rx="7" fill="#fff" stroke="#1c7ed6" stroke-width="3"/><svg x="${x+1}" y="42" width="26" height="30" viewBox="0 0 26 30"><g class="rolo${extra}">${t}</g></svg>`};
 const svg=m=>`<svg class="pensador" viewBox="0 0 240 220" fill="none" stroke-linecap="round" stroke-linejoin="round">${m}</svg>`;
 return [
  // bate a mão na testa
  svg(pedra+perna+tronco+`<g class="sacode">${cabeca()}</g>`+`<g class="quadro1">${braco('M110 106 L150 142 L188 126',190,124)}</g><g class="quadro2">${braco('M110 106 L168 104 L172 58',168,54)}<path d="M184 40 l14 -10 M188 56 h18 M178 28 l5 -16" stroke="#ffd43b" stroke-width="6"/></g>`+pontos),
  // pernas cruzadas, balançando o pé
  svg(pedra+tubo('M92 162 L150 158',28)+tubo('M150 158 L150 202',24)+`<path d="M144 208 H172" stroke="${A}" stroke-width="16"/>`+`<g class="balanco">${tubo('M150 134 L196 164',24)}<path d="M194 172 L214 160" stroke="${A}" stroke-width="16"/></g>`+tubo('M92 156 L150 134',28)+tronco+`<g transform="rotate(10 136 62)">${cabeca()}</g>`+braco('M110 106 L148 130 L147 98',147,94)+pontos),
  // procurando lá em cima, com a mão de viseira
  svg(pedra+perna+tronco+`<g class="procura">${cabeca(1)}${braco('M110 106 L96 62 L124 34',130,33)}</g>`+'<text class="duvida" x="192" y="52" font-size="52" font-weight="900" fill="#ffd43b">?</text>'),
  // o teto da cabeça explode
  svg(pedra+perna+tronco+`<g class="treme"><rect x="104" y="38" width="66" height="50" rx="14" fill="${C}" stroke="${A}" stroke-width="6"/><circle cx="135" cy="58" r="11" fill="#fff"/><circle cx="158" cy="58" r="11" fill="#fff"/><circle cx="135" cy="58" r="4" fill="#10161d"/><circle cx="158" cy="58" r="4" fill="#10161d"/><ellipse cx="147" cy="77" rx="8" ry="6" fill="#10161d"/></g>`+braco('M110 106 L156 138 L188 130',192,128)+'<g class="estouro"><path d="M137 -14 L148 14 L178 -4 L165 24 L198 28 L166 40 L184 62 L150 46 L137 66 L124 46 L90 62 L108 40 L76 28 L109 24 L96 -4 L126 14 Z" fill="#ff922b" stroke="#ffd43b" stroke-width="5"/></g>'+`<g class="tampa"><path d="M104 44 Q104 28 124 28 H150 Q170 28 170 44 Z" fill="${C}" stroke="${A}" stroke-width="6"/><path d="M137 28 V12" stroke="${A}" stroke-width="5"/><circle cx="137" cy="9" r="7" fill="#ffd43b"/></g>`),
  // cabeça girando
  svg(pedra+perna+tronco+`${cubo()}`+braco('M110 106 L156 138 L188 130',192,128)+pontos),
  // cabeça girando e fumaça saindo das orelhas
  svg(pedra+perna+tronco+`${cubo(' rapido')}`+fumaca(100,62,-1)+fumaca(174,62,1)+braco('M110 106 L156 138 L188 130',192,128)),
  // olhos girando feito caça-níquel até pararem em duas lâmpadas
  svg(pedra+perna+tronco+`<path d="M137 30 V10" stroke="${A}" stroke-width="5"/><circle class="luz" cx="137" cy="7" r="7" fill="#ffd43b"/><rect x="96" y="28" width="82" height="64" rx="18" fill="${C}" stroke="${A}" stroke-width="6"/>`+rolo(105,'')+rolo(141,' atrasa')+`<path d="M122 82 H152" stroke="#10161d" stroke-width="4"/>`+braco('M110 106 L156 138 L148 100',147,98)+`<g class="ideia">${lampada(72,30)}${lampada(208,30)}</g>`)
 ];
})()
// uma face a cada 1/16 de volta: posição pelo seno, largura pelo cosseno; de costas ela some
const QUADROS='@keyframes face{'+Array.from({length:17},(_,i)=>{const a=i*Math.PI/8,c=Math.cos(a);return `${i*6.25}%{transform:translateX(${(30*Math.sin(a)).toFixed(1)}px) scaleX(${Math.max(c,.001).toFixed(3)});opacity:${c>.05?1:0}}`}).join('')+'}';
document.head.insertAdjacentHTML('beforeend',`<style>.pensador .quadro2{opacity:0;animation:q2 1.3s steps(1) infinite}.pensador .quadro1{animation:q1 1.3s steps(1) infinite}.pensador .sacode{transform-origin:136px 88px;animation:sacode 1.3s infinite}.pensador .balanco{transform-origin:150px 134px;animation:balanco 1.1s ease-in-out infinite}.pensador .procura{transform-origin:118px 96px;animation:procura 3s ease-in-out infinite}.pensador .olha{animation:olha 1.5s ease-in-out infinite}.pensador .duvida{animation:pensaPt 1.2s infinite}@keyframes q1{0%{opacity:1}50%{opacity:0}}@keyframes q2{0%{opacity:0}50%{opacity:1}}@keyframes sacode{0%,49%,75%,100%{transform:rotate(0)}55%{transform:rotate(-12deg)}65%{transform:rotate(6deg)}}@keyframes balanco{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(12deg)}}@keyframes procura{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(14deg)}}@keyframes olha{0%,100%{transform:translateX(-4px)}50%{transform:translateX(3px)}}.pensador .cubo{--volta:1.6s}.pensador .cubo.rapido{--volta:.95s}.pensador .face{transform-origin:137px 64px;animation:face var(--volta) linear infinite}.pensador .topo{animation:topo var(--volta) linear infinite}@keyframes topo{to{transform:rotate(-360deg)}}${QUADROS}.pensador .tampa{transform-origin:137px 40px;animation:tampa 2.6s ease-out infinite}.pensador .estouro{opacity:0;transform-origin:137px 34px;animation:estouro 2.6s ease-out infinite}.pensador .treme{animation:treme .12s linear infinite}@keyframes tampa{0%,32%{transform:translate(0,0) rotate(0)}48%{transform:translate(-14px,-58px) rotate(-38deg)}72%{transform:translate(-18px,-52px) rotate(-52deg)}90%,100%{transform:translate(0,0) rotate(0)}}@keyframes estouro{0%,31%{opacity:0;transform:scale(.2)}40%{opacity:1;transform:scale(1.15)}68%,100%{opacity:0;transform:scale(1.5)}}@keyframes treme{0%,100%{transform:translateX(-2px)}50%{transform:translateX(2px)}}.pensador .fumo{opacity:0;animation:fumo 1.35s ease-out infinite}@keyframes fumo{0%{opacity:.95;transform:translate(0,0) scale(.3)}100%{opacity:0;transform:translate(calc(var(--lado)*66px),-52px) scale(1.7)}}.pensador .rolo{animation:rolo 4.8s cubic-bezier(.2,.6,.3,1) infinite}.pensador .rolo.atrasa{animation-name:rolo2}@keyframes rolo{0%{transform:translateY(0)}55%,100%{transform:translateY(-600px)}}@keyframes rolo2{0%{transform:translateY(0)}68%,100%{transform:translateY(-600px)}}.pensador .ideia{opacity:0;animation:ideia 4.8s infinite}@keyframes ideia{0%,68%{opacity:0}72%,100%{opacity:1}}</style>`);
let atual=-1,ate=0,parado=false;
// devolve o desenho novo quando é hora de trocar, ou null: depois de cada animação ele fica um tempo quieto
export function pose(agora,comeca){if(!comeca&&agora<ate)return null;if(comeca||!parado){parado=true;ate=agora+(comeca?2500:4000)+Math.random()*4000;return PENSADOR}
 parado=false;let i;do{i=Math.floor(Math.random()*POSES.length)}while(i===atual);atual=i;ate=agora+5200;return POSES[i]}
export{PENSADOR,POSES};
// ---------- botões: todo toque responde na hora; se a resposta demora, o botão fica em "aguarde" e não aceita outro ----------
// usa atributos, e não classes, porque a tela reescreve as classes dos botões várias vezes por segundo
document.head.insertAdjacentHTML('beforeend', `<style>button:active{scale:.9;filter:brightness(1.5)}button[data-tocou]{animation:toque .3s ease-out}@keyframes toque{35%{scale:.88;filter:brightness(1.8)}}
button[data-aguarde]{pointer-events:none;animation:aguarda .8s ease-in-out infinite}@keyframes aguarda{50%{filter:brightness(.55)}}
button[data-aguarde]::after{content:'';position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-15px;border:3px solid #ffffff55;border-top-color:#fff;border-radius:50%;animation:gira-aguarde .7s linear infinite;pointer-events:none}@keyframes gira-aguarde{to{rotate:360deg}}
button[data-calculando]{animation:calcula 1s ease-in-out infinite}@keyframes calcula{0%,100%{box-shadow:0 0 0 0 #ffd43bee;scale:1}50%{box-shadow:0 0 0 7px #ffd43b00;scale:1.1}}</style>`);
let tocado = null, quando = 0;
addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; tocado = b; quando = performance.now(); delete b.dataset.tocou; void b.offsetWidth; b.dataset.tocou = 1; setTimeout(() => delete b.dataset.tocou, 300); }, true);
addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && b._espera) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
export function comEspera(promessa) { const b = performance.now() - quando < 800 ? tocado : null; if (!b || b.id === 'b-start') return promessa; quando = 0; // o play fica livre: o segundo toque liga o contínuo
  b._espera = true; const t = setTimeout(() => { if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.dataset.aguarde = 1; }, 200);
  return promessa.finally(() => { b._espera = false; clearTimeout(t); delete b.dataset.aguarde; }); }
