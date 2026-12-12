// js/view.js: resize, minimap, player's hand/body
// ---- loop
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let last=performance.now();
// ---- round minimap (radar): turns with the player, shows ground, mobs and villages
const mapEl=document.createElement('canvas');mapEl.id='mmap';document.body.appendChild(mapEl);
const mx=mapEl.getContext('2d');let mapBig=false,mapT=0;
const MCOL={};for(const b in TILES){const q=new THREE.Color((TD[TILES[b][0]]||TD[TILES[b][1]])[0]);MCOL[b]=[q.r*255,q.g*255,q.b*255]}
function chunkMap(c){// 16x16 picture of the top blocks of one chunk, cached on the chunk
 if(c.mapImg)return c.mapImg;const cv2=document.createElement('canvas');cv2.width=cv2.height=16;const x2=cv2.getContext('2d'),im=x2.createImageData(16,16),hm=new Int16Array(256);
 for(let z=0;z<16;z++)for(let x=0;x<16;x++){let y=H-1,b=0;while(y>0&&!(b=c.b[x+16*(z+16*y)]))y--;hm[x+16*z]=y;
  let k=.72+.5*y/H;const w=x>0?hm[x-1+16*z]:y,n=z>0?hm[x+16*(z-1)]:y;k+=.09*Math.max(-2,Math.min(2,y-(w+n)/2));
  if(b===9){let d=0;while(y-d>0&&c.b[x+16*(z+16*(y-d))]===9)d++;k=1.05-Math.min(.45,d*.06)}
  const col=MCOL[b]||[120,120,120],i=(x+16*z)*4;for(let j=0;j<3;j++)im.data[i+j]=Math.max(0,Math.min(255,col[j]*k));im.data[i+3]=255}
 x2.putImageData(im,0,0);c.mapImg=cv2;return cv2}
function drawMap(now){if(now-mapT<70)return;mapT=now;
 const dpr=Math.min(2,devicePixelRatio||1),S=mapEl.clientWidth;if(!S)return;const P=Math.round(S*dpr);if(mapEl.width!==P){mapEl.width=mapEl.height=P}
 const R=mapBig?72:36,sc=P/2/R,C=P/2;// R = blocks from the centre to the edge
 mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,P,P);mx.save();mx.beginPath();mx.arc(C,C,C,0,7);mx.clip();mx.fillStyle='#1a2230';mx.fillRect(0,0,P,P);
 mx.imageSmoothingEnabled=false;mx.translate(C,C);mx.rotate(yaw);mx.scale(sc,sc);mx.translate(-p.x,-p.z);
 const r=Math.ceil(R*1.45/16)+1,pcx=Math.floor(p.x/16),pcz=Math.floor(p.z/16);let made=0;
 for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const c=CH.get(ck(pcx+a,pcz+b));if(!c)continue;if(!c.mapImg){if(made>5)continue;made++}
  mx.drawImage(chunkMap(c),(pcx+a)*16,(pcz+b)*16,16.05,16.05)}
 mx.restore();
 // blips: positions turned the same way as the map
 const cs=Math.cos(yaw),sn=Math.sin(yaw),rot=(x,z)=>{const dx=x-p.x,dz=z-p.z;return[(dx*cs-dz*sn)*sc,(dx*sn+dz*cs)*sc]};
 for(const m of mobs){const[u,v]=rot(m.x,m.z);if(Math.hypot(u,v)>C-4*dpr)continue;const hos=MOBS[m.i][11];
  mx.fillStyle=hos?'#ff3030':m.i===9||m.i===10?'#4aa8ff':'#f4f4f4';mx.strokeStyle='#000';mx.lineWidth=dpr;mx.beginPath();mx.arc(C+u,C+v,(hos||m.i===10?3.2:2.4)*dpr,0,7);mx.fill();mx.stroke()}
 // villages: a house icon, kept on the rim when far away
 mx.font=Math.round(14*dpr)+'px sans-serif';mx.textAlign='center';mx.textBaseline='middle';
 const gx=Math.floor(p.x/VC),gz=Math.floor(p.z/VC);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v=vill(gx+a,gz+b);if(!v)continue;let[u,w]=rot(v.x,v.z);const d=Math.hypot(u,w),lim=C-9*dpr;if(d>lim){u*=lim/d;w*=lim/d}mx.fillText('🏠',C+u,C+w)}
 qMap(mx,rot,C,dpr);
 // north letter on the rim
 {const lim=C-9*dpr,u=sn*lim,w=-cs*lim;mx.fillStyle='rgba(0,0,0,.6)';mx.beginPath();mx.arc(C+u,C+w,8*dpr,0,7);mx.fill();mx.fillStyle='#fff';mx.font='bold '+Math.round(11*dpr)+'px sans-serif';mx.fillText('С',C+u,C+w+dpr*.5)}
 // the player: an arrow pointing where you look
 mx.translate(C,C);mx.beginPath();mx.moveTo(0,-8*dpr);mx.lineTo(6*dpr,7*dpr);mx.lineTo(0,3.5*dpr);mx.lineTo(-6*dpr,7*dpr);mx.closePath();
 mx.fillStyle='#fff';mx.strokeStyle='#000';mx.lineWidth=1.5*dpr;mx.fill();mx.stroke();mx.setTransform(1,0,0,1,0,0);
 mx.beginPath();mx.arc(C,C,C-dpr,0,7);mx.strokeStyle='rgba(255,255,255,.8)';mx.lineWidth=2*dpr;mx.stroke()}
const mapTog=e=>{e.preventDefault();e.stopPropagation();mapBig=!mapBig;mapEl.classList.toggle('big',mapBig);mapT=0};
mapEl.addEventListener('touchstart',mapTog,{passive:false});mapEl.addEventListener('mousedown',mapTog);
// ---- the player's own body: a hand in front of the eyes, and the whole body in the side view (V)
let me=buildMob(999);me.g.visible=false;scene.add(me.g);scene.add(camera);let view3=false,handSw=0,meph=0;
const hand=new THREE.Group();{const pc=g=>{g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(g.attributes.position.count*3).fill(1),3));return g};
 const a=new THREE.Mesh(pc(new THREE.BoxGeometry(.09,.09,.42)),mat(LOOK.sk,"skin")),s=new THREE.Mesh(pc(new THREE.BoxGeometry(.11,.11,.16)),LOOK.top===3?mat(LOOK.sk,'skin'):mat(LOOK.tc,'cloth'));s.position.z=.2;hand.add(a,s,heldM);heldM.position.set(-.02,.13,-.27);heldM.rotation.set(-.25,0,.35)}
hand.position.set(.42,-.4,-.85);hand.rotation.set(.2,.3,0);camera.add(hand);
function toggleView(){view3=!view3;document.getElementById('mView').textContent='👁 Вид: '+(view3?'сбоку':'из глаз')}
function updMe(dt,moving){handSw=Math.max(0,handSw-dt);if(holding&&handSw<=0)handSw=.25;
 hand.visible=!view3;hand.position.y=-.4+(moving&&p.ground?Math.sin(p.bob*2)*.012:0);hand.rotation.x=.15-Math.sin(handSw/.25*Math.PI)*.9;
 me.g.visible=view3;if(!view3)return;meph+=dt*(moving?9:0);const sw=moving?Math.sin(meph):0;
 me.legs.forEach((l,k)=>l.rotation.x=sw*.7*(k?-1:1));me.arms.forEach((l,k)=>l.rotation.x=(k===1&&handSw>0)?-1.6*Math.sin(handSw/.25*Math.PI):-sw*.6*(k?-1:1));
 me.head.rotation.x=pitch*.7;me.g.position.set(p.x,p.y,p.z);me.g.rotation.y=yaw}
