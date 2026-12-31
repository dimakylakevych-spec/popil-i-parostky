'use strict';
/* ---------- звук 6.6: усе синтезується, файлів немає. Дві шини: ефекти та музика ----------
   iOS вмикає звук лише під час дотику й призупиняє після дзвінка чи згортання, тому перевіряємо стан на кожен дотик */
let ac=null,master=null,acStuck=0,sound=store.get('popil-sound')!=='0',fxBus=null,muBus=null,softBus=null,noiseB=null,amb=null;
const volOf=k=>{const v=parseInt(store.get(k),10);return v>=0&&v<=10?v:7};
let volFx=volOf('popil-vol-fx'),volMu=volOf('popil-vol-music');
const gainOf=v=>(v/7)**1.6;
const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};
function openAudio(){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=1.7;const c=ac.createDynamicsCompressor();master.connect(c);c.connect(ac.destination);
 fxBus=ac.createGain();fxBus.gain.value=gainOf(volFx);fxBus.connect(master);muBus=ac.createGain();muBus.gain.value=gainOf(volMu);muBus.connect(master);
 /* різкі хвилі старих сигналів проходять крізь фільтр і звучать м'якше */
 softBus=ac.createBiquadFilter();softBus.type='lowpass';softBus.frequency.value=2100;softBus.Q.value=.4;softBus.connect(fxBus);
 noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1}
 /* легке відлуння музики */
 const e=ac.createDelay(1),f=ac.createGain(),w=ac.createGain();e.delayTime.value=.38;f.gain.value=.3;w.gain.value=.28;muBus.echo=ac.createGain();muBus.echo.connect(e);e.connect(f);f.connect(e);e.connect(w);w.connect(muBus);
 amb=null;mus={name:'',step:0,next:0,out:null,rest:0};session('playback')}
function wakeAudio(){if(!sound||document.hidden)return;try{if(!ac)openAudio();
 if(ac.state==='running'){acStuck=0;return}
 const now=performance.now();if(acStuck&&now-acStuck>1200){/* не оживає: відкриваємо звук заново */const old=ac;openAudio();acStuck=0;old.close().catch(()=>{})}else acStuck=acStuck||now;
 ac.resume().catch(()=>{})}catch(e){}}
for(const n of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(n,wakeAudio,{capture:true,passive:true});
/* згорнута гра мовчить */
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}else wakeAudio()});
const audible=()=>sound&&ac&&ac.state==='running';
function setVol(kind,v){v=clamp(v,0,10);if(kind==='fx'){volFx=v;store.set('popil-vol-fx',v)}else{volMu=v;store.set('popil-vol-music',v)}if(ac)(kind==='fx'?fxBus:muBus).gain.setTargetAtTime(gainOf(v),ac.currentTime,.05)}
/* вимкнути чи повернути попередню гучність */
function muteBus(kind){const k='popil-last-'+kind,v=kind==='fx'?volFx:volMu;if(v){store.set(k,v);setVol(kind,0)}else setVol(kind,parseInt(store.get(k),10)||7)}
function setSound(v){sound=v;store.set('popil-sound',v?'1':'0');if(v){wakeAudio();setTimeout(jingle,200)}else if(ac){session('auto');ac.close().catch(()=>{});ac=null}}
/* простий сигнал */
function tone(f,d=.08,type='square',v=.04,to,delay=0){if(!audible()||!volFx)return;try{const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.006);a.gain.exponentialRampToValueAtTime(.0005,t+d+.02);o.connect(a);a.connect(type==='square'||type==='sawtooth'?softBus:fxBus);o.start(t);o.stop(t+d+.04)}catch(e){}}
const jingle=(a=[523,659,784,1047])=>a.forEach((f,i)=>{tone(f,.26,'triangle',.07,null,i*.09);tone(f*2,.16,'sine',.025,null,i*.09)});
/* шумовий удар: смуга частот, тривалість, гучність, куди з'їжджає */
function hiss(f,d,v,type='bandpass',q=1,to,delay=0){if(!audible()||!volFx)return;v*=2.3;try{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime+delay;s.buffer=noiseB;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+Math.min(.012,d*.2));a.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b);b.connect(a);a.connect(fxBus);s.start(t,Math.random()*1.5);s.stop(t+d+.02)}catch(e){}}
const vary=(v,k=.12)=>v*(1+(Math.random()-.5)*k*2);
let lastSfx={};
const SFX={
 chop(){hiss(vary(900),.07,.32,'bandpass',.9,300);tone(vary(150),.1,'triangle',.2,70);hiss(2600,.03,.1,'highpass')},
 mine(){tone(vary(1750,.06),.16,'sine',.045);tone(vary(2630,.06),.1,'sine',.025);hiss(1500,.05,.28,'bandpass',1.4,600);tone(120,.07,'triangle',.14,60)},
 metal(){tone(vary(980),.22,'triangle',.05);tone(vary(1490),.16,'sine',.04);hiss(2200,.06,.16,'bandpass',2)},
 rustle(){for(let i=0;i<3;i++)hiss(vary(3600,.3),.08,.09,'bandpass',.8,2200,i*.05)},
 fall(){hiss(420,.55,.42,'lowpass',.7,120);tone(75,.34,'sine',.28,38);for(let i=0;i<4;i++)hiss(vary(2600,.3),.12,.08,'bandpass',.7,1500,.05+i*.07)},
 creak(){tone(210,.38,'sawtooth',.025,120);tone(260,.3,'sawtooth',.018,150,.12)},
 pick(){const f=[784,880,988,1175][Math.random()*4|0];tone(f,.09,'sine',.055,f*1.5);hiss(3000,.03,.03,'highpass')},
 swing(){hiss(700,.16,.16,'bandpass',.8,2400)},
 dash(){hiss(900,.22,.22,'bandpass',.9,3600);hiss(4200,.09,.07,'highpass',.7,6500,.05);tone(420,.16,'triangle',.05,1100)},
 heavy(){hiss(320,.26,.26,'bandpass',.8,1100);tone(90,.2,'sine',.08,60)},
 hit(){hiss(1100,.08,.42,'bandpass',.7,260);tone(vary(170),.11,'triangle',.24,65)},
 crit(){SFX.hit();tone(620,.14,'triangle',.08,1240);hiss(3800,.08,.14,'highpass')},
 hurt(){tone(230,.2,'triangle',.18,95);hiss(500,.14,.32,'lowpass',.7,160)},
 roll(){hiss(500,.3,.2,'bandpass',.6,1500);hiss(260,.12,.24,'lowpass',.7,120,.3)},
 land(){hiss(300,.12,.3,'lowpass',.7,110);tone(95,.08,'sine',.12,55)},
 plant(){hiss(420,.12,.26,'lowpass',.8,180);tone(320,.09,'sine',.05,210,.05)},
 crop(){SFX.rustle();[659,784,988].forEach((f,i)=>tone(f,.13,'triangle',.05,null,.06+i*.06))},
 fire(){hiss(500,.5,.3,'lowpass',.6,1600);for(let i=0;i<5;i++)hiss(vary(2400,.4),.02,.07,'highpass',1,null,.08+Math.random()*.35)},
 eat(){for(let i=0;i<3;i++)hiss(vary(1300,.2),.05,.2,'bandpass',1.3,700,i*.12)},
 drink(){for(let i=0;i<3;i++)tone(vary(300),.07,'sine',.1,470,i*.13)},
 door(){SFX.creak();hiss(220,.1,.32,'lowpass',.8,110,.26)},
 splash(){hiss(1500,.3,.24,'bandpass',.7,500);tone(520,.12,'sine',.05,210,.04)},
 build(){for(const d of[0,.12]){hiss(1000,.05,.3,'bandpass',1.1,380,d);tone(vary(210),.07,'triangle',.17,110,d)}},
 talk(){[0,.09,.17].forEach((d,i)=>tone(vary(430+i*70,.08),.08,'triangle',.07,520+i*60,d))},
 tap(){tone(520,.04,'sine',.04,640)},no(){tone(190,.12,'triangle',.09,130)},
 dead(){hiss(700,.32,.24,'bandpass',.6,160);tone(210,.34,'triangle',.12,55)},
 grass(){hiss(vary(2300,.2),.055,.045,'bandpass',.7)},snow(){hiss(vary(1200,.15),.1,.1,'bandpass',.9,700);hiss(3600,.05,.022,'highpass')},stone(){hiss(vary(1700,.15),.03,.075,'bandpass',1.6);tone(vary(180),.03,'sine',.04,110)},
 dirt(){hiss(vary(700,.15),.055,.085,'bandpass',.8,420)},wood(){tone(vary(175),.05,'triangle',.08,95);hiss(700,.03,.05,'bandpass')},ice(){tone(vary(1500,.1),.04,'sine',.018);hiss(3300,.05,.04,'highpass')}};
/* однаковий звук не накладається сам на себе */
function sfx(n){if(!audible()||!volFx)return;const t=ac.currentTime;if(t-(lastSfx[n]||-1)<.035&&t>=(lastSfx[n]||0))return;lastSfx[n]=t;SFX[n]()}

/* ---------- середовище: вітер, вода, вогонь, птахи, цвіркуни, сова ---------- */
let ambT=0,chirpT=2;
function loopNoise(f,type,q){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.value=0;s.connect(b);b.connect(a);a.connect(fxBus);s.start();return{a:a.gain,f:b.frequency}}
function ambience(dt){if(!audible())return;if(!amb)amb={wind:loopNoise(380,'bandpass',.6),water:loopNoise(900,'bandpass',.5),fire:loopNoise(260,'lowpass',.5)};
 if((ambT-=dt)<=0){ambT=.25;const t=ac.currentTime,m=center(),out=!indoors(),reg=out?regionAt(m.x,m.y):'',gust=.75+.25*Math.sin(clock*.4)+.12*Math.sin(clock*1.7),set=(q,v)=>q.a.setTargetAtTime(v,t,.5);
  set(amb.wind,out?({meadow:.02,forest:.028,mountain:.07,snow:.09,ruins:.05}[reg]+(storm>0?.16:0))*gust:.008);amb.wind.f.setTargetAtTime(storm>0?620:300+gust*140,t,.6);
  let w=9;if(out)for(const l of LAKES)if(!l.ice)w=Math.min(w,Math.max(0,Math.hypot((m.x-l.x)/l.rx,(m.y-l.y)/l.ry)-1)*Math.min(l.rx,l.ry)/T);set(amb.water,w<6?.035*(1-w/6)*(.8+.2*Math.sin(clock*1.1)):0);
  const d=out?Math.min(999,...litFires().map(q=>dist(q.x,q.y,m.x,m.y))):50,k=clamp(1-d/110,0,1);set(amb.fire,k*.09);if(k>.05&&Math.random()<.75*k)hiss(vary(2600,.5),.015+Math.random()*.02,.1*k,'highpass')}
 if((chirpT-=dt)<=0){chirpT=1.5+Math.random()*4;if(indoors()||storm>0)return;const reg=regionAt(S.p.x+9,S.p.y+16),n=night();
  if(!n&&(reg==='meadow'||reg==='forest')){const f=2300+Math.random()*1500,q=1+Math.random()*4|0;for(let i=0;i<=q;i++)tone(f*(1+(i%2)*.12),.07,'sine',.013,f*(i%2?.86:1.22),i*.11)}
  else if(n&&reg==='meadow'){for(let i=0;i<5;i++)tone(4200,.03,'sine',.006,4300,i*.06);chirpT=.7+Math.random()*1.4}
  else if(n&&reg==='forest'){tone(370,.3,'sine',.03,340);tone(350,.5,'sine',.03,310,.42);chirpT=9+Math.random()*9}
  else if(!n&&reg==='mountain'){tone(1500,.5,'sine',.012,980);chirpT=12+Math.random()*12}
  else if(reg==='ruins'){tone(vary(300),.9,'sine',.012,220);chirpT=7+Math.random()*8}}}

/* ---------- музика: день, ніч, бій. Ноти MIDI, 8 вісімок у такті, '.' тримає паузу ---------- */
const P_=s=>s.replace(/\|/g,' ').trim().split(/\s+/).map(v=>v==='.'?0:+v);
const SONGS={
 day:{bpm:74,rest:14,vol:.55,chords:[[50,57,62,66],[49,57,61,64],[47,54,59,62],[43,55,59,62],[50,57,62,66],[43,55,59,62],[45,52,57,61],[45,52,57,64],[43,55,59,62],[50,57,62,66],[40,52,55,59],[47,54,59,62],[43,55,59,62],[50,57,62,66],[45,52,57,61],[50,57,62,66]],arp:[0,2,1,3,2,1,3,2],
  lead:P_('74 . . 78 81 . 78 . | 76 . . 73 69 . . . | 74 . 71 . 74 . 78 . | 79 . 78 . 74 . . . | 78 . . 81 86 . 81 . | 79 . 83 . 81 . 79 . | 76 . . 78 76 . 73 . | 76 . . . . . . . | 83 . 81 . 79 . 78 . | 81 . . 78 74 . . . | 79 . 78 . 76 . 71 . | 74 . . . 78 . . . | 83 . 86 . 83 . 79 . | 81 . 78 . 74 . 78 . | 76 . 78 . 79 . 76 . | 74 . . . . . . .')},
 night:{bpm:54,rest:16,vol:.55,bell:1,chords:[[47,54,59,62],[43,50,59,62],[40,52,55,59],[42,54,57,61],[47,54,59,62],[45,52,57,61],[43,50,59,62],[42,54,58,61]],arp:[0,-1,2,-1,1,-1,3,-1],
  lead:P_('78 . . . 74 . . . | . . 73 . 71 . . . | 79 . . . 78 . 74 . | 73 . . . . . . . | 74 . . . 78 . . . | 76 . 73 . 69 . . . | 71 . . . 74 . . . | 73 . . . . . . .')},
 battle:{bpm:138,rest:0,vol:.5,drums:1,chords:[[40,52,55,59],[40,52,55,59],[36,48,55,60],[38,50,57,62],[40,52,55,59],[40,52,55,59],[45,52,57,60],[47,54,59,63]],arp:[0,0,1,0,2,0,1,3],
  lead:P_('76 . . 79 . . 78 . | 76 . 71 . 74 . 76 . | 79 . . 76 . . 72 . | 74 . 78 . 81 . 78 . | 76 . . 79 . . 83 . | 81 . 79 . 78 . 76 . | 72 . . 76 . . 81 . | 83 . . . 78 . 75 .')}};
/* світанок фіналу: тема дня, але ширша й урочистіша */
SONGS.final={bpm:80,rest:6,vol:.68,chords:[[50,57,62,66],[43,55,59,62],[47,54,59,62],[45,52,57,61],[43,55,59,62],[50,57,62,66],[40,52,55,59],[45,52,57,61],[43,55,59,62],[45,57,61,64],[47,54,59,62],[43,55,59,62],[50,57,62,66],[45,52,57,61],[43,55,59,62],[50,57,62,66]],arp:[0,1,2,3,2,3,1,2],
 lead:P_('74 . . . 78 . . . | 79 . . 78 74 . . . | 78 . . . 81 . . . | 83 . 81 . 76 . . . | 79 . . . 83 . 86 . | 86 . . 81 78 . . . | 79 . 78 . 76 . 79 . | 81 . . . . . . . | 83 . . . 86 . . . | 85 . 81 . 76 . 81 . | 86 . . . 83 . 78 . | 79 . 81 . 83 . . . | 81 . 86 . 90 . 86 . | 88 . . 85 81 . . . | 83 . 81 . 79 . 76 . | 74 . . . . . . .')};
let mus={name:'',step:0,next:0,out:null,rest:0},fightT=0;
const hz=n=>440*2**((n-69)/12);
function voice(out,f,t,d,v,type,att=.008,wet=0){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+att);a.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(a);a.connect(out);if(wet)a.connect(out.wet);o.start(t);o.stop(t+d+.03)}
function drum(out,t,f,d,v,type){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noiseB;b.type=type;b.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b);b.connect(a);a.connect(out);s.start(t,Math.random());s.stop(t+d+.01)}
function songStep(s,out,i,t,q){const bar=i>>3,b=i&7,c=s.chords[bar],n=s.lead[i],a=s.arp[b];
 if(b===0&&!s.drums)for(const k of[1,2,3])voice(out,hz(c[k]),t,q*8.4,.013,'triangle',q*2.2);
 if(b===0||s.drums&&b===4||!s.drums&&!s.bell&&b===5)voice(out,hz(c[0]-(c[0]>47?12:0)),t,q*(s.drums?1.6:4),s.drums?.11:.075,'triangle',.012);
 if(a>=0)voice(out,hz(c[a]+(s.drums?0:12)),t,q*(s.bell?3:1.7),s.drums?.05:.026,s.drums?'sawtooth':'triangle',.005,1);
 if(n){let len=1;while(i+len<s.lead.length&&!s.lead[i+len]&&len<6)len++;if(s.bell){voice(out,hz(n),t,q*len+1.2,.05,'sine',.006,1);voice(out,hz(n)*2.76,t,.35,.009,'sine',.003,1)}else{voice(out,hz(n),t,q*len*1.05+.15,s.drums?.055:.055,'triangle',.018,1);voice(out,hz(n)*2,t,q*len*.6,.01,'sine',.01)}}
 if(s.drums){if(b===0||b===3||b===4)voice(out,b===3?70:58,t,.16,.2,'sine',.003);if(b===2||b===6)drum(out,t,1500,.12,.07,'bandpass');drum(out,t,6500,.03,.022,'highpass')}}
function playSong(name){if(mus.name===name)return;const t=ac.currentTime;if(mus.out){const o=mus.out;o.gain.cancelScheduledValues(t);o.gain.setTargetAtTime(0,t,name==='battle'?.18:.8);setTimeout(()=>{o.disconnect();o.wet.disconnect()},5000)}
 mus={name,step:0,next:t+(name==='battle'?.15:1.6),out:null,rest:0};if(!name)return;const o=mus.out=ac.createGain();o.gain.value=SONGS[name].vol;o.connect(muBus);const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;o.wet=l;l.connect(muBus.echo)}
function music(dt){if(!audible())return;if(!volMu){if(mus.name)playSong('');return}
 const m=center();if(!indoors()&&foes.some(f=>f.st!=='spawn'&&!(f.raid&&f.raid.flee)&&dist(f.x,f.y,m.x,m.y)<(f.big?230:125)))fightT=5;else fightT-=dt;
 playSong(finSong?'final':fightT>0?'battle':night()?'night':'day');const s=SONGS[mus.name],q=30/s.bpm,t=ac.currentTime;if(mus.next<t-.3)mus.next=t+.05;
 while(mus.next<t+.22){songStep(s,mus.out,mus.step,mus.next,q);mus.next+=q;if(++mus.step>=s.lead.length){mus.step=0;mus.next+=s.rest;if(!cine)finSong=false}}}
const audioTick=dt=>{try{ambience(dt);music(dt)}catch(e){}};
