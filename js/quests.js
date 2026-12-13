// js/quests.js: more quests in Manglisi (after the goat), the quest journal and the helper that shows the way
// QS.d: ids of finished quests; QS.a: quests you are doing now {id: its own state, st = step}; qTr: the quest the helper shows (QS.tr)
// A quest: {id, n: name, who: villager vk, ask: what they say, go: words after "yes", start(a), log(a): journal line,
//  goal(a): where the helper leads {x,z,t: label, r: search area}, want(a): who to talk to now ('?' over the head),
//  talk(a,vk,m): true if it handled the tap, tick(a,dt): every frame, slow(a): twice a second}
const QQ=[],QD={},qDef=q=>{QQ.push(q);QD[q.id]=q};
let qTr=null;
const qGoat=()=>!!(QS&&QS.s===4),qD=id=>id==='goat'?qGoat():!!(QS&&QS.d&&QS.d.includes(id)),qA=id=>QS&&QS.a&&QS.a[id];
const qV=()=>QS.v,qDist=(x,z)=>Math.hypot(p.x-x,p.z-z);
const qHot=d=>d<5?'🔥 Горячо!':d<12?'♨ Тепло':d<25?'🙂 Прохладно':'❄ Холодно';
const qClock=t=>Math.floor(t/60)+':'+String(Math.max(0,Math.floor(t%60))).padStart(2,'0');
// how to make it night: the menu button, or (when the world's time stands still) the world settings
const qNightTip=()=>WS.tm&&WS.tm!==4?'В этом мире время стоит ⏸ Сделать ночь можно так: пауза → «🌍 Настройки мира» → «🌙 Ночь».':'Ночь можно позвать кнопкой «🌗 Сменить время» в меню ⋯';
const qBl=n=>n+' '+(n%10===1&&n%100!==11?'блок':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'блока':'блоков');
// where a villager is: the real one if it is near, else its home (Arsen) or the village middle
function qWho(vk){const m=qMob(vk);if(m)return{x:m.x,z:m.z,t:QN[vk]};if(!QS)return null;const[x,z]=vk==='arsen'?qHome(QS.v):vk==='arshak'?qAHome(QS.v):QS.v;return{x:x+.5,z:z+.5,t:QN[vk]}}
// a dry spot r0-r1 blocks from (cx,cz), outside the village street
function qSpot(cx,cz,r0,r1){const[vx,vz]=qV();for(let t=0;t<60;t++){const a=rnd()*6.28,r=r0+rnd()*(r1-r0),x=Math.floor(cx+Math.cos(a)*r),z=Math.floor(cz+Math.sin(a)*r);
  if(Math.abs(z-vz)<19&&Math.abs(x-vx)<33)continue;const y=qGround(x,z);if(y>SEA&&y<H-4)return[x,z]}return[Math.floor(cx+r0),Math.floor(cz+r0)]}
// a search area around a hidden thing: its middle is a bit off, so the helper does not give the exact place away
const qArea=([x,z],r)=>{const a=rnd()*6.28,k=rnd()*r*.6;return[Math.floor(x+Math.cos(a)*k),Math.floor(z+Math.sin(a)*k)]};
// riddles: buttons in a random order, the first answer in the list is right
function qAsk(who,qs,i,ok,bad){if(i>=qs.length)return ok();const[q,ans]=qs[i],o=ans.map((t,k)=>[t,k]).sort(()=>rnd()-.5);
 qSay(who,(qs.length>1?`Загадка ${i+1} из ${qs.length}: `:'')+q,o.map(([t,k])=>[t,()=>{if(k===0){snd(880,.08);qAsk(who,qs,i+1,ok,bad)}else{snd(200,.2);bad()}}]))}
// one thing on the ground per quest (a bell...)
// things lying around: at = [x,z] (on the ground) or [x,z,y] (y = the air block it sits in: a roof, upstairs)
const QOB={},QOC={};
const qMat=c=>new THREE.MeshLambertMaterial({color:c}),qBox=(g,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),qMat(c));m.position.set(x,y,z);g.add(m);return m};
// a sprite with an emoji or a letter on paper
function qSpr(txt,paper){const k=txt+(paper?'#':'');if(!QOC[k]){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  if(paper){x.fillStyle='#f4ecd0';x.fillRect(8,4,48,56);x.strokeStyle='#8a7a50';x.lineWidth=3;x.strokeRect(8,4,48,56);x.fillStyle='#2a2a6a';x.font='bold 40px sans-serif'}else x.font='48px sans-serif';
  x.textAlign='center';x.textBaseline='middle';x.fillText(txt,32,35);QOC[k]=new THREE.CanvasTexture(c)}
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:QOC[k],transparent:true}));return s}
// a soft glowing dot (additive, so it shines in the dark)
function qGlow(){if(!QOC.ff){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,30);gr.addColorStop(0,'rgba(255,255,200,1)');gr.addColorStop(.25,'rgba(210,255,90,.8)');gr.addColorStop(1,'rgba(160,255,40,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);QOC.ff=new THREE.CanvasTexture(c)}
 return new THREE.Sprite(new THREE.SpriteMaterial({map:QOC.ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}))}
function qObj(id,at,kind,txt){const o=QOB[id],key=at?kind+at.join(','):'';if(o&&o.key===key)return o;if(o){scene.remove(o.g);delete QOB[id]}if(!at)return null;
 let b=at.length>2?at[2]:qGround(at[0],at[1])+1;if(b<1)return null;const g=new THREE.Group();let spin=1;
 if(kind==='bell'){const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.15,.2,8),new THREE.MeshLambertMaterial({color:'#f0c020',emissive:'#5a4000'}));m.position.y=.15;g.add(m);
  qBox(g,.06,.06,.06,'#7a5a10',0,.03,0);qBox(g,.5,.05,.05,'#c0392b',0,.26,0)}
 else if(kind==='glasses'){[-1,1].forEach(k=>{qBox(g,.16,.03,.03,'#111',k*.11,.12,0);qBox(g,.16,.03,.03,'#111',k*.11,.24,0);qBox(g,.03,.12,.03,'#111',k*.18,.18,0);qBox(g,.03,.12,.03,'#111',k*.04,.18,0);
  const l=qBox(g,.12,.1,.01,'#a8d4f2',k*.11,.18,0);l.material.transparent=true;l.material.opacity=.6});qBox(g,.05,.03,.03,'#111',0,.22,0)}
 else if(kind==='gift'){qBox(g,.5,.4,.5,txt||'#e02848',0,.2,0);qBox(g,.52,.42,.1,'#f0d040',0,.2,0);qBox(g,.1,.42,.52,'#f0d040',0,.2,0);qBox(g,.2,.12,.2,'#f0d040',0,.46,0)}
 else if(kind==='kitten'){spin=0;qBox(g,.3,.2,.2,'#e08a3a',0,.1,0);qBox(g,.2,.18,.18,'#e89a4a',.18,.26,0);[-.06,.06].forEach(k=>qBox(g,.05,.07,.04,'#c06a20',.2,.4,k));qBox(g,.04,.04,.04,'#222',.28,.28,-.05);qBox(g,.04,.04,.04,'#222',.28,.28,.05);qBox(g,.04,.04,.04,'#e07080',.29,.24,0);qBox(g,.22,.05,.05,'#e08a3a',-.24,.14,0).rotation.z=.5;qBox(g,.05,.12,.05,'#f4e8d0',.1,.0,.07)}// a kitten sitting
 else if(kind==='crow'){spin=0;qBox(g,.34,.22,.2,'#1c1c26',0,.2,0);qBox(g,.18,.17,.17,'#26263a',.2,.34,0);qBox(g,.12,.05,.05,'#d8a020',.31,.32,0);qBox(g,.03,.03,.03,'#f0f0f0',.27,.38,-.07);qBox(g,.03,.03,.03,'#f0f0f0',.27,.38,.07);qBox(g,.22,.05,.12,'#14141c',-.26,.2,0);
  g.userData.w=[-1,1].map(k=>{const w=new THREE.Group();w.position.set(0,.27,k*.1);qBox(w,.26,.03,.3,'#14141c',0,0,k*.15);g.add(w);return w});const ky=new THREE.Group();ky.position.set(.12,.05,0);qBox(ky,.05,.05,.05,'#f0c020',0,-.05,0);qBox(ky,.04,.14,.03,'#f0c020',0,-.14,0);g.add(ky);g.userData.key=ky}// a crow with a key in its beak
 else if(kind==='key'){qBox(g,.06,.06,.3,'#f0c020',0,.2,0);qBox(g,.2,.2,.04,'#f0c020',0,.2,.2);qBox(g,.12,.05,.05,'#f0c020',0,.2,-.1);qBox(g,.1,.05,.04,'#f0c020',0,.2,-.15)}
 else if(kind==='firefly'){spin=0;const sp=qGlow();sp.scale.set(.6,.6,1);g.add(sp);g.userData.sp=sp}// a glowing dot
 else if(kind==='flower'){spin=0;const c=txt||'#ff4080';qBox(g,.04,.36,.04,'#3a8a2a',0,.18,0);qBox(g,.14,.03,.07,'#3a8a2a',.07,.14,0);[[.1,0],[-.1,0],[0,.1],[0,-.1]].forEach(([x,z])=>qBox(g,.11,.04,.11,c,x,.4,z));qBox(g,.1,.06,.1,c==='#f0d020'?'#8a5a10':'#f0d020',0,.42,0)}// a flower: stem, 4 petals, a middle
 else if(kind==='gem'){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.24),new THREE.MeshLambertMaterial({color:'#5fe8ff',emissive:'#2a9ab0'}));m.position.y=.4;m.scale.y=1.4;g.add(m)}// a glowing diamond
 else if(kind==='flag'){spin=0;qBox(g,.1,3,.1,'#e8e8e8',0,1.5,0);qBox(g,.9,.6,.05,'#e02020',.5,2.6,0)}
 else{const sp=qSpr(kind==='note'?txt:'⭐',kind==='note');sp.scale.set(.7,.7,1);sp.position.y=.45;g.add(sp);spin=0}// a star or a note
 g.position.set(at[0]+.5,b,at[1]+.5);scene.add(g);return QOB[id]={g,key,b,spin,t:rnd()*6}}
// pick a thing up by walking into it
function qPickOne(id,at,kind,fn,txt){const o=qObj(id,at,kind,txt);if(o&&Math.hypot(p.x-at[0]-.5,p.z-at[1]-.5)<1.3&&Math.abs(p.y-o.b)<1.4){qObj(id,null);fn()}}
function qObjDel(pre){for(const k in QOB)if(k.startsWith(pre)){scene.remove(QOB[k].g);delete QOB[k]}}
function qObjClear(){for(const k in QOB){scene.remove(QOB[k].g);delete QOB[k]}}

// ================= the quests (in the order of the journal) =================
qDef({id:'bell',n:'Колокольчик Беллы',who:'arsen',
 ask:'Белла вернулась, а её колокольчик 🔔 потерялся где-то в траве за деревней! Его почти не видно. Но когда подходишь близко, он звенит. А вверху будет подсказка: холодно или горячо. Найдёшь?',
 go:'Спасибо! Помощник покажет, где искать. Дальше слушай звон 🔔',
 start(a){a.b=qSpot(...qHome(qV()),24,40);a.c=qArea(a.b,14)},
 log:a=>a.st?'Отнеси колокольчик Арсену ⭐':'Найди колокольчик Беллы 🔔 '+qHot(qDist(a.b[0]+.5,a.b[1]+.5)),
 goal:a=>a.st?qWho('arsen'):{x:a.c[0]+.5,z:a.c[1]+.5,t:'🔔 Колокольчик где-то тут',r:16},
 want:a=>a.st?'arsen':null,
 tick(a,dt){if(a.st){qObj('bell',null);return}const o=qObj('bell',a.b,'bell'),d=qDist(a.b[0]+.5,a.b[1]+.5);
  if(d<22&&(a.dt=(a.dt||0)-dt)<=0){a.dt=.3+d/11;snd(1900-d*30,.05)}// rings faster and higher when you are close
  if(o&&d<1.8&&Math.abs(p.y-o.b)<2.5){a.st=1;qObj('bell',null);qJingle();say('🔔 Ты нашла колокольчик Беллы!');qJournal()}},
 talk(a,vk){if(vk!=='arsen'||!a.st)return false;qWin(this,'Мой колокольчик! Теперь я всегда услышу, где гуляет Белла 🐐',[[TOOL0+8,1]]);return true}});

const QZ=[['Зимой и летом одним цветом. Что это?',['🌲 Ёлка','❄ Снег','☀ Солнце']],['Не лает, не кусает, а в дом не пускает. Что это?',['🔒 Замок','🐱 Кошка','🪟 Окно']],
 ['Сколько ног у козы Беллы?',['4','2','6']],['Из чего в игре пекут хлеб?',['🌾 Из пшеницы','🪨 Из камня','🏖 Из песка']],['Что горит ночью и прогоняет темноту?',['🔥 Факел','🍃 Листва','🧱 Кирпич']],
 ['Сидит дед, во сто шуб одет. Кто его раздевает, тот слёзы проливает. Кто это?',['🧅 Лук','🥔 Картошка','🍎 Яблоко']],['Висит груша — нельзя скушать. Что это?',['💡 Лампочка','🍐 Груша','🎈 Шарик']],
 ['Что можно увидеть с закрытыми глазами?',['💤 Сон','🌙 Луну','🐐 Козу']],['Что становится больше, если из него брать?',['🕳 Яма','🍰 Торт','💧 Вода']],
 ['Кто ходит утром на четырёх ногах, днём на двух, а вечером на трёх?',['🧓 Человек','🐐 Коза','🐔 Курица']]];
function qNino(){const qs=QZ.slice().sort(()=>rnd()-.5).slice(0,5);
 qAsk(QN.curly,qs,0,()=>qWin(QD.quiz,'Все пять правильно! Ты самая умная в Манглиси! 🧠',[[TOOL0+20,1]]),
  ()=>qSay(QN.curly,'Не-а! 😜 Неправильно. Начнём сначала? Загадки будут другие!',[['🔁 Ещё раз',qNino],['Потом',qBack]]))}
qDef({id:'quiz',n:'Загадки Алисы',who:'curly',
 ask:'Привет! Я Алиса. Я знаю много загадок! Отгадаешь 5 подряд — получишь подарок. Но если ошибёшься — начнём сначала! Готова?',
 start(){qNino()},log:()=>'Отгадай 5 загадок Алисы подряд 🧩',goal:()=>qWho('curly'),want:()=>'curly',
 talk(a,vk){if(vk!=='curly')return false;qNino();return true}});

function qHide(a){a.h=qSpot(...qV(),a.r>1?34:22,a.r>1?48:34);a.c=qArea(a.h,16);a.t=a.r>1?80:120;qJournal()}
function qFree(){const m=qMob('straight');if(m){m.home=[...qV()];m.hr=22}}
qDef({id:'hide',n:'Прятки',who:'straight',
 ask:'Привет! Я Настя. Давай играть в прятки! Я спрячусь за деревней, а ты найди меня, пока не кончилось время ⏱. Подсказка вверху: холодно или горячо. Будет два кона. Играем?',
 go:'Закрываю глаза... Нет, это ты закрывай! Раз, два, три... Ищи! 🙈',
 start(a){a.r=1;qHide(a)},
 log:a=>`Найди Настю! Кон ${a.r} из 2 · ⏱ ${qClock(a.t)} · ${qHot(qDist(a.h[0]+.5,a.h[1]+.5))}`,
 goal:a=>({x:a.c[0]+.5,z:a.c[1]+.5,t:'🙈 Настя где-то тут',r:20}),
 tick(a,dt){a.t-=dt;const m=qMob('straight'),[x,z]=a.h;
  if(m){if(Math.hypot(m.x-x-.5,m.z-z-.5)>3){const y=qGround(x,z);if(y>0){m.x=x+.5;m.z=z+.5;m.y=y+1.1;m.vy=0}}m.home=[x+.5,z+.5];m.hr=1;
   if(Math.hypot(m.x-p.x,m.z-p.z)<2.2){this.found(a);return}}
  if(a.t<=0){delete QS.a.hide;qFree();qTrFix();snd(200,.3);say('⏰ Время вышло! Настя выбежала сама: «Ха-ха, не нашла!» Подойди к ней, чтобы сыграть ещё раз');qJournal()}},
 found(a){if(a.r<2){a.r=2;qJingle();qSay(QN.straight,'Ой! Нашла! 🙈 Ладно, ещё кон — теперь я спрячусь дальше, и времени будет меньше!',[['Давай!',()=>{qHide(a);qBack()}]])}
  else{qFree();qWin(this,'Опять нашла! Ты лучше всех играешь в прятки! 🏆',[[eggId(12),1],[eggId(14),1]])}},
 talk(a,vk){if(vk!=='straight')return false;this.found(a);return true}});

qDef({id:'letter',n:'Письмо',who:'arsen',
 ask:'У меня важное письмо ✉ для Алисы. А я не могу уйти — вдруг Белла опять убежит! Отнесёшь?',
 go:'Вот письмо ✉ Алисе — это девочка с кудряшками, она гуляет в деревне.',
 log:a=>['Отнеси письмо ✉ Алисе (девочка с кудряшками)','Отнеси рисунок 🎨 Насте (девочка с бантиком)','Отнеси ответ Насти Арсену ⭐'][a.st],
 want:a=>['curly','straight','arsen'][a.st],goal(a){return qWho(this.want(a))},
 talk(a,vk){if(vk!==this.want(a))return false;
  if(a.st===0){a.st=1;qJournal();qSay(QN.curly,'Письмо от Арсена? Ура, это приглашение в гости 🎉 Отнеси Насте вот этот рисунок 🎨 — пусть тоже порадуется!',[['Несу!',qBack]])}
  else if(a.st===1)qAsk(QN.straight,[['Какой красивый рисунок! А ответ Арсену отдам, если отгадаешь: что есть у каждого, но потрогать его нельзя?',['👤 Тень','🎩 Шапка','🧦 Носок']]],0,
   ()=>{a.st=2;qJournal();qSay(QN.straight,'Правильно! Передай Арсену: мы с Алисой обязательно придём! 💌',[['Несу!',qBack]])},()=>qSay(QN.straight,'Не-а! 😜 Подумай и приходи снова.',[['Хорошо',qBack]]));
  else qWin(this,'Они придут? Чудесно! Ты лучший почтальон в Манглиси ✉',[[60,5]]);return true}});

function qTorches(){const[vx,vz]=qV(),h=qGround(vx,vz);let n=0;for(let x=vx-32;x<=vx+32;x++)for(let z=vz-4;z<=vz+4;z++)for(let y=h-3;y<=h+5;y++)if(get(x,y,z)===XB.torch)n++;return n}
qDef({id:'torch',n:'Светлая улица',who:'straight',
 ask:'Ночью на нашей улице темно, и мне страшно 😟 Поставь 6 факелов вдоль улицы — на дорогу или рядом с ней! Факел делают в крафте из угля и доски.',
 go:'Улица — это дорога между заборами. Я жду! 🔦',
 start(a){a.n=qTorches()},
 log:a=>`Поставь факелы на улице 🔥: ${Math.min(6,a.n)} из 6`+(a.n>=6?' — покажи Насте ⭐':''),
 goal:a=>a.n>=6?qWho('straight'):{x:qV()[0]+.5,z:qV()[1]+.5,t:'🔥 Улица деревни'},
 want:a=>a.n>=6?'straight':null,slow(a){a.n=qTorches()},
 talk(a,vk){if(vk!=='straight')return false;a.n=qTorches();if(a.n<6){qSay(QN.straight,`Пока на улице ${a.n} из 6 факелов. Ставь их на дорогу или рядом 🔥`,[['Хорошо',qBack]]);return true}
  qWin(this,'Как светло и красиво! Теперь мне не страшно ✨ А это тебе охранник — голем!',[[eggId(10),1]]);return true}});

// ================= step 2: animals, searching and puzzles =================
// the village in numbers (see buildDacha in terrain.js): its ground height, house rooms, free spots
const qVO=()=>vill(Math.floor(QS.v[0]/VC),Math.floor(QS.v[1]/VC)),qVH=()=>{const v=qVO();return v?v.h:qGround(...QS.v)};
// rooms: [x from, x to, z from, z to, floor y] - uncle Vano's two houses (and upstairs), Arsen's house, the three across the road
function qRooms(){const[vx,vz]=qV(),h=qVH(),R=[[vx-24,vx-20,vz-14,vz-11,h+1],[vx-8,vx-2,vz-15,vz-11,h+1],[vx-8,vx-2,vz-15,vz-11,h+5],[vx+14,vx+19,vz-10,vz-7,h+1]];
 [0,1,2].forEach(n=>{const hx=vx-28+n*21,W=n===1?9:7,D=n===1?7:6;R.push([hx+1,hx+W-2,vz+7,vz+4+D,h+1]);if(n===1)R.push([hx+1,hx+W-2,vz+7,vz+4+D,h+5])});return R}
// a free spot in the village: on the ground, in a yard or on a roof
function qVSpot(){const[vx,vz]=qV();for(let t=0;t<50;t++){const x=vx-30+Math.floor(rnd()*61),z=vz-16+Math.floor(rnd()*33),y=qGround(x,z);if(y>0&&!get(x,y+1,z)&&!get(x,y+2,z))return[x,z,y+1]}return[vx,vz,qVH()+1]}
// the free block nearest to [x,z,y] (a bed or a chest may stand there)
function qFreeAt(x,z,y){for(let r=0;r<3;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(!get(x+a,y,z+b)&&!get(x+a,y+1,z+b))return[x+a,z+b,y];return[x,z,y]}
const qVill2=(t,r)=>({x:qV()[0]+.5,z:qV()[1]+.5,t,r:r||34});

// ---- Alice's hens: three of them ran off in three directions
const HENS=['Пеструшка','Чернушка','Рябушка'];
qDef({id:'hens',n:'Куры Алисы',who:'curly',
 ask:'Беда! Мои куры Пеструшка, Чернушка и Рябушка разбежались по холмам — в разные стороны! 🐔 Найди всех трёх и приведи ко мне. Нажми на курицу — она пойдёт за тобой.',
 go:'Помощник покажет, где искать. Удачи!',
 start(a){const[vx,vz]=qV(),a0=rnd()*6.28;a.h=[0,1,2].map(k=>{const an=a0+k*2.09;for(let t=0;t<40;t++){const b=an+(rnd()-.5)*.9,r=30+rnd()*22,x=Math.floor(vx+Math.cos(b)*r),z=Math.floor(vz+Math.sin(b)*r),y=qGround(x,z);
   if(y>SEA&&y<H-4&&!(Math.abs(z-vz)<19&&Math.abs(x-vx)<33))return[x,z,0]}return[Math.floor(vx+Math.cos(an)*40),Math.floor(vz+Math.sin(an)*40),0]});a.c=a.h.map(h=>qArea(h,12))},
 log(a){const n=a.h.filter(h=>h[2]===2).length;return `Найди кур Алисы 🐔 Дома: ${n} из 3`+(a.h.some(h=>h[2]===1)?' · веди к Алисе ⭐':'')},
 want:a=>a.h.some(h=>h[2]===1)?'curly':null,
 goal(a){if(a.h.some(h=>h[2]===1))return qWho('curly');const k=a.h.findIndex(h=>h[2]===0);return k<0?qWho('curly'):{x:a.c[k][0]+.5,z:a.c[k][1]+.5,t:'🐔 '+HENS[k]+' где-то тут',r:14}},
 tick(a){a.h.forEach((h,k)=>{const m=qMob('hen'+k);if(m&&h[2]===1&&qDist(m.x,m.z)>24){m.x=p.x+1;m.z=p.z+1;m.y=p.y+1;m.vy=0}})},// left behind: catches up
 slow(a){const n=qMob('curly');a.h.forEach((h,k)=>{const vk='hen'+k;let m=qMob(vk);
   if(h[2]===0&&!m&&qDist(h[0],h[1])<45){const y=qGround(h[0],h[1]);if(y>0){spawnMob(1,h[0]+.5,y+1.1,h[1]+.5,vk);m=mobs[mobs.length-1];m.home=[h[0]+.5,h[1]+.5];m.hr=4}}
   if(h[2]===1&&!m){spawnMob(1,p.x+1,p.y+.5,p.z+1,vk);m=mobs[mobs.length-1];m.fol=true}
   if(h[2]===1&&m&&n&&Math.hypot(m.x-n.x,m.z-n.z)<6){h[2]=2;m.fol=false;m.home=[n.x,n.z];m.hr=5;snd(700,.1);say('🐔 '+HENS[k]+' дома!');qJournal()}});
  if(a.h.every(h=>h[2]===2))qWin(this,'Все три дома! Спасибо! 🐔🐔🐔 Вот тебе яйца — у тебя тоже будут куры 🐣',[[eggId(1),3]])},
 talk(a,vk,m){if(!/^hen/.test(vk))return false;const k=+vk[3],h=a.h[k];
  if(h[2]===0){h[2]=1;m.fol=true;m.home=null;snd(900,.08);qJournal();qSay('🐔 '+HENS[k],'Ко-ко-ко! Это '+HENS[k]+'. Она пойдёт за тобой к Алисе.',[['🐔 Пойдём!',qBack]])}
  else qSay('🐔 '+HENS[k],h[2]===1?'Ко-ко! '+HENS[k]+' идёт за тобой.':'Ко-ко! '+HENS[k]+' уже дома.',[['🙂',qBack]]);return true}});

// ---- race with Bella: from her pen to a flag far away
qDef({id:'race',n:'Гонка с Беллой',who:'arsen',
 ask:'Белла думает, что она самая быстрая в Манглиси! 🐐 Давай устроим гонку до флажка 🚩 Белла быстрая: беги, не останавливайся! (Чтобы бежать, толкай джойстик до самого края.) Летать нельзя!',
 go:'Встань рядом с Беллой у её загона — и начнём!',
 start(a){a.f=qSpot(...qPen(qV()),45,60)},
 log:a=>a.st===0?'Встань рядом с Беллой у загона 🐐':a.st===1?'Приготовься... 🏁':'Беги к флажку 🚩 быстрее Беллы!',
 goal:a=>a.st<2?(()=>{const b=qMob('bella'),[x,z]=qPen(qV());return{x:b?b.x:x+.5,z:b?b.z:z+.5,t:'🐐 Старт у Беллы'}})():{x:a.f[0]+.5,z:a.f[1]+.5,t:'🚩 Финиш'},
 tick(a,dt){qObj('race',a.f,'flag');const b=qMob('bella');if(!b)return;
  if(a.st===0){if(qDist(b.x,b.z)<4){a.st=1;a.t=3.99;b.home=null;b.go=false}return}
  if(a.st===1){const n=Math.ceil(a.t);a.t-=dt;if(Math.ceil(a.t)!==n){if(a.t>0){say('⏱ '+Math.ceil(a.t)+'...');snd(440,.15)}else{say('🏁 Марш!');snd(880,.3);a.st=2;b.run=a.f;b.rsp=5.4;a.lx=b.x;a.lz=b.z;a.lt=1.5}}qJournal();return}
  if(fly){this.lose(a,b,'В гонке летать нельзя! 😄 Давай ещё раз.');return}
  if((a.lt-=dt)<=0){a.lt=1.5;if(Math.hypot(b.x-a.lx,b.z-a.lz)<.8){const d=Math.hypot(a.f[0]-b.x,a.f[1]-b.z)||1;b.x+=(a.f[0]-b.x)/d*1.5;b.z+=(a.f[1]-b.z)/d*1.5;b.y+=1.5;b.vy=0}a.lx=b.x;a.lz=b.z}// stuck: Bella jumps over
  if(qDist(a.f[0]+.5,a.f[1]+.5)<2.5){b.run=null;b.home=qPen(qV());b.hr=3;qWin(this,'Ты обогнала Беллу! 🏆 Самая быстрая в Манглиси! Белла говорит: бе-е, нечестно! 😄',[[TOOL0+19,1]]);return}
  if(Math.hypot(a.f[0]+.5-b.x,a.f[1]+.5-b.z)<1.6)this.lose(a,b,'Бе-е-е! 🐐 Белла прибежала первой! Попробуй ещё раз — встань рядом с ней.')},
 lose(a,b,t){a.st=0;b.run=null;const[x,z]=qPen(qV()),y=qGround(x,z);b.x=x+.5;b.z=z+.5;b.y=y+1.1;b.vy=0;b.home=[x,z];b.hr=3;snd(200,.3);say(t);qJournal()}});

// ---- frogs in Arsen's pool
const qPool=()=>[qV()[0]+25,qV()[1]-11];
qDef({id:'frogs',n:'Лягушки в бассейне',who:'arsen',
 ask:'Ой! В мой бассейн запрыгнули 5 лягушек 🐸 и не дают купаться! Поймай их всех — нажимай на лягушку. Только они очень прыгучие!',
 go:'Бассейн у меня во дворе. Лови! 🐸',
 start(a){a.f=[0,0,0,0,0]},
 log:a=>{const n=a.f.filter(Boolean).length;return n<5?`Поймай лягушек в бассейне Арсена 🐸: ${n} из 5`:'Отдай лягушек Арсену ⭐'},
 goal:a=>a.f.every(Boolean)?qWho('arsen'):{x:qPool()[0]+.5,z:qPool()[1]+.5,t:'🐸 Бассейн Арсена'},
 want:a=>a.f.every(Boolean)?'arsen':null,
 slow(a){const[x,z]=qPool(),h=qVH();if(qDist(x,z)>50)return;a.f.forEach((c,k)=>{if(c||qMob('frog'+k))return;spawnMob(4,x-1+rnd()*3,h+.6,z-2+rnd()*5,'frog'+k);const m=mobs[mobs.length-1];m.home=[x+.5,z+.5];m.hr=2.5})},
 tick(a,dt){for(const m of mobs)if(/^frog/.test(m.vk)&&qDist(m.x,m.z)<2.5&&m.vy<=0&&rnd()<dt*2){m.vy=7;m.ta=Math.atan2(m.x-p.x,m.z-p.z)+Math.PI;m.go=true}},// close to you: jump away
});
QD.frogs.talk=function(a,vk,m){if(/^frog/.test(vk)){const k=+vk[4];a.f[k]=1;const j=mobs.indexOf(m);if(j>=0){scene.remove(m.g);mobs.splice(j,1)}snd(1000,.06);setTimeout(()=>snd(1300,.06),80);say('🐸 Поймала! '+a.f.filter(Boolean).length+' из 5');qJournal();return true}
 if(vk!=='arsen'||!a.f.every(Boolean))return false;qWin(this,'Ура, бассейн свободен! 🏊 Я отнесу лягушек на речку. Держи изумруды!',[[60,3],[eggId(4),1]]);return true};

// ---- grandpa Arshak's glasses: somewhere in one of the houses
qDef({id:'glasses',n:'Очки дедушки Аршака',who:'bald',
 ask:'Ой, где же мои очки? 👓 Без них я ничего не вижу! Я ходил в гости во все дома нашей деревни... Они где-то в одном из домов. Поищешь? Вверху будет подсказка: холодно или горячо.',
 go:'Заходи в дома — и на второй этаж тоже! Очки маленькие, смотри на полу 👓',
 start(a){const R=qRooms();for(let t=0;t<80;t++){const r=R[Math.floor(rnd()*R.length)],x=r[0]+Math.floor(rnd()*(r[1]-r[0]+1)),z=r[2]+Math.floor(rnd()*(r[3]-r[2]+1));if(!get(x,r[4],z)&&!get(x,r[4]+1,z)){a.g=[x,z,r[4]];return}}a.g=[...qV(),qVH()+1]},
 log:a=>a.st?'Отнеси очки дедушке Аршаку ⭐':'Найди очки 👓 в домах деревни · '+qHot(Math.hypot(p.x-a.g[0]-.5,p.z-a.g[1]-.5,(p.y-a.g[2])*2)),
 goal:a=>a.st?qWho('bald'):qVill2('👓 Очки в одном из домов'),
 want:a=>a.st?'bald':null,
 tick(a){if(!a.st)qPickOne('glasses',a.g,'glasses',()=>{a.st=1;qJingle();say('👓 Ты нашла очки дедушки Аршака!');qJournal()})},
 talk(a,vk){if(vk!=='bald'||!a.st)return false;qWin(this,'Мои очки! Теперь я снова всё вижу 😄 Спасибо!',[[TOOL0+12,1]]);return true}});

// ---- feed 5 different animals: bread, wheat or seeds in your hand, tap the animal
const qAnimal=m=>m.i!==9&&m.i!==10&&!MOBS[m.i][11]&&!m.vk,qFood=t=>t===302||t===301||t===XB.wheat||t>400&&t<480;
function qFeedTap(m){if(!QS||!QS.a||!qAnimal(m))return false;for(const id in QS.a){const q=QD[id];if(q.feed&&q.feed(QS.a[id],m))return true}return false}
qDef({id:'feed',n:'Покорми животных',who:'bald',
 ask:'Животные в Манглиси проголодались! 🥕 Покорми 5 РАЗНЫХ животных: возьми в руку хлеб, пшеницу или семена и нажми на животное. Одно и то же животное два раза не считается!',
 go:'Ищи животных на холмах вокруг деревни: свиней, коров, коз, кроликов...',
 start(a){a.k=[]},
 log:a=>a.k.length>=5?'Расскажи дедушке Аршаку, что все сыты ⭐':`Покорми 5 разных животных 🥕: ${a.k.length} из 5`+(a.k.length?' ('+a.k.map(i=>MOBS[i][0]).join(', ')+')':''),
 goal:a=>a.k.length>=5?qWho('bald'):Object.assign(qVill2('🐾 Животные на холмах',70),{in:'🐾 Ищи животных вокруг'}),
 want:a=>a.k.length>=5?'bald':null,
 feed(a,m){if(a.k.length>=5||!qFood(HB[cur]))return false;const nm=MOBS[m.i][0];
  if(a.k.includes(m.i)){qSay('🐾 '+nm,'Ням! Но этот зверь уже сыт — найди другое животное!',[['Хорошо',qBack]]);return true}
  a.k.push(m.i);use();m.vy=5;snd(600,.08);setTimeout(()=>snd(800,.08),100);say('😋 '+nm+': ням-ням! '+a.k.length+' из 5');qJournal();return true},
 talk(a,vk){if(vk!=='bald')return false;if(a.k.length<5){qSay(QN.bald,`Покормлено ${a.k.length} из 5. Возьми хлеб или пшеницу в руку и нажми на животное.`,[['Хорошо',qBack]]);return true}
  qWin(this,'Все сыты и довольны! 🐷🐮🐐 Вот тебе яйцо коровы и хлеб.',[[eggId(2),1],[302,5]]);return true}});

// ---- the compass: grandpa's note says where to go, only by the sides of the world (north = С on the minimap)
const QDIR=[['на север','⬆ С',0,-1],['на восток','➡ В',1,0],['на юг','⬇ Ю',0,1],['на запад','⬅ З',-1,0]];
qDef({id:'compass',n:'Компас',who:'bald',
 ask:'Я нашёл старую записку моего деда 📜 Там написано, куда идти, — но только по сторонам света! Север на карте — это буква «С». Пойдёшь по записке? В конце — подарок!',
 go:'Начни в конце нашей улицы. Дальше читай записку вверху — помощник там уже не поможет 😉',
 start(a){const[vx,vz]=qV();a.w=[[vx+34,vz]];let d=-1;
  for(let k=0;k<3;k++){let ok=null;for(let t=0;t<40&&!ok;t++){const di=Math.floor(rnd()*4);if(di===d||d>=0&&(di+2)%4===d)continue;const n=12+Math.floor(rnd()*14),[x0,z0]=a.w[a.w.length-1],x=x0+QDIR[di][2]*n,z=z0+QDIR[di][3]*n;
    if(Math.abs(z-vz)<20&&Math.abs(x-vx)<34)continue;if(qGround(x,z)>SEA)ok=[x,z,di,n]}if(!ok)break;a.w.push(ok);d=ok[2]}},
 log(a){if(a.st===0)return'Встань в начале пути: в конце улицы 🧭';if(a.st>=a.w.length)return'Ты пришла! Подарок где-то совсем рядом 🎁';
  const[,,di,n]=a.w[a.st],[px,pz]=a.w[a.st-1],gone=Math.round((p.x-px-.5)*QDIR[di][2]+(p.z-pz-.5)*QDIR[di][3]);
  return `📜 Шаг ${a.st} из ${a.w.length-1}: иди ${qBl(n)} ${QDIR[di][0]} ${QDIR[di][1]} · прошла ${Math.max(0,Math.min(gone,n))}`},
 goal:a=>a.st===0?{x:a.w[0][0]+.5,z:a.w[0][1]+.5,t:'🧭 Начало пути'}:null,
 tick(a){if(a.st<a.w.length){const[x,z]=a.w[a.st];if(qDist(x+.5,z+.5)<3.5){a.st++;snd(880,.1);if(a.st>=a.w.length)say('🧭 Ты на месте! Ищи подарок 🎁');qJournal()}}
  else{const[x,z]=a.w[a.w.length-1];qPickOne('compass',[x,z],'gift',()=>qWin(this,'Ты прошла по записке деда! Настоящая путешественница 🧭',[[TOOL0+17,1],[60,3]]),'#3a7ad8')}},
 talk(a,vk){if(vk!=='bald'||a.st===0||a.st>=a.w.length)return false;
  qSay(QN.bald,'Заблудилась? Можно начать сначала — с конца улицы.',[['🔁 Сначала',()=>{a.st=0;qTr='compass';qJournal();qBack()}],['Нет, иду дальше',qBack]]);return true}});

// ---- night watch: beat 5 monsters near the village
// natural monsters and quest creatures (they have a vk) call the quests' kill hooks
function qKill(m){if(!QS||!QS.a||!MOBS[m.i][11]&&!m.vk)return;for(const id in QS.a){const q=QD[id];q&&q.kill&&q.kill(QS.a[id],m)}}
qDef({id:'night',n:'Ночной дозор',who:'bald',
 ask:'Здравствуй! Я дедушка Аршак. По ночам к деревне приходят монстры и топчут грядки 😟 Постой ночью на страже и прогони 5 монстров рядом с деревней! Возьми меч.',
 go:()=>'Монстры приходят ночью 🌙 '+qNightTip(),
 cant:()=>WS.mon?'':'В этом мире монстры выключены — у нас тихо 😊 Включи монстров в «🌍 Настройки мира» и приходи.',
 start(a){a.k=0},
 log:a=>a.st?'Расскажи дедушке Аршаку, что ночь прошла спокойно ⭐':`Ночной дозор 🌙 Прогони монстров у деревни: ${a.k} из 5`,
 goal:a=>a.st?qWho('bald'):Object.assign(qVill2('🌙 Деревня',60),{in:'🌙 Стой на страже здесь'}),
 want:a=>a.st?'bald':null,
 talk(a,vk){if(vk!=='bald')return false;if(!a.st){qSay(QN.bald,`Пока прогнано ${a.k} из 5. Монстры приходят ночью 🌙`,[['Хорошо',qBack]]);return true}
  qWin(this,'Спасибо, храбрая стражница! Грядки целы. Держи настоящий алмазный меч ⚔',[[TOOL0+16,1]]);return true},
 kill(a,m){if(a.st||m.vk)return;const[vx,vz]=qV();if(Math.hypot(m.x-vx,m.z-vz)>80)return;a.k++;say(`🌙 Монстр прогнан: ${a.k} из 5`);if(a.k>=5){a.st=1;qJingle()}qJournal()}});

// ---- the secret word: notes with letters around the village
const QWORD=[['ДРУЖБА','ДОРОГА','ДУБИНА'],['СОЛНЦЕ','СЕРДЦЕ','СЛОНИК'],['РАДУГА','РАКЕТА','ДОРОГА'],['ПОДАРОК','ПОРОШОК','ПОВАРЁНОК']];
qDef({id:'word',n:'Секретное слово',who:'curly',
 ask:'Я спрятала по деревне записки, и на каждой — одна буква 📝 Собери их все и догадайся, какое слово я загадала! Записки бывают даже на крышах.',
 go:'Ищи белые записки с буквами! 📝',
 start(a){const w=QWORD[Math.floor(rnd()*QWORD.length)];a.w=w;a.l=[...w[0]].sort(()=>rnd()-.5).map(ch=>[...qVSpot(),ch,0])},
 log:a=>{const got=a.l.filter(l=>l[4]).map(l=>l[3]);return got.length<a.l.length?`Собери записки с буквами 📝 ${got.length} из ${a.l.length}`+(got.length?' · буквы: '+got.join(' '):''):'Буквы: '+got.join(' ')+' — какое слово? Скажи Алисе ⭐'},
 goal:a=>a.l.every(l=>l[4])?qWho('curly'):qVill2('📝 Записки в деревне'),
 want:a=>a.l.every(l=>l[4])?'curly':null,
 tick(a){a.l.forEach((l,i)=>{if(!l[4])qPickOne('word'+i,[l[0],l[1],l[2]],'note',()=>{l[4]=1;snd(900,.08);say('📝 Буква «'+l[3]+'»!');qJournal()},l[3])})},
 talk(a,vk){if(vk!=='curly'||!a.l.every(l=>l[4]))return false;const got=a.l.map(l=>l[3]).join(' ');
  qAsk(QN.curly,[['Твои буквы: '+got+'. Какое слово я загадала?',a.w]],0,()=>qWin(this,'Правильно! Ты разгадала моё секретное слово! 🔤',[[TOOL0+40,1],[eggId(18),1]]),
   ()=>qSay(QN.curly,'Не-а! 😜 Посмотри на буквы внимательно: в этом слове есть буквы, которых у тебя нет!',[['Подумаю',qBack]]));return true}});

// ---- the stars: 5 fell down into the village, one of them onto Arsen's flat roof
qDef({id:'stars',n:'Тайные звёздочки',who:'straight',
 ask:'Ночью с неба упали 5 звёздочек ⭐ и спрятались в нашей деревне — даже на крышах! Собери их все, а я загадаю на них желание ✨',
 go:'Смотри внимательно: на земле, во дворах и на крышах! Чтобы залезть на крышу, поставь блоки как лесенку 🧱',
 start(a){const[vx,vz]=qV(),h=qVH();a.s=[[...qFreeAt(vx+16,vz-9,h+6),0]];for(let i=0;i<4;i++)a.s.push([...qVSpot(),0])},
 log:a=>{const n=a.s.filter(s=>s[3]).length;return n<5?`Собери звёздочки ⭐: ${n} из 5`:'Отнеси звёздочки Насте ⭐'},
 goal:a=>a.s.every(s=>s[3])?qWho('straight'):qVill2('⭐ Звёздочки в деревне'),
 want:a=>a.s.every(s=>s[3])?'straight':null,
 tick(a){a.s.forEach((s,i)=>{if(!s[3])qPickOne('stars'+i,[s[0],s[1],s[2]],'star',()=>{s[3]=1;snd(1200,.08);setTimeout(()=>snd(1600,.08),90);say('⭐ Звёздочка! '+a.s.filter(s=>s[3]).length+' из 5');qJournal()})})},
 talk(a,vk){if(vk!=='straight'||!a.s.every(s=>s[3]))return false;qWin(this,'Все пять! ✨ Загадываю желание: чтобы ты всегда была счастливой! Держи подарок.',[[17,2],[15,3]]);return true}});

// ---- Nastya's birthday: friends hid 4 presents; each friend (and Bella) gives a hint
const QBD=[['arsen','Мой подарок лежит на крыше моего белого дома 🏠 Поставь блоки как лесенку и залезай!','#e02848'],['bald','Мой подарок спрятан в огороде дяди Вано, между грядками 🌾','#3a9a3a'],
 ['curly','Мой подарок — у бассейна Арсена 💧','#3a7ad8'],['bella','Бе-е-е! 🐐 (Белла смотрит на двухэтажный дом дяди Вано... на второй этаж! Туда ведёт лестница снаружи)','#a040c0']];
qDef({id:'bday',n:'День рождения Насти',who:'straight',
 ask:'Сегодня мой день рождения! 🎂 Друзья спрятали для меня 4 подарка, а я не могу их найти. Спроси подсказки у Арсена, дедушки Аршака, Алисы и козы Беллы — и принеси подарки мне!',
 go:'Ура! Начни с подсказок. Нажми на каждого друга 🎁',
 start(a){const[vx,vz]=qV(),h=qVH(),gx=vx-29+Math.floor(rnd()*12);a.p=[[...qFreeAt(vx+17,vz-8,h+6),0],[...qFreeAt(gx,vz-6,h+1),0],[...qFreeAt(vx+21,vz-11,h+1),0],[...qFreeAt(vx-5,vz-13,h+5),0]]},
 log:a=>{const n=a.p.filter(q=>q[3]===2).length,ask=QBD.filter((d,i)=>!a.p[i][3]).map(d=>({arsen:'Арсена',bald:'дедушки Аршака',curly:'Алисы',bella:'Беллы'})[d[0]]);
  return n<4?`Подарки для Насти 🎁: ${n} из 4 · `+(ask.length?'спроси подсказки у '+ask.join(', '):'ищи по подсказкам'):'Отнеси подарки Насте ⭐'},
 goal(a){if(a.p.every(q=>q[3]===2))return qWho('straight');const i=a.p.findIndex(q=>q[3]===0);if(i>=0)return i===3?(()=>{const b=qMob('bella');return b?{x:b.x,z:b.z,t:'🐐 Белла'}:qWho('arsen')})():qWho(QBD[i][0]);return qVill2('🎁 Подарки по подсказкам')},
 want:a=>a.p.every(q=>q[3]===2)?'straight':(QBD.find((d,i)=>!a.p[i][3])||[null])[0],
 tick(a){a.p.forEach((q,i)=>{if(q[3]===1)qPickOne('bday'+i,[q[0],q[1],q[2]],'gift',()=>{q[3]=2;qJingle();say('🎁 Подарок! '+a.p.filter(q=>q[3]===2).length+' из 4');qJournal()},QBD[i][2])})},
 talk(a,vk){const i=QBD.findIndex(d=>d[0]===vk);
  if(i>=0&&a.p[i][3]===0){a.p[i][3]=1;qJournal();qSay(vk==='bella'?'🐐 Белла':QN[vk],QBD[i][1],[['Найду!',qBack]]);return true}
  if(vk!=='straight'||!a.p.every(q=>q[3]===2))return false;
  qWin(this,'Целых четыре подарка! 🎁🎁🎁🎁 Спасибо! Это самый лучший день рождения! Угощайся тортом 🎂',[[CAKE[0],1],[eggId(24),1]]);return true}});

// ================= quest builds =================
// after put() the chunk meshes (and the light) must be rebuilt, or the build is invisible but solid
const qRemesh=(x0,z0,x1,z1)=>{for(let cx=(x0-1)>>4;cx<=(x1+1)>>4;cx++)for(let cz=(z0-1)>>4;cz<=(z1+1)>>4;cz++)remesh(cx,cz)};
// QS.bb: the boxes [x0,z0,x1,z1] of everything quests built, so a new build keeps away from them
const qBB=(x0,z0,x1,z1)=>{QS.bb=Array.isArray(QS.bb)?QS.bb:[];QS.bb.push([x0,z0,x1,z1])},
 qOverBB=(x0,z0,x1,z1,m=2)=>Array.isArray(QS.bb)&&QS.bb.some(b=>x1+m>=b[0]&&x0-m<=b[2]&&z1+m>=b[1]&&z0-m<=b[3]);
// has anybody changed these columns (the player built or dug, or a quest built)? compared with the world as it was generated
const qGenC=new Map();
function qTouched(x0,z0,x1,z1){for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=ck(x>>4,z>>4),c=CH.get(k);if(!c||!c.mod)continue;
  let g=qGenC.get(k);if(!g){g=genChunk(x>>4,z>>4).b;qGenC.set(k,g)}for(let y=0;y<H;y++){const i=ci(x,y,z);if(c.b[i]!==g[i])return true}}return false}
// a place where a quest may build: nothing built there by you or another quest
const qFreeLand=(x0,z0,x1,z1)=>!qOverBB(x0,z0,x1,z1)&&!qTouched(x0,z0,x1,z1);

// ================= the engine =================
// the next quest a villager can give: their quests go one after another
// a quest that cannot be given now (cant() says why) is skipped when a later one can be given; if all are blocked, the first one is returned (its cant text is shown)
// a quest you are doing that is blocked now (e.g. monsters were switched off) does not hold the villager's next quests back
const qBlk=q=>!!(q.cant&&q.cant()),qBusy=vk=>QQ.find(q=>q.who===vk&&qA(q.id)&&!qBlk(q));
function qNext(vk){if(!qGoat()||qBusy(vk))return null;let bl=null;for(const q of QQ){if(q.who!==vk||qD(q.id))continue;if(qBlk(q)){bl=bl||q;continue}if(qA(q.id))continue;return q}return bl}
// a quest's place in the journal: done, doing, open (who gives it) or locked (what to do first)
function qStat(q){if(qD(q.id))return['done'];if(qA(q.id)){const c=q.cant&&q.cant();return c?['lock',c]:['act']}if(!qGoat())return['lock','Сначала помоги Арсену найти козу'];
 const c=q.cant&&q.cant();if(c)return['lock',c];const n=qNext(q.who);if(n===q)return['open','Возьми у: '+QN[q.who]];
 const act=qBusy(q.who);if(act)return['lock','Сначала закончи: «'+act.n+'»'];// a later quest is being done
 const prev=n||QQ.find(o=>o.who===q.who&&!qD(o.id));return['lock','Сначала: «'+prev.n+'»']}
// a villager has a quest for you now (not one that is blocked: it only shows its reason when you talk)
const qOffer=k=>{const n=qNext(k);return !!n&&!(n.cant&&n.cant())};
function qStart(q){QS.d=QS.d||[];QS.a=QS.a||{};const a=QS.a[q.id]={st:0},no=q.start&&q.start(a);qGenC.clear();
 if(typeof no==='string'){delete QS.a[q.id];qTrFix();qJournal();qSay(QN[q.who],no,[['Хорошо',qBack]]);return}// start() said why it cannot begin now
 qTr=q.id;snd(660,.1);qJournal();
 if(!qOpen){if(q.go)qSay(QN[q.who],typeof q.go==='function'?q.go(a):q.go,[['Иду!',qBack]]);else qBack()}}
// the helper moves on when its quest is done or stopped
function qTrFix(){if(qTr&&!qD(qTr)&&(qTr==='goat'||QD[qTr]))return;qTr=QS&&QS.a&&Object.keys(QS.a)[0]||null}
function qWin(q,text,gifts){QS.d.push(q.id);delete QS.a[q.id];qObjDel(q.id);qTrFix();(gifts||[]).forEach(([t,n])=>{for(let i=0;i<n;i++)giveOrDrop(t)});qJournal();qJingle();say('✅ Задание выполнено: «'+q.n+'»');
 const g=(gifts||[]).map(([t,n])=>nameOf(t)+(n>1?' ×'+n:'')).join(', ');qSay(QN[q.who],text+(g?' 🎁 Подарок: '+g:''),[['Спасибо!',qBack]])}
const QBYE={arsen:'Белла передаёт привет: бе-е! 🐐',bald:'Хорошего дня! Скоро у меня будет для тебя дело 😉',curly:'Приходи ещё поиграть! 🧩',straight:'Ты моя лучшая подружка! 💕',arshak:'Спасибо, девочка! Заходи, когда захочешь новое дело 👴'};
// talking to a villager after the goat (Arsen) or any time (the others)
const qWants=(q,a,k)=>{const w=q.want&&q.want(a);return w===k||Array.isArray(w)&&w.includes(k)};
function qTalk(k,m){if(QS&&QS.a){const rank=id=>(qWants(QD[id],QS.a[id],k)?0:2)+(QD[id].pri?0:1);// e.g. speed mail is not stuck behind a quest that answers every tap
  for(const id of Object.keys(QS.a).sort((x,y)=>rank(x)-rank(y))){const q=QD[id];if(!QS.a[id]||qBlk(q)&&!qWants(q,QS.a[id],k))continue;/* a blocked quest can still be handed in */if(q.talk&&q.talk(QS.a[id],k,m))return}}
 if(k==='bella'){qSay('🐐 Белла','Бе-е-е! 🐐 Белла рада тебя видеть.',[['🙂',qBack]]);return}
 if(!QN[k]){qSay(/^frog/.test(k)?'🐸 Лягушка':'🐔 Курица',/^frog/.test(k)?'Ква-ква! 🐸':'Ко-ко-ко! 🐔',[['🙂',qBack]]);return}
 const who=QN[k];
 if(!qGoat()){qSay(who,k==='arsen'?'Белла уже дома? Спасибо!':k==='arshak'?'Здравствуй, девочка! Я дядя Вано. Сначала помоги соседу Арсену: у него убежала коза Белла. А потом приходи ко мне — у меня есть для тебя хитрые дела 🧠':'Привет! Ты видела Арсена? У него убежала коза Белла. Помоги ему, пожалуйста!',[['Хорошо',qBack]]);return}
 const n=qNext(k);if(n){const c=n.cant&&n.cant();if(c){qSay(who,c,[['Хорошо',qBack]]);return}qSay(who,typeof n.ask==='function'?n.ask():n.ask,[['✅ Помогу!',()=>qStart(n)],['Потом',qBack]]);return}
 const mine=qBusy(k);if(mine){qSay(who,'Как дела? '+mine.log(qA(mine.id)),[['Стараюсь!',qBack]]);return}
 qSay(who,QBYE[k],[['Пока!',qBack]])}
// every frame: marks over heads, the quests' own work, the helper
let qT2=0;const QERR=new Set(),qErr=(id,e)=>{if(!QERR.has(id)){QERR.add(id);console.error('quest',id,e)}};// report a broken quest once, not every frame
function qChain(dt){qGuide();if(!qGoat())return;
 for(const k in QN){const m=qMob(k);if(!m)continue;let ch=qOffer(k)?'!':'';for(const id in QS.a){if(qWants(QD[id],QS.a[id],k))ch='?'}qMark(m,ch)}
 for(const k in QOB){const o=QOB[k];o.t+=dt;if(o.spin)o.g.rotation.y+=dt*1.5;else o.g.position.y=o.b+Math.sin(o.t*2.5)*.08}
 if(qOpen)return;for(const id in QS.a){const q=QD[id];if(q.tick)try{q.tick(QS.a[id],dt)}catch(e){qErr(id,e)}}
 if((qT2-=dt)<=0){qT2=.5;for(const id in QS.a){const q=QD[id];if(q.slow)try{q.slow(QS.a[id])}catch(e){qErr(id,e)}}qJournal()}}

// ================= the helper: an arrow at the top, a star on the minimap, a light pillar over the goal =================
// the nearest Manglisi village, even far away (for the goat before it starts)
function qFarVill(){const gx=Math.floor(p.x/VC),gz=Math.floor(p.z/VC);let best=null,bd=1e9;
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const v=vill(gx+a,gz+b);if(!v||v.kind!=='dacha')continue;const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd){bd=d;best=v}}return best}
function qGoal(id){
 if(id==='goat'){const s=QS?QS.s:0;if(s===1)return{x:QS.g[0]+.5,z:QS.g[1]+.5,t:'🐐 Белла где-то тут',r:14};
  const a=qMob('arsen');if(a)return{x:a.x,z:a.z,t:QN.arsen};const v=QS?{x:QS.v[0],z:QS.v[1]}:qFarVill();if(!v)return null;
  const[hx,hz]=qHome([v.x,v.z]);return Math.hypot(hx-p.x,hz-p.z)<60?{x:hx+.5,z:hz+.5,t:QN.arsen}:{x:v.x+.5,z:v.z+.5,t:'🏡 Деревня Манглиси'}}
 const q=QD[id],a=qA(id);if(!q)return null;try{return a?(q.goal?q.goal(a):qWho(q.who)):qWho(q.who)}catch(e){return null}}// (a broken quest state: no helper)
const qArEl=qEl('qArrow');let qPil=null;
function qGuide(){const g=qTr&&!qOpen?qGoal(qTr):null;
 if(!g){qArEl.style.display='none';if(qPil)qPil.visible=false;return}
 const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz),cs=Math.cos(yaw),sn=Math.sin(yaw),u=dx*cs-dz*sn,w=dx*sn+dz*cs;
 const inside=g.r&&d<g.r;qArEl.style.display='flex';
 qArEl.firstChild.style.transform=`rotate(${Math.atan2(u,-w)}rad)`;qArEl.firstChild.style.visibility=inside||d<3?'hidden':'visible';
 const t=inside?g.in||'🔍 Ищи здесь!':d<3?g.t+' — ты на месте!':g.t+' — '+qBl(Math.round(d));if(qArEl.lastChild.textContent!==t)qArEl.lastChild.textContent=t;
 // the light pillar: only for places you can see (not for search areas), hidden when you are next to it
 if(!qPil){qPil=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,70,10,1,true),new THREE.MeshBasicMaterial({color:'#ffd21a',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));scene.add(qPil)}
 qPil.visible=!g.r&&d>6;if(qPil.visible){const y=qGround(Math.floor(g.x),Math.floor(g.z));qPil.position.set(g.x,Math.max(y,SEA)+36,g.z)}}
// minimap: the goal (a star, or a yellow ring for a search area) and ❗ over villagers with a quest for you
function qMap2(mx,rot,C,dpr){const lim=C-9*dpr,put=(x,z,ch)=>{let[u,w]=rot(x,z);const d=Math.hypot(u,w);if(d>lim){u*=lim/d;w*=lim/d}mx.fillText(ch,C+u,C+w)};
 if(qGoat())for(const k in QN)if(qOffer(k)){const m=qMob(k);if(m)put(m.x,m.z,'❗')}
 const g=qTr&&qGoal(qTr);if(!g)return;
 if(g.r){const[u,w]=rot(g.x,g.z),R=g.r*(C*2/(mapBig?144:72));mx.fillStyle='rgba(255,210,26,.22)';mx.beginPath();mx.arc(C+u,C+w,R,0,7);mx.fill()}else put(g.x,g.z,'⭐')}

// ================= the journal =================
const qJEl=qEl('qJ');
function qJOpen(){const L=qEl('qJList');L.innerHTML='';qEl('qJBox').firstChild.innerHTML='📜 Задания'+(qD('fest')?'<div style="font-size:14px;color:#ffd21a;margin-top:2px">🏅 Почётный житель Манглиси</div>':'');const all=[{id:'goat',n:'Пропавшая коза',who:'arsen'}].concat(QQ);
 const st=q=>q.id==='goat'?(qGoat()?['done']:QS&&QS.s>=1?['act']:['open','Возьми у: '+QN.arsen]):qStat(q);
 const order={act:0,open:1,lock:2,done:3};
 all.map(q=>[q,st(q)]).sort((a,b)=>order[a[1][0]]-order[b[1][0]]).forEach(([q,[s,why]])=>{
  const r=document.createElement('div');r.className='qjR '+s+(qTr===q.id?' tr':'');
  const ic={act:'▶',open:'❗',lock:'🔒',done:'✅'}[s];
  const line=s==='act'?(q.id==='goat'?qEl('qLogT').textContent||'Помоги Арсену':q.log(qA(q.id))):s==='done'?'Готово!':why;
  r.innerHTML='<b></b><span></span>'+(s==='act'||s==='open'?'<i>'+(qTr===q.id?'📍 Помощник ведёт сюда':'Нажми — помощник покажет путь')+'</i>':'');
  r.querySelector('b').textContent=ic+' '+q.n;r.querySelector('span').textContent=line;
  if(s==='act'||s==='open')r.onclick=e=>{e.stopPropagation();qTr=qTr===q.id?null:q.id;qJEl.style.display='none';qOpen=false;
   if(qTr){const g=qGoal(qTr);say('📍 Помощник покажет путь'+(g?': '+g.t:''))}else say('Помощник выключен');qBack()};
  L.appendChild(r)});
 qJEl.style.display='flex';qOpen=true;keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;holding=false;document.exitPointerLock&&document.exitPointerLock()}
qEl('icQ').onclick=e=>{e.stopPropagation();qJOpen()};
qEl('qJX').onclick=e=>{e.stopPropagation();qJEl.style.display='none';qOpen=false;qBack()};
