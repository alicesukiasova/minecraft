// Plays uncle Vano's (arshak) quests (riddles, spring, echo) and the "blocked quest" engine fix. Usage: node tests/mp/two.js tests/quest-arshak.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:['glasses','feed','compass','crow','cave'],a:{}});document.getElementById('help').style.display='none';1`);
// ---- engine: a blocked quest is not skipped when it is the only one left (Arshak's (bald) "night" with monsters off)
ok(await A.ev(`WS.mon=false;qNext('bald')===QD.night&&!!QD.night.cant()&&qStat(QD.night)[0]==='lock'&&qStat(QD.night)[1]===QD.night.cant()&&!qOffer('bald')`),'only blocked quest left (monsters off): still talkable (shows reason), journal says lock with the reason, no ! mark');
ok(await A.ev(`WS.mon=true;qNext('bald')===QD.night&&qStat(QD.night)[0]==='open'`),'monsters on: night is offered');
await A.ev(`WS.mon=false;1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,30000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const done=id=>A.ev(`QS.d.includes('${id}')`);
// ---- Vano (arshak) lives in Manglisi, near his big house
await tp(vv[0]-5,vv[1]-3);
ok(await A.until(`!!qMob('arshak')`,90000),'Arshak spawns');
const ar=await A.ev(`(()=>{const m=qMob('arshak'),h=qAHome(QS.v);return[Math.hypot(m.x-h[0],m.z-h[1]),m.hh]})()`);ok(ar[0]<12,'Arshak is near his house ('+Math.round(ar[0])+' blocks), height '+ar[1]);
// ---- journal: his first quest is open (!) after the goat
await A.ev(`qJOpen();1`);
ok(await A.ev(`[...qEl('qJList').children].some(r=>r.className.includes('open')&&r.textContent.includes('Загадки дяди Вано'))`),'journal: «Загадки дяди Вано» is open');
ok(await A.ev(`QQ.filter(q=>q.who==='arshak').length>=3&&qNext('arshak').id==='griddle'`),'Arshak has quests, first is griddle');
await A.ev(`qEl('qJX').click();1`);
// ---- riddles: one mistake starts again, then 7 right answers
let t=await tap('arshak');ok(/загадк/.test(t),'Vano (arshak) offers riddles: '+t.slice(0,60));await btn('Помогу');
const pool=await A.ev(`QZ2`);ok(pool.length>=14,'riddle pool has '+pool.length+' riddles');
const right=async()=>{const q=await A.ev(`qEl('qText').textContent`),r=pool.find(p=>q.endsWith(p[0]));if(!r)return false;
 return A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent===${JSON.stringify(r[1][0])});b&&b.click();return !!b})()`)};
const wrong=async()=>{const q=await A.ev(`qEl('qText').textContent`),r=pool.find(p=>q.endsWith(p[0]));
 return A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent===${JSON.stringify(r[1][1])});b&&b.click();return !!b})()`)};
ok(await right(),'riddle 1 answered');ok(await wrong(),'riddle 2: wrong answer');
ok(/ошибк/.test(await A.ev(`qEl('qText').textContent`)),'one mistake: start again');await btn('Ещё раз');
ok(/Загадка 1 из 7/.test(await A.ev(`qEl('qText').textContent`)),'new set starts from riddle 1 of 7');
let n=0;for(let i=0;i<7;i++){if(await right())n++}
ok(n===7&&await done('griddle'),'7 right answers: griddle done ('+n+')');ok(/Подарок/.test(await A.ev(`qEl('qText').textContent`)),'reward: '+(await A.ev(`qEl('qText').textContent`)).slice(-40));await btn('Спасибо');
// ---- spring
t=await tap('arshak');ok(/родник/i.test(t),'Vano (arshak) offers the spring');await btn('Помогу');
const txt=await A.ev(`qEl('qText').textContent`);ok(/на (север|юг|восток|запад)/.test(txt)&&/родник бьёт из камня/.test(txt),'directions in words: '+txt.slice(0,70));await btn('Иду');
const sp=await A.ev(`QS.a.spring`);const dv=Math.hypot(sp.s[0]-vv[0],sp.s[1]-vv[1]);
ok(dv>=29&&dv<=61,'spring is '+Math.round(dv)+' blocks from the village');
ok(await A.ev(`(()=>{const[x,z,g]=QS.a.spring.s;return get(x,g,z)===9&&get(x+1,g+1,z)===3&&get(x-1,g,z-1)===3&&qGround(x+3,z+3)<=g+3})()`),'water block in a stone ring at '+JSON.stringify(sp.s));
ok(await A.ev(`(()=>{const g=qGoal('spring');return g.r===20&&Math.hypot(g.x-QS.a.spring.s[0],g.z-QS.a.spring.s[1])<=13})()`),'helper gives a search area (r=20) around the spring');
await tp(sp.s[0]+8,sp.s[1]+8);await new Promise(r=>setTimeout(r,1500));ok(await A.ev(`!QS.a.spring.st`),'far from the spring: no jug');
await tp(sp.s[0],sp.s[1],sp.s[2]+3);ok(await A.until(`QS.a.spring.st===1`,20000),'at the spring: jug of spring water');
ok(/Вано/.test(await A.ev(`qEl('qLogT').textContent`)),'journal: '+await A.ev(`qEl('qLogT').textContent`));
await tp(vv[0]-5,vv[1]-3);await tap('arshak');ok(await done('spring'),'spring done');await btn('Спасибо');
// ---- echo
t=await tap('arshak');ok(/горк/.test(t),'Vano (arshak) offers the echo');await btn('Согласна');await btn('Иду');
const pk=await A.ev(`QS.a.echo.e`);const hi=await A.ev(`(()=>{const[vx,vz]=QS.v,e=QS.a.echo.e;let m=0;for(let x=vx-80;x<=vx+80;x+=10)for(let z=vz-80;z<=vz+80;z+=10)if((Math.abs(z-vz)>=22||Math.abs(x-vx)>=36)&&Math.hypot(x-vx,z-vz)<=80){const y=qGround(x,z);if(y>m)m=y}return[e[2],m,Math.hypot(e[0]-vx,e[1]-vz)]})()`);
ok(hi[0]>=hi[1]&&hi[2]<=80,'echo peak y='+hi[0]+' is the highest ('+hi[1]+' on a coarse grid), '+Math.round(hi[2])+' blocks away');
ok(await A.ev(`(()=>{const g=qGoal('echo');return !g.r&&g.x===QS.a.echo.e[0]+.5})()`),'goal = the peak itself (a place, no search area)');
await tp(pk[0]+9,pk[1],pk[2]+1.2);await new Promise(r=>setTimeout(r,1500));ok(await A.ev(`!QS.a.echo.st`),'not on the peak: no echo');
await A.ev(`window.__sn=0;const o=snd;snd=(f,d)=>{__sn++;o(f,d)};1`);
await tp(pk[0],pk[1],pk[2]+1.2);ok(await A.until(`QS.a.echo.st===1`,20000),'on the peak: echo');
ok(await A.until(`__sn>=8`,30000),'shout and quieter echoes played ('+await A.ev(`__sn`)+' sounds)');
await tp(vv[0]-5,vv[1]-3);await tap('arshak');ok(await done('echo'),'echo done');await btn('Спасибо');
// ---- save and load keep the finished quests
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`['griddle','spring','echo'].every(i=>QS.d.includes(i))&&!QS.a.griddle`),'saved: QS.d keeps all three finished quests');
console.log('DONE pass='+pass+' fail='+fail);
