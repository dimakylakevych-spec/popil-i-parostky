'use strict';
/* ---------- 7.0Б: сусіди. Рибалка живе біля ставка: вдень ловить, увечері йде до хатини.
   S.fisher: came з'явився, met знайомі, hut хатина стоїть, n виконані прохання, asked/day поточне прохання, line/rod нагороди ---------- */
const HUT={x:pond.x,y:1160,cost:{wood:40,stone:15,resin:6}},PIER={x:pond.x,y:1213,w:20,h:34,W:52,H:20};
const hutUp=()=>S.fisher.hut>0,fisherHere=()=>S.fisher.came>0;
/* стоїть хатина: стіни тверді, а місток дозволяє йти над водою */
const hutSolid=(x,y)=>hutUp()&&Math.abs(x-HUT.x)<36&&y>HUT.y-30&&y<HUT.y;
const onPier=(x,y)=>hutUp()&&y>PIER.y-3&&(y<PIER.y+PIER.h?Math.abs(x-PIER.x)<PIER.w/2-1:y<PIER.y+PIER.h+PIER.H-2&&Math.abs(x-PIER.x)<PIER.W/2-2);
const nearPier=(x,y)=>hutUp()&&Math.abs(x-PIER.x)<PIER.W/2+8&&y>PIER.y-8&&y<PIER.y+PIER.h+PIER.H+14;

/* ---------- картинки ---------- */
const fisherSet=look({shirt:'#46606e',light:'#7093a0',dk:'#2e424f',cape:['#a87b3c','#d6ab5c','#73502a'],under:'#d5d0ba',hair:'#a39c98',shine:'#cfc9c2',hairD:'#746c6c',scarf:'#3f6f86',scarfL:'#6fa6ba',scarfD:'#2a4c60',hat:['#b99556','#e0c17e','#7f6035'],head:'old',pc:'#9a6c40',pl:'#cc9d62',pq:'#5d3f29'});
const fisherFace=make(18,16,(r,e,x)=>{x.drawImage(fisherSet[0][0],-1,-1)});
const SEA=['#22343f','#31505c','#457078','#639392','#8fbab0'];
const hutArt=make(112,104,(r,e)=>{const P=WOOD,cx=56;
 /* труба */stones(r,78,10,11,30,8);r(STONE[4],76,8,15,3);r(STONE[5],76,8,14,1);r(STONE[1],76,11,15,1);r(STONE[0],79,7,9,1);
 /* стіни й кути */logs(r,22,54,68,34,P,7,6);for(const x of[18,87])for(let k=0;k<5;k++){const y=54+k*7;r(P[1],x,y,7,6);r(P[4],x+1,y,5,5);r(P[5],x+1,y,4,1);r(P[2],x+2,y+2,3,2);r(P[1],x+1,y+5,5,1)}
 stones(r,19,86,74,10,12);
 /* дах із потемнілого від вітру ґонту */const rows=8,hw=t=>24+22*t+4*t*t;for(let k=0;k<rows;k++){const y=14+k*5.6|0,w=hw((k+.5)/rows)|0;for(let x=-w+(k%2?-3:0);x<w;){const W_=5+(hash(x+61,k)*3|0),a=Math.max(-w,x),b=Math.min(w,x+W_),q=hash(x+17,k*5+3),t=clamp(Math.round(2.35-(x/w)*.8-k*.03+(q-.5)*1.7),1,4),d=hash(k,x+30)>.75?1:0;if(b>a){r(SEA[t],cx+a,y,b-a,7+d);r(SEA[Math.min(4,t+1)],cx+a,y,b-a-1,1);r(SEA[t-1],cx+a,y+5,b-a,1+d);r(SEA[0],cx+b-1,y+1,1,5+d)}x+=W_}}
 for(let x=33;x<79;x+=8){r(SEA[1],x,11,8,5);r(SEA[4],x,11,7,1);r(SEA[3],x,12,7,2);r(SEA[0],x+7,11,1,5)}
 r(P[0],7,60,98,1);for(let x=8;x<104;x+=6){r(P[2],x,59,4,3);r(P[4],x,59,3,1)}for(let i=0;i<4;i++)for(let x=22;x<90;x++)if(i<2||(x+i)%2)r(P[i<2?0:1],x,62+i,1,1);
 for(let i=0;i<9;i++){const k=1+hash(i,71)*6|0,w=hw(k/rows)-6,x=cx+(hash(71,i)*2-1)*w|0,y=16+k*5.6|0;r(LEAFS[1],x,y+1,5,2);r(LEAFS[2],x,y,4,1);r(LEAFS[3],x+1,y,2,1)}
 /* двері з різьбленою рибою */const dx=cx-9;r(P[0],dx-2,65,22,31);r(P[5],dx-1,66,20,29);r(P[0],dx+1,68,16,27);for(let i=0;i<4;i++){r(['#3f6b78','#4f818c','#467480','#38606c'][i],dx+1+i*4,69,4,26);r('#21333d',dx+4+i*4,69,1,26)}r('#79a9ae',dx+1,69,15,1);r('#e8dcb8',dx+5,77,6,3);r('#e8dcb8',dx+4,78,1,1);r('#e8dcb8',dx+12,76,1,5);r('#e8dcb8',dx+11,78,1,1);r('#21333d',dx+6,78);r('#e4bd62',dx+13,85,2,3);
 stones(r,cx-13,95,26,5,3);r(STONE[5],cx-13,95,25,1);
 /* вікно */r(P[0],25,65,18,17);r(P[5],26,66,16,15);r(P[0],28,68,12,11);r('#5f91a3',29,69,10,9);r('#8dbdc4',29,69,10,4);r('#d5ece4',30,70,3,2);r(P[4],33,68,2,11);r(P[4],28,73,12,1);r(P[1],24,81,20,4);r(P[4],24,81,20,1);leafy(r,34,80,26,9,2.4,5,POSY.slice(0,3));
 /* сітка з поплавцями на стіні */for(let y=0;y<17;y++){const s=Math.round(Math.sin(y/17*Math.PI)*1.5);for(let x=0;x<17;x++)if((x+y)%4===0||(x-y+20)%4===0)r(y>12?'#8d8468':'#c9bd97',69+x+(y>9?s:0),66+y)}r(P[1],67,64,21,2);r(P[4],67,64,20,1);for(const[x,y]of[[69,82],[75,84],[81,83]]){r('#b8483f',x,y,4,3);r('#f08a6c',x,y,2,1)}
 /* весла, діжка, в'ялена риба */for(const[x,t]of[[13,0],[17,3]]){r(P[1],x,55+t,3,40-t);r(P[5],x,55+t,2,40-t);r(P[2],x-1,49+t,5,13);r('#5a8c96',x-1,49+t,4,4);r(P[6],x-1,53+t,2,8)}
 r(P[1],93,82,14,17);r(P[3],92,84,15,13);for(const x of[95,99,103])r(P[1],x,82,1,17);r(P[5],93,83,2,14);r('#554d5f',92,86,15,2);r('#554d5f',92,93,15,2);r('#4a86a0',94,81,11,3);r('#a9d3d0',95,81,5,1);
 leafy(r,21,97,24,8,3,42,POSY.slice(1,4));leafy(r,86,98,20,7,2.6,45,POSY.slice(2,4))},true);
/* в'ялена риба на мотузці: гойдається, тож малюється окремо */
const driedFish=make(6,11,r=>{r('#7f8f98',1,2,4,6);r('#c4cfca',1,2,2,5);r('#5b6974',2,8,2,1);r('#7f8f98',1,9,4,1);r('#2c2430',2,3)},true);
/* місток: ґанок від берега й ширший край над водою; під ним темна вода й палі */
const pierArt=make(PIER.W+8,PIER.h+PIER.H+16,(r,e)=>{const cx=PIER.W/2+4,P=WOOD,H_=PIER.h+PIER.H,plank=(x,y,w,k)=>{const t=3+(hash(k,19)*2.2|0);r(P[1],x,y,w,4);r(P[t],x,y,w,3);r(P[t+1],x,y,w-1,1);for(let i=0;i<w/9;i++)r(P[t-1],x+2+(hash(i,k+4)*(w-7)|0),y+1+(i&1),3+(hash(k,i)*4|0),1);r(P[0],x+1,y+1);r(P[0],x+w-2,y+1)};
 r('#14405e99',6,H_-2,PIER.W-2,9);for(const x of[4,PIER.W-1])for(const y of[PIER.h-2,H_-6]){r(P[0],x,y,5,16);r(P[2],x+1,y,3,15);r(P[4],x+1,y,1,15);r('#9fd2e0',x-1,y+15,7,1)}
 r(P[0],cx-PIER.w/2-1,0,PIER.w+2,PIER.h+2);for(let y=0,k=0;y<PIER.h;y+=4,k++){const o=hash(k,3)>.6?1:0;plank(cx-PIER.w/2-o,y,PIER.w+o+(hash(3,k)>.6?1:0),k)}
 r(P[0],3,PIER.h-1,PIER.W+2,PIER.H+4);for(let y=0,k=20;y<PIER.H;y+=4,k++)plank(4-(k%3===0?1:0),PIER.h+y,PIER.W+(k%2),k);r(P[2],4,H_,PIER.W,2);
 for(const x of[4,PIER.W-1]){r(P[0],x-1,PIER.h-9,6,11);r(P[3],x,PIER.h-8,4,9);r(P[5],x,PIER.h-8,3,2);r('#c9bd97',x,PIER.h-4,4,2);r('#8d8468',x,PIER.h-3,4,1)}});
const bucketArt=make(12,13,r=>{r('#6f7b84',2,4,8,8);r('#a8b8bf',2,4,3,8);r('#4b565f',8,5,2,7);r('#4a9fc0',2,3,8,2);r('#a9d3d0',3,3,3,1);r('#59646d',2,8,8,1);r('#d0a046',6,0,2,4);r('#8a6a2c',5,0,1,1);r('#8a6a2c',8,0,1,1)},true);
const pierLamp=make(12,24,r=>{r('#3a2530',5,5,3,19);r('#a8744d',5,5,2,18);r('#2c2430',2,3,7,1);r('#2c2430',3,1,5,2);r('#ffd889',3,4,5,6);r('#fff4cf',4,5,2,3);r('#2c2430',2,10,7,1)},true);

/* ---------- де він зараз ---------- */
let fisherPos=null;
const FISHER_V=24,CATCH=16,fisherSpot=()=>hutUp()?{x:PIER.x-27,y:PIER.y+PIER.h-8,d:-1,v:0}:{x:pond.x+12,y:PIER.y-19,d:0,v:1};
const fisherDoor={x:HUT.x-9,y:HUT.y-14},fisherDay=()=>S.t<DAY-8&&!(raid&&raid.live);
function fisherPut(){const day=fisherDay(),q=day?fisherSpot():fisherDoor;fisherPos={x:q.x,y:q.y,d:q.d||0,v:q.v||(q.d?0:1),w:0,s:0,in:day?0:1,c:2+Math.random()*4,near:0}}
function folkTick(dt){if(!fisherHere()){if(S.home>=GUEST&&stat('fish')>=5&&!lastLive()&&!cine){S.fisher.came=1;fisherPut();say('Біля ставка з’явився рибалка. Підійди й познайомся',5);save()}return}
 if(!fisherPos)fisherPut();const M=fisherPos,far=indoors()?999:dist(M.x,M.y,S.p.x,S.p.y),day=fisherDay();
 if(far>420){if(!!M.in===day||day&&M.w)fisherPut();return}
 if(M.in){if(!day)return;M.in=0;M.x=fisherDoor.x;M.y=fisherDoor.y;if(far<200)sfx('door')}
 const q=day?fisherSpot():fisherDoor,mid=day?q.y:HUT.y+20,x0=HUT.x-9,at=dist(M.x,M.y,q.x,q.y)<1;
 /* герой поруч: дивиться на нього, вудка відпочиває */
 if(far<(M.near?36:27)){if(!M.near||clock-M.look>.5){M.look=clock;martaTurn(M,S.p.x-M.x,S.p.y-M.y)}M.near=1;M.w=0;M.c=Math.max(M.c,CATCH-1.6);return}
 if(M.near){M.near=0;if(at&&day)M.c=CATCH-.6}
 if(at){M.w=0;if(!day){M.in=1;if(far<200)sfx('door');return}M.d=q.d;M.v=q.v;fisherCast(M,dt,far);return}
 /* шлях прямими відрізками: двері → стежка → місток → край */
 const g_=day?Math.abs(M.y-q.y)>1?Math.abs(M.x-x0)>1?{x:x0,y:M.y}:{x:x0,y:q.y}:q:Math.abs(M.x-x0)>1?{x:x0,y:M.y}:{x:x0,y:q.y},d=dist(M.x,M.y,g_.x,g_.y),step=Math.min(d,FISHER_V*dt);if(!M.w)M.s=5;M.w=1;M.c=0;martaTurn(M,g_.x-M.x,g_.y-M.y);if(d<=step+.01){M.x=g_.x;M.y=g_.y}else{M.x+=(g_.x-M.x)/d*step;M.y+=(g_.y-M.y)/d*step}M.s+=step}
/* одне коло ловлі: закид 0–0,6 · чекання · клює 10,5 · тягне 11 · риба летить у відро 11,6–12,3 · перепочинок */
const floatAt=M=>M.d?{x:M.x-34,y:M.y+25}:{x:M.x+24,y:M.y+44};
function fisherCast(M,dt,far){const a=M.c,c=M.c=(M.c+dt)%CATCH,t=q=>a<q&&c>=q&&far<220,p=floatAt(M);if(t(.6)){ripple(p.x,p.y,true);if(far<110)sfx('splash')}for(const q of[3,5,7])if(t(q))ripple(p.x,p.y);if(t(9.3)||t(10))ripple(p.x,p.y);if(t(10.5))ripple(p.x,p.y,true);if(t(11.6)){ripple(p.x,p.y,true);burst(p.x,p.y,['#c9f0fa','#6fc3df','#ffffff'],9,55);if(far<110)sfx('splash')}}

/* ---------- малювання ---------- */
const fisherFrame=M=>M.w?Math.floor(M.s/5)%4:0;
function drawPier(vis){if(!hutUp()||!vis(PIER.x,PIER.y+30))return;img(pierArt,PIER.x-PIER.W/2-4,PIER.y)}
function drawFolk(list,vis){if(!fisherHere())return;const dk=duskK();
 if(vis(HUT.x,HUT.y-30)){if(hutUp())list.push([HUT.y,()=>{const x=HUT.x-56,y=HUT.y-98;ghost(hides(x+10,y+12,92,82,HUT.y),.45,()=>{img(hutArt,x,y);
    /* мотузка з рибою під стріхою праворуч */R('#8d8468',x+89,y+64,19,1);R(WOOD[1],x+107,y+62,2,36);R(WOOD[4],x+107,y+62,1,36);for(let i=0;i<2;i++)img(driedFish,x+92+i*7+Math.round(Math.sin(clock*1.4+i*1.7)*.6),y+65);
    if(dk){const a=g.globalAlpha;g.globalAlpha=a*dk;for(const o of[0,6])for(const u of[0,5]){R('#f2a54a',x+29+o,y+69+u,4,4);R('#ffd889',x+29+o,y+69+u,3,3)}g.globalAlpha=a}});
   for(let i=0;i<3;i++){const k=(clock*.2+i/3)%1,f=FX.puff[Math.min(6,1+k*6|0)];g.globalAlpha=.42*(1-k);img(f,x+74+Math.sin(k*5+i)*3+k*12,y-4-k*30)}g.globalAlpha=1}]);
  else list.push([HUT.y,()=>{foot_(HUT.x,HUT.y-2,18,5);img(tent,HUT.x-17,HUT.y-28)}])}
 if(hutUp()&&vis(PIER.x,PIER.y+30)){const y=PIER.y+PIER.h;list.push([y+4,()=>img(pierLamp,PIER.x+PIER.W/2-8,y-21)]);list.push([y+17,()=>img(bucketArt,PIER.x-9,y+3)])}
 const M=fisherPos;if(!M||M.in||!vis(M.x,M.y))return;list.push([M.y+20,()=>{drawActor(fisherSet,M.x,M.y,M.d,M.v,fisherFrame(M));nBubble(FISHER,M.x,M.y);fisherRod(M)}])}
function fisherRod(M){if(M.w)return;const q=fisherSpot();if(dist(M.x,M.y,q.x,q.y)>1)return;const c=M.c,side=!!q.d,hx=M.x+(side?4:14),hy=M.y+14,mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}),up={x:hx+(side?-5:3),y:hy-23},fwd=side?{x:hx-21,y:hy-11}:{x:hx+12,y:hy-3},back=side?{x:hx+12,y:hy-15}:{x:hx+4,y:hy-17},f=floatAt(M);
 let tip=fwd,b=.1,line=0;if(M.near||c>12.6){tip=M.near?up:mix(fwd,up,clamp((c-12.6)*2,0,1));if(!M.near&&c>CATCH-.5)tip=mix(up,back,(c-CATCH+.5)*2)}else if(c<.6){tip=mix(back,fwd,clamp(c/.22,0,1));b=c<.22?-.4:.2;line=1}else if(c<10.5){line=2;if(c>9.3&&c<9.5||c>10&&c<10.2)tip={x:fwd.x,y:fwd.y+2}}else if(c<11.6){line=3;b=.8;tip={x:fwd.x,y:fwd.y+6+Math.round(Math.sin(clock*30))}}else{tip=mix({x:fwd.x,y:fwd.y+4},up,clamp((c-11.6)*3,0,1));line=4}
 rodLine(hx,hy,tip.x,tip.y,b);if(!line)return;let x=f.x,y=f.y;if(line===1){const k=clamp((c-.12)/.46,0,1);x=tip.x+(f.x-tip.x)*k;y=tip.y+(f.y-tip.y)*k-Math.sin(k*Math.PI)*16}else if(line===4){const k=clamp((c-11.6)/.9,0,1),e=side?{x:PIER.x-3,y:PIER.y+PIER.h+6}:{x:M.x+20,y:M.y+18};x=f.x+(e.x-f.x)*k;y=f.y+(e.y-f.y)*k-Math.sin(k*Math.PI)*24}
 const n=Math.max(4,Math.ceil(Math.max(Math.abs(x-tip.x),Math.abs(y-tip.y))));pxFill('#e6eef2',p=>{for(let i=0;i<=n;i++){const t=i/n;p(Math.round(tip.x+(x-tip.x)*t),Math.round(tip.y+(y-tip.y)*t+(line===2?Math.sin(t*Math.PI)*5:0)),1,1)}});
 if(line===4){if(c<12.5)img(driedFish,x-3,y);return}x=Math.round(x);y=Math.round(y)+(line===2?Math.round(Math.sin(clock*2.6)*.8):0);if(line===3){R('#ef5d60',x-1,y+1,2,1);return}R('#231626',x-2,y-4,5,6);R('#ef5d60',x-1,y-3,3,2);R('#ff9a90',x-1,y-3,1,1);R('#ffffff',x-1,y-1,3,2)}
/* тіні й нічне світло */
function folkShade(cast,put,actor,vis){if(!fisherHere())return;if(vis(HUT.x,HUT.y-30)){if(hutUp())put(shadeBox(hutArt,97,28,18),HUT.x-56,HUT.y-29);else cast(tent,HUT.x-17,HUT.y-28,26)}const M=fisherPos;if(M&&!M.in&&vis(M.x,M.y))actor(fisherSet,M.x,M.y,M.d,M.v,fisherFrame(M))}
const folkLights=()=>hutUp()?[[HUT.x-22,HUT.y-24,44,.9],[PIER.x+PIER.W/2-3,PIER.y+PIER.h-12,58,.92]]:[];

/* ---------- прохання й розмови ---------- */
const FISHER_ASKS=[
 {need:{fish:3},give:{tea:2},xp:10,t:'риба для юшки',q:'Поперек розболівся, а юшки хочеться. Принесеш три риби?',a:'Свіженька! Тримай чаю, біля води без нього ніяк.'},
 {need:{resin:3},give:{meal:2},xp:12,t:'смола для човна',q:'Човен протікає. Три грудки смоли, і я його залатаю.',a:'Тепер сухо. Ось тобі дві миски юшки, ще гаряча.'},
 {album:4,perk:'line',xp:20,t:'чотири види риб',q:'Покажи, що в тебе є хист. Злови чотири різні риби й принеси альбом.',a:'Оце я розумію! Бери мою міцну волосінь. Довше витримає ривок.'},
 {sp:'shchuka',give:{tonic:3},xp:25,t:'щука з Темного лісу',q:'У Темному лісі живе щука. Виходить увечері та вночі. Впораєшся?',a:'Глянь, які зуби! Три відвари твої, у лісі знадобляться.'},
 {album:8,perk:'rod',xp:50,t:'усі вісім видів',q:'Я за життя впіймав сім видів. Знайди всі вісім, і в мене буде для тебе дещо особливе.',a:'Усі вісім… Моя майстрова вудка тепер твоя. Рідкісна риба її любить.'}];
const PERKS={line:'міцна волосінь: рветься пізніше',rod:'майстрова вудка: рідкісні клюють частіше',mark:'клеймо майстра: +10% шкоди будь-якою зброєю'};
const albumN=()=>Object.keys(FISHES).filter(k=>S.album[k]).length;
/* спільне для всіх сусідів. N: опис сусіда (FISHER, SMITH) */
const nAsk=N=>N.up()?N.asks[N.s().n||0]:null,nReady=N=>!!nAsk(N)&&(N.s().day||0)<S.day;
const askState=q=>q.album?[Math.min(q.album,albumN()),q.album]:q.sp?[S.album[q.sp]?1:0,1]:q.kill?[Math.min(1,stat(q.kill)),1]:(([k,v])=>[Math.min(v,have(k)),v])(Object.entries(q.need)[0]);
const askDone=q=>{const[a,b]=askState(q);return a>=b},nCan=N=>!!(nReady(N)&&N.s().asked&&askDone(nAsk(N)));
const nGift=q=>[q.perk?PERKS[q.perk]:giftText(q).replace(/(, )?\d+ досвіду$/,''),q.xp+' досвіду'].filter(Boolean).join(', ');
const pickLine=(list,i)=>{const L=list.filter(t=>typeof t==='string'||t[0]()).map(t=>typeof t==='string'?t:t[1]);return L[i%L.length]};
function nTalk(N,said){const w=N.s(),line=said||N.line(),q=nAsk(N),ready=nReady(N),items=[];w.met=1;sfx('talk');
 if(!N.up())items.push({n:N.build,d:N.gives,cost:N.cost,img:ui.hut,off:!can(N.cost),f:N.raise});
 else if(ready&&w.asked){const[a,b]=askState(q),[k]=Object.keys(q.need||{});items.push({n:q.need?'Віддати: '+NAMES[k]:q.did||'Показати альбом: '+a+'/'+b,d:'Подяка: '+nGift(q),img:q.need?icon[k]:q.kill?ui.sword:fishIcon,cost:q.need,off:!askDone(q),f:()=>nGive(N)})}
 else if(ready)items.push({n:'Чим допомогти?',d:'У '+N.to+' є прохання',img:ui.heart,f:()=>{w.asked=1;save();nTalk(N,q.q)}});
 if(N.up())items.push(...N.extra());items.push({n:said?'Гаразд':'Бувай',f:close});
 const b=open(N.n,!N.up()||ready?'':q?'Нове прохання буде завтра':'Усі прохання виконано',[],{cls:'talk'}),s=el('div','says wide'),c=el('canvas');c.width=18;c.height=16;c.getContext('2d').drawImage(N.face,0,0);s.append(c,el('p','',line));b.append(s,...items.map(itemButton))}
function nGive(N){const w=N.s(),q=nAsk(N);if(!q||!nCan(N))return nTalk(N);if(q.need)pay(q.need);for(const[k,n]of Object.entries(q.give||{}))S.items[k]+=n;if(q.perk)w[q.perk]=1;w.n=(w.n||0)+1;w.day=S.day;w.asked=0;addXp(q.xp);jingle([523,659,880]);save();nTalk(N,q.a)}
function nBubble(N,x,y){if(paused)return;const w=N.s(),v=!w.met||nCan(N)?1:!N.up()?can(N.cost)?1:-1:nReady(N)?w.asked?0:1:-1;if(v>=0)img(bubble[v],x+3,y-17+Math.sin(clock*3)*1.5)}
const nAt=N=>{const M=N.pos();return!M?null:M.in?{x:N.door.x,y:N.door.y-18}:{x:M.x+9,y:M.y-20}};
const FISHER_TALK=['Ранок біля води лікує краще за будь-який відвар.','Тінь у воді не бреше: велика тінь, велика риба.','Не смикай рано. Поплавець сам скаже, коли час.','Коли рветься, відпусти. Так і з людьми буває.','Сом виходить лише вночі, у великому озері на півдні.','У Зимовому краї є ополонка. Одягнися тепло, бо риба почекає, а мороз ні.','Марта приносила пиріг. Добра сусідка, бережи її.',
 'Колись по цьому ставку плавали човни з ліхтарями. Може, ще попливуть.',[()=>S.album.som,'Сома впіймав? Руки трусилися, зізнавайся.'],[()=>stageOf()===3,'Пелюстки на воді… Риба думає, що то мушки. Клює, як навіжена.']];
function fisherLine(){const w=S.fisher;if(!w.met)return'Доброго дня! Тихий у вас ставок. Дозволиш поставити хатину на березі? Рибою віддячу.';if(raid&&raid.live)return'Вовки! Іди до своїх, я двері підіпру.';if(!hutUp())return'Під наметом зимно. Була б хатина, ловив би тут щоранку й на твою долю.';
 if(night())return'Хто там? А, це ти. Заходь завтра, на світанку клює найкраще.';if(lowHp())return'Та на тобі живого місця нема! Сядь, перепочинь.';return pickLine(FISHER_TALK,S.day*2+(w.n||0))}
const FISHER={id:'fisher',n:'Рибалка',to:'рибалки',dat:'рибалці',ins:'рибалкою',here:fisherHere,up:hutUp,s:()=>S.fisher,pos:()=>fisherPos,cost:HUT.cost,build:'Збудувати хатину',gives:'Рибалка щоранку носитиме дві риби у скриню',goal:'Хатина для рибалки',meet:'Познайомся з рибалкою біля ставка',asks:FISHER_ASKS,face:fisherFace,line:fisherLine,door:{x:HUT.x,y:HUT.y+4},raise:()=>raiseHut(),extra:()=>[{n:'Що зараз клює?',d:'Де яка риба і в який час',img:fishIcon,f:album}]};
const fisherTalk=said=>nTalk(FISHER,said),fAsk=()=>nAsk(FISHER),fReady=()=>nReady(FISHER),fCan=()=>nCan(FISHER),NEIGH=()=>[FISHER,SMITH];
function raiseHut(){if(hutUp()||!can(HUT.cost))return;pay(HUT.cost);S.fisher.hut=1;S.fisher.day=S.day-1;raidBase=null;close();if(solid(S.p.x,S.p.y))S.p={x:HUT.x-9,y:HUT.y+4};fisherPut();if(fisherDay()){fisherPos.x=HUT.x-9;fisherPos.y=HUT.y+8;fisherPos.c=0}fade=1;jingle();addXp(15);burst(HUT.x,HUT.y-30,['#e3aa6c','#ffc24d','#fbeccb'],40,110);say('Хатина готова! Рибалка щоранку носитиме дві риби у скриню',5);save()}
function folkTarget(m){if(raid&&raid.live)return null;for(const N of NEIGH()){const M=N.pos();if(!N.here()||!M)continue;if(M.in?dist(m.x,m.y,N.door.x,N.door.y)<18:dist(m.x,m.y,M.x+9,M.y+16)<23)return{type:'folk',who:N,label:M.in?'Постукати':'Поговорити',ic:M.in?'door':'heart'}}return null}
/* після головних завдань: рядок цілі вгорі */
function folkGoal(){for(const N of NEIGH()){if(!N.here())continue;const w=N.s(),at=()=>nAt(N);if(!w.met)return{t:N.meet,n:0,of:1,sub:'',to:at};
 if(!N.up())return{t:N.goal,n:0,of:1,sub:lackText(N.cost)||'матеріали є, йди до '+N.to,to:()=>lacking(N.cost).length?seek(N.cost):at()};
 const q=w.asked&&nAsk(N);if(!q)continue;const[n,of]=askState(q),k=Object.keys(q.need||{})[0];return{t:'Прохання '+N.to+': '+q.t,n,of,sub:n>=of?'повернись до '+N.to:'',to:()=>n>=of?at():SOURCE[k]?nearestNode(SOURCE[k]):null}}return null}
