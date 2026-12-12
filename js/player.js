// js/player.js: player, spawn, hotbar
// ---- player
const p={x:W/2,y:H,z:D/2,vy:0,ground:false,bob:0};
function spawnPt(bio){
 if(bio){let f=null;for(let r=0;r<24000&&!f;r+=48)for(let i=0;i<24&&!f;i++){const a=i/24*6.28+r*.001,x=Math.floor(8+Math.cos(a)*r),z=Math.floor(8+Math.sin(a)*r);
   if(colInfo(x,z).b===bio){let k=0;while(k<6&&colInfo(x+Math.cos(a)*(k+1)*24,z+Math.sin(a)*(k+1)*24).b===bio)k++;f=[Math.floor(x+Math.cos(a)*k*12),Math.floor(z+Math.sin(a)*k*12)]}}
  if(f){for(let r=0;r<200;r+=3)for(let i=0;i<12;i++){const a=i/12*6.28,x=Math.floor(f[0]+Math.cos(a)*r),z=Math.floor(f[1]+Math.sin(a)*r);if(colInfo(x,z).b!==bio)continue;
    let y=H-1;while(y>0&&!get(x,y,z))y--;const t=get(x,y,z);if(y>=SEA&&t!==9&&t!==XB.lava&&!LEAVES.has(t)&&t!==6){p.x=x+.5;p.z=z+.5;p.y=y+2;p.vy=0;return true}}}
  say('Не нашёл такой биом рядом 😕')}
 for(let r=0;r<2000;r+=8)for(let i=0;i<16;i++){const a=i/16*6.28,x=Math.floor(8+Math.cos(a)*r),z=Math.floor(8+Math.sin(a)*r),ci0=colInfo(x,z);
  if(ci0.b==='ocean'||ci0.b==='beach'||ci0.b==='cloud')continue;// cheap check first, then the real column
  let y=H-1;while(y>0&&!get(x,y,z))y--;const t=get(x,y,z);if(y>=SEA&&t!==9&&t!==XB.lava&&t!==XB.ice&&t!==6&&!LEAVES.has(t)){p.x=x+.5;p.z=z+.5;p.y=y+2;p.vy=0;return}}
 p.x=8;p.z=8;p.y=H;p.vy=0}
spawnPt();
const p3=new THREE.Vector3();let yaw=0,pitch=0,fov=75;
const hit=(px,py,pz)=>{for(let x=Math.floor(px-.3);x<=Math.floor(px+.3);x++)for(let y=Math.floor(py);y<=Math.floor(py+1.75);y++)for(let z=Math.floor(pz-.3);z<=Math.floor(pz+.3);z++)if(solid(x,y,z))return true;return false};
// ---- hotbar
const HB=Array(9).fill(0),CNT=Array(9).fill(0),hot=document.getElementById('hot');let cur=0;
// mobs: [name, -, -, -, -, -, egg colour, egg spots, -, speed, hop, hostile]
const MOBS=[['Свинья',0,0,0,0,0,'#f2a5b5','#e08396',0,1.2,0,0],['Курица',0,0,0,0,0,'#f4f4f0','#d02020',0,1.6,0,0],['Корова',0,0,0,0,0,'#6b4a32','#f0eee8',0,1,0,0],['Овца',0,0,0,0,0,'#f0f0ea','#3a3a3a',0,1,0,0],['Лягушка',0,0,0,0,0,'#4fae3a','#2f6e24',0,1.4,6.5,0],['Желе',0,0,0,0,0,'#58c8f0','#7fdcf8',0,1.3,7.5,0],['Скелет',0,0,0,0,0,'#d8d8cc','#555555',0,1.6,0,1],['Зомби',0,0,0,0,0,'#6f8f5a','#4a5a7a',0,1.3,0,1],['Паук',0,0,0,0,0,'#2a2424','#c01818',0,2.2,0,1],['Житель',0,0,0,0,0,'#7a5232','#e8b890',0,.9,0,0],['Голем',0,0,0,0,0,'#c8c4bc','#4a8a32',0,1.1,0,0],['Мышка',0,0,0,0,0,'#9a8a80','#f0a8b8',0,1.8,0,0],['Кролик',0,0,0,0,0,'#a07850','#f0f0ea',0,2.2,6,0],['Злая оса',0,0,0,0,0,'#f0c020','#1a1a1a',0,2.4,0,1],['Лиса',0,0,0,0,0,'#e0782a','#f4efe6',0,2,0,0],['Волк-тень',0,0,0,0,0,'#2a2632','#ffd030',0,2.6,0,1],['Ёжик',0,0,0,0,0,'#5a4030','#c8a880',0,.8,0,0],['Тыквоголов',0,0,0,0,0,'#e07818','#3a5a24',0,1.3,0,1],['Попугай',0,0,0,0,0,'#e02828','#2a6ad8',0,1.2,0,0],['Змея',0,0,0,0,0,'#3a9a2a','#f0d020',0,1.8,0,1],['Верблюд',0,0,0,0,0,'#c8a064','#b03a2a',0,1.1,0,0],['Скорпион',0,0,0,0,0,'#8a5a2a','#2a1a10',0,1.9,0,1],['Пингвин',0,0,0,0,0,'#1e2230','#f4f4f0',0,.9,0,0],['Йети',0,0,0,0,0,'#eef2f6','#7aa0c8',0,1.5,0,1],['Мармеладный мишка',0,0,0,0,0,'#ff3040','#40d040',0,1.1,0,0],['Пряничный злюка',0,0,0,0,0,'#b06a30','#f8f4ec',0,1.7,0,1],['Шоколадный медведь',0,0,0,0,0,'#5a3220','#a07050',0,1,0,0],['Злое печенье',0,0,0,0,0,'#c88a48','#4a2a14',0,1.6,0,1],['Плесневик',0,0,0,0,0,'#5a9a8a','#a8d8c8',0,1.2,6,1],['Кристальный олень',0,0,0,0,0,'#d8e4f0','#80e8ff',0,1.6,0,0],['Осколочник',0,0,0,0,0,'#5a5a6a','#c060ff',0,1.2,0,1],['Неоновый кот',0,0,0,0,0,'#1e1a2e','#40f0ff',0,1.8,0,0],['Глюк',0,0,0,0,0,'#2a1048','#ff30d0',0,1.4,7,1],['Единорог',0,0,0,0,0,'#f8f6f4','#ff4040',0,1.6,0,0],['Тень',0,0,0,0,0,'#1a1028','#b060ff',0,1.7,0,1],['Пушистик',0,0,0,0,0,'#ffffff','#c8d8f0',0,1.2,5,0],['Грозовик',0,0,0,0,0,'#5a6070','#fff060',0,1.5,0,1],['Краб',0,0,0,0,0,'#d83a20','#f06a40',0,1.3,0,0],['Робопёс',0,0,0,0,0,'#9aa0aa','#40c0ff',0,1.7,0,0],['Вирус',0,0,0,0,0,'#3a8a2a','#e02828',0,1.8,0,1]],mobs=[];
// each biome has its own animal (BANI) and its own monster (BMON)
const BANI={meadow:12,forest:14,autumn:16,jungle:18,desert:20,snow:22,candy:24,choco:26,cheese:11,crystal:29,neon:31,rainbow:33,cloud:35,beach:37,computer:38},
 BMON={meadow:13,forest:15,autumn:17,jungle:19,desert:21,snow:23,candy:25,choco:27,cheese:28,crystal:30,neon:32,rainbow:34,cloud:36,computer:39};
// more biome mobs (ids 40+), built from body parts in buildMob. k: body (quad, biped, blob, shroom, bird, bug, float, snail)
// c: main [colour, texture, colour2]; a: second colour; g: glowing eyes; ev: monster (it comes out by day too); x: extra parts
// quad sizes: lg leg, w/h/l body, hs head; t: what a shroom wears on top; bk: beak colour; sz: scale
const NM=[
 {n:'Пони',b:'meadow',k:'quad',c:['#c89060','fur'],a:'#f4ecd8',x:'mane,tailH,ears',lg:.55,w:.44,h:.44,l:.9,hs:.36,sp:1.9,hp:4},
 {n:'Божья коровка',b:'meadow',k:'bug',c:['#e02020','spots','#1a1a1a'],a:'#1a1a1a',x:'antenna',sp:1.2,hp:2},
 {n:'Колючник',b:'meadow',k:'shroom',c:['#5a9a3a','hairy'],a:['#b060d0','hairy'],t:'thistle',ev:1,x:'fangs',sp:1.5,hp:4},
 {n:'Олень',b:'forest',k:'quad',c:['#9a6a3a','fur'],a:'#f0e8d8',x:'antlers,tailS,ears',lg:.6,w:.42,h:.44,l:.9,hs:.34,sp:2.1,hp:4},
 {n:'Белка',b:'forest',k:'quad',c:['#c0602a','fur'],a:'#f0d8b8',x:'tailB,ears',lg:.14,w:.24,h:.24,l:.4,hs:.24,sp:2.4,hop:5,hp:2},
 {n:'Пень-злюка',b:'forest',k:'biped',c:['#6a4a2a','bone'],a:'#4a8a32',ev:1,x:'leaf,reach',sp:1.1,hp:6},
 {n:'Енот',b:'autumn',k:'quad',c:['#8a8a8a','fur'],a:'#2a2a2a',x:'mask,tailR,rears',lg:.2,w:.34,h:.3,l:.6,hs:.3,sp:1.7,hp:3},
 {n:'Сова',b:'autumn',k:'bird',c:['#9a6a3a','feather'],a:'#f0d8a8',e:'#f0a020',x:'ears',sp:1.1,hp:2},
 {n:'Листовой вихрь',b:'autumn',k:'float',c:['#d8702a','fur'],a:'#c0392b',g:'#ffd040',ev:1,x:'leaves',sp:1.8,hp:3},
 {n:'Обезьянка',b:'jungle',k:'biped',c:['#6a4422','fur'],a:'#e8c098',x:'rears,tailL',sz:.75,sp:1.9,hp:3},
 {n:'Тукан',b:'jungle',k:'bird',c:['#1a1a1a','feather'],a:'#f8f4ec',bk:'#f08a20',x:'bigbeak',sp:1.2,hp:2},
 {n:'Ягуар',b:'jungle',k:'quad',c:['#e0a838','spots','#3a2a10'],a:'#f4e8c8',ev:1,x:'rears,tailL,fangs',lg:.4,w:.4,h:.4,l:.95,hs:.36,sp:2.4,hp:5,dm:3},
 {n:'Сурикат',b:'desert',k:'biped',c:['#c8a070','fur'],a:'#5a3a20',x:'rears,tailT',sz:.6,sp:1.8,hp:2},
 {n:'Ящерица',b:'desert',k:'quad',c:['#a0a040','spots','#6a7a2a'],a:'#e8d870',x:'tailL',lg:.1,w:.3,h:.18,l:.7,hs:.24,sp:2.2,hp:2},
 {n:'Мумия',b:'desert',k:'biped',c:['#e8e0c8','stripe','#c8bc98'],a:'#c8bc98',g:'#40ff60',ev:1,x:'reach',sp:1.1,hp:6},
 {n:'Полярная лиса',b:'snow',k:'quad',c:['#f4f6f8','fur'],a:'#2a2a2a',x:'ears,tailB',lg:.3,w:.3,h:.3,l:.6,hs:.3,sp:2.1,hp:3},
 {n:'Тюлень',b:'snow',k:'quad',c:['#9aa4ae','spots','#6a747e'],a:'#e8ecf0',x:'whisk,tailS',lg:.06,w:.42,h:.32,l:.85,hs:.32,sp:.8,hp:4},
 {n:'Ледяной дух',b:'snow',k:'float',c:['#bfe6ff','slime'],a:'#ffffff',g:'#2060ff',ev:1,x:'tent',sp:1.6,hp:4},
 {n:'Зефирный зайчик',b:'candy',k:'quad',c:['#ffd0e8','wool'],a:'#ffffff',x:'lears,tailP',lg:.2,w:.32,h:.32,l:.45,hs:.32,hop:6,sp:2,hp:2},
 {n:'Карамельная птичка',b:'candy',k:'bird',c:['#ff6fb0','stripe','#ffffff'],a:'#ffd040',sp:1.3,hp:2},
 {n:'Злая карамелька',b:'candy',k:'blob',c:['#e02040','stripe','#ffffff'],a:'#ffffff',ev:1,x:'fangs',hop:7,sp:1.6,hp:4},
 {n:'Вафельная черепаха',b:'choco',k:'quad',c:['#d8a860','skin'],a:['#a06a30','stripe','#c8843a'],x:'shell',lg:.14,w:.4,h:.22,l:.55,hs:.22,sp:.7,hp:5},
 {n:'Какао-хомяк',b:'choco',k:'quad',c:['#a0683a','fur'],a:'#f0e0c8',x:'rears',lg:.08,w:.3,h:.26,l:.36,hs:.26,sp:1.6,hp:2},
 {n:'Шоколадный слизень',b:'choco',k:'blob',c:['#5a3220','slime'],a:'#f0e0c8',ev:1,x:'drip',hop:6,sp:1.4,hp:4},
 {n:'Сырная улитка',b:'cheese',k:'snail',c:['#f0d890','skin'],a:['#f5c842','spots','#d9a520'],sp:.6,hp:3},
 {n:'Дырявчик',b:'cheese',k:'blob',c:['#f5c842','spots','#d9a520'],a:'#d9a520',hop:5,sz:.7,sp:1.2,hp:2},
 {n:'Сырная крыса',b:'cheese',k:'quad',c:['#5a5050','fur'],a:'#e8a8b0',g:'#ff3030',ev:1,x:'rears,tailT,fangs',lg:.14,w:.3,h:.26,l:.6,hs:.28,sp:2.4,hp:3},
 {n:'Светлячок',b:'crystal',k:'bug',c:['#3a3a5a','skin'],a:'#d0ff60',x:'wings,glowtail,antenna',sz:.7,sp:1.4,hp:1},
 {n:'Кристальная черепаха',b:'crystal',k:'quad',c:['#a678a6','skin'],a:['#8fe8ff','skin'],x:'shell,cspikes',lg:.14,w:.42,h:.22,l:.55,hs:.22,sp:.7,hp:5},
 {n:'Острошип',b:'crystal',k:'quad',c:['#4a4a5a','bone'],a:'#c060ff',g:'#c060ff',ev:1,x:'cspikes,fangs',lg:.4,w:.5,h:.45,l:.9,hs:.4,sp:1.7,hp:6,dm:3},
 {n:'Неоновая медуза',b:'neon',k:'float',c:['#ff60e0','slime'],a:'#30f0e0',g:'#ffffff',x:'tent',sp:1,hp:2},
 {n:'Пиксель-зайка',b:'neon',k:'quad',c:['#2a2040','skin'],a:'#30f0e0',g:'#30f0e0',x:'lears,glowline,tailP',lg:.2,w:.32,h:.32,l:.45,hs:.32,hop:6,sp:2,hp:2},
 {n:'Лазерный жук',b:'neon',k:'bug',c:['#1a1030','cloth'],a:'#ff3030',g:'#ff3030',ev:1,x:'antenna,glowback',sz:1.2,sp:2.2,hp:4},
 {n:'Радужная бабочка',b:'rainbow',k:'bug',c:['#3a2a4a','skin'],a:['#ff5050','stripe','#ffd040'],x:'wings,antenna',sz:.7,sp:1.4,hp:1},
 {n:'Радужная улитка',b:'rainbow',k:'snail',c:['#f8e0f0','skin'],a:['#40a0f0','stripe','#ff6060'],sp:.6,hp:3},
 {n:'Обесцветчик',b:'rainbow',k:'float',c:['#7a7a7a','slime'],a:'#4a4a4a',g:'#ffffff',ev:1,x:'tent',sp:1.6,hp:4},
 {n:'Небесный кит',b:'cloud',k:'float',c:['#a8d4f2','skin'],a:'#ffffff',x:'whale',sz:1.2,sp:.8,hp:6},
 {n:'Ангелок-птичка',b:'cloud',k:'bird',c:['#ffffff','feather'],a:'#f4f0e0',x:'halo',sp:1.3,hp:2},
 {n:'Ветрюга',b:'cloud',k:'float',c:['#c8d0dc','wool'],a:'#5a6070',g:'#40e0ff',ev:1,x:'swirl',sp:2.2,hp:3},
 {n:'Черепаха',b:'beach',k:'quad',c:['#5a9a4a','skin'],a:['#6a5a2a','patch','#8a7a3a'],x:'shell',lg:.14,w:.42,h:.22,l:.6,hs:.24,sp:.6,hp:5},
 {n:'Чайка',b:'beach',k:'bird',c:['#f4f4f0','feather'],a:'#f4f4f0',e:'#e0c020',sp:1.4,hp:2},
 {n:'Сухопутная акула',b:'beach',k:'quad',c:['#7a8a9a','skin'],a:'#f0f0f0',ev:1,x:'fin,fangs',lg:.25,w:.45,h:.4,l:1.1,hs:.42,sp:2,hp:5,dm:3},
 {n:'Дрон',b:'computer',k:'float',c:['#4a4e56','cloth'],a:'#40c0ff',g:'#40c0ff',x:'props',sp:1.8,hp:3},
 {n:'Флешка-жучок',b:'computer',k:'bug',c:['#3060c0','cloth'],a:'#c0c0c8',x:'usb',sp:1.6,hp:2},
 {n:'Хакер-бот',b:'computer',k:'biped',c:['#2a2c30','cloth'],a:'#40ff80',g:'#ff3030',ev:1,x:'visor,antenna,reach',sp:1.4,hp:6},
 {n:'Грибовичок',b:'mushroom',k:'shroom',c:['#f0e8d8','skin'],a:['#a0683a','skin'],t:'cap',sp:1.2,hp:3},
 {n:'Мохнатая улитка',b:'mushroom',k:'snail',c:['#a890b8','fur'],a:['#e04040','spots','#ffffff'],sp:.6,hp:3},
 {n:'Светогриб',b:'mushroom',k:'blob',c:['#d8f0ff','slime'],a:'#60e0ff',t:'glowcap',hop:6,sz:.8,sp:1.2,hp:2},
 {n:'Ядовитый мухомор',b:'mushroom',k:'shroom',c:['#f0e8d8','skin'],a:['#e02020','spots','#ffffff'],t:'cap',g:'#a0ff40',ev:1,x:'fangs,reach',sp:1.6,hp:4},
 {n:'Споровик',b:'mushroom',k:'float',c:['#8a60a8','fur'],a:'#c0ff60',g:'#c0ff60',ev:1,x:'spores',sp:1.5,hp:3},
 {n:'Пломбирчик',b:'icecream',k:'blob',c:['#fff4e0','skin'],a:'#ff3050',x:'cherry',hop:5,sp:1.2,hp:3},
 {n:'Вафельный пёс',b:'icecream',k:'quad',c:['#d8a860','stripe','#b8843a'],a:'#ff9ac8',x:'rears,tailS,scoop',lg:.3,w:.36,h:.34,l:.7,hs:.34,sp:1.9,hp:3},
 {n:'Вишнёвый птенчик',b:'icecream',k:'bird',c:['#ff9ac8','feather'],a:'#fff4e0',x:'cherry',sz:.8,sp:1.3,hp:2},
 {n:'Злой рожок',b:'icecream',k:'shroom',c:['#d8a860','stripe','#b8843a'],a:['#8af0c8','skin'],t:'scoop',ev:1,x:'fangs,reach',sp:1.6,hp:4},
 {n:'Тающий монстр',b:'icecream',k:'blob',c:['#7a4a2a','slime'],a:'#fff4e0',g:'#ff4040',ev:1,x:'drip,fangs',hop:6,sz:1.1,sp:1.3,hp:5},
 {n:'Розовый лисёнок',b:'sakura',k:'quad',c:['#f8b8d0','fur'],a:'#ffffff',x:'ears,tailB',lg:.3,w:.3,h:.3,l:.6,hs:.3,sp:2.1,hp:3},
 {n:'Журавль',b:'sakura',k:'bird',c:['#f8f8f4','feather'],a:'#2a2a2a',x:'longleg,redtop',sz:1.1,sp:1.2,hp:3},
 {n:'Панда',b:'sakura',k:'quad',c:['#f4f4f0','fur'],a:'#1a1a1a',x:'rears,panda',lg:.3,w:.6,h:.55,l:.9,hs:.46,sp:.9,hp:6},
 {n:'Тень-ниндзя',b:'sakura',k:'biped',c:['#1a1a24','cloth'],a:'#e02040',g:'#ffffff',ev:1,x:'mask',sp:2.3,hp:4,dm:3},
 {n:'Злой лепесток',b:'sakura',k:'float',c:['#ff8ac0','skin'],a:'#ffffff',g:'#ff2050',ev:1,x:'petals',sp:1.9,hp:3},
 {n:'Саламандра',b:'lava',k:'quad',c:['#e06020','spots','#ffd040'],a:'#ffd040',x:'tailL',lg:.12,w:.3,h:.2,l:.75,hs:.26,sp:1.9,hp:3},
 {n:'Лавовая черепаха',b:'lava',k:'quad',c:['#3a3030','skin'],a:['#2a2222','spots','#5a4a4a'],x:'shell,lavashell',lg:.14,w:.42,h:.22,l:.6,hs:.24,sp:.6,hp:6},
 {n:'Угольный жук',b:'lava',k:'bug',c:['#2a2424','hairy'],a:'#ff7020',x:'glowback,antenna',sp:1.5,hp:3},
 {n:'Магмовый слизень',b:'lava',k:'blob',c:['#c03010','slime'],a:'#ffd040',g:'#ffd040',ev:1,x:'magma',hop:7,sp:1.5,hp:5,dm:3},
 {n:'Огненный дух',b:'lava',k:'float',c:['#ff7020','slime'],a:'#ffd040',g:'#fff4a0',ev:1,x:'flame',sp:1.8,hp:4,dm:3},
 {n:'Клубничка',b:'fruit',k:'shroom',c:['#e02828','spots','#f8e080'],a:['#3a9a2a','skin'],t:'leaves',sp:1.4,hp:3},
 {n:'Банановая обезьянка',b:'fruit',k:'biped',c:['#f0d040','skin'],a:'#8a6a20',x:'rears,tailL',sz:.8,sp:1.9,hp:3},
 {n:'Арбузный поросёнок',b:'fruit',k:'quad',c:['#3a9a2a','stripe','#1e6a1a'],a:'#ff5060',x:'snout,rears,tailS',lg:.25,w:.45,h:.4,l:.7,hs:.38,sp:1.4,hp:4},
 {n:'Злой ананас',b:'fruit',k:'shroom',c:['#e0b030','spots','#8a6a20'],a:['#3a9a2a','skin'],t:'spikes',ev:1,x:'fangs,reach',sp:1.5,hp:5},
 {n:'Гнилое яблоко',b:'fruit',k:'blob',c:['#8a2a1a','rot'],a:'#5a3a1a',g:'#c0ff40',ev:1,x:'stem,worm,fangs',hop:6,sp:1.4,hp:4},
 {n:'Коза',b:'manglisi',k:'quad',c:['#f0ece4','fur'],a:'#d8cfc0',x:'horns,beard,ears,tailS',lg:.46,w:.36,h:.38,l:.72,hs:.3,sp:1.6,hp:4}];
const col0=c=>Array.isArray(c)?c[0]:c;
// MOBS[8] = 1: a monster that is not afraid of the sun
NM.forEach(m=>MOBS.push([m.n,0,0,0,0,0,col0(m.c),col0(m.a),m.ev?1:0,m.sp||1.2,m.hop||0,m.ev?1:0]));
// each biome's new animals (a) and monsters (m)
const BNEW={};NM.forEach((m,j)=>{const o=BNEW[m.b]||(BNEW[m.b]={a:[],m:[]});o[m.ev?'m':'a'].push(40+j)});
// mob eggs: 1000+i (old saves used 200+i: they are moved on load). Blocks may use ids up to 255, 300-999 are items
const eggId=i=>1000+i,isEgg=t=>t>=1000&&t<2000,eggMob=t=>t-1000;
const EGG=MOBS.map(m=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle=m[6];x.beginPath();x.ellipse(16,18,10,13,0,0,7);x.fill();x.fillStyle=m[7];[[12,12],[20,17],[13,23],[19,9]].forEach(([a,b])=>x.fillRect(a,b,5,5));return c.toDataURL()});
