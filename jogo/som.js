// Sons gerados na hora pelo navegador, sem nenhum arquivo de áudio.
import{evolucao}from'./timbres.js';
import{guarda}from'./ligacao.js';
let AC=null,mestre=null,ruidoBuf=null,somLigado=false,ultimo={},abafa=1;
const nivel=id=>document.getElementById(id).value/100;
export function ligarSom(liga){
 if(!AC){AC=new AudioContext();mestre=AC.createGain();mestre.connect(AC.destination);ruidoBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=ruidoBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 somLigado=liga;if(liga)AC.resume();aplicaVolumes();
 const b=document.getElementById('b-som');b.textContent=liga?'🔊 Som':'🔇 Som';b.className=liga?'on':'';
}
// música de fundo: ponha o arquivo em musica/ e o nome dele aqui; vazio, o controle fica escondido
const MUSICAS=['floresta-A.mp3','floresta-B.mp3','floresta-C.mp3','floresta-D.mp3'];let vez=0;/* tocam em rodízio */let musica=null,ganhoMusica=null;
function aplicaVolumes(){
 if(!AC)return;mestre.gain.value=somLigado?nivel('vol')*abafa:0;if(!MUSICAS.length)return;
 // passa pelo mesmo AudioContext porque o iPhone ignora o volume de um áudio comum
 if(!musica){const faixa=()=>new URL('../musica/'+MUSICAS[vez%MUSICAS.length],import.meta.url);musica=new Audio(faixa());musica.onended=()=>{vez++;musica.src=faixa();musica.play().catch(()=>{})};ganhoMusica=AC.createGain();AC.createMediaElementSource(musica).connect(ganhoMusica).connect(AC.destination)}
 ganhoMusica.gain.value=nivel('vol-musica')*abafa;if(somLigado&&nivel('vol-musica')>0&&!document.hidden)musica.play().catch(()=>{});else musica.pause();
}
document.addEventListener('visibilitychange',aplicaVolumes);
function controle(id,muda,solta=()=>{}){const q=document.getElementById(id),n=q.nextElementSibling,mostra=()=>{n.textContent=q.value+'%';q.style.setProperty('--v',q.value+'%')};q.value=guarda.le(id)??q.value;mostra();q.oninput=()=>{mostra();guarda.poe(id,q.value);muda()};q.onchange=()=>{q.blur();solta()}}
function nota(f1,f2,dur,tipo='sine',vol=.3,quando=0){const t=AC.currentTime+quando,o=AC.createOscillator(),g=AC.createGain();o.type=tipo;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(mestre);o.start(t);o.stop(t+dur)}
function chiado(dur,corte,vol=.3,quando=0,tipo='lowpass'){const t=AC.currentTime+quando,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ruidoBuf;f.type=tipo;f.frequency.value=corte;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(mestre);s.start(t,Math.random()*.5);s.stop(t+dur)}
const SONS={
 arrow:()=>{nota(900,300,.07,'triangle',.12);chiado(.03,3000,.08,0,'highpass')},
 gun:()=>chiado(.04,1800,.14),
 ice:()=>{nota(1800,2400,.18,'sine',.08);nota(2400,1600,.22,'sine',.06,.05)},
 cannon:()=>{nota(140,40,.28,'sine',.5);chiado(.25,600,.35)},
 sniper:()=>{chiado(.12,2500,.3,0,'highpass');nota(500,80,.16,'sawtooth',.14)},
 push:()=>{chiado(.24,700,.32,0,'bandpass');nota(260,640,.2,'sine',.09)},
 magia:()=>{chiado(.06,6000,.5,0,'highpass');nota(1200,1200,.05,'square',.2);[523,659,784,988,1319,1568,2093].forEach((f,i)=>nota(f,f*1.02,.3,'sine',.14,.35+i*.11))},
 morte:()=>{nota(420,70,.14,'square',.12);chiado(.09,900,.22)},
 constroi:()=>{nota(180,90,.12,'sine',.5);chiado(.06,1200,.25);nota(600,600,.05,'square',.08,.09)},
 funde:()=>{nota(90,880,.55,'sawtooth',.18);nota(180,1760,.55,'sine',.14);chiado(.55,900,.1,0,'bandpass');nota(160,35,.5,'sine',.6,.55);chiado(.35,1500,.35,.55);[784,988,1175,1568,2093].forEach((f,i)=>nota(f,f,.45,'triangle',.16,.62+i*.06))},
 gelo:()=>{chiado(.7,5000,.25,0,'highpass');[2093,1760,1568,1319].forEach((f,i)=>nota(f,f*.98,.3,'sine',.14,i*.09))},
 bomba:()=>{nota(110,28,.9,'sine',.7);chiado(.8,500,.5);chiado(.3,3000,.2,0,'highpass')},
 turbo:()=>{nota(200,900,.35,'sawtooth',.2);[660,880,1100].forEach((f,i)=>nota(f,f*1.5,.12,'square',.12,.3+i*.09))},
 mage:()=>{nota(330,247,.2,'sine',.06);nota(495,370,.2,'sine',.04,.04)},
 coracao:()=>[784,1047,1319].forEach((f,i)=>nota(f,f,.22,'sine',.2,i*.09)),
 maldicao:()=>{nota(520,130,.45,'sawtooth',.14);nota(390,98,.5,'sine',.14,.05)},
 evolui:()=>[523,659,784,1047].forEach((f,i)=>nota(f,f,.16,'triangle',.25,i*.07)),
 suga:()=>{nota(55,620,2.5,'sawtooth',.1);nota(110,1240,2.5,'sine',.12);chiado(2.5,800,.13,0,'bandpass');for(let i=0;i<9;i++)nota(300+i*70,500+i*90,.16,'triangle',.08,.2+i*.24)},
 mae:()=>{SONS.funde();[392,523,659,784,1047].forEach((f,i)=>{nota(f,f,1.1,'sawtooth',.09,.6+i*.13);nota(f*1.005,f*1.005,1.1,'triangle',.12,.6+i*.13)});nota(98,49,1.4,'sine',.5,1.1)},
 cospe:()=>{nota(90,420,.3,'sawtooth',.16);chiado(.35,900,.25,0,'bandpass')},
 rola:()=>{for(let i=0;i<9;i++)chiado(.03,1600+i%3*500,.3,i*.13+i*i*.012,'bandpass')},
 troca:()=>{nota(330,660,.16,'triangle',.2);nota(660,330,.16,'triangle',.2,.16);nota(180,90,.12,'sine',.4,1.4)},
 vende:()=>{nota(988,988,.07,'square',.1);nota(1319,1319,.18,'square',.1,.07)},
 bloqueado:()=>{nota(150,120,.16,'sawtooth',.3);nota(120,95,.2,'sawtooth',.3,.18)},
 horda:()=>{nota(196,196,.22,'sawtooth',.2);nota(262,262,.4,'sawtooth',.2,.2)},
 venceu:()=>[523,659,784,659,1047].forEach((f,i)=>nota(f,f,.14,'square',.12,i*.1)),
 vazou:()=>{nota(660,220,.35,'square',.25)},
 fim:()=>[392,330,262,196].forEach((f,i)=>nota(f,f*.97,.4,'sawtooth',.2,i*.3))
};
// evoluções tocam uma de cada vez, com pequeno intervalo, para dar para ouvir qual torre subiu
let proxEvo=0;
export function somEvolucao(familia,grau){if(!somLigado)return;const agora=performance.now(),q=Math.max(0,proxEvo-agora);if(q>900)return;proxEvo=agora+q+300;setTimeout(()=>{if(somLigado)evolucao(AC,mestre,ruidoBuf,familia,grau)},q)}
// intervalo mínimo por som, senão em 4x vira uma barulheira só
export function som(nome){if(!somLigado||!SONS[nome])return;const agora=performance.now(),min={arrow:110,gun:110,ice:300,cannon:220,sniper:220,push:250,mage:700,morte:90,constroi:90,evolui:250,funde:400}[nome]||150;if(agora-(ultimo[nome]||0)<min)return;ultimo[nome]=agora;SONS[nome]()}
document.getElementById('b-som').onclick=()=>{ligarSom(!somLigado);guarda.poe('som',somLigado?'1':'0');if(somLigado){SONS.evolui()}};
// mexer no volume com o som desligado liga o som; ao soltar, um efeito de amostra
const acorda=()=>{if(somLigado)aplicaVolumes();else{ligarSom(true);guarda.poe('som','1')}};
controle('vol',acorda,()=>som('evolui'));
if(MUSICAS.length){document.getElementById('l-musica').hidden=false;controle('vol-musica',acorda)}


addEventListener('pointerdown',()=>{if(somLigado&&AC&&(AC.state!=='running'||(musica&&musica.paused))){AC.resume();aplicaVolumes()}},true);
