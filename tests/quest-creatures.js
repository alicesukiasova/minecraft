// Plays fireflies, the crow with a key and the spider in the cellar (all with monsters OFF), plus the engine fixes. Usage: node tests/mp/two.js tests/quest-creatures.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const sleep=ms=>new Promise(x=>setTimeout(x,ms));
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:['bell','letter','race','frogs','quiz','hens','word','hide','torch','stars','bday','glasses','feed','compass','kitten','griddle','spring','echo'],a:{}});document.getElementById('help').style.display='none';mode='creative';1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,30000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const take=async(k,word)=>{const t=await tap(k);ok(t.includes(word),k+' offers: '+t.slice(0,70));await btn('Помогу');await btn('Иду');return t};
const done=id=>A.ev(`QS.d.includes('${id}')`);
const log=()=>A.ev(`qEl('qLogT').textContent`);
const jrows=async()=>{await A.ev(`qJOpen();1`);const r=await A.ev(`[...qEl('qJList').children].map(r=>r.className.split(' ')[1]+'|'+r.textContent)`);await A.ev(`qEl('qJX').click();1`);return r};
await A.ev(`WS.mon=false;1`);
await tp(vv[0]+10,vv[1]);
ok(await A.until(`!!qMob('arsen')&&!!qMob('curly')&&!!qMob('straight')&&!!qMob('bald')`,90000),'villagers are here');

// ---- engine: crow is offered although night (monsters off) is blocked; the journal says so
ok(await A.ev(`qNext('bald')===QD.crow`),'monsters off: Arshak (bald) offers the crow quest (night is skipped)');
let rows=await jrows();
ok(rows.some(r=>r.startsWith('open|')&&r.includes('Ключ и ворона'))&&rows.some(r=>r.startsWith('lock|')&&r.includes('Ночной дозор')),'journal: crow is open, night is locked');
// ---- 34: crow
await take('bald','Ворона');
const P=await A.ev(`QS.a.crow.P`);
ok(P.length===5&&P[4][2]>0,'5 perches: '+JSON.stringify(P));
ok(await A.until(`!!QOB.crow`,20000),'crow model is in the world');
ok(await A.ev(`(()=>{const g=qGoal('crow');return !g.r&&Math.abs(g.x-QOB.crow.cx)<.01&&g.t.includes('Ворона')})()`),'helper shows the crow itself (no search area)');
// cosmetic fix: night becomes available while the crow quest is active
await A.ev(`WS.mon=true;1`);
rows=await jrows();
ok(rows.some(r=>r.startsWith('lock|')&&r.includes('Ночной дозор')&&r.includes('Сначала закончи: «Ключ и ворона»')&&!r.includes('Сначала: «Ночной')),'journal: night unblocked, crow active: «Сначала закончи: «Ключ и ворона»»');
// night quest still counts natural monsters but not quest creatures
await A.ev(`QS.a.night={st:0,k:0};const[vx,vz]=QS.v;qKill({i:7,x:vx,z:vz,y:0});qKill({i:8,vk:'bigspider',x:vx,z:vz,y:0});qKill({i:1,vk:'hen0',x:vx,z:vz,y:0});1`);
ok(await A.ev(`QS.a.night.k===1`),'night counts a zombie, not a quest spider or a hen');
await A.ev(`delete QS.a.night;WS.mon=false;qTrFix();1`);
for(let k=1;k<=4;k++){
 const cur=await A.ev(`(()=>{const o=QOB.crow;return[o.cx,o.cz,o.cy]})()`);
 await tp(Math.floor(cur[0])+1,Math.floor(cur[1]),cur[2]);
 if(k===1){ok(await A.until(`!!QOB.crow.fl`,15000),'crow starts a flight when you come close');await sleep(400);
  const s=await A.ev(`(()=>{const o=QOB.crow,f=o.fl;return f?[Math.hypot(o.cx-f.x0,o.cz-f.z0),Math.hypot(o.cx-f.x1,o.cz-f.z1),f.T]:null})()`);
  ok(s&&s[0]>.05&&s[1]>.3,'smooth flight: in the air between perches '+JSON.stringify(s))}
 ok(await A.until(`QS.a.crow&&QS.a.crow.pi===${k}&&(${k}===4||!QOB.crow.fl)`,40000),'flight '+k+' of 4, caught up '+await A.ev(`QS.a.crow.c`)+' times');
}
ok(await A.until(`QS.a.crow.st===1`,40000),'4th landing: the tired crow drops the key');
const kp=await A.ev(`QS.a.crow.k`);ok(Math.abs(kp[0]-P[4][0])<1&&/уронила/.test(await log()),'key at the last perch: '+JSON.stringify(kp)+' · '+await log());
ok(await A.until(`!!QOB.crowkey`,10000),'key lies on the ground');
ok(await A.until(`!QOB.crow`,30000),'the crow flew away');
await tp(kp[0],kp[1],kp[2]);ok(await A.until(`QS.a.crow.st===2`,20000),'picked up the key');
ok(/Аршак/.test(await log()),'journal: '+await log());
let t=await tap('bald');ok(await done('crow'),'crow done: '+t.slice(-45));await btn('Спасибо');

// ---- 19: fireflies
await A.ev(`tod=PER*.3;1`);
await tp(vv[0]+10,vv[1]);
await take('curly','светлячк');
ok(/ночью/.test(await log())&&await A.ev(`qGoal('firefly').r>0`),'day: the journal says they come at night: '+await log());
await sleep(1500);ok(await A.ev(`!Object.keys(QOB).some(k=>k.startsWith('firefly'))`),'no fireflies by day');
const m=await A.ev(`QS.a.firefly.m`);
await A.ev(`tod=PER*.6;1`);await tp(m[0]+20,m[1]);// stand off the meadow, so a wandering firefly does not fly into you while they come out
ok(await A.until(`Object.keys(QOB).filter(k=>/^firefly\\d/.test(k)).length>=5`,60000),'night: 5+ fireflies over the meadow');
ok(await A.ev(`(()=>{const o=QOB.firefly0||QOB.firefly1||QOB.firefly2;return o.g.userData.sp.material.blending===THREE.AdditiveBlending&&o.ff&&Math.hypot(o.ff.x-QS.a.firefly.m[0],o.ff.z-QS.a.firefly.m[1])<14})()`),'they glow (additive) and stay near the meadow');
ok(await A.until(`/0 из 5/.test(qEl('qLogT').textContent)`,10000),'night log: '+await log());
// they wander and dodge
const w0=await A.ev(`(()=>{const o=QOB.firefly0||QOB.firefly1||QOB.firefly2,k=Object.keys(QOB).find(k=>QOB[k]===o);window.__fk=k;const f=o.ff;p.x=f.x+2.6;p.z=f.z;p.y=f.y-.9;p.vy=0;return[f.x,f.z]})()`);
await sleep(1200);
const w1=await A.ev(`(()=>{const f=QOB[__fk].ff;return[f.x,f.z,Math.hypot(f.x-p.x,f.z-p.z)]})()`);
ok(Math.hypot(w1[0]-w0[0],w1[1]-w0[1])>.5&&w1[2]>2.6,'a firefly moves away when you come close ('+Math.round(w1[2]*10)/10+' blocks)');
// catch 5 by touching them
// two fireflies can sit close together, so one touch may catch two and the count runs ahead: wait for "a firefly, or the count already there"
for(let i=1;i<=5;i++){
 ok(await A.until(`QS.a.firefly.n>=${i}||Object.keys(QOB).some(k=>/^firefly\\d/.test(k))`,90000),'a firefly is there (or already caught)');
 await A.ev(`(()=>{const k=Object.keys(QOB).find(k=>/^firefly\\d/.test(k)),f=k&&QOB[k].ff;if(f){p.x=f.x;p.z=f.z;p.y=f.y-.9;p.vy=0}return 1})()`);
 ok(await A.until(`QS.a.firefly.n>=${i}`,10000),'caught '+i+' of 5');
}
ok(await A.ev(`QS.a.firefly.st===1&&!Object.keys(QOB).some(k=>k.startsWith('firefly'))`),'jar is full, the fireflies are gone: '+await log());
await tp(vv[0]+10,vv[1]);t=await tap('curly');ok(await done('firefly'),'firefly done: '+t.slice(-45));await btn('Спасибо');

// ---- 29: spider (monsters still off)
await A.ev(`tod=PER*.3;1`);
await tp(vv[0]-5,vv[1]-6);
ok(await A.until(`!!qMob('arshak')`,90000),'Vano (arshak) is here');
ok(await A.ev(`qNext('arshak').id==='spider'`),'spider is Vano (arshak)\'s next quest');
await take('arshak','паук');
const c=await A.ev(`(()=>{const[x0,z0,h]=qCel();let air=1,wall=1,roof=1;for(let x=x0;x<=x0+5;x++)for(let z=z0;z<=z0+4;z++)for(let y=h-3;y<=h-1;y++)if(get(x,y,z)&&!(x===x0&&z<=z0+2&&y===h-1-(z-z0)))air=0;
 for(let y=h-3;y<=h-1;y++)for(let z=z0;z<=z0+4;z++)if(!get(x0-1,y,z)||!get(x0+6,y,z))wall=0;for(let x=x0+1;x<=x0+5;x++)for(let z=z0;z<=z0+4;z++)if(!get(x,h,z))roof=0;
 return{air,wall,roof,st:[0,1,2].map(i=>!!get(x0,h-1-i,z0+i)&&!get(x0,h-i,z0+i)&&!get(x0,h+1-i,z0+i)),b:QS.a.spider.b,x0,z0,h}})()`);
ok(c.air&&c.wall&&c.roof&&c.st.every(Boolean)&&c.b===1,'cellar built: room 6x5x3 empty, solid walls and roof, 3 steps '+JSON.stringify(c));
ok(await A.until(`!!qMob('bigspider')`,60000),'the big spider appears (monsters off)');
const sp=await A.ev(`(()=>{const m=qMob('bigspider');return{sc:m.sc,hp:m.hp,r:m.r,in:m.x>QS.v[0]-23&&m.x<QS.v[0]-17&&m.z>QS.v[1]-8&&m.z<QS.v[1]-3&&m.y<qCel()[2]-2,nat:!!m.nat,mon:WS.mon}})()`);
ok(sp.sc===1.7&&sp.hp>=30&&sp.in&&!sp.nat&&!sp.mon,'big spider inside the cellar, hp '+sp.hp+', scale '+sp.sc);
ok(await A.ev(`qGoal('spider').t.includes('Подвал')&&!qGoal('spider').r`),'helper leads to the cellar');
// it cannot walk out
await A.ev(`(()=>{const m=qMob('bigspider');m.x=QS.v[0]-30;m.z=QS.v[1]+5;m.y=qCel()[2]+3;return 1})()`);await sleep(800);
ok(await A.ev(`(()=>{const m=qMob('bigspider'),[x0,z0,h]=qCel();return m.x>=x0&&m.x<=x0+6&&m.z>=z0&&m.z<=z0+5&&m.y<h-1.5})()`),'pushed outside: it is put back into the cellar');
await sleep(2500);
ok(!!await A.ev(`!!qMob('bigspider')`),'it is not removed after some time (monsters off)');
// fight it with real taps
await A.ev(`(()=>{const m=qMob('bigspider');p.x=m.x+1.8;p.z=m.z;p.y=m.y+.1;p.vy=0;return 1})()`);
let hits=0;for(;hits<80&&await A.ev(`!!qMob('bigspider')`);hits++){await A.ev(`(()=>{const m=qMob('bigspider');if(m){p.x=m.x+1.8;p.z=m.z;p.y=m.y+.1;p.vy=0}return 1})()`);await look('bigspider');await A.ev(`act('break');1`);await sleep(120)}
ok(!await A.ev(`!!qMob('bigspider')`)&&hits>5,'the spider is beaten after '+hits+' hits');
ok(await A.ev(`QS.a.spider.st===1`)&&/Вано/.test(await log()),'kill hook worked with monsters off: '+await log());
await sleep(1500);ok(!await A.ev(`!!qMob('bigspider')`),'it does not come back');
await tp(vv[0]-5,vv[1]-6);t=await tap('arshak');ok(await done('spider'),'spider done: '+t.slice(-45));await btn('Спасибо');
// ---- save keeps it
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`['crow','firefly','spider'].every(i=>QS.d.includes(i))&&!QS.a.crow&&!QS.a.firefly&&!QS.a.spider`),'saved: all three finished quests are kept');
console.log('DONE pass='+pass+' fail='+fail);
