// js/quest.js: quests (like in story games): a villager asks for help, a journal line says what to do now, marks on the minimap
// First quest "Пропавшая коза": neighbour Arsen (Manglisi village, the white house with the pool) lost his goat Bella.
// Follow the hoof prints from his gate, tap Bella, she follows you home, Arsen thanks you and you pick a present.
// QS (saved with the world): {s: step, v: [village x,z], g: [goat x,z]}. Steps: 0 not taken, 1 looking for Bella, 2 Bella follows you, 4 done.
let QS=null;
const GOAT=40+NM.findIndex(m=>m.n==='Коза');
const qEl=id=>document.getElementById(id);
// where Arsen stands and where Bella lives: in his yard between the house and the fence, by the path to the gate (see buildDacha: the house next door)
const qHome=v=>[v[0]+18,v[1]-4],qPen=v=>[v[0]+21,v[1]-4];
const qAHome=v=>[v[0]-5,v[1]-9];// uncle Vano stands on the concrete pad in front of his big two-storey house
const qMob=k=>mobs.find(m=>m.vk===k);
// the people of Manglisi you can talk to (by the vk of their villager), and "to whom" for "you help ..."
const QN={arsen:'👨 Арсен',bald:'👴 Дедушка Аршак',curly:'👧 Алиса',straight:'👧 Настя',arshak:'👴 Дядя Вано'},QG={arsen:'Арсену',bald:'дедушке Аршаку',curly:'Алисе',straight:'Насте',arshak:'дяде Вано'};
// a dacha village near the player (Manglisi in newer worlds)
function qVill(){const gx=Math.floor(p.x/VC),gz=Math.floor(p.z/VC);let best=null,bd=1e9;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v=vill(gx+a,gz+b);if(!v||v.kind!=='dacha')continue;const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd){bd=d;best=v}}return best}
// ---- marks over heads: a yellow ! (has a quest) or ? (waiting for you)
const QTX={};
function qTex(ch){if(QTX[ch])return QTX[ch];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 x.font='bold 56px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#3a2a00';x.strokeText(ch,32,34);x.fillStyle='#ffd21a';x.fillText(ch,32,34);
 const t=new THREE.CanvasTexture(c);return QTX[ch]=t}
function qMark(m,ch){if(!m)return;if(!m.qm){m.qm=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));m.qm.scale.set(.7,.7,1);m.g.add(m.qm)}
 m.qm.visible=!!ch;if(!ch)return;if(m.qch!==ch){m.qch=ch;m.qm.material.map=qTex(ch);m.qm.material.needsUpdate=true}m.qm.position.set(0,m.hh+.8+Math.sin(performance.now()/300)*.08,0)}
// ---- hoof prints from Arsen's gate to Bella: little dark marks on the ground (not blocks, the world does not change)
let qPr=null;
function qGround(x,z){let y=H-1;for(;y>0;y--){const t=get(x,y,z);if(t&&t!==6&&t!==7&&!LEAVES.has(t)&&(!NOSOL[t]||t===9))break}return get(x,y,z)===9?-1:y}
function qPrints(){qNoPrints();if(!QS||QS.s!==1)return;const[sx,sz]=[QS.v[0]+17,QS.v[1]-1],[gx,gz]=QS.g,L=Math.hypot(gx-sx,gz-sz),ux=(gx-sx)/L,uz=(gz-sz)/L;
 qPr=new THREE.Group();const M=new THREE.MeshBasicMaterial({color:'#1e1208',transparent:true,opacity:.9,depthWrite:false}),G=new THREE.PlaneGeometry(.17,.32);
 for(let d=1.5,k=0;d<L-2;d+=1.3,k++){const w=Math.sin(d*.15)*3,x=sx+ux*d-uz*w,z=sz+uz*d+ux*w,side=k%2?.22:-.22,X=x-uz*side,Z=z+ux*side,y=qGround(Math.floor(X),Math.floor(Z));if(y<0)continue;
  const ang=Math.atan2(ux+Math.cos(d*.15)*.45*-uz,uz+Math.cos(d*.15)*.45*ux);// face along the wiggly path
  [-1,1].forEach(h=>{const m=new THREE.Mesh(G,M);m.rotation.x=-Math.PI/2;m.rotation.z=ang;m.position.set(X+Math.cos(ang)*h*.11,y+1.02,Z-Math.sin(ang)*h*.11);qPr.add(m)})}
 scene.add(qPr)}
function qNoPrints(){if(qPr){scene.remove(qPr);qPr=null}}
// Bella runs off into the hills: 40-55 blocks from the village, on dry ground
function qGoatSpot(v){for(let t=0;t<40;t++){const a=rnd()*6.28,r=40+rnd()*15,x=Math.floor(v.x+Math.cos(a)*r),z=Math.floor(v.z+Math.sin(a)*r);
  if(Math.abs(z-v.z)<20&&Math.abs(x-v.x)<34)continue;const y=qGround(x,z);if(y>SEA&&y<H-4)return[x,z]}return[v.x+45,v.z-40]}
// ---- talking: a box with who speaks, what they say, and answer buttons
let qOpen=false;
function qSay(who,text,btns){qEl('qWho').textContent=who;qEl('qText').textContent=text;const b=qEl('qBtns');b.innerHTML='';
 btns.forEach(([t,fn])=>{const d=document.createElement('div');d.className='wqB'+(fn===null?' no':'');d.textContent=t;
  d.onclick=e=>{e.stopPropagation();qEl('qDlg').style.display='none';qOpen=false;if(fn)fn()};b.appendChild(d)});
 qEl('qDlg').style.display='flex';qOpen=true;keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;holding=false;document.exitPointerLock&&document.exitPointerLock()}
const qBack=()=>{if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()};
const qJingle=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>snd(f,.14),i*130));
// a mob the cross in the middle of the screen points at (for Arsen and Bella)
function qAim(){const d=new THREE.Vector3();camera.getWorldDirection(d);for(let t=.5;t<5;t+=.25){const q=camera.position.clone().addScaledVector(d,t),m=mobs.find(m=>Math.hypot(q.x-m.x,q.z-m.z)<m.r+.25&&q.y>m.y-.1&&q.y<m.y+m.hh+.2);if(m)return m}return null}
// tapping Arsen or Bella talks to them instead of hitting; true = handled
function qTap(){if(qOpen)return true;const m=qAim();if(!m)return false;if(qFeedTap(m))return true;const k=m.vk;if(!(k==='bella'||QN[k]||/^(hen|frog)\d$/.test(k)))return false;const s=QS?QS.s:0,A='👨 Арсен',B='🐐 Белла';
 if(k==='arsen'&&s<4){
  if(s===0)qSay(A,'Здравствуй! Я Арсен, сосед дяди Вано. Ой, у меня беда: моя коза Белла убежала! Она любит гулять по холмам. Поможешь её найти?',
   [['🐾 Помогу!',()=>{const v=qVill();if(!v)return;QS={s:1,v:[v.x,v.z],g:qGoatSpot(v),d:[],a:{}};qTr='goat';qPrints();qJournal();snd(660,.1);
     qSay(A,'Спасибо! Смотри: у моей калитки её следы. Иди по следам — и найдёшь Беллу. У неё на шее колокольчик 🔔',[['Иду!',qBack]])}],['Потом',null]]);
  else if(s===1)qSay(A,'Белла ещё не нашлась? Иди по следам копыт от моей калитки 🐾',[['Хорошо',qBack]]);
  else qSay(A,'Ты нашла Беллу? Приведи её ко мне, пожалуйста! 🙏',[['Хорошо',qBack]])}
 else if(k==='bella'&&s<4){
  if(s===1)qSay(B,'Бе-е-е! 🔔 Это Белла — у неё колокольчик. Она замёрзла и хочет домой. Отведи её к Арсену: она пойдёт за тобой.',
   [['🐐 Пойдём, Белла!',()=>{QS.s=2;m.fol=true;m.home=null;qNoPrints();qJournal();snd(520,.1);setTimeout(()=>snd(390,.15),150);qBack()}]]);
  else if(s===2)qSay(B,'Бе-е! 🐐 Белла идёт за тобой.',[['Пойдём!',qBack]]);
  else qSay(B,'Бе-е-е! 🐐 Белла рада тебя видеть.',[['🙂',qBack]])}
 else qTalk(k,m);
 return true}
function qFinish(){const A='👨 Арсен';QS.s=3;const b=qMob('bella');if(b)b.fol=false;
 qSay(A,'Белла! Нашлась! 🎉 Спасибо тебе огромное! Возьми подарок — выбирай:',[
  ['🥚 Яйцо козы',()=>qGift(()=>giveOrDrop(eggId(GOAT)),'Пусть у тебя тоже будет своя коза!')],
  ['🍞 5 хлебов',()=>qGift(()=>{for(let i=0;i<5;i++)giveOrDrop(302)},'Свежий хлеб, только из печки!')]])}
function qGift(fn,txt){fn();QS.s=4;qTrFix();const b=qMob('bella');if(b){b.fol=false;b.home=qPen(QS.v);b.hr=3}qJournal();qJingle();
 say('✅ Задание выполнено: «Пропавшая коза»');qSay('👨 Арсен',txt+' Заходи в гости 😊',[['Спасибо!',qBack]])}
// ---- journal: one line at the top: what to do now
// it shows the quest the helper leads to, or else the first quest you are doing
const qGoatOn=()=>!!(QS&&QS.s>=1&&QS.s<4),qGoatLog=()=>QS.s===1?'Найди козу Беллу. Иди по следам 🐾 от калитки Арсена':'Отведи Беллу домой к Арсену ⭐';
function qJournal(){const el=qEl('qLog');let h='',t='';
 const id=qTr&&(qTr==='goat'?qGoatOn():qA(qTr))?qTr:qGoatOn()?'goat':QS&&QS.a&&Object.keys(QS.a)[0];
 if(id==='goat'){h='Пропавшая коза';t=qGoatLog()}else if(id){h=QD[id].n;t=QD[id].log(QS.a[id])}
 el.style.display=t?'block':'none';if(qEl('qLogT').textContent!==t)qEl('qLogT').textContent=t;h='📜 Задание: '+h;if(el.firstChild.textContent!==h)el.firstChild.textContent=h}
// ---- every frame: Arsen lives in Manglisi, Bella is where the step says, the marks are right
let qT=0;
function qTick(dt){qGoatTick(dt);qChain(dt)}
function qGoatTick(dt){qT-=dt;const ar=qMob('arsen'),be=qMob('bella'),s=QS?QS.s:0;
 if(s<4)qMark(ar,s===0?'!':s===2?'?':'');qMark(be,'');
 if(be&&(s===2||s===3)){const d=Math.hypot(be.x-p.x,be.z-p.z);if(d>24){be.x=p.x+1;be.z=p.z+1;be.y=p.y+1;be.vy=0}// left far behind: catches up
  if(ar&&!qOpen&&Math.hypot(be.x-ar.x,be.z-ar.z)<6&&Math.hypot(p.x-ar.x,p.z-ar.z)<8)qFinish()}
 if(qT>0)return;qT=1;
 const v=qVill(),mine=v&&(!QS||QS.v[0]===v.x&&QS.v[1]===v.z);
 if(v&&mine&&!ar&&Math.hypot(p.x-v.x,p.z-v.z)<70&&!WS.rm.includes(9)){const[hx,hz]=qHome([v.x,v.z]),y=qGround(hx,hz);if(Math.hypot(hx-p.x,hz-p.z)>2&&y>0){spawnMob(9,hx+.5,y+1.1,hz+.5,'arsen');const m=mobs[mobs.length-1];m.home=[hx,hz];m.hr=3}}
 if(!QS||be)return;
 let at=null,fol=false;
 if(s===1&&Math.hypot(p.x-QS.g[0],p.z-QS.g[1])<45)at=QS.g;
 else if(s===2||s===3){at=[Math.floor(p.x)+2,Math.floor(p.z)+1];fol=true}// after loading a saved world she is still with you
 else if(s===4&&v&&mine&&Math.hypot(p.x-v.x,p.z-v.z)<70)at=qPen(QS.v);
 if(!at)return;const y=qGround(at[0],at[1]);if(y<0&&!fol)return;spawnMob(GOAT,at[0]+.5,(y<0?p.y:y+1.1),at[1]+.5,'bella');
 const m=mobs[mobs.length-1];m.fol=fol;if(!fol){m.home=s===4?qPen(QS.v):QS.g;m.hr=4}}
// ---- minimap: ! where Arsen waits, ? where Bella may be, ⭐ where to bring her (kept on the rim when far)
function qMap(mx,rot,C,dpr){qMap2(mx,rot,C,dpr);if(qGoat()||!QS&&!qMob('arsen'))return;const s=QS?QS.s:0;let at=null,ch='';
 if(s===0){const a=qMob('arsen');if(a){at=[a.x,a.z];ch='❗'}}
 else if(s===1){at=QS.g;ch='❓';const[u,w]=rot(QS.g[0],QS.g[1]),R=14*(C*2/(mapBig?144:72));mx.fillStyle='rgba(255,210,26,.22)';mx.beginPath();mx.arc(C+u,C+w,R,0,7);mx.fill()}
 else if(s===2||s===3){at=qHome(QS.v);ch='⭐'}
 if(!at)return;let[u,w]=rot(at[0],at[1]);const d=Math.hypot(u,w),lim=C-9*dpr;if(d>lim){u*=lim/d;w*=lim/d}mx.fillText(ch,C+u,C+w)}
// after a world is loaded or made: prints and journal for its quest

function qLoad(q){QS=q&&typeof q.s==='number'&&Array.isArray(q.v)&&Array.isArray(q.g)?q:null;qTr=null;qObjClear();
 if(QS){if(!Array.isArray(QS.d))QS.d=[];if(!QS.a||typeof QS.a!=='object')QS.a={};for(const k in QS.a)if(!QD[k]||!QS.a[k]||QD[k].ok&&!QD[k].ok(QS.a[k]))delete QS.a[k];if(QS.bb&&!Array.isArray(QS.bb))delete QS.bb;qTr=QS.tr||null;qTrFix()}qPrints();qJournal()}
