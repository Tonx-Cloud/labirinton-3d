// Lotes de inimigos (5 hordas cada) e o desenho de cada micro-organismo. Vale para a simulação (nomes) e para a tela (desenho).
(function(raiz){
const PI2=Math.PI*2;
// bicho: [nome, forma, raio, cor, cor escura, marca, o que faz]
const L=[
 ['Bicho Solto','Os conhecidos. Servem para aprender o mapa.','#69db7c',
  [['Coelho mutante','espinho',11,'#69db7c','#2b8a3e','','Pula e pronto.'],['Potro de capim','bacilo',9,'#ffd43b','#e67700','rastro','Corre mais.']],
  ['Galhadão','espinho',21,'#40c057','#2b8a3e','coroa','Muita vida. Se escapar, acaba.'],'Flechas fazendo parede dão conta. É o lote de juntar dinheiro.'],
 ['Casca-Grossa','Casca dura: tiro fraco quase não entra.','#adb5bd',
  [['Caracol de pedra','bacilo',12,'#ced4da','#495057','casca','A casca segura parte de cada tiro.'],['Joaninha blindada','espinho',11,'#94a3b8','#334155','casca','Mesma casca, anda em bando.']],
  ['Jabuti-morro','diatomacea',22,'#adb5bd','#343a40','coroa casca','A casca cai quando fica com metade da vida, e aí ele corre.'],'Canhão e Atirador, que batem forte de uma vez.'],
 ['Dois em Um','Morrer é só o começo.','#f783ac',
  [['Sapo de duas cabeças','dupla',11,'#f783ac','#a61e4d','','Ao morrer, vira dois menores.'],['Lagarta-de-horta','cadeia',10,'#faa2c1','#c2255c','','Cada gomo perdido sai andando sozinho.']],
  ['Sapona','ameba',23,'#f06595','#a61e4d','coroa','Solta um filhote a cada 4 segundos.'],'Canhão: a explosão pega os filhotes no nascimento.'],
 ['Fecha-Fecha','Ficam imunes por um tempo.','#74c0fc',
  [['Ouriço-folha','esporo',11,'#74c0fc','#1864ab','escudo','Imune por 2 s a cada 6 s. Brilha quando está fechado.'],['Esquilo da noz','flagelo',9,'#a5d8ff','#1971c2','rastro','Rápido, imune no primeiro segundo.']],
  ['Tatu-bolão','esporo',23,'#4dabf7','#0b4f8a','coroa escudo','Fecha por 1,5 s cada vez que perde um quarto da vida.'],'Caminho comprido: quanto mais tempo andam, mais janelas sem escudo.'],
 ['Apagadores','Desligam as suas torres.','#b197fc',
  [['Gambá fedido','ameba',12,'#b197fc','#5f3dc4','gota','Ao morrer deixa uma poça: a torre ao lado para 2 s.'],['Vaga-lume em curto','estrela',9,'#e5dbff','#7048e8','raio','Encosta numa torre e ela falha por 1 s.']],
  ['Toupeirão','polvo',23,'#845ef7','#3b1f9e','coroa raio','Pulso a cada 6 s: desliga tudo em 2 casas por 2 s.'],'Espalhar as torres fortes e ter Atirador, que fica longe do pulso.'],
 ['Febre','O calor derrete o gelo.','#ff922b',
  [['Termófilo','bacilo',11,'#ff922b','#c92a2a','chama','Gelo não deixa lento.'],['Brasa','espinho',10,'#ffa94d','#d9480f','chama','Corre quando está ferido.']],
  ['Febrão','estrela',23,'#ff6b35','#a51111','coroa chama','Onda de calor: congela as torres de Gelo por 4 s.'],'Dano bruto. Aqui o Gelo vale pouco.'],
 ['Fantasmas','Só aparecem quando querem.','#c5f6fa',
  [['Transparente','ameba',11,'#c5f6fa','#3bc9db','invisivel','Some; só é alvo perto de torre de Gelo.'],['Sombra','flagelo',10,'#99e9f2','#15aabf','invisivel rastro','Alterna 3 s visível e 2 s sumido.']],
  ['Espectro','polvo',22,'#e3fafc','#0c8599','coroa invisivel','Some e reaparece 3 casas adiante.'],'Gelo perto da entrada e perto da saída.'],
 ['Saltadores','O labirinto deixa de ser garantia.','#ffe066',
  [['Pulga','tardigrado',10,'#ffe066','#e67700','mola','Pula uma parede, uma vez só.'],['Cisco','estrela',8,'#fff3bf','#f08c00','','Minúsculo e veloz.']],
  ['Grilo-rei','tardigrado',22,'#fcc419','#b35c00','coroa mola','Pula uma parede quando perde metade da vida.'],'Parede dupla nos pontos de atalho e torres também perto da saída.'],
 ['Curandeiros','Um segura a vida do outro.','#8ce99a',
  [['Enfermeiro','ameba',11,'#8ce99a','#2b8a3e','cruz','Cura os vizinhos a cada 2 s.'],['Cacho','cacho',12,'#b2f2bb','#37b24d','','Muita vida, anda devagar.']],
  ['Hospital','cacho',23,'#51cf66','#1b6b2d','coroa cruz','Cura 2% da própria vida por segundo.'],'Concentrar dano num ponto: ou mata rápido, ou não mata.'],
 ['Biofilme','Juntos são mais fortes.','#38d9a9',
  [['Colônia','cacho',11,'#38d9a9','#087f5b','elo','Com 3 ou mais juntos, recebem metade do dano.'],['Filamento','cadeia',10,'#96f2d7','#0ca678','elo','Puxa os outros para perto.']],
  ['Tapete','ameba',24,'#20c997','#05603f','coroa elo','Escudo que cresce com cada soldado por perto.'],'Canhão, que acerta o grupo inteiro.'],
 ['Corrosivos','Atacam o seu investimento.','#e8590c',
  [['Ácido','dupla',11,'#f08c00','#7a3b00','gota','Passa ao lado e baixa 1 nível da torre por 5 s.'],['Verme','cadeia',10,'#ffc078','#a0521a','','Entope a torre: atira pela metade.']],
  ['Ferrugem','diatomacea',23,'#e8590c','#6b2400','coroa gota','Tira um nível de verdade de uma torre ao passar.'],'Muitas torres médias em vez de uma só muito cara.'],
 ['Mutantes','Aprendem com você.','#da77f2',
  [['Camaleão','espinho',11,'#da77f2','#862e9c','dna','Ganha resistência ao tipo de torre que mais bateu nele.'],['Híbrido','dupla',11,'#eebefa','#9c36b5','dna','Nasce com o poder de um lote anterior, sorteado.']],
  ['Mutante Zero','fago',24,'#cc5de8','#5f1678','coroa dna','Troca de resistência a cada 8 s.'],'Misturar torres diferentes. Quem só usa um tipo trava aqui.'],
];
// 13 a 20: receitas que misturam lotes anteriores
const mistura=(nome,tema,cor,de,soldados,chefe,como)=>L.push([nome,tema,cor,soldados,chefe,como,de]);
const pega=(lote,i,novoNome,marca,texto,cor,esc)=>{const b=L[lote-1][3][i];return[novoNome,b[1],b[2],cor||b[3],esc||b[4],marca,texto]};
const rei=(lote,novoNome,marca,texto,cor,esc)=>{const b=L[lote-1][4];return[novoNome,b[1],b[2],cor||b[3],esc||b[4],marca,texto]};
mistura('Resfriado Blindado','O primeiro lote volta de armadura.','#8ce99a','1 + 2',[pega(1,0,'Vírus de elmo','casca','Vírus com casca.'),pega(1,1,'Bactéria de colete','casca rastro','Corre e tem casca.')],rei(1,'Coronão de Aço','coroa casca','Muita vida e casca que se refaz uma vez.','#94d8a8'),'Canhão na entrada e Atirador para o chefe.');
mistura('Ninhada Fechada','Divisores que nascem imunes.','#e599f7','3 + 4',[pega(3,0,'Geminada de cisto','escudo','Os dois filhotes nascem imunes por 1 s.'),pega(4,0,'Cisto duplo','escudo','Ao abrir o escudo, se divide.','#d0bfff','#5f3dc4')],rei(3,'Matriarca Lacrada','coroa escudo','Filhotes a cada 4 s; fica imune enquanto pare.','#da77f2','#6a1b8a'),'Explosão no momento em que o escudo abre; caminho comprido.');
mistura('Apagão de Verão','Sem luz e sem gelo.','#ff8787','5 + 6',[pega(5,1,'Faísca quente','raio chama','Falha a torre e não fica lenta.','#ffa8a8','#c92a2a'),pega(6,0,'Termófilo viscoso','gota chama','Deixa poça ao morrer e ignora Gelo.')],rei(5,'Curto-circuito','coroa raio chama','Pulso maior quando fica com pouca vida.','#ff6b6b','#8b0000'),'Torres fortes longe umas das outras.');
mistura('Assombro Saltador','Somem e pulam.','#99e9f2','7 + 8',[pega(8,0,'Pulga fantasma','mola invisivel','Fica invisível enquanto pula.','#c5f6fa','#0c8599'),pega(7,1,'Sombra ligeira','invisivel rastro','Mais tempo sumida.')],rei(7,'Espectro Grilo','coroa invisivel mola','Teleporta e depois pula uma parede.'),'Gelo para revelar, e defesa distribuída até a saída.');
mistura('Plantão','Casca por fora, enfermeiro por dentro.','#63e6be','2 + 9 + 10',[pega(9,0,'Enfermeiro blindado','cruz casca','Cura e tem casca.'),pega(10,0,'Colônia firme','elo casca','Grupo com casca e meio dano.')],rei(9,'Hospital de Campanha','coroa cruz elo','Cura a horda inteira enquanto houver 5 juntos.','#38d9a9','#05603f'),'Matar o enfermeiro primeiro: Atirador com mira em quem cura.');
mistura('Ferrugem Viva','O ácido aprende.','#ffa94d','11 + 12',[pega(11,0,'Ácido mutante','gota dna','Corrói o tipo de torre que mais bateu nele.'),pega(12,0,'Camaleão azedo','dna gota','Resistência e corrosão.','#ffc078','#a0521a')],rei(11,'Ferrugem Zero','coroa gota dna','Tira nível e copia a resistência da torre que corroeu.'),'Variar torres e guardar dinheiro para reerguer níveis.');
mistura('Pandemia','Um representante de cada susto.','#ff6b6b','2, 4, 5, 8',[pega(4,0,'Cisto elétrico','escudo raio','Imune em ciclos e falha torres ao abrir.','#a5d8ff','#1864ab'),pega(8,0,'Pulga de ferro','mola casca','Pula uma parede e tem casca.','#ffd8a8','#a0521a')],rei(12,'Surto','coroa dna escudo raio','Um poder diferente a cada quarto de vida.','#ff6b6b','#7a0000'),'Tudo que você aprendeu, ao mesmo tempo.');
mistura('A Centésima','Fim da campanha. Depois disso, repete mais forte.','#ffd43b','todos',[pega(12,1,'Herdeiro','dna elo','Carrega o poder de dois lotes sorteados.','#ffe066','#b35c00'),pega(9,1,'Guarda real','elo casca cruz','Protege o chefe e cura.','#fff3bf','#e67700')],['Paciente Zero','fago',26,'#ffd43b','#8a5a00','coroa casca escudo dna raio','Três fases: casca, depois imunidade, depois apagão.'],'Só passa quem tiver caminho completo e torres de vários tipos no máximo.');

// ---------- desenho ----------
function carinha(g,r,bravo){for(const s of[-1,1]){g.beginPath();g.arc(s*r*.34,-r*.14,r*.26,0,PI2);g.fillStyle='#fff';g.fill();g.lineWidth=1;g.strokeStyle='#0b1015';g.stroke();g.beginPath();g.arc(s*r*.34,-r*.12,r*.13,0,PI2);g.fillStyle='#111';g.fill()}
 g.strokeStyle='#111';g.lineCap='round';g.lineWidth=Math.max(1.4,r*.11);if(bravo){for(const s of[-1,1]){g.beginPath();g.moveTo(s*r*.66,-r*.55);g.lineTo(s*r*.12,-r*.34);g.stroke()}g.fillStyle='#2b0000';g.beginPath();g.arc(0,r*.3,r*.34,0,Math.PI);g.fill()}else{g.beginPath();g.arc(0,r*.2,r*.25,.15*Math.PI,.85*Math.PI);g.stroke()}}
function corpo(g,forma,r,cor,esc,t){
 const gr=g.createRadialGradient(-r*.4,-r*.4,1,0,0,r*1.3);gr.addColorStop(0,'#fff');gr.addColorStop(.3,cor);gr.addColorStop(1,esc);
 const pinta=()=>{g.fillStyle=gr;g.fill();g.lineWidth=1.6;g.strokeStyle='#0b1015';g.stroke()};
 const bola=(x,y,q)=>{g.beginPath();g.arc(x,y,q,0,PI2);pinta()};
 const perna=(x1,y1,x2,y2,w)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=esc;g.lineWidth=w;g.lineCap='round';g.stroke()};
 const onda=(amp,n,v)=>{g.beginPath();for(let i=0;i<=48;i++){const a=i*PI2/48,q=r*(1+amp*Math.sin(n*a+t*v)+amp*.6*Math.sin((n+2)*a-t*3));g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.closePath();pinta()};
 if(forma==='espinho'){for(let i=0;i<11;i++){const a=t*.7+i*PI2/11,q=r*(1.36+.07*Math.sin(t*6+i*2));perna(Math.cos(a)*r*.8,Math.sin(a)*r*.8,Math.cos(a)*q,Math.sin(a)*q,r*.18);g.beginPath();g.arc(Math.cos(a)*q,Math.sin(a)*q,r*.17,0,PI2);g.fillStyle=cor;g.fill()}bola(0,0,r)}
 else if(forma==='bacilo'){g.beginPath();g.roundRect(-r*1.45,-r*.85,r*2.9,r*1.7,r*.85);pinta()}
 else if(forma==='ameba')onda(.13,3,2.4);
 else if(forma==='esporo'){g.beginPath();g.ellipse(0,0,r*1.05,r*1.2,0,0,PI2);pinta();g.fillStyle='#ffffff44';for(const[x,y]of[[-.6,.55],[.55,.6],[0,-.85],[.7,-.35]]){g.beginPath();g.arc(x*r,y*r,r*.13,0,PI2);g.fill()}}
 else if(forma==='flagelo'){g.strokeStyle=esc;g.lineWidth=2;g.beginPath();for(let k=0;k<12;k++){const x=-r-k*r*.16,y=Math.sin(k*.8-t*14)*r*.35*(k/8);g[k?'lineTo':'moveTo'](x,y)}g.stroke();bola(0,0,r)}
 else if(forma==='dupla'){bola(-r*.55,0,r*.85);bola(r*.55,0,r*.85)}
 else if(forma==='cadeia'){for(let i=3;i>=1;i--)bola(-i*r*.85,Math.sin(t*6+i)*r*.2,r*(.8-i*.1));bola(0,0,r)}
 else if(forma==='cacho'){for(const[x,y]of[[-.75,-.45],[.75,-.4],[-.65,.6],[.7,.55],[0,-.85]])bola(x*r,y*r,r*.55);bola(0,0,r*.85)}
 else if(forma==='estrela'){g.beginPath();for(let i=0;i<16;i++){const a=t*1.4+i*PI2/16,q=i%2?r*.85:r*1.45;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.closePath();pinta()}
 else if(forma==='diatomacea'){g.beginPath();for(let i=0;i<8;i++){const a=i*PI2/8+PI2/16;g[i?'lineTo':'moveTo'](Math.cos(a)*r*1.18,Math.sin(a)*r*1.18)}g.closePath();pinta();for(let i=0;i<8;i++){const a=i*PI2/8+PI2/16;perna(Math.cos(a)*r*.8,Math.sin(a)*r*.8,Math.cos(a)*r*1.12,Math.sin(a)*r*1.12,2)}}
 else if(forma==='polvo'){for(let i=0;i<6;i++){const x=-r*.75+i*r*.3;g.beginPath();g.moveTo(x,r*.5);g.quadraticCurveTo(x+Math.sin(t*5+i)*r*.35,r*1.1,x+Math.sin(t*5+i+1)*r*.25,r*1.55);g.strokeStyle=esc;g.lineWidth=r*.2;g.lineCap='round';g.stroke()}bola(0,0,r)}
 else if(forma==='tardigrado'){for(const x of[-.75,-.25,.25,.75]){perna(x*r,r*.5,x*r+Math.sin(t*8+x*9)*r*.15,r*1.2,r*.26)}g.beginPath();g.ellipse(0,0,r*1.2,r*.95,0,0,PI2);pinta()}
 else if(forma==='fago'){for(const s of[-1,1]){perna(0,r*1.1,s*r*1.1,r*1.35,r*.12);perna(s*r*1.1,r*1.35,s*r*1.3,r*1.75,r*.12);perna(0,r*1.1,s*r*.55,r*1.75,r*.12)}g.beginPath();g.rect(-r*.22,r*.6,r*.44,r*.6);pinta();g.beginPath();for(let i=0;i<6;i++){const a=i*PI2/6-PI2/4;g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}g.closePath();pinta()}
}
// ---------- quem tem nome de bicho sai com cara desse bicho (o resto continua micro-organismo) ----------
const animalDe=n=>/^Pulga/.test(n)?'pulga':/Grilo/.test(n)?'grilo':/^Verme/.test(n)?'verme':/^Camaleão/.test(n)?'camaleao':null;
function animal(g,qual,r,cor,esc,t,bravo){
 const gr=g.createRadialGradient(-r*.4,-r*.4,1,0,0,r*1.7);gr.addColorStop(0,'#fff');gr.addColorStop(.25,cor);gr.addColorStop(1,esc);
 const oval=(x,y,a,b,gira=0,f=gr)=>{g.beginPath();g.ellipse(x*r,y*r,a*r,b*r,gira,0,PI2);g.fillStyle=f;g.fill();g.lineWidth=1.5;g.strokeStyle='#0b1015';g.stroke()};
 const risco=(p,w,c=esc)=>{g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*r,y*r));g.lineCap=g.lineJoin='round';g.strokeStyle='#0b1015';g.lineWidth=w*r+2.2;g.stroke();g.strokeStyle=c;g.lineWidth=w*r;g.stroke()};
 const forma=(p,f=gr)=>{g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*r,y*r));g.closePath();g.fillStyle=f;g.fill();g.lineJoin='round';g.lineWidth=1.5;g.strokeStyle='#0b1015';g.stroke()};
 const olho=(x,y,q)=>{oval(x,y,q,q,0,'#fff');oval(x+q*.3,y+q*.08,q*.52,q*.52,0,'#111');if(bravo)risco([[x-q*1.2,y-q*1.5],[x+q*1.2,y-q*.8]],.1,'#111')};
 const m=Math.sin(t*8)*.1;
 if(qual==='pulga'){
  risco([[-.3,.3],[-1.55,-.55-m],[-1.25,1.32],[-.75,1.38]],.2);risco([[.1,.6],[-.15+m,1.34],[.2+m,1.38]],.13);risco([[.55,.5],[.85-m,1.3],[1.2-m,1.34]],.13);
  oval(-.2,0,1.02,.9,-.25);for(const x of[-.65,-.25,.15]){g.beginPath();g.ellipse(x*r,0,r*.22,r*.82,-.25,-1.3,1.3);g.strokeStyle=esc;g.lineWidth=1.8;g.stroke()}
  for(const x of[-.7,-.25,.2])risco([[x,-.82],[x-.2,-1.12]],.06);
  oval(.88,-.12,.55,.52);risco([[1.12,.18],[1.36,.72],[1.22,1.02]],.11);risco([[.92,-.58],[1.12,-1.02],[1.45,-1.08]],.07);olho(1.04,-.22,.24);
 }else if(qual==='grilo'){
  risco([[-.25,.3],[-1.45,-.85-m],[-1.65,1.3],[-1.2,1.36]],.19);risco([[.05,.55],[-.2+m,1.32],[.15+m,1.36]],.12);risco([[.6,.5],[.95-m,1.3],[1.3-m,1.34]],.12);
  risco([[-1.3,.15],[-2,-.05]],.09);risco([[-1.3,.35],[-2,.5]],.09);oval(-.35,.2,1.15,.55);oval(-.55,-.08,1.05,.28,.08,'#fff1c2bb');
  risco([[.75,-.8],[.35,-1.75],[-.75,-1.85-m],[-1.7,-1.35]],.06);risco([[1.05,-.8],[1,-1.95],[0,-2.3-m],[-1.15,-2.1]],.06);
  oval(.72,-.2,.7,.68);olho(.66,-.36,.23);olho(1.14,-.32,.2);risco([[.75,.18],[.95,.3],[1.15,.2]],.07,'#2b0000');
 }else if(qual==='verme'){
  const p=[[-1.85,.85],[-1.45,1],[-1,.92],[-.55,1],[-.12,.82],[.14,.45],[.28,0]];
  p.forEach(([x,y],i)=>{const q=.3+i*.038,o=y+Math.sin(t*6+i)*.09;oval(x,o,q,q);g.beginPath();g.ellipse((x+.06)*r,o*r,r*q*.35,r*q*.93,i>4?.8:0,-1.5,1.5);g.strokeStyle=esc;g.lineWidth=1.6;g.stroke()});
  oval(.45,-.52,.72,.68);olho(.3,-.72,.24);olho(.82,-.68,.22);oval(.66,-.18,.26,.2,0,'#3a0610');for(const x of[.52,.66,.8])forma([[x-.06,-.34],[x+.06,-.34],[x,-.18]],'#fff');
 }else{
  const c=[];for(let i=0;i<=26;i++){const a=i*.27,q=.82*(1-i/31);c.push([-1.45-Math.sin(a)*q,.55-Math.cos(a)*q])}risco([[-.9,-.1],...c],.24,cor);
  for(const x of[-.7,.5]){risco([[x,.4],[x-.2,1.05],[x+.05,1.34]],.19);risco([[x+.25,.4],[x+.45,1.05],[x+.7,1.32]],.19)}
  for(const[x,y]of[[-.8,-.34],[-.4,-.52],[.02,-.54],[.42,-.42]])forma([[x-.18,y+.14],[x,y-.34],[x+.18,y+.14]],esc);
  oval(-.15,.12,1.05,.66);for(const x of[-.65,-.2,.25])risco([[x,-.34],[x+.14,.45]],.09,'#ffffff55');
  forma([[.45,-.2],[.5,-.85],[1.05,-1.35],[1.3,-.7],[1.95,-.18],[1.85,.18],[1,.42]]);risco([[1.2,.14],[1.9,.04]],.06,'#2b0000');risco([[1.9,.08],[2.3,.24],[2.24,.42]],.09,'#ff5c7a');
  oval(1.16,-.38,.4,.4);oval(1.16,-.38,.27,.27,0,'#fff');oval(1.26,-.36,.13,.13,0,'#111');if(bravo)risco([[.72,-.92],[1.62,-.68]],.11,'#111');
 }
}
function bicho(g,b,t){
 const[,forma,r,cor,esc,marcas]=b,tem=m=>marcas.split(' ').includes(m);
 g.save();if(tem('mola'))g.translate(0,-Math.abs(Math.sin(t*4))*8);
 if(tem('rastro')){g.strokeStyle=cor+'88';g.lineWidth=2;for(const y of[-.5,0,.5]){g.beginPath();g.moveTo(-r*1.7,y*r);g.lineTo(-r*2.6,y*r);g.stroke()}}
 if(tem('chama')){for(let i=0;i<5;i++){const x=-r+i*r*.5,h=r*(1.5+.35*Math.sin(t*9+i*2));g.beginPath();g.moveTo(x-r*.3,-r*.4);g.quadraticCurveTo(x,-h,x+r*.3,-r*.4);g.fillStyle=i%2?'#ffd43b':'#ff6b35';g.fill()}}
 g.globalAlpha=tem('invisivel')?.3+.3*Math.abs(Math.sin(t*2)):1;
 const qual=animalDe(b[0]);if(qual)animal(g,qual,r,cor,esc,t,tem('coroa'));else{corpo(g,forma,r,cor,esc,t);carinha(g,r,tem('coroa'))}g.globalAlpha=1;
 if(tem('casca')){g.strokeStyle='#dee2e6';g.lineWidth=3.5;for(const a of[.1,1.7,3.3,4.9]){g.beginPath();g.arc(0,0,r*1.28,a,a+1);g.stroke()}}
 if(tem('escudo')){g.beginPath();g.arc(0,0,r*(1.55+.05*Math.sin(t*5)),0,PI2);g.fillStyle='#74c0fc22';g.fill();g.strokeStyle='#a5d8ff';g.lineWidth=2.5;g.stroke()}
 if(tem('gota')){g.fillStyle=cor;for(const[x,y]of[[-1.3,.9],[1.2,1.05],[.2,1.45]]){const d=((t+x)%1)*4;g.beginPath();g.arc(x*r,y*r+d,r*.17,0,PI2);g.fill()}}
 if(tem('raio')){for(const s of[-1,1]){g.beginPath();g.moveTo(s*r*1.55,-r*.8);g.lineTo(s*r*1.2,-r*.05);g.lineTo(s*r*1.5,-r*.05);g.lineTo(s*r*1.15,r*.75);g.strokeStyle=Math.sin(t*12+s)>0?'#ffe066':'#fff';g.lineWidth=2.5;g.stroke()}}
 if(tem('cruz')){g.fillStyle='#fff';g.beginPath();g.arc(r*1.05,-r*.9,r*.45,0,PI2);g.fill();g.fillStyle='#e03131';g.fillRect(r*.93,-r*1.22,r*.24,r*.64);g.fillRect(r*.73,-r*1.02,r*.64,r*.24)}
 if(tem('elo')){for(let i=0;i<3;i++){const a=t+i*PI2/3,x=Math.cos(a)*r*1.75,y=Math.sin(a)*r*1.35;g.strokeStyle=cor+'aa';g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.lineTo(x,y);g.stroke();g.beginPath();g.arc(x,y,r*.22,0,PI2);g.fillStyle=cor;g.fill()}}
 if(tem('dna')){g.lineWidth=1.8;for(const[fase,c]of[[0,'#fff'],[Math.PI,cor]]){g.strokeStyle=c;g.beginPath();for(let k=0;k<=14;k++){const y=-r+k*r/7,x=r*1.6+Math.sin(k*.7+t*4+fase)*r*.25;g[k?'lineTo':'moveTo'](x,y)}g.stroke()}}
 if(tem('coroa')){const b0=-r*1.05;g.beginPath();g.moveTo(-r*.5,b0);g.lineTo(-r*.6,b0-r*.55);g.lineTo(-r*.22,b0-r*.26);g.lineTo(0,b0-r*.65);g.lineTo(r*.22,b0-r*.26);g.lineTo(r*.6,b0-r*.55);g.lineTo(r*.5,b0);g.closePath();g.fillStyle='#ffd43b';g.fill();g.lineWidth=1.4;g.strokeStyle='#3b2c00';g.stroke()}
 g.restore();
}
raiz.LOTES=L;raiz.desenhaBicho=bicho;raiz.animalDe=animalDe;
})(globalThis);
