'use strict';
let respawnT=0,foes=[],parts=[],texts=[],msg='',msgT=0,dir={x:0,y:0},face={x:0,y:1},swing=0,walk=0,moving=false,roll=0,rollCd=0,rollBuf=0,tk='axe',stam=100,stamWait=0,atkCd=0,eatCd=0,calm=9,rollV={x:0,y:1},land=0,fx=[],puffT=0,dodged=false,counter=0,stopT=0,storm=0,stormIn=50,iceV={x:0,y:0},prints=[],printT=0,coldSaid=0,actBuf=false,hurt=0,shake=0,fade=0,spawnT=3,fishing=null,clock=0,paused=false,martaPos={x:(31+OX)*T,y:(14+OY)*T,d:0,v:1,w:0,s:0,wait:2,path:[]};
const say=(m,s=3.5)=>{msg=m;msgT=s};
const night=()=>S.t>DAY,maxHp=()=>100+S.attr.vit*10+(S.relics.heart?25:0);
const center=()=>({x:S.p.x+9,y:S.p.y+16});

/* ---------- ефекти ---------- */
/* мальований ефект із кадрів FX: k назва, T тривалість */
const addFx=(k,x,y,T,flip=false)=>fx.push({k,x,y,t:0,T,flip});
/* білий піксельний дим */
function smoke(x,y,n,v){for(let i=0;i<n;i++){const a=Math.random()*TAU;parts.push({x:x+Math.cos(a)*3,y:y+Math.sin(a)*2,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.45-6,g:-14,t:.25+Math.random()*.35,c:['#ffffff','#eef3ff','#d8dce8'][i%3],s:2+i%3,puff:1})}}
/* dx, dy: куди летять уламки */
function burst(x,y,cols,n=10,up=60,dx=0,dy=0){if(lowFx)n=Math.ceil(n/2);for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*70+dx*(30+Math.random()*70),vy:-Math.random()*up+dy*30,g:160,t:.4+Math.random()*.4,c:cols[i%cols.length],s:Math.random()<.3?3:2})}
const float=(x,y,s,c='#fbeccb',img)=>texts.push({x,y,s,c,img,t:1.1});
const safe=()=>indoors()||S.village.territory.some(id=>{const z=TERRITORIES[id],m=center();return z&&m.x>=z.x0*T&&m.x<z.x1*T&&m.y>=z.y0*T&&m.y<z.y1*T});
const addProf=(id,n)=>{if(id)S.prof[id]=(S.prof[id]||0)+n};
function gain(k,n,x,y){S.items[k]+=n;if(!safe())S.exp[k]=(S.exp[k]||0)+n;addProf(PROF_BY_ITEM[k],n);S.stats[k]=(S.stats[k]||0)+n;float(x,y-texts.filter(t=>t.t>.9).length*11,'+'+n,'#fbeccb',icon[k]);if(!popDrops(k,n,x,y))sfx('pick')}
function addXp(n){S.xp+=n;const need=()=>30+S.lvl*25;let up=false;while(S.xp>=need()){S.xp-=need();S.lvl++;up=true;if(S.lvl<=ATTR_MAX*5+1)S.pts++}if(up){S.hp=maxHp();jingle();burst(S.p.x+9,S.p.y+8,['#ffc24d','#fff1a8','#9bd45a'],40,110);say('Рівень '+S.lvl+'! Нове очко розвитку чекає в торбі',5)}}

/* ---------- завдання ---------- */
const stat=k=>S.stats[k]||0;
const QUESTS=[['Нарубай 8 дерева',()=>stat('wood')>=8],['Посади 3 грядки біля ставка',()=>stat('plant')>=3],['Зайди у свою хату',()=>stat('enter')>=1],['Полагодь хату: фундамент, стіни й дах (торба → Будова)',()=>S.home>=3],['Перечекай ніч',()=>S.day>=2],['Зроби вудку й злови рибу',()=>stat('fish')>=1],['Звари юшку на печі',()=>stat('cook')>=1],['Відбийся від 3 звірів',()=>stat('kill')>=3],['Відкрий ящик у руїнах на сході',()=>stat('ruinCrate')>=1],['Прибудуй кімнату для гості',()=>S.home>=GUEST],['Здолай велетня в руїнах',()=>stat('brute')>=1],['Забери прадавнє насіння',()=>S.fin.stage>=1],['Посади насіння у своєму дворі',()=>S.fin.stage>=2],['Вбережи паросток в останню ніч',()=>S.fin.stage>=3]];
function checkQuest(){const q=QUESTS[S.quest];if(q&&q[1]()){S.quest++;say('Завдання виконано: '+q[0]);jingle([784,988,1319]);float(S.p.x+9,S.p.y-4,'+25 досвіду','#ffc24d');addXp(25);save()}}

/* ---------- меню ---------- */
let openedAt=0;
/* пункт меню: {n назва, d опис, img, cost ціна, off, f дія} */
const safeTap=f=>()=>{if(performance.now()-openedAt>350)f()};
const pic=i=>make(14,14,(r,e,x)=>x.drawImage(i,0,0));
const VERSION='7.1.4';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function itemButton(it){const b=el('button','item');if(it.img)b.append(pic(it.img));const s=el('span','',it.n);if(it.d)s.append(el('small','',it.d));
 if(it.cost){const c=el('span','cost');for(const[k,v]of Object.entries(it.cost)){const i=el('i',have(k)>=v?'':'no'),im=el('img');im.src=iconURL[k];im.alt='';i.append(im,NAMES[k]+' '+have(k)+'/'+v);c.append(i)}s.append(c)}
 b.append(s);if(it.sel)b.classList.add('sel');b.disabled=!!it.off;b.onclick=safeTap(()=>{sfx('tap');it.f()});return b}
const TABS=[['bag','Речі','bag'],['hero','Герой','face'],['gear','Амуніція','gearup'],['build','Будова','hut'],['map','Мапа','map'],['set','Меню','gear']];
function openTab(t){picked='';armed='';resetArm=false;({bag,hero:heroMenu,gear:gearMenu,build:buildMenu,map:openMap,set:settings})[t]()}
/* o: tab = активна вкладка, cls = розкладка вмісту. Повертає вміст меню */
function open(title,text,items,o={}){const m=$('menu'),old=m.querySelector('.body'),top=!m.hidden&&old&&m.dataset.t===title?old.scrollTop:0;if(m.hidden)openedAt=performance.now();$('app').classList.add('menu');paused=true;m.hidden=false;m.dataset.t=title;m.classList.toggle('dlg',o.cls==='talk');$('app').classList.toggle('glass',o.cls!=='talk');if(typeof release==='function')release();m.innerHTML='';dir={x:0,y:0};
 const head=el('div','head');head.append(el('h2','',title),el('p','',text||''));const x=el('button','x','✕');x.setAttribute('aria-label','Закрити');x.onclick=safeTap(close);head.append(x);m.append(head);
 if(o.tab){const nav=el('div','tabs');for(const[id,n,ic]of TABS){const b=el('button',id===o.tab?'sel':''),i=el('img');i.src=tabURL[ic];i.alt='';b.append(i);b.setAttribute('aria-label',n);b.title=n;if(id==='hero'&&S.pts)b.append(el('em','',S.pts));b.onclick=safeTap(()=>openTab(id));nav.append(b)}m.append(nav)}
 const body=el('div','body '+(o.cls||''));body.append(...items.map(itemButton));m.append(body);body.scrollTop=top;return body}
function close(){$('menu').hidden=true;$('app').classList.remove('menu','glass');paused=false;if(document.activeElement)document.activeElement.blur();if(typeof kd==='function')kd();save()}
/* удома, у дворі та біля поставленої скрині матеріали беруться і з торби, і зі скрині */
/* хатина рибалки за кілька кроків від двору, тож скриня доступна й там */
const nearStore=()=>safe()||!indoors()&&fisherHere()&&dist(HUT.x,HUT.y+30,S.p.x+9,S.p.y+16)<90||!indoors()&&smithHere()&&dist(FORGE.x+15,FORGE.y+12,S.p.x+9,S.p.y+16)<90||S.built.some(b=>b.k==='chest'&&dist(b.x*T+8,b.y*T+8,S.p.x+9,S.p.y+16)<70);
const have=k=>S.items[k]+(nearStore()?S.chest[k]||0:0);
const can=c=>Object.entries(c).every(([k,v])=>have(k)>=v),pay=c=>{for(const[k,v]of Object.entries(c)){const a=Math.min(v,S.items[k]);S.items[k]-=a;if(v>a)S.chest[k]-=v-a}};
/* група пунктів під спільним заголовком */
function group(body,title,items){items=[...items.filter(i=>!i.off),...items.filter(i=>i.off)];if(items.length)body.append(el('h3','wide',title),...items.map(itemButton))}

/* ---------- характеристики героя ---------- */
const worn=slot=>GEAR[S.eq[slot]]||BARE[slot];
const baseDmg=()=>worn('weapon').dmg*(1+S.attr.str*.05)*(S.whet>0?1.25:1)*(S.smith.mark?1.1:1),critK=()=>S.attr.luck*.03;
const hitCd=()=>worn('weapon').cd*(1-S.attr.agi*.03),hitCost=()=>worn('weapon').st*(S.attr.end>=5?.85:1);
const defence=()=>worn('armor').def*(worn('boots').def||1)*(worn('coat').def||1);
/* ---------- холод ---------- */
const coldRes=()=>clamp(Object.keys(SLOTS).reduce((a,s)=>a+(worn(s).warm||0),0),0,COLD.cap);
const inSnow=()=>!indoors()&&regionAt(S.p.x+9,S.p.y+16)==='snow',storming=()=>storm>0;
/* скільки тепла губиться за секунду просто неба */
const coldRate=()=>(inSnow()?COLD.base*(night()?COLD.night:1)*(storming()?COLD.storm:1):night()?2.2:-.8)*(inSnow()||night()?(1-coldRes())*(S.tea>0?COLD.tea:1):1);
const chill=()=>S.warm<15?{walk:.75,stam:.5}:S.warm<35?{walk:.9,stam:.75}:{walk:1,stam:1};
function freeze(n){S.warm=Math.max(0,S.warm-n);float(S.p.x+9,S.p.y-8,'❄ -'+n,'#aef0ff')}
/* похідне вогнище: лише гріє, ворогів не відлякує */
function placeFire(){if(indoors())return say('Надворі від нього більше користі');if(!can(COLD.fireCost))return say('Треба 4 дерева й 1 вугілля');const m=center();let x=m.x+face.x*20,y=m.y+face.y*16+4;if(worldSolid(x,y)||onIce(x,y)){x=m.x;y=m.y+6}pay(COLD.fireCost);S.kf={x,y,t:COLD.fireTime};burst(x,y,['#ff8a2e','#ffd36b'],18,80);sfx('fire');save()}
const maxStam=()=>100+S.attr.end*5,stamRegen=()=>(1+S.attr.end*.03)*(worn('armor').regen||1)*(S.relics.rune?1.25:1)*chill().stam;
const capacity=()=>worn('pack').cap+S.attr.str*4,weight=()=>ITEMS.reduce((a,k)=>a+S.items[k]*(WEIGHT[k]??1),0),load_=()=>weight()/capacity();
/* до 70% вантаж не заважає, далі крок повільніший, понад 100% дуже повільно і без перекиду */
const loadSpeed=()=>{const l=load_();return l>1?.6:l>.7?1-(l-.7)*.5:1};
const walkSpeed=()=>(S.food<=0?45:74)*worn('boots').speed*(worn('armor').speed||1)*loadSpeed()*chill().walk*(inSnow()&&!worn('boots').snow?.85:1);
const bonus=()=>(S.attr.str>=5?1:0)+(Math.random()<S.attr.luck*.04?1:0),seedK=()=>S.attr.luck>=5?2:1;
const pct=v=>Math.round(v*100)+'%',signed=v=>(v>0?'+':'−')+pct(Math.abs(v));
function gearText(g){const o=[];if(g.dmg)o.push('шкода '+g.dmg,'пауза '+String(g.cd).replace('.',',')+' с','сили '+g.st,'дальність '+g.reach);if(g.def&&g.def<1)o.push(signed(g.def-1)+' шкоди по тобі');if(g.speed&&g.speed!==1)o.push('крок '+signed(g.speed-1));if(g.regen)o.push('відновлення сил '+signed(g.regen-1));if(g.warm)o.push('захист від холоду '+signed(g.warm));if(g.cap)o.push('вантаж '+g.cap);if(g.note)o.push(g.note);const t=o.join(' · ')||'без переваг';return t[0].toUpperCase()+t.slice(1)}
const gearIcon=g=>ui[g.ic]||icon[g.ic];
function bench(){const made=(n,apply,c)=>()=>{pay(c);apply();jingle();burst(S.p.x+9,S.p.y+10,['#ffc24d','#fbeccb'],20,90);say(n+': готово!');save();bench()};
 const b=open('Майстерня',nearStore()?'Матеріали беруться з торби та скрині.':'Матеріали беруться з торби: скрині поруч немає.',[]);
 const lv=BUILDINGS.house.levels[S.home];if(lv&&safe())group(b,'Хата: етап '+(S.home+1)+' з '+BUILDINGS.house.levels.length,[{...lv,img:ui.hut,off:!can(lv.cost),f:()=>{raiseHouse();bench()}}]);
 group(b,'Витратне',SUPPLIES.map(s=>({n:s.n,d:s.d,cost:s.cost,img:icon[s.k],off:!can(s.cost),f:made(s.n,()=>gain(s.k,1,S.p.x+9,S.p.y),s.cost)})));
 group(b,'Інструменти',Object.entries(TOOLS).filter(([k])=>S[k]<TOOL_MAX).map(([k,t])=>{const c=t.cost(S[k]);return{n:t.n+' '+(S[k]+1),d:t.d[0].toUpperCase()+t.d.slice(1),cost:c,img:ui[k],off:!can(c),f:made(t.n,()=>S[k]++,c)}}));
 for(const[slot,title]of[...Object.entries(SLOTS),[undefined,'Похідне']])group(b,title,Object.entries(GEAR).filter(([k,g])=>g.slot===slot&&!S[k]).map(([k,g])=>{const wait=g.needs&&!S[g.needs],cost=gearCost(g);return{n:g.n,d:wait?'Спершу зроби: '+GEAR[g.needs].n.toLowerCase():gearText(g)+(cost!==g.cost?' · дешевше: коваль':''),cost,img:gearIcon(g),off:wait||!can(cost),f:made(g.n,()=>{S[k]=1;if(slot)S.eq[slot]=k},cost)}}))}
function gearMenu(){const b=open('Амуніція','Натисни, щоб одягнути. У кожному розділі працює одна річ.',[],{tab:'gear'});
 for(const slot in SLOTS)group(b,SLOTS[slot],[['',BARE[slot]],...Object.entries(GEAR).filter(([k,g])=>g.slot===slot&&S[k])].map(([k,g])=>({n:g.n,d:gearText(g),img:gearIcon(g),sel:S.eq[slot]===k,f:()=>{S.eq[slot]=k;tone(300,.08,'triangle',.06,420);gearMenu()}})));
 section(b,'Інструменти й похідне',[{n:'Сокира',img:ui.axe,t:'сокира',q:S.axe},{n:'Кайло',img:ui.pick,t:'кайло',q:S.pick},...Object.entries(GEAR).filter(([k,g])=>!g.slot&&S[k]).map(([,g])=>({n:g.n,img:gearIcon(g),t:g.n.split(' ').pop().toLowerCase()}))]);b.lastChild.className='wide'}
function stove(){const R_=[['Звичайна юшка',{fish:1,potato:1},1],['Городній горщик',{carrot:1,pumpkin:1},2],['Печена картопля',{potato:3,wood:1},2],['Цілющий відвар',{herb:3},1,'tonic'],['Трав’яний чай',{herb:2,berry:1},1,'tea']];
 open('Піч','Юшка відновлює ситість, життя й тепло. Відвар лікує.',R_.map(([n,c,q,out='meal'])=>({n,d:(q>1?q+' порції: кожна ':'')+({meal:'+50 ситості, +25 життя',tonic:'+45 життя',tea:'+50 тепла, хвилину мерзнеш удвічі повільніше'})[out],cost:c,img:icon[out],off:!can(c),f:()=>{pay(c);gain(out,q,S.p.x+9,S.p.y);if(out==='meal')S.stats.cook=stat('cook')+1;addXp(8);stove()}})))}
function chest(){const move_=(from,to,k,n)=>{const q=Math.min(n,from[k]||0);from[k]-=q;to[k]=(to[k]||0)+q;sfx('tap');chest()},cell=(src,to,k)=>({n:NAMES[k],img:icon[k],t:NAMES[k],q:src[k],f:()=>move_(src,to,k,10)});
 const b=open('Скриня','Натисни, щоб перекласти 10. '+loadText()+'.',[{n:'Скласти матеріали',d:'Їжа лишиться в торбі',img:ui.bag,f:()=>{for(const k of MATS){S.chest[k]=(S.chest[k]||0)+S.items[k];S.items[k]=0}sfx('build');chest()}}],{cls:'two chest'});
 section(b,'У торбі',ITEMS.filter(k=>S.items[k]).map(k=>cell(S.items,S.chest,k)));section(b,'У скрині',ITEMS.filter(k=>S.chest[k]).map(k=>cell(S.chest,S.items,k)))}
const loadText=()=>'Вантаж '+Math.ceil(weight())+'/'+capacity();
let resetArm=false;
function section(body,title,cells){const s=el('section'),d=el('div','grid');s.append(el('h3','',title),d);
 for(const c of cells){const b=el('button',(c.sel?'sel ':'')+(c.f?'':'info ')+(c.zero?'zero':''));if(c.img)b.append(pic(c.img));b.append(el('span','',c.t));if(c.q!==undefined)b.append(el('em','',c.q));b.disabled=!c.f;b.setAttribute('aria-label',c.n+' '+(c.q??c.t));b.title=c.n;b.onclick=safeTap(()=>c.f());d.append(b)}body.append(s)}
function resetRuntime(){if(cine)stopCine();finSong=false;spotVer=-1;placing=null;raid=null;raidNote='';warnedDay=0;raidF=null;raidBase=null;rebuilt();fogKey='';fogDirty=true;shots=[];falls=[];deads=[];fx=[];prints=[];storm=0;stormIn=50;iceV={x:0,y:0};coldSaid=0;slowT=0;land=0;counter=0;stopT=0;actBuf=false;dashHit=null;objCache.clear();felled=[];drops=[];foes=[];parts=[];texts=[];fishing=null;fisherPos=null;smithPos=null;stam=100;roll=0;rollCd=0;atkCd=0;eatCd=0;hurt=0;swing=0;rips=[];if(!indoors()&&nearHole(S.p.x+9,S.p.y+18,1.4))S.p.y=HOLE.y+6;if(solid(S.p.x,S.p.y))S.p=indoors()?{...ROOM_IN}:{x:door.x-9,y:door.y+2}}
function replaceState(next){store.set(SAFETY,pack(S));S=next;saveLocked=false;resetRuntime();save()}
/* почати спочатку лише тоді, коли стара гра надійно в копії */
function newGame(){if(!keepOld(S))return false;S=fresh();saveLocked=false;resetRuntime();save();return true}
const NO_COPY='Не вистачає пам’яті для копії старої гри, тому нову не почато. Збережи код: Меню → Збереження';
let armed='';
const confirmTap=(id,fn,again)=>()=>{if(armed!==id){armed=id;return again()}armed='';fn()};
function saveMenu(note){const slots=[...BACKUPS.map((k,i)=>[k,'Копія '+(i+1)]),...OLD.map((k,i)=>[k,'Попередня гра '+(i+1)]),[SAFETY,'Перед заміною'],['popil-before-update','До оновлення']],items=[{n:'Експортувати код',d:'Збережи його в Нотатках',f:()=>codeBox(true)},{n:'Імпортувати код',f:()=>codeBox(false)}];
 for(const[k,label]of slots){const b=readSlot(k);if(!b||b.error)continue;items.push({n:armed===k?'Натисни ще раз: відновити':'Відновити: '+label,d:'День '+b.state.day+' · рівень '+b.state.lvl+' · '+new Date(b.at).toLocaleString('uk-UA'),f:confirmTap(k,()=>{replaceState(b.state);close();say('Копію відновлено')},()=>saveMenu())})}
 open('Збереження',note||'Гра зберігається сама. Код експорту захищає прогрес, якщо браузер очистить дані.',items,{tab:'set'})}
function codeBox(out){armed='';const body=open(out?'Експорт':'Імпорт',out?'Скопіюй увесь код і збережи.':'Встав код збереження.',[],{tab:'set'});
 const t=el('textarea'),b=el('button','item');t.rows=4;t.readOnly=out;t.setAttribute('aria-label','Код збереження');b.textContent=out?'Скопіювати':'Відновити з коду';
 if(out){t.value=exportCode();b.onclick=()=>{const pick=()=>{t.select();b.textContent='Виділено: скопіюй вручну'};try{navigator.clipboard.writeText(t.value).then(()=>b.textContent='Скопійовано ✓',pick)}catch(e){pick()}}}
 else{let next=null;b.onclick=()=>{try{const code=t.value;next=decodeCode(code);if(armed!==code){armed=code;b.textContent='День '+next.day+', рівень '+next.lvl+'. Натисни ще раз';return}armed='';replaceState(next);close();say('Прогрес імпортовано')}catch(e){b.textContent='Не вдалося: '+e.message}}}
 body.append(t,b)}
let picked='';
function useItem(k){if(k==='whet'){if(!S.items.whet)return;S.items.whet--;S.whet=40;tone(900,.1,'square',.04,1300);say('Зброю нагострено')}else{paused=false;eat(k);paused=true}}
/* що робить річ: коротко, щоб вирішити, чи вона потрібна */
const ABOUT={meal:'+50 ситості, +25 життя, зігріває',tonic:'+45 життя',bandage:'+40 життя',tea:'гріє, хвилину мерзнеш повільніше',fish:'+16 ситості',pumpkin:'+28 ситості',carrot:'+18 ситості',potato:'+16 ситості',berry:'+9 ситості',whet:'зброя б’є сильніше 40 ударів'};
/* обрана річ: замість заголовка торби її назва та дії. Другий дотик по їжі її вживає */
function pickBar(k){const head=$('menu').querySelector('.head'),row=el('div','pick'),n=S.items[k],use=FOOD.includes(k)||k==='whet',add=(t,cls,f,l)=>{const q=el('button',cls,t);if(l)q.setAttribute('aria-label',l);q.onclick=safeTap(f);row.append(q)},
 w=WEIGHT[k]??1,nm=el('span','',NAMES[k][0].toUpperCase()+NAMES[k].slice(1)+' ×'+n);nm.append(el('small','',ABOUT[k]||(w?'вага '+String(Math.round(w*n*10)/10).replace('.',','):'нічого не важить')));row.append(pic(icon[k]),nm);
 const out=m=>()=>{dropItem(k,m);if(!S.items[k])picked='';bag();say(indoors()?'Винесено за поріг':'Лежить поруч: можна підібрати')};
 if(use)add('Ужити','use',()=>{useItem(k);if(!S.items[k])picked='';bag()});add('Викинути','',out(1),'Викинути одну');if(n>10)add('10','',out(10),'Викинути 10');if(n>1)add('Усе','',out(n),'Викинути все');
 head.querySelector('h2').hidden=true;head.querySelector('p').replaceWith(row)}
const pickCell=(c,k)=>({...c,sel:picked===k,f:S.items[k]?()=>{if(picked===k&&(FOOD.includes(k)||k==='whet')){useItem(k);if(!S.items[k])picked=''}else picked=k;bag()}:null});
function bag(){if(!S.items[picked])picked='';const b=open('Торба',loadText()+(load_()>1?': заважко, перекиду немає':load_()>.7?': крок повільніший':'')+' · життя '+Math.ceil(S.hp)+'/'+maxHp()+' · ситість '+Math.round(S.food),[],{tab:'bag',cls:'two'}),cell=k=>({n:NAMES[k],img:icon[k],t:NAMES[k],q:S.items[k],zero:!S.items[k]});
 section(b,'Матеріали',[...[...MATS,'whet'].map(k=>pickCell(cell(k),k)),{n:'Похідне вогнище: 4 дерева, 1 вугілля',img:ui.camp,t:'вогнище',q:'45 с',zero:!can(COLD.fireCost),f:!indoors()&&can(COLD.fireCost)?()=>{close();placeFire()}:null}]);
 section(b,'Їжа й ліки',FOOD.map(k=>pickCell(cell(k),k)).concat({n:'Альбом риб',img:fishIcon,t:'альбом',q:Object.keys(S.album).length,f:album}));
 section(b,'Насіння: обери для грядки',Object.entries(CROPS).map(([k,c])=>({n:c.n,img:icon[k],sel:S.seedType===k,t:S.lvl<c.lvl?'рівень '+c.lvl:c.n.toLowerCase(),q:S.lvl<c.lvl?undefined:S.seeds[k],f:S.lvl<c.lvl?null:()=>{S.seedType=k;bag()}})));if(picked)pickBar(picked)}
function heroMenu(){const b=open('Герой','Рівень '+S.lvl+' · досвід '+Math.floor(S.xp)+'/'+(30+S.lvl*25)+' · '+(S.pts?'вільних очок: '+S.pts:'нове очко дає рівень'),[],{tab:'hero',cls:'hero'});
 for(const k in ATTRS){const a=ATTRS[k],v=S.attr[k],row=el('div','attr'),mid=el('div'),top=el('div','top'),pips=el('span','pips'),add=el('button','','+');for(let i=0;i<ATTR_MAX;i++)pips.append(el('i',(i<v?'on':'')+(i===4||i===9?' key':'')));
  top.append(el('b','',a.n+' '+v),pips);mid.append(top,el('small','','За очко: '+a.d),el('small',v>=5?'got':'','5: '+a.m5),el('small',v>=10?'got':'','10: '+a.m10));
  add.disabled=!S.pts||v>=ATTR_MAX;add.setAttribute('aria-label','Підвищити: '+a.n);add.onclick=safeTap(()=>{if(!S.pts||S.attr[k]>=ATTR_MAX)return;const was=maxHp();S.pts--;S.attr[k]++;S.hp+=maxHp()-was;tone(660,.08,'square',.04,990);save();heroMenu()});
  row.append(pic(ui[a.ic]),mid,add);b.append(row)}
 const s=el('section'),d=el('div','rows');for(const[n,v]of[['Життя',Math.ceil(S.hp)+'/'+maxHp()],['Шкода',Math.round(baseDmg())+(S.whet?' (нагострено: '+S.whet+')':'')+(S.smith.mark?' · клеймо':'')],['Ударів за секунду',(1/Math.max(.26,hitCd())).toFixed(1).replace('.',',')],['Критичний удар',pct(critK())],['Захист',pct(1-defence())],['Від холоду',pct(coldRes())],['Крок',pct(walkSpeed()/74)],['Вантаж',Math.ceil(weight())+'/'+capacity()]]){const r=el('div','',n);r.append(el('b','',v));d.append(r)}
 for(const p of POIS)if(S.relics[p.id]){const r=el('div','',p.n);r.append(el('b','',p.d));d.append(r)}
 s.append(el('h3','','Показники'),d);b.append(s);
 if(Object.values(S.attr).some(v=>v))b.append(itemButton({n:armed==='respec'?'Натисни ще раз: повернути всі очки':'Перерозподілити очки',cost:RESPEC,off:!can(RESPEC),f:confirmTap('respec',()=>{pay(RESPEC);for(const k in S.attr){S.pts+=S.attr[k];S.attr[k]=0}S.hp=Math.min(S.hp,maxHp());save();heroMenu()},()=>heroMenu())}))}
function settings(){const b=open('Меню','Гра зберігається сама.',[{n:'Збереження',d:'Резервні копії, експорт та імпорт',f:()=>{armed='';saveMenu()}},{n:'Звук: '+(sound?'увімкнено':'вимкнено'),f:()=>{setSound(!sound);settings()}},
 {n:'Підказки навчання: '+(S.tutOff?'вимкнено':'увімкнено'),d:'З’являються, коли потрібні, і зникають, щойно все вийшло',f:()=>{setHints(S.tutOff);settings()}},{n:'Стрілка до цілі: '+(guideOn()?'увімкнено':'вимкнено'),f:()=>{store.set('popil-guide',guideOn()?'0':'1');settings()}},{n:'На стартовий екран',f:()=>{close();showTitle()}},
 ...(sideways()?[{n:'Режим «боком»: увімкнено',d:'Натисни, щоб знову повертати екран разом із телефоном',f:()=>{setSide(false);close()}}]:[]),
 {n:resetArm?'Натисни ще раз: почати спочатку':'Почати спочатку',d:'Ця гра лишиться в копіях: Збереження → «Попередня гра»',f:()=>{if(!resetArm){resetArm=true;return settings()}resetArm=false;if(!newGame()){close();return say(NO_COPY,8)}close();walked=0;hello(true)}}],{tab:'set'});b.prepend(volRow('Музика','music',volMu),volRow('Звуки гри','fx',volFx));b.append(el('claude-share'),el('div','ver','Версія '+VERSION))}
/* гучність: 0 вимикає */
function volRow(name,kind,v){const row=el('div','vol'),bar=el('span','pips');for(let i=1;i<=10;i++)bar.append(el('i',i<=v?'on':''));const btn=(t,d,l)=>{const q=el('button','',t);q.setAttribute('aria-label',name+': '+l);q.disabled=!sound||v+d<0||v+d>10;q.onclick=safeTap(()=>{setVol(kind,v+d);sfx(kind==='fx'?'chop':'tap');settings()});return q};const off=el('button','mute',v?'Вимкнути':'Увімкнути');off.setAttribute('aria-label',(v?'Вимкнути: ':'Увімкнути: ')+name);off.disabled=!sound;off.onclick=safeTap(()=>{muteBus(kind);settings()});row.append(el('b','',name),btn('−',-1,'тихіше'),bar,btn('+',1,'гучніше'),el('em','',v*10+'%'),off);return row}

/* ---------- дії ---------- */
const indoors=()=>S.scene==='house';
const SCENES={house:{solid:houseSolid,target:houseTarget,draw:(...a)=>drawRoom(...a)},world:{solid:worldSolid,target:worldTarget,draw:(...a)=>drawWorld(...a)}};
const solid=(x,y)=>SCENES[S.scene].solid(x+9,y+18),target=()=>SCENES[S.scene].target(center());
function goScene(id,pos,look){S.scene=id;S.p={...pos};face=look;fade=1;fishing=null}
/* незмінні перешкоди: діють і на героя, і на ворогів */
function staticSolid(fx,fy){
 if(fx<6||fx>W*T-6||fy<T+6||fy>H*T-4||inWater(fx,fy)&&!onPier(fx,fy)||hutSolid(fx,fy)||forgeSolid(fx,fy))return true;
 if(fx>house.x+6&&fx<house.x+102&&fy>house.y+36&&fy<house.y+94)return true;
 if(nearHole(fx,fy,1.15))return true;
 if(solids.some(b=>fx>b.x-3&&fx<b.x+b.w+3&&fy>b.y&&fy<b.y+b.h+3))return true;
 return false}
function worldSolid(fx,fy,foe){return staticSolid(fx,fy)||builtSolid(fx,fy,foe)||near(fx-8,fy-12,12).some(n=>!n.back&&n.k!=='bush'&&n.k!=='herb'&&Math.abs(n.x+8-fx)<8&&Math.abs(n.y+12-fy)<6)}
function houseTarget(m){let k=null,bd=30;for(const n in SPOTS){if(n==='marta'&&S.home<GUEST)continue;const d=dist(m.x,m.y,SPOTS[n].x,SPOTS[n].y);if(d<(n==='door'?18:bd)&&d<=bd){k=n;bd=d}}return k?{type:k,label:SPOTS[k].label}:null}
function worldTarget(m){if(placing)return null;
 if(fishing)return{type:'fish',label:fishLabel()};
 const f=foes.find(f=>f.st!=='spawn'&&dist(m.x,m.y,f.x,f.y)<worn('weapon').reach+(f.big?10:0));if(f)return{type:'foe',label:'Бити'};
 const near_=S.bags.filter(b=>dist(m.x,m.y,b.x,b.y)<22),bag=near_.find(b=>!b.d);if(bag)return{type:'loot',o:bag,label:'Повернути речі'};
 const ft=finTarget(m);if(ft)return ft;const poi=poiTarget(m);if(poi)return poi;
 if(dist(m.x,m.y,door.x,door.y)<20)return{type:'enter',label:'Увійти в хату'};
 const bt=builtTarget(m);if(bt&&bt.type!=='fix')return bt;
 let best=null,bd=25;for(const n of near(m.x-8,m.y-12,25))if(!n.back){const d=dist(m.x,m.y,n.x+8,n.y+12);if(d<bd){bd=d;best=n}}
 if(best)return{type:'node',o:best,label:{tree:'Рубати',rock:'Довбати',bush:'Зібрати',scrap:'Розібрати',crate:'Відкрити',copper:'Добути мідь',iron:'Добути залізо',crystal:'Добути кришталь',coal:'Добути вугілля',herb:'Нарвати',resin:'Зібрати смолу',wreck:'Розібрати'}[best.k]};
 for(const q of beds())if(dist(m.x,m.y,q.x+8,q.y+8)<12){const c=q.o[q.i];return{type:'plot',o:q,label:!c?'Садити: '+CROPS[S.seedType].n.toLowerCase():c.g>=1?'Урожай!':'Росте '+(c.g*100|0)+'%'}}
 if(bt)return bt;
 /* у бою кнопка лишається для бою */if(S.home>=GUEST&&!(raid&&raid.live)&&!foes.some(f=>dist(f.x,f.y,m.x,m.y)<150)){const d=dist(m.x,m.y,martaPos.x+9,martaPos.y+16);if(d<24&&d<dist(m.x,m.y,fire.x,fire.y))return{type:'marta',label:'Поговорити'}}
 if(!foes.some(f=>dist(f.x,f.y,m.x,m.y)<150)){const q=folkTarget(m);if(q)return q}
 if(dist(m.x,m.y,fire.x,fire.y)<28)return{type:'fire',label:'Дрова у вогонь'};
 /* викинуте саме лежить під ногами: не заважає рубати, будувати й говорити */if(near_[0])return{type:'loot',o:near_[0],label:'Підібрати'};
 const sow=plantTarget();if(sow)return sow;
 if(castable(m))return{type:'cast',label:S.rod?'Закинути вудку':'Потрібна вудка'};
 return null}
function spend(n){if(stam<n){say('Видихся! Відступи й переведи подих',1.2);return false}stam-=n;stamWait=.65;return true}
/* невразливість триває від відштовхування до початку приземлення */
const invuln=()=>roll>0&&ROLL-roll<(S.attr.agi>=10?ROLL:.34);
function hurtHero(n,m){if(invuln()){/* вчасний перекид: контратака */if(!dodged){dodged=true;counter=1.6;stam=Math.min(maxStam(),stam+12);float(m.x,m.y-20,'УХИЛ!','#aef6f0');tone(900,.1,'sine',.06,1400)}return false}
 if(hurt>.25)return false;n=Math.round(n*defence());S.hp-=n;hurt=.55;calm=0;shake=.3;fishing=null;sfx('hurt');float(m.x,m.y-18,'-'+n,'#ef5d60');return true}
/* рух ворога: ковзає вздовж перешкод; detour = обходить їх, коли йде сам */
function foeStep(f,dx,dy,detour){const free=(a,b)=>!worldSolid(f.x+a,f.y+b+6,true),go=(a,b)=>{f.x+=a;f.y+=b;return true};
 const turn=a=>{const c=Math.cos(a),n=Math.sin(a),x=dx*c-dy*n,y=dx*n+dy*c;return free(x,y)&&go(x,y)};
 if(worldSolid(f.x,f.y+6,true))return go(dx,dy);
 if(detour&&f.detN>0){f.detN--;if(turn(f.detA))return true}
 if(free(dx,dy))return go(dx,dy);
 if(detour)for(const s of[f.side,-f.side])for(const a of[.8,1.57,2.2,2.8])if(turn(a*s)){f.detA=a*s;f.detN=14;return true}
 if(free(dx,0))go(dx,0);else if(free(0,dy))go(0,dy);return false}
/* запалене вогнище захищає героя поруч і не підпускає звичайних ворогів */
const FIRE_SAFE=52,FIRE_KEEP=90,LAIR={x:146*T,y:70*T};
const litFires=()=>[...(S.fuel>0?[fire]:[]),...POIS.filter(p=>p.kind==='camp'&&S.found[p.id]),...builtFires()];
const byFire=m=>litFires().some(q=>dist(m.x,m.y,q.x,q.y)<FIRE_SAFE);
const onScreen=(f,m)=>Math.abs(f.x-m.x)<view.w/2-10&&Math.abs(f.y-m.y)<view.h/2-10;
const canAttack=(f,m)=>onScreen(f,m)&&(f.big||!byFire(m));
const spawnFoe=(x,y,big,kind='wolf')=>({x,y,big,kind,hp:big?400:KINDS[kind].hp,max:big?400:KINDS[kind].hp,st:'spawn',tm:.9,cd:.6,dx:0,dy:0,kx:0,ky:0,flash:0,hits:0,beam:0,hitT:0,stag:0,combo:0,blind:0,side:Math.random()<.5?1:-1,done:false,mode:'bite'});
/* одне влучання зброї по одному ворогу; ripo: контратака після ухилення */
function hitFoe(f,m,wp,ripo){const open_=f.st==='recover'||ripo,crit=Math.random()<critK(),raw=baseDmg()*(open_?1.4:1)*(crit?1.75:1),hit=Math.round(like(f)==='golem'&&!open_&&!wp.heavy?raw*(f.st==='guard'?.2:.5):raw);if(S.whet>0)S.whet--;f.hp-=hit;f.flash=.15;if(!f.big&&!KINDS[f.kind].poise&&f.st==='windup'&&(wp.heavy||S.attr.str>=10)){f.st='recover';f.tm=.6;f.combo=0}foeHurt(f,wp.heavy);stopT=wp.heavy||crit?.08:.045;const d=dist(m.x,m.y,f.x,f.y)||1,k=(f.big?15:70)*(wp.heavy?1.8:1);f.kx=(f.x-m.x)/d*k;f.ky=(f.y-m.y)/d*k;shake=.12;float(f.x,f.y-14,(crit?'КРИТ ':ripo?'КОНТР ':open_?'★-':'-')+hit,crit?'#fff1a8':open_?'#ffc24d':'#ff8a80');sfx(crit||open_?'crit':'hit');burst(f.x,f.y,like(f)==='golem'?['#d9d8e4','#8c8aa3']:f.kind==='sentinel'?['#ffd36b','#aab6c2']:['#ef5d60','#8c2f45'],lowFx?5:11,60,(f.x-m.x)/d,(f.y-m.y)/d);
   if(f.hp<=0){foes.splice(foes.indexOf(f),1);S.stats.kill=stat('kill')+1;if(like(f)==='golem')S.stats.golem=stat('golem')+1;addProf('warrior',f.big?10:1);killFx(f);if(f.big){S.stats.brute=stat('brute')+1;gain('scrap',15,f.x,f.y);gain('crystal',3,f.x,f.y-8);addXp(80)}else{let i=0;for(const[k,c]of Object.entries(KINDS[f.kind].drop))gain(k,c,f.x,f.y-10*i++);addXp(KINDS[f.kind].xp);if(f.kind==='bear'){S.bearDay=S.day+3;S.stats.bear=stat('bear')+1;say('Білого ведмедя здолано! Хутра вистачить на куртку',5);jingle([392,523,659,784,1047])}}}}
/* ---------- удар у ривку: «Бити» під час перекиду. Кожного ворога на шляху зачіпає один раз ---------- */
const DASH_T=.26,DASH_SEE=120;let dashHit=null;
const dashReady=()=>roll>0&&!dashHit&&(m=>foes.some(f=>f.st!=='spawn'&&dist(f.x,f.y,m.x,m.y)<DASH_SEE))(center());
function dashStrike(){if(!spend(hitCost()))return;const wp=worn('weapon');atkCd=hitCd();S.tut.dashed=1;dashHit={t:DASH_T,wp,a:Math.atan2(rollV.y,rollV.x),hit:new Set(),ripo:false};sfx('dash');if(wp.heavy)sfx('heavy')}
function dashTick(dt,m){const d=dashHit;if(!d)return;const wp=d.wp,c=Math.cos(d.a),n=Math.sin(d.a);
 for(const f of[...foes]){if(f.st==='spawn'||d.hit.has(f))continue;const x=f.x-m.x,y=f.y-m.y,l=Math.hypot(x,y);if(l>=wp.reach+(f.big?10:0)||l>16&&(x*c+y*n)/l<(wp.arc??-.2))continue;
  d.hit.add(f);if(counter>0){d.ripo=true;counter=0}hitFoe(f,m,wp,d.ripo)}
 if((d.t-=dt)<=0)dashHit=null}
function act(){if(placing)return placeAct();if(paused||swing>0||dashHit)return;if(roll>0){if(atkCd<=0&&dashReady())dashStrike();else actBuf=true;return}const t=target();if(!t)return;const m=center();
 if(t.type==='fish')return fishAct();if(t.type==='cast')return startCast();
 swing=.26;
 tk=t.type==='foe'?worn('weapon').ic:t.type==='node'?(t.o.k==='tree'?'axe':t.o.k==='rock'||ORE[t.o.k]?'pick':'hand'):t.type==='plot'?'hand':null;
 if(t.type==='foe'){if(atkCd>0){swing=0;return}if(!spend(hitCost())){swing=0;return}atkCd=hitCd();const wp=worn('weapon');sfx(wp.heavy?'heavy':'swing');const reach=wp.reach;
  const near=foes.reduce((a,f)=>!a||dist(m.x,m.y,f.x,f.y)<dist(m.x,m.y,a.x,a.y)?f:a,null);if(near){const x=near.x-m.x,y=near.y-m.y;face=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)}}
  /* кожна зброя має свій розмах: спис б'є вузько, молот навколо */
  const ax=near.x-m.x,ay=near.y-m.y,al=Math.hypot(ax,ay)||1,inArc=f=>{const x=f.x-m.x,y=f.y-m.y;return f===near||(x*ax+y*ay)/al/(Math.hypot(x,y)||1)>=(wp.arc??-.2)},ripo=counter>0;counter=0;
  for(const f of[...foes])if(f.st!=='spawn'&&dist(m.x,m.y,f.x,f.y)<reach+(f.big?10:0)&&inArc(f))hitFoe(f,m,wp,ripo)}
 else if(t.type==='node'){const n=t.o;if(ORE[n.k]&&S.pick<ORE[n.k].pick){n.hit=.2;tone(200,.1,'square',.05,120);return say('Тут потрібне кайло рівня '+ORE[n.k].pick+' (верстак)')}n.hit=.25;const tool=n.k==='tree'?S.axe:n.k==='rock'||ORE[n.k]?S.pick:1;n.hp-=n.k==='bush'||n.k==='crate'?3:tool>=3?3:tool>=2?1.5:1;
  const cols={tree:['#c99a66','#74c455','#54ab4f'],rock:['#b9b7cc','#6d6a84'],bush:['#74c455','#d93d62'],herb:['#9ddc62','#fff1a8'],resin:['#ffb02e','#478a5e'],wreck:['#94a2b4','#d98a4e'],scrap:['#d98a4e','#aab6c2','#ffd36b'],crate:['#c98b4e','#ffc24d']}[n.k]||[...ORE[n.k].c,'#8c8aa3'];{const l=dist(m.x,m.y,n.x+8,n.y+8)||1;burst(n.x+8,n.y+5,cols,9,60,(n.x+8-m.x)/l,(n.y+8-m.y)/l)}shake=.08;sfx({tree:'chop',resin:'chop',rock:'mine',scrap:'metal',wreck:'metal',crate:'chop',bush:'rustle',herb:'rustle'}[n.k]||'mine');
  if(n.hp<=0){n.hp=ORE[n.k]?ORE[n.k].hp:3;n.back=n.k==='crate'?240:n.k==='bush'?60:ORE[n.k]?170:110;const x=n.x+8,y=n.y,b=bonus();burst(x,y,cols,22,100);addXp(n.k==='crate'?20:4);
   if(n.k==='herb')gain('herb',1+b,x,y);if(n.k==='resin'){gain('resin',2+b,x,y);gain('wood',2,x,y)}if(n.k==='wreck'){gain('parts',1+b,x,y);gain('scrap',2,x,y)}
   if(n.k==='tree'||n.k==='resin'){fell(n);sfx('creak')}if(n.k==='tree'){gain('wood',3+S.axe+b,x,y);if(Math.random()<.2*seedK()){S.seeds.pumpkin++;float(x,y-24,'+1 насіння гарбуза')}}
   if(n.k==='rock')gain('stone',2+S.pick+b,x,y);if(n.k==='bush'){gain('berry',2+b,x,y);if(Math.random()<.35*seedK()){S.seeds.carrot++;float(x,y-12,'+1 насіння моркви')}}
   if(n.k==='scrap')gain('scrap',2+b,x,y);if(ORE[n.k]){gain(n.k,2+b+(S.relics.charm?1:0),x,y);gain('stone',1,x,y);addXp(6)}
   if(n.k==='crate'){S.stats.crate=stat('crate')+1;S.stats.ruinCrate=stat('ruinCrate')+1;gain('scrap',(4+b)*(S.attr.luck>=10?2:1),x,y);S.seeds.carrot+=2;S.seeds.pumpkin+=1;gain('meal',1,x,y);say('У ящику знайшлися припаси й насіння!');jingle()}}}
 else if(t.type==='plot'){const q=t.o,c=q.o[q.i];
  if(!c){const k=S.seedType;if(S.seeds[k]>0){S.seeds[k]--;q.o[q.i]={k,g:.01};S.stats.plant=stat('plant')+1;addXp(3);burst(q.x+8,q.y+8,['#8a6844','#a5805a'],8,40);sfx('plant')}else say('Немає цього насіння. Вибери інше в торбі')}
  else if(c.g>=1){q.o[q.i]=null;S.seeds[c.k]+=Math.random()<.3?2:1;gain(c.k,CROPS[c.k].give+bonus(),q.x+8,q.y);addXp(10);burst(q.x+8,q.y+4,['#ffc24d','#9bd45a','#fff'],18,90);sfx('crop')}}
 else if(t.type==='fix')fixWalls([t.o]);
 else if(t.type==='fire'){const F=t.o||S,fire_=t.o?{x:t.o.x*T+8,y:t.o.y*T+9}:fire;if(S.items.coal>=1&&S.items.wood<2){S.items.coal--;F.fuel=180;burst(fire_.x,fire_.y-6,['#ff8a2e','#ffd36b'],18,90)}else if(S.items.wood>=2){S.items.wood-=2;F.fuel=Math.min(180,F.fuel+50);burst(fire_.x,fire_.y-6,['#ff8a2e','#ffd36b'],18,90);sfx('fire')}else say('Треба 2 дерева')}
 else if(t.type==='enter'){goScene('house',{...ROOM_IN},{x:0,y:-1});S.stats.enter=stat('enter')+1;foes=foes.filter(f=>f.raid||dist(f.x,f.y,door.x,door.y)>80);sfx('door')}
 else if(t.type==='door'){goScene('world',{x:door.x-9,y:door.y+2},{x:0,y:1});sfx('door')}
 else if(t.type==='bed'){if(!night())say('Ще не час спати');else if(lastDue()||lastLive())say('Цієї ночі паросток не можна лишати самого',3);else{S.food=Math.max(0,S.food-22);S.hp=Math.min(maxHp(),S.hp+HOUSE[S.home].heal);S.warm=HOUSE[S.home].wake;fade=1;S.tut.slept=1;raidSleep();newDay()}}
 else if(t.type==='loot')recover(t.o);
 else if(t.type==='poi')usePoi(t.o);
 else if(t.type==='marta')talk();else if(t.type==='folk')nTalk(t.who);
 else if(['seed','sow','tree'].includes(t.type))finAct(t);
 else if(t.type==='stove')stove();else if(t.type==='bench')bench();else if(t.type==='chest')chest()}
const FOOD=['meal','tonic','bandage','tea','fish','pumpkin','carrot','potato','berry'];
/* що з'їсти кнопкою: відвар лікує, тож від самого голоду його не чіпаємо */
const lowHp=()=>S.hp<maxHp()*.6;
const tooCold=()=>S.warm<40&&(S.items.tea>0||S.items.meal>0);
function autoFood(){if(tooCold()&&!lowHp())return S.items.tea>0?'tea':'meal';const rest=FOOD.filter(k=>!['tonic','meal','bandage','tea'].includes(k));return(lowHp()?S.food<60?['meal','tonic','bandage',...rest]:['tonic','bandage','meal',...rest]:['meal',...rest,'tonic']).find(k=>S.items[k]>0)}
function eat(pick){if(paused)return;if(eatCd>0)return say('Ще жуєш…',1);const val={meal:[50,25],tonic:[4,45],bandage:[0,40],tea:[2,5],fish:[16,2],pumpkin:[28,6],carrot:[18,4],potato:[16,2],berry:[9,1]};
 const k=pick||autoFood();if(S.food>92&&S.hp>=maxHp()&&!(S.warm<90&&['tea','meal'].includes(k)))return say('Ти ситий');if(!k||!S.items[k])return say('Їсти нічого');S.items[k]--;S.tut.ate=1;if(S.exp[k]>0)S.exp[k]--;eatCd=foes.some(f=>dist(f.x,f.y,S.p.x+9,S.p.y+16)<150)?3:.3;S.food=Math.min(100,S.food+val[k][0]);S.hp=Math.min(maxHp(),S.hp+val[k][1]*(1+S.attr.vit*.03));if(k==='meal'){S.warm=100}else if(k==='tea'){S.warm=Math.min(100,S.warm+50);S.tea=COLD.teaTime}else if(k==='potato')S.stats.ate=1;float(S.p.x+9,S.p.y,'+'+(val[k][0]||val[k][1]),'#9bd45a',icon[k]);sfx(k==='tonic'||k==='tea'?'drink':k==='bandage'?'rustle':'eat')}
const ROLL=.46,cdMax=()=>S.attr.agi>=5?.75:1;
const rollK=()=>1-Math.max(0,roll)/ROLL;
function dash(){if(paused)return;if(rollCd>0){if(rollCd<.18)rollBuf=.2;return}if(load_()>1)return say('Заважка торба: перекид неможливий',1.5);if(!spend(S.attr.end>=10?20:28))return;
 const l=Math.hypot(dir.x,dir.y);rollV=l?{x:dir.x/l,y:dir.y/l}:{...face};face=Math.abs(rollV.x)>Math.abs(rollV.y)?{x:Math.sign(rollV.x),y:0}:{x:0,y:Math.sign(rollV.y)};
 S.tut.rolled=1;roll=ROLL;rollCd=cdMax();rollBuf=0;swing=0;fishing=null;dodged=false;land=0;actBuf=false;dashHit=null;puffT=0;const fx_=S.p.x+9,fy_=S.p.y+21;addFx(Math.abs(rollV.x)>.4?'kick':'land',fx_-rollV.x*3,fy_,.42,rollV.x<0);if(!indoors())burst(fx_,fy_,['#74c455','#54ab4f','#a5805a'],7,55);sfx('roll')}
function move(dx,dy){const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2)||1;dx/=n;dy/=n;
 for(let i=0;i<n;i++){let a=false,b=false;if(dx&&!solid(S.p.x+dx,S.p.y)){S.p.x+=dx;a=true}if(dy&&!solid(S.p.x,S.p.y+dy)){S.p.y+=dy;b=true}
  if(!a&&!b){/* зісковзування з кута */const h=Math.abs(dx)>Math.abs(dy),st=Math.abs(h?dx:dy);
   for(const o of[1,-1,2,-2,3,-3,4,-4,5,-5]){const x=S.p.x+(h?dx:o),y=S.p.y+(h?o:dy);if(!solid(x,y)){const sx=h?0:Math.sign(o)*st,sy=h?Math.sign(o)*st:0;if(!solid(S.p.x+sx,S.p.y+sy)){S.p.x+=sx;S.p.y+=sy}break}}}}}
function newDay(){S.fishN=0;S.day++;S.t=0;foes=foes.filter(f=>f.big);S.fuel=Math.max(0,S.fuel-30);for(const b of S.built)if(b.k==='fire')b.fuel=Math.max(0,b.fuel-30);for(const q of crops()){const c=q.o[q.i];c.g=Math.min(1,c.g+25/CROPS[c.k].t)}
 const fixed=smithFix(),news=(fixed?' Коваль полагодив паркан: '+fixed+'.':'')+(raidNote?' '+raidNote:'');raidNote='';if(S.home>=GUEST){S.chest.wood=(S.chest.wood||0)+8;const f=hutUp();if(f)S.chest.fish=(S.chest.fish||0)+2;say('День '+S.day+'. Марта поклала у скриню 8 дерева'+(f?', рибалка 2 риби':'')+'.'+news,news?7:3.5)}else say('День '+S.day+'. Ніч позаду.'+news,news?7:3.5);addXp(15);jingle([392,523,659]);backup();save()}
/* хуртовина, сліди на снігу, чай, похідне вогнище, попередження */
/* крок звучить так, як земля під ногами */
function step_(){if(indoors())return sfx('wood');const x=S.p.x+9,y=S.p.y+20;if(onPier(x,y))return sfx('wood');if(onIce(x,y))return sfx('ice');const reg=regionAt(x,y);sfx(reg==='snow'?'snow':pathDist(x,y)<11?'dirt':reg==='mountain'||reg==='ruins'?'stone':'grass')}
function winter(dt){S.tea=Math.max(0,S.tea-dt);if(S.kf&&(S.kf.t-=dt)<=0)S.kf=null;for(const p of prints)p.t-=dt;prints=prints.filter(p=>p.t>0);
 if(!inSnow()){storm=Math.max(0,storm-dt*8)}
 else{if(storm>0){storm-=dt;if(storm<=0){stormIn=60+Math.random()*50;say('Хуртовина вщухла')}else if(Math.random()<dt*1.2)tone(260+Math.random()*120,1.1,'sine',.02,150)}
  else{const was=stormIn;stormIn-=dt;if(was>4&&stormIn<=4){say('Насувається хуртовина! Шукай вогонь',4);tone(180,1.6,'sine',.04,320)}if(stormIn<=0)storm=20}
  if(moving&&roll<=0&&(printT-=dt)<=0){printT=.16;const s=prints.length%2?2:-2,x=S.p.x+9,y=S.p.y+20;if(!onIce(x,y))prints.push({x:x+(face.y?s:0),y:y+(face.x?s*.6:0),t:7})}}
 const lv=S.warm<15?2:S.warm<35?1:0;if(lv>coldSaid)say(lv===2?'Ти замерзаєш! Негайно до вогню, їж юшку або пий чай':'Ти мерзнеш: ноги важчають',4);if(lv>coldSaid||S.warm>45)coldSaid=lv}
function die(){if(lastLive())lastLost();raid=null;placing=null;shots=[];falls=[];deads=[];slowT=0;const lost={};for(const k in S.exp){const n=Math.min(S.exp[k],S.items[k]||0);if(n>0){lost[k]=n;S.items[k]-=n}}
 const dropped=Object.keys(lost).length>0;if(dropped)S.bags.push({x:center().x,y:center().y,items:lost});
 S.exp={};S.fishN=0;S.xp=Math.floor(S.xp*.75);S.day++;S.t=0;stam=100;S.hp=50;S.food=Math.max(S.food,30);S.warm=60;S.fuel=Math.max(S.fuel,40);S.seeds.potato=Math.max(3,S.seeds.potato);goScene('house',{x:52,y:76},{x:0,y:1});foes=[];
 say(dropped?'Тебе врятували. Здобич вилазки лишилася там, де ти впав: забери її.':'Тебе врятували. Твої припаси на місці.',7);save()}
function recover(b){for(const k in b.items){S.items[k]+=b.items[k];if(!safe())S.exp[k]=(S.exp[k]||0)+b.items[k];float(b.x,b.y-14-Object.keys(b.items).indexOf(k)*11,'+'+b.items[k],'#fbeccb',icon[k])}
 S.bags.splice(S.bags.indexOf(b),1);jingle([523,784]);say(b.d?'Підібрано':'Речі повернуто!');save()}
/* викинути: речі лягають купкою поруч; із хати їх виносимо за поріг. Зникають лише найстаріші понад межу */
const PILES=12;
function dropSpot(){if(indoors()){for(const[a,b]of[[17,14],[-17,14],[17,22],[-17,22],[0,24]])if(!worldSolid(door.x+a,door.y+b))return{x:door.x+a,y:door.y+b};return{x:door.x,y:door.y+14}}const x=S.p.x+9,y=S.p.y+20;for(const[a,b]of[[face.x,face.y],[face.y,face.x],[-face.y,-face.x]]){const q={x:Math.round(x+a*15),y:Math.round(y+b*12)};if(!worldSolid(q.x,q.y)&&!inWater(q.x,q.y))return q}return{x:Math.round(x),y:Math.round(y)}}
function dropItem(k,n){n=Math.min(n,S.items[k]||0);if(n<1)return;S.items[k]-=n;if(S.exp[k])S.exp[k]=Math.min(S.exp[k],S.items[k]);const q=dropSpot();let b=S.bags.find(b=>b.d&&dist(b.x,b.y,q.x,q.y)<20);
 if(!b){b={...q,items:{},d:1};S.bags.push(b);const own=S.bags.filter(b=>b.d);if(own.length>PILES)S.bags.splice(S.bags.indexOf(own[0]),1)}
 b.items[k]=(b.items[k]||0)+n;sfx('rustle');save()}

/* ---------- оновлення ---------- */
function update(dt){if(stopT>0&&!paused){stopT-=dt;dt*=.2}clock+=dt;land-=dt;if(!paused){for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.T)}counter-=dt;msgT-=dt;swing=Math.max(0,swing-dt);rollCd-=dt;roll-=dt;hurt-=dt;shake-=dt;fade=Math.max(0,fade-dt*2.2);
 for(const p of parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}parts=parts.filter(p=>p.t>0);
 for(const t of texts){t.t-=dt;t.y-=18*dt}texts=texts.filter(t=>t.t>0);
 if(paused)return;
 S.played+=dt;atkCd-=dt;eatCd-=dt;calm+=dt;stamWait-=dt;if(stamWait<=0)stam=Math.min(maxStam(),stam+dt*(S.food<=0?16:34)*stamRegen());
 let{x,y}=fishLock()?{x:0,y:0}:dir;moving=!!(x||y);if(fishing)iceV={x:0,y:0};
 if(rollBuf>0){rollBuf-=dt;if(rollCd<=0)dash()}
 if(roll>0){/* присідання → політ → приземлення */const k=rollK(),v=(k<.12?70:k<.84?200:95)*Math.min(dt,roll+dt);move(rollV.x*v,rollV.y*v);moving=true;if((puffT-=dt)<=0&&k>.1&&k<.84){puffT=.05;addFx('puff',S.p.x+9-rollV.x*7,S.p.y+19-rollV.y*5,.4,Math.random()<.5)}if(roll-dt<=0){land=.15;addFx('land',S.p.x+9,S.p.y+21,.45);smoke(S.p.x+9,S.p.y+20,5,70);if(!indoors())burst(S.p.x+9,S.p.y+21,['#74c455','#a5805a'],6,45);sfx('land')}}
 else if(!indoors()&&onIce(S.p.x+9,S.p.y+18)){/* лід: розганяєшся й гальмуєш поволі */const v=walkSpeed(),k=Math.min(1,dt*2.4);iceV.x+=(x*v*1.15-iceV.x)*k;iceV.y+=(y*v*1.15-iceV.y)*k;if(moving){face=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)};walk+=dt*7}move(iceV.x*dt,iceV.y*dt)}
 else if(moving){face=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)};
  const s=walkSpeed()*(slowT>0?.5:1)*dt;move(x*s,y*s);const w0=Math.floor(walk/2);walk+=dt*9;if(Math.floor(walk/2)!==w0)step_();
  if(!indoors()&&Math.random()<dt*6)parts.push({x:S.p.x+9,y:S.p.y+20,vx:-x*12,vy:-8,g:20,t:.3,c:inSnow()?'#ffffff':'#e9d9b0',s:2})}
 S.t+=dt;S.fuel=Math.max(0,S.fuel-dt*.55);S.food=Math.max(0,S.food-dt*.4*(1-S.attr.end*.03));
 if(!onIce(S.p.x+9,S.p.y+18)||roll>0)iceV={x:rollV.x*(roll>0?90:0)||dir.x*60,y:rollV.y*(roll>0?90:0)||dir.y*60};
 winter(dt);
 const m=center(),warmBy=!indoors()&&(S.kf&&dist(m.x,m.y,S.kf.x,S.kf.y)<44||S.fuel>0&&dist(m.x,m.y,fire.x,fire.y)<52||builtFires().some(q=>dist(m.x,m.y,q.x,q.y)<52)||!!nearFire(m)&&nearFire(m).id!=='home');
 S.warm=clamp(S.warm+dt*(indoors()?HOUSE[S.home].warm:warmBy?11:-coldRate()),0,100);
 if(S.food<=0)S.hp-=dt*1.5;if(S.warm<=0)S.hp-=dt*3;
 if(S.food>60&&S.warm>60&&calm>7&&!foes.some(f=>dist(f.x,f.y,m.x,m.y)<170))S.hp=Math.min(maxHp(),S.hp+dt*(S.attr.vit>=5?1.8:.6));
 for(const n of near(m.x,m.y,240))n.hit=Math.max(0,n.hit-dt);
 if((respawnT-=dt)<=0){respawnT=1;for(const id in S.gone)if(S.gone[id]<=S.played){const[ci,cj]=id.split('.').map(Number);if((indoors()||Math.hypot(ci*32+16-m.x,cj*32+16-m.y)>48)&&!(S.built.length&&(wallBy(ci*32+8,cj*32+10)||wallBy(ci*32+24,cj*32+10)||wallBy(ci*32+8,cj*32+26)||wallBy(ci*32+24,cj*32+26))))delete S.gone[id]}}
 for(const q of crops()){const c=q.o[q.i],before=c.g;c.g=Math.min(1,c.g+dt/CROPS[c.k].t*(1+(S.home>=GUEST?.3:0)));if(before<1&&c.g>=1)tone(880,.1,'sine',.04,1320)}
 if(!indoors())fishTick(dt);
 if(!indoors()){explore(m);updateShots(dt,m);spawnT-=dt;
  if(spawnT<=0){spawnT=night()?8:7;spawnWorld(m)}
  if(dist(m.x,m.y,LAIR.x,LAIR.y)<250&&stat('brute')<1&&S.quest>=10&&!foes.some(f=>f.big)){foes.push(spawnFoe(LAIR.x,LAIR.y,true));say('Земля тремтить… Велетень!');shake=.6;tone(60,.8,'sawtooth',.1,40)}
  if(S.day>=S.bearDay&&dist(m.x,m.y,DEN.x,DEN.y)<190&&!foes.some(f=>f.kind==='bear')){foes.push(spawnFoe(DEN.x,DEN.y,false,'bear'));say('З печери виходить білий ведмідь!',3);tone(90,.9,'sawtooth',.09,50)}
  dashTick(dt,m);for(const f of[...foes])foeAI(f,dt,m)}else dashHit=null;
 buildTick(dt,m);sceneTick(dt);
 if(S.home>=GUEST)martaWalk(dt);folkTick(dt);smithTick(dt);
 if(S.t>DAY&&S.t-dt<=DAY){say(S.fuel>45?'Темніє. Тримайся вогню або йди в хату!':'Темніє, а вогонь гасне! Підкинь дров або йди в хату!',6);tone(330,.5,'triangle',.07,165)}
 if(S.t>DAY+NIGHT)newDay();
 if(safe())S.exp={};
 checkQuest();
 if(actBuf&&(roll<=0||atkCd<=0&&dashReady())){actBuf=false;act()}
 if(S.hp<=0){if(S.attr.vit>=10&&S.wind!==S.day){S.wind=S.day;S.hp=maxHp()*.3;hurt=1;burst(m.x,m.y,['#ef5d60','#fff'],30,100);say('Друге дихання! Сьогодні воно більше не врятує',4)}else die()}}
