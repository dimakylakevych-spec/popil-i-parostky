'use strict';
/* ---------- 7.0Б: коваль. Кузня на схід від двору: вдень кує, розжарює залізо в горні, на ніч зачиняється.
   S.smith: came, met, hut кузня стоїть, n виконані прохання, asked/day поточне, mark клеймо майстра ---------- */
const FORGE={x:1516,y:1164,cost:{wood:30,stone:50,coal:10,iron:8}},ANVIL={x:FORGE.x+40,y:FORGE.y+20},GORN={x:FORGE.x+29,y:FORGE.y-20};
const forgeUp=()=>S.smith.hut>0,smithHere=()=>S.smith.came>0;
const forgeSolid=(x,y)=>smithHere()&&(Math.abs(x-ANVIL.x)<9&&Math.abs(y-ANVIL.y+2)<5||forgeUp()&&x>FORGE.x-49&&x<FORGE.x+51&&y>FORGE.y-30&&y<FORGE.y);
/* речі, де є мідь або залізо, після появи кузні дешевші на п'яту частину */
const gearCost=g=>forgeUp()&&(g.cost.copper||g.cost.iron)?Object.fromEntries(Object.entries(g.cost).map(([k,v])=>[k,Math.max(1,Math.round(v*.8))])):g.cost;
/* щоранку лагодить три найгірші секції паркана */
function smithFix(){if(!forgeUp())return 0;const l=hurtWalls().sort((a,b)=>a.hp/BUILD[a.k].hp-b.hp/BUILD[b.k].hp).slice(0,3);for(const b of l)b.hp=BUILD[b.k].hp;if(l.length)rebuilt();return l.length}

/* ---------- картинки ---------- */
const SMITHY={shirt:'#7a3f38',light:'#a8604c',dk:'#532a2c',cape:['#7a3f38','#a8604c','#532a2c'],hair:'#33272c',shine:'#57424a',hairD:'#231a20',scarf:'#8a3f36',scarfL:'#c2684e',scarfD:'#5c2a2c',head:'smith',body:'smith',pants:'#4a4650',pd:'#35323c',boot:'#3f2e2c',bl:'#6b4d40'};
const smithSet=look(SMITHY),smithBare=person(2,0,{...SMITHY,bare:1}),smithFace=make(18,16,(r,e,x)=>{x.drawImage(smithSet[0][0],-1,-1)});
/* удар молотом: замах, політ, удар, відскок. Рука й молот окремо від тіла, контур спільний */
const smithHit=[[13,6,11,0,0],[17,7,19,2,0],[18,12,21,10,1],[17,9,20,5,0]].map(([hx,hy,mx,my,low])=>make(32,29,(r,e,x)=>{x.drawImage(smithBare,0,4);const ln=(c,a,b,d,f,w)=>{for(let i=0;i<=12;i++)r(c,Math.round(a+(d-a)*i/12),Math.round(b+(f-b)*i/12),w,w)};
 ln('#7a5237',hx+1,hy+5,mx+2,my+6,1);ln('#532a2c',10,17+low,hx,hy+5,3);ln('#a8604c',10,16+low,hx,hy+4,2);r('#ecbd94',hx,hy+4,3,3);r('#c98f69',hx,hy+6,3,1);
 r('#6f7b84',mx,my+3,7,5);r('#c4d0d4',mx,my+3,7,1);r('#98a6ad',mx,my+4,2,3);r('#4b565f',mx,my+7,7,1)},true));
const smithTongs=make(20,29,(r,e,x)=>{x.drawImage(smithSet[1][0],0,4);r('#4b565f',13,6,1,9);r('#8a979f',15,6,1,9);r('#c98f69',13,14,3,2)},true);
const SLATE=['#26222c','#3b3642','#544e5c','#6e6775','#8f8795'];
const anvilArt=make(22,16,r=>{r(WOOD[1],6,11,11,4);r(WOOD[3],6,11,9,4);r(WOOD[5],6,11,9,1);r(WOOD[2],9,12,1,3);r(WOOD[2],13,12,1,3);r('#554d5f',6,13,11,1);r('#4b565f',8,8,7,3);r('#6f7b84',8,8,4,3);r('#6f7b84',4,4,14,4);r('#98a6ad',4,4,14,2);r('#d3dde0',5,4,13,1);r('#4b565f',5,7,13,1);r('#6f7b84',1,5,3,2);r('#98a6ad',1,5,3,1)},true);
const forgeArt=make(124,108,(r,e)=>{const P=WOOD,cy=100;
 /* комин горна */stones(r,83,10,17,44,21);r(STONE[4],81,8,21,4);r(STONE[5],81,8,20,1);r(STONE[1],81,12,21,1);r(STONE[0],85,7,13,1);r('#3b3038',86,13,4,5);r('#3b3038',92,16,3,4);
 /* відкрита майстерня: стіна з дощок, інструмент */for(let x=66,k=0;x<112;x+=5,k++){r(P[1+(k%2)],x,58,5,32);r(P[2+(k%2)],x,58,4,32);r(P[0],x+4,58,1,32)}r(P[1],66,64,46,2);r(P[4],66,64,46,1);
 for(const[x,h]of[[68,9],[72,12]]){r('#4b565f',x,66,1,h);r('#98a6ad',x+1,66,1,h);r('#6f7b84',x-1,65+h,4,3)}
 r('#6f7b84',106,67,4,6);r('#c4d0d4',106,67,3,1);r(P[5],107,73,2,7);
 /* горно: кам'яна піч з аркою */stones(r,77,62,29,37,33);r(STONE[5],77,62,28,1);r(STONE[0],82,74,19,20);r(STONE[0],84,72,15,2);for(const[x,y]of[[80,76],[80,81],[80,86],[100,76],[100,81],[100,86]]){r(STONE[4],x,y,3,4);r(STONE[5],x,y,2,1)}r(STONE[4],85,70,13,3);r(STONE[5],85,70,12,1);r('#1a1218',84,75,15,18);r('#3a1c1e',84,88,15,5);r(STONE[3],80,93,23,3);r(STONE[5],80,93,22,1);
 /* зруб ліворуч */logs(r,16,56,49,34,P,7,9);for(const x of[12,61])for(let k=0;k<5;k++){const y=56+k*7;r(P[1],x,y,7,6);r(P[4],x+1,y,5,5);r(P[5],x+1,y,4,1);r(P[2],x+2,y+2,3,2);r(P[1],x+1,y+5,5,1)}stones(r,13,89,55,10,17);
 /* дах: два схили зі сланцю */const tile=(cx,w0,w1,y0,rows,sd)=>{for(let k=0;k<rows;k++){const y=y0+k*5.6|0,w=w0+(w1-w0)*(k+.5)/rows|0;for(let x=-w+(k%2?-3:0);x<w;){const W_=5+(hash(x+41+sd,k)*3|0),a=Math.max(-w,x),b=Math.min(w,x+W_),q=hash(x+27,k*5+sd),t=clamp(Math.round(2.35-(x/w)*.8-k*.03+(q-.5)*1.7),1,4),d=hash(k,x+sd)>.75?1:0;if(b>a){r(SLATE[t],cx+a,y,b-a,7+d);r(SLATE[Math.min(4,t+1)],cx+a,y,b-a-1,1);r(SLATE[t-1],cx+a,y+5,b-a,1+d);r(SLATE[0],cx+b-1,y+1,1,5+d)}x+=W_}}};
 tile(91,24,28,42,3,5);r(P[0],62,59,58,1);for(let x=63;x<118;x+=6){r(P[2],x,58,4,3);r(P[4],x,58,3,1)}for(let i=0;i<3;i++)for(let x=66;x<112;x++)if(!i||(x+i)%2)r(P[0],x,61+i,1,1);
 tile(40,20,37,14,8,11);for(let x=20;x<60;x+=8){r(SLATE[1],x,11,8,5);r(SLATE[4],x,11,7,1);r(SLATE[3],x,12,7,2);r(SLATE[0],x+7,11,1,5)}r(P[0],2,60,76,1);for(let x=3;x<77;x+=6){r(P[2],x,59,4,3);r(P[4],x,59,3,1)}for(let i=0;i<4;i++)for(let x=16;x<65;x++)if(i<2||(x+i)%2)r(P[i<2?0:1],x,62+i,1,1);
 /* нижній край сірого даху тепліший від іржі та моху */for(let i=0;i<7;i++){const k=2+hash(i,81)*5|0,x=40+(hash(81,i)*2-1)*(18+k*2)|0,y=16+k*5.6|0;r(i%3?LEAFS[1]:'#6a4038',x,y+1,5,2);r(i%3?LEAFS[2]:'#8f5a46',x,y,4,1)}
 /* стовп навісу */r(P[1],112,60,5,39);r(P[5],112,60,4,39);r(P[3],113,62,2,37);r(P[2],108,62,4,3);r(P[4],108,62,4,1);stones(r,110,95,9,5,4);
 /* двері з підковою */r(P[0],35,66,20,31);r(P[5],36,67,18,29);r(P[0],37,69,15,26);for(let i=0;i<3;i++){r(['#7c4038','#94503f','#8a4a3c'][i],37+i*5,70,5,25);r('#3b2024',41+i*5,70,1,25)}r('#c27a5c',37,70,15,1);for(const y of[74,89]){r('#2c2430',37,y,11,2);r('#6f6a78',37,y,9,1)}for(const[x,y,w,h]of[[42,78,2,5],[47,78,2,5],[43,77,5,2]])r('#c4d0d4',x,y,w,h);r('#e4bd62',49,84,2,3);
 stones(r,32,95,26,5,3);r(STONE[5],32,95,25,1);
 /* вікно */r(P[0],18,67,14,15);r(P[5],19,68,12,13);r('#5f91a3',21,70,8,9);r('#8dbdc4',21,70,8,4);r('#d5ece4',22,71,2,2);r(P[4],24,70,2,9);r(P[4],20,74,10,1);r(P[1],17,82,16,2);r(P[4],17,81,16,1);
 /* вивіска */r('#2c2430',57,66,8,1);r('#2c2430',58,67,1,3);r('#2c2430',63,67,1,3);r(P[1],56,70,10,9);r(P[4],56,70,9,8);r('#33272c',58,73,6,1);r('#33272c',59,74,3,1);r('#33272c',59,75,4,1);
 /* вугілля, колесо */for(let i=0;i<16;i++){const x=67+hash(i,7)*9|0,y=98-hash(7,i)*6*(1-Math.abs(x-71)/8)|0;r(['#1b1820','#2f2a36','#4a4454'][i%3],x,y,3,2);r('#6e6775',x,y)}
 e(P[1],11,92,7,7);e(P[4],11,92,6,6);e('#574249',11,92,4,4);r(P[4],10,87,2,11);r(P[4],5,91,12,2);r('#c4d0d4',10,91,2,2);
 leafy(r,24,98,14,6,2.4,52,POSY.slice(1,3))},true);

/* ---------- де він і що робить ---------- */
let smithPos=null;
const smithDoor={x:FORGE.x-26,y:FORGE.y-14},smithDay=()=>S.t<DAY-8&&!(raid&&raid.live),atAnvil={x:ANVIL.x-25,y:ANVIL.y-22},atHearth={x:GORN.x-10,y:FORGE.y-15},FORGE_T=10.8,GORN_T=4.5,BLOW=.9;
function smithPut(){const day=smithDay(),q=day?atAnvil:smithDoor;smithPos={x:q.x,y:q.y,d:day?1:0,v:day?0:1,w:0,s:0,in:day?0:1,job:'hit',c:0,near:0,hot:1}}
function smithTick(dt){if(!smithHere()){if(hutUp()&&stat('iron')>=10&&!lastLive()&&!cine){S.smith.came=1;raidBase=null;smithPut();if(!indoors()&&solid(S.p.x,S.p.y))S.p.y=ANVIL.y-6;say('На схід від двору дзвенить молот. Прийшов коваль!',5);save()}return}
 if(!smithPos)smithPut();const M=smithPos,far=indoors()?999:dist(M.x,M.y,S.p.x,S.p.y),day=smithDay();
 if(far>420){if(!!M.in===day)smithPut();return}
 if(M.in){if(!day)return;Object.assign(M,{in:0,x:smithDoor.x,y:smithDoor.y,job:'hit',c:0,hot:0});if(far<200)sfx('door')}
 if(far<(M.near?34:26)){if(!M.near||clock-M.look>.5){M.look=clock;martaTurn(M,S.p.x-M.x,S.p.y-M.y)}M.near=1;M.w=0;return}
 if(M.near){M.near=0;M.c=M.job==='hit'?Math.ceil(M.c/BLOW)*BLOW:M.c}
 const q=!day?smithDoor:M.job==='hit'?atAnvil:atHearth;
 if(dist(M.x,M.y,q.x,q.y)<1){M.w=0;if(!day){M.in=1;if(far<200)sfx('door');return}const a=M.c;M.c+=dt;
  if(M.job==='hit'){M.d=1;M.v=0;M.hot=Math.max(.15,M.hot-dt*.07);if(a%BLOW<.5&&M.c%BLOW>=.5&&far<220){burst(ANVIL.x-2,ANVIL.y-12,M.hot>.4?['#fff1a8','#ffc24d','#ff8a2e']:['#ffc24d','#c9a27c'],M.hot>.4?6:3,60);if(far<150){const k=1-far/170;tone(1480,.09,'triangle',.05*k,1390);tone(2230,.16,'sine',.022*k,2200,.01)}}if(M.c>=FORGE_T){M.c=0;M.job=forgeUp()?'heat':'rest'}}
  else if(M.job==='rest'){M.d=0;M.v=1;if(M.c>=3){M.c=0;M.job='hit';M.hot=.7}}
  else{M.d=0;M.v=-1;if(Math.random()<dt*7&&far<220)burst(GORN.x,GORN.y+8,['#ffd36b','#ff8a2e'],1,26);if(M.c>=GORN_T){M.c=0;M.job='hit';M.hot=1}}return}
 /* до дверей іде вздовж фасаду */
 const low=FORGE.y-9,g_=q===smithDoor||Math.abs(M.x-q.x)>1&&M.x<FORGE.x-4?M.y<low-.5&&Math.abs(M.x-q.x)>1?{x:M.x,y:low}:Math.abs(M.x-q.x)>1?{x:q.x,y:M.y}:q:Math.abs(M.y-q.y)>1?{x:M.x,y:q.y}:q,d=dist(M.x,M.y,g_.x,g_.y),step=Math.min(d,FISHER_V*dt);if(!M.w)M.s=5;M.w=1;martaTurn(M,g_.x-M.x,g_.y-M.y);if(d<=step+.01){M.x=g_.x;M.y=g_.y}else{M.x+=(g_.x-M.x)/d*step;M.y+=(g_.y-M.y)/d*step}M.s+=step}

/* ---------- малювання ---------- */
const smithFrame=M=>M.w?Math.floor(M.s/5)%4:0,smithBusy=M=>!M.w&&!M.near&&!M.in;
function drawSmith(list,vis){if(!smithHere())return;const dk=duskK(),M=smithPos;
 if(vis(FORGE.x,FORGE.y-30)){if(forgeUp())list.push([FORGE.y,()=>{const x=FORGE.x-62,y=FORGE.y-98;ghost(hides(x+4,y+12,114,82,FORGE.y),.45,()=>{img(forgeArt,x,y);
    /* вогонь у горні: язики в тій самій сітці пікселів */const hot=M&&M.job==='heat'&&smithBusy(M)?1:0,low=smithDay()?0:1;if(low)R('#4a1a1c',x+84,y+80,15,11);for(let i=0;i<15;i++){const h=Math.round((low?1:hot?9:5)+Math.sin(clock*(7+i%3)+i*1.9)*(low?.6:2)+(7-Math.abs(i-7))*(low?0:.5));if(h<1)continue;const X=x+84+i,Y=y+92;R('#c9402c',X,Y-h-1,1,h+2);if(h>2)R('#ff8a2e',X,Y-h+1,1,h);if(h>5&&i>2&&i<12)R('#ffd36b',X,Y-h+4,1,h-3)}for(const i of[1,4,8,11])R(Math.sin(clock*3+i)>0?'#ff8a2e':'#a8362c',x+84+i,y+91,2,2);
    if(dk){const a=g.globalAlpha;g.globalAlpha=a*dk;for(const o of[0,5])for(const u of[0,5]){R('#f2a54a',x+21+o,y+70+u,3,4);R('#ffd889',x+21+o,y+70+u,2,3)}g.globalAlpha=a}});
   if(smithDay())for(let i=0;i<4;i++){const k=(clock*.24+i/4)%1,f=FX.puff[Math.min(6,1+k*6|0)];g.globalAlpha=.45*(1-k);img(f,x+82+Math.sin(k*5+i)*3+k*14,y-6-k*34)}g.globalAlpha=1}]);
  else list.push([FORGE.y-8,()=>{foot_(FORGE.x,FORGE.y-10,18,5);img(tent,FORGE.x-17,FORGE.y-36)}]);
  list.push([ANVIL.y,()=>{foot_(ANVIL.x,ANVIL.y-1,9,3);img(anvilArt,ANVIL.x-11,ANVIL.y-14);if(M&&M.job==='hit'&&!M.in&&!(M.w&&M.hot<.9)&&smithDay()){const c=M.hot>.7?['#ffe9a0','#ffc24d']:M.hot>.4?['#ffb04a','#e8622e']:['#c8503a','#8a3a34'];R('#33272c',ANVIL.x-6,ANVIL.y-12,10,3);R(c[1],ANVIL.x-5,ANVIL.y-11,8,1);R(c[0],ANVIL.x-5,ANVIL.y-12,8,1)}}])}
 if(!M||M.in||!vis(M.x,M.y))return;list.push([M.y+20,()=>{if(smithBusy(M)&&M.job==='hit'&&dist(M.x,M.y,atAnvil.x,atAnvil.y)<1){const u=M.c%BLOW,k=u<.38?0:u<.46?1:u<.62?2:u<.74?3:0;foot_(M.x+9,M.y+20,6.5,2.6);img(smithHit[k],M.x-1,M.y-7)}else if(smithBusy(M)&&M.job==='heat'&&dist(M.x,M.y,atHearth.x,atHearth.y)<1)img(smithTongs,M.x-1,M.y-7);else drawActor(smithSet,M.x,M.y,M.d,M.v,smithFrame(M));nBubble(SMITH,M.x,M.y)}])}
function smithShade(cast,put,actor,vis){if(!smithHere())return;if(vis(FORGE.x,FORGE.y-30)){if(forgeUp())put(shadeBox(forgeArt,98,28,20),FORGE.x-62,FORGE.y-28);else cast(tent,FORGE.x-17,FORGE.y-36,26);cast(anvilArt,ANVIL.x-11,ANVIL.y-14,14)}const M=smithPos;if(M&&!M.in&&vis(M.x,M.y))actor(smithSet,M.x,M.y,M.d,M.v,smithFrame(M))}
const smithLights=()=>forgeUp()?[[GORN.x,GORN.y+12,50+flick(3)*.5,.9,FIRELIGHT],[FORGE.x-37,FORGE.y-24,36,.85]]:[];

/* ---------- прохання й розмови ---------- */
const SMITH_ASKS=[
 {need:{copper:6},give:{whet:2},xp:12,t:'мідь на заклепки',q:'Заклепки скінчилися. Шість мідних злитків, і паркан стоятиме міцніше.',a:'Гарна мідь, дзвінка. Тримай два точила.'},
 {need:{coal:8},give:{bandage:3},xp:15,t:'вугілля для горна',q:'Горно голодне. Вісім шматків вугілля, щоб тримало жар до вечора.',a:'Оце жар! А бинти бери, у кузні без них ніяк.'},
 {need:{iron:6},give:{tonic:2},xp:18,t:'залізо на скоби',q:'Кую скоби для воріт. Принесеш шість заліза?',a:'Добре залізо, без тріщин. Два відвари тобі за спину.'},
 {kill:'golem',give:{parts:3},xp:25,t:'здолай голема',did:'Розповісти про голема',q:'У горах ходить кам’яний голем. Здолай його, і я зрозумію, як він тримається купи.',a:'Молотом у суглоби? Мудро. Ось деталі, сам з такого розбирав.'},
 {need:{crystal:4},perk:'mark',xp:50,t:'кришталь для клейма',q:'Останнє. Чотири кришталі, і я вирізьблю клеймо майстра. Твоя зброя його заслужила.',a:'Готово. Клеймо на твоїй зброї, тепер вона б’є на десяту частину сильніше.'}];
const SMITH_TALK=['Метал не любить поспіху. Люди теж.','Бий, поки гаряче. Це не лише про залізо.','Паркан оглядаю щоранку. Спи спокійно.','Важкий молот голема бере. Клинком тільки іскри висічеш.','Мідь співає, залізо гуде. Прислухайся, як куватимеш.','Вугілля шукай у горах, воно чорне аж синє.','Рибалка каже, що я розлякав йому карасів. А я кажу, що розбудив.','Був у мене учень. Пішов шукати місто. Може, колись почує молот і вернеться.',
 [()=>stat('brute')>0,'Велетень був із металу? Шкода. Тобто добре, що нема. Але шкода.'],[()=>S.smith.mark,'Клеймо бачу здалеку. Добре лягло.'],[()=>S.eq.weapon==='maul','Оце молот! З таким я б і сам на голема пішов.'],[()=>stageOf()===3,'Пелюстка впала в горно й не згоріла. Сорок років кую, такого не бачив.']];
function smithLine(){const w=S.smith;if(!w.met)return'Мир дому! Почув, що тут знову живуть. Мені б кузню поставити, а я твій двір залізом підіпру.';if(raid&&raid.live)return'Вовки біля паркана! Молот напоготові.';if(!forgeUp())return'На ковадлі під небом багато не накуєш. Поставмо кузню.';
 if(night())return'Горно вже спить, і я майже. Приходь зранку.';if(lowHp())return'Тебе наче під молот поклали. Перев’яжись.';return pickLine(SMITH_TALK,(S.day*2+(w.n||0)))}
const SMITH={id:'smith',n:'Коваль',to:'коваля',dat:'ковалю',ins:'ковалем',here:smithHere,up:forgeUp,s:()=>S.smith,pos:()=>smithPos,cost:FORGE.cost,build:'Збудувати кузню',gives:'Щоранку лагодить 3 секції паркана, речі з міді й заліза дешевші на 20%',goal:'Кузня для коваля',meet:'Познайомся з ковалем',asks:SMITH_ASKS,face:smithFace,line:smithLine,door:{x:FORGE.x-17,y:FORGE.y+4},raise:()=>raiseForge(),extra:()=>[{n:'Майстерня',d:'Речі з міді й заліза дешевші на 20%',img:ui.hammer,f:bench}]};
const smithTalk=said=>nTalk(SMITH,said);
function raiseForge(){if(forgeUp()||!can(FORGE.cost))return;pay(FORGE.cost);S.smith.hut=1;S.smith.day=S.day-1;raidBase=null;close();smithPut();if(solid(S.p.x,S.p.y))S.p={x:FORGE.x-12,y:FORGE.y+14};fade=1;jingle();addXp(15);burst(FORGE.x,FORGE.y-30,['#e3aa6c','#ffc24d','#fbeccb'],40,110);say('Кузня готова! Коваль щоранку лагодитиме паркан, речі з металу дешевші',5);save()}
