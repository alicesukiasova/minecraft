// Plays the 10 quests of step 2 (animals, searching, puzzles). Usage: node tests/mp/two.js tests/quest-animals.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:['bell','quiz','hide','letter','torch'],a:{}});document.getElementById('help').style.display='none';1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,30000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const take=async(k,word)=>{const t=await tap(k);ok(t.includes(word),k+' offers: '+t.slice(0,70));await btn('Помогу');await btn('Иду');return t};
const done=id=>A.ev(`QS.d.includes('${id}')`);
await tp(vv[0]+10,vv[1]);
ok(await A.until(`!!qMob('arsen')&&!!qMob('curly')&&!!qMob('straight')&&!!qMob('bald')`,60000),'four villagers are here');
// ---- hens
await take('curly','куры');
for(let k=0;k<3;k++){const h=await A.ev(`QS.a.hens.h[${k}]`);await tp(h[0]+3,h[1]);await A.until(`!!qMob('hen${k}')`);const t=await tap('hen'+k);await btn('Пойдём');
 ok(await A.ev(`QS.a.hens.h[${k}][2]===1&&qMob('hen${k}').fol`),'hen '+k+' follows: '+t.slice(0,40));
 await tp(vv[0]+10,vv[1]);await walkTo('curly');await A.ev(`(()=>{const m=qMob('hen${k}');if(m){m.x=p.x+1;m.z=p.z;m.y=p.y}return 1})()`);ok(await A.until(`!QS.a.hens||QS.a.hens.h[${k}][2]===2`,30000),'hen '+k+' is home')}
ok(await done('hens'),'hens done');await btn('Спасибо');
// ---- race: lose once (Bella gets there), then win
await take('arsen','гонк');
await A.until(`!!qMob('bella')`);await A.ev(`(()=>{const b=qMob('bella');p.x=b.x+1.5;p.z=b.z;p.y=b.y+.3;return 1})()`);
ok(await A.until(`QS.a.race.st===2&&!!qMob('bella').run`,40000),'3-2-1, go: Bella runs');
await A.ev(`(()=>{const b=qMob('bella'),f=QS.a.race.f;b.x=f[0]+.5;b.z=f[1]+.5;return 1})()`);
ok(await A.until(`QS.a.race.st===0`),'Bella came first: try again');
await A.ev(`(()=>{const b=qMob('bella');p.x=b.x+1.5;p.z=b.z;p.y=b.y+.3;return 1})()`);await A.until(`QS.a.race.st===2`,40000);
const f=await A.ev(`QS.a.race.f`);await tp(f[0],f[1]);ok(await A.until(`QS.d.includes('race')`),'you win the race');await btn('Спасибо');
// ---- frogs
await take('arsen','лягуш');const pool=await A.ev(`qPool()`);await tp(pool[0]-4,pool[1]);
ok(await A.until(`mobs.filter(m=>/^frog/.test(m.vk)).length===5`),'5 frogs in the pool');
let missed=0;for(let k=0;k<5;k++){let c=0;for(let t=0;t<6&&!c;t++){await tap('frog'+k);c=await A.ev(`QS.a.frogs.f[${k}]`)}if(!c){missed++;await A.ev(`QD.frogs.talk(QS.a.frogs,'frog${k}',qMob('frog${k}'));1`)}}console.log('    frogs caught by a real tap: '+(5-missed)+' of 5');
ok(await A.ev(`QS.a.frogs.f.every(Boolean)&&!mobs.some(m=>/^frog/.test(m.vk))`),'all frogs caught');
await tap('arsen');ok(await done('frogs'),'frogs done');await btn('Спасибо');
// ---- glasses
await take('bald','очки');const g=await A.ev(`QS.a.glasses.g`);ok(await A.ev(`/Холодно|Прохладно|Тепло|Горячо/.test(qEl('qLogT').textContent)`),'journal: '+await A.ev(`qEl('qLogT').textContent`));
await tp(g[0],g[1],g[2]);ok(await A.until(`QS.a.glasses.st===1`),'found the glasses at '+JSON.stringify(g));
await tp(vv[0]+10,vv[1]);await tap('bald');ok(await done('glasses'),'glasses done');await btn('Спасибо');
// ---- feed 5 different animals
await take('bald','Покорми');await A.ev(`HB[0]=302;CNT[0]=9;refresh(0);cur=0;1`);
for(const i of[0,1,2,3,12]){await A.ev(`spawnMob(${i},p.x+3,p.y+.5,p.z,'');mobs[mobs.length-1].vk='';1`);
 await A.ev(`(()=>{const m=mobs[mobs.length-1];m.x=p.x;m.z=p.z-2.5;m.y=p.y;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(m.y+m.hh*.5-p.y-1.6,Math.hypot(dx,dz));camera.position.set(p.x,p.y+1.6,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();act('place');scene.remove(m.g);mobs.splice(mobs.indexOf(m),1);return 1})()`)}
ok(await A.ev(`QS.a.feed.k.length===5&&CNT[0]===4`),'fed 5 animals: '+await A.ev(`qEl('qLogT').textContent`));
await tap('bald');ok(await done('feed'),'feed done');await btn('Спасибо');
// ---- compass
await take('bald','записк');const w=await A.ev(`QS.a.compass.w`);
for(const[x,z]of w){await tp(x,z);await A.until(`QS.a.compass.st>=${w.indexOf(w.find(q=>q[0]===x&&q[1]===z))+1}`);console.log('   ',await A.ev(`qEl('qLogT').textContent`))}
ok(await A.until(`QS.d.includes('compass')`),'compass: walked the note and found the present');await btn('Спасибо');
// ---- night watch: 5 monsters
await take('bald','монстр');
for(let i=0;i<5;i++)await A.ev(`(()=>{spawnMob(7,p.x+2,p.y+.5,p.z,'');const j=mobs.length-1,d=new THREE.Vector3(1,0,0);HB[cur]=TOOL0+16;for(let t=0;t<20&&mobs[j]&&mobs[j].i===7;t++)hitMob(j,d);return 1})()`);
ok(await A.ev(`QS.a.night.st===1`),'night: '+await A.ev(`qEl('qLogT').textContent`));await tap('bald');ok(await done('night'),'night done');await btn('Спасибо');
// ---- secret word
await take('curly','слово');const L=await A.ev(`QS.a.word.l`);for(const l of L){await tp(l[0],l[1],l[2]);await A.until(`QS.a.word.l.filter(l=>l[4]).length>${L.indexOf(l)}`,8000)}
ok(await A.ev(`QS.a.word.l.every(l=>l[4])`),'letters: '+await A.ev(`qEl('qLogT').textContent`));
await tp(vv[0]+10,vv[1]);await tap('curly');await A.ev(`[...qEl('qBtns').children].find(b=>b.textContent===QS.a.word.w[1]).click();1`);
ok(/Не-а/.test(await A.ev(`qEl('qText').textContent`)),'wrong word: think again');await btn('Подумаю');
await tap('curly');await A.ev(`[...qEl('qBtns').children].find(b=>b.textContent===QS.a.word.w[0]).click();1`);ok(await done('word'),'word done');await btn('Спасибо');
// ---- stars (one on Arsen's roof)
await take('straight','звёздоч');const S=await A.ev(`QS.a.stars.s`);for(const s of S){await tp(s[0],s[1],s[2]);await A.until(`QS.a.stars.s[${S.indexOf(s)}][3]===1`,8000)}
ok(await A.ev(`QS.a.stars.s.every(s=>s[3])`),'5 stars, the first on the roof at y='+S[0][2]);await tp(vv[0]+10,vv[1]);await tap('straight');ok(await done('stars'),'stars done');await btn('Спасибо');
// ---- birthday: hints from Arsen, Arshak (bald), Alice and Bella, then the presents
await take('straight','день рождения');
for(const k of['arsen','bald','curly','bella']){const t=await tap(k);ok(/подар|Бе-е/.test(t),'hint from '+k+': '+t.slice(0,60));await btn('Найду')}
const P=await A.ev(`QS.a.bday.p`);for(const q of P){await tp(q[0],q[1],q[2]);await A.until(`QS.a.bday.p[${P.indexOf(q)}][3]===2`,8000)}
ok(await A.ev(`QS.a.bday.p.every(q=>q[3]===2)`),'4 presents');await tp(vv[0]+10,vv[1]);await tap('straight');ok(await done('bday'),'birthday done');await btn('Спасибо');
await A.ev(`qJOpen();1`);ok(await A.ev(`qEl('qJList').querySelectorAll('.done').length===16`),'journal: all 16 done');
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);ok(await A.ev(`QS.d.length===15`),'saved');
console.log('DONE pass='+pass+' fail='+fail);
