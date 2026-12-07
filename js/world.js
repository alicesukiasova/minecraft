// js/world.js: chunk storage; get/put is the one place blocks change
// ---- endless world: made of 16x16 chunks that are generated when needed
// CH: chunk key -> {b: blocks, w: water levels, mod: changed by the player (only those are saved)}
const H=48,CS=16,SEA=13,W=96,D=96;// W,D: size of the old fixed worlds (used to load them)
const CH=new Map(),ck=(cx,cz)=>(cx+32768)*65536+(cz+32768),ci=(x,y,z)=>(x&15)+16*((z&15)+16*y),CSZ=CS*CS*H;
let lcx=1e9,lcz=1e9,lc=null;
function chunk(cx,cz){if(cx===lcx&&cz===lcz)return lc;const k=ck(cx,cz);let c=CH.get(k);if(!c){c=genChunk(cx,cz);CH.set(k,c)}lcx=cx;lcz=cz;lc=c;return c}
const inb=(x,y,z)=>y>=0&&y<H;
const get=(x,y,z)=>y>=H?0:y<0?3:chunk(x>>4,z>>4).b[ci(x,y,z)];
function put(x,y,z,t){if(y<0||y>=H)return;const c=chunk(x>>4,z>>4);c.b[ci(x,y,z)]=t;c.mod=true}
const getWL=(x,y,z)=>y<0||y>=H?0:chunk(x>>4,z>>4).w[ci(x,y,z)];
function putWL(x,y,z,l){if(y>=0&&y<H)chunk(x>>4,z>>4).w[ci(x,y,z)]=l}
// block ids: 1-299 (full), then 2000-4095; 300-999 are items, 1000-1999 mob eggs. bid: n-th painted block -> id, bix: back
const bid=i=>i<290?10+i:1710+i,bix=t=>t<300?t-10:t-1710,isBlk=t=>t>0&&(t<300||t>=2000&&t<4096);
const NOSOL=new Uint8Array(4096),SEE=new Uint8Array(4096);NOSOL[9]=1;// NOSOL: you walk through it; SEE: blocks behind it still show (1 glass, 2 plant, 3 low bed)
const solid=(x,y,z)=>{const t=get(x,y,z);return t>0&&!NOSOL[t]};
