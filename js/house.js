'use strict';
/* ---------- хата: зруб зовні та всередині. Усе мальоване кодом, кадри готуються один раз на етап ---------- */
const WOOD=['#3a2530','#553539','#704739','#8c5c42','#a8744d','#c49263','#deb37e'],OLDWOOD=['#352b35','#4a3c42','#5f4e4f','#76625c','#8d776a','#a38c7a','#b9a48f'],
 STONE=['#3b3444','#554d5f','#70687a','#8d8595','#aaa3ae','#c8c2c6'],LEAFS=['#24493f','#35654a','#4f8553','#79a95f','#a8c978'];
/* колоди завтовшки n: світло згори, тінь знизу, волокна й сучки */
function logs(r,x,y,w,h,P,n,seed,vert){const px=(c,a,b,l)=>vert?r(c,x+b,y+a,1,l):r(c,x+a,y+b,l,1),len=vert?h:w,wide=vert?w:h;
 for(let k=0;k*n<wide;k++)for(let j=0;j<n&&k*n+j<wide;j++){const u=j/(n-1),t=j===n-1?0:u<.16?5:u<.36?4:u<.66?3:u<.86?2:1;px(P[t],0,k*n+j,len);if(j===n-1)continue;
  for(let i=0;i<len;){const q=hash(i+seed*31,k*17+j+seed),l=2+hash(j+seed,i+k)*9|0;if(q>.72)px(P[clamp(t+(q>.86?1:-1),1,6)],i,k*n+j,Math.min(l,len-i));i+=l+2}}
 for(let k=0;k*n<wide;k++){const i=6+hash(k+seed,91)*(len-14)|0;if(n>5&&hash(k,seed+7)>.35&&k*n+5<wide){px(P[1],i,k*n+2,3);px(P[1],i,k*n+4,3);px(P[0],i+1,k*n+3,1);px(P[2],i-1,k*n+3,1);px(P[2],i+3,k*n+3,1)}}}
/* кам'яна кладка з нерівних каменів */
function stones(r,x,y,w,h,seed){r(STONE[0],x,y,w,h);for(let row=0,b=0;b<h;row++){const H_=Math.min(h-b,4+(hash(row,seed)*3|0));for(let a=row%2?-3:0;a<w;){const W_=5+(hash(a+seed,row)*6|0),l=Math.max(0,a),q=Math.min(w,a+W_-1),t=2+(hash(a,row+seed)*2.4|0);if(q>l&&H_>1){r(STONE[t],x+l,y+b,q-l,H_-1);r(STONE[t+1],x+l,y+b,q-l-(q-l>2?1:0),1);r(STONE[t-1],x+l,y+b+H_-2,q-l,1);if(hash(a,seed+row*3)>.6)r(STONE[t-1],x+l+1+(q-l)/2|0,y+b+1,1,1)}a+=W_}b+=H_}}
const leafy=(r,x,y,n,rx,ry,seed,bloom)=>{for(let i=0;i<n;i++){const a=hash(i,seed)*TAU,d=Math.sqrt(hash(seed,i)),u=Math.cos(a)*d,v=Math.sin(a)*d;r(LEAFS[clamp((1.9-u-v*1.5+hash(i,seed+3)*1.2)|0,0,4)],Math.round(x+u*rx),Math.round(y+v*ry),2,hash(i,3)>.5?2:1)}if(bloom)for(let i=0;i<bloom.length;i++){const X=Math.round(x+(hash(i,seed+9)-.5)*rx*1.8),Y=Math.round(y-ry*.3+(hash(seed+9,i)-.5)*ry*1.3);r(bloom[i],X-1,Y,3,1);r(bloom[i],X,Y-1,1,3);r('#ffe08a',X,Y)}};
const POSY=['#f7f1e0','#e58a78','#f0c46a','#c58fb8','#f7f1e0','#e58a78'];

/* ---------- зовні ---------- */
const HX=-12,HY=-26,ROOFS=[['#382d3a','#4b3e48','#615159','#786770','#918088'],['#382d3a','#4b3e48','#615159','#786770','#918088'],['#3f3038','#574249','#6f5654','#8a6e63','#a48877'],['#4a2c34','#6a3f3b','#8a5544','#a86e50','#c48d63'],['#54233a','#7d2e3b','#a5423f','#c65f49','#e38c62']];
function houseArt(lv){return make(132,126,(r,e)=>{const P=lv>1?WOOD:OLDWOOD,R_=ROOFS[lv],cx=66;
 /* димар за дахом */stones(r,90,6,15,40,5);r(STONE[4],88,3,19,4);r(STONE[5],88,3,17,1);r(STONE[1],88,6,19,1);r(STONE[0],92,2,11,2);
 /* стіни */logs(r,18,68,96,46,P,7,lv+2);
 /* зруби на кутах */for(const x of[13,111])for(let k=0;k<7;k++){const y=68+k*7;if(y>110)continue;r(P[1],x,y,8,6);r(P[4],x+1,y,6,5);r(P[5],x+1,y,5,1);r(P[2],x+2,y+2,4,2);r(P[3],x+3,y+2,2,1);r(P[1],x+1,y+5,6,1)}
 /* підмурок */stones(r,14,113,104,10,9);if(!lv)for(const[x,w]of[[22,8],[44,6],[84,10],[104,7]]){r('#4c3d3c',x,113,w,10);leafy(r,x+4,119,9,5,3,x)}
 /* дах: ряди ґонту, кожна плитка свого тону, край нерівний */
 const rows=11,hw=t=>38+25*t+3*t*t;for(let k=0;k<rows;k++){const y=12+k*5.6|0,w=hw((k+.5)/rows)|0;for(let x=-w+(k%2?-3:0);x<w;){const W_=5+(hash(x+99,k)*3|0),a=Math.max(-w,x),b=Math.min(w,x+W_),q=hash(x+7,k*5+lv),t=clamp(Math.round(2.35-(x/w)*.8-k*.03+(q-.5)*1.7),1,4),d=hash(k,x+50)>.75?1:0;if(b>a){r(R_[t],cx+a,y,b-a,7+d);r(R_[Math.min(4,t+1)],cx+a,y,b-a-1,1);r(R_[t-1],cx+a,y+5,b-a,1+d);r(R_[0],cx+b-1,y+1,1,5+d)}x+=W_}}
 /* гребінь і стріха */for(let x=26;x<106;x+=8){r(R_[1],x,9,8,5);r(R_[4],x,9,7,1);r(R_[3],x,10,7,2);r(R_[0],x+7,9,1,5)}
 r(P[0],0,75,132,1);for(let x=2;x<130;x+=6){r(P[2],x,74,4,3);r(P[4],x,74,3,1)}
 for(let i=0;i<5;i++)for(let x=18;x<114;x++)if(i<2||(x+i)%2)r(P[i<3?0:1],x,77+i,1,1);
 /* мох; у відбудованої хати лише трохи */for(let i=0;i<(lv>3?7:lv>2?12:22);i++){const k=2+hash(i,41)*8|0,w=hw(k/rows)-6,x=cx+(hash(41,i)*2-1)*w|0,y=14+k*5.6|0;r(LEAFS[1],x,y+1,5,2);r(LEAFS[2],x,y,4,1);r(LEAFS[3],x+1,y,2,1)}
 /* діри в старому даху */if(lv<3)for(const[x,y,w,h]of[[36,30,16,9],[82,52,14,8],[56,60,9,5]]){r('#1c1522',x,y,w,h);r('#1c1522',x+3,y-2,w-7,h+4);r(P[3],x+4,y-1,2,h+2);r(P[2],x+w-5,y,2,h);r(R_[4],x+1,y+h,w-3,1)}
 /* мансарда */if(lv>3){for(let k=0;k<13;k++){const w=4+k*1.35|0;r(P[k%4===3?1:k%4===0?4:3],cx-w,33+k,w*2,1)}r(P[3],cx-17,46,34,14);for(let y=46;y<60;y+=5){r(P[4],cx-17,y,34,1);r(P[1],cx-17,y+4,34,1)}
  for(let k=0;k<11;k++){const w=2+k*2;for(const s of[-1,1]){const x=cx+(s<0?-w-1:w-1);r(R_[1],x,28+k*2,3,5);r(R_[s<0?4:3],x,28+k*2,3,2)}}r(R_[4],cx-2,26,4,3);r(R_[2],cx-2,29,4,1);
  r(P[0],cx-9,42,18,15);r(P[5],cx-8,43,16,13);r(P[1],cx-7,44,14,11);r('#5f91a3',cx-6,45,12,9);r('#8dbdc4',cx-6,45,12,4);r('#d5ece4',cx-5,46,3,2);r(P[4],cx-1,45,2,9);r(P[4],cx-6,49,12,1);r(P[4],cx-10,56,20,2);r(P[1],cx-10,58,20,1)}
 /* двері з козирком */const dx=cx-10;r(P[0],dx-2,84,24,31);r(P[lv>1?5:3],dx-1,85,22,29);r(P[0],dx+1,87,18,27);for(let i=0;i<4;i++){const c=lv>3?['#3f6659','#4f7a68','#46705f','#3a5d52'][i]:P[2+i%2];r(c,dx+2+i*4,88,4,26);r(P[0],dx+5+i*4,88,1,26)}if(lv>3)r('#6d9a84',dx+2,88,15,1);
 for(const y of[92,107]){r('#2c2430',dx+2,y,11,2);r('#6f6a78',dx+2,y,9,1)}r('#e4bd62',dx+15,101,2,3);r('#fff0b8',dx+15,101);r(P[0],dx+6,94,7,7);r('#8dbdc4',dx+7,95,5,5);r('#d5ece4',dx+7,95,2,2);
 if(lv>2){for(const s of[-1,1]){const x=cx+s*16-(s<0?1:2);r(P[1],x,82,3,33);r(P[4],x,82,1,33)}for(let k=0;k<6;k++){const w=8+k*2.4|0;for(let x=-w;x<w;x+=5){const t=clamp(3-(x/w>.2)-(hash(x,k)>.6),1,4);r(R_[t],cx+x,74+k*2,Math.min(5,w-x),3);r(R_[Math.min(4,t+1)],cx+x,74+k*2,Math.min(4,w-x),1)}}r(R_[0],cx-21,86,42,1);r(P[0],cx-19,87,38,1)}
 stones(r,cx-15,115,30,5,3);r(STONE[5],cx-15,115,29,1);stones(r,cx-18,120,36,5,4);r(STONE[5],cx-18,120,35,1);
 /* вікна */for(const x of[25,89]){r(P[0],x-1,84,20,18);r(P[lv>1?5:3],x,85,18,16);r(P[0],x+2,87,14,12);r('#5f91a3',x+3,88,12,10);r('#8dbdc4',x+3,88,12,4);r('#d5ece4',x+4,89,3,2);r('#d5ece4',x+5,91,1,1);if(lv>1){r('#e9dcc0',x+3,88,3,6);r('#e9dcc0',x+12,88,3,6);r('#c9b795',x+5,88,1,6);r('#c9b795',x+12,88,1,6)}r(P[4],x+8,87,2,12);r(P[4],x+3,92,12,1);
  if(lv>3)for(const s of[x-7,x+19]){r('#2c4a42',s,85,6,16);r('#4f7a68',s,85,5,15);r('#6d9a84',s,85,5,1);for(let y=88;y<99;y+=3)r('#35584d',s+1,y,3,1)}
  if(lv<2){r(P[4],x-2,89,22,3);r(P[1],x-2,92,22,1);r(P[5],x+2,95,17,3);r(P[1],x+2,98,17,1)}
  else{r(P[1],x-2,101,22,5);r(P[4],x-2,101,22,2);leafy(r,x+9,100,34,10,2.6,x,lv>2?POSY:POSY.slice(0,2))}}
 /* дрова під стіною, діжка, плющ, ліхтар, квіти */
 if(lv>0){for(const[x,y]of[[38,116],[43,116],[48,116],[40,111],[45,111]]){e(WOOD[1],x,y,3,3);e(WOOD[5],x,y,2,2);r(WOOD[3],x-1,y-1,1,1)}}
 if(lv>2){r(WOOD[1],103,103,14,18);r(WOOD[3],102,105,15,13);for(const x of[105,109,113])r(WOOD[1],x,103,1,18);r(WOOD[4],103,104,3,15);r('#554d5f',102,107,15,2);r('#554d5f',102,115,15,2);r('#5f91a3',104,102,11,3);r('#a9d3d0',105,102,5,1)}
 if(lv>3){for(let i=0;i<30;i++)leafy(r,20-hash(i,8)*7+Math.sin(i*.5)*3,121-i*1.55,5,3.4,2.4,i+60);leafy(r,18,74,26,9,4,77,['#f7f1e0','#c58fb8']);
  leafy(r,30,121,30,12,3,31,POSY);leafy(r,92,121,24,9,3,33,POSY.slice(1))}
 if(lv>2){r('#2c2430',48,88,1,3);r('#2c2430',46,90,5,2);r('#ffd889',46,92,5,5);r('#fff4cf',47,93,2,2);r('#2c2430',46,97,5,1)}},true)}
const houseC=[],houseImg=lv=>houseC[lv]||(houseC[lv]=houseArt(lv));
function drawHouse(){const x=house.x,y=house.y,dk=duskK(),lv=S.home;foot_(x+56,y+94,64,8);ghost(hides(x-4,y-20,116,108,y+94),.45,()=>{img(houseImg(lv),x+HX,y+HY);
  if(dk&&lv>1){const a=g.globalAlpha;g.globalAlpha=a*dk;const lit=(X,Y,w,h)=>{R('#f2a54a',X,Y,w,h);R('#ffd889',X+1,Y+1,w-2,h-3)};for(const X of[28,92])for(const o of[0,7])lit(x+HX+X+o,y+HY+88,5,4),lit(x+HX+X+o,y+HY+93,5,5);if(lv>3)for(const o of[60,67])lit(x+HX+o,y+HY+45,5,4),lit(x+HX+o,y+HY+50,5,4);lit(x+HX+63,y+HY+95,5,5);g.globalAlpha=a}});
 if(lv>=3)for(let i=0;i<4;i++){const k=(clock*.22+i/4)%1,f=FX.puff[Math.min(6,1+k*6|0)];g.globalAlpha=.5*(1-k);img(f,x+76+Math.sin(k*5+i)*3+k*14,y-36-k*36)}g.globalAlpha=1}
/* світло хати вночі: [x, y, радіус, сила] від кута хати */
const houseLights=()=>S.home<2?[]:[[23,68,42,.85],[85,68,42,.85],...(S.home>2?[[37,69,34,.9]]:[]),...(S.home>3?[[54,26,26,.7]]:[])];

/* ---------- усередині ---------- */
const ROOM_W=224,ROOM_H=172;
const SPOTS={door:{x:112,y:161,label:'Вийти'},bed:{x:56,y:88,label:'Спати'},stove:{x:182,y:88,label:'Готувати'},bench:{x:92,y:84,label:'Майстерня'},chest:{x:50,y:144,label:'Скриня'},marta:{x:140,y:86,label:'Поговорити'}},
 ROOM_IN={x:103,y:138},MARTA_IN={x:131,y:64};
function houseSolid(fx,fy){if(fx<13||fx>211||fy<62||fy>167)return true;return[[12,54,38,54],[66,50,52,22],[156,50,54,26],[12,134,32,18],[168,120,38,18],[200,152,12,12]].some(([a,b,w,h])=>fx>a-4&&fx<a+w+4&&fy>b&&fy<b+h+3)}
const FLOOR=['#3f2831','#5a3a35','#6d483b','#7f5643','#93674c','#a87c59'];
/* краєвид у вікні: день і ніч */
const viewArt=n=>make(30,24,(r,e)=>{const s=n?['#141a3c','#1c2654','#2b3a6c']:['#7fb3c4','#a4cfd2','#d9e6cf'];r(s[0],0,0,30,8);r(s[1],0,7,30,6);r(s[2],0,12,30,5);for(let x=0;x<30;x+=2){r(s[1],x,6,1,1);r(s[2],x+1,11,1,1)}
 if(n){e('#f3efd8',22,5,3,3);e(s[0],20.6,4.2,2.4,2.4);for(const[x,y]of[[4,3],[10,6],[15,2],[7,10],[26,11]])r('#f3efd8',x,y)}else{e('#f7f1e0',8,5,4,1.6);e('#f7f1e0',11,4,3,1.6)}
 const h=n?['#1f3350','#1a2b42','#14222f']:['#7ea089','#5c8a63','#47724f'];for(let x=0;x<30;x++){r(h[0],x,15+Math.round(Math.sin(x*.33)*1.6),1,9);r(h[1],x,18+Math.round(Math.sin(x*.24+2)*1.5),1,6)}for(const[x,y]of[[4,17],[9,18],[25,16]])for(let i=0;i<5;i++)r(h[2],x-(i>>1),y-5+i,1+(i>>1)*2,1);r(h[2],0,22,30,2)});
const VIEW=[viewArt(0),viewArt(1)];
function roomArt(lv){return make(ROOM_W,ROOM_H,(r,e,x)=>{const P=lv>1?WOOD:OLDWOOD,dim=(a,b,w,h,A)=>{x.fillStyle='rgba(28,14,34,'+A+')';x.fillRect(a,b,w,h)};
 /* підлога: широкі дошки, кожна свого тону */
 for(let y=54,k=0;y<ROOM_H-6;y+=10,k++)for(let a=8-(k*37)%50;a<216;a+=50){const t=2+(hash(a+3,k*7)*2.6|0),l=Math.max(8,a),q=Math.min(216,a+50),w=q-l;if(w<1)continue;r(FLOOR[t],l,y,w,10);r(FLOOR[Math.min(5,t+1)],l,y,w,1);r(FLOOR[0],l,y+9,w,1);if(l===a)r(FLOOR[0],l,y,1,9);
  for(let i=0;i<9;i++){const X=l+hash(i+a,k)*w|0,Y=y+2+(hash(k,i+a)*6|0),L=Math.min(q-X,4+hash(i,a+k)*14|0);r(FLOOR[hash(i+k,a)>.5?Math.min(5,t+1):t-1],X,Y,L,1)}
  if(w>12){r(FLOOR[0],l+3,y+2);r(FLOOR[0],l+3,y+6);r(FLOOR[0],q-4,y+2);r(FLOOR[0],q-4,y+6)}if(hash(a,k+5)>.7){e(FLOOR[1],l+w*.6,y+4.5,2,1.5);r(FLOOR[0],l+w*.6|0,y+4,1,1)}}
 /* стіни-зруб */logs(r,8,8,208,46,P,8,lv+5);dim(8,8,208,5,.35);
 r(P[0],8,52,208,3);r(P[4],8,50,208,2);r(P[5],8,50,208,1);
 for(let i=0;i<9;i++)for(let a=8;a<216;a++)if((a+i)%2||i<4)dim(a,55+i,1,1,.3-i*.03);
 for(let i=0;i<8;i++)for(let b=55;b<166;b++)if((b+i)%2||i<3){dim(8+i,b,1,1,.3-i*.035);dim(215-i,b,1,1,.3-i*.035)}
 /* балки й бічні стіни */
 for(const X of[56,121,150]){r(P[1],X,8,6,44);r(P[3],X+1,8,4,44);r(P[5],X+1,8,1,44);r(P[2],X+3,14,1,20)}
 logs(r,0,0,8,ROOM_H,P,8,3,true);logs(r,216,0,8,ROOM_H,P,8,4,true);logs(r,0,0,ROOM_W,8,P,8,6);
 for(const[X,Y]of[[0,0],[214,0],[0,162],[214,162]]){r(P[1],X,Y,10,10);r(P[4],X+1,Y+1,8,8);r(P[5],X+1,Y+1,7,1);r(P[2],X+3,Y+3,4,4);r(P[3],X+4,Y+4,2,2)}
 /* вікно */r(P[0],73,11,38,32);r(P[5],74,12,36,30);r(P[3],74,40,36,2);r(P[1],76,14,32,26);
 if(lv<2){r(P[4],72,20,40,4);r(P[1],72,24,40,1);r(P[5],75,31,38,4);r(P[1],75,35,38,1)}
 /* домашні речі з'являються з етапами */
 if(!lv){for(const[a,b,w,h]of[[64,112,18,5],[142,100,4,12],[90,136,14,4]]){r('#1c1522',a,b,w,h);r(FLOOR[5],a+1,b+h,w-2,1);r(FLOOR[1],a-1,b,1,h)}}
 if(lv<2){r('#1c1522',128,12,18,9);r('#1c1522',131,10,10,13);r(P[3],134,11,2,11);for(const[a,s]of[[9,1],[214,-1]])for(let i=0;i<10;i++){r('#b9b2bd66',a+s*i,9+(10-i),1,1);if(i%3===0)r('#b9b2bd55',a+s*(i>>1),9,1,10-i)}}
 else{/* полиця з банками */r(P[1],124,34,25,3);r(P[5],124,33,25,1);r(P[0],127,37,2,3);r(P[0],144,37,2,3);for(const[a,c,d,h]of[[126,'#b5563f','#e08a5e',8],[132,'#6b7f4c','#a3b36c',7],[138,'#c1974a','#ecc877',9],[144,'#7a5a80','#ab87ab',6]]){r('#3a2530',a-1,33-h,5,h);r(c,a,34-h,3,h-1);r(d,a,34-h,1,h-2);r('#d5d0ba',a,32-h,3,1)}
  r(P[1],124,20,25,2);r(P[5],124,19,25,1);r('#8c4a3a',126,12,3,7);r('#d08a58',126,12,1,7);r('#4f7a68',129,13,3,6);r('#c1a774',132,11,2,8);r('#66739a',134,13,3,6);e('#aaa3ae',143,16,3,3);r('#554d5f',142,14,2,3)}
 if(lv>1){/* штори */for(const[a,s]of[[68,1],[108,-1]]){r('#7a352f',a,11,9,31);r('#a34e3c',a+1,11,6,30);r('#c56c4c',a+(s>0?1:5),11,2,29);r('#8a3f35',a+4,13,1,27);r('#e4bd62',a,29,9,2)}r(P[1],65,9,54,2);r(P[5],65,9,53,1);r('#e4bd62',64,8,2,4);r('#e4bd62',118,8,2,4)}
 /* картина з паростком, гачки з речами */
 if(lv>1){r(P[0],21,14,22,18);r('#c1a774',22,15,20,16);r('#80683f',22,30,20,1);r('#e9dcc0',24,17,16,12);r('#c9b795',24,26,16,3);r('#4f8553',31,20,2,7);e('#79a95f',29,20,2.4,1.4);e('#a8c978',35,19,2.4,1.4)}
 /* в'язки трав під стелею */if(lv>2)for(const[a,c,l]of[[45,'#c58fb8',8],[52,'#e4bd62',7],[205,'#e58a78',8]]){r('#c1a774',a,8,1,4);r('#c1a774',a-1,11,3,1);for(let i=0;i<l;i++){r(LEAFS[1+i%3],a-1-(i>>2),12+i,1,2);r(LEAFS[2],a,12+i,1,1);r(LEAFS[1+(i+1)%3],a+1+(i>>2),12+i,1,2)}for(let i=0;i<4;i++)r(c,a-2+i*1.5|0,12+l+(i%2),2,2)}
 /* килим: плетений, з бахромою */
 if(lv>0){const cs=lv>2?['#5a2f35','#a34e3c','#d5c49a','#4f7263','#d5c49a','#a34e3c','#d9a45c']:['#443640','#6f5a58','#94806f','#6f5a58','#94806f','#6f5a58','#94806f'],R0=[44,42,36,31,21,16,8];for(let i=-42;i<=42;i+=3)for(const s of[-1,1]){const v=Math.sqrt(Math.max(0,1-(i/44)**2))*24;r(cs[2],112+i,Math.round(118+s*(v+(s>0?1:0))),1,2)}
  R0.forEach((q,i)=>e(cs[i],112,118-(i?1:0),q,q*.54));for(let j=94;j<142;j++)for(let i=68;i<157;i++){const u=(i-112)/44,v=(j-117)/24;if(u*u+v*v<.9&&(i*2+j*3)%7===0)dim(i,j,1,1,.14);if(u*u+v*v<.9&&(i+j*2)%9===0){x.fillStyle='rgba(255,236,190,.12)';x.fillRect(i,j,1,1)}}
  if(lv>2)for(let k=0;k<16;k++){const a=k/16*TAU;r('#e9dcc0',Math.round(112+Math.cos(a)*26),Math.round(117+Math.sin(a)*14),2,1)}}
 /* поріг і килимок */r(FLOOR[1],98,150,28,14);r('#6b7f4c',99,151,26,12);r('#93a56b',99,151,26,1);for(let a=101;a<124;a+=4)r('#4c5945',a,153,2,8)
 })}
const roomC=[],roomImg=lv=>roomC[lv]||(roomC[lv]=roomArt(lv));
const prop=(x,y,w,h,base,fn,out=true)=>({x,y,base,w,img:make(w,h,fn,out)});
let propC={};
function props(lv){if(propC[lv])return propC[lv];const W=WOOD,O=[];
 /* ліжко з клаптиковою ковдрою */
 O.push(prop(9,48,46,66,112,(r,e)=>{logs(r,2,2,42,17,W,6,2);r(W[5],2,2,42,1);for(const x of[1,41]){r(W[1],x,1,4,62);r(W[4],x+1,1,2,61);e(W[5],x+2,2,2,2)}r(W[1],5,17,36,44);
  r('#b9a98c',5,17,36,14);r('#e9dcc0',5,17,36,12);for(const x of[7,24]){r('#c9b795',x,18,15,9);r('#f7f1e0',x,18,14,7);r('#fffaf0',x+1,18,9,2)}
  const Q=lv>1?['#a34e3c','#4f7263','#c99a56','#66739a','#d5c49a']:['#6f5a58','#5f6358','#857262','#5d5f6e','#94806f'];for(let j=0;j<5;j++)for(let i=0;i<6;i++){const c=Q[(i*2+j*3+(i*j)%2)%5];r(c,5+i*6,30+j*6,6,6);r('#ffffff2e',5+i*6,30+j*6,6,1);r('#1c0e2233',5+i*6,35+j*6,6,1);r('#1c0e2233',10+i*6,30+j*6,1,6);if((i+j)%2)r('#ffffff40',7+i*6,32+j*6,2,2)}
  r('#e9dcc0',5,28,36,3);r('#c9b795',5,31,36,1);for(let j=32;j<60;j+=2)r('#1c0e2255',39+(j%4?1:0),j,2,1);
  logs(r,3,58,40,6,W,6,8);r(W[5],3,58,40,1)}));
 /* верстак: лещата, молоток, пилка, свічка */
 O.push(prop(62,36,60,38,72,(r,e)=>{for(const x of[6,49]){r(W[1],x,18,6,19);r(W[3],x+1,18,3,19)}logs(r,10,27,40,5,W,5,4);r('#4c5945',14,22,11,6);r('#707e64',14,22,10,5);r(W[2],28,20,16,8);r(W[4],28,20,16,2);r('#e4bd62',35,24,2,1);
  r(W[1],2,17,56,4);logs(r,2,10,56,8,W,8,12);r(W[6],2,10,56,1);
  r('#554d5f',5,6,9,5);r('#8d8595',5,6,8,2);r('#c8c2c6',6,6,3,1);r('#554d5f',8,3,2,3);
  r('#8c5c42',20,10,11,2);r('#aaa3ae',29,7,4,6);r('#dfe0e0',29,7,3,1);
  r('#e9dcc0',36,9,11,6);r('#c9b795',36,14,11,1);r('#8d8595',38,11,6,1);r('#8d8595',38,13,4,1);
  r('#554d5f',51,11,7,2);r('#e9dcc0',53,5,3,6);r('#c9b795',55,5,1,6)}));
 /* камін: камінь до стелі, полиця, казан, дрова */
 O.push(prop(152,4,62,76,78,(r,e)=>{stones(r,12,1,38,28,14);stones(r,4,28,54,46,21);r(STONE[0],16,38,30,34);e(STONE[0],31,40,15,8);r('#1a1018',18,40,26,31);e('#1a1018',31,41,13,7);
  for(let k=0;k<7;k++){const a=Math.PI*(1+k/6),X=31+Math.cos(a)*16.5,Y=42+Math.sin(a)*10;r(STONE[3+k%2],Math.round(X)-2,Math.round(Y)-2,5,5);r(STONE[5],Math.round(X)-2,Math.round(Y)-2,4,1);r(STONE[1],Math.round(X)-2,Math.round(Y)+2,5,1)}
  r(W[0],1,29,60,2);logs(r,1,23,60,6,W,6,16);r(W[6],1,23,60,1);
  r(STONE[1],8,71,46,5);r(STONE[4],8,70,46,3);r(STONE[5],8,70,45,1);
  /* на полиці */if(lv>1){r('#4f7263',6,16,5,7);r('#79a28c',6,16,1,6);r('#c1a774',7,14,3,2);r('#e9dcc0',46,17,3,6);r('#e4bd62',52,14,6,9);r('#7a5237',53,15,4,7);r('#e9dcc0',54,16,2,3)}
  if(lv>2){leafy(r,9,12,12,4,3,5,['#e58a78','#f0c46a'])}
  /* казан */r('#2c2430',30,40,1,8);r('#2c2430',25,47,12,1);e('#2c2430',31,52,6.5,4.6);e('#554d5f',29,51,3,2);r('#70687a',25,48,12,1);
  /* дрова */for(const[x,y]of[[6,68],[11,68],[8,63]]){e(W[1],x,y,3,3);e(W[5],x,y,2,2);r(W[3],x-1,y,1,1)}
  r(W[2],53,60,2,14);r(W[4],53,60,1,14);r('#c1a774',51,69,6,6);r('#80683f',52,72,4,3)}));
 /* скриня */
 O.push(prop(8,120,42,36,152,(r,e)=>{logs(r,3,15,36,18,W,6,7);r(W[1],3,32,36,2);for(let k=0;k<8;k++){const i=[4,2,1,0,0,0,0,0][k];r(W[k<2?5:k<4?4:3],3+i,6+k,36-2*i,1)}r(W[1],3,14,36,1);
  for(const x of[7,31]){r('#554d5f',x,6,4,28);r('#8d8595',x,6,3,27);r('#c8c2c6',x,7,1,12);for(const y of[10,18,28])r('#3b3444',x+1,y)}r('#554d5f',3,31,36,2);r('#8d8595',3,31,35,1);r('#80683f',17,12,8,9);r('#e4bd62',17,12,7,8);r('#fff0b8',18,13,3,1);r('#3a2530',20,16,2,3)}));
 /* стіл і табурети */
 O.push(prop(162,98,50,44,138,(r,e)=>{for(const[x,y]of[[2,24],[39,24]]){r(W[1],x+1,y+8,2,10);r(W[1],x+6,y+8,2,10);e(W[1],x+4.5,y+7,4.5,3);e(W[5],x+4.5,y+5.5,4.3,2.6);e(W[4],x+5,y+6,3,1.5)}
  for(const x of[11,35]){r(W[1],x,24,4,18);r(W[3],x+1,24,2,17)}e(W[0],25,19,20,10);e(W[3],25,17,20,9.6);e(W[5],25,15.5,19.5,9);e(W[4],26,16.5,18,7.6);for(let i=0;i<14;i++)r(W[hash(i,3)>.5?5:3],10+hash(i,4)*26|0,10+hash(4,i)*12|0,3+hash(i,6)*6|0,1);
  if(lv>2){r('#e9dcc0',9,14,32,4);r('#c56c4c',9,14,32,1);r('#c56c4c',9,17,32,1)}
  if(lv>0){e('#8d8595',15,18,5,2.6);e('#e9dcc0',15,17,5,2.6);e('#c9b795',15,17,3,1.4);e('#7a4a2c',31,20,6,2.4);e('#c98a4a',31,18.5,5.5,2.8);r('#eebd78',28,17,2,1);r('#eebd78',31,17,2,1)}
  if(lv>2){r('#4f7263',23,8,6,6);r('#79a28c',23,8,2,5);leafy(r,26,5,16,5,3,8,POSY)}else{r('#e9dcc0',25,8,3,6)}}));
 /* діжка з кущиком */
 O.push(prop(194,132,24,34,162,(r,e)=>{r(W[1],5,18,15,14);r(W[3],4,20,16,10);r(W[5],5,19,3,12);for(const x of[9,13,17])r(W[1],x,18,1,14);r('#554d5f',4,21,16,1);r('#554d5f',4,28,16,1);if(lv>1){leafy(r,12,11,lv>2?80:46,9,8,12,lv>3?POSY:null)}else{r(OLDWOOD[2],11,8,2,11);r(OLDWOOD[3],8,10,4,1);r(OLDWOOD[3],13,7,4,1)}}));
 /* кошик із клубками біля Марти */if(lv>=GUEST)O.push(prop(118,58,18,16,72,(r,e)=>{e('#a34e3c',6,6,3.4,3);e('#66739a',11,6,3.4,3);e('#e4bd62',8,4,3,2.6);r('#d08a58',5,5,2,1);r('#8f9dbf',10,5,2,1);r('#80683f',2,8,14,7);r('#c1a774',2,8,13,2);for(let i=0;i<14;i++)r(i%2?'#c1a774':'#a08655',2+i,10+(i%2),1,4)}));
 return propC[lv]=O}
/* навколо хати видно справжній двір, пригашений, ніби дах зняли */
let roomBg=null;
function drawSurround(cw,ch){castOn=false;const cx=Math.round(house.x+54-cw/2),cy=Math.round(house.y+66-ch/2),dk=duskK();g.save();g.translate(-cx,-cy);drawGround(cx,cy,cw,ch);drawWater(cx,cy,cw,ch);drawBloom(cx,cy,cw,ch);
 const{nodes}=inArea(cx-40,cy-20,cx+cw+40,cy+ch+50);nodes.filter(n=>n.x>cx-40&&n.x<cx+cw+40&&n.y>cy-20&&n.y<cy+ch+50).sort((a,b)=>a.y-b.y).forEach(drawNode);g.restore();
 R('rgba(24,16,40,'+(.42+.3*dk)+')',0,0,cw,ch);
 if(!roomBg||roomBg.width!==cw||roomBg.height!==ch)roomBg=make(cw,ch,(r,e,x)=>{const X=(cw-ROOM_W)/2|0,Y=(ch-ROOM_H)/2|0;for(let i=14;i>0;i-=2){x.fillStyle='rgba(16,9,24,.11)';x.fillRect(X-i,Y-i+3,ROOM_W+i*2,ROOM_H+i*2)}
  const q=x.createRadialGradient(cw/2,ch/2,ROOM_H*.6,cw/2,ch/2,cw*.6);q.addColorStop(0,'rgba(18,11,26,0)');q.addColorStop(1,'rgba(18,11,26,.72)');x.fillStyle=q;x.fillRect(0,0,cw,ch)});g.drawImage(roomBg,0,0)}
/* промінь із вікна: дві сходинки яскравості з точковим краєм, а не гладкий градієнт */
const shaftArt=c=>make(80,86,(r,e,x)=>{for(let y=0;y<84;y++){const u=y/84,a=2+u*18,b=34+u*36;for(let i=a|0;i<b;i++){const d=Math.min(i-a,b-i),o=d<3?(i+y)%2:1;if(!o||u>.8&&(i+y)%2)continue;x.fillStyle=c+(d<7||u>.6?.07:.12)+')';x.fillRect(i,y,1,1)}}});
const SHAFT=[shaftArt('rgba(255,226,160,'),shaftArt('rgba(130,160,255,')];
function drawRoom(cw,ch,jx,jy){const lv=S.home;drawSurround(cw,ch);const ox=Math.round((cw-ROOM_W)/2)+jx,oy=Math.round((ch-ROOM_H)/2)+jy,dk=duskK(),fl=Math.sin(clock*11)*1.5+Math.sin(clock*7);g.translate(ox,oy);img(roomImg(lv),0,0);
 if(lv>1){img(VIEW[0],77,15);if(dk){g.globalAlpha=dk;img(VIEW[1],77,15);g.globalAlpha=1}R(WOOD[4],91,15,2,24);R(WOOD[4],77,26,30,1);R(WOOD[1],77,27,30,1)}
 if(lv<3){const k=clock%1.4;R('#6fb0c4',137,14+Math.min(1,k)*88,2,4);R('#554d5f',131,104,14,7);R('#8d8595',131,104,14,2);R('#5f91a3',133,104,10,1)}
 const list=props(lv).map((p,i)=>[p.base,()=>{shadow(p.x+p.w/2+1,p.base,p.w/2,4);img(p.img,p.x,p.y);
  if(i===2){g.save();g.beginPath();g.rect(170,44,26,31);g.clip();glow(183,68,20+fl,'rgba(255,120,40,.55)');R('#5a3224',174,71,18,3);R('#8c5c42',176,70,14,2);img(FIRE[1][(clock*11|0)%8],170,43);R('#2c2430',182,44,1,8);R('#2c2430',177,51,12,1);R('#3b3444',177,52,12,6);R('#3b3444',178,58,10,2);R('#70687a',178,52,3,3);g.restore();if(Math.random()<.02&&!paused)parts.push({x:176+Math.random()*14,y:62,vx:(Math.random()-.5)*6,vy:-14,c:'#ffb43c',t:.8,s:1})}
  if(i===1)R('#ffdd70',116,38-(Math.floor(clock*8)%2),1,3)}]);
 if(lv>=GUEST)list.push([MARTA_IN.y+20,()=>{drawActor(marta,MARTA_IN.x,MARTA_IN.y,0,1,0);drawBubble(MARTA_IN.x,MARTA_IN.y)}]);
 list.push([S.p.y+20,drawHero]);list.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 g.globalCompositeOperation='lighter';
 if(lv>1){if(dk<1){g.globalAlpha=1-dk;img(SHAFT[0],75,46);for(let i=0;i<12;i++){const y=54+(clock*4+i*13)%72;R('rgba(255,240,200,.5)',84+(y-50)*.35+Math.sin(clock+i)*9+hash(i,2)*22,y,1,1)}}if(dk){g.globalAlpha=dk;img(SHAFT[1],75,46)}g.globalAlpha=1}
 glow(183,74,58+fl*2,'rgba(255,130,50,'+(.13+.05*dk)+')');g.globalCompositeOperation='source-over';
 if(dk){if(shade.width!==ROOM_W){shade.width=ROOM_W;shade.height=ROOM_H}const x=shade.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,ROOM_W,ROOM_H);x.fillStyle='rgba(18,11,44,'+(.66*dk)+')';x.fillRect(0,0,ROOM_W,ROOM_H);x.globalCompositeOperation='destination-out';
  for(const[a,b,rad,s]of[[183,70,112+fl*2,1],[116,40,56+fl,.85],[92,32,36,.4],[S.p.x+9,S.p.y+12,32,.35]]){const gr=x.createRadialGradient(a,b,4,a,b,rad);gr.addColorStop(0,'rgba(0,0,0,'+s+')');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(a-rad,b-rad,rad*2,rad*2)}img(shade,0,0);
  g.globalCompositeOperation='lighter';glow(183,70,80+fl*2,'rgba(255,120,40,'+(.26*dk)+')');glow(116,40,34+fl,'rgba(255,190,80,'+(.28*dk)+')');g.globalCompositeOperation='source-over'}
 /* передня стіна поверх героя, посередині вихід */
 const P=lv>1?WOOD:OLDWOOD;for(const[a,w]of[[8,90],[126,90]]){R(P[1],a,164,w,8);R(P[4],a,164,w,4);R(P[5],a,164,w,1);R(P[2],a,168,w,2)}for(const a of[96,125]){R(P[1],a,160,4,12);R(P[5],a,160,3,2);R(P[3],a,162,3,9)}
 if(dk){const c='rgba(18,11,44,'+(.5*dk)+')';R(c,8,164,88,8);R(c,129,164,87,8);R(c,96,160,4,12);R(c,125,160,4,12)}
 drawFx();resetView()}
