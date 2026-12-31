'use strict';
/* ---------- малювання ---------- */
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
/* view: розмір поля в ігрових пікселях; полотно щільніше в SS разів, тому рух плавний, а пікселі на вигляд ті самі */
const view={w:0,h:0};let SS=1;
const snap=v=>Math.round(v*SS)/SS,resetView=()=>g.setTransform(SS,0,0,SS,0,0);
const img=(i,x,y)=>g.drawImage(i,snap(x),snap(y));
/* пляма під предметом: теж із пікселів, готова картинка на кожен розмір */
const blotC=new Map(),shadow=(x,y,rx,ry)=>{rx=Math.max(1,Math.round(rx*2)/2);ry=Math.max(1,Math.round(ry*2)/2);const k=rx*100+ry;let c=blotC.get(k);if(!c)blotC.set(k,c=make(Math.ceil(rx)*2+2,Math.ceil(ry)*2+2,(r,e,x)=>{e('#1b2850',Math.ceil(rx)+1,Math.ceil(ry)+1,rx,ry)}));const a=g.globalAlpha;g.globalAlpha=a*.26;g.drawImage(c,Math.round(x)-(c.width>>1),Math.round(y)-(c.height>>1));g.globalAlpha=a};
function drawActor(set,x,y,dx,dy,frame){const d=dy>0?0:dy<0?1:2;foot_(x+9,y+20,6.5,2.6);x-=1;y-=3;
 if(d===2&&dx<0){g.save();g.translate(snap(x)+20,snap(y));g.scale(-1,1);g.drawImage(set[d][frame],0,0);g.restore()}else img(set[d][frame],x,y)}
/* удар у ривку. Кадри дуги малюються один раз на напрямок і зброю: клинок і молот тягнуть серп, спис коле вперед */
const SLASH_N=7,slashC=new Map();
function slashArt(dir,i,wp){const key=[dir,i,wp.reach,wp.arc,wp.ic[0]].join();let c=slashC.get(key);if(c)return c;const R_=wp.reach,half=R_+6,ang=dir*TAU/16,u=(i+.5)/SLASH_N,cold=wp.ic==='cspear',C=cold?['#ffffff','#c9f0fa','#6fc3df']:['#ffffff','#ffe9b0','#f0913f'];
 c=make(half*2,half*2,r=>{const p=(a,d,s,col)=>r(col,Math.round(half+Math.cos(a)*d),Math.round(half+Math.sin(a)*d*.86),s,s);
  if(wp.arc>.5){/* укол: промінь і дві риски */const tip=R_*Math.min(1,.45+u*1.1),tail=R_*Math.max(0,u*1.25-.35);for(let d=tail;d<tip;d+=.7){const q=(d-tail)/(tip-tail+.01),w=q>.85?1:Math.ceil(3*q);for(let o=-w;o<=w;o++)if(Math.abs(o)<2||(d*1.3|0)%5<4)p(ang+o/Math.max(8,d),d,1,Math.abs(o)<w*.4?C[0]:Math.abs(o)<w?C[1]:C[2]);if(q<.7&&(d|0)%6<4)for(const o of[-6,6])p(ang+o/Math.max(9,d),d,1,C[1])}return}
  const full=wp.arc===-1,span=full?TAU:3.9,from=ang-span/2,head=from+span*Math.min(1,u*1.35),len=(full?3.4:2.5)*Math.sin(Math.min(1,u*1.1)*Math.PI*.86+.25);
  for(let a=0;a<len;a+=.02){const q=1-a/len,b=head-a;if(b<from)break;const w=Math.sin(Math.min(1,q*1.15)*Math.PI*.55)*8*q;for(let o=0;o<w;o+=.8){if(q<.35&&(Math.floor(a*11)+(o|0))%2)continue;p(b,R_-o,1,o<1.6?C[0]:o<w*.6?C[1]:C[2])}}});slashC.set(key,c);return c}
function drawDash(x,y){const d=dashHit;if(!d)return;const u=clamp(1-d.t/DASH_T,0,.999),wp=d.wp,im=slashArt(((Math.round(d.a/TAU*16)%16)+16)%16,u*SLASH_N|0,wp),z=roll>0?rollAt(clamp((rollK()-.12)/.72,0,1)).z*.5:0,cx=x+9,cy=y+13-z;img(im,cx-im.width/2,cy-im.height/2);
 const thrust=wp.arc>.5,a=thrust?d.a:d.a+((wp.arc===-1?TAU:3.9)*(Math.min(1,u*1.35)-.5));g.save();g.translate(snap(cx),snap(cy));g.rotate(a+Math.PI/4);const o=thrust?Math.sin(u*Math.PI)*7:5;g.drawImage(ui[wp.ic],o*.7,-14-o*.7);g.restore()}
/* перекид: замах тілом, сальто по дузі, приземлення й випрямлення. За героєм лишаються напівпрозорі сліди й біла дуга */
const RD=()=>face.y>0?0:face.y<0?1:2;
function rollAt(q){return{i:clamp(q*ROLL_N|0,0,ROLL_N-1),z:Math.sin(q*Math.PI)*15}}
function drawRoll(set,x,y){const k=roll>0?rollK():1,d=RD(),air=k>=.12&&k<.84,q=clamp((k-.12)/.72,0,1),{i,z}=rollAt(q),flip=d===2&&face.x<0;
 const at=(im,px,py)=>{g.save();g.translate(snap(px),snap(py));if(flip)g.scale(-1,1);g.drawImage(im,-im.width/2,-im.height/2);g.restore()};
 shadow(x+9,y+20,6-z*.18,2.5-z*.07);
 if(!air)return at(set.crouch[d][k<.06||roll<=0&&land<.07?0:1],x+9,y+9.5);
 for(const b of[3,2,1]){const p=q-b*.1;if(p<0)continue;const o=rollAt(p);g.globalAlpha=.34-b*.08;at(set.ghost[d][o.i],x+9-rollV.x*b*6.5,y+11-o.z-rollV.y*b*6.5)}
 g.globalAlpha=.85;at(WHIRL[d][i],x+9,y+11-z);g.globalAlpha=1;at(set.roll[d][i],x+9,y+11-z)}
function drawHero(){const set=heroSet(),x=S.p.x,y=S.p.y,fr=moving?Math.floor(walk)%4:0,idle=!moving&&Math.sin(clock*3)>.6?1:0;
 const tool=()=>{if(swing<=0||!tk)return;const k=1-swing/.26,ease=1-(1-k)**3,base=Math.atan2(face.y,face.x),a=base-1.7+ease*3;g.save();g.translate(Math.round(x+9),Math.round(y+13));
  g.lineWidth=4;g.strokeStyle='rgba(255,246,216,'+(.55*(1-k))+')';g.beginPath();g.arc(0,0,16,Math.max(base-1.7,a-1.6),a);g.stroke();g.rotate(a+Math.PI/4);g.drawImage(ui[tk],2,-14);g.restore()};
 const lunge=swing>0?Math.round(Math.sin((1-swing/.26)*Math.PI)*3):0;
 if(face.y<0)tool();
 if(hurt>0&&Math.floor(clock*20)%2)g.globalAlpha=.35;
 if(dashHit&&dashHit.a<-.4&&dashHit.a>-2.7)drawDash(x,y);const over_=()=>{if(dashHit&&!(dashHit.a<-.4&&dashHit.a>-2.7))drawDash(x,y)};
 if(roll>0||land>0){drawRoll(set,x,y);g.globalAlpha=1;over_();return}
 const hx=x+face.x*lunge,hy=y+face.y*lunge-idle;drawActor(set,hx,hy,face.x,face.y,fr);
 if(face.y>0&&!moving&&clock%3.4<.13){for(const ex of[6,10]){R('#ecbd94',hx+ex,hy+5,2,1);R('#7a4d38',hx+ex,hy+5,2,1)}}g.globalAlpha=1;
 if(face.y>=0)tool();over_()}
/* чи ховає об'єкт (прямокутник зображення, base = лінія глибини) героя або ворога */
const hides=(x,y,w,h,base)=>{const over=(a,b,c,d,feet)=>feet<base&&a+c>x&&a<x+w&&b+d>y&&b<y+h;return over(S.p.x+3,S.p.y+2,12,20,S.p.y+20)||foes.some(f=>over(f.x-8,f.y-10,16,16,f.y+8))};
const ghost=(on,a,fn)=>{if(on)g.globalAlpha=a;fn();g.globalAlpha=1};
/* картинка й зсув для всього, крім дерев */
const nodeArt=n=>n.k==='wreck'?[scrapS,-3,-3]:ORE[n.k]?[oreImg[n.k],-3,-3]:{rock:[n.k==='rock'?rockOf(n):rock,-3,-3],bush:[bush,-2,0],scrap:[scrapS,-3,-3],crate:[crate,-1,-2]}[n.k];
function drawNode(n){if(n.back){if(n.k==='tree'||n.k==='resin')img(stump,n.x,n.y+3);if(n.k==='bush')img(bushEmpty,n.x-2,n.y);return}
 const sh=n.hit>0?Math.sin(n.hit*70)*2:0;
 if(n.k==='herb'){const s=Math.round(Math.sin(clock*2+n.x));img(icon.herb,n.x+1+s,n.y+2);if(Math.sin(clock*3+n.y)>.85)R('#fff',n.x+8,n.y,1,3);return}
 if(n.k==='wreck'){foot_(n.x+8,n.y+14,10,3);img(scrapS,n.x-3+sh,n.y-3);img(icon.parts,n.x+1+sh,n.y-6);return}
 if(n.k==='tree'||n.k==='resin'){foot_(n.x+12,n.y+13,15,5);const sway=Math.round(Math.sin(clock*1.3+n.x*.1)*1.2+sh),t=treeOf(n),X=n.x+8-TX,Y=n.y+14-TY;img(t.trunk,X+Math.round(sh/2),Y);const cover=hides(X+9,Y+4,30,36,n.y+14);n.fade=(n.fade??1)+((cover?.3:1)-(n.fade??1))*.2;ghost(true,n.fade,()=>img(t.crown,X+sway,Y));if(n.k==='resin'){R('#c9722a',n.x+5,n.y-3,4,9);R('#f0a03a',n.x+6,n.y-3,2,8);R('#ffe08a',n.x+6,n.y-2,1,3)}}
 else{foot_(n.x+8,n.y+14,10,3);const s=nodeArt(n);img(s[0],n.x+s[1]+sh,n.y+s[2]);if(ORE[n.k]&&Math.sin(clock*3+n.x)>.85){R('#fff',n.x+11,n.y,1,5);R('#fff',n.x+9,n.y+2,5,1)}if(n.k==='crate'&&Math.sin(clock*4+n.x)>.7)R('#fff',n.x+13,n.y-3,2,2)}}
const duskK=()=>clamp((S.t-DAY+35)/35,0,1),shade=document.createElement('canvas');
function drawFx(){for(const f of fx){const L=FX[f.k],im=L[Math.min(L.length-1,f.t/f.T*L.length|0)];g.save();g.translate(Math.round(f.x),Math.round(f.y));if(f.flip)g.scale(-1,1);g.drawImage(im,f.k==='kick'?-44:-im.width/2,f.k==='puff'?-12:-23);g.restore()}for(const p of parts){const s=p.puff?Math.ceil(p.s*Math.min(1,p.t*4)):p.s;R(p.c,p.x-(p.puff?s/2:0),p.y-(p.puff?s/2:0),s,s)}g.font='bold 9px ui-monospace,Menlo,monospace';g.textAlign='center';
 for(const t of texts){g.globalAlpha=Math.min(1,t.t*2);const w=g.measureText(t.s).width;if(t.img)g.drawImage(t.img,Math.round(t.x-w/2-14),Math.round(t.y-11));g.fillStyle='#171320';g.fillText(t.s,t.x+1,t.y+1);g.fillStyle=t.c;g.fillText(t.s,t.x,t.y)}g.globalAlpha=1}
function drawWorld(cw,ch,jx,jy){const C_=cine?cineCam():S.p,/* камера зсунута від героя на ціле число: округлюються разом, герой не тремтить */cx=clamp(snap(C_.x)+9-(cw>>1),0,W*T-cw),cy=clamp(snap(C_.y)+11-(ch>>1)-(titled?ch*.2|0:0),-80,H*T-ch+90);cam.x=cx;cam.y=cy;R('#31543a',0,0,cw,ch);g.translate(-cx+jx,-cy+jy);drawGround(cx,cy,cw,ch);
  if(cy<0)for(let row=0;row<4;row++)for(let x=(cx/24|0)*24-24+(row%2)*12;x<cx+cw+24;x+=24){const y=-78+row*17+hash(x,row)*7;img(TREES[3][(x/24+row)%3|0].crown,x-12,y-12)}
  for(const p of prints){g.globalAlpha=Math.min(.55,p.t/5);R('#9fb0c9',p.x-1,p.y-1,3,2)}g.globalAlpha=1;
  drawWater(cx,cy,cw,ch);
  drawBloom(cx,cy,cw,ch);const plots_=beds();for(const q of plots_)drawPlot(q,q.i);
  const vis=(x,y)=>x>cx-60&&x<cx+cw+60&&y>cy-70&&y<cy+ch+70,list=[],{nodes,deco}=inArea(cx-60,cy-70,cx+cw+60,cy+ch+70);
  for(const q of plots_)if(q.o[q.i]&&vis(q.x,q.y))list.push([q.y+13,()=>drawCrop(q)]);if(vis(SCARE.x,SCARE.y)&&!builtAt(SCARE.x/T|0,SCARE.y/T|0))list.push([SCARE.y+1,drawScare]);
  drawShades(cx,cy,cw,ch,nodes,vis);drawFelled(list);drawReeds(list,vis);drawFinal(list,vis);
  for(const d of deco)if(vis(d.x,d.y))list.push([d.y+d.img.height-6,()=>img(d.img,d.x+Math.sin(clock*1.6+d.p)*.8,d.y)]);
  for(const n of nodes)if(vis(n.x,n.y))list.push([n.y+14,()=>drawNode(n)]);
  for(const b of ruins)if(b.x<cx+cw&&b.x+b.w>cx&&b.y-30<cy+ch&&b.y+b.h>cy)list.push([b.y+b.h,()=>ghost(hides(b.x,b.y-14,b.w,b.h+14,b.y+b.h),.45,()=>img(b.img,b.x-2,b.y-22))]);
  for(const b of walls)if(vis(b.x+b.w/2,b.y+b.h/2))list.push([b.y+b.h,()=>img(b.img,b.x-1,b.y-10)]);
  for(const p of POIS)if(p.x>cx-50&&p.x<cx+cw+50&&p.y>cy-20&&p.y<cy+ch+90)list.push([p.y+6,()=>drawPoi(p)]);
  foeTelegraphs(list);drawBuildings(list,vis);
  list.push([house.y+94,drawHouse]);
  list.push([fire.y+6,()=>{drawFire(fire.x,fire.y,S.fuel>110?2:S.fuel>40?1:0,S.fuel>0)}]);
  if(S.kf){const q=S.kf;list.push([q.y+4,()=>{drawFire(q.x,q.y,q.t>15?1:0)}])}
  if(S.home>=GUEST){const M=martaPos;list.push([M.y+20,()=>{drawActor(marta,M.x,M.y,M.d,M.v,M.w?Math.floor(M.s/5)%4:0);drawBubble(M.x,M.y)}])}
  for(const f of foes)list.push([f.y+8,()=>drawFoe(f)]);
  for(const b of S.bags)list.push([b.y+6,()=>{shadow(b.x,b.y+5,8,3);img(ui.bag,b.x-7,b.y-8+Math.round(Math.sin(clock*4)));if(Math.sin(clock*5)>.5){R('#fff',b.x+5,b.y-11,1,5);R('#fff',b.x+3,b.y-9,5,1)}}]);
  list.push([S.p.y+20,drawHero]);
  list.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  if(fishing){const m=center();g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(m.x,m.y-6);g.lineTo(fishing.x,fishing.y);g.stroke();R('#ef5d60',fishing.x-2,fishing.y-2+Math.sin(clock*5),4,4);if(fishing.bite>0){R('#171320',m.x-4,m.y-36,8,16);R('#ffc24d',m.x-2,m.y-34,4,8);R('#ffc24d',m.x-2,m.y-24,4,3)}}
  const snowy=inSnow(),reg_=regionAt(S.p.x+9,S.p.y+16),dayK=1-clamp((S.t-DAY+35)/35,0,1);if(!snowy)ambient(reg_,cx,cy,cw,ch,!night());
  drawFog(cx,cy,cw,ch);drawFx();resetView();
  if(vignette.width!==cw||vignette.height!==ch){vignette.width=cw;vignette.height=ch;const v=vignette.getContext('2d'),gr=v.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.45,cw/2,ch/2,Math.hypot(cw,ch)*.58);gr.addColorStop(0,'#10204000');gr.addColorStop(1,'#10183a80');v.fillStyle=gr;v.fillRect(0,0,cw,ch)}img(vignette,0,0);drawMood(reg_,cw,ch);if(dayK>0){if(!snowy)drawClouds(cx,cy,cw,ch,dayK);if(reg_==='forest'&&!lowFx){g.globalCompositeOperation='lighter';g.globalAlpha=dayK*(.13+.04*Math.sin(clock*.6));for(let i=0;i<2;i++)g.drawImage(shafts,Math.round((((i*300-cx*.6)%600)+600)%600-240),0,260,ch);g.globalAlpha=1;g.globalCompositeOperation='source-over'}}
  const dusk=clamp((S.t-DAY+35)/35,0,1),dawn=clamp((S.t)/12,0,1);
  if(dusk>0&&dusk<1)R('rgba(255,120,50,'+(.22*Math.sin(dusk*Math.PI))+')',0,0,cw,ch);
  if(dawn<1&&S.day>1)R('rgba(255,170,190,'+(.25*(1-dawn))+')',0,0,cw,ch);
  if(snowy||storm>0)snowfall(cw,ch,cx,cy);drawFalling(cw,ch,cx,cy);drawRays(cw,ch);
  if(dusk){const fl=Math.sin(clock*11)*1.6+Math.sin(clock*7.3)*1.2,L=[[S.p.x+9-cx,S.p.y+12-cy,S.lamp?98:46,S.lamp?.9:.5]],fl_=finLight(cx,cy);if(fl_)L.push(fl_);const n0=L.length;if(S.fuel>0)L.push([fire.x-cx,fire.y-cy-6,96+fl,.9]);if(S.kf)L.push([S.kf.x-cx,S.kf.y-cy-4,74+fl,.88]);for(const q of builtFires())L.push([q.x-cx,q.y-cy-4,84+fl,.88]);for(const p of POIS)if(p.kind==='camp'&&S.found[p.id])L.push([p.x-cx,p.y-cy-4,80+fl,.88]);
   const fires=L.length;for(const[a,b,c,d]of houseLights())L.push([house.x+a-cx,house.y+b-cy,c,d]);
   nightVeil(cw,ch,snowy?'26,36,92':reg_==='ruins'?'30,14,58':'16,18,66',(snowy?.6:.7)*dusk,L);g.globalCompositeOperation='lighter';
   if(fl_)glow(fl_[0],fl_[1],fl_[2]*.8,'rgba(255,214,120,'+(.26*dusk)+')');for(let i=n0;i<fires;i++)glow(L[i][0],L[i][1],L[i][2]*.8,'rgba(255,96,36,'+(.3*dusk)+')');
   for(const[a,b,c]of houseLights())glow(house.x+a-cx,house.y+b-cy,c*.7,'rgba(255,190,90,'+(.5*dusk)+')');
   glow(S.p.x+9-cx,S.p.y+12-cy,S.lamp?88:40,S.lamp?'rgba(110,200,210,'+(.26*dusk)+')':'rgba(90,100,160,'+(.16*dusk)+')');
   if(!snowy&&reg_!=='ruins')for(let i=0;i<(lowFx?6:14);i++){const x=hash(i,5)*cw+Math.sin(clock*.7+i)*16,y=hash(5,i)*ch+Math.cos(clock*.9+i*2)*12;if(Math.sin(clock*2+i*4)>.2){glow(x,y,6,'rgba(255,210,90,'+(.5*dusk)+')');R('rgba(255,236,160,'+dusk+')',x,y,1,1)}}
   for(const n of inArea(cx,cy,cx+cw,cy+ch).nodes)if(n.k==='crystal'&&!n.back)glow(n.x+8-cx,n.y+6-cy,22,'rgba(60,220,230,'+(.45*dusk)+')');
   g.globalCompositeOperation='source-over';
   for(const f of foes)if(like(f)==='wolf'&&!f.big){R(f.kind==='wolf'?'#ffdd55':'#7fe0ff',f.x-cx+(f.x>S.p.x+9?-8:6),f.y-cy-9,2,2)}}}
/* сніг: тихий або хуртовина з білою пеленою */
function snowfall(cw,ch,cx,cy){const k=clamp(Math.min(storm/2,(20-storm)/2+.2),0,1)*(storm>0?1:0),n=34+Math.round(150*k),v=k?150:14,f=k?120:26;
 if(k){R('rgba(228,237,247,'+.26*k+')',0,0,cw,ch);const gr=g.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.22,cw/2,ch/2,Math.hypot(cw,ch)*.5);gr.addColorStop(0,'rgba(236,243,250,0)');gr.addColorStop(1,'rgba(236,243,250,'+.8*k+')');g.fillStyle=gr;g.fillRect(0,0,cw,ch)}
 for(let i=0;i<n;i++){const z=.6+hash(i,31)*.8,x=(((hash(i,12)*cw*1.4-clock*v*z-cx*.9+Math.sin(clock*1.3+i)*6)%(cw+20))+cw+20)%(cw+20)-10,y=(((hash(12,i)*ch*1.4+clock*f*z-cy*.9)%(ch+20))+ch+20)%(ch+20)-10,s=z>1.1?2:1;R(i%5?'#ffffff':'#b7c8e0',x,y,k&&s>1?5:s,s)}}
/* іній по краях екрана, коли тепла майже немає */
let frostC=null;
function drawFrost(cw,ch){const k=clamp((18-S.warm)/14,0,1);if(!k)return;if(!frostC||frostC.width!==cw||frostC.height!==ch)frostC=make(cw,ch,r=>{for(let y=0;y<ch;y+=2)for(let x=0;x<cw;x+=2){const d=Math.min(x,y,cw-x,ch-y),q=hash(x,y),lim=12+noise(x,y,18)*30;if(d<lim&&q>d/lim*.95)r(q>.7?'#ffffff':'#cfe6f5',x,y,2,2)}});
 g.globalAlpha=k*(.8+Math.sin(clock*3)*.1);g.drawImage(frostC,0,0);g.globalAlpha=1}
function draw(cw,ch){resetView();g.imageSmoothingEnabled=false;
 const jx=shake>0?Math.round((Math.random()-.5)*4):0,jy=shake>0?Math.round((Math.random()-.5)*4):0;
 SCENES[S.scene].draw(cw,ch,jx,jy);
 drawFrost(cw,ch);
 if(hurt>0)R('rgba(230,40,60,'+hurt+')',0,0,cw,ch);drawGuide(cw,ch);if(fade>0)R('rgba(12,8,18,'+fade+')',0,0,cw,ch)}
