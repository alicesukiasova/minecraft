// js/textures.js: block textures painted in code
// ---- texture atlas (procedural pixel art)
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const O='#858585',EX=[['#a64b3a',.1,'brick'],['#7d7d7d',.12,'cobble'],['#868686',.06,'sbrick'],['#8b8683',.28],['#9fa7b8',.05],['#f3d33c',.07],['#d8d8d8',.06],['#5fe0d6',.08],['#16101f',.12],['#7a2f2f',.2],['#f2c96a',.18],['#a8d4f2',.05],['#d9c78a',.06],['#d4c28a',.06,'plank','#a89c68'],['#4a2f19',.08,'plank','#33200f'],['#6b8a5a',.15,'cobble'],['#a8603f',.06],[O,.16,'ore','#1e1e1e'],[O,.16,'ore','#d8a98a'],[O,.16,'ore','#f3d33c'],[O,.16,'ore','#5fe0d6'],[O,.16,'ore','#c01818'],[O,.16,'ore','#2b4fc0'],['#eeeeee',.07],['#e07a1f',.07],['#c04fc0',.07],['#5aa5e0',.07],['#e8cc2a',.07],['#7ecb2a',.07],['#eb8fb0',.07],['#4b4b4b',.07],['#9a9a9a',.07],['#1f8a9a',.07],['#7a2fb0',.07],['#2b3fb0',.07],['#6b4328',.07],['#4a6b22',.07],['#b02a2a',.07],['#1a1a1a',.07]];
[['#8f8f8f',.1],['#c9c9c9',.12],['#9a6a58',.12],['#3a3a3f',.08],['#ece6dc',.04],['#5aa090',.08],['#a678a6',.06],['#dcd9a0',.07],['#c8764a',.06],['#4aa58a',.06],['#8a5ad0',.1],['#2fc060',.06],['#2b4fc0',.06],['#b01818',.06],['#202020',.06],['#d6b232',.1],['#d4c84a',.15],['#6fcf55',.06],['#e8a62a',.05],['#5a1f0f',.16,'ore','#ffa020'],['#7fb0e0',.04],['#4a90e0',.04],['#4a3a30',.1],['#5a8a3a',.12],['#5a4426',.12],['#7a6a7f',.1],['#4f3d33',.1],['#e6e1cf',.05],['#6b4a2a',.08,'plank','#4a321a'],['#a0703f',.08,'plank','#7a502a'],['#b8602f',.08,'plank','#8a421a'],['#7a2f4f',.08,'plank','#561f38'],['#2f7a7a',.08,'plank','#1f5656'],['#c8b84a',.08,'plank','#9a8c2a']].forEach(e=>EX.push(e));
['#eeeeee','#e07a1f','#c04fc0','#5aa5e0','#e8cc2a','#7ecb2a','#eb8fb0','#4b4b4b','#9a9a9a','#1f8a9a','#7a2fb0','#2b3fb0','#6b4328','#4a6b22','#b02a2a','#1a1a1a'].forEach(c=>EX.push(['#'+new THREE.Color(c).multiplyScalar(.85).getHexString(),.015]));
// biome blocks (appended at the end so old saves keep their block ids)
const XB={};[['ice','#9cc8ee',.04],['candy','#f5a3c7',.06],['cleaf','#ffd1ea',.08],['ctrunk','#f7f2f2',.03,'stripe','#e0405a'],['cground','#3b2a6b',.1],['crystal','#8fe8ff',.06,'ore','#d9a6ff'],['aleaf1','#e0742a',.2],['aleaf2','#c0392b',.2],['choc','#5a3420',.1],['cbar','#6b3d22',.06,'plank','#4a2814'],['wchoc','#f0e0c8',.04],['cloud','#ffffff',.02],['cheese','#f5c842',.08,'ore','#d9a520'],['nground','#1a1030',.15,'ore','#6a40ff'],['nleaf1','#30f0e0',.12],['nleaf2','#ff40d0',.12],['ntrunk','#3a2a5a',.08],['cactus','#3f8f3a',.08,'plank','#2f6f2a'],['chest','#9a6a3a',.06,'chestS'],['chestT','#9a6a3a',.06,'chestT'],['bench','#a9834d',.06,'benchS'],['benchT','#b8925a',.05,'benchT'],['bed','#b02a2a',.05,'bedS'],['bedT','#b02a2a',.05,'bedT'],['wheatY','#5aa03a',.1,'cropY'],['wheat','#d8b850',.1,'cropR']].forEach(([k,...e])=>{EX.push(e);XB[k]=10+EX.length-1});
const BEDV=[['snow','#2f5fc0','#5a3a22','#ffffff','flake'],['desert','#d8702a','#d4c28a','#f7e6b0','zig'],['candy','#ff6fb0','#f7f2f2','#ffffff','stripe'],['choco','#f0e0c8','#4a2814','#6b3d22','dots'],['neon','#6a20d0','#1a1030','#30f0e0','grid'],['cheese','#f5c842','#a9834d','#c8901a','holes'],['crystal','#5fd0f0','#a678a6','#ffffff','spark'],['jungle','#3a8a3a','#6a4c2a','#8edb5a','leaf'],['rainbow','#e04040','#f2f2f2',null,'rainbow']],BEDI={},BEDOF={},BEDS=new Set([XB.bed]);
BEDV.forEach(([b,bl,fr,ac,pat])=>{for(const s of['S','T']){EX.push([bl,.05,'bed'+s]);const id=10+EX.length-1;BEDI[id]={fr,ac,pat};if(s==='S'){BEDOF[b]=id;BEDS.add(id)}else BEDOF[b+'T']=id}});
// computer biome blocks and more biome beds (appended: old ids stay)
[['pcb','#1f6a3a',.06,'pcb'],['trace','#d09a38',.05,'trace'],['chip','#1c1c22',.05,'chip'],['chipT','#1c1c22',.05,'chipT'],['cap','#2a3a8a',.05,'cap'],['capT','#c8ccd4',.04,'capT'],['heat','#b8bcc4',.05,'heat'],['fan','#2a2c30',.05,'fan'],['ram','#1f6a3a',.05,'ram'],['case','#3a3d44',.06,'case'],['led','#40ff80',.03,'led'],['screen','#2a6ad8',.04,'screen']].forEach(([k,...e])=>{EX.push(e);XB[k]=10+EX.length-1});
{const B2=[['forest','#3a7a3a','#4a2f19','#8edb5a','leaf'],['autumn','#e07a1f','#6b4a2a','#c0392b','leaf'],['cloud','#a8d4f2','#f2f2f2','#ffffff','dots'],['computer','#202430','#3a3d44','#40ff80','grid'],['meadow','#f0d040','#a0703f','#ffffff','dots']];
 B2.forEach(([b,bl,fr,ac,pat])=>{for(const s of['S','T']){EX.push([bl,.05,'bed'+s]);const id=10+EX.length-1;BEDI[id]={fr,ac,pat};if(s==='S'){BEDOF[b]=id;BEDS.add(id)}else BEDOF[b+'T']=id}});BEDV.push(...B2)}
// mushroom, ice cream, sakura, lava and fruit biome blocks (appended: old ids stay; block ids must stay below 200)
[['myc','#6e5a78',.1,'ore','#a890b8'],['mstem','#ece4d4',.04],['mcapR','#c8302a',.06,'ore','#f4f0e8'],['mcapB','#a0704a',.06,'ore','#d8b890'],
 ['icv','#f6ecd0',.04],['icp','#f5a8b8',.04],['icm','#a8e8c8',.04,'ore','#4a2a14'],['cone','#d8a050',.06,'waffle','#a8702a'],
 ['sleaf','#f4a8c8',.12],['strunk','#5a3a3a',.08],['petal','#5d9b3a',.1,'ore','#f8b8d0'],
 ['basalt','#2a2426',.1,'lcrack','#ff7020'],['lava','#ff6a10',.1,'lava','#ffd040'],['fleaf','#ff6a1a',.15],['fleaf2','#ffc030',.15],['ftrunk','#2a2020',.08],
 ['fruitlf','#3a8a2a',.15,'fruitleaf','#e02828'],['orangeB','#f0902a',.05,'ore','#e07a1a'],['melon','#3a9a3a',.06,'stripe','#245a24']].forEach(([k,...e])=>{EX.push(e);XB[k]=10+EX.length-1});
// doors: 'door' is closed (solid), 'dooro' is open (a thin panel you walk past). A door is 2 blocks tall.
// One block id for all doors; the picture depends on the biome the door stands in (extra atlas tiles after the blocks).
[['door','#a9834d',.05],['dooro','#a9834d',.05]].forEach(([k,...e])=>{EX.push(e);XB[k]=10+EX.length-1});
// torch: a thin stick with a flame that really lights up the dark (appended: old ids stay)
[['torch','#8a5a30',.05,'torch'],['fbush','#4a9a3a',.15,'fruitleaf','#f070b8']].forEach(([k,...e])=>{EX.push(e);XB[k]=10+EX.length-1});
// biome crops: every biome grows its own wheat (the same block, with that biome's picture) and makes its own food.
// [biome, adjective, stalk, ear, dough, frosting]. Ids: grain 400+k, bread 420+k, cake slice 440+k, cookie 460+k (meadow: wheat block and bread 302)
const CROPS=[['meadow','Луговой','#c8a040','#e0c060','#c8843a','#f0c880'],['forest','Лесной','#5a8a3a','#8ab048','#8a6a3a','#6abf4a'],['autumn','Осенний','#b8602f','#e07a1f','#c06a2a','#c0392b'],
 ['jungle','Тропический','#3a8a3a','#f0d040','#d8a040','#3aa040'],['desert','Пустынный','#c8a868','#e8d090','#d4b070','#d8702a'],['snow','Снежный','#b8d0e8','#ffffff','#e8f0f8','#60c0ff'],
 ['candy','Конфетный','#f7f2f2','#ff6fb0','#ffb0d0','#ff6fb0'],['choco','Шоколадный','#4a2814','#8a5030','#6b3d22','#f0e0c8'],['cheese','Сырный','#d9a520','#f5c842','#f5c842','#c8901a'],
 ['crystal','Кристальный','#a678a6','#8fe8ff','#c8f0ff','#d9a6ff'],['neon','Неоновый','#3a2a5a','#30f0e0','#ff40d0','#30f0e0'],['rainbow','Радужный','#f2f2f2','#f0d040','#ffffff','#ff80c0'],
 ['cloud','Облачный','#c8d8f0','#ffffff','#f8f8ff','#a8d4f2'],['computer','Компьютерный','#3a3d44','#40ff80','#2a6ad8','#40ff80'],['mushroom','Грибной','#ece4d4','#c8302a','#a0704a','#f4f0e8'],
 ['icecream','Пломбирный','#d8a050','#f5a8b8','#f6ecd0','#a8e8c8'],['sakura','Сакуровый','#5a3a3a','#f4a8c8','#ffd1ea','#f4a8c8'],['lava','Лавовый','#2a2426','#ff7020','#5a2020','#ffd040'],
 ['fruit','Фруктовый','#3a8a2a','#e02828','#f0902a','#e02828']],CROPI={},BALE=[64],CAKE=[];
CROPS.forEach((c,k)=>{CROPI[c[0]]=k;if(k){EX.push([c[3],.1,c[0]==='rainbow'?'rbale':'bale',c[2]]);BALE.push(10+EX.length-1)}EX.push([c[4],.05,c[0]==='rainbow'?'rcake':'cake',c[5]]);CAKE.push(10+EX.length-1)});
// lots of new building blocks: [name, colour, detail, pattern, second colour]
const NEWB=[['Розовые доски','#e890b0',.08,'plank','#b86080'],['Мятные доски','#8ad8b8',.08,'plank','#5aa888'],['Лавандовые доски','#b8a0e0',.08,'plank','#8a70b8'],['Небесные доски','#90c8f0',.08,'plank','#6098c0'],['Золотые доски','#f0c840',.08,'plank','#c09820'],
 ['Розовый кирпич','#e07090',.1,'brick'],['Синий кирпич','#4a70c0',.1,'brick'],['Жёлтый кирпич','#e0b030',.1,'brick'],['Белый кирпич','#e8e4dc',.1,'brick'],['Чёрный кирпич','#3a3438',.1,'brick'],['Мятный кирпич','#60c0a0',.1,'brick'],['Фиолетовый кирпич','#9050c0',.1,'brick'],
 ['Песчаные плиты','#dccb8a',.06,'sbrick'],['Мраморные плиты','#ecebe4',.05,'sbrick'],['Тёмные плиты','#4a4a50',.06,'sbrick'],['Фиолетовые плиты','#8a6aa0',.06,'sbrick'],
 ['Гранит','#a8604a',.12,'cobble'],['Синий булыжник','#5a6a8a',.12,'cobble'],['Мрамор','#f0eee8',.03],
 ['Светокамень','#f8d860',.1,'ore','#fff8c0'],['Розовый светильник','#ff70c0',.03,'led'],['Голубой светильник','#60c8ff',.03,'led'],
 ['Вафля','#e0b060',.06,'waffle','#a87028'],['Зефир','#fff0f4',.03,'ore','#ffc0d8'],['Мармелад','#e03050',.05,'gem'],['Карамель','#ffffff',.03,'stripe','#e02828'],['Медовые соты','#f0a820',.08,'cheese','#b06808'],['Звёздный блок','#1a1440',.08,'ore','#fff4a0']];
const NB0=10+EX.length;NEWB.forEach(([n,...e])=>EX.push(e));const GLOWB=new Set([NB0+19,NB0+20,NB0+21]);
// v1.14: even more blocks. Ids go past 255, so chunks keep blocks in Uint16Array (ids 300-1999 are items and eggs; new blocks go from 2000, see bid in world.js)
const NEWB2=[['Белые доски','#ece4d4',.08,'plank','#b8ac98'],['Чёрные доски','#3a3030',.08,'plank','#201818'],['Красные доски','#c04040',.08,'plank','#882828'],['Зелёные доски','#5aa04a',.08,'plank','#3a7030'],['Оранжевые доски','#e88a3a',.08,'plank','#b0601e'],
 ['Оранжевый кирпич','#e07a30',.1,'brick'],['Голубой кирпич','#70b8e8',.1,'brick'],['Зелёный кирпич','#4a9a4a',.1,'brick'],['Серый кирпич','#8a8a90',.1,'brick'],['Коричневый кирпич','#7a5030',.1,'brick'],
 ['Белая плитка','#f4f4f0',.04,'tile','#b0b0b0'],['Голубая плитка','#80c0f0',.04,'tile','#4a80b0'],['Розовая плитка','#f0a0c0',.04,'tile','#b06080'],['Зелёная плитка','#80d080',.04,'tile','#4a904a'],['Жёлтая плитка','#f0d860',.04,'tile','#b09a30'],
 ['Шахматный пол','#f0f0f0',.04,'check','#202020'],['Розово-белые клетки','#ffffff',.04,'check','#f080b0'],['Красно-белые клетки','#ffffff',.04,'check','#d03030'],['Сине-жёлтые клетки','#3050c0',.04,'check','#f0d040'],['Зелёные клетки','#2a8a3a',.04,'check','#8ad84a'],
 ['Королевский узор','#8030a0',.05,'dia','#f0c040'],['Морской узор','#2060a0',.05,'dia','#60d0e0'],['Солнечный узор','#f0a020',.05,'dia','#fff0a0'],
 ['Изумрудный блок','#30c070',.05,'gem'],['Рубиновый блок','#d02040',.05,'gem'],['Сапфировый блок','#3050e0',.05,'gem'],['Аметистовый блок','#a060e0',.05,'gem'],
 ['Зелёный светильник','#50ff80',.03,'led'],['Фиолетовый светильник','#c060ff',.03,'led'],['Оранжевый светильник','#ffa030',.03,'led'],['Лунный камень','#c8d8f0',.08,'ore','#ffffff'],
 ['Пончик','#f080b0',.05,'ore','#ffffff'],['Мятная конфета','#ffffff',.03,'stripe','#30c080'],['Лимонный блок','#f8e040',.06,'cheese','#fff8a0'],['Клубничный блок','#e03048',.06,'ore','#f8e060'],
 ['Облачный кирпич','#f4f8ff',.05,'brick'],['Неоновая плитка','#1a1030',.05,'tile','#ff40d0'],['Кристальный кирпич','#9ff0ff',.06,'brick'],['Ледяной кирпич','#b8dcf4',.05,'brick'],['Золотая плитка','#f0c840',.05,'tile','#b08a20'],
 ['Радужная плитка','#ffffff',.04,'rtile']];
const NB1=10+EX.length;NEWB2.forEach(([n,...e])=>EX.push(e));[27,28,29,30].forEach(i=>GLOWB.add(NB1+i));
// v1.17: six more blocks. These use the last free ids below 300 (the highest becomes 299)
const NEWB3=[['Синие доски','#3a5ab8',.08,'plank','#24408a'],['Фиолетово-белые клетки','#ffffff',.04,'check','#9050c0'],['Изумрудный узор','#1a6a3a',.05,'dia','#60e090'],
 ['Топазовый блок','#f0a020',.05,'gem'],['Красный светильник','#ff4040',.03,'led'],['Шоколадная плитка','#6b3d22',.04,'tile','#3a2010']];
const NB2=10+EX.length;NEWB3.forEach(([n,...e])=>EX.push(e));GLOWB.add(NB2+4);
// v1.23: lots more blocks, in the new id range from 2000 (see bid in world.js). Every colour in every style, plus real-life stones and materials.
// [name, colour, detail, pattern, second colour, recipe [base block, colour wool], glow]
const NEWB4=[];{
 const CL=[['Белый','Белая','Белые','#ecebe4','#b8b4a8',33],['Светло-серый','Светло-серая','Светло-серые','#b8b8b8','#8a8a8a',41],['Серый','Серая','Серые','#808088','#5a5a60',40],
  ['Чёрный','Чёрная','Чёрные','#2a2a2e','#141416',48],['Красный','Красная','Красные','#c03030','#882020',47],['Оранжевый','Оранжевая','Оранжевые','#e8802a','#b05a18',34],
  ['Жёлтый','Жёлтая','Жёлтые','#f0d040','#b89a20',37],['Лаймовый','Лаймовая','Лаймовые','#90d838','#609a20',38],['Зелёный','Зелёная','Зелёные','#3a9a3a','#226a22',46],
  ['Бирюзовый','Бирюзовая','Бирюзовые','#30b0a8','#1a7a74',42],['Голубой','Голубая','Голубые','#70b8f0','#4a88c0',36],['Синий','Синяя','Синие','#3050c0','#1e3488',44],
  ['Фиолетовый','Фиолетовая','Фиолетовые','#8040b8','#5a2a88',43],['Сиреневый','Сиреневая','Сиреневые','#c0a0e8','#9070c0',35],['Розовый','Розовая','Розовые','#f090b8','#c06088',39],
  ['Коричневый','Коричневая','Коричневые','#7a5030','#4e321c',45]];
 // [noun, form (0 m, 1 f, 2 plural), pattern, detail, second colour: 'd' dark, 'w' white, base block for the recipe, glows]
 const ST=[['доски',2,'plank',.08,'d',4],['кирпич',0,'brick',.1,'',10],['плитка',1,'tile',.04,'d',3],['плиты',2,'sbrick',.06,'',12],['булыжник',0,'cobble',.12,'',11],
  ['штукатурка',1,'',.03,'',5],['узор',0,'dia',.05,'w',13],['самоцвет',0,'gem',.05,'',16],['клетки',2,'check',.04,'w',8],['полоски',2,'stripe',.03,'w',2],['светильник',0,'led',.03,'',20,1]];
 const had=new Set([...NEWB,...NEWB2,...NEWB3].map(b=>b[0]));
 ST.forEach(([nn,f,pat,dt,s2,base,gl])=>CL.forEach(c=>{const nm=c[f]+' '+nn;if(had.has(nm)||(pat==='check'||pat==='stripe')&&c[5]===33)return;had.add(nm);
  NEWB4.push([nm,pat==='check'||pat==='stripe'?'#f4f4f0':c[3],dt,pat,s2==='d'?c[4]:s2==='w'?(pat==='dia'?'#f4f0e0':c[3]):undefined,[base,c[5]],gl])}));
 // checks and stripes are white with the colour on top; the pattern takes its second colour from the list above
 [['Гладкий песчаник','#d8c890',.06,'sbrick',,[5,12]],['Красный песчаник','#c8703a',.06,'sbrick',,[5,47]],['Известняк','#d8d4c0',.08,,,[3,33]],['Сланец','#4a5058',.1,,,[3,48]],
  ['Пемза','#a89a80',.12,,,[3,5]],['Серый гранит','#9a9a98',.12,'ore','#6a6a68',[3,41]],['Пятнистый гранит','#c8908a',.12,'ore','#8a5a54',[3,39]],['Мшистый камень','#7a7a78',.14,'ore','#4a8a32',[3,6]],
  ['Мшистый кирпич','#7a7a78',.1,'brick',,[10,6]],['Глина','#a0a8b8',.05,,,[2,9]],['Терракота','#b86a48',.05,,,[2,10]],['Тёмная терракота','#6a3a2a',.05,,,[2,45]],
  ['Перегной','#3a2a1a',.2,,,[2,6]],['Лесной мох','#4a8a32',.2,,,[6,6]],['Солома','#d8c060',.15,'stripe','#b09a40',[301,301]],['Бамбуковые доски','#c8b860',.08,'plank','#9a8a40',[4,38]],
  ['Берёзовые доски','#e0d8b8',.08,'plank','#b0a888',[4,8]],['Сосновые доски','#6a4a2a',.08,'plank','#4a321a',[4,6]],['Черепица','#a8402a',.08,'sbrick',,[10,47]],
  ['Асфальт','#2e2e32',.1,,,[13,48]],['Тротуарная плитка','#a0a0a0',.05,'tile','#707070',[3,13]],['Медные плиты','#c87a4a',.05,'sbrick',,[14,34]],['Позеленевшая медь','#5aa890',.08,'ore','#3a8a70',[14,42]],
  ['Железные плиты','#c8ccd0',.04,'sbrick',,[14,14]],['Ржавое железо','#9a5a3a',.12,'ore','#c87a3a',[14,9]],['Морская галька','#3a8a8a',.1,'ore','#80e0d0',[3,9]],
  ['Пробка','#b08858',.15,'ore','#8a6438',[7,5]],['Соль','#f4f2ee',.04,'ore','#d8d4cc',[5,8]],['Янтарь','#e89020',.05,'gem',,[15,34]],['Малахит','#2a8a5a',.08,'stripe','#1a5a3a',[17,46]],
  ['Лазурит','#2a4ab0',.08,'ore','#e8c040',[17,44]],['Нефрит','#5ab088',.05,'gem',,[17,38]],['Обсидиановый кирпич','#1a1424',.08,'brick',,[18,10]],['Базальтовые плиты','#3a3a40',.08,'sbrick',,[XB.basalt,12]],
  ['Галька','#9a9488',.14,'cobble',,[13,5]],['Ракушечник','#e0d0b0',.1,'ore','#fff4e0',[5,33]],['Кварцевые плиты','#ece8e0',.04,'sbrick',,[16,12]],
  ['Зелёный мрамор','#3a7a5a',.06,'stripe','#c8e8d8',[3,46]],['Чёрный мрамор','#202024',.06,'stripe','#e0e0e0',[3,48]]].forEach(b=>{if(!had.has(b[0])){had.add(b[0]);NEWB4.push(b)}});
 // 1.25: real house materials (from Alice's photo of Manglisi): metal roofs and siding in every colour, cinder blocks, windows with frames
 CL.forEach(c=>NEWB4.push([c[1]+' металлочерепица',c[3],.03,'roofm',c[4],[12,c[5]]]));
 CL.forEach(c=>NEWB4.push([c[0]+' сайдинг',c[3],.02,'siding',c[4],[4,c[5]]]));
 [['Шлакоблок','#9a9890',.08,'brick','#7a7872',[11,40]],['Тёмный шлакоблок','#6e6c68',.08,'brick','#55534f',[11,48]],['Бетонная стена','#a4a49e',.05,'sbrick',,[3,41]],
  ['Окно с белой рамой','#b8dcf4',.02,'win','#f4f4f0',[21,33]],['Окно с коричневой рамой','#b8dcf4',.02,'win','#5a3a22',[21,45]],['Окно с чёрной рамой','#b8dcf4',.02,'win','#26262a',[21,48]],
  ['Стеклянная стена','#b8dcf4',.02,'win','#9aa0a8',[21,40]]].forEach(b=>NEWB4.push(b))}
NEWB4.push(['Сетка-рабица','#3a3e44',.02,'mesh','#a8b0b8',[21,48]]);// see-through wire fence
const NB3=bid(EX.length);NEWB4.forEach(([n,c,dt,pat,c2])=>EX.push(pat?[c,dt,pat,c2]:[c,dt]));NEWB4.forEach((b,i)=>{if(b[6])GLOWB.add(NB3+i)});const MESH=NB3+NEWB4.findIndex(b=>b[3]==='mesh');NEWB4.forEach((b,i)=>{if(b[3]==='mesh'||b[3]==='win')SEE[NB3+i]=1});
// door style per biome: frame, panel, pattern colour, pattern, window glass
const DSTY={meadow:['#6a4a2a','#a9834d',null,'','#a8d4f2'],forest:['#33200f','#4a2f19','#8edb5a','leaf','#a8d4f2'],autumn:['#6b4a2a','#b8602f','#c0392b','leaf','#f0c060'],
 jungle:['#4a321a','#c8b84a','#3a8a3a','leaf','#a8e0a0'],desert:['#a89c68','#d4c28a','#d8702a','zig','#f7e6b0'],snow:['#5a3a22','#6b4a2a','#ffffff','flake','#9cc8ee'],
 candy:['#f7f2f2','#ff6fb0','#ffffff','stripe','#ffd1ea'],choco:['#4a2814','#6b3d22','#f0e0c8','grid','#f0e0c8'],cheese:['#c8901a','#f5c842','#c8901a','holes','#fff0b0'],
 crystal:['#a678a6','#5fd0f0','#ffffff','spark','#d9a6ff'],neon:['#1a1030','#3a2a5a','#30f0e0','grid','#ff40d0'],rainbow:['#f2f2f2','#e04040',null,'rainbow','#ffffff'],
 cloud:['#a8d4f2','#ffffff','#c8d8f0','dots','#f8d040'],computer:['#3a3d44','#202430','#40ff80','grid','#2a6ad8'],mushroom:['#ece4d4','#c8302a','#f4f0e8','dots','#d8c8e8'],
 icecream:['#d8a050','#f5a8b8','#ffffff','dots','#a8e8c8'],sakura:['#5a3a3a','#7a2f4f','#f4a8c8','dots','#ffd1ea'],lava:['#2a2426','#3a3034','#ff7020','zig','#ffc030'],
 fruit:['#7a502a','#c8b84a','#e02828','dots','#a8d4f2'],manglisi:['#3e4248','#7a7e84',null,'','#a8d4f2']},DKEYS=Object.keys(DSTY);
const isDoor=t=>t===XB.door||t===XB.dooro;
SEE[21]=1;BEDS.forEach(t=>SEE[t]=3);SEE[XB.wheatY]=SEE[XB.wheat]=2;SEE[XB.bed]=3;NOSOL[XB.wheatY]=NOSOL[XB.wheat]=1;NOSOL[XB.dooro]=1;SEE[XB.dooro]=1;NOSOL[XB.torch]=1;NOSOL[XB.lava]=1;SEE[XB.torch]=1;CAKE.forEach(t=>SEE[t]=3);// a cake is a low block, like a bed
const HIDE=new Set([XB.dooro,XB.chipT,XB.capT,XB.chestT,XB.benchT,XB.bedT,XB.wheatY,...BEDV.map(b=>BEDOF[b[0]+'T'])]);// picture-only tiles and young wheat: not in the blocks menu
const NT0=11,NT=NT0+EX.length,TS=32,COLS=16,ROWS=Math.ceil((NT+DKEYS.length*2+CROPS.length*3)/COLS),at=document.createElement('canvas');at.width=COLS*TS;at.height=ROWS*TS;const g=at.getContext('2d');
const TD=[['#5d9b3a',.14],['#7a5a38',.12],['#7a5434',.14],['#858585',.16],['#a9834d',.08],['#dfcf8f',.07],['#2f7a2a',.25],['#6a4c2a',.12],['#9a7a45',.1],['#2f6fd0',.06],['#f2f6fa',.05]];
EX.forEach(e=>TD.push([e[0],e[1]]));
// ---- detailed 32x32 textures, painted pixel by pixel (atlas is a grid of COLS columns)
const ID=g.createImageData(at.width,at.height),DD=ID.data;let tsd=1;
const th2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7+tsd*74.7)*43758.5453;return s-Math.floor(s)};
// periodic value noise: f cells across a tile, wraps so tiles join without seams
const pn=(x,y,f)=>{const X=x/TS*f,Y=y/TS*f,xi=Math.floor(X),yi=Math.floor(Y),fx=X-xi,fy=Y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=a=>((a%f)+f)%f+f*31;
 return th2(m(xi),m(yi))*(1-u)*(1-v)+th2(m(xi+1),m(yi))*u*(1-v)+th2(m(xi),m(yi+1))*(1-u)*v+th2(m(xi+1),m(yi+1))*u*v};
const fb=(x,y,f)=>pn(x,y,f)*.5+pn(x,y,f*2)*.3+pn(x,y,f*4)*.2;
// periodic voronoi: distance to nearest and 2nd nearest of n random points, plus id of nearest
function vor(x,y,n){let d1=1e9,d2=1e9,id=0;for(let i=0;i<n;i++){let dx=Math.abs(x-th2(i,91)*TS),dy=Math.abs(y-th2(i,57)*TS);dx=Math.min(dx,TS-dx);dy=Math.min(dy,TS-dy);const d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d;id=i}else if(d<d2)d2=d}return[d1,d2,id]}
const C3=c=>{const q=new THREE.Color(c);return[q.r*255,q.g*255,q.b*255]},mixc=(a,b,s)=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s];
const RBC=['#e04040','#f08a2a','#f0d040','#5ac04a','#40a0f0','#4050d0','#9040c0'];
function bpat(B,x,y,c,k){const a=B.ac?C3(B.ac):c;switch(B.pat){
 case'flake':{const fx=(x+4)%8,fy=(y+2)%8;if(fx===4&&fy>=2&&fy<=6||fy===4&&fx>=2&&fx<=6||Math.abs(fx-4)===1&&Math.abs(fy-4)===1)return[a,1];break}
 case'zig':if((y+Math.abs(x%8-4))%8<2)return[a,k];break;
 case'stripe':if((x+y)%10<4)return[a,k*1.05];break;
 case'dots':if(vor(x,y,10)[0]<2.3)return[a,k];break;
 case'grid':if(x%8===0||y%8===0)return[a,1.25];break;
 case'holes':{const[d1,,id]=vor(x,y,5);if(d1<1.5+th2(id,3)*2)return[a,.85];break}
 case'spark':if(th2(x,y+33)>.92)return[a,1.2];break;
 case'leaf':return[pn(x,y,8)>.6?a:c,k*(.85+.3*pn(x,y,6))];
 case'rainbow':return[C3(RBC[Math.min(6,Math.floor(x/TS*7))]),k]}
 return[c,k]}
function tpx(t,x,y,c,k){const i=((Math.floor(t/COLS)*TS+y)*at.width+(t%COLS)*TS+x)*4;for(let j=0;j<3;j++)DD[i+j]=Math.max(0,Math.min(255,c[j]*k));DD[i+3]=255}
const bevel=(x,y,w,h)=>x===0||y===0?1.18:x===w-1||y===h-1?.72:1;
function kindOf(t){if(t<NT0)return['gtop','gside','dirt','stone','plank','sand','leaves','bark','ltop','water','snow'][t];
 const i=t-NT0,e=EX[i],id=bid(i);
 if(id===XB.ice||id===21)return'ice';if(id===XB.cloud)return'cloud';if(id===XB.ntrunk||id===XB.strunk||id===XB.ftrunk)return'bark';if(id===XB.cheese)return'cheese';
 if([XB.cleaf,XB.aleaf1,XB.aleaf2,XB.nleaf1,XB.nleaf2,XB.sleaf,XB.fleaf,XB.fleaf2].includes(id))return'leaves';if(id===XB.cactus)return'cactus';
 if(e[2])return e[2];if(id===13)return'gravel';if(id===18)return'obsid';if([14,15,17,60,61,62,63].includes(id))return'gem';
 if(id>=33&&id<=48)return'wool';if(id>=83&&id<=98)return'concrete';return'rock'}
function paint(t){tsd=t*7+3;const kd=kindOf(t),e=t>=NT0?EX[t-NT0]:null,base=C3(TD[t][0]),v=TD[t][1],alt=e&&e[3]?C3(e[3]):null;
 const stone=C3('#858585'),dirt=C3('#7a5434'),grass=C3('#5d9b3a'),grass2=C3('#86b23e');
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const r=th2(x,y),n=fb(x,y,4);let c=base,k=1,al=255;
  switch(kd){
  case'gtop':{c=mixc(grass,grass2,pn(x,y,2)*.7);k=.8+.28*n+(r-.5)*.22;const b1=th2(x,(y>>1)+40),b2=th2(x,((y+1)>>1)+70);if(b1>.78)k*=(y&1)?1.08:1.24;else if(b2>.8)k*=.76;if(th2(x,y+99)>.985){c=C3(th2(x,y+3)>.5?'#f0e060':'#ffffff');k=1}break}// grass blades and a rare tiny flower
  case'gside':{const d=3+Math.floor(pn(x,0,8)*5)+(th2(x,7)>.8?3:0)+(th2(x,8)>.86?2:0);if(y<d){c=mixc(grass,grass2,pn(x,y,2)*.6);k=.82+.26*r-y*.012;if(y===d-1)k*=.68;if(th2(x,(y>>1)+40)>.8)k*=1.15}else if(y===d||y===d+1&&th2(x,9)>.5){c=dirt;k=.5+.1*r}
   else{c=dirt;k=.75+.35*n+(r-.5)*.22;if(th2(x>>1,(y>>1)+50)>.9)c=th2(x>>1,y>>1)>.5?C3('#9a7a55'):C3('#4e3420')}break}
  case'dirt':{c=dirt;k=.75+.35*n+(r-.5)*.22;if(th2(x>>1,(y>>1)+50)>.9)c=th2(x>>1,y>>1)>.5?C3('#9a7a55'):C3('#4e3420');const[d1,,id]=vor(x,y,5);if(d1<1.6&&th2(id,4)>.4){c=C3('#8a8278');k=d1<.8?1.15:.85}break}// with pebbles
  case'stone':k=.78+.38*n+(r-.5)*.14;if(Math.abs(pn(x,y,3)-.5)<.025||Math.abs(pn(x+9,y+3,5)-.5)<.018)k*=.62;if(th2(x,y+3)>.97)k*=1.15;break;
  case'sand':k=.9+.12*n+(r-.5)*.2+.05*Math.sin((y+pn(x,y,2)*8)*.9);break;
  case'snow':k=.93+.07*n+(th2(x,y+5)>.97?.08:0);if(n<.42)c=mixc(base,C3('#cfe0f5'),.5);break;
  case'water':k=.82+.2*fb(x,y,3);if(Math.sin((x*.45+y)*.8+pn(x,y,3)*6)>.93)k=1.3;break;
  case'leaves':{const l=pn(x,y,8)*.7+pn(x,y,16)*.3;if(l<.36)k=.42+.2*r;else k=.78+.55*(l-.36)+(r-.5)*.15;if(th2(x,y+11)>.94)k*=1.25;break}
  case'bark':{const s=Math.abs(Math.sin(x*.9+pn(x,y,4)*5));k=.62+.5*s+(r-.5)*.12;if(s<.18)k*=.65;if(t===7)c=C3('#6a4c2a');break}
  case'ltop':{const d=Math.hypot(x-15.5,y-15.5);if(d>13.5){c=C3('#6a4c2a');k=.75+.3*r}else{c=C3('#b08a55');k=.82+.14*Math.sin(d*1.7+pn(x,y,4)*3)+(r-.5)*.08;if(d<1.5)k*=.8}break}
  case'plank':{const bd=y>>3,wy=y&7,seam=(bd*13+5)%TS;c=t===4?C3('#a9834d'):base;const ln=t===4?C3('#7c5a30'):alt;
   k=.86+.1*Math.sin((y*2.2+pn(x,y,4)*7))+.07*(th2(bd,1)-.5)+(r-.5)*.06;
   if(wy===7){c=ln;k=.8}else if(wy===0)k*=1.1;
   if(x===seam&&wy!==7){c=ln;k=.85}if((x===(seam+2)%TS||x===(seam+TS-2)%TS)&&(wy===2||wy===5)){c=[60,50,45];k=1}break}
  case'brick':{const row=y>>3,wy=y&7,off=row%2?8:0,bx=(x+off)&15,id=((x+off)>>4)+row*3;
   if(wy===7||bx===15){c=C3('#c9c0b5');k=.7+.2*r}else{k=(.88+.24*th2(id,4))*(wy===0||bx===0?1.15:wy===6||bx===14?.78:1)+(r-.5)*.12+.08*(n-.5)}break}
  case'sbrick':{const row=y>>4,wy=y&15,off=row%2?16:0,bx=(x+off)&31;
   if(wy===15||bx===31){c=C3('#5d5d5d');k=.85}else{k=(.85+.3*n+(r-.5)*.1)*(wy===0||bx===0?1.18:wy===14||bx===30?.75:1);if(Math.abs(pn(x,y,3)-.5)<.02)k*=.7}break}
  case'cobble':case'gravel':{const[d1,d2,id]=vor(x,y,kd==='gravel'?34:11);const edge=d2-d1;
   if(edge<(kd==='gravel'?1.2:1.8)){k=.42;c=kd==='gravel'?C3('#5a5654'):c}else{k=(.8+.35*th2(id,9))*(1.12-.5*d1/(d2+1))+(r-.5)*.1}break}
  case'ore':{const s=t>=NT0&&e[0]===O?stone:base;c=s;k=.8+.35*n+(r-.5)*.12;const o=pn(x,y,6)*.75+pn(x,y,12)*.25;
   if(o>.66){c=alt;k=.9+.5*(o-.66)/.34+(th2(x,y+7)>.8?.2:0)}else if(o>.6)k*=.6;break}
  case'cheese':{k=.92+.12*n+(r-.5)*.08;const[d1,,id]=vor(x,y,6),rad=2+th2(id,3)*3;if(d1<rad){c=alt;k=d1<rad-1?.75:.6}break}
  case'stripe':{const s=((x+y)%12+12)%12;if(s<5)c=alt;k=.92+.08*Math.sin(x*.3)+(x<3?.12:0)+(r-.5)*.05;break}
  case'waffle':{const a=((x+y)%8+8)%8,b2=((x-y)%8+8)%8;k=.92+.1*n+(r-.5)*.06;if(a===0||b2===0){c=alt;k=.95}break}// ice cream cone
  case'lcrack':{k=.8+.3*n+(r-.5)*.1;if(Math.abs(pn(x,y,3)-.5)<.035||Math.abs(pn(x+9,y+3,5)-.5)<.025){c=alt;k=1.1+.2*r}break}// dark rock with glowing cracks
  case'torch':{al=0;if(x>=14&&x<=17&&y>=12){al=255;if(y<=15){const f=Math.abs(x-15.5)<1&&y>=13;c=C3(f?'#fff4a0':y===12?'#ff8a20':'#ffc030');k=1.2}else if(y<=17){c=C3('#3a2a1a');k=1}else{k=.85+.15*(x===14?1:x===17?-1:0)+(r-.5)*.1}}break}// stick 4 px wide, flame on top
  case'bale':case'rbale':{if(kd==='rbale')c=C3(RBC[Math.floor(x/TS*7)]);k=.82+.2*Math.sin(x*1.9+pn(x,y,3)*4)+(r-.5)*.12;if(y===7||y===8||y===23||y===24){c=kd==='rbale'?C3('#ffffff'):alt;k=y&1?.8:.95}break}// straw bundle with two ropes
  case'cake':case'rcake':{const drip=y<8||(y<12&&th2(x>>1,4)>.55);if(drip){c=kd==='rcake'?C3('#ffffff'):alt;k=1.02+.06*n}else if(y===18||y===19){c=C3('#fff4e8');k=1}
   else{if(kd==='rcake')c=C3(RBC[Math.min(6,Math.floor((y-8)/24*7))]);k=.9+.1*n+(r-.5)*.06;if(y>29)k*=.8}break}// frosting on top, dough with a cream layer
  case'check':{if(((x>>3)+(y>>3))&1)c=alt;k=.94+.08*n+(r-.5)*.05;if((x&7)===0||(y&7)===0)k*=1.06;if((x&7)===7||(y&7)===7)k*=.9;break}// checkerboard
  case'tile':{const tx=x&15,ty=y&15;if(tx===15||ty===15){c=alt;k=.9}else{k=(.96+.06*n+(r-.5)*.04)*(tx===0||ty===0?1.1:tx===14||ty===14?.9:1);if(tx<5&&ty<5&&tx+ty<6)k*=1.06}break}// smooth tiles with grout
  case'dia':{const d=Math.abs((x&15)-7.5)+Math.abs((y&15)-7.5);if(d<5.5)c=alt;k=(.92+.1*n+(r-.5)*.05)*(Math.abs(d-5.5)<.8?.8:1);break}// diamonds
  case'rtile':{c=C3(RBC[Math.min(6,Math.floor(y/TS*7))]);const tx=x&15,ty=y&15;k=(.95+.06*n)*(tx===15||ty===15?.75:tx===0||ty===0?1.1:1);break}// rainbow tiles
  case'lava':{k=.85+.35*fb(x,y,3);if(Math.sin(x*.5+y*.3+pn(x,y,3)*7)>.85){c=alt;k=1.15}break}
  case'fruitleaf':{const l=pn(x,y,8)*.7+pn(x,y,16)*.3;if(l<.36)k=.42+.2*r;else k=.78+.55*(l-.36)+(r-.5)*.15;const[d1,,id]=vor(x,y,6);if(d1<2.4){c=id%3?alt:C3('#f0a020');k=d1<1.2?1.25:1}break}// leaves with apples and oranges
  case'cactus':{k=.85+.15*Math.sin(x*.8)+(r-.5)*.1;if(x%8===0)k*=.7;if((x%8===4)&&(y%6===2))c=C3('#e8e0a0');break}
  case'ice':k=.95+.06*n;if(((x-y+64)%22)<2||((x-y+64)%22)===5)k=1.15;k*=bevel(x,y,TS,TS)>1?1.08:1;break;
  case'cloud':k=.94+.06*fb(x,y,3);break;
  case'wool':k=.88+.08*Math.sin(x*1.6+(y&1)*1.6)*Math.sin(y*1.6)+(r-.5)*.1+.06*(n-.5);break;
  case'pcb':{k=.92+.08*n+(r-.5)*.04;const cu=C3('#c89a40'),vx=(x+4)%16,vy=(y+12)%16,vd=Math.hypot(vx-8,vy-8);
   if((y===5||y===21)&&(x+y*3)%32<22||(x===11||x===26)&&(y*2+x)%32<20){c=mixc(base,cu,.75);k=1}
   if(vd<2.2){c=cu;k=vd<1?.45:1.1}if(th2(x,y+5)>.985){c=C3('#e8e8e0');k=.9}break}
  case'trace':k=.86+.16*Math.sin((x+y)*.22)+.08*n+(r-.5)*.04;break;
  case'chip':k=.85+.1*n+(r-.5)*.04;if(y<2)k=1.25;if(y>=24){const pin=x%6<3;c=pin?C3('#d0d4d8'):C3('#1f6a3a');k=pin?1.05-(y-24)*.03:.8}break;
  case'chipT':k=.85+.08*n;if(x<2||y<2||x>29||y>29){c=C3('#c8ccd0');k=x%4<2||y%4<2?1:.7}else{if(Math.hypot(x-7,y-7)<2.2){c=C3('#55555c');k=1}if((y===15||y===19)&&x>9&&x<25&&th2(x>>1,y)>.3){c=C3('#8a8a92');k=1}}break;
  case'cap':k=.75+.4*Math.sin((x+.5)/TS*Math.PI)+(r-.5)*.04;if(x>=20&&x<=24)c=C3('#c8d0e8');if(y<4){c=C3('#c8ccd4');k*=1.1}if(y>28){c=C3('#1a1a1a');k=1}break;
  case'capT':{const d=Math.hypot(x-15.5,y-15.5);k=.9+.1*n;if(d>14){c=C3('#2a3a8a');k=.8}else if(Math.abs(x-15.5)<1.2||Math.abs(y-15.5)<1.2)k=.6;else k=1.1-d*.012;break}
  case'heat':k=(x%4<2?1.12:.68)+.05*n;if(y<2||y>29)k=.9;break;
  case'fan':{const d=Math.hypot(x-15.5,y-15.5),a=Math.atan2(y-15.5,x-15.5);k=.95;if(d<14.5){c=C3('#50545c');k=.55+.6*Math.max(0,Math.sin(a*7+d*.28))}if(d<4.5){c=C3('#202224');k=1;if(d<2)c=C3('#40ff80')}if((x<4||x>27)&&(y<4||y>27)&&Math.hypot((x<16?2:29)-x,(y<16?2:29)-y)<1.6){c=C3('#c8ccd0');k=1}break}
  case'ram':k=.92+.06*n;if(y>=7&&y<=18&&x%8>=1&&x%8<=6){c=C3('#1c1c22');k=.9+.1*r}if(y>=26){c=x%3?C3('#e0b040'):base;k=1}if(y<2){c=C3('#1c1c22')}break;
  case'case':k=.9+.08*n+(r-.5)*.04;if(y>=8&&y<=24&&x>=6&&x<=25&&y%4<2)k=.4;if(x<1||y<1||x>30||y>30)k=1.2;break;
  case'led':k=1.15+.1*pn(x,y,2);if(Math.hypot(x-15.5,y-15.5)<6)k=1.4;if(x<3||y<3||x>28||y>28){c=C3('#202020');k=1}break;
  case'screen':c=base;k=1.08+(r-.5)*.04+(y/TS)*.1;if(y%5===2&&x>5&&x<6+((y*7)%18)+4){c=C3('#c8f0ff');k=1.15}if(y===27&&x>5&&x<10){c=C3('#ffffff');k=1.2}if(x<3||y<3||x>28||y>28){c=C3('#1a1a1e');k=1}break;
  case'roofm':{const u=(x&7)/8,s=y%11;k=.88+.14*Math.cos(u*6.283)+(r-.5)*.04+.03*n;if(s===10){c=alt;k=.85}else if(s===0)k*=1.12;break}// metal roof: ribs and steps
  case'siding':{const wy=y%6;k=.95+.03*n+(r-.5)*.03+(wy===0?.1:0)-(wy===5?.24:0);break}// boards that overlap
  case'win':{const fr=x<3||y<3||x>28||y>28||Math.abs(x-15.5)<1.2;if(fr){c=alt;k=.92+.1*r-(x===2||y===2||x===29||y===29?.15:0)}else{al=110;k=1+((x+y)%19<3?.25:0)+(y/TS)*.1}break}// frame, middle bar, glass you see through
  case'mesh':{al=0;if(((x+y)&7)===0||((x-y+64)&7)===0){al=255;c=alt;k=.8+.3*r}break}// chain-link: diagonal wires, holes between
  case'concrete':k=.97+.04*(r-.5)+.04*(n-.5);break;
  case'gem':{const b=bevel(x,y,TS,TS),b2=x<3||y<3||x>TS-4||y>TS-4;k=(.9+.12*n)*b*(b2&&b===1?.88:1);if(((x+y)>>2)%8===3)k*=1.12;if(th2(x,y+1)>.97)k=1.35;break}
  case'obsid':k=.8+.5*n;if(pn(x,y,5)>.68)c=mixc(base,C3('#6a3aa0'),.6);break;
  case'chestS':{const wy=y&7;c=C3('#9a6a3a');k=.86+.1*Math.sin(y*2.2+pn(x,y,4)*7)+(r-.5)*.06;if(wy===7)k=.62;
   if(x<2||x>29||y<2||y>29){c=C3('#5a3a1a');k=.9+.1*r}else if(y>=12&&y<=14){c=C3('#4a4a4a');k=y===12?1.2:.9}
   if(x>=14&&x<=17&&y>=10&&y<=17){c=C3('#c8c8c0');k=x===14||y===10?1.15:x===17||y===17?.7:1;if(x>=15&&x<=16&&y>=14&&y<=15)c=[20,20,20]}break}
  case'chestT':{c=C3('#9a6a3a');k=.86+.1*Math.sin(x*2.2+pn(x,y,4)*7)+(r-.5)*.06;if((x&7)===7)k=.62;if(x<2||x>29||y<2||y>29){c=C3('#5a3a1a');k=.9+.1*r}break}
  case'benchT':{c=C3('#b8925a');k=.88+.08*Math.sin(y*2+pn(x,y,4)*6)+(r-.5)*.06;if(x%10===0||y%10===0){c=C3('#6a4a2a');k=.9}if(x<2||y<2||x>29||y>29){c=C3('#7a5230');k=1}break}
  case'benchS':{c=C3('#a9834d');k=.86+.1*Math.sin(y*2.2+pn(x,y,4)*7)+(r-.5)*.06;if((y&7)===7)k=.65;if(y<4){c=C3('#7a5230');k=y===0?1.2:.9}
   if(x>=5&&x<=11&&y>=9&&y<=24&&x-5<=(y-9)*.5+3){c=C3('#b8bcc0');k=1+(x===5?.15:0)-(y===24?.2:0);if(x===5&&(y&1))k=.6}// saw
   if(x>=6&&x<=10&&y>=6&&y<=9){c=C3('#6a3a1a');k=.9}
   if(x>=21&&x<=22&&y>=10&&y<=26){c=C3('#7a4a24');k=.95}if(x>=17&&x<=26&&y>=7&&y<=10){c=C3('#5a5a60');k=y===7?1.2:.85}break}// hammer
  case'bedS':{const B=BEDI[bid(t-NT0)]||{},fr=C3(B.fr||'#7a5230');if(y<17){c=base;k=.88+.12*n+(r-.5)*.06;[c,k]=bpat(B,x,y,c,k);if(y===16)k=.7;if(y<2){c=C3('#f0ece4');k=.95}}else{c=fr;k=.86+.1*Math.sin(x*1.3+pn(x,y,4)*5)+(r-.5)*.06;if(y===17)k=.6;if(x<3||x>28){c=mixc(fr,[0,0,0],.3);k=.9}}break}
  case'bedT':{const B=BEDI[bid(t-NT0)]||{};if(y<10){c=C3('#f2eee6');k=.9+.1*fb(x,y,2)-(y===9?.25:0);if(x<3||x>28)k*=.85}else{c=base;k=.86+.12*n+.06*Math.sin(x*.9)+(r-.5)*.05;[c,k]=bpat(B,x,y,c,k);if(y===10)k=.8;if(Math.abs(y-14)<1)k*=1.12}if(x===0||x===31||y===0||y===31)k*=.7;break}
  case'cropY':case'cropR':{al=0;const ripe=kd==='cropR',st=x%5,col=Math.floor(x/5),top=4+Math.floor(th2(col,5)*8);
   if((st===1||st===2&&th2(col,9)>.5)&&y>=top){al=255;c=ripe?C3('#c8a040'):C3('#4a9a32');k=.8+.3*r-(y>28?.2:0)}
   if(ripe&&y>=top-5&&y<top+4&&st<3){al=255;c=C3('#e0c060');k=.8+.4*th2(x,y)-((y-top)&1?.15:0)}// ears of grain
   if(!ripe&&y>=top-2&&y<top+2&&st===0&&th2(col,3)>.4){al=255;c=C3('#6abf4a');k=.9}break}
  default:k=Math.max(.5,1+.32*(n-.5)*Math.min(2.4,v/.06)+(r-.5)*v+(x===0||y===0?.06:0)-(x===TS-1||y===TS-1?.08:0))}
  // a touch more depth: slightly stronger detail, edges a little darker
  if(kd!=='water'&&kd!=='ice'&&kd!=='cloud'){k=1+(k-1)*1.08;const e=Math.min(x,y,TS-1-x,TS-1-y);if(e<2)k*=e?.97:.93}
  if(t===NT0+11){const e=Math.min(x,y,TS-1-x,TS-1-y),hl=((x-y+64)%22)<2||((x-y+64)%22)===5;if(e<2){c=C3("#dfe9f0");k=e?1:.8}else if(hl){c=[255,255,255];k=1}}
  tpx(t,x,y,c,k);if(al<255)DD[((Math.floor(t/COLS)*TS+y)*at.width+(t%COLS)*TS+x)*4+3]=al;if(t===NT0+11){const e=Math.min(x,y,TS-1-x,TS-1-y),hl=((x-y+64)%22)<2||((x-y+64)%22)===5;DD[((Math.floor(t/COLS)*TS+y)*at.width+(t%COLS)*TS+x)*4+3]=e<2?255:hl?120:38}}}
for(let t=0;t<NT;t++)paint(t);
// door pictures: bottom half has a panel and a handle, top half has a window
function paintDoor(t,S,top){const[fr,pc,ac,pat,win]=S,B={ac,pat};tsd=t*7+3;
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const r=th2(x,y),n=fb(x,y,4);let c=C3(pc),k=.88+.12*n+.05*Math.sin(y*2.2+pn(x,y,4)*6)+(r-.5)*.06;
  if(x<3||x>28||(top?y<3:y>28)){c=C3(fr);k=.85+.12*r;if(x===0||x===31)k*=.8}
  else if(top&&x>=8&&x<=23&&y>=7&&y<=22){c=C3(win);k=1.05+.1*n;if(x===15||x===16||y===14||y===15){c=C3(fr);k=.9}else if(th2(x,y+3)>.9)k=1.25}
  else{[c,k]=bpat(B,x,y,c,k);if(x===6||x===25||(!top&&(y===4||y===25))||(top&&(y===27)))k*=.7}
  if(!top&&x>=22&&x<=24&&y>=5&&y<=8){c=[205,205,195];k=y===5?1.15:.95}
  tpx(t,x,y,c,k)}}
const DT0=NT;DKEYS.forEach((b,i)=>{paintDoor(DT0+i*2,DSTY[b],0);paintDoor(DT0+i*2+1,DSTY[b],1)});
paintDoor(NT0+XB.door-10,DSTY.meadow,0);paintDoor(NT0+XB.dooro-10,DSTY.meadow,0);// pictures for the blocks menu
// which picture a door block shows: by biome, and top or bottom half
const doorTile=(x,y,z)=>{const i=DKEYS.indexOf(colInfo(x,z).b);return DT0+(i<0?0:i)*2+(isDoor(get(x,y-1,z))?1:0)};
// each biome's wheat: a young and a ripe picture (rainbow wheat has ears of every colour), then the cake tops
const CT0=DT0+DKEYS.length*2,KT0=CT0+CROPS.length*2;
CROPS.forEach(([b,,st,ear,dough,fr],k)=>{const leaf=mixc(C3('#4a9a32'),C3(st),.35),rb=b==='rainbow';
 for(const ripe of[0,1]){const t=CT0+k*2+ripe;tsd=t*7+3;
  for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const r=th2(x,y),s=x%5,col=Math.floor(x/5),top=4+Math.floor(th2(col,5)*8);let al=0,c=leaf,kk=1;
   if((s===1||s===2&&th2(col,9)>.5)&&y>=top){al=255;c=ripe?C3(st):leaf;kk=.8+.3*r-(y>28?.2:0)}
   if(ripe&&y>=top-5&&y<top+4&&s<3){al=255;c=C3(rb?RBC[col%7]:ear);kk=.8+.4*th2(x,y)-((y-top)&1?.15:0)}
   if(!ripe&&y>=top-2&&y<top+2&&s===0&&th2(col,3)>.4){al=255;c=mixc(leaf,C3('#ffffff'),.15);kk=.9}
   tpx(t,x,y,c,kk);DD[((Math.floor(t/COLS)*TS+y)*at.width+(t%COLS)*TS+x)*4+3]=al}}
 const t=KT0+k;tsd=t*7+3;for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const n=fb(x,y,4),d=Math.hypot(x-15.5,y-15.5);let c=C3(rb?'#ffffff':fr),kk=1+.06*(n-.5);
  if(th2(x>>1,y>>1)>.9){c=C3(RBC[(x+y)%7]);kk=1.05}if(d<3){c=C3('#e02040');kk=d<1.5?1.2:1}if(x<1||y<1||x>30||y>30)kk*=.85;tpx(t,x,y,c,kk)}});// sprinkles and a cherry
const cropTile=(x,z,ripe)=>CT0+(CROPI[colInfo(x,z).b]||0)*2+ripe;
g.putImageData(ID,0,0);
const tex=new THREE.CanvasTexture(at);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
const TILES={1:[0,1,2],2:[2,2,2],3:[3,3,3],4:[4,4,4],5:[5,5,5],6:[6,6,6],7:[8,7,8],8:[10,10,2],9:[9,9,9]};
EX.forEach((e,i)=>TILES[bid(i)]=[NT0+i,NT0+i,NT0+i]);
{const T=id=>NT0+id-10;TILES[XB.chest]=[T(XB.chestT),T(XB.chest),T(XB.chestT)];TILES[XB.bench]=[T(XB.benchT),T(XB.bench),4];TILES[XB.bed]=[T(XB.bedT),T(XB.bed),4];BEDV.forEach(([b])=>TILES[BEDOF[b]]=[T(BEDOF[b+'T']),T(BEDOF[b]),4]);
 TILES[XB.chip]=[T(XB.chipT),T(XB.chip),T(XB.chipT)];TILES[XB.cap]=[T(XB.capT),T(XB.cap),T(XB.capT)];TILES[XB.fan]=[T(XB.fan),T(XB.case),T(XB.case)];TILES[XB.ram]=[T(XB.chipT),T(XB.ram),T(XB.chipT)];CAKE.forEach((t,k)=>TILES[t]=[KT0+k,T(t),T(t)])}
