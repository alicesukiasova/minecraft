// Plays the 5 village quests (step 1 of docs/quests-plan.md) and the journal/helper. Usage: node tests/mp/two.js tests/quest-village.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);
ok(vv,'found a Manglisi village '+JSON.stringify(vv));
// the journal before the goat: only the goat is open, the helper leads to the village
await A.ev(`qJOpen();1`);
ok(await A.ev(`qEl('qJList').children.length===QQ.length+1&&qEl('qJList').querySelectorAll('.lock').length===QQ.length`),'journal: all quests, locked before the goat');
await A.ev(`qEl('qJList').querySelector('.open').click();1`);
ok(await A.ev(`qTr==='goat'&&qEl('qJ').style.display==='none'`),'tap the goat quest: helper on');
await A.ev(`qGuide();1`);
ok(await A.ev(`qArrow.style.display==='flex'&&/Манглиси|Арсен/.test(qArrow.lastChild.textContent)`),'arrow: '+await A.ev(`qArrow.lastChild.textContent`));
// face the goal: the arrow points straight up
await A.ev(`(()=>{const g=qGoal('goat');yaw=Math.atan2(-(g.x-p.x),-(g.z-p.z));qGuide();return 1})()`);
ok(await A.ev(`Math.abs(parseFloat(qArrow.firstChild.style.transform.slice(7)))<0.05`),'arrow points ahead when you look at the goal: '+await A.ev(`qArrow.firstChild.style.transform`));
// skip the goat: done
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:[],a:{}});1`);
const tp=(x,z)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=qGround(Math.floor(p.x),Math.floor(p.z))+1.2;p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
// other villagers step aside, so the tap hits the right one
const tap=async k=>{await A.until(`!!qMob('${k}')`);await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b.click();return b.textContent})()`);
await tp(vv[0]+10,vv[1]);// not right in the middle: villagers never appear next to you
ok(await A.until(`!!qMob('arsen')&&!!qMob('curly')&&!!qMob('straight')`,60000),'Arsen, Alice and Nastya are in the village');
ok(await A.until(`qMob('arsen').qch==='!'&&qMob('curly').qch==='!'&&qMob('straight').qch==='!'`),'yellow ! over all three');
// ---- bell
let t=await tap('arsen');ok(/колокольчик/.test(t),'Arsen asks about the bell: '+t.slice(0,60));
await btn('Помогу');ok(await A.ev(`!!(QS.a.bell&&qTr==='bell')`),'bell quest taken, helper on it');await btn('Иду');
const b=await A.ev(`QS.a.bell.b`);await tp(b[0]+6,b[1]);
ok(await A.until(`/Горячо|Тепло/.test(qEl('qLogT').textContent)`),'journal: '+await A.ev(`qEl('qLogT').textContent`));
await tp(b[0],b[1]);ok(await A.until(`QS.a.bell&&QS.a.bell.st===1`),'found the bell');
t=await tap('arsen');ok(/колокольчик/.test(t)&&await A.ev(`QS.d.includes('bell')`),'bell done: '+t.slice(0,70));await btn('Спасибо');
// ---- quiz (one wrong answer first)
t=await tap('curly');ok(/загад/.test(t),'Alice offers riddles');await btn('Помогу');
const answer=()=>A.ev(`(()=>{const q=QZ.find(q=>qEl('qText').textContent.includes(q[0]));if(!q)return 'no';const b=[...qEl('qBtns').children].find(b=>b.textContent===q[1][0]);b.click();return 1})()`);
await A.ev(`(()=>{const q=QZ.find(q=>qEl('qText').textContent.includes(q[0]));[...qEl('qBtns').children].find(b=>b.textContent!==q[1][0]).click();return 1})()`);
ok(/сначала/.test(await A.ev(`qEl('qText').textContent`)),'a wrong answer: start again');await btn('Ещё раз');
for(let i=0;i<5;i++)await answer();
ok(await A.ev(`QS.d.includes('quiz')`),'quiz done: '+await A.ev(`qEl('qText').textContent`));await btn('Спасибо');
// ---- hide and seek
t=await tap('straight');ok(/прятки/.test(t),'Nastya: hide and seek');await btn('Помогу');await btn('Иду');
for(const r of[1,2]){const h=await A.ev(`QS.a.hide.h`);await A.until(`(()=>{const m=qMob('straight');return m&&Math.hypot(m.x-${h[0]}-.5,m.z-${h[1]}-.5)<3})()`);
 ok(await A.ev(`qEl('qLogT').textContent.includes('⏱')`),'round '+r+': '+await A.ev(`qEl('qLogT').textContent`));
 await walkTo('straight');ok(await A.until(`qEl('qDlg').style.display==='flex'`),'found Nastya in round '+r);await btn(r===1?'Давай':'Спасибо')}
ok(await A.ev(`QS.d.includes('hide')`),'hide and seek done');
// ---- letter: Arsen -> Alice -> Nastya (riddle) -> Arsen
t=await tap('arsen');ok(/письмо/.test(t),'Arsen: a letter');await btn('Помогу');await btn('Иду');
t=await tap('curly');ok(/приглашение/.test(t),'Alice reads the letter: '+t.slice(0,50));await btn('Несу');t=await tap('straight');ok(/потрогать/.test(t),'Nastya asks a riddle');await btn('Тень');await btn('Несу');
await tap('arsen');ok(await A.ev(`QS.d.includes('letter')&&HB.includes(60)`),'letter done, got emeralds');await btn('Спасибо');
// ---- torches on the street
t=await tap('straight');ok(/факел/.test(t),'Nastya: torches');await btn('Помогу');await btn('Иду');
await A.ev(`(()=>{const[vx,vz]=QS.v;for(let i=0;i<6;i++){const x=vx-20+i*7,y=qGround(x,vz+1);put(x,y+1,vz+1,XB.torch)}return 1})()`);
ok(await A.until(`QS.a.torch&&QS.a.torch.n>=6`),'6 torches counted');
await tap('straight');ok(await A.ev(`QS.d.includes('torch')&&HB.includes(eggId(10))`),'torches done, got a golem egg');await btn('Спасибо');
// journal at the end, save and load
await A.ev(`qJOpen();1`);ok(await A.ev(`qEl('qJList').querySelectorAll('.done').length===6`),'journal: 6 done');await A.ev(`qJX.click();1`);
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`QS.d.length===5&&QS.s===4`),'saved and loaded: '+await A.ev(`JSON.stringify(QS.d)`));
console.log('DONE pass='+pass+' fail='+fail);
