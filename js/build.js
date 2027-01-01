'use strict';
/* ---------- будівництво 6.5: речі на сітці 16×16. S.built = [{k, x, y (клітинки), hp, fuel, c}] ---------- */
let builtMap=new Map(),builtRef=null,buildVer=0,placing=null,cam={x:0,y:0},raid=null,raidNote='',warnedDay=0,raidF=null;
const tkey=(x,y)=>x+','+y;
const rebuilt=()=>{builtRef=null;buildVer++};
function builtAt(tx,ty){if(builtRef!==S.built){builtRef=S.built;builtMap=new Map(S.built.map(b=>[tkey(b.x,b.y),b]))}return builtMap.get(tkey(tx,ty))}
const isWall=b=>b&&(b.k==='fence'||b.k==='gate');
const holds=b=>isWall(b)&&b.hp>0;
const yard=(tx,ty)=>{const z=TERRITORIES.home;return tx>=z.x0&&tx<z.x1&&ty>=z.y0&&ty<z.y1};
const inBox=(z,tx,ty)=>tx>=z.x0&&tx<z.x1&&ty>=z.y0&&ty<z.y1,zoneOf=k=>BUILD[k].where==='wall'?WALL_ZONE:TERRITORIES.home;
/* подвір'я сусідів: тут вони ходять і тут стануть їхні будинки, тож паркан іде навколо */
const NEIGHBOUR=[{x0:HUT.x-46,y0:HUT.y-34,x1:HUT.x+46,y1:PIER.y+4},{x0:FORGE.x-58,y0:FORGE.y-34,x1:FORGE.x+60,y1:FORGE.y+34}];
/* незмінні перешкоди навколо двору, пораховані один раз: берег, хата, сусіди */
let baseKey='',baseC=null;
function yardBase(){const k=[S.fisher.hut,S.smith.came,S.smith.hut].join();if(baseKey!==k||!baseC){baseKey=k;baseC=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)baseC[j*GW+i]=staticSolid((GX+i)*T+8,(GY+j)*T+8)?1:0}return baseC}
/* що замкнено парканом і водою: туди звірі не з'являються. 1 = зовні */
let outC=null,outVer=-1,outRef=null,outBase=null;
function outside(){const B=yardBase();if(outVer===buildVer&&outRef===S.built&&outBase===B)return outC;outVer=buildVer;outRef=S.built;outBase=B;const o=outC=new Uint8Array(GW*GH),Q=[],add=(i,j)=>{if(i<0||j<0||i>=GW||j>=GH)return;const q=j*GW+i;if(o[q]||B[q]||holds(builtAt(GX+i,GY+j)))return;o[q]=1;Q.push(q)};
 for(let i=0;i<GW;i++){add(i,0);add(i,GH-1)}for(let j=0;j<GH;j++){add(0,j);add(GW-1,j)}for(let h=0;h<Q.length;h++){const i=Q[h]%GW,j=Q[h]/GW|0;add(i+1,j);add(i-1,j);add(i,j+1);add(i,j-1)}return o}
const fenced=(x,y)=>{const i=(x/T|0)-GX,j=(y/T|0)-GY;return i>=0&&j>=0&&i<GW&&j<GH&&!outside()[j*GW+i]};
/* куща чи трави під парканом немає, і дерево там не відростає */
const wallBy=(x,y)=>{for(const a of[-14,0,14])for(const b of[-14,0,14])if(isWall(builtAt((x+a)/T|0,(y+b)/T|0)))return true;return false};
/* герой проходить крізь хвіртку й грядки; для звірів клітинка трохи ширша, щоб не прослизали по діагоналі */
const blocks=(b,foe)=>!!b&&b.k!=='bed'&&(isWall(b)?b.hp>0&&(foe||b.k==='fence'):true);
function builtSolid(fx,fy,foe){if(finSolid(fx,fy))return true;if(!S.built.length)return false;if(!foe)return blocks(builtAt(fx/T|0,fy/T|0),false);
 for(const a of[-3,3])for(const b of[-3,3])if(blocks(builtAt((fx+a)/T|0,(fy+b)/T|0),true))return true;return false}
/* усі грядки разом: 12 старих і поставлені гравцем. Паросток лежить в o[i] */
const beds=()=>[...plots.map((q,i)=>({x:q.x,y:q.y,o:S.plots,i})),...S.built.filter(b=>b.k==='bed').map(b=>({x:b.x*T,y:b.y*T,o:b,i:'c'}))];
const crops=()=>beds().filter(q=>q.o[q.i]);
const builtFires=()=>S.built.filter(b=>b.k==='fire'&&b.fuel>0).map(b=>({x:b.x*T+8,y:b.y*T+9,b}));
const countOf=k=>S.built.filter(b=>b.k===k).length;

/* ---------- де можна ставити ---------- */
/* чи лишаються прохідними двір, двері, грядки й сам герой, якщо закрити клітинку */
function keepsWay(tx,ty,self){const X0=GX,Y0=GY,X1=GX+GW,Y1=90,w=X1-X0,seen=new Uint8Array(w*(Y1-Y0)),B=yardBase(),
 free=(x,y)=>{if(x===tx&&y===ty)return false;const b=builtAt(x,y);return!(b!==self&&blocks(b,false))&&!B[(y-GY)*GW+x-GX]&&!finSolid(x*T+8,y*T+8)};
 const q=[[door.x/T|0,(door.y+10)/T|0]];seen[(q[0][1]-Y0)*w+q[0][0]-X0]=1;
 for(let i=0;i<q.length;i++)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=q[i][0]+a,y=q[i][1]+b;if(x<X0||y<Y0||x>=X1||y>=Y1||seen[(y-Y0)*w+x-X0]||!free(x,y))continue;seen[(y-Y0)*w+x-X0]=1;q.push([x,y])}
 const got=(x,y)=>x<X0||y<Y0||x>=X1||y>=Y1||seen[(y-Y0)*w+x-X0],near4=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>got(x+a,y+b));
 const hx=(S.p.x+9)/T|0,hy=(S.p.y+18)/T|0;/* на краю берега середина клітинки вже у воді: дивимось сусідні */
 return(got(hx,hy)||!free(hx,hy)&&near4(hx,hy))&&[[81,88],[83,58],[58,72],[103,72],[HUT.x/T|0,(HUT.y+24)/T|0],[(FORGE.x-10)/T|0,(FORGE.y+14)/T|0]].every(([x,y])=>got(x,y)||near4(x,y))&&beds().every(b=>got(b.x/T,b.y/T))&&S.built.every(b=>b===self||isWall(b)||!yard(b.x,b.y)||near4(b.x,b.y))&&near4(fire.x/T|0,fire.y/T|0)}
/* '' = можна, інакше пояснення */
function canPlace(k,tx,ty,self){const b=BUILD[k],X=tx*T,Y=ty*T,cx=X+8,cy=Y+8,m=center(),home=yard(tx,ty),wall=b.where==='wall',solid_=k!=='bed',at=builtAt(tx,ty);
 if(Math.hypot(cx-m.x,cy-m.y)>6.5*T)return'Підійди ближче';
 if(at&&at!==self)return'Тут уже щось стоїть';
 if(finNear(tx,ty))return'Дереву потрібне місце навколо';
 if(b.where==='yard'&&!home)return'Лише у дворі, всередині пунктиру';
 if(wall&&!inBox(WALL_ZONE,tx,ty))return'Лише навколо двору, всередині пунктиру';
 if(wall&&NEIGHBOUR.some((z,i)=>cx>z.x0&&cx<z.x1&&cy>z.y0&&cy<z.y1))return'Тут подвір’я сусіда. Обійди його';
 if(b.where==='camp'&&!home&&!POIS.some(p=>p.kind==='camp'&&S.found[p.id]&&dist(p.x,p.y,cx,cy)<110))return'Лише у дворі або біля табору';
 const pts=[[8,8],[1,1],[15,1],[1,15],[15,15]],wet=pts.filter(([a,c])=>inWater(X+a,Y+c)&&!onPier(X+a,Y+c)).length;
 /* паркан доходить до води: крайня секція стоїть на березі, щоб не лишалось щілини */
 if(wall&&wet===5)return'Глибоко. Вода й сама не пустить звірів';
 for(const[a,c]of pts)if((staticSolid(X+a,Y+c)||onIce(X+a,Y+c))&&!(wall&&inWater(X+a,Y+c)))return'Тут не стане';
 if(wall&&nearPier(cx,cy))return'Не закривай місток';
 if(plots.some(q=>q.x===X&&q.y===Y))return'Тут уже грядка';
 if(Math.abs(cx-door.x)<26&&cy>door.y-20&&cy<door.y+34)return'Не закривай двері';
 if(dist(cx,cy,fire.x,fire.y)<22||POIS.some(p=>dist(p.x,p.y,cx,cy)<40))return'Надто близько до вогнища чи знахідки';
 if(!home){if(near(X,Y,24).some(n=>!(wall&&(n.back||n.k==='bush'||n.k==='herb'))&&Math.abs(n.x+8-cx)<16&&Math.abs(n.y+12-cy)<14))return'Тут росте дерево або лежить камінь';if(!wall&&pathDist(cx,cy)<18)return'Не закривай стежку'}
 if(solid_){if((S.p.x+9)/T>>0===tx&&(S.p.y+18)/T>>0===ty)return'Відійди на крок';if(foes.some(f=>Math.abs(f.x-cx)<13&&Math.abs(f.y+6-cy)<13))return'Тут звір'}
 if(solid_&&(home||wall)&&k!=='gate'&&!keepsWay(tx,ty,self))return'Так не лишиться проходу. Постав хвіртку';
 return''}

/* ---------- режим будівництва. placing = {k, mv} або {edit} ---------- */
const frontTile=()=>({x:Math.floor((S.p.x+9+face.x*T)/T),y:Math.floor((S.p.y+18+face.y*T)/T)});
/* з хати герой сам виходить надвір */
function goYard(){if(indoors()){goScene('world',{x:door.x-9,y:door.y+2},{x:0,y:1});sfx('door')}}
function startPlacing(k,mv){goYard();placing={k,mv,aim:null,why:'',tm:0,last:null};if(!$('menu').hidden)close();if(!mv&&k==='fence')say('Торкнися землі, щоб вибрати місце, або просто йди. Тримай кнопку: паркан піде рядом',4)}
function editBuilt(){goYard();placing={edit:true,aim:null,tm:0,why:''};if(!$('menu').hidden)close();say('Підійди до речі або торкнися її',3)}
function stopPlacing(){if(placing&&placing.mv&&!placing.done)say('Лишилося на старому місці',1.5);placing=null;tone(260,.06)}
/* герой на краю двору: річ стає на край, а не за межу */
const aimTile=()=>{if(placing.aim)return placing.aim;const a=frontTile(),z=placing.k&&zoneOf(placing.k);if(z&&(BUILD[placing.k].where==='yard'||BUILD[placing.k].where==='wall')&&inBox(z,(S.p.x+9)/T|0,(S.p.y+18)/T|0)){a.x=clamp(a.x,z.x0,z.x1-1);a.y=clamp(a.y,z.y0,z.y1-1);if(a.x===((S.p.x+9)/T|0)&&a.y===((S.p.y+18)/T|0)){if(face.y)a.x+=a.x<z.x1-1?1:-1;else a.y+=a.y<z.y1-1?1:-1}}return a};
/* у режимі розбирання беремо річ під прицілом або найближчу */
function editPick(){const a=aimTile(),b=builtAt(a.x,a.y);if(b||placing.aim)return b;const m=center();return S.built.map(b=>[dist(b.x*T+8,b.y*T+8,m.x,m.y),b]).filter(q=>q[0]<26).sort((p,q)=>p[0]-q[0]).map(q=>q[1])[0]}
const newBuilt=(k,x,y)=>({k,x,y,...(BUILD[k].hp?{hp:BUILD[k].hp}:{}),...(k==='fire'?{fuel:100}:{}),...(k==='bed'?{c:null}:{})});
const clearUnder=(k,a)=>{if(BUILD[k].where==='wall')for(const n of near(a.x*T,a.y*T,24))if((n.k==='bush'||n.k==='herb')&&Math.abs(n.x-a.x*T)<16&&Math.abs(n.y+4-a.y*T)<14)n.back=60};
function placeAct(){if(paused||!placing)return;
 if(placing.edit){const b=editPick();if(!b)return say('Тут немає твоєї будівлі',1.5);placing={k:b.k,mv:b,aim:placing.aim,why:'',tm:0,last:null};tone(420,.08);return}
 const{k,mv}=placing,B=BUILD[k],a=aimTile(),why=canPlace(k,a.x,a.y,mv);if(why){sfx('no');return say(why,2)}
 const dust=()=>{burst(a.x*T+8,a.y*T+12,['#c98b4e','#e3aa6c','#a5805a'],12,50);sfx('build')};
 if(mv){mv.x=a.x;mv.y=a.y;clearUnder(k,a);rebuilt();dust();placing={edit:true,aim:null,tm:0,why:''};save();return}
 if(countOf(k)>=B.max){placing=null;return say('Більше не можна: межа '+B.max,2)}
 if(!can(B.cost)){placing=null;return say('Бракує матеріалів',2)}
 pay(B.cost);S.built.push(newBuilt(k,a.x,a.y));clearUnder(k,a);rebuilt();dust();S.stats['b_'+k]=stat('b_'+k)+1;
 if(countOf(k)>=B.max||!can(B.cost)||!B.row){const more=B.row&&countOf(k)<B.max;placing=null;say(more?'Матеріали скінчилися':B.n+': готово!',2)}
 else{/* ряд продовжується в той самий бік */const l=placing.last,dx=l?a.x-l.x:face.y?1:0,dy=l?a.y-l.y:face.y?0:1,one=Math.abs(dx)+Math.abs(dy)===1;placing.last=a;placing.aim=one?{x:a.x+dx,y:a.y+dy}:null;placing.tm=0;if(placing.aim&&canPlace(k,placing.aim.x,placing.aim.y))placing.aim=null}
 save()}
const refund=b=>{const h=BUILD[b.k].hp;return Object.entries(BUILD[b.k].cost).map(([k,n])=>[k,h?Math.floor(n*b.hp/h):n]).filter(q=>q[1])};
function dismantle(){if(paused||!placing||!placing.edit)return;const b=editPick();if(!b)return say('Тут немає твоєї будівлі',1.5);if(b.c)return say('Спершу збери врожай із цієї грядки',2);
 let i=0;for(const[k,n]of refund(b)){S.items[k]+=n;float(b.x*T+8,b.y*T-i++*11,'+'+n,'#fbeccb',icon[k])}S.built.splice(S.built.indexOf(b),1);placing.aim=null;rebuilt();burst(b.x*T+8,b.y*T+10,['#c98b4e','#a5805a'],14,60);sfx('chop');save()}
/* торкання землі вибирає клітинку */
function aimAt(px,py){if(!placing||paused)return false;const r=parseFloat(cv.style.width)||1,s=view.w/r;placing.aim={x:Math.floor((cam.x+px*s)/T),y:Math.floor((cam.y+py*s)/T)};placing.last=null;placing.tm=0;return true}
/* ремонт */
const hurtWalls=()=>S.built.filter(b=>isWall(b)&&b.hp<BUILD[b.k].hp);
const fixCost=list=>({wood:list.reduce((a,b)=>a+BUILD[b.k].fix,0)});
function fixWalls(list){const c=fixCost(list);if(!can(c))return say('На ремонт треба дерева: '+c.wood,2);for(const b of list){const f=foes.some(f=>Math.abs(f.x-b.x*T-8)<13&&Math.abs(f.y+6-b.y*T-8)<13);if(!f){pay({wood:BUILD[b.k].fix});b.hp=BUILD[b.k].hp;burst(b.x*T+8,b.y*T+8,['#e3aa6c','#ffc24d'],8,45)}}rebuilt();sfx('build');save()}
const costText=c=>Object.entries(c).map(([k,v])=>NAMES[k]+' '+v).join(', ');
function buildMenu(){const out=indoors(),b=open('Будівництво',nearStore()?'Матеріали беруться з торби та скрині.':'Матеріали беруться з торби.',[],{tab:'build'});
 const lv=BUILDINGS.house.levels[S.home],here=indoors()||safe();if(lv)group(b,'Хата: етап '+(S.home+1)+' з '+BUILDINGS.house.levels.length,[{...lv,d:here?lv.d:lv.d+'. Будувати можна лише вдома',img:ui.hut,off:!here||!can(lv.cost),f:()=>{raiseHouse();buildMenu()}}]);
 const hw=hurtWalls(),fc=fixCost(hw);
 group(b,'Поставити',Object.entries(BUILD).map(([k,q])=>({n:q.n+' '+countOf(k)+'/'+q.max,d:q.d,cost:q.cost,img:ui[q.ic],off:countOf(k)>=q.max||!can(q.cost),f:()=>startPlacing(k)})));
 if(S.built.length)group(b,'Поставлене',[...(hw.length?[{n:'Полагодити весь паркан',d:'Пошкоджених секцій: '+hw.length,cost:fc,img:ui.fence,off:out||!safe()||!can(fc),f:()=>{fixWalls(hw);buildMenu()}}]:[]),{n:'Переставити або розібрати',d:'Переставити безкоштовно. Цілі речі повертають усі матеріали',img:ui.hammer,f:editBuilt}])}
function raiseHouse(){const lv=BUILDINGS.house.levels[S.home];if(!lv||!can(lv.cost))return;pay(lv.cost);S.home++;jingle();addXp(15);burst(house.x+54,house.y+70,['#e3aa6c','#ffc24d','#fbeccb'],40,110);say(lv.n+': готово! '+lv.d,4);save()}

/* ---------- нічні набіги ---------- */
const GX=57,GY=50,GW=48,GH=46,RAID_KEEP=52,GARDEN={x:76*T,y:78*T+8};
const raidAt=()=>DAY+8+hash(S.day,77)*20;
const planRaid=()=>{S.raidDay=S.day+3+(Math.random()<.5?1:0)};
let raidBase=null;
/* поле відстаней від грядок назовні: паркан дорожчий за обхід, вогонь непрохідний */
function raidField(){const n=GW*GH,d=new Float32Array(n).fill(1e9),c=new Float32Array(n),fires=raidFires();
 if(!raidBase){raidBase=new Uint8Array(n);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=(GX+i)*T+8,y=(GY+j)*T+8;raidBase[j*GW+i]=staticSolid(x,y)||finSolid(x,y)||near(x-8,y-12,12).some(o=>!o.back&&o.k!=='bush'&&o.k!=='herb'&&Math.abs(o.x+8-x)<9&&Math.abs(o.y+12-y)<8)?1:0}}
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const q=j*GW+i,x=(GX+i)*T+8,y=(GY+j)*T+8,b=builtAt(GX+i,GY+j);c[q]=raidBase[q]||fires.some(o=>dist(o.x,o.y,x,y)<RAID_KEEP+4)?1e9:holds(b)?6+b.hp*6:blocks(b,true)?1e9:1}
 const Q=[];for(const b of raidGoals()){const i=b.x/T-GX,j=b.y/T-GY,q=j*GW+i;if(i>=0&&j>=0&&i<GW&&j<GH&&c[q]<1e9){d[q]=0;Q.push(q)}}
 for(let h=0;h<Q.length;h++){const q=Q[h],i=q%GW,j=q/GW|0,s=d[q]+c[q];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,p=y*GW+x;if(x<0||y<0||x>=GW||y>=GH||c[p]>=1e9||d[p]<=s)continue;d[p]=s;Q.push(p)}}
 return{d,c,ver:buildVer,t:clock}}
/* в останню ніч мета одна, і вогонь звірів не спиняє */
const raidGoals=()=>lastLive()?[{x:S.fin.x*T,y:S.fin.y*T}]:crops();
const raidFires=()=>lastLive()?[]:[...(S.fuel>0?[fire]:[]),...builtFires()];
/* наступна клітинка на шляху до городу */
function raidNext(F,q){let best=-1,bd=1e9;const i=q%GW,j=q/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,p=y*GW+x;if(x<0||y<0||x>=GW||y>=GH)continue;if(F.d[p]<F.d[q]&&F.d[p]+F.c[p]<bd){bd=F.d[p]+F.c[p];best=p}}return best}
/* звідки приходить зграя: поза двором, спільний бік */
function raidStart(n,m){raidBase=null;const F=raidField(),out=outside();let all=[];for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++){const q=j*GW+i,x=GX+i,y=GY+j,gd=Math.hypot(x-76,y-78);if(raidBase[q]||!out[q]||yard(x,y)||gd<11||raidFires().some(o=>dist(o.x,o.y,x*T+8,y*T+8)<RAID_KEEP+30)||m&&dist(m.x,m.y,x*T+8,y*T+8)<110)continue;all.push([x,y,F.d[q],gd])}
 /* зграя виходить найближче до городу, але завжди зовні паркану */{const g=Math.max(17,Math.min(...all.map(a=>a[3]))+4);all=all.filter(a=>a[3]<=g)}
 const ok=all.filter(a=>a[2]<1e9),pool=ok.length?ok:all;if(!pool.length)return[];const c=pool[Math.random()*pool.length|0];return pool.sort((a,b)=>Math.hypot(a[0]-c[0],a[1]-c[1])-Math.hypot(b[0]-c[0],b[1]-c[1])).filter((_,i)=>i%3===0).slice(0,n)}
const raidSize=()=>S.day<8||Math.random()<.5?2:3;
function trample(q){const c=q.o[q.i];if(!c)return;q.o[q.i]=null;/* насіння вціліло: можна посадити знову */S.seeds[c.k]=(S.seeds[c.k]||0)+1;return c.k}
/* набіг без героя (спить, у хаті або далеко): ті самі правила, але без бою й не більше однієї грядки */
function quietRaid(n){let lost=0,held=0,scared=0;const start=raidStart(n);
 for(const[x,y]of start){const F=raidField();let q=(y-GY)*GW+x-GX,k=0;if(F.d[q]>=1e9){scared++;continue}
  while(F.d[q]>0&&k++<400){const p=raidNext(F,q);if(p<0)break;const b=builtAt(GX+p%GW,GY+(p/GW|0));if(holds(b)){b.hp=Math.max(0,b.hp-1);held++;break}q=p}
  if(F.d[q]===0&&!lost){const bed=crops().find(b=>b.x/T===GX+q%GW&&b.y/T===GY+(q/GW|0));if(bed){trample(bed);lost++}}}
 rebuilt();raid=null;raidNews(lost);raidNote=lost?'Уночі вовки витоптали одну грядку, насіння вціліло.':held?'Уночі приходили вовки, але паркан витримав. Пошкоджено секцій: '+held+'.':scared?'Уночі приходили вовки, та вогонь їх відлякав.':'';return{lost,held,scared}}
function raidLive(n,m){const st=raidStart(n,m);if(!st.length)return quietRaid(n);foes=foes.filter(f=>f.big||f.raid||dist(f.x,f.y,m.x,m.y)<120);
 raid={live:true,lost:0,held:0,scared:0,out:0};for(const[x,y]of st){const f=spawnFoe(x*T+8,y*T+2,false,'wolf');f.raid={chew:0,bite:0,wait:0,flee:false,t:0,stuck:0,far:0};foes.push(f)}
 raidF=null;say('Вовки йдуть до городу!',4);tone(300,1.1,'sine',.06,620);tone(260,1.2,'sine',.05,520,.5)}
const raiders=()=>foes.filter(f=>f.raid);
/* Марта пам'ятає, чим скінчилась ніч */
const raidNews=lost=>{S.marta.raidDay=S.day;S.marta.raidLost=lost?1:0};
function endRaid(){const r=raid;raid=null;if(!r||!r.live)return;raidNews(r.lost);if(r.lost)say('Набіг скінчився. Витоптано грядок: '+r.lost+'. Насіння вціліло',5);else{say('Набіг відбито! Город цілий',5);addXp(20);jingle([523,659,784])}save()}
function raidTick(dt,m){
 if(lastLive())return lastTick(dt,m);
 if(lastDue()){if(S.raidDay<=S.day)S.raidDay=S.day+1;if(!raid&&night()&&(indoors()||dist(m.x,m.y,finX(),finY())<260))return lastStart()}
 if(!raid&&S.raidDay<=S.day&&warnedDay!==S.day&&S.t>DAY-30&&S.t<raidAt()){warnedDay=S.day;if(!crops().length)S.raidDay=S.day+1;else{say('Удалині виють вовки: цієї ночі можливий набіг на город. Паркан затримає, вогнище відлякає',8);tone(280,1.2,'sine',.05,560);tone(240,1.3,'sine',.04,480,.7)}}
 if(!raid&&night()&&S.raidDay<=S.day&&S.t>=raidAt()){if(!crops().length){S.raidDay=S.day+1;return}planRaid();const n=raidSize();if(dist(m.x,m.y,GARDEN.x,GARDEN.y)>300&&!indoors())quietRaid(n);else{raid={n,wait:25};if(indoors()){say('Вовки біля городу! Вийди, щоб захистити його',5);tone(280,1.2,'sine',.06,560)}}}
 if(!raid)return;
 if(!raid.live){if(!indoors())raidLive(raid.n,m);else if((raid.wait-=dt)<=0)quietRaid(raid.n);return}
 const live=raiders();if(!live.length)return endRaid();
 if(!night()){foes=foes.filter(f=>!f.raid);return endRaid()}
 raid.out=indoors()||dist(m.x,m.y,GARDEN.x,GARDEN.y)>340?raid.out+dt:0;
 if(raid.out>12){const n=live.filter(f=>!f.raid.flee).length,was=raid.lost;foes=foes.filter(f=>!f.raid);if(was||!n)endRaid();else quietRaid(n)}}
/* сон: набіг минає сам, вранці приходить звістка */
function raidSleep(){if(raid){const n=raid.live?raiders().filter(f=>!f.raid.flee).length:raid.n,was=raid.lost;foes=foes.filter(f=>!f.raid);if(n&&!was)quietRaid(n);raid=null}
 else if(S.raidDay<=S.day&&S.t<raidAt()&&crops().length){planRaid();quietRaid(raidSize())}}
/* крок вовка з набігу. true = хід зроблено, false = поводиться як звичайний вовк */
function raidStep(f,dt,m){const r=f.raid;if(f.st!=='chase'||!raid)return false;
 const d=dist(f.x,f.y,m.x,m.y);if(!r.flee&&!indoors()&&d<62&&!byFire(m)&&clearTo(f,m)){r.chew=r.bite=0;return false}
 f.cd-=dt;f.flash-=dt;f.hitT-=dt;f.stag-=dt;foeStep(f,f.kx*dt,f.ky*dt);f.kx*=1-8*dt;f.ky*=1-8*dt;if(f.stag>0)return true;
 if(r.flee){r.t+=dt;const x=f.x-GARDEN.x,y=f.y-GARDEN.y,l=Math.hypot(x,y)||1;f.dx=x;foeStep(f,x/l*95*dt,y/l*95*dt,true);if(r.t>8||r.t>1.5&&!onScreen(f,m))foes.splice(foes.indexOf(f),1);return true}
 for(const q of raidFires()){const l=dist(f.x,f.y,q.x,q.y)||1;if(l<RAID_KEEP)foeStep(f,(f.x-q.x)/l*110*dt,(f.y-q.y)/l*110*dt)}
 if(!raidF||raidF.ver!==buildVer||clock-raidF.t>.6)raidF=raidField();const F=raidF,fy=f.y+6,i=(f.x/T|0)-GX,j=(fy/T|0)-GY,q=j*GW+i;
 const leave=()=>{r.flee=true;r.t=0};
 if(!raidGoals().length){leave();return true}
 if(i<0||j<0||i>=GW||j>=GH||F.d[q]>=1e9){/* шляху немає: вогонь не пускає. Тупцює й тікає */r.wait+=dt;f.dx=Math.sin(clock*1.5+f.side);foeStep(f,f.dx*26*dt,Math.cos(clock*1.1)*12*dt,true);if(r.wait>7){leave();if(!raid.scared++)say('Вогонь відлякує вовків',2.5)}return true}
 if(F.d[q]===0){/* на грядці */r.chew+=dt;f.hitT=Math.sin(r.chew*16)>0?.05:0;if(Math.random()<dt*14)parts.push({x:f.x+(Math.random()-.5)*12,y:f.y+8,vx:(Math.random()-.5)*50,vy:-30,g:120,t:.4,c:'#8a6844',s:2});
  if(r.chew>1.6&&lastLive()){r.chew=0;biteSprout(f);return true}
  if(r.chew>1.6){const b=crops().find(b=>b.x/T===GX+i&&b.y/T===GY+j);if(b){const k=trample(b);raid.lost++;float(b.x+8,b.y,'витоптано','#ff9a90',icon[k]);burst(b.x+8,b.y+8,['#8a6844','#74c455'],20,80);sfx('rustle');sfx('plant');leave()}else{r.chew=0;raidF=null}}return true}
 r.chew=0;const p=raidNext(F,q);if(p<0){r.wait+=dt;if(r.wait>7)leave();return true}
 const px=(GX+p%GW)*T+8,py=(GY+(p/GW|0))*T+8,b=builtAt(GX+p%GW,GY+(p/GW|0)),l=dist(f.x,fy,px,py)||1;f.dx=px-f.x;
 if(holds(b)&&l<18){/* гризе паркан один, решта зграї чекає поруч */const o=raiders().find(o=>o!==f&&o.raid.gnaw===b&&o.raid.gnawT>clock);if(o)return true;r.gnaw=b;r.gnawT=clock+.3;r.bite+=dt;f.hitT=r.bite>1.35?.05:0;if(r.bite>1.7){r.bite=0;b.hp--;raid.held++;buildVer++;burst(px,py-2,['#e3aa6c','#8a5a3b'],10,70);sfx(b.hp?'chop':'fall');if(!b.hp)float(px,py-10,'зламано','#ff9a90')}return true}
 const x=f.x,y=f.y;foeStep(f,(px-f.x)/l*50*dt,(py-fy)/l*50*dt,r.stuck>.6);if(dist(x,y,f.x,f.y)<20*dt)r.stuck+=dt;else r.stuck=Math.max(0,r.stuck-dt*.5);if(r.stuck>9)leave();return true}

/* ---------- щокадру ---------- */
function buildTick(dt,m){for(const b of S.built)if(b.k==='fire')b.fuel=Math.max(0,b.fuel-dt*.55);
 if(placing){if(indoors()||hurt>.3){placing=null}else{/* кнопку тримають: ряд іде далі сам */if(holdAct&&placing.last&&placing.aim){if((placing.rep=(placing.rep??-.15)+dt)>.2){placing.rep=0;const q=placing.aim;if(!canPlace(placing.k,q.x,q.y))placeAct()}if(!placing)return raidTick(dt,m)}else placing.rep=-.15;
  if(moving&&placing.aim){placing.aim=null;placing.last=null}if((placing.tm-=dt)<=0&&!placing.edit){placing.tm=.12;const a=aimTile();placing.why=canPlace(placing.k,a.x,a.y,placing.mv)}}}
 raidTick(dt,m)}
/* рядок підказки замість завдання */
function placeHint(){if(placing.edit)return'⚒ Обери річ: переставити чи розібрати';const B=BUILD[placing.k];return'⚒ '+B.n+(placing.mv?'':': '+costText(B.cost)+' (є '+Object.keys(B.cost).map(have).join(', ')+') · '+countOf(placing.k)+'/'+B.max)+(placing.why?' · '+placing.why:'')}
/* що робить кнопка дії біля поставленого */
function builtTarget(m){let best=null,bd=25;for(const b of S.built){const d=dist(m.x,m.y+2,b.x*T+8,b.y*T+8);if(d>=bd)continue;if(b.k==='bed'||isWall(b)&&b.hp>=BUILD[b.k].hp)continue;bd=d;best=b}
 if(!best)return null;if(isWall(best))return{type:'fix',o:best,label:'Лагодити'};return{type:best.k,o:best,label:{fire:'Дрова у вогонь',bench:'Майстерня',chest:'Скриня'}[best.k]}}

/* ---------- малюнки ---------- */
const artC=new Map(),art_=(key,fn)=>{let a=artC.get(key);if(!a)artC.set(key,a=fn());return a};
/* картинка, зсув і пляма для поставленого */
function builtArt(b,x=b.x*T,y=b.y*T){if(b.k==='bench')return[benchArt,-7,-13,12];if(b.k==='chest')return[homeChest,-3,-6,9];
 const w=(a,c)=>isWall(builtAt(b.x+a,b.y+c));if(b.k==='fence'){const m=(w(0,-1)?1:0)|(w(1,0)?2:0)|(w(0,1)?4:0)|(w(-1,0)?8:0),l=inWater(x+8,y+12)?9:fenceLook(b.x,b.y);return[art_('f'+m+b.hp+l,()=>fenceArt(m,Math.ceil(b.hp*3/BUILD.fence.hp-.3),l)),-1,-12,8]}
 const p=center(),v=!!((w(0,-1)||w(0,1))&&!w(-1,0)&&!w(1,0)),o=dist(p.x,p.y+2,x+8,y+8)<20;return[art_('g'+v+o+b.hp,()=>gateArt(v,o,b.hp)),-2,-14,8]}
function drawBuilt(b,x=b.x*T,y=b.y*T){if(b.k!=='fire'){const a=builtArt(b,x,y);foot_(x+8,y+14,a[3],2);return img(a[0],x+a[1],y+a[2])}
 if(b.k==='fire'){const fx_=x+8,fy=y+9;drawFire(fx_,fy-2,b.fuel>90?1:0,b.fuel>0)}}
function drawBuildings(list,vis){for(const b of S.built)if(b.k!=='bed'&&vis(b.x*T,b.y*T))list.push([b.y*T+(isWall(b)?13:14),()=>ghost(placing&&placing.mv===b,.35,()=>drawBuilt(b))]);
 if(!placing)return;
 /* межа двору: пунктир, поки обираєш місце */
 if(!placing.edit)list.push([0,()=>{const z=zoneOf(placing.k),dry=(x,y)=>!inWater(x,y),x0=z.x0*T,y0=z.y0*T,x1=z.x1*T,y1=z.y1*T,o=clock*8%12;for(const[c,d]of[['#2a1a2e88',1],[placing.why.startsWith('Лише ')&&Math.sin(clock*6)>0?'#ffffff':'#ffd36b',0]]){for(let x=x0+o-12;x<x1;x+=12){const a=Math.max(x,x0),w=Math.min(x+7,x1)-a;if(w>0){if(dry(a,y0))R(c,a,y0+d,w,2);if(dry(a,y1))R(c,a,y1-2+d,w,2)}}for(let y=y0+o-12;y<y1;y+=12){const a=Math.max(y,y0),h=Math.min(y+7,y1)-a;if(h>0){if(dry(x0,a))R(c,x0+d,a,2,h);if(dry(x1,a))R(c,x1-2+d,a,2,h)}}}}]);
 const cell=(x,y,c)=>{R(c+'55',x,y,16,16);g.strokeStyle=c;g.lineWidth=1;g.strokeRect(x+.5,y+.5,15,15)};
 if(placing.edit){const b=editPick(),a=aimTile();list.push([1e8,()=>cell((b||a).x*T,(b||a).y*T,b?'#ffc24d':'#cfd6e2')]);return}
 const a=aimTile(),bad=!!placing.why,x=a.x*T,y=a.y*T;list.push([y+13.5,()=>{cell(x,y,bad?'#ff5a4e':'#8ee06a');ghost(true,bad?.45:.75,()=>placing.k==='bed'?drawPlot({x,y},0,null):drawBuilt({...newBuilt(placing.k,a.x,a.y),...(placing.mv?{hp:placing.mv.hp,fuel:placing.mv.fuel}:{})}))}])}
