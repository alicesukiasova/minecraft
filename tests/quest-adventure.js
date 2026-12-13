// Plays the big adventures: fir-tree maze, cave under a hill, treasure of Manglisi. Usage: node tests/mp/two.js tests/quest-adventure.js
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const sleep=ms=>new Promise(x=>setTimeout(x,ms));
const A=await dev('A');await A.go('');
await A.ev(`newWorld('manglisi','🏡 Манглиси',[]);1`);
const vv=await A.ev(`(()=>{const v=qFarVill();return v&&[v.x,v.z]})()`);ok(vv,'village '+JSON.stringify(vv));
await A.ev(`qLoad({s:4,v:${JSON.stringify(vv)},g:[0,0],d:['bell','letter','race','frogs','quiz','hens','word','hide','torch','stars','bday','glasses','feed','compass','night','crow','kitten','firefly','roof','mail','griddle','spring','echo','spider','bridge','shed','heart','flowers'],a:{}});document.getElementById('help').style.display='none';WS.mon=false;1`);
const tp=(x,z,y)=>A.ev(`p.x=${x}+.5;p.z=${z}+.5;p.y=${y===undefined?`qGround(Math.floor(p.x),Math.floor(p.z))+1.2`:y};p.vy=0;1`);
const look=k=>A.ev(`(()=>{const m=qMob('${k}');if(!m)return 0;const dx=m.x-p.x,dz=m.z-p.z;yaw=Math.atan2(-dx,-dz);const ey=p.y+1.6,d=Math.hypot(dx,dz);pitch=Math.atan2(m.y+m.hh*.5-ey,d);camera.position.set(p.x,ey,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;camera.updateMatrixWorld();return 1})()`);
const walkTo=k=>A.ev(`(()=>{const m=qMob('${k}');p.x=m.x+1.6;p.z=m.z;p.y=m.y+.2;p.vy=0;return 1})()`);
const tap=async k=>{if(!await A.until(`!!qMob('${k}')`,60000))return 'no '+k;await A.ev(`(()=>{const m=qMob('${k}');for(const o of mobs)if(o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<5){o.x+=8;o.z+=8}return 1})()`);
 await walkTo(k);await look(k);await A.ev(`act('break');1`);return A.ev(`qEl('qDlg').style.display==='flex'?qEl('qWho').textContent+': '+qEl('qText').textContent:''`)};
const btn=t=>A.ev(`(()=>{const b=[...qEl('qBtns').children].find(b=>b.textContent.includes('${t}'))||qEl('qBtns').firstChild;b&&b.click();return b&&b.textContent})()`);
const take=async(k,word)=>{const t=await tap(k);ok(t.includes(word),k+' offers: '+t.slice(0,60).replace(/\n/g,' '));await btn('Помогу');await btn('Иду');return t};
const done=id=>A.ev(`QS.d.includes('${id}')`);
const log=()=>A.ev(`qEl('qLogT').textContent`);

// ---- 21: the maze
await tp(vv[0]+8,vv[1]);
ok(await A.until(`!!qMob('curly')`,90000),'Alice is here');
ok(await A.ev(`qNext('curly').id==='maze'`),'after the flowers, Alice offers the maze');
await take('curly','Лабиринт');
const M=await A.ev(`QS.a.maze`),[x0,z0,g]=M.o;
ok(await A.ev(`!qInVill(${x0},${z0},${x0}+30,${z0}+31)`),'the whole maze (31x32 with margin) is outside the village rectangle: '+JSON.stringify(M.o));
const dm=Math.hypot(x0+15-vv[0],z0+15-vv[1]);ok(dm>=34&&dm<=80,'maze is '+Math.round(dm)+' blocks from the village middle');
// the real blocks: walls 3 high; walk the world with a flood fill from the entrance
const W=await A.ev(`(()=>{const[x0,z0,g]=QS.a.maze.o;const wall=(i,j)=>{let n=0;for(let y=1;y<=3;y++)if(get(x0+i,g+y,z0+j))n++;return n};
 let walls=0,open=0,bad=0,high=0;for(let j=0;j<31;j++)for(let i=0;i<31;i++){const n=wall(i,j);if(n===3)walls++;else if(n===0)open++;else bad++;if(get(x0+i,g+4,z0+j))high++}
 const seen=new Set(),q=[[QS.a.maze.en[0]-x0,30]];seen.add(q[0].join());let en=0,ex=0;
 while(q.length){const[i,j]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,z=j+b;if(x<0||x>30||z<0||z>30||seen.has(x+','+z)||wall(x,z))continue;seen.add(x+','+z);q.push([x,z])}}
 let openBorder=0;for(let k=0;k<31;k++){if(!wall(k,0))openBorder++;if(!wall(k,30))openBorder++;if(!wall(0,k))openBorder++;if(!wall(30,k))openBorder++}
 const gm=QS.a.maze.gm;return{walls,open,bad,high,reach:seen.size,openBorder,exit:seen.has((gm[0]-x0)+','+(gm[1]-z0)),ground:get(x0+5,g,z0+5)}})()`);
ok(W.bad===0&&W.high===0&&W.walls>300,'walls are full 3 high leaves/logs: '+W.walls+' wall columns, none broken, none 4 high');
ok(W.reach===W.open,'every free cell is reachable from the entrance: reach '+W.reach+' of '+W.open);
ok(W.openBorder===2&&W.exit,'one entrance, one exit (2 gaps in the border), prize reachable');
ok(await A.ev(`(()=>{const{en,gm,o}=QS.a.maze;return en[1]===o[1]+31&&gm[1]===o[1]+1})()`),'entrance south, prize at the north exit');
await tp(M.en[0],M.en[1]+3);
ok(await A.until(`!!QOB.maze0&&!!QOB.maze1`,20000),'entrance flag and the prize');
ok(await A.ev(`(()=>{const g=qGoal('maze');return !g.r&&g.t.includes('Вход')})()`),'helper leads to the entrance');
await tp(M.en[0],M.en[1]-2);
ok(await A.ev(`(()=>{const g=qGoal('maze');return g.r&&g.in.includes('Найди выход')})()`),'inside it says «Найди выход!»');
// cheat 1: flying inside
await A.ev(`fly=true;1`);
ok(await A.until(`!fly&&Math.hypot(p.x-QS.a.maze.en[0]-.5,p.z-QS.a.maze.en[1]-.5)<1`,15000),'flying inside: back at the entrance');
// cheat 2: breaking a wall block
await tp(M.en[0],M.en[1]-2);
const wb=await A.ev(`(()=>{const[x0,z0,g]=QS.a.maze.o,m=QS.a.maze.m;for(let j=3;j<28;j++)for(let i=3;i<28;i++)if(m[j][i]==='1'&&(i%2||j%2)&&m[j][i+1]==='0'&&m[j][i-1]==='0')return[x0+i,g+2,z0+j];return null})()`);
await A.ev(`put(${wb[0]},${wb[1]},${wb[2]},0);1`);
ok(await A.until(`get(${wb[0]},${wb[1]},${wb[2]})===6&&Math.hypot(p.x-QS.a.maze.en[0]-.5,p.z-QS.a.maze.en[1]-.5)<1`,15000),'broken wall block: mended, player back at the entrance');
// the prize
await tp(M.gm[0],M.gm[1]);
ok(await A.until(`QS.a.maze.st===1&&!QOB.maze1`,15000),'prize picked up at the exit');
await tp(vv[0]+8,vv[1]);
let t=await tap('curly');ok(await done('maze'),'maze done: '+t.slice(0,50));await btn('Спасибо');

// ---- 24: the cave
await tp(vv[0]-3,vv[1]+2);
ok(await A.until(`!!qMob('bald')`,90000),'Arshak (bald) is here');
ok(await A.ev(`qNext('bald').id==='cave'`),'after the crow, Arshak (bald) offers the cave');
await take('bald','алмаз');
const C=await A.ev(`QS.a.cave`);
ok(C.t>=25&&C.t<=40,'main tunnel is '+C.t+' steps long');
ok(C.br.length>=2,C.br.length+' side branches');
ok(C.pa[0][2]-C.pa[C.pa.length-1][2]>=6,'it goes down: '+C.pa[0][2]+' -> '+C.pa[C.pa.length-1][2]);
ok(await A.ev(`QS.a.cave.pa.every(([x,z])=>!qInVill(x-2,z-2,x+2,z+2))`),'whole tunnel is outside the village rectangle');
const CV=await A.ev(`(()=>{const a=QS.a.cave;let air=0,roof=0,n=0;for(let i=0;i<a.pa.length;i++){const[x,z,F]=a.pa[i];n++;if(!get(x,F,z)&&!get(x,F+1,z)&&!get(x,F+2,z)&&get(x,F-1,z)&&get(x,F-1,z)!==9)air++;if(i>=5&&get(x,F+3,z))roof++}
 let bd=0;for(const[sx,sz,bx,bz,F]of a.br){if(get(bx,F,bz)||get(bx,F+1,bz))bd++;const dx=Math.sign(bx-sx),dz=Math.sign(bz-sz),ex=bx+dx,ez=bz+dz;if(!get(ex,F,ez)||!get(ex,F+1,ez))bd+=100}
 return{n,air,roof,bd,walk:(()=>{let x=a.e[0],z=a.e[1];return qGround(x,z)})(),e:a.e}})()`);
ok(CV.air===CV.n&&CV.roof>=C.pa.length-5-2*C.br.length&&CV.roof>=15,'tunnel is carved: free 3 high with solid floor on all '+CV.n+' points, roof solid past the mouth (a branch junction may open it): '+JSON.stringify(CV));
ok(CV.bd===0,'every branch has an end wall (dead end) and free cells at its end');
ok(await A.ev(`(()=>{const a=QS.a.cave;const[x,z,F]=a.d;let w=0;for(const[dx,dz]of[[0,0]])if(!get(x,F,z)&&!get(x,F+1,z))w=1;return w&&a.d[2]===a.pa[a.pa.length-1][2]})()`),'diamond spot is the free end of the tunnel');
// the tunnel is connected: flood fill from the mouth over the carved cells to the diamond
ok(await A.ev(`(()=>{const a=QS.a.cave,[gx,gz,gF]=a.d,seen=new Set(),q=[[a.pa[0][0],a.pa[0][1],a.pa[0][2]]];seen.add(q[0].join());let hit=0;
 while(q.length){const[x,z,y]=q.pop();if(x===gx&&z===gz)hit=1;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])for(const dy of[1,0,-1]){const nx=x+dx,nz=z+dz,ny=y+dy,k=nx+','+nz+','+ny;if(seen.has(k))continue;
  if(get(nx,ny-1,nz)&&get(nx,ny-1,nz)!==9&&!get(nx,ny,nz)&&!get(nx,ny+1,nz)&&Math.abs(nx-a.pa[0][0])<60){seen.add(k);q.push([nx,nz,ny]);break}}}return hit})()`),'you can walk from the mouth down to the diamond (steps of at most 1 block)');
await tp(vv[0]-3,vv[1]+2);ok(await A.ev(`(()=>{const g=qGoal('cave');return !g.r&&g.t.includes('Вход')})()`),'helper shows the cave mouth');
await A.ev(`tp0=0;1`);
await tp(C.e[0],C.e[1]);
ok(await A.until(`!!QOB.cave0`,20000),'diamond is shown near the cave');
ok(await A.ev(`(()=>{const g=qGoal('cave');return g.r&&g.t.includes('Алмаз')})()`),'near the mouth the helper shows a search area for the diamond');
await tp(C.d[0],C.d[1],C.d[2]+.2);
ok(await A.until(`QS.a.cave.st===1&&!QOB.cave0`,15000),'diamond picked up (walked into it)');
await tp(vv[0]-3,vv[1]+2);
t=await tap('bald');ok(await done('cave'),'cave done: '+t.slice(0,50));await btn('Спасибо');

// ---- 9: the treasure
await tp(vv[0]-5,vv[1]-3);
ok(await A.until(`!!qMob('arshak')`,90000),'Vano (arshak) is here');
ok(await A.ev(`qNext('arshak').id==='treasure'`),'after the bridge, Vano (arshak) offers the treasure');
await take('arshak','клад');
const T=await A.ev(`QS.a.treasure`);
ok(T.p.length===4&&new Set(T.p.map(q=>q.join())).size===4&&T.p.every(q=>Math.abs(q[0]-vv[0])<34&&Math.abs(q[1]-vv[1])<20),'4 different note places inside the village');
ok(await A.ev(`(()=>{const g=qGoal('treasure');return !g.r&&g.t.includes('Деревня')})()`),'helper leads to the village for the riddles');
ok(await A.ev(`!qInVill(${T.s[0]}-1,${T.s[1]}-1,${T.s[0]}+1,${T.s[1]}+1)&&qGround(${T.s[0]},${T.s[1]})>SEA`),'dig spot is outside the village on dry ground: '+JSON.stringify(T.s));
for(let k=0;k<4;k++){
 await tp(T.p[k][0]+6,T.p[k][1]);
 ok(await A.until(`!!QOB['treasure${k}']`,20000),'note '+(k+1)+' is lying there');
 await tp(T.p[k][0],T.p[k][1]);
 // not before its turn: the next note is not shown yet
 if(k<3)ok(await A.ev(`!QOB['treasure${k+1}']`),'next note is hidden');
 ok(await A.until(`QS.a.treasure.k===${k+1}&&qEl('qDlg').style.display==='flex'`,20000),'note '+(k+1)+' read: '+(await A.ev(`qEl('qText').textContent`)).slice(0,70).replace(/\n/g,' '));
 if(k===3)ok(await A.ev(`/запад \\d+ шагов и на север \\d+ шагов/.test(qEl('qText').textContent)`),'last note gives sides and steps from the old tree');
 await btn('Понятно');
}
await tp(T.s[0]+30,T.s[1]);
ok(await A.until(`(()=>{const g=qGoal('treasure');return g.r>0&&Math.hypot(g.x-${T.s[0]}-.5,g.z-${T.s[1]}-.5)<=g.r})()`,10000),'helper shows a search area that contains the dig spot');
// digging 6 blocks away finds nothing
await A.ev(`(()=>{const x=${T.s[0]}+6,z=${T.s[1]};put(x,qGround(x,z),z,0);return 1})()`);
await sleep(2500);ok(await A.ev(`QS.a.treasure.st===0`),'digging at the wrong place finds nothing');
const dg=await A.ev(`(()=>{const x=${T.s[0]},z=${T.s[1]},y=qGround(x,z);put(x,y,z,0);return[x,y,z]})()`);
ok(await A.until(`QS.a.treasure.st===1`,20000),'dug at the spot: treasure found');
ok(await A.ev(`get(${dg[0]},${dg[1]},${dg[2]})===XB.chest&&chestAt(${dg[0]},${dg[1]},${dg[2]}).some(([a,b])=>a===15&&b>=3)&&chestAt(${dg[0]},${dg[1]},${dg[2]}).some(([a])=>a===17)`),'a chest with gold and diamonds appears');
await tp(vv[0]-5,vv[1]-3);
t=await tap('arshak');ok(await done('treasure'),'treasure done: '+t.slice(0,50));await btn('Спасибо');
await A.ev(`saveGame();applyWorld(JSON.parse(localStorage.getItem('vc_'+curW)));1`);
ok(await A.ev(`['maze','cave','treasure'].every(i=>QS.d.includes(i))&&!QS.a.maze&&!QS.a.cave&&!QS.a.treasure`),'saved: all three finished quests are kept');
console.log('DONE pass='+pass+' fail='+fail);
