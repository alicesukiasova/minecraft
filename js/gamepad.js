// js/gamepad.js: Xbox-style gamepad
// ---- gamepad (Xbox and similar, "standard" mapping)
const pad={x:0,z:0,run:false,jump:false,down:false,prev:[],on:false,use:(()=>{try{return localStorage.getItem('vc_pad')!=='0'}catch(e){return true}})()};
function padStop(){pad.x=pad.z=0;pad.jump=pad.down=pad.run=false;if(pad.hold){holding=false;pad.hold=false}}
const padPads=()=>navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected):[];
const shown=id=>getComputedStyle(document.getElementById(id)).display!=='none';
function padUI(){document.getElementById('padSw').textContent='🎮 Джойстик: '+(pad.use?'вкл':'выкл');
 const g=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g&&g.connected):null;
 document.getElementById('padSt').textContent=g?'✅ Подключён: '+g.id.replace(/\s*\(.*$/,'').slice(0,40):'Не подключён — включи джойстик и нажми на нём любую кнопку'}
document.getElementById('padSw').onclick=()=>{pad.use=!pad.use;try{localStorage.setItem('vc_pad',pad.use?'1':'0')}catch(e){}if(!pad.use)padStop();padUI()};
addEventListener('gamepadconnected',()=>{pad.on=true;padUI();if(pad.use){msg.style.display='none';say('🎮 Джойстик подключён!')}});
addEventListener('gamepaddisconnected',()=>{pad.on=padPads().length>0;if(!pad.on){padStop();if(pad.use)say('🎮 Джойстик отключён')}padUI()});
if(padPads().length)pad.on=true;
padUI();
function padTick(dt){if(!pad.on||!pad.use)return;const g=padPads()[0];if(!g){padStop();return}
 const dz=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82,A=i=>dz(g.axes[i]||0),B=i=>!!(g.buttons[i]&&g.buttons[i].pressed),P=i=>B(i)&&!pad.prev[i];
 // pause/settings, world list, new-world dialog, death screen: the pad only drives the menu
 if(dead||shown('set')||shown('exitScr')||shown('wq')){padStop();
  if(dead){if(P(0))document.getElementById('respawn').click()}
  else if(shown('set')&&(P(9)||P(1)))document.getElementById('pCont').click();
  pad.prev=g.buttons.map(b=>b.pressed);return}
 const menu=invOpen||crOpen||chOpen;
 if(menu){padStop();holding=false;if(P(1)||P(3)){if(invOpen)toggleInv(false);if(crOpen)toggleCraft(false);if(chOpen)closeChest()}}
 else{pad.x=A(0);pad.z=A(1);const lx=A(2),ly=A(3);yaw-=lx*Math.abs(lx)*3.2*SENS*dt;pitch=Math.max(-1.5,Math.min(1.5,pitch-ly*Math.abs(ly)*2.4*SENS*dt));
  pad.jump=B(0);pad.down=B(1);if(P(10))pad.run=!pad.run;if(Math.hypot(pad.x,pad.z)<.2)pad.run=false;
  if(P(0))tapJump();
  if(!dead){if(P(7)){holding=true;pad.hold=true;act('break')}if(pad.prev[7]&&!B(7)&&pad.hold){holding=false;pad.hold=false}if(P(6))act('place')}
  if(P(4))pick((cur+8)%9);if(P(5))pick((cur+1)%9);if(P(3))toggleInv(true);if(P(8))toggleView();if(P(9))document.getElementById('icSet').click()}
 pad.prev=g.buttons.map(b=>b.pressed)}
setMode('creative');
