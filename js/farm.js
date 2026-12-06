// js/farm.js: chests, beds, wheat
// ---- chests, beds and wheat
let CHESTS={},bedPt=null;const CHN=18,newChest=()=>Array.from({length:CHN},()=>[0,0]);
// a chest nobody opened yet gets village loot, decided by its place (a diamond only rarely)
function chestAt(x,y,z){const key=x+','+y+','+z;if(!CHESTS[key]){const c=newChest();let s=1+Math.floor(hs(x*1.7+y,z*2.3-y)*1e6);const R=()=>(s=(s*16807)%2147483647)/2147483647;let j=0;
  [[302,.6,1,3],[XB.wheat,.5,1,4],[301,.5,2,5],[300,.4,1,2],[4,.4,4,10],[7,.3,2,5],[14,.15,1,1],[15,.08,1,2],[17,.04,1,1]].forEach(([t,pr,a,b])=>{if(R()<pr){c[j][0]=t;c[j][1]=a+Math.floor(R()*(b-a+1));j++}});
  for(let i=CHN-1;i>0;i--){const q=Math.floor(R()*(i+1));[c[i],c[q]]=[c[q],c[i]]}// spread things around the chest
  CHESTS[key]=c}return CHESTS[key]}
const chEl=document.getElementById('chest');let chOpen=null;
function chDraw(){if(!chOpen)return;const c=chestAt(...chOpen);[...document.getElementById('chGrid').children].forEach((d,i)=>cellIcon(d,c[i][0],c[i][1]));
 [...document.getElementById('chHot').children].forEach((d,i)=>cellIcon(d,HB[i],CNT[i]))}
{const cg=document.getElementById('chGrid');for(let i=0;i<CHN;i++){const d=document.createElement('div');d.className='cell';
  d.onclick=e=>{e.stopPropagation();const s=chestAt(...chOpen)[i];if(!s[0])return;while(s[1]>0&&give(s[0]))s[1]--;if(s[1]<=0){s[0]=0;s[1]=0}snd(500,.05);chDraw()};cg.appendChild(d)}
 const ch=document.getElementById('chHot');for(let i=0;i<9;i++){const d=document.createElement('div');d.className='cell';
  d.onclick=e=>{e.stopPropagation();if(!HB[i])return;const c=chestAt(...chOpen),t=HB[i];
   for(const pass of[0,1])for(const s of c){if(CNT[i]<=0)break;if(pass===0?s[0]===t&&s[1]<64:!s[0]){s[0]=t;const n=Math.min(CNT[i],64-s[1]);s[1]+=n;CNT[i]-=n}}
   if(CNT[i]<=0){HB[i]=0;CNT[i]=0}refresh(i);snd(440,.05);chDraw()};ch.appendChild(d)}}
function openChest(h){chOpen=h;chEl.style.display='flex';document.exitPointerLock&&document.exitPointerLock();mv.x=mv.z=0;holding=false;snd(300,.08);chDraw()}
function closeChest(){chOpen=null;chEl.style.display='none';if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()}
document.getElementById('chClose').onclick=e=>{e.stopPropagation();closeChest()};chEl.onpointerdown=e=>{if(e.target===chEl)closeChest()};chEl.addEventListener('touchstart',e=>e.stopPropagation());
// seeds: plant on grass, dirt or soil; the ground becomes soil and a young sprout appears
function till(r){if(!r){say('Мотыгой вскапывают землю или траву 🌱');return}const[x,y,z]=r.hit,g=get(x,y,z);
 if((g===1||g===2)&&!get(x,y+1,z)){put(x,y,z,73);rebuildAt(x,z);snd(200,.08)}else if(g!==73)say('Мотыгой вскапывают землю или траву 🌱')}
function plant(r){if(!r||!r.prev)return;const[x,y,z]=r.hit,g0=get(x,y,z);
 if(r.prev[0]!==x||r.prev[1]!==y+1||r.prev[2]!==z||(g0!==1&&g0!==2&&g0!==73)||get(x,y+1,z)){say('Семена сажают сверху на землю или траву 🌱');return}
 put(x,y,z,73);put(x,y+1,z,XB.wheatY);rebuildAt(x,z);use();snd(400,.06)}
// bed: sleep through the night, and come back here after dying
function sleepIn(h){if(!isNight()){say('Спать можно только ночью 🌙');return}
 if(mobs.some(m=>MOBS[m.i][11]&&Math.hypot(m.x-p.x,m.z-p.z)<8)){say('Нельзя спать — рядом монстры! 👾');return}
 bedPt=[h[0]+.5,h[1]+1,h[2]+.5];const f=document.getElementById('hurt');f.style.background='#000';f.style.transition='opacity .8s';f.style.opacity=1;snd(200,.3);
 setTimeout(()=>{tod=PER*.02;f.style.opacity=0;setTimeout(()=>{f.style.background='#d01010';f.style.transition='opacity .25s'},900);say('☀ Доброе утро! Теперь ты будешь появляться у этой кровати')},1200)}
// wheat grows by itself: random spots near the player are checked all the time; a young sprout that gets picked ripens
let growT=0;function growCrops(dt){growT+=dt;if(growT<.1)return;growT=0;const pcx=Math.floor(p.x)>>4,pcz=Math.floor(p.z)>>4;
 for(let i=0;i<1000*[1,3,8][WS.grow];i++){const cx=pcx+Math.floor(rnd()*5)-2,cz=pcz+Math.floor(rnd()*5)-2,c=CH.get(ck(cx,cz));if(!c)continue;
  const j=Math.floor(rnd()*16)+16*(Math.floor(rnd()*16)+16*(8+Math.floor(rnd()*34)));
  if(c.b[j]===XB.wheatY){c.b[j]=XB.wheat;c.mod=true;rebuildAt(cx*16+(j&15),cz*16+((j>>4)&15))}}}
