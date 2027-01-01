'use strict';
/* ---------- зброя в руці, фігури й великі іконки: усе з рівних пікселів ---------- */
/* Повернута картинка збирається наново на сітці, а не крутиться на полотні: контур знімаємо, збільшуємо зі згладжуванням сходинок (×8),
   беремо піксель з кожної клітинки й обводимо знову. (ox, oy) стає центром нової картинки */
const DIRS=32,turnC=new Map();
const pixOf=im=>new Uint32Array(im.getContext('2d').getImageData(0,0,im.width,im.height).data.buffer);
const twice=(s,w,h)=>{const d=new Uint32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=s[y*w+x],a=y?s[(y-1)*w+x]:0,b=x<w-1?s[y*w+x+1]:0,c=x?s[y*w+x-1]:0,e=y<h-1?s[(y+1)*w+x]:0,i=y*2*w*2+x*2;d[i]=c===a&&c!==e&&a!==b?a:p;d[i+1]=a===b&&a!==c&&b!==e?b:p;d[i+w*2]=e===c&&e!==b&&c!==a?c:p;d[i+w*2+1]=b===e&&b!==a&&e!==c?e:p}return d};
function turned(im,ox,oy,dir){dir=(dir%DIRS+DIRS)%DIRS;let L=turnC.get(im);if(!L)turnC.set(im,L=[]);if(L[dir])return L[dir];
 if(!L.src){let s=pixOf(im),w=im.width,h=im.height;const ink=(255<<24|38<<16|22<<8|35)>>>0;s=s.map(v=>v===ink?0:v);for(let i=0;i<3;i++){s=twice(s,w,h);w*=2;h*=2}L.src=s}
 const w=im.width*8,h=im.height*8,R_=Math.ceil(Math.hypot(Math.max(ox,im.width-ox),Math.max(oy,im.height-oy)))+1,a=dir/DIRS*TAU,c=Math.cos(a),s=Math.sin(a);
 return L[dir]=make(R_*2,R_*2,(r,e,x)=>{const m=x.createImageData(R_*2,R_*2),d=new Uint32Array(m.data.buffer);for(let j=0;j<R_*2;j++)for(let i=0;i<R_*2;i++){const u=i+.5-R_,v=j+.5-R_,X=Math.floor((u*c+v*s+ox)*8),Y=Math.floor((v*c-u*s+oy)*8);if(X>=0&&Y>=0&&X<w&&Y<h)d[j*R_*2+i]=L.src[Y*w+X]}x.putImageData(m,0,0)},true)}
/* знаряддя з іконки (вістря вгору праворуч, держак унизу ліворуч) у напрямку a, держак за off пікселів від центру */
const held=(ic,cx,cy,a,off)=>{const d=Math.round((a+Math.PI/4)/TAU*DIRS),t=turned(ui[ic],1,13,d),b=d/DIRS*TAU-Math.PI/4;img(t,Math.round(cx+Math.cos(b)*off)-t.width/2,Math.round(cy+Math.sin(b)*off)-t.height/2)};
/* слід замаху: серп, що тане до хвоста */
const SWIPE_N=6,swipeC=new Map();
function swipeArt(dir,i){const k=dir*8+i;let c=swipeC.get(k);if(!c)swipeC.set(k,c=make(42,42,r=>{const u=(i+.5)/SWIPE_N,ease=1-(1-u)**3,base=dir/16*TAU,head=base-1.7+ease*3,len=Math.min(1.9,ease*3)*(1-u*.35);for(let y=0;y<42;y++)for(let x=0;x<42;x++){const X=x-20.5,Y=y-20.5,q=Math.hypot(X,Y),b=(((head-Math.atan2(Y,X))%TAU)+TAU)%TAU;if(b>len)continue;const f=1-b/len,w=5*f*(1-u*.5)+.6;if(q>18.4||q<18.4-w)continue;if(f<.3&&(x+y&1))continue;r(q>17?'#ffffff':f>.5?'#fff1c8':'#e8c98e',x,y)}}));return c}
/* коло, пляма й лінія рядками по цілих пікселях; одна заливка, тож прозорість рівна */
function pxFill(col,fn){g.fillStyle=col;g.beginPath();fn((x,y,w,h)=>g.rect(x,y,w,h));g.fill()}
const spanAt=(y,rx,ry)=>{const q=1-((y+.5)/ry)**2;return q>0?Math.round(rx*Math.sqrt(q)):0};
function pxDisc(x,y,rx,ry,col){x=Math.round(x);y=Math.round(y);const h=Math.ceil(ry);pxFill(col,p=>{for(let j=-h;j<h;j++){const w=spanAt(j,rx,ry);if(w)p(x-w,y+j,w*2,1)}})}
function pxRing(x,y,r,w,col,dash){x=Math.round(x);y=Math.round(y);r=Math.round(r);const n=r-w;pxFill(col,p=>{if(dash){const N=Math.round(TAU*r/7);for(let i=0;i<N;i++)for(let k=0;k<4;k++){const a=(i+k/7)/N*TAU;p(x+Math.floor(Math.cos(a)*r),y+Math.floor(Math.sin(a)*r),1,1)}return}
 for(let j=-r;j<r;j++){const o=spanAt(j,r,r),q=n>0&&j>=-n&&j<n?spanAt(j,n,n):0,m=j<0?j-1:j+1,k=w===1?Math.min(q,Math.max(spanAt(m,r,r),0)):q;if(k>0){p(x-o,y+j,Math.max(1,o-k),1);p(x+o-Math.max(1,o-k),y+j,Math.max(1,o-k),1)}else if(o)p(x-o,y+j,o*2,1)}})}
function pxLine(x,y,a,b,w,col){x=Math.round(x);y=Math.round(y);a=Math.round(a);b=Math.round(b);const dx=a-x,dy=b-y,L=Math.hypot(dx,dy);if(!L)return;const flat=Math.abs(dx)>=Math.abs(dy),n=Math.max(Math.abs(dx),Math.abs(dy)),t=Math.max(1,Math.round(w*L/n)),o=t>>1;pxFill(col,p=>{for(let i=0;i<=n;i++){const X=Math.round(x+dx*i/n),Y=Math.round(y+dy*i/n);flat?p(X,Y-o,1,t):p(X-o,Y,t,1)}})}
/* дерево, що падає: 14 положень, зібраних на сітці */
const FALL_N=14,fallC=new Map();
function fallArt(t,d,i){const k=d>0?i:-i;let L=fallC.get(t);if(!L){if(fallC.size>7)fallC.delete(fallC.keys().next().value);const w=make(TW,TH,(r,e,x)=>{x.drawImage(t.trunk,0,0);x.drawImage(t.crown,0,0)});fallC.set(t,L={s:pixOf(w)})}if(L[k])return L[k];const a=k/FALL_N*1.5,c=Math.cos(a),s=Math.sin(a),R_=64,B=30;
 return L[k]=make(R_*2,R_+B,(r,e,x)=>{const m=x.createImageData(R_*2,R_+B),o=new Uint32Array(m.data.buffer);for(let j=0;j<R_+B;j++)for(let q=0;q<R_*2;q++){const u=q+.5-R_,v=j+.5-R_,X=Math.floor(u*c+v*s+TX),Y=Math.floor(v*c-u*s+TY);if(X>=0&&Y>=0&&X<TW&&Y<TH)o[j*R_*2+q]=L.s[Y*TW+X]}x.putImageData(m,0,0)})}
/* переможений ворог осідає: рядки зникають, а не стискаються */
const sagC=new WeakMap();
function sagArt(im,h){let L=sagC.get(im);if(!L)sagC.set(im,L={});return L[h]||(L[h]=make(im.width,h,(r,e,x)=>{for(let y=0;y<h;y++)x.drawImage(im,0,Math.floor((y+.5)*im.height/h),im.width,1,0,y,im.width,1)}))}
/* ---------- великі іконки кнопки дії: 20×20, той самий піксель, що й у грі ---------- */
const B_=fn=>make(20,20,fn,true);
/* знаряддя по діагоналі: fn(уздовж, упоперек) → колір; уздовж 0…27 знизу ліворуч, упоперек від'ємне ближче до світла */
const tilt=fn=>r=>{for(let y=1;y<19;y++)for(let x=1;x<19;x++){const c=fn((x+19-y)/1.4142,(x-19+y)/1.4142);if(c)r(c,x,y)}};
const haft=(a,c,from,to)=>a>from&&a<to&&Math.abs(c)<1.5?c<-.3?'#c98b4e':c<.8?'#a8693f':'#74432a':null;
const steelOf=(k)=>k<.3?'#ffffff':k<.7?'#c4d0de':'#8494aa';
const actArt={
 sword:B_(tilt((a,c)=>{const w=a>21?2.3*(25.2-a)/4.2:2.3;if(a>9.4&&a<25.2&&Math.abs(c)<w)return c<-.9?'#ffffff':c<.5?'#dfe7f2':'#93a4ba';if(a>7&&a<=9.4&&Math.abs(c)<5)return c<0?'#ffe08a':'#e0a13c';if(a>3.4&&a<=7&&Math.abs(c)<1.5)return c<0?'#a8693f':'#74432a';if(a>1&&a<=3.4&&Math.abs(c)<1.6)return'#ffc24d'})),
 axe:B_(tilt((a,c)=>{if(c<-1&&c>-8.2&&Math.abs(a-18.5)<2.2-c*.42)return c<-6.6?'#ffffff':c<-3.6?'#c4d0de':'#8494aa';if(c>=1&&c<3.4&&Math.abs(a-18.5)<2)return'#74839a';return haft(a,c,1,23.5)})),
 pick:B_(tilt((a,c)=>{const m=21.6-c*c*.075,w=2.3-Math.abs(c)*.13;if(Math.abs(c)<10.5&&Math.abs(a-m)<w)return steelOf((m+w-a)/(2*w));return haft(a,c,1,22)})),
 hammer:B_(tilt((a,c)=>{if(a>15.5&&a<22.6&&Math.abs(c)<7)return Math.abs(c)>5.2?(a>19?'#ffffff':'#c4d0de'):steelOf((22.6-a)/7.1);return haft(a,c,1,24.4)})),
 rod:B_(r=>{for(let i=0;i<13;i++){r('#74432a',2+i,17-i);r('#c98b4e',2+i,16-i)}r('#74432a',2,16,2,2);r('#c4d0de',5,14,2,2);r('#ffffff',5,14);for(let y=5;y<13;y++)r('#f4efe0',15+(y>8?1:0),y);r('#f4efe0',15,3,1,2);r('#ffffff',15,13,3,1);r('#ef5d60',14,14,5,2);r('#b93a48',15,16,3,1);r('#ff9a90',14,14,2,1)}),
 hand:B_(r=>{const L='#ffd9b0',M='#f2bd90',D='#cf8f68';for(const[x,y]of[[5,4],[8,2],[11,2],[14,4]]){r(M,x,y,2,8);r(L,x,y,1,7)}r(M,5,9,11,7);r(L,5,10,3,5);r(D,7,8,1,3);r(D,10,8,1,3);r(D,13,8,1,3);r(M,2,9,2,4);r(L,2,9,1,3);r(M,3,11,3,4);r(M,6,16,9,1);r(D,14,11,2,5);r(D,7,16,8,1);r('#4a7a5c',6,17,9,1);r('#6ba57a',6,17,4,1)}),
 door:B_(r=>{r('#8a5236',4,1,12,17);r('#5e3424',14,2,2,16);r('#a8693f',5,3,9,15);r('#c98b4e',5,3,2,15);r('#c98b4e',9,3,1,15);r('#74432a',8,3,1,15);r('#74432a',11,3,1,15);r('#8494aa',5,5,6,1);r('#8494aa',5,14,6,1);r('#ffd36b',11,10,2,2);r('#fff1c8',11,10)}),
 flame:B_((r,e)=>{e('#d8432b',10,12.5,6,6);r('#d8432b',8,3,3,6);r('#d8432b',9,1,1,3);r('#d8432b',6,6,2,4);r('#d8432b',13,6,2,4);e('#f5862e',10,13,4.6,5);r('#f5862e',9,6,2,4);e('#ffc24d',10,14.5,3.2,3.6);r('#ffc24d',9,9,2,3);e('#fff1a8',10,15.5,1.8,2.2)}),
 bag:B_((r,e)=>{r('#74432a',6,3,2,4);r('#74432a',12,3,2,4);r('#a8693f',7,2,6,2);e('#8a5236',10,12.5,8,6);e('#a8693f',9.5,12,7,5);r('#c98b4e',4,7,10,3);r('#e3aa6c',5,7,7,1);r('#74432a',3,11,14,1);r('#ffd36b',9,10,3,4);r('#fff1c8',9,10,1,2);r('#74432a',10,12)}),
 bed:B_(r=>{r('#8a5236',1,4,2,14);r('#c98b4e',1,4,1,13);r('#8a5236',17,9,2,9);r('#5f84c4',3,10,14,5);r('#86a8e0',8,10,9,1);r('#46669e',3,14,14,1);r('#f5ead2',3,8,6,4);r('#ffffff',3,8,5,1);r('#d8c8a8',3,11,6,1);r('#74432a',3,15,14,2)}),
 heart:B_((r,e)=>{e('#d8434e',6.5,7,4.6,4.4);e('#d8434e',13.5,7,4.6,4.4);for(let i=0;i<9;i++)r('#d8434e',2+i,9+i,16-2*i,1);e('#ef6a68',6.5,6.5,3.4,3);e('#ef6a68',12.5,6.5,2.8,2.6);r('#ef6a68',5,9,9,2);r('#ffc4b8',4,5,3,2);r('#ffc4b8',4,7,1,1);for(let i=0;i<7;i++)r('#a82c40',16-i,10+i,2,1)}),
 sprout:B_((r,e)=>{r('#3f8f4a',9,8,2,8);r('#74c455',9,8,1,7);e('#54ab4f',5.5,6.5,4.4,3);e('#74c455',5,5.8,3.4,2);e('#74c455',14,5,4.2,3);e('#9ddc62',13.6,4.4,3,1.8);r('#3f8f4a',6,8,3,1);r('#3f8f4a',11,7,3,1);e('#7a5136',10,17,7,2.4);r('#a8734a',5,15,6,1)})};
/* дрібні іконки стану: 9×9, а не зменшені */
/* ситість: смажена ніжка; холод: сніжинка */
const mini={meal:make(13,13,(r,e)=>{r('#f5ead2',2,9,3,2);r('#d8c49a',1,8,2,2);r('#ffffff',1,8,1,1);r('#f5ead2',3,11,2,1);r('#f5ead2',4,7,2,2);e('#8c3f24',8,5,4,3.9);e('#c2623a',7.6,4.6,3.4,3.3);r('#eb8f5a',6,3,3,1);r('#eb8f5a',5,4,2,2);r('#ffd0a0',6,3,1,1);r('#8c3f24',9,6,2,1)},true),
 cold:make(13,13,r=>{const L='#8ad4ea',W='#ffffff';r(L,6,1,1,11);r(L,1,6,11,1);for(let i=-3;i<4;i++){r(L,6+i,6+i);r(L,6+i,6-i)}for(const[x,y]of[[5,2],[7,2],[5,10],[7,10],[2,5],[2,7],[10,5],[10,7]])r('#4f96c8',x,y);r(W,5,6,3,1);r(W,6,5,1,3)},true),
 flame:make(9,9,r=>{r('#ef5d30',2,3,5,4);r('#ef5d30',3,2,3,6);r('#ef5d30',4,1,1,1);r('#ffb02e',3,4,3,3);r('#fff1a8',4,5,1,2)},true)};
