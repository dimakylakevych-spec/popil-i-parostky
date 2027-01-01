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
function openMap(){const m=center(),at=!indoors()&&nearFire(m),danger=foes.some(f=>dist(f.x,f.y,m.x,m.y)<170),travel=[];
 if(at&&!danger)for(const p of[{id:'home',n:'Дім',x:fire.x-20,y:fire.y+18},...POIS.filter(p=>p.kind==='camp'&&S.found[p.id])])if(p.id!==at.id)travel.push({n:'Перейти: '+p.n,f:()=>{goScene('world',{x:p.x-9,y:p.y+(p.id==='home'?-16:8)},{x:0,y:1});foes=[];shots=[];close()}});
 const box=open('Мапа',at?(danger?'Поруч вороги: перехід неможливий.':'Біля вогнища можна перейти до відкритого табору.'):'Перехід між таборами доступний біля вогнища.',travel,{tab:'map',cls:'map'});
 if(!mapBase){mapBase=document.createElement('canvas');mapBase.width=W;mapBase.height=H;const x=mapBase.getContext('2d');for(let j=0;j<H;j++)for(let i=0;i<W;i++){const px=i*T+8,py=j*T+8;x.fillStyle=inWater(px,py)?'#4ba4c8':onIce(px,py)?'#a9d6ea':pathDist(px,py)<12?'#dcb377':REGIONS[regionAt(px,py)].map;x.fillRect(i,j,1,1)}}
 const c=make(W,H,(r,e,x)=>{x.drawImage(mapBase,0,0);for(let i=0;i<FW*FH;i++)if(S.seen[i]!=='1')r('#1a1526',(i%FW)*4,(i/FW|0)*4,4,4);
  for(const p of POIS)if(S.found[p.id]){const col=p.kind==='camp'?'#ff8a2e':p.kind==='mark'?'#fff':S.opened[p.id]?'#8a8a8a':'#ffc24d';r('#000',p.x/T-2,p.y/T-2,5,5);r(col,p.x/T-1,p.y/T-1,3,3)}
  r('#000',door.x/T-3,door.y/T-3,6,6);r('#9bd45a',door.x/T-2,door.y/T-2,4,4);if(hutUp()){r('#000',HUT.x/T-3,HUT.y/T-3,5,5);r('#8fd0e8',HUT.x/T-2,HUT.y/T-2,3,3)}if(forgeUp()){r('#000',FORGE.x/T-3,FORGE.y/T-3,5,5);r('#e8703a',FORGE.x/T-2,FORGE.y/T-2,3,3)}for(const b of S.bags){r('#000',b.x/T-2,b.y/T-2,5,5);r(b.d?'#c49263':'#c98bff',b.x/T-1,b.y/T-1,3,3)}
  const q=indoors()?door:{x:m.x,y:m.y};r('#000',q.x/T-3,q.y/T-3,7,7);r('#ef5d60',q.x/T-2,q.y/T-2,5,5)});
 c.id='mapview';const aside=el('div','aside');for(const[col,n]of[['#ef5d60','ти'],['#9bd45a','дім'],['#ff8a2e','табір'],['#fff','орієнтир'],['#ffc24d','скриня'],...(hutUp()?[['#8fd0e8','рибалка']]:[]),...(forgeUp()?[['#e8703a','коваль']]:[]),...(S.bags.some(b=>!b.d)?[['#c98bff','втрачені речі']]:[]),...(S.bags.some(b=>b.d)?[['#c49263','викинуте']]:[])]){const r=el('span'),d=el('s');d.style.background=col;r.append(d,n);aside.append(r)}
 aside.prepend(...box.children);box.append(c,aside)}
