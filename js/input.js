// js/input.js: keyboard/mouse/touch, block interaction, game modes
// ---- input
const keys={};let mv={x:0,z:0},jumpHeld=false;
const touchMode=matchMedia('(pointer:coarse)').matches;
if(touchMode){document.body.classList.add('touch');document.getElementById('msg').style.display='none'}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=true;if(e.code>='Digit1'&&e.code<='Digit9')pick(+e.code.slice(5)-1);if(e.code==='KeyN')tod=(tod+PER/2)%PER;if(e.code==='KeyV'&&!e.repeat)toggleView();if(e.code==='KeyT'&&!e.repeat&&!invOpen&&!crOpen&&!chOpen&&!dead)act('place');if(e.code==='KeyY'&&!e.repeat&&!invOpen&&!crOpen&&!chOpen&&!dead){holding=true;act('break')}if(e.code==='KeyE')toggleInv()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyY')holding=false});
const msg=document.getElementById('msg'),cv=document.getElementById('c');
msg.onclick=()=>cv.requestPointerLock&&cv.requestPointerLock();
let freeM=false;
addEventListener('keydown',e=>{if(e.code!=='KeyQ'||e.target.tagName==='INPUT'||touchMode)return;
 if(document.pointerLockElement){freeM=true;document.exitPointerLock()}else if(!invOpen&&!crOpen){freeM=false;cv.requestPointerLock&&cv.requestPointerLock()}});
cv.addEventListener('click',()=>{if(freeM&&!document.pointerLockElement){freeM=false;cv.requestPointerLock&&cv.requestPointerLock()}});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)freeM=false;msg.style.display=document.pointerLockElement||invOpen||crOpen||freeM?'none':'flex'});
addEventListener('mousemove',e=>{if(document.pointerLockElement){yaw-=e.movementX*.0025*SENS;pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.0025*SENS))}});
addEventListener('contextmenu',e=>e.preventDefault());
// mouse buttons do nothing: on a computer T places and Y breaks
let stickId=null,lookId=null,lx=0,ly=0;const stick=document.getElementById('stick'),knob=document.getElementById('knob');
function setStick(t){const r=stick.getBoundingClientRect(),R=r.width*.42;let dx=t.clientX-(r.left+r.width/2),dy=t.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy);if(m>R){dx*=R/m;dy*=R/m}
 knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';mv.x=dx/R;mv.z=dy/R}// works for any stick size (bigger on tablets)
stick.addEventListener('touchstart',e=>{e.preventDefault();stickId=e.changedTouches[0].identifier;setStick(e.changedTouches[0])},{passive:false});
cv.addEventListener('touchstart',e=>{e.preventDefault();if(lookId===null){const t=e.changedTouches[0];lookId=t.identifier;lx=t.clientX;ly=t.clientY}},{passive:false});
addEventListener('touchmove',e=>{for(const t of e.changedTouches){
 if(t.identifier===stickId)setStick(t);
 else if(t.identifier===lookId){yaw-=(t.clientX-lx)*.006*SENS;pitch=Math.max(-1.5,Math.min(1.5,pitch-(t.clientY-ly)*.006*SENS));lx=t.clientX;ly=t.clientY}}},{passive:false});
addEventListener('touchend',e=>{for(const t of e.changedTouches){
 if(t.identifier===stickId){stickId=null;mv.x=mv.z=0;knob.style.transform=''}
 if(t.identifier===lookId)lookId=null}});
const tap=(id,fn)=>document.getElementById(id).addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();fn()},{passive:false});
const bb=document.getElementById('bBreak');bb.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();holding=true;act('break')},{passive:false});bb.addEventListener('touchend',()=>holding=false);bb.addEventListener('touchcancel',()=>holding=false);tap('bPlace',()=>act('place'));
const bj=document.getElementById('bJump');bj.addEventListener('touchstart',e=>{e.preventDefault();jumpHeld=true},{passive:false});bj.addEventListener('touchend',()=>jumpHeld=false);
// ---- block interaction
const sel=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004,1.004,1.004)),new THREE.LineBasicMaterial({color:0}));sel.visible=false;scene.add(sel);
function ray(){const d=new THREE.Vector3();camera.getWorldDirection(d);const o=camera.position;let prev=null;
 for(let t=0;t<6;t+=.03){const x=Math.floor(o.x+d.x*t),y=Math.floor(o.y+d.y*t),z=Math.floor(o.z+d.z*t);
  if(inb(x,y,z)){const b=get(x,y,z);if(b&&b!==9&&b!==XB.lava)return{hit:[x,y,z],prev}}
  if(!prev||prev[0]!==x||prev[1]!==y||prev[2]!==z)prev=[x,y,z]}return null}
// both halves of a door, bottom first
const doorParts=(x,y,z)=>{const b=isDoor(get(x,y-1,z))?y-1:y;return[b,b+1].filter(yy=>isDoor(get(x,yy,z)))};
function toggleDoor([x,y,z]){const ys=doorParts(x,y,z),nt=get(x,y,z)===XB.door?XB.dooro:XB.door;
 ys.forEach(yy=>put(x,yy,z,nt));if(nt===XB.door&&hit(p.x,p.y,p.z)){ys.forEach(yy=>put(x,yy,z,XB.dooro));return}// don't close a door on yourself
 rebuildAt(x,z);snd(nt===XB.door?160:240,.12)}
function act(k){handSw=.25;
 if(qTap())return;// quest people and animals: talk to them
 if(k==='break'){const d=new THREE.Vector3();camera.getWorldDirection(d);for(let t=.5;t<5;t+=.25){const q=camera.position.clone().addScaledVector(d,t),j=mobs.findIndex(m=>Math.hypot(q.x-m.x,q.z-m.z)<m.r+.15&&q.y>m.y-.1&&q.y<m.y+m.hh);if(j>=0){hitMob(j,d);return}}}
 const r=ray();
 if(k==='place'&&r){const tb=get(r.hit[0],r.hit[1],r.hit[2]);// using things: chest, workbench, bed
  if(CAKE.includes(tb)){if(eat(6,false)!==false){put(r.hit[0],r.hit[1],r.hit[2],0);rebuildAt(r.hit[0],r.hit[2])}return}if(tb===XB.chest){openChest(r.hit);return}if(tb===XB.bench){toggleCraft(true,true);return}if(BEDS.has(tb)){sleepIn(r.hit);return}if(isDoor(tb)){toggleDoor(r.hit);return}}
 if(k==='place'&&!HB[cur])return;
 if(k==='place'&&HB[cur]===301){plant(r);return}
 if(k==='place'&&isTool(HB[cur])){if(tKind(HB[cur])===2)till(r);return}
 if(k==='place'&&FOOD[HB[cur]]){eat(FOOD[HB[cur]]);return}
 if(k==='place'&&isEgg(HB[cur])){if(r&&r.prev){spawnMob(eggMob(HB[cur]),r.prev[0]+.5,r.prev[1],r.prev[2]+.5);use()}return}
 if(k==="place"&&HB[cur]&&!isBlk(HB[cur]))return;// grain and other things are not blocks
 if(!r)return;
 if(k==='break')return;
 else if(r.prev&&HB[cur]===XB.door){const[x,y,z]=r.prev;// a door needs two free blocks, one above the other
  if(inb(x,y+1,z)&&!get(x,y,z)&&!get(x,y+1,z)){put(x,y,z,XB.door);put(x,y+1,z,XB.door);if(hit(p.x,p.y,p.z)){put(x,y,z,XB.dooro);put(x,y+1,z,XB.dooro)}rebuildAt(x,z);use()}}
 else if(r.prev){const[x,y,z]=r.prev;if(inb(x,y,z)&&(!get(x,y,z)||get(x,y,z)===9||get(x,y,z)===XB.lava)){const old=get(x,y,z);const nt=HB[cur];put(x,y,z,nt);if(!NOSOL[nt]&&hit(p.x,p.y,p.z))put(x,y,z,old);else{rebuildAt(x,z);use();if(nt===XB.lava){putWL(x,y,z,4);lq.push([x,y,z])}if(nt===XB.chest)CHESTS[x+','+y+','+z]=newChest()}}}}
// ---- game modes: creative (fly, instant break) and survival (hearts + hunger)
let mode='creative',hp=20,food=20,dead=false,fly=false,cCD=0,fallTop=null,regT=0,starveT=0,lastSp=0,downHeld=false,shownStats='';
const MHP=[3,2,3,3,1,2,4,5,4,4,20,1, 2,2,3,4,2,4,2,3,5,3,2,8,3,6,3,4,3,4,8,2,4,4,4,2,5,2,4,3],MDMG={7:3,15:3,23:3,30:3},deadEl=document.getElementById('dead');
NM.forEach((m,j)=>{MHP[40+j]=m.hp||3;if(m.dm)MDMG[40+j]=m.dm});
MOBS.forEach((m,i)=>MHP[i]=18);// every mob has 9 hearts, like the player (a heart is 2 points)
function renderStats(){const st=document.getElementById('stats');st.style.display=mode==='survival'?'flex':'none';if(mode!=='survival')return;
 const key=Math.ceil(hp)+'/'+Math.ceil(food);if(key===shownStats)return;shownStats=key;
 const row=(v,f,h,e)=>{let s='';for(let i=0;i<10;i++){const u=v-i*2;s+=`<i style="background-image:url(${u>=2?f:u>=1?h:e})"></i>`}return s};
 document.getElementById('hearts').innerHTML=row(Math.ceil(hp),ICO.hF,ICO.hH,ICO.hE);
 document.getElementById('steaks').innerHTML=row(Math.ceil(food),ICO.sF,ICO.sH,ICO.sE)}
function setMode(md){mode=md;['mBlocks','mFood','mEggs','mTools','mSearch'].forEach(id=>document.getElementById(id).style.display=md==='survival'?'none':'');if(md==='survival'&&invOpen)toggleInv(false);fly=false;document.body.classList.remove('fly');fallTop=null;
 document.getElementById('mCre').classList.toggle('on',md==='creative');document.getElementById('mSur').classList.toggle('on',md==='survival');shownStats='';renderStats()}
document.getElementById('mCre').onclick=()=>{setMode('creative');say('🎨 Режим: Креатив')};
document.getElementById('mSur').onclick=()=>{setMode('survival');say('❤ Режим: Выживание')};
let lavaH=0,lavaSaid=0;const lavaFx=document.getElementById('lavaFx');
// lava: burns 1.5 hearts every half second (in survival), the screen goes orange when your head is in it
function lavaTick(dt,inL){const head=get(Math.floor(p.x),Math.floor(p.y+1.6),Math.floor(p.z))===XB.lava;lavaFx.style.opacity=head?.75:inL?.3:0;if(!inL||dead){lavaH=0;return}lavaH+=dt;if(lavaH>=.5){lavaH=0;hurt(3)}if(mode==='survival'&&(lavaSaid-=dt)<=0){lavaSaid=5;say('🔥 Горячо! Это лава — скорее выбирайся!')}}
function hurt(n){if(mode!=='survival'||dead)return;hp=Math.max(0,hp-n);snd(180,.2);hurtEl.style.opacity=.45;setTimeout(()=>hurtEl.style.opacity=0,150);if(hp<=0)die()}
function die(){dead=true;if(WS.lose)for(let i=0;i<9;i++)if(HB[i]){drop(p.x,p.y+1,p.z,HB[i],CNT[i],new THREE.Vector3(rnd()*4-2,4,rnd()*4-2));HB[i]=0;CNT[i]=0;refresh(i)}holding=false;jumpHeld=false;mv.x=mv.z=0;document.exitPointerLock&&document.exitPointerLock();deadEl.style.display='flex'}
document.getElementById('respawn').onclick=()=>{dead=false;hp=20;food=20;shownStats='';if(bedPt){p.x=bedPt[0];p.y=bedPt[1];p.z=bedPt[2];p.vy=0}else if(wSpawn){p.x=wSpawn[0];p.z=wSpawn[1];p.y=H;p.vy=0}else spawnPt();fallTop=null;deadEl.style.display='none';if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()};
function eat(n=8,hand=true){if(mode==='survival'){if(food>=20){say('Ты не голодна 🙂');return false}food=Math.min(20,food+n);hp=Math.min(20,hp+Math.ceil(n/3))}if(hand)use();say('Ням-ням! 😋');// in survival you can only eat when hungry; in creative any time
 snd(300,.12);setTimeout(()=>snd(260,.12),120)}
function hitMob(j,d){const m=mobs[j];// a hit takes hearts (in every mode): a hand one heart, a sword or an axe much more
 const dm=dmgOf(HB[cur]);m.hp=(m.hp??MHP[m.i])-dm;m.hitT=6;snd(220-dm*8,.08);const kb=.7+dm*.05,nx=m.x+d.x*kb,nz=m.z+d.z*kb;if(!hitE(nx,m.y,nz,m.r,m.hh)){m.x=nx;m.z=nz}m.vy=5;
 if(m.hp<=0){burst(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),3);scene.remove(m.g);mobs.splice(j,1);qKill(m);
  if(m.i<=3)drop(m.x,m.y+.5,m.z,300,m.i===1?1:1+Math.floor(rnd()*2))}}
// hearts over a mob's head: shown for a while after a hit, and always when you stand close
const HTEX=[],HPIX=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];
function heartTex(h){if(HTEX[h])return HTEX[h];const c=document.createElement('canvas');c.width=73;c.height=8;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,0,73,8);
 for(let i=0;i<9;i++){const u=h-i*2;HPIX.forEach((r,y)=>[...r].forEach((ch,xx)=>{if(ch!=='X')return;x.fillStyle=u>=2||u===1&&xx<4?(y===1&&xx===1||y===2&&xx===1?'#ff9aa0':'#e01c30'):'#5a4446';x.fillRect(1+i*8+xx,y+1,1,1)}))}
 const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return HTEX[h]=t}
function heartsTick(dt){for(const m of mobs){m.hitT=(m.hitT||0)-dt;const show=m.hitT>0||Math.hypot(m.x-p.x,m.y-p.y,m.z-p.z)<6;
 if(!show){if(m.hs)m.hs.visible=false;continue}
 if(!m.hs){m.hs=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));m.hs.scale.set(1.3/(m.sc||1),1.3*8/73/(m.sc||1),1);m.g.add(m.hs)}
 m.hs.position.set(0,(m.hh+.3)/(m.sc||1),0);const h=Math.max(0,Math.ceil(m.hp??MHP[m.i]));if(m.hsH!==h){m.hsH=h;m.hs.material.map=heartTex(h);m.hs.material.needsUpdate=true}m.hs.visible=true}}
// the thing in your hand: tools and food are drawn as a flat picture in the hand
const heldM=new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.5,side:THREE.DoubleSide}));heldM.visible=false;let heldT=-1;const HTX={};
function heldTick(){const t=HB[cur];if(t===heldT)return;heldT=t;const ok=t&&!isBlk(t)&&!isEgg(t)&&ICO[t];heldM.visible=!!ok;if(!ok)return;
 if(!HTX[t]){const im=new Image(),tx=new THREE.Texture(im);im.onload=()=>tx.needsUpdate=true;im.src=ICO[t];tx.magFilter=tx.minFilter=THREE.NearestFilter;tx.generateMipmaps=false;HTX[t]=tx}
 heldM.material.map=HTX[t];heldM.material.needsUpdate=true}
function survTick(dt,run,moving){if(mode!=='survival'||dead)return;
 if(WS.hun)food=Math.max(0,food-dt*(run?.09:moving?.035:.015));
 if(WS.reg&&food>=18&&hp<20){regT+=dt;if(regT>3){regT=0;hp=Math.min(20,hp+1);food=Math.max(0,food-.5)}}else regT=0;
 if(food<=0){starveT+=dt;if(starveT>4){starveT=0;if(hp>1)hurt(1)}}else starveT=0}
// double-tap jump toggles flying in creative
function tapJump(){const t=performance.now();if(mode==='creative'&&t-lastSp<320){fly=!fly;p.vy=0;document.body.classList.toggle('fly',fly);say(fly?'🕊 Полёт включён':'Полёт выключен');lastSp=0}else lastSp=t}
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='INPUT')tapJump()});
bj.addEventListener('touchstart',tapJump);
{const bd=document.getElementById('bDown');bd.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();downHeld=true},{passive:false});bd.addEventListener('touchend',()=>downHeld=false);bd.addEventListener('touchcancel',()=>downHeld=false)}
