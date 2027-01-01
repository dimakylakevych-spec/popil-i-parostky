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
const REGIONS={meadow:{n:'Луки',map:'#6bb555',g:['#57a04f','#64ad51','#74ba56','#8ac760'],dot:['#4c9550','#a6d76c']},forest:{n:'Темний ліс',map:'#2f6b4c',g:['#24554a','#2b614c','#356f50','#437f57'],dot:['#1f4a45','#5d965a']},
 mountain:{n:'Гори',map:'#958b8a',g:['#7a7076','#867b7e','#938887','#a39892'],dot:['#6a6069','#b7aca2']},snow:{n:'Зимовий край',map:'#e4ebf4',g:['#bccbe3','#cfdbec','#e0e9f5','#f2f6fc'],dot:['#a9bbd8','#ffffff']},ruins:{n:'Руїни',map:'#7a6d74',g:['#63575f','#6f6269','#7c6f72','#8b7e7b'],dot:['#54495a','#a09287']}};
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
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
const rgb=h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|(n&0xff00)|n>>16)>>>0};
const PAL=Object.fromEntries(Object.entries(REGIONS).map(([k,v])=>[k,{g:v.g.map(rgb),dot:v.dot.map(rgb)}]));
const C=Object.fromEntries(Object.entries({path:'#d3a873',pe:'#b2855a',pl:'#e4c08a',pd:'#bf9262',pg:'#8f8a55',slab:'#8f8389',slab2:'#9d9190',slab3:'#80747d',grout:'#584c58',moss:'#66794f',moss2:'#7d8d56',litter:'#7a6a42',litter2:'#94773f',snow:'#d5dce6',snow2:'#e8edf3',sp:'#c3ccd9',spe:'#a9b6c9',spl:'#d6dde7',ice:'#a9d6ea',ice2:'#c4e6f3',ice3:'#e6f6fb',iceE:'#8fb9d3',water:'#4a9fc0',deep:'#357fae',deep2:'#2a6a9b',shal:'#74c0cc',bank:'#86624a',bank2:'#69493f',sand:'#dcc391',sand2:'#c9ab78'}).map(([k,v])=>[k,rgb(v)]));
/* генератор: блок малюється частинами по кілька мілісекунд */
/* повернутий шум: плями без прямих країв */
const rn=(x,y,s)=>noise(x*.8+y*.6+(x>>3&1),y*.8-x*.6,s)*.8+noise(y*.7-x*.7,x*.7+y*.7,s*.4)*.2;
/* плавний берег для малювання: хід хвилі не рветься сходинками по 8 пікселів, як у швидкій перевірці lakeAt */
const lakeV=(l,x,y)=>((x-l.x)/l.rx)**2+((y-l.y)/l.ry)**2+(noise(x,y,11)-.5)*.13;
/* дрібна фактура землі 256×256, замикається сама на себе. blade: травинки стоячи, fleck: риски лежачи, fine: м'який шум −.5…+.5 */
const TEX=256,blade=new Int8Array(TEX*TEX),fleck=new Int8Array(TEX*TEX),fine=new Float32Array(TEX*TEX);
{const at=(x,y)=>(y&255)*TEX+(x&255);
 for(let i=0;i<4200;i++){const x=hash(i,3)*TEX|0,y=hash(3,i)*TEX|0,v=hash(i,8)>.46?1:-1,h=2+(hash(i,12)*2.6|0);if(noise(x,y,23)<.34)continue;for(let k=0;k<h;k++)blade[at(x,y+k)]=v;if(v>0)blade[at(x+1,y+h-1)]=blade[at(x+1,y+h-2)]=-1}
 for(let i=0;i<1500;i++){const x=hash(i,5)*TEX|0,y=hash(5,i)*TEX|0,v=hash(i,9)>.5?1:-1,w=1+(hash(i,14)*3|0);for(let k=0;k<w;k++)fleck[at(x+k,y)]=v}
 for(let y=0;y<TEX;y++)for(let x=0;x<TEX;x++){const i=x>>2,j=y>>2,u=(x&3)/4,v=(y&3)/4,q=(a,b)=>hash(a&63,(b&63)+77);fine[y*TEX+x]=(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v-.5}}
/* Кожен піксель землі рахується окремо, такого ж розміру, як у героя. Повільні шуми беремо раз на 4 пікселі й плавно з'єднуємо */
const GP=5,GS=4;
function*paintChunk(x0,y0,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=new Uint32Array(im.data.buffer);
 const segs=SEG.filter(([ax,ay,bx,by])=>Math.min(ax,bx)<x0+w+24&&Math.max(ax,bx)>x0-24&&Math.min(ay,by)<y0+h+24&&Math.max(ay,by)>y0-24),lakes=LAKES.filter(l=>!l.ice&&l.x-l.rx*1.3<x0+w&&l.x+l.rx*1.3>x0&&l.y-l.ry*1.3<y0+h&&l.y+l.ry*1.3>y0),icy=ICE.x-ICE.rx*1.3<x0+w&&ICE.x+ICE.rx*1.3>x0&&ICE.y-ICE.ry*1.3<y0+h&&ICE.y+ICE.ry*1.3>y0;
 const gw=Math.ceil(w/GS)+GP*2+2,gh=Math.ceil(h/GS)+GP*2+2,has={};
 function*field(k,fn){const F=has[k]=new Float32Array(gw*gh);for(let j=0;j<gh;j++){if(j%12===11)yield;for(let i=0;i<gw;i++)F[j*gw+i]=fn(x0+(i-GP)*GS,y0+(j-GP)*GS)}}
 const at=(F,px,py)=>{const i=(px>>2)+GP,j=(py>>2)+GP,u=(px&3)/4,v=(py&3)/4,k=j*gw+i,a=F[k],b=F[k+1],e=F[k+gw];return a+(b-a)*u+(e-a)*v+(a-b-e+F[k+gw+1])*u*v};
 yield*field('n',(a,b)=>noise(a,b,46)*.7+noise(a+99,b,13)*.3);yield*field('w',(a,b)=>(noise(a,b,90)-.5)*110);yield*field('j',(a,b)=>(noise(a,b,14)-.5)*30);
 /* які регіони є в блоці: решту шумів не рахуємо */
 const regs=new Set(),regOf=(a,b,q)=>b+q<26*T?'snow':b+q<44*T?'mountain':a+q<50*T?'forest':a+q>110*T?'ruins':'meadow';for(let j=0;j<=h+24;j+=8)for(let i=0;i<=w+24;i+=8)regs.add(regionAt(x0+i-12,y0+j-12));const one=regs.size===1?[...regs][0]:'';
 if(regs.has('mountain')){yield*field('line',(a,b)=>rn(a,b,34)*130);yield*field('moss',(a,b)=>rn(a+200,b,38))}
 if(regs.has('forest'))yield*field('lit',(a,b)=>rn(a+500,b,44));
 if(regs.has('ruins')){yield*field('slab',(a,b)=>rn(a+300,b,64));yield*field('moss2',(a,b)=>rn(a,b+700,30))}
 if(segs.length)yield*field('path',(a,b)=>pathDist(a,b,segs)+(noise(a,b,9)-.5)*8+(noise(a,b,31)-.5)*5);
 if(lakes.length)yield*field('lake',(a,b)=>{let v=9;for(const l of lakes)v=Math.min(v,lakeV(l,a,b));return v});
 if(icy){yield*field('ice',(a,b)=>lakeV(ICE,a,b));yield*field('crack',(a,b)=>noise(a+40,b,38));yield*field('ice2',(a,b)=>noise(a,b,26))}
 const{n:Fn,w:Fw,j:Fj,line,moss,lit,slab,moss2,path,lake,ice,crack,ice2}=has;
 for(let py=0;py<h;py++){if(py&&py%8===0)yield;const wy=y0+py;for(let px=0;px<w;px++){const wx=x0+px,by=BAYER[(px&3)+(py&3)*4],t=(wy&255)*TEX+(wx&255),fn=fine[t],bl=blade[t],fk=fleck[t],jt=one?0:at(Fj,px,py)+fn*22+by*5,reg=one||regOf(wx+jt,wy+jt,at(Fw,px,py)),P=PAL[reg];
  const soft=reg==='meadow'||reg==='forest',tone=(at(Fn,px,py)-.27)*7.4+fn*.9+by*.28;let col=P.g[clamp(Math.floor(tone)+(soft?bl:0),0,3)];if(soft){if(bl<0&&tone<1.4)col=P.dot[0];else if(bl>0&&tone>2.6)col=P.dot[1]}else if(fk)col=fk>0?P.dot[1]:P.dot[0];
  if(reg==='mountain'){if(wy+at(line,px,py)+fn*26+by*8<33*T)col=fn>.12?C.snow:C.snow2;else{const q=at(moss,px,py)+fn*.05;if(q>.69)col=q>.735?(bl<0?C.moss:C.moss2):C.moss}}
  else if(reg==='forest'){if(fk&&at(lit,px,py)+fn*.06>.6)col=fk>0?C.litter2:C.litter}
  else if(reg==='ruins'){/* рештки бруківки */const q=at(slab,px,py)+fn*.03;if(q>.52){const row=Math.floor(wy/12),sx=wx+(row%2?10:0),cl=Math.floor(sx/20),k=hash(cl+3,row);if(k>.2){const a=((sx%20)+20)%20,b=((wy%12)+12)%12,edge=(a===1||a===19)&&(b===1||b===11);col=a<1||b<1||edge?C.grout:b===1||a===1?C.slab2:b===11||a===19?C.slab3:k>.72?C.slab2:k<.38?C.slab3:C.slab;if(k>.86&&(a-b-4===0||a-b-4===1&&b%3===0))col=C.grout;else if(fk<0&&a>1&&b>1)col=C.slab3}else if(k<.1)col=bl>0?C.moss2:C.moss}else if(at(moss2,px,py)+fn*.06>.7)col=bl>0?C.moss2:C.moss}
  if(path){const pd=at(path,px,py)+fn*3.4+by*.5;if(pd<11.5)col=reg==='snow'?(pd>9.6?C.spe:pd<5?(fk<0?C.sp:C.spl):fk>0?C.spl:C.sp):pd>10.6?(reg==='ruins'||reg==='mountain'?C.pe:C.pg):pd>9?C.pe:pd<4.6?(fk<0?C.pd:C.pl):fk<0?C.pd:fk>0?C.pl:C.path}
  if(ice){const v=at(ice,px,py);if(v<1){const q=at(ice2,px,py);col=v>.93+fn*.04?C.iceE:Math.abs(at(crack,px,py)-.5)<.007?C.ice3:(wx+wy)%46<4&&q>.5?C.ice3:q+by*.04>.55?C.ice2:C.ice}}
  if(lake){const v=at(lake,px,py);if(v<1.9){const W_=(a,b)=>at(lake,px+a,py+b)<1;if(v<1)col=W_(0,-7)?(W_(-9,0)&&W_(9,0)&&W_(0,9)&&W_(0,-16)?(v+by*.06+fn*.06<.3?C.deep2:v+by*.06+fn*.06<.62?C.deep:C.water):C.shal):W_(0,-4)?C.bank2:fk>0?C.sand2:C.bank;else if(W_(3,0)||W_(-3,0)||W_(0,3)||W_(0,-3))col=fk<0?C.sand2:C.sand;else if(W_(7,0)||W_(-7,0)||W_(0,7))col=fk>0||fn>.2?C.sand:C.sand2}}
  d[py*w+px]=col}}
 yield;
 x.putImageData(im,0,0);x.translate(-x0,-y0);
 const r=(col,a,b,cw=1,ch=1)=>{x.fillStyle=col;x.fillRect(a,b,cw,ch)};
 for(let gy=y0;gy<y0+h;gy+=16){if((gy-y0)%64===48)yield;for(let gx=x0;gx<x0+w;gx+=16){const k=hash(gx+7,gy+3),a=gx+(hash(gx,gy+1)*10|0),b=gy+(hash(gx+1,gy)*10|0),reg=regionAt(a,b);if(k>.55||pathDist(a,b,segs)<14||inWater(a,b)||inWater(a,b+6)||onIce(a,b)||onIce(a,b+6))continue;
  if(reg==='meadow'){const fl=noise(a+90,b,70)>.6;if(k<.15||!fl&&k<.24){/* пучок трави */r('#3f8a4c',a,b,1,4);r('#4c9a4e',a+2,b-2,1,6);r('#3f8a4c',a+4,b-1,1,5);r('#a6d76c',a+2,b-2,1,2);r('#8ac760',a+4,b-1,1,1);r('#3b7f4b',a-1,b+4,7,1)}else if(k<.34||!fl){r('#4c9550',a,b+1,5,2);r('#8ac760',a,b,2,2);r('#8ac760',a+3,b,2,2)}else{const c=['#fff3e0','#ffd36b','#f79ab4','#b9b4f0'][noise(a,b+300,60)*3.99|0];for(const[u,v]of[[0,0],[6,3],[3,7]]){r('#3f8a4c',a+u+1,b+v+2,1,2);r(c,a+u,b+v,3,1);r(c,a+u+1,b+v-1,1,3);r('#e08a2e',a+u+1,b+v)}}}
  else if(reg==='forest'){if(k<.28){const l=['#94773f','#a5583a','#6a7d40'];for(let i=0;i<4;i++)r(l[(i+(k*90|0))%3],a+(hash(i,a)*12|0),b+(hash(b,i)*8|0),2,1)}else if(k<.38){for(const[u,v,s]of[[0,0,1],[5,3,0]]){r('#d8d0bc',a+u+1,b+v+2,2,3);r(s?'#b0483e':'#c98a4a',a+u-1,b+v,6,2);r(s?'#d96c55':'#e0a868',a+u,b+v-1,4,1);r('#fff3e0',a+u,b+v)}}else if(k<.47){r('#1f4a45',a,b,1,5);r('#5d965a',a+2,b-1,1,6);r('#1f4a45',a+4,b+1,1,4)}else{r('#4a3a38',a,b,11,2);r('#7d5c48',a,b,9,1);r('#5d965a',a+2,b-1,3,1);r('#1f4a45',a+1,b+2,10,1)}}
  else if(reg==='snow'){if(k<.25){r('#ffffff',a,b,9,2);r('#a9bbd8',a+1,b+2,10,1);r('#ffffff',a+2,b-1,5,1)}else if(k<.33){r('#8398a8',a,b,1,4);r('#8398a8',a+2,b-1,1,5);r('#ffffff',a+2,b-1)}else{r('#bccbe3',a,b,3,1);r('#ffffff',a+1,b-1,2,1)}}
  else if(reg==='mountain'){if(k<.18){/* тріщина */r('#5d5260',a,b,5,1);r('#5d5260',a+4,b+1,1,3);r('#5d5260',a+5,b+4,4,1);r('#b7aca2',a,b+1,4,1);r('#b7aca2',a+5,b+5,4,1)}else if(k<.34){r('#655a66',a,b+2,5,2);r('#a89c9a',a,b,4,3);r('#c9beb4',a,b,3,1)}else if(k<.42){r('#66794f',a,b,1,4);r('#7d8d56',a+2,b-1,1,5);r('#66794f',a+4,b+1,1,3)}}
  else{if(k<.16){r('#54495a',a,b+5,10,1);r('#8f8389',a,b,10,5);r('#a99c9c',a,b,10,1);r('#54495a',a+4,b+1,1,3)}else if(k<.3){r('#66794f',a,b,1,4);r('#8d9a5c',a+2,b-2,1,6);r('#66794f',a+4,b,1,4)}else if(k<.4){r('#54495a',a,b,6,1);r('#54495a',a+5,b+1,1,4);r('#a09287',a,b+1,5,1)}}}}
 yardGround(r,x0,y0,w,h);return c}
const jobs=new Map();
/* step: зробити лише одну частину; інакше домалювати блок повністю */
function chunk(i,j,step){const k=i+','+j;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
 let job=jobs.get(k);if(!job)jobs.set(k,job=paintChunk(i*CHUNK,j*CHUNK,Math.min(CHUNK,W*T-i*CHUNK),Math.min(CHUNK,H*T-j*CHUNK)));
 const t0=performance.now();let r=job.next();while(!r.done&&(!step||performance.now()-t0<.7))r=job.next();if(!r.done)return null;
 jobs.delete(k);chunks.set(k,r.value);if(chunks.size>CHUNK_MAX)chunks.delete(chunks.keys().next().value);return r.value}
function drawGround(cx,cy,cw,ch){const span=(a,b,n)=>[Math.max(0,Math.floor(a/CHUNK)),Math.min(n-1,Math.floor(b/CHUNK))];
 let[i0,i1]=span(cx,cx+cw,NX),[j0,j1]=span(cy,cy+ch,NY);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)g.drawImage(chunk(i,j),i*CHUNK,j*CHUNK);
 /* наперед: трохи більше мілісекунди за кадр */[i0,i1]=span(cx-128,cx+cw+128,NX);[j0,j1]=span(cy-128,cy+ch+128,NY);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!chunks.has(i+','+j)){chunk(i,j,true);return}}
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
  /* галявина рибалки біля ставка */if(k&&(Math.abs(fx-pond.x)<72&&fy>1060&&fy<1235||/* і коваля */Math.abs(fx-1516)<82&&fy>1060&&fy<1215))continue;
  if(k)o.nodes.push(new WorldNode(ci+'.'+cj,k[0],x,y,k[1]||0));
  else{const q=hash(ci+3,cj+29);if(q<.6){const h2=hash(ci,cj+71);o.deco.push({x,y:y+6,p:q*9,img:reg==='meadow'?(q<.14?flower[h2*3|0]:tuft[h2<.08?1:0]):reg==='forest'?(q<.4?fern:tuft[0]):reg==='snow'?frostTuft:pebble})}}}
 objCache.set(key,o);if(objCache.size>OBJ_MAX)objCache.delete(objCache.keys().next().value);return o}
function inArea(x0,y0,x1,y1){const out={nodes:[],deco:[]};for(let j=Math.max(0,y0/CHUNK|0);j<=Math.min(NY-1,y1/CHUNK|0);j++)for(let i=Math.max(0,x0/CHUNK|0);i<=Math.min(NX-1,x1/CHUNK|0);i++){const o=objects(i,j);out.nodes.push(...o.nodes);out.deco.push(...o.deco)}return out}
function near(x,y,r){const out=[];for(let j=Math.max(0,(y-r-24)/CHUNK|0);j<=Math.min(NY-1,(y+r)/CHUNK|0);j++)for(let i=Math.max(0,(x-r-24)/CHUNK|0);i<=Math.min(NX-1,(x+r)/CHUNK|0);i++)for(const n of objects(i,j).nodes)if(Math.abs(n.x-x)<=r&&Math.abs(n.y-y)<=r)out.push(n);return out}
const findNode=(k,from=door)=>{const all=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)for(const n of objects(i,j).nodes)if(n.k===k&&!n.back)all.push(n);return all.sort((a,b)=>Math.hypot(a.x-from.x,a.y-from.y)-Math.hypot(b.x-from.x,b.y-from.y))[0]};
const fern=make(14,10,r=>{for(const[dx,dy]of[[-5,2],[-3,-1],[0,-3],[3,-1],[5,2]])for(let i=0;i<=4;i++){const x=7+Math.round(dx*i/4),y=8+Math.round((dy-4)*i/4);r('#2f7a46',x,y,2,1);if(i>1)r('#52a35a',x,y-1)}},true);
const frostTuft=make(12,9,r=>{for(const[x,y,h]of[[2,3,5],[4,1,7],[7,2,6],[9,4,4]]){r('#8fa3a8',x,y,1,h);r('#ffffff',x,y,1,2)}r('#eef4fa',1,7,10,2)});
const pebble=make(10,7,(r,e)=>{e('#8c8aa3',4,4,3,2);e('#b4b2c6',3,3,1.5,1);e('#76748c',8,5,1.5,1.2)},true);
function ruinArt(b){return make(b.w+4,b.h+24,(r,e)=>{const w=b.w,h=b.h+22,sd=b.x*.31+b.y,H=(i,s)=>hash(i+sd,s+3),top=(x,lo,hi,s)=>{const q=noise(x+sd,s*40,17)*.7+noise(x+sd,s*40+9,6)*.3;return Math.round(lo+(hi-lo)*clamp(q*1.5-.25,0,1))};
 const brick=(x,y,W_,H_,d)=>{for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const X=x+i,Y=y+j,row=Math.floor(Y/5),o=(X+(row%2)*5)%10,k=H(Math.floor((X+(row%2)*5)/10)+row*17,1);r(o===0||Y%5===4?(d?'#43384a':'#5d5060'):d?(k>.7?'#6d5f6d':'#615463'):k>.8?'#b3a3a4':k<.15?'#877882':'#9c8d93',X,Y)}};
 /* підлога всередині з уламками */r('#3a3040',4,18,w-4,h-22);for(let i=0;i<w*h/60;i++){const x=6+H(i,5)*(w-12)|0,y=26+H(i,6)*(h-44)|0;r(H(i,7)>.5?'#54495a':'#2e2636',x,y,2+H(i,8)*4|0,2);if(H(i,9)>.8){r('#7d6f78',x,y-1,4,2);r('#9c8d93',x,y-1,3,1)}}
 /* задня стіна з рваним верхом */for(let x=2;x<w+2;x++){const t=top(x,1,15,1);brick(x,t,1,25-t,1);r('#8f8088',x,t,1,1)}
 for(let x=12;x<w-14;x+=24)if(H(x,2)>.35){r('#1f1826',x,12,9,9);r('#7d6f78',x-1,21,11,2);r('#ab9ca0',x-1,21,11,1)}
 /* бічні стіни */for(let y=8;y<h-2;y++){brick(2,y,5,1,0);brick(w-3,y,5,1,1);r('#b8a9aa',2,y,1,1)}
 /* передня стіна: вхід і проломи */const F=h-24,dr=w/2-8+(H(1,4)-.5)*w*.3|0;for(let x=2;x<w+2;x++){const t=F+top(x,0,17,7);brick(x,t,1,h-t,0);r('#c9bcbb',x,t,1,1);if(x%7===0&&H(x,3)>.5)r('#6d5f6d',x,t+3,1,4)}
 r('#211a2a',dr,h-19,16,19);r('#4a3a40',dr-2,h-21,20,3);r('#76604f',dr-2,h-21,20,1);r('#4a3a40',dr-2,h-18,2,18);r('#4a3a40',dr+16,h-18,2,18);r('#33293a',dr+3,h-6,10,6);
 for(const x of[8,w-18])if(Math.abs(x-dr)>18&&H(x,6)>.3){r('#211a2a',x,h-17,9,8);r('#6d5f6d',x-1,h-9,11,2);r('#c9bcbb',x-1,h-9,11,1);r('#54495a',x+4,h-17,1,8)}
 /* плющ і мох */for(let k=0;k<3;k++){let x=4+H(k,11)*(w-10)|0,y=(k?F+4:4)+(H(k,12)*8|0);for(let i=0;i<26&&y<h-1;i++){r(i%3?'#3f6a48':'#2f5442',x,y,2,2);if(i%2)r('#6f9a55',x+(i%4?1:-1),y,1,1);y+=1;x+=H(i,k+13)>.62?1:H(i,k+13)<.3?-1:0;x=clamp(x,2,w-1)}}
 for(let i=0;i<9;i++){const x=3+H(i,15)*(w-8)|0;r('#66794f',x,h-1-(H(i,16)*2|0),3,2)}for(const[x,q]of[[4,1],[w-10,0]]){r('#54495a',x,h-3,8,4);r('#9c8d93',x,h-4,6,3);r('#c9bcbb',x+1,h-4,3,1)}},true)}
ruins.forEach(b=>b.img=ruinArt(b));
