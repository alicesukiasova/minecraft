// js/quests2.js: step 3 and 4 quests of Manglisi (grandpa Arshak, and more in later tasks). Same format as quests.js (see its header).
// Things built in the world (a spring...) are built once, at start, and remembered in the quest state (a.b).

// ================= grandpa Arshak: riddles, a spring, an echo =================
// hard riddles: the first answer is the right one (qAsk shuffles the buttons)
const QZ2=[['У пастуха было 10 коз. Все, кроме 7, убежали. Сколько коз осталось?',['7','3','10']],['Что тяжелее: килограмм ваты или килограмм камней?',['⚖ Одинаково','🪨 Камни','☁ Вата']],
 ['Сколько будет, если к 5 прибавить 5, а потом умножить на 0?',['0','10','50']],['Что можно приготовить, но нельзя съесть?',['📚 Уроки','🍲 Суп','🍰 Торт']],
 ['Без окон, без дверей — полна горница людей. Что это?',['🥒 Огурец','🏠 Дом','🚌 Автобус']],['Два конца, два кольца, а посередине гвоздик. Что это?',['✂ Ножницы','🔑 Ключ','🔨 Молоток']],
 ['Сколько месяцев в году имеют 28 дней?',['Все 12','Один','Два']],['Без рук, без ног, а ворота открывает. Кто это?',['💨 Ветер','👴 Дед','🔑 Ключ']],
 ['Какое слово всегда пишется неправильно?',['«Неправильно»','«Ошибка»','«Кошка»']],['Какой рукой лучше размешивать чай?',['🥄 Ложкой','🤚 Правой','✋ Левой']],
 ['Что становится мокрым, пока вытирает?',['🧺 Полотенце','☀ Солнце','🔥 Огонь']],['Сто одёжек, и все без застёжек. Что это?',['🥬 Капуста','🧅 Лук','🧥 Пальто']],
 ['Петух снёс яйцо на крыше. На какую сторону оно упадёт?',['🐓 Петухи яйца не несут!','На левую','На правую']],['Папа старше сына на 30 лет. Сыну 10. Сколько будет папе через 5 лет?',['45','40','35']],
 ['Что можно дать, но нельзя потрогать?',['🗣 Слово','🪨 Камень','🍎 Яблоко']]];
function qGriddle(){const qs=QZ2.slice().sort(()=>rnd()-.5).slice(0,7);
 qAsk(QN.arshak,qs,0,()=>qWin(QD.griddle,'Все семь! 🧠 Ты умнее старого Аршака! Держи алмазный топор 🪓',[[TOOL0+17,1]]),
  ()=>qSay(QN.arshak,'Ай, ошибка! 🙈 Ничего, и у старика бывает. Начнём сначала? Загадки будут другие!',[['🔁 Ещё раз',qGriddle],['Потом',qBack]]))}
qDef({id:'griddle',n:'Загадки дедушки',who:'arshak',
 ask:'Здравствуй, внученька! Я дедушка Аршак, я знаю очень хитрые загадки 🧠 Отгадаешь 7 подряд — получишь хороший подарок. Но если ошибёшься, начнём сначала! Попробуешь?',
 start(){qGriddle()},log:()=>'Отгадай 7 загадок дедушки Аршака подряд 🧩',goal:()=>qWho('arshak'),want:()=>'arshak',
 talk(a,vk){if(vk!=='arshak')return false;qGriddle();return true}});

// the spring: a stone ring with water on high ground 30-60 blocks from the village
const QSIDE=['север','северо-восток','восток','юго-восток','юг','юго-запад','запад','северо-запад'];
function qSpringWords(a){const[hx,hz]=qAHome(qV()),dx=a.s[0]-hx,dz=a.s[1]-hz,side=QSIDE[(Math.round(Math.atan2(dx,-dz)/(Math.PI/4))+8)%8],st=Math.max(10,Math.round(Math.hypot(dx,dz)/5)*5);
 return `Слушай внимательно! Иди на ${side} от моего дома, шагов ${st}. Там земля поднимается холмом. Найди самое высокое место рядом — родник бьёт из камня у вершины 💧 Вода там чистая-чистая. Принеси мне кувшин!`}
qDef({id:'spring',n:'Родник',who:'arshak',
 ask:'В холмах есть родник 💧 Вода в нём самая вкусная на свете! Я уже стар, ходить далеко трудно. Найдёшь родник и принесёшь мне родниковой воды? Я расскажу, как его найти — только словами, без карты!',
 go:a=>qSpringWords(a),
 start(a){const[vx,vz]=qV();let best=null;
  for(let t=0;t<80;t++){const an=rnd()*6.28,r=30+rnd()*30,x=Math.floor(vx+Math.cos(an)*r),z=Math.floor(vz+Math.sin(an)*r);if(Math.abs(z-vz)<19&&Math.abs(x-vx)<33)continue;
   const y=qGround(x,z);if(y>SEA+1&&y<H-6&&(!best||y>best[2]))best=[x,z,y]}
  if(!best){const s=qSpot(vx,vz,30,50);best=[s[0],s[1],qGround(...s)]}
  a.s=best;a.c=qArea(best,20);a.b=1;const[x,z,g]=best;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let y=g+1;y<=g+3;y++)put(x+i,y,z+j,0);// clear the spot, then a stone ring with water in the middle
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(i||j){put(x+i,g,z+j,3);put(x+i,g+1,z+j,3)}else put(x,g,z,9)}
  put(x,g+2,z+1,3);put(x,g+1,z+2,3)},// the rock the water comes from
 log:a=>a.st?'Отнеси кувшин родниковой воды 💧 дедушке Аршаку ⭐':'Найди родник 💧 Иди туда, куда показал Аршак',
 goal:a=>a.st?qWho('arshak'):{x:a.c[0]+.5,z:a.c[1]+.5,t:'💧 Родник где-то тут',r:20},
 want:a=>a.st?'arshak':null,
 tick(a){if(!a.st&&qDist(a.s[0]+.5,a.s[1]+.5)<2.8&&Math.abs(p.y-a.s[2]-1)<3){a.st=1;qJingle();say('💧 Ты набрала кувшин родниковой воды!');qJournal()}},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,qSpringWords(a),[['Найду!',qBack]]);return true}
  qWin(this,'Ах, какая вода! Холодная, сладкая 💧 Вот тебе подарок — лопата, чтобы копать колодцы!',[[TOOL0+19,1]]);return true}});

// the echo: stand on the highest hill near the village and shout
function qPeak(){const[vx,vz]=qV();let b=null;const out=(x,z)=>Math.abs(z-vz)<22&&Math.abs(x-vx)<36||Math.hypot(x-vx,z-vz)>80,tryAt=(x,z)=>{if(out(x,z))return;const y=qGround(x,z);if(y>SEA&&(!b||y>b[2]))b=[x,z,y]};
 for(let x=vx-80;x<=vx+80;x+=6)for(let z=vz-80;z<=vz+80;z+=6)tryAt(x,z);
 if(b){const[cx,cz]=b;for(let x=cx-6;x<=cx+6;x++)for(let z=cz-6;z<=cz+6;z++)tryAt(x,z)}return b||[vx+40,vz-40,qGround(vx+40,vz-40)]}
function qEcho(){say('⛰ Ты крикнула: «Э-ге-гей!»');snd(660,.25);setTimeout(()=>snd(880,.3),180);
 [[1300,'🔊 …э-ге-гей!',.6],[2500,'🔉 …э-ге-гей…',.35],[3700,'🔈 …гей…',.18]].forEach(([t,s,k])=>setTimeout(()=>{const o=VOL;VOL=o*k;snd(660,.25);setTimeout(()=>snd(880,.3),180);setTimeout(()=>VOL=o,600);say(s)},t));
 setTimeout(()=>say('🌄 Отсюда видно всю деревню и далёкие холмы! Как красиво. Пора рассказать дедушке Аршаку.'),5000)}
qDef({id:'echo',n:'Эхо',who:'arshak',
 ask:'Знаешь, внученька, есть в округе самая высокая горка ⛰ Когда я был молодой, я кричал оттуда, и мне отвечало эхо! Заберись на самую вершину и крикни — а потом расскажи мне, как оно отозвалось. Согласна?',
 go:'Горку видно издалека — помощник покажет и поставит золотой столб. Залезай на самый верх! ⛰',
 start(a){a.e=qPeak()},
 log:a=>a.st?'Расскажи дедушке Аршаку про эхо ⭐':'Забирайся на самую высокую горку ⛰ и кричи с вершины'+(qDist(a.e[0]+.5,a.e[1]+.5)<30?' · '+qHot(qDist(a.e[0]+.5,a.e[1]+.5)):''),
 goal:a=>a.st?qWho('arshak'):{x:a.e[0]+.5,z:a.e[1]+.5,t:'⛰ Самая высокая горка'},
 want:a=>a.st?'arshak':null,
 tick(a){if(!a.st&&qDist(a.e[0]+.5,a.e[1]+.5)<=3&&p.y>=a.e[2]+.7){a.st=1;qEcho();qJournal()}},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,'Эхо живёт на самой высокой горке ⛰ Помощник покажет путь. Залезь на самый верх и крикни!',[['Иду!',qBack]]);return true}
  qWin(this,'Эхо ответило? 😄 Ах, как я рад! Теперь ты знаешь, как звучат горы. Держи рубиновый топор 🪓',[[TOOL0+21,1]]);return true}});
