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

// ================= step 3: Bella on the roof, a kitten in a tree, speed mail =================
// ---- Bella climbed onto the flat roof of Arsen's white house (the roof is 5 blocks up, with a low rim) and cannot come down
const qRoofAt=()=>{const[vx,vz]=qV(),y=qVH()+6;for(let r=0;r<4;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const x=vx+17+a,z=vz-8+b;if(get(x,y-1,z)&&!get(x,y,z)&&!get(x,y+1,z))return[x,z,y]}
 const x=vx+17,z=vz-8;return[x,z,qGround(x,z)+1]};// a free block on the roof (else the ground beside the house)
qDef({id:'roof',n:'Белла на крыше',who:'arsen',
 ask:'Беда! Белла забралась на крышу моего дома 🏠 и боится спрыгнуть! Крыша высокая, а лестницы у меня нет. Построишь лесенку из блоков 🧱 и снимешь её оттуда?',
 go:'Белла на плоской крыше белого дома. Построй лесенку из блоков, залезь к ней и нажми на неё 🐐 Потом отведи её в загон!',
 start(a){a.r=qRoofAt()},
 log:a=>['Залезь на крышу к Белле 🐐 Построй лесенку из блоков 🧱 и нажми на Беллу','Отведи Беллу в её загон 🐐 Она идёт за тобой','Расскажи Арсену, что Белла дома ⭐'][a.st],
 goal:a=>a.st===0?{x:a.r[0]+.5,z:a.r[1]+.5,t:'🐐 Белла на крыше'}:a.st===1?{x:qPen(qV())[0]+.5,z:qPen(qV())[1]+.5,t:'🐐 Загон Беллы'}:qWho('arsen'),
 want:a=>a.st===2?'arsen':null,
 tick(a,dt){const b=qMob('bella');a.bt=(a.bt||0)-dt;
  if(a.st===0&&b){const[x,z,y]=a.r;if(Math.hypot(b.x-x-.5,b.z-z-.5)>3||b.y<y-1){b.x=x+.5;b.z=z+.5;b.y=y+.1;b.vy=0}b.home=[x+.5,z+.5];b.hr=1;b.fol=false;b.run=null;// pinned on the roof, bleats now and then
   if(a.bt<=0&&qDist(b.x,b.z)<30){a.bt=5+rnd()*4;snd(420,.2);setTimeout(()=>snd(360,.25),200);if(qDist(b.x,b.z)<9&&!a.sd){a.sd=1;say('🐐 Бе-е-е! Белла зовёт с крыши')}}}
  if(a.st===1&&b&&qDist(b.x,b.z)>24){b.x=p.x+1;b.z=p.z+1;b.y=p.y+1;b.vy=0}},// left behind: catches up
 slow(a){const b=qMob('bella');
  if(a.st===0&&!b&&qDist(a.r[0],a.r[1])<45){spawnMob(GOAT,a.r[0]+.5,a.r[2]+.1,a.r[1]+.5,'bella');return}
  if(a.st===1&&!b){spawnMob(GOAT,p.x+1,p.y+.5,p.z+1,'bella');mobs[mobs.length-1].fol=true;return}
  const[px,pz]=qPen(qV());if(a.st===1&&Math.hypot(b.x-px-.5,b.z-pz-.5)<5){a.st=2;b.fol=false;b.home=[px,pz];b.hr=3;snd(700,.1);say('🐐 Белла дома! Расскажи Арсену');qJournal()}},
 talk(a,vk,m){
  if(vk==='bella'&&m){
   if(a.st===0){if(Math.hypot(m.x-p.x,m.z-p.z)>3.5||Math.abs(p.y-m.y)>2.2){qSay('🐐 Белла','Бе-е-е! 🐐 Я застряла на крыше! Построй лесенку из блоков и подойди ко мне поближе.',[['Построю!',qBack]]);return true}
    qSay('🐐 Белла','Бе-е! 🐐 Наконец-то! Я спрыгну вниз и пойду за тобой!',[['🐐 Пойдём домой!',()=>{a.st=1;m.fol=true;m.home=null;m.vy=6;snd(520,.1);setTimeout(()=>snd(390,.15),150);qJournal();qBack()}]]);return true}
   if(a.st===1){qSay('🐐 Белла','Бе-е! 🐐 Я иду за тобой, веди меня в загон.',[['Пойдём!',qBack]]);return true}}
  if(vk==='arsen'&&a.st===2){qWin(this,'Белла дома! Моя умница! Ты построила лесенку, как настоящий строитель 🧱 Держи подарок!',[[60,5],[eggId(2),1]]);return true}
  return false}});

// ---- Nino's kitten Murka sits at the top of a tall tree that is grown (once, at start) 24-42 blocks from the village
function qKitTree(a){const[vx,vz]=qV();let best=null;
 const want=(r0,r1,slope,free)=>{for(let t=0;t<80&&!best;t++){const s=qSpot(vx,vz,r0,r1),g=qGround(s[0],s[1]);if(g<=SEA||g>H-16)continue;let ok=1;
  for(let dx=-2;dx<=2&&ok;dx++)for(let dz=-2;dz<=2&&ok;dz++){const y=qGround(s[0]+dx,s[1]+dz);if(y<=SEA||Math.abs(y-g)>slope)ok=0;else if(free)for(let k=1;k<=12;k++)if(get(s[0]+dx,g+k,s[1]+dz))ok=0}
  if(ok)best=[s[0],s[1],g]}};
 [[24,42,1,1],[18,60,1,1],[18,60,2,0],[60,90,2,0]].forEach(w=>{if(!best)want(...w)});// wider and looser, but never water
 if(!best){const g=qGround(vx+30,vz-30);best=[vx+30,vz-30,Math.max(g,SEA+1)]}
 const[x,z,g]=best;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let k=1;k<=12;k++)put(x+dx,g+k,z+dz,0);
 for(let k=1;k<=9;k++)put(x,g+k,z,7);// trunk 9 high
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(const k of[7,8])if(Math.abs(dx)+Math.abs(dz)<=3&&(dx||dz))put(x+dx,g+k,z+dz,6);
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(dx||dz)put(x+dx,g+9,z+dz,6);// the crown; the kitten sits on the trunk top
 a.tr=best;a.b=1;a.k=[x,z,g+10]}
qDef({id:'kitten',n:'Котёнок на дереве',who:'curly',
 ask:'Ой, беда! Мой котёнок Мурка 🐱 залез на самое высокое дерево и боится слезть! Построй из блоков лесенку или столб, залезь наверх и возьми его. Потом принеси мне! Только осторожно, не упади.',
 go:'Высокое дерево стоит за деревней — помощник покажет, а золотой столб будет виден издалека. Блоки для лесенки бери из сумки 🧱',
 start(a){qKitTree(a)},
 log:a=>a.st?'Отнеси котёнка Мурку Нино ⭐':'Залезь на высокое дерево 🌲 за котёнком Муркой 🐱 · Построй лесенку из блоков',
 goal:a=>a.st?qWho('curly'):{x:a.k[0]+.5,z:a.k[1]+.5,t:'🐱 Мурка на дереве'},
 want:a=>a.st?'curly':null,
 tick(a,dt){if(a.st){qObj('kitten',null);return}a.mt=(a.mt||0)-dt;const d=qDist(a.k[0]+.5,a.k[1]+.5);
  if(d<16&&a.mt<=0){a.mt=3+rnd()*3;snd(1100,.1);setTimeout(()=>snd(800,.18),120);if(d<8&&!a.sd){a.sd=1;say('🐱 Мяу! Мурка где-то высоко на дереве')}}
  qPickOne('kitten',a.k,'kitten',()=>{a.st=1;qJingle();say('🐱 Мурка прыгнула тебе на плечо! Неси её к Нино');qJournal()})},
 talk(a,vk){if(vk!=='curly'||!a.st)return false;qWin(this,'Мурка! Моя хорошая! 🐱 Спасибо, что достала её! Держи подарок.',[[60,5],[302,5]]);return true}});

// ---- speed mail: 3 letters to 3 neighbours in 2 minutes. Out of time: the letters come back, you can take the quest again
const QML=['arsen','bald','curly','arshak'];
qDef({id:'mail',n:'Почта на скорость',who:'straight',
 ask:'Давай играть в почтальонов! ✉ У меня три письма для трёх соседей. Отнеси их за 2 минуты ⏱ Если не успеешь, письма вернутся ко мне, и можно будет попробовать ещё раз. Согласна?',
 go:a=>'Вот письма для: '+a.r.map(k=>QN[k]).join(', ')+'. Время пошло! ⏱ Беги, толкай джойстик до самого края!',
 start(a){a.r=QML.slice().sort(()=>rnd()-.5).slice(0,3);a.g=[0,0,0];a.t=120},
 log:a=>a.st?'Все письма отнесены! Скажи Мариам ⭐':`Письма ✉ ${a.g.filter(Boolean).length} из 3 · ⏱ ${qClock(a.t)} · ещё: `+a.r.filter((k,i)=>!a.g[i]).map(k=>QN[k]).join(', '),
 goal(a){if(a.st)return qWho('straight');let b=null,bd=1e9;a.r.forEach((k,i)=>{if(a.g[i])return;const w=qWho(k),d=w?Math.hypot(w.x-p.x,w.z-p.z):1e9;if(d<bd){bd=d;b=Object.assign({},w,{t:'✉ '+QN[k]+' · ⏱ '+qClock(a.t)})}});return b},
 want:a=>a.st?'straight':null,
 tick(a,dt){if(a.st)return;const n=Math.ceil(a.t);a.t-=dt;
  if(a.t<=0){delete QS.a.mail;qTrFix();snd(200,.3);say('⏰ Время вышло! Письма вернулись к Мариам. Подойди к ней — попробуем ещё раз!');qJournal();return}
  if(Math.ceil(a.t)!==n&&(n===31||n===11)){snd(500,.12);say('⏱ Осталось '+(n-1)+' секунд!')}},
 talk(a,vk){if(vk==='straight'&&a.st){qWin(this,'Все три письма доставлены! Ты быстрая, как ветер 💨 Держи подарок!',[[60,6],[CAKE[0],1]]);return true}
  const i=a.r.indexOf(vk);if(i<0||a.st)return false;
  if(a.g[i])return false;// already delivered: let this villager's other quests work
  a.g[i]=1;if(a.g.every(Boolean))a.st=1;snd(900,.1);qJournal();
  qSay(QN[vk],a.st?'Письмо от Мариам! Ой, как приятно ✉ Это было последнее — беги скорее к Мариам!':'Письмо от Мариам! Ой, как приятно ✉ Спасибо! Беги к следующему, время идёт ⏱',[['Бегу!',qBack]]);return true}});
