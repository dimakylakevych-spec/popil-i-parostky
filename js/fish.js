'use strict';
/* ---------- риболовля ---------- */
/* Одна кнопка: тримай і відпусти (закид) → чекай, доки поплавець потоне, й натисни (підсічка) → тримай, а коли риба рветься, відпускай.
   У торбі це той самий ресурс «риба»: дрібна 1, велика 2, рідкісна 3. Вид і розмір живуть в альбомі S.album (найбільший, см) */
const evening=()=>S.t>DAY-35,FISHES={
 karas:{n:'Карась',lake:0,cm:[14,34],c:['#8a6a2c','#d0a046','#f2dc94','#b8742e'],L:9,H:5},
 korop:{n:'Короп',lake:0,rare:1,cm:[45,82],c:['#6b4a26','#b07a34','#e8c27a','#c85a34'],L:12,H:5.6,scale:1},
 okun:{n:'Окунь',lake:1,cm:[15,36],c:['#3f6638','#7da04a','#e6e2b0','#e2593a'],L:9.5,H:4.4,bars:1},
 shchuka:{n:'Щука',lake:1,rare:1,cm:[58,112],c:['#33523c','#5f8a52','#dfe0b4','#b8743a'],L:14,H:3.4,dots:1,snout:1,when:evening,tip:'увечері та вночі'},
 korush:{n:'Корюшка',lake:2,cm:[11,22],c:['#4d7a96','#a6cbd8','#f6fbff','#7fa8bc'],L:8.5,H:2.8},
 forel:{n:'Форель',lake:2,rare:1,cm:[34,66],c:['#4c5a6a','#9aa6a4','#f6d9c4','#d2664e'],L:12,H:4.2,dots:2},
 plitka:{n:'Плітка',lake:3,cm:[13,31],c:['#4a6a82','#a9bcc4','#f4f4ea','#d8503c'],L:9,H:4.2},
 som:{n:'Сом',lake:3,rare:1,cm:[80,168],c:['#4a4658','#787590','#d2c8c4','#63607c'],L:14,H:5.6,beard:1,when:()=>night(),tip:'лише вночі'}};
const LAKE_NAMES=['Ставок біля хати','Озеро в Темному лісі','Ополонка в Зимовому краю','Велике озеро на півдні'],HOLE={x:ICE.x,y:ICE.y,rx:17,ry:10};
const nearHole=(x,y,k=1)=>((x-HOLE.x)/(HOLE.rx*k))**2+((y-HOLE.y)/(HOLE.ry*k))**2<1,wet=(x,y)=>inWater(x,y)||nearHole(x,y);
/* ---------- картинки ---------- */
const fishPics={};
/* риба боком, голова ліворуч: спина темна, черево світле, плавці свого кольору */
const fishPic=k=>fishPics[k]||(fishPics[k]=make(38,19,r=>{const o=FISHES[k],{L,H}=o,[a,b,c,f]=o.c,cx=17,cy=9.5;
 const half=u=>{const t=(u+L)/(2*L);if(t<=0||t>=1)return 0;return o.snout?H*Math.min(1,t*2.1+.18)*(t>.72?1-(t-.72)*2.4:1):o.beard?H*Math.min(1,t*3.4+.3)*(1-t*.72):H*Math.sin(Math.PI*Math.min(1,t**.72*1.02))**.8*(t>.8?1.05:1)};
 /* хвіст і плавці */for(let i=0;i<6;i++){const h=1.4+i*(o.beard?.35:.72);for(let y=-Math.round(h);y<=h;y++)if(i<4||Math.abs(y)>h*.35)r(y<0?f:o.c[3],Math.round(cx+L-1.5+i),Math.round(cy+y))}
 const fin=(u,l,h,up)=>{for(let i=0;i<l;i++){const q=Math.round(h*(1-i/l*.7));r(f,Math.round(cx+u+i),Math.round(up?cy-half(u+i)-q+.5:cy+half(u+i)-.5),1,q+1)}};
 if(!o.beard)fin(-L*.2,o.bars?8:6,o.snout?2:3,true);else fin(-L*.3,3,3,true);fin(-L*.25,3,2);fin(L*.35,o.beard?7:4,2);if(o.snout)fin(L*.45,4,3,true);
 for(let x=-L;x<L;x++){const h=half(x+.5);for(let y=-Math.ceil(h);y<Math.ceil(h);y++){const v=(y+.5)/h;if(Math.abs(v)>1)continue;let q=v<-.45?a:v<.35?b:c;if(o.bars&&v<.4&&(Math.floor(x)+40)%4===0&&x>-L*.5)q=a;if(o.scale&&v>-.5&&v<.4&&(Math.floor(x)+y&1)&&x>-L*.45)q=a;if(o.dots&&x>-L*.45&&v>-.7&&v<.45&&hash(x+3,y+9)<.2)q=o.dots===2?f:c;r(q,Math.round(cx+x),Math.floor(cy+y+.5))}}
 /* зяброва кришка, око, рот */const e=-L*.62;for(let y=-1;y<2;y++)r(a,Math.round(cx-L*.36)+(y===0?1:0),Math.round(cy+y));r('#fff8e0',Math.round(cx+e)-1,Math.round(cy-1.6),2,2);r('#1d1a2e',Math.round(cx+e)-1,Math.round(cy-1.6),1,2);r(a,Math.round(cx-L)+(o.snout?0:1),Math.round(cy+1),2,1);
 if(o.beard){for(const y of[6,13]){r('#a39fb8',0,y+1,2,1);r('#a39fb8',1,y,4,1)}}},true));
/* тінь риби у воді: 16 напрямків, три розміри, хвіст ходить з боку на бік */
const shadeFishC=new Map();
function shadeFish(size,a,wag){const d=((Math.round(a/TAU*16)%16)+16)%16,k=size*100+d*3+wag;let c=shadeFishC.get(k);if(!c)shadeFishC.set(k,c=make(34,34,r=>{const L=[5,7,10.5][size],w=[2,2.8,3.4][size],t=d/16*TAU,co=Math.cos(t),si=Math.sin(t);for(let y=0;y<34;y++)for(let x=0;x<34;x++){const X=x-16.5,Y=(y-16.5)*1.15,u=X*co+Y*si,v=Y*co-X*si,b=v-(wag-1)*Math.max(0,-u-L*.2)*.32;if(Math.abs(u)<L&&Math.abs(b)<w*Math.sqrt(1-(u/L)**2)*(u<0?1+u/L*.45:1)||u<=-L+2&&u>-L-3.5&&Math.abs(b)<(-u-L+2.6)*.62)r('#0f2c4a',x,y)}}));return c}
const holeArt=make(44,30,(r,e)=>{e('#f8fdff',22,15,20,12.5);e('#c3dcec',22,16,19,11.6);e('#7fa9c6',22,15.4,17.6,10.6);e('#1f4f78',22,16,16.6,9.6);e('#2b6590',22,17.4,14.6,7.6);r('#5e9cc0',12,14,6,1);r('#5e9cc0',25,20,8,1);r('#ffffff',4,9,3,1);r('#ffffff',36,8,3,1);r('#ffffff',33,25,4,1)});
/* кола на воді: еліпс, що ширшає */
const ripC=[3,5,7,10,13].map((q,i)=>make(q*2+2,q+3,r=>{const N=q*7;for(let k=0;k<N;k++){if(i>2&&k%5>2)continue;const a=k/N*TAU;r(i<3?'#dff4f4':'#9fd2e0',Math.round(q+Math.cos(a)*q),Math.round(q/2+1+Math.sin(a)*q*.48))}}));
let rips=[];
const ripple=(x,y,big)=>{if(rips.length<14)rips.push({x,y,t:big?0:.12,m:big?5:3})};
/* ---------- зграйки ---------- */
const shoals=LAKES.map((_,i)=>Array.from({length:i===2?2:4},()=>({away:0,lake:i})));
const fishSpot=i=>{const l=i===2?HOLE:LAKES[i],a=Math.random()*TAU,d=Math.sqrt(Math.random())*(i===2?.45:.66);return[l.x+Math.cos(a)*l.rx*d,l.y+Math.sin(a)*l.ry*d]};
function spawnFish(f){const L=Object.keys(FISHES).filter(k=>FISHES[k].lake===f.lake),rare=L.find(k=>FISHES[k].rare),o=FISHES[rare],can_=!o.when||o.when(),has=shoals[f.lake].some(q=>q!==f&&!q.away&&q.sp===rare);
 f.sp=can_&&!has&&Math.random()<(o.when?.3:.16)*(S.fisher.rod?1.7:1)?rare:L.find(k=>!FISHES[k].rare);f.q=Math.random();[f.x,f.y]=fishSpot(f.lake);[f.tx,f.ty]=fishSpot(f.lake);f.a=Math.random()*TAU;f.t=0;f.al=0;f.away=0}
const fishSize=f=>FISHES[f.sp].rare?2:f.q>.65?1:0;
function shoalTick(dt,m){LAKES.forEach((l,i)=>{if(Math.abs(l.x-m.x)>l.rx+300||Math.abs(l.y-m.y)>l.ry+220)return;for(const f of shoals[i]){if(f.away>0||!f.sp){if((f.away-=dt)<=0)spawnFish(f);continue}
  const mine=fishing&&fishing.f===f;if(mine&&fishing.st!=='wait')continue;const w=FISHES[f.sp].when;if(!mine&&w&&!w()){f.away=1;continue}f.al=Math.min(1,f.al+dt);
  if(mine){f.tx=fishing.x;f.ty=fishing.y+2}else if((f.t-=dt)<=0){f.t=2+Math.random()*4;[f.tx,f.ty]=fishSpot(i)}
  const x=f.tx-f.x,y=f.ty-f.y,d=Math.hypot(x,y),v=mine?S.fishN>=5?10:27:9;if(d>1){const a=Math.atan2(y,x),q=((a-f.a+Math.PI*3)%TAU)-Math.PI;f.a+=clamp(q,-dt*4,dt*4);const s=Math.min(d,v*dt);f.x+=x/d*s;f.y+=y/d*s}}})}
/* ---------- закид, чекання, боротьба ---------- */
const CAST=[22,82],pulling=()=>holdAct||heldKey,fishLock=()=>!!fishing&&['aim','fly','fight'].includes(fishing.st);
const faceA=()=>Math.atan2(face.y,face.x),newbie=()=>!Object.keys(S.album).length;
/* вода, не закрита містком */
const openWater=(x,y)=>inWater(x,y)&&!onPier(x,y);
const castable=m=>dist(m.x,m.y,HOLE.x,HOLE.y)<44&&((HOLE.x-m.x)*face.x+(HOLE.y-m.y)*face.y)>8||openWater(m.x+face.x*18,m.y+face.y*18)||openWater(m.x+face.x*28,m.y+face.y*28);
/* найдальша точка води в цьому напрямку, але не далі за d */
function castAt(a,d){const m=center();if(dist(m.x,m.y,HOLE.x,HOLE.y)<44)return{x:HOLE.x+Math.cos(a)*2,y:HOLE.y+Math.sin(a)*2,sx:HOLE.x-Math.cos(a)*9,sy:HOLE.y-Math.sin(a)*6,lake:2};
 let first=null,p=null;for(let q=8;q<=d;q+=2){const x=m.x+Math.cos(a)*q,y=m.y+Math.sin(a)*q;if(openWater(x,y)){first=first||{x,y};p={x,y}}else if(p)break}
 if(!p)for(let q=d;q<=34&&!p;q+=2){const x=m.x+Math.cos(a)*q,y=m.y+Math.sin(a)*q;if(openWater(x,y))first=p={x,y}}
 return p&&{...p,sx:first.x+Math.cos(a)*4,sy:first.y+Math.sin(a)*4,lake:LAKES.findIndex(l=>!l.ice&&Math.abs(p.x-l.x)<l.rx*1.2&&Math.abs(p.y-l.y)<l.ry*1.2)}}
const aimLen=t=>{const q=(t/1.15)%2;return CAST[0]+(CAST[1]-CAST[0])*(q<1?q:2-q)};
function startCast(){if(!S.rod)return say('Зроби вудку на верстаку в хаті');fishing={st:'aim',t:0,a:faceA(),turn:0};if(newbie())say('Тримай кнопку: приціл пливе далі. Відпусти, щоб закинути. Джойстик веде вбік',5)}
function castNow(){const F=fishing,m=center();/* короткий дотик: закид сам шукає найближчу рибу перед тобою */
 let a=F.a+F.turn,d=aimLen(F.t);if(F.t<.16){let b=null,bd=1e9;for(const L of shoals)for(const f of L)if(f.sp&&!f.away){const x=f.x-m.x,y=f.y-m.y,q=Math.hypot(x,y),t=((Math.atan2(y,x)-F.a+Math.PI*3)%TAU)-Math.PI;if(q<CAST[1]+20&&Math.abs(t)<.7&&q<bd){bd=q;b=t}}if(b!==null){a=F.a+b;d=clamp(bd-6,CAST[0],CAST[1])}else d=52}
 const p=castAt(a,d)||castAt(F.a,40);if(!p){fishing=null;return}fishing={st:'fly',t:0,a:Math.atan2(p.y-m.y,p.x-m.x),...p,ax:p.x,ay:p.y,f:null};sfx('swing')}
/* риба пливе геть, місце порожніє на якийсь час */
const loseFish=()=>{const f=fishing&&fishing.f;if(f){f.away=S.fishN>=5?22:7;f.sp=null}};
function dropLine(text,flee){if(text)say(text,3);if(flee)loseFish();else if(fishing&&fishing.f)fishing.f.t=0;fishing=null}
function fishAct(){const F=fishing;
 if(F.st==='wait'){dropLine();sfx('swing')}
 else if(F.st==='nib'){ripple(F.x,F.y,true);dropLine('Зарано! Чекай, доки поплавець потоне',true)}
 else if(F.st==='bite')hookFish();
 else if(F.st==='show')fishing=null}
function hookFish(){const F=fishing,o=FISHES[F.f.sp];Object.assign(F,{st:'fight',t:0,D:1,T:.3,slack:0,mode:'calm',mt:o.rare?1:1.3,rare:!!o.rare,reel:0,side:Math.random()<.5?-1:1});sfx('splash');ripple(F.x,F.y,true);burst(F.x,F.y,['#c9f0fa','#6fc3df','#ffffff'],12,70);
 if(newbie()||o.rare&&!S.album[F.f.sp])say(o.rare&&!newbie()?'Щось велике! Рветься сильно, будь напоготові':'Тримай кнопку й тягни. Рветься: відпускай, бо лопне!',4)}
/* натяг: спокійну рибу можна тягти без ризику, у ривку натяг росте до розриву */
const FIGHT={reel:.36,rareReel:.31,calmCap:.6,rush:.72,rareRush:1.15,slack:1.8,warn:.4,rareWarn:.3};
function fightTick(F,dt){const pull=pulling(),R_=F.rare;F.mt-=dt;
 if(F.mt<=0){if(F.mode==='calm'){F.mode='warn';F.mt=R_?FIGHT.rareWarn:FIGHT.warn;F.side=-F.side;tone(620,.07,'square',.045,430);burst(F.x,F.y,['#ffffff','#9fd2e0'],8,60)}else if(F.mode==='warn'){F.mode='rush';F.mt=(R_?.9:.6)+Math.random()*.5;sfx('splash')}else{F.mode='calm';F.mt=(R_?.8:1.1)+Math.random()*.8}hud()}
 const rush=F.mode==='rush';
 if(pull){F.D-=dt*(R_?FIGHT.rareReel:FIGHT.reel)*(rush?.25:1);F.T=rush?F.T+dt*(R_?FIGHT.rareRush:FIGHT.rush)*(S.fisher.line?.75:1):F.T>FIGHT.calmCap?Math.max(FIGHT.calmCap,F.T-dt*.5):Math.min(FIGHT.calmCap,F.T+dt*.7);F.slack=0;if((F.reel-=dt)<=0){F.reel=.085;tone(rush?260:380,.025,'square',.018)}}
 else{F.T=Math.max(0,F.T-dt*(R_?.5:.75));F.D=Math.min(1,F.D+dt*(rush?.06:.03));if(F.mode==='calm')F.slack+=dt}
 const k=clamp(F.D,0,1),w=(rush?9:3)*Math.sin(F.t*(rush?9:3.4))*Math.min(1,k*3),px=-Math.sin(F.a),py=Math.cos(F.a),x=F.sx+(F.ax-F.sx)*k+px*w,y=F.sy+(F.ay-F.sy)*k+py*w*.7;if(wet(x,y)){F.x+=(x-F.x)*Math.min(1,dt*9);F.y+=(y-F.y)*Math.min(1,dt*9)}
 F.f.x=F.x;F.f.y=F.y+3;F.f.a=rush?F.a+F.side*.5:F.a+Math.PI;if((F.rp=(F.rp||0)-dt)<=0){F.rp=rush?.12:.4;ripple(F.x,F.y,rush);if(rush)burst(F.x,F.y,['#ffffff','#9fd2e0','#6fc3df'],3,60)}
 if(F.T>=1){tone(980,.06,'square',.08,300);tone(180,.2,'triangle',.08,70,.05);dropLine('Волосінь лопнула! Рветься: відпускай кнопку',true)}
 else if(F.slack>FIGHT.slack)dropLine('Риба зірвалася. Тягни, поки вона спокійна',true);
 else if(F.D<=0)landFish()}
function landFish(){const F=fishing,f=F.f,sp=f.sp,o=FISHES[f.sp],m=center(),cm=Math.round(o.cm[0]+(o.cm[1]-o.cm[0])*f.q),n=o.rare?3:f.q>.65?2:1,best=S.album[f.sp]||0,first=!best,rec=cm>best;if(rec)S.album[f.sp]=cm;
 gain('fish',n,m.x,m.y-11);{/* значок збоку, щоб не закривав улов */const t=texts[texts.length-1];if(t)t.x+=36}S.fishN++;addXp(S.fishN<=5?o.rare?20:10:1);say(o.n+' · '+cm+' см'+(first?' · новий в альбомі!':rec?' · рекорд!':'')+(S.fishN===5?'. Клює дедалі рідше, завтра риби побільшає':''),3.5);burst(F.x,F.y,['#c9f0fa','#6fc3df','#ffffff'],20,90);sfx('splash');if(first||o.rare)jingle(o.rare?undefined:[659,784,988]);
 loseFish();fishing={st:'show',t:0,sp,n,first};save()}
function fishTick(dt){const m=center();shoalTick(dt,m);for(const r of rips)r.t+=dt*1.6;rips=rips.filter(r=>r.t<r.m/5);const F=fishing;if(!F)return;F.t+=dt;
 if(moving&&!fishLock()){dropLine();return}
 if(F.st==='aim'){/* джойстик упоперек напрямку веде приціл */const s=dir.x*-Math.sin(F.a)+dir.y*Math.cos(F.a);F.turn=clamp(F.turn+s*dt*1.5,-.7,.7);if(!pulling())castNow()}
 else if(F.st==='fly'){if(F.t>.62){F.st='wait';F.t=0;sfx('splash');ripple(F.x,F.y,true);burst(F.x,F.y,['#c9f0fa','#6fc3df'],8,50);if(newbie())say('Чекай. Поплавець потоне, тоді тисни!',4)}}
 else if(F.st==='wait'){if(!F.f){let b=null,bd=1e9;for(const f of shoals[F.lake]||[])if(f.sp&&!f.away&&f.al>.6){const d=dist(f.x,f.y,F.x,F.y);if(d<bd){bd=d;b=f}}F.f=b}
  else if(dist(F.f.x,F.f.y,F.x,F.y+2)<4){const o=FISHES[F.f.sp];F.st='nib';F.left=(o.rare?2:1)+(Math.random()*2|0);F.nt=.35;F.dip=0}
  if((F.rp=(F.rp||0)-dt)<=0){F.rp=1.8;ripple(F.x,F.y)}}
 else if(F.st==='nib'){F.dip=Math.max(0,F.dip-dt*5);if((F.nt-=dt)<=0){if(F.left-->0){F.dip=1;F.nt=.55+Math.random()*.7;ripple(F.x,F.y);tone(420,.05,'sine',.03,300)}else{F.st='bite';F.bt=FISHES[F.f.sp].rare?.8:1.05;sfx('splash');ripple(F.x,F.y,true);tone(900,.08);tone(1200,.1,'square',.05,null,.1);hud()}}}
 else if(F.st==='bite'){if((F.bt-=dt)<=0)dropLine('Не встиг: риба втекла',true)}
 else if(F.st==='fight')fightTick(F,dt);
 else if(F.st==='show'&&F.t>1.7)fishing=null}
const fishLabel=()=>({aim:'Відпусти',fly:'Закид',wait:'Чекай…',nib:'Чекай…',bite:'ТЯГНИ!',fight:fishing.mode==='calm'?'Тримай':'Відпусти!',show:'Є!'})[fishing.st];
/* ---------- малювання ---------- */
function drawShoals(cx,cy,cw,ch){const seen=(x,y)=>x>cx-24&&x<cx+cw+24&&y>cy-24&&y<cy+ch+24;if(seen(HOLE.x,HOLE.y))img(holeArt,HOLE.x-22,HOLE.y-15);
 for(const L of shoals)for(const f of L)if(f.sp&&!f.away&&seen(f.x,f.y)){const z=fishSize(f),busy=fishing&&fishing.f===f;g.globalAlpha=(z===2?.72:.55)*f.al;img(shadeFish(z,f.a,[0,1,2,1][(clock*(busy?11:5)+f.q*9|0)&3]),f.x-17,f.y-17)}g.globalAlpha=1;
 for(const r of rips){const i=Math.min(4,r.t*5|0),c=ripC[i];g.globalAlpha=1-i*.16;img(c,r.x-c.width/2,r.y-c.height/2+1)}g.globalAlpha=1}
/* де рука й кінчик вудки в цьому стані; b: наскільки зігнута */
function rodPose(){const F=fishing,d=face.y>0?0:face.y<0?1:2,x=S.p.x,y=S.p.y,hx=x+(d===2?face.x>0?13:5:14),hy=y+14,c=Math.cos(F.a),s=Math.sin(F.a),q=d===2?0:5,fwd={x:hx+c*21+q,y:hy+s*17-(d===0?3:12)},back={x:hx-c*12+(d===2?0:4),y:hy-15-(d===0?2:0)};
 const mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});let tip=fwd,b=0;
 if(F.st==='aim'){tip=mix({x:hx+c*4,y:hy-17},back,Math.min(1,F.t*4));tip.x+=Math.round(Math.sin(F.t*9)*.6);b=.1}
 else if(F.st==='fly'){const k=clamp(F.t/.2,0,1);tip=mix(back,{x:fwd.x+c*3,y:fwd.y+3},k);if(k===1)tip=mix({x:fwd.x+c*3,y:fwd.y+3},fwd,clamp((F.t-.2)/.2,0,1));b=k<1?-.5:.2}
 else if(F.st==='nib')tip={x:fwd.x,y:fwd.y+F.dip*2};else if(F.st==='bite'){tip={x:fwd.x+c*1,y:fwd.y+5+Math.sin(F.t*40)};b=.6}
 else if(F.st==='fight'){const j=F.mode==='rush'?Math.sin(F.t*45)*1.1:0;tip={x:fwd.x+c*F.T*3+j,y:fwd.y-3+F.T*9};b=.25+F.T*.9}
 return{hx,hy,tx:tip.x,ty:tip.y,b}}
function drawRod(){const F=fishing;if(!F||F.st==='show')return;const q=rodPose();rodLine(q.hx,q.hy,q.tx,q.ty,q.b,S.fisher.rod)}
function rodLine(hx,hy,tx,ty,b,fine){const mx=(hx+tx)/2,my=(hy+ty)/2-Math.abs(b)*8,pts=[];let l='';for(let i=0;i<=30;i++){const t=i/30,u=1-t,X=Math.round(u*u*hx+2*u*t*mx+t*t*tx),Y=Math.round(u*u*hy+2*u*t*my+t*t*ty),k=X+','+Y;if(k!==l){l=k;pts.push([X,Y,t])}}
 pxFill('#231626',p=>{for(const[X,Y,t]of pts)p(X-1,Y-1,t<.35?4:3,t<.35?4:3)});for(const[X,Y,t]of pts)R(fine?t<.2?'#4a2a2e':Math.abs(t-.4)<.03||Math.abs(t-.68)<.03?'#ffd36b':t<.6?'#a8503c':'#d98a5e':t<.18?'#5d3a2a':t<.6?'#c98b4e':'#e8c48a',X,Y,t<.35?2:1,t<.35?2:1);R('#c4d0de',hx+1,hy+1,2,2)}
/* волосінь: провисає, коли вільна */
function drawLine(){const F=fishing;if(!F||F.st==='show')return;const{tx,ty}=rodPose();let x,y,sag=0;
 if(F.st==='aim'){const p=castAt(F.a+F.turn,aimLen(F.t));if(p){const m=center();for(let i=1;i<6;i++)R('#fff8e0',m.x+(p.x-m.x)*i/6,m.y+(p.y-m.y)*i/6,1,1);const o=(clock*6|0)&1;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){R('#231626',p.x+a*(5+o)-1,p.y+b*(3+o)-1,3,3);R('#ffd36b',p.x+a*(5+o),p.y+b*(3+o),1,1)}R('#ffffff',p.x,p.y,1,1)}x=tx+Math.sin(clock*5);y=ty+6}
 else if(F.st==='fly'){const k=clamp((F.t-.16)/.46,0,1);x=tx+(F.x-tx)*k;y=ty+(F.y-ty)*k-Math.sin(k*Math.PI)*22;sag=-5*Math.sin(k*Math.PI)}
 else{x=F.x;y=F.y+(F.st==='wait'?Math.round(Math.sin(clock*2.6)*.8):F.st==='nib'?Math.round(F.dip*2):0);sag=F.st==='wait'||F.st==='nib'?6:F.st==='bite'?1:(1-F.T)*3}
 const n=Math.max(4,Math.ceil(Math.max(Math.abs(x-tx),Math.abs(y-ty))));pxFill(F.st==='fight'&&F.T>.75?'#ff9a90':'#e6eef2',p=>{let py=null;for(let i=0;i<=n;i++){const t=i/n,X=Math.round(tx+(x-tx)*t),Y=Math.round(ty+(y-ty)*t+Math.sin(t*Math.PI)*sag);p(X,Y,1,1);if(py!==null&&Math.abs(Y-py)>1)p(X,Math.min(Y,py)+1,1,Math.abs(Y-py)-1);py=Y}});
 if(F.st==='bite'){R('#ef5d60',x-1,y+1,2,1);return}if(F.st==='fight')return;x=Math.round(x);y=Math.round(y);R('#231626',x-2,y-4,5,F.st==='nib'&&F.dip>.4?4:6);R('#ef5d60',x-1,y-3,3,2);R('#ff9a90',x-1,y-3,1,1);if(!(F.st==='nib'&&F.dip>.4))R('#ffffff',x-1,y-1,3,2)}
/* улов над головою */
function drawTrophy(set,x,y){const F=fishing,k=Math.min(1,F.t/.22),up=Math.round((1-(1-k)**2)*13),hop=F.t<.4?Math.round(Math.sin(F.t/.4*Math.PI)*4):0,c={...JACKET,...COATS[S.eq.coat]},fy=y+5-up-hop;drawActor(set,x,y-hop,0,1,0);
 for(const s of[3,14]){const top=Math.round(fy+4),h=Math.round(y+14-hop-top);if(h>1){R('#231626',x+s-1,top-1,4,h+1);R(c.shirt,x+s,top+2,2,h-2);R(c.light,x+s,top+2,1,h-2);R('#a87c56',x+s,top,2,2)}}
 const im=fishPic(F.sp);img(im,x+9-17,fy-10);if(F.first||FISHES[F.sp].rare)for(let i=0;i<6;i++){const a=i/6*TAU+clock,q=20+Math.sin(clock*4+i)*2;if((clock*5+i|0)%3)R(i%2?'#fff1a8':'#ffc24d',x+9+Math.cos(a)*q,fy-1+Math.sin(a)*q*.55,1+(i%3===0),1+(i%3===0))}}
/* смужка натягу й знак оклику: поверх темряви, щоб було видно вночі */
function drawFishUI(cx,cy){const F=fishing;if(!F)return;const x=Math.round(S.p.x+9-cx),y=Math.round(S.p.y-cy);
 if(F.st==='bite'||F.st==='fight'&&F.mode!=='calm'){const X=Math.round(F.x-cx),Y=Math.round(F.y-cy)-20-((clock*12|0)&1),q=F.st==='bite';R('#171320',X-3,Y,7,13);R(q?'#ffc24d':'#ff6a5a',X-1,Y+2,3,6);R(q?'#ffc24d':'#ff6a5a',X-1,Y+9,3,2)}
 if(F.st==='fight'){const w=38,X=x-w/2,Y=y-16,t=Math.round(clamp(F.T,0,1)*(w-2)),hot=F.T>.62;R('#171320',X-1,Y-1,w+2,10);R('#3a3046',X,Y,w,5);R('#5a2f3c',X+Math.round(w*.62),Y,w-Math.round(w*.62),5);if(!hot||(clock*14|0)&1)R(hot?'#ff6a5a':'#9bd45a',X+1,Y+1,t,3);R('#3a3046',X,Y+6,w,2);R('#6fc3df',X,Y+6,Math.round((1-clamp(F.D,0,1))*w),2)}}
/* ---------- альбом ---------- */
const fishIcon=make(14,14,r=>{r('#8a5236',1,2,12,10);r('#f5ead2',2,2,5,9);r('#fff8e6',8,2,4,9);r('#d8c8a8',7,2,1,9);r('#4d93c0',3,5,3,2);r('#4d93c0',6,4,1,1);r('#4d93c0',6,7,1,1);r('#d8c8a8',9,4,2,1);r('#d8c8a8',9,6,2,1);r('#ef5d60',9,8,2,2)},true);
function album(){const n=Object.keys(FISHES).filter(k=>S.album[k]).length,b=open('Альбом риб',n===8?'Усі вісім видів! '+'Рекорди можна побити.':'Знайдено '+n+' з 8. У воді видно тіні: найбільша може бути рідкісною.',[],{tab:'bag',cls:'fishes'}),know=hutUp();
 for(const k in PERKS)if(S.fisher[k])b.append(el('p','wide','✦ '+PERKS[k][0].toUpperCase()+PERKS[k].slice(1)));
 LAKE_NAMES.map((ln,i)=>[ln,i]).sort((a,c)=>[0,1,3,2].indexOf(a[1])-[0,1,3,2].indexOf(c[1])).forEach(([ln,i])=>{const s=el('section');s.append(el('h3','',ln));for(const k in FISHES){const o=FISHES[k];if(o.lake!==i)continue;const cm=S.album[k],row=el('div','fish'+(cm?'':' no')),t=el('div');row.append(cm?make(38,19,(r,e,x)=>x.drawImage(fishPic(k),0,0)):make(38,19,(r,e,x)=>{x.drawImage(fishPic(k),0,0);x.globalCompositeOperation='source-in';r('#4a3d56',0,0,38,19)}));t.append(el('b','',cm||know?o.n:'???'),el('small','',(cm?'рекорд '+cm+' см':o.rare?'рідкісна'+(o.tip&&!know?', '+o.tip:''):'ще не траплялася')+(know?!o.when||o.when()?' · клює зараз':' · клює '+o.tip:'')));row.append(t);s.append(row)}b.append(s)})}
