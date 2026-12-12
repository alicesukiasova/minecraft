// js/loop.js: game loop, settings values, chat, pause menu
function loop(now){requestAnimationFrame(loop);
 const dt=Math.min(.05,(now-last)/1000);last=now;
 const LQ=o=>{const t=get(Math.floor(p.x),Math.floor(p.y+o),Math.floor(p.z));return t===9||t===XB.lava},inL=[.1,.6,1.4].some(o=>get(Math.floor(p.x),Math.floor(p.y+o),Math.floor(p.z))===XB.lava),inW=LQ(.6)||inL;
 padTick(dt);
 let fx=(keys.KeyW?1:0)-(keys.KeyS?1:0)-mv.z-pad.z,sx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+mv.x+pad.x;
 if(dead)fx=sx=0;
 const m=Math.hypot(fx,sx);if(m>1){fx/=m;sx/=m}
 const run=!fly&&(keys.ShiftLeft||pad.run||m>.95&&touchMode)&&fx>0,sp=fly?11:(run?7:4.4)*(inL?.35:inW?.55:1),s=Math.sin(yaw),c=Math.cos(yaw);
 const dx=(-s*fx+c*sx)*sp*dt,dz=(-c*fx-s*sx)*sp*dt;
 const bX=hit(p.x+dx,p.y,p.z),bZ=hit(p.x,p.y,p.z+dz);if(!bX)p.x+=dx;if(!bZ)p.z+=dz;
 // auto-jump: walking into a single block hops onto it (2 blocks stay too high)
 if(!fly&&p.ground&&!inW&&m>.3&&(bX&&!hit(p.x+dx,p.y+1.05,p.z)||bZ&&!hit(p.x,p.y+1.05,p.z+dz))&&!hit(p.x,p.y+1.05,p.z)){p.vy=9;p.ground=false}
 const jump=!dead&&(keys.Space||jumpHeld||pad.jump);
 if(fly)p.vy=((jump?1:0)-(keys.ShiftLeft||keys.ShiftRight||downHeld||pad.down?1:0))*8;
 else if(inW){const top=!LQ(1.4);if(jump&&top)p.vy=8.5;else{p.vy+=(jump?(inL?11:14):(inL?-5:-8))*dt;p.vy*=inL?.85:.92}}else{p.vy-=26*dt;if(jump&&p.ground){p.vy=9;p.ground=false}}
 const ny=p.y+p.vy*dt;
 if(hit(p.x,ny,p.z)){if(p.vy<0){p.ground=true;p.y=Math.floor(ny)+1}p.vy=0}else{p.y=ny;p.ground=false}
 if(fly&&p.ground){fly=false;document.body.classList.remove('fly')}// landing ends flight
 if(p.y<-20){p.y=H;p.vy=0;fallTop=null}
 // fall damage: more than 3 blocks hurts
 lavaTick(dt,inL);
 if(fly||inW||mode!=='survival')fallTop=null;
 else if(p.ground){if(WS.fall&&fallTop!==null&&fallTop-p.y>3.5)hurt(Math.floor(fallTop-p.y-3));fallTop=null}
 else fallTop=fallTop===null?p.y:Math.max(fallTop,p.y);
 survTick(dt,run,m>.1);renderStats();drawMap(now);
 if(p.ground&&m>0){const sb=Math.sin(p.bob);p.bob+=dt*(run?13:9);if(sb>0&&Math.sin(p.bob)<=0)snd(70+rnd()*40,.07)}
 p3.set(p.x,p.y,p.z);
 camera.position.set(p.x,p.y+1.6+(p.ground&&m>0?Math.sin(p.bob)*.035:0),p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;
 fov+=((run?FOVB+7:FOVB)-fov)*.1;if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}
 streamChunks(dt);natSpawn(dt);qTick(dt);updateMobs(dt);heartsTick(dt);heldTick();updParts(dt);updItems(dt);growCrops(dt);flowT+=dt;if(flowT>.2){flowT=0;stepWater()}daylight(dt);
 const uw=get(Math.floor(camera.position.x),Math.floor(camera.position.y),Math.floor(camera.position.z))===9;
 if(uw){scene.background=cWater;scene.fog.color.copy(cWater);scene.fog.near=1;scene.fog.far=22}
 else{scene.background=sky;scene.fog.color.copy(sky);scene.fog.near=35;scene.fog.far=RD}
 const r=ray();mine(dt,r);if(r){sel.visible=true;sel.position.set(r.hit[0]+.5,r.hit[1]+.5,r.hit[2]+.5)}else sel.visible=false;
 updMe(dt,m>0);mpTick(dt);
 // side view: step the camera back behind the player (stopping before walls), draw, then put it back at the eyes
 let eye=null;if(view3){eye=camera.position.clone();const cp=Math.cos(pitch),dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp;let t=.3;
  while(t<4.2&&!solid(Math.floor(eye.x-dx*t),Math.floor(eye.y-dy*t),Math.floor(eye.z-dz*t)))t+=.15;camera.position.set(eye.x-dx*(t-.3),eye.y-dy*(t-.3),eye.z-dz*(t-.3))}
 renderer.render(scene,camera);if(eye)camera.position.copy(eye)}
let SENS=1,FOVB=75,VOL=1,RD=95;
const clog=document.getElementById('clog'),cbox=document.getElementById('cbox'),cin=document.getElementById('cin');
function say(s){const d=document.createElement('div');d.textContent=s;d.style.cssText='background:rgba(0,0,0,.45);padding:2px 8px;border-radius:6px;margin-bottom:3px;transition:opacity 1s';clog.appendChild(d);setTimeout(()=>d.style.opacity=0,8000);setTimeout(()=>d.remove(),9500);while(clog.children.length>8)clog.firstChild.remove()}
function sendChat(){const s=cin.value.trim();cin.value='';if(!s)return;
 if(s[0]==='/'){const c=s.slice(1).toLowerCase();
  if(c==='day'||c==='день'){tod=PER*.12;say('☀ День')}
  else if(c==='night'||c==='ночь'){tod=PER*.62;say('🌙 Ночь')}
  else if(c==='clear'||c==='очистить'){HB.fill(0);CNT.fill(0);for(let i=0;i<9;i++)refresh(i);say('Инвентарь очищен')}
  else say('Команды: /день /ночь /очистить')}
 else say('Ты: '+s)}
document.getElementById('icChat').onclick=()=>{cbox.style.display=cbox.style.display==='flex'?'none':'flex';if(cbox.style.display==='flex')cin.focus()};
document.getElementById('cSend').onclick=sendChat;cin.onkeydown=e=>{if(e.key==='Enter')sendChat()};
const setp=document.getElementById('set');
const pausev=document.getElementById('pause'),sopts=document.getElementById('sopts');
document.getElementById('icSet').onclick=()=>{pausev.style.display='flex';sopts.style.display='none';document.getElementById('vers').style.display='none';document.getElementById('wopts').style.display='none';setp.style.display='flex';document.exitPointerLock&&document.exitPointerLock()};
document.getElementById('setX').onclick=()=>{sopts.style.display='none';pausev.style.display='flex'};
document.getElementById('pCont').onclick=()=>{setp.style.display='none';if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()};
document.getElementById('pSet').onclick=()=>{pausev.style.display='none';sopts.style.display='flex';padUI()};
document.getElementById('pSave').onclick=()=>{if(NET.guest)return mpLeave(true);const ok=saveGame();setp.style.display='none';showWorlds(ok)};
msg.addEventListener('click',()=>{msg.style.display='none'});
{const a=document.getElementById('avatar').getContext('2d');[['#e0b08a',40,10,40,40],['#4a2f1a',40,10,40,14],['#1a1a1a',50,30,6,6],['#1a1a1a',66,30,6,6],['#a0574a',54,42,12,3],['#2aa198',35,52,50,56],['#2aa198',19,52,16,40],['#2aa198',85,52,16,40],['#e0b08a',19,92,16,16],['#e0b08a',85,92,16,16],['#3b4cc0',35,108,25,50],['#2f3ca0',60,108,25,50],['#333',35,158,25,10],['#333',60,158,25,10]].forEach(([c,x,y,w,h])=>{a.fillStyle=c;a.fillRect(x,y,w,h)})}
let avI=0;const AV=[['#e0b08a','#4a2f1a','#2aa198','#3b4cc0','#333'],['#c68642','#111','#d2552f','#444','#222'],['#f1c9a5','#d9a441','#7a3fb0','#2d6a4f','#4a3219'],['#8d5524','#2b1b10','#e0c030','#1f3a7a','#222'],['#ffdbac','#a0301f','#ececec','#222','#555']];
