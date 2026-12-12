// Plays the first quest "Пропавшая коза" from start to end. Usage: node tests/mp/two.js tests/quest-goat.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const A=await dev('A');await A.go('');
// a new Manglisi world, then stand in its dacha village by Arsen's yard
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const gx=Math.floor(p.x/VC),gz=Math.floor(p.z/VC);for(let r=0;r<4;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const v=vill(gx+a,gz+b);if(v&&v.kind==='dacha')return [v.x,v.z]}return null})()`);
ok(vv,'found a Manglisi village '+JSON.stringify(vv));
const tp=(x,z)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=qGround(Math.floor(p.x),Math.floor(p.z))+1.2;p.vy=0;1`);
// look at a mob: turn the camera to its middle
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+2;p.z=m.z;p.y=m.y+.2;p.vy=0;m.home=m.home&&[m.x,m.z];return 1})()`);
await tp(vv[0]+17,vv[1]-1);
ok(await A.until(`!!qMob('arsen')`),'Arsen lives in his yard');
ok(await A.ev(`!!(qMob('arsen').qm&&qMob('arsen').qm.visible&&qMob('arsen').qch==='!')`)===true,'a yellow ! over Arsen');
await walkTo('arsen');await look('arsen');await A.ev(`act('break');1`);
ok(await A.ev(`!!(qEl('qDlg').style.display==='flex'&&qEl('qText').textContent.includes('Белла'))`)===true,'tap Arsen: he asks about Bella');
ok(await A.ev(`!!((qMob('arsen').hp??18)===18)`)===true,'Arsen was not hurt by the tap');
await A.ev(`qEl('qBtns').firstChild.click();1`);
ok(await A.ev(`!!(QS&&QS.s===1&&qPr&&qPr.children.length>10)`)===true,'quest taken, hoof prints: '+await A.ev(`qPr&&qPr.children.length`));
ok(await A.ev(`!!(getComputedStyle(qEl('qLog')).display==='block'&&qEl('qLogT').textContent.includes('следам'))`)===true,'journal: '+await A.ev(`qEl('qLogT').textContent`));
await A.ev(`qEl('qBtns').firstChild.click();1`);
ok(await A.ev(`!!(qEl('qDlg').style.display==='none')`)===true,'dialog closed');
// go to Bella
const g=await A.ev(`QS.g`);await tp(g[0]+3,g[1]);
ok(await A.until(`!!qMob('bella')`),'Bella is out in the hills at '+JSON.stringify(g));
await walkTo('bella');await look('bella');await A.ev(`act('place');1`);
ok(await A.ev(`!!(qEl('qWho').textContent.includes('Белла'))`)===true,'tap Bella: '+await A.ev(`qEl('qText').textContent`));
await A.ev(`qEl('qBtns').firstChild.click();1`);
ok(await A.ev(`!!(QS.s===2&&qMob('bella').fol&&!qPr)`)===true,'Bella follows, prints gone');
// walk home: Bella keeps up (left far behind she catches up), Arsen thanks you
await A.ev(`(()=>{const m=qMob('arsen');p.x=m.x+3;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
ok(await A.until(`qEl('qDlg').style.display==='flex'&&qEl('qText').textContent.includes('Нашлась')`,15000),'Arsen sees Bella and thanks you');
await A.ev(`qEl('qBtns').firstChild.click();1`);
ok(await A.ev(`!!(QS.s===4&&HB.includes(eggId(GOAT)))`)===true,'quest done, got a goat egg');
ok(await A.ev(`!!(getComputedStyle(qEl('qLog')).display==='none')`)===true,'journal hidden');
await A.ev(`qEl('qBtns').firstChild.click();saveGame();1`);
await A.ev(`applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`!!(QS&&QS.s===4)`)===true,'quest state is saved with the world');
console.log('DONE pass='+pass+' fail='+fail);
