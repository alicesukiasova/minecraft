// Plays Bella on the roof, the kitten in the tree and speed mail. Usage: node tests/mp/two.js tests/quest-roof.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:['bell','letter','race','frogs','quiz','hens','word','hide','torch','stars','bday'],a:{}});document.getElementById('help').style.display='none';1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,30000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const take=async(k,word)=>{const t=await tap(k);ok(t.includes(word),k+' offers: '+t.slice(0,70));await btn('Помогу');await btn('Иду');return t};
const done=id=>A.ev(`QS.d.includes('${id}')`);
const log=()=>A.ev(`qEl('qLogT').textContent`);
await tp(vv[0]+10,vv[1]);
ok(await A.until(`!!qMob('arsen')&&!!qMob('curly')&&!!qMob('straight')&&!!qMob('bald')&&!!qMob('bella')`,90000),'villagers and Bella are here');
// ---- 14: Bella on the roof
await take('arsen','крыш');
const r=await A.ev(`QS.a.roof.r`);
ok(await A.ev(`(()=>{const[x,z,y]=QS.a.roof.r;return !!get(x,y-1,z)&&!get(x,y,z)&&y-qGround(x,z+9)>=4})()`),'roof spot '+JSON.stringify(r)+' is solid below, free above, 4+ blocks above the yard (needs stairs)');
ok(await A.until(`(()=>{const b=qMob('bella'),r=QS.a.roof.r;return b&&Math.hypot(b.x-r[0]-.5,b.z-r[1]-.5)<2&&b.y>=r[2]-.5})()`,60000),'Bella is on the roof');
await tp(r[0]+9,r[1]);await new Promise(x=>setTimeout(x,7000));
ok(await A.ev(`(()=>{const b=qMob('bella'),r=QS.a.roof.r;return b&&Math.hypot(b.x-r[0]-.5,b.z-r[1]-.5)<3&&b.y>=r[2]-1})()`),'Bella stays on the roof');
ok(/Белле/.test(await log())&&await A.ev(`qGoal('roof').t.includes('крыш')`),'journal + helper: '+await log());
await A.ev(`(()=>{const m=qMob('bella');QD.roof.talk(QS.a.roof,'bella',m);return 1})()`);
ok(/застряла/.test(await A.ev(`qEl('qText').textContent`)),'from the ground: Bella asks to build stairs');await btn('Построю');
ok(await A.ev(`QS.a.roof.st===0`),'still on the roof after that');
let t=await tap('bella');ok(/Наконец-то/.test(t),'on the roof: Bella agrees: '+t.slice(0,50));await btn('Пойдём');
ok(await A.ev(`QS.a.roof.st===1&&qMob('bella').fol===true`),'Bella follows you');
const pen=await A.ev(`qPen(QS.v)`);await tp(pen[0]-3,pen[1]);await A.ev(`(()=>{const b=qMob('bella');b.x=p.x+1.5;b.z=p.z;b.y=p.y;b.vy=0;return 1})()`);
ok(await A.until(`QS.a.roof.st===2`,30000),'Bella is back at her pen');
t=await tap('arsen');ok(await done('roof'),'roof done: '+t.slice(-50));await btn('Спасибо');
ok(await A.ev(`(()=>{const b=qMob('bella');return b.fol===false&&!!b.home&&b.hr===3})()`),'Bella not following any more, home = her pen');
// ---- 22: the kitten
await tp(vv[0]+10,vv[1]);
await take('curly','Мурка');
const k=await A.ev(`[QS.a.kitten.k,QS.a.kitten.tr,QS.a.kitten.b]`),[kx,kz,ky]=k[0],g=k[1][2];
ok(ky-g>=8&&ky-g<=12&&k[2]===1,'kitten sits '+(ky-g)+' blocks above the ground');
ok(await A.ev(`(()=>{const[x,z,y]=QS.a.kitten.k;let t=0;for(let i=1;i<=9;i++)if(get(x,y-10+i,z)===7)t++;return t===9&&get(x+1,y-1,z)===6})()`),'a tree was grown: trunk and crown');
ok(await A.ev(`(()=>{const g=qGoal('kitten');return !g.r&&g.x===QS.a.kitten.k[0]+.5})()`),'helper leads to the tree');
await A.ev(`window.__sn=0;if(!window.__so){window.__so=snd;snd=(f,d)=>{__sn++;__so(f,d)}}1`);
await tp(kx+9,kz);ok(await A.until(`__sn>=2`,20000),'near the tree the kitten meows');
ok(await A.ev(`QS.a.kitten.st===0&&!!QOB.kitten`),'kitten model is in the world, not picked up yet');
await tp(kx+1,kz,ky+.1);ok(await A.until(`QS.a.kitten.st===1`,20000),'on the crown: the kitten jumps on your shoulder');
ok(/Алис/.test(await log()),'journal: '+await log());
// mail is active and its letter to Alice is delivered: Alice must still accept the kitten
await A.ev(`QS.a.mail={st:0,r:['curly','arsen','bald'],g:[1,0,0],t:100};1`);
await tp(vv[0]+10,vv[1]);t=await tap('curly');ok(await done('kitten')&&await A.ev(`!!QS.a.mail`),'kitten turn-in works while mail is active (letter to Alice already delivered)');await btn('Спасибо');await A.ev(`delete QS.a.mail;1`);
// ---- 16: speed mail
await tp(vv[0]+10,vv[1]);
await take('straight','почтальон');
let m=await A.ev(`QS.a.mail`);
ok(m.r.length===3&&new Set(m.r).size===3&&!m.r.includes('straight'),'3 different addressees: '+m.r.join(','));
ok(m.t>110&&m.t<=120&&/⏱/.test(await log())&&await A.ev(`qGoal('mail').t.includes('⏱')`),'timer in journal and helper: '+await log());
// time runs out
await A.ev(`QS.a.mail.t=.4;1`);ok(await A.until(`!QS.a.mail`,20000),'time out: the quest is cancelled');
ok(!await done('mail')&&await A.ev(`qNext('straight').id==='mail'`),'not done, can be taken again');
await take('straight','почтальон');
m=await A.ev(`QS.a.mail`);ok(m.t>110&&m.g.every(x=>!x),'taken again: fresh timer '+Math.round(m.t)+' s and no letters delivered');
await tp(vv[0]+10,vv[1]);
for(const vk of m.r){t=await tap(vk);ok(/Письмо от Насти/.test(t),'letter to '+vk+': '+t.slice(0,40));await btn('Бегу')}
ok(await A.ev(`QS.a.mail.st===1&&QS.a.mail.g.every(Boolean)`),'all 3 delivered: '+await log());
const t0=await A.ev(`QS.a.mail.t`);await new Promise(x=>setTimeout(x,2500));ok(await A.ev(`Math.abs(QS.a.mail.t-${t0})<.01`),'timer stops after the last letter');
t=await tap('straight');ok(await done('mail'),'mail done: '+t.slice(-45));await btn('Спасибо');
// ---- save keeps it
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`['roof','kitten','mail'].every(i=>QS.d.includes(i))&&!QS.a.roof&&!QS.a.mail`),'saved: all three finished quests are kept');
console.log('DONE pass='+pass+' fail='+fail);
