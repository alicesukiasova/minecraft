// Plays the building quests: bridge, shed for Bella, heart picture, flowers. The things are built here with put(). Usage: node tests/mp/two.js tests/quest-build.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const sleep=ms=>new Promise(x=>setTimeout(x,ms));
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:['bell','letter','race','frogs','quiz','hens','word','hide','torch','stars','bday','glasses','feed','compass','night','crow','kitten','firefly','roof','mail','griddle','spring','echo','spider'],a:{}});document.getElementById('help').style.display='none';WS.mon=false;1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,60000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const take=async(k,word)=>{const t=await tap(k);ok(t.includes(word),k+' offers: '+t.slice(0,60).replace(/\n/g,' '));await btn('Помогу');await btn('Иду');return t};
const done=id=>A.ev(`QS.d.includes('${id}')`);
const log=()=>A.ev(`qEl('qLogT').textContent`);
await tp(vv[0]-5,vv[1]-3);
ok(await A.until(`!!qMob('arshak')`,90000),'Vano (arshak) is here');

// ---- 15: the bridge
ok(await A.ev(`qNext('arshak').id==='bridge'`),'after the spider, Vano (arshak) offers the bridge');
await take('arshak','ручей');
const B=await A.ev(`QS.a.bridge`);
ok(B.w[1]-B.w[0]-1>=2&&B.w[1]-B.w[0]-1<=6,'stream is '+(B.w[1]-B.w[0]-1)+' wide '+(B.b?'(dug)':'(natural)')+' '+JSON.stringify(B.w));
const wy=await A.ev(`qGround(${B.w[0]},${B.w[2]})`);
ok(await A.ev(`(()=>{const[xl,xr,z]=QS.a.bridge.w;let w=0;for(let x=xl+1;x<xr;x++)if(get(x,${wy},z)===9)w++;return w===xr-xl-1&&qGround(xr,z)===${wy}})()`),'water between the banks, banks at the same height '+wy);
await tp(B.w[0]-2,B.w[2]);
ok(await A.until(`!!QOB.bridge0&&!!QOB.bridge1`,20000),'two flags on the banks');
ok(await A.ev(`(()=>{const g=qGoal('bridge');return !g.r&&g.t.includes('Ручей')})()`),'helper shows the stream');
await sleep(1500);ok(await A.ev(`QS.a.bridge.st===0&&QS.a.bridge.pr===0`),'no bridge yet: not done');
// a bridge of all blocks but the last one is not enough
await A.ev(`(()=>{const[xl,xr,z]=QS.a.bridge.w;for(let x=xl+1;x<xr-1;x++)put(x,${wy},z,3);return 1})()`);
await sleep(2500);
ok(await A.ev(`QS.a.bridge.st===0&&QS.a.bridge.pr===QS.a.bridge.w[1]-QS.a.bridge.w[0]-2`),'a gap of one block: not done, progress '+await A.ev(`QS.a.bridge.pr`)+' of '+(B.w[1]-B.w[0]-1));
ok(/клеток/.test(await log()),'journal: '+await log());
await A.ev(`(()=>{const[xl,xr,z]=QS.a.bridge.w;put(xr-1,${wy},z,3);return 1})()`);
ok(await A.until(`QS.a.bridge.st===1`,20000),'bridge built: the quest notices');
await tp(vv[0]-5,vv[1]-3);
let t=await tap('arshak');ok(/мост/.test(t),'Arshak: '+t.slice(0,50));await btn('Спасибо');
ok(await done('bridge')&&await A.until(`!QOB.bridge0`,5000),'bridge done, flags gone');
// the dug channel works too (even if the stream above was natural)
const D=await A.ev(`(()=>{const d=qWaterDig(),[xl,xr,z,L]=d;const a={w:[xl,xr,z],fa:[xl,z,L+1],pr:0};let w=0;for(let x=xl+1;x<xr;x++)for(let k=-5;k<=5;k++)if(get(x,L,z+k)===9&&get(x,L-1,z+k)===9&&get(x,L-2,z+k)>0&&get(x,L-2,z+k)!==9)w++;
 const before=qBridgeScan(a);const dist=Math.hypot(xl+2-QS.v[0],z-QS.v[1]);for(let x=xl+1;x<xr;x++)put(x,L,z,3);return{d,w,before,after:qBridgeScan(a),width:xr-xl-1,dist}})()`);
ok(await A.ev(`(()=>{const[xl,xr,z]=${JSON.stringify(D.d)};return !qInVill(xl-1,z-7,xr+1,z+6)})()`),'dug channel footprint (with margin) is outside the village rectangle');
ok(D.w===3*11&&!D.before&&D.after&&D.dist>20&&D.dist<60,'dug channel: 3 wide x 11 water columns, 2 deep, '+Math.round(D.dist)+' from the village, impassable until bridged: '+JSON.stringify(D));

// ---- 35: the shed
await tp(vv[0]+10,vv[1]);
ok(await A.until(`!!qMob('arsen')&&!!qMob('bella')`,90000),'Arsen and Bella are here');
ok(await A.ev(`qNext('arsen').id==='shed'`),'after the roof, Arsen offers the shed');
await take('arsen','домик');
const P=await A.ev(`QS.a.shed.p`),[sx,sz,sg]=P;
ok(await A.ev(`!qInVill(${sx},${sz},${sx}+4,${sz}+4)`),'whole 5x5 plot (with margin) is outside the village rectangle');
ok(await A.ev(`(()=>{let ok=1;for(let i=0;i<5;i++)for(let j=0;j<5;j++){if(get(${sx}+i,${sg},${sz}+j)!==1)ok=0;for(let y=${sg}+1;y<=${sg}+5;y++)if(get(${sx}+i,y,${sz}+j))ok=0}return ok&&Math.hypot(${sx}-(QS.v[0]+21),${sz}-(QS.v[1]-4))<40&&(Math.abs(${sz}-QS.v[1])>=19||Math.abs(${sx}-QS.v[0])>=33)})()`),'plot '+JSON.stringify(P)+' is flat grass, empty above, near the pen and off the street');
await tp(sx+2,sz-3);
ok(await A.until(`[0,1,2,3].every(k=>!!QOB['shed'+k])`,20000),'4 corner flags');
ok(await A.until(`/стены 0 из 16, крыша 0 из 25/.test(qEl('qLogT').textContent)`,10000),'journal: '+await log());
// walls with two gaps, and a full roof: not enough
await A.ev(`(()=>{for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i%4===0||j%4===0){if((i===0&&j===2)||(i===4&&j===2))continue;put(${sx}+i,${sg}+1,${sz}+j,3);put(${sx}+i,${sg}+2,${sz}+j,3)}return 1})()`);
await sleep(2500);ok(await A.ev(`QS.a.shed.n[0]===14&&QS.a.shed.st===0`),'14 wall blocks, no roof: '+await log());
await A.ev(`(()=>{for(let i=0;i<5;i++)for(let j=0;j<5;j++)put(${sx}+i,${sg}+4,${sz}+j,3);return 1})()`);
await sleep(2500);ok(await A.ev(`QS.a.shed.n[1]===25&&QS.a.shed.n[0]===14&&QS.a.shed.st===0`),'roof done but 2 gaps in the walls: not done');
await A.ev(`put(${sx},${sg}+1,${sz}+2,3);put(${sx},${sg}+2,${sz}+2,3);1`);
ok(await A.until(`QS.a.shed.st===1`,20000),'one door gap is allowed: shed done');
ok(await A.until(`QS.a.shed.in===1&&(()=>{const b=qMob('bella');return b&&b.x>${sx}&&b.x<${sx}+5&&b.z>${sz}&&b.z<${sz}+5})()`,30000),'Bella is inside the shed');
await tp(vv[0]+10,vv[1]);
t=await tap('arsen');ok(await done('shed'),'shed done: '+t.slice(0,50));await btn('Спасибо');

// ---- 27: the heart
await tp(vv[0]+5,vv[1]+2);
ok(await A.until(`!!qMob('straight')`,90000),'Nastya is here');
ok(await A.ev(`qNext('straight').id==='heart'`),'after the mail, Nastya offers the heart');
t=await take('straight','картину');
ok(t.includes('🟥')&&t.includes('⬜')&&t.includes('\n'),'the picture is in the dialog');
const hv=await A.ev(`(()=>{const[vx,vz]=QS.v,h=qVH(),hx=vx-7,zw=vz+12;let wall=0;for(let i=0;i<9;i++)for(let y=1;y<=7;y++)if(get(hx+i,h+y,zw))wall++;return{wall,out:get(hx+3,h+3,zw+1),h,hx,zw}})()`);
ok(hv.wall>=50&&hv.out===0,'the marked wall is a real wall ('+hv.wall+' of 63 blocks), free in front of it');
ok(await A.until(`!!QOB.heart0&&!!QOB.heart1`,20000),'wall flags');
ok(await A.ev(`[97,47,XB.aleaf2].every(qRed)&&![1,2,3,4,7].some(qRed)`),'red blocks: concrete, wool, red leaves; not grass/dirt/stone');
await tp(hv.hx+3,hv.zw+4);
ok(await A.ev(`QS.a.heart.n===0`),'0 red blocks at the start: '+await log());
// the pattern is put at offset (2,2) on the outer plane; the last block is red wool
const PT=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];
const cells=[];PT.forEach((r,ri)=>[...r].forEach((c,ci)=>{if(c==='X')cells.push([ci,5-ri])}));
const putH=(ox,oy,z,list,t)=>A.ev(`(()=>{${JSON.stringify(list)}.forEach(([c,r])=>put(${hv.hx}+${ox}+c,${hv.h}+${oy}+r,${z},${t}));return 1})()`);
await putH(2,2,hv.zw+1,cells.slice(1),97);
await sleep(2500);ok(await A.ev(`QS.a.heart.n===26&&QS.a.heart.st===0`),'26 of 27: not done, '+await log());
await putH(2,2,hv.zw+1,cells.slice(0,1),47);
ok(await A.until(`QS.a.heart.st===1`,20000),'heart complete (the last block is red wool): done');
await tp(vv[0]+5,vv[1]+2);
t=await tap('straight');ok(await done('heart'),'heart done: '+t.slice(0,50));await btn('Спасибо');

// ---- 33: flowers
await tp(vv[0]+8,vv[1]);
ok(await A.until(`!!qMob('curly')`,90000),'Alice is here');
ok(await A.ev(`qNext('curly').id==='flowers'`),'after the fireflies, Alice offers flowers');
await take('curly','букет');
const F=await A.ev(`QS.a.flowers`);
const dd=F.f.map(f=>Math.hypot(f[0]-vv[0],f[1]-vv[1]));
const sec=new Set(F.f.map(f=>Math.floor(((Math.atan2(f[1]-vv[1],f[0]-vv[0])+7)%6.2832)/(6.2832/8))));
ok(F.f.length===8&&dd.every(d=>d>=18&&d<=75)&&sec.size>=5,'8 flowers 20-70 blocks away, in '+sec.size+' of 8 sectors: '+dd.map(d=>Math.round(d)).join(','));
ok(await A.ev(`QFL.length===8&&new Set(QFL.map(f=>f[0])).size===8&&new Set(QFL.map(f=>f[2])).size===8`),'8 different names and colours');
ok(await A.ev(`QS.a.flowers.f.every(f=>qGround(f[0],f[1])>=SEA)`),'no flower is in water');
ok(await A.ev(`(()=>{const g=qGoal('flowers');return g.r>=10&&g.t.includes('Где-то тут')})()`),'helper shows a search area for a flower: '+await A.ev(`qGoal('flowers').t`));
for(let k=0;k<8;k++){
 const nm=await A.ev(`(()=>{const g=qGoal('flowers');return g.t})()`);
 const near=await A.ev(`(()=>{const a=QS.a.flowers,g=qGoal('flowers');return a.c.findIndex(c=>Math.abs(c[0]+.5-g.x)<.01&&Math.abs(c[1]+.5-g.z)<.01)})()`);
 ok(near>=0&&!F.f[near][2],'helper points at unfound flower '+near+': '+nm);
 const f=F.f[near];await tp(f[0],f[1]);
 ok(await A.until(`QS.a.flowers.f[${near}][2]===1`,15000),'flower '+(k+1)+' picked up (walking into it)');F.f[near][2]=1;
}
ok(await A.ev(`QS.a.flowers.st===1&&QS.a.flowers.n===8&&!Object.keys(QOB).some(k=>k.startsWith('flowers'))`),'all 8: bouquet ready, models are gone: '+await log());
await tp(vv[0]+8,vv[1]);
t=await tap('curly');ok(await done('flowers'),'flowers done: '+t.slice(0,50));await btn('Спасибо');
// ---- everything survives a save
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`['bridge','shed','heart','flowers'].every(i=>QS.d.includes(i))&&!QS.a.bridge`),'saved: all four finished quests are kept');
console.log('DONE pass='+pass+' fail='+fail);
