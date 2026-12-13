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

// ================= step 3: fireflies, a crow with a key, a spider in the cellar =================
// ---- fireflies (Nino): at night glowing dots wander over a meadow and dodge a little. Touch 5 of them. By day they hide.
const QFN=7;
function qFFNew(a,k){const an=rnd()*6.28,r=rnd()*9,x=a.m[0]+.5+Math.cos(an)*r,z=a.m[1]+.5+Math.sin(an)*r,y=Math.max(qGround(Math.floor(x),Math.floor(z)),SEA)+1.6,o=qObj('firefly'+k,[Math.floor(x),Math.floor(z),y],'firefly');
 if(o)o.ff={x,y,z,tx:x,ty:y,tz:z,t:rnd()*6,nt:0}}
qDef({id:'firefly',n:'Светлячки',who:'curly',
 ask:'Ночью на лугу летают светлячки ✨ Они светятся, как маленькие фонарики! Поймай 5 штук в банку и принеси мне. Только ночью, днём они спят. Если сейчас день — поспи в кровати, и ночь настанет скорее 🛏',
 go:'Светлячки живут на лугу недалеко от деревни. Ночью они светятся — просто касайся их, они ловятся! Они немножко пугливые ✨',
 start(a){a.m=qSpot(...qV(),22,36);a.n=0},
 log:a=>a.st?'Отнеси банку светлячков ✨ Нино ⭐':isNight()?`Поймай светлячков ✨ ${a.n} из 5 · просто коснись их`:'Светлячки прилетят ночью 🌙 Поспи в кровати — и ночь настанет скорее',
 goal:a=>a.st?qWho('curly'):{x:a.m[0]+.5,z:a.m[1]+.5,t:isNight()?'✨ Луг светлячков':'✨ Луг светлячков (ночью)',r:14},
 want:a=>a.st?'curly':null,
 tick(a,dt){if(a.st||!isNight()){qObjDel('firefly');return}
  for(let k=0;k<QFN;k++){const o=QOB['firefly'+k];
   if(!o){if(qDist(a.m[0],a.m[1])<60&&rnd()<dt*2)qFFNew(a,k);continue}
   const f=o.ff;f.t+=dt;const dx=f.x-p.x,dz=f.z-p.z,hd=Math.hypot(dx,dz);
   if(Math.hypot(dx,f.y-(p.y+.9),dz)<1.3){qObjDel('firefly'+k);a.n++;snd(1300,.08);setTimeout(()=>snd(1700,.08),80);
    if(a.n>=5){a.st=1;qObjDel('firefly');qJingle();say('✨ Банка светлячков полная! Неси её Нино')}else say('✨ Светлячок в банке! '+a.n+' из 5');qJournal();return}
   if((f.nt-=dt)<=0||Math.hypot(f.tx-f.x,f.tz-f.z)<.5){f.nt=2+rnd()*3;const an=rnd()*6.28,r=rnd()*10;f.tx=a.m[0]+.5+Math.cos(an)*r;f.tz=a.m[1]+.5+Math.sin(an)*r;f.ty=Math.max(qGround(Math.floor(f.tx),Math.floor(f.tz)),SEA)+1.3+rnd()*1.5}
   let vx=f.tx-f.x,vz=f.tz-f.z;const vl=Math.hypot(vx,vz)||1;vx=vx/vl*1.1;vz=vz/vl*1.1;
   if(hd<4&&hd>.01){vx=dx/hd*2.4;vz=dz/hd*2.4}// dodges when you come close, but slower than you walk
   f.x+=vx*dt;f.z+=vz*dt;const cx=f.x-a.m[0]-.5,cz=f.z-a.m[1]-.5,cd=Math.hypot(cx,cz);if(cd>13){f.x=a.m[0]+.5+cx/cd*13;f.z=a.m[1]+.5+cz/cd*13}
   f.y+=(f.ty-f.y)*Math.min(1,dt*.8);const y=f.y+Math.sin(f.t*3)*.15;o.b=y;o.g.position.set(f.x,y,f.z);o.g.userData.sp.material.opacity=.65+.35*Math.sin(f.t*5+k*1.7)}},
 talk(a,vk){if(vk!=='curly'||!a.st)return false;qWin(this,'Целая банка светлячков! ✨ Как красиво светится! Спасибо, ты настоящая ловкая охотница. Держи подарок!',[[60,6],[XB.torch,8]]);return true}});

// ---- the crow (Vano): a crow with a key flies from perch to perch (a roof, a tree, a post). 4 times you catch up and it flies on; then it is tired and drops the key
function qTop(x,z){for(let y=H-1;y>0;y--)if(get(x,y,z))return y;return 0}
function qPerches(){const[vx,vz]=qV(),h=qVH(),P=[];
 for(let t=0;t<400&&P.length<4;t++){const x=vx-34+Math.floor(rnd()*69),z=vz-22+Math.floor(rnd()*34),y=qTop(x,z);// something tall: a roof, a tree, a post
  if(y>=h+2&&y<h+16&&get(x,y,z)!==9&&P.every(q=>Math.hypot(q[0]-x,q[1]-z)>=8))P.push([x,z,y+1])}
 while(P.length<4){const s=qVSpot();P.push([s[0],s[1],s[2]+3])}// (nothing tall found: a little above the ground)
 let low=qVSpot();for(let t=0;t<12&&Math.hypot(low[0]-P[3][0],low[1]-P[3][1])<8;t++)low=qVSpot();P.push(low);return P}// the last perch is on the ground: the key falls there
function qCrowGo(o,x,y,z,gone){o.fl={x0:o.cx,y0:o.cy,z0:o.cz,x1:x,y1:y,z1:z,t:0,T:Math.max(1.4,Math.hypot(x-o.cx,z-o.cz)/6),gone}}
function qCrowFly(o,dt){const f=o.fl,w=o.g.userData.w;let land=false;
 if(f){f.t+=dt;const u=Math.min(1,f.t/f.T),s=u*u*(3-2*u),fl=Math.sin(f.t*28)*.9;o.cx=f.x0+(f.x1-f.x0)*s;o.cz=f.z0+(f.z1-f.z0)*s;o.cy=f.y0+(f.y1-f.y0)*s+Math.sin(u*Math.PI)*2.2;
  o.g.rotation.y=Math.atan2(-(f.z1-f.z0),f.x1-f.x0);w[0].rotation.x=-fl;w[1].rotation.x=fl;if(u>=1){land=true;w[0].rotation.x=w[1].rotation.x=0}}
 else o.g.rotation.y=Math.atan2(-(p.z-o.cz),p.x-o.cx);// sitting: looks at you
 o.b=o.cy;o.g.position.set(o.cx,o.cy,o.cz);return land}
function qCrowDrop(a,o){a.k=a.P[4].slice(0,3);a.st=1;o.g.userData.key.visible=false;snd(250,.2);setTimeout(()=>snd(500,.15),200);say('🗝 Ворона устала и уронила ключ! Подбери его');qJournal();qCrowGo(o,o.cx+25,o.cy+22,o.cz+10,1)}// then it flies away
qDef({id:'crow',n:'Ключ и ворона',who:'bald',
 ask:'Беда! Ворона 🐦‍⬛ утащила мой ключ 🗝 и теперь летает по деревне с крыши на крышу! Догони её. Только она хитрая: когда подойдёшь близко, она улетит. Но она устанет, и тогда уронит ключ. Поможешь?',
 go:'Ворона сидит где-то повыше: на крыше, дереве или столбике. Помощник её видит! Подходи поближе — она каркнет и перелетит 🐦‍⬛',
 start(a){a.P=qPerches();a.pi=0;a.c=0},
 log:a=>a.st===0?`Догони ворону 🐦‍⬛ с ключом — подойди к ней поближе: ${a.c} из 4`:a.st===1?'Ворона устала и уронила ключ 🗝 Подбери его!':'Отнеси ключ 🗝 дяде Вано ⭐',
 goal(a){if(a.st===2)return qWho('bald');if(a.st===1)return{x:a.k[0]+.5,z:a.k[1]+.5,t:'🗝 Ключ на земле'};const o=QOB.crow,P=a.P[a.pi];return{x:o?o.cx:P[0]+.5,z:o?o.cz:P[1]+.5,t:'🐦‍⬛ Ворона с ключом'}},
 want:a=>a.st===2?'bald':null,
 tick(a,dt){let o=QOB.crow;
  if(!o&&a.st===0){const P=a.P[a.pi];o=qObj('crow',[P[0],P[1],P[2]],'crow');if(o){o.cx=P[0]+.5;o.cy=P[2];o.cz=P[1]+.5}}
  if(o){const land=qCrowFly(o,dt);
   if(land){const f=o.fl;o.fl=null;if(f.gone){qObjDel('crow');o=null}
    else if(a.pi===4)qCrowDrop(a,o)}
   else if(!o.fl&&a.st===0&&a.pi===4)qCrowDrop(a,o);// (saved while it was flying to the last perch)
   else if(!o.fl&&a.st===0&&Math.hypot(p.x-o.cx,p.z-o.cz)<3.2&&Math.abs(p.y-o.cy)<9){a.c++;a.pi++;const P=a.P[a.pi];snd(300,.15);setTimeout(()=>snd(260,.2),180);say(a.c<4?'🐦‍⬛ Кар-р! Ворона перелетает дальше':'🐦‍⬛ Кар... Ворона уже совсем устала');qCrowGo(o,P[0]+.5,P[2],P[1]+.5);qJournal()}}
  if(a.st===1)qPickOne('crowkey',a.k,'key',()=>{a.st=2;qJingle();say('🗝 Ты подняла ключ! Неси его дяде Вано');qJournal()})},
 talk(a,vk){if(vk!=='bald'||a.st!==2)return false;qWin(this,'Мой ключ! 🗝 Спасибо! А эта ворона — хитрюга. Держи подарок!',[[60,8],[302,5]]);return true}});

// ---- the spider in grandpa Arshak's cellar: a room is dug under his garden once, at start (6x5, 3 high, a stair down)
const qCel=()=>[qV()[0]-23,qV()[1]-8,qVH()];// west x, north z, ground height of the cellar (the stair is its west column)
function qCellar(){const[x0,z0,h]=qCel();
 for(let x=x0-1;x<=x0+6;x++)for(let z=z0-1;z<=z0+5;z++)for(let y=h-4;y<=h-1;y++){const inside=x>=x0&&x<=x0+5&&z>=z0&&z<=z0+4&&y>=h-3;if(inside)put(x,y,z,0);else if(!get(x,y,z))put(x,y,z,3)}// room inside, solid walls around
 for(let x=x0+1;x<=x0+5;x++)for(let z=z0;z<=z0+4;z++)if(!get(x,h,z))put(x,h,z,3);// a solid ceiling
 for(let z=z0;z<=z0+2;z++){put(x0,h,z,0);put(x0,h+1,z,0);put(x0,h-1-(z-z0),z,3)}}// the stair: 3 steps down along the west wall, a hole in the garden
function qSpiderLabel(m){const c=document.createElement('canvas');c.width=256;c.height=40;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,0,256,40);x.fillStyle='#ffd0d0';x.font='bold 26px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🕷 Большой паук',128,21);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(1.6/m.sc,.25/m.sc,1);s.position.set(0,(m.hh+.8)/m.sc,0);m.g.add(s)}
qDef({id:'spider',n:'Паук в подвале',who:'arshak',
 ask:'Ой, внученька, беда! В моём подвале поселился огромный паук 🕷 Я не могу достать картошку 🥔 Прогонишь его? Возьми меч и спустись по лесенке: вход — дырка в грядках у моего маленького домика. Там темно, будь смелой!',
 go:'Паук сидит внизу, в подвале. Помощник покажет вход. Побей паука мечом 🗡 — он большой, придётся ударить много раз!',
 start(a){qCellar();a.b=1;a.hp=30},
 log:a=>a.st?'Паука больше нет! Скажи дедушке Аршаку ⭐':'Прогони «🕷 Большой паук» из подвала дедушки Аршака 🗡 Вход — лесенка вниз у его домика',
 goal(a){if(a.st)return qWho('arshak');const[x,z]=qCel();return{x:x+.5,z:z+.5,t:'🕷 Подвал дедушки Аршака'}},
 want:a=>a.st?'arshak':null,
 slow(a){if(a.st)return;const[x0,z0,h]=qCel();let m=qMob('bigspider');
  if(!m){if(qDist(x0,z0)<50&&get(x0+3,h-4,z0+2)){spawnMob(8,x0+3.5,h-2.9,z0+2.5,'bigspider');m=mobs[mobs.length-1];m.sc=1.7;m.g.scale.set(1.7,1.7,1.7);m.r*=1.7;m.hh*=1.7;m.hp=a.hp||30;m.home=[x0+3.5,z0+2.5];m.hr=2;qSpiderLabel(m)}return}
  a.hp=m.hp},
 tick(a){if(a.st)return;const m=qMob('bigspider');if(!m)return;const[x0,z0,h]=qCel();// it never leaves the cellar (and keeps off the stair)
  m.x=Math.min(Math.max(m.x,x0+1+m.r),x0+6-m.r);m.z=Math.min(Math.max(m.z,z0+m.r),z0+5-m.r);if(m.y>h-1.5||m.y<h-4){m.y=h-2.9;m.vy=0}},
 kill(a,m){if(a.st||m.vk!=='bigspider')return;a.st=1;qJingle();say('🕷 Большой паук побеждён! Расскажи дедушке Аршаку');qJournal()},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,'Паук ещё в подвале 🕷 Вход — дырка в грядках у моего маленького домика. Возьми меч, внученька!',[['Иду!',qBack]]);return true}
  qWin(this,'Ай да молодец! Паука больше нет, картошка спасена 🥔 Держи рубиновый меч ⚔',[[TOOL0+20,1],[60,5]]);return true}});
