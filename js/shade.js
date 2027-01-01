'use strict';
/* ---------- тіні. Сонце завжди згори ліворуч, тому кожна тінь лягає праворуч і вниз.
   Силует ділиться на ті самі пікселі, що й малюнок. Усі тіні йдуть в один шар: де вони перетинаються, темніше не стає ---------- */
const SUN_X=.6,SUN_Y=.36,SHADE='#1b2850',shadeC=new WeakMap(),shLayer=document.createElement('canvas'),shx=shLayer.getContext('2d');
/* castOn: тіні вже лежать у шарі, тож круглі плями під ногами не потрібні */
let castOn=false;
const foot_=(x,y,rx,ry)=>{if(!castOn)shadow(x,y,rx,ry)};
/* силует, нахилений від сонця; foot: рядок малюнка, що стоїть на землі */
function shadeOf(im,foot,flip){let m=shadeC.get(im);if(!m)shadeC.set(im,m={});const k=foot+(flip?'f':'');if(m[k])return m[k];const w=im.width,H_=Math.ceil(foot*SUN_Y)+1;
 return m[k]=make(w+Math.ceil(foot*SUN_X)+1,H_,(r,e,x)=>{for(let y=0;y<H_;y++){const h=Math.round(y/SUN_Y),sy=foot-h;if(sy<0)break;x.save();x.translate(Math.round(h*SUN_X),y);if(flip){x.translate(w,0);x.scale(-1,1)}x.drawImage(im,0,sy,w,1,0,0,w,1);x.restore()}x.globalCompositeOperation='source-in';r(SHADE,0,0,999,999)})}
/* будівля: нижня частина, витягнута вбік */
function shadeBox(im,foot,rows,len){let m=shadeC.get(im);if(!m)shadeC.set(im,m={});return m.box||(m.box=make(im.width+len,rows+Math.ceil(len*SUN_Y)+1,(r,e,x)=>{for(let i=0;i<=len;i++)x.drawImage(im,0,foot-rows,im.width,rows,i,Math.round(i*SUN_Y),im.width,rows);x.globalCompositeOperation='source-in';r(SHADE,0,0,999,999)}))}
/* дерево цілком: стовбур і крона одним силуетом */
const treeWhole=t=>t.whole||(t.whole=make(t.trunk.width,t.trunk.height,(r,e,x)=>{x.drawImage(t.trunk,0,0);x.drawImage(t.crown,0,t.lift||0)}));
const OAK={get trunk(){return oakArt.trunk},get crown(){return oakArt.crown},lift:-16};
function drawShades(cx,cy,cw,ch,nodes,vis){castOn=!lowFx;if(!castOn)return;const ox=Math.floor(cx),oy=Math.floor(cy),W_=cw+2,H_=ch+2;if(shLayer.width!==W_||shLayer.height!==H_){shLayer.width=W_;shLayer.height=H_}else shx.clearRect(0,0,W_,H_);
 const put=(c,x,y)=>{x=Math.round(x)-ox;y=Math.round(y)-oy;if(x<W_&&y<H_&&x+c.width>0&&y+c.height>0)shx.drawImage(c,x,y)},cast=(im,x,y,foot,flip)=>put(shadeOf(im,foot,flip),x,y+foot),
  box=(x,y,w,h,n)=>{shx.fillStyle=SHADE;for(let i=1;i<=n;i++)shx.fillRect(Math.round(x-ox+i),Math.round(y-oy+i*SUN_Y),w,h)};
 for(const n of nodes){if(n.back)continue;if(n.k==='tree'||n.k==='resin')cast(treeWhole(treeOf(n)),n.x+8-TX,n.y+14-TY,TY);
  else if(n.k==='herb')continue;else{const im=nodeArt(n);cast(im[0],n.x+im[1],n.y+im[2],im[0].height-3)}}
 for(const b of ruins)box(b.x,b.y,b.w,b.h,9);for(const b of walls)if(vis(b.x+b.w/2,b.y+b.h/2))box(b.x,b.y+4,b.w,b.h-4,6);
 for(const b of S.built)if(b.k!=='bed'&&b.k!=='fire'&&vis(b.x*T,b.y*T)){const a=builtArt(b);cast(a[0],b.x*T+a[1],b.y*T+a[2],a[0].height-2)}
 for(const p of POIS)if(vis(p.x,p.y)||p.id==='oak'||p.id==='tower'){const x=p.x,y=p.y;if(p.kind==='camp')cast(tent,x-34,y-20,26);else if(p.id==='oak')cast(treeWhole(OAK),x-48,y-96,102);else if(p.id==='tower')cast(towerImg,x-20,y-70,74);
  else if(p.id==='stones')for(let a=0;a<6;a++)cast(stoneImg,x+Math.cos(a*1.05)*30-6,y+Math.sin(a*1.05)*20-18,20);else if(p.kind==='mark'&&p.id!=='den')cast(stoneImg,x-7,y-42,21);else if(p.kind!=='mark')cast(chestImg[S.opened[p.id]?1:0],x-9,y-9,14)}
 put(shadeBox(houseImg(S.home),120,34,24),house.x+HX,house.y+HY+120-34);
 if(vis(SCARE.x,SCARE.y)&&!builtAt(SCARE.x/T|0,SCARE.y/T|0))cast(scareArt,SCARE.x-15,SCARE.y-38,38);
 for(const f of foes)if(f.st!=='spawn'){const sp=foeFrame(f),left=f.st==='lunge'||f.st==='windup'||f.raid&&raid?f.dx<0:f.x>S.p.x+9;cast(sp,f.x+(-sp.width/2|0),f.y+(-sp.height*.65|0),sp.height-2,left)}
 const actor=(set,x,y,dx,dy,fr)=>{const d=dy>0?0:dy<0?1:2;cast(set[d][fr],x-1,y-3,23,d===2&&dx<0)};
 folkShade(cast,put,actor,vis);smithShade(cast,put,actor,vis);
 if(S.home>=GUEST){const M=martaPos;actor(marta,M.x,M.y,M.d,M.v,M.w?Math.floor(M.s/5)%4:0)}
 if(roll<=0&&land<=0)actor(heroSet(),S.p.x,S.p.y,face.x,face.y,moving?Math.floor(walk)%4:0);
 g.globalAlpha=.34*(1-.6*duskK());g.drawImage(shLayer,ox,oy);g.globalAlpha=1}
