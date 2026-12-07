// js/render.js: chunk meshes, lights, sky, sun
// ---- meshing with ambient occlusion
const FACES=[
 {n:[1,0,0],c:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],s:.82,k:1},
 {n:[-1,0,0],c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],s:.82,k:1},
 {n:[0,1,0],c:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],s:1,k:0},
 {n:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],s:.6,k:2},
 {n:[0,0,1],c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],s:.9,k:1},
 {n:[0,0,-1],c:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],s:.9,k:1}];
const AOB=[.5,.68,.84,1];
const scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=new THREE.PerspectiveCamera(75,1,.05,400);camera.rotation.order='YXZ';
const mOp=new THREE.MeshLambertMaterial({map:tex,vertexColors:true});
const mWa=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,transparent:true,opacity:.62,depthWrite:false});
const mGl=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,transparent:true,alphaTest:.02});
const mTc=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:.5});
const chunks={};let litT=0;
function geo(a){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));q.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));q.setIndex(a.i);return q}
function buildChunk(cx,cz){
 {const mc=CH.get(ck(cx,cz));if(mc)mc.mapImg=null}
 const LL=[],Tc={p:[],c:[],u:[],n:[],i:[]},O={p:[],c:[],u:[],n:[],i:[]},Wt={p:[],c:[],u:[],n:[],i:[]},Gl={p:[],c:[],u:[],n:[],i:[]};
 const CB=chunk(cx,cz);
 for(let y=0;y<H;y++)for(let z=cz*CS;z<cz*CS+CS;z++)for(let x=cx*CS;x<cx*CS+CS;x++){
  const t=CB.b[ci(x,y,z)];if(!t)continue;const water=t===9,st=SEE[t],A=water?Wt:st===1||st===2?Gl:O;
  if(t===XB.torch||t===LAMP||GLOWB.has(t)){LL.push([x+.5,y+(t===XB.torch?.85:.5),z+.5,t===XB.torch?0:1])}
  if(t===XB.torch){const tile=TILES[t][0],A=Tc;// a thin stick: 4 of 32 pixels wide, 20 tall
   for(const f of FACES){if(f.n[1]<0&&solid(x,y-1,z))continue;const v0=A.p.length/3;
    for(const q of f.c){A.p.push(x+.4375+q[0]*.125,y+q[1]*.625,z+.4375+q[2]*.125);A.c.push(1,1,1);A.n.push(...f.n);
     const u=f.n[1]?q[0]:f.n[0]?q[2]:q[0],v=f.n[1]?q[2]:q[1],tu=(14+u*4)/32,tv=f.n[1]?.5+v*.125:v*.625;
     A.u.push(((tile%COLS)+tu)/COLS,1-(Math.floor(tile/COLS)+1-tv)/ROWS)}
    A.i.push(v0,v0+1,v0+2,v0,v0+2,v0+3)}continue}
  // open door: a thin panel along the passage, against one side of the doorway
  const dO=t===XB.dooro,dX=dO&&(solid(x-1,y,z)||solid(x+1,y,z)||isDoor(get(x-1,y,z))||isDoor(get(x+1,y,z)));
  for(const f of FACES){
   const nb=get(x+f.n[0],y+f.n[1],z+f.n[2]);
   if(dO){if(f.n[1]&&isDoor(nb))continue}else if(water?nb!==0:st===3&&f.n[1]===1?false:st&&st<3?(nb===t||nb!==0&&nb!==9&&!SEE[nb]):(nb!==0&&nb!==9&&!SEE[nb]))continue;// glass: see-through, so blocks behind it show their faces
   const tile=isDoor(t)?doorTile(x,y,z):t===XB.wheat||t===XB.wheatY?cropTile(x,z,t===XB.wheat?1:0):TILES[t][f.k],v0=A.p.length/3,ax=f.n[0]?0:f.n[1]?1:2,ts=[0,1,2].filter(a=>a!==ax);
   for(const q of f.c){
    let b=1;
    if(!water){const d1=[0,0,0],d2=[0,0,0];d1[ts[0]]=q[ts[0]]?1:-1;d2[ts[1]]=q[ts[1]]?1:-1;
     const fx=x+f.n[0],fy=y+f.n[1],fz=z+f.n[2];
     const s1=solid(fx+d1[0],fy+d1[1],fz+d1[2])?1:0,s2=solid(fx+d2[0],fy+d2[1],fz+d2[2])?1:0,c=solid(fx+d1[0]+d2[0],fy+d1[1]+d2[1],fz+d1[2]+d2[2])?1:0;
     b=AOB[s1&&s2?0:3-s1-s2-c]}
    b*=f.s*(water?1:.93+.07*hs(x*.71+y*1.3,z*.53-y*.7));A.p.push(x+q[0]*(dO&&dX?.15:1),y+q[1]*(st===3?.56:1)-(water&&q[1]===1&&get(x,y+1,z)!==9?.12+(8-(CB.w[ci(x,y,z)]||8))*.09:0),z+q[2]*(dO&&!dX?.15:1));A.c.push(b,b,b);A.n.push(...f.n);
    const u=f.n[1]?q[0]:f.n[0]?q[2]:q[0],v=f.n[1]?q[2]:q[1];
    A.u.push(((tile%COLS)+.02+u*.96)/COLS,1-(Math.floor(tile/COLS)+1-(.02+v*.96))/ROWS)}
   A.i.push(v0,v0+1,v0+2,v0,v0+2,v0+3)}}
 const k=cx+','+cz;if(chunks[k]){chunks[k].forEach(m=>{scene.remove(m);m.geometry.dispose()})}
 const ms=[];
 if(O.i.length){const m=new THREE.Mesh(geo(O),mOp);m.castShadow=m.receiveShadow=true;ms.push(m)}
 if(Wt.i.length){const m=new THREE.Mesh(geo(Wt),mWa);m.renderOrder=1;ms.push(m)}
 if(Gl.i.length){const m=new THREE.Mesh(geo(Gl),mGl);m.receiveShadow=true;ms.push(m)}
 if(Tc.i.length)ms.push(new THREE.Mesh(geo(Tc),mTc));// torches shine by themselves
 ms.forEach(m=>scene.add(m));ms.L=LL;chunks[k]=ms;litT=0}
const remesh=(cx,cz)=>{if(chunks[cx+','+cz])buildChunk(cx,cz)};
function rebuildAt(x,z){const cx=x>>4,cz=z>>4,lx=x&15,lz=z&15;remesh(cx,cz);
 if(lx===0)remesh(cx-1,cz);if(lx===15)remesh(cx+1,cz);if(lz===0)remesh(cx,cz-1);if(lz===15)remesh(cx,cz+1)}
// build meshes for chunks near the player (2 per frame, nearest first), drop far ones
let VR=6,strT=0;
function streamChunks(dt){const pcx=Math.floor(p.x)>>4,pcz=Math.floor(p.z)>>4;VR=Math.max(3,Math.min(touchMode?5:8,Math.ceil(RD/16)));
 let built=0;const MAXB=touchMode?1:2;
 for(let r=0;r<=VR&&built<MAXB;r++)for(let a=-r;a<=r&&built<MAXB;a++)for(let b=-r;b<=r&&built<MAXB;b++){
  if(Math.max(Math.abs(a),Math.abs(b))!==r||chunks[(pcx+a)+','+(pcz+b)])continue;buildChunk(pcx+a,pcz+b);built++}
 strT-=dt;if(strT>0)return;strT=1;
 for(const k in chunks){const[a,b]=k.split(',').map(Number);if(Math.max(Math.abs(a-pcx),Math.abs(b-pcz))>VR+1){chunks[k].forEach(m=>{scene.remove(m);m.geometry.dispose()});delete chunks[k]}}
 // forget untouched chunks far away (they can be generated again exactly the same)
 for(const[k,c]of CH){if(c.mod)continue;const a=Math.floor(k/65536)-32768,b=k%65536-32768;if(Math.max(Math.abs(a-pcx),Math.abs(b-pcz))>VR+4){CH.delete(k);lcx=lcz=1e9}}}
// ---- lights, sky, sun
const hemi=new THREE.HemisphereLight(0xbfdcff,0x5a4a3a,.6);scene.add(hemi);
// torches and lamps glow: a few warm lights always in the scene, moved to the nearest torches/lamps (unused ones are off)
const TL=[];for(let i=0;i<(matchMedia('(pointer:coarse)').matches?6:10);i++){const l=new THREE.PointLight(0xffa850,0,11,1.6);scene.add(l);TL.push(l)}
let nightK=0;
function torchLights(dt){litT-=dt;if(litT<=0){litT=.4;const all=[],pcx=Math.floor(p.x)>>4,pcz=Math.floor(p.z)>>4;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const c=chunks[(pcx+a)+','+(pcz+b)];if(c&&c.L)for(const q of c.L)all.push(q)}
  for(const q of all)q.d=(q[0]-p.x)**2+(q[1]-p.y)**2+(q[2]-p.z)**2;all.sort((u,v)=>u.d-v.d);
  TL.forEach((l,i)=>{const q=all[i];if(q&&q.d<900){l.position.set(q[0],q[1],q[2]);l.q=q}else l.q=null})}
 const fl=.9+.1*Math.sin(performance.now()*.012);// a little flicker
 TL.forEach(l=>l.intensity=l.q?(l.q[3]?.7:.9)*(.25+.85*nightK)*fl:0)}
const sun=new THREE.DirectionalLight(0xfff1d6,1);sun.castShadow=true;
const sm=matchMedia('(pointer:coarse)').matches?1024:2048;sun.shadow.mapSize.set(sm,sm);
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:260});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
scene.add(sun,sun.target);
const disc=new THREE.Mesh(new THREE.SphereGeometry(7,12,8),new THREE.MeshBasicMaterial({color:0xfff6c8,fog:false}));scene.add(disc);
const moon=new THREE.Mesh(new THREE.SphereGeometry(5,12,8),new THREE.MeshBasicMaterial({color:0xdde6ff,fog:false}));scene.add(moon);
scene.fog=new THREE.Fog(0x8ec5f0,35,95);
const cDay=new THREE.Color('#8ec5f0'),cNight=new THREE.Color('#14244a'),cDusk=new THREE.Color('#f09a5c'),cWater=new THREE.Color('#12396b'),sky=new THREE.Color();
const PER=300;let tod=PER*.12;
const WS0={day:5,night:2.5,tm:0,mon:1,ani:1,mx:1,dif:1,hun:1,reg:1,fall:1,lose:0,grow:0,rm:[]};// rm: mobs removed from this world (they never appear on their own)
const wsNew=o=>Object.assign({},WS0,o||{},{rm:((o&&o.rm)||[]).slice()});let WS=wsNew(),wSpawn=null;
const cm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,fog:false}),clouds=[];
for(let i=0;i<0;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(14+rnd()*20,3,10+rnd()*12),cm);c.position.set(W/2+(rnd()-.5)*300,H+20+rnd()*6,D/2+(rnd()-.5)*300);scene.add(c);clouds.push(c)}
const sg=new THREE.BufferGeometry(),spp=[];for(let i=0;i<500;i++){const a=rnd()*6.28,b=Math.acos(rnd()),r=170;spp.push(r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a))}
sg.setAttribute('position',new THREE.Float32BufferAttribute(spp,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({size:2,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));stars.frustumCulled=false;scene.add(stars);
const parts=[],pg=new THREE.BoxGeometry(.12,.12,.12);let AC;
function snd(f,d){try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.value=.04*VOL;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}
function burst(x,y,z,t){snd(130,.12);const col=TD[TILES[t][1]][0];for(let i=0;i<14;i++){const m=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({color:col}));m.position.set(x+rnd(),y+rnd(),z+rnd());m.v=new THREE.Vector3((rnd()-.5)*4,rnd()*4,(rnd()-.5)*4);m.life=.7;scene.add(m);parts.push(m)}}
const items=[];
const ITEMC={300:'#8a4a22',301:'#b8a050',302:'#c8843a'};
function drop(x,y,z,t,n=1,v){const m=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,.25),new THREE.MeshLambertMaterial({color:isEgg(t)?MOBS[eggMob(t)][6]:!isBlk(t)?ITEMC[t]:TD[TILES[t][1]][0]}));m.castShadow=true;m.position.set(x,y,z);if(n>1)m.scale.setScalar(1.4);scene.add(m);items.push({m,t,n,v:v||new THREE.Vector3((rnd()-.5)*2,3,(rnd()-.5)*2),age:v?-1.5:0})}
function give(t){let i=HB.findIndex((h,k)=>h===t&&CNT[k]<64);if(i<0)i=HB.indexOf(0);if(i<0)return false;HB[i]=t;CNT[i]++;refresh(i);return true}
function updItems(dt){for(let i=items.length-1;i>=0;i--){const o=items[i],m=o.m;o.age+=dt;
 const dx=p.x-m.position.x,dy=p.y+.8-m.position.y,dz=p.z-m.position.z,dd=Math.hypot(dx,dy,dz);
 if(o.age>.6&&dd<2.2){const s=6*dt/Math.max(dd,.1);m.position.x+=dx*s;m.position.y+=dy*s;m.position.z+=dz*s;
  if(dd<.5){let got=false;while(o.n>0&&give(o.t)){o.n--;got=true}if(got)snd(520,.06);if(o.n<=0){scene.remove(m);m.material.dispose();items.splice(i,1);continue}}}
 else{o.v.y-=20*dt;const nx=m.position.x+o.v.x*dt,ny=m.position.y+o.v.y*dt,nz=m.position.z+o.v.z*dt;
  if(solid(Math.floor(nx),Math.floor(ny-.13),Math.floor(nz)))o.v.set(0,0,0);else m.position.set(nx,ny,nz)}
 m.rotation.y+=dt*2;if(o.age>120){scene.remove(m);items.splice(i,1)}}}
let holding=false,brk=null;
function hard(t){if(NOSOL[t]&&t!==9)return .05;if(BEDS.has(t))return .4;if(t===XB.chest||t===XB.bench)return 1.5;if(t<9)return[0,.9,.8,3.5,1.5,.5,.3,2,.3][t];const i=t-10;return i<17?[3,3.5,3.5,.7,.8,4,4.5,5,10,1,.6,.7,2,1.5,1.5,3.5,2][i]:i<23?4.5:i<39?.6:i<73?(i>=67?1.5:2.5):2}
const cc=document.createElement('canvas');cc.width=160;cc.height=16;const cg=cc.getContext('2d');cg.fillStyle='rgba(0,0,0,.75)';
{const pts=[];for(let s=0;s<10;s++){let x=rnd()*16|0,y=rnd()*16|0;for(let k=0;k<14;k++){pts.push([x,y]);x+=Math.sign(8-x)*(rnd()<.6?1:0)+(rnd()*3|0)-1;y+=Math.sign(8-y)*(rnd()<.6?1:0)+(rnd()*3|0)-1}pts.forEach(([a,b])=>cg.fillRect(s*16+Math.max(0,Math.min(15,a)),Math.max(0,Math.min(15,b)),1,1))}}
const ct=new THREE.CanvasTexture(cc);ct.magFilter=ct.minFilter=THREE.NearestFilter;ct.generateMipmaps=false;ct.repeat.set(.1,1);
const crack=new THREE.Mesh(new THREE.BoxGeometry(1.004,1.004,1.004),new THREE.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));crack.visible=false;scene.add(crack);
function chips(x,y,z,t){const col=TD[TILES[t][1]][0];for(let i=0;i<3;i++){const m=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({color:col}));m.position.set(x+rnd(),y+rnd(),z+rnd());m.v=new THREE.Vector3((rnd()-.5)*3,rnd()*3,(rnd()-.5)*3);m.life=.5;scene.add(m);parts.push(m)}}
function unDoor(x,y,z){if(isDoor(get(x,y,z)))doorParts(x,y,z).forEach(yy=>{if(yy!==y)put(x,yy,z,0)})}
function breakBlock(x,y,z){const t=get(x,y,z);
 if(t===XB.wheatY)drop(x+.5,y+.5,z+.5,301);else if(t===XB.wheat){drop(x+.5,y+.5,z+.5,GRAIN(CROPI[colInfo(x,z).b]||0));// each biome gives its own wheat
 drop(x+.5,y+.5,z+.5,301,1+(rnd()<.5?1:0))}else drop(x+.5,y+.5,z+.5,t===XB.dooro?XB.door:t);
 unDoor(x,y,z);// the other half of a door goes too (only one door drops)
 if(t===1&&rnd()<.15)drop(x+.5,y+.9,z+.5,301);// seeds hide in grass
 if(t===XB.chest){chestAt(x,y,z).forEach(([a,b])=>{if(a)drop(x+.5,y+.7,z+.5,a,b)});delete CHESTS[x+','+y+','+z]}
 if(NOSOL[get(x,y+1,z)]&&get(x,y+1,z)!==9&&get(x,y+1,z)!==XB.lava)setTimeout(()=>breakBlock(x,y+1,z),0);// a plant on top falls off
 burst(x,y,z,t);put(x,y,z,0);rebuildAt(x,z);for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])wq.push([x+a,y+b,z+c])}
function mine(dt,r){
 if(!holding||!r||invOpen||crOpen||chOpen||dead){brk=null;crack.visible=false;cCD=0;return}
 const[x,y,z]=r.hit;if(y<=0){brk=null;crack.visible=false;return}
 if(mode==="creative"){crack.visible=false;brk=null;cCD-=dt;if(cCD<=0){cCD=.25;unDoor(x,y,z);put(x,y,z,0);rebuildAt(x,z);for(const[a,b,c]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])wq.push([x+a,y+b,z+c])}return}
 if(!brk||brk.x!==x||brk.y!==y||brk.z!==z||brk.h!==HB[cur])brk={x,y,z,t:0,pt:0,h:HB[cur],n:hard(get(x,y,z))/toolSpeed(HB[cur],get(x,y,z))};
 brk.t+=dt;brk.pt-=dt;
 if(brk.pt<=0){brk.pt=.12;chips(x,y,z,get(x,y,z));snd(90+rnd()*30,.04)}
 crack.visible=true;crack.position.set(x+.5,y+.5,z+.5);ct.offset.x=Math.min(9,Math.floor(brk.t/brk.n*10))*.1;
 if(brk.t>=brk.n){breakBlock(x,y,z);brk=null;crack.visible=false}}
const wq=[],dirty=new Set();let flowT=0;
function mark(x,z){const a=x>>4,b=z>>4,lx=x&15,lz=z&15;dirty.add(a+","+b);if(lx===0)dirty.add((a-1)+","+b);if(lx===15)dirty.add((a+1)+","+b);if(lz===0)dirty.add(a+","+(b-1));if(lz===15)dirty.add(a+","+(b+1))}
const lq=[];let lavaT=0;// lava flows too, but slowly and not far
function fillW(x,y,z,l,t=9){put(x,y,z,t);putWL(x,y,z,l);mark(x,z);(t===9?wq:lq).push([x,y,z])}
function flow(x,y,z){if(!inb(x,y,z))return;const t=get(x,y,z);if(t!==9&&t!==XB.lava)return;const L=t!==9,l=getWL(x,y,z)||(L?4:8);
 if(y>0&&get(x,y-1,z)===0){fillW(x,y-1,z,L?3:7,t);return}
 if(l<=1)return;
 for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(inb(nx,y,nz)&&get(nx,y,nz)===0)fillW(nx,y,nz,l-1,t)}}
function stepWater(){wq.splice(0,300).forEach(c=>flow(c[0],c[1],c[2]));if(++lavaT>=5){lavaT=0;lq.splice(0,100).forEach(c=>flow(c[0],c[1],c[2]))}if(dirty.size){dirty.forEach(k=>{const[a,b]=k.split(',');remesh(+a,+b)});dirty.clear()}}
function updParts(dt){for(let i=parts.length-1;i>=0;i--){const m=parts[i];m.v.y-=18*dt;m.position.addScaledVector(m.v,dt);m.life-=dt;if(m.life<0){scene.remove(m);m.material.dispose();parts.splice(i,1)}}}
function daylight(dt){
 if(WS.tm)tod=PER*[0,.04,.25,.48,.75][WS.tm];else tod=(tod+dt*PER/2/(60*(Math.sin(tod/PER*Math.PI*2)>=0?WS.day:WS.night)))%PER;const a=tod/PER*Math.PI*2,e=Math.sin(a),dir=new THREE.Vector3(Math.cos(a),e,.35).normalize();
 const d=THREE.MathUtils.clamp(e*3+.4,0,1),dusk=Math.max(0,1-Math.abs(e)*4)*.7;
 sky.copy(cNight).lerp(cDay,d).lerp(cDusk,dusk*(d>0?1:0));
 sun.intensity=Math.max(0,e)*1.15+.02;hemi.intensity=.34+.33*d;nightK=1-d;torchLights(dt);// night is a soft moonlit blue, not pitch black
 sun.position.copy(p3).addScaledVector(dir,100);sun.target.position.copy(p3);
 sun.position.x=Math.round(sun.position.x);sun.position.z=Math.round(sun.position.z);
 disc.position.copy(camera.position).addScaledVector(dir,160);moon.position.copy(camera.position).addScaledVector(dir,-160);
 disc.visible=e>-.15;moon.visible=e<.15;
 stars.position.copy(camera.position);stars.rotation.z=a;stars.material.opacity=Math.max(0,1-d*1.6);cm.color.setScalar(.2+.8*d);
 for(const c of clouds){c.position.x+=dt*1.5;const ex=c.position.x-camera.position.x,ez=c.position.z-camera.position.z;if(ex>150)c.position.x-=300;else if(ex<-150)c.position.x+=300;if(ez>150)c.position.z-=300;else if(ez<-150)c.position.z+=300}}
