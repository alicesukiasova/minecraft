// js/character.js: my character editor
// ---- my character: preview picture (3D) and the editor with presets
const SKINS=['#ffe0c8','#f0c8a8','#e0b08a','#c68642','#a0683a','#8d5524','#5a3a22','#8ad08a','#9ab0e0'],
 HAIRS=['#1a1410','#4a2f1a','#6a4022','#a0602a','#d9a441','#f0d890','#c0c0c8','#f4f4f4','#e04040','#f080c0','#40a0f0','#7a3fb0','#40c060'],
 EYES=['#4a7a4a','#3a5ab0','#6a4022','#2a2a2a','#7a3fb0','#c0a030','#40b0c0','#c03030'],
 CLS=['#ffffff','#202020','#808080','#e03030','#f08a2a','#f0d040','#40b040','#3aa0a8','#3a5ab0','#3a5a8a','#7a3fb0','#f08ac0','#8a5a30','#f0c030'],
 HSTY=['Короткие','Длинные','Хвостики','Каре','Пучок','Косичка','Кудри','Лысый','Ирокез'],TOPS=['Футболка','Платье','Толстовка','Майка','Тельняшка','Костюм'],BOTS=['Брюки','Шорты','Юбка'],
 ACCS=['Ничего','Очки','Кепка','Бантик','Корона','Наушники','Шляпа пирата','Ушки кошки','Маска героя','Шлем рыцаря','Шляпа волшебника','Шлем космонавта','Колпак повара'];
const LKP=[['🙋 Я',{}],
 ['👸 Принцесса',{sk:'#ffe0c8',hr:'#f0d890',hs:1,ey:'#3a5ab0',top:1,tc:'#f08ac0',sh:'#f08ac0',acc:4}],
 ['⚽ Футболист',{hr:'#1a1410',hs:0,top:0,tc:'#e03030',bot:1,bc:'#ffffff',sh:'#202020',acc:0}],
 ['🥷 Ниндзя',{hr:'#1a1410',hs:0,ey:'#2a2a2a',top:2,tc:'#202020',bot:0,bc:'#202020',sh:'#202020',acc:8,xc:'#202020'}],
 ['🏴‍☠️ Пират',{hr:'#4a2f1a',hs:1,top:4,tc:'#e03030',bot:1,bc:'#8a5a30',sh:'#202020',acc:6}],
 ['🧙 Волшебница',{hr:'#c0c0c8',hs:1,ey:'#7a3fb0',top:1,tc:'#7a3fb0',sh:'#3a5ab0',acc:10,xc:'#3a5ab0'}],
 ['🚀 Космонавт',{hr:'#a0602a',hs:0,top:2,tc:'#ffffff',bot:0,bc:'#ffffff',sh:'#808080',acc:11}],
 ['🐱 Кошечка',{hr:'#202020',hs:3,top:0,tc:'#808080',bot:2,bc:'#202020',sh:'#f08ac0',acc:7,xc:'#202020'}],
 ['🎒 Школьница',{hr:'#a0602a',hs:2,top:5,tc:'#3a5a8a',bot:2,bc:'#3a5a8a',sh:'#202020',acc:0,xc:'#e03030'}],
 ['🎸 Рокер',{hr:'#e04040',hs:8,top:3,tc:'#202020',bot:0,bc:'#3a5a8a',sh:'#202020',acc:1}],
 ['🏃 Спортсменка',{hr:'#d9a441',hs:5,top:3,tc:'#40a0f0',bot:1,bc:'#202020',sh:'#ffffff',acc:5,xc:'#f08a2a'}],
 ['👨‍🍳 Повар',{hr:'#4a2f1a',hs:0,top:5,tc:'#ffffff',bot:0,bc:'#202020',sh:'#202020',acc:12}],
 ['🛡 Рыцарь',{top:5,tc:'#808080',bot:0,bc:'#808080',sh:'#808080',acc:9,xc:'#e03030'}],
 ['🤓 Учёный',{hr:'#f4f4f4',hs:6,top:5,tc:'#ffffff',bot:0,bc:'#808080',sh:'#8a5a30',acc:1}],
 ['🧢 Скейтер',{hr:'#6a4022',hs:0,top:2,tc:'#40b040',bot:1,bc:'#3a5a8a',sh:'#e03030',acc:2,xc:'#f0d040'}],
 ['🎀 Модница',{hr:'#f080c0',hs:4,ey:'#40b0c0',top:0,tc:'#f0d040',bot:2,bc:'#f08ac0',sh:'#ffffff',acc:3,xc:'#f08ac0'}],
 ['🧟 Зомби-друг',{sk:'#8ad08a',hr:'#1a1410',hs:0,ey:'#c03030',top:0,tc:'#3aa0a8',bot:0,bc:'#3a5ab0',sh:'#808080',acc:0}],
 ['🤖 Робот',{sk:'#9ab0e0',hs:7,ey:'#40b0c0',top:5,tc:'#808080',bot:0,bc:'#808080',sh:'#202020',acc:5,xc:'#40b0c0'}],
 ['🦸 Супергерой',{hr:'#1a1410',hs:0,top:0,tc:'#3a5ab0',bot:0,bc:'#e03030',sh:'#e03030',acc:8,xc:'#e03030'}],
 ['🌴 Турист',{hr:'#d9a441',hs:0,top:4,tc:'#40a0f0',bot:1,bc:'#f0d040',sh:'#8a5a30',acc:1}]];
const LKTABS=[['⭐ Заготовки',null],['🙂 Кожа',[['sk',SKINS]]],['💇 Волосы',[['hs',HSTY],['hr',HAIRS]]],['👁 Глаза',[['ey',EYES]]],['👕 Верх',[['top',TOPS],['tc',CLS]]],['👖 Низ',[['bot',BOTS],['bc',CLS]]],['👟 Обувь',[['sh',CLS]]],['🎀 Штучки',[['acc',ACCS],['xc',CLS]]]];
let LR_=null,LS_=null,LC_=null,LM_=null,lkTab=0,lkAng=.5,lkOpen=false;
function lookRenderer(){if(LR_)return;const c=document.createElement('canvas');c.width=240;c.height=330;
 LR_=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});LR_.setClearColor(0,0);
 LS_=new THREE.Scene();LS_.add(new THREE.AmbientLight('#ffffff',.62));const d=new THREE.DirectionalLight('#ffffff',.6);d.position.set(-2,4,-5);LS_.add(d);
 LC_=new THREE.PerspectiveCamera(28,240/330,.1,50);LC_.position.set(0,1.25,-5.4);LC_.lookAt(0,1.18,0)}
function lookModel(){lookRenderer();if(LM_)LS_.remove(LM_.g);LM_=buildMob(999);LS_.add(LM_.g)}
function lookDraw(cv,ang){if(!LM_)lookModel();LM_.g.rotation.y=ang;LR_.render(LS_,LC_);const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(LR_.domElement,0,0,cv.width,cv.height)}
function drawAv(){try{lookDraw(document.getElementById('avatar'),.45)}catch(e){}}
function applyLook(){try{localStorage.setItem('vc_look',JSON.stringify(LOOK))}catch(e){}
 scene.remove(me.g);me=buildMob(999);me.g.visible=false;scene.add(me.g);
 hand.children[0].material=mat(LOOK.sk,'skin');hand.children[1].material=LOOK.top===3?mat(LOOK.sk,'skin'):mat(LOOK.tc,'cloth');
 lookModel();drawAv()}
const lkEl=document.getElementById('look'),lkCv=document.getElementById('lkCv');
function lkPane(){const tabs=document.getElementById('lkTabs'),pane=document.getElementById('lkPane');tabs.innerHTML='';pane.innerHTML='';
 LKTABS.forEach(([n],i)=>{const d=document.createElement('div');d.className='lkT'+(i===lkTab?' on':'');d.textContent=n;d.onclick=()=>{lkTab=i;lkPane()};tabs.appendChild(d)});
 const T=LKTABS[lkTab][1];
 if(!T){LKP.forEach(([n,o])=>{const d=document.createElement('div');d.className='op';d.textContent=n;d.onclick=()=>{LOOK=Object.assign({},LOOK0,o);applyLook();lkPane()};pane.appendChild(d)});return}
 T.forEach(([k,list])=>{const row=document.createElement('div');row.className='lkRow';
  list.forEach((v,j)=>{const d=document.createElement('div'),col=v[0]==='#',on=col?LOOK[k]===v:LOOK[k]===j;
   if(col){d.className='sw'+(on?' on':'');d.style.background=v}else{d.className='op'+(on?' on':'');d.textContent=v}
   d.onclick=()=>{LOOK[k]=col?v:j;applyLook();lkPane()};row.appendChild(d)});pane.appendChild(row)})}
function lkLoop(){if(!lkOpen)return;if(!lkDrag)lkAng+=.012;lookDraw(lkCv,lkAng);requestAnimationFrame(lkLoop)}
let lkDrag=null;lkCv.addEventListener('pointerdown',e=>{lkDrag=e.clientX;lkCv.setPointerCapture(e.pointerId)});
lkCv.addEventListener('pointermove',e=>{if(lkDrag===null)return;lkAng+=(e.clientX-lkDrag)*.02;lkDrag=e.clientX});
lkCv.addEventListener('pointerup',()=>lkDrag=null);lkCv.addEventListener('pointercancel',()=>lkDrag=null);
document.getElementById('pEdit').onclick=()=>{lkOpen=true;lkEl.style.display='flex';lkPane();lkLoop()};
document.getElementById('lkDone').onclick=()=>{lkOpen=false;lkEl.style.display='none';drawAv()};
lkEl.addEventListener('touchstart',e=>e.stopPropagation());
