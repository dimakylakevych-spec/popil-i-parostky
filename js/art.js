'use strict';
const T=16,W=160,H=120,DAY=170,NIGHT=75,TAU=Math.PI*2;
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);

/* ---------- піксель-арт ---------- */
function make(w,h,fn,outline){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const r=(col,a,b,cw=1,ch=1)=>{x.fillStyle=col;x.fillRect(a,b,cw,ch)};
 const e=(col,cx,cy,rx,ry=rx)=>{for(let j=Math.floor(cy-ry);j<=cy+ry;j++)for(let i=Math.floor(cx-rx);i<=cx+rx;i++)if(((i+.5-cx)/rx)**2+((j+.5-cy)/ry)**2<=1)r(col,i,j)};
 fn(r,e,x);
 if(outline){const d=x.getImageData(0,0,w,h),s=d.data.slice(),on=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&s[(j*w+i)*4+3]>200;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))d.data.set([35,22,38,255],(j*w+i)*4);x.putImageData(d,0,0)}
 return c}
function leaves(r,e,cx,cy,rx,ry,cols){e(cols[0],cx,cy,rx,ry);for(let a=0;a<6.2;a+=.7)e(cols[0],cx+Math.cos(a)*(rx-3),cy+Math.sin(a)*(ry-3),3.5,3);e(cols[1],cx-1,cy-2,rx-2,ry-2);e(cols[2],cx-3,cy-4,rx-6,ry-5);
 for(let i=0;i<9;i++){const px=cx+(rnd()-.6)*rx*1.2,py=cy+(rnd()-.55)*ry*1.2;e(cols[0],px+1,py+1,2.5,2);e(cols[py<cy?2:1],px,py,2.5,2);r(cols[3],Math.round(px)-1,Math.round(py)-1,2,1)}
 for(let i=0;i<60;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*.9,px=Math.round(cx+Math.cos(a)*rx*d),py=Math.round(cy+Math.sin(a)*ry*d);
  r(py<cy?cols[3]:cols[0],px,py,2,1)}}
const G=['#3f8f4a','#54ab4f','#74c455','#9ddc62'],A=['#b4552f','#d8782f','#eba23a','#ffcf5c'],P=['#2d6b52','#3b8560','#52a06a','#7cc07c'];
const trees=[G,A,P].map(cols=>({trunk:make(36,46,r=>{r('#6e4330',15,26,7,17);r('#8a5a3b',16,26,3,17);r('#4f2f28',21,28,1,14);r('#6e4330',12,41,13,2);r('#6e4330',10,43,4,1);r('#6e4330',23,43,4,1)},true),
 crown:make(36,46,(r,e)=>{leaves(r,e,18,19,15,13,cols);leaves(r,e,18,11,11,9,cols)},true)}));
trees.push({trunk:trees[0].trunk,crown:make(36,46,(r)=>{for(const[y,w,h]of[[2,8,11],[9,12,11],[17,15,12],[25,17,11]]){for(let i=0;i<h;i++){const hw=Math.round(2+(w-2)*i/h);r('#245c4a',18-hw,y+i,hw*2,1);r('#347a58',18-hw,y+i,hw,1)}for(let x=18-w+1;x<18+w-1;x+=4)r('#245c4a',x,y+h,2,2);r('#5aa06c',18-w/2|0,y+h-4,4,1);r('#5aa06c',16,y+3,2,1)}},true)});
const treeSet=cols=>({trunk:trees[0].trunk,crown:make(36,46,(r,e)=>{leaves(r,e,18,19,15,13,cols);leaves(r,e,18,11,11,9,cols)},true)});
trees.push(treeSet(['#173d35','#1f5443','#2c6b4f','#478a5e']));
trees.push({trunk:make(36,46,r=>{r('#5a4438',16,8,5,35);r('#7a5f4c',17,8,2,35);for(const[x,y,w]of[[7,16,10],[20,12,9],[9,26,8],[20,24,10]])r('#5a4438',x,y,w,2);r('#5a4438',7,11,2,6);r('#5a4438',28,7,2,6)},true),crown:make(36,46,()=>{})});
trees.push({trunk:trees[0].trunk,crown:make(36,46,r=>{for(const[y,w,h]of[[2,8,11],[9,12,11],[17,15,12],[25,17,11]])for(let i=0;i<h;i++){const hw=Math.round(2+(w-2)*i/h);r('#356a68',18-hw,y+i,hw*2,1);r(i<h*.55?'#e8edf3':'#4f8a80',18-hw,y+i,hw,1)}},true)});
const stump=make(16,14,(r,e)=>{r('#6e4330',3,5,10,7);e('#c99a66',8,5,5,3);e('#8a5a3b',8,5,3,2);r('#c99a66',7,5,2,1)},true);
function boulder(x){return make(22,20,(r,e,c)=>{const P=(col,p)=>{c.fillStyle=col;for(let y=0;y<20;y++)for(let i=0;i<22;i++){let inside=false;for(let a=0,b=p.length-1;a<p.length;b=a++){const[xa,ya]=p[a],[xb,yb]=p[b];if((ya>y+.5)!==(yb>y+.5)&&i+.5<(xb-xa)*(y+.5-ya)/(yb-ya)+xa)inside=!inside}if(inside)c.fillRect(i,y,1,1)}};
 P('#66647c',[[2,12],[5,5],[11,2],[17,5],[20,12],[18,18],[4,18]]);P('#8c8aa3',[[3,12],[6,6],[11,3],[16,6],[14,13],[8,15]]);P('#b4b2c6',[[6,7],[11,3],[14,6],[10,9],[7,10]]);P('#515066',[[14,13],[16,6],[19,12],[17,17],[11,17]]);
 r('#d9d8e4',9,5,3,1);r('#d9d8e4',8,6,2,1);r('#515066',9,11,1,3);r('#515066',10,13,3,1);r('#a3a1b8',5,13,2,1);r('#a3a1b8',8,16,2,1);if(x)x(r,e)},true)}
const rock=boulder(),snowRock=boulder((r,e)=>{e('#c3d0e2',10,6,7,3);e('#ffffff',10,4.5,6.5,2.6);r('#ffffff',4,7,3,2);r('#ffffff',15,6,3,2);r('#ffffff',6,14,3,1)});
const ORE={copper:{n:'мідна руда',hp:4,pick:1,c:['#b85c32','#f0965a','#ffd0a0']},iron:{n:'залізна руда',hp:6,pick:2,c:['#9aa7bd','#dfe7f2','#ffffff']},coal:{n:'вугілля',hp:5,pick:1,c:['#2e2a36','#4a4458','#8a84a0']},crystal:{n:'кришталь',hp:6,pick:2,c:['#3fb8c9','#8ff0ea','#eaffff']}};
const oreImg=Object.fromEntries(Object.entries(ORE).map(([k,o])=>[k,boulder((r,e)=>{if(k==='crystal'){for(const[x,y,h]of[[6,4,8],[10,1,11],[14,6,7]]){r(o.c[0],x,y+1,4,h);r(o.c[1],x+1,y,2,h);r(o.c[2],x+1,y+1,1,3)}}else for(const[x,y]of[[6,9],[12,6],[13,13],[7,15],[16,10]]){r(o.c[0],x,y,4,3);r(o.c[1],x,y,3,2);r(o.c[2],x+1,y,1,1)}})]));
const bush=make(20,18,(r,e)=>{leaves(r,e,10,10,9,7,G);[[5,9],[12,6],[14,11],[9,13]].forEach(([a,b])=>{r('#d93d62',a,b,3,3);r('#ff9aae',a,b,1,1)})},true);
const bushEmpty=make(20,18,(r,e)=>leaves(r,e,10,10,9,7,G),true);
const scrapS=make(22,20,(r,e)=>{r('#5a6675',2,11,18,7);r('#7c8a99',3,11,16,2);e('#2e2a36',7,15,4,4);e('#8d93a3',7,15,1.5,1.5);r('#b5653d',10,5,9,8);r('#d98a4e',11,6,7,2);r('#8c432f',14,9,3,4);r('#aab6c2',4,3,2,9);r('#aab6c2',4,3,6,2)},true);
const crate=make(18,18,r=>{r('#a56b3c',2,3,14,13);r('#c98b4e',3,4,12,3);for(const y of[8,12])r('#754628',2,y,14,1);r('#754628',2,3,2,13);r('#754628',14,3,2,13);r('#ffd36b',8,8,3,4)},true);
const tuft=[0,1].map(i=>make(10,8,r=>{r('#3f8f4a',2,3,1,5);r('#3f8f4a',5,1,1,7);r('#3f8f4a',7,4,1,4);r('#9ddc62',5,1);r('#9ddc62',2,3);if(i){r('#fff3b0',4,0,3,3);r('#f08a3c',5,1)}}));
const flower=['#ff8fb1','#b79cff','#fff1a8'].map(c=>make(9,10,r=>{r('#3f8f4a',4,5,1,5);r(c,3,1,3,5);r(c,2,2,5,3);r('#ffb02e',4,3)},true));
const cattail=make(12,20,r=>{r('#4f8f45',3,6,1,14);r('#4f8f45',7,3,1,17);r('#74c455',9,10,1,10);r('#7a4a2c',2,4,3,6);r('#7a4a2c',6,1,3,6)},true);
/* ---------- Мандрівник: герой і Марта, 20×25, мальовані картами пікселів. Палітра: шавлія, темна хвоя, коричневий, пісок, теракота, вершки ---------- */
const TINT={sage:'#707e64',pine:'#3d4a43',brown:'#9d7c59',sand:'#c1a774',rust:'#ad6b49',cream:'#d5d0ba'};
/* H h d волосся, S s l шкіра, e o очі, m рот, A a L окуляри, C c k плащ, R r q шарф, J j D куртка, U u сорочка, B G ремінь і пряжка, P p підсумок, g v рукавиці, F хутро, W w x вовча шапка, N n фартух, * квітка */
const HEAD={hero:[[
'...HH.HHH...','.HHhhHHHhHH.','HHhhHHHhhHHd','HAAAaBBAAAaH','HALLaHHALLaH','HHaaHHhHaaHd','HdHeHHSSeSdH','SdSeoSSoeSsS','.SlSSSSSSls.','..SSSmmSSs..','...ssssss...'],[
'...HH.HHH...','.HHhhHHHhHH.','HHhhHHHhhHHd','HBBBBBBBBBBd','HHhHHHHhHHHd','HhhHdHHhhHdd','HHhHdHHHhHdd','HHHHHdHHHHdd','.HHdHHdHHdd.','..HdHHdHHd..','...dHd.Hd...'],[
'...HHH.HH...','.HHhhHHHhHH.','HHhhHHHhhHHH','dBBBBBBBAAAa','HHhHHHHHALLa','HHhHdHHHHaaH','HHHdSsHHSeSS','.HHdSsSSoeS.','..HHdSSSSeSS','...HdSSSSSS.','.....sssms..']],
girl:[[
'...HHHHHH...','.HHhhhHHHH*.','HHhhhHHHH**G','HhhHHHHHhH*d','HhHHHHHHHhHd','HHHhSHHSHHHd','HHSeSSSSeSHd','HHSeoSSoeSHd','HhSlSSSSlSHd','HhdSSmmSSdHd','Hhd.ssss.dHd'],[
'...HHHHHH...','.HHhhhHHHHH.','HHhhhHHHHHHd','HhhHHHHHhHHd','HhHHHHHHHhHd','HHhHHdHHHHHd','HHhHHdHHhHdd','HhHHHdHHHHdd','HhHHdHHdHHdd','HHHHdHHdHHd.','.HHHdHHdHd..'],[
'...HHHHHH...','.HHhhhHHHHH.','HHhhhHHH*HHH','HhhHHHH**GHH','HhHHHHHH*HHH','HHHHdHHHHHSH','HHhHdSHHSeSS','HhHHdSsSoeS.','HhHHdSSSSeSS','HHHd.SSSSSS.','HHHd..sssm..']],
hat:[[
'.WW......WW.','.WxW.ww.WxW.','.WWWwwwwWWW.','WWWwwwwwwWWx','WWWGwwwwGWWx','WWWWwxxwWWWx','WHHeHxxHeHHx','WdSeoSSoeSdx','WxlSSSSSSlxx','WxSSSmmSSsxx','Wx.ssssss.xx'],[
'.WW......WW.','.WWW.ww.WWW.','.WWWwwwwWWW.','WWWwwwwwwWWx','WWWWwwwwWWWx','WWWWwwwwWWWx','WWWWWwwWWWWx','WWWWWwwWWWxx','WWWWWwwWWWxx','WxWWWwwWWxxx','Wx.xWwwWx.xx'],[
'..WWW.......','..WxWW.WW...','.WWWWwwwWWW.','WWWWwwwwwWWW','WWWWwwwwGWWWx','WWWWWWWWWWxx','WWWWHHHHSeS.','WWWdSsSSoeS.','WWWxdSSSSeSS','WWxxdSSSSSS.','.Wx...sssms.']],
/* коваль: хустка, чорна борода */
smith:[[
'...RRRRRR...','..RrrRRRRq..','.RrrRRRRRRq.','.RRRRRRRRRq.','.qqqqqqqqqq.','.HSSSSSSSSH.','.HSeSSSSeSH.','.HSeoSSoeSH.','.HHHSSSSHHH.','.HhHHmmHHHd.','..HHHHHHHd..'],[
'...RRRRRR...','..RrrRRRRq..','.RrrRRRRRRq.','.RRRRRRRRRq.','.qqqRRqqqqq.','.HHqRRqHHHd.','.HhHqqHHHHd.','.HhHHHHHHHd.','.HHHHHHHHdd.','..HHHHHHdd..','...sssss....'],[
'...RRRRRR...','..RrrRRRRq..','.RrrRRRRRRq.','.RRRRRRRRRq.','RqqqqqqqqqqS','RqHHHSSSSSS.','.qHHSsSSeSS.','..HHSsSSoeS.','..HHHSSSSSSs','..HHHHHHHHH.','...dHHHHHH..']],
/* рибалка: солом'яний бриль і сива борода */
old:[[
'...WWWWWW...','..WwwwWWWx..','..WwWWWWxx..','..RRRRRRRR..','WwwwwwwWWWWx','xxxxxxxxxxxx','.HSeSSSSeSH.','.HSeoSSoeSH.','.NNSSmmSSNN.','.NNNNNNNNNn.','..nNNNNNNn..'],[
'...WWWWWW...','..WwwwWWWx..','..WwWWWWxx..','..RRRRRRRR..','WwwwwwwWWWWx','xxxxxxxxxxxx','.HhHHHHHHHd.','.HhHHHhHHHd.','.HHHhHHHHdd.','..HHHHHHHd..','...dHHdHd...'],[
'...WWWWWW...','..WwwWWWWx..','..WwWWWWxx..','..RRRRRRRR..','.WwwwwwwWWWW','.xxxxxxxxxxx','..HHHSSSSeS.','..HHdSsSoeS.','..HHNNSSSSSs','...NNNNNNNN.','....nNNNNNn.']]};
const BODY={hero:[[
'..RrrrRRRq..','.CcRRRRRqCk.','CccGRrqqCCCk','CcCCURrqUCCk','CcCkUurUuCkk','jkkJUUruUJkD','gvBBBGGBBBgv','.PpPJUUJDDD.'],[
'..RRrrRRRq..','.CccCCCCCCk.','CccCCCCCCCkk','CcCCCCkCCCkk','CcCCkCkCCCkk','CcCCkCkCCkkk','gkCkkCkkCkgv','.DkJJkJJkD..'],[
'...RrrrRRq..','..CccCRRqq..','.CccCCCkUJ..','.CcCCCCkUJ..','CCcCCCkJjD..','CCCCkCkJjD..','kCkkBPpBBG..','..kDJPPJJD..']],
girl:[[
'H.RrrRRRRq.d','HhRrRRRRqqJD','hHjRRqqRRJDD','dHhjNnNNjJDD','*GHJNNNNJJDD','gHdBBBBBBBvg','.JjNnNNNnJD.','JJjNNNNnNJDD','JjJNNNNNNJJD'],[
'H.RRrrRRRq.d','.HhRRRRRqqD.','JHhRRRRqqJDD','jJHhRRqJJJDD','jJJHhJJJJJDD','gJJBBNnBBBDv','.JjJJNNJJDD.','JjJJJnNJJJDD','JjJJJJJJDJJD'],[
'HH.RrrRRq...','HhRrRRRqq...','.HhJRRqJJ...','.HhjJJJNn...','..HhJJJNN...','..dBBBBBB...','..JjJJJNnN..','.JJjJJJNNN..','.JjJJJJNNNn.']]};
/* шкіряний фартух коваля, дужі плечі */
const APRON=[[
'..jJJssJJD..','.jjJPssPJJD.','jjJPppppPJDD','jJJPpPPpPJDD','SSJPpPPPPJss','SSBBBGGBBBss','.sPppPPPPPs.','.JPpPPPPPPD.'],[
'..jJJJJJJD..','.jjJPJJPJJD.','jjJJPJJPJJDD','jJJJJPPJJJDD','SSJJJPPJJJss','SSBBBBBBBBss','.sJJJJJJDDs.','.DJJJJJJDDD.'],[
'...jJJJPP...','..jJJJPpP...','..jJJJPpPP..','..JJJDPpPP..','..JJJDPpPP..','..BBBBBBGB..','..JJJPpPPP..','..JJDPpPPP..']];
const stamp=(r,m,x,y,pal)=>m.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(pal[l[i]])r(pal[l[i]],x+i,y+j)});
/* c: shirt/light/dk куртка, cape [тон, світло, тінь], under сорочка, plate обладунок, fur хутро, big рюкзак, hat шапка, girl Марта */
function person(dir,f,c){return make(20,25,(r,e)=>{const st=[0,1,0,-1][f],b=f%2,J=c.shirt,L=c.light,D=c.dk,K=c.cape||[J,L,D],pants=c.pants||'#4c5a50',pl='#66776a',pd=c.pd||'#333f39',boot=c.boot||'#5d4030',bl=c.bl||'#8d6446',bd='#3c2a22',pc=c.pc||'#7f6a4a',pk=c.pl||TINT.sand,pq=c.pq||'#5c4b36',big=c.big||0,P=c.plate,y=11+b,hat=c.hat||[],
 pal={H:c.hair,h:c.shine,d:c.hairD||'#3f281d',S:'#ecbd94',s:'#c98f69',l:'#e2a07c',e:'#2c2030',o:'#e9dccb',m:'#a8654c',A:'#c1a774',a:'#80683f',L:'#7fc0b8',C:K[0],c:K[1],k:K[2],R:c.scarf||'#c8683c',r:c.scarfL||'#ee9a60',q:c.scarfD||'#8e4229',J,j:L,D,U:c.under,u:'#5f7166',B:'#4a3224',G:'#e4bd62',P:'#6b4a33',p:'#a87c56',g:'#7a5237',v:'#543726',W:hat[0],w:hat[1],x:hat[2],N:'#d5d0ba',n:'#b4ad93','*':'#f0d9c4'};
 if(c.girl){pal.g='#ecbd94';pal.v='#c98f69'}
 const leg=(x,up,far)=>{r(far?pd:pants,x,18,3,3);if(!far)r(pl,x,18,1,2);r(boot,x,21-up,3,3);r(bl,x,21-up,far?2:3,1);r(bd,x,23-up,dir===2?4:3,1)};
 /* рюкзак за плечима: видно край */
 if(dir===0&&big){r(pq,3,y+1,14,4);r(pk,3,y+1,14,1);if(c.roll){r(TINT.sage,4,y-1,12,2);r('#97a588',4,y-1,12,1)}}
 if(dir===2){leg(st?9+st*3:9,st<0?1:0,true);r(pd,8,18,5,2);leg(st?9-st*3:9,st>0?1:0)}else{leg(6,st>0?1:0);leg(11,st<0?1:0,true)}
 if(c.girl){stamp(r,BODY.girl[dir],4,y,pal);if(dir===2){r(L,10-st*2,y+2,2,3);r(D,11-st*2,y+3,1,2);r(pal.S,10-st*2+(st<0),y+5,2,1)}}
 else if(c.body){stamp(r,APRON[dir],4,y,pal);if(dir===2&&!c.bare){const a=9-st*2;r(L,a,y+1,2,4);r(J,a+1,y+1,2,4);r(D,a+2,y+2,1,3);r(pal.S,a+(st<0?1:0),y+5-b,3,2);r(pal.s,a+(st<0?1:0),y+6-b,3,1)}}
 else{stamp(r,BODY.hero[dir],4,y,pal);
  if(dir===2){/* край плаща й кінець шарфа майорять позаду */if(st){r(K[2],3,y+4,2,3);r(K[0],3,y+3,1,2)}r(pal.R,4-b,y+1,3,1);r(pal.r,3-b,y+1,1,1);r(pal.q,3-b,y+2,2,1);
   if(P){r(P[0],10,y+2,3,3);r(P[1],10,y+2,2,1);r(P[2],12,y+3,1,2)}
   const w=3+big,h=5+big,x=7-w,t=y+2-(big>1);r(pq,x,t,w,h);r(pc,x,t,w-1,h-1);r(pk,x,t,w-1,1);r(pk,x+1,t+3,1,2);if(c.roll){r(TINT.sage,x-1,t-2,w+1,2);r('#97a588',x-1,t-2,w+1,1);r(pal.q,x+1,t-2,1,2)}
   const a=9-st*2;r(L,a,y+2,1,3);r(J,a+1,y+2,1,3);r(D,a+2,y+3,1,2);r(pal.g,a+(st<0?1:0),y+5-b,3,2);r(pal.p,a+(st<0?1:0),y+5-b,2,1);if(P){r(P[0],a-1,y+1,4,2);r(P[1],a-1,y+1,3,1);r(P[2],a,y+3,2,1)}}
  else if(dir===0){r(pc,12,y+2,1,1);if(P){r(P[0],6,y+3,3,3);r(P[1],6,y+3,2,1);r(P[2],8,y+5,1,1);r(P[0],11,y+3,3,3);r(P[1],11,y+3,1,1);r(P[2],13,y+4,1,2);
    /* наплічник лише на одному плечі */r(P[0],13,y+1,4,3);r(P[1],13,y+1,3,1);r(P[1],13,y+2,1,1);r(P[2],14,y+3,3,1);r(pal.G,15,y+2)}
    r(pal.R,10,y+2+b,2,3);r(pal.r,10,y+2+b,1,3);r(pal.q,10,y+5+b,2,1)}
  else{const w=6+big*2,h=5+big,x=10-w/2,t=y+2-(big>1);r(pq,x,t,w,h);r(pc,x,t,w-1,h-1);r(pk,x,t,w-1,1);r(pk,x+1,t+3,w-2,1);r(pal.G,9,t+3,2,1);if(big)r(pq,x+1,t+5,w-2,1);if(c.roll){r(TINT.sage,x-1,t-2,w+2,2);r('#97a588',x-1,t-2,w+2,1);r(pal.q,x+1,t-2,1,2);r(pal.q,x+w-2,t-2,1,2)}if(P){r(P[0],3,y+1,3,3);r(P[1],3,y+1,2,1);r(P[2],4,y+3,2,1)}}
  if(c.fur){const F=c.fur;if(dir===2){r(F,6,y+1,5,1);r(F,5,y+2,1,1);r(F,7,y+2,1,1)}else for(const x of[4,6,13,15])r(F,x,y+1+(x===4||x===15),2,1);if(dir===0){r(F,4,y+5,3,1);r(F,13,y+5,3,1)}}}
 stamp(r,(c.head?HEAD[c.head]:c.hat?HEAD.hat:c.girl?HEAD.girl:HEAD.hero)[dir],4,1+b,pal)
 },true)}
const look=o=>[0,1,2].map(d=>[0,1,2,3].map(f=>person(d,f,o)));
/* одяг росте разом із мандрівником: слот «куртка» міняє плащ, обладунок дає нагрудник і наплічник, рюкзак і взуття свої */
const JACKET={shirt:'#9d7c59',light:'#cba473',dk:'#694c36',under:TINT.pine,cape:['#5b6b53','#8a9b77','#3a473a']},
 COATS={coat:{shirt:'#8a6a4b',light:'#b98f62',dk:'#5b4230',cape:['#3f6659','#6d9a84','#27423c']},bcoat:{shirt:'#7a5038',light:'#a87750',dk:'#4f3224',fur:'#d2b98a',cape:['#7d4a34','#b3744d','#4e2c22']},fcoat:{shirt:'#8b8d8a',light:'#c4c5bb',dk:'#5e6264',fur:'#ffffff',cape:['#b7bcbd','#e8e8df','#7f888e']}},
 PLATES={vest:['#84583a','#b9855a','#573725'],armor:['#b06a42','#eba774','#74402a'],steel:['#8a97a0','#dde5e4','#59656d']},
 BOOTS={wboots:{boot:'#a07850',bl:'#d6ae7a'},boots:{boot:'#4a3024',bl:'#a0704a'},mboots:{boot:'#6f7b84',bl:'#ccd6d8'},fboots:{boot:'#a9a698',bl:'#f6f2e4'}},
 WOLFHAT=['#5f5a66','#9a94a0','#3d3946'],PACKS={pack1:{pc:'#707e64',pl:'#a3ae8c',pq:'#4c5945',big:1},pack2:{pc:'#7d5236',pl:'#c49262',pq:'#50331f',big:1,roll:1},pack3:{pc:'#4f5c54',pl:'#c1a774',pq:'#333f39',big:2,roll:1}},heroCache={};
function heroSet(){const e=S.eq,k=[e.armor,e.boots,e.pack,e.coat,e.head];if(heroCache[k])return heroCache[k];
 const c={hair:'#6b4630',shine:'#a87548',...JACKET,...BOOTS[e.boots],...PACKS[e.pack],...COATS[e.coat],...(e.armor?{plate:PLATES[e.armor]}:{}),...(e.head?{hat:WOLFHAT}:{})},set=look(c);
 if(c.hat){c.hair=c.hat[0];c.shine=c.hat[1]}
 set.crouch=set.map(d=>[crouch(d[0],2),crouch(d[0],4)]);set.roll=[0,1,2].map(d=>Array.from({length:ROLL_N},(_,i)=>tumble(d,i,c)));set.ghost=set.roll.map(l=>l.map(silhouette));return heroCache[k]=set}
/* присідання перед стрибком і після приземлення: коліна зігнуті на n пікселів, стопи на місці */
const crouch=(src,n)=>make(20,25,(r,e,x)=>{x.drawImage(src,0,21,20,4,0,21,20,4);x.drawImage(src,0,0,20,21-n,0,n,20,21-n)});
const silhouette=src=>make(src.width,src.height,(r,e,x)=>{x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#dfeaff';x.fillRect(0,0,src.width,src.height)});
/* Кадр сальто. Тіло має скелет (вперед, вгору, вбік): на початку розігнуте, у польоті групується, перед землею розкривається.
   Суглоби обертаються, а світло завжди падає згори ліворуч. Збоку видно коло, спереду й ззаду перекид через голову */
const ROLL_N=12;
function tumble(dir,i,c){const phi=(i+.35)/ROLL_N*TAU,t=Math.min(1,Math.sin((i+.5)/ROLL_N*Math.PI)*1.7),cs=Math.cos(phi),sn=Math.sin(phi),mix=(a,b)=>a.map((v,k)=>v+(b[k]-v)*t);
 const pants='#4c5a50',pl='#617063',pd='#333f39',boot=c.boot||'#5d4030',bl=c.bl||'#80593f',pc=c.pc||'#7f6a4a',pk=c.pl||TINT.sand,dk=c.dk,skin='#ecbd94',sk2='#c98f69',big=c.big||0,D=[];
 const dot=(p,rad,col,hi,bias=0)=>D.push({f:p[0]*cs-p[1]*sn,y:p[0]*sn+p[1]*cs,s:p[2]||0,rad,col,hi,z:bias});
 const limb=(a,b,rad,col,hi,bias)=>{for(let k=0;k<=4;k++)dot(a.map((v,n)=>v+(b[n]-v)*k/4),rad,col,k%2?hi:null,bias)};
 const hip=mix([-1,3.5,0],[-2.5,3,0]),chest=mix([0,-2,0],[-.5,-2.5,0]),head=mix([1,-8,0],[3.6,-6,0]);
 for(const s of[-1,1]){const far=s<0,knee=mix([1.5+s*1.6,7.2,s*2.2],[5.2+s*.4,1.4,s*2.6]),foot=mix([-1.5+s*2.6,11.3,s*2.4],[2.2+s*.5,6.2,s*2.6]);
  limb([hip[0],hip[1],s*2],knee,2.1,far?pd:pants,far?null:pl,far?-3:1);limb(knee,foot,1.7,far?pd:pants,null,far?-3:1);dot(foot,2.3,boot,bl,far?-3:1.2);dot([foot[0]+1.4,foot[1]+.6,foot[2]],1.6,boot,null,far?-3:1.2)}
 const pack=mix([-4.6,-1.5,0],[-5,-1,0]);dot(pack,2.8+big*.6,pc,pk,-1);dot([pack[0]-.3,pack[1]+2.2,0],2.3+big*.5,pc,null,-1);dot([pack[0]-2,pack[1],0],.8,'#ffd36b',null,-.9);
 limb(hip,chest,3.4,c.shirt,null,0);dot(chest,3.9,c.plate?c.plate[0]:c.cape[0],c.plate?c.plate[1]:c.cape[1],0);dot([hip[0]-1.2,hip[1]-1,0],2.2,dk,null,.1);limb([hip[0]-1.6,hip[1]-.3,0],[hip[0]+2.4,hip[1]-.6,0],.9,'#5a3826',null,.2);
 dot(mix([.6,-4.4,0],[1.4,-4.2,0]),2.8,'#c8683c','#e58d55',.4);
 dot([head[0]-.4,head[1],0],4.6,c.hair,c.shine,.6);dot([head[0]+1.9,head[1]+1,0],3.2,skin,null,.9);dot([head[0]-1,head[1]-2.2,0],3.6,c.hair,c.shine,1);dot([head[0]+2.4,head[1]-2.6,0],1.9,c.hair,null,1.1);dot([head[0]-3.6,head[1]+2,0],1.6,c.hair,null,.7);
 for(const s of[-1,1]){dot([head[0]+4.4,head[1]+.8,s*1.9],.95,'#2a1a2e',null,1.6);dot([head[0]+3.6,head[1]+2.4,s*2.8],.7,sk2,null,1.5)}
 const sh=[chest[0]+.4,chest[1]-.4,3.4],el=mix([4,-4.5,3.8],[4.4,-.4,4]),ha=mix([6.4,-8,3.4],[4.6,4,3]);limb(sh,el,1.7,c.shirt,c.light,2.4);limb(el,ha,1.35,skin,null,2.5);dot(ha,1.6,skin,null,2.6);
 if(dir!==2){const e2=[el[0],el[1],-el[2]],h2=[ha[0],ha[1],-ha[2]];limb([sh[0],sh[1],-3.4],e2,1.7,dk,null,.3);limb(e2,h2,1.35,sk2,null,.4)}
 return make(36,36,(r,e)=>{const X=p=>18+(dir===2?p.f:p.s*(dir?-1:1)*1.25),W=p=>dir===2||p.rad<1?1:p.rad>3?1.22:1.08;
  if(dir===2)D.sort((a,b)=>a.z-b.z);else D.sort((a,b)=>(dir===0?a.f+a.rad*.6-b.f-b.rad*.6:b.f-b.rad*.6-a.f+a.rad*.6));
  for(const p of D){e(p.col,X(p),18+p.y,p.rad*W(p),p.rad);if(p.hi&&p.rad>1.2)e(p.hi,X(p)-p.rad*.35,18+p.y-p.rad*.4,p.rad*.5*W(p),p.rad*.42)}
  /* кінці шарфа тягнуться за обертанням */
  const nx=dir===2?chest[0]*cs-(chest[1]-2.4)*sn:0,ny=chest[0]*sn+(chest[1]-2.4)*cs;for(let k=0;k<6;k++){const a=phi-1.35-k*.17,rr=5+k*1.15;r(k%2?'#e58d55':'#c8683c',Math.round(18+(dir===2?nx*.4+Math.cos(a-.8)*rr:2+Math.sin(k)*1.2)),Math.round(18+ny*.4+Math.sin(a-.8)*rr),2,2)}},true)}
/* ---------- мальовані ефекти перекиду: дим із кадрів, сліди обертання ---------- */
const CLOUD=['#aeb9d6','#d9e2f4','#ffffff'];
const cloud=(e,list)=>{list=list.filter(p=>p[2]>.6);for(const[k,ox,oy,m]of[[0,0,1,1.12],[1,0,0,1],[2,-.25,-.32,.62]])for(const[x,y,q]of list)e(CLOUD[k],x+ox*q,y+(k?oy*q:.9),Math.max(.7,q*m),Math.max(.7,q*m*.92))};
const outQ=u=>1-(1-u)**2.4,FX={
 /* поштовх: клуби летять назад */
 kick:Array.from({length:9},(_,f)=>make(52,28,(r,e)=>{const u=f/8;cloud(e,[0,1,2,3,4,5,6].map(i=>{const v=hash(i,41);return[44-outQ(u)*(6+i*5.4),22-outQ(u)*(2+v*9)*(i%3?1:.35),(5.6-i*.5)*Math.min(1,.45+u*2.4)*(1-Math.max(0,u-.25+i*.03)/.8)]}));
  if(f>1&&f<7)for(let i=0;i<3;i++)r('#ffffff',Math.round(40-outQ(u)*(20+i*6)),12+i*4,Math.round(7*(1-u))+1,1)})),
 /* приземлення: кільце пилу розходиться в обидва боки */
 land:Array.from({length:10},(_,f)=>make(72,30,(r,e)=>{const u=f/9,L=[];for(const s of[-1,1])for(let i=0;i<5;i++){const v=hash(i,s+57);L.push([36+s*(4+outQ(u)*(9+i*4.8)),23-outQ(u)*(i===0?11:v*7),(5.2-i*.55)*Math.min(1,.5+u*3)*(1-Math.max(0,u-.2)/.82)])}
  if(f<5){const rx=9+outQ(u)*22,ry=3+outQ(u)*5;for(let a=0;a<TAU;a+=.05)if(f<3||Math.floor(a*5)%2)r(f<2?'#ffffff':'#d9e2f4',Math.round(36+Math.cos(a)*rx),Math.round(22+Math.sin(a)*ry),2,1)}cloud(e,L)})),
 /* клубок сліду вздовж польоту */
 puff:Array.from({length:8},(_,f)=>make(20,20,(r,e)=>{const u=f/7;cloud(e,[[10-u*3,12-u*4,3.8],[13+u*2,13-u*2,3],[7-u*2,14,2.6],[11,9-u*4,2.4]].map(([x,y,q])=>[x,y,q*Math.min(1,.55+u*2)*(1-Math.max(0,u-.2)/.85)]))}))};
/* біла дуга обертання: тонша на кінці, з розривами */
const WHIRL=[0,1,2].map(d=>Array.from({length:ROLL_N},(_,i)=>make(44,44,r=>{const p=(i+.35)/ROLL_N*TAU,k=Math.sin((i+.5)/ROLL_N*Math.PI);if(k<.3)return;for(const[rad,len,w,off]of[[19,2,3,0],[16,1.3,1,.5],[20,1.6,2,Math.PI]])for(let a=0;a<len*k;a+=.04){const b=p-1.9-a-off,q=1-a/(len*k),sz=Math.max(1,Math.round(w*q));if(q<.45&&Math.floor(a*9)%2)continue;r(q>.6?'#ffffff':'#cfdcf5',Math.round(22+Math.cos(b)*rad*(d===2?1:.42)),Math.round(22+Math.sin(b)*rad),sz,sz)}})));
const
 marta=look({shirt:'#5c6d96',light:'#8c9dc4',dk:'#3f4a6d',hair:'#b85f33',shine:'#eb9c5a',hairD:'#7c3b22',scarf:TINT.sand,scarfL:'#ead7a8',scarfD:'#8e7447',girl:1});
const icon={wood:make(14,14,(r,e)=>{r('#8a5a3b',2,5,9,6);e('#d9ad76',11,8,2.5,3);r('#8a5a3b',11,8);r('#b07a4c',3,6,7,1)},true),
 stone:make(14,14,(r,e)=>{e('#928fa8',7,8,5,4);e('#c8c6da',5,6,2,2)},true),
 scrap:make(14,14,(r,e)=>{e('#d98a4e',7,7,5,5);e('#8c432f',7,7,2,2);r('#d98a4e',6,1,2,3);r('#d98a4e',6,10,2,3);r('#d98a4e',1,6,3,2);r('#d98a4e',10,6,3,2)},true),
 berry:make(14,14,(r,e)=>{e('#d93d62',5,9,3,3);e('#d93d62',9,7,3,3);r('#ff9aae',8,6);r('#54ab4f',6,2,4,2)},true),
 potato:make(14,14,(r,e)=>{e('#c99355',7,8,5,4);r('#7d542f',5,7);r('#7d542f',9,9);r('#ecc07e',6,5,3,1)},true),
 carrot:make(14,14,r=>{for(let i=0;i<7;i++)r('#f5862e',3+i,10-i,3,3);r('#ffb35c',8,4,2,2);r('#54ab4f',10,1,2,4);r('#54ab4f',11,3,3,2)},true),
 pumpkin:make(14,14,(r,e)=>{e('#ee7a24',7,8,6,5);e('#ffa03d',7,8,3,5);r('#b9561c',4,5,1,7);r('#b9561c',10,5,1,7);r('#54ab4f',6,1,2,3)},true),
 fish:make(14,14,(r,e)=>{e('#6fc3df',6,7,5,3);r('#4d93c0',10,4,3,7);r('#1d1a2e',3,6,2,2)},true),
 meal:make(14,14,(r,e)=>{e('#c9d0dc',7,9,6,3.5);e('#e0873a',7,8,4,2);r('#fff',4,3,1,3);r('#fff',8,2,1,3)},true)};
const I=fn=>make(14,14,fn,true),ui={
 hut:I(r=>{for(let i=0;i<6;i++)r(i<2?'#e08a5a':'#c2533a',6-i,1+i,2+2*i,1);r('#c98b4e',3,7,8,6);r('#e3aa6c',3,7,2,6);r('#6e4330',6,9,2,4);r('#8fd0e8',9,8,1,2)}),
 sword:I(r=>{for(let i=0;i<7;i++){r('#dfe7f2',5+i,7-i,2,2);r('#fff',5+i,7-i)}r('#ffc24d',3,7,2,2);r('#ffc24d',6,10,2,2);r('#ffc24d',4,8,3,3);r('#8a5a3b',2,10,2,2);r('#8a5a3b',1,11,2,2)}),
 axe:I(r=>{for(let i=0;i<9;i++)r('#a8693f',2+i,11-i,2,2);r('#c8c6da',6,1,5,3);r('#c8c6da',9,3,4,4);r('#fff',6,1,4,1)}),
 pick:I(r=>{for(let i=0;i<9;i++)r('#a8693f',2+i,11-i,2,2);r('#c8c6da',4,1,7,2);r('#c8c6da',11,3,2,7);r('#fff',4,1,6,1);r('#c8c6da',2,3,2,1)}),
 hand:I(r=>{r('#f2bd90',4,6,7,6);for(const x of[4,6,8,10])r('#f2bd90',x,3,1,4);r('#f2bd90',2,7,2,3);r('#d5966f',4,11,7,1)}),
 door:I(r=>{r('#8a5236',3,1,8,12);r('#b9804f',4,2,6,11);r('#8a5236',7,2,1,11);r('#ffc24d',9,7)}),
 bag:I((r,e)=>{e('#a56b3c',7,9,6,4.5);r('#c98b4e',3,5,8,4);r('#754628',4,2,1,4);r('#754628',9,2,1,4);r('#754628',5,1,4,1);r('#754628',2,8,10,1);r('#ffd36b',6,8,2,3)}),
 dash:I(r=>{r('#6fc3df',1,4,4,1);r('#6fc3df',0,7,5,1);r('#6fc3df',2,10,3,1);for(let i=0;i<4;i++){r('#fff',6+i,3+i,2,1);r('#fff',9-i,7+i,2,1)}r('#fff',9,6,3,2)}),
 fence:I(r=>{for(const x of[1,6,11]){r('#c98b4e',x,3,2,10);r('#e3aa6c',x,2,1,10)}r('#8a5a3b',0,6,14,1);r('#8a5a3b',0,10,14,1)}),
 gate:I(r=>{r('#8a5a3b',1,2,2,11);r('#8a5a3b',11,2,2,11);r('#c98b4e',3,4,8,8);for(let i=0;i<8;i++)r('#6e4330',3+i,11-i);r('#ffc24d',9,8,1,2)}),
 plot:I(r=>{r('#7a5136',1,5,12,8);for(const y of[7,10])r('#5e3b2a',2,y,10,1);r('#74c455',3,3,2,3);r('#9ddc62',8,2,3,3);r('#54ab4f',9,4,1,3)}),
 chest:I(r=>{r('#8a5236',1,6,12,7);r('#b9804f',1,3,12,4);r('#6fa0c8',3,3,1,10);r('#6fa0c8',10,3,1,10);r('#ffc24d',6,6,2,3)}),
 sprout:I((r,e)=>{r('#3f8f4a',6,6,2,6);e('#74c455',4,5,3,2);e('#9ddc62',10,4,3,2);r('#8a6844',2,12,10,1)}),
 flame:I((r,e)=>{e('#ef5d30',7,9,4,4);r('#ef5d30',6,1,2,5);e('#ffb02e',7,10,2.5,3);r('#ffe27a',6,9,2,3)}),
 rod:I(r=>{for(let i=0;i<10;i++)r('#a8693f',2+i,11-i);r('#fff',12,3,1,7);r('#ef5d60',11,9,3,3)}),
 coat:I(r=>{r('#4a7a5c',4,2,6,11);r('#4a7a5c',2,3,2,7);r('#4a7a5c',10,3,2,7);r('#6ba57a',5,2,2,10);r('#ffd36b',7,4,1,7)}),
 bed:I(r=>{r('#8a5236',1,4,2,9);r('#5f84c4',3,7,10,4);r('#f5ead2',3,6,4,2);r('#8a5236',11,10,2,3)}),
 hammer:I(r=>{for(let i=0;i<8;i++)r('#a8693f',2+i,11-i,2,2);r('#aab6c2',7,1,5,3);r('#aab6c2',9,3,4,4)})};
const blade_=(a,b,c)=>I(r=>{for(let i=0;i<7;i++){r(a,5+i,7-i,2,2);r(b,5+i,7-i)}r(c,3,7,2,2);r(c,6,10,2,2);r(c,4,8,3,3);r('#8a5a3b',2,10,2,2);r('#8a5a3b',1,11,2,2)}),
 spear_=(a,b)=>I(r=>{for(let i=0;i<9;i++)r('#a8693f',1+i,12-i,1,1),r('#8a5a3b',2+i,12-i);r(a,9,2,3,3);r(b,11,1,2,2);r(b,10,3);r('#c2533a',8,5,2,1)}),
 boot_=(a,b,c)=>I(r=>{r(a,4,2,5,8);r(b,4,2,2,7);r(a,4,8,8,3);r(b,6,8,4,1);r(c,4,11,8,1)}),
 pack_=(a,b,c)=>I(r=>{r(a,3,3,8,9);r(b,4,3,6,3);r(c,3,7,8,1);r(b,5,8,4,3);r(c,5,1,4,1);r(a,2,6,1,5);r(a,11,6,1,5)}),
 body_=(a,b,c)=>I(r=>{r(a,3,2,8,10);r(a,1,3,3,4);r(a,10,3,3,4);r(b,4,3,2,8);r(c,6,2,2,2);r(c,3,8,8,1)});
Object.assign(ui,{knife:I(r=>{for(let i=0;i<4;i++){r('#c9d0dc',6+i,6-i,2,2);r('#fff',6+i,6-i)}r('#6e4330',3,9,2,2);r('#8a5a3b',4,8,2,2)}),spear:spear_('#aab6c2','#fff'),cspear:spear_('#3fb8c9','#aef6f0'),temper:blade_('#ff9a4e','#ffe0a0','#8c432f'),
 maul:I(r=>{for(let i=0;i<8;i++)r('#a8693f',2+i,11-i,2,2);r('#77758f',5,1,7,6);r('#b4b2c6',5,1,7,2);r('#55536a',5,6,7,1)}),
 shirt:body_('#d1603d','#f08a55','#8f3d34'),vest:body_('#8a5a3b','#b9804f','#5e3b2a'),copper:body_('#b85c32','#ffb07a','#7c3a20'),steel:body_('#8c9ab0','#dfe7f2','#55606a'),
 wraps:boot_('#b9a88a','#d8c8a8','#8a7a5a'),wboots:boot_('#a8693f','#d9ad76','#6e4330'),boots:boot_('#7a5030','#a8734a','#3a2418'),mboots:boot_('#8c9ab0','#dfe7f2','#55606a'),
 pack1:pack_('#8a7a5a','#c9b98a','#5e523a'),pack2:pack_('#6b3f24','#b9804f','#3a2418'),pack3:pack_('#4a5a6a','#94a2b4','#ffc24d'),
 heart:I((r,e)=>{e('#ef5d60',4.5,5,3,3);e('#ef5d60',9.5,5,3,3);for(let i=0;i<6;i++)r('#ef5d60',2+i,6+i,10-2*i,1);r('#ffb0a8',3,4,2,2)}),
 clover:I((r,e)=>{for(const[x,y]of[[4.5,4.5],[9.5,4.5],[4.5,8.5],[9.5,8.5]])e('#54ab4f',x,y,2.5,2.2);r('#9ddc62',3,3,2,1);r('#9ddc62',8,3,2,1);r('#3f8f4a',7,8,1,5)}),bcoat:body_('#7a5038','#a3704c','#4a2c1c'),fcoat:body_('#b9c6d8','#ffffff','#8d9db5'),fboots:boot_('#b9c4d4','#ffffff','#7a8aa0'),
 nocoat:body_('#4a4256','#5c5369','#3a3346'),nohat:I((r,e)=>{e('#4a4256',7,7,5,4);r('#5c5369',4,4,5,2)}),
 hat:I((r,e)=>{e('#5a4a72',7,7.5,5.5,4);r('#5a4a72',2,1,3,5);r('#5a4a72',9,1,3,5);r('#c98aa0',3,3,1,2);r('#c98aa0',10,3,1,2);r('#8370a0',4,5,6,2);r('#ffdd55',4,7,2,1);r('#ffdd55',8,7,2,1);r('#171320',6,9,2,1);r('#3f3354',1,8,2,5);r('#3f3354',11,8,2,5)}),
 camp:I((r,e)=>{r('#6e4330',2,10,10,2);r('#8a5a3b',3,9,8,1);e('#ef5d30',7,7,3,4);r('#ffb02e',6,5,3,5);r('#ffe27a',7,7,1,3)}),map:I(r=>{r('#f5ead2',1,3,12,9);r('#d8c8a8',5,3,1,9);r('#d8c8a8',9,3,1,9);r('#6fba50',2,5,3,3);r('#4ba4c8',10,8,2,3);for(const[x,y]of[[3,10],[5,9],[7,7],[8,6]])r('#a56b3c',x,y);r('#ef5d60',9,4,2,2)}),
 full:I(r=>{for(const[x,y,a,b]of[[1,1,1,1],[12,1,-1,1],[1,12,1,-1],[12,12,-1,-1]])for(let i=0;i<4;i++){r('#fbeccb',x+a*i,y);r('#fbeccb',x,y+b*i);r('#fbeccb',x+a*i,y+b);r('#fbeccb',x+a,y+b*i)}}),
 gear:I((r,e)=>{e('#aab6c2',7,7,4.5,4.5);for(const[x,y]of[[6,1],[6,11],[1,6],[11,6]])r('#aab6c2',x,y,2,2);e('#2e2a36',7,7,1.8,1.8);r('#fff',5,4,2,1)})});
const pelt=(a,b,d)=>I((r,e)=>{e(a,7,7,4.5,4);for(const[x,y]of[[1,2],[10,2],[1,9],[10,9]])r(a,x,y,3,3);e(b,6,6,3,2.4);r(d,6,11,2,2);for(const[x,y]of[[4,4],[8,5],[5,8],[9,8]])r(d,x,y,1,2)}),NEW_ICONS={wfur:pelt('#5a4a72','#8370a0','#3f3354'),fur:pelt('#d3dceb','#ffffff','#9aa9c0'),tea:I((r,e)=>{r('#c98b4e',3,6,7,6);r('#e0a868',3,6,2,5);r('#c98b4e',10,7,2,1);r('#c98b4e',11,8,1,2);r('#c98b4e',10,10,2,1);r('#7fae4a',4,6,5,1);r('#ffffff',5,2,1,3);r('#ffffff',8,1,1,3)}),bandage:I(r=>{r('#f5ead2',2,4,10,6);r('#d8c8a8',2,8,10,2);r('#ef5d60',6,5,2,4);r('#ef5d60',5,6,4,2)}),whet:I(r=>{r('#77758f',2,6,10,5);r('#b4b2c6',2,5,10,2);r('#fff',4,5,4,1);r('#ffc24d',10,2,1,3);r('#ffc24d',9,3,3,1)}),herb:I((r,e)=>{r('#3f8f4a',6,6,2,7);e('#74c455',4,6,3,2);e('#9ddc62',10,5,3,2);r('#fff1a8',6,2,3,3)}),tonic:I((r,e)=>{r('#c9d0dc',5,1,4,3);e('#aef0dc',7,9,4,4);e('#4fc9a0',7,10,3,3)}),resin:I((r,e)=>{e('#e8962e',7,9,4,4);r('#e8962e',6,2,2,5);r('#ffd36b',5,8,2,2)}),hide:I(r=>{r('#a3704c',3,3,8,8);for(const[x,y]of[[1,1],[11,1],[1,11],[11,11]])r('#a3704c',x,y,2,2);r('#c99a70',5,5,4,4)}),coal:I((r,e)=>{e('#2e2a36',7,8,5,4);r('#6a6478',4,6,3,2)}),parts:I((r,e)=>{e('#94a2b4',6,8,4,4);e('#2e2a36',6,8,1.5,1.5);r('#d98a4e',9,2,3,6);r('#94a2b4',5,2,2,2);r('#94a2b4',1,7,2,2)})};
const NAMES={wood:'дерево',stone:'камінь',scrap:'брухт',berry:'ягоди',potato:'картопля',carrot:'морква',pumpkin:'гарбуз',fish:'риба',meal:'юшка',herb:'трави',tonic:'відвар',resin:'смола',hide:'шкура',coal:'вугілля',parts:'деталі',bandage:'бинт',tea:'чай',wfur:'вовчина',fur:'біле хутро',whet:'точило',copper:'мідь',iron:'залізо',crystal:'кришталь'};
for(const[k,o]of Object.entries(ORE))icon[k]=make(14,14,(r,e)=>{if(k==='crystal'){r(o.c[0],4,3,5,10);r(o.c[1],5,1,3,11);r(o.c[2],5,3,1,4);r(o.c[0],9,7,3,6)}else{e(o.c[0],7,8,5,4);e(o.c[1],6,7,3,2.5);r(o.c[2],5,6,2,1)}},true);
Object.assign(icon,NEW_ICONS);
const ITEMS=Object.keys(NAMES);
const CROPS={potato:{n:'Картопля',t:45,give:2,lvl:1},carrot:{n:'Морква',t:75,give:3,lvl:2},pumpkin:{n:'Гарбуз',t:130,give:3,lvl:4}};
