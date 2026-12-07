// js/items.js: tools and crafting
// ---- tools: a sword, an axe, a hoe and a shovel of every material. id = 500 + material*4 + kind (0 sword, 1 axe, 2 hoe, 3 shovel)
// [name, colour ('rb' = rainbow), the block they are made of, sword damage (2 = one heart)]
const TMAT=[['Деревянный','#c8a064',4,5],['Каменный','#9a9a9a',11,6],['Железный','#e0e0e8',28,8],['Золотой','#f3d33c',29,7],['Алмазный','#5fe0d6',30,10],['Рубиновый','#e02040',31,10],
 ['Радужный','rb',NB1+40,9],['Сырный','#f5c842',XB.cheese,9],['Конфетный','#f5a3c7',XB.candy,9],['Шоколадный','#7a4528',XB.choc,9],['Кристальный','#8fe8ff',XB.crystal,9],['Ледяной','#b0d8f4',XB.ice,9],
 ['Лавовый','#ff6a10',XB.lava,9],['Неоновый','#30f0e0',XB.nleaf1,9],['Облачный','#ffffff',XB.cloud,9],['Сакуровый','#f4a8c8',XB.sleaf,9]];
const TOOL0=500,TKIND=[['меч','m'],['топор','m'],['мотыга','f'],['лопата','f']],isTool=t=>t>=TOOL0&&t<TOOL0+TMAT.length*4,tKind=t=>(t-TOOL0)%4,tMat=t=>Math.floor((t-TOOL0)/4);
const TOOLL=TMAT.flatMap((m,i)=>[0,1,2,3].map(k=>TOOL0+i*4+k));
// how hard a hit is: a hand takes one heart, a sword and an axe a lot more
const dmgOf=t=>!isTool(t)?2:tKind(t)===0?TMAT[tMat(t)][3]:tKind(t)===1?TMAT[tMat(t)][3]-1:3;
{const sh=(c,s)=>'#'+new THREE.Color(c).multiplyScalar(s).getHexString(),lt=c=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.45).getHexString();
 TMAT.forEach(([nm,col],i)=>TKIND.forEach(([kn,g],k)=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');
  const R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},B=y=>col==='rb'?RBC[((y%7)+7)%7]:col,
   blade=(a,b,w,h)=>{for(let y=b;y<b+h;y++){R(a,y,w,1,B(y));R(a,y,1,1,lt(B(y)));R(a+w-1,y,1,1,sh(B(y),.68))}},
   stick=(b,h)=>{R(7,b,2,h,'#8a5a30');R(7,b,1,h,'#a8743e')};
  if(k===0){stick(12,3);R(6,15,4,1,'#5a3a1a');R(4,10,8,2,col==='rb'?'#6a4aa0':sh(col,.55));blade(6,1,4,9);R(7,0,2,1,B(0))}// sword
  if(k===1){stick(3,13);blade(2,2,5,6);R(3,1,3,1,B(1));R(3,8,3,1,B(8));R(9,3,2,4,sh(B(4),.7))}// axe
  if(k===2){stick(3,13);blade(3,2,6,2);blade(3,4,2,3)}// hoe
  if(k===3){stick(6,8);R(6,14,4,2,'#6a4220');blade(5,0,6,6);R(6,6,4,1,B(6))}// shovel
  // a dark outline makes the tool easy to see on any background
  const im=x.getImageData(0,0,16,16),D=im.data,A=(a,b)=>a>=0&&b>=0&&a<16&&b<16&&D[(b*16+a)*4+3]>200,O=[];
  for(let b=0;b<16;b++)for(let a=0;a<16;a++)if(!A(a,b)&&(A(a-1,b)||A(a+1,b)||A(a,b-1)||A(a,b+1)))O.push([a,b]);O.forEach(([a,b])=>R(a,b,1,1,'#2a2024'));
  const t=TOOL0+i*4+k;ICO[t]=c.toDataURL();ITEMC[t]=col==='rb'?'#f0d040':col;INAME[t]=ADJ(nm,g)+' '+kn}))}
// tools work faster on their own blocks: an axe on wood, a shovel on earth and sand, a sword and a hoe on leaves
const WOODB=new Set([4,7,XB.ctrunk,XB.ntrunk,XB.strunk,XB.ftrunk,XB.cbar,XB.mstem,XB.chest,XB.bench,XB.door,XB.dooro]);EX.forEach((e,i)=>{if(e[2]==='plank')WOODB.add(10+i)});
const DIGB=new Set([1,2,5,8,13,73]);
function toolSpeed(h,t){if(!isTool(h))return 1;const k=tKind(h),f=TMAT[tMat(h)][3]>=9?6:4;
 if(k===1&&WOODB.has(t)||k===3&&DIGB.has(t))return f;if((k===0||k===2)&&LEAVES.has(t))return 3;return 1}
const ICON={1:0,2:2,3:3,4:4,5:5,6:6,7:8,8:10},AURL=`url(${at.toDataURL()})`;{const st=document.createElement("style");st.textContent=".atl{background-image:"+AURL+"}";document.head.appendChild(st)}// the block picture is kept once, cells only use the class
function setIcon(d,t){d.classList.remove("atl");if(isEgg(t)){d.style.backgroundImage=`url(${EGG[eggMob(t)]})`;d.style.backgroundSize='100% 100%';d.style.backgroundPosition='0 0';return}if(!isBlk(t)){d.style.backgroundImage=`url(${ICO[t]||ICO.steak})`;d.style.backgroundSize="100% 100%";d.style.backgroundPosition="0 0";return}const ti=t<10?ICON[t]:NT0+bix(t);d.style.backgroundImage="";d.classList.add("atl");d.style.backgroundSize=COLS*100+"% "+ROWS*100+"%";d.style.backgroundPosition=`${(ti%COLS)/(COLS-1)*100}% ${Math.floor(ti/COLS)/(ROWS-1)*100}%`}
function refresh(i){const d=hot.children[i],t=HB[i];if(!d)return;if(!t){d.style.backgroundImage='none';d.innerHTML='';return}setIcon(d,t);d.innerHTML=CNT[i]>1?'<span>'+CNT[i]+'</span>':''}
function use(){if(--CNT[cur]<=0){HB[cur]=0;CNT[cur]=0}refresh(cur)}
for(let i=0;i<9;i++){const d=document.createElement('div');d.className='slot'+(i?'':' on');d.onpointerdown=e=>{e.stopPropagation();pick(i)};hot.appendChild(d);refresh(i)}
const menu=document.getElementById('menu'),mS=document.getElementById('mShadow');
const dots=document.createElement('div');dots.className='slot dots';dots.textContent='⋯';dots.onpointerdown=e=>{e.stopPropagation();menu.style.display=menu.style.display==='flex'?'none':'flex'};hot.appendChild(dots);
const mi=(id,f)=>document.getElementById(id).onclick=()=>{menu.style.display='none';f()};
mi('mBlocks',()=>toggleInv(true,'blocks'));mi('mFood',()=>toggleInv(true,'food'));mi('mEggs',()=>toggleInv(true,'eggs'));mi('mTools',()=>toggleInv(true,'tools'));mi('mSearch',()=>toggleInv(true,'search'));mi('mCraft',()=>toggleCraft(true));mi('mDrop',()=>{const t=HB[cur];if(!t)return;const d=new THREE.Vector3();camera.getWorldDirection(d);drop(p.x+d.x*.6,p.y+1.4,p.z+d.z*.6,t,CNT[cur],d.clone().multiplyScalar(5).add(new THREE.Vector3(0,2,0)));HB[cur]=0;CNT[cur]=0;refresh(cur)});mi('mTime',()=>{tod=(tod+PER/2)%PER});mi('mView',()=>toggleView());mi('mShadow',()=>{sun.castShadow=!sun.castShadow;mS.textContent='🌑 Тени: '+(sun.castShadow?'вкл':'выкл')});
const inv=document.getElementById('inv'),grid=document.getElementById('grid');let invOpen=false;
// every block and item gets a name shown under its picture: the cell with its label is one button
const invCell=(t,n)=>{const w=document.createElement('div');w.className='invI';const d=document.createElement('div');d.className='cell';setIcon(d,t);
 const l=document.createElement('div');l.className='invN';l.textContent=nameOf(t);w.append(d,l);
 w.onclick=e=>{e.stopPropagation();if(HB[cur]){HB[cur]=0;CNT[cur]=0}else{HB[cur]=t;CNT[cur]=n}refresh(cur);toggleInv(false)};return w};
// three separate lists: blocks, food, eggs (each opens from its own button in the ⋯ menu)
const FOODL=[...CROPS.flatMap((c,k)=>k?[GRAIN(k),BREAD(k),PIE(k),COOK(k)]:[PIE(0),COOK(0)]),302,300,301,XB.wheat,...CAKE];
const BLKL=[XB.torch,...NEWB4.map((b,i)=>NB3+i),...NEWB3.map((b,i)=>NB2+i),...NEWB2.map((b,i)=>NB1+i),...NEWB.map((b,i)=>NB0+i),...BALE.slice(1),XB.door,XB.bed,XB.chest,XB.bench,...BEDV.map(b=>BEDOF[b[0]])];
for(const t of[1,2,3,4,5,6,7,8,...EX.map((e,i)=>bid(i))]){if(HIDE.has(t)||BLKL.includes(t)||FOODL.includes(t))continue;BLKL.push(t)}
const EGGL=MOBS.map((m,i)=>eggId(i)),INVT={blocks:['🧱 Блоки',BLKL],food:['🍞 Еда',FOODL],eggs:['🥚 Яйца мобов',EGGL],tools:['⚔ Инструменты',TOOLL],search:['🔍 Поиск',[]]};let invTab='blocks',invBuilt='';
// names: explicit ones first, then item names, then the named block lists, then the crafting recipe that makes it
const BNAME={1:'Трава',2:'Земля',5:'Песок',6:'Листва',7:'Бревно',8:'Снег',13:'Гравий',15:'Золотой блок',16:'Кварцевый блок',17:'Алмазный блок',19:'Красный камень',20:'Светящийся камень',
 27:'Угольная руда',28:'Железная руда',29:'Золотая руда',30:'Алмазная руда',31:'Рубиновая руда',32:'Сапфировая руда',38:'Салатовая шерсть',40:'Тёмно-серая шерсть',
 53:'Зефирный камень',56:'Бежевый камень',60:'Изумруд',62:'Рубин',67:'Сырная корка',57:'Медный блок',58:'Бирюзовый камень',61:'Сапфир',63:'Угольный блок',65:'Губка',66:'Зелёное желе',68:'Магма',73:'Утоптанная земля',75:'Торф',76:'Костяной блок',78:'Дубовые доски',
 84:'Оранжевый бетон',85:'Малиновый бетон',86:'Голубой бетон',87:'Жёлтый бетон',88:'Салатовый бетон',89:'Розовый бетон',90:'Тёмно-серый бетон',91:'Серый бетон',92:'Бирюзовый бетон',93:'Фиолетовый бетон',94:'Синий бетон',95:'Коричневый бетон',96:'Зелёный бетон',97:'Красный бетон',98:'Чёрный бетон'};
{const XN={candy:'Конфетный блок',cleaf:'Конфетная листва',crystal:'Кристалл',aleaf1:'Оранжевая листва',aleaf2:'Красная листва',choc:'Шоколад',cloud:'Облако',cheese:'Сыр',nleaf1:'Бирюзовая неоновая листва',nleaf2:'Розовая неоновая листва',ntrunk:'Неоновое бревно',cactus:'Кактус',
  pcb:'Плата',trace:'Дорожки платы',chip:'Микросхема',cap:'Конденсатор',heat:'Радиатор',fan:'Вентилятор',ram:'Память',case:'Корпус компьютера',led:'Светодиод',screen:'Экран',
  myc:'Грибная земля',mstem:'Ножка гриба',mcapR:'Красная шляпка гриба',mcapB:'Коричневая шляпка гриба',icv:'Ванильное мороженое',icp:'Клубничное мороженое',icm:'Мятное мороженое',cone:'Вафельный рожок',
  sleaf:'Листва сакуры',strunk:'Бревно сакуры',petal:'Трава с лепестками',basalt:'Базальт',lava:'Лава',fleaf:'Огненная листва',fleaf2:'Жёлтая огненная листва',ftrunk:'Обугленное бревно',
  fruitlf:'Яблоневая листва',orangeB:'Апельсин',melon:'Арбуз',fbush:'Цветущий куст',wheat:'Пшеница',torch:'Факел',door:'Дверь',bed:'Кровать',chest:'Сундук',bench:'Верстак'};
 for(const k in XN)if(XB[k]!==undefined)BNAME[XB[k]]=XN[k];
 const BV={snow:'Снежная',desert:'Пустынная',candy:'Конфетная',choco:'Шоколадная',neon:'Неоновая',cheese:'Сырная',crystal:'Кристальная',jungle:'Тропическая',rainbow:'Радужная',
  forest:'Лесная',autumn:'Осенняя',cloud:'Облачная',computer:'Компьютерная',meadow:'Луговая'};
 for(const k in BV)if(BEDOF[k]!==undefined)BNAME[BEDOF[k]]=BV[k]+' кровать';
 [[NEWB,NB0],[NEWB2,NB1],[NEWB3,NB2],[NEWB4,NB3]].forEach(([a,b])=>a.forEach((x,i)=>{if(!BNAME[b+i])BNAME[b+i]=x[0]}))}
let RNAME=null;
function nameOf(t){if(isEgg(t))return'Яйцо: '+MOBS[eggMob(t)][0];if(BNAME[t])return BNAME[t];if(INAME[t])return INAME[t];
 if(!RNAME){RNAME={};RECIPES.forEach(r=>{if(r.o!=null&&r.nm&&!RNAME[r.o])RNAME[r.o]=r.nm})}return RNAME[t]||'Блок №'+t}
// search: with text in the box, look through every list (blocks, food, eggs, tools) by name
const invQ=document.getElementById('invQ');let invQs='';
function fillInv(){const q=invTab==='search'?invQ.value.trim().toLowerCase():'',key=q?'?'+q:invTab;if(invBuilt===key)return;invBuilt=key;grid.innerHTML='';grid.scrollTop=0;
 const L=q?[...BLKL,...FOODL,...EGGL,...TOOLL].filter(t=>nameOf(t).toLowerCase().includes(q)):INVT[invTab][1];
 const f=document.createDocumentFragment();L.forEach(t=>f.appendChild(invCell(t,isTool(t)?1:isBlk(t)?64:16)));
 if(!L.length){const e=document.createElement('div');e.className='invNo';e.textContent=q?'Ничего не нашлось 😕':'Напиши название вверху — например «торт», «доски» или «меч»';f.appendChild(e)}grid.appendChild(f)}
invQ.oninput=()=>fillInv();invQ.onclick=e=>e.stopPropagation();

inv.onpointerdown=e=>{if(e.target===inv)toggleInv(false)};
// ---- crafting: a 3x3 table; a recipe works anywhere on the table as long as the shape matches
// recipes, grouped for the recipe book. ids: 1 grass 2 dirt 3 stone 4 planks 5 sand 6 leaves 7 log 8 snow; 33-48 wool; 300 steak; 200+ eggs
const ring=(c,m)=>[[c,c,c],[c,m,c],[c,c,c]],sq=c=>[[c,c],[c,c]],full=c=>[[c,c,c],[c,c,c],[c,c,c]];
const RECIPES=[
 {g:'🏠 Дом и ферма'},
 {nm:'Факел (уголь и доска)',p:[[27],[4]],o:XB.torch,n:4},
 {nm:'Верстак',p:[[4,4],[7,7]],o:XB.bench,n:1},
 {nm:'Сундук',p:ring(4,0),o:XB.chest,n:1},
 {nm:'Дверь',p:[[4,4],[4,4],[4,4]],o:XB.door,n:2},
 {nm:'Кровать',p:[[33,33,33],[4,4,4]],o:XB.bed,n:1},
 {nm:'Хлеб',p:[[XB.wheat,XB.wheat,XB.wheat]],o:302,n:1},
 {nm:'Семена',p:[[XB.wheat]],o:301,n:2},
 {nm:'Сено из пшеницы',p:full(XB.wheat),o:64,n:1},
 {g:'🪵 Дерево'},
 {nm:'Доски',p:[[7]],o:4,n:4},
 {nm:'Тёмные доски',p:sq(4),o:24,n:4},
 {nm:'Еловые доски',p:[[4,4,4]],o:77,n:3},
 {nm:'Светлые доски',p:[[7],[5]],o:23,n:2},
 {nm:'Рыжие доски',p:[[4],[5]],o:79,n:2},
 {nm:'Неоновые доски',p:[[XB.ntrunk]],o:81,n:4},
 {nm:'Кактусовые доски',p:[[XB.cactus]],o:82,n:2},
 {nm:'Вишнёвые доски',p:[[4],[XB.aleaf2]],o:80,n:2},
 {nm:'Сноп сена',p:full(1),o:64,n:1},
 {g:'🪨 Камень'},
 {nm:'Булыжник',p:[[3]],o:11,n:1},
 {nm:'Камень',p:sq(11),o:3,n:4},
 {nm:'Каменный кирпич',p:sq(3),o:12,n:4},
 {nm:'Мшистый булыжник',p:[[6],[11]],o:25,n:2},
 {nm:'Пёстрый камень',p:[[3,5]],o:49,n:2},
 {nm:'Белый камень',p:[[3,8]],o:50,n:2},
 {nm:'Розовый гранит',p:[[3],[2]],o:51,n:2},
 {nm:'Тёмный камень',p:[[3,3],[11,11]],o:52,n:4},
 {nm:'Туф',p:sq(13),o:74,n:4},
 {nm:'Обсидиан',p:sq(XB.cground),o:18,n:4},
 {g:'🏠 Для стройки'},
 {nm:'Песчаник',p:sq(5),o:22,n:4},
 {nm:'Кирпичи',p:[[2,5],[5,2]],o:10,n:4},
 {nm:'Стекло (матовое)',p:full(5),o:21,n:4},
 {nm:'Обожжённая глина',p:ring(2,5),o:26,n:8},
 {nm:'Грязь',p:sq(2),o:71,n:4},
 {nm:'Мох',p:[[6],[2]],o:72,n:2},
 {nm:'Лёд',p:sq(8),o:XB.ice,n:2},
 {nm:'Плотный лёд',p:sq(XB.ice),o:69,n:4},
 {nm:'Синий лёд',p:sq(69),o:70,n:4},
 {nm:'Белый бетон',p:[[33],[5],[13]],o:83,n:2},
 {g:'🎨 Цвета'},
 {nm:'Белая шерсть',p:[[XB.cloud]],o:33,n:2},
 {nm:'Розовая шерсть',p:[[33],[XB.candy]],o:39,n:1},
 {nm:'Зелёная шерсть',p:[[33],[6]],o:46,n:1},
 {nm:'Жёлтая шерсть',p:[[33],[5]],o:37,n:1},
 {nm:'Коричневая шерсть',p:[[33],[2]],o:45,n:1},
 {nm:'Серая шерсть',p:[[33],[3]],o:41,n:1},
 {nm:'Голубая шерсть',p:[[33],[XB.crystal]],o:36,n:1},
 {nm:'Бирюзовая шерсть',p:[[33],[XB.nleaf1]],o:42,n:1},
 {nm:'Малиновая шерсть',p:[[33],[XB.nleaf2]],o:35,n:1},
 {nm:'Оранжевая шерсть',p:[[33],[XB.aleaf1]],o:34,n:1},
 {nm:'Красная шерсть',p:[[33],[XB.aleaf2]],o:47,n:1},
 {nm:'Фиолетовая шерсть',p:[[33],[XB.nground]],o:43,n:1},
 {nm:'Синяя шерсть',p:[[33],[XB.cground]],o:44,n:1},
 {nm:'Чёрная шерсть',p:[[33],[18]],o:48,n:1},
 {nm:'Алмазы из радуги!',p:[[47,34,37],[38,36,44],[0,43,0]],o:17,n:2},
 {g:'✨ Волшебное'},
 {nm:'Шоколадка',p:sq(XB.choc),o:XB.cbar,n:4},
 {nm:'Белый шоколад',p:[[XB.choc],[XB.cloud]],o:XB.wchoc,n:2},
 {nm:'Конфетная палочка',p:[[XB.candy],[7]],o:XB.ctrunk,n:2},
 {nm:'Зефир',p:sq(XB.candy),o:53,n:4},
 {nm:'Сырный торт',p:[[XB.cheese,XB.cheese,XB.cheese]],o:67,n:2},
 {nm:'Облачный камень',p:sq(XB.cloud),o:50,n:4},
 {nm:'Морской камень',p:[[XB.crystal],[3]],o:54,n:2},
 {nm:'Аметист',p:sq(XB.crystal),o:59,n:2},
 {nm:'Неоновый камень',p:[[XB.nleaf1,XB.nleaf2]],o:55,n:2},
 {nm:'Неоновая земля',p:[[XB.nleaf1],[2]],o:XB.nground,n:2},
 {nm:'Хрустальная земля',p:[[XB.crystal],[2]],o:XB.cground,n:2},
 {g:'💎 Сокровища'},
 {nm:'Золото (из сыра!)',p:full(XB.cheese),o:15,n:1},
 {nm:'Алмазный блок',p:full(XB.crystal),o:17,n:1},
 {nm:'Изумрудный блок',p:full(46),o:60,n:1},
 {nm:'Рубиновый блок',p:full(47),o:62,n:1},
 {nm:'Железный блок',p:full(11),o:14,n:1},
 {g:'🍖 Еда'},
 {nm:'Еда из сыра',p:[[XB.cheese,XB.cheese]],o:300,n:1},
 {nm:'Еда из шоколада',p:[[XB.choc,XB.choc]],o:300,n:1},
 {nm:'Еда из конфет',p:[[XB.candy,XB.candy]],o:300,n:1},
 {nm:'Сытный обед',p:[[64,300]],o:300,n:3},
 {g:'🥚 Яйца'},
 {nm:'Яйцо свиньи',p:ring(1,300),o:1000,n:1},
 {nm:'Яйцо курицы',p:[[0,6,0],[6,300,6],[0,6,0]],o:1001,n:1},
 {nm:'Яйцо коровы',p:ring(2,300),o:1002,n:1},
 {nm:'Яйцо овцы',p:ring(33,300),o:1003,n:1},
 {nm:'Яйцо лягушки',p:[[6],[300],[6]],o:1004,n:1},
 {nm:'Яйцо желе',p:ring(XB.candy,300),o:1005,n:1},
 {nm:'Яйцо скелета',p:ring(3,300),o:1006,n:1},
 {nm:'Яйцо зомби',p:ring(25,300),o:1007,n:1},
 {nm:'Яйцо паука',p:[[6,0,6],[0,300,0],[6,0,6]],o:1008,n:1},
 {nm:'Яйцо жителя',p:ring(4,300),o:1009,n:1},
 {nm:'Голем (из железа и тыквы-сыра)',p:[[0,XB.cheese,0],[14,14,14],[0,14,0]],o:1010,n:1}];
// each biome's wheat makes its own food and blocks
CROPS.forEach(([b,a],k)=>{const G=GRAIN(k);RECIPES.push({g:'🌾 '+ADJ(a,'f')+' пшеница'});
 if(k)RECIPES.push({nm:'Семена',p:[[G]],o:301,n:2},{nm:INAME[BREAD(k)],p:[[G,G,G]],o:BREAD(k),n:1},{nm:ADJ(a,'m')+' сноп',p:full(G),o:BALE[k],n:1});
 RECIPES.push({nm:INAME[PIE(k)],p:sq(G),o:PIE(k),n:2},{nm:INAME[COOK(k)],p:[[G,G]],o:COOK(k),n:4},{nm:ADJ(a,'m')+' торт',p:[[G,G,G],[G,G,G]],o:CAKE[k],n:1})});
// new building blocks: a block and a colour side by side make 4
{const DYE=[[4,39],[4,42],[4,35],[4,36],[4,37],[10,39],[10,44],[10,37],[10,33],[10,48],[10,42],[10,43],[12,5],[12,33],[12,48],[12,43],[11,34],[11,44],[3,33],[20,37],[20,39],[20,36],[XB.cone,4],[XB.candy,33],[XB.candy,47],[33,47],[37,45],[48,37]];
 RECIPES.push({g:'🧱 Новые блоки'});NEWB.forEach((b,i)=>RECIPES.push({nm:b[0],p:[DYE[i]],o:NB0+i,n:4}))}
{const D2=[[4,33],[4,48],[4,47],[4,46],[4,34],[10,34],[10,36],[10,46],[10,40],[10,45],[5,33],[5,36],[5,39],[5,38],[5,37],[33,48],[33,39],[47,33],[44,37],[46,38],[43,37],[44,42],[34,37],[3,46],[3,47],[3,44],[3,43],[20,38],[20,43],[20,34],[8,36],[XB.candy,5],[XB.candy,42],[XB.orangeB,37],[47,38],[XB.cloud,10],[XB.nground,5],[XB.crystal,10],[XB.ice,10],[15,5],[47,37,44]];
 RECIPES.push({g:'🧱 Ещё блоки'});NEWB2.forEach((b,i)=>RECIPES.push({nm:b[0],p:[D2[i]],o:NB1+i,n:4}))}
{const D3=[[4,44],[33,43],[46,37],[3,34],[20,47],[5,45]];
 RECIPES.push({g:'🧱 Новые блоки 1.17'});NEWB3.forEach((b,i)=>RECIPES.push({nm:b[0],p:[D3[i]],o:NB2+i,n:4}))}
// tools: the blade from a material, the handle from logs (7)
TMAT.forEach(([nm,,M],i)=>{RECIPES.push({g:'⚔ '+ADJ(nm,'n').replace(/ое$/,'ые').replace(/ее$/,'ие')+' инструменты'});const H=7,o=TOOL0+i*4;
 [[[M],[M],[H]],[[M,M],[M,H],[0,H]],[[M,M],[0,H],[0,H]],[[M],[H],[H]]].forEach((p,k)=>RECIPES.push({nm:INAME[o+k],p,o:o+k,n:1}))});
const CG=Array(9).fill(0),crEl=document.getElementById('craft');let crSel=0,crOpen=false;
function crTrim(g){let r0=3,r1=-1,c0=3,c1=-1;for(let i=0;i<9;i++)if(g[i]){const r=i/3|0,c=i%3;r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}
 if(r1<0)return'';const rows=[];for(let r=r0;r<=r1;r++){const row=[];for(let c=c0;c<=c1;c++)row.push(g[r*3+c]);rows.push(row.join(','))}return rows.join('|')}
const crKey=p=>{const g=Array(9).fill(0);p.forEach((row,r)=>row.forEach((t,c)=>g[r*3+c]=t));return crTrim(g)};
// v1.23 blocks: a base block and a colour make 4. If that recipe is taken, try the other way round, then one above the other.
{const used=new Set(RECIPES.filter(R=>R.p).map(R=>crKey(R.p)));RECIPES.push({g:'🧱 Много новых блоков 1.23'});
 NEWB4.forEach((b,i)=>{const[a,c]=b[5];const p=[[[a,c]],[[c,a]],[[a],[c]],[[c],[a]],[[a,c,a]],[[c,a,c]]].find(p=>!used.has(crKey(p)));if(!p)return;used.add(crKey(p));RECIPES.push({nm:b[0],p,o:NB3+i,n:4})})}
RECIPES.forEach(R=>{if(R.p)R.k=crKey(R.p)});
const crMatch=()=>{const k=crTrim(CG);return RECIPES.find(R=>R.k===k)};
function cellIcon(d,t,n){if(t){setIcon(d,t);d.innerHTML=n>1?'<span>'+n+'</span>':''}else{d.style.backgroundImage='none';d.innerHTML=''}}
function giveOrDrop(t){if(!give(t))drop(p.x,p.y+1.2,p.z,t)}
function crDraw(){const cg=document.getElementById('crGrid');[...cg.children].forEach((d,i)=>cellIcon(d,CG[i],1));
 const R=crMatch(),out=document.getElementById('crOut');cellIcon(out,R?R.o:0,R?R.n:0);out.classList.toggle('ok',!!R);
 document.getElementById('crHint').textContent=R?'Получится: '+R.nm+'! Нажми на результат →':'Выбери блок внизу и нажми на клеточку';
 [...document.getElementById('crHot').children].forEach((d,i)=>{cellIcon(d,HB[i],CNT[i]);d.classList.toggle('on',i===crSel)})}
{const cg=document.getElementById('crGrid');for(let i=0;i<9;i++){const d=document.createElement('div');d.className='cell';
  d.onclick=e=>{e.stopPropagation();if(CG[i]){giveOrDrop(CG[i]);CG[i]=0}else if(HB[crSel]){CG[i]=HB[crSel];if(--CNT[crSel]<=0){HB[crSel]=0;CNT[crSel]=0}refresh(crSel)}crDraw()};cg.appendChild(d)}
 const ch=document.getElementById('crHot');for(let i=0;i<9;i++){const d=document.createElement('div');d.className='cell';d.onclick=e=>{e.stopPropagation();crSel=i;crDraw()};ch.appendChild(d)}
 document.getElementById('crOut').onclick=e=>{e.stopPropagation();const R=crMatch();if(!R)return;for(let i=0;i<9;i++)if(CG[i])CG[i]=0;for(let k=0;k<R.n;k++)giveOrDrop(R.o);snd(600,.08);setTimeout(()=>snd(800,.08),90);crDraw()};
 const bk=document.getElementById('crBook');RECIPES.forEach(R=>{if(R.g){const h=document.createElement('div');h.className='crG';h.textContent=R.g;bk.appendChild(h);return}const row=document.createElement('div');row.className='rcp';const mini=document.createElement('div');mini.className='mini';
  for(let i=0;i<9;i++){const c=document.createElement('i'),t=(R.p[i/3|0]||[])[i%3]||0;if(t)setIcon(c,t);mini.appendChild(c)}
  const res=document.createElement('i');res.className='res';cellIcon(res,R.o,R.n);const nm=document.createElement('div');nm.className='nm';nm.textContent=R.nm;
  row.append(mini,document.createTextNode('➜'),res,nm);row.R=R;row.onclick=e=>{e.stopPropagation();crAuto(R)};bk.appendChild(row)})}
// lay a recipe out on the table using blocks from the hotbar (in creative missing blocks are free)
let crBig=false;const fits2=R=>R.p.length<=2&&R.p.every(row=>row.length<=2);
function crLayout(){const cg=document.getElementById('crGrid');cg.style.gridTemplateColumns=crBig?'repeat(3,48px)':'repeat(2,48px)';[...cg.children].forEach((d,i)=>d.style.display=crBig||(i%3<2&&i<6)?'':'none');
 document.getElementById('invTitle2').textContent=crBig?'🛠 Верстак':'✋ Крафт (маленький)';
 [...document.getElementById('crBook').children].forEach(row=>{if(row.R)row.classList.toggle('need',!crBig&&!fits2(row.R))})}
function crAuto(R){if(!crBig&&!fits2(R)){document.getElementById('crHint').textContent='Этот рецепт делают только на верстаке 🛠';return}for(let i=0;i<9;i++)if(CG[i]){giveOrDrop(CG[i]);CG[i]=0}
 const need={};R.p.flat().forEach(t=>{if(t)need[t]=(need[t]||0)+1});
 for(const t in need){let have=0;HB.forEach((h,k)=>{if(h==+t)have+=CNT[k]});if(have<need[t]){document.getElementById('crHint').textContent='Не хватает блоков для: '+R.nm+' 😕';return}}
 R.p.forEach((row,r)=>row.forEach((t,c)=>{if(!t)return;CG[r*3+c]=t;const k=HB.findIndex((h,j)=>h===t&&CNT[j]>0);if(--CNT[k]<=0){HB[k]=0;CNT[k]=0}refresh(k)}));crDraw()}
function toggleCraft(v,big){crOpen=v;crEl.style.display=v?'flex':'none';if(v){crBig=!!big;crLayout()}
 if(v){crSel=cur;crDraw();document.exitPointerLock&&document.exitPointerLock();mv.x=mv.z=0}
 else{for(let i=0;i<9;i++)if(CG[i]){giveOrDrop(CG[i]);CG[i]=0}if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()}}
document.getElementById('crClose').onclick=e=>{e.stopPropagation();toggleCraft(false)};
crEl.onpointerdown=e=>{if(e.target===crEl)toggleCraft(false)};crEl.addEventListener('touchstart',e=>e.stopPropagation());
inv.addEventListener('touchstart',e=>e.stopPropagation());addEventListener('wheel',e=>pick((cur+(e.deltaY>0?1:8))%9));
function toggleInv(v,tab){invOpen=v===undefined?!invOpen:v;if(invOpen&&tab)invQ.value="";if(mode==='survival')invOpen=false;if(tab)invTab=tab;if(invOpen)fillInv();inv.style.display=invOpen?'flex':'none';
 invQ.style.display=invTab==='search'?'':'none';if(invOpen&&invTab==='search')setTimeout(()=>invQ.focus(),60);// the search box lives only in the 🔍 Поиск square
document.getElementById('invTitle').textContent=INVT[invTab][0]+': '+(HB[cur]?'нажми любую клетку — то, что в руке, исчезнет':'выбери (листай вниз)');
 if(invOpen){document.exitPointerLock&&document.exitPointerLock();mv.x=mv.z=0}else if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()}
function pick(i){cur=i;[...hot.children].forEach((d,j)=>d.classList.toggle('on',j===i))}
