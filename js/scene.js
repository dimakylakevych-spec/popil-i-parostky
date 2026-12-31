'use strict';
/* ---------- вигляд світу 6.6. Правила: світло згори ліворуч, тіні холодні, відблиски теплі, один розмір пікселя.
   Усе важке малюється один раз у готові картинки; щокадру лише drawImage ---------- */
/* економний режим вмикається сам, якщо телефон не встигає */
let lowFx=false,slowT_=0;
/* щільна сітка полотна: якщо телефон секунду поспіль не встигає 50 кадрів, повертаємось до звичайної */
let coarse=false,lag=0;
function watchSharp(ms){if(coarse||ms>250)return;lag=ms>20?lag+ms:Math.max(0,lag-ms*2);if(lag>1200)coarse=true}
function watchSpeed(ms){if(lowFx||ms>250)return;slowT_=ms>24?slowT_+ms:Math.max(0,slowT_-ms*1.5);if(slowT_>4000)lowFx=true}

/* ---------- дерева: по три форми кожної породи ---------- */
const LEAF=[['#23594a','#357a4a','#4f9a4e','#78bb57','#a9d96c'],['#7a3432','#a84c35','#d0743a','#e99f47','#fbd071'],['#1f5550','#2f7458','#479066','#6fb07a','#a3d195'],null,['#132f3a','#1c4644','#28604c','#3d7d57','#64a06a']];
const TW=48,TH=60,TX=24,TY=57;
const CROWN=[[[24,24,13],[16,30,9],[33,30,9],[24,15,10]],[[24,13,9],[22,23,11],[29,29,10],[17,31,8]],[[14,23,9],[24,16,10],[35,22,9],[24,26,11],[31,30,7],[17,31,7]]];
function canopy(seed_,cols){return make(TW,TH,(r,e)=>{let n=0;const h=()=>hash(seed_*13+n++,seed_+.5),B=CROWN[seed_%3];
 for(const[x,y,q]of B)e(cols[0],x,y+1,q+1,q);for(const[x,y,q]of B)e(cols[1],x-.5,y,q,q-1);for(const[x,y,q]of B)e(cols[2],x-1.5,y-2,q-2,q-3);for(const[x,y,q]of B)e(cols[3],x-q*.3,y-q*.38,q*.5,q*.42);
 /* листя купками: темне знизу праворуч, світле вгорі ліворуч */
 for(const[x,y,q]of B)for(let i=0;i<q*3.4;i++){const a=h()*TAU,d=Math.sqrt(h())*q*1.02,u=Math.cos(a)*d,v=Math.sin(a)*d*.94,k=clamp((-u*.5-v)/q*1.6+1.7+h()*1.2,0,4)|0,X=Math.round(x+u),Y=Math.round(y+v);r(cols[k],X,Y,2,1);if(h()>.5)r(cols[k],X+1,Y-1,1,1);if(k>2&&h()>.6)r(cols[Math.max(0,k-2)],X+1,Y+1,2,1)}},true)}
const trunkArt=v=>make(TW,TH,r=>{const w=v===2?4:v===1?3:4,x=TX-w+1;r('#5a3a33',x,34,w*2,21);r('#7d5238',x,34,w+1,21);r('#a06c45',x+1,36,1,17);r('#3f2a2e',x+w*2-1,34,1,20);r('#5a3a33',x-2,52,3,4);r('#5a3a33',x+w*2-1,53,3,3);r('#7d5238',x-3,55,3,2);r('#5a3a33',x+w*2+1,55,2,2);r('#3f2a2e',x+2,43,2,3)},true);
/* хвойні: яруси з рваним краєм */
const spruce=(v,snow)=>make(TW,TH,r=>{const L=[[[3,9,13],[12,13,13],[22,16,14],[32,19,12]],[[1,7,12],[9,10,12],[18,13,13],[28,15,14]],[[8,11,12],[17,15,13],[27,19,15]]][v];
 for(const[y,w,h]of L){for(let i=0;i<h;i++){const q=Math.round(1+(w-1)*i/h+(i>h-4?hash(i,y)*2:0));r('#17434a',TX-q,y+i,q*2,1);r('#23645a',TX-q,y+i,q*1.45|0,1);r('#3b8468',TX-q+1,y+i,q*.6|0,1)}
  for(let x=TX-w;x<TX+w;x+=3){const d=hash(x,y)*3|0;r(x<TX?'#23645a':'#17434a',x,y+h,2,d)}
  for(let i=2;i<h;i+=3)for(let x=TX-(w*i/h|0)+1;x<TX+w*i/h-1;x+=4){r('#113840',x+(i%2)*2,y+i,2,1);if(x<TX)r('#66a878',x+(i%2)*2,y+i-1,2,1)}
  if(snow){for(let i=0;i<h*.6;i++){const q=Math.round(1+(w-1)*i/h);r('#c6d6ec',TX-q,y+i,q*2,1);r('#f4f8fd',TX-q,y+i,q*1.4|0,1)}for(let x=TX-w+2;x<TX+w-2;x+=5){r('#f4f8fd',x,y+h*.6|0,3,2+(hash(x,y)*3|0));r('#c6d6ec',x+2,y+h*.6|0,1,2)}}}},true);
const deadTree=v=>make(TW,TH,r=>{const line=(x,y,a,b,w)=>{const n=Math.max(Math.abs(a-x),Math.abs(b-y));for(let i=0;i<=n;i++){const X=Math.round(x+(a-x)*i/n),Y=Math.round(y+(b-y)*i/n),q=Math.max(1,Math.round(w*(1-i/n*.6)));r('#4a3a44',X,Y,q+1,1);r('#75606a',X,Y,q,1);if(q>1)r('#9a838a',X,Y,1,1)}};
 const f=v===1?-1:1,X=x=>TX+(x-TX)*f;line(TX,56,X(TX+1),16-v*2,5);line(TX,38,X(11),24,3);line(X(15),29,X(13),17,2);line(TX,30,X(36),18,3);line(X(31),22,X(38),26,1);line(X(29),24,X(31),11,2);line(TX,22,X(18),9,2);r('#4a3a44',TX-4,55,4,2);r('#4a3a44',TX+4,55,4,2)},true);
const noCrown=make(TW,TH,()=>{}),conT=trunkArt(1),TREES=LEAF.map((c,k)=>[0,1,2].map(v=>c?{trunk:trunkArt(v),crown:canopy(k*3+v,c),cols:c}:{trunk:conT,crown:spruce(v),cols:['#17434a','#23645a','#3b8468','#66a878']}));
TREES[5]=[0,1,2].map(v=>({trunk:deadTree(v),crown:noCrown,cols:['#4a3a44','#75606a','#9a838a']}));TREES[6]=[0,1,2].map(v=>({trunk:conT,crown:spruce(v,true),cols:['#23645a','#c6d6ec','#ffffff']}));
const treeOf=n=>n.art||(n.art=TREES[n.k==='resin'?4:n.v][hash(n.x+3,n.y)*3|0]);
/* зрубане дерево падає від героя, а не зникає */
let felled=[],drops=[];
function fell(n){const t=treeOf(n),d=n.x+8<S.p.x+9?-1:1;felled.push({t,x:n.x+8,y:n.y+14,d,a:0,v:.4})}
function sceneTick(dt){discTick();if(indoors()){felled=[];drops=[];return}for(const f of felled){f.v+=dt*5.5;f.a+=f.v*dt;if(f.a>1.45&&!f.done){f.done=.35;const L=[...f.t.cols.slice(1)];for(let i=0;i<(lowFx?10:22);i++)parts.push({x:f.x+f.d*(12+Math.random()*34),y:f.y-2-Math.random()*12,vx:(Math.random()-.5)*60+f.d*20,vy:-20-Math.random()*50,g:120,t:.5+Math.random()*.5,c:L[i%L.length],s:2});smoke(f.x+f.d*30,f.y+2,6,40);shake=Math.max(shake,.12);sfx('fall')}if(f.done)f.done-=dt}
 felled=felled.filter(f=>f.done===undefined||f.done>0);
 /* здобич вистрибує й летить до героя */
 for(const d of drops){d.t+=dt;if(d.t<0)continue;const m=center(),k=d.t<.38?0:Math.min(1,(d.t-.38)/.26);if(!k){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=420*dt;if(d.y>d.gy){d.y=d.gy;d.vy*=-.45;d.vx*=.6}}else{if(!d.sx){d.sx=d.x;d.sy=d.y}const e=k*k;d.x=d.sx+(m.x-d.sx)*e;d.y=d.sy+(m.y-4-d.sy)*e-Math.sin(k*Math.PI)*8;if(k>=1){d.end=true;sfx('pick')}}}
 drops=drops.filter(d=>!d.end)}
function popDrops(k,n,x,y){const m=center();if(indoors()||dist(x,y,m.x,m.y)<12||drops.length>14)return false;for(let i=0;i<Math.min(n,lowFx?2:4);i++)drops.push({k,x,y,gy:y+10+Math.random()*6,vx:(Math.random()-.5)*70,vy:-90-Math.random()*40,t:-i*.05});return true}
function drawFelled(list){for(const f of felled)list.push([f.y,()=>{const a=Math.min(1.5,f.a)*f.d;g.save();g.globalAlpha=f.done!==undefined?Math.max(0,f.done/.35):1;g.translate(Math.round(f.x),Math.round(f.y));g.rotate(a);g.drawImage(f.t.trunk,-TX,-TY);g.drawImage(f.t.crown,-TX,-TY);g.restore()}]);
 for(const d of drops)if(d.t>=0)list.push([1e8,()=>{if(!d.sx)shadow(d.x,d.gy+4,4,1.5);img(icon[d.k],d.x-7,d.y-7)}])}

/* ---------- каміння: мох на луках, три форми через віддзеркалення ---------- */
const mossRock=boulder((r,e)=>{e('#3f7d4d',8,6,4,2);e('#6aa856',7,5,3,1.4);r('#8fc766',5,4,2,1);r('#4f8f50',14,8,3,2);r('#3f7d4d',4,15,4,2)});
const flipX=c=>make(c.width,c.height,(r,e,x)=>{x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0)});
const ROCKS={plain:[rock,flipX(rock)],moss:[mossRock,flipX(mossRock)],snow:[snowRock,flipX(snowRock)]};
const rockOf=n=>n.art||(n.art=ROCKS[n.v?'snow':['meadow','forest'].includes(regionAt(n.x+8,n.y+12))?'moss':'plain'][hash(n.x,n.y+9)>.5?1:0]);

/* ---------- вогонь: 8 мальованих кадрів, три розміри ---------- */
const FIRE=[[13,5],[18,6.5],[24,8]].map(([H,Wd],s)=>Array.from({length:8},(_,f)=>make(26,32,r=>{const p=f/8*TAU,cx=13,base=30;
 for(const[c,k,hk]of[['#c93a32',1,1],['#f2712c',.78,.84],['#ffb43c',.52,.62],['#fff0a8',.26,.36]]){const h=H*hk;for(let y=0;y<h;y++){const u=y/h,sway=Math.sin(p+u*4.2)*u*2.6,w=Wd*k*Math.pow(1-u,.62)*(1+.16*Math.sin(p*2+u*9))*(u<.18?.72+u*1.55:1);if(w<.45)continue;r(c,Math.round(cx+sway-w),base-y,Math.max(1,Math.round(w*2)),1)}}
 /* язики відриваються від полум'я */
 for(const o of[0,.5]){const u=(f/8+o)%1,x=cx+Math.sin(p+o*9)*3;if(u>.35&&u<.95)r(u<.65?'#f2712c':'#c93a32',Math.round(x),Math.round(base-H-2-u*5),u<.65?2:1,u<.65?3:2)}})));
const HEARTH=make(32,16,(r,e)=>{e('#2b2030',16,9,11,4.5);e('#4a3038',16,9,8,3);for(let a=0;a<11;a++){const x=16+Math.cos(a*TAU/11)*12,y=8.5+Math.sin(a*TAU/11)*4.8;e('#5b5870',x,y+.6,2.4,2);e(a%2?'#8c8aa3':'#a3a1b8',x-.4,y-.2,2,1.5);r('#c8c6da',Math.round(x-1),Math.round(y-1),1,1)}
 for(const[x,y,w]of[[8,9,15],[10,6,13]]){r('#4b2f2c',x,y+1,w,2);r('#7d5238',x,y,w,2);r('#a06c45',x+1,y,w-3,1);e('#d9ad76',x+w,y+1,1.2,1.4)}},true);
/* lit: 0 погасле … 2 велике */
function drawFire(x,y,size,on=true,ring=true){if(ring){shadow(x,y+4,14,5);img(HEARTH,x-16,y-7)}if(!on)return;const f=(clock*11+x)|0;img(FIRE[size][f%8],x-13,y-28);if(!paused&&Math.random()<(lowFx?.03:.1))parts.push({x:x+(Math.random()-.5)*8,y:y-12-size*3,vx:(Math.random()-.5)*14,vy:-26,g:-10,t:.9,c:Math.random()<.5?'#ffd36b':'#ff8a3c',s:1})}

/* ---------- вода: хвилі набігають на берег, очерет і латаття ---------- */
const WATER=new Map(),WF=8;let waterMade=false;
function waterFrame(l,i,f){const key=i*WF+f;let c=WATER.get(key);if(c)return c;if(waterMade){/* не більше одного кадру хвиль за раз */for(let k=1;k<WF;k++)if(c=WATER.get(i*WF+(f+k)%WF))return c;return null}waterMade=true;const x0=Math.floor((l.x-l.rx*1.15)/2)*2,y0=Math.floor((l.y-l.ry*1.15)/2)*2,w=Math.ceil(l.rx*2.3),h=Math.ceil(l.ry*2.3);
 c=make(w,h,r=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x0+x,Y=y0+y,a=(X-l.x)/l.rx,b=(Y-l.y)/l.ry,v=a*a+b*b;if(v>1.06)continue;
   for(const o of[0,.5]){const u=(f/WF+o)%1,ring=.72+u*.26;if(v<ring-.03||v>ring+.075)continue;const nn=ring+noise(X,Y,14)*.05;if(Math.abs(v-nn)<.009+u*.007&&hash(X>>2,Y>>1)<.3+u*.7&&lakeV(l,X,Y)<1&&lakeV(l,X,Y-9)<1)r(u>.6?'#dff4f4':'#8fd0dc',x,y)}
   if(v<.75&&(X&7)<6&&(Y&3)===0){const q=hash(X>>3,Y>>2);if(q>.965){const k=(f/WF+q*40)%1;if(k<.4)r(k<.2?'#e6fbff':'#8fd0dc',x,y)}}}});
 c.ox=x0;c.oy=y0;WATER.set(key,c);return c}
const reedArt=[0,1].map(v=>make(18,28,r=>{for(const[x,h,t]of v?[[4,20,1],[8,24,1],[12,17,0],[14,21,1]]:[[3,16,0],[6,23,1],[10,19,1],[13,24,1]]){r('#2f7458',x,27-h,1,h);r('#78bb57',x+1,29-h,1,h-6);if(t){r('#6e4330',x-1,27-h,2,6);r('#a06c45',x-1,27-h,1,4)}}r('#4c9a4e',1,21,1,6);r('#357a4a',11,18,1,9);r('#78bb57',16,20,1,7);r('#23594a',1,27,15,1)}));
const lilyArt=[0,1].map(v=>make(18,10,(r,e)=>{e('#2d7a55',7,5,6,3.4);e('#55a75c',6.5,4.5,5,2.5);r('#3786a4',9,4,5,1);if(v){r('#ffd6e4',4,2,4,3);r('#ffffff',5,1,2,3);r('#ffc24d',5,3,2,1)}else{e('#2d7a55',14,7,3,1.8);r('#7cc07c',4,3,3,1)}}));
const shoreDeco=[];LAKES.forEach((l,i)=>{if(l.ice)return;for(let k=0;k<30;k++){const a=k/30*TAU+hash(k,i)*.2,q=hash(i+5,k);if(q<.34){let d=.8;while(d<1.3&&inWater(l.x+Math.cos(a)*l.rx*d,l.y+Math.sin(a)*l.ry*d))d+=.02;const x=l.x+Math.cos(a)*l.rx*(d-.05),y=l.y+Math.sin(a)*l.ry*(d-.05);if(pathDist(x,y)>34)shoreDeco.push({k:'reed',x,y,v:k%2,p:q*9})}else if(q>.72&&Math.sin(a)>-.7){const d=.55+hash(k,i+9)*.22;shoreDeco.push({k:'lily',x:l.x+Math.cos(a)*l.rx*d,y:l.y+Math.sin(a)*l.ry*d,v:q>.86?1:0,p:q*20})}}});
function drawWater(cx,cy,cw,ch){const f=(clock*4.5|0)%WF;waterMade=false;/* хвилі сусіднього озера готуємо наперед */LAKES.forEach((l,i)=>{if(l.ice||waterMade||Math.abs(l.x-cx-cw/2)>l.rx+cw||Math.abs(l.y-cy-ch/2)>l.ry+ch)return;for(let k=0;k<WF;k++)if(!WATER.has(i*WF+k)){waterFrame(l,i,k);return}});LAKES.forEach((l,i)=>{if(l.ice||l.x+l.rx<cx||l.x-l.rx>cx+cw||l.y+l.ry<cy||l.y-l.ry>cy+ch)return;const c=waterFrame(l,i,f);if(c)g.drawImage(c,c.ox,c.oy);img(fishS,l.x+Math.sin(clock*.5)*l.rx*.5,l.y+Math.cos(clock*.7)*l.ry*.4)});
 for(const d of shoreDeco)if(d.k==='lily'&&d.x>cx-20&&d.x<cx+cw+20&&d.y>cy-20&&d.y<cy+ch+20)img(lilyArt[d.v],d.x-9,d.y-5+Math.sin(clock*1.2+d.p)*.8)}
function drawReeds(list,vis){for(const d of shoreDeco)if(d.k==='reed'&&vis(d.x,d.y))list.push([d.y,()=>img(reedArt[d.v],d.x-9+Math.sin(clock*1.5+d.p)*1.1,d.y-26)])}

/* ---------- світло ---------- */
/* Сходинки на сітці пікселів: ніяких плавних плям. Ніч складається з п'яти тонких шарів темряви, і кожен вогонь прорізає їх
   кругами різного розміру. Два вогні поруч дають спільну пляму, а не подвійну яскравість, тож пересвіту немає */
const RINGS=[1,.8,.61,.43,.26],SQ=.88,discC=new Map(),tintC=new Map();
/* пляма k-ї сходинки: край трохи нерівний, у кожної по-своєму, щоб не було схоже на мішень; останні два пікселі через один */
function disc(r,k,col='#000'){const key=col+r+'.'+k;let c=discC.get(key);if(c)return c;if(discC.size>400)discC.clear();if(col!=='#000'){const b=disc(r,k);discC.set(key,c=make(b.width,b.height,(q,e,x)=>{x.drawImage(b,0,0);x.globalCompositeOperation='source-in';q(col,0,0,b.width,b.height)}));return c}const R_=Math.ceil(r*1.1)+1,h=Math.ceil(R_*SQ);
 c=make(R_*2,h*2,q=>{for(let y=-h;y<h;y++){let from=null;const put=x=>{if(from!==null)q(col,from+R_,y+h,x-from,1);from=null};for(let x=-R_;x<R_;x++){const u=x+.5,v=(y+.5)/SQ,H_=Math.sqrt(u*u+v*v);if(H_>r*1.1){put(x);continue}let e=9;if(H_>r*.88-2){const t=Math.atan2(v,u);e=r*(1+.045*Math.sin(3*t+k*2.1)+.03*Math.sin(7*t+k*4.7)+.02*Math.sin(13*t+k))-H_}if(e>1.6||e>0&&(x+y&1)){if(from===null)from=x}else put(x)}put(R_)}});discC.set(key,c);return c}
/* плями готуються вдень, по одній за кадр: перша ніч не смикає гру */
const discJobs=[];for(const[r,c]of[[96,1],[97,1],[98,1],[84,1],[85,1],[86,1],[74,1],[75,1],[76,1],[80,1],[81,1],[82,1],[42,2],[34,2],[26,2],[46,0],[24,3]])for(let k=0;k<5;k++)discJobs.push([Math.max(2,Math.round(r*RINGS[k])),k,['#000','rgb(255,122,44)','rgb(255,184,92)','rgb(70,205,220)'][c]]);
const discTick=()=>{const j=discJobs.pop();if(j)disc(...j)};
/* мале кольорове сяйво тими самими сходинками */
const tint=(r,col)=>{const k=col+r;let c=tintC.get(k);if(!c){if(tintC.size>160)tintC.clear();tintC.set(k,c=make(r*2+4,r*2+4,(_,e,x)=>{x.globalAlpha=.27;RINGS.forEach((f,i)=>{const d=disc(Math.max(1,Math.round(r*f)),i,'rgb('+col+')');x.drawImage(d,r+2-d.width/2,r+2-d.height/2)})}))}return c};
function glow(x,y,r,col){const i=col.lastIndexOf(','),a=parseFloat(col.slice(i+1));if(!(a>.004))return;const c=tint(Math.max(2,Math.round(r)),col.slice(5,i)),o=g.globalAlpha;g.globalAlpha=Math.min(1,a);img(c,Math.round(x)-c.width/2,Math.round(y)-c.height/2);g.globalAlpha=o}
/* вогонь мерехтить стрибками на піксель-два, а не пливе */
const flick=s=>[0,1,2,1,0,2,1,0][(clock*7+s*3|0)&7];
const dark=document.createElement('canvas'),dx_=dark.getContext('2d'),dlay=document.createElement('canvas'),dl_=dlay.getContext('2d');
/* L = [x, y, радіус, сила 0…1, колір, скільки кольору]; координати цілі. Повертає готову пелену w×h */
function veil(w,h,col,a,L){for(const c of[dark,dlay])if(c.width!==w||c.height!==h){c.width=w;c.height=h}dx_.globalAlpha=1;dx_.clearRect(0,0,w,h);const N=RINGS.length,b=1-(1-a)**(1/N);L=L.filter(([x,y,r])=>x>-r&&y>-r&&x<w+r&&y<h+r);
 for(let k=0;k<N;k++){const hit=L.filter(l=>l[3]*N>k+.4);if(!hit.length){/* ці шари ніхто не прорізає: кладемо решту одразу */dx_.fillStyle='rgba('+col+','+(1-(1-b)**(N-k)).toFixed(3)+')';dx_.fillRect(0,0,w,h);break}
  const spot=([x,y,r,,c],warm)=>{const d=disc(Math.max(2,Math.round(r*RINGS[k])),k,warm?'rgb('+c+')':'#000');dl_.drawImage(d,Math.round(x)-d.width/2,Math.round(y)-d.height/2)};
  dl_.globalCompositeOperation='copy';dl_.fillStyle='rgba('+col+','+b.toFixed(3)+')';dl_.fillRect(0,0,w,h);dl_.globalCompositeOperation='destination-out';for(const l of hit)spot(l);dx_.drawImage(dlay,0,0);
  /* колір вогню: теж одна спільна пляма на сходинку */
  const warm=hit.filter(l=>l[4]&&l[5]>.01);if(warm.length){dl_.globalCompositeOperation='source-over';dl_.clearRect(0,0,w,h);const top=Math.max(...warm.map(l=>l[5]));for(const l of warm){dl_.globalAlpha=l[5]/top;spot(l,true)}dl_.globalAlpha=1;dx_.globalAlpha=top*.26;dx_.drawImage(dlay,0,0);dx_.globalAlpha=1}}
 dx_.globalAlpha=1;return dark}
/* затемнення чи біла пелена до країв: сходинки з точковим переходом. in_, out: відстані від центру, top: найбільша непрозорість */
function edgeMask(w,h,in_,out,col,top){const n=7;return make(w,h,(r,e,x)=>{const m=x.createImageData(w,h),d=new Uint32Array(m.data.buffer),c=rgb(col)&0xffffff;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const v=clamp((Math.hypot(i-w/2,y-h/2)-in_)/(out-in_),0,1)*n+fine[(y&255)*TEX+(i&255)]*.8+(hash(i,y)-.5)*.5,k=clamp(Math.round(v),0,n);if(k)d[y*w+i]=c|Math.round(k/n*top*255)<<24}x.putImageData(m,0,0)})}
/* настрій регіону: відтінок і сила, плавно змінюється на межі */
const MOOD={meadow:[255,214,130,.05],forest:[16,48,74,.17],mountain:[96,104,170,.09],snow:[96,140,226,.08],ruins:[132,62,96,.11]};
let mood=[...MOOD.meadow];
function drawMood(reg,cw,ch){const m=MOOD[reg];for(let i=0;i<4;i++)mood[i]+=(m[i]-mood[i])*.07;R('rgba('+(mood[0]|0)+','+(mood[1]|0)+','+(mood[2]|0)+','+mood[3].toFixed(3)+')',0,0,cw,ch)}
/* тіні хмар повільно пливуть світом */
const cloudShade=make(300,190,(r,e,x)=>{const m=x.createImageData(300,190),d=new Uint32Array(m.data.buffer),c=rgb('#16204a'),F=[];for(let y=0;y<=48;y++)for(let i=0;i<=75;i++)F.push(rn(i*4+40,y*4,52)*.65+rn(i*4,y*4+90,19)*.35);for(let y=0;y<190;y++)for(let i=0;i<300;i++){const k=1-Math.hypot((i-150)/150,(y-95)/95),a=(y>>2)*76+(i>>2),u=(i&3)/4,v=(y&3)/4,n=(F[a]*(1-u)+F[a+1]*u)*(1-v)+(F[a+76]*(1-u)+F[a+77]*u)*v+fine[(y&255)*TEX+i%256]*.05;if(n*clamp(k*3.2,0,1)>.42)d[y*300+i]=c}x.putImageData(m,0,0)});
function drawClouds(cx,cy,cw,ch,k){if(lowFx||k<=0)return;g.globalAlpha=.1*k;for(let i=0;i<3;i++){const P=620,x=(((i*230+clock*7-cx)%P)+P)%P-300,y=(((i*170+clock*2-cy)%430)+430)%430-190;if(x<cw&&y<ch)g.drawImage(cloudShade,Math.round(x),Math.round(y))}g.globalAlpha=1}
/* промені крізь крони */
let shaftC=null;const shaftsOf=h=>shaftC&&shaftC.height===h?shaftC:shaftC=make(260,h,(r,e,x)=>{const m=x.createImageData(260,h),d=new Uint32Array(m.data.buffer),c=rgb('#ffeca0')&0xffffff;for(let y=0;y<h;y++){const u=y/h;for(const[a,w,o]of[[10,26,.5],[62,14,.8],[96,38,.55],[160,20,.75],[204,30,.45]]){const x0=Math.round(a+60-100*u);for(let i=0;i<w;i++){const X=x0+i;if(X<0||X>259)continue;const k=Math.max(0,Math.round((1-u)*4+BAYER[(X&3)+(y&3)*4]*.9));if(k)d[y*260+X]=c|Math.round(o*Math.min(1,k/4)*255)<<24}}}x.putImageData(m,0,0)});
/* ---------- життя навколо: своє в кожному регіоні ---------- */
const DRY=['#c98a4a','#8aa04c','#a86038'];
function ambient(reg,cx,cy,cw,ch,day){const n=lowFx?.5:1,wrap=(v,m)=>((v%m)+m)%m;
 if(reg==='meadow'&&day)for(let i=0;i<5*n;i++){const x=cx+wrap(hash(i,9)*cw*3+Math.sin(clock*.5+i*2)*40-cx+clock*(i%2?5:-4),cw+20)-10,y=cy+wrap(hash(9,i)*ch*3+Math.sin(clock*.9+i*3)*26-cy,ch+20)-10+Math.sin(clock*5+i)*2,o=Math.sin(clock*16+i*2)>0;img(flyArt[i%3][o?1:0],x-4,y-3)}
 else if(reg==='forest')for(let i=0;i<9*n;i++){const v=9+hash(i,4)*8,x=cx+wrap(hash(i,9)*cw*2+Math.sin(clock*1.2+i)*16-cx,cw+16)-8,y=cy+wrap(hash(9,i)*ch*2+clock*v-cy,ch+16)-8,f=(clock*3+i|0)%3;R(DRY[i%3],x,y,f===1?1:3,f===1?3:2)}
 else if(reg==='ruins')for(let i=0;i<16*n;i++){/* попіл */const x=cx+wrap(hash(i,9)*cw*2+clock*6+Math.sin(clock*.7+i)*12-cx,cw+8)-4,y=cy+wrap(hash(9,i)*ch*2-clock*(4+i%4*2)-cy,ch+8)-4;g.globalAlpha=.35+.3*Math.sin(clock+i);R(i%6?'#d8ccd4':'#ff9a5a',x,y,i%3?1:2,1)}
 else if(reg==='mountain')for(let i=0;i<7*n;i++){const x=cx+wrap(hash(i,9)*cw*2+clock*(26+i*3)-cx,cw+30)-15,y=cy+wrap(hash(9,i)*ch*2+Math.sin(clock+i)*8-cy,ch+8)-4;g.globalAlpha=.3;R('#f3ecec',x,y,5+i%4*2,1)}
 g.globalAlpha=1;
 /* зграя птахів раз на хвилину */
 if(day&&reg!=='ruins'&&!lowFx){const k=(clock%55)/9;if(k<1)for(let i=0;i<5;i++){const x=k*(cw+120)-60-Math.abs(i-2)*13,y=ch*.24+(i-2)*9-k*18,o=Math.sin(clock*9+i)>0?2:-1;R('#2a2438',x-4,y-o,3,1);R('#2a2438',x-1,y,3,1);R('#2a2438',x+2,y-o,3,1)}}}

/* ---------- прадавній дуб у рідному масштабі, а не розтягнутий ---------- */
const oakArt={trunk:make(96,110,r=>{for(let y=58;y<104;y++){const w=9+Math.max(0,y-88)*.7+Math.max(0,66-y)*.4|0;r('#4a3032',48-w,y,w*2,1);r('#6e4636',48-w,y,w*1.5|0,1);r('#94633f',48-w+2,y,2,1)}for(const[x,y]of[[44,66],[52,72],[46,82],[55,90]])r('#3a2529',x,y,2,7);e_(r,'#2a1a20',49,80,4,5);for(const[a,b]of[[34,103],[58,104],[28,106]])r('#4a3032',a,b,10,3)},true),
 crown:make(96,84,(r,e)=>{const c=['#1c4a45','#2b6848','#40884c','#66a955','#9ccb68'],B=[[48,40,26],[26,46,17],[70,46,17],[34,24,16],[62,24,16],[48,16,13]];let n=0;const h=()=>hash(777+n++,5);for(const[x,y,q]of B)e(c[0],x,y+2,q,q-1);for(const[x,y,q]of B)e(c[1],x-1,y,q-1,q-3);for(const[x,y,q]of B){e(c[2],x-3,y-3,q-5,q-7);e(c[3],x-q*.35,y-q*.42,q*.42,q*.32)}for(const[x,y,q]of B)for(let i=0;i<q*6;i++){const a=h()*TAU,d=Math.sqrt(h())*q,u=Math.cos(a)*d,v=Math.sin(a)*d*.9;r(c[clamp((-u*.5-v)/q*1.6+1.7+h()*1.2,0,4)|0],Math.round(x+u),Math.round(y+v),2,1)}},true)};
function e_(r,c,x,y,a,b){for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)if(i*i/a/a+j*j/b/b<=1)r(c,x+i,y+j)}
