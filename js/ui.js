'use strict';
/* ---------- інтерфейс і цикл ---------- */
const iconURL=Object.fromEntries(ITEMS.map(k=>[k,icon[k].toDataURL()]));
/* за склом вікна світ малюється втричі рідше: гра на паузі, телефон менше гріється */
let chilly=false,behind=0,pageBg='',hudT=0,invKey='',invSeen=null,invAt={};
const tabURL=Object.fromEntries(Object.entries(TAB_ART).map(([k,c])=>[k,c.toDataURL()]));
const uiURL=Object.fromEntries(Object.entries(ui).map(([k,c])=>[k,c.toDataURL()])),actURL=Object.fromEntries(Object.entries(actArt).map(([k,c])=>[k,c.toDataURL()]));
function setIcon(btn,k){const i=btn.firstElementChild;if(i.dataset.k!==k){i.dataset.k=k;i.src=((btn.id==='act'||btn.id==='roll')&&actURL[k])||uiURL[k]}}
setIcon($('bag'),'bag');setIcon($('map'),'map');setIcon($('full'),'full');setIcon($('roll'),'dash');setIcon($('stop'),'door');setIcon($('scrap'),'hammer');
$('stats').innerHTML='<div id="lvl"><span></span></div><div><div class="bar hp"><b style="background:var(--red)"></b><em></em></div></div><div id="needs"><img alt="Ситість" src="'+mini.meal.toDataURL()+'"><div class="bar"><b style="background:var(--green)"></b></div><img alt="Тепло" src="'+mini.cold.toDataURL()+'"><div class="bar"><b style="background:var(--blue)"></b></div></div><div id="xp" class="bar"><b style="background:var(--gold)"></b></div>';
/* колір землі з тим самим вечірнім відтінком, що й у грі */
function skyTint(hex){let c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));const mix=(o,a)=>c=c.map((v,i)=>v+(o[i]-v)*a),k=duskK();if(k>0&&k<1)mix([255,120,50],.22*Math.sin(k*Math.PI));if(k)mix([22,20,74],.6*k);return'#'+c.map(v=>Math.round(v/4)*4).map(v=>Math.min(255,v).toString(16).padStart(2,'0')).join('')}
function hud(){const bars=$('stats').querySelectorAll('.bar b'),icons=$('needs').querySelectorAll('img'),w=v=>clamp(v,0,100)+'%';
 bars[0].style.width=w(S.hp/maxHp()*100);bars[1].style.width=w(S.food);bars[2].style.width=w(S.warm);
 /* тепло видно лише тоді, коли холодно; межі різні, щоб шкала не блимала */chilly=inSnow()||S.warm<(chilly?95:80);$('needs').classList.toggle('cold',chilly);
 icons[0].classList.toggle('low',S.food<25);icons[1].classList.toggle('low',S.warm<35);
 $('stats').querySelector('em').textContent=Math.ceil(Math.max(0,S.hp))+'/'+maxHp();
 $('xp').firstElementChild.style.width=w(S.xp/(30+S.lvl*25)*100);$('lvl').firstElementChild.textContent=S.lvl;
 $('day').textContent=(indoors()?'Дім':REGIONS[regionAt(S.p.x+9,S.p.y+16)].n)+' · День '+S.day+' '+(raid&&raid.live?raid.last?'⚠ ':'⚠ набіг ':'')+(storm>0?'❄':night()?'☾':'☀');
 /* показуємо лише те, що щойно змінилося, щоб не закривати поле */
 const cur=MATS.map(k=>S.items[k]);if(invSeen)MATS.forEach((k,i)=>{if(cur[i]!==invSeen[i])invAt[k]=clock});invSeen=cur;
 const mats=MATS.filter(k=>clock-invAt[k]<5),k=mats.map(k=>k+S.items[k]).join();
 const heavy=load_()>.7?loadText():'',ik=k+heavy;if(ik!==invKey){invKey=ik;$('inv').innerHTML=(heavy?'<span class="'+(load_()>1?'over':'')+'">⚖ '+heavy+'</span>':'')+mats.map(k=>'<span><img alt="'+NAMES[k]+'" src="'+iconURL[k]+'">'+S.items[k]+'</span>').join('')}
 const badge=$('bag').lastElementChild;badge.hidden=!S.pts;badge.textContent=S.pts;
 const bg=indoors()?'#171320':skyTint(REGIONS[regionAt(S.p.x+9,S.p.y+16)].g[1]);if(bg!==pageBg){pageBg=bg;document.documentElement.style.background=document.body.style.background=bg;document.querySelector('meta[name=theme-color]').content=bg}
 storyTick();
 $('msg').textContent=msg;$('msg').hidden=msgT<=0;
 const t=target(),a=$('act');let ic='hand',lb='Дія';
 if(t){lb=t.label;ic=t.type==='foe'?'sword':t.type==='enter'||t.type==='door'?'door':t.type==='fire'||t.type==='stove'?'flame':t.type==='cast'||t.type==='fish'?'rod':t.type==='bench'?'hammer':t.type==='chest'?'bag':t.type==='bed'?'bed':t.type==='marta'?'talk':t.type==='folk'?(t.ic==='heart'?'talk':t.ic):t.type==='poi'?(t.o.kind==='camp'?'flame':'bag'):t.type==='plot'?'sprout':t.type==='fix'?'hammer':t.type==='loot'?'bag':t.type==='seed'?'hand':t.type==='sow'?'sprout':t.type==='tree'?'heart':t.type==='node'?(t.o.k==='tree'?'axe':t.o.k==='rock'||ORE[t.o.k]?'pick':'hand'):'hand';
  lb=lb.replace('Садити: ','Садити ').replace('Добути ','').replace(' у вогонь',' в огонь').replace('Увійти в хату','У хату').replace('Закинути вудку','Вудка').replace('Посадити насіння','Посадити').replace('Узяти насіння','Узяти').replace('Потрібна вудка','Без вудки')}
 if(roll>0&&dashReady()){ic='sword';lb='Удар!'}
 if(placing){ic='hammer';lb=placing.edit?'Переставити':placing.why?'Не можна':'Поставити'}
 $('stop').hidden=!placing;$('scrap').hidden=!(placing&&placing.edit);$('roll').hidden=!!(placing&&placing.edit);if(placing)$('stop').lastElementChild.textContent=placing.edit?'Готово':'Скасувати';
 a.classList.toggle('hot',!!fishing&&(fishing.st==='bite'||fishing.st==='fight'&&fishing.mode!=='calm'));if(a.lastElementChild.textContent!==lb){a.lastElementChild.textContent=lb;a.setAttribute('aria-label',lb)}/* підпис лише там, де малюнка замало: відсоток росту, риболовля, насіння, будова */a.classList.toggle('told',!!placing||!!fishing||/%|!|^Садити|^Без/.test(lb)&&lb!=='Удар!');setIcon(a,ic);a.classList.toggle('off',placing?!!placing.why||placing.edit&&!editPick():!t&&!(roll>0&&dashReady()));
 const food=autoFood();const e=$('eat');e.hidden=!!placing||!((S.food<60||lowHp()||tooCold())&&food);if(food){const img=e.firstElementChild;if(img.src!==iconURL[food])img.src=iconURL[food];e.lastElementChild.textContent=food==='bandage'||food==='tonic'?'Лікувати':food==='tea'||tooCold()&&!lowHp()?'Грітися':'Їсти'}
 $('roll').lastElementChild.style.setProperty('--cd',Math.round(clamp(rollCd/cdMax()*100,0,100)/4)*4+'%')}
let last=0;
function frame(ms){watchSpeed(ms-last);watchSharp(ms-last);const dt=Math.min(.05,(ms-last)/1000);last=ms;
 const aw=$('app').clientWidth,ah=$('app').clientHeight,dp=devicePixelRatio||1,k0=Math.max(2,Math.round(Math.max(1.5,Math.min(aw/260,ah/195))*dp)),k=k0<5?k0:3*Math.round(k0/3),cw=Math.ceil(aw*dp/k),ch=Math.ceil(ah*dp/k);
 if(cw&&ch){SS=lowFx||coarse?1:k%2?3:2;if(cv.width!==cw*SS||cv.height!==ch*SS||view.w!==cw||view.h!==ch){view.w=cw;view.h=ch;cv.width=cw*SS;cv.height=ch*SS;cv.style.width=cw*k/dp+'px';cv.style.height=ch*k/dp+'px';/* на великому екрані іконки не ростуть разом із полем */{const px=k/dp<2.3?k/dp:2;$('app').style.setProperty('--px',px+'px');skinDiscs(px)}}if($('turn').hidden){if(cine)cineTick(dt);if(holdAct&&!paused&&swing<=0){const t=target();if(t&&t.type==='node')act()}update(dt)}audioTick(dt);talkEase(dt);if(titled)drawTitle(cw,ch);else if(!paused||$('menu').hidden||$('menu').classList.contains('dlg')||++behind%3===0)draw(cw,ch);if(!titled&&!cine&&(hudT-=dt)<=0){hud();hudT=.1}}
 requestAnimationFrame(frame)}
const pad=$('pad'),knob=$('knob'),zone=$('zone'),app=$('app');let pid=null,ox=0,oy=0,holdAct=false,heldKey=false;
/* орієнтація: вертикальний телефон або просить повернути, або грає «боком» (полотно повернуте на 90°) */
const sideways=()=>store.get('popil-side')==='1',setSide=v=>{store.set('popil-side',v?'1':'0');layout(v)};
function layout(force){const w=innerWidth,h=innerHeight,upright=matchMedia('(pointer:coarse)').matches&&h>w&&w<600,side=upright&&(force===true||sideways());
 app.classList.toggle('side',side);app.style.cssText=side?`width:${h}px;height:${w}px;transform:translateX(${w}px) rotate(90deg)`:'';$('turn').hidden=!upright||side;
/* iPhone на весь екран, але застосунок не повідомив висоту своєї панелі: резервуємо місце самі */
 const under=!side&&w>h&&/iPhone/.test(navigator.userAgent)&&!navigator.standalone&&!document.fullscreenElement&&h>=Math.min(screen.width,screen.height)-2;
 const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;height:var(--st)';app.append(probe);if(under&&probe.offsetHeight<=50)app.style.setProperty('--st','78px');app.classList.toggle('bar',!side&&probe.offsetHeight>50);probe.remove();release()}
/* стрілки на кільці: куди веде палець */
const tickEls=[...pad.querySelectorAll('i')],TICKS=[[0,-1],[1,0],[0,1],[-1,0]];tickEls.forEach((t,i)=>t.style.transform='rotate('+i*90+'deg) translateY(-'+41+'px)');
const ticks=(x,y)=>{const l=Math.hypot(x,y)||1;tickEls.forEach((t,i)=>t.classList.toggle('on',(x*TICKS[i][0]+y*TICKS[i][1])/l>.38))};
/* точка дотику в координатах гри */
const local=e=>app.classList.contains('side')?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
/* джойстик закріплений: центр не рухається, палець може відходити далі за край */
const padAt=()=>{const b=pad.getBoundingClientRect();return local({clientX:b.left+b.width/2,clientY:b.top+b.height/2})};
function stick(e){const[px,py]=local(e);let x=px-ox,y=py-oy;const l=Math.hypot(x,y),M=46;
 if(l>M){x=x/l*M;y=y/l*M}
 knob.style.transform='translate('+x*.72+'px,'+y*.72+'px)';ticks(l<7?0:x,l<7?0:y);
 if(l<7){dir={x:0,y:0};return}const k=Math.min(1,l/30)/Math.hypot(x,y);dir={x:x*k,y:y*k}}
function release(){holdAct=heldKey=false;pid=null;dir={x:0,y:0};knob.style.transform='';ticks(0,0);pad.classList.add('idle')}
zone.addEventListener('pointerdown',e=>{if(pid!==null)return;e.preventDefault();[ox,oy]=padAt();const[tx,ty]=local(e);if(Math.hypot(tx-ox,ty-oy)>105){aimAt(tx,ty);return}pid=e.pointerId;try{zone.setPointerCapture(pid)}catch(_){}pad.classList.remove('idle');stick(e)});
zone.addEventListener('pointermove',e=>{if(e.pointerId===pid)stick(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,e=>{if(e.pointerId===pid)release()});
cv.addEventListener('pointerdown',e=>{if(placing){e.preventDefault();aimAt(...local(e))}});
addEventListener('resize',()=>layout());addEventListener('blur',()=>{for(const k in keys)delete keys[k];release()});
document.addEventListener('touchmove',e=>{if(!e.target.closest('#menu'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='TEXTAREA')e.preventDefault()});
/* повний екран, де браузер його дозволяє */
const fsRoot=document.documentElement,fsAsk=fsRoot.requestFullscreen||fsRoot.webkitRequestFullscreen,fsNow=()=>document.fullscreenElement||document.webkitFullscreenElement;
if(fsAsk&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)){$('full').hidden=false;$('full').onclick=async()=>{try{if(fsNow())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{await fsAsk.call(fsRoot);try{await screen.orientation.lock('landscape')}catch(e){}}}catch(e){$('full').hidden=true;say('Тут повний екран недоступний')}}}
$('sideOn').onclick=()=>setSide(true);
$('act').addEventListener('pointerdown',e=>{e.preventDefault();act();holdAct=!paused});
for(const n of['pointerup','pointercancel','pointerleave'])$('act').addEventListener(n,()=>holdAct=false);
$('roll').addEventListener('pointerdown',e=>{e.preventDefault();dash()});
/* дотик трохи повз кнопку: спрацьовує найближча, якщо палець не далі 16 пікселів від її краю */
const ACT_SLACK=16;
$('acts').addEventListener('pointerdown',e=>{if(e.target!==$('acts'))return;e.preventDefault();let best=null,bd=ACT_SLACK;for(const b of $('acts').querySelectorAll('button')){if(b.hidden)continue;const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)-r.width/2;if(d<bd){bd=d;best=b}}
 if(!best){if(placing)aimAt(...local(e));return}best.classList.add('down');if(best.id==='act'){act();holdAct=!paused}else if(best.id==='roll')dash();else best.click()});
for(const n of['pointerup','pointercancel'])$('acts').addEventListener(n,()=>holdAct=false);
$('stop').addEventListener('pointerdown',e=>{e.preventDefault();if(placing)stopPlacing()});$('scrap').addEventListener('pointerdown',e=>{e.preventDefault();dismantle()});
$('eat').addEventListener('pointerdown',e=>{e.preventDefault();eat()});$('bag').onclick=()=>{if(!paused){openTab(S.pts?'hero':'bag')}};
const keys={};
/* фізичні клавіші (e.code): працюють за будь-якої розкладки */
const MOVE={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
function kd(){if(paused||pid!==null)return;let x=0,y=0;for(const k in keys){x+=MOVE[k][0];y+=MOVE[k][1]}x=Math.sign(x);y=Math.sign(y);const l=Math.hypot(x,y)||1;dir={x:x/l,y:y/l}}
const toggle=(fn)=>{if(!paused)fn();else close()};
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA'){if(e.code==='Escape')close();return}if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(cine){if(['Enter','Space','Escape'].includes(c)&&!e.repeat){e.preventDefault();endFinale()}return}if(titled){if(c==='Enter'&&e.target.tagName!=='BUTTON')startGame(false);return}
 if(MOVE[c]){if(!paused)e.preventDefault();keys[c]=1;kd()}
 else if(c==='Space'){if(!paused){e.preventDefault();/* утримання пробілу: як палець на кнопці */if(!e.repeat||!fishing&&(target()||{}).type!=='cast')act();heldKey=true}}
 else if(e.repeat)return;
 else if(c==='ShiftLeft'||c==='ShiftRight')dash();
 else if(c==='KeyE')eat();
 else if(c==='KeyI')toggle(()=>openTab(S.pts?'hero':'bag'));
 else if(c==='KeyM')toggle(openMap);
 else if(c==='KeyB')toggle(buildMenu);
 else if(c==='KeyX')dismantle();
 else if(c==='Escape'&&placing&&!paused)stopPlacing();
 else if(c==='Escape'&&paused)close()});
addEventListener('keyup',e=>{if(e.code==='Space')heldKey=false;if(keys[e.code]){delete keys[e.code];kd()}});
setInterval(save,4000);addEventListener('pagehide',save);document.addEventListener('visibilitychange',save);
if(solid(S.p.x,S.p.y))S.p=indoors()?{...ROOM_IN}:{x:door.x-9,y:door.y+2};
layout();backup();save();
$('cineSkip').onclick=()=>endFinale();
$('hintX').onclick=()=>{if(hintNow)S.tut[hintNow.id]=1;showHint()};$('hintOff').onclick=()=>{setHints(false);showHint();say('Навчання вимкнено. Повернути можна в меню',3)};
/* адреса з #play одразу відкриває гру */
if(location.hash==='#play')hello(!hasGame());else showTitle();
$('map').addEventListener('click',()=>{if(!paused)openMap()});
requestAnimationFrame(frame);
/* окрема адреса (GitHub Pages): гра з початкового екрана працює й без інтернету */
if('serviceWorker'in navigator&&/(\.github\.io|^localhost)$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
