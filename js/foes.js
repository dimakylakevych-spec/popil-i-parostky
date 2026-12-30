'use strict';
/* ---------- вороги регіонів: кожен зі своєю поведінкою ---------- */
const KINDS={wolf:{n:'Вовк',hp:60,drop:{scrap:1},xp:9},
 boar:{n:'Кабан',hp:90,drop:{hide:2},xp:14},spider:{n:'Павук',hp:50,drop:{resin:1,hide:1},xp:12},
 golem:{n:'Голем',hp:160,drop:{coal:2,iron:1},xp:24},sentinel:{n:'Вартовий',hp:80,drop:{parts:2},xp:18}};
let shots=[],slowT=0;
const foeArt={
 boar:[0,1].map(f=>make(28,20,(r,e)=>{e('#7a5038',13,11,9,6);r('#a3704c',7,6,11,3);e('#7a5038',21,11,5,5);r('#d9a58a',24,12,3,3);r('#fff8e8',23,15,2,3);r('#3a2418',21,8,2,2);r('#4a2c1c',16,4,3,3);r('#4a2c1c',5,5,8,2);for(const[x,p]of[[6,0],[10,1],[15,1],[18,0]])r('#4a2c1c',x,15,3,f===p?5:4)},true)),
 spider:[0,1].map(f=>make(24,18,(r,e)=>{for(let i=0;i<4;i++){const y=5+i*3+(i%2===f?1:0);r('#3b2746',2,y-2,7,2);r('#3b2746',1,y,2,3);r('#3b2746',15,y-2,7,2);r('#3b2746',21,y,2,3)}e('#5b3a6e',12,11,6,5);e('#7a5290',12,9,4,3);e('#3b2746',12,5,4,3);r('#ff5a6a',10,4,2,2);r('#ff5a6a',13,4,2,2);r('#8fe06a',11,11,3,2)},true)),
 golem:[0,1].map(f=>make(30,32,(r,e)=>{r('#55536a',7,23-f,6,8);r('#55536a',17,22+f,6,8);e('#77758f',15,16,11,10);e('#9896b0',12,13,7,6);r('#55536a',1,14+f,6,11);r('#55536a',23,15-f,6,11);e('#8c8aa3',15,7,6,5);r('#ffb02e',11,6,3,2);r('#ffb02e',17,6,3,2);r('#ffb02e',13,17,4,4);r('#74c455',19,9,5,3)},true)),
 sentinel:[0,1].map(f=>make(22,24,(r,e)=>{e('#6a7686',11,11,9,8);e('#94a2b4',9,8,5,4);r('#2e2a36',5,9,12,5);r('#ff4d4d',9+f,10,4,3);r('#d98a4e',10,1,2,4);r('#ff4d4d',10,0,2,2);r('#55606a',1,9,3,6);r('#55606a',18,9,3,6);r('#6fc3df',8,20+f,2,3);r('#6fc3df',13,21-f,2,3)},true))};
function mobAI(f,dt,m){const d=dist(f.x,f.y,m.x,m.y)||1,ux=(m.x-f.x)/d,uy=(m.y-f.y)/d,to=(st,t)=>{f.st=st;f.tm=t},step=(x,y,v)=>foeStep(f,x*v*dt,y*v*dt,true),aim=()=>{f.dx=ux;f.dy=uy};
 const k=f.kind,seen=onScreen(f,m),ready=f.cd<=0&&canAttack(f,m);
 if(f.st==='chase'){
  if(k==='boar'){if(ready&&d<120){f.done=false;to('windup',.75);tone(90,.4,'sawtooth',.04,160)}else if(d<300&&d>50)step(ux,uy,38)}
  else if(k==='spider'){if(d<60)step(-ux,-uy,56);else if((d>110||!seen)&&d<300)step(ux,uy,46);else step(-uy*f.side,ux*f.side,30);if(ready&&d<140)to('windup',.6)}
  else if(k==='golem'){if(ready&&d<75)to('windup',1);else if(d<300&&d>30)step(ux,uy,24)}
  else{if(d<Math.min(80,cv.height/2-25))step(-ux,-uy,34);else if((d>125||!seen)&&d<300)step(ux,uy,34);else step(-uy*f.side,ux*f.side,22);if(ready&&d<165){to('windup',.95);tone(300,.8,'sine',.04,900)}}}
 else if(f.st==='windup'){if(f.tm>(k==='sentinel'?.35:.22))aim();
  if(f.tm<=0){f.done=false;
   if(k==='boar')to('lunge',.55);
   else if(k==='spider'){shots.push({x:f.x,y:f.y,vx:f.dx*135,vy:f.dy*135,t:1.6});tone(600,.15,'square',.04,200);to('recover',.9)}
   else if(k==='golem'){f.ring=8;shake=.35;tone(70,.4,'sawtooth',.1,35);burst(f.x,f.y+8,['#b4b2c6','#8a6844'],22,90);to('lunge',.62)}
   else{const ax=m.x-f.x,ay=m.y-f.y,along=ax*f.dx+ay*f.dy,off=Math.abs(ax*f.dy-ay*f.dx);if(along>0&&along<185&&off<10)hurtHero(20,m);f.beam=.18;tone(1200,.18,'sawtooth',.06,200);to('recover',1.25)}}}
 else if(f.st==='lunge'){
  if(k==='boar'){const x=f.x+f.dx*235*dt,y=f.y+f.dy*235*dt;if(solid(x-9,y-18+6)){shake=.3;burst(f.x,f.y,['#c99a66','#fff'],14,80);say('Кабан врізався й оглушений!',1.5);to('recover',2.1)}else{f.x=x;f.y=y;if(!f.done&&d<17&&hurtHero(22,m))f.done=true;if(f.tm<=0)to('recover',.9)}}
  else{f.ring+=135*dt;if(!f.done&&Math.abs(d-f.ring)<9&&hurtHero(24,m))f.done=true;if(f.tm<=0){f.ring=0;to('recover',1.7)}}}
 else if(f.st==='recover'&&f.tm<=0){f.cd=k==='golem'?1.2:k==='sentinel'?1.4:1+Math.random();f.side*=-1;to('chase',0)}}
function updateShots(dt,m){slowT-=dt;for(const s of shots){s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(dist(s.x,s.y,m.x,m.y)<9&&roll<=0){s.t=0;if(hurtHero(9,m)&&!worn('boots').noweb){slowT=2;say('Павутина сповільнює!',1.5)}}}shots=shots.filter(s=>s.t>0)}
/* кільця, промені та павутина */
function foeTelegraphs(list){for(const f of foes){if(f.kind==='golem'&&f.st==='windup')list.push([0,()=>{g.strokeStyle='#ff5040';g.lineWidth=1;g.setLineDash([4,3]);g.beginPath();g.arc(f.x,f.y+4,88,0,TAU);g.stroke();g.setLineDash([])}]);
  if(f.kind==='golem'&&f.st==='lunge')list.push([1,()=>{g.strokeStyle='#ffd9a0';g.lineWidth=6;g.beginPath();g.arc(f.x,f.y+4,f.ring,0,TAU);g.stroke()}]);
  if(f.kind==='sentinel'&&(f.st==='windup'||f.beam>0))list.push([1e9,()=>{g.strokeStyle=f.beam>0?'#fff':'rgba(255,60,60,'+(.35+(.95-f.tm)*.5)+')';g.lineWidth=f.beam>0?7:1;g.beginPath();g.moveTo(f.x,f.y-4);g.lineTo(f.x+f.dx*185,f.y-4+f.dy*185);g.stroke()}])}
 for(const s of shots)list.push([1e9,()=>{R('#eef3ff',s.x-3,s.y-1,7,3);R('#eef3ff',s.x-1,s.y-3,3,7);R('#b8c4e0',s.x-1,s.y-1,3,3)}])}
function spawnWorld(m){for(let i=foes.length;i--;)if(!foes[i].big&&dist(foes[i].x,foes[i].y,m.x,m.y)>420)foes.splice(i,1);
 const reg=regionAt(m.x,m.y),pool={meadow:night()?['wolf']:[],forest:night()?['wolf','spider','boar']:['spider','boar'],mountain:['golem','boar'],ruins:['sentinel']}[reg];
 const cap={meadow:Math.min(3,1+Math.ceil(S.day/2)),forest:3,mountain:2,ruins:2}[reg];
 if(!pool.length||foes.filter(f=>!f.big).length>=cap||POIS.some(p=>p.kind==='camp'&&dist(p.x,p.y,m.x,m.y)<90))return;
 const kind=pool[Math.random()*pool.length|0];for(let i=0;i<12;i++){const a=Math.random()*TAU,x=m.x+Math.cos(a)*170,y=m.y+Math.sin(a)*170;if(x>10&&x<W*T-10&&y>30&&y<H*T-10&&!inZone(x,y)&&!staticSolid(x,y+6)&&!litFires().some(q=>dist(x,y,q.x,q.y)<FIRE_KEEP)){foes.push(spawnFoe(x,y,false,kind));break}}}
