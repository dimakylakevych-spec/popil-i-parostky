'use strict';
/* ---------- 6.6В: прадавнє насіння, остання ніч, велике дерево ----------
   S.fin = {stage: 0 нема, 1 насіння в торбі, 2 паросток посаджено, 3 дерево виросло; x, y клітинка; hp паростка;
            day: день останньої спроби; tries: невдалі спроби; seen: фінал показано} */
const SPROUT_HP=20,WAVES=[3,3,4],WAVE_GAP=3,WAVE_MAX=26;
const fin=()=>S.fin,finX=()=>S.fin.x*T+8,finY=()=>S.fin.y*T+12,stageOf=()=>S.fin.stage||0;
/* стовбур дорослого дерева твердий */
const finSolid=(fx,fy)=>stageOf()===3&&Math.abs(fx-finX())<12&&Math.abs(fy-finY()+2)<7;
/* навколо паростка лишається вільне коло 3×3 */
const finNear=(tx,ty)=>stageOf()>=2&&Math.abs(tx-S.fin.x)<=1&&Math.abs(ty-S.fin.y)<=1;

/* ---------- де садити ---------- */
/* '' = можна. Крона не має закривати двері й вогнище */
function canPlant(tx,ty){const X=tx*T+8,Y=ty*T+12;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=tx+i,y=ty+j;if(!yard(x,y)||builtAt(x,y)||plots.some(q=>q.x===x*T&&q.y===y*T)||staticSolid(x*T+8,y*T+8)||staticSolid(x*T+8,y*T+15))return'Паростку потрібне вільне місце 3×3'}
 for(const[x,y]of[[door.x,door.y],[fire.x,fire.y-6]])if(Math.abs(x-X)<62&&y>Y-108&&y<Y+16)return'Тут дерево закриє двері або вогнище';return''}
let spotC=null,spotVer=-1;
function plantSpot(){if(spotVer===buildVer&&builtRef===S.built)return spotC;let b=null,bd=1e9;const z=TERRITORIES.home;builtAt(0,0);for(let y=z.y0;y<z.y1;y++)for(let x=z.x0;x<z.x1;x++){const d=Math.hypot(x-73,y-70);if(d<bd&&!canPlant(x,y)){bd=d;b={x,y}}}spotVer=buildVer;return spotC=b}
const underfoot=()=>({x:(S.p.x+9)/T|0,y:(S.p.y+16)/T|0});
/* що робить кнопка дії: насіння, посадка, дерево */
function finTarget(m){const s=stageOf();if(s===0&&stat('brute')>0&&dist(m.x,m.y,LAIR.x,LAIR.y)<34)return{type:'seed',label:'Узяти насіння'};
 if(s===3&&dist(m.x,m.y,finX(),finY())<30)return{type:'tree',label:'Згадати'};return null}
function plantTarget(){if(stageOf()!==1||!safe()||foes.length)return null;const a=underfoot();return canPlant(a.x,a.y)?null:{type:'sow',label:'Посадити насіння',at:a}}
function finAct(t){if(t.type==='tree')return summary();
 if(t.type==='seed'){S.fin.stage=1;burst(LAIR.x,LAIR.y-6,['#fff1a8','#ffd36b','#9ddc62'],30,90);jingle([392,494,587,784,988]);say('Прадавнє насіння! Воно тепле, наче серце. Неси його додому',7);return save()}
 const items=[{n:'Посадити тут',d:'Уночі по паросток прийдуть звірі. Доживе до світанку, і виросте дерево',img:seedArt,f:()=>{close();plantSeed(t.at)}},{n:'Ще ні',d:'Можна вибрати інше місце у дворі',f:close}];open('Прадавнє насіння','Дерево лишиться тут назавжди.',items)}
function plantSeed(a){if(stageOf()!==1||canPlant(a.x,a.y))return;Object.assign(S.fin,{stage:2,x:a.x,y:a.y,hp:SPROUT_HP,day:night()?S.day:0,tries:0});spotVer=-1;burst(finX(),finY(),['#8a6844','#a5805a','#ffd36b'],26,70);sfx('plant');jingle([330,392,494,659]);
 say(night()?'Паросток зійшов! Наступної ночі прийдуть по нього. Приготуйся':'Паросток зійшов! Уночі прийдуть по нього: полагодь паркан, візьми бинти',8);save()}

/* ---------- остання ніч. raid = {live, last, wave, t, gap} ---------- */
const lastDue=()=>stageOf()===2&&S.fin.day!==S.day,lastLive=()=>!!(raid&&raid.last);
const waveSize=i=>Math.max(2,WAVES[i]-(S.fin.tries||0));
function lastStart(){raid={live:true,last:true,lost:0,held:0,scared:0,out:0,wave:0,t:0,gap:WAVE_GAP,away:0};S.fin.hp=SPROUT_HP;foes=foes.filter(f=>f.big);shots=[];raidF=null;S.raidDay=Math.max(S.raidDay,S.day+2);
 say(indoors()?'Ніч прийшла по паросток! Виходь і захисти його!':'Остання ніч. Не дай їм дістатися паростка!',5);shake=.4;tone(70,1.4,'sawtooth',.07,45);tone(280,1.3,'sine',.06,600,.4)}
function nextWave(m){raid.t=0;raid.gap=WAVE_GAP;const st=raidStart(waveSize(raid.wave),indoors()?null:m);raid.wave++;
 for(const[x,y]of st){const f=spawnFoe(x*T+8,y*T+2,false,'wolf');f.raid={chew:0,bite:0,wait:0,flee:false,t:0,stuck:0,far:0};foes.push(f)}
 raidF=null;if(raid.wave>1)say(raid.wave===WAVES.length?'Остання зграя! Тримайся до світанку':'Ще одна зграя!',3);tone(300,1,'sine',.06,640);tone(250,1.1,'sine',.05,520,.4)}
/* укус паростка */
function biteSprout(f){S.fin.hp--;burst(finX(),finY()-4,['#9ddc62','#54ab4f','#8a6844'],8,60);sfx('rustle');if(S.fin.hp<=0)return lastLost('Паросток зів’яв, але корінь живий. Наступної ночі він зійде знову',8);if(S.fin.hp===Math.floor(SPROUT_HP/2))say('Паросток слабне! Відгони звірів від нього',3)}
function lastLost(t,s){S.fin.hp=0;S.fin.day=S.day;S.fin.tries=(S.fin.tries||0)+1;for(const f of raiders()){f.raid.flee=true;f.raid.t=0}raid=null;foes=foes.filter(f=>!f.raid);if(t)say(t,s);tone(220,.8,'triangle',.09,110);save()}
function lastTick(dt,m){S.t=Math.min(S.t,DAY+NIGHT-1);raid.t+=dt;const live=raiders().filter(f=>!f.raid.flee),away=indoors()||dist(m.x,m.y,finX(),finY())>260;
 if(away){if(!(raid.away>0))say('Паросток лишився сам! Повертайся',3);raid.away+=dt;if(raid.away>4){S.fin.hp-=dt*1.2;if(S.fin.hp<=0)return lastLost('Паросток зів’яв без захисту, але корінь живий. Наступної ночі спробуй знову',8)}return}raid.away=0;
 if(raid.wave<WAVES.length){if(live.length?raid.wave&&raid.t>WAVE_MAX:(raid.gap-=dt)<=0)nextWave(m)}
 else if(!live.length&&(raid.gap-=dt)<=0)lastWon()}
function lastWon(){raid=null;foes=[];S.fin.stage=3;S.fin.hp=SPROUT_HP;S.fin.seen=0;S.fin.won=S.day+1;spotVer=-1;newDay();startFinale()}

/* ---------- малюнки ---------- */
const seedArt=make(14,14,(r,e)=>{e('#8a4a24',7,8,4.2,5);e('#d98a3e',6.4,7.4,3.2,4);e('#ffd36b',5.8,6.4,1.8,2.4);r('#fff6cf',5,5,1,2);r('#9ddc62',7,1,1,3);r('#9ddc62',8,1,2,1)},true);
/* 0 зів'ялий, 1 надкушений, 2 цілий */
const sproutArt=[0,1,2].map(v=>make(20,22,(r,e)=>{e('#5e3b2a',10,18.5,7,2.6);e('#7a5136',10,17.8,5.6,1.8);if(!v){r('#8a7a4a',10,12,1,6);r('#8a7a4a',11,11,3,1);r('#a08a52',13,12,2,3);return}
 r('#3f8f4a',9,8,2,10);r('#74c455',9,8,1,9);e('#54ab4f',5.5,9,4,2.4);e('#9ddc62',5,8.4,2.8,1.3);if(v>1){e('#54ab4f',14.5,7,4,2.6);e('#9ddc62',14,6.4,2.8,1.4);e('#ffd36b',10,5,2,2.4);r('#fff6cf',9,4,1,2)}else{e('#54ab4f',13,9,2,1.6)}},true));
/* ріст: вісім справжніх кадрів, крона окремо, щоб гойдалась і ставала прозорою */
const TREE_N=8,treeC=[];
function treeArt(k){if(treeC[k])return treeC[k];const s=(k+1)/TREE_N,W_=152,H_=116,BX=76,H0=Math.round(12+40*s),top=108-H0;
 const trunk=make(W_,H_,(r,e)=>{for(let y=top;y<109;y++){const q=(y-top)/H0,w=Math.max(1,Math.round((1+9*s)*(.62+.38*q)+Math.max(0,q-.8)*22*s)),x=BX+Math.round(Math.sin(q*3)*2*s);r('#4a3032',x-w,y,w*2,1);r('#7a4e38',x-w,y,Math.max(1,w*1.5|0),1);r('#b07a4c',x-w+1,y,Math.max(1,w*.45|0),1)}
  if(s>.45){for(const d of[-1,1])for(let i=0;i<34*s;i++){const x=BX+d*(4+i),y=Math.round(top+15*s-i*.55);r('#4a3032',x-1,y+1,3,2);r('#8a5a3b',x-1,y,3,1)}for(const[x,y]of[[-3,16],[2,26],[-1,34]])r('#3a2529',BX+x,top+y*s|0,1,4*s|0)}},true);
 const cy=top-6*s,crown=make(W_,H_,(r,e)=>{const c=['#24584a','#357a4c','#5aa552','#94d163','#dff0a0'],B=[[0,-4,28],[-30,3,22],[30,3,22],[-52,8,16],[52,8,16],[-22,-16,20],[22,-16,20],[0,-24,18],[-40,-7,16],[41,-7,16],[-12,9,15],[14,9,15]].map(([x,y,q])=>[BX+x*s,cy+y*s,Math.max(2.5,q*s)]);let n=0;const h=()=>hash(311+n++,7);
  for(const[x,y,q]of B)e(c[0],x,y+2*s,q,q*.94);for(const[x,y,q]of B)e(c[1],x-s,y,q-1,q*.86);for(const[x,y,q]of B)if(q>5){e(c[2],x-2*s,y-3*s,q*.78,q*.68);e(c[3],x-q*.34,y-q*.4,q*.42,q*.32)}
  for(const[x,y,q]of B)for(let i=0;i<q*6;i++){const a=h()*TAU,d=Math.sqrt(h())*q,u=Math.cos(a)*d,v=Math.sin(a)*d*.9;r(c[clamp((-u*.5-v)/q*1.6+1.8+h()*1.2,0,4)|0],Math.round(x+u),Math.round(y+v),2,1)}
  /* цвіт */if(k>=5)for(const[x,y,q]of B)for(let i=0;i<q*(k-4)*.34;i++){const a=h()*TAU,d=Math.sqrt(h())*q*.92,X=Math.round(x+Math.cos(a)*d),Y=Math.round(y+Math.sin(a)*d*.9),p=h();r(p<.5?'#ffd3e0':p<.8?'#fff6e0':'#ffc24d',X-1,Y,3,1);r(p<.5?'#fff0f5':'#ffffff',X,Y-1,1,3);r('#ffb02e',X,Y)}},true);
 return treeC[k]={trunk,crown}}
const drawTree=(k,x,y)=>{const a=treeArt(k),s=(k+1)/TREE_N;shadow(x,y+1,46*s+4,9*s+2);img(a.trunk,x-76,y-106);ghost(!cine&&hides(x-64,y-104,128,68,y+4),.4,()=>img(a.crown,x-76+Math.round(Math.sin(clock*.9)*1.3*s),y-106))};
/* квіти на місці попелу: сталі місця навколо дерева */
const ASH_N=300,ASH_R=360,bloom=['#ff8fb1','#fff1a8','#b79cff','#ffffff'].map(c=>[make(9,9,r=>{r('#3f8f4a',4,4,1,5);r('#54ab4f',3,5,3,2)},true),make(9,10,r=>{r('#3f8f4a',4,5,1,5);r('#54ab4f',2,7,2,1);r(c,3,3,3,3)},true),make(11,11,r=>{r('#3f8f4a',5,6,1,5);r('#54ab4f',3,8,2,1);r('#54ab4f',6,9,2,1);r(c,4,1,3,5);r(c,3,2,5,3);r('#ffb02e',5,3)},true)]);
const ashArt=[0,1].map(v=>make(16,8,(r,e)=>{e('#77707c',8,4.6,v?7:5,2.6);e('#a39ca6',7,4,v?5:3.4,1.6);r('#c9c2ca',5,3,3,1);if(v)r('#ff9a5a',10,5,1,1)}));
let ashC=null,ashKey='';
function ashSpots(){const key=S.fin.x+','+S.fin.y;if(ashKey===key)return ashC;ashKey=key;ashC=[];for(let i=0;i<ASH_N;i++){const a=hash(i,41)*TAU,d=20+Math.sqrt(hash(41,i))*ASH_R,x=finX()+Math.cos(a)*d,y=finY()+Math.sin(a)*d*.8;if(staticSolid(x,y)||staticSolid(x,y+5)||pathDist(x,y)<9||plots.some(q=>x>q.x-6&&x<q.x+22&&y>q.y-6&&y<q.y+22)||dist(x,y,fire.x,fire.y)<20)continue;ashC.push({x,y,d,v:i%4,o:hash(i,43)})}return ashC}
/* wave: докуди дійшов цвіт; ash: яка частка попелу вже лягла */
function drawBloom(cx,cy,cw,ch){const live=lastLive();if(stageOf()!==3&&!live)return;const w=cine?cine.wave:live?-1:1e9,ash=live?clamp((raid.wave+raid.t/WAVE_MAX)/3,.1,1):1;let i=0;
 for(const q of ashSpots()){if(lowFx&&i++%2)continue;if(q.x<cx-9||q.x>cx+cw+9||q.y<cy-9||q.y>cy+ch+12||S.built.length&&builtAt(q.x/T|0,q.y/T|0))continue;const k=(w-q.d)/14;if(k<0){if(q.o<ash)img(ashArt[q.v&1],q.x-8,q.y-4);continue}const f=bloom[q.v][k<1?0:k<2.2?1:2];img(f,q.x-(f.width>>1),q.y-8+(k<3?-Math.sin(k)*2:0))}}
/* усе, що стоїть на землі: насіння, паросток, дерево */
function drawFinal(list,vis){const s=stageOf();if(s===0){if(S.quest>=10&&vis(LAIR.x,LAIR.y))list.push([LAIR.y+2,()=>{shadow(LAIR.x,LAIR.y+6,9,3);for(const[a,b]of[[-13,2],[9,4],[-3,8]])img(pebble,LAIR.x+a,LAIR.y+b-4);glow(LAIR.x,LAIR.y-4,24+Math.sin(clock*3)*3,'rgba(255,211,107,.45)');img(seedArt,LAIR.x-7,LAIR.y-11+Math.sin(clock*2)*2)}]);return}
 if(s===2){const x=finX(),y=finY(),v=S.fin.hp<=0?0:S.fin.hp<SPROUT_HP/2?1:2;if(vis(x,y))list.push([y+3,()=>{if(v)glow(x,y-8,18+Math.sin(clock*3)*2,'rgba(255,226,130,.4)');img(sproutArt[v],x-10+(v?Math.round(Math.sin(clock*2)*.7):0),y-18);if(lastLive()){R('#171320',x-13,y-26,26,4);R(S.fin.hp<SPROUT_HP/2?'#ef5d60':'#9bd45a',x-12,y-25,24*Math.max(0,S.fin.hp)/SPROUT_HP,2)}}])}
 if(s===3){const x=finX(),y=finY();if(x>cam.x-85&&x<cam.x+cv.width+85&&y>cam.y-20&&y<cam.y+cv.height+120)list.push([y+4,()=>{const k=cine?cine.k:TREE_N-1;if(k<0)img(sproutArt[2],x-10,y-18);else drawTree(k,x,y)}])}}
/* світло вночі: паросток і дерево самі ледь сяють */
const finLight=(cx,cy)=>stageOf()===2&&S.fin.hp>0?[finX()-cx,finY()-cy-6,lastLive()?86:44,.8]:stageOf()===3?[finX()-cx,finY()-cy-50,100,.75]:null;
/* попіл сиплеться в останню ніч, пелюстки падають біля дерева */
function drawFalling(cw,ch,cx,cy){const live=lastLive();if(!live&&stageOf()!==3)return;const wrap=(v,m)=>((v%m)+m)%m;if(live){for(let i=0;i<(lowFx?14:34);i++){const x=wrap(hash(i,9)*cw*2+Math.sin(clock*.7+i)*14-cx,cw+8)-4,y=wrap(hash(9,i)*ch*2+clock*(10+i%4*5)-cy,ch+8)-4;g.globalAlpha=.55;R(i%7?'#cfc6d0':'#ff9a5a',x,y,i%3?1:2,i%3?1:2)}g.globalAlpha=1;return}
 const x0=finX()-cx,y0=finY()-cy;if(x0<-90||x0>cw+90||y0<-60||y0>ch+130||cine&&cine.k<TREE_N-1)return;for(let i=0;i<(lowFx?6:12);i++){const q=(clock*(.1+hash(i,3)*.06)+hash(i,8))%1,x=x0-64+hash(i,5)*128+Math.sin(clock*1.4+i*2)*9,y=y0-72+q*80;R(i%3?'#ffd3e0':'#fff6e0',x,y,(clock*3+i|0)%2?2:1,(clock*3+i|0)%2?1:2)}}

/* ---------- сцена світанку ---------- */
/* cine = {t, k кадр дерева (-1 паросток), wave радіус цвіту} */
let cine=null,finSong=false;
const CINE=[[.6,'Світає. Ніч відступила.'],[3.2,'Паросток тягнеться до світла…'],[8.6,'…і там, де лежав попіл, проростають квіти.'],[13.6,'Після великої пожежі лишився попіл. А тепер тут дім.']],CINE_END=18.5,GROW=[3.4,8.2];
function startFinale(){if(!$('menu').hidden)close();if(indoors())S.scene='world';cine={t:0,k:-1,wave:0,said:-1};finSong=true;paused=true;placing=null;foes=[];shots=[];falls=[];fishing=null;parts=[];texts=[];msgT=0;hurt=0;shake=0;moving=false;roll=0;swing=0;fade=1;S.t=0;release();
 /* герой ліворуч від дерева, Марта праворуч */const y=finY()-14,side=[-1,1].find(d=>!solid(finX()+d*34-9,y))||-1;S.p={x:finX()+side*34-9,y};face={x:-side,y:0};if(solid(S.p.x,S.p.y))S.p={x:finX()-9,y:finY()+2};if(S.home>=GUEST){martaPos.x=finX()-side*32-9;martaPos.y=y;Object.assign(martaPos,{d:0,v:1,w:0,wait:4,path:[]})}
 $('app').classList.add('cine');$('cine').hidden=false;$('cine').firstElementChild.textContent='';save()}
function cineTick(dt){const c=cine;c.t+=dt;/* кадри дерева готуємо наперед, по одному */if(c.t<GROW[0])treeArt(Math.min(TREE_N-1,c.t/3*TREE_N|0));S.t=Math.min(12,c.t*.85);const n=CINE.filter(q=>q[0]<=c.t).length-1;if(n!==c.said){c.said=n;const p=$('cine').firstElementChild;p.textContent=CINE[n][1];p.classList.remove('in');void p.offsetWidth;p.classList.add('in')}
 const k=c.t<GROW[0]?-1:Math.min(TREE_N-1,(c.t-GROW[0])/(GROW[1]-GROW[0])*TREE_N|0);if(k>c.k){c.k=k;const s=(k+1)/TREE_N,x=finX(),y=finY();smoke(x,y,4+k*2,40+k*8);burst(x,y-60*s,['#9ddc62','#ffd36b','#ffd3e0'],8+k*3,60+k*8);shake=.12+k*.02;const f=[294,370,440,494,587,740,880,988][k];tone(f,.5,'triangle',.08);tone(f*2,.4,'sine',.03,null,.06);SFX_grow(k)}
 if(c.t>8.4)c.wave=(c.t-8.4)*ASH_R*1.45/4.6;if(c.t>=CINE_END)endFinale()}
const SFX_grow=k=>{hiss(300+k*40,.3,.14,'lowpass',.7,130);if(k===TREE_N-1)jingle([587,740,880,1175])};
/* камера дивиться на дерево */
const cineCam=()=>({x:finX()-9,y:finY()-11-44*clamp((cine.t-2.6)/4,0,1)});
function drawRays(cw,ch){if(!cine||lowFx)return;const a=clamp((cine.t-2)/5,0,1)*.32;if(a<=0)return;g.globalCompositeOperation='lighter';g.globalAlpha=a*(.85+.15*Math.sin(clock*.8));for(const x of[cw/2-210,cw/2-40])g.drawImage(shafts,Math.round(x),0,260,ch);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function stopCine(){cine=null;$('cine').hidden=true;$('app').classList.remove('cine')}
function endFinale(){if(!cine)return;stopCine();S.t=12;S.fin.seen=1;fade=0;save();summary()}
/* підсумок історії. Відкривається й потім: дія біля дерева */
function summary(){const chests=POIS.filter(p=>p.kind==='chest'||p.kind==='relic'),n=stat,time=S.played/60|0,rows=[['Днів прожито',S.day-1],['Рівень героя',S.lvl],['Звірів здолано',n('kill')],['Дерева добуто',n('wood')],['Врожаю зібрано',Object.keys(CROPS).reduce((a,k)=>a+n(k),0)],['Риби спіймано',n('fish')],['Скрині й реліквії',chests.filter(p=>S.opened[p.id]).length+' з '+chests.length],['Місць відкрито',POIS.filter(p=>S.found[p.id]).length+' з '+POIS.length],['Прохань Марти',(S.marta.n||0)+' з '+ASKS.length],['Час у грі',(time>=60?(time/60|0)+' год ':'')+time%60+' хв']];
 const b=open('Попіл став садом','Твоя історія',[],{cls:'fin'}),c=el('canvas'),a=treeArt(TREE_N-1);c.width=152;c.height=116;const x=c.getContext('2d');x.drawImage(a.trunk,0,0);x.drawImage(a.crown,0,0);
 const d=el('div'),l=el('div','rows');for(const[t,v]of rows){const r=el('div','',t);r.append(el('b','',v));l.append(r)}d.append(el('p','','Дерево тепер твоє. Грядки, гори й руїни чекають: живи далі, скільки захочеш.'),l,itemButton({n:'Жити далі',f:()=>{close();say('День '+S.day+'. Під деревом тихо й світло.',4)}}));b.append(c,d)}
