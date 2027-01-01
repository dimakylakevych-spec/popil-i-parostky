'use strict';
/* ---------- дослідження: туман, орієнтири, скрині, мапа ---------- */
const FOG=64,FW=Math.ceil(W*T/FOG),FH=Math.ceil(H*T/FOG),fogC=document.createElement('canvas');fogC.width=FW;fogC.height=FH;
let fogKey='',fogDirty=true;
function reveal(x,y){const key=(x/32|0)+','+(y/32|0);if(key===fogKey)return;fogKey=key;const R_=S.relics.lens?3.9:2.8,a=S.seen.split('');let n=0;
 for(let j=Math.max(0,(y/FOG-R_|0));j<=Math.min(FH-1,y/FOG+R_);j++)for(let i=Math.max(0,(x/FOG-R_|0));i<=Math.min(FW-1,x/FOG+R_);i++)if(a[j*FW+i]!=='1'&&Math.hypot(i+.5-x/FOG,j+.5-y/FOG)<=R_){a[j*FW+i]='1';n++}
 if(n){S.seen=a.join('');fogDirty=true}}
function drawFog(cx,cy,cw,ch){if(fogDirty){fogDirty=false;const x=fogC.getContext('2d'),im=x.createImageData(FW,FH);for(let i=0;i<FW*FH;i++)im.data.set([18,14,30,S.seen[i]==='1'?0:238],i*4);x.putImageData(im,0,0)}
 /* усе навколо вже відкрите: туману в кадрі немає */
 let hid=false;for(let j=Math.max(0,(cy/FOG|0)-1),J=Math.min(FH-1,((cy+ch)/FOG|0)+1);j<=J&&!hid;j++)for(let i=Math.max(0,(cx/FOG|0)-1),I_=Math.min(FW-1,((cx+cw)/FOG|0)+1);i<=I_;i++)if(S.seen[j*FW+i]!=='1'){hid=true;break}if(!hid)return;
 const top=Math.max(0,cy);g.imageSmoothingEnabled=true;g.drawImage(fogC,cx/FOG,top/FOG,cw/FOG,(cy+ch-top)/FOG,cx,top,cw,cy+ch-top);g.imageSmoothingEnabled=false}
const tent=make(34,28,r=>{for(let i=0;i<22;i++){r('#8c6a48',17-i*.7|0,4+i,(i*1.4|0)+1,1);r('#a98560',17-i*.7|0,4+i,(i*.7|0)+1,1)}r('#3a2a24',13,17,8,9);r('#6e4330',16,1,2,5)},true);
const chestImg=[0,1].map(open_=>make(18,16,r=>{r('#8a5236',2,6,14,8);r(open_?'#3a2226':'#b9804f',2,open_?5:3,14,4);if(open_)r('#b9804f',2,1,14,3);r('#aab6c2',4,3,2,11);r('#aab6c2',12,3,2,11);r('#ffc24d',8,7,3,3)},true));
const stoneImg=make(12,22,r=>{r('#77758f',2,4,8,17);r('#9896b0',3,2,5,8);r('#55536a',7,10,3,11);r('#6fc3df',4,9,2,5)},true);
const towerImg=make(40,76,r=>{for(let y=6;y<74;y+=1){const hw=4+(y/6|0);r('#6a7686',20-hw,y,2,1);r('#6a7686',18+hw,y,2,1);if(y%10<2)r('#94a2b4',20-hw,y,hw*2,1);r('#55606a',20-hw+(y%20<10?y%10*hw/5:(10-y%10)*hw/5)|0,y,2,1)}r('#ff4d4d',19,2,3,4)},true);
const denImg=make(78,60,(r,e)=>{e('#66647c',38,34,35,22);e('#8c8aa3',32,28,26,17);e('#77758f',56,38,16,14);e('#b4b2c6',26,22,13,8);e('#171320',39,42,14,13);r('#171320',25,42,28,12);e('#2a2438',39,45,10,9);for(const[x,y,a,b]of[[26,15,15,5],[42,19,13,5],[58,27,9,4],[14,25,9,4]]){e('#c3d0e2',x,y+2,a,b);e('#ffffff',x-1,y,a,b)}for(const x of[29,34,43,48]){r('#d9f2fb',x,30+(x%3),2,6);r('#ffffff',x,30+(x%3),1,4)}e('#ffffff',12,54,11,4);e('#ffffff',66,54,11,4);r('#f5ead2',30,54,6,2);r('#f5ead2',45,55,5,2)},true);
function drawPoi(p){const x=p.x,y=p.y;
 if(p.kind==='camp'){foot_(x-16,y+6,18,5);img(tent,x-34,y-20);drawFire(x,y+2,1,!!S.found[p.id])}
 else if(p.kind==='mark'){if(p.id==='stones')for(let a=0;a<6;a++)img(stoneImg,x+Math.cos(a*1.05)*30-6,y+Math.sin(a*1.05)*20-18);
  else if(p.id==='oak'){foot_(x,y+8,34,11);img(oakArt.trunk,x-48,y-96);ghost(hides(x-40,y-108,80,78,y+6),.4,()=>img(oakArt.crown,x-48+Math.sin(clock*.8),y-112))}
  else if(p.id==='tower'){foot_(x,y+4,18,5);img(towerImg,x-20,y-70)}
  else if(p.id==='den')img(denImg,x-38,y-46);
  else{shadow(x,y+8,20,6);for(const[dx,dy]of[[-18,-8],[-2,-10],[-10,-22]])img(ROCKS.moss[dx%2?1:0],x+dx,y+dy);img(stoneImg,x-7,y-42)}}
 else{const done=S.opened[p.id];img(chestImg[done?1:0],x-9,y-9);if(!done&&Math.sin(clock*4+p.x)>.3){const c=p.kind==='relic'?'#8ff0ea':'#fff';R(c,x+6,y-12,1,5);R(c,x+4,y-10,5,1)}}}
function poiTarget(m){const p=POIS.find(p=>p.kind!=='mark'&&dist(m.x,m.y,p.x,p.y)<24&&!(S.opened[p.id]&&p.kind!=='camp'));if(!p)return null;
 return{type:'poi',o:p,label:p.kind==='camp'?'Табір':'Відкрити'}}
function usePoi(p){if(p.kind==='camp')return openMap();
 S.opened[p.id]=1;burst(p.x,p.y-6,['#ffc24d','#fff1a8'],30,110);jingle([523,784,1047,1319]);
 if(p.kind==='relic'){S.relics[p.id]=1;addXp(60);say('Реліквія: '+p.n+'. '+p.d,7);if(p.id==='heart')S.hp=maxHp()}
 else{let i=0;for(const[k,n]of Object.entries(p.loot))gain(k,n*(S.attr.luck>=10&&MATS.includes(k)?2:1),p.x,p.y-12*i++);for(const[k,n]of Object.entries(p.seeds))S.seeds[k]+=n;S.stats.crate=stat('crate')+1;if(regionAt(p.x,p.y)==='ruins')S.stats.ruinCrate=stat('ruinCrate')+1;addXp(25);say(p.n+': знайдено припаси!')}
 save()}
function explore(m){reveal(m.x,m.y);for(const p of POIS)if(!S.found[p.id]&&dist(m.x,m.y,p.x,p.y)<(p.kind==='relic'||p.kind==='chest'?44:100)){S.found[p.id]=1;addXp(p.kind==='mark'?30:12);say('Відкрито: '+p.n,4);jingle([659,880]);save()}
 const reg=regionAt(m.x,m.y);if(!S.found['r_'+reg]){S.found['r_'+reg]=1;if(reg!=='meadow'){addXp(25);say(reg==='snow'?coldRes()>=.5?'Зимовий край! Стеж за синьою смугою тепла':'Зимовий край! Без теплої куртки тут замерзнеш за півхвилини':'Новий регіон: '+REGIONS[reg].n,6)}}}
const nearFire=m=>POIS.find(p=>p.kind==='camp'&&S.found[p.id]&&dist(m.x,m.y,p.x,p.y)<48)||(dist(m.x,m.y,fire.x,fire.y)<48?{id:'home'}:null);
let mapBase=null;
/* земля мапи: барви краю, берег, дороги пунктиром, ліси, гори й руїни. Малюється один раз */
const MAP_INK={meadow:['#b4c975','#a3bb67','#c2d484'],forest:['#7fa565','#6f9759','#8db272'],mountain:['#bcaea8','#aa9b98','#cbbfb7'],snow:['#e6edf0','#d3dfe6','#f6f9fa'],ruins:['#b5a09c','#a38e8d','#c4b1aa']};
function paintMap(){return make(W,H,(r,e,x)=>{const P_=(i,j)=>[i*T+8,j*T+8],wet=(i,j)=>inWater(...P_(i,j)),ice=(i,j)=>onIce(...P_(i,j)),near_=(f,i,j)=>f(i-1,j)||f(i+1,j)||f(i,j-1)||f(i,j+1);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const[px,py]=P_(i,j),q=MAP_INK[regionAt(px,py)],n=noise(px,py,70)+BAYER[(j&3)*4+(i&3)]*.16;let c=q[n>.6?2:n<.4?1:0];
  if(wet(i,j))c=!wet(i,j-1)||!wet(i-1,j)?'#2f6f9e':near_((a,b)=>!wet(a,b),i,j)?'#79c3dd':hash(i>>1,j)>.86?'#8ad4ea':'#4f9cc8';else if(ice(i,j))c=(i+j*2)%9===0?'#ffffff':'#b4dcec';else if(near_((a,b)=>wet(a,b)||ice(a,b),i,j))c='#8a6a48';
  else{const d=pathDist(px,py);if(d<9)c=(i+j)%5<4?'#8f5f3c':'#c99a66';else if(d<20)c=q[2]}
  r(c,i,j)}
 const spots=[[door.x,door.y],[fire.x,fire.y],...POIS.map(p=>[p.x,p.y]),[HUT.x,HUT.y],[FORGE.x,FORGE.y]].map(([a,b])=>[a/T,b/T]),L=[];
 const clear=(a,b,w,h)=>!spots.some(([u,v])=>u>a-6&&u<a+w+6&&v>b-6&&v<b+h+6)&&[[0,h],[w,h],[w/2,h],[0,h/2],[w,h/2],[w/2,0]].every(([u,v])=>{const[px,py]=P_(a+u,b+v);return!inWater(px,py)&&!onIce(px,py)&&pathDist(px,py)>22});
 for(let j=3;j<H-8;j+=6)for(let i=2;i<W-9;i+=7){const a=i+(hash(i,j)*5|0),b=j+(hash(j,i+3)*4|0),reg=regionAt(...P_(a+3,b+4)),h=hash(i+7,j+1),k=reg==='forest'?(h<.72?'pine':h<.9?'oak':''):reg==='mountain'?(h<.42?'peak':h<.7?'hill':''):reg==='snow'?(h<.3?'snowpine':h<.42?'peak':''):reg==='ruins'?(h<.3?'wreck':h<.42?'hill':''):h<.14?'oak':h<.5?'tuft':'';if(k&&clear(a,b,LAND[k].width,LAND[k].height))L.push([b+LAND[k].height,a,b,LAND[k]])}
 for(const b of ruins)L.push([b.y/T+4,b.x/T|0,b.y/T|0,LAND.wreck]);
 L.sort((a,b)=>a[0]-b[0]).forEach(([,a,b,im])=>{x.globalAlpha=.25;r('#2a2036',a+1,b+im.height,im.width,1);x.globalAlpha=1;x.drawImage(im,a,b)})})}
/* невідоме: чистий пергамент із рідкою штриховкою, край розтає крапками */
function mapSheet(){if(!mapBase)mapBase=paintMap();return make(W,H,(r,e,x)=>{x.drawImage(mapBase,0,0);const S_=(a,b)=>S.seen[clamp(b,0,FH-1)*FW+clamp(a,0,FW-1)]==='1'?1:0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i-1.5)/4,v=(j-1.5)/4,a=Math.floor(u),b=Math.floor(v),p=u-a,q=v-b,k=(S_(a,b)*(1-p)+S_(a+1,b)*p)*(1-q)+(S_(a,b+1)*(1-p)+S_(a+1,b+1)*p)*q;if(k<.52+BAYER[(j&3)*4+(i&3)]*.5)r(k>.12?'#c29a63':(i+j)%12===0&&(i>>2)%2?'#cfab74':noise(i*9,j*9,60)>.6?'#e0c28e':'#dab984',i,j)}
 /* береги аркуша */for(let i=0;i<W;i++)for(const[y,c]of[[0,'#8a5f3a'],[1,'#b98d58'],[H-2,'#b98d58'],[H-1,'#8a5f3a']])r(c,i,y);for(let j=0;j<H;j++)for(const[X,c]of[[0,'#8a5f3a'],[1,'#b98d58'],[W-2,'#b98d58'],[W-1,'#8a5f3a']])r(c,X,j);
 /* роза вітрів */const X=W-37,Y=H-13;for(let k=-8;k<=8;k++){r('#8a5f3a',X+k,Y);r('#8a5f3a',X,Y+k)}for(let k=0;k<6;k++){r('#b93a48',X-(k>3?1:0),Y-7+k,k>3?3:1,1);r('#5e3424',X-(k<2?1:0),Y+2+k,k<2?3:1,1)}for(let k=-3;k<=3;k++){r('#5e3424',X+k,Y+k);r('#5e3424',X+k,Y-k)}r('#f5ead2',X-1,Y-1,3,3);
 /* знаки: сусідні розсуваються, щоб не закривати одне одного */
 const L=[],put=(k,a,b)=>L.push({k,x:a/T,y:b/T});put('home',house.x+54,house.y+66);if(hutUp())put('fisher',HUT.x,HUT.y);if(forgeUp())put('smith',FORGE.x,FORGE.y);
 for(const p of POIS)if(S.found[p.id])put(p.kind==='camp'||p.kind==='mark'?p.kind:S.opened[p.id]?'open':p.kind==='relic'?'relic':'chest',p.x,p.y);for(const b of S.bags)put(b.d?'drop':'lost',b.x,b.y);
 for(let n=0;n<12;n++)for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],dx=a.x-b.x||.1,dy=a.y-b.y,o=12-Math.max(Math.abs(dx),Math.abs(dy));if(o<=0)continue;if(Math.abs(dx)>=Math.abs(dy)){a.x+=Math.sign(dx)*o/(j?2:1);if(j)b.x-=Math.sign(dx)*o/2}else{a.y+=Math.sign(dy)*o/(j?2:1);if(j)b.y-=Math.sign(dy)*o/2}}
 for(const q of L.sort((a,b)=>a.y-b.y))x.drawImage(MAP_SIGN[q.k],Math.round(clamp(q.x,8,W-8))-5,Math.round(clamp(q.y,9,H-8))-6)})}
/* назви країв, де вже були */
const MAP_NAMES=[['meadow',86,106],['forest',25,64],['mountain',118,35],['ruins',136,70],['snow',60,19]];
function openMap(){const m=center(),at=!indoors()&&nearFire(m),danger=foes.some(f=>dist(f.x,f.y,m.x,m.y)<170),travel=[];
 if(at&&!danger)for(const p of[{id:'home',n:'Дім',x:fire.x-20,y:fire.y+18},...POIS.filter(p=>p.kind==='camp'&&S.found[p.id])])if(p.id!==at.id)travel.push({n:'Перейти: '+p.n,f:()=>{goScene('world',{x:p.x-9,y:p.y+(p.id==='home'?-16:8)},{x:0,y:1});foes=[];shots=[];close()}});
 const box=open('Мапа',at?(danger?'Поруч вороги: перехід неможливий.':'Біля вогнища можна перейти до відкритого табору.'):'Перехід між таборами доступний біля вогнища.',travel,{tab:'map',cls:'map'});
 const c=el('div'),q=indoors()?door:{x:m.x,y:m.y},me=el('i','me'),at_=(n,a,b)=>{n.style.left=a/W*100+'%';n.style.top=b/H*100+'%'};c.id='mapview';c.append(mapSheet());
 for(const[k,a,b]of MAP_NAMES)if(k==='meadow'||S.found['r_'+k]){const n=el('span','',REGIONS[k].n);at_(n,a,b);c.append(n)}
 me.append(pic11(MAP_SIGN.me));at_(me,q.x/T,q.y/T);c.append(me);
 const aside=el('div','aside'),any=k=>POIS.some(p=>p.kind===k&&S.found[p.id]&&(k==='camp'||k==='mark'||!S.opened[p.id]));for(const[k,n,on]of[['me','ти',1],['home','дім',1],['camp','табір',any('camp')],['mark','орієнтир',any('mark')],['chest','скриня',any('chest')],['relic','реліквія',any('relic')],['open','порожньо',POIS.some(p=>S.opened[p.id])],['fisher','рибалка',hutUp()],['smith','коваль',forgeUp()],['lost','втрачені речі',S.bags.some(b=>!b.d)],['drop','викинуте',S.bags.some(b=>b.d)]])if(on){const r=el('span');r.append(pic11(MAP_SIGN[k]),n);aside.append(r)}
 aside.prepend(...box.children);box.append(c,aside)}
const pic11=i=>make(11,11,(r,e,x)=>x.drawImage(i,0,0));
