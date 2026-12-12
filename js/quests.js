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
const qBl=n=>n+' '+(n%10===1&&n%100!==11?'блок':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'блока':'блоков');
// where a villager is: the real one if it is near, else its home (Arsen) or the village middle
function qWho(vk){const m=qMob(vk);if(m)return{x:m.x,z:m.z,t:QN[vk]};if(!QS)return null;const[x,z]=vk==='arsen'?qHome(QS.v):QS.v;return{x:x+.5,z:z+.5,t:QN[vk]}}
// a dry spot r0-r1 blocks from (cx,cz), outside the village street
function qSpot(cx,cz,r0,r1){const[vx,vz]=qV();for(let t=0;t<60;t++){const a=rnd()*6.28,r=r0+rnd()*(r1-r0),x=Math.floor(cx+Math.cos(a)*r),z=Math.floor(cz+Math.sin(a)*r);
  if(Math.abs(z-vz)<19&&Math.abs(x-vx)<33)continue;const y=qGround(x,z);if(y>SEA&&y<H-4)return[x,z]}return[Math.floor(cx+r0),Math.floor(cz+r0)]}
// a search area around a hidden thing: its middle is a bit off, so the helper does not give the exact place away
const qArea=([x,z],r)=>{const a=rnd()*6.28,k=rnd()*r*.6;return[Math.floor(x+Math.cos(a)*k),Math.floor(z+Math.sin(a)*k)]};
// riddles: buttons in a random order, the first answer in the list is right
function qAsk(who,qs,i,ok,bad){if(i>=qs.length)return ok();const[q,ans]=qs[i],o=ans.map((t,k)=>[t,k]).sort(()=>rnd()-.5);
 qSay(who,(qs.length>1?`Загадка ${i+1} из ${qs.length}: `:'')+q,o.map(([t,k])=>[t,()=>{if(k===0){snd(880,.08);qAsk(who,qs,i+1,ok,bad)}else{snd(200,.2);bad()}}]))}
// one thing on the ground per quest (a bell...)
const QOB={};
function qObj(id,at,kind){const o=QOB[id],key=at?kind+at.join(','):'';if(o&&o.key===key)return o;if(o){scene.remove(o.g);delete QOB[id]}if(!at)return null;
 const y=qGround(at[0],at[1]);if(y<0)return null;const g=new THREE.Group();
 if(kind==='bell'){const b=new THREE.Mesh(new THREE.CylinderGeometry(.06,.15,.2,8),new THREE.MeshLambertMaterial({color:'#f0c020',emissive:'#5a4000'}));g.add(b);
  const c=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.06),new THREE.MeshLambertMaterial({color:'#7a5a10'}));c.position.y=-.12;g.add(c);
  const r=new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.05),new THREE.MeshLambertMaterial({color:'#c0392b'}));r.position.y=.11;g.add(r)}
 g.position.set(at[0]+.5,y+1.15,at[1]+.5);scene.add(g);return QOB[id]={g,key,y}}
function qObjClear(){for(const k in QOB){scene.remove(QOB[k].g);delete QOB[k]}}

// ================= the quests (in the order of the journal) =================
qDef({id:'bell',n:'Колокольчик Беллы',who:'arsen',
 ask:'Белла вернулась, а её колокольчик 🔔 потерялся где-то в траве за деревней! Его почти не видно. Но когда подходишь близко, он звенит. А вверху будет подсказка: холодно или горячо. Найдёшь?',
 go:'Спасибо! Помощник покажет, где искать. Дальше слушай звон 🔔',
 start(a){a.b=qSpot(...qHome(qV()),24,40);a.c=qArea(a.b,14)},
 log:a=>a.st?'Отнеси колокольчик Арсену ⭐':'Найди колокольчик Беллы 🔔 '+qHot(qDist(a.b[0]+.5,a.b[1]+.5)),
 goal:a=>a.st?qWho('arsen'):{x:a.c[0]+.5,z:a.c[1]+.5,t:'🔔 Колокольчик где-то тут',r:16},
 want:a=>a.st?'arsen':null,
 tick(a,dt){if(a.st){qObj('bell',null);return}const o=qObj('bell',a.b,'bell'),d=qDist(a.b[0]+.5,a.b[1]+.5);if(o)o.g.rotation.y+=dt*2;
  if(d<22&&(a.dt=(a.dt||0)-dt)<=0){a.dt=.3+d/11;snd(1900-d*30,.05)}// rings faster and higher when you are close
  if(o&&d<1.8&&Math.abs(p.y-o.y-1)<2.5){a.st=1;qObj('bell',null);qJingle();say('🔔 Ты нашла колокольчик Беллы!');qJournal()}},
 talk(a,vk){if(vk!=='arsen'||!a.st)return false;qWin(this,'Мой колокольчик! Теперь я всегда услышу, где гуляет Белла 🐐',[[TOOL0+8,1]]);return true}});

const QZ=[['Зимой и летом одним цветом. Что это?',['🌲 Ёлка','❄ Снег','☀ Солнце']],['Не лает, не кусает, а в дом не пускает. Что это?',['🔒 Замок','🐱 Кошка','🪟 Окно']],
 ['Сколько ног у козы Беллы?',['4','2','6']],['Из чего в игре пекут хлеб?',['🌾 Из пшеницы','🪨 Из камня','🏖 Из песка']],['Что горит ночью и прогоняет темноту?',['🔥 Факел','🍃 Листва','🧱 Кирпич']],
 ['Сидит дед, во сто шуб одет. Кто его раздевает, тот слёзы проливает. Кто это?',['🧅 Лук','🥔 Картошка','🍎 Яблоко']],['Висит груша — нельзя скушать. Что это?',['💡 Лампочка','🍐 Груша','🎈 Шарик']],
 ['Что можно увидеть с закрытыми глазами?',['💤 Сон','🌙 Луну','🐐 Козу']],['Что становится больше, если из него брать?',['🕳 Яма','🍰 Торт','💧 Вода']],
 ['Кто ходит утром на четырёх ногах, днём на двух, а вечером на трёх?',['🧓 Человек','🐐 Коза','🐔 Курица']]];
function qNino(){const qs=QZ.slice().sort(()=>rnd()-.5).slice(0,5);
 qAsk(QN.curly,qs,0,()=>qWin(QD.quiz,'Все пять правильно! Ты самая умная в Манглиси! 🧠',[[TOOL0+20,1]]),
  ()=>qSay(QN.curly,'Не-а! 😜 Неправильно. Начнём сначала? Загадки будут другие!',[['🔁 Ещё раз',qNino],['Потом',qBack]]))}
qDef({id:'quiz',n:'Загадки Нино',who:'curly',
 ask:'Привет! Я Нино. Я знаю много загадок! Отгадаешь 5 подряд — получишь подарок. Но если ошибёшься — начнём сначала! Готова?',
 start(){qNino()},log:()=>'Отгадай 5 загадок Нино подряд 🧩',goal:()=>qWho('curly'),want:()=>'curly',
 talk(a,vk){if(vk!=='curly')return false;qNino();return true}});

function qHide(a){a.h=qSpot(...qV(),a.r>1?34:22,a.r>1?48:34);a.c=qArea(a.h,16);a.t=a.r>1?80:120;qJournal()}
function qFree(){const m=qMob('straight');if(m){m.home=[...qV()];m.hr=22}}
qDef({id:'hide',n:'Прятки',who:'straight',
 ask:'Привет! Я Мариам. Давай играть в прятки! Я спрячусь за деревней, а ты найди меня, пока не кончилось время ⏱. Подсказка вверху: холодно или горячо. Будет два кона. Играем?',
 go:'Закрываю глаза... Нет, это ты закрывай! Раз, два, три... Ищи! 🙈',
 start(a){a.r=1;qHide(a)},
 log:a=>`Найди Мариам! Кон ${a.r} из 2 · ⏱ ${qClock(a.t)} · ${qHot(qDist(a.h[0]+.5,a.h[1]+.5))}`,
 goal:a=>({x:a.c[0]+.5,z:a.c[1]+.5,t:'🙈 Мариам где-то тут',r:20}),
 tick(a,dt){a.t-=dt;const m=qMob('straight'),[x,z]=a.h;
  if(m){if(Math.hypot(m.x-x-.5,m.z-z-.5)>3){const y=qGround(x,z);if(y>0){m.x=x+.5;m.z=z+.5;m.y=y+1.1;m.vy=0}}m.home=[x+.5,z+.5];m.hr=1;
   if(Math.hypot(m.x-p.x,m.z-p.z)<2.2){this.found(a);return}}
  if(a.t<=0){delete QS.a.hide;qFree();qTrFix();snd(200,.3);say('⏰ Время вышло! Мариам выбежала сама: «Ха-ха, не нашла!» Подойди к ней, чтобы сыграть ещё раз');qJournal()}},
 found(a){if(a.r<2){a.r=2;qJingle();qSay(QN.straight,'Ой! Нашла! 🙈 Ладно, ещё кон — теперь я спрячусь дальше, и времени будет меньше!',[['Давай!',()=>{qHide(a);qBack()}]])}
  else{qFree();qWin(this,'Опять нашла! Ты лучше всех играешь в прятки! 🏆',[[eggId(12),1],[eggId(14),1]])}},
 talk(a,vk){if(vk!=='straight')return false;this.found(a);return true}});

qDef({id:'letter',n:'Письмо',who:'arsen',
 ask:'У меня важное письмо ✉ для Нино. А я не могу уйти — вдруг Белла опять убежит! Отнесёшь?',
 go:'Вот письмо ✉ Нино — это девочка с кудряшками, она гуляет в деревне.',
 log:a=>['Отнеси письмо ✉ Нино (девочка с кудряшками)','Отнеси рисунок 🎨 Мариам (девочка с бантиком)','Отнеси ответ Мариам Арсену ⭐'][a.st],
 want:a=>['curly','straight','arsen'][a.st],goal(a){return qWho(this.want(a))},
 talk(a,vk){if(vk!==this.want(a))return false;
  if(a.st===0){a.st=1;qJournal();qSay(QN.curly,'Письмо от Арсена? Ура, это приглашение в гости 🎉 Отнеси Мариам вот этот рисунок 🎨 — пусть тоже порадуется!',[['Несу!',qBack]])}
  else if(a.st===1)qAsk(QN.straight,[['Какой красивый рисунок! А ответ Арсену отдам, если отгадаешь: что есть у каждого, но потрогать его нельзя?',['👤 Тень','🎩 Шапка','🧦 Носок']]],0,
   ()=>{a.st=2;qJournal();qSay(QN.straight,'Правильно! Передай Арсену: мы с Нино обязательно придём! 💌',[['Несу!',qBack]])},()=>qSay(QN.straight,'Не-а! 😜 Подумай и приходи снова.',[['Хорошо',qBack]]));
  else qWin(this,'Они придут? Чудесно! Ты лучший почтальон в Манглиси ✉',[[60,5]]);return true}});

function qTorches(){const[vx,vz]=qV(),h=qGround(vx,vz);let n=0;for(let x=vx-32;x<=vx+32;x++)for(let z=vz-4;z<=vz+4;z++)for(let y=h-3;y<=h+5;y++)if(get(x,y,z)===XB.torch)n++;return n}
qDef({id:'torch',n:'Светлая улица',who:'straight',
 ask:'Ночью на нашей улице темно, и мне страшно 😟 Поставь 6 факелов вдоль улицы — на дорогу или рядом с ней! Факел делают в крафте из угля и доски.',
 go:'Улица — это дорога между заборами. Я жду! 🔦',
 start(a){a.n=qTorches()},
 log:a=>`Поставь факелы на улице 🔥: ${Math.min(6,a.n)} из 6`+(a.n>=6?' — покажи Мариам ⭐':''),
 goal:a=>a.n>=6?qWho('straight'):{x:qV()[0]+.5,z:qV()[1]+.5,t:'🔥 Улица деревни'},
 want:a=>a.n>=6?'straight':null,slow(a){a.n=qTorches()},
 talk(a,vk){if(vk!=='straight')return false;a.n=qTorches();if(a.n<6){qSay(QN.straight,`Пока на улице ${a.n} из 6 факелов. Ставь их на дорогу или рядом 🔥`,[['Хорошо',qBack]]);return true}
  qWin(this,'Как светло и красиво! Теперь мне не страшно ✨ А это тебе охранник — голем!',[[eggId(10),1]]);return true}});

// ================= the engine =================
// the next quest a villager can give: their quests go one after another
function qNext(vk){if(!qGoat())return null;for(const q of QQ){if(q.who!==vk||qD(q.id))continue;return qA(q.id)?null:q}return null}
// a quest's place in the journal: done, doing, open (who gives it) or locked (what to do first)
function qStat(q){if(qD(q.id))return['done'];if(qA(q.id))return['act'];if(!qGoat())return['lock','Сначала помоги Арсену найти козу'];
 const prev=QQ.find(o=>o.who===q.who&&!qD(o.id));return prev===q?['open','Возьми у: '+QN[q.who]]:['lock','Сначала: «'+prev.n+'»']}
function qStart(q){QS.d=QS.d||[];QS.a=QS.a||{};const a=QS.a[q.id]={st:0};q.start&&q.start(a);qTr=q.id;snd(660,.1);qJournal();
 if(!qOpen){if(q.go)qSay(QN[q.who],q.go,[['Иду!',qBack]]);else qBack()}}
// the helper moves on when its quest is done or stopped
function qTrFix(){if(qTr&&!qD(qTr)&&(qTr==='goat'||QD[qTr]))return;qTr=QS&&QS.a&&Object.keys(QS.a)[0]||null}
function qWin(q,text,gifts){QS.d.push(q.id);delete QS.a[q.id];qObj(q.id,null);qTrFix();(gifts||[]).forEach(([t,n])=>{for(let i=0;i<n;i++)giveOrDrop(t)});qJournal();qJingle();say('✅ Задание выполнено: «'+q.n+'»');
 const g=(gifts||[]).map(([t,n])=>nameOf(t)+(n>1?' ×'+n:'')).join(', ');qSay(QN[q.who],text+(g?' 🎁 Подарок: '+g:''),[['Спасибо!',qBack]])}
const QBYE={arsen:'Белла передаёт привет: бе-е! 🐐',bald:'Хорошего дня! Скоро у меня будет для тебя дело 😉',curly:'Приходи ещё поиграть! 🧩',straight:'Ты моя лучшая подружка! 💕'};
// talking to a villager after the goat (Arsen) or any time (the others)
function qTalk(k,m){if(QS&&QS.a)for(const id in QS.a){const q=QD[id];if(q.talk&&q.talk(QS.a[id],k,m))return}
 const who=QN[k];
 if(!qGoat()){qSay(who,k==='arsen'?'Белла уже дома? Спасибо!':'Привет! Ты видела Арсена? У него убежала коза Белла. Помоги ему, пожалуйста!',[['Хорошо',qBack]]);return}
 const n=qNext(k);if(n){qSay(who,n.ask,[['✅ Помогу!',()=>qStart(n)],['Потом',qBack]]);return}
 const mine=QQ.find(q=>q.who===k&&qA(q.id));if(mine){qSay(who,'Как дела? '+mine.log(qA(mine.id)),[['Стараюсь!',qBack]]);return}
 qSay(who,QBYE[k],[['Пока!',qBack]])}
// every frame: marks over heads, the quests' own work, the helper
let qT2=0;
function qChain(dt){qGuide();if(!qGoat())return;
 for(const k in QN){const m=qMob(k);if(!m)continue;let ch=qNext(k)?'!':'';for(const id in QS.a){const q=QD[id];if(q.want&&q.want(QS.a[id])===k)ch='?'}qMark(m,ch)}
 if(qOpen)return;for(const id in QS.a){const q=QD[id];q.tick&&q.tick(QS.a[id],dt)}
 if((qT2-=dt)<=0){qT2=.5;for(const id in QS.a){const q=QD[id];q.slow&&q.slow(QS.a[id])}qJournal()}}

// ================= the helper: an arrow at the top, a star on the minimap, a light pillar over the goal =================
// the nearest Manglisi village, even far away (for the goat before it starts)
function qFarVill(){const gx=Math.floor(p.x/VC),gz=Math.floor(p.z/VC);let best=null,bd=1e9;
 for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const v=vill(gx+a,gz+b);if(!v||v.kind!=='dacha')continue;const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd){bd=d;best=v}}return best}
function qGoal(id){
 if(id==='goat'){const s=QS?QS.s:0;if(s===1)return{x:QS.g[0]+.5,z:QS.g[1]+.5,t:'🐐 Белла где-то тут',r:14};
  const a=qMob('arsen');if(a)return{x:a.x,z:a.z,t:QN.arsen};const v=QS?{x:QS.v[0],z:QS.v[1]}:qFarVill();if(!v)return null;
  const[hx,hz]=qHome([v.x,v.z]);return Math.hypot(hx-p.x,hz-p.z)<60?{x:hx+.5,z:hz+.5,t:QN.arsen}:{x:v.x+.5,z:v.z+.5,t:'🏡 Деревня Манглиси'}}
 const q=QD[id],a=qA(id);if(!q)return null;return a?(q.goal?q.goal(a):qWho(q.who)):qWho(q.who)}
const qArEl=qEl('qArrow');let qPil=null;
function qGuide(){const g=qTr&&!qOpen?qGoal(qTr):null;
 if(!g){qArEl.style.display='none';if(qPil)qPil.visible=false;return}
 const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz),cs=Math.cos(yaw),sn=Math.sin(yaw),u=dx*cs-dz*sn,w=dx*sn+dz*cs;
 const inside=g.r&&d<g.r;qArEl.style.display='flex';
 qArEl.firstChild.style.transform=`rotate(${Math.atan2(u,-w)}rad)`;qArEl.firstChild.style.visibility=inside||d<3?'hidden':'visible';
 const t=inside?'🔍 Ищи здесь!':d<3?g.t+' — ты на месте!':g.t+' — '+qBl(Math.round(d));if(qArEl.lastChild.textContent!==t)qArEl.lastChild.textContent=t;
 // the light pillar: only for places you can see (not for search areas), hidden when you are next to it
 if(!qPil){qPil=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,70,10,1,true),new THREE.MeshBasicMaterial({color:'#ffd21a',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));scene.add(qPil)}
 qPil.visible=!g.r&&d>6;if(qPil.visible){const y=qGround(Math.floor(g.x),Math.floor(g.z));qPil.position.set(g.x,Math.max(y,SEA)+36,g.z)}}
// minimap: the goal (a star, or a yellow ring for a search area) and ❗ over villagers with a quest for you
function qMap2(mx,rot,C,dpr){const lim=C-9*dpr,put=(x,z,ch)=>{let[u,w]=rot(x,z);const d=Math.hypot(u,w);if(d>lim){u*=lim/d;w*=lim/d}mx.fillText(ch,C+u,C+w)};
 if(qGoat())for(const k in QN)if(qNext(k)){const m=qMob(k);if(m)put(m.x,m.z,'❗')}
 const g=qTr&&qGoal(qTr);if(!g)return;
 if(g.r){const[u,w]=rot(g.x,g.z),R=g.r*(C*2/(mapBig?144:72));mx.fillStyle='rgba(255,210,26,.22)';mx.beginPath();mx.arc(C+u,C+w,R,0,7);mx.fill()}else put(g.x,g.z,'⭐')}

// ================= the journal =================
const qJEl=qEl('qJ');
function qJOpen(){const L=qEl('qJList');L.innerHTML='';const all=[{id:'goat',n:'Пропавшая коза',who:'arsen'}].concat(QQ);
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
