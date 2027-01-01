'use strict';
/* ---------- 6.6Б: ціль завдання зі стрілкою, навчання, розмови з Мартою, стартовий екран ---------- */

/* ---------- завдання: лічильник, що бракує, куди йти ---------- */
const INSIDE={bench:1,stove:1,bed:1,chest:1};                          // цілі всередині хати
const nearestNode=(kinds,r=230)=>{const m=center();let b=null,bd=1e9;for(const n of near(m.x-8,m.y-12,r))if(!n.back&&kinds.includes(n.k)){const d=dist(m.x,m.y,n.x+8,n.y+12);if(d<bd){bd=d;b=n}}return b&&{x:b.x+8,y:b.y-(n_tall(b)?26:4)}};
const n_tall=n=>n.k==='tree'||n.k==='resin';
const SOURCE={wood:['tree'],stone:['rock'],scrap:['scrap','wreck'],copper:['copper'],iron:['iron'],coal:['coal'],crystal:['crystal'],resin:['resin'],herb:['herb'],berry:['bush']};
const lacking=c=>Object.entries(c||{}).filter(([k,v])=>have(k)<v);
const lackText=c=>{const l=lacking(c);return l.length?'бракує: '+l.map(([k,v])=>NAMES[k]+' '+have(k)+'/'+v).join(', '):''};
/* найближче джерело того, чого бракує */
const seek=c=>{for(const[k]of lacking(c)){const p=SOURCE[k]&&nearestNode(SOURCE[k]);if(p)return p}return null};
const houseCost=()=>(BUILDINGS.house.levels[S.home]||{}).cost;
const houseSub=()=>lackText(houseCost())||(safe()?'можна будувати: торба → Будова':'матеріали є, вертайся додому');
const houseTo=()=>lacking(houseCost()).length?(indoors()?{out:1}:seek(houseCost())):safe()?null:{x:fire.x,y:fire.y-20};
let crateSpots=null;
const crateTo=()=>{const n=nearestNode(['crate']);if(n)return n;if(!crateSpots){crateSpots=[];for(let j=0;j<NY;j++)for(let i=Math.floor(108*T/CHUNK);i<NX;i++)for(const q of objects(i,j).nodes)if(q.k==='crate')crateSpots.push({x:q.x+8,y:q.y,id:q.id})}
 const m=center();return crateSpots.filter(q=>!S.gone[q.id]).sort((a,b)=>dist(a.x,a.y,m.x,m.y)-dist(b.x,b.y,m.x,m.y))[0]||null};
const waterTo=()=>{const m=center();let b=null,bd=1e9;for(const l of LAKES)if(!l.ice){const a=Math.atan2((m.y-l.y)/l.ry,(m.x-l.x)/l.rx),x=l.x+Math.cos(a)*l.rx*.96,y=l.y+Math.sin(a)*l.ry*.96,d=dist(m.x,m.y,x,y);if(d<bd){bd=d;b={x,y}}}return b};
const bedTo=()=>{const m=center(),q=beds().filter(q=>!q.o[q.i]).sort((a,b)=>dist(a.x,a.y,m.x,m.y)-dist(b.x,b.y,m.x,m.y))[0];return q?{x:q.x+8,y:q.y}:null};
const SOUP={fish:1,potato:1};
/* n: скільки зроблено, of: скільки треба, sub: уточнення, to: точка на мапі або {in: місце в хаті} */
const GOALS=[
 {n:()=>stat('wood'),of:8,to:()=>nearestNode(['tree'])},
 {n:()=>stat('plant'),of:3,to:bedTo},
 {n:()=>stat('enter'),of:1,to:()=>({x:door.x,y:door.y-22})},
 {n:()=>S.home,of:3,sub:houseSub,to:houseTo},
 {n:()=>S.t>DAY?1:S.t/DAY,of:1,bar:1,sub:()=>night()?'лягай спати або грійся біля вогню':'ніч ще не настала',to:()=>S.t>DAY-20?{in:'bed'}:null},
 {n:()=>stat('fish'),of:1,sub:()=>S.rod?'закинь вудку у воду':'зроби вудку в майстерні',to:()=>S.rod?waterTo():{in:'bench'}},
 {n:()=>stat('cook'),of:1,sub:()=>lackText(SOUP)||'усе є, до печі!',to:()=>have('fish')<1?S.rod?waterTo():null:have('potato')<1?null:{in:'stove'}},
 {n:()=>stat('kill'),of:3,to:()=>{const m=center(),f=foes.filter(f=>f.st!=='spawn').sort((a,b)=>dist(a.x,a.y,m.x,m.y)-dist(b.x,b.y,m.x,m.y))[0];return f?{x:f.x,y:f.y-12}:null}},
 {n:()=>stat('ruinCrate'),of:1,to:crateTo},
 {n:()=>S.home,of:4,sub:houseSub,to:houseTo},
 {n:()=>stat('brute'),of:1,to:()=>{const f=foes.find(f=>f.big);return f?{x:f.x,y:f.y-40}:LAIR}},
 {n:()=>stageOf()?1:0,of:1,sub:()=>'воно світиться там, де стояв велетень',to:()=>({x:LAIR.x,y:LAIR.y-12})},
 {n:()=>stageOf()>1?1:0,of:1,sub:()=>plantSpot()?'':'звільни у дворі місце 3×3',to:()=>{const a=plantSpot();return a&&!(plantTarget())?{x:a.x*T+8,y:a.y*T-4}:null}},
 {n:()=>lastLive()?Math.max(0,S.fin.hp)/SPROUT_HP:S.fin.day===S.day?0:Math.min(1,S.t/DAY)*.99,of:1,bar:1,sub:()=>lastLive()?'зграя '+Math.max(1,raid.wave)+' з '+WAVES.length:S.fin.day===S.day?'наступної ночі прийдуть по нього':'чекай ночі вдома, приготуй бинти й паркан',to:()=>stageOf()===2?{x:finX(),y:finY()-18}:null}];
/* після головних завдань показуємо прохання Марти */
function goal(){const g_=GOALS[S.quest];if(g_&&QUESTS[S.quest]){const n=Math.min(g_.of,g_.n());return{t:QUESTS[S.quest][0],n,of:g_.of,bar:g_.bar,sub:g_.sub?g_.sub():'',to:g_.to}}
 const q=S.marta.asked&&askNow();if(q){const[k,v]=q.need;return{t:'Прохання Марти: '+NAMES[k],n:Math.min(v,have(k)),of:v,sub:have(k)>=v?'віднеси Марті':'',to:()=>have(k)>=v?martaAt():SOURCE[k]?nearestNode(SOURCE[k]):null}}
 const f_=folkGoal();if(f_)return f_;
 return{t:stageOf()===3?'Живи далі':'Усі завдання виконано!',n:0,of:0,sub:'',to:null}}
const guideOn=()=>store.get('popil-guide')!=='0';
let guide=null;
/* точка цілі в поточній сцені: якщо треба вийти чи зайти, показуємо двері */
function guidePoint(to){let p=to&&to();if(!p)return null;if(indoors())return p.in?{x:SPOTS[p.in].x,y:SPOTS[p.in].y-26}:{x:SPOTS.door.x,y:SPOTS.door.y-14};return p.in?{x:door.x,y:door.y-22}:p.out?null:p}
const inTri=(x,y,a,b,c)=>{const s=(p,q)=>(x-q[0])*(p[1]-q[1])-(p[0]-q[0])*(y-q[1]),d=s(a,b),e=s(b,c),f=s(c,a);return!((d<0||e<0||f<0)&&(d>0||e>0||f>0))};
/* стрілка у 16 напрямках, намальована пікселями */
const guideArt=Array.from({length:16},(_,k)=>make(17,17,r=>{const a=k/16*TAU,p=(d,o)=>[8.5+Math.cos(a+o)*d,8.5+Math.sin(a+o)*d],A=p(6.5,0),B=p(6,2.45),C=p(6,-2.45),D=p(1.6,Math.PI);for(let y=0;y<17;y++)for(let x=0;x<17;x++)if(inTri(x+.5,y+.5,A,B,D)||inTri(x+.5,y+.5,A,C,D))r(y<8.5?'#ffe08a':'#ffb93c',x,y)},true));
/* частини екрана під кнопками та смугами, у пікселях полотна: туди стрілку не ставимо */
let covers=[],coversT=-9;
function uiCovers(){if(clock-coversT<.5&&clock>=coversT)return covers;coversT=clock;const s=view.w/(parseFloat(cv.style.width)||view.w),side=app.classList.contains('side');
 covers=['stats','quest','inv','msg','corner','pad','roll','act','eat','hint'].map(k=>$(k)).filter(e=>!e.hidden).map(e=>{const b=e.getBoundingClientRect();return side?[b.top*s,(innerWidth-b.right)*s,b.height*s,b.width*s]:[b.left*s,b.top*s,b.width*s,b.height*s]}).filter(q=>q[2]&&q[3]);return covers}
const boxHit=(x,y,q,p=8)=>x+p>q[0]&&x-p<q[0]+q[2]&&y+p>q[1]&&y-p<q[1]+q[3];
/* бій, набіг або щось важливе просто під рукою: стрілка не потрібна */
const guideQuiet=()=>{const m=center();return!guide||paused||placing||fishing||!guideOn()||swing>0||roll>0||!!(raid&&raid.live)||foes.some(f=>f.st!=='spawn'&&dist(f.x,f.y,m.x,m.y)<(f.big?260:190))||!!near_()};
/* ціль завдання вже під рукою */
const near_=()=>{const m=center();return dist(guide.x,guide.y+16,m.x,m.y)<26};
/* де намалювати стрілку: [x, y, напрямок] або null */
function guideSpot(cw,ch){if(guideQuiet())return null;
 const o=indoors()?{x:-Math.round((cw-ROOM_W)/2),y:-Math.round((ch-ROOM_H)/2)}:cam,x=guide.x-o.x,y=guide.y-o.y,hx=S.p.x+9-o.x,hy=S.p.y+10-o.y,b=Math.sin(clock*5)*2;
 const ui_=uiCovers(),hero=[hx-10,hy-18,20,34],free=(X,Y)=>X>10&&X<cw-10&&Y>10&&Y<ch-10&&!ui_.some(q=>boxHit(X,Y,q))&&!boxHit(X,Y,hero,7);
 if(free(x,y-12)&&free(x,y))return[x,y-12+b,4];
 const a=Math.atan2(y-hy,x-hx),k=(Math.round(a/TAU*16)+16)%16;
 /* біля героя, але не поверх Марти, скринь і вогнищ */
 const things=[...(indoors()?[]:[...POIS.map(p=>[p.x,p.y]),[fire.x,fire.y],...S.bags.map(q=>[q.x,q.y])]),...(S.home>=GUEST?[indoors()?[MARTA_IN.x+9,MARTA_IN.y+10]:[martaPos.x+9,martaPos.y+10]]:[]),...(indoors()?[]:NEIGH().map(N=>N.pos()).filter(M=>M&&!M.in).map(M=>[M.x+9,M.y+10]))].map(([X,Y])=>[X-o.x-10,Y-o.y-14,20,24]),tg=target();
 if(tg&&tg.o&&Number.isFinite(tg.o.x)){const u=tg.o.k&&BUILD[tg.o.k]&&tg.type!=='node'?T:1;things.push([tg.o.x*u-o.x-4,tg.o.y*u-o.y-6,24,28])}
 for(const d of[34,46,58]){const X=hx+Math.cos(a)*d,Y=hy+Math.sin(a)*d;if(free(X,Y)&&!things.some(q=>boxHit(X,Y,q)))return[X+Math.cos(a)*b,Y+Math.sin(a)*b,k]}return null}
function drawGuide(cw,ch){const q=guideSpot(cw,ch);if(q){g.globalAlpha=.9;img(guideArt[q[2]],q[0]-8,q[1]-8);g.globalAlpha=1}}

/* ---------- навчання: підказка з'являється тоді, коли потрібна, і зникає, щойно дія вийшла ---------- */
let walked=0,hintNow=null;
const foeNear=()=>{const m=center();return foes.some(f=>f.st!=='spawn'&&dist(f.x,f.y,m.x,m.y)<130)};
/* порядок = важливість. el: яку кнопку підсвітити */
const HINTS=[
 {id:'fight',when:()=>foeNear()&&stat('kill')<1,done:()=>stat('kill')>0,t:()=>'Підійди й тисни «Бити». Перед його стрибком тікай убік перекидом',el:'act'},
 {id:'eat',when:()=>!$('eat').hidden,done:()=>S.tut.ate>0,t:()=>'Ти зголоднів. Натисни кнопку з їжею',el:'eat'},
 {id:'night',when:()=>S.day===1&&S.t>DAY-28&&!indoors(),done:()=>S.day>1,t:()=>S.fuel<45&&S.items.wood>=2?'Скоро ніч. Підкинь дрова у вогнище біля хати':'Скоро ніч і прийдуть вовки. Іди в хату або стань біля вогню'},
 {id:'sleep',when:()=>night()&&indoors()&&S.day<3,done:()=>S.tut.slept>0,t:()=>'Підійди до ліжка й тисни «Спати», настане ранок',el:'act'},
 {id:'move',when:()=>true,done:()=>walked>.9,t:()=>matchMedia('(pointer:fine)').matches?'Іди клавішами WASD':'Веди пальцем по колу ліворуч, щоб іти',el:'pad'},
 {id:'chop',when:()=>S.quest===0,done:()=>stat('wood')>0,t:()=>{const t=target();return t&&t.type==='node'&&t.o.k==='tree'?'Тримай «Рубати», доки дерево не впаде':'Іди за жовтою стрілкою до дерева'},el:'act'},
 {id:'plant',when:()=>S.quest===1,done:()=>stat('plant')>0,t:()=>{const t=target();return t&&t.type==='plot'?'Тисни «Садити». Картопля виросте сама':'Стань на грядку: стрілка покаже яку'},el:'act'},
 {id:'roll',when:()=>stat('plant')>0&&!indoors(),done:()=>S.tut.rolled>0,t:()=>'Спробуй «Перекид». У ньому удари тебе не дістають',el:'roll'},
 {id:'dash',when:()=>S.tut.rolled>0&&stat('kill')>1&&foeNear(),done:()=>S.tut.dashed>0,t:()=>'Новий прийом: «Перекид» на ворога й одразу «Бити»',el:'roll'},
 {id:'heavy',when:()=>load_()>.7,done:()=>Object.values(S.chest).some(v=>v>0),t:()=>'Торба важка, крок повільніший. Склади матеріали у скриню в хаті'},
 {id:'build',when:()=>S.quest===3&&S.home<1&&safe()&&can(houseCost()||{}),done:()=>S.home>0,t:()=>'Матеріалів досить. Відкрий торбу → «Будова»',el:'bag'},
 {id:'marta',when:()=>S.home>=GUEST&&!indoors(),done:()=>S.marta.met>0,t:()=>'Марта тепер живе з тобою. Підійди й поговори'}];
function pickHint(){if(S.tutOff||paused||placing)return null;let news=false;for(const h of HINTS)if(!S.tut[h.id]&&h.done()){S.tut[h.id]=1;news=true}if(news)save();return HINTS.find(h=>!S.tut[h.id]&&h.when())||null}
function showHint(){const h=pickHint(),box=$('hint'),t=h?h.t():'';if(hintNow&&(!h||h.el!==hintNow.el)&&hintNow.el)$(hintNow.el).classList.remove('pulse');
 if(h&&(!hintNow||hintNow.id!==h.id))sfx('tap');hintNow=h;box.hidden=!h;if(!h)return;if(h.el)$(h.el).classList.toggle('pulse',h.id==='move'||h.id==='eat'||h.id==='roll'||h.id==='dash'||h.id==='build'||!!target());
 if(box.firstElementChild.textContent!==t)box.firstElementChild.textContent=t}
function setHints(on){S.tutOff=on?0:1;if(on)S.tut={};walked=0;save()}
/* оновлюється разом зі смугою стану, десять разів на секунду */
let questKey='';
function storyTick(){if(moving&&!paused)walked+=.1;const G_=goal();guide=guidePoint(G_.to);showHint();
 const el_=$('quest'),extra=questExtra();if(placing){const t=placeHint();if(questKey!==t){questKey=t;el_.textContent=t}return}
 const pct_=G_.of?Math.round(G_.n/G_.of*100):0,num_=G_.of>1&&!G_.bar?Math.floor(G_.n)+'/'+G_.of:'',key=[G_.t,num_,G_.sub,pct_,extra].join('|');if(key===questKey)return;
 const fresh_=questKey&&!questKey.startsWith(G_.t);questKey=key;el_.textContent='';const top=el('b','','★ '+G_.t);if(num_)top.append(el('em','',' '+num_));el_.append(top);
 if(G_.of>1||G_.bar){const b=el('i'),f=el('s');f.style.width=pct_+'%';b.append(f);el_.append(b)}if(G_.sub||extra)el_.append(el('small','',[G_.sub,extra].filter(Boolean).join(' · ')));
 if(fresh_){el_.classList.remove('new');void el_.offsetWidth;el_.classList.add('new')}}
/* решта корисних напрямків: загублені речі, вовки, знахідки */
function questExtra(){if(indoors())return'';const o=[],m=center(),arrow=b=>['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(b.y-m.y,b.x-m.x)/(Math.PI/4))+8)%8];
 {const q=S.marta.asked&&QUESTS[S.quest]&&!lastLive()&&askNow();if(q)o.push('Марті: '+NAMES[q.need[0]]+' '+Math.min(q.need[1],have(q.need[0]))+'/'+q.need[1])}
 for(const N of NEIGH()){const q=N.s().asked&&QUESTS[S.quest]&&!lastLive()&&nAsk(N);if(q){const[a,b]=askState(q);o.push(N.n+': '+q.t+' '+a+'/'+b)}}
 if(S.bags.length)o.push('речі '+arrow(S.bags[S.bags.length-1]));if(raid&&raid.live){const w=raiders()[0];if(w)o.push('вовки '+arrow(w))}
 if(S.compass){const p=POIS.filter(p=>p.kind!=='mark'&&p.kind!=='camp'&&!S.opened[p.id]).sort((a,b)=>dist(m.x,m.y,a.x,a.y)-dist(m.x,m.y,b.x,b.y))[0];if(p)o.push('✦'+arrow(p))}return o.join(' · ')}

/* ---------- Марта ---------- */
/* одне прохання на день, нагороди малі й лише з того, що вже є у грі */
const ASKS=[
 {need:['berry',6],give:{tea:2},xp:10,q:'Хочу зварити узвар, як мама колись. Назбираєш шість жмень ягід?',a:'Пахне дитинством! Тримай чай, він гріє в дорозі.'},
 {need:['fish',2],seeds:{carrot:3},xp:10,q:'Скучила за рибою. Принесеш дві?',a:'Оце вечеря! А я знайшла насіння моркви, посій.'},
 {need:['herb',4],give:{bandage:2},xp:12,q:'Мені б чотири пучки трав. Зроблю з них дещо корисне.',a:'Ось два бинти. Краще хай лежать без діла.'},
 {need:['carrot',3],give:{meal:2},xp:12,q:'Виросте морква, неси три. Навчу тебе справжньої юшки.',a:'Дві миски твої. Їж, доки гаряча.'},
 {need:['hide',2],give:{whet:2},xp:15,q:'Підлога холодна. Дві шкури були б за килимок.',a:'Тепло ногам! Я нагострила два точила, забирай.'},
 {need:['resin',2],give:{tonic:2},xp:15,q:'У лісі є дерева зі смолою. Двох грудок мені вистачить.',a:'Зі смоли й трав вийшов відвар. Два тобі.'},
 {need:['coal',4],seeds:{pumpkin:3},xp:18,q:'Ночі довшають. Чотири шматки вугілля нас виручать.',a:'Тепер не змерзнемо. Насіння гарбуза берегла для доброї людини.'},
 {need:['pumpkin',2],give:{meal:3},xp:40,q:'Останнє прохання, чесно. Два гарбузи, і влаштуємо свято.',a:'За цей дім і за тебе! Давно я так не сміялась.'}];
const askNow=()=>ASKS[S.marta.n||0],askReady=()=>!!askNow()&&(S.marta.day||0)<S.day,canGive=()=>{const q=askNow();return!!(askReady()&&S.marta.asked&&q&&have(q.need[0])>=q.need[1])};
const TALK=[/* [умова, слова] або просто слова */ 
 'Зранку земля пахне інакше. Не попелом, а травою.','Я рахую паростки замість овець. Засинаю на дванадцятому.','Ти хропеш. Вовки, мабуть, того й обходять двір.',
 'Колись тут була ціла вулиця. Я ще пам’ятаю, де стояла пекарня.',[()=>!stat('brute'),'Дід казав: у руїнах спить велетень і щось стереже. Що саме, він не доказав.'],'Посади гарбуз. Він росте довго, зате й годує довго.',
 'У горах гарне каміння, але слухай кроки: голема чути здалеку.','Озеро взимку на півночі як дзеркало. Тільки ковзке.','Якщо попіл лежить довго, під ним завжди щось проростає.',[()=>stageOf()===3,'Пелюстки залітають просто у вікно. Не хочу їх замітати.'],[()=>stageOf()===3,'Учора під деревом сиділа пташка. Перша за стільки років.'],[()=>!S.built.some(isWall),'З парканом довкола городу я спала б спокійніше. Ти теж.'],[()=>S.built.some(isWall),'Паркан вийшов на славу. Сплю спокійно, і ти спи.']];
function martaLine(){if(!S.marta.met)return'Яка гарна кімната! Я Марта. Допомагатиму з дровами й городом, а ти бережи себе.';
 if(lastLive())return'Тримайся! До світанку вже недовго!';if(raid&&raid.live)return'Вовки біля городу! Я тримаю двері, а ти жени їх до вогню!';if(lowHp())return'Ой, на тобі живого місця нема. З’їж юшки або перев’яжись.';if(S.warm<40)return'Руки крижані! Сідай ближче до вогню, я зроблю чаю.';
 if(night())return'Уже темно. Ходімо в хату, завтра теж буде день.';if(S.food<30)return'Ти взагалі їв сьогодні? Піч не кусається.';const w=S.marta;if(w.raidDay>=S.day-1&&w.raidDay>0&&w.raidSaid!==w.raidDay){w.raidSaid=w.raidDay;return w.raidLost?'Після набігу я плакала над грядками. Нічого, насіння ціле, посадимо знову.':'Вовки пішли ні з чим! Я все бачила з вікна.'}
 if(stat('brute')>0&&!w.brute){w.brute=1;return'Велетня більше немає? Дід би не повірив. А я вірю.'}if(stat('bear')>0&&!w.bear){w.bear=1;return'Білий ведмідь! Із його хутра вийде найтепліша куртка на всю округу.'}
 if(stageOf()===1)return'То це воно… Дід не вигадував. Посади його вдома, де ми його вбережемо.';if(stageOf()===2)return S.fin.tries?'Корінь живий, я перевіряла. Цієї ночі впораємось.':'Уночі прийдуть усі, хто боїться світла. Полагодь паркан і тримай бинти напоготові.';if(stageOf()===3&&!w.tree){w.tree=1;return'Засинала під попелом, а прокинулася під квітами. Дякую тобі.'}
 if(hurtWalls().length)return'Паркан погризли. Полагодь, доки вовки не вернулися.';
 const T_=TALK.filter(t=>typeof t==='string'||t[0]()).map(t=>typeof t==='string'?t:t[1]);return T_[(S.day*3+(S.marta.n||0))%T_.length]}
const martaAt=()=>indoors()?{in:'marta'}:{x:martaPos.x+9,y:martaPos.y-6};
/* Марта гуляє двором: вибирає місце, йде до нього прямими відрізками, стоїть кілька секунд. Крок рахується від пройденого шляху, тож ноги не ковзають */
const MARTA_V=26,martaFree=(x,y)=>[4,14].every(k=>!SCENES.world.solid(x+k,y+18)&&!builtSolid(x+k,y+18))&&Math.hypot(x+9-fire.x,(y+18-fire.y)*1.3)>22;
const martaClear=(a,b)=>{const n=Math.ceil(dist(a.x,a.y,b.x,b.y)/4);for(let i=1;i<=n;i++)if(!martaFree(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true};
function martaPlan(M){const stuck=!martaFree(M.x,M.y);for(let i=0;i<14;i++){const q={x:(29+OX)*T+(Math.random()*2-1)*56,y:(17+OY)*T+(Math.random()*2-1)*26},dx=Math.abs(q.x-M.x),dy=Math.abs(q.y-M.y);
  if(dx<8)q.x=M.x;if(dy<8)q.y=M.y;if(dx+dy<26||!martaFree(q.x,q.y))continue;for(const c of dx>dy?[{x:q.x,y:M.y},{x:M.x,y:q.y}]:[{x:M.x,y:q.y},{x:q.x,y:M.y}])if(stuck||martaClear(M,c)&&martaClear(c,q))return[c,q].filter((p,k,l)=>dist(p.x,p.y,k?l[0].x:M.x,k?l[0].y:M.y)>1)}return[]}
const martaTurn=(M,dx,dy)=>{if(Math.abs(dx)>Math.abs(dy)){M.d=Math.sign(dx);M.v=0}else{M.d=0;M.v=Math.sign(dy)||1}};
function martaWalk(dt){const M=martaPos,far=indoors()?999:dist(M.x,M.y,S.p.x,S.p.y);
 /* герой підійшов: зупиняється й дивиться на нього, рушає знову, коли той відійде */
 if(far<(M.near?38:28)){if(!M.near||clock-M.look>.5){M.look=clock;martaTurn(M,S.p.x-M.x,S.p.y-M.y)}M.near=1;M.w=0;M.wait=Math.max(M.wait,.8);return}M.near=0;
 if(M.wait>0){M.wait-=dt;M.w=0;return}
 if(!M.path.length){M.path=martaPlan(M);if(!M.path.length){M.w=0;M.wait=2;return}}
 const q=M.path[0],d=dist(M.x,M.y,q.x,q.y),step=MARTA_V*dt;if(!M.w)M.s=5;M.w=1;
 if(d>.01)martaTurn(M,q.x-M.x,q.y-M.y);
 if(d<=step){M.x=q.x;M.y=q.y;M.path.shift();if(!M.path.length){M.w=0;M.wait=3+Math.random()*4;if(M.v<0){M.v=1}}return}
 const x=M.x+(q.x-M.x)/d*step,y=M.y+(q.y-M.y)/d*step;if(!martaFree(x,y)&&martaFree(M.x,M.y)){M.path=[];M.w=0;M.wait=1;return}M.x=x;M.y=y;M.s+=step}
const martaFace=make(18,16,(r,e,x)=>{x.drawImage(marta[0][0],-1,-1)});
function giftText(q){return[...Object.entries(q.give||{}).map(([k,n])=>NAMES[k]+' ×'+n),...Object.entries(q.seeds||{}).map(([k,n])=>'насіння: '+CROPS[k].n.toLowerCase()+' ×'+n),q.xp+' досвіду'].join(', ')}
function talk(said){const line=said||martaLine(),q=askNow(),ready=askReady();S.marta.met=1;sfx('talk');const items=[];
 if(ready&&S.marta.asked){const[k,v]=q.need;items.push({n:'Віддати: '+NAMES[k],d:'Подяка: '+giftText(q),img:icon[k],cost:{[k]:v},off:have(k)<v,f:giveMarta})}
 else if(ready)items.push({n:'Чим допомогти?',d:'У Марти є прохання',img:ui.heart,f:()=>{S.marta.asked=1;save();talk(q.q)}});
 items.push({n:said?'Гаразд':'Бувай',f:close});
 const b=open('Марта',ready?'':askNow()?'Нове прохання буде завтра':'Усі прохання виконано',[],{cls:'talk'}),w=el('div','says wide'),c=el('canvas');c.width=18;c.height=16;c.getContext('2d').drawImage(martaFace,0,0);w.append(c,el('p','',line));b.append(w,...items.map(itemButton))}
function giveMarta(){const q=askNow();if(!q||!canGive())return talk();pay({[q.need[0]]:q.need[1]});for(const[k,n]of Object.entries(q.give||{}))S.items[k]+=n;for(const[k,n]of Object.entries(q.seeds||{}))S.seeds[k]+=n;S.marta.n=(S.marta.n||0)+1;S.marta.day=S.day;S.marta.asked=0;addXp(q.xp);jingle([659,784,1047]);save();talk(q.a)}
/* значок над головою: є прохання або можна віддати */
const bubble=[0,1].map(v=>make(13,14,(r,e)=>{e(v?'#ffd36b':'#fbeccb',6.5,5.5,5,4.5);r(v?'#ffd36b':'#fbeccb',5,9,3,2);const c='#4a2a2e';if(v){r(c,6,3,1,4);r(c,6,8,1,1)}else for(const x of[4,6,8])r(c,x,5,1,1)},true));
function drawBubble(x,y){if(S.home<GUEST||paused)return;const v=canGive()&&askReady()||!S.marta.met?1:askReady()&&!S.marta.asked?1:S.marta.asked?0:-1;if(v>=0)img(bubble[v],x+3,y-17+Math.sin(clock*3)*1.5)}

/* ---------- стартовий екран: жива картинка двору в сутінках ---------- */
let titled=false;
const GLYPH={П:['11111','10001','10001','10001','10001','10001','10001'],О:['01110','10001','10001','10001','10001','10001','01110'],І:['111','010','010','010','010','010','111'],Л:['00111','01001','01001','01001','01001','01001','10001'],А:['01110','10001','10001','11111','10001','10001','10001'],Р:['11110','10001','10001','11110','10000','10000','10000'],С:['01111','10000','10000','10000','10000','10000','01111'],Т:['11111','00100','00100','00100','00100','00100','00100'],К:['10001','10010','10100','11000','10100','10010','10001'],И:['10001','10001','10011','10101','11001','10001','10001']};
const wordW=(t,s)=>[...t].reduce((a,c)=>a+(GLYPH[c][0].length+1)*s,0)-s;
function word(r,t,x,y,s,cols){for(const c of t){GLYPH[c].forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='1'){r(cols[Math.min(cols.length-1,j*cols.length/7|0)],x+i*s,y+j*s,s,s);r('#ffffff55',x+i*s,y+j*s,s,1);r('#1a102844',x+i*s,y+j*s+s-1,s,1)}});x+=(GLYPH[c][0].length+1)*s}}
const logo=()=>make(204,76,(r,e)=>{const a='ПОПІЛ',b='ПАРОСТКИ';word(r,a,(204-wordW(a,4))/2-10,4,4,['#f3e6dc','#d9c6c2','#b7a0a4','#93808c','#e2713a','#ffb43c']);
 word(r,'І',(204+wordW(a,4))/2+4,11,3,['#ffe6a0','#ffd36b','#f0a03a']);word(r,b,(204-wordW(b,4))/2,42,4,['#c9ec84','#9ddc62','#74c455','#4c9a4e','#357a4a']);
 /* паросток на літері та іскри над попелом */r('#4c9a4e',185,33,2,9);e('#74c455',181,33,4,2.4);e('#9ddc62',191,31,4,2.4);for(const[x,y]of[[40,6],[33,14],[30,2],[176,14],[186,20]])r('#ff9a4e',x,y,2,2)},true);
const hasGame=()=>S.played>5||S.day>1||S.quest>0;
function showTitle(){titled=true;paused=true;if(!$('menu').hidden){$('menu').hidden=true;$('app').classList.remove('menu')}$('app').classList.add('titled');const t=$('title');t.hidden=false;t.textContent='';const L=logo();L.setAttribute('role','img');L.setAttribute('aria-label','Попіл і паростки');t.append(L);
 const box=el('div','go'),big=el('button','big',hasGame()?'Продовжити':'Почати гру');if(hasGame())big.append(el('small','','День '+S.day+' · рівень '+S.lvl+' · '+(QUESTS[S.quest]?'завдання '+(S.quest+1)+' з '+QUESTS.length:'усі завдання виконано')));
 big.onclick=()=>startGame(false);box.append(big);
 if(hasGame()){let sure=false;const n=el('button','','Нова гра');n.onclick=()=>{if(!sure){sure=true;n.textContent='Точно почати спочатку?';n.append(el('small','','Ця гра лишиться в копіях: Меню → Збереження'));return}startGame(true)};box.append(n)}
 t.append(box)}
function startGame(anew){wakeAudio();if(anew&&!newGame()){const e=$('title').querySelector('.go');if(!e.querySelector('p'))e.append(el('p','',NO_COPY));return}const first=!hasGame();titled=false;paused=false;fade=1;$('title').hidden=true;$('app').classList.remove('titled');walked=0;questKey='';release();sfx('door');hello(first)}
const hello=first=>{if(stageOf()===3&&!S.fin.seen)return startFinale();say(saveNotice||(first?'Після великої пожежі лишився попіл. Та дім стоїть, і вогонь ще горить.':'З поверненням! День '+S.day),first?7:3)};
/* тло стартового екрана: той самий двір, герой біля вогню. Стан гри на час малювання підміняємо й повертаємо */
const ALL_SEEN='1'.repeat(1200);
function drawTitle(cw,ch){const k={p:S.p,scene:S.scene,t:S.t,fuel:S.fuel,hp:S.hp,warm:S.warm,seen:S.seen},keep=[face,foes,moving,hurt,fade,msgT];S.p={x:fire.x-32,y:fire.y-10};S.scene='world';S.t=DAY-12;S.fuel=150;S.warm=100;S.seen=ALL_SEEN;face={x:1,y:0};foes=[];moving=false;hurt=0;fade=0;
 try{draw(cw,ch)}finally{Object.assign(S,k);[face,foes,moving,hurt,fade,msgT]=keep}}
