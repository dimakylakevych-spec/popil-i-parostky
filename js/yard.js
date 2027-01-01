'use strict';
/* ---------- двір: город, паркан, хвіртка, верстак, скриня, опудало. Ті самі кольори й колоди, що в хати ---------- */
/* травинки біля основи поверх готового малюнка, без контуру */
const grassy=(c,y,x0,x1,seed,bloom)=>{const x=c.getContext('2d'),r=(col,a,b,w=1,h=1)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};for(let i=x0;i<x1;i+=2){const h=2+(hash(i,seed)*3|0);if(hash(seed,i)<.25)continue;r(LEAFS[1+(hash(i+5,seed)*2|0)],i,y-h,1,h);r(LEAFS[3],i,y-h,1,1)}if(bloom){const a=x0+hash(seed,9)*(x1-x0-3)|0;r(bloom,a,y-3,3,1);r(bloom,a+1,y-4,1,3);r('#ffe08a',a+1,y-3)}return c};
const SOIL=['#33222a','#472f30','#5c3f37','#74523f','#8d684c'];
/* земля городу й притоптане місце біля вогнища; малюється один раз разом із блоком землі */
function yardGround(r,x0,y0,w,h){const px=plots[0].x,py=plots[0].y,W_=64,H_=48;
 if(fire.x+40>x0&&fire.x-40<x0+w&&fire.y+30>y0&&fire.y-30<y0+h)for(let b=-22;b<24;b++)for(let a=-34;a<34;a++){const X=(fire.x|0)+a,Y=(fire.y|0)+2+b,t=(Y&255)*TEX+(X&255),d=Math.hypot(a/32,b/20)+(noise(X,Y,9)-.5)*.5+fine[t]*.22;if(d<.84)r(fleck[t]<0?'#b2855a':fleck[t]>0?'#d3a873':d<.45?'#bf9262':d>.76?'#b2855a':'#c99e69',X,Y)}
 if(px+W_+14<x0||px-14>x0+w||py+H_+14<y0||py-14>y0+h)return;
 /* тінь рами, колоди по краю, стовпчики на кутах */
 r('#2b4a3a88',px-6,py+H_+5,W_+13,3);r(SOIL[1],px-1,py-1,W_+1,H_+1);
 logs(r,px-6,py-7,W_+11,6,WOOD,6,21);logs(r,px-6,py+H_-1,W_+11,7,WOOD,7,22);logs(r,px-6,py-2,5,H_+2,WOOD,5,23,true);logs(r,px+W_,py-2,5,H_+2,WOOD,5,24,true);
 for(const[a,b]of[[px-8,py-9],[px+W_-1,py-9],[px-8,py+H_-3],[px+W_-1,py+H_-3]]){r(WOOD[0],a,b,8,10);r(WOOD[2],a+1,b+4,6,5);r(WOOD[3],a+1,b+4,3,5);r(WOOD[5],a+1,b+1,6,4);r(WOOD[6],a+1,b+1,5,1);r(WOOD[3],a+3,b+2,2,2)}
 /* трава й квіти під рамою */for(let i=0;i<26;i++){const top=i%3===0,a=px-10+hash(i,61)*(W_+20)|0,b=top?py-11:py+H_+6+(hash(61,i)*3|0);r(LEAFS[1],a,b,1,3);r(LEAFS[2],a+2,b-1,1,4);r(LEAFS[3],a+2,b-1);if(i%5===0){const c=POSY[i%6];r(c,a+3,b-1,3,1);r(c,a+4,b-2,1,3);r('#ffe08a',a+4,b-1)}}}
/* клітинка землі: дві борозни; засіяна темніша, бо полита */
const soilArt=(wet,v)=>make(16,16,r=>{const k=wet?0:1;r(SOIL[1+k],0,0,16,16);for(const y of[1,9]){r(SOIL[2+k],0,y,16,5);r(SOIL[3+k],0,y,16,2);r(SOIL[k],0,y+5,16,2);for(let i=0;i<5;i++){r(SOIL[Math.min(4,3+k)],hash(i,v+y)*14|0,y+(hash(v+y,i)*3|0),2,1);r(SOIL[1+k],hash(i+9,v+y)*14|0,y+2+(hash(v+y,i+9)*3|0),2,1)}}if(v%3===1){r('#8d8595',3+v,6,2,1);r('#554d5f',3+v,7,2,1)}});
/* рослина 20×26, корінь у точці (10, 21). Стадії: сходи, кущик, доросла, стигла */
const CROP={
 potato:(r,e,s)=>{const n=s===1?22:46,rx=s===1?4.5:7,ry=s===1?3.5:5.5;leafy(r,9,s===1?17:s===3?12:15,n,rx,ry,s*7+3,s===2?['#f3ecdc','#cfa9d6','#f3ecdc']:null);
  if(s===3){for(let i=0;i<9;i++)r('#c9b45a',4+hash(i,5)*11|0,8+hash(5,i)*7|0,2,1);for(const[x,y]of[[4.5,19],[15,19],[9.5,21]]){e('#8a5f3a',x,y,3.6,2.8);e('#d3a563',x-.4,y-.5,3,2.1);r('#f0d49a',x-2|0,y-2|0,2,1);r('#8a5f3a',x+1|0,y|0)}}},
 carrot:(r,e,s)=>{const h=[0,7,12,12][s];if(s===3){for(const x of[5,10,15]){r('#a8481f',x-2,18,4,4);r('#e8792c',x-2,17,4,4);r('#ffab58',x-2,17,3,1);r('#a8481f',x-1,20,2,1)}}
  for(const x of[5,10,15])for(let i=0;i<h;i++){const y=18-i,o=Math.round(Math.sin(i*.5+x)*(i/h)*2.4);r(LEAFS[i>h*.6?3:2],x+o,y);if(i>2&&i%2){r(LEAFS[1+(i%3)],x+o-2,y,2,1);r(LEAFS[i>h*.5?4:3],x+o+1,y-1,2,1)}}},
 pumpkin:(r,e,s)=>{const L=(x,y,q)=>{e(LEAFS[0],x,y+1,q,q*.7);e(LEAFS[2],x,y,q,q*.7);e(LEAFS[3],x-q*.3,y-q*.25,q*.5,q*.3);r(LEAFS[1],x|0,y|0,1,2)};
  if(s===1){L(7,17,3.6);L(13,15,3.2);r(LEAFS[1],10,18,1,3);return}L(3.5,16,3.6);L(16,13,3.8);if(s===2){L(9,11,4);r('#5f7f3f',9,16,1,5);e('#4c5f34',12,19,3.4,2.6);e('#7d9a4c',11.6,18.5,2.6,1.9);for(const[a,b]of[[6,20]]){r('#e4a63a',a-1,b-1,4,2);r('#ffd36b',a,b-2,2,3)}return}
  e('#7a3418',10.5,18,7.6,5.4);for(const[x,q,c]of[[5.5,3,'#b9561c'],[15.5,3,'#a34a1a'],[8,3.4,'#dd7424'],[13,3.4,'#cf681f'],[10.5,3,'#f0903a']])e(c,x,17.6,q,4.7);r('#ffbe6e',9,14,2,3);r('#f7a552',6,15,1,3);r('#4c5f34',10,10,2,4);r('#7d9a4c',10,10,1,3);r('#7d9a4c',12,10,2,1)}};
const SPROUT=(r,e)=>{for(const[x,y]of[[5,19],[14,18],[10,21]]){r(LEAFS[1],x,y-2,1,3);r(LEAFS[3],x-2,y-3,2,1);r(LEAFS[4],x+1,y-4,2,1);r(LEAFS[2],x+1,y-3,1,1)}};
const cropC={},cropArt=(k,s)=>cropC[k+s]||(cropC[k+s]=make(20,26,(r,e)=>s?CROP[k](r,e,s):SPROUT(r,e),s>0)),soilC={},soil=(w,v)=>soilC[w+v]||(soilC[w+v]=soilArt(w==='w',v));
const cropStage=g=>g<.22?0:g<.6?1:g<1?2:3;
/* i: номер старої грядки або 'c' для поставленої гравцем; у тієї своя рама, спільна з сусідніми */
function drawPlot(q,i,c=q.o[q.i]){const own=i==='c'||q.i==='c'||q.i===undefined,v=(q.x/T+q.y/T*3)%5|0;img(soil(c?'w':'d',v),q.x,q.y);
 if(own){const tx=q.x/T,ty=q.y/T,n=(a,b)=>{const o=builtAt(tx+a,ty+b);return o&&o.k==='bed'};if(!n(0,-1)){R(WOOD[1],q.x,q.y-2,16,4);R(WOOD[5],q.x,q.y-2,16,2);R(WOOD[6],q.x,q.y-2,16,1)}if(!n(-1,0)){R(WOOD[1],q.x-1,q.y-2,4,18);R(WOOD[4],q.x-1,q.y-2,3,18);R(WOOD[6],q.x-1,q.y-2,1,18)}if(!n(1,0)){R(WOOD[1],q.x+13,q.y-2,4,18);R(WOOD[3],q.x+14,q.y-2,3,18);R(WOOD[5],q.x+14,q.y-2,1,18)}if(!n(0,1)){R(WOOD[0],q.x-1,q.y+17,18,1);R(WOOD[2],q.x-1,q.y+12,18,5);R(WOOD[4],q.x-1,q.y+12,18,3);R(WOOD[6],q.x-1,q.y+12,18,1);R(WOOD[1],q.x+4,q.y+14,4,1)}}}
/* рослини окремо: вони вищі за клітинку, тож стають у чергу за глибиною разом із героєм */
function drawCrop(q,i){const c=q.o[q.i];if(!c)return;const s=cropStage(c.g),k=CROP[c.k]?c.k:'potato',up=s===3?Math.max(0,Math.sin(clock*4+q.x*.2))*1.5:0,sw=s?Math.sin(clock*1.7+q.x*.13+q.y*.07)*(s===3?.5:.9):0;img(cropArt(k,s),q.x-2+sw,q.y-9-up);
 if(s===3){const t=(clock*.7+q.x*.031+q.y*.017)%1;if(t<.45){const a=t<.1||t>.25?1:2;R('#fff6d0',q.x+11-a,q.y-4,a*2+1,1);R('#fff6d0',q.x+11,q.y-4-a,1,a*2+1)}}}

/* ---------- паркан: стовпи-кругляки й дві жердини ----------
   m: сусіди 1 північ, 2 схід, 4 південь, 8 захід; hp вигляд: 3 цілий … 0 уламки; v оздоба */
/* v=9: стовп у воді, без трави, з колами на воді */
function fenceArt(m,hp,v=0){return(v===9?c=>{const q=c.getContext('2d');q.fillStyle='#2f6f9e';q.fillRect(5,26,9,2);q.fillStyle='#bfe9f5';q.fillRect(4,25,3,1);q.fillRect(12,26,3,1);return c}:grassy)(make(18,28,(r,e)=>{const W=WOOD,X=1,
 post=(x,h,cut)=>{const y=26-h;r(W[1],x,y,5,h);r(W[3],x,y,4,h);r(W[4],x,y,2,h);r(W[5],x,y+1,1,h-2);r(W[2],x+3,y+3,1,h-4);if(cut){r(W[6],x,y-1,1,2);r(W[5],x+2,y-2,1,2);r(W[4],x+3,y,1,1)}else{r(W[1],x,y-1,5,2);r(W[5],x,y-2,4,2);r(W[6],x,y-2,3,1);r(W[4],x+1,y-1,2,1)}},
 rail=(a,b,y)=>{r(W[1],a,y+2,b-a,1);r(W[4],a,y,b-a,2);r(W[6],a,y,b-a,1);for(let i=a+2;i<b-2;i+=5)r(W[3],i,y+1,2,1)};
 if(!hp){post(1,4,1);r(W[1],5,24,10,2);r(W[4],5,23,9,2);r(W[5],5,23,8,1);r(W[3],8,20,7,2);r(W[5],8,20,6,1);r(W[2],13,25,3,1);return}
 const E=m&2,Wt=m&8,side=E||Wt||!(m&5);
 if(m&1){r(W[1],7,0,4,16);r(W[4],7,0,3,16);r(W[6],7,0,1,16);r(W[2],9,5,1,4)}
 if(side){const a=Wt||!E?0:8,b=E||!Wt?18:10;rail(a,b,13);rail(a,b,19)}
 if(m&4&&!side){r(W[1],7,24,4,4);r(W[4],7,24,3,4);r(W[6],7,24,1,4)}
 post(6,hp>1?17:13,hp<2);
 if(hp<3){r('#23162a',11,12,2,4);r(W[6],13,12,1,1);r(W[3],3,25,5,1)}if(hp<2){r('#23162a',2,18,3,4);r(W[4],1,17,2,1);r(W[2],10,25,5,2);r(W[5],10,25,4,1)}
 if(hp===3){if(v===1&&side){leafy(r,8,18,26,7,5,m+5,['#e58a78','#f7f1e0','#f0c46a'])}
  else if(v===2){r('#2c2430',11,11,1,2);r('#2c2430',10,13,4,1);r('#ffd889',10,14,4,4);r('#fff4cf',11,15,1,2);r('#2c2430',10,18,4,1)}
  }
 },true),28,1,17,m+v*5+3,v===3?'#c58fb8':null)}
/* сусіднім секціям дістається різна оздоба, але не кожній */
const fenceLook=(x,y)=>{const h=hash(x*3+1,y*7+2);return h<.12?1:h<.17?2:h<.3?3:0};
function gateArt(vert,open_,hp){return make(20,30,(r,e)=>{const W=WOOD,post=(x,y=6,h=22)=>{r(W[1],x,y,5,h);r(W[3],x,y,4,h);r(W[5],x,y,1,h);r(W[4],x+1,y,1,h);r(W[0],x-1,y-1,6,2);r(W[5],x-1,y-3,6,3);r(W[6],x-1,y-3,5,1)};
 if(!hp){post(1,14,14);r(W[1],7,26,11,2);r(W[4],7,25,10,2);r(W[5],9,22,7,1);r(W[3],9,23,7,1);return}
 if(vert){post(7,3,8);const g_=(x,y,w,h)=>{r(W[1],x,y,w,h);r(W[4],x,y,w-1,h-1);r(W[6],x,y,w-1,1)};if(open_)g_(11,14,8,8);else{g_(6,9,8,15);r('#4f7a68',7,10,5,13);r('#6d9a84',7,10,1,13);for(const y of[13,18])r('#35584d',8,y,4,1);r('#e4bd62',11,15,1,3)}post(7,20,8)}
 else{if(open_){r(W[1],4,9,4,18);r('#4f7a68',4,10,3,16);r('#6d9a84',4,10,1,16);r(W[0],6,13,1,2);r(W[0],6,22,1,2)}else{r(W[0],4,11,12,16);for(let i=0;i<4;i++){const y=[11,9,9,11][i];r(['#3f6659','#4f7a68','#46705f','#3a5d52'][i],4+i*3,y,2,26-y);r('#6d9a84',4+i*3,y,2,1)}r(W[1],4,15,12,2);r(W[5],4,14,12,2);r(W[1],4,23,12,1);r(W[5],4,22,12,1);for(let i=0;i<6;i++)r(W[4],4+i*2,21-i,2,1);r('#e4bd62',14,17,1,3);r('#fff0b8',14,17);for(const y of[14,22]){r('#2c2430',4,y,4,2);r('#6f6a78',4,y,3,1)}}post(0);post(15)}
 if(hp<BUILD.gate.hp){r('#23162a',9,14,1,5);if(hp<2){r('#23162a',6,12,3,2);r(W[6],7,11,2,1)}}},true)}
const benchArt=make(30,30,(r,e)=>{const W=WOOD;for(const x of[3,22]){r(W[1],x,16,5,13);r(W[3],x,16,3,12)}logs(r,5,22,20,4,W,4,31);for(const[x,y]of[[9,21],[13,21],[11,18]]){e(W[1],x,y,2.4,2.4);e(W[5],x,y,1.5,1.5)}r(W[0],1,17,28,2);logs(r,1,11,28,6,W,6,33);r(W[6],1,11,28,1);
 r('#554d5f',3,8,7,4);r('#8d8595',3,8,6,2);r('#c8c2c6',4,8,3,1);r('#554d5f',5,5,2,3);r('#8d8595',4,4,4,1);r('#8c5c42',13,12,8,2);r('#aaa3ae',19,9,3,5);r('#dfe0e0',19,9,2,1);r('#e9dcc0',23,9,5,4);r('#8d8595',24,10,3,1);
 r(W[1],25,1,2,10);r(W[4],25,1,1,10);r('#2c2430',22,2,4,1);r('#ffd889',21,3,4,4);r('#fff4cf',22,4,2,2);r('#2c2430',21,7,4,1);},true);grassy(benchArt,30,3,27,5,'#f7f1e0');
const homeChest=make(22,22,(r,e)=>{const W=WOOD;logs(r,2,11,18,9,W,5,41);for(let k=0;k<6;k++){const i=[2,1,0,0,0,0][k];r(W[k<2?5:k<4?4:3],2+i,5+k,18-2*i,1)}r(W[0],2,10,18,1);for(const x of[4,16]){r('#554d5f',x,5,3,15);r('#8d8595',x,5,2,14);r('#c8c2c6',x,6,1,6)}r('#80683f',9,9,5,6);r('#e4bd62',9,9,4,5);r('#fff0b8',9,9,3,1);r(W[0],11,11,1,2);},true);grassy(homeChest,21,2,20,8);

/* ---------- опудало над городом: лише прикраса, крізь нього можна йти; пташка злітає від героя ---------- */
const scareArt=make(30,40,(r,e)=>{const W=WOOD;r(W[1],14,20,3,19);r(W[4],14,20,1,19);r(W[1],2,17,26,3);r(W[5],2,17,25,1);
 r('#7a352f',7,16,16,13);r('#a34e3c',7,16,13,12);r('#c56c4c',7,16,3,11);for(let y=18;y<28;y+=4)r('#7a352f',7,y,16,1);for(let x=11;x<22;x+=4)r('#7a352f88',x,16,1,12);r('#a34e3c',3,16,5,4);r('#7a352f',22,16,5,4);r('#e4bd62',17,22,4,4);r('#b98f3e',17,25,4,1);
 for(let i=0;i<9;i++){r(i%2?'#e4bd62':'#c1974a',7+i*2-(i>4?0:1),28,1,2+i%3);}for(const x of[1,2,26,27])r('#e4bd62',x,18+x%2,2,3);r('#c8683c',10,14,10,3);r('#ee9a60',10,14,7,1);
 e('#c9a566',15,9.5,5.4,5);e('#e5c88c',14,8.6,4,3.6);r('#3a2530',12,8,2,2);r('#3a2530',17,8,2,2);r('#a34e3c',13,12,5,1);r('#a34e3c',12,11);r('#a34e3c',18,11);
 r('#4a3224',6,5,19,2);r('#80593f',6,4,18,2);r('#4a3224',10,0,10,5);r('#80593f',10,0,8,4);r('#a87c56',10,0,3,4);r('#c8683c',10,3,10,1);r('#f0c46a',19,0,1,4)},true),
 birdArt=[0,1,2].map(v=>make(12,10,(r,e)=>{const b='#3e4a5e',l='#64748c';if(!v){e(b,5.5,5.5,3.2,2.6);r(l,3,4,3,2);r(b,7,2,3,3);r('#e4a63a',10,3,1,1);r('#fff',8,3);r(b,1,6,3,1);r('#e4a63a',5,8,1,1)}else{e(b,6,5,2.6,1.6);r(b,8,3,2,2);r('#e4a63a',10,4);if(v===1){r(l,3,1,3,3);r(b,5,0,3,4)}else{r(l,3,6,3,2);r(b,5,6,2,3)}}},true));
let bird={t:0,gone:0};
const SCARE={x:plots[0].x+32,y:plots[0].y-8};
function drawScare(){const x=SCARE.x,y=SCARE.y,sw=Math.sin(clock*1.1)*.6;foot_(x,y+1,9,2.6);img(scareArt,x-15+sw,y-38);
 if(night())return;const d=dist(S.p.x+9,S.p.y+16,x,y),far=d>70&&!foes.length;if(bird.gone){if(clock<bird.t)bird={t:0,gone:0};const u=clock-bird.t;if(u<2.2)img(birdArt[1+((clock*12|0)%2)],x+8+u*52,y-32-u*34);else if(u>18&&far)bird={t:0,gone:0};return}
 if(d<44){bird={t:clock,gone:1};if(!paused&&!titled)tone(2100,.07,'sine',.02,2700);return}img(birdArt[0],x+6+sw,y-31-(Math.sin(clock*2.3)>.93?1:0))}

/* ---------- квіти, кущі й метелики без товстого чорного контуру ---------- */
const redraw_=(cv_,art)=>{const x=cv_.getContext('2d');cv_.width=art.width;cv_.height=art.height;x.drawImage(art,0,0)};
/* n голівок на стеблах; full: розквітла повністю */
const posyArt=(c,d,n,full)=>make(14,14,(r,e)=>{for(let i=0;i<n;i++){const x=[7,3,11][i],y=[3,6,7][i];r(LEAFS[1],x,y+2,1,11-y);r(LEAFS[2],x-2,10+(i%2),2,1);r(LEAFS[3],x+1,9+(i%2),2,1);if(!full){r(d,x,y+1,1,2);r(c,x,y,1,2);continue}r(d,x-1,y+2,3,1);r(c,x-1,y-1,3,3);r(c,x-2,y,5,1);r(c,x,y-2,1,5);r(d,x+1,y+1,1,1);r('#ffe08a',x,y)}r(LEAFS[1],3,13,9,1)});
const PETAL=[['#ec94a8','#b8607f'],['#f5dd8c','#c79a4c'],['#b9a2e8','#7f69b4'],['#f7f1e0','#bdb5a6']];
[0,2,1].forEach((c,i)=>flower[i]=posyArt(...PETAL[c],3,true));
const bushShape=fruit=>make(22,20,(r,e)=>{r(WOOD[1],10,15,2,4);e(LEAFS[0],10.5,11.5,9.5,6.6);leafy(r,10,10,150,8.6,6.4,15);for(let i=0;i<10;i++)r(LEAFS[1],3+i*1.7|0,16-(i%3),2,1);if(fruit)for(const[a,b]of[[5,9],[11,6],[15,11],[9,13],[16,7],[6,13]]){r('#7d1f3d',a,b+1,3,2);r('#d3405f',a,b,2,2);r('#ff9aae',a,b,1,1)}},true);
redraw_(bush,bushShape(true));redraw_(bushEmpty,bushShape(false));
const flyArt=[['#f0b84a','#b9713a'],['#ec94a8','#a8527a'],['#cfe6ef','#7fa3bd']].map(([c,d])=>[0,1].map(f=>make(9,8,r=>{if(f){r(d,1,1,3,3);r(d,5,1,3,3);r(c,1,1,2,2);r(c,6,1,2,2);r(d,2,4,2,2);r(d,5,4,2,2);r(c,2,4,1,1);r(c,6,4,1,1)}else{r(d,3,1,1,4);r(d,5,1,1,4);r(c,3,1,1,2);r(c,5,1,1,2)}r('#2a1a2e',4,2,1,4);r('#2a1a2e',3,0,1,1);r('#2a1a2e',5,0,1,1)})));
