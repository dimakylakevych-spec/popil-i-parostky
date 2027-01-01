'use strict';
/* Реєстри спільної економіки та прогресії. Нові системи додаються записами сюди. */
const SAVE_VERSION=7;
/* тут можна тягнути паркан: двір, озеро, хатина рибалки й кузня разом */
const WALL_ZONE={x0:59,y0:61,x1:101,y1:86};
const TERRITORIES={home:{x0:71,y0:63,x1:88,y1:82}};               // відкриті землі = безпечна зона
const PROFESSIONS={warrior:{n:'Воїн',tree:true},miner:{n:'Шахтар',tree:true},farmer:{n:'Фермер',tree:true},lumber:{n:'Лісоруб',tree:false},explorer:{n:'Дослідник',tree:false}};
const PROF_BY_ITEM={wood:'lumber',stone:'miner',copper:'miner',iron:'miner',crystal:'miner',potato:'farmer',carrot:'farmer',pumpkin:'farmer',berry:'farmer',fish:'explorer',scrap:'explorer',parts:'explorer',herb:'farmer',resin:'lumber',coal:'miner',hide:'warrior',wfur:'warrior',fur:'warrior'};
const BUILDINGS={house:{n:'Хата',territory:'home',levels:[
 {n:'Фундамент',d:'Сон лікує краще: 35 життя',cost:{stone:10}},
 {n:'Стіни',d:'У хаті зігріваєшся вдвічі швидше',cost:{wood:16}},
 {n:'Дах',d:'Сон лікує 45 життя, прокидаєшся теплішим',cost:{wood:12}},
 {n:'Кімната для гості',d:'У селі з’явиться Марта: носить дрова й прискорює город',cost:{wood:40,stone:24,scrap:12}}]}};
/* ---------- баланс 6.2 (пояснення: BALANCE.md) ---------- */
const MATS=['wood','stone','scrap','copper','iron','crystal','coal','resin','hide','wfur','fur','herb','parts'];
const ATTR_MAX=10,ATTRS={
 str:{n:'Сила',ic:'sword',d:'+5% шкоди, +4 до вантажу',m5:'+1 ресурс за кожен збір',m10:'удар збиває атаку звичайного ворога'},
 end:{n:'Витривалість',ic:'dash',d:'+5 сил, відновлення +3%, голод −3%',m5:'удари забирають на 15% менше сил',m10:'перекид забирає на 30% менше сил'},
 agi:{n:'Спритність',ic:'boots',d:'удари частіші на 3%',m5:'перекид відновлюється на 25% швидше',m10:'довша невразливість у перекиді'},
 vit:{n:'Живучість',ic:'heart',d:'+10 життя, лікування +3%',m5:'рани гояться втричі швидше',m10:'раз на день переживаєш смертельний удар'},
 luck:{n:'Удача',ic:'clover',d:'+3% критичного удару, +4% знайти ще 1 ресурс',m5:'насіння трапляється вдвічі частіше',m10:'у скринях та ящиках удвічі більше матеріалів'}};
/* спорядження: в кожному слоті працює лише одна річ. dmg шкода, cd пауза, st сили, reach дальність; def множник шкоди по герою; speed множник кроку; cap вантаж; warm захист від холоду, snow сніг не сповільнює */
const SLOTS={weapon:'Зброя',armor:'Броня',coat:'Куртка',head:'Шапка',boots:'Взуття',pack:'Рюкзак'};
const BARE={weapon:{n:'Ніж',ic:'knife',dmg:10,cd:.38,st:14,reach:28},armor:{n:'Сорочка',ic:'shirt',def:1},coat:{n:'Без куртки',ic:'nocoat'},head:{n:'Без шапки',ic:'nohat'},boots:{n:'Обмотки',ic:'wraps',speed:1},pack:{n:'Торбина',ic:'bag',cap:40}};
const GEAR={
 spear:{slot:'weapon',n:'Спис',ic:'spear',dmg:18,cd:.5,st:18,reach:40,arc:.8,note:'вузький удар здалеку',cost:{wood:8,stone:4}},
 blade:{slot:'weapon',n:'Залізний клинок',ic:'sword',dmg:26,cd:.42,st:17,reach:30,cost:{iron:6,copper:4,wood:6}},
 maul:{slot:'weapon',n:'Важкий молот',ic:'maul',dmg:46,cd:.85,st:32,reach:30,heavy:1,arc:-1,note:'б’є навколо, пробиває голема, збиває атаки',cost:{stone:20,iron:6,wood:10}},
 temper:{slot:'weapon',n:'Загартований клинок',ic:'temper',needs:'blade',dmg:34,cd:.42,st:17,reach:30,cost:{iron:6,coal:6,resin:4}},
 cspear:{slot:'weapon',n:'Кришталевий спис',ic:'cspear',needs:'spear',dmg:30,cd:.5,st:18,reach:44,arc:.8,note:'вузький удар здалеку',cost:{crystal:8,iron:4,parts:4}},
 vest:{slot:'armor',n:'Шкіряний жилет',ic:'vest',def:.85,warm:.1,cost:{hide:6,resin:2}},
 armor:{slot:'armor',n:'Мідна броня',ic:'copper',def:.7,regen:.9,cost:{copper:10,scrap:6}},
 steel:{slot:'armor',n:'Сталевий обладунок',ic:'steel',def:.55,regen:.8,speed:.92,warm:-.1,cost:{iron:10,coal:8,hide:4}},
 wboots:{slot:'boots',n:'Дерев’яні черевики',ic:'wboots',speed:1.06,cost:{wood:14}},
 boots:{slot:'boots',n:'Шкіряні чоботи',ic:'boots',speed:1.15,cost:{hide:4,resin:5}},
 mboots:{slot:'boots',n:'Залізні чоботи',ic:'mboots',speed:1.08,def:.9,noweb:1,note:'павутина не сповільнює',cost:{iron:6,hide:3,coal:3}},
 fboots:{slot:'boots',n:'Хутряні чоботи',ic:'fboots',speed:1.1,warm:.1,snow:1,note:'сніг не сповільнює',cost:{fur:4,hide:4}},
 coat:{slot:'coat',n:'Тепла куртка',ic:'coat',warm:.5,cost:{scrap:10}},
 bcoat:{slot:'coat',n:'Кабаняча куртка',ic:'bcoat',warm:.55,def:.92,cost:{hide:8,resin:3}},
 fcoat:{slot:'coat',n:'Хутряна куртка',ic:'fcoat',needs:'coat',warm:.65,cost:{fur:6,hide:4,resin:2}},
 hat:{slot:'head',n:'Вовча шапка',ic:'hat',warm:.1,cost:{wfur:4,hide:2}},
 pack1:{slot:'pack',n:'Полотняний рюкзак',ic:'pack1',cap:70,cost:{wood:10,scrap:4}},
 pack2:{slot:'pack',n:'Шкіряний рюкзак',ic:'pack2',needs:'pack1',cap:110,cost:{hide:8,resin:4,scrap:6}},
 pack3:{slot:'pack',n:'Каркасний рюкзак',ic:'pack3',needs:'pack2',cap:160,cost:{parts:8,iron:8,hide:8}},
 rod:{n:'Вудка',ic:'rod',note:'Можна рибалити',cost:{wood:6}},
 lamp:{n:'Кришталевий ліхтар',ic:'crystal',note:'Вночі видно далі',cost:{crystal:4,copper:3}},
 compass:{n:'Компас дослідника',ic:'parts',note:'Показує напрям до найближчої невідкритої знахідки',cost:{parts:4,copper:4}}};
/* порядок «краще → гірше»: що вдягнути зі старого збереження */
const BEST={weapon:['temper','blade','spear'],armor:['steel','armor'],coat:['coat'],head:[],boots:['boots'],pack:[]};
const TOOLS={axe:{n:'Сокира',d:'рубає швидше, більше дерева',cost:l=>({wood:8*l,stone:5*l})},pick:{n:'Кайло',d:'довбає швидше, більше каменю',cost:l=>({wood:6*l,stone:8*l})}},TOOL_MAX=3;
const SUPPLIES=[{k:'bandage',n:'Бинт',d:'+40 життя, можна в бою',cost:{herb:2,hide:1}},{k:'whet',n:'Точильний камінь',d:'+25% шкоди на 40 влучань',cost:{stone:6,coal:1}}];
const WEIGHT={resin:.5,hide:.5,wfur:.3,fur:.3,tea:.3,herb:.2,meal:.5,tonic:.3,bandage:.2,whet:.5,berry:.1,fish:.4,potato:.3,carrot:.3,pumpkin:.6}; // решта важить 1
const RESPEC={crystal:3};
/* ---------- холод 6.4 ---------- */
const COLD={base:4,night:1.6,storm:1.5,tea:.5,cap:.85,teaTime:60,fireTime:45,fireCost:{wood:4,coal:1}};
/* ---------- будівництво 6.5 ---------- */
/* етап хати: heal сон лікує, warm тепла за секунду, wake тепло після сну. 4 = кімната для гості (Марта) */
const HOUSE=[{heal:25,warm:3,wake:50},{heal:35,warm:3,wake:50},{heal:35,warm:6,wake:50},{heal:45,warm:6,wake:75},{heal:65,warm:9,wake:100}],GUEST=4;
/* where: де можна ставити; row: ставиться рядом; hp скільки укусів тримає; fix дерева на ремонт */
const BUILD={
 fence:{n:'Паркан',ic:'fence',d:'Затримує звірів. Можна обійти озеро, хатину рибалки й кузню',cost:{wood:2},max:170,where:'wall',row:1,hp:4,fix:1},
 gate:{n:'Хвіртка',ic:'gate',d:'Ти проходиш, звірі ні',cost:{wood:4,scrap:1},max:8,where:'wall',hp:5,fix:2},
 fire:{n:'Вогнище',ic:'camp',d:'Гріє й відлякує звірів, поки є дрова',cost:{wood:8,stone:6},max:3,where:'any'},
 bed:{n:'Грядка',ic:'plot',d:'Ще одне місце для врожаю',cost:{wood:4},max:12,where:'yard',row:1},
 bench:{n:'Верстак',ic:'hammer',d:'Майстерня у дворі або біля табору',cost:{wood:12,scrap:4},max:2,where:'camp'},
 chest:{n:'Скриня',ic:'chest',d:'Спільна з домашньою. Двір або табір',cost:{wood:10,iron:2},max:3,where:'camp'}};
