'use strict';
/* ---------- вигляд керування: дошки, залізо й пергамент з тих самих пікселів, що й світ ---------- */
/* картинку збільшуємо заздалегідь, тоді жоден браузер не розмиє її краї */
const SKIN_K=6,skinURL=c=>'url('+make(c.width*SKIN_K,c.height*SKIN_K,(r,e,x)=>{x.imageSmoothingEnabled=false;x.drawImage(c,0,0,c.width*SKIN_K,c.height*SKIN_K)}).toDataURL()+')';
/* напівпрозорість: малюємо щільними кольорами, а потім кожному кольору даємо прозорість. Пікселі лишаються чіткими, крізь них видно світ */
const glassy=(c,A,base=1)=>{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),T_={};for(const k in A)T_[parseInt(k.slice(1),16)]=A[k];for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]){const a=T_[d.data[i]<<16|d.data[i+1]<<8|d.data[i+2]];d.data[i+3]=Math.round(255*(a??base))}x.putImageData(d,0,0);return c};
/* o контур, h світлий край, m скло, d тінь у склі, l нижнє ребро */
const SKINS={wood:{o:'#1d1119',h:'#f4d3a8',m:'#9a6a4c',d:'#7d5342',l:'#50323a'},gold:{o:'#1d1119',h:'#fff1b8',m:'#d99a3c',d:'#b87a34',l:'#6e4230',g:'#ffc24d'},red:{o:'#1d1119',h:'#ffc0a0',m:'#d2503f',d:'#a83a3a',l:'#642434'},
 green:{o:'#1d1119',h:'#d6f5a0',m:'#5fa84c',d:'#478a48',l:'#28503c'},steel:{o:'#1d1119',h:'#d4e2ff',m:'#5f74a4',d:'#4c5d88',l:'#2e3858'},stone:{o:'#1d1119',h:'#d8d2e2',m:'#77708a',d:'#625c74',l:'#3c364c'}};
const clear_=(q,a)=>({[q.o]:.9,[q.h]:.95,[q.m]:a,[q.d]:a+.06,[q.l]:.95});
/* кнопка: рівна дошка, світлий верхній край, товсте ребро знизу; натиснута осідає. Ледь просвічує */
const plank=(q,down)=>glassy(make(20,20,r=>{const H=down?18:20;r(q.o,1,0,18,H);r(q.o,0,1,20,H-2);r(q.l,1,1,18,H-2);r(q.m,1,1,18,H-(down?2:4));r(down?q.d:q.h,1,1,18,1);if(!down)r(q.d,1,15,18,1);
 if(q.g){r(q.g,1,1,18,1);r(q.g,1,1,1,16);r(q.g,18,1,1,16);r(q.g,1,16,18,1)}}),{...clear_(q,.86),...(q.g?{[q.g]:1}:{})});
/* шибка для речі: ледь темніша за вікно, світло знизу */
const slot=(a,b,c,al,g)=>glassy(make(10,10,r=>{r(b,1,0,8,10);r(b,0,1,10,8);r(c,1,1,8,8);r(a,2,8,7,1);r(a,8,2,1,7);if(g){r(g,1,1,8,1);r(g,1,8,8,1);r(g,1,1,1,8);r(g,8,1,1,8)}}),{[a]:al+.1,[b]:.5,[c]:al,...(g?{[g]:1}:{})});
/* вікно: дерев'яна рама, а в ній скло */
const PANE='#221829',windowArt=glassy(make(28,28,r=>{const W_=WOOD;r('#1d1119',0,0,28,28);r(W_[2],1,1,26,26);r(W_[4],1,1,26,1);r(W_[3],1,2,26,1);r(W_[1],1,26,26,1);r(W_[3],1,2,1,24);r(W_[1],26,2,1,24);r(W_[1],10,3,5,1);r(W_[3],16,4,3,1);r(W_[1],12,24,4,1);r(W_[3],9,25,4,1);r(W_[1],3,11,1,4);r(W_[3],4,16,1,3);r(W_[1],24,10,1,4);r(W_[3],25,15,1,3);
 r('#1d1119',5,5,18,18);r(PANE,6,6,16,16);
 for(const[x,y]of[[0,0],[21,0],[0,21],[21,21]]){r('#1d1119',x,y,7,7);r('#6d6878',x+1,y+1,5,5);r('#a9a5b2',x+1,y+1,5,1);r('#8d8595',x+1,y+2,1,4);r('#4b4658',x+2,y+5,4,1);r('#1d1119',x+3,y+3,2,2);r('#cfccd6',x+3,y+3,1,1)}}),{[PANE]:.86});
/* пергамент для слів: рвані світлі краї */
const paperArt=make(24,24,r=>{r('#1d1119',1,0,22,24);r('#1d1119',0,1,24,22);r('#c79a62',1,1,22,22);r('#f2dfb4',2,2,20,19);r('#fff1cf',2,2,20,1);r('#e2c690',2,20,20,1);r('#e2c690',21,3,1,18);for(const[x,y]of[[9,2],[14,20],[2,13],[21,10]])r('#c79a62',x,y,x===2||x===21?1:2,x===2||x===21?2:1);r('#a8744d',1,22,22,1)});
/* скляна табличка на полі */
const plateOf=(c,a)=>glassy(make(8,8,r=>{r('#1d1119',1,0,6,8);r('#1d1119',0,1,8,6);r(c,1,1,6,6);r('#1b1320',2,2,4,4)}),{'#1d1119':.85,[c]:a,'#1b1320':.74});
/* кнопки поля: міцні квадрати зі зрізаними кутами, темна дошка, кольоровий обідок і ребро знизу */
const keyBtn=(n,q,down)=>{const box=(r,c,i,y0,y1)=>{const C=Math.max(1,Math.round(n*.2)-i),cut=[];for(let k=0;k<C;k++)cut.push(Math.ceil(C-Math.sqrt(C*C-(C-k-.5)**2)));for(let y=y0;y<y1;y++){const k=Math.min(y-y0,y1-1-y),s=i+(k<C?cut[k]:0);r(c,s,y,n-2*s,1)}},F='#3a2833',F2='#4a3440',D='#2b1d28';
 return glassy(make(n,n,r=>{const t=down?3:0,b=down?n:n-3;box(r,'#1d1119',0,t,n);box(r,q.l,1,t+1,n-1);box(r,q.m,1,t+1,b-1);r(q.h,Math.round(n*.2),t+1,n-2*Math.round(n*.2),1);box(r,D,3,t+3,b-3);box(r,F,3,t+4,b-3);if(!down)r(F2,Math.round(n*.2)+1,t+4,n-2*Math.round(n*.2)-2,1)}),{'#1d1119':.9,[q.l]:.95,[q.m]:.95,[q.h]:1,[F]:.74,[F2]:.8,[D]:.8})};
const roundBtn=(n,q,al=.9)=>glassy(make(n,n,(r,e)=>{const c=n/2;e(q.o,c,c,c);e(q.l,c,c,c-1);e(q.h,c,c-1,c-1,c-2);e(q.m,c,c-.5,c-2,c-2.5)}),{...clear_(q,al)});
const padArt=n=>make(n,n,(r,e,x)=>{const c=n/2;e('#1d1119',c,c,c);e('#a8744d',c,c,c-1);e('#74493a',c,c+.5,c-1.5);e('#553539',c,c+.5,c-3.5);e('#1d1119',c,c,c-5);x.globalCompositeOperation='destination-out';e('#000',c,c,c-6);x.globalCompositeOperation='source-over';e('#1b131f99',c,c,c-6);for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]]){const X=Math.round(c+a*(c-3)-1),Y=Math.round(c+b*(c-3)-1);r('#1d1119',X,Y,2,2);r('#cfccd6',X,Y,1,1)}});
/* стрілка напрямку засвічується, коли веде джойстик */
const tickArt=make(7,4,r=>{r('#fff',3,0);r('#fff',2,1,3,1);r('#fff',1,2,5,1);r('#fff',0,3,7,1)}),crossArt=make(11,11,r=>{for(let i=0;i<7;i++){r('#fbeccb',2+i,2+i,2,2);r('#fbeccb',8-i,2+i,2,2)}},true);
/* написи над полем тим самим шрифтом */
const TEXT_FONT='700 11px Handjet,ui-monospace,Menlo,monospace';
const skinVar=(k,v)=>document.documentElement.style.setProperty('--'+k,v);
for(const k in SKINS){skinVar('b-'+k,skinURL(plank(SKINS[k])));skinVar('b-'+k+'-d',skinURL(plank(SKINS[k],true)))}
skinVar('slot',skinURL(slot('#6a5470','#120a16','#4a3852',.8)));skinVar('slot-sel',skinURL(slot('#fff1a8','#120a16','#8a5c34',.85,'#ffc24d')));skinVar('slot-off',skinURL(slot('#2c2032','#120a16','#1b1222',.5)));
skinVar('win',skinURL(windowArt));skinVar('parch',skinURL(paperArt));skinVar('plate',skinURL(plateOf('#74493a',.9)));skinVar('plate-gold',skinURL(plateOf('#b5722a',.95)));skinVar('tick',skinURL(tickArt));skinVar('cross',skinURL(crossArt));
let skinPx=0;
function skinDiscs(px){if(px===skinPx)return;skinPx=px;const n=s=>Math.round(s/px);
 for(const[k,s,c]of[['act',92,'wood'],['hot',92,'red'],['idle',92,'stone'],['roll',68,'steel'],['scrap',68,'wood'],['eat',62,'green'],['stop',62,'red']]){skinVar('o-'+k,skinURL(keyBtn(n(s),SKINS[c])));skinVar('o-'+k+'-d',skinURL(keyBtn(n(s),SKINS[c],true)))}
 skinVar('o-pad',skinURL(padArt(n(112))));skinVar('o-knob',skinURL(roundBtn(n(46),{o:'#1d1119',h:'#ffe9bd',m:'#dbb27a',d:'#c49263',l:'#8c5c42'},.95)));skinVar('o-lvl',skinURL(roundBtn(n(34),SKINS.wood)))}
skinDiscs(2);

/* ---------- портрети для розмов: 34×34, ті самі пікселі; m рот, b повіки ---------- */
const SKIN_='#edbc94',SKIN_L='#fad9b4',SKIN_D='#cf9069',SKIN_S='#a8664f',INK_='#24141f';
const portrait=(back,body)=>[[0,0],[1,0],[0,1]].map(([m,b])=>make(34,34,(r,e,x)=>{r(back[0],0,0,34,34);r(back[1],0,20,34,14);for(let i=0;i<34;i+=2)r(back[1],i,19);e(back[2],9,9,8,7);body(r,e,m,b,x)}));
/* обличчя: світло зліва, тінь справа */
function faceArt(r,o){r(INK_,8,10,18,11);r(INK_,9,21,16,2);r(INK_,11,23,12,2);r(SKIN_,9,10,16,11);r(SKIN_,10,21,14,1);r(SKIN_,12,22,10,1);r(SKIN_L,10,12,3,7);r(SKIN_D,23,11,2,10);r(SKIN_D,21,20,3,2);r(SKIN_D,13,23,8,1);
 for(const x of[12,19]){if(o.b){r(SKIN_D,x,15,4,1);r(INK_,x,16,4,1)}else{r(INK_,x,14,4,1);r('#fff4e2',x,15,4,3);r(o.eye,x+1,15,2,3);r(INK_,x+1,16,2,1);r('#fff',x+1,15);r(SKIN_D,x,18,4,1)}r(o.brow,x-(x===12?0:1),12,5,1)}
 r(SKIN_D,16,18,2,1);r(SKIN_S,16,19,3,1)}
const PORTRAITS={
 marta:portrait(['#9fc79a','#6f9f7c','#c8e0ac'],(r,e,m,b)=>{const H='#b85f33',L='#eb9c5a',D='#7c3b22';
  r(INK_,4,6,26,26);e(INK_,17,10,13.5,9.5);e(H,17,10,12.5,8.5);r(H,5,10,5,21);r(H,25,10,4,20);r(D,26,12,3,18);r(D,8,20,2,11);
  r(INK_,7,27,20,7);r('#5c6d96',8,28,18,6);r('#8c9dc4',8,28,4,6);r('#3f4a6d',22,28,4,6);r('#ece4d4',14,29,6,5);
  faceArt(r,{b,eye:'#4f8a55',brow:D});r('#e8987c',10,19,3,1);r('#e0876c',21,19,3,1);
  if(m){r('#7a2f34',15,20,5,2);r('#fff4e2',15,20,5,1)}else{r('#a3484a',15,21,5,1);r('#a3484a',14,20);r('#a3484a',20,20)}
  r(H,8,7,18,4);r(H,8,10,5,2);r(L,9,4,8,2);r(L,8,6,4,2);r(L,5,12,2,9);r(D,13,10,2,2);r(H,20,11,5,1);r(D,23,11,3,2);r(L,16,7,4,1);r(D,18,2,1,6);r(H,8,12,2,7);r(D,24,13,1,7);
  e('#fff4f0',25,7,2.6,2.6);r('#ffc24d',24,6,2,2);r('#e7d8a6',9,25,16,3);r('#cdb27a',9,27,16,2);r('#8e7447',19,26,6,3);r('#f4e6bd',10,25,5,1);r('#cdb27a',13,28,4,4);r('#8e7447',16,28,1,4)}),
 fisher:portrait(['#8fc3d6','#4f8aa8','#cfe8ea'],(r,e,m,b)=>{r(INK_,3,26,28,8);r('#a87b3c',4,27,26,7);r('#d6ab5c',4,27,6,7);r('#73502a',24,27,6,7);
  r(INK_,7,11,20,10);r('#a39c98',8,12,2,7);r('#746c6c',24,12,2,7);faceArt(r,{b,eye:'#3f6f96',brow:'#cfc9c2'});r(SKIN_D,10,17,2,1);r(SKIN_S,15,18,4,2);r('#f0b294',15,17,3,1);
  r(INK_,9,20,16,9);r(INK_,12,29,10,1);r('#cfc9c2',10,20,14,8);r('#cfc9c2',12,28,10,1);r('#f0ece2',10,20,5,6);r('#a39c98',20,21,4,7);r('#a39c98',15,25,1,3);r('#a39c98',18,24,1,4);r('#f0ece2',13,20,8,1);
  if(m){r('#6f2f34',15,22,4,2)}else r('#8c5a52',15,22,4,1);
  r('#3f6f86',5,27,6,3);r('#6fa6ba',5,27,3,1);r('#2a4c60',23,27,6,3);
  r(INK_,2,7,30,5);r('#b99556',3,8,28,3);r('#e0c17e',3,8,12,1);r('#7f6035',3,10,28,1);r(INK_,8,1,18,7);r('#b99556',9,2,16,5);r('#e0c17e',10,2,7,2);r('#7f6035',22,2,3,5);r('#3f6f86',9,6,16,2);r('#6fa6ba',9,6,6,1);r('#7f6035',13,3,1,2);r('#7f6035',19,2,1,3);r('#c94f45',23,4,2,3);r('#ffe08a',24,3)}),
 smith:portrait(['#d98a4e','#8c4a3a','#f4b868'],(r,e,m,b)=>{r(INK_,2,24,30,10);r('#8a4038',3,25,28,9);r('#b55f50',3,25,7,9);r('#5c2a2e',25,25,6,9);r('#6b4a33',11,26,12,8);r('#94694a',11,26,3,8);r('#3f2a24',21,26,2,8);r('#d8b04a',12,30,2,2);r('#d8b04a',20,30,2,2);
  r(INK_,7,9,20,13);faceArt(r,{b,eye:'#5a3a28',brow:'#2b2026'});r('#2b2026',11,12,6,1);r('#2b2026',18,12,6,1);r(SKIN_S,15,17,4,2);r(SKIN_D,15,16,2,1);r('#b86f58',10,17,3,1);r(SKIN_D,21,17,3,1);
  r(INK_,8,15,2,7);r(INK_,24,15,2,7);r('#2b2026',8,15,2,8);r('#2b2026',24,15,2,8);r('#2b2026',9,19,16,7);r('#2b2026',11,26,12,2);r('#4a3a40',10,20,4,5);r('#4a3a40',14,19,6,1);r('#4a3a40',13,25,2,2);r('#171018',20,21,4,6);
  if(m){r('#7a2f34',14,21,6,2);r('#e8d9c8',15,21,4,1)}else r('#9c5a4c',14,21,6,1);
  r(INK_,7,2,20,9);r(INK_,9,1,16,1);r('#9c3a38',8,3,18,7);r('#9c3a38',10,2,14,1);r('#c9604e',9,3,8,3);r('#6e2630',21,3,5,7);r('#6e2630',8,9,18,1);r('#e8c9a0',11,6);r('#e8c9a0',17,5);r('#e8c9a0',15,8);r('#e8c9a0',22,7);r(INK_,26,8,4,5);r('#9c3a38',26,9,3,2);r('#6e2630',27,11,2,1);r('#4a3a40',12,23,1,1)})};

/* ---------- розмова: слова з’являються по літері, рот рухається, у кожного свій голос ---------- */
const VOICES={marta:[470,'triangle'],fisher:[250,'triangle'],smith:[165,'square']};
function speak(who,name,line,note,items){const b=open(name,note,[],{cls:'talk'}),s=el('div','says wide'),c=el('canvas'),p=el('p'),a=el('span',''),z=el('span','rest',line),L=PORTRAITS[who],[f0,wave]=VOICES[who],acts=el('div','replies');c.width=c.height=34;const x=c.getContext('2d'),face_=i=>x.drawImage(L[i],0,0);
 p.append(a,z);s.append(c,p);acts.append(...items.map(itemButton));b.append(s,acts);face_(0);
 let i=0,n=0,until=0;const done=()=>{i=line.length;a.textContent=line;z.textContent='';s.classList.add('all')};s.onclick=done;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)done();
 const id=setInterval(()=>{if(!c.isConnected||$('menu').hidden)return clearInterval(id);n++;if(i<line.length){const ch=line[i];/* на розділових знаках подих */if(until>n)return face_(0);i=Math.min(line.length,i+2);a.textContent=line.slice(0,i);z.textContent=line.slice(i);if(/[.!?]/.test(ch)&&i<line.length)until=n+6;face_(n>>1&1);if(n%3===0&&/[а-яіїєґ]/i.test(ch))tone(f0*(.92+(ch.charCodeAt(0)%7)*.03),.045,wave,wave==='square'?.012:.03)}
  else{s.classList.add('all');face_(n%96<4?2:0)}},33);return b}
/* натиск видно одразу й там, де палець схибив на кілька пікселів */
const pressOff=()=>document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'));
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled)b.classList.add('down')},true);
for(const n of['pointerup','pointercancel'])document.addEventListener(n,pressOff,true);
