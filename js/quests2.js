// js/quests2.js: step 3 and 4 quests of Manglisi (uncle Vano, and more in later tasks). Same format as quests.js (see its header).
// Things built in the world (a spring...) are built once, at start, and remembered in the quest state (a.b).

// ================= uncle Vano: riddles, a spring, an echo =================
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
 qAsk(QN.arshak,qs,0,()=>qWin(QD.griddle,'Все семь! 🧠 Ты умнее меня самого! Держи алмазный топор 🪓',[[TOOL0+17,1]]),
  ()=>qSay(QN.arshak,'Ай, ошибка! 🙈 Ничего, и у старика бывает. Начнём сначала? Загадки будут другие!',[['🔁 Ещё раз',qGriddle],['Потом',qBack]]))}
qDef({id:'griddle',n:'Загадки дяди Вано',who:'arshak',
 ask:'Здравствуй, девочка! Я дядя Вано, я знаю очень хитрые загадки 🧠 Отгадаешь 7 подряд — получишь хороший подарок. Но если ошибёшься, начнём сначала! Попробуешь?',
 start(){qGriddle()},log:()=>'Отгадай 7 загадок дяди Вано подряд 🧩',goal:()=>qWho('arshak'),want:()=>'arshak',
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
   const y=qGround(x,z);if(y>SEA+1&&y<H-6&&(!best||y>best[2])&&qFreeLand(x-1,z-1,x+1,z+2))best=[x,z,y]}
  if(!best){const s=qSpot(vx,vz,30,50);best=[s[0],s[1],qGround(...s)]}
  for(let it=0,mv=1;it<8&&mv;it++){mv=0;const[bx,bz]=best;// climb to the top of the hill: no higher ground within 4 blocks, so the spring really is "near the summit"
   for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const x=bx+i,z=bz+j,d=Math.hypot(x-vx,z-vz);if(d<30||d>60||Math.abs(z-vz)<19&&Math.abs(x-vx)<33)continue;const y=qGround(x,z);if(y>best[2]&&y<H-6&&qFreeLand(x-1,z-1,x+1,z+2)){best=[x,z,y];mv=1}}}
  a.s=best;a.c=qArea(best,20);a.b=1;const[x,z,g]=best;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let y=g+1;y<=g+3;y++)put(x+i,y,z+j,0);// clear the spot, then a stone ring with water in the middle
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(i||j){put(x+i,g,z+j,3);put(x+i,g+1,z+j,3)}else put(x,g,z,9)}
  put(x,g+2,z+1,3);put(x,g+1,z+2,3);// the rock the water comes from
  qRemesh(x-1,z-1,x+1,z+2);qBB(x-1,z-1,x+1,z+2)},
 log:a=>a.st?'Отнеси кувшин родниковой воды 💧 дяде Вано ⭐':'Найди родник 💧 Иди туда, куда показал Вано',
 goal:a=>a.st?qWho('arshak'):{x:a.c[0]+.5,z:a.c[1]+.5,t:'💧 Родник где-то тут',r:20},
 want:a=>a.st?'arshak':null,
 tick(a){if(!a.st&&qDist(a.s[0]+.5,a.s[1]+.5)<2.8&&Math.abs(p.y-a.s[2]-1)<3){a.st=1;qJingle();say('💧 Ты набрала кувшин родниковой воды!');qJournal()}},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,qSpringWords(a),[['Найду!',qBack]]);return true}
  qWin(this,'Ах, какая вода! Холодная, сладкая 💧 Вот тебе подарок — лопата, чтобы копать колодцы!',[[TOOL0+19,1]]);return true}});

// the echo: stand on the highest hill near the village and shout
function qPeak(){const[vx,vz]=qV();let b=null;const out=(x,z)=>Math.abs(z-vz)<22&&Math.abs(x-vx)<36||Math.hypot(x-vx,z-vz)>80,tryAt=(x,z)=>{if(out(x,z))return;const y=qGround(x,z);if(y>SEA&&(!b||y>b[2]))b=[x,z,y]};
 for(let x=vx-80;x<=vx+80;x+=2)for(let z=vz-80;z<=vz+80;z+=2)tryAt(x,z);// a fine grid, so a narrow higher hill is not missed
 if(b){const[cx,cz]=b;for(let x=cx-6;x<=cx+6;x++)for(let z=cz-6;z<=cz+6;z++)tryAt(x,z)}return b||[vx+40,vz-40,qGround(vx+40,vz-40)]}
function qEcho(){say('⛰ Ты крикнула: «Э-ге-гей!»');snd(660,.25);setTimeout(()=>snd(880,.3),180);
 [[1300,'🔊 …э-ге-гей!',.6],[2500,'🔉 …э-ге-гей…',.35],[3700,'🔈 …гей…',.18]].forEach(([t,s,k])=>setTimeout(()=>{const o=VOL;VOL=o*k;snd(660,.25);setTimeout(()=>snd(880,.3),180);setTimeout(()=>VOL=o,600);say(s)},t));
 setTimeout(()=>say('🌄 Отсюда видно всю деревню и далёкие холмы! Как красиво. Пора рассказать дяде Вано.'),5000)}
qDef({id:'echo',n:'Эхо',who:'arshak',
 ask:'Знаешь, девочка, есть в округе самая высокая горка ⛰ Когда я был молодой, я кричал оттуда, и мне отвечало эхо! Заберись на самую вершину и крикни — а потом расскажи мне, как оно отозвалось. Согласна?',
 go:'Горку видно издалека — помощник покажет и поставит золотой столб. Залезай на самый верх! ⛰',
 start(a){a.e=qPeak()},
 log:a=>a.st?'Расскажи дяде Вано про эхо ⭐':'Забирайся на самую высокую горку ⛰ и кричи с вершины'+(qDist(a.e[0]+.5,a.e[1]+.5)<30?' · '+qHot(qDist(a.e[0]+.5,a.e[1]+.5)):''),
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
   const bd=qA('bday'),hint=bd&&bd.p[3][3]===0;// Nastya's birthday still needs Bella's hint
   if(a.st===0){if(Math.hypot(m.x-p.x,m.z-p.z)>3.5||Math.abs(p.y-m.y)>2.2){if(hint)return false;qSay('🐐 Белла','Бе-е-е! 🐐 Я застряла на крыше! Построй лесенку из блоков и подойди ко мне поближе.',[['Построю!',qBack]]);return true}
    qSay('🐐 Белла','Бе-е! 🐐 Наконец-то! Я спрыгну вниз и пойду за тобой!',[['🐐 Пойдём домой!',()=>{a.st=1;m.fol=true;m.home=null;m.vy=6;snd(520,.1);setTimeout(()=>snd(390,.15),150);qJournal();qBack()}]]);return true}
   if(a.st===1){if(hint)return false;qSay('🐐 Белла','Бе-е! 🐐 Я иду за тобой, веди меня в загон.',[['Пойдём!',qBack]]);return true}}
  if(vk==='arsen'&&a.st===2){qWin(this,'Белла дома! Моя умница! Ты построила лесенку, как настоящий строитель 🧱 Держи подарок!',[[60,5],[eggId(2),1]]);return true}
  return false}});

// ---- Alice's kitten Murka sits at the top of a tall tree that is grown (once, at start) 24-42 blocks from the village
function qKitTree(a){const[vx,vz]=qV();let best=null;
 const want=(r0,r1,slope,free)=>{for(let t=0;t<80&&!best;t++){const s=qSpot(vx,vz,r0,r1),g=qGround(s[0],s[1]);if(g<=SEA||g>H-16)continue;let ok=1;
  for(let dx=-2;dx<=2&&ok;dx++)for(let dz=-2;dz<=2&&ok;dz++){const y=qGround(s[0]+dx,s[1]+dz);if(y<=SEA||Math.abs(y-g)>slope)ok=0;else if(free)for(let k=1;k<=12;k++)if(get(s[0]+dx,g+k,s[1]+dz))ok=0}
  if(ok&&qFreeLand(s[0]-2,s[1]-2,s[0]+2,s[1]+2))best=[s[0],s[1],g]}};
 [[24,42,1,1],[18,60,1,1],[18,60,2,0],[60,90,2,0]].forEach(w=>{if(!best)want(...w)});// wider and looser, but never water
 if(!best){const g=qGround(vx+30,vz-30);best=[vx+30,vz-30,Math.max(g,SEA+1)]}
 const[x,z,g]=best;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let k=1;k<=12;k++)put(x+dx,g+k,z+dz,0);
 for(let k=1;k<=9;k++)put(x,g+k,z,7);// trunk 9 high
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(const k of[7,8])if(Math.abs(dx)+Math.abs(dz)<=3&&(dx||dz))put(x+dx,g+k,z+dz,6);
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(dx||dz)put(x+dx,g+9,z+dz,6);// the crown; the kitten sits on the trunk top
 qRemesh(x-2,z-2,x+2,z+2);qBB(x-2,z-2,x+2,z+2);a.tr=best;a.b=1;a.k=[x,z,g+10]}
qDef({id:'kitten',n:'Котёнок на дереве',who:'curly',
 ask:'Ой, беда! Мой котёнок Мурка 🐱 залез на самое высокое дерево и боится слезть! Построй из блоков лесенку или столб, залезь наверх и возьми его. Потом принеси мне! Только осторожно, не упади.',
 go:'Высокое дерево стоит за деревней — помощник покажет, а золотой столб будет виден издалека. Блоки для лесенки бери из сумки 🧱',
 start(a){qKitTree(a)},
 log:a=>a.st?'Отнеси котёнка Мурку Алисе ⭐':'Залезь на высокое дерево 🌲 за котёнком Муркой 🐱 · Построй лесенку из блоков',
 goal:a=>a.st?qWho('curly'):{x:a.k[0]+.5,z:a.k[1]+.5,t:'🐱 Мурка на дереве'},
 want:a=>a.st?'curly':null,
 tick(a,dt){if(a.st){qObj('kitten',null);return}a.mt=(a.mt||0)-dt;const d=qDist(a.k[0]+.5,a.k[1]+.5);
  if(d<16&&a.mt<=0){a.mt=3+rnd()*3;snd(1100,.1);setTimeout(()=>snd(800,.18),120);if(d<8&&!a.sd){a.sd=1;say('🐱 Мяу! Мурка где-то высоко на дереве')}}
  qPickOne('kitten',a.k,'kitten',()=>{a.st=1;qJingle();say('🐱 Мурка прыгнула тебе на плечо! Неси её к Алисе');qJournal()})},
 talk(a,vk){if(vk!=='curly'||!a.st)return false;qWin(this,'Мурка! Моя хорошая! 🐱 Спасибо, что достала её! Держи подарок.',[[60,5],[302,5]]);return true}});

// ---- speed mail: 3 letters to 3 neighbours in 2 minutes. Out of time: the letters come back, you can take the quest again
const QML=['arsen','bald','curly','arshak'];
qDef({id:'mail',n:'Почта на скорость',who:'straight',pri:1,// pri: timed, so its taps come before other quests'
 ask:'Давай играть в почтальонов! ✉ У меня три письма для трёх соседей. Отнеси их за 2 минуты ⏱ Если не успеешь, письма вернутся ко мне, и можно будет попробовать ещё раз. Согласна?',
 go:a=>'Вот письма для: '+a.r.map(k=>QN[k]).join(', ')+'. Время пошло! ⏱ Беги, толкай джойстик до самого края!',
 start(a){a.r=QML.slice().sort(()=>rnd()-.5).slice(0,3);a.g=[0,0,0];a.t=120},
 log:a=>a.st?'Все письма отнесены! Скажи Насте ⭐':`Письма ✉ ${a.g.filter(Boolean).length} из 3 · ⏱ ${qClock(a.t)} · ещё: `+a.r.filter((k,i)=>!a.g[i]).map(k=>QN[k]).join(', '),
 goal(a){if(a.st)return qWho('straight');let b=null,bd=1e9;a.r.forEach((k,i)=>{if(a.g[i])return;const w=qWho(k),d=w?Math.hypot(w.x-p.x,w.z-p.z):1e9;if(d<bd){bd=d;b=Object.assign({},w,{t:'✉ '+QN[k]+' · ⏱ '+qClock(a.t)})}});return b},
 want:a=>a.st?'straight':a.r.filter((k,i)=>!a.g[i]),
 tick(a,dt){if(a.st)return;const n=Math.ceil(a.t);a.t-=dt;
  if(a.t<=0){delete QS.a.mail;qTrFix();snd(200,.3);say('⏰ Время вышло! Письма вернулись к Насте. Подойди к ней — попробуем ещё раз!');qJournal();return}
  if(Math.ceil(a.t)!==n&&(n===31||n===11)){snd(500,.12);say('⏱ Осталось '+(n-1)+' секунд!')}},
 talk(a,vk){if(vk==='straight'&&a.st){qWin(this,'Все три письма доставлены! Ты быстрая, как ветер 💨 Держи подарок!',[[60,6],[CAKE[0],1]]);return true}
  const i=a.r.indexOf(vk);if(i<0||a.st)return false;
  if(a.g[i])return false;// already delivered: let this villager's other quests work
  a.g[i]=1;if(a.g.every(Boolean))a.st=1;snd(900,.1);qJournal();
  qSay(QN[vk],a.st?'Письмо от Насти! Ой, как приятно ✉ Это было последнее — беги скорее к Насте!':'Письмо от Насти! Ой, как приятно ✉ Спасибо! Беги к следующему, время идёт ⏱',[['Бегу!',qBack]]);return true}});

// ================= step 3: fireflies, a crow with a key, a spider in the cellar =================
// ---- fireflies (Alice): at night glowing dots wander over a meadow and dodge a little. Touch 5 of them. By day they hide.
const QFN=7;
function qFFNew(a,k){const an=rnd()*6.28,r=rnd()*9,x=a.m[0]+.5+Math.cos(an)*r,z=a.m[1]+.5+Math.sin(an)*r,y=Math.max(qGround(Math.floor(x),Math.floor(z)),SEA)+1.6;if(Math.hypot(x-p.x,z-p.z)<3.5)return;/* never pops up right on you (it would be caught at once) */const o=qObj('firefly'+k,[Math.floor(x),Math.floor(z),y],'firefly');
 if(o)o.ff={x,y,z,tx:x,ty:y,tz:z,t:rnd()*6,nt:0}}
qDef({id:'firefly',n:'Светлячки',who:'curly',
 ask:()=>'Ночью на лугу летают светлячки ✨ Они светятся, как маленькие фонарики! Поймай 5 штук в банку и принеси мне. Только ночью, днём они спят. '+qNightTip(),
 go:'Светлячки живут на лугу недалеко от деревни. Ночью они светятся — просто касайся их, они ловятся! Они немножко пугливые ✨',
 start(a){a.m=qSpot(...qV(),22,36);a.n=0},
 log:a=>a.st?'Отнеси банку светлячков ✨ Алисе ⭐':isNight()?`Поймай светлячков ✨ ${a.n} из 5 · просто коснись их`:'Светлячки прилетят ночью 🌙 '+qNightTip(),
 goal:a=>a.st?qWho('curly'):{x:a.m[0]+.5,z:a.m[1]+.5,t:isNight()?'✨ Луг светлячков':'✨ Луг светлячков (ночью)',r:14},
 want:a=>a.st?'curly':null,
 tick(a,dt){if(a.st||!isNight()){qObjDel('firefly');return}
  for(let k=0;k<QFN;k++){const o=QOB['firefly'+k];
   if(!o){if(qDist(a.m[0],a.m[1])<60&&rnd()<dt*2)qFFNew(a,k);continue}
   const f=o.ff;f.t+=dt;const dx=f.x-p.x,dz=f.z-p.z,hd=Math.hypot(dx,dz);
   if(Math.hypot(dx,f.y-(p.y+.9),dz)<1.3){qObjDel('firefly'+k);a.n++;snd(1300,.08);setTimeout(()=>snd(1700,.08),80);
    if(a.n>=5){a.st=1;qObjDel('firefly');qJingle();say('✨ Банка светлячков полная! Неси её Алисе')}else say('✨ Светлячок в банке! '+a.n+' из 5');qJournal();return}
   if((f.nt-=dt)<=0||Math.hypot(f.tx-f.x,f.tz-f.z)<.5){f.nt=2+rnd()*3;const an=rnd()*6.28,r=rnd()*10;f.tx=a.m[0]+.5+Math.cos(an)*r;f.tz=a.m[1]+.5+Math.sin(an)*r;f.ty=Math.max(qGround(Math.floor(f.tx),Math.floor(f.tz)),SEA)+1.3+rnd()*1.5}
   let vx=f.tx-f.x,vz=f.tz-f.z;const vl=Math.hypot(vx,vz)||1;vx=vx/vl*1.1;vz=vz/vl*1.1;
   if(hd<4&&hd>.01){vx=dx/hd*2.4;vz=dz/hd*2.4}// dodges when you come close, but slower than you walk
   f.x+=vx*dt;f.z+=vz*dt;const cx=f.x-a.m[0]-.5,cz=f.z-a.m[1]-.5,cd=Math.hypot(cx,cz);if(cd>13){f.x=a.m[0]+.5+cx/cd*13;f.z=a.m[1]+.5+cz/cd*13}
   f.y+=(f.ty-f.y)*Math.min(1,dt*.8);const y=f.y+Math.sin(f.t*3)*.15;o.b=y;o.g.position.set(f.x,y,f.z);o.g.userData.sp.material.opacity=.65+.35*Math.sin(f.t*5+k*1.7)}},
 talk(a,vk){if(vk!=='curly'||!a.st)return false;qWin(this,'Целая банка светлячков! ✨ Как красиво светится! Спасибо, ты настоящая ловкая охотница. Держи подарок!',[[60,6],[XB.torch,8]]);return true}});

// ---- the crow (grandpa Arshak): a crow with a key flies from perch to perch (a roof, a tree, a post). 4 times you catch up and it flies on; then it is tired and drops the key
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
 log:a=>a.st===0?`Догони ворону 🐦‍⬛ с ключом — подойди к ней поближе: ${a.c} из 4`:a.st===1?'Ворона устала и уронила ключ 🗝 Подбери его!':'Отнеси ключ 🗝 дедушке Аршаку ⭐',
 goal(a){if(a.st===2)return qWho('bald');if(a.st===1)return{x:a.k[0]+.5,z:a.k[1]+.5,t:'🗝 Ключ на земле'};const o=QOB.crow,P=a.P[a.pi];return{x:o?o.cx:P[0]+.5,z:o?o.cz:P[1]+.5,t:'🐦‍⬛ Ворона с ключом'}},
 want:a=>a.st===2?'bald':null,
 tick(a,dt){let o=QOB.crow;
  if(!o&&a.st===0){const P=a.P[a.pi];o=qObj('crow',[P[0],P[1],P[2]],'crow');if(o){o.cx=P[0]+.5;o.cy=P[2];o.cz=P[1]+.5}}
  if(o){const land=qCrowFly(o,dt);
   if(land){const f=o.fl;o.fl=null;if(f.gone){qObjDel('crow');o=null}
    else if(a.pi===4)qCrowDrop(a,o)}
   else if(!o.fl&&a.st===0&&a.pi===4)qCrowDrop(a,o);// (saved while it was flying to the last perch)
   else if(!o.fl&&a.st===0&&Math.hypot(p.x-o.cx,p.z-o.cz)<3.2&&Math.abs(p.y-o.cy)<9){a.c++;a.pi++;const P=a.P[a.pi];snd(300,.15);setTimeout(()=>snd(260,.2),180);say(a.c<4?'🐦‍⬛ Кар-р! Ворона перелетает дальше':'🐦‍⬛ Кар... Ворона уже совсем устала');qCrowGo(o,P[0]+.5,P[2],P[1]+.5);qJournal()}}
  if(a.st===1)qPickOne('crowkey',a.k,'key',()=>{a.st=2;qJingle();say('🗝 Ты подняла ключ! Неси его дедушке Аршаку');qJournal()})},
 talk(a,vk){if(vk!=='bald'||a.st!==2)return false;qWin(this,'Мой ключ! 🗝 Спасибо! А эта ворона — хитрюга. Держи подарок!',[[60,8],[302,5]]);return true}});

// ---- the spider in uncle Vano's cellar: a room is dug under his garden once, at start (6x5, 3 high, a stair down)
const qCel=()=>[qV()[0]-23,qV()[1]-8,qVH()];// west x, north z, ground height of the cellar (the stair is its west column)
function qCellar(){const[x0,z0,h]=qCel();
 for(let x=x0-1;x<=x0+6;x++)for(let z=z0-1;z<=z0+5;z++)for(let y=h-4;y<=h-1;y++){const inside=x>=x0&&x<=x0+5&&z>=z0&&z<=z0+4&&y>=h-3;if(inside)put(x,y,z,0);else if(!get(x,y,z))put(x,y,z,3)}// room inside, solid walls around
 for(let x=x0+1;x<=x0+5;x++)for(let z=z0;z<=z0+4;z++)if(!get(x,h,z))put(x,h,z,3);// a solid ceiling
 for(let z=z0;z<=z0+2;z++){put(x0,h,z,0);put(x0,h+1,z,0);put(x0,h-1-(z-z0),z,3)}// the stair: 3 steps down along the west wall, a hole in the garden
 qRemesh(x0-1,z0-1,x0+6,z0+5);qBB(x0-1,z0-1,x0+6,z0+5)}
function qSpiderLabel(m){const c=document.createElement('canvas');c.width=256;c.height=40;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,0,256,40);x.fillStyle='#ffd0d0';x.font='bold 26px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🕷 Большой паук',128,21);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(1.6/m.sc,.25/m.sc,1);s.position.set(0,(m.hh+.8)/m.sc,0);m.g.add(s)}
qDef({id:'spider',n:'Паук в подвале',who:'arshak',
 ask:'Ой, девочка, беда! В моём подвале поселился огромный паук 🕷 Я не могу достать картошку 🥔 Прогонишь его? Возьми меч и спустись по лесенке: вход — дырка в грядках у моего маленького домика. Там темно, будь смелой!',
 go:'Паук сидит внизу, в подвале. Помощник покажет вход. Побей паука мечом 🗡 — он большой, придётся ударить много раз!',
 start(a){qCellar();a.b=1;a.hp=30},
 log:a=>a.st?'Паука больше нет! Скажи дяде Вано ⭐':'Прогони «🕷 Большой паук» из подвала дяди Вано 🗡 Вход — лесенка вниз у его домика',
 goal(a){if(a.st)return qWho('arshak');const[x,z]=qCel();return{x:x+.5,z:z+.5,t:'🕷 Подвал дяди Вано'}},
 want:a=>a.st?'arshak':null,
 slow(a){if(a.st)return;const[x0,z0,h]=qCel();let m=qMob('bigspider');
  if(!m){if(qDist(x0,z0)<50&&get(x0+3,h-4,z0+2)){spawnMob(8,x0+3.5,h-2.9,z0+2.5,'bigspider');m=mobs[mobs.length-1];m.sc=1.7;m.g.scale.set(1.7,1.7,1.7);m.r*=1.7;m.hh*=1.7;m.hp=a.hp>0?a.hp:30;m.home=[x0+3.5,z0+2.5];m.hr=2;qSpiderLabel(m)}return}
  a.hp=m.hp},
 tick(a){if(a.st)return;const m=qMob('bigspider');if(!m)return;const[x0,z0,h]=qCel();// it never leaves the cellar (and keeps off the stair)
  m.x=Math.min(Math.max(m.x,x0+1+m.r),x0+6-m.r);m.z=Math.min(Math.max(m.z,z0+m.r),z0+5-m.r);if(m.y>h-1.5||m.y<h-4){m.y=h-2.9;m.vy=0}},
 kill(a,m){if(a.st||m.vk!=='bigspider')return;a.st=1;qJingle();say('🕷 Большой паук побеждён! Расскажи дяде Вано');qJournal()},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,'Паук ещё в подвале 🕷 Вход — дырка в грядках у моего маленького домика. Возьми меч, девочка!',[['Иду!',qBack]]);return true}
  qWin(this,'Ай да молодец! Паука больше нет, картошка спасена 🥔 Держи рубиновый меч ⚔',[[TOOL0+20,1],[60,5]]);return true}});

// ================= step 4: building quests (a bridge, a shed for Bella, a heart picture) and flowers =================
const qSol=t=>t&&t!==9&&!NOSOL[t],qFreeB=t=>!t||NOSOL[t]&&t!==9;// solid to stand on / free to walk through (water is neither)
// where you can stand at (x,z) near height y: 1 up, same or 1 down; floor solid, 2 free blocks above, no water
function qStand(x,z,y){for(const yy of[y+1,y,y-1])if(qSol(get(x,yy-1,z))&&qFreeB(get(x,yy,z))&&qFreeB(get(x,yy+1,z)))return yy;return-1}

// ---- 15: the bridge (arshak). A stream 2-6 wide is looked for near the village (it must be crossable along x); if there is none a channel is dug once
function qWaterFind(){const[vx,vz]=qV(),C=[];
 for(let x=vx-60;x<=vx+60;x+=2)for(let z=vz-60;z<=vz+60;z+=2){if(Math.abs(z-vz)<22&&Math.abs(x-vx)<36||qGround(x,z)!==-1)continue;
  let l=x,r=x;while(x-l<8&&qGround(l-1,z)===-1)l--;while(r-x<8&&qGround(r+1,z)===-1)r++;const xl=l-1,xr=r+1,w=xr-xl-1;if(w<2||w>6||C.some(c=>c[2]===z&&c[0]===xl))continue;
  let ok=Math.hypot(x-vx,z-vz)<66;for(let k=-2;k<=2&&ok;k++){const a=qGround(xl,z+k),b=qGround(xr,z+k);if(a<SEA||a>SEA+4||b<SEA||b>SEA+4)ok=0;for(let i=xl+1;i<xr&&ok;i++)if(qGround(i,z+k)!==-1)ok=0}
  if(ok)C.push([xl,xr,z])}
 return C.length?C[Math.floor(rnd()*C.length)]:null}
function qWaterDig(){const[vx,vz]=qV();let best=null;
 for(let t=0;t<60;t++){const[cx,cz]=qSpot(vx,vz,26,46);let lo=99,hi=0,bad=0;
  for(let x=cx-3;x<=cx+3;x++)for(let z=cz-7;z<=cz+6;z++){const y=qGround(x,z);if(y<=SEA)bad+=9;else{lo=Math.min(lo,y);hi=Math.max(hi,y);for(let k=1;k<=3;k++)if(get(x,y+k,z))bad++}}
  const sc=hi-lo+bad+(qInVill(cx-3,cz-7,cx+3,cz+6)?99:0);if(best&&sc>=best[0]||!qFreeLand(cx-3,cz-7,cx+3,cz+6))continue;best=[sc,cx,cz];if(sc<=1)break}
 if(!best)best=[0,...qSpot(vx,vz,26,46)];// (everything around is built over: any spot)
 const[,cx,cz]=best,L=qGround(cx,cz);
 for(let x=cx-3;x<=cx+3;x++)for(let z=cz-7;z<=cz+6;z++){const ch=Math.abs(x-cx)<=1,bank=Math.abs(x-cx)===2;if(!(ch||bank)||z<cz-6||z>cz+5)continue;
  const top=qGround(x,z);for(let y=L+1;y<=Math.max(top,L+4);y++)put(x,y,z,0);// clear the space above
  if(ch){put(x,L-2,z,2);put(x,L-1,z,9);put(x,L,z,9)}else{for(let y=Math.max(top,0)+1;y<L;y++)put(x,y,z,2);put(x,L,z,1)}}// water 2 deep; banks are grass at the same height
 qRemesh(cx-3,cz-7,cx+3,cz+6);qBB(cx-3,cz-7,cx+3,cz+6);return[cx-2,cx+2,cz,L]}
// does a box (+1 margin) touch the village rectangle (yards, houses, street)?
const qInVill=(x0,z0,x1,z1)=>{const[vx,vz]=qV();return x1+1>vx-33&&x0-1<vx+33&&z1+1>vz-19&&z0-1<vz+19};
function qBridgeScan(a){const[xl,xr,z]=a.w,seen=new Map(),q=[];let mx=xl;for(let k=-2;k<=2;k++){const s=qStand(xl,z+k,a.fa[2]);if(s>=0){q.push([xl,z+k,s]);seen.set(xl+','+(z+k),1)}}if(!q.length)return;// start from any standable bank cell near the flag
 while(q.length){const[x,zz,y]=q.pop();mx=Math.max(mx,x);if(x===xr){a.pr=xr-xl;return true}
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=zz+dz,k=nx+','+nz;if(nx<xl||nx>xr||Math.abs(nz-z)>2||seen.has(k))continue;seen.set(k,1);const ny=qStand(nx,nz,y);if(ny>=0)q.push([nx,nz,ny])}}
 a.pr=mx-xl;return false}
qDef({id:'bridge',n:'Мост',who:'arshak',
 ask:'За деревней течёт ручей 💧 А моста через него нет! Мне, старику, трудно ходить вокруг. Построй мост из блоков 🧱 от одного флажка до другого — я хочу ходить на ту сторону. Поможешь?',
 go:'Ручей — между двух флажков 🚩 Сделай дорожку из блоков от одного берега до другого. Строй по одному блоку вперёд, пока не дойдёшь! Блоки бери из сумки 🧱',
 start(a){let w=qWaterFind();
  if(!w){w=qWaterDig().slice(0,3);a.b=1}// a.b: dug by us
  a.w=w;a.fa=[w[0],w[2],qGround(w[0],w[2])+1];a.fb=[w[1],w[2],qGround(w[1],w[2])+1];a.pr=0},
 log:a=>a.st?'Мост готов! Расскажи дяде Вано ⭐':`Построй мост 🌉 через ручей: дорожка из блоков от флажка до флажка · готово ${Math.min(a.pr,a.w[1]-a.w[0]-1)} из ${a.w[1]-a.w[0]-1} клеток`,
 goal:a=>a.st?qWho('arshak'):{x:(a.w[0]+a.w[1])/2+.5,z:a.w[2]+.5,t:'🌉 Ручей без моста'},
 want:a=>a.st?'arshak':null,
 tick(a){if(a.st){qObjDel('bridge');return}qObj('bridge0',a.fa,'flag');qObj('bridge1',a.fb,'flag')},
 slow(a){if(a.st||qDist(a.w[0],a.w[2])>90)return;if(qBridgeScan(a)){a.st=1;qJingle();say('🌉 Мост готов! Расскажи дяде Вано');qJournal()}},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,'Ручей без моста 💧 Построй дорожку из блоков от одного флажка до другого. Сможешь перейти и не замочить ноги — значит, мост готов!',[['Строю!',qBack]]);return true}
  qWin(this,'Какой крепкий мост! 🌉 Теперь я хожу на ту сторону сухим. Ты настоящий строитель! Держи подарок.',[[60,8],[15,3]]);return true}});

// ---- 35: a shed for Bella (arsen). A 5x5 plot near her pen: walls 2 high (a 1-block gap for the door is fine), a roof over it
const qShed=a=>{const[x0,z0,g]=a.p,sol=(x,y,z)=>qSol(get(x,y,z));let w=0,r=0;
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){if((i%4===0||j%4===0)&&sol(x0+i,g+1,z0+j)&&sol(x0+i,g+2,z0+j))w++;if(sol(x0+i,g+3,z0+j)||sol(x0+i,g+4,z0+j))r++}return[w,r]};
qDef({id:'shed',n:'Домик для Беллы',who:'arsen',
 ask:'Зимой Белле холодно в загоне 🥶 Построй ей домик из блоков! Я отметил место четырьмя флажками 🚩 Нужны стены и крыша. Только оставь дырку для двери — Белла ведь не умеет открывать двери 🐐',
 go:'Домик — внутри четырёх флажков 🚩 Он 5 на 5 блоков. Стены в 2 блока высотой, дверь — одна дырка в стене, и крыша сверху. Блоки бери из сумки 🧱',
 start(a){const[px,pz]=qPen(qV());let best=null;
  for(let t=0;t<60;t++){const[x,z]=qSpot(px,pz,12,34);let lo=99,hi=0,bad=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++){const y=qGround(x+i,z+j);if(y<=SEA)bad+=9;else{lo=Math.min(lo,y);hi=Math.max(hi,y)}}
   const sc=hi-lo+bad+(qInVill(x,z,x+4,z+4)?99:0);if(best&&sc>=best[0]||!qFreeLand(x,z,x+4,z+4))continue;best=[sc,x,z];if(sc===0)break}
  if(!best)best=[0,...qSpot(px,pz,12,34)];// (everything around is built over: any spot)
  const[,x,z]=best,g=qGround(x+2,z+2);// level the plot once: clear it, fill holes, grass on top
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const t=qGround(x+i,z+j);for(let y=g+1;y<=Math.max(t,g+6);y++)put(x+i,y,z+j,0);for(let y=Math.max(t,0)+1;y<g;y++)put(x+i,y,z+j,2);put(x+i,g,z+j,1)}
  qRemesh(x,z,x+4,z+4);qBB(x,z,x+4,z+4);a.p=[x,z,g];a.b=1;a.n=[0,0]},
 log:a=>a.st?'Белла в домике! Расскажи Арсену ⭐':`Построй домик для Беллы 🏠 внутри 4 флажков: стены ${a.n[0]} из 16, крыша ${a.n[1]} из 25 (в стене оставь дырку-дверь)`,
 goal:a=>a.st?qWho('arsen'):{x:a.p[0]+2.5,z:a.p[1]+2.5,t:'🏠 Место для домика Беллы'},
 want:a=>a.st?'arsen':null,
 tick(a){if(a.st){qObjDel('shed');return}const[x,z,g]=a.p;[[-1,-1],[5,-1],[-1,5],[5,5]].forEach(([i,j],k)=>qObj('shed'+k,[x+i,z+j,g+1],'flag'))},
 slow(a){const[x,z,g]=a.p,b=qMob('bella');
  if(!a.st&&qDist(x,z)<90){a.n=qShed(a);if(a.n[0]>=15&&a.n[1]>=20){a.st=1;qJingle();say('🏠 Домик готов! Белла уже идёт внутрь')}}
  if(a.st&&b){b.home=[x+2.5,z+2.5];b.hr=1.2;b.fol=false;if(!a.in){a.in=1;b.x=x+2.5;b.z=z+2.5;b.y=g+1.2;b.vy=0;snd(520,.1);setTimeout(()=>snd(390,.15),150);say('🐐 Белла зашла в свой домик! Расскажи Арсену');qJournal()}}},
 talk(a,vk){if(vk!=='arsen'||!a.st)return false;qWin(this,'Какой тёплый домик! 🏠 Белла сразу легла спать. Спасибо, строитель! Держи подарок.',[[60,6],[eggId(3),1]]);return true}});

// ---- 27: the heart picture (straight, Nastya). 7x6 red blocks on the back wall of the green-roof two-storey house (any place on that wall)
const QHEART=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'],QHN=27,qRC={},
 qRed=t=>t>0&&(qRC[t]===undefined?qRC[t]=/^Красн/.test(nameOf(t)):qRC[t]);
const qHeartPic=()=>QHEART.map(r=>[...r].map(c=>c==='X'?'🟥':'⬜').join('')).join('\n');
// the heart may stand anywhere between the flags, from the ground up to the top of the gable
function qHeartCount(){const[vx,vz]=qV(),h=qVH(),hx=vx-7,zw=vz+12;let best=0;
 for(const z of[zw+1,zw])for(let ox=-2;ox<=4;ox++)for(let oy=1;oy<=7;oy++){let n=0;QHEART.forEach((row,r)=>{for(let c=0;c<7;c++)if(row[c]==='X'&&qRed(get(hx+ox+c,h+oy+5-r,z)))n++});best=Math.max(best,n)}return best}
qDef({id:'heart',n:'Картина',who:'straight',
 ask:'Хочу картину на стене 🖼 Сложи сердечко из красных блоков ❤ Вот такое:\n'+qHeartPic()+'\nСтена — задняя, во дворе двухэтажного дома с зелёной крышей. Красные блоки я дам. Сложишь?',
 go:'Вот сердечко ❤ (красные клетки — красные блоки):\n'+qHeartPic()+'\nСтавь блоки прямо у стены, во дворе дома с зелёной крышей. Между флажками 🚩 Можно в любом месте стены.',
 start(a){a.n=0;for(let i=0;i<QHN;i++)giveOrDrop(97)},
 log:a=>a.st?'Картина готова! Покажи Насте ⭐':`Сердечко из красных блоков ❤ на стене: ${a.n} из ${QHN}`,
 goal:a=>a.st?qWho('straight'):{x:qV()[0]-2.5,z:qV()[1]+13.5,t:'❤ Стена для картины'},
 want:a=>a.st?'straight':null,
 tick(a){if(a.st){qObjDel('heart');return}const[vx,vz]=qV(),h=qVH();qObj('heart0',[vx-9,vz+14,h+1],'flag');qObj('heart1',[vx+3,vz+14,h+1],'flag')},
 slow(a){if(a.st||qDist(...qV())>90)return;a.n=qHeartCount();if(a.n>=QHN){a.st=1;qJingle();say('❤ Сердечко готово! Покажи Насте');qJournal()}},
 talk(a,vk){if(vk!=='straight')return false;
  if(!a.st){qSay(QN.straight,'Сердечко из красных блоков ❤ на задней стене двухэтажного дома с зелёной крышей:\n'+qHeartPic(),[['Строю!',qBack]]);return true}
  qWin(this,'Ах, какое красивое сердечко! ❤ Это самая лучшая картина на свете! Держи подарок.',[[17,2],[60,4]]);return true}});

// ---- 33: eight different flowers around the village for Alice's mum (curly)
const QFL=[['ромашка','🌼','#ffffff'],['мак','🌺','#e02020'],['василёк','🔵','#3a5ae0'],['колокольчик','🔔','#8a5ad8'],['тюльпан','🌷','#ff8a20'],['одуванчик','🌻','#f0d020'],['фиалка','🪻','#5a2aa8'],['роза','🌹','#e0307a']];
qDef({id:'flowers',n:'Цветы',who:'curly',
 ask:'У мамы скоро праздник, и я хочу собрать ей букет 💐 Нужно 8 РАЗНЫХ цветов: ромашка, мак, василёк, колокольчик, тюльпан, одуванчик, фиалка и роза. Они растут на холмах вокруг деревни — в разные стороны. Поможешь найти?',
 go:'Цветы растут далеко от деревни, в разных сторонах. Помощник покажет, где искать ближайший. Просто подойди к цветку — и он твой 🌸',
 start(a){const[vx,vz]=qV(),a0=rnd()*6.28;a.f=QFL.map((_,k)=>{for(let t=0;t<60;t++){const an=a0+k*.785+(rnd()-.5)*.5,r=20+rnd()*50,x=Math.floor(vx+Math.cos(an)*r),z=Math.floor(vz+Math.sin(an)*r);
   if(Math.abs(z-vz)<20&&Math.abs(x-vx)<34||qGround(x,z)<SEA)continue;return[x,z,0]}const s=qSpot(vx,vz,24,60);return[s[0],s[1],0]});a.c=a.f.map(f=>qArea(f,10));a.n=0},
 log:a=>a.st?'Все 8 цветов собраны! Отнеси букет Алисе ⭐':`Собери 8 разных цветов 💐: ${a.n} из 8 · ещё: `+QFL.filter((f,k)=>!a.f[k][2]).map(f=>f[0]).join(', '),
 goal(a){if(a.st)return qWho('curly');let b=-1,bd=1e9;a.f.forEach((f,k)=>{const d=qDist(a.c[k][0],a.c[k][1]);if(!f[2]&&d<bd){bd=d;b=k}});return{x:a.c[b][0]+.5,z:a.c[b][1]+.5,t:QFL[b][1]+' Где-то тут: '+QFL[b][0],r:14,in:'🌸 Ищи цветок '+QFL[b][0]+' здесь!'}},
 want:a=>a.st?'curly':null,
 tick(a){if(a.st){qObjDel('flowers');return}a.f.forEach((f,k)=>{if(!f[2])qPickOne('flowers'+k,[f[0],f[1]],'flower',()=>{f[2]=1;a.n++;snd(1000,.08);setTimeout(()=>snd(1400,.08),90);
   if(a.n>=8){a.st=1;qJingle();say('💐 Все 8 цветов! Неси букет Алисе')}else say(QFL[k][1]+' Ты нашла: '+QFL[k][0]+'! '+a.n+' из 8');qJournal()},QFL[k][2])})},
 talk(a,vk){if(vk!=='curly'||!a.st)return false;qWin(this,'Какой букет! 💐 Ромашка, мак, василёк... Мама будет так рада! Спасибо! Держи подарок.',[[60,7],[CAKE[0],1]]);return true}});

// ================= step 4: big adventures (a fir-tree maze, a cave under a hill, the treasure of Manglisi) =================
// ---- 21: the maze (curly). 15x15 cells = 31x31 blocks of leaves, 3 high, built once on open ground; one entrance (south), one exit (north)
const QMZ=31,qMzIn=(a,x,z)=>x>=a.o[0]&&x<a.o[0]+QMZ&&z>=a.o[1]&&z<a.o[1]+QMZ;
function qMazeGen(){const G=Array.from({length:QMZ},()=>Array(QMZ).fill(1)),seen={},st=[[0,0]];G[1][1]=0;seen['0,0']=1;// recursive backtracker on 15x15 cells: every cell is reachable
 const ci=Math.floor(rnd()*15),ce=Math.floor(rnd()*15);
 while(st.length){const[cx,cz]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>{const x=cx+a,z=cz+b;return x>=0&&x<15&&z>=0&&z<15&&!seen[x+','+z]});
  if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(rnd()*nb.length)],x=cx+a,z=cz+b;seen[x+','+z]=1;G[2*z+1][2*x+1]=0;G[2*cz+1+b][2*cx+1+a]=0;st.push([x,z])}
 G[QMZ-1][2*ci+1]=0;G[0][2*ce+1]=0;return{G,ci,ce}}// G[row=z][col=x]: 1 wall; the entrance is in the south row, the exit in the north row
function qMazeBuild(a){const[vx,vz]=qV();let best=null;
 for(let t=0;t<240;t++){const[cx,cz]=qSpot(vx,vz,t<120?40:62,t<120?62:90),x=cx-15,z=cz-15;let lo=99,hi=0,bad=0;
  for(let i=0;i<QMZ;i+=3)for(let j=0;j<QMZ+1;j+=3){const y=qGround(x+i,z+j);if(y<=SEA)bad+=9;else{lo=Math.min(lo,y);hi=Math.max(hi,y)}}
  if(qInVill(x-1,z-1,x+QMZ,z+QMZ+1))continue;const sc=hi-lo+bad;if(best&&sc>=best[0]||!qFreeLand(x,z,x+QMZ-1,z+QMZ))continue;best=[sc,x,z];if(sc<=2)break}
 const[,x0,z0]=best||[0,vx+36,vz-15],g=Math.max(qGround(x0+15,z0+15),SEA+1),{G,ci,ce}=qMazeGen();// level the plot once (and the row in front of the entrance): clear it, fill holes, grass on top
 for(let i=0;i<QMZ;i++)for(let j=0;j<QMZ+1;j++){const x=x0+i,z=z0+j,t=qGround(x,z),top=qTop(x,z);for(let y=g+1;y<=Math.max(top,g+5);y++)put(x,y,z,0);for(let y=Math.max(t,0)+1;y<g;y++)put(x,y,z,2);put(x,g,z,1)}
 for(let j=0;j<QMZ;j++)for(let i=0;i<QMZ;i++)if(G[j][i])for(let y=g+1;y<=g+3;y++)put(x0+i,y,z0+j,i%2||j%2?6:7);// leaves, with log posts at the crossings
 qRemesh(x0,z0,x0+QMZ-1,z0+QMZ);qBB(x0,z0,x0+QMZ-1,z0+QMZ);a.o=[x0,z0,g];a.m=G.map(r=>r.join(''));a.en=[x0+2*ci+1,z0+QMZ];a.gm=[x0+2*ce+1,z0+1];a.b=1}
// the walls were broken (or filled in by a gap): put them back
function qMazeFix(a){const[x0,z0,g]=a.o;let n=0;for(let j=0;j<QMZ;j++)for(let i=0;i<QMZ;i++)if(a.m[j][i]==='1')for(let y=g+1;y<=g+3;y++){const t=i%2||j%2?6:7;if(get(x0+i,y,z0+j)!==t){put(x0+i,y,z0+j,t);n++}}if(n)qRemesh(x0,z0,x0+QMZ-1,z0+QMZ-1);return n}
function qMazeBack(a,txt){p.x=a.en[0]+.5;p.z=a.en[1]+.5;p.y=qGround(a.en[0],a.en[1])+1.2;p.vy=0;fly=false;document.body.classList.remove('fly');snd(200,.3);say(txt)}
qDef({id:'maze',n:'Лабиринт',who:'curly',
 ask:'В лесу за деревней выросла ёлочная ловушка 🌲 Лабиринт из ёлок! Он очень большой, а стены выше тебя. Зайди с одной стороны и найди выход с другой. Только по-честному: не летай и не ломай ёлки! В конце тебя ждёт подарок 🎁 Попробуешь?',
 go:'Лабиринт — за деревней. Помощник покажет вход (там флажок 🚩). Внутри иди, куда хочешь, пока не найдёшь выход и подарок 🎁 Не летай и не ломай стены, а то я верну тебя к входу 😜',
 start:qMazeBuild,
 log:a=>a.st?'Ты нашла подарок! Отнеси его Алисе ⭐':'Пройди ёлочный лабиринт 🌲 и найди подарок в конце. Не летай и не ломай ёлки!',
 goal(a){if(a.st)return qWho('curly');if(qMzIn(a,Math.floor(p.x),Math.floor(p.z))&&p.y<a.o[2]+4)return{x:a.o[0]+15.5,z:a.o[1]+15.5,t:'🌲 Найди выход!',r:26,in:'🌲 Найди выход!'};return{x:a.en[0]+.5,z:a.en[1]+.5,t:'🌲 Вход в лабиринт'}},
 want:a=>a.st?'curly':null,
 tick(a){if(a.st){qObjDel('maze');return}qObj('maze0',[a.en[0],a.en[1]+1],'flag');
  if(qMzIn(a,Math.floor(p.x),Math.floor(p.z))&&p.y<a.o[2]+9&&(fly||p.y>a.o[2]+3.6)){qMazeBack(a,'Нечестно! 😜');return}
  qPickOne('maze1',[a.gm[0],a.gm[1],a.o[2]+1],'gift',()=>{a.st=1;qJingle();say('🎁 Ты прошла лабиринт! Неси подарок Алисе');qJournal()},'#3a7ad8')},
 slow(a){if(a.st||qDist(a.o[0]+15,a.o[1]+15)>45)return;if(qMazeFix(a)>0)qMazeBack(a,'Нечестно! 😜 Ёлки ломать нельзя')},
 talk(a,vk){if(vk!=='curly'||!a.st)return false;qWin(this,'Ты прошла весь лабиринт! 🌲 Я знала, что ты не заблудишься. Держи подарок!',[[60,8],[eggId(6),1]]);return true}});

// ---- 24: the cave under a hill (bald, grandpa Arshak). A winding tunnel (2 wide, 3 high) goes down from a hill, with dead-end side branches; a diamond lies at its end
const QDX=[1,0,-1,0],QDZ=[0,1,0,-1],QLAT=[[0,1],[1,0],[0,1],[1,0]];
function qCaveGen(cx,cz,g,d0){const used=new Map(),main=[],cells=[];let x=cx,z=cz,F=g+1,d=d0,last=0;const L=26+Math.floor(rnd()*10);
 const foot=(x,z,d)=>{const l=QLAT[d];return[[x,z],[x+l[0],z+l[1]]]};
 const bad=(x,z,d,F,i,id,pi,open)=>{for(const[fx,fz]of foot(x,z,d)){if(qInVill(fx-2,fz-2,fx+2,fz+2)||!open&&qGround(fx,fz)<F+3||qGround(fx,fz)<=SEA)return 1;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const u=used.get((fx+a)+','+(fz+b));if(u&&!(u[0]===id&&u[1]>=i-3)&&!(id>0&&u[0]===0&&Math.abs(u[1]-pi)<=3))return 1}}return 0};
 const add=(x,z,d,F,i,id)=>{foot(x,z,d).forEach(([fx,fz])=>{used.set(fx+','+fz,[id,i]);cells.push([fx,fz,F,i<4&&id===0])})};
 for(let i=0;i<=L;i++){main.push([x,z,F,d]);add(x,z,d,F,i,0);if(i===L)break;
  let nd=d;if(i>=4&&i-last>=5&&rnd()<.5){nd=(d+(rnd()<.5?1:3))%4;last=i}
  let nF=F;if(F>4&&(i<4||i%4===0))nF=F-1;
  let ok=0;for(const dd of nd===d?[d]:[nd,d]){const nx=x+QDX[dd],nz=z+QDZ[dd];if(!bad(nx,nz,dd,nF,i+1,0,0,i+1<4)){x=nx;z=nz;d=dd;F=nF;ok=1;break}}
  if(!ok){const alt=[(d+1)%4,(d+3)%4];for(const dd of alt){const nx=x+QDX[dd],nz=z+QDZ[dd];if(!bad(nx,nz,dd,nF,i+1,0,0,0)){x=nx;z=nz;d=dd;F=nF;ok=1;break}}}
  if(!ok)break}
 const br=[];if(main.length>=22){const S=[7,13,19];
  for(const s of S){const[sx,sz,sF,sd]=main[Math.min(s,main.length-6)],db=(sd+(rnd()<.5?1:3))%4;let bx=sx,bz=sz,n=0;const nid=br.length+1;
   for(let k=1;k<=7;k++){const nx=bx+QDX[db],nz=bz+QDZ[db];if(bad(nx,nz,db,sF,k,nid,Math.min(s,main.length-6),0))break;bx=nx;bz=nz;add(bx,bz,db,sF,k,nid);n=k}
   if(n>=3)br.push([sx,sz,bx,bz,sF])}}
 return{main,cells,br}}
function qCaveBuild(a){const[vx,vz]=qV();let best=null;
 for(const lo of[SEA+4,SEA+1,0])for(let t=0;t<30&&!(best&&best.main.length>=26&&best.br.length>=2);t++){const[cx,cz]=qSpot(vx,vz,26,55),g=qGround(cx,cz);if(g<=lo||g>H-6)continue;
  for(let d=0;d<4;d++){const r=qCaveGen(cx,cz,g,d);if((!best||r.main.length>best.main.length||r.main.length===best.main.length&&r.br.length>best.br.length||r.main.length===best.main.length&&r.br.length===best.br.length&&g>best.g)&&r.cells.every(([x,z])=>!qOverBB(x,z,x,z)&&!qTouched(x,z,x,z))){r.g=g;best=r}}}
 if(!best)return'Ой, я сегодня не нашёл тот холм с пещерой 🤔 Приходи ко мне попозже — поищу ещё раз!';// (start() gives text: the quest is not taken)
 const{main,cells,br}=best,key=new Set(cells.map(c=>c[0]+','+c[1]));
 // carve air F..F+2 (the first steps are open to the sky), then wall the tunnel in so water or lava cannot flow in
 const air=new Set();cells.forEach(([x,z,F,open])=>{const top=open?Math.max(F+2,qTop(x,z)):F+2;for(let y=F;y<=top;y++){put(x,y,z,0);air.add(x+','+y+','+z)}});
 air.forEach(k=>{const[x,y,z]=k.split(',').map(Number);for(const[dx,dy,dz]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const nx=x+dx,ny=y+dy,nz=z+dz,t=get(nx,ny,nz);
  if(!air.has(nx+','+ny+','+nz)&&ny<=qGround(nx,nz)&&ny>0&&(!t||t===9||t===XB.lava))put(nx,ny,nz,3)}});
 const e=main[main.length-1];a.e=[main[0][0],main[0][1],best.g];a.d=[e[0],e[1],e[2]];a.t=main.length;a.br=br;a.pa=main.map(m=>[m[0],m[1],m[2]]);a.c=qArea([e[0],e[1]],14);a.b=1;
 let X0=1e9,Z0=1e9,X1=-1e9,Z1=-1e9;cells.forEach(([x,z])=>{X0=Math.min(X0,x);Z0=Math.min(Z0,z);X1=Math.max(X1,x);Z1=Math.max(Z1,z)});qRemesh(X0-1,Z0-1,X1+1,Z1+1);qBB(X0-1,Z0-1,X1+1,Z1+1)}
qDef({id:'cave',n:'Пещера под холмом',who:'bald',
 ask:'Внученька, у меня мечта: найти настоящий алмаз 💎 Говорят, под одним холмом есть тёмная пещера. Там глубоко, длинно и темно, и есть тупики. Возьми с собой факелы 🔥 (я не дам, у меня нет!) и принеси алмаз. Пойдёшь?',
 go:'Вход в пещеру — в холме за деревней. Помощник покажет. Там темно: возьми факелы 🔥 и ставь их на стены, чтобы не заблудиться. Алмаз лежит в самом конце. Не заходи в тупики!',
 start:qCaveBuild,ok:a=>Array.isArray(a.d)&&Array.isArray(a.e)&&Array.isArray(a.c),// (a broken save of it is dropped)
 log:a=>a.st?'Алмаз у тебя! Отнеси его дедушке Аршаку ⭐':'Найди в тёмной пещере под холмом алмаз 💎 Возьми факелы 🔥! Вход — в холме за деревней',
 goal(a){if(a.st)return qWho('bald');if(qDist(a.e[0],a.e[1])<14||p.y<qGround(Math.floor(p.x),Math.floor(p.z))-1)return{x:a.c[0]+.5,z:a.c[1]+.5,t:'💎 Алмаз где-то в пещере',r:16,in:'💎 Ищи алмаз в глубине пещеры!'};return{x:a.e[0]+.5,z:a.e[1]+.5,t:'⛰ Вход в пещеру'}},
 want:a=>a.st?'bald':null,
 tick(a){if(a.st){qObjDel('cave');return}if(!a.d)return;if(qDist(a.d[0],a.d[1])<40)qPickOne('cave0',a.d,'gem',()=>{a.st=1;qJingle();say('💎 Алмаз! Неси его дедушке Аршаку');qJournal()})},
 talk(a,vk){if(vk!=='bald'||!a.st)return false;qWin(this,'Настоящий алмаз! 💎 Ты нашла его в темноте! Ты самая смелая в Манглиси! Держи подарок.',[[60,10],[17,2]]);return true}});

// ---- 9: the treasure of Manglisi (arshak). 4 riddles lead to 4 places in the village, each with a note; the last note says where to dig (outside the village)
const qTrG=()=>{const[vx,vz]=qV(),h=qVH();let X=vx-20;for(let i=0;i<30&&!(get(X,h,vz-7)&&!get(X,h+1,vz-7));i++)X++;return[X,vz-7,h+1]};// a soil bed without wheat in uncle Vano's garden
const qTrP=()=>{const[vx,vz]=qV(),h=qVH(),pen=qPen([vx,vz]);return[qTrG(),[vx-28,vz-10,h+1],qFreeAt(pen[0],pen[1],h+1),[vx+22,vz-11,h+1]]};// garden, bare tree, Bella's pen, the pool rim
const QTR=['Колосится в поле, а потом из зёрен — хлеб 🍞 Где у дяди Вано растёт пшеница? Ищи записку там!',
 'Стоит голое дерево, ни одного листика, а ветки как руки 🌳 Оно во дворе у дяди Вано. Ищи записку у него!',
 'Рогатая, бородатая, говорит «бе-е» 🐐 Где её дом? Ищи записку там!',
 'Где плещется вода, но нет ни реки, ни моря? Тут купаются в жару 🏊 Ищи записку на краю!'];
const qTrWords=a=>{const[tx,tz]=a.l;return`Клад зарыт за деревней! Встань у старого дерева дяди Вано, иди на ${a.sw} ${tx-a.s[0]} шагов и на север ${tz-a.s[1]} шагов. Там копай землю ⛏`};
qDef({id:'treasure',n:'Клад Манглиси',who:'arshak',
 ask:'Девочка, в Манглиси зарыт старый клад 💰 Я оставил записки в четырёх местах деревни. В каждой — загадка, куда идти дальше. В последней — где копать. Первая загадка:\n'+QTR[0]+'\nПоищешь?',
 go:'Записки лежат в деревне. Ходи, смотри и подходи к записке вплотную 📜 Вот первая загадка:\n'+QTR[0],
 start(a){const[vx,vz]=qV(),h=qVH(),tx=vx-29,tz=vz-11;a.l=[tx,tz];a.p=qTrP();a.k=0;a.sw='запад';let best=null;
  for(const W of[15,20,25,30,35,40])for(const N of[5,10,15,20,25,30]){const x=tx-W,z=tz-N,y=qGround(x,z);if(y>SEA&&!qInVill(x-3,z-3,x+3,z+3)&&y<H-4&&(!best||best[2]!==(W<=25&&N<=20)&&W<=25&&N<=20||best[2]===(W<=25&&N<=20)&&rnd()<.3))best=[x,z,W<=25&&N<=20]}// dry ground, near is better
  if(!best)best=[tx-20,tz-10];a.s=[best[0],best[1]];a.b=1},
 log:a=>a.st?'Клад найден! Расскажи дяде Вано ⭐':a.k<4?`Найди записку 📜 ${a.k+1} из 4. Загадка: ${QTR[a.k]}`:'Найди место клада и копай ⛏ '+qTrWords(a),
 goal(a){if(a.st)return qWho('arshak');if(a.k<4)return{x:qV()[0]+.5,z:qV()[1]+.5,t:'🏡 Деревня Манглиси'};
  const[x,z]=a.c||(a.c=qArea(a.s,12));return{x:x+.5,z:z+.5,t:'💰 Где-то тут клад',r:16,in:qHot(qDist(a.s[0]+.5,a.s[1]+.5))+' Копай!'}},
 want:a=>a.st?'arshak':null,
 tick(a){if(a.st){qObjDel('treasure');return}if(a.k<4){const k=a.k;qPickOne('treasure'+k,a.p[k],'note',()=>{a.k++;snd(900,.1);if(a.k===4){a.sn=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=a.s[0]+i,z=a.s[1]+j,y=qGround(x,z);for(let d=0;d<3;d++){const t=get(x,y-d,z);if(y-d>0&&t&&t!==9)a.sn.push([x,y-d,z])}}}
    qSay('📜 Записка',a.k<4?'Записка дяди Вано:\nСледующая загадка. '+QTR[a.k]:'Последняя записка:\n'+qTrWords(a),[['Понятно!',qBack]]);qJournal()},'📜')}},
 slow(a){if(a.st||a.k<4||!a.sn)return;const c=a.sn.find(([x,y,z])=>!get(x,y,z));if(!c)return;
  a.st=1;const[x,y,z]=c;put(x,y,z,XB.chest);rebuildAt(x,z);const ch=newChest();[[15,3],[17,2],[60,10],[eggId(9),1]].forEach((v,i)=>ch[i]=v);CHESTS[x+','+y+','+z]=ch;qJingle();say('💰 Клад! Открой сундук, а потом расскажи дяде Вано');qJournal()},
 talk(a,vk){if(vk!=='arshak')return false;
  if(!a.st){qSay(QN.arshak,a.k<4?'Ищи записки в деревне, девочка. Вот загадка:\n'+QTR[a.k]:qTrWords(a),[['Иду!',qBack]]);return true}
  qWin(this,'Ты нашла клад Манглиси! 💰 Я искал его всю жизнь, а ты — за один день. Ты самая умная и смелая! Держи ещё подарок.',[[60,10],[17,2],[eggId(8),1]]);return true}});

// ================= the finale: the monster king (bald) and the festival (straight) =================
// every other quest is done; a quest blocked by cant() (no monsters in this world) counts as done, so such worlds can still reach the festival
const qAllDone=skip=>QQ.every(q=>skip.includes(q.id)||qD(q.id)||!!(q.cant&&q.cant()));

// ---- 40: the king: a big zombie with a crown and a health bar comes at night to a marked field; waves of 2-3 monsters help him
const KH=40;
function qKingField(){const[vx,vz]=qV();let best=null;
 for(let t=0;t<30;t++){const[x,z]=qSpot(vx,vz,24,38),g=qGround(x,z);if(g<=SEA||g>H-10)continue;let lo=99,hi=0,bad=0;
  for(let i=-6;i<=6;i+=3)for(let j=-6;j<=6;j+=3){const y=qGround(x+i,z+j);if(y<=SEA)bad+=9;else{lo=Math.min(lo,y);hi=Math.max(hi,y);for(let k=1;k<=6;k++)if(get(x+i,y+k,z+j))bad++}}
  if(qInVill(x-6,z-6,x+6,z+6))continue;const sc=hi-lo+bad;if(!best||sc<best[0])best=[sc,x,z];if(sc<=2)break}
 return best?[best[1],best[2]]:[vx+34,vz-30]}
function qCrown(m){[[0,0,.26],[0,0,-.26],[.26,0,0],[-.26,0,0]].forEach(([x,y,z])=>qBox(m.g,x?.06:.52,.14,z?.06:.52,'#f0c020',x,m.hh+.05,z));[[.24,.24],[-.24,.24],[.24,-.24],[-.24,-.24],[0,0]].forEach(([x,z])=>qBox(m.g,.08,.2,.08,'#ffd84a',x,m.hh+.2,z))}
function qKingDraw(m){const x=m.kl.c.getContext('2d'),f=Math.max(0,Math.min(1,m.hp/KH));x.clearRect(0,0,256,64);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,256,64);x.fillStyle='#ffe080';x.font='bold 24px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('👑 Король монстров',128,19);
 x.fillStyle='#401010';x.fillRect(12,38,232,16);x.fillStyle=f>.5?'#40c040':f>.25?'#e0b020':'#e03030';x.fillRect(12,38,232*f,16);m.kl.t.needsUpdate=true;m.klh=m.hp}
function qKingSpawn(a){const[x,z]=a.f,y=qGround(x,z);if(y<=0)return;spawnMob(7,x+.5,y+1.1,z+.5,'king');const m=mobs[mobs.length-1];qCrown(m);m.sc=2.2;m.g.scale.set(2.2,2.2,2.2);m.r*=2.2;m.hh*=2.2;m.hp=a.hp>0?a.hp:KH;m.home=[x+.5,z+.5];m.hr=14;
 const c=document.createElement('canvas');c.width=256;c.height=64;const t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(2.6/m.sc,.65/m.sc,1);s.position.set(0,(m.hh+.9)/m.sc,0);m.g.add(s);m.kl={c,t};qKingDraw(m);
 a.wn=0;a.wt=0;snd(90,.4);setTimeout(()=>snd(70,.4),300);say('👑 Король монстров вышел на поле! Бей его мечом 🗡')}
function qKingWave(a){const m=qMob('king');if(!m)return;a.wn++;a.wt=9;const n=2+Math.floor(rnd()*2);
 for(let i=0;i<n;i++){const an=rnd()*6.28,r=4+rnd()*3,x=Math.floor(m.x+Math.cos(an)*r),z=Math.floor(m.z+Math.sin(an)*r),y=qGround(x,z);if(y<=SEA)continue;spawnMob(6+Math.floor(rnd()*3),x+.5,y+1.1,z+.5,'kingm')}
 snd(150,.3);say('⚔ К Королю пришли помощники!')}
function qKingGone(a,txt){for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(m.vk==='king'||m.vk==='kingm'){burst(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),3);scene.remove(m.g);mobs.splice(i,1)}}a.hp=0;a.wn=0;if(txt){snd(200,.3);say(txt)}}
qDef({id:'king',n:'Король монстров',who:'bald',
 ask:'Внучка, у меня страшная новость! 😟 По ночам на поле за деревней появляется Король монстров 👑 Он огромный, в короне, и ему помогают другие монстры. Только ты можешь его победить! Возьми меч и приходи на поле ночью. Не бойся: если упадёшь, Король уйдёт, и можно попробовать ещё раз. Согласна?',
 go:()=>'Поле Короля отмечено флажками 🚩 Он приходит только ночью 🌙 '+qNightTip()+' Бей Короля мечом много раз, а помощников побей тоже!',
 cant:()=>!WS.mon?'В этом мире монстры выключены — Король не придёт 😊 Включи монстров в «🌍 Настройки мира», если хочешь с ним сразиться.':!qAllDone(['king','fest'])?'Король монстров — самое трудное дело. Сначала сделай все остальные задания в Манглиси 📜 Загляни в журнал!':'',
 start(a){a.f=qKingField();a.hp=0;a.wn=0;a.wt=0},
 log(a){if(a.st)return'Король монстров побеждён! Расскажи дедушке Аршаку ⭐';const m=qMob('king');if(m)return`Победи «👑 Короля монстров» 🗡 ❤ ${Math.max(0,Math.ceil(m.hp))} из ${KH} · помощников тоже бей!`;
  return isNight()?'Иди на поле Короля 👑 за деревней: там флажки 🚩':'Король придёт ночью 🌙 '+qNightTip()+' Жди на поле у флажков 🚩'},
 goal:a=>a.st?qWho('bald'):{x:a.f[0]+.5,z:a.f[1]+.5,t:'👑 Поле Короля монстров'},
 want:a=>a.st?'bald':null,
 tick(a,dt){if(a.st){qObjDel('king');return}[[-6,-6],[6,-6],[-6,6],[6,6]].forEach(([i,j],k)=>qObj('king'+k,[a.f[0]+i,a.f[1]+j],'flag'));
  a.wt-=dt;const m=qMob('king');if(!m)return;
  if(dead||!WS.mon||qDist(a.f[0],a.f[1])>90){qKingGone(a,dead?'👑 Король ушёл. Попробуй ещё раз, когда будешь готова!':'');return}
  if(m.klh!==m.hp)qKingDraw(m)},
 slow(a){if(a.st)return;const m=qMob('king');
  if(!m){if(isNight()&&WS.mon&&!dead&&qDist(a.f[0],a.f[1])<30)qKingSpawn(a);return}
  a.hp=m.hp;if(a.wt<=0&&a.wn<6&&!qMob('kingm'))qKingWave(a)},
 kill(a,m){if(a.st||m.vk!=='king')return;a.st=1;qKingGone(a);qJingle();say('👑 Король монстров побеждён! Расскажи дедушке Аршаку');qJournal()},
 talk(a,vk){if(vk!=='bald')return false;
  if(!a.st){qSay(QN.bald,'Король приходит на поле ночью 🌙 Поле отмечено флажками 🚩 Возьми меч и будь смелой!',[['Иду!',qBack]]);return true}
  qWin(this,'Ты победила Короля монстров! 👑 Теперь в Манглиси спокойно. Ты настоящая героиня! Держи подарок.',[[60,15],[17,3],[eggId(10),1],[TOOL0+21,1]]);return true}});

// ---- 10: the festival: all the villagers gather in the middle of the street, fireworks fly for 15 seconds, everyone says thanks. Then you are an honorary citizen (QS.d has 'fest': the journal shows the title)
const QFWC=['#ff4040','#ffd030','#40e060','#40b0ff','#d060ff','#ff90d0','#ffffff'],QFT={},QFV=['arsen','bald','curly','arshak','straight'],
 QFS0='Спасибо за ключ, очки и алмаз! Ты самая смелая внучка! 💎',QFS={arsen:'Спасибо, что вернула Беллу и построила ей домик! 🐐',bald:'Спасибо за ключ, очки и алмаз! А Короля монстров ты вообще победила! 👑',curly:'Спасибо за котёнка, кур и цветы! 🌸',arshak:'Спасибо за паука, мост и клад! 🕷🌉💰',straight:'Ты наша лучшая подружка! 💕'};
function qFwTex(c){if(!QFT[c]){const k=document.createElement('canvas');k.width=k.height=32;const x=k.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(.3,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,32,32);QFT[c]=new THREE.CanvasTexture(k)}return QFT[c]}
function qFwGroup(){let o=QOB.festfw;if(!o){const g=new THREE.Group();scene.add(g);o=QOB.festfw={g,key:'',b:0,spin:0,t:0,P:[]}}return o}// (QOB: removed with the quest, and when a world loads)
function qFwAdd(o,x,y,z,vx,vy,vz,life,col,size,rocket){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:qFwTex(col),transparent:true,depthWrite:false}));s.position.set(x,y,z);s.scale.set(size,size,1);o.g.add(s);o.P.push({s,vx,vy,vz,l:life,L:life,size,rocket})}
function qFwFly(o,dt){for(let i=o.P.length-1;i>=0;i--){const q=o.P[i];q.l-=dt;q.s.position.x+=q.vx*dt;q.s.position.y+=q.vy*dt;q.s.position.z+=q.vz*dt;
  if(q.rocket){if(q.l<=0){const{x,y,z}=q.s.position,c=QFWC[Math.floor(rnd()*QFWC.length)],c2=QFWC[Math.floor(rnd()*QFWC.length)];for(let k=0;k<30;k++){const a=rnd()*6.28,b=Math.acos(rnd()*2-1),v=4+rnd()*3;qFwAdd(o,x,y,z,Math.sin(b)*Math.cos(a)*v,Math.cos(b)*v,Math.sin(b)*Math.sin(a)*v,1.5+rnd()*.8,k%3?c:c2,.9,false)}
    snd(110,.25);setTimeout(()=>snd(80,.3),90);setTimeout(()=>snd(1500+rnd()*800,.04),250);setTimeout(()=>snd(1800+rnd()*800,.04),380);o.g.remove(q.s);q.s.material.dispose();o.P.splice(i,1)}continue}
  q.vy-=5*dt;q.vx*=1-dt;q.vz*=1-dt;const u=Math.max(0,q.l/q.L);q.s.material.opacity=Math.min(1,u*2);q.s.scale.set(q.size*(.5+u*.5),q.size*(.5+u*.5),1);if(q.l<=0){o.g.remove(q.s);q.s.material.dispose();o.P.splice(i,1)}}}
function qFestGather(a){const[vx,vz]=qV();QFV.forEach((k,i)=>{const m=qMob(k);if(!m)return;const x=vx-6+i*3,z=vz-1+(i%2)*2,y=qGround(x,z);if(y<=0)return;if(!m.fh)m.fh={h:m.home,r:m.hr};m.home=[x+.5,z+.5];m.hr=1;m.fol=false;m.run=null;if(Math.hypot(m.x-x-.5,m.z-z-.5)>1.5){m.x=x+.5;m.z=z+.5;m.y=y+1.1;m.vy=0}})}
const qFestFree=()=>QFV.forEach(k=>{const m=qMob(k);if(m&&m.fh){m.home=m.fh.h;m.hr=m.fh.r;delete m.fh}});// villagers walk about again
qDef({id:'fest',n:'Праздник',who:'straight',
 ask:'Ура! Ты помогла всем в Манглиси! 🥳 Давай устроим праздник! Все соберутся на улице, мы запустим салют 🎆 и скажем тебе спасибо. Придёшь?',
 go:'Встань в середине улицы — туда соберутся все жители. Приходи! 🎆',
 cant:()=>qAllDone(['fest'])?'':'Праздник будет, когда ты сделаешь все задания в Манглиси 🎆 Загляни в журнал 📜',
 start(a){a.t=0},
 log:a=>a.st?'Праздник! Смотри салют 🎆':'Приходи на праздник 🎆 Встань в середине улицы',
 goal:a=>a.st?null:{x:qV()[0]+.5,z:qV()[1]+.5,t:'🎆 Середина улицы'},
 tick(a,dt){if(!a.st){if(qDist(qV()[0]+.5,qV()[1]+.5)<7){a.st=1;a.t=0;a.ln=0;qFestGather(a);qJingle();say('🎉 Праздник начинается!');qJournal()}return}
  a.t+=dt;a.fl=(a.fl||0)-dt;const o=qFwGroup(),[vx,vz]=qV(),h=qVH();qFwFly(o,dt);qFestGather(a);
  if(a.t<12.5&&a.fl<=0){a.fl=.6+rnd()*.5;const x=vx-10+rnd()*20,z=vz-6+rnd()*12;qFwAdd(o,x,h+1,z,0,0,0,0,'#ffe080',.5,0);const q=o.P[o.P.length-1];q.vy=13+rnd()*3;q.vx=(rnd()-.5)*2;q.vz=(rnd()-.5)*2;q.l=1+rnd()*.3;q.rocket=true;snd(500,.1);setTimeout(()=>snd(700,.1),80);setTimeout(()=>snd(900,.1),160)}
  if(a.ln<QFV.length&&a.t>=1+a.ln*2.4){const k=QFV[a.ln++],m=qMob(k);if(m)m.vy=6;say(QN[k]+': '+(k==='bald'&&!qD('king')?QFS0:QFS[k]))}// (no King in a world without monsters)
  if(a.t>=15){qFestFree();qWin(this,'Праздник удался! 🎉 Все жители Манглиси говорят тебе спасибо. Теперь ты 🏅 Почётный житель Манглиси! Это звание будет в твоём журнале. Держи большой подарок!',[[60,20],[17,5],[eggId(10),1],[CAKE[0],3],[TOOL0+21,1]])}},
 talk(a,vk){if(vk!=='straight')return false;if(a.st)return false;qSay(QN.straight,'Праздник будет в середине улицы 🎆 Приходи туда — все жители уже собираются!',[['Иду!',qBack]]);return true}});
