// Plays the finale: the monster king (night battle, waves, leaves when you fall) and the festival (fireworks, the title). Usage: node tests/mp/two.js tests/quest-finale.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`WS.mon=true;qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:QQ.map(q=>q.id).filter(i=>i!=='king'&&i!=='fest'),a:{}});document.getElementById('help').style.display='none';1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,30000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const done=id=>A.ev(`QS.d.includes('${id}')`);
const log=()=>A.ev(`qEl('qLogT').textContent`);
// ---- who may give what
ok(await A.ev(`qNext('bald')===QD.king&&!QD.king.cant()&&qStat(QD.king)[0]==='open'`),'everything else done, monsters on: the King is offered');
ok(await A.ev(`qNext('straight')===QD.fest&&!!QD.fest.cant()&&qStat(QD.fest)[0]==='lock'&&!qOffer('straight')&&qOffer('bald')`),'festival is locked while the King is not beaten: '+await A.ev(`QD.fest.cant()`));
ok(await A.ev(`(()=>{WS.mon=false;const r=!!QD.king.cant()&&QD.fest.cant()==='';WS.mon=true;return r})()`),'monsters off: the King is blocked but the festival is open');
ok(await A.ev(`(()=>{QS.d.splice(QS.d.indexOf('cave'),1);const r=!!QD.king.cant()&&!!QD.fest.cant();QS.d.push('cave');return r})()`),'one quest missing: neither the King nor the festival is given');
// ---- the King
await tp(vv[0]-8,vv[1]-3);ok(await A.until(`!!qMob('bald')&&!!qMob('straight')&&!!qMob('curly')&&!!qMob('arsen')&&!!qMob('arshak')`,90000),'all five villagers are here');
let t=await tap('bald');ok(/Король/.test(t),'bald offers the King: '+t.slice(0,60));await btn('Помогу');await btn('Иду');
const f=await A.ev(`QS.a.king.f`);const df=Math.hypot(f[0]-vv[0],f[1]-vv[1]);ok(df>=20&&df<=45,'marked field '+Math.round(df)+' blocks from the village');
ok(await A.ev(`(()=>{const g=qGoal('king');return g.x===QS.a.king.f[0]+.5})()`),'helper leads to the field');
await A.ev(`tod=PER*.12;1`);await tp(f[0],f[1]);await new Promise(r=>setTimeout(r,4000));
ok(await A.ev(`!qMob('king')&&!!QOB.king0`)&&/ночью/.test(await log()),'by day: no King, flags stand, journal: '+await log());
await A.ev(`tod=PER*.62;1`);
ok(await A.until(`!!qMob('king')`,40000),'at night the King appears');
const k=await A.ev(`(()=>{const m=qMob('king');return[m.sc,m.hp,!!m.kl,m.r,m.hh,Math.hypot(m.x-QS.a.king.f[0],m.z-QS.a.king.f[1])]})()`);
ok(k[0]===2.2&&k[1]===40&&k[2]&&k[4]>3&&k[5]<3,'big King with a health bar: '+JSON.stringify(k));
ok(/Корол/.test(await log())&&/40 из 40/.test(await log()),'journal shows his health: '+await log());
ok(await A.until(`!!qMob('kingm')`,40000),'a wave of helpers comes');
const nm=await A.ev(`mobs.filter(m=>m.vk==='kingm').length`);ok(nm>=2&&nm<=3,'wave of '+nm+' monsters');
// the player falls: the King leaves, the quest stays
await A.ev(`dead=true;1`);
ok(await A.until(`!qMob('king')&&!qMob('kingm')`,15000),'player died: the King and helpers leave');
ok(await A.ev(`!!QS.a.king&&!QS.a.king.st&&QS.a.king.hp===0`),'quest still active, can be tried again');
await A.ev(`dead=false;1`);
ok(await A.until(`!!qMob('king')&&qMob('king').hp===40`,40000),'tried again: the King is back with full health');
// beat him: hit until he dies
await A.ev(`HB[cur]=TOOL0+16;1`);
await A.ev(`(()=>{const m=qMob('king');hitMob(mobs.indexOf(m),{x:1,z:0});return 1})()`);
ok(await A.until(`(()=>{const m=qMob('king');return m&&m.hp<40&&m.klh===m.hp})()`,10000),'a hit takes his health and the bar is redrawn: '+await A.ev(`qMob('king').hp`));
let hits=0;for(let i=0;i<60&&await A.ev(`!!qMob('king')`);i++){await A.ev(`(()=>{const m=qMob('king');if(m)hitMob(mobs.indexOf(m),{x:1,z:0});return 1})()`);hits++}
ok(await A.ev(`!qMob('king')&&QS.a.king.st===1`),'King beaten after '+(hits+1)+' hits');
ok(await A.ev(`!qMob('kingm')`)&&/Аршак/.test(await log()),'helpers gone; journal: '+await log());
await tp(vv[0]-8,vv[1]-3);t=await tap('bald');ok(await done('king')&&/Подарок/.test(t),'turn in to bald: King done ('+t.slice(-40)+')');await btn('Спасибо');
// ---- the festival
await A.ev(`tod=PER*.12;1`);
ok(await A.ev(`qNext('straight')===QD.fest&&QD.fest.cant()===''`),'all done: the festival is open');
await A.ev(`(()=>{const m=qMob('straight');m.x=QS.v[0]+26.5;m.z=QS.v[1]+.5;return 1})()`);// meet her away from the street middle, so the festival does not start at once
t=await tap('straight');ok(/Праздник|салют/.test(t),'straight offers the festival: '+t.slice(0,60));await btn('Помогу');await btn('Иду');
ok(await A.ev(`QS.a.fest&&QS.a.fest.st===0&&!!qGoal('fest')`)&&/улиц/.test(await log()),'invited, helper leads to the street: '+await log());
await A.ev(`window.__sn=0;if(!window.__so){window.__so=snd;snd=(f,d)=>{__sn++;__so(f,d)}}window.__says=[];if(!window.__sy){window.__sy=say;say=s=>{__says.push(s);__sy(s)}}1`);
await tp(vv[0],vv[1]-4);
ok(await A.until(`QS.a.fest&&QS.a.fest.st===1`,20000),'in the middle of the street: the festival begins');
await new Promise(r=>setTimeout(r,3000));
const g=await A.ev(`(()=>{const[vx,vz]=QS.v;return['arsen','bald','curly','arshak','straight'].map(k=>{const m=qMob(k);return m?Math.round(Math.hypot(m.x-vx,m.z-vz)):-1})})()`);
ok(g.every(d=>d>=0&&d<=10),'all five villagers gathered in the middle of the street: '+g.join(','));
ok(await A.until(`!!QOB.festfw&&QOB.festfw.P.length>5`,20000),'fireworks fly: '+await A.ev(`QOB.festfw?QOB.festfw.P.length:0`)+' sparks');
ok(await A.until(`QOB.festfw.P.length>20`,20000),'a rocket burst into many sparks');
ok(await A.ev(`__sn>10`),'fireworks make sounds ('+await A.ev(`__sn`)+')');
ok(await A.until(`__says.filter(s=>/Спасибо|подружка/.test(s)).length>=3`,60000),'villagers say thanks: '+(await A.ev(`__says.filter(s=>/Спасибо|подружка/.test(s)).length`)));
ok(await A.until(`QS.d.includes('fest')`,120000),'the festival ends: quest done');
ok(/Почётный/.test(await A.ev(`qEl('qText').textContent`)),'dialog: '+(await A.ev(`qEl('qText').textContent`)).slice(0,60));await btn('Спасибо');
ok(await A.ev(`!QOB.festfw&&!QS.a.fest`),'fireworks cleaned up');
ok(await A.ev(`['arsen','bald','curly','arshak','straight'].every(k=>{const m=qMob(k);return !m||!m.fh&&(m.hr!==1)})`),'villagers are not pinned any more');
// ---- journal: the title and every quest done
await A.ev(`qJOpen();1`);
ok(/Почётный житель Манглиси/.test(await A.ev(`qEl('qJBox').firstChild.textContent`)),'journal header shows the title: '+await A.ev(`qEl('qJBox').firstChild.textContent`));
const rows=await A.ev(`[...qEl('qJList').children].map(r=>r.className)`);
ok(rows.length===(await A.ev(`QQ.length+1`))&&rows.every(c=>c.includes('done')),'journal: all '+rows.length+' quests are ✅');
await A.ev(`qEl('qJX').click();1`);
// ---- save and load keep it
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`QS.d.includes('king')&&QS.d.includes('fest')&&qD('fest')`),'saved: King and festival stay done');
await A.ev(`qJOpen();1`);ok(/Почётный/.test(await A.ev(`qEl('qJBox').firstChild.textContent`)),'title survives loading');
console.log('DONE pass='+pass+' fail='+fail);
