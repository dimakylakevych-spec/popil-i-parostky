'use strict';
/* ---------- збереження: версії, міграції, резервні копії, експорт ---------- */
const KEY='popil-save',BACKUPS=['popil-bak1','popil-bak2','popil-bak3'],SAFETY='popil-safety';
const fresh=()=>({p:{x:door.x-9,y:door.y+12},scene:'world',hp:100,food:80,warm:100,t:0,day:1,fuel:80,lvl:1,xp:0,attr:{str:0,end:0,agi:0,vit:0,luck:0},pts:0,eq:{weapon:'',armor:'',coat:'',head:'',boots:'',pack:''},tea:0,kf:null,bearDay:0,built:[],raidDay:5,whet:0,fishN:0,album:{},wind:0,home:0,axe:1,pick:1,...Object.fromEntries(Object.keys(GEAR).map(k=>[k,0])),quest:0,stats:{},seedType:'potato',seeds:{potato:4,carrot:0,pumpkin:0},items:Object.fromEntries(ITEMS.map(k=>[k,k==='berry'?3:0])),chest:{},plots:Array(12).fill(null),
 exp:{},bags:[],played:0,gone:{},seen:'0'.repeat(1200),found:{},opened:{},relics:{},prof:Object.fromEntries(Object.keys(PROFESSIONS).map(k=>[k,0])),village:{territory:['home'],buildings:{}},tut:{},tutOff:0,marta:{},fisher:{},smith:{},fin:{}});
const MIGRATIONS={
 1:o=>{const d={items:{},day:o.day||1,home:o.home||0,spear:o.spear||0,coat:o.coat||0};for(const k of['wood','stone','scrap','potato'])d.items[k]=o[k]||0;return d},
 2:o=>{const d={...o},st=o.stats||{};d.scene=o.in?'house':'world';delete d.in;
  d.prof={warrior:st.kill||0,lumber:st.wood||0,miner:(st.stone||0)+(st.copper||0)+(st.iron||0)+(st.crystal||0),farmer:(st.potato||0)+(st.carrot||0)+(st.pumpkin||0)+(st.berry||0),explorer:(st.fish||0)+(st.scrap||0)};return d},
 /* Update 5: село переїхало в центр великої карти */
 3:o=>{const d={...o},dx=53*16,dy=55*16;if(d.scene!=='house'&&d.p)d.p={x:d.p.x+dx,y:d.p.y+dy};d.bags=(d.bags||[]).map(b=>({...b,x:b.x+dx,y:b.y+dy}));return d},
 /* 6.2: вміння стають очками атрибутів, спорядження отримує слоти, матеріали їдуть у скриню, бо торба тепер має межу */
 4:o=>{const d={...o,eq:{},items:{...o.items},chest:{...o.chest}};delete d.perks;delete d.pts;if(d.temper)d.blade=1;for(const s in BEST)d.eq[s]=BEST[s].find(k=>d[k])||'';
  for(const k of MATS){d.chest[k]=(d.chest[k]||0)+(d.items[k]||0);d.items[k]=0}d.exp={};return d},
 /* 6.4: куртка тепер у слоті */
 5:o=>({...o,eq:{...o.eq,coat:o.eq&&o.eq.coat||(o.coat?'coat':'')}}),
 /* 6.5: хата з чотирьох етапів; перший набіг не раніше, ніж за дві ночі після оновлення */
 6:o=>({...o,home:[0,3,4][Math.max(0,Math.min(2,Math.floor(o.home)||0))],built:[],raidDay:Math.max(5,(Math.floor(o.day)||1)+2)})};
const migrate=(d,v)=>{for(;v<SAVE_VERSION;v++)d=MIGRATIONS[v](d);return d};
const num=(v,def,min=0,max=1e9)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):def;
const counts=(src,base={})=>{const o={...base};for(const k in src||{})o[k]=num(src[k],o[k]||0);return o};
function sanitize(d){const f=fresh(),o={...f,...d};
 for(const k in f)if(typeof f[k]==='number')o[k]=num(d[k],f[k]);
 o.lvl=Math.max(1,o.lvl);o.axe=Math.max(1,o.axe);o.pick=Math.max(1,o.pick);o.home=Math.min(BUILDINGS.house.levels.length,Math.floor(o.home));
 for(const k of['items','seeds','prof'])o[k]=counts(d[k],f[k]);for(const k of['stats','chest','exp','gone','found','opened','relics','tut','marta','fisher','smith','fin','album'])o[k]=counts(d[k]);
 /* хто вже грав до 6.6Б, навчання не потребує */if(d.tut===undefined)o.tutOff=o.quest>0||o.day>1?1:0;
 /* очки завжди виводимо з рівня: загубити їх неможливо */
 let left=Math.min(ATTR_MAX*5,Math.floor(o.lvl)-1);o.attr={};for(const k in ATTRS){o.attr[k]=Math.min(left,Math.floor(num(d.attr&&d.attr[k],0,0,ATTR_MAX)));left-=o.attr[k]}o.pts=left;
 /* build.js тут ще не завантажено, тому двір перевіряємо самі */{const q=o.fin,z=TERRITORIES.home;q.stage=Math.min(3,Math.floor(q.stage||0));if(q.stage>=2&&!(q.x>=z.x0&&q.x<z.x1&&q.y>=z.y0&&q.y<z.y1))q.stage=1}
 o.eq={};for(const s in SLOTS){const k=d.eq&&d.eq[s];o.eq[s]=GEAR[k]&&GEAR[k].slot===s&&o[k]?k:''}
 o.kf=d.kf&&['x','y','t'].every(k=>Number.isFinite(d.kf[k]))?{x:d.kf.x,y:d.kf.y,t:num(d.kf.t,0,0,COLD.fireTime)}:null;
 o.plots=f.plots.map((_,i)=>{const c=d.plots&&d.plots[i];return c&&CROPS[c.k]?{k:c.k,g:num(c.g,0,0,1)}:null});
 const used=new Set(),cnt={};o.built=(Array.isArray(d.built)?d.built:[]).filter(b=>{if(!b||!Object.hasOwn(BUILD,b.k)||!Number.isInteger(b.x)||!Number.isInteger(b.y)||b.x<0||b.y<0||b.x>=W||b.y>=H||used.has(b.x+','+b.y))return false;cnt[b.k]=(cnt[b.k]||0)+1;if(cnt[b.k]>BUILD[b.k].max)return false;used.add(b.x+','+b.y);return true})
  .map(b=>({k:b.k,x:b.x,y:b.y,...(BUILD[b.k].hp?{hp:Math.round(num(b.hp,BUILD[b.k].hp,0,BUILD[b.k].hp))}:{}),...(b.k==='fire'?{fuel:num(b.fuel,0,0,180)}:{}),...(b.k==='bed'?{c:b.c&&CROPS[b.c.k]?{k:b.c.k,g:num(b.c.g,0,0,1)}:null}:{})}));
 o.p=d.p&&Number.isFinite(d.p.x)&&Number.isFinite(d.p.y)?{x:d.p.x,y:d.p.y}:f.p;
 o.seen=typeof d.seen==='string'&&/^[01]{1200}$/.test(d.seen)?d.seen:f.seen;o.scene=d.scene==='house'?'house':'world';if(!CROPS[o.seedType])o.seedType='potato';
 o.bags=(Array.isArray(d.bags)?d.bags:[]).filter(b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.y)).map(b=>({x:b.x,y:b.y,items:counts(b.items),...(b.d?{d:1}:{})}));
 o.village={...f.village,...d.village};return o}
const checksum=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const pack=state=>{const body=JSON.stringify(state);return JSON.stringify({v:SAVE_VERSION,at:Date.now(),sum:checksum(body),body})};
function unpack(raw){const e=JSON.parse(raw);if(!e||typeof e.body!=='string'||checksum(e.body)!==e.sum)throw Error('пошкоджено');
 if(e.v>SAVE_VERSION)throw Error('новіша версія');return{state:sanitize(migrate(JSON.parse(e.body),e.v)),at:e.at}}
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
let saveLocked=false,saveNotice='',saveFailed=false;
function save(){if(saveLocked)return false;const ok=store.set(KEY,pack(S));if(!ok&&!saveFailed){saveFailed=true;say('Не вдається зберегти гру! Зроби експорт у торбі.',8)}return ok}
function backup(){if(saveLocked)return;const raw=pack(S),ok=k=>{const s=readSlot(k);return s&&!s.error};if(ok(BACKUPS[0])&&JSON.parse(store.get(BACKUPS[0])).body===JSON.parse(raw).body)return;
 for(let i=BACKUPS.length-1;i>0;i--){if(ok(BACKUPS[i-1]))store.set(BACKUPS[i],store.get(BACKUPS[i-1]))}store.set(BACKUPS[0],raw)}
const readSlot=k=>{const raw=store.get(k);if(!raw)return null;try{return unpack(raw)}catch(e){return{error:e.message,raw}}};
function load(){const main=readSlot(KEY);
 try{const raw=store.get(KEY);if(main&&!main.error&&JSON.parse(raw).v<SAVE_VERSION)store.set('popil-before-update',raw)}catch(e){}
 if(main&&!main.error){const v=JSON.parse(store.get(KEY)).v;if(v<5)saveNotice='Оновлення: уміння стали очками атрибутів, а матеріали чекають у скрині вдома.';else if(v<7)saveNotice='Оновлення 6.5: у торбі з’явилося будівництво. Обгороди город: іноді вночі приходять вовки!';return main.state}
 if(main){store.set('popil-corrupt',main.raw);if(main.error==='новіша версія'){saveLocked=true;saveNotice='Збереження з новішої версії гри. Воно не змінюється.';return fresh()}}
 for(const k of[...BACKUPS,SAFETY]){const b=readSlot(k);if(b&&!b.error){saveNotice='Збереження відновлено з резервної копії.';return b.state}}
 /* старі ключі лишаються недоторканими як точка відкату */
 for(const[k,v]of[['popil-v2',2],['popil-v1',1]]){try{const o=JSON.parse(store.get(k));if(o){saveNotice='Прогрес перенесено в новий формат.';return sanitize(migrate(o,v))}}catch(e){}}
 if(main)saveNotice='Збереження пошкоджене. Його копію залишено.';return fresh()}
const exportCode=()=>'POPIL.'+btoa(Array.from(new TextEncoder().encode(pack(S)),c=>String.fromCharCode(c)).join(''));
function decodeCode(code){const t=code.replace(/\s+/g,'');if(!t.startsWith('POPIL.'))throw Error('це не код збереження');
 return unpack(new TextDecoder().decode(Uint8Array.from(atob(t.slice(6)),c=>c.charCodeAt(0)))).state}
/* копії ігор, з яких почали «Нову гру»: щойно залишена та дві найдовші з попередніх.
   false = копію не записано, починати спочатку не можна */
const OLD=['popil-old1','popil-old2','popil-old3'];
function keepOld(state){if(state.played<60&&state.day<2)return true;const raw=pack(state),body=s=>JSON.parse(s).body,prev=OLD.map(k=>{const s=readSlot(k);return s&&!s.error?{raw:store.get(k),n:s.state.played+s.state.day*1e-3}:null}).filter(q=>q&&body(q.raw)!==body(raw)).sort((a,b)=>b.n-a.n);
 const was=OLD.map(k=>store.get(k)),list=[raw,...prev.slice(0,2).map(q=>q.raw)];
 if(list.every((v,i)=>store.set(OLD[i],v)&&store.get(OLD[i])===v))return true;
 was.forEach((v,i)=>{if(v!==null)store.set(OLD[i],v)});return false}
let S=load();
