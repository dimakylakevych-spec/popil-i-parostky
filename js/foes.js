'use strict';
/* ---------- вороги регіонів: кожен зі своєю поведінкою ---------- */
/* as: поводиться як інший вид; chill: скільки тепла забирає влучання; poise: удари не збивають */
const KINDS={wolf:{n:'Вовк',hp:60,drop:{wfur:1,scrap:1},xp:9},
 swolf:{n:'Сніговий вовк',as:'wolf',hp:80,drop:{fur:1},xp:14,chill:12},igolem:{n:'Крижаний голем',as:'golem',hp:200,drop:{crystal:1,iron:1,coal:1},xp:30,chill:15},
 bear:{n:'Білий ведмідь',hp:320,drop:{fur:6,crystal:3},xp:80,poise:1},
 boar:{n:'Кабан',hp:90,drop:{hide:2},xp:14},spider:{n:'Павук',hp:50,drop:{resin:1,hide:1},xp:12},
 golem:{n:'Голем',hp:160,drop:{coal:2,iron:1},xp:24},sentinel:{n:'Вартовий',hp:80,drop:{parts:2},xp:18}};
let shots=[],falls=[],slowT=0;
/* пози ворога: walk 4 кадри ходи, wind замах, atk удар, hurt оглушення або біль, guard захист */
const poses=(w,h,fn,list)=>{const o={walk:[0,1,2,3].map(i=>make(w,h,(r,e)=>fn(r,e,{s:[-1,0,1,0][i],b:i%2,p:'walk'}),true))};for(const p of['wind','atk','hurt',...(list||[])])o[p]=make(w,h,(r,e)=>fn(r,e,{s:0,b:0,p}),true);return o};
const foeArt={
 wolf:poses(34,24,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',y=W?3:H?2:K?-1:b,hx=W?-3:K?3:H?-2:0,hy=W?4:K?1:H?4:0,a='#5a4a72',d='#3f3354',l='#8370a0';
  const L=K?[-4,-2,4,6]:W?[-1,1,1,2]:H?[-2,1,-1,3]:[-s*2,s*2,s*2,-s*2];[[8,d],[11,a],[19,d],[22,a]].forEach(([x,c],i)=>{const ly=15+Math.max(0,y);r(c,x+L[i],ly,2,22-ly-(K?2:0));r(d,x+L[i],21-(K?2:0),3,1)});
  if(W){r(a,3,6,3,6);r(d,2,3,3,4)}else if(H){r(a,3,14,4,3);r(d,2,16,3,4)}else{r(a,2,9+y-(K?1:0),6,3);r(d,1,8+y-(K?2:0),3,3)}
  e(a,14,12+y,8.5,4.6);r(l,8,8+y,11,2);r('#9b8ab6',11,15+y,8,1);e('#6a5884',20,12+y,4,4.4);for(const x of[13,16,19])r(d,x,6+y-(W?2:0),2,3+(W?2:0));
  e(a,24+hx,8+hy,4.4,4);r(a,21+hx,1+hy+(H?2:0),2,5);r(a,25+hx,1+hy+(H?2:0),2,5);r('#c98aa0',21+hx,3+hy+(H?1:0),1,2);
  r(l,26+hx,7+hy,5,3);r('#171320',30+hx,7+hy,1,2);
  if(K||W){r('#8c2f45',26+hx,10+hy,4,K?3:1);r('#fff',27+hx,10+hy);r('#fff',29+hx,10+hy);if(K)r(d,26+hx,13+hy,4,1)}else r(d,26+hx,10+hy,4,1);
  if(H)r('#171320',23+hx,7+hy,3,1);else{r('#ffdd55',23+hx,6+hy,2,2);r('#171320',24+hx,7+hy)}}),
 boar:poses(34,24,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',y=H?2:K?0:b,hy=W?5:K?2:H?3:0,hx=W?-1:K?2:0,a='#7a5038',d='#4a2c1c',l='#a3704c';
  const L=K?[-3,-1,4,5]:W?[0,1,-3,1]:H?[-2,0,2,3]:[-s*2,s*2,s*2,-s*2];[7,11,18,21].forEach((x,i)=>{r(i%2?a:d,x+L[i],15,3,6-(W&&i===2?2:0));r('#2a1a14',x+L[i],20-(W&&i===2?2:0),3,2)});
  e(a,14,11+y,10,6.4);r(l,7,6+y,10,2);r('#5e3b2a',8,16+y,12,1);for(let i=0;i<6;i++)r(d,6+i*3,3+y+(i%2)-(W?1:0),2,3);r(d,3,9+y,2,2);r(d,2,7+y-(W?2:0),1,3);
  e(a,24+hx,11+hy,5.6,5);e(l,23+hx,8+hy,3,1.8);r(d,20+hx,4+hy,3,4);r('#d9a58a',28+hx,11+hy,4,4);r('#7a3a34',30+hx,12+hy,1,2);
  r('#fff8e8',26+hx,15+hy,2,2);r('#fff8e8',27+hx,13+hy,2,3);r('#d8c8a8',26+hx,16+hy);
  if(H){r('#fff',24+hx,8+hy,3,1);r('#171320',25+hx,7+hy,1,3)}else{r(W||K?'#ff5a4a':'#171320',24+hx,8+hy,2,2);r(d,23+hx,7+hy,4,1)}
  if(W){r('#eef3ff',31,18,2,2);r('#d8dce8',32,15,2,2)}}),
 spider:poses(32,24,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',y=H?5:W?-1:K?1:b,d='#3b2746',a='#5b3a6e',l='#7a5290';
  /* чотири пари лап: коліно вище тіла, просвіт між лапами видно */
  for(const m of[-1,1])for(let i=0;i<4;i++){const k=i%2?s:-s,lift=W&&i===3,x=16+m*4,yy=9+i*2+y,kx=16+m*(H?6+i:[8,11,12,9][i]),ky=(H?9+i*2:[1,3,7,11][i])+y+k-(lift?8:0),fx=16+m*(H?4+i:[11,15,15,12][i]+(K?[1,0,0,2][i]:0)),fy=lift?1:H?[14,17,19,21][i]:[8,13,18,22][i]+(K&&i>1?-1:0);
   for(let t=0;t<=8;t++){const u=t/8;r(d,Math.round(x+(kx-x)*u),Math.round(yy+(ky-yy)*u),1,2);r(i%2?'#6b4a80':d,Math.round(kx+(fx-kx)*u),Math.round(ky+(fy-ky)*u),1,1)}}
  e(a,16,9+y-(W?2:0),6,5.4);e(l,15,7+y-(W?2:0),4.5,3);r('#8fe06a',15,5+y-(W?2:0),3,2);r('#8fe06a',14,8+y-(W?2:0),5,2);r('#c9f59a',15,8+y-(W?2:0),2,1);
  e(d,16,15+y,5,3.8);if(H){r('#8c3f5a',13,14+y,2,1);r('#8c3f5a',18,14+y,2,1)}else{r('#ff5a6a',12,13+y,3,2);r('#ff5a6a',17,13+y,3,2);r('#ffd0d0',12,13+y);r('#ffd0d0',17,13+y);r('#ff5a6a',15,12+y);r('#ff5a6a',16,16+y)}
  r('#eef3ff',13,18+y,1,K||W?3:2);r('#eef3ff',18,18+y,1,K||W?3:2)}),
 golem:poses(40,40,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',G_=p==='guard',y=K?5:H?4:G_?2:b,a='#77758f',d='#55536a',l='#9896b0',o='#ffb02e',m='#74c455';
  r(d,11-(K?2:0),28+(s>0?-1:0),7,9-(s>0?0:0));r(d,22+(K?2:0),28+(s<0?-1:0),7,9);r('#3f3d52',11-(K?2:0),35,7,2);r('#3f3d52',22+(K?2:0),35,7,2);
  const arm=(x,yy,h)=>{r(d,x,yy,7,h);r(a,x+1,yy+1,3,h-3);r(d,x-1,yy+h-3,9,6);r(l,x,yy+h-3,4,2)};
  if(!G_&&!W){arm(K?1:2,16+y+(K?3:s),11);arm(K?32:31,16+y+(K?3:-s),11)}
  e(a,20,21+y,11.5,10);e(l,16,17+y,7,6);r(d,12,28+y,14,2);r(d,24,15+y,1,6);r(d,25,20+y,4,1);r(m,25,13+y,6,3);r('#9ddc62',26,13+y,3,1);r(m,9,24+y,3,2);
  r(H?'#8a5a2a':o,18,20+y,5,5);r(H?'#5e3b2a':'#ffe27a',19,21+y,3,2);
  e('#8c8aa3',20+(K?1:0),9+y+(H?2:0),7,5.5);r(l,15,5+y+(H?2:0),7,2);r(m,22,3+y+(H?2:0),5,2);
  if(H){r('#8a5a2a',15,9+y+2,3,1);r('#8a5a2a',22,9+y+2,3,1)}else{r(W||K?'#ff5a2e':o,15,8+y,4,2);r(W||K?'#ff5a2e':o,22,8+y,4,2);r(d,14,7+y,12,1)}
  if(W){r(d,4,6,7,14);r(a,5,7,3,11);r(d,3,1,9,7);r(l,4,2,5,2);r(d,29,6,7,14);r(a,30,7,3,11);r(d,28,1,9,7);r(l,29,2,5,2)}
  if(G_){r(d,7,15,11,17);r(a,8,16,8,14);r(l,8,16,8,2);r(d,21,15,11,17);r(a,22,16,8,14);r(l,22,16,8,2);r(m,9,27,5,2);r('#3f3d52',18,16,3,15)}},['guard']),
 sentinel:poses(30,30,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',y=H?5:W?-1:b,a='#6a7686',d='#55606a',l='#94a2b4',q=W||K?3:0;
  r(d,3-q,11+y+s,4,8);r(l,3-q,11+y+s,2,5);r(d,23+q,11+y-s,4,8);r(l,23+q,11+y-s,1,5);if(q){r('#ffb02e',6-q+1,14+y,q,2);r('#ffb02e',24,14+y,q,2)}
  e(a,15,14+y,9,8.5);e(l,12,10+y,5.5,4);r('#c9d0dc',9,8+y,4,1);r(d,8,21+y,14,1);r('#d98a4e',14,1+y+(H?3:0),2,5);r(H?'#8c432f':'#ff4d4d',13,0+y+(H?3:0),3,2);r('#d98a4e',19,17+y,3,2);
  r('#1f1b28',8,12+y,14,W||K?7:H?3:5);if(H){for(const x of[10,13,16,19])r('#ff4d4d',x,13+y,1,1)}else if(W||K){e('#ff4d4d',16,15.5+y,3.4,3);r(K?'#fff':'#ffd0a0',15,14+y,3,2)}else{r('#ff4d4d',13+s*2,13+y,5,3);r('#ffb0a8',14+s*2,13+y,2,1)}
  if(!H){r('#6fc3df',10,23+y,3,3+(b?1:0));r('#c9f0fa',10,23+y,3,1);r('#6fc3df',17,23+y,3,4-(b?1:0));r('#c9f0fa',17,23+y,3,1)}else{r('#ffd36b',4,8,1,2);r('#ffd36b',26,7,2,1)}}),
 brute:poses(44,42,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',y=K?4:H?6:b,hx=K?3:H?-1:0,a='#6f8f5a',l='#8aab69',d='#4d6a40',c='#4a3d46';
  r(c,13-(K?3:0),29+(s>0?-1:0),7,10);r(c,24+(K?3:0),29+(s<0?-1:0),7,10);r('#2e2530',12-(K?3:0),37,9,2);r('#2e2530',23+(K?3:0),37,9,2);
  const arm=(x,yy,h)=>{r(d,x,yy,7,h);r(a,x+1,yy,4,h-2);e(l,x+3.5,yy+h,4.5,4);r(d,x+1,yy+h+2,6,1)};
  if(!W){arm(K?3:3,16+y+s,K?13:11);arm(K?35:34,16+y-s,K?13:11)}
  e(a,22,21+y,13,11);e(l,19,18+y,8,7);r('#8c432f',11,28+y,22,4);r('#b5653d',12,28+y,20,1);r('#ffd36b',20,28+y,4,4);r(d,26,14+y,1,7);r(d,16,24+y,5,1);r('#8c8aa3',29,11+y,7,5);r('#c8c6da',30,11+y,4,2);r('#5a3826',14,13+y,2,14);
  e(l,22+hx,8+y+(H?2:0),7.5,6.5);r(d,15+hx,3+y+(H?2:0),3,2);r('#f5ead2',14+hx,0+y+(H?2:0),2,5);r('#f5ead2',28+hx,0+y+(H?2:0),2,5);
  r('#3a2c34',18+hx,11+y+(H?2:0),9,W||K?3:2);r('#fff',18+hx,11+y+(H?2:0),1,2);r('#fff',25+hx,11+y+(H?2:0),1,2);
  if(H){r('#3a2c34',17+hx,8+y+2,3,1);r('#3a2c34',24+hx,8+y+2,3,1)}else{r('#ff4d4d',17+hx,7+y,3,2);r('#ff4d4d',24+hx,7+y,3,2);r(d,16+hx,5+y,5,1);r(d,24+hx,5+y,5,1)}
  if(W){r(d,4,7,7,15);r(a,5,7,4,13);e(l,8,5,5,4.5);r(d,34,7,7,15);r(a,35,7,4,13);e(l,37,5,5,4.5)}})};
/* перефарбувати пози й домалювати деталі */
const repaint=(A,map,extra)=>{const fix=(c,p)=>make(c.width,c.height,(r,e,x)=>{x.drawImage(c,0,0);const d=x.getImageData(0,0,c.width,c.height),q=Object.entries(map).map(([a,b])=>[rgb(a),rgb(b)]),u=new Uint32Array(d.data.buffer);for(let i=0;i<u.length;i++)for(const[a,b]of q)if(u[i]===a){u[i]=b;break}x.putImageData(d,0,0);if(extra)extra(r,e,p)},!!extra);
 const o={};for(const k in A)o[k]=k==='walk'?A.walk.map((c,i)=>fix(c,'walk'+i)):fix(A[k],k);return o};
foeArt.swolf=repaint(foeArt.wolf,{'#5a4a72':'#b9c6d9','#3f3354':'#7f90ab','#8370a0':'#ffffff','#9b8ab6':'#e6edf6','#6a5884':'#d3dcea','#ffdd55':'#4fc3e8','#c98aa0':'#e0a8b8'});
foeArt.igolem=repaint(foeArt.golem,{'#77758f':'#6fb4d6','#55536a':'#3f7ba6','#9896b0':'#b9e6f5','#8c8aa3':'#8fcbe6','#74c455':'#ffffff','#9ddc62':'#e6f6fb','#ffb02e':'#d9fbff','#ffe27a':'#ffffff','#3f3d52':'#2c5a80','#ff5a2e':'#ff7ad0'},(r,e,p)=>{const y=p==='atk'?5:p==='hurt'?4:p==='guard'?2:0,sp=(x,b,h)=>{for(let i=0;i<h;i++)r(i<2?'#ffffff':'#b9e6f5',x+(i>2?0:1),b-h+i,i>2?3:1,1)};if(p!=='wind'){sp(9,17+y,7);sp(28,16+y,8)}sp(18,5+y,5)});
foeArt.bear=poses(54,46,(r,e,{s,b,p})=>{const W=p==='wind',K=p==='atk',H=p==='hurt',a='#dfe6ef',d='#a9b7cb',l='#ffffff',n='#2a2438';
 if(W){/* став на задні лапи */r(d,16,33,8,11);r(a,28,33,9,11);r(n,16,43,9,1);r(n,28,43,10,1);e(a,26,26,12,13);e(l,23,22,7,8);e('#c9d4e2',28,31,7,6);
  r(d,9,10,6,14);e(a,12,9,4.5,4.5);r(a,37,8,6,15);e(l,40,7,4.5,4.5);for(const x of[9,12,15])r(n,x,4,1,2);for(const x of[37,40,43])r(n,x,2,1,2);
  e(a,29,10,7.5,6.5);e(l,27,8,4,3);r(a,23,2,3,4);r(a,33,2,3,4);r('#e0a8b8',24,3,1,2);r('#e0a8b8',34,3,1,2);r(l,31,11,7,4);r(n,36,10,3,2);r('#8c2f45',32,15,5,3);r('#ffffff',32,15);r('#ffffff',36,15);r('#d03a4a',31,8,2,2);r(d,30,6,4,1);return}
 const y=H?5:K?1:b,hx=K?4:H?-1:0,hy=H?6:K?3:0,L=K?[-3,-1,5,8]:H?[-3,0,3,4]:[-s*2,s*2,s*2,-s*2];
 [[9,d],[15,a],[29,d],[35,a]].forEach(([x,c],i)=>{r(c,x+L[i],30+Math.min(3,y),7,13-Math.min(3,y)-(K&&i===3?5:0));r(n,x+L[i]+1,43-(K&&i===3?5:0),7,1)});
 e(a,22,24+y,17,11);e(l,18,18+y,12,5);e('#c9d4e2',23,31+y,12,3.5);e(a,33,21+y,9,9.5);e(l,32,16+y,6,3.5);r(d,4,21+y,3,4);for(const x of[14,20,26])r(d,x,25+y,3,1);
 e(a,42+hx,18+y+hy,7,6.3);e(l,40+hx,15+y+hy,4,2.6);r(a,37+hx,10+y+hy,3,4);r(a,43+hx,10+y+hy,3,4);r('#e0a8b8',38+hx,11+y+hy,1,2);
 r(l,45+hx,19+y+hy,6,4);r(n,49+hx,18+y+hy,3,2);if(K){r('#8c2f45',45+hx,23+y+hy,5,3);r('#ffffff',45+hx,23+y+hy);r('#ffffff',49+hx,23+y+hy)}else r(n,46+hx,23+y+hy,4,1);
 if(H)r(n,42+hx,16+y+hy,3,1);else{r(K?'#d03a4a':n,43+hx,15+y+hy,2,2);r(d,42+hx,14+y+hy,4,1)}
 if(K)for(const x of[45,48,51])r(n,x-1,38,1,2)});
const like=f=>KINDS[f.kind].as||f.kind;
/* який кадр показати */
function foeFrame(f){const A=foeArt[f.big?'brute':f.kind];if(f.st==='guard')return A.guard||A.wind;if(f.st==='windup'||f.st==='roar')return A.wind;if(f.st==='lunge'||f.hitT>0)return A.atk;if(f.st==='recover'||f.stag>0)return A.hurt;return A.walk[Math.floor(clock*(like(f)==='golem'||f.big||f.kind==='bear'?6:9)+(f.side>0?0:2))%4]}
let deads=[];
function killFx(f){const A=foeArt[f.big?'brute':f.kind];deads.push({img:A.hurt,x:f.x,y:f.y,t:.6,flip:f.x>S.p.x+9});burst(f.x,f.y,['#b79cff','#5a4a72','#fff'],22,90);smoke(f.x,f.y+6,10,40);sfx('dead')}

/* ---------- укриття: дерева, камені, руїни й хата зупиняють постріли ---------- */
const blocksShot=(x,y)=>worldSolid(x,y)&&!inWater(x,y);
function rayLen(f,dx,dy,max){for(let l=10;l<max;l+=4)if(blocksShot(f.x+dx*l,f.y+6+dy*l))return l;return max}
const clearTo=(f,m)=>{const d=dist(f.x,f.y,m.x,m.y)||1;return rayLen(f,(m.x-f.x)/d,(m.y-f.y)/d,d-10)>=d-10};
/* нападає по черзі: поки один замахується, інші кружляють */
const foesBusy=f=>foes.some(o=>o!==f&&!o.big&&(o.st==='windup'||o.st==='lunge'));

/* ---------- атаки. t замах, line довжина ривка, r радіус удару навколо, hit шкода, rest пауза після атаки, коли ворог відкритий ---------- */
const MOVES={bite:{t:.5,lock:.18,line:69,v:230,go:.3,w:14,hit:17,rest:.75},charge:{t:.75,lock:.22,line:130,v:235,go:.55,w:17,hit:22,rest:.9},gore:{t:.45,r:34,hit:14,rest:.7},
 web:{t:.6,lock:.22,rest:.9},pounce:{t:.5,lock:.2,line:62,v:220,go:.28,w:14,hit:14,rest:1},stomp:{t:1,rest:1.7},beam:{t:.95,lock:.35,rest:1.25},pulse:{t:.6,r:42,hit:12,rest:.9},
 swipe:{t:.55,r:40,hit:18,rest:1.1},paw:{t:.75,lock:.2,line:122,v:215,go:.57,w:19,hit:24,rest:1.4},howl:{t:.95,r:64,hit:8,chill:15,rest:1.3},
 slam:{t:.95,r:46,hit:36,rest:1.25},rush:{t:.8,lock:.18,line:126,v:210,go:.6,w:22,hit:30,rest:1.4},rain:{t:.8,rest:1.9}};
const VOICE={swipe:[130,.3,.05,260],paw:[85,.5,.05,190],howl:[120,.9,.09,60],bite:[150,.3,.03,240],charge:[90,.4,.04,160],gore:[110,.25,.05,200],pounce:[420,.3,.03,700],pulse:[500,.4,.03,1100],beam:[300,.8,.03,900],slam:[70,.5,.05,130],rush:[80,.5,.05,170],rain:[60,.6,.06,110],stomp:[65,.6,.05,120],web:[600,.2,.02,900]};
function startMove(f,mode,t){f.mode=mode;f.done=false;f.st='windup';f.tm=t||MOVES[mode].t;const v=VOICE[mode];tone(v[0],v[1],'sawtooth',v[2],v[3])}
function pickMove(f,d,m){const k=like(f);
 if(f.big){if(f.rage&&d<190&&f.last!=='rain'&&Math.random()<.4)return'rain';return d<42?'slam':d>60&&d<170&&clearTo(f,m)?'rush':null}
 if(k==='bear')return f.hp<f.max*.6&&d<62&&f.last!=='howl'&&Math.random()<.5?'howl':d<38?'swipe':d>55&&d<150&&clearTo(f,m)?'paw':null;
 if(k==='wolf')return d<68&&clearTo(f,m)?'bite':null;
 if(k==='boar')return d<34?'gore':d<120&&clearTo(f,m)?'charge':null;
 if(k==='spider')return!clearTo(f,m)?null:slowT>0&&d<85?'pounce':d<140?'web':null;
 if(k==='golem')return d<75?'stomp':null;
 return d<40?'pulse':d<165&&clearTo(f,m)?'beam':null}
function chaseStep(f,d,ux,uy,m,step){const k=like(f),on=onScreen(f,m),clear=clearTo(f,m),seen=on&&clear,side=f.side;
 if(d>=300)return;
 /* героя закриває перешкода: обходить її збоку, а якщо довго не виходить, пробує з іншого */
 if(on&&!clear&&d<150&&k!=='golem'){if(++f.blind>150){f.blind=0;f.side*=-1}const v=f.big?30:42;step(-uy*side+ux*.35,ux*side+uy*.35,v);return}f.blind=0;
 if(f.big){if(d>24)step(ux,uy,f.rage?38:30)}
 else if(k==='wolf'){if(d<52)step(-uy*side-ux*.35,ux*side-uy*.35,52);else step(ux,uy,52)}
 else if(k==='bear'){if(d>28)step(ux,uy,44)}
 else if(k==='boar'){if(d>50)step(ux,uy,38)}
 else if(k==='golem'){if(d>30)step(ux,uy,24)}
 else if(k==='spider'){if(slowT>0&&d>50)step(ux,uy,58);else if(d<60)step(-ux,-uy,56);else if(d>110||!seen)step(ux,uy,46);else step(-uy*side,ux*side,30)}
 else if(d<Math.min(80,view.h/2-25))step(-ux,-uy,34);else if(d>125||!seen)step(ux,uy,34);else step(-uy*side,ux*side,22)}
function foeAI(f,dt,m){if(f.raid&&raidStep(f,dt,m))return;const d=dist(f.x,f.y,m.x,m.y)||1,ux=(m.x-f.x)/d,uy=(m.y-f.y)/d,to=(st,t)=>{f.st=st;f.tm=t},step=(x,y,v)=>foeStep(f,x*v*dt,y*v*dt,true),M=MOVES[f.mode];
 f.cd-=dt;f.tm-=dt;f.flash-=dt;f.beam-=dt;f.hitT-=dt;f.stag-=dt;foeStep(f,f.kx*dt,f.ky*dt);f.kx*=1-8*dt;f.ky*=1-8*dt;
 if(!f.big&&!lastLive())for(const q of litFires()){const r=dist(f.x,f.y,q.x,q.y)||1;if(r<(f.raid?RAID_KEEP:FIRE_KEEP)){foeStep(f,(f.x-q.x)/r*110*dt,(f.y-q.y)/r*110*dt);if(f.st==='windup'||f.st==='lunge'){f.ring=0;to('recover',.8)}}}
 /* вороги не злипаються в одну купу */
 for(const o of foes)if(o!==f&&f.st==='chase'){const q=dist(f.x,f.y,o.x,o.y);if(q<18)foeStep(f,(f.x-o.x||f.side)/(q||1)*30*dt,(f.y-o.y)/(q||1)*30*dt)}
 if(f.st==='spawn'){if(f.tm<=0)to('chase',0)}
 else if(f.st==='chase'){if(f.stag>0)return;
  if(f.big&&!f.rage&&f.hp<=f.max/2){f.rage=true;to('roar',1);say('Велетень розлютився! Стережися каміння згори',3);shake=.5;tone(55,.9,'sawtooth',.1,35);return}
  const mv=f.cd<=0&&canAttack(f,m)&&(f.big||!foesBusy(f))&&pickMove(f,d,m);if(mv)startMove(f,mv,f.rage&&mv!=='rain'?MOVES[mv].t*.8:0);else chaseStep(f,d,ux,uy,m,step)}
 else if(f.st==='guard'){if(f.tm<=0){if(d<80&&canAttack(f,m))startMove(f,'stomp',.75);else to('chase',0)}}
 else if(f.st==='roar'){if(f.tm<=0){f.cd=0;to('chase',0)}}
 else if(f.st==='windup'){if(f.tm>(M.lock||0)){f.dx=ux;f.dy=uy}if(f.mode==='beam')f.len=rayLen(f,f.dx,f.dy,185);if(f.tm<=0)strike(f,d,m,to,M)}
 else if(f.st==='lunge'){
  if(f.mode==='stomp'){f.ring+=135*dt;if(!f.done&&Math.abs(d-f.ring)<9&&landHit(f,24,m)){frostHit(f,M);if(f.kind==='igolem')slowT=2}if(f.tm<=0){f.ring=0;to('recover',M.rest)}}
  else{const x=f.x,y=f.y;foeStep(f,f.dx*M.v*dt,f.dy*M.v*dt);
   if(dt>0&&dist(x,y,f.x,f.y)<M.v*dt*.4){/* врізався в перешкоду: відкритий для удару */shake=.25;smoke(f.x+f.dx*8,f.y+4,8,40);tone(90,.2,'square',.07,50);if(f.big||f.kind==='boar'||f.kind==='bear')say((f.big?'Велетень':KINDS[f.kind].n)+' врізався й оглушений!',1.5);f.combo=0;to('recover',f.big||f.kind==='bear'?2.4:f.kind==='boar'?2.1:1.1)}
   else{if(!f.done&&dist(f.x,f.y,m.x,m.y)<M.w&&landHit(f,M.hit,m))frostHit(f,M);
    if(f.tm<=0){if(like(f)==='wolf'&&!f.big&&!f.done&&!f.combo&&d<75&&Math.random()<.45){f.combo=1;startMove(f,'bite',.55)}else{f.combo=0;to('recover',M.rest)}}}}}
 else if(f.st==='hop'){foeStep(f,-ux*165*dt,-uy*165*dt);if(f.tm<=0)to('chase',0)}
 else if(f.st==='recover'&&f.tm<=0){f.cd=f.big?(f.rage?.9:1.3):{wolf:.7,golem:1.2,sentinel:1.4}[like(f)]||1;if(!f.big&&like(f)!=='golem')f.cd+=Math.random()*.9;f.side*=-1;to('chase',0)}
 f.x=clamp(f.x,8,W*T-8);f.y=clamp(f.y,24,H*T-8)}
/* від чого герой ухилився перекидом, те вдруге вже не влучить */
const landHit=(f,n,m)=>{const dodge=invuln(),hit=hurtHero(n,m);if(hit||dodge)f.done=true;return hit};
const frostHit=(f,M)=>{const n=M.chill||(f.big?0:KINDS[f.kind].chill)||0;if(n)freeze(n)};
/* замах скінчився: сам удар */
function strike(f,d,m,to,M){f.last=f.mode;f.hitT=.22;
 if(M.line)return to('lunge',M.go);
 if(M.r){if(d<M.r&&hurtHero(M.hit,m))frostHit(f,M);
  if(f.mode==='howl'){shake=.4;for(let i=0;i<22;i++)parts.push({x:f.x,y:f.y,vx:Math.cos(i*.286)*150,vy:Math.sin(i*.286)*150,g:0,t:.4,c:i%2?'#ffffff':'#aef0ff',s:3})}
  if(f.mode==='swipe'&&!f.combo){/* другий удар іншою лапою */f.combo=1;burst(f.x,f.y+6,['#ffffff','#c9d4e2'],10,80);return startMove(f,'swipe',.45)}f.combo=0;
  if(f.mode==='pulse'){for(let i=0;i<14;i++)parts.push({x:f.x,y:f.y,vx:Math.cos(i*.45)*130,vy:Math.sin(i*.45)*130,g:0,t:.3,c:i%2?'#ff4d4d':'#ffd0a0',s:3});tone(900,.2,'square',.05,200)}
  else{shake=f.big?.4:.15;burst(f.x,f.y+6,['#b4b2c6','#8a6844'],f.big?30:10,100);tone(70,.35,'sawtooth',f.big?.1:.06,35)}}
 else if(f.mode==='web'){shots.push({x:f.x,y:f.y,vx:f.dx*135,vy:f.dy*135,t:1.6});tone(600,.15,'square',.04,200)}
 else if(f.mode==='stomp'){f.ring=8;shake=.35;tone(70,.4,'sawtooth',.1,35);burst(f.x,f.y+8,['#b4b2c6','#8a6844'],22,90);return to('lunge',.62)}
 else if(f.mode==='beam'){const ax=m.x-f.x,ay=m.y-f.y,along=ax*f.dx+ay*f.dy,off=Math.abs(ax*f.dy-ay*f.dx);if(along>0&&along<f.len&&off<10)hurtHero(20,m);f.beam=.18;tone(1200,.18,'sawtooth',.06,200)}
 else if(f.mode==='rain'){shake=.5;for(let i=0;i<4;i++)falls.push({wait:i*.35,t:.85,x:0,y:0});tone(60,.5,'sawtooth',.1,30)}
 to('recover',M.rest)}
/* удар героя по ворогу, що ставить блок або замахується */
function foeHurt(f,heavy){
 if(f.big||like(f)==='golem'||KINDS[f.kind].poise){if(!f.big&&like(f)==='golem'&&f.st==='chase'&&++f.hits>=2&&!heavy){f.hits=0;f.st='guard';f.tm=1.1;tone(500,.12,'square',.05,250)}else if(f.st==='guard'&&heavy){f.st='recover';f.tm=1.4;f.hits=0;say('Захист голема пробито!',1.5)}return}
 f.stag=.18;if(like(f)==='wolf'&&f.st==='chase'&&++f.hits>=2){f.hits=0;f.stag=0;f.st='hop';f.tm=.24;f.cd=.15}}
function updateShots(dt,m){slowT-=dt;for(const d of deads)d.t-=dt;deads=deads.filter(d=>d.t>0);
 for(const s of shots){s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(blocksShot(s.x,s.y+6)){s.t=0;burst(s.x,s.y,['#eef3ff','#b8c4e0'],8,40)}
  else if(dist(s.x,s.y,m.x,m.y)<9){const rolling=invuln();if(hurtHero(9,m)&&!worn('boots').noweb){slowT=2;say('Павутина сповільнює!',1.5)}if(!rolling)s.t=0}}shots=shots.filter(s=>s.t>0);
 for(const q of falls){if(q.wait>0){if((q.wait-=dt)<=0||!q.x){q.x=m.x;q.y=m.y}continue}q.t-=dt;if(q.t<=0){if(dist(q.x,q.y,m.x,m.y)<20)hurtHero(22,m);shake=.25;burst(q.x,q.y,['#8c8aa3','#b4b2c6','#66647c'],14,90);smoke(q.x,q.y,8,45);tone(80,.2,'sawtooth',.08,40)}}falls=falls.filter(q=>q.t>0)}
/* попередження про атаки: лінія ривка, коло удару, кільце, промінь, тінь каменя */
function foeTelegraphs(list){const pulse=Math.sin(clock*20)>0?.55:.3;
 for(const f of foes){const M=MOVES[f.mode];
  if(f.st==='windup'&&M.line){const L=f.shown=rayLen(f,f.dx,f.dy,M.line);list.push([0,()=>{g.strokeStyle='rgba(255,70,60,'+pulse+')';g.lineWidth=M.w*(f.big?1:.7);g.beginPath();g.moveTo(f.x,f.y+4);g.lineTo(f.x+f.dx*L,f.y+4+f.dy*L);g.stroke()}])}
  if(f.st==='windup'&&M.r)list.push([0,()=>{const k=1-clamp(f.tm/M.t,0,1);g.fillStyle='rgba(255,70,60,'+pulse*.45+')';g.strokeStyle='rgba(255,70,60,.8)';g.lineWidth=1;g.beginPath();g.arc(f.x,f.y+4,M.r,0,TAU);g.stroke();g.beginPath();g.arc(f.x,f.y+4,M.r*k,0,TAU);g.fill()}]);
  if(f.mode==='stomp'&&f.st==='windup')list.push([0,()=>{g.strokeStyle='#ff5040';g.lineWidth=1;g.setLineDash([4,3]);g.beginPath();g.arc(f.x,f.y+4,88,0,TAU);g.stroke();g.setLineDash([])}]);
  if(f.mode==='stomp'&&f.st==='lunge')list.push([1,()=>{g.strokeStyle=f.kind==='igolem'?'#aef0ff':'#ffd9a0';g.lineWidth=6;g.beginPath();g.arc(f.x,f.y+4,f.ring,0,TAU);g.stroke()}]);
  if(f.mode==='beam'&&(f.st==='windup'||f.beam>0))list.push([1e9,()=>{g.strokeStyle=f.beam>0?'#fff':'rgba(255,60,60,'+(.35+(.95-f.tm)*.5)+')';g.lineWidth=f.beam>0?7:1;g.beginPath();g.moveTo(f.x,f.y-2);g.lineTo(f.x+f.dx*f.len,f.y-2+f.dy*f.len);g.stroke()}])}
 for(const q of falls)if(q.wait<=0){const k=1-q.t/.85;list.push([0,()=>{g.fillStyle='rgba(40,20,40,'+(.25+.35*k)+')';g.beginPath();g.ellipse(q.x,q.y+3,20*(.4+.6*k),13*(.4+.6*k),0,0,TAU);g.fill();g.strokeStyle='rgba(255,70,60,.8)';g.lineWidth=1;g.beginPath();g.arc(q.x,q.y+2,20,0,TAU);g.stroke()}]);list.push([1e9,()=>img(rock,q.x-11,q.y-14-150*(1-k)**1.5)])}
 for(const d of deads)list.push([d.y+7,()=>{const k=d.t/.6,w=d.img.width,h=Math.max(3,Math.round(d.img.height*(.35+.65*k)));g.save();g.globalAlpha=Math.min(1,k*1.6);g.translate(Math.round(d.x),Math.round(d.y+d.img.height*.35));if(d.flip)g.scale(-1,1);g.drawImage(d.img,-w/2|0,-h,w,h);g.restore()}]);
 for(const s of shots)list.push([1e9,()=>{R('#eef3ff',s.x-3,s.y-1,7,3);R('#eef3ff',s.x-1,s.y-3,3,7);R('#b8c4e0',s.x-1,s.y-1,3,3)}])}
function drawFoe(f){const sp=foeFrame(f),w=sp.width,h=sp.height,left=f.st==='lunge'||f.st==='windup'||f.raid&&raid?f.dx<0:f.x>S.p.x+9;if(f.st==='spawn')shadow(f.x,f.y+h/3,w/2.6,3);else foot_(f.x,f.y+h/3,w/2.6,3);
 g.save();g.translate(Math.round(f.x+(f.st==='windup'&&f.tm<.25?Math.sin(clock*70):0)),Math.round(f.y));if(left)g.scale(-1,1);if(f.st==='spawn')g.globalAlpha=1-Math.max(0,f.tm);if(f.flash>0)g.filter='brightness(3)';g.drawImage(sp,-w/2|0,-h*.65|0);g.restore();
 const top=f.y-h*.65-5|0,bw=f.big?44:f.kind==='bear'?36:22;if(f.hp<f.max){R('#171320',f.x-bw/2,top,bw,4);R(f.rage?'#ff9a2e':'#ef5d60',f.x-bw/2+1,top+1,(bw-2)*Math.max(0,f.hp)/f.max|0,2)}
 if(f.st==='windup'){R('#171320',f.x-3,top-13,6,12);R('#ff5040',f.x-1,top-11,2,5);R('#ff5040',f.x-1,top-5,2,2)}
 if(f.st==='recover')for(let i=0;i<3;i++)R('#ffd36b',f.x+Math.cos(clock*7+i*2.1)*7,top-3+Math.sin(clock*7+i*2.1)*2,2,2);
 if(f.st==='guard'){R('#171320',f.x-5,top-12,10,10);R('#aab6c2',f.x-4,top-11,8,6);R('#aab6c2',f.x-2,top-5,4,2);R('#fff',f.x-3,top-10,2,4)}}
const DEN={x:126*T,y:12*T+26};
function spawnWorld(m){if(raid)return;for(let i=foes.length;i--;)if(!foes[i].big&&dist(foes[i].x,foes[i].y,m.x,m.y)>420)foes.splice(i,1);
 const reg=regionAt(m.x,m.y),pool={meadow:night()?['wolf']:[],forest:night()?['wolf','spider','boar']:['spider','boar'],mountain:['golem','boar'],ruins:['sentinel'],snow:['swolf','swolf','igolem']}[reg];
 const cap={meadow:Math.min(3,1+Math.ceil(S.day/2)),forest:3,mountain:2,ruins:2,snow:3}[reg];
 if(!pool.length||foes.filter(f=>!f.big).length>=cap||POIS.some(p=>p.kind==='camp'&&dist(p.x,p.y,m.x,m.y)<90))return;
 const kind=pool[Math.random()*pool.length|0];for(let i=0;i<12;i++){const a=Math.random()*TAU,x=m.x+Math.cos(a)*170,y=m.y+Math.sin(a)*170;if(x>10&&x<W*T-10&&y>30&&y<H*T-10&&!inZone(x,y)&&!worldSolid(x,y+6)&&!litFires().some(q=>dist(x,y,q.x,q.y)<FIRE_KEEP)){foes.push(spawnFoe(x,y,false,kind));/* снігові вовки ходять парою */if(kind==='swolf')for(const[a,b]of[[24,0],[-24,0],[0,24],[0,-24]])if(!worldSolid(x+a,y+b+6)&&foes.length<4){foes.push(spawnFoe(x+a,y+b,false,kind));break}break}}}
