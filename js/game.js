'use strict';
let respawnT=0,foes=[],parts=[],texts=[],msg='',msgT=0,dir={x:0,y:0},face={x:0,y:1},swing=0,walk=0,moving=false,roll=0,rollCd=0,rollBuf=0,tk='axe',stam=100,stamWait=0,atkCd=0,eatCd=0,calm=9,rollV={x:0,y:1},trail=[],hurt=0,shake=0,fade=0,spawnT=3,fishing=null,clock=0,paused=false,martaPos={x:(31+OX)*T,y:(14+OY)*T,d:0,w:0};
const say=(m,s=3.5)=>{msg=m;msgT=s};
const night=()=>S.t>DAY,maxHp=()=>100+S.attr.vit*10+(S.relics.heart?25:0);
const center=()=>({x:S.p.x+9,y:S.p.y+16});

/* ---------- звук і ефекти ---------- */
let ac=null,sound=store.get('popil-sound')!=='0';
function tone(f,d=.08,type='square',v=.04,to,delay=0){if(!sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const jingle=(a=[523,659,784,1047])=>a.forEach((f,i)=>tone(f,.14,'square',.035,null,i*.08));
function burst(x,y,cols,n=10,up=60){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*70,vy:-Math.random()*up,g:160,t:.4+Math.random()*.4,c:cols[i%cols.length],s:Math.random()<.3?3:2})}
const float=(x,y,s,c='#fbeccb',img)=>texts.push({x,y,s,c,img,t:1.1});
const safe=()=>indoors()||S.village.territory.some(id=>{const z=TERRITORIES[id],m=center();return z&&m.x>=z.x0*T&&m.x<z.x1*T&&m.y>=z.y0*T&&m.y<z.y1*T});
const addProf=(id,n)=>{if(id)S.prof[id]=(S.prof[id]||0)+n};
function gain(k,n,x,y){S.items[k]+=n;if(!safe())S.exp[k]=(S.exp[k]||0)+n;addProf(PROF_BY_ITEM[k],n);S.stats[k]=(S.stats[k]||0)+n;float(x,y-texts.filter(t=>t.t>.9).length*11,'+'+n,'#fbeccb',icon[k]);tone(660,.07,'square',.03,990,.05)}
function addXp(n){S.xp+=n;const need=()=>30+S.lvl*25;let up=false;while(S.xp>=need()){S.xp-=need();S.lvl++;up=true;if(S.lvl<=ATTR_MAX*5+1)S.pts++}if(up){S.hp=maxHp();jingle();burst(S.p.x+9,S.p.y+8,['#ffc24d','#fff1a8','#9bd45a'],40,110);say('Рівень '+S.lvl+'! Нове очко розвитку чекає в торбі',5)}}

/* ---------- завдання ---------- */
const stat=k=>S.stats[k]||0;
const QUESTS=[['Нарубай 8 дерева',()=>stat('wood')>=8],['Посади 3 грядки біля ставка',()=>stat('plant')>=3],['Зайди у свою хату',()=>stat('enter')>=1],['Полагодь хату (верстак усередині)',()=>S.home>=1],['Перечекай ніч',()=>S.day>=2],['Зроби вудку й злови рибу',()=>stat('fish')>=1],['Звари юшку на печі',()=>stat('cook')>=1],['Відбийся від 3 звірів',()=>stat('kill')>=3],['Відкрий ящик у руїнах на сході',()=>stat('ruinCrate')>=1],['Прибудуй кімнату для гості',()=>S.home>=2],['Здолай велетня в руїнах',()=>stat('brute')>=1]];
function checkQuest(){const q=QUESTS[S.quest];if(q&&q[1]()){S.quest++;say('Завдання виконано: '+q[0]);jingle([784,988,1319]);float(S.p.x+9,S.p.y-4,'+25 досвіду','#ffc24d');addXp(25);save()}}

/* ---------- меню ---------- */
let openedAt=0;
/* пункт меню: {n назва, d опис, img, cost ціна, off, f дія} */
const safeTap=f=>()=>{if(performance.now()-openedAt>350)f()};
const pic=i=>make(14,14,(r,e,x)=>x.drawImage(i,0,0));
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function itemButton(it){const b=el('button','item');if(it.img)b.append(pic(it.img));const s=el('span','',it.n);if(it.d)s.append(el('small','',it.d));
 if(it.cost){const c=el('span','cost');for(const[k,v]of Object.entries(it.cost)){const i=el('i',have(k)>=v?'':'no'),im=el('img');im.src=iconURL[k];im.alt='';i.append(im,NAMES[k]+' '+have(k)+'/'+v);c.append(i)}s.append(c)}
 b.append(s);if(it.sel)b.classList.add('sel');b.disabled=!!it.off;b.onclick=safeTap(it.f);return b}
const TABS=[['bag','Речі','bag'],['hero','Герой','heart'],['gear','Амуніція','sword'],['map','Мапа','map'],['set','Меню','gear']];
function openTab(t){armed='';resetArm=false;({bag,hero:heroMenu,gear:gearMenu,map:openMap,set:settings})[t]()}
/* o: tab = активна вкладка, cls = розкладка вмісту. Повертає вміст меню */
function open(title,text,items,o={}){const m=$('menu'),old=m.querySelector('.body'),top=!m.hidden&&old&&m.dataset.t===title?old.scrollTop:0;if(m.hidden)openedAt=performance.now();$('app').classList.add('menu');paused=true;m.hidden=false;m.dataset.t=title;if(typeof release==='function')release();m.innerHTML='';dir={x:0,y:0};
 const head=el('div','head');head.append(el('h2','',title),el('p','',text||''));const x=el('button','x','✕');x.setAttribute('aria-label','Закрити');x.onclick=safeTap(close);head.append(x);m.append(head);
 if(o.tab){const nav=el('div','tabs');for(const[id,n,ic]of TABS){const b=el('button',id===o.tab?'sel':''),i=el('img');i.src=uiURL[ic];i.alt='';b.append(i,n);if(id==='hero'&&S.pts)b.append(el('em','',S.pts));b.onclick=safeTap(()=>openTab(id));nav.append(b)}m.append(nav)}
 const body=el('div','body '+(o.cls||''));body.append(...items.map(itemButton));m.append(body);body.scrollTop=top;return body}
function close(){$('menu').hidden=true;$('app').classList.remove('menu');paused=false;if(document.activeElement)document.activeElement.blur();if(typeof kd==='function')kd();save()}
/* вдома майстерня й піч беруть матеріали і з торби, і зі скрині */
const have=k=>S.items[k]+(indoors()?S.chest[k]||0:0);
const can=c=>Object.entries(c).every(([k,v])=>have(k)>=v),pay=c=>{for(const[k,v]of Object.entries(c)){const a=Math.min(v,S.items[k]);S.items[k]-=a;if(v>a)S.chest[k]-=v-a}};
/* група пунктів під спільним заголовком */
function group(body,title,items){if(items.length)body.append(el('h3','wide',title),...items.map(itemButton))}

/* ---------- характеристики героя ---------- */
const worn=slot=>GEAR[S.eq[slot]]||BARE[slot];
const baseDmg=()=>worn('weapon').dmg*(1+S.attr.str*.05)*(S.whet>0?1.25:1),critK=()=>S.attr.luck*.03;
const hitCd=()=>worn('weapon').cd*(1-S.attr.agi*.03),hitCost=()=>worn('weapon').st*(S.attr.end>=5?.85:1);
const defence=()=>worn('armor').def*(worn('boots').def||1);
const maxStam=()=>100+S.attr.end*5,stamRegen=()=>(1+S.attr.end*.03)*(worn('armor').regen||1)*(S.relics.rune?1.25:1);
const capacity=()=>worn('pack').cap+S.attr.str*4,weight=()=>ITEMS.reduce((a,k)=>a+S.items[k]*(WEIGHT[k]??1),0),load_=()=>weight()/capacity();
/* до 70% вантаж не заважає, далі крок повільніший, понад 100% дуже повільно і без ривка */
const loadSpeed=()=>{const l=load_();return l>1?.6:l>.7?1-(l-.7)*.5:1};
const walkSpeed=()=>(S.food<=0?45:74)*worn('boots').speed*(worn('armor').speed||1)*loadSpeed();
const bonus=()=>(S.attr.str>=5?1:0)+(Math.random()<S.attr.luck*.04?1:0),seedK=()=>S.attr.luck>=5?2:1;
const pct=v=>Math.round(v*100)+'%',signed=v=>(v>0?'+':'−')+pct(Math.abs(v));
function gearText(g){const o=[];if(g.dmg)o.push('шкода '+g.dmg,'пауза '+String(g.cd).replace('.',',')+' с','сили '+g.st,'дальність '+g.reach);if(g.def&&g.def<1)o.push(signed(g.def-1)+' шкоди по тобі');if(g.speed&&g.speed!==1)o.push('крок '+signed(g.speed-1));if(g.regen)o.push('відновлення сил '+signed(g.regen-1));if(g.cap)o.push('вантаж '+g.cap);if(g.note)o.push(g.note);const t=o.join(' · ')||'без переваг';return t[0].toUpperCase()+t.slice(1)}
const gearIcon=g=>ui[g.ic]||icon[g.ic];
function bench(){const made=(n,apply,c)=>()=>{pay(c);apply();jingle();burst(S.p.x+9,S.p.y+10,['#ffc24d','#fbeccb'],20,90);say(n+': готово!');save();bench()};
 const b=open('Майстерня','Матеріали беруться з торби та скрині.',[]);
 const lv=BUILDINGS.house.levels[S.home];if(lv)group(b,'Дім',[{...lv,img:ui.hammer,off:!can(lv.cost),f:made(lv.n,()=>S.home++,lv.cost)}]);
 group(b,'Витратне',SUPPLIES.map(s=>({n:s.n,d:s.d,cost:s.cost,img:icon[s.k],off:!can(s.cost),f:made(s.n,()=>gain(s.k,1,S.p.x+9,S.p.y),s.cost)})));
 group(b,'Інструменти',Object.entries(TOOLS).filter(([k])=>S[k]<TOOL_MAX).map(([k,t])=>{const c=t.cost(S[k]);return{n:t.n+' '+(S[k]+1),d:t.d[0].toUpperCase()+t.d.slice(1),cost:c,img:ui[k],off:!can(c),f:made(t.n,()=>S[k]++,c)}}));
 for(const[slot,title]of[...Object.entries(SLOTS),[undefined,'Похідне']])group(b,title,Object.entries(GEAR).filter(([k,g])=>g.slot===slot&&!S[k]).map(([k,g])=>{const wait=g.needs&&!S[g.needs];return{n:g.n,d:wait?'Спершу зроби: '+GEAR[g.needs].n.toLowerCase():gearText(g),cost:g.cost,img:gearIcon(g),off:wait||!can(g.cost),f:made(g.n,()=>{S[k]=1;if(slot)S.eq[slot]=k},g.cost)}}))}
function gearMenu(){const b=open('Амуніція','Натисни, щоб одягнути. У кожному розділі працює одна річ.',[],{tab:'gear'});
 for(const slot in SLOTS)group(b,SLOTS[slot],[['',BARE[slot]],...Object.entries(GEAR).filter(([k,g])=>g.slot===slot&&S[k])].map(([k,g])=>({n:g.n,d:gearText(g),img:gearIcon(g),sel:S.eq[slot]===k,f:()=>{S.eq[slot]=k;tone(300,.08,'triangle',.06,420);gearMenu()}})));
 section(b,'Інструменти й похідне',[{n:'Сокира',img:ui.axe,t:'сокира',q:S.axe},{n:'Кайло',img:ui.pick,t:'кайло',q:S.pick},...Object.entries(GEAR).filter(([k,g])=>!g.slot&&S[k]).map(([,g])=>({n:g.n,img:gearIcon(g),t:g.n.split(' ').pop().toLowerCase()}))]);b.lastChild.className='wide'}
function stove(){const R_=[['Звичайна юшка',{fish:1,potato:1},1],['Городній горщик',{carrot:1,pumpkin:1},2],['Печена картопля',{potato:3,wood:1},2],['Цілющий відвар',{herb:3},1,'tonic']];
 open('Піч','Юшка відновлює ситість, життя й тепло. Відвар лікує.',R_.map(([n,c,q,out='meal'])=>({n,d:(q>1?q+' порції: кожна ':'')+(out==='meal'?'+50 ситості, +25 життя':'+45 життя'),cost:c,img:icon[out],off:!can(c),f:()=>{pay(c);gain(out,q,S.p.x+9,S.p.y);if(out==='meal')S.stats.cook=stat('cook')+1;addXp(8);stove()}})))}
function chest(){const move_=(from,to,k,n)=>{const q=Math.min(n,from[k]||0);from[k]-=q;to[k]=(to[k]||0)+q;tone(300,.06);chest()},cell=(src,to,k)=>({n:NAMES[k],img:icon[k],t:NAMES[k],q:src[k],f:()=>move_(src,to,k,10)});
 const b=open('Скриня','Натисни, щоб перекласти 10. '+loadText()+'.',[{n:'Скласти матеріали',d:'Їжа лишиться в торбі',img:ui.bag,f:()=>{for(const k of MATS){S.chest[k]=(S.chest[k]||0)+S.items[k];S.items[k]=0}tone(300,.1);chest()}}],{cls:'two chest'});
 section(b,'У торбі',ITEMS.filter(k=>S.items[k]).map(k=>cell(S.items,S.chest,k)));section(b,'У скрині',ITEMS.filter(k=>S.chest[k]).map(k=>cell(S.chest,S.items,k)))}
const loadText=()=>'Вантаж '+Math.ceil(weight())+'/'+capacity();
let resetArm=false;
function section(body,title,cells){const s=el('section'),d=el('div','grid');s.append(el('h3','',title),d);
 for(const c of cells){const b=el('button',(c.sel?'sel ':'')+(c.f?'':'info ')+(c.zero?'zero':''));if(c.img)b.append(pic(c.img));b.append(el('span','',c.t));if(c.q!==undefined)b.append(el('em','',c.q));b.disabled=!c.f;b.setAttribute('aria-label',c.n+' '+(c.q??c.t));b.title=c.n;b.onclick=safeTap(()=>c.f());d.append(b)}body.append(s)}
function resetRuntime(){fogKey='';fogDirty=true;shots=[];slowT=0;objCache.clear();foes=[];parts=[];texts=[];fishing=null;stam=100;roll=0;rollCd=0;atkCd=0;eatCd=0;hurt=0;swing=0;if(solid(S.p.x,S.p.y))S.p=indoors()?{x:79,y:128}:{x:door.x-9,y:door.y+2}}
function replaceState(next){store.set(SAFETY,pack(S));S=next;saveLocked=false;resetRuntime();save()}
let armed='';
const confirmTap=(id,fn,again)=>()=>{if(armed!==id){armed=id;return again()}armed='';fn()};
function saveMenu(note){const slots=[...BACKUPS.map((k,i)=>[k,'Копія '+(i+1)]),[SAFETY,'Перед заміною'],['popil-before-update','До оновлення']],items=[{n:'Експортувати код',d:'Збережи його в Нотатках',f:()=>codeBox(true)},{n:'Імпортувати код',f:()=>codeBox(false)}];
 for(const[k,label]of slots){const b=readSlot(k);if(!b||b.error)continue;items.push({n:armed===k?'Натисни ще раз: відновити':'Відновити: '+label,d:'День '+b.state.day+' · рівень '+b.state.lvl+' · '+new Date(b.at).toLocaleString('uk-UA'),f:confirmTap(k,()=>{replaceState(b.state);close();say('Копію відновлено')},()=>saveMenu())})}
 open('Збереження',note||'Гра зберігається сама. Код експорту захищає прогрес, якщо браузер очистить дані.',items,{tab:'set'})}
function codeBox(out){armed='';const body=open(out?'Експорт':'Імпорт',out?'Скопіюй увесь код і збережи.':'Встав код збереження.',[],{tab:'set'});
 const t=el('textarea'),b=el('button','item');t.rows=4;t.readOnly=out;t.setAttribute('aria-label','Код збереження');b.textContent=out?'Скопіювати':'Відновити з коду';
 if(out){t.value=exportCode();b.onclick=()=>{const pick=()=>{t.select();b.textContent='Виділено: скопіюй вручну'};try{navigator.clipboard.writeText(t.value).then(()=>b.textContent='Скопійовано ✓',pick)}catch(e){pick()}}}
 else{let next=null;b.onclick=()=>{try{const code=t.value;next=decodeCode(code);if(armed!==code){armed=code;b.textContent='День '+next.day+', рівень '+next.lvl+'. Натисни ще раз';return}armed='';replaceState(next);close();say('Прогрес імпортовано')}catch(e){b.textContent='Не вдалося: '+e.message}}}
 body.append(t,b)}
function bag(){const b=open('Торба',loadText()+(load_()>1?': заважко, ривка немає':load_()>.7?': крок повільніший':'')+' · життя '+Math.ceil(S.hp)+'/'+maxHp()+' · ситість '+Math.round(S.food),[],{tab:'bag',cls:'two'}),cell=k=>({n:NAMES[k],img:icon[k],t:NAMES[k],q:S.items[k],zero:!S.items[k]});
 section(b,'Матеріали',[...MATS.map(cell),{...cell('whet'),f:S.items.whet?()=>{S.items.whet--;S.whet=40;tone(900,.1,'square',.04,1300);say('Зброю нагострено');bag()}:null}]);
 section(b,'Їжа й ліки: натисни, щоб ужити',FOOD.map(k=>({...cell(k),f:S.items[k]?()=>{paused=false;eat(k);paused=true;bag()}:null})));
 section(b,'Насіння: обери для грядки',Object.entries(CROPS).map(([k,c])=>({n:c.n,img:icon[k],sel:S.seedType===k,t:S.lvl<c.lvl?'рівень '+c.lvl:c.n.toLowerCase(),q:S.lvl<c.lvl?undefined:S.seeds[k],f:S.lvl<c.lvl?null:()=>{S.seedType=k;bag()}})))}
function heroMenu(){const b=open('Герой','Рівень '+S.lvl+' · досвід '+Math.floor(S.xp)+'/'+(30+S.lvl*25)+' · '+(S.pts?'вільних очок: '+S.pts:'нове очко дає рівень'),[],{tab:'hero',cls:'hero'});
 for(const k in ATTRS){const a=ATTRS[k],v=S.attr[k],row=el('div','attr'),mid=el('div'),top=el('div','top'),pips=el('span','pips'),add=el('button','','+');for(let i=0;i<ATTR_MAX;i++)pips.append(el('i',(i<v?'on':'')+(i===4||i===9?' key':'')));
  top.append(el('b','',a.n+' '+v),pips);mid.append(top,el('small','','За очко: '+a.d),el('small',v>=5?'got':'','5: '+a.m5),el('small',v>=10?'got':'','10: '+a.m10));
  add.disabled=!S.pts||v>=ATTR_MAX;add.setAttribute('aria-label','Підвищити: '+a.n);add.onclick=safeTap(()=>{if(!S.pts||S.attr[k]>=ATTR_MAX)return;const was=maxHp();S.pts--;S.attr[k]++;S.hp+=maxHp()-was;tone(660,.08,'square',.04,990);save();heroMenu()});
  row.append(pic(ui[a.ic]),mid,add);b.append(row)}
 const s=el('section'),d=el('div','rows');for(const[n,v]of[['Життя',Math.ceil(S.hp)+'/'+maxHp()],['Шкода',Math.round(baseDmg())+(S.whet?' (нагострено: '+S.whet+')':'')],['Ударів за секунду',(1/Math.max(.26,hitCd())).toFixed(1).replace('.',',')],['Критичний удар',pct(critK())],['Захист',pct(1-defence())],['Крок',pct(walkSpeed()/74)],['Вантаж',Math.ceil(weight())+'/'+capacity()]]){const r=el('div','',n);r.append(el('b','',v));d.append(r)}
 for(const p of POIS)if(S.relics[p.id]){const r=el('div','',p.n);r.append(el('b','',p.d));d.append(r)}
 s.append(el('h3','','Показники'),d);b.append(s);
 if(Object.values(S.attr).some(v=>v))b.append(itemButton({n:armed==='respec'?'Натисни ще раз: повернути всі очки':'Перерозподілити очки',cost:RESPEC,off:!can(RESPEC),f:confirmTap('respec',()=>{pay(RESPEC);for(const k in S.attr){S.pts+=S.attr[k];S.attr[k]=0}S.hp=Math.min(S.hp,maxHp());save();heroMenu()},()=>heroMenu())}))}
function settings(){const b=open('Меню','Гра зберігається сама.',[{n:'Збереження',d:'Резервні копії, експорт та імпорт',f:()=>{armed='';saveMenu()}},{n:'Звук: '+(sound?'увімкнено':'вимкнено'),f:()=>{sound=!sound;store.set('popil-sound',sound?'1':'0');settings()}},
 ...(sideways()?[{n:'Режим «боком»: увімкнено',d:'Натисни, щоб знову повертати екран разом із телефоном',f:()=>{setSide(false);close()}}]:[]),
 {n:resetArm?'Натисни ще раз: прогрес зникне':'Почати спочатку',f:()=>{if(!resetArm){resetArm=true;return settings()}replaceState(fresh());resetArm=false;close()}}],{tab:'set'});b.append(el('claude-share'))}

/* ---------- дії ---------- */
const indoors=()=>S.scene==='house';
const SCENES={house:{solid:houseSolid,target:houseTarget,draw:(...a)=>drawRoom(...a)},world:{solid:worldSolid,target:worldTarget,draw:(...a)=>drawWorld(...a)}};
const solid=(x,y)=>SCENES[S.scene].solid(x+9,y+18),target=()=>SCENES[S.scene].target(center());
function goScene(id,pos,look){S.scene=id;S.p={...pos};face=look;fade=1;fishing=null}
function houseSolid(fx,fy){if(fx<12||fx>164||fy<56||fy>156)return true;return[[10,48,34,50],[132,40,30,32],[50,38,40,27],[12,112,30,22],[150,132,12,14]].some(([a,b,w,h])=>fx>a-4&&fx<a+w+4&&fy>b&&fy<b+h+3)}
/* незмінні перешкоди: діють і на героя, і на ворогів */
function staticSolid(fx,fy){
 if(fx<6||fx>W*T-6||fy<T+6||fy>H*T-4||inWater(fx,fy))return true;
 if(fx>house.x+6&&fx<house.x+102&&fy>house.y+36&&fy<house.y+94)return true;
 if(solids.some(b=>fx>b.x-3&&fx<b.x+b.w+3&&fy>b.y&&fy<b.y+b.h+3))return true;
 return false}
function worldSolid(fx,fy){return staticSolid(fx,fy)||near(fx-8,fy-12,12).some(n=>!n.back&&n.k!=='bush'&&n.k!=='herb'&&Math.abs(n.x+8-fx)<8&&Math.abs(n.y+12-fy)<6)}
function houseTarget(m){let k=null,bd=30;for(const n in SPOTS){const d=dist(m.x,m.y,SPOTS[n].x,SPOTS[n].y);if(d<(n==='door'?18:bd)&&d<=bd){k=n;bd=d}}return k?{type:k,label:SPOTS[k].label}:null}
function worldTarget(m){
 if(fishing)return{type:'fish',label:fishing.bite>0?'ТЯГНИ!':'Чекай…'};
 const f=foes.find(f=>f.st!=='spawn'&&dist(m.x,m.y,f.x,f.y)<worn('weapon').reach+(f.big?10:0));if(f)return{type:'foe',label:'Бити'};
 const bag=S.bags.find(b=>dist(m.x,m.y,b.x,b.y)<22);if(bag)return{type:'loot',o:bag,label:'Повернути речі'};
 const poi=poiTarget(m);if(poi)return poi;
 if(dist(m.x,m.y,door.x,door.y)<20)return{type:'enter',label:'Увійти в хату'};
 let best=null,bd=25;for(const n of near(m.x-8,m.y-12,25))if(!n.back){const d=dist(m.x,m.y,n.x+8,n.y+12);if(d<bd){bd=d;best=n}}
 if(best)return{type:'node',o:best,label:{tree:'Рубати',rock:'Довбати',bush:'Зібрати',scrap:'Розібрати',crate:'Відкрити',copper:'Добути мідь',iron:'Добути залізо',crystal:'Добути кришталь',coal:'Добути вугілля',herb:'Нарвати',resin:'Зібрати смолу',wreck:'Розібрати'}[best.k]};
 for(let i=0;i<12;i++){const q=plots[i];if(dist(m.x,m.y,q.x+8,q.y+8)<12){const c=S.plots[i];return{type:'plot',o:i,label:!c?'Садити: '+CROPS[S.seedType].n.toLowerCase():c.g>=1?'Урожай!':'Росте '+(c.g*100|0)+'%'}}}
 if(dist(m.x,m.y,fire.x,fire.y)<28)return{type:'fire',label:'Дрова у вогонь'};
 if(inWater(m.x+face.x*18,m.y+face.y*18)||inWater(m.x+face.x*28,m.y+face.y*28))return{type:'cast',label:S.rod?'Закинути вудку':'Потрібна вудка'};
 return null}
function spend(n){if(stam<n){say('Видихся! Відступи й переведи подих',1.2);return false}stam-=n;stamWait=.65;return true}
function hurtHero(n,m){if(roll>(S.attr.agi>=10?-.14:0)||hurt>.25)return false;n=Math.round(n*defence());S.hp-=n;hurt=.55;calm=0;shake=.3;fishing=null;tone(110,.15,'sawtooth',.08,60);float(m.x,m.y-18,'-'+n,'#ef5d60');return true}
/* рух ворога: ковзає вздовж перешкод; detour = обходить їх, коли йде сам */
function foeStep(f,dx,dy,detour){const free=(a,b)=>!staticSolid(f.x+a,f.y+b+6),go=(a,b)=>{f.x+=a;f.y+=b;return true};
 const turn=a=>{const c=Math.cos(a),n=Math.sin(a),x=dx*c-dy*n,y=dx*n+dy*c;return free(x,y)&&go(x,y)};
 if(staticSolid(f.x,f.y+6))return go(dx,dy);
 if(detour&&f.detN>0){f.detN--;if(turn(f.detA))return true}
 if(free(dx,dy))return go(dx,dy);
 if(detour)for(const s of[f.side,-f.side])for(const a of[.8,1.57,2.2,2.8])if(turn(a*s)){f.detA=a*s;f.detN=14;return true}
 if(free(dx,0))go(dx,0);else if(free(0,dy))go(0,dy);return false}
/* запалене вогнище захищає героя поруч і не підпускає звичайних ворогів */
const FIRE_SAFE=52,FIRE_KEEP=90,LAIR={x:146*T,y:70*T};
const litFires=()=>[...(S.fuel>0?[fire]:[]),...POIS.filter(p=>p.kind==='camp'&&S.found[p.id])];
const byFire=m=>litFires().some(q=>dist(m.x,m.y,q.x,q.y)<FIRE_SAFE);
const onScreen=(f,m)=>Math.abs(f.x-m.x)<cv.width/2-10&&Math.abs(f.y-m.y)<cv.height/2-10;
const canAttack=(f,m)=>onScreen(f,m)&&(f.big||!byFire(m));
const spawnFoe=(x,y,big,kind='wolf')=>({x,y,big,kind,hp:big?400:KINDS[kind].hp,max:big?400:KINDS[kind].hp,st:'spawn',tm:.9,cd:.6,dx:0,dy:0,kx:0,ky:0,flash:0,hits:0,side:Math.random()<.5?1:-1,done:false,mode:'slam'});
function foeAI(f,dt,m){const d=dist(f.x,f.y,m.x,m.y)||1,ux=(m.x-f.x)/d,uy=(m.y-f.y)/d,to=(st,t)=>{f.st=st;f.tm=t};
 f.cd-=dt;f.tm-=dt;f.flash-=dt;foeStep(f,f.kx*dt,f.ky*dt);f.kx*=1-8*dt;f.ky*=1-8*dt;
 f.beam-=dt;
 if(!f.big)for(const q of litFires()){const r=dist(f.x,f.y,q.x,q.y)||1;if(r<FIRE_KEEP){foeStep(f,(f.x-q.x)/r*110*dt,(f.y-q.y)/r*110*dt);if(f.st==='windup'||f.st==='lunge'){f.ring=0;to('recover',.8)}}}
 if(f.st==='spawn'){if(f.tm<=0)to('chase',0)}
 else if(!f.big&&f.kind!=='wolf')mobAI(f,dt,m)
 else if(f.st==='chase'){const busy=foes.some(o=>o!==f&&!o.big&&(o.st==='windup'||o.st==='lunge'));
  const ready=f.cd<=0&&canAttack(f,m);if(f.big){if(ready&&d<40){f.mode='slam';to('windup',.95)}else if(ready&&d>60&&d<170){f.mode='charge';to('windup',.8)}else if(d<280&&d>24)foeStep(f,ux*30*dt,uy*30*dt,true)}
  else if(ready&&d<68&&!busy){f.done=false;to('windup',.5);tone(150,.3,'sawtooth',.03,240)}
  else if(d<300){let vx=ux,vy=uy;if(d<52){vx=-uy*f.side-ux*.35;vy=ux*f.side-uy*.35}foeStep(f,vx*52*dt,vy*52*dt,true)}}
 else if(f.st==='windup'){if(f.tm>.18){f.dx=ux;f.dy=uy}if(f.tm<=0){f.done=false;if(f.big&&f.mode==='slam'){if(d<46)hurtHero(36,m);shake=.4;burst(f.x,f.y+6,['#b4b2c6','#8a6844'],30,100);tone(70,.35,'sawtooth',.1,35);to('recover',1.25)}else to('lunge',f.big?.6:.3)}}
 else if(f.st==='lunge'){const v=(f.big?210:230)*dt;foeStep(f,f.dx*v,f.dy*v);if(!f.done&&d<(f.big?22:14)&&hurtHero(f.big?30:17,m))f.done=true;if(f.tm<=0)to('recover',f.big?1.4:.75)}
 else if(f.st==='hop'){foeStep(f,-ux*165*dt,-uy*165*dt);if(f.tm<=0)to('chase',0)}
 else if(f.st==='recover'&&f.tm<=0){f.cd=f.big?1.3:.7+Math.random()*.9;f.side*=-1;to('chase',0)}
 f.x=clamp(f.x,8,W*T-8);f.y=clamp(f.y,24,H*T-8)}
function act(){if(paused||swing>0)return;const t=target();if(!t)return;const m=center();
 if(t.type==='fish'){if(fishing.bite>0){gain('fish',1,m.x,m.y-20);S.fishN++;addXp(S.fishN<=5?10:1);if(S.fishN===5)say('Клює дедалі рідше. Завтра риби побільшає');burst(fishing.x,fishing.y,['#c9f0fa','#6fc3df'],16)}else say('Зарано, риба втекла');fishing=null;return}
 swing=.26;
 tk=t.type==='foe'?worn('weapon').ic:t.type==='node'?(t.o.k==='tree'?'axe':t.o.k==='rock'||ORE[t.o.k]?'pick':'hand'):t.type==='plot'?'hand':null;
 if(t.type==='foe'){if(atkCd>0){swing=0;return}if(!spend(hitCost())){swing=0;return}atkCd=hitCd();tone(180,.08,'sawtooth',.05,80);const wp=worn('weapon'),reach=wp.reach;
  const near=foes.reduce((a,f)=>!a||dist(m.x,m.y,f.x,f.y)<dist(m.x,m.y,a.x,a.y)?f:a,null);if(near){const x=near.x-m.x,y=near.y-m.y;face=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)}}
  for(const f of[...foes])if(f.st!=='spawn'&&dist(m.x,m.y,f.x,f.y)<reach+(f.big?10:0)){const open_=f.st==='recover',crit=Math.random()<critK(),raw=baseDmg()*(open_?1.4:1)*(crit?1.75:1),hit=Math.round(f.kind==='golem'&&!open_&&!wp.heavy?raw*.5:raw);if(S.whet>0)S.whet--;f.hp-=hit;f.flash=.15;if(!f.big&&f.st==='windup'&&(wp.heavy||S.attr.str>=10)){f.st='recover';f.tm=.6}const d=dist(m.x,m.y,f.x,f.y)||1,k=(f.big?15:70)*(wp.heavy?1.8:1);f.kx=(f.x-m.x)/d*k;f.ky=(f.y-m.y)/d*k;shake=.12;float(f.x,f.y-14,(crit?'КРИТ ':open_?'★-':'-')+hit,crit?'#fff1a8':open_?'#ffc24d':'#ff8a80');burst(f.x,f.y,['#ef5d60','#8c2f45'],8);
   if(!f.big&&f.kind==='wolf'&&(f.st==='chase'||f.st==='windup')&&++f.hits>=2&&f.st==='chase'){f.hits=0;f.st='hop';f.tm=.24;f.cd=.15}
   if(f.hp<=0){foes.splice(foes.indexOf(f),1);S.stats.kill=stat('kill')+1;addProf('warrior',f.big?10:1);burst(f.x,f.y,['#b79cff','#5a4a72','#fff'],22,90);if(f.big){S.stats.brute=stat('brute')+1;gain('scrap',15,f.x,f.y);gain('crystal',3,f.x,f.y-8);addXp(80)}else{let i=0;for(const[k,c]of Object.entries(KINDS[f.kind].drop))gain(k,c,f.x,f.y-10*i++);addXp(KINDS[f.kind].xp)}}}}
 else if(t.type==='node'){const n=t.o;if(ORE[n.k]&&S.pick<ORE[n.k].pick){n.hit=.2;tone(200,.1,'square',.05,120);return say('Тут потрібне кайло рівня '+ORE[n.k].pick+' (верстак)')}n.hit=.25;const tool=n.k==='tree'?S.axe:n.k==='rock'||ORE[n.k]?S.pick:1;n.hp-=n.k==='bush'||n.k==='crate'?3:tool>=3?3:tool>=2?1.5:1;
  const cols={tree:['#c99a66','#74c455','#54ab4f'],rock:['#b9b7cc','#6d6a84'],bush:['#74c455','#d93d62'],herb:['#9ddc62','#fff1a8'],resin:['#ffb02e','#478a5e'],wreck:['#94a2b4','#d98a4e'],scrap:['#d98a4e','#aab6c2','#ffd36b'],crate:['#c98b4e','#ffc24d']}[n.k]||[...ORE[n.k].c,'#8c8aa3'];burst(n.x+8,n.y+6,cols,9);shake=.08;tone(n.k==='rock'||n.k==='scrap'||ORE[n.k]?330:140,.07,'square',.05,70);
  if(n.hp<=0){n.hp=ORE[n.k]?ORE[n.k].hp:3;n.back=n.k==='crate'?240:n.k==='bush'?60:ORE[n.k]?170:110;const x=n.x+8,y=n.y,b=bonus();burst(x,y,cols,22,100);addXp(n.k==='crate'?20:4);
   if(n.k==='herb')gain('herb',1+b,x,y);if(n.k==='resin'){gain('resin',2+b,x,y);gain('wood',2,x,y)}if(n.k==='wreck'){gain('parts',1+b,x,y);gain('scrap',2,x,y)}
   if(n.k==='tree'){gain('wood',3+S.axe+b,x,y);if(Math.random()<.2*seedK()){S.seeds.pumpkin++;float(x,y-24,'+1 насіння гарбуза')}}
   if(n.k==='rock')gain('stone',2+S.pick+b,x,y);if(n.k==='bush'){gain('berry',2+b,x,y);if(Math.random()<.35*seedK()){S.seeds.carrot++;float(x,y-12,'+1 насіння моркви')}}
   if(n.k==='scrap')gain('scrap',2+b,x,y);if(ORE[n.k]){gain(n.k,2+b+(S.relics.charm?1:0),x,y);gain('stone',1,x,y);addXp(6)}
   if(n.k==='crate'){S.stats.crate=stat('crate')+1;S.stats.ruinCrate=stat('ruinCrate')+1;gain('scrap',(4+b)*(S.attr.luck>=10?2:1),x,y);S.seeds.carrot+=2;S.seeds.pumpkin+=1;gain('meal',1,x,y);say('У ящику знайшлися припаси й насіння!');jingle()}}}
 else if(t.type==='plot'){const i=t.o,c=S.plots[i],q=plots[i];
  if(!c){const k=S.seedType;if(S.seeds[k]>0){S.seeds[k]--;S.plots[i]={k,g:.01};S.stats.plant=stat('plant')+1;addXp(3);burst(q.x+8,q.y+8,['#8a6844','#a5805a'],8,40);tone(220,.08,'triangle',.08,160)}else say('Немає цього насіння. Вибери інше в торбі')}
  else if(c.g>=1){S.plots[i]=null;S.seeds[c.k]+=Math.random()<.3?2:1;gain(c.k,CROPS[c.k].give+bonus(),q.x+8,q.y);addXp(10);burst(q.x+8,q.y+4,['#ffc24d','#9bd45a','#fff'],18,90)}}
 else if(t.type==='fire'){if(S.items.coal>=1&&S.items.wood<2){S.items.coal--;S.fuel=180;burst(fire.x,fire.y-6,['#ff8a2e','#ffd36b'],18,90)}else if(S.items.wood>=2){S.items.wood-=2;S.fuel=Math.min(180,S.fuel+50);burst(fire.x,fire.y-6,['#ff8a2e','#ffd36b'],18,90);tone(120,.3,'sawtooth',.04,260)}else say('Треба 2 дерева')}
 else if(t.type==='cast'){swing=0;if(!S.rod)return say('Зроби вудку на верстаку в хаті');fishing={t:(1.5+Math.random()*3)*(S.fishN>=5?3:1),bite:0,x:m.x+face.x*28,y:m.y+face.y*28};tone(500,.2,'sine',.05,200)}
 else if(t.type==='enter'){goScene('house',{x:79,y:128},{x:0,y:-1});S.stats.enter=stat('enter')+1;foes=foes.filter(f=>dist(f.x,f.y,door.x,door.y)>80);tone(200,.12,'triangle',.08,300)}
 else if(t.type==='door'){goScene('world',{x:door.x-9,y:door.y+2},{x:0,y:1});tone(300,.12,'triangle',.08,200)}
 else if(t.type==='bed'){if(!night())say('Ще не час спати');else{S.food=Math.max(0,S.food-22);S.hp=Math.min(maxHp(),S.hp+25+S.home*20);S.warm=50+S.home*25;fade=1;newDay()}}
 else if(t.type==='loot')recover(t.o);
 else if(t.type==='poi')usePoi(t.o);
 else if(t.type==='stove')stove();else if(t.type==='bench')bench();else if(t.type==='chest')chest()}
const FOOD=['meal','tonic','bandage','fish','pumpkin','carrot','potato','berry'];
/* що з'їсти кнопкою: відвар лікує, тож від самого голоду його не чіпаємо */
const lowHp=()=>S.hp<maxHp()*.6;
function autoFood(){const rest=FOOD.filter(k=>!['tonic','meal','bandage'].includes(k));return(lowHp()?S.food<60?['meal','tonic','bandage',...rest]:['tonic','bandage','meal',...rest]:['meal',...rest,'tonic']).find(k=>S.items[k]>0)}
function eat(pick){if(paused)return;if(eatCd>0)return say('Ще жуєш…',1);const val={meal:[50,25],tonic:[4,45],bandage:[0,40],fish:[16,2],pumpkin:[28,6],carrot:[18,4],potato:[16,2],berry:[9,1]};
 if(S.food>92&&S.hp>=maxHp())return say('Ти ситий');const k=pick||autoFood();if(!k||!S.items[k])return say('Їсти нічого');S.items[k]--;if(S.exp[k]>0)S.exp[k]--;eatCd=foes.some(f=>dist(f.x,f.y,S.p.x+9,S.p.y+16)<150)?3:.3;S.food=Math.min(100,S.food+val[k][0]);S.hp=Math.min(maxHp(),S.hp+val[k][1]*(1+S.attr.vit*.03));if(k==='meal'){S.warm=100}else if(k==='potato')S.stats.ate=1;float(S.p.x+9,S.p.y,'+'+(val[k][0]||val[k][1]),'#9bd45a',icon[k]);tone(240,.06);tone(300,.06,'square',.04,null,.09)}
const ROLL=.22,cdMax=()=>S.attr.agi>=5?.64:.85;
function dash(){if(paused)return;if(rollCd>0){if(rollCd<.18)rollBuf=.2;return}if(load_()>1)return say('Заважка торба: ривок неможливий',1.5);if(!spend(S.attr.end>=10?20:28))return;
 const l=Math.hypot(dir.x,dir.y);rollV=l?{x:dir.x/l,y:dir.y/l}:{...face};face=Math.abs(rollV.x)>Math.abs(rollV.y)?{x:Math.sign(rollV.x),y:0}:{x:0,y:Math.sign(rollV.y)};
 roll=ROLL;rollCd=cdMax();rollBuf=0;swing=0;fishing=null;burst(S.p.x+9,S.p.y+19,['#e9d9b0','#fff'],8,30);tone(420,.12,'triangle',.06,160)}
function move(dx,dy){const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2)||1;dx/=n;dy/=n;
 for(let i=0;i<n;i++){let a=false,b=false;if(dx&&!solid(S.p.x+dx,S.p.y)){S.p.x+=dx;a=true}if(dy&&!solid(S.p.x,S.p.y+dy)){S.p.y+=dy;b=true}
  if(!a&&!b){/* зісковзування з кута */const h=Math.abs(dx)>Math.abs(dy),st=Math.abs(h?dx:dy);
   for(const o of[1,-1,2,-2,3,-3,4,-4,5,-5]){const x=S.p.x+(h?dx:o),y=S.p.y+(h?o:dy);if(!solid(x,y)){const sx=h?0:Math.sign(o)*st,sy=h?Math.sign(o)*st:0;if(!solid(S.p.x+sx,S.p.y+sy)){S.p.x+=sx;S.p.y+=sy}break}}}}}
function newDay(){S.fishN=0;S.day++;S.t=0;foes=foes.filter(f=>f.big);S.fuel=Math.max(0,S.fuel-30);for(const c of S.plots)if(c)c.g=Math.min(1,c.g+25/CROPS[c.k].t);
 if(S.home>=2){S.chest.wood=(S.chest.wood||0)+8;say('День '+S.day+'. Марта поклала у скриню 8 дерева.')}else say('День '+S.day+'. Ніч позаду.');addXp(15);jingle([392,523,659]);backup();save()}
function die(){shots=[];slowT=0;const lost={};for(const k in S.exp){const n=Math.min(S.exp[k],S.items[k]||0);if(n>0){lost[k]=n;S.items[k]-=n}}
 const dropped=Object.keys(lost).length>0;if(dropped)S.bags.push({x:center().x,y:center().y,items:lost});
 S.exp={};S.fishN=0;S.xp=Math.floor(S.xp*.75);S.day++;S.t=0;stam=100;S.hp=50;S.food=Math.max(S.food,30);S.warm=60;S.fuel=Math.max(S.fuel,40);S.seeds.potato=Math.max(3,S.seeds.potato);goScene('house',{x:44,y:70},{x:0,y:1});foes=[];
 say(dropped?'Тебе врятували. Здобич вилазки лишилася там, де ти впав: забери її.':'Тебе врятували. Твої припаси на місці.',7);save()}
function recover(b){for(const k in b.items){S.items[k]+=b.items[k];if(!safe())S.exp[k]=(S.exp[k]||0)+b.items[k];float(b.x,b.y-14-Object.keys(b.items).indexOf(k)*11,'+'+b.items[k],'#fbeccb',icon[k])}
 S.bags.splice(S.bags.indexOf(b),1);jingle([523,784]);say('Речі повернуто!');save()}

/* ---------- оновлення ---------- */
function update(dt){clock+=dt;msgT-=dt;swing=Math.max(0,swing-dt);rollCd-=dt;roll-=dt;hurt-=dt;shake-=dt;fade=Math.max(0,fade-dt*2.2);
 for(const p of parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}parts=parts.filter(p=>p.t>0);
 for(const t of texts){t.t-=dt;t.y-=18*dt}texts=texts.filter(t=>t.t>0);
 if(paused)return;
 S.played+=dt;atkCd-=dt;eatCd-=dt;calm+=dt;stamWait-=dt;if(stamWait<=0)stam=Math.min(maxStam(),stam+dt*(S.food<=0?16:34)*stamRegen());
 let{x,y}=dir;moving=!!(x||y);
 if(rollBuf>0){rollBuf-=dt;if(rollCd<=0)dash()}
 for(const t of trail)t.a-=dt*4;trail=trail.filter(t=>t.a>0);
 if(roll>0){const k=1-Math.max(0,roll)/ROLL,v=(90+250*(1-k))*Math.min(dt,roll+dt);move(rollV.x*v,rollV.y*v);moving=true;walk+=dt*14;trail.push({x:S.p.x,y:S.p.y,a:.45})}
 else if(moving){face=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)};fishing=null;
  const s=walkSpeed()*(slowT>0?.5:1)*dt;move(x*s,y*s);walk+=dt*9;
  if(!indoors()&&Math.random()<dt*6)parts.push({x:S.p.x+9,y:S.p.y+20,vx:-x*12,vy:-8,g:20,t:.3,c:'#e9d9b0',s:2})}
 S.t+=dt;S.fuel=Math.max(0,S.fuel-dt*.55);S.food=Math.max(0,S.food-dt*.4*(1-S.attr.end*.03));
 const m=center(),warmBy=!indoors()&&(S.fuel>0&&dist(m.x,m.y,fire.x,fire.y)<52||!!nearFire(m)&&nearFire(m).id!=='home');
 S.warm=clamp(S.warm+dt*(indoors()?3+S.home*3:warmBy?11:night()?-2.2*(S.coat?.5:1):.8),0,100);
 if(S.food<=0)S.hp-=dt*1.5;if(S.warm<=0)S.hp-=dt*3;
 if(S.food>60&&S.warm>60&&calm>7&&!foes.some(f=>dist(f.x,f.y,m.x,m.y)<170))S.hp=Math.min(maxHp(),S.hp+dt*(S.attr.vit>=5?1.8:.6));
 for(const n of near(m.x,m.y,240))n.hit=Math.max(0,n.hit-dt);
 if((respawnT-=dt)<=0){respawnT=1;for(const id in S.gone)if(S.gone[id]<=S.played){const[ci,cj]=id.split('.').map(Number);if(indoors()||Math.hypot(ci*32+16-m.x,cj*32+16-m.y)>48)delete S.gone[id]}}
 for(const c of S.plots)if(c){const before=c.g;c.g=Math.min(1,c.g+dt/CROPS[c.k].t*(1+(S.home>=2?.3:0)));if(before<1&&c.g>=1)tone(880,.1,'sine',.04,1320)}
 if(fishing){if(fishing.bite>0){fishing.bite-=dt;if(fishing.bite<=0){fishing=null;say('Зірвалася')}}else{fishing.t-=dt;if(fishing.t<=0){fishing.bite=.9;tone(900,.08);tone(1200,.1,'square',.05,null,.1)}}}
 if(!indoors()){explore(m);updateShots(dt,m);spawnT-=dt;
  if(spawnT<=0){spawnT=night()?8:7;spawnWorld(m)}
  if(dist(m.x,m.y,LAIR.x,LAIR.y)<250&&stat('brute')<1&&S.quest>=10&&!foes.some(f=>f.big)){foes.push(spawnFoe(LAIR.x,LAIR.y,true));say('Земля тремтить… Велетень!');shake=.6;tone(60,.8,'sawtooth',.1,40)}
  for(const f of[...foes])foeAI(f,dt,m)}
 if(S.home>=2){const M=martaPos,gx=(29+OX)*T+Math.sin(clock*.23)*50,gy=(17+OY)*T+Math.sin(clock*.31)*14,d=dist(M.x,M.y,gx,gy);M.w=d>2;if(M.w){M.x+=(gx-M.x)/d*20*dt;M.y+=(gy-M.y)/d*20*dt;M.d=gx<M.x?-1:1}}
 if(S.t>DAY&&S.t-dt<=DAY){say(S.fuel>45?'Темніє. Тримайся вогню або йди в хату!':'Темніє, а вогонь гасне! Підкинь дров або йди в хату!',6);tone(330,.5,'triangle',.07,165)}
 if(S.t>DAY+NIGHT)newDay();
 if(safe())S.exp={};
 checkQuest();
 if(S.hp<=0){if(S.attr.vit>=10&&S.wind!==S.day){S.wind=S.day;S.hp=maxHp()*.3;hurt=1;burst(m.x,m.y,['#ef5d60','#fff'],30,100);say('Друге дихання! Сьогодні воно більше не врятує',4)}else die()}}
