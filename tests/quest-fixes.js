// Checks the fixes of the final review: quest builds are re-meshed and keep away from each other and from player builds,
// speed mail is heard first, a blocked active quest does not lock a villager, the cave start can fail safely, and small things.
// Usage: node tests/mp/two.js tests/quest-fixes.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const sleep=ms=>new Promise(x=>setTimeout(x,ms));
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
const ALL=await A.ev(`QQ.map(q=>q.id)`);
const load=(d,a,mon)=>A.ev(`WS.mon=${mon?'true':'false'};qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:${JSON.stringify(d)},a:${JSON.stringify(a||{})}});document.getElementById('help').style.display='none';qEl('qDlg').style.display='none';qOpen=false;1`);
const tp=(x,z)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=qGround(Math.floor(p.x),Math.floor(p.z))+1.2;p.vy=0;1`);
const dlg=()=>A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`);
const shut=()=>A.ev(`qEl('qDlg').style.display='none';qOpen=false;1`);
await load(ALL.filter(i=>!['spring','kitten','spider','maze','cave','shed','king','fest'].includes(i)),{},false);
await tp(vv[0]+2,vv[1]);
// wait until every chunk within 5 of the player has a mesh
ok(await A.until(`(()=>{const cx=Math.floor(p.x)>>4,cz=Math.floor(p.z)>>4;for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)if(!chunks[(cx+a)+','+(cz+b)])return false;return true})()`,90000),'chunks around the village are meshed');

// ---- 1 (Critical): each quest build re-meshes the chunks it changed; 5: builds keep away from each other (QS.bb)
const build=async(id,box)=>{await A.ev(`window.S0=Object.assign({},chunks);qStart(QD.${id});1`);await shut();
 const b=await A.ev(`(()=>{const a=QS.a.${id};return ${box}})()`);
 const r=await A.ev(`(()=>{const[x0,z0,x1,z1]=${JSON.stringify(b)};let had=0,re=0;for(let cx=x0>>4;cx<=x1>>4;cx++)for(let cz=z0>>4;cz<=z1>>4;cz++){const k=cx+','+cz;if(S0[k]){had++;if(chunks[k]&&chunks[k]!==S0[k])re++}}return[had,re]})()`);
 ok(r[0]>0&&r[0]===r[1],id+': every meshed chunk of the build is rebuilt ('+r[1]+' of '+r[0]+') box '+JSON.stringify(b));return b};
const B={};
B.maze=await build('maze','[a.o[0],a.o[1],a.o[0]+30,a.o[1]+31]');
B.cellar=await build('spider','(()=>{const[x,z]=qCel();return[x-1,z-1,x+6,z+5]})()');
ok(true===await A.ev(`(()=>{const[x0,z0,h]=qCel();return !get(x0+3,h-2,z0+2)&&!!get(x0+3,h-4,z0+2)})()`),'the cellar is really dug (air inside, a solid floor: stone, or the dirt that was there)');
B.cave=await build('cave','(()=>{let X0=1e9,Z0=1e9,X1=-1e9,Z1=-1e9;a.pa.forEach(([x,z])=>{X0=Math.min(X0,x);Z0=Math.min(Z0,z);X1=Math.max(X1,x);Z1=Math.max(Z1,z)});return[X0,Z0,X1,Z1]})()');
B.kitten=await build('kitten','[a.tr[0]-2,a.tr[1]-2,a.tr[0]+2,a.tr[1]+2]');
B.shed=await build('shed','[a.p[0],a.p[1],a.p[0]+4,a.p[1]+4]');
B.spring=await build('spring','[a.s[0]-1,a.s[1]-1,a.s[0]+1,a.s[1]+2]');
const bb=await A.ev(`QS.bb`);ok(Array.isArray(bb)&&bb.length>=6,'QS.bb remembers '+(bb&&bb.length)+' quest builds');
const over=(a,b,m)=>a[2]+m>=b[0]&&a[0]-m<=b[2]&&a[3]+m>=b[1]&&a[1]-m<=b[3];
const outside=['maze','cave','kitten','shed','spring'];let clash=[];
for(let i=0;i<outside.length;i++)for(let j=i+1;j<outside.length;j++)if(over(B[outside[i]],B[outside[j]],1))clash.push(outside[i]+'/'+outside[j]);
ok(!clash.length,'no two builds overlap: '+(clash.join(',')||'ok'));
ok(true===await A.ev(`(()=>{const s=JSON.stringify(QS);const q=JSON.parse(s);return Array.isArray(q.bb)&&q.bb.length===QS.bb.length})()`),'QS with bb is plain JSON');
// the maze repair re-meshes too
const fx=await A.ev(`(()=>{const a=QS.a.maze,[x0,z0,g]=a.o;for(let j=3;j<28;j++)for(let i=3;i<28;i++)if(a.m[j][i]==='1'){put(x0+i,g+2,z0+j,0);window.S0=Object.assign({},chunks);const n=qMazeFix(a);const k=((x0+i)>>4)+','+((z0+j)>>4);return[n,!!S0[k],chunks[k]!==S0[k],get(x0+i,g+2,z0+j)]}})()`);
ok(fx[0]===1&&(!fx[1]||fx[2])&&fx[3],'maze repair puts the block back and re-meshes: '+JSON.stringify(fx));
// player-built blocks are seen; natural ground is not
const pt=await A.ev(`(()=>{const x=QS.v[0]+300,z=QS.v[1]+300,y=H-2;const n0=qTouched(x,z,x,z),t0=get(x,y,z);put(x,y,z,t0===3?1:3);const n1=qTouched(x,z,x,z),n2=qTouched(x+1,z,x+1,z);put(x,y,z,t0);qGenC.clear();return[n0,n1,n2]})()`);
ok(!pt[0]&&pt[1]&&!pt[2],'a block placed by the player is noticed, natural columns are not: '+JSON.stringify(pt));
ok(true===await A.ev(`(()=>{const[x,z]=[QS.v[0]+60,QS.v[1]+60];return qOverBB(...QS.bb[0])&&!qOverBB(x+500,z+500,x+504,z+504)})()`),'qOverBB sees an old build and not empty land');
// old saves without QS.bb load and can build
await load(ALL.filter(i=>!['kitten','king','fest'].includes(i)),{},false);
ok(true===await A.ev(`QS.bb===undefined`),'old save without bb loads');
await A.ev(`qStart(QD.kitten);1`);await shut();ok(true===await A.ev(`!!QS.a.kitten&&Array.isArray(QS.bb)&&QS.bb.length===1`),'and a build then starts QS.bb');

// ---- 2: speed mail is heard before a quest that answers every tap of that villager; 12: '?' over every addressee
await load(ALL.filter(i=>!['spring','echo','spider','bridge','treasure','mail','heart','fest','king'].includes(i)),{spring:{st:0,s:[vv[0]+40,vv[1]+40,20],c:[vv[0]+40,vv[1]+40],b:1},mail:{st:0,r:['arshak','bald','curly'],g:[0,0,0],t:100}},false);
ok(true===await A.ev(`qWants(QD.mail,QS.a.mail,'arshak')&&qWants(QD.mail,QS.a.mail,'curly')&&!qWants(QD.mail,QS.a.mail,'arsen')`),'mail wants every neighbour who still has a letter (the ? mark)');
await A.ev(`qTalk('arshak',null);1`);let t=await dlg();
ok(true===await A.ev(`QS.a.mail.g[0]===1`)&&/Письмо/.test(t),'uncle Vano with «Родник» active still gets his letter: '+t.slice(0,50));await shut();
await A.ev(`qTalk('arshak',null);1`);t=await dlg();ok(/Иди на|Родник|родник/.test(t),'the next tap is about the spring again: '+t.slice(0,50));await shut();
ok(true===await A.ev(`!qWants(QD.mail,QS.a.mail,'arshak')`),'no ? over Vano after his letter');

// ---- 3: an active quest that becomes blocked does not lock the villager's chain
await load(ALL.filter(i=>!['night','crow','cave','king','fest'].includes(i)),{night:{st:0,k:2}},true);
ok(true===await A.ev(`qNext('bald')===null`),'monsters on: grandpa is busy with the night watch');
await A.ev(`WS.mon=false;1`);
ok(true===await A.ev(`qNext('bald')===QD.crow&&qOffer('bald')&&qStat(QD.night)[0]==='lock'&&qStat(QD.crow)[0]==='open'`),'monsters off: night is 🔒, the crow is offered: '+JSON.stringify(await A.ev(`[qNext('bald')&&qNext('bald').id,qStat(QD.night),qStat(QD.crow)]`)));
await A.ev(`qTalk('bald',null);1`);t=await dlg();ok(/Ворона/.test(t),'tapping grandpa offers the crow: '+t.slice(0,50));await shut();
ok(true===await A.ev(`(()=>{const d=QS.d.slice();QS.d=QQ.map(q=>q.id).filter(i=>!['night','king','fest'].includes(i));const r=QD.fest.cant()==='';QS.d=d;return r})()`),'with only a blocked night left, the festival can come');

// ---- 4: the cave start fails safely when there is no hill; a broken cave state is dropped
await load(ALL.filter(i=>!['cave','king','fest'].includes(i)),{},false);
await A.ev(`(()=>{const g0=qGround;window.qGround=()=>-1;try{qStart(QD.cave)}finally{window.qGround=g0}return 1})()`);t=await dlg();
ok(true===await A.ev(`!QS.a.cave`)&&/холм/.test(t),'no hill: the cave is not taken, grandpa says so: '+t.slice(0,60));await shut();
const td=await A.ev(`tod`);await sleep(1500);ok(true===await A.ev(`tod`)!==td,'the game goes on');
await load([], {cave:{st:0}},false);ok(true===await A.ev(`!QS.a.cave`),'a saved cave without its build is dropped on load');
await load(ALL.filter(i=>!['cave','king','fest'].includes(i)),{},false);
await A.ev(`QS.a.cave={st:0};qTr='cave';1`);const td2=await A.ev(`tod`);await sleep(1500);ok(true===await A.ev(`tod`)!==td2,'a broken quest state does not stop the game loop');await A.ev(`delete QS.a.cave;qTrFix();1`);

// ---- 6: a monster beaten by a golem counts; the King / spider come back with full health
await load(ALL.filter(i=>!['spider','king','fest'].includes(i)),{spider:{st:0,b:1,hp:30}},true);
await A.ev(`(()=>{spawnMob(8,p.x+6,p.y,p.z,'bigspider');const m=mobs[mobs.length-1];m.hp=-2;m.dead=true;return 1})()`);
ok(await A.until(`QS.a.spider&&QS.a.spider.st===1`,5000),'spider beaten by a golem: the quest counts it');
ok(true===await A.ev(`(()=>{const a={f:[Math.floor(p.x)+4,Math.floor(p.z)],hp:0};qKingSpawn(a);const m=qMob('king'),h=m&&m.hp;qKingGone(a);return h===KH})()`),'a King with a.hp 0 comes back with full health');

// ---- 7: festival thanks for the King only if he was beaten
await load(ALL.filter(i=>!['night','king','fest'].includes(i)),{fest:{st:1,t:3.3,ln:1,fl:99}},false);
await A.ev(`window._s=[];window._say=say;say=s=>{_s.push(s);_say(s)};1`);
ok(await A.until(`_s.some(s=>s.includes('Дедушка Аршак'))`,5000)&&await A.ev(`(()=>{const s=_s.find(s=>s.includes('Дедушка Аршак'));return !/Корол/.test(s)})()`),'no King in this world: grandpa does not thank for him: '+await A.ev(`_s.find(s=>s.includes('Дедушка Аршак'))`));
await A.ev(`say=_say;delete QS.a.fest;qObjDel('fest');qFestFree();1`);

// ---- 8, 9: wording, night tip
ok(true===await A.ev(`QBYE.arshak.includes('новое дело')&&qGriddle.toString().includes('умнее меня самого')`),'wording: «новое дело», «умнее меня самого»');
ok(true===await A.ev(`(()=>{WS.tm=2;const a=QD.firefly.ask(),k=QD.king.go(),l=QD.firefly.log({st:0,n:0});WS.tm=0;const b=QD.firefly.ask();return a.includes('Настройки мира')&&k.includes('Настройки мира')&&l.includes('Настройки мира')&&b.includes('Сменить время')&&!/кроват/.test(a+b+k)})()`),'night tip: «Настройки мира» when time stands still, «Сменить время» otherwise');

// ---- 10: the heart may be anywhere on the wall, also high up on the gable
{const hr=await A.ev(`(()=>{const[vx,vz]=qV(),h=qVH(),hx=vx-7,z=vz+13,ox=-2,oy=6,P=[];QHEART.forEach((row,r)=>{for(let c=0;c<7;c++)if(row[c]==='X'){const x=hx+ox+c,y=h+oy+5-r;P.push([x,y,z,get(x,y,z)]);put(x,y,z,97)}});const n=qHeartCount();P.forEach(([x,y,z,t])=>put(x,y,z,t));return[n,QHN,h,P.filter(q=>q[3]).length]})()`);ok(hr&&hr[0]===hr[1],'a heart high on the wall, to the left, is counted '+JSON.stringify(hr))}

// ---- 11: a tap on Bella that is not the rescue gives her birthday hint
await load(ALL.filter(i=>!['roof','shed','bday','heart','mail','fest','king'].includes(i)),{},false);
await A.ev(`QS.a.roof={st:0};QD.roof.start(QS.a.roof);QS.a.bday={st:0};QD.bday.start(QS.a.bday);1`);
await A.ev(`qTalk('bella',{x:p.x+20,y:p.y,z:p.z});1`);t=await dlg();
ok(/дв(ух|у)этажн/.test(t)&&await A.ev(`QS.a.bday.p[3][3]===1`),'far from the roof, Bella gives the birthday hint: '+t.slice(0,60));await shut();
await A.ev(`qTalk('bella',{x:p.x+20,y:p.y,z:p.z});1`);t=await dlg();ok(/застряла/.test(t),'then she asks for the rescue again: '+t.slice(0,50));await shut();

console.log(`DONE pass=${pass} fail=${fail}`);
