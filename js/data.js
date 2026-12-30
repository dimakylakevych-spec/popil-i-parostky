'use strict';
/* Реєстри спільної економіки та прогресії. Нові системи додаються записами сюди. */
const SAVE_VERSION=4;
const TERRITORIES={home:{x0:71,y0:63,x1:88,y1:82}};               // відкриті землі = безпечна зона
const PROFESSIONS={warrior:{n:'Воїн',tree:true},miner:{n:'Шахтар',tree:true},farmer:{n:'Фермер',tree:true},lumber:{n:'Лісоруб',tree:false},explorer:{n:'Дослідник',tree:false}};
const PROF_BY_ITEM={wood:'lumber',stone:'miner',copper:'miner',iron:'miner',crystal:'miner',potato:'farmer',carrot:'farmer',pumpkin:'farmer',berry:'farmer',fish:'explorer',scrap:'explorer',parts:'explorer',herb:'farmer',resin:'lumber',coal:'miner',hide:'warrior'};
const BUILDINGS={house:{n:'Хата',territory:'home',levels:[
 {n:'Полагодити хату',d:'Новий дах і тепла піч',cost:{wood:20,stone:9}},
 {n:'Кімната для гості',d:'У селі з’явиться Марта: носить дрова й прискорює город',cost:{wood:40,stone:24,scrap:12}}]}};
/* рецепт: станція, ціна, що змінює. gear = прапорець; tool = рівень інструмента */
const RECIPES=[
 {station:'bench',building:'house'},
 {station:'bench',gear:'rod',n:'Вудка',d:'Можна рибалити на ставку',cost:{wood:6}},
 {station:'bench',tool:'axe',max:3,n:'Сокира +1',d:l=>'Рівень '+(l+1)+': рубає швидше, більше дерева',cost:l=>({wood:8*l,stone:5*l})},
 {station:'bench',tool:'pick',max:3,n:'Кайло +1',d:l=>'Рівень '+(l+1)+': довбає швидше, більше каменю',cost:l=>({wood:6*l,stone:8*l})},
 {station:'bench',gear:'spear',n:'Спис',d:'Подвійна шкода й довший удар',cost:{wood:8,stone:4}},
 {station:'bench',gear:'coat',n:'Тепла куртка',d:'Мерзнеш удвічі повільніше',cost:{scrap:10}},
 {station:'bench',gear:'blade',n:'Залізний клинок',d:'+1 шкоди ворогам',cost:{iron:6,copper:4,wood:6}},
 {station:'bench',gear:'armor',replacedBy:'steel',n:'Мідна броня',d:'Отримуєш на 30% менше шкоди',cost:{copper:10,scrap:6}},
 {station:'bench',gear:'lamp',n:'Кришталевий ліхтар',d:'Вночі видно далі',cost:{crystal:4,copper:3}},
 {station:'bench',gear:'boots',n:'Шкіряні чоботи',d:'Швидший крок',cost:{hide:4,resin:5}},
 {station:'bench',gear:'temper',n:'Загартований клинок',d:'Ще +1 шкоди',cost:{resin:6,iron:4}},
 {station:'bench',gear:'steel',n:'Сталевий обладунок',d:'Отримуєш значно менше шкоди',cost:{iron:8,coal:6,hide:3}},
 {station:'bench',gear:'compass',n:'Компас дослідника',d:'Показує напрям до найближчої невідкритої знахідки',cost:{parts:4,copper:4}}];
