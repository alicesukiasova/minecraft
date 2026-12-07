// js/terrain.js: terrain, biomes, villages
// ---- terrain
const hs=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
 return hs(xi,zi)*(1-u)*(1-v)+hs(xi+1,zi)*u*(1-v)+hs(xi,zi+1)*(1-u)*v+hs(xi+1,zi+1)*u*v};
const fbm=(x,z)=>{let a=.5,s=0,f=1;for(let i=0;i<4;i++){s+=vn(x*f,z*f)*a;a/=2;f*=2}return s/.9375};
let WO=0,BS=2,BF='',HM=null,PC=1,MG=0;// PC: computer biome everywhere (new worlds) or only far away (old worlds)
// MG: worlds made since v1.21 have the Manglisi biome (green hills, tall firs, white houses with red tiled roofs); older worlds stay as they were
// HM: home biome, a big round area of the chosen biome around the start (not endless)
// BF: a preset world made of only this biome// BS: biome size, 2 = big biomes (new worlds), 1 = old worldsconst hgt=(x,z)=>Math.floor(6+Math.pow(fbm(x/38+5+WO,z/38+9+WO*1.7),1.7)*38);
// ---- biomes: ocean, beach, snow, forest, autumn forest, meadow + candy, crystal, rainbow
const n2=(x,z,o,s)=>fbm(x/s+o+WO*2.3,z/s+o*1.7+WO);
const RB=[47,34,37,38,36,44,43];// rainbow wool: red, orange, yellow, lime, light blue, blue, purple
// biome noise is stretched wide (~3x) so every biome is big
const FANT=['candy','crystal','rainbow','choco','cloud','neon','cheese'],FQ=[.368,.43,.478,.522,.57,.632];
// newest worlds (BS 3) also have mushroom, ice cream, sakura, lava and fruit lands (12 fantasy biomes, about equal shares)
const FANT3=['candy','mushroom','crystal','icecream','rainbow','sakura','choco','lava','cloud','fruit','neon','cheese'],FQ3=[.33,.381,.417,.447,.474,.5,.526,.553,.583,.619,.67];
function colInfo(x,z){let h=SEA+2+Math.floor(Math.pow(fbm(x/38+5+WO,z/38+9+WO*1.7),1.7)*30);let hd=9;if(HM){const d=Math.hypot(x-HM.x,z-HM.z);if(d<500)hd=(d-210-n2(x,z,700,70)*140)/40}
 const oc=BF?0:Math.min(1,Math.max(0,(.43-n2(x,z,50,220*(BS>1?1.5:1)))*6))*Math.min(1,Math.max(0,hd));h=Math.round(h*(1-oc)+(SEA-7)*oc);
 // BS 3 (newest worlds): normal biomes 1.5x wider and much more snow; fantasy biomes keep size 2
 const FS=Math.min(BS,2),ST=BS>2?.46:.4;
 const tp=n2(x,z,120,240*BS),ms=n2(x,z,230,210*BS),fn=n2(x,z,340,190*FS);let b;
 if(h<SEA)b='ocean';else if(h<=SEA+1)b='beach';
 else if(fn>(BS>2?.56:.58)){const fs=n2(x,z,450,260*FS);let i=0;if(BS>2){while(i<11&&fs>FQ3[i])i++;b=FANT3[i]}else{while(i<6&&fs>FQ[i])i++;b=FANT[i]}}
 else if(tp<ST)b='snow';
 else if(tp>.6)b=ms<.45?'desert':ms>.55?'jungle':'meadow';
 else if(ms>.5)b=tp>.53?'autumn':'forest';else b='meadow';
 // Manglisi grows out of the green lands; mg is how deep inside it we are (0 at the edge), so its hills rise gently
 let mg=0;if(MG&&(b==='forest'||b==='meadow'||b==='autumn')){mg=Math.min(1,(n2(x,z,910,230)-.57)*10);if(mg>0)b='manglisi'}
 if(BF)b=BF;else if(hd<0)b=HM.b;
 if(b==='manglisi'){if(BF||hd<0)mg=1;h=Math.round(h+Math.max(0,mg)*n2(x,z,930,28)*9)}
 if(b==='cheese'&&n2(x,z,600,7)>.6)h-=3;// cheese holes
 if(b==='lava'&&n2(x,z,620,9)>.63)h-=1;// lava pools
 if(b!=='ocean'&&b!=='beach'&&!BF&&!(hd<0)&&n2(x,z,810,200*FS)>.635&&(PC||x*x+z*z>2.25e6))b='computer';
 if(b==='computer')h=Math.round(SEA+3+(h-SEA-3)*.12);
 if(b==='desert'||b==='cloud')h=Math.round(SEA+2+(h-SEA-2)*.5);// flatter
 return{h,b,cold:BF?BF==='snow':hd<0?HM.b==='snow':tp<ST}}
// trees write through SB (set by genChunk) and use TR for their own repeatable randomness
let SB=null,TR=rnd;const setB=(x,y,z,t,force)=>SB(x,y,z,t,force);
function tree(x,h,z,th,leaf,trunk){for(let t=1;t<=th;t++)setB(x,h+t,z,trunk,1);
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=th-2;dy<=th+1;dy++)if(Math.abs(dx)+Math.abs(dz)+(dy>th-1?1:0)<4)setB(x+dx,h+dy,z+dz,leaf)}
function spruce(x,h,z,th){for(let t=1;t<=th;t++)setB(x,h+t,z,7,1);
 for(let dy=2;dy<=th+1;dy++){const r=dy>th?0:dy>=th-1?1:2;for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(Math.abs(dx)+Math.abs(dz)<=r+(r>1?0:1))setB(x+dx,h+dy,z+dz,6)}}
function lolly(x,h,z,th){for(let t=1;t<=th;t++)setB(x,h+t,z,XB.ctrunk,1);
 for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-2;dz<=2;dz++)if(dx*dx+dy*dy+dz*dz<=2.7)setB(x+dx,h+th+1+dy,z+dz,XB.cleaf)}
function spike(x,h,z,k){for(let t=1;t<=k;t++)setB(x,h+t,z,XB.crystal,1);
 for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(TR()<.4)for(let t=1;t<=Math.ceil(k/2);t++)setB(x+dx,h+t,z+dz,XB.crystal)}
const LEAVES=new Set([XB.aleaf1,XB.aleaf2,XB.cleaf,XB.nleaf1,XB.nleaf2,XB.wchoc,XB.cactus,XB.crystal,XB.cbar,XB.ctrunk,XB.ntrunk,XB.mstem,XB.mcapR,XB.mcapB,XB.cone,XB.sleaf,XB.strunk,XB.fleaf,XB.fleaf2,XB.ftrunk,XB.fruitlf]);
const TREE={manglisi:.8,mushroom:.35,icecream:.3,sakura:.6,lava:.3,fruit:.7,computer:.7,forest:.9,autumn:.9,meadow:.1,snow:.35,candy:.4,crystal:.5,desert:.15,jungle:1.2,choco:.35,neon:.6,cheese:.08,cloud:0};
// new biome 'trees'
function cactus(x,h,z,k){for(let t=1;t<=k;t++)setB(x,h+t,z,XB.cactus,1)}
function choco(x,h,z,k){for(let t=1;t<=k;t++)setB(x,h+t,z,XB.cbar,1);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){setB(x+dx,h+k+1,z+dz,XB.wchoc);if(!dx||!dz)setB(x+dx,h+k+2,z+dz,XB.wchoc)}}
function jungle(x,h,z,th){for(let t=1;t<=th;t++)setB(x,h+t,z,7,1);for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)for(let dy=th-1;dy<=th+1;dy++){const d=Math.abs(dx)+Math.abs(dz)+(dy>th?2:0);if(d<=4)setB(x+dx,h+dy,z+dz,6)}for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])for(let t=1;t<=3;t++)if(TR()<.5)setB(x+dx*3,h+th-1-t,z+dz*3,6)}
// giant mushroom: white stem, round cap with a hanging rim
function shroom(x,h,z,th,cap){for(let t=1;t<=th;t++)setB(x,h+t,z,XB.mstem,1);
 for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){const q=dx*dx+dz*dz;if(q<=10)setB(x+dx,h+th+1,z+dz,cap);if(q<=4)setB(x+dx,h+th+2,z+dz,cap);if(q>=7&&q<=10)setB(x+dx,h+th,z+dz,cap)}}
// ice cream: waffle cone with one or two scoops (vanilla, strawberry, mint or chocolate) and sometimes a cherry
function icecream(x,h,z){const fl=[XB.icv,XB.icp,XB.icm,XB.choc],s=fl[Math.floor(TR()*4)],s2=fl[Math.floor(TR()*4)];
 for(let t=1;t<=3;t++)setB(x,h+t,z,XB.cone,1);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])setB(x+dx,h+3,z+dz,XB.cone);
 for(let dx=-2;dx<=2;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-2;dz<=2;dz++)if(dx*dx+dz*dz+dy*dy*2<=5)setB(x+dx,h+5+dy,z+dz,s);
 if(TR()<.5){for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let dy=0;dy<=1;dy++)if(dx*dx+dz*dz+dy<=2)setB(x+dx,h+7+dy,z+dz,s2);if(TR()<.5)setB(x,h+9,z,47)}}
// sakura: dark trunk, wide flat pink crown
function sakura(x,h,z,th){for(let t=1;t<=th;t++)setB(x,h+t,z,XB.strunk,1);
 for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)for(let dy=-1;dy<=1;dy++)if(dx*dx+dz*dz+dy*dy*4<=10&&TR()>.08)setB(x+dx,h+th+1+dy,z+dz,XB.sleaf)}
// a giant watermelon or orange lying in the grass
function bigFruit(x,h,z){if(TR()<.5){for(let dx=0;dx<3;dx++)for(let dz=0;dz<2;dz++)for(let y=1;y<=2;y++)setB(x+dx,h+y,z+dz,XB.melon,1)}
 else{for(let dx=0;dx<2;dx++)for(let dz=0;dz<2;dz++)for(let y=1;y<=2;y++)setB(x+dx,h+y,z+dz,XB.orangeB,1);setB(x,h+3,z,38,1)}}
function colTop(x,z,h,b){if(b==='manglisi')return[1,2];// green even high upif(b==='desert')return[5,5];if(b==='choco')return[XB.choc,XB.choc];if(b==='cloud')return[XB.cloud,XB.cloud];if(b==='cheese')return[XB.cheese,XB.cheese];if(b==='neon')return[XB.nground,XB.nground];if(b==='ocean'||b==='beach')return[5,5];if(b==='snow')return[8,2];if(b==='candy')return[XB.candy,2];
 if(b==='mushroom')return[XB.myc,2];if(b==='sakura')return[n2(x,z,640,6)>.55?XB.petal:1,2];
 if(b==='icecream'){const f=n2(x,z,660,30),t=f<.45?XB.icp:f>.55?XB.icm:XB.icv;return[t,t]}
 if(b==='lava')return[n2(x,z,620,9)>.63?XB.lava:XB.basalt,XB.basalt];
 if(b==='crystal')return[XB.cground,XB.cground];if(b==='computer')return[pcTrace(x,z)?XB.trace:XB.pcb,XB.pcb];if(b==='rainbow')return[RB[((Math.floor((x+z)/3)%7)+7)%7],2];return[h>=30?8:1,2]}
// computer motherboard: copper buses running both ways and diagonal lines
const pcTrace=(x,z)=>{const a=((x%40)+40)%40,b=((z%40)+40)%40;
 if((a===3||a===5||a===7)&&hs(Math.floor(x/40)+.3,Math.floor(z/20)+.7)>.35)return 1;
 if((b===13||b===15||b===17)&&hs(Math.floor(x/20)+5.1,Math.floor(z/40)+2.9)>.35)return 1;
 const d=(((x-z)%30)+30)%30;return(d===0||d===2)&&hs(Math.floor((x+z)/30)+1.7,3.3)>.6?1:0};
// computer parts instead of trees (they fit within 3 blocks, like trees)
function pcPart(x,h,z){const r=TR(),S=(dx,y,dz,t)=>setB(x+dx,h+y,z+dz,t,1);
 if(r<.28){const s=1+Math.floor(TR()*3);for(let dx=-s;dx<=s;dx++)for(let dz=-s;dz<=s;dz++)S(dx,1,dz,XB.chip);if(TR()<.4)S(0,2,0,XB.led)}// chip
 else if(r<.48){for(let k=0;k<4;k++){const dx=Math.floor(TR()*5)-2,dz=Math.floor(TR()*5)-2,t=1+Math.floor(TR()*2);for(let y=1;y<=t;y++)S(dx,y,dz,XB.cap)}}// capacitors
 else if(r<.64){const al=TR()<.5;for(let k=-1;k<=1;k++)for(let d=-3;d<=3;d++)for(let y=1;y<=3;y++)S(al?d:k*2,y,al?k*2:d,XB.ram)}// memory sticks
 else if(r<.82){for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){S(dx,1,dz,XB.chip);if(Math.abs(dx)<=2&&Math.abs(dz)<=2){S(dx,2,dz,XB.heat);S(dx,3,dz,XB.heat);S(dx,4,dz,Math.abs(dx)<=1&&Math.abs(dz)<=1?XB.fan:XB.heat)}}}// CPU with cooler
 else if(r<.95){const al=TR()<.5;for(let d=-3;d<=3;d++)for(let k=-1;k<=1;k++){S(al?d:k,1,al?k:d,XB.case);S(al?d:k,2,al?k:d,Math.abs(d)===2&&!k?XB.fan:XB.case)}S(al?0:-2,1,al?-2:0,XB.led)}// graphics card
 else S(0,1,0,XB.led)}
const thash=(x,z)=>hs(x*1.618+77.7+WO*5.3,z*2.414+33.3-WO*2.9);
function genChunk(cx,cz){const b=new Uint16Array(CSZ),w=new Uint8Array(CSZ),x0=cx*CS,z0=cz*CS;
 for(let x=0;x<CS;x++)for(let z=0;z<CS;z++){const X=x0+x,Z=z0+z,{h,b:bi,cold}=colInfo(X,Z),[top,sub]=colTop(X,Z,h,bi);
  for(let y=0;y<=h&&y<H;y++)b[x+16*(z+16*y)]=y===h?top:y>h-4?sub:3;
  for(let y=h+1;y<=SEA;y++)b[x+16*(z+16*y)]=cold&&y===SEA?XB.ice:9;
  if(bi==='cloud'){const c=n2(X,Z,700,9);if(c>.56)for(let y=34;y<=34+Math.floor((c-.56)*25)&&y<H;y++)b[x+16*(z+16*y)]=XB.cloud}}
 // trees: every column within 3 blocks of this chunk may grow one, so trees continue across chunk borders
 SB=(x,y,z,t,force)=>{x-=x0;z-=z0;if(x<0||x>=CS||z<0||z>=CS||y<0||y>=H)return;const i=x+16*(z+16*y);if(force||!b[i])b[i]=t};
 for(let X=x0-3;X<x0+CS+3;X++)for(let Z=z0-3;Z<z0+CS+3;Z++){const r=thash(X,Z);if(r>.07)continue;
  const{h,b:bi}=colInfo(X,Z);if(h>=34||r>(TREE[bi]||0)*.075||nearVillage(X,Z))continue;
  let s=1+Math.floor(hs(X*3.3+1.1,Z*7.7+2.2)*2147483645);TR=()=>(s=(s*16807)%2147483647)/2147483647;
  const th=4+Math.floor(TR()*3);
  if(bi==='snow')spruce(X,h,Z,th+1);
  else if(bi==='candy')lolly(X,h,Z,th-1);
  else if(bi==='crystal')spike(X,h,Z,2+Math.floor(TR()*5));
  else if(bi==='desert')cactus(X,h,Z,2+Math.floor(TR()*3));
  else if(bi==='choco')choco(X,h,Z,2+Math.floor(TR()*3));
  else if(bi==='jungle')jungle(X,h,Z,th+3+Math.floor(TR()*3));
  else if(bi==='neon')tree(X,h,Z,th,TR()<.5?XB.nleaf1:XB.nleaf2,XB.ntrunk);
  else if(bi==='computer')pcPart(X,h,Z);
  else if(bi==='mushroom')shroom(X,h,Z,th,TR()<.5?XB.mcapR:XB.mcapB);
  else if(bi==='icecream')icecream(X,h,Z);
  else if(bi==='sakura')sakura(X,h,Z,th);
  else if(bi==='manglisi'){if(TR()<.65)spruce(X,h,Z,th+2+Math.floor(TR()*4));else tree(X,h,Z,th,6,7)}// tall firs and some leafy trees
  else if(bi==='lava')tree(X,h,Z,th-1,TR()<.5?XB.fleaf:XB.fleaf2,XB.ftrunk);
  else if(bi==='fruit'){if(TR()<.2)bigFruit(X,h,Z);else tree(X,h,Z,th,XB.fruitlf,7)}
  else if(bi==='cheese'){for(let dx=0;dx<2;dx++)for(let dz=0;dz<2;dz++)for(let t=1;t<=2;t++)setB(X+dx,h+t,Z+dz,XB.cheese)}
  else tree(X,h,Z,th,bi==='autumn'?(TR()<.5?XB.aleaf1:XB.aleaf2):6,7)}
 // villages: built after trees, they overwrite whatever is in their way
 const seen=new Set();for(const[ax,az]of[[x0,z0],[x0+15,z0],[x0,z0+15],[x0+15,z0+15]]){const gx=Math.floor(ax/VC),gz=Math.floor(az/VC),k=gx+','+gz;if(seen.has(k))continue;seen.add(k);
  const v=vill(gx,gz);if(v&&v.x+VR_>=x0&&v.x-VR_<x0+CS&&v.z+VR_>=z0&&v.z-VR_<z0+CS)buildVillage(v)}
 TR=rnd;return{b,w,mod:false}}
// ---- villages: one may sit in each VC x VC cell, always well inside it.
// Layout: a plaza with a well, four roads, and lots along the roads (houses, farms, a market stall).
const VC=160,VCACHE=new Map(),VR_=38,GLASS=21,LAMP=20,HAY=64,SOIL=73;
function vill(gx,gz){const k=gx+','+gz+','+WO+','+BS+BF+(HM?HM.b:'')+PC+MG;if(VCACHE.has(k))return VCACHE.get(k);let v=null;
 const r=hs(gx*13.1+WO*3.7+.3,gz*7.3-WO*1.9+.7);
 // try 1: the usual spot (same as before). Rainbow land gets a village in every cell and up to 7 more tries to find a good spot.
 {let x=0,z=0,c=null,ok=false;
  for(let t=0;t<8&&!ok;t++){
   const xx=gx*VC+40+Math.floor(hs(gx+.5+t*3.1,gz*1.3+.2+t*1.7)*80),zz=gz*VC+40+Math.floor(hs(gx*1.7+.1+t*2.3,gz+.9+t*.7)*80),cc=colInfo(xx,zz),rb=cc.b==='rainbow'||cc.b==='manglisi';// Manglisi is a land of villages too
   if(!rb&&(t>0||r>=.75))continue;
   let lo=99,hi=0;for(let a=-16;a<=16;a+=8)for(let b=-16;b<=16;b+=8){const q=colInfo(xx+a,zz+b);lo=Math.min(lo,q.h);hi=Math.max(hi,q.h);if(q.b==='ocean')lo=-1}
   if(cc.b!=='ocean'&&cc.b!=='beach'&&cc.h<(rb?40:30)&&hi-lo<=(rb?14:9)&&lo>=SEA){x=xx;z=zz;c=cc;ok=true}}
  if(ok){
   v={x,z,h:c.h,b:c.b,lots:[],spots:[]};let s=1+Math.floor(r*1e6);const R=()=>(s=(s*16807)%2147483647)/2147483647;
   const len=[0,1,2,3].map(()=>24+Math.floor(R()*12));v.len=len;
   [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dz],a)=>{for(let d=13;d<=len[a]-3;d+=9)for(const side of[-1,1]){if(R()<.15)continue;
    const px=-dz,pz=dx,cx=x+dx*d+px*side*7,cz=z+dz*d+pz*side*7,roll=R();
    const type=roll<.5?'house':roll<.72?'big':roll<.9?'farm':'stall';
    const w=type==='big'?7:type==='farm'?7:5,dd=type==='farm'?7:5;// w along the road, dd away from it
    const alongX=dx!==0,W=alongX?w:dd,D=alongX?dd:w,x0=cx-(W>>1),z0=cz-(D>>1);
    // door faces the road: 0 west(-x) 1 east(+x) 2 north(-z) 3 south(+z)
    const door=alongX?(side*pz>0?2:3):(side*px>0?0:1);
    v.lots.push({type,x0,z0,W,D,door,h:colInfo(cx,cz).h,seed:R()});v.spots.push([x+dx*d,z+dz*d])}});
   v.spots.push([x+3,z+3]);
   // Manglisi village (newer worlds): a street of fenced yards like Alice's photo, see buildDacha
   if(c.b==='manglisi'&&MG>=2){v.kind='dacha';v.lots=[0,1,2,3,4,5].map(()=>({type:'dacha'}));
    v.spots=[[x,z],[x-24,z-6],[x-4,z-6],[x+21,z-10],[x-16,z+10],[x+4,z+10],[x+24,z+10]]}}}
 VCACHE.set(k,v);return v}
const nearVillage=(X,Z)=>{const v=vill(Math.floor(X/VC),Math.floor(Z/VC));return v&&Math.abs(X-v.x)<VR_&&Math.abs(Z-v.z)<VR_};
// every biome builds its village from its own blocks (roof can be a list: one per row)
function villageMats(b){const D={wall:4,post:7,roof:24,base:11,trim:78,road:13,edge:2,glass:GLASS,lamp:LAMP,top:1,floor:24};
 const V={desert:{wall:22,post:26,roof:23,trim:26,road:22,edge:5,top:5},
  snow:{wall:77,roof:24,trim:77,road:69,edge:8,top:8,glass:XB.ice},
  candy:{wall:53,post:XB.ctrunk,roof:[XB.candy,89],base:XB.cleaf,trim:39,road:89,edge:XB.candy,top:XB.candy,floor:85},
  choco:{wall:XB.cbar,post:XB.choc,roof:XB.wchoc,base:XB.choc,trim:XB.wchoc,road:XB.wchoc,edge:XB.choc,top:XB.choc,floor:XB.cbar},
  neon:{wall:81,post:XB.ntrunk,roof:[55,93],base:52,trim:XB.nleaf1,road:98,edge:XB.nleaf2,top:XB.nground,floor:98},
  cheese:{wall:67,post:XB.cheese,roof:79,base:XB.cheese,trim:79,road:XB.cheese,edge:67,top:XB.cheese,floor:82},
  crystal:{wall:50,post:XB.crystal,roof:59,base:52,trim:XB.crystal,road:50,edge:XB.cground,top:XB.cground,floor:55},
  forest:{wall:7,post:24,roof:72,base:25,trim:78,edge:72},
  autumn:{wall:79,post:75,roof:[XB.aleaf1,XB.aleaf2],base:10,trim:37,edge:45},
  jungle:{wall:82,post:7,roof:64,base:25,trim:38,edge:72,floor:82},
  rainbow:{wall:83,post:33,roof:RB,base:53,trim:37,road:83,edge:91,top:83,floor:53},
  cloud:{wall:XB.cloud,post:53,roof:[36,86],base:53,trim:37,road:83,edge:XB.cloud,top:XB.cloud,floor:53},
  mushroom:{wall:XB.mstem,post:XB.mcapB,roof:XB.mcapR,base:XB.mcapB,trim:XB.mcapR,road:XB.mstem,edge:XB.myc,top:XB.myc,floor:XB.mcapB},
  icecream:{wall:XB.icv,post:XB.cone,roof:[XB.icp,XB.icm],base:XB.cone,trim:XB.choc,road:XB.cone,edge:XB.icp,top:XB.icv,floor:XB.cone},
  manglisi:{wall:NB0+8,post:7,roof:[47,10],base:11,trim:4,floor:4},// white brick houses with red tiled roofs
  sakura:{wall:53,post:XB.strunk,roof:[39,89],base:XB.strunk,trim:39,edge:XB.petal,floor:80},
  lava:{wall:52,post:XB.ftrunk,roof:XB.basalt,base:18,trim:XB.lava,road:52,edge:XB.basalt,top:XB.basalt,floor:52},
  fruit:{wall:82,post:7,roof:[47,34,37],base:XB.melon,trim:XB.orangeB,edge:72,floor:78},
  computer:{wall:XB.case,post:XB.chip,roof:XB.heat,base:52,trim:XB.led,road:XB.trace,edge:XB.pcb,top:XB.pcb,glass:XB.screen,lamp:XB.led,floor:XB.pcb}};
 const BU={candy:XB.cleaf,neon:XB.nleaf1,sakura:XB.sleaf,fruit:XB.fruitlf,lava:XB.fleaf,desert:XB.cactus,computer:XB.led,cloud:XB.cloud,crystal:XB.crystal,mushroom:XB.mcapR,icecream:XB.icp,autumn:XB.aleaf1};D.bush=BU[b]||XB.fbush;
 return Object.assign({},D,V[b]||{})}
const rf=(M,u)=>Array.isArray(M.roof)?M.roof[u%M.roof.length]:M.roof;
// level a rectangle to height h: fill below with dirt, grass on top, clear above
function levelPad(x0,z0,W,D,h,top){for(let X=x0;X<x0+W;X++)for(let Z=z0;Z<z0+D;Z++){const th=colInfo(X,Z).h;
 for(let y=Math.min(th,h-1);y<h;y++)setB(X,y,Z,top===1?2:top,1);setB(X,h,Z,top,1);for(let y=h+1;y<=h+16;y++)setB(X,y,Z,0,1)}}
function buildVillage(v){if(v.kind==='dacha')return buildDacha(v);const M=villageMats(v.b);M.bed=BEDOF[v.b]||XB.bed;const top=M.top;
 const gtop=(X,Z)=>{let h=colInfo(X,Z).h;return h};
 // roads (3 wide, gravel with cobble edges) following the ground
 [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dz],a)=>{for(let d=0;d<=v.len[a];d++)for(let w=-1;w<=1;w++){const X=v.x+dx*d+(-dz)*w,Z=v.z+dz*d+dx*w,h=gtop(X,Z);if(h<SEA)continue;
   setB(X,h,Z,w===0||hs(X*.7,Z*.9)>.3?M.road:M.edge,1);for(let y=1;y<=5;y++)setB(X,h+y,Z,0,1)}
  // lamp posts along the road
  for(let d=6;d<=v.len[a];d+=12){const X=v.x+dx*d+(-dz)*2,Z=v.z+dz*d+dx*2,h=gtop(X,Z);if(h<SEA)continue;for(let y=1;y<=3;y++)setB(X,h+y,Z,M.post===XB.choc?7:M.post,1);setB(X,h+4,Z,M.lamp,1)}});
 // plaza and well
 const h=v.h;levelPad(v.x-5,v.z-5,11,11,h,top);
 for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++)if(Math.max(Math.abs(dx),Math.abs(dz))<=4)setB(v.x+dx,h,v.z+dz,(dx+dz)&1?M.edge:M.road,1);
 if(!landmark(v,M,h)){for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const X=v.x+dx,Z=v.z+dz,inner=!dx&&!dz,ring=!inner;
  for(let y=h-4;y<h;y++)setB(X,y,Z,inner?9:M.base,1);setB(X,h,Z,inner?9:M.base,1);setB(X,h+1,Z,inner?0:12,1);
  if(Math.abs(dx)===1&&Math.abs(dz)===1)for(let y=2;y<=3;y++)setB(X,h+y,Z,M.post===XB.choc?7:M.post,1);
  setB(X,h+4,Z,rf(M,0),1)}setB(v.x,h+5,v.z,rf(M,1),1);setB(v.x,h+3,v.z,M.lamp,1)}
 // plaza corners: a post with a torch on top, and flower bushes between them
 for(const[dx,dz]of[[4,4],[4,-4],[-4,4],[-4,-4]]){setB(v.x+dx,h+1,v.z+dz,M.post===XB.choc?7:M.post,1);setB(v.x+dx,h+2,v.z+dz,XB.torch,1);
  for(const[ex,ez]of[[-1,0],[0,-1]])setB(v.x+dx+ex*Math.sign(dx),h+1,v.z+dz+ez*Math.sign(dz),M.bush,1)}
 for(const L of v.lots){if(L.type==='farm')farmLot(L,M,top);else if(L.type==='stall')stallLot(L,M,top);else houseLot(L,M,top)}}
// each biome's village gets its own landmark in the middle of the plaza instead of the well
function landmark(v,M,h){const b=v.b,S=(dx,y,dz,t)=>setB(v.x+dx,h+y,v.z+dz,t,1);
 if(b==='candy'){for(let y=1;y<=6;y++)S(0,y,0,XB.ctrunk);for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++){const q=dx*dx+dy*dy;if(q<=10)S(dx,9+dy,0,Math.round(Math.sqrt(q))%2?XB.cleaf:XB.candy)}return 1}// giant lollipop
 if(b==='choco'){for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const m=Math.max(Math.abs(dx),Math.abs(dz));S(dx,1,dz,XB.choc);if(m<=1){S(dx,2,dz,XB.cbar);S(dx,3,dz,XB.wchoc)}else if((dx+dz)%2===0)S(dx,2,dz,XB.wchoc)}S(0,4,0,XB.cbar);S(0,5,0,LAMP);return 1}// cake with a candle
 if(b==='cheese'){for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let y=1;y<=dx+4;y++)S(dx,y,dz,XB.cheese);return 1}// huge cheese wedge
 if(b==='neon'){for(let y=1;y<=10;y++)S(0,y,0,y%3===0?LAMP:y&1?XB.nleaf1:XB.nleaf2);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){S(dx,1,dz,XB.ntrunk);S(dx,2,dz,XB.nleaf2);S(dx,7,dz,XB.nleaf1)}S(0,11,0,LAMP);return 1}// glowing tower
 if(b==='crystal'){for(let y=1;y<=10;y++)S(0,y,0,XB.crystal);for(const[dx,dz,k]of[[1,0,6],[-1,0,4],[0,1,5],[0,-1,7],[1,1,3],[-1,-1,2],[1,-1,3],[-1,1,2]])for(let y=1;y<=k;y++)S(dx,y,dz,XB.crystal);S(0,11,0,LAMP);return 1}// crystal spire
 if(b==='rainbow'){for(let R=2;R<=5;R++)for(let a=0;a<=60;a++){const an=Math.PI*a/60;S(Math.round(Math.cos(an)*R),1+Math.round(Math.sin(an)*R),0,RB[5-R])}return 1}// rainbow arch
 if(b==='snow'){for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const q=dx*dx+dz*dz;for(let y=1;y<=3;y++)if(q<=(y===2?5:2))S(dx,y,dz,8);if(q<=2){S(dx,4,dz,8);S(dx,5,dz,8)}}
  S(-1,5,1,18);S(1,5,1,18);S(0,4,2,34);S(0,2,2,18);S(0,3,1,18);S(0,6,0,18);S(0,7,0,18);return 1}// snowman with a hat
 if(b==='desert'){for(let y=1;y<=3;y++){const r=3-y;for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)S(dx,y,dz,22)}S(0,4,0,15);return 1}// little pyramid with gold on top
 if(b==='jungle'){const C=[47,37,36,34,38,43];for(let y=1;y<=6;y++)S(0,y,0,C[y-1]);S(1,5,0,7);S(-1,5,0,7);S(0,7,0,LAMP);return 1}// totem pole
 if(b==='computer'){for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){S(dx,1,dz,XB.chip);if(Math.abs(dx)<=1&&Math.abs(dz)<=1)for(let y=2;y<=5;y++)S(dx,y,dz,XB.heat)}for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)S(dx,6,dz,XB.fan);for(const[dx,dz]of[[2,2],[-2,2],[2,-2],[-2,-2]])S(dx,2,dz,XB.led);return 1}// giant processor with a cooler
 if(b==='cloud'){for(let y=1;y<=6;y++)S(0,y,0,53);for(let dx=-2;dx<=2;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-2;dz<=2;dz++)if(dx*dx+dz*dz+dy*dy*2<=6)S(dx,8+dy,dz,XB.cloud);S(0,10,0,15);return 1}// cloud tower with a gold top
 if(b==='forest'){for(let y=1;y<=6;y++)S(0,y,0,7);for(let dx=-3;dx<=3;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-3;dz<=3;dz++)if(dx*dx+dy*dy*2+dz*dz<=10)S(dx,8+dy,dz,6);for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2]])S(dx,5,dz,LAMP);return 1}// big old tree with lanterns
 if(b==='autumn'){for(let dx=-3;dx<=3;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-3;dz<=3;dz++)if(dx*dx+dy*dy*2+dz*dz<=9)S(dx,3+dy,dz,(dx+3)%2?34:84);S(0,6,0,7);S(1,6,0,46);S(-1,4,-3,LAMP);S(1,4,-3,LAMP);S(0,2,-3,LAMP);return 1}// giant glowing pumpkin
 if(b==='mushroom'){for(let y=1;y<=7;y++)S(0,y,0,XB.mstem);for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++){const q=dx*dx+dz*dz;if(q<=17)S(dx,8,dz,XB.mcapR);if(q<=9)S(dx,9,dz,XB.mcapR);if(q<=2)S(dx,10,dz,XB.mcapR);if(q>=12&&q<=17)S(dx,7,dz,XB.mcapR)}S(1,6,0,LAMP);S(-1,6,0,LAMP);return 1}// giant spotted mushroom
 if(b==='icecream'){for(let y=1;y<=5;y++){const r=y>>1;for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(dx*dx+dz*dz<=r*r+1)S(dx,y,dz,XB.cone)}
  for(let dx=-3;dx<=3;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-3;dz<=3;dz++){const q=dx*dx+dz*dz+dy*dy;if(q<=8)S(dx,8+dy,dz,XB.icp);if(q<=5)S(dx,12+dy,dz,XB.icm)}S(0,15,0,47);return 1}// giant ice cream with a cherry
 if(b==='sakura'){for(let y=1;y<=6;y++)S(0,y,0,XB.strunk);for(let dx=-4;dx<=4;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-4;dz<=4;dz++)if(dx*dx+dz*dz+dy*dy*3<=16)S(dx,8+dy,dz,XB.sleaf);for(const[dx,dz]of[[2,0],[-2,0],[0,2],[0,-2]])S(dx,5,dz,LAMP);return 1}// big sakura with lanterns
 if(b==='manglisi'){const Wh=NB0+8;// a little white church: windows, a doorway, a red roof and a round tower with a golden top
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const e=Math.max(Math.abs(dx),Math.abs(dz))===2,mid=!dx||!dz;
   for(let y=1;y<=5;y++)S(dx,y,dz,!e?0:mid&&y===3?GLASS:Wh);S(dx,6,dz,47)}
  S(0,1,2,0);S(0,2,2,0);S(0,4,0,LAMP);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){S(dx,7,dz,Wh);S(dx,8,dz,dx&&dz?Wh:GLASS);S(dx,9,dz,47)}
  S(0,10,0,10);S(0,11,0,15);return 1}
 if(b==='lava'){for(let y=1;y<=5;y++){const r=6-y;for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(dx*dx+dz*dz<=r*r)S(dx,y,dz,dx*dx+dz*dz<=1&&y>=4?XB.lava:XB.basalt)}S(0,6,0,XB.lava);return 1}// little volcano
 if(b==='fruit'){const R=[2,3,3,3,2,1];for(let y=1;y<=6;y++){const r=R[y-1];for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(dx*dx+dz*dz<=r*r+1)S(dx,y,dz,(dx+y+dz)%3===0?37:47)}
  for(const[dx,dz]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]])S(dx,7,dz,38);S(0,8,0,38);return 1}// giant strawberry
 return 0}
function farmLot(L,M,top){const{x0,z0,W,D,h}=L;levelPad(x0-1,z0-1,W+2,D+2,h,top);
 for(let i=0;i<W;i++)for(let j=0;j<D;j++){const X=x0+i,Z=z0+j,edge=i===0||j===0||i===W-1||j===D-1,alongX=W>=D;
  if(edge){setB(X,h,Z,7,1);continue}const row=alongX?j:i,mid=row===3;
  if(mid){setB(X,h,Z,9,1);continue}setB(X,h,Z,SOIL,1);const crop=(row+Math.floor(L.seed*4))%3;if(hs(X*1.3,Z*.7)>.12)setB(X,h+1,Z,crop===2?XB.wheatY:XB.wheat,1)}
 // a few hay bales next to the field
 for(let k=0;k<3;k++)setB(x0-1,h+1+(k===2?1:0),z0+(k===1?1:0),HAY,1)}
function stallLot(L,M,top){const{x0,z0,W,D,h}=L;levelPad(x0,z0,W,D,h,top);const cols=[47,33,37,33,47];
 for(let i=0;i<W;i++)for(let j=0;j<D;j++){const X=x0+i,Z=z0+j,corner=(i===0||i===W-1)&&(j===0||j===D-1);
  if(corner)for(let y=1;y<=3;y++)setB(X,h+y,Z,M.post===XB.choc?7:M.post,1);
  setB(X,h+4,Z,cols[(i+j)%5],1);// striped wool canopy
  if(j===2&&i>0&&i<W-1)setB(X,h+1,Z,M.trim,1)}// counter
 setB(x0+1,h+2,z0+2,HAY,1);setB(x0+3,h+2,z0+2,XB.cheese,1)}
function houseLot(L,M,top){const{x0,z0,W,D,h,door,type}=L,two=type==='big'&&L.seed>.4,HW=two?7:4;
 levelPad(x0-1,z0-1,W+2,D+2,h,top);
 // the ridge runs along the longer side
 const ridgeX=W>=D,len=ridgeX?W:D,wid=ridgeX?D:W;
 const at_=(i,j)=>ridgeX?[x0+i,z0+j]:[x0+j,z0+i];// i along ridge, j across
 for(let i=0;i<len;i++)for(let j=0;j<wid;j++){const[X,Z]=at_(i,j),edgeI=i===0||i===len-1,edgeJ=j===0||j===wid-1,edge=edgeI||edgeJ,corner=edgeI&&edgeJ;
  setB(X,h,Z,edge?M.base:M.floor,1);if(two)setB(X,h+4,Z,M.floor,1);
  if(!edge)continue;
  for(let y=1;y<=HW;y++){let t=y===1?M.base:corner?M.post:y===HW||(two&&y===4)?M.post:M.wall;
   // windows: every other block on long walls, the middle of short walls
   const wpos=edgeJ?(i%2===0&&!edgeI):(j===(wid>>1));
   if(!corner&&wpos&&(y===2||y===3||(two&&(y===5||y===6))))t=M.glass;
   setB(X,h+y,Z,t,1)}}
 // door: cut a 2-high hole in the middle of the wall that faces the road, with a lamp above
 const mx=x0+(W>>1),mz=z0+(D>>1),dX=[x0,x0+W-1,mx,mx][door],dZ=[mz,mz,z0,z0+D-1][door];
 setB(dX,h+1,dZ,XB.door,1);setB(dX,h+2,dZ,XB.door,1);setB(dX,h+3,dZ,M.trim,1);
 const oX=dX+[-1,1,0,0][door],oZ=dZ+[0,0,-1,1][door];setB(oX,h,oZ,M.road,1);setB(oX,h+1,oZ,0,1);setB(oX,h+2,oZ,0,1);
 // pretty outside: bushes (flowers in most biomes) under the windows, a torch on each side of the door
 {const cells=[];for(let i=1;i<len-1;i++)if(i%2===0){cells.push([i,-1],[i,wid])}cells.push([-1,wid>>1],[len,wid>>1]);
  cells.forEach(([i,j])=>{const[X,Z]=at_(i,j);if(Math.abs(X-oX)+Math.abs(Z-oZ)<=1)return;setB(X,h+1,Z,M.bush,1)});
  const sx=door<2?0:1,sz=door<2?1:0;for(const s of[-1,1]){setB(oX+sx*s,h+1,oZ+sz*s,XB.torch,1)}}
 // gable roof with overhang: rises toward the ridge, gable ends filled with wall
 const rb=h+HW+1;for(let i=-1;i<=len;i++)for(let j=-1;j<=wid;j++){const[X,Z]=at_(i,j),up=Math.min(j+1,wid-j),yy=rb+up-1;
  setB(X,yy,Z,rf(M,up),1);if((i===0||i===len-1)&&j>=0&&j<wid)for(let y=rb;y<yy;y++)setB(X,y,Z,M.wall,1);
  if(i>=1&&i<len-1&&j>=1&&j<wid-1)for(let y=rb;y<yy;y++)setB(X,y,Z,0,1)}
 // keep the way in free: the cell just inside the door and the one after it (nothing is put there)
 const di=ridgeX?dX-x0:dZ-z0,dj=ridgeX?dZ-z0:dX-x0,si=di===0?1:di===len-1?-1:0,sj=dj===0?1:dj===wid-1?-1:0;
 const busy=new Set(),K=(i,j)=>i+','+j,free=c=>c.every(([i,j])=>!busy.has(K(i,j)));
 busy.add(K(di+si,dj+sj));busy.add(K(di+2*si,dj+2*sj));
 // chimney: in a back corner that is not in the way
 {const c=[[len-2,1],[len-2,wid-2],[1,1],[1,wid-2]].find(q=>free([q]))||[len-2,1];busy.add(K(...c));
  const[X,Z]=at_(c[0],c[1]);for(let y=1;y<=HW+wid/2+3;y++)setB(X,h+y,Z,10,1);setB(X,h+1,Z,LAMP,1)}
 // steps to the upper floor along a wall, with a hole above them (on the side away from the door)
 let hole=new Set();
 if(two){const opts=[];for(const j of[1,wid-2]){opts.push([1,2,3].map(i=>[i,j]));opts.push([len-2,len-3,len-4].map(i=>[i,j]))}
  const st=opts.find(free);if(st){st.forEach(([i,j],s)=>{busy.add(K(i,j));hole.add(K(i,j));const[sX,sZ]=at_(i,j);for(let y=1;y<=s+1;y++)setB(sX,h+y,sZ,M.floor,1);setB(sX,h+4,sZ,0,1)})}}
 // furniture: bed, chest and table go along the walls, as far from the door as possible
 {const cells=[];for(let i=1;i<len-1;i++)for(let j=1;j<wid-1;j++)if((i===1||i===len-2||j===1||j===wid-2)&&!busy.has(K(i,j)))cells.push([i,j]);
  const far=([i,j])=>Math.abs(i-di)+Math.abs(j-dj);cells.sort((a,b)=>far(b)-far(a));
  [M.bed,XB.chest,L.seed<.5?XB.bench:M.trim].forEach((t,k)=>{const c=cells[k];if(!c)return;const[X,Z]=at_(c[0],c[1]);setB(X,h+1,Z,t,1)});
  const[lX,lZ]=at_(len>>1,wid>>1);setB(lX,h+HW-(two?4:0),lZ,M.lamp,1);
  if(two){// upstairs bed: in a corner away from the hole and the chimney
   const c=[[len-2,wid-2],[1,wid-2],[len-2,1],[1,1]].find(([i,j])=>!hole.has(K(i,j))&&!busy.has(K(i,j)))||[len-2,wid-2];
   const[b2X,b2Z]=at_(c[0],c[1]);setB(b2X,h+5,b2Z,M.bed,1)}}}
// ---- Manglisi village (from Alice's photo): grandpa Arshak's yard - a small grey plaster house with a red roof and a two-storey
// cinder block house with a brown roof and outside stairs, a garden in front and a bare tree; next door a flat-roofed house with a pool,
// across the road houses with blue, green and yellow roofs. Every yard has a wire fence on dark posts.
const NBN=n=>{for(const[a,b]of[[NEWB4,NB3],[NEWB3,NB2],[NEWB2,NB1],[NEWB,NB0]]){const i=a.findIndex(x=>x[0]===n);if(i>=0)return b+i}return 3};
// a house with its gable to the street: W along x, D along z; fz: the front wall faces -z (-1) or +z (1)
// o.fw: windows in the front wall (x offsets), o.door: door x offset, o.vents: 3 dark holes under the roof
function dHouse(x0,z0,W,D,fz,o){const S=(i,y,j,t)=>setB(x0+i,o.h+y,z0+j,t,1),HW=o.two?7:4,fj=fz>0?D-1:0,bj=fz>0?1:D-2,di=o.door??(W>>1),win=o.win;
 for(let i=0;i<W;i++)for(let j=0;j<D;j++){const eI=i===0||i===W-1,eJ=j===0||j===D-1,e=eI||eJ;S(i,0,j,e?o.wall:o.floor);
  for(let y=1;y<=HW;y++)S(i,y,j,e?(o.two&&y===4?o.belt||o.wall:o.wall):0);if(o.two&&!e)S(i,4,j,o.floor);
  const rows=o.two?[2,3,5,6]:[2,3];
  if(eI&&!eJ&&j%3===1)rows.forEach(y=>S(i,y,j,win));// side windows
  if(j===fj&&!eI&&(o.fw||[]).includes(i))rows.forEach(y=>S(i,y,j,win));
  if(j===fj&&!eI&&o.two&&(o.fw2||[]).includes(i))[5,6].forEach(y=>S(i,y,j,win));
  if(j!==fj&&eJ&&i===(W>>1))rows.forEach(y=>S(i,y,j,win))}// back window
 S(di,1,fj,XB.door);S(di,2,fj,XB.door);S(W>>1,HW,D>>1,LAMP);if(o.two)S(W>>1,3,D>>1,LAMP);
 S(1,1,bj,o.bed);S(W-2,1,bj,XB.chest);if(o.two){S(1,5,bj,o.bed);S(W-2,5,bj,XB.bench)}
 if(o.flat){for(let i=-1;i<=W;i++)for(let j=-1;j<=D;j++){S(i,HW+1,j,o.roof);if(i<0||i===W||j<0||j===D)S(i,HW+2,j,o.roof)}}// flat roof with a low rim
 else for(let i=-1;i<=W;i++)for(let j=-1;j<=D;j++){const up=Math.min(i+1,W-i),yy=HW+up;S(i,yy,j,o.roof);
  if((j===0||j===D-1)&&i>=0&&i<W)for(let y=HW+1;y<yy;y++)S(i,y,j,y===yy-1?o.trim:o.gable||o.wall);// gable with a wooden edge under the roof
  if(j>0&&j<D-1&&i>0&&i<W-1)for(let y=HW+1;y<yy;y++)S(i,y,j,0)}
 if(o.vents&&!o.flat)for(const i of[(W>>1)-1,W>>1,(W>>1)+1])S(i,HW+1,fj,98);
 if(o.stair){// stairs outside on the right (east) wall, from the front up to a door on the upper floor
  for(let k=1;k<=5;k++){const j=fj-fz*(k-1),t=Math.min(k,4);for(let y=1;y<=t;y++)S(W,y,j,o.step);for(let y=t+1;y<=t+2;y++)S(W,y,j,0)}
  const lj=fj-fz*4;S(W-1,5,lj,XB.door);S(W-1,6,lj,XB.door)}}
// a wire fence around a yard, with a 2-wide gate at x = gate
function dFence(px,pz,PW,PD,h,road,gates){for(let i=0;i<PW;i++)for(let j=0;j<PD;j++){if(i>0&&i<PW-1&&j>0&&j<PD-1)continue;const X=px+i,Z=pz+j;
 if(Z===road&&gates.some(g=>X===g||X===g+1))continue;const post=(j===0||j===PD-1)?i%3===0||i===PW-1:j%3===0;for(let y=1;y<=2;y++)setB(X,h+y,Z,post?98:MESH,1)}}
function dPath(x,from,to,h,t){const d=Math.sign(to-from)||1;for(let Z=from;;Z+=d){setB(x,h,Z,t,1);setB(x+1,h,Z,t,1);if(Z===to)break}}
function buildDacha(v){const h=v.h,B=NBN,PATH=B('Тротуарная плитка'),CON=91,bed=BEDOF[v.b]||XB.bed,WIN=B('Окно с белой рамой');
 const base={h,floor:4,trim:B('Сосновые доски'),step:B('Бетонная стена'),bed,win:WIN};
 // the street: asphalt with gravel bits, grass verges
 levelPad(v.x-31,v.z-2,63,5,h,1);for(let X=v.x-31;X<=v.x+31;X++)for(let w=-1;w<=1;w++)setB(X,h,v.z+w,w===0||hs(X*.7,w*.9+v.z)>.35?B('Асфальт'):13,1);
 // grandpa Arshak's yard (north side, left): two houses, a concrete pad, a garden in front, a bare tree on the left
 {const px=v.x-31,pz=v.z-17,PW=40,PD=15,road=pz+PD-1,front=road-7,gate=px+17;levelPad(px,pz,PW,PD,h,1);dFence(px,pz,PW,PD,h,road,[gate]);
  const sx=px+6,bx=px+22;
  dHouse(sx,front-5,7,6,1,Object.assign({},base,{wall:B('Светло-серая штукатурка'),roof:B('Красная металлочерепица'),fw:[1,2],door:4,vents:1}));
  dHouse(bx,front-6,9,7,1,Object.assign({},base,{wall:B('Шлакоблок'),belt:B('Бетонная стена'),roof:B('Коричневая металлочерепица'),two:1,stair:1,fw:[6],fw2:[2,6],door:3}));
  for(let X=sx-1;X<=bx+10;X++)setB(X,h,front+1,CON,1);// concrete pad along the front
  dPath(gate,front+2,v.z-2,h,PATH);
  for(let X=px+2;X<px+PW-2;X++){if(X>=gate-1&&X<=gate+2)continue;for(let Z=front+3;Z<=road-2;Z++){const row=(Z-front)%2;setB(X,h,Z,row?SOIL:2,1);setB(X,h+1,Z,row&&(X+Z)%5?XB.wheat:0,1)}}// garden beds
  const tx=px+2,tz=pz+6;for(let y=1;y<=6;y++)setB(tx,h+y,tz,7,1);// bare tree: a trunk and branches, no leaves
  [[1,4,0],[2,5,0],[-1,5,1],[0,6,1],[1,6,-1],[0,7,-1],[-1,7,0],[2,7,1],[3,6,0]].forEach(([a,y,b])=>setB(tx+a,h+y,tz+b,7,1));
  setB(sx+8,h+1,front+1,B('Белая штукатурка'),1)}// a bag of cement by the door
 // next door: a white house with a flat roof and a small pool
 {const px=v.x+11,pz=v.z-17,PW=20,PD=15,road=pz+PD-1,hx=px+2,front=road-3,gate=hx+3;levelPad(px,pz,PW,PD,h,1);dFence(px,pz,PW,PD,h,road,[gate]);
  dHouse(hx,front-5,8,6,1,Object.assign({},base,{wall:B('Белая штукатурка'),roof:B('Светло-серая штукатурка'),flat:1,fw:[1,6],door:3}));
  dPath(gate,front+1,v.z-2,h,PATH);
  const qx=px+12,qz=pz+3;for(let i=-1;i<=5;i++)for(let j=-1;j<=7;j++){const ring=i<0||i>4||j<0||j>6;for(let y=-2;y<=0;y++)setB(qx+i,h+y,qz+j,ring||y===-2?B('Голубая плитка'):9,1)}}// pool 5x7, 2 deep
 // across the road: blue, green and yellow roofs
 [[B('Синяя металлочерепица'),B('Белый сайдинг'),0],[B('Зелёная металлочерепица'),B('Светло-серая штукатурка'),1],[B('Жёлтая металлочерепица'),B('Голубой сайдинг'),0]].forEach(([roof,wall,two],n)=>{
  const px=v.x-31+n*21,pz=v.z+3,PW=20,PD=15,road=pz,hx=px+3,W=two?9:7,front=road+3,gate=hx+(W>>1);levelPad(px,pz,PW,PD,h,1);dFence(px,pz,PW,PD,h,road,[gate]);
  dHouse(hx,front,W,two?7:6,-1,Object.assign({},base,{wall,roof,two,stair:two,fw:[1,W-2],fw2:[1,W-2],door:W>>1}));
  dPath(gate,front-1,v.z+2,h,PATH);
  if(n===2){const tx=px+15,tz=pz+8;for(let y=1;y<=3;y++)setB(tx,h+y,tz,7,1);// an apple tree
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let y=3;y<=5;y++){if(!a&&!b&&y<4||y===5&&a&&b)continue;setB(tx+a,h+y,tz+b,XB.fruitlf,1)}}
  else for(let i=0;i<3;i++)for(let j=0;j<6;j++){const X=px+14+i,Z=pz+5+j;setB(X,h,Z,SOIL,1);setB(X,h+1,Z,i===1?0:XB.wheat,1)}});// a vegetable bed
 return true}
// start a fresh world: forget all chunks and meshes
function genWorld(){CH.clear();lcx=lcz=1e9;lc=null;for(const k in chunks){chunks[k].forEach(m=>{scene.remove(m);m.geometry.dispose()});delete chunks[k]}}
