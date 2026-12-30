'use strict';
/* ---------- світ 160×120: регіони, стежки, озера, блоки ---------- */
const OX=53,OY=55;
const house={x:(24+OX)*T,y:(10+OY)*T},door={x:(27+OX)*T,y:(15+OY)*T},fire={x:(30+OX)*T+8,y:(18+OY)*T};
const LAKES=[[13+OX,25+OY,5.5,3.6],[24,58,7,5],[98,21,6,4,1],[102,104,8,5]].map(([x,y,rx,ry,ice])=>({x:x*T,y:y*T,rx:rx*T,ry:ry*T,ice}));
const pond=LAKES[0];
const lakeAt=(l,x,y)=>((x-l.x)/l.rx)**2+((y-l.y)/l.ry)**2+(hash(x>>3,y>>3)-.5)*.12<1;
const inWater=(x,y)=>{for(const l of LAKES)if(!l.ice&&Math.abs(x-l.x)<l.rx*1.2&&Math.abs(y-l.y)<l.ry*1.2&&lakeAt(l,x,y))return true;return false};
/* замерзле озеро: по ньому ходять і ковзають */
const ICE=LAKES.find(l=>l.ice),onIce=(x,y)=>Math.abs(x-ICE.x)<ICE.rx*1.2&&Math.abs(y-ICE.y)<ICE.ry*1.2&&lakeAt(ICE,x,y);
const noise=(x,y,s)=>{const i=Math.floor(x/s),j=Math.floor(y/s),u=x/s-i,v=y/s-j,a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1),p=u*u*(3-2*u),q=v*v*(3-2*v);return a+(b-a)*p+(c-a)*q+(a-b-c+d)*p*q};
const REGIONS={meadow:{n:'Луки',map:'#6fba50',g:['#63ae4a','#6fba50','#7fc655'],dot:['#4f9a42','#98d964']},forest:{n:'Темний ліс',map:'#2f6b45',g:['#2c6342','#347248','#3d804f'],dot:['#24523a','#5a9a58']},
 mountain:{n:'Гори',map:'#9d9584',g:['#8b8373','#989080','#a69e8d'],dot:['#6f685c','#bbb3a0']},snow:{n:'Зимовий край',map:'#e4ebf4',g:['#cbd6e5','#dbe4ef','#eaf0f7'],dot:['#b6c4d9','#ffffff']},ruins:{n:'Руїни',map:'#857d70',g:['#7a7266','#857d71','#928a7d'],dot:['#625b52','#a8a091']}};
function regionAt(x,y){const w=(noise(x,y,90)-.5)*110;if(y+w<26*T)return'snow';if(y+w<44*T)return'mountain';if(x+w<50*T)return'forest';if(x+w>110*T)return'ruins';return'meadow'}
const TRAILS=[[[80,70],[80,75],[79,79],[80,84],[82,92],[86,98],[96,94]],[[80,75],[70,75],[60,72],[50,74],[38,70],[26,74],[14,68]],[[80,75],[86,73],[88,66],[84,56],[80,46],[82,34],[74,24],[78,12]],
 [[80,75],[92,76],[102,72],[114,74],[126,68],[140,70],[150,64]],[[75,75],[72,77],[71,80]],[[38,70],[34,56],[30,46],[40,34],[56,28],[66,30],[74,24]],[[126,68],[128,50],[116,34],[96,30],[82,34]],[[26,74],[28,80]],[[126,68],[124,80]]];
const SEG=TRAILS.flatMap(t=>t.slice(1).map((b,i)=>[t[i][0]*T,t[i][1]*T+8,b[0]*T,b[1]*T+8]));
function pathDist(x,y,segs=SEG){let m=1e9;for(const[ax,ay,bx,by]of segs){const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1),ex=x-ax-t*dx,ey=y-ay-t*dy,d=ex*ex+ey*ey;if(d<m)m=d}return Math.sqrt(m)}
const plots=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++)plots.push({x:(21+OX+i)*T,y:(22+OY+j)*T});
/* орієнтири, табори, скрині, таємниці */
const POIS=[
 ['camp1','camp','Табір мандрівника',96,94],['camp2','camp','Мисливський табір',28,80],['camp3','camp','Табір гірників',66,30],['camp5','camp','Зимівник',80,12],['den','mark','Ведмежа печера',126,12],['camp4','camp','Табір шукачів',124,80],
 ['stones','mark','Кам’яне коло',64,100],['oak','mark','Прадавній дуб',20,46],['peak','mark','Вартовий камінь',104,14],['tower','mark','Стара радіовежа',146,48],
 ['c1','chest','Забута скриня',99,93,{wood:12,herb:3},{carrot:3}],['c2','chest','Скриня біля кола',61,103,{scrap:6,meal:2},{pumpkin:2}],
 ['c3','chest','Мисливська схованка',31,82,{hide:4,resin:3},{}],['c4','chest','Скриня під дубом',23,48,{resin:5,tonic:2},{pumpkin:2}],
 ['c5','chest','Запас гірників',69,29,{coal:6,iron:4},{}],['c6','chest','Скриня на вершині',107,16,{crystal:3,iron:5},{}],
 ['c7','chest','Сейф біля вежі',143,51,{parts:4,scrap:8},{}],['c8','chest','Склад шукачів',121,83,{parts:2,meal:3},{carrot:2}],
 ['heart','relic','Серце лісу',12,97,{},{},'Максимум життя +25'],['charm','relic','Амулет гірника',142,13,{},{},'+1 руда за кожен видобуток'],['rune','relic','Руна витривалості',149,101,{},{},'Сили відновлюються на чверть швидше'],['lens','relic','Лінза дослідника',56,112,{},{},'Туман відступає далі']
].map(([id,kind,n,x,y,loot,seeds,d])=>({id,kind,n,x:x*T,y:y*T,loot,seeds,d}));
const walls=[];
/* таємні ділянки: огорожа з одним проходом */
for(const[id,kind,side]of[['heart','thicket','e'],['charm','rock','s'],['rune','brick','w'],['lens','thicket','n']]){const p=POIS.find(q=>q.id===id),x=p.x-56,y=p.y-48,w=112,h=96,t=14,gap=34;
 const side_=(s,rx,ry,rw,rh,horiz)=>{if(s!==side)return walls.push({x:rx,y:ry,w:rw,h:rh,kind});const half=((horiz?rw:rh)-gap)/2;walls.push({x:rx,y:ry,w:horiz?half:rw,h:horiz?rh:half,kind},{x:horiz?rx+half+gap:rx,y:horiz?ry:ry+half+gap,w:horiz?half:rw,h:horiz?rh:half,kind})};
 side_('n',x,y,w,t,true);side_('s',x,y+h-t,w,t,true);side_('w',x,y+t,t,h-2*t,false);side_('e',x+w-t,y+t,t,h-2*t,false)}
function wallArt(b){return make(b.w+2,b.h+12,(r,e)=>{if(b.kind==='thicket')for(let y=8;y<b.h+8;y+=8)for(let x=6;x<b.w;x+=9){e('#1f4a36',x,y,8,7);e('#2f6b45',x-1,y-2,5,4);r('#56955a',x-2,y-4,2,1)}
 else if(b.kind==='rock')for(let y=8;y<b.h+8;y+=9)for(let x=6;x<b.w;x+=10){e('#66647c',x,y,7,7);e('#8c8aa3',x-1,y-2,5,4);r('#d9d8e4',x-3,y-4,2,1)}
 else{r('#8b7d86',1,2,b.w,b.h+8);for(let y=4;y<b.h+8;y+=6)for(let x=1+(y%12?0:5);x<b.w-6;x+=11){r('#a4939b',x,y,9,4);r('#6f626d',x,y+4,10,1)}}},true)}
for(const b of walls)b.img=wallArt(b);
const ruins=[[118,58,5,3],[132,60,4,4],[138,78,6,4],[120,90,4,3],[150,56,4,4],[134,94,5,3],[152,80,4,3],[116,44,4,3],[140,34,5,4],[130,108,4,3]].map(([x,y,w,h])=>({x:x*T,y:y*T,w:w*T,h:h*T}));
const solids=[...ruins,...walls];
const inZone=(x,y)=>x>=(18+OX)*T&&x<(35+OX)*T&&y>=(8+OY)*T&&y<(27+OY)*T;
/* ---------- земля: малюємо блоками через ImageData ---------- */
const CHUNK=256,CHUNK_MAX=20,chunks=new Map(),NX=Math.ceil(W*T/CHUNK),NY=Math.ceil(H*T/CHUNK);
const rgb=h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|(n&0xff00)|n>>16)>>>0};
const PAL=Object.fromEntries(Object.entries(REGIONS).map(([k,v])=>[k,{g:v.g.map(rgb),dot:v.dot.map(rgb)}]));
const C=Object.fromEntries(Object.entries({path:'#dcb377',pe:'#b98d5a',pl:'#f2d59c',pd:'#c49a66',snow:'#d5dce6',snow2:'#e8edf3',sp:'#c3ccd9',spe:'#a9b6c9',spl:'#d6dde7',ice:'#a9d6ea',ice2:'#c4e6f3',ice3:'#e6f6fb',iceE:'#8fb9d3',water:'#4ba4c8',deep:'#3786b4',bank:'#8a6844',sand:'#e6cf8f'}).map(([k,v])=>[k,rgb(v)]));
/* генератор: блок малюється частинами по кілька мілісекунд */
function*paintChunk(x0,y0,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=new Uint32Array(im.data.buffer);
 const segs=SEG.filter(([ax,ay,bx,by])=>Math.min(ax,bx)<x0+w+24&&Math.max(ax,bx)>x0-24&&Math.min(ay,by)<y0+h+24&&Math.max(ay,by)>y0-24),lakes=LAKES.filter(l=>l.x-l.rx*1.3<x0+w&&l.x+l.rx*1.3>x0&&l.y-l.ry*1.3<y0+h&&l.y+l.ry*1.3>y0);
 const wet=(a,b)=>lakes.some(l=>!l.ice&&lakeAt(l,a,b));
 for(let py=0;py<h;py+=2){if(py&&py%32===0)yield;for(let px=0;px<w;px+=2){const wx=x0+px,wy=y0+py,reg=regionAt(wx,wy),P=PAL[reg],n=noise(wx,wy,46)*.7+noise(wx+99,wy,13)*.3,hs=hash(wx,wy);
  let col=P.g[n>.62?2:n>.4?1:0];if(hs>.93)col=P.dot[0];else if(hs<.04)col=P.dot[1];
  if(reg==='mountain'&&wy+noise(wx,wy,34)*130<33*T)col=hs>.5?C.snow:C.snow2;
  if(segs.length){const pd=pathDist(wx,wy,segs)+(noise(wx,wy,9)-.5)*9;if(pd<11)col=reg==='snow'?(pd>8.5?C.spe:hs>.9?C.spl:C.sp):pd>8.5?C.pe:hs>.95?C.pl:hs<.06?C.pd:C.path}
  if(lakes.some(l=>l.ice)&&lakeAt(ICE,wx,wy)){/* лід: край, прожилки, відблиски */const e=!lakeAt(ICE,wx-4,wy)||!lakeAt(ICE,wx+4,wy)||!lakeAt(ICE,wx,wy-4)||!lakeAt(ICE,wx,wy+4),q=noise(wx,wy,26),cr=Math.abs(noise(wx+40,wy,38)-.5)<.012;col=e?C.iceE:cr?C.ice3:(wx+wy)%46<5&&q>.5?C.ice3:q>.55?C.ice2:C.ice}
  else if(lakes.length&&!lakes.every(l=>l.ice)){if(wet(wx,wy))col=wet(wx,wy-7)?(wet(wx-9,wy)&&wet(wx+9,wy)&&wet(wx,wy+9)&&wet(wx,wy-16)?C.deep:C.water):C.bank;else if(wet(wx+3,wy)||wet(wx-3,wy)||wet(wx,wy+3)||wet(wx,wy-3))col=C.sand}
  const i=py*w+px;d[i]=col;if(px+1<w)d[i+1]=col;if(py+1<h){d[i+w]=col;if(px+1<w)d[i+w+1]=col}}}
 yield;
 x.putImageData(im,0,0);x.translate(-x0,-y0);
 const r=(col,a,b,cw=1,ch=1)=>{x.fillStyle=col;x.fillRect(a,b,cw,ch)};
 for(let gy=y0;gy<y0+h;gy+=16)for(let gx=x0;gx<x0+w;gx+=16){const k=hash(gx+7,gy+3),a=gx+(hash(gx,gy+1)*10|0),b=gy+(hash(gx+1,gy)*10|0),reg=regionAt(a,b);if(k>.55||pathDist(a,b,segs)<14||inWater(a,b)||inWater(a,b+6)||onIce(a,b)||onIce(a,b+6))continue;
  if(reg==='meadow'){if(k<.3){r('#3f8f42',a,b,1,3);r('#3f8f42',a+2,b-1,1,4);r('#a8e66c',a+2,b-1)}else if(k<.4){r('#3d8a44',a,b+1,5,2);r('#86d060',a,b,2,2);r('#86d060',a+3,b,2,2)}else{r('#fff8e8',a,b+1,3,1);r('#fff8e8',a+1,b,1,3);r('#ffb02e',a+1,b+1)}}
  else if(reg==='forest'){if(k<.4){const l=['#8a9a3c','#b9873a','#5f7a38'][k*30%3|0];r(l,a,b,2,1);r(l,a+1,b+1,2,1)}else if(k<.47){r('#cfd8c8',a+1,b+2,2,3);r('#5fc9b0',a-1,b,6,2);r('#aef0dc',a+1,b-1,2,1)}else{r('#24523a',a,b,1,4);r('#24523a',a+3,b+1,1,3)}}
  else if(reg==='snow'){if(k<.25){r('#ffffff',a,b,8,2);r('#b4c3d9',a+1,b+2,9,1);r('#f6f9fd',a+2,b-1,4,1)}else if(k<.33){r('#8a9a8c',a,b,1,4);r('#8a9a8c',a+2,b-1,1,5);r('#ffffff',a+2,b-1)}else{r('#c3cfe0',a,b,3,1);r('#ffffff',a+1,b-1,2,1)}}
  else if(reg==='mountain'){if(k<.3){r('#6d665e',a,b,6,1);r('#6d665e',a+5,b+1,1,4)}else{r('#bdb6a6',a,b,3,2);r('#6f685c',a,b+2,3,1)}}
  else{if(k<.25){r('#5f5850',a,b,9,7);r('#9a9285',a,b,9,6);r('#aaa294',a+1,b+1,6,1)}else if(k<.4){r('#5a7a46',a,b,1,3);r('#5a7a46',a+2,b+1,1,2)}else{r('#5f5850',a,b,5,1);r('#5f5850',a+4,b+1,1,3)}}}
 r('#8a6844',plots[0].x-4,plots[0].y-4,72,56);return c}
const jobs=new Map();
/* step: зробити лише одну частину; інакше домалювати блок повністю */
function chunk(i,j,step){const k=i+','+j;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
 let job=jobs.get(k);if(!job)jobs.set(k,job=paintChunk(i*CHUNK,j*CHUNK,Math.min(CHUNK,W*T-i*CHUNK),Math.min(CHUNK,H*T-j*CHUNK)));
 let r=job.next();while(!step&&!r.done)r=job.next();if(!r.done)return null;
 jobs.delete(k);chunks.set(k,r.value);if(chunks.size>CHUNK_MAX)chunks.delete(chunks.keys().next().value);return r.value}
function drawGround(cx,cy,cw,ch){const span=(a,b,n)=>[Math.max(0,Math.floor(a/CHUNK)),Math.min(n-1,Math.floor(b/CHUNK))];
 let[i0,i1]=span(cx,cx+cw,NX),[j0,j1]=span(cy,cy+ch,NY);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)g.drawImage(chunk(i,j),i*CHUNK,j*CHUNK);
 /* наперед: лише одна частина одного блоку за кадр */[i0,i1]=span(cx-128,cx+cw+128,NX);[j0,j1]=span(cy-128,cy+ch+128,NY);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!chunks.has(i+','+j)){chunk(i,j,true);return}}
/* ---------- об'єкти: детерміновано по блоках, стан лише в збереженні ---------- */
const CELL=32,OBJ_MAX=40,objCache=new Map();
class WorldNode{constructor(id,k,x,y,v){Object.assign(this,{id,k,x,y,v,hp:ORE[k]?ORE[k].hp:3,hit:0})}
 get back(){return S.gone[this.id]!==undefined}
 set back(v){if(v)S.gone[this.id]=Math.round(S.played+v);else delete S.gone[this.id]}}
function pickKind(reg,x,y,roll){const d=noise(x,y,110),take=list=>{let a=0;for(const[k,p,v]of list){a+=p;if(roll<a)return[k,v]}return null},v=hash(x,y+5);
 const nearHome=Math.hypot(x-door.x,y-door.y)<26*T;
 if(reg==='meadow')return take([['tree',d>.62?.5:nearHome?.14:.05,v<.6?0:v<.8?1:3],['bush',.03],['rock',nearHome?.04:.02],['herb',.03],['scrap',.008]]);
 if(reg==='forest')return take([['tree',d>.4?.66:.3,v<.75?4:2],['resin',.06],['herb',.03],['bush',.02]]);
 if(reg==='snow')return take([['tree',d>.5?.26:.1,v<.8?6:5],['rock',.07,1],['crystal',.022],['iron',.025],['coal',.035]]);
 if(reg==='mountain')return take([['rock',d>.5?.28:.09],['copper',.05],['iron',.045],['coal',.055],['tree',.09,3]]);
 return take([['scrap',.07],['wreck',.05],['crate',.015],['crystal',.028],['rock',.04],['tree',.07,5]])}
function objects(i,j){const key=i+','+j;let o=objCache.get(key);if(o){objCache.delete(key);objCache.set(key,o);return o}
 o={nodes:[],deco:[]};const n=CHUNK/CELL;
 for(let cj=j*n;cj<(j+1)*n;cj++)for(let ci=i*n;ci<(i+1)*n;ci++){
  const x=ci*CELL+2+(hash(ci,cj+11)*12|0),y=cj*CELL+6+(hash(ci+13,cj)*12|0);if(x<6||y<30||x>W*T-22||y>H*T-20)continue;
  const fx=x+8,fy=y+12;if(inZone(fx,fy)||pathDist(fx,fy)<18||inWater(fx,y+16)||inWater(fx,y-4)||onIce(fx,fy)||onIce(fx,fy+10)||onIce(fx,fy-10)||solids.some(b=>x+18>b.x&&x<b.x+b.w+4&&y+18>b.y-22&&y<b.y+b.h+8)||POIS.some(p=>Math.abs(p.x-fx)<40&&Math.abs(p.y-fy)<36))continue;
  const reg=regionAt(fx,fy),k=pickKind(reg,x,y,hash(ci+101,cj+57));
  if(k)o.nodes.push(new WorldNode(ci+'.'+cj,k[0],x,y,k[1]||0));
  else{const q=hash(ci+3,cj+29);if(q<.6){const h2=hash(ci,cj+71);o.deco.push({x,y:y+6,p:q*9,img:reg==='meadow'?(q<.14?flower[h2*3|0]:tuft[h2<.08?1:0]):reg==='forest'?(q<.4?fern:tuft[0]):reg==='snow'?frostTuft:pebble})}}}
 objCache.set(key,o);if(objCache.size>OBJ_MAX)objCache.delete(objCache.keys().next().value);return o}
function inArea(x0,y0,x1,y1){const out={nodes:[],deco:[]};for(let j=Math.max(0,y0/CHUNK|0);j<=Math.min(NY-1,y1/CHUNK|0);j++)for(let i=Math.max(0,x0/CHUNK|0);i<=Math.min(NX-1,x1/CHUNK|0);i++){const o=objects(i,j);out.nodes.push(...o.nodes);out.deco.push(...o.deco)}return out}
function near(x,y,r){const out=[];for(let j=Math.max(0,(y-r-24)/CHUNK|0);j<=Math.min(NY-1,(y+r)/CHUNK|0);j++)for(let i=Math.max(0,(x-r-24)/CHUNK|0);i<=Math.min(NX-1,(x+r)/CHUNK|0);i++)for(const n of objects(i,j).nodes)if(Math.abs(n.x-x)<=r&&Math.abs(n.y-y)<=r)out.push(n);return out}
const findNode=(k,from=door)=>{const all=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)for(const n of objects(i,j).nodes)if(n.k===k&&!n.back)all.push(n);return all.sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0]};
const fern=make(14,10,r=>{for(const[dx,dy]of[[-5,2],[-3,-1],[0,-3],[3,-1],[5,2]])for(let i=0;i<=4;i++){const x=7+Math.round(dx*i/4),y=8+Math.round((dy-4)*i/4);r('#2f7a46',x,y,2,1);if(i>1)r('#52a35a',x,y-1)}},true);
const frostTuft=make(12,9,r=>{for(const[x,y,h]of[[2,3,5],[4,1,7],[7,2,6],[9,4,4]]){r('#8fa3a8',x,y,1,h);r('#ffffff',x,y,1,2)}r('#eef4fa',1,7,10,2)});
const pebble=make(10,7,(r,e)=>{e('#8c8aa3',4,4,3,2);e('#b4b2c6',3,3,1.5,1);e('#76748c',8,5,1.5,1.2)},true);
const vignette=document.createElement('canvas');
function ruinArt(b){return make(b.w+4,b.h+24,r=>{const w=b.w,h=b.h+22;r('#8b7d86',2,8,w,h-8);
 for(let y=10;y<h-2;y+=6)for(let x=2+(y%12?0:5);x<w-2;x+=11){r('#a4939b',x,y,9,4);r('#6f626d',x,y+4,10,1)}
 
 r('#5b4f5c',2,8,w,3);for(let x=8;x<w-12;x+=22){r('#231d2c',x,20,10,13);r('#4a3f55',x+4,20,2,13);r('#c3b3b6',x-1,33,12,2)}
 r('#231d2c',w/2-7|0,h-18,14,18);for(let y=10;y<h*.7;y++){const x=4+Math.round(Math.sin(y/4)*2);r('#3d6b43',x,y);if(y%4===0){r('#5d9455',x+1,y,2,2);r('#5d9455',x-2,y+2,2,1)}}},true)}
ruins.forEach(b=>b.img=ruinArt(b));
function houseArt(lv){return make(108,100,(r,e)=>{const base=lv>0,walls_=lv>1,top=lv>2,wall=walls_?'#c98d57':'#94735c',dk=walls_?'#a26b42':'#6f574b',roof=lv>3?['#c9473f','#e36150','#94303a']:top?['#a9624a','#c4785a','#7c4238']:['#6a5663','#7d6874','#4d3e4c'];
 r('#8d8a9c',8,88,92,9);for(let x=9;x<98;x+=10){r('#aaa7ba',x,89,8,3);r('#6d6a84',x+4,93,8,3)}if(base){r('#c9c6d8',8,88,92,1);r('#55536a',8,96,92,1)}else{for(const[x,w]of[[14,9],[33,6],[70,11],[90,8]]){r('#6e5a4a',x,88,w,9);r('#54ab4f',x+1,94,3,3)}}
 r(wall,10,46,88,44);for(let y=52;y<90;y+=7)r(dk,10,y,88,1);r('#6e4330',10,46,4,44);r('#6e4330',94,46,4,44);
 r('#8d8a9c',72,6,12,26);r('#6d6a84',72,12,12,2);r('#6d6a84',72,22,12,2);r('#aaa7ba',70,4,16,4);
 for(let row=0;row<9;row++){const y=10+row*5,in_=36-row*4.5|0;r(roof[0],2+in_,y,104-2*in_,5);r(roof[1],2+in_,y,104-2*in_,1);r(roof[2],2+in_,y+4,104-2*in_,1);for(let x=4+in_+(row%2)*4;x<102-in_;x+=8)r(roof[2],x,y+1,1,3)}
 r('#6e4330',2,55,104,3);
 r('#5b3326',43,62,22,28);r('#8a5236',45,64,18,26);r('#6e4330',54,64,1,26);r('#ffc24d',58,77,3,3);r('#aaa7ba',40,90,28,4);
 for(const x of[19,73]){r('#5b3326',x,62,17,16);r('#86d3ea',x+2,64,13,12);r('#d8f6ff',x+3,65,4,3);r('#5b3326',x+8,64,1,12);r('#5b3326',x+2,70,13,1);r('#6e4330',x-2,78,21,3);if(walls_){for(let i=0;i<5;i++){r('#54ab4f',x+i*4-1,75,3,3);r(i%2?'#ff8fb1':'#fff1a8',x+i*4,74,2,2)}}}
 if(!top){r('#2b2230',26,24,14,8);r('#2b2230',30,32,6,3);r('#2b2230',74,40,12,7);r('#6e4330',76,38,3,10)}if(!walls_){r('#8a5a3b',20,63,14,3);r('#8a5a3b',18,70,18,3);r('#4f3a30',80,82,10,8)}
 if(lv>3){r('#6e4330',88,58,3,8);e('#ffdf80',89.5,69,3,4)}},true)}
const houses=[0,1,2,3,4].map(houseArt);
const ROOM_W=176,ROOM_H=160;
const room=make(ROOM_W,ROOM_H,(r,e)=>{r('#2e1d26',0,0,ROOM_W,ROOM_H);r('#b98259',6,6,164,42);
 for(let x=6;x<170;x+=12){r('#c99368',x+1,6,4,42);r('#8f5c40',x,6,1,42);r('#8f5c40',x+6,14+(x%24),2,2)}
 r('#3f2630',6,6,164,4);r('#75483a',6,10,164,3);for(const x of[6,62,114,164]){r('#5b3628',x,6,6,42);r('#8a5a3b',x+1,6,2,42)}
 r('#5b3628',6,44,164,5);r('#8a5a3b',6,44,164,1);
 for(let y=49,k=0;y<154;y+=9,k++){r(k%2?'#a9713f':'#b47c47',6,y,164,9);r('#c48d55',6,y,164,1);r('#7c4e30',6,y+8,164,1);for(let x=14+(k*29)%44;x<170;x+=44){r('#7c4e30',x,y,1,8);r('#c48d55',x+1,y,1,8);r('#5e3a26',x-3,y+3);r('#5e3a26',x+3,y+3)}}
 for(let i=0;i<10;i++){r('rgba(30,12,30,'+(.3-i*.03)+')',6,49+i,164,1);r('rgba(30,12,30,'+(.3-i*.03)+')',6+i,49,1,105);r('rgba(30,12,30,'+(.3-i*.03)+')',169-i,49,1,105)}
 r('#3f2630',70,11,36,29);r('#8a5a3b',72,12,32,25);r('#8fd6ee',75,15,26,19);r('#c9f0fa',77,17,8,3);r('#62b255',75,27,26,7);r('#48954a',79,24,6,4);r('#48954a',93,25,5,3);r('#5b3628',87,15,2,19);r('#5b3628',75,23,26,1);r('#a87450',69,37,38,4);
 for(const x of[66,103]){r('#c2533a',x,10,7,30);r('#e06f4c',x+1,10,2,30);r('#8c352c',x+5,10,2,30);r('#ffc24d',x,27,7,2)}
 r('#3f2630',142,6,11,30);r('#6d6a84',144,6,7,30);r('#928fa8',145,6,2,30);
 e('#7d2f36',88,106,32,21);e('#a8403e',88,104,31,20);e('#e8b25a',88,104,24,15);e('#a8403e',88,104,17,10);e('#e8b25a',88,104,6,4);
 r('#3a2a2e',72,152,32,8);r('#5b3628',74,153,28,7)});
const prop=(x,y,w,h,base,fn)=>({x,y,base,img:make(w,h,fn,true)});
const PROPS=[
 prop(9,42,38,60,98,(r)=>{r('#5b3628',1,1,36,14);r('#8a5a3b',3,3,32,4);r('#6e4330',1,13,36,42);r('#f5ead2',4,12,30,13);r('#fffaf0',6,13,22,4);r('#d8c8a8',4,23,30,2);r('#46649f',4,26,30,28);r('#5f84c4',4,26,24,26);r('#8fb0e0',4,26,30,4);for(let y=35;y<52;y+=8){r('#c2533a',4,y,30,3);r('#e06f4c',4,y,24,1)}r('#46649f',17,30,2,22);r('#8a5a3b',1,53,36,5);r('#5b3628',2,57,4,2);r('#5b3628',32,57,4,2)}),
 prop(48,34,44,33,66,(r)=>{r('#5b3628',5,17,5,15);r('#5b3628',34,17,5,15);r('#6e4330',8,24,28,3);r('#8a5236',3,13,38,8);r('#d9a86c',2,8,40,7);r('#f0c78e',2,8,40,2);r('#c9d0dc',8,6,13,3);r('#8c432f',20,3,3,7);r('#aab6c2',27,4,7,4);r('#f5ead2',36,2,3,7);r('#ffc24d',37,0,1,2)}),
 prop(129,28,36,46,72,(r)=>{r('#46455a',3,6,30,38);r('#5b596c',3,6,23,36);r('#7c7a90',1,6,34,6);r('#aaa7ba',2,6,28,2);r('#231d2c',9,18,18,17);r('#6d6a84',9,18,18,2);r('#aaa7ba',11,37,14,3);r('#ffc24d',17,38,3,1);r('#2e2a36',5,43,5,2);r('#2e2a36',26,43,5,2);r('#d98a4e',6,1,11,6);r('#f0a868',7,1,3,5)}),
 prop(10,104,34,32,134,(r)=>{r('#6e4330',2,8,30,22);r('#8a5a3b',2,8,24,20);r('#c98b4e',3,3,28,9);r('#e3aa6c',5,3,22,2);r('#754628',2,15,30,2);for(const x of[5,26]){r('#8d8a9c',x,3,3,27);r('#c9c6d8',x,3,1,27)}r('#ffc24d',14,13,6,8);r('#8a5236',16,17,2,3)}),
 prop(146,122,20,28,148,(r,e)=>{r('#b5653d',5,17,11,9);r('#d98a4e',4,16,13,3);for(const[x,y]of[[6,11],[11,8],[14,13],[9,5]]){e('#3f8f4a',x,y,3.5,3);e('#74c455',x-1,y-1,2,1.5)}r('#3f8f4a',10,9,1,8)})];
const SPOTS={door:{x:88,y:150,label:'Вийти'},bed:{x:40,y:76,label:'Спати'},stove:{x:146,y:76,label:'Готувати'},bench:{x:70,y:70,label:'Майстерня'},chest:{x:44,y:124,label:'Скриня'}};
