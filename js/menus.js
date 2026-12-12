// js/menus.js: world settings, mob pictures, mobs page
// ---- world settings: kept in each world's save
const WSDEF=[['day','☀ Длина дня','range',.5,20,.5],['night','🌙 Длина ночи','range',.5,20,.5],
 ['tm','🕐 Время суток',['Меняется','Всегда утро','Всегда день','Всегда закат','Всегда ночь']],
 ['mon','👾 Монстры',['Нет','Есть']],['ani','🐷 Животные',['Нет','Есть']],['mx','🐾 Сколько мобов',['Мало','Обычно','Много']],
 ['dif','💪 Сложность (сила монстров)',['Лёгкая','Обычная','Сложная']],['hun','🍗 Голод',['Выкл','Вкл']],['reg','❤ Здоровье само восстанавливается',['Нет','Да']],
 ['fall','🪂 Урон от падения',['Выкл','Вкл']],['lose','🎒 Терять вещи, когда умираешь',['Нет','Да']],['grow','🌾 Рост пшеницы',['Обычный','Быстрый','Очень быстрый']]];
function wsBuild(){const box=document.getElementById('wopts');box.innerHTML='<div style="text-align:center;font-weight:600">🌍 Настройки мира</div>';
 const now=document.createElement('div');now.className='lkRow';now.innerHTML='<div style="width:100%;font-size:14px">⏰ Сделать сейчас:</div>';
 [['🌅 Утро',.04],['☀ День',.25],['🌇 Вечер',.48],['🌙 Ночь',.75]].forEach(([n,v])=>{const d=document.createElement('div');d.className='op';d.textContent=n;d.onclick=()=>{tod=PER*v;if(WS.tm){WS.tm=0;wsBuild()}say(n)};now.appendChild(d)});box.appendChild(now);
 WSDEF.forEach(([k,n,ty,a,b,st])=>{const row=document.createElement('div');row.className='lkRow';row.style.justifyContent='flex-start';
  const lb=document.createElement('div');lb.style.cssText='width:100%;font-size:14px;text-align:left';row.appendChild(lb);
  if(ty==='range'){const v=()=>lb.textContent=n+': '+WS[k]+' мин';v();const r=document.createElement('input');r.type='range';r.min=a;r.max=b;r.step=st;r.value=WS[k];r.style.width='100%';
   r.oninput=()=>{WS[k]=+r.value;v()};row.appendChild(r)}
  else{lb.textContent=n;ty.forEach((o,j)=>{const d=document.createElement('div');d.className='op'+(WS[k]===j?' on':'');d.textContent=o;d.onclick=()=>{WS[k]=j;wsBuild()};row.appendChild(d)})}
  box.appendChild(row)});
 const bk=document.createElement('div');bk.className='mi';bk.style.textAlign='center';bk.textContent='Назад';bk.onclick=()=>{box.style.display='none';pausev.style.display='flex'};box.appendChild(bk)}
document.getElementById('pWorld').onclick=()=>{pausev.style.display='none';const b=document.getElementById('wopts');b.style.display='flex';wsBuild()};
const rg=(id,f)=>document.getElementById(id).oninput=e=>f(+e.target.value);
rg('rSens',v=>SENS=v);rg('rFov',v=>FOVB=v);rg('rDist',v=>RD=v);rg('rVol',v=>VOL=v);
// ---- pictures of mobs (3D, drawn once)
let MR_=null,MS_=null,MC_=null;const MPIC={};
function mobPic(i){if(MPIC[i])return MPIC[i];
 if(!MR_){const c=document.createElement('canvas');c.width=c.height=144;MR_=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});MR_.setClearColor(0,0);
  MS_=new THREE.Scene();MS_.add(new THREE.AmbientLight('#ffffff',.62));const d=new THREE.DirectionalLight('#ffffff',.6);d.position.set(-2,4,-5);MS_.add(d);MC_=new THREE.PerspectiveCamera(30,1,.1,80)}
 const m=buildMob(i);MS_.add(m.g);m.g.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(m.g),c=bx.getCenter(new THREE.Vector3()),r=bx.getSize(new THREE.Vector3()).length()/2;
 const dir=new THREE.Vector3(-.55,.35,-1).normalize();MC_.position.copy(c).addScaledVector(dir,r/Math.sin(15*Math.PI/180)*1.02);MC_.lookAt(c);
 MR_.render(MS_,MC_);MS_.remove(m.g);return MPIC[i]=MR_.domElement.toDataURL()}
// ---- mobs of one world, seen and changed from the home page
const mobHome=i=>{if(i>=40){const b=NM[i-40].b;return b==='beach'?'🏖 Пляж':(BIOMES.find(x=>x[0]===b)||[0,''])[1]}const f=(o)=>Object.keys(o).filter(b=>o[b]===i).map(b=>b==='beach'?'🏖 Пляж':(BIOMES.find(x=>x[0]===b)||[0,''])[1]).join(', ');return f(BANI)||f(BMON)};
// mobs sorted into groups: everywhere, village, then one group per biome (like the big mob table)
function mobGroups(){const G=[['🌍 Везде',[]],['🏘 Деревня',[]]],ix={};[...BIOMES,['beach','🏖 Пляж']].forEach(([b,n])=>{ix[b]=G.length;G.push([n,[]])});
 MOBS.forEach((m,i)=>{const b=i>=40?NM[i-40].b:Object.keys(BANI).find(k=>BANI[k]===i)||Object.keys(BMON).find(k=>BMON[k]===i);G[i===9||i===10?1:b&&ix[b]?ix[b]:0][1].push(i)});
 return G.filter(g=>g[1].length)}
function mobWorld(w){const box=document.getElementById('mobw'),g=document.getElementById('mwGrid');document.getElementById('mwT').textContent='👾 Мобы в мире «'+w.n+'»';
 const s=JSON.parse(LS.get('vc_'+w.id)||'null');if(!s)return;s.ws=s.ws||{};let rm=w.id===curW?WS.rm:(s.ws.rm||[]);g.innerHTML='';
 mobGroups().forEach(([gn,ids])=>{const hd=document.createElement('div');hd.className='mobG';hd.textContent=gn;g.appendChild(hd);ids.forEach(i=>{const m=MOBS[i];
  const d=document.createElement('div');d.className='wqB mobB';const kind=i===9||i===10?'🏘 Деревня':m[11]?(m[8]?'👿 Монстр (и днём!)':'👿 Монстр'):'🐾 Животное';
  const draw=()=>{const off=rm.includes(i);d.classList.toggle('off',off);d.innerHTML='<img src="'+mobPic(i)+'"><div>'+m[0]+'</div><small>'+kind+'</small>'+(mobHome(i)?'<small>'+mobHome(i)+'</small>':'')+'<small>'+(off?'❌ Убран':'✅ Есть')+'</small>'};draw();
  d.onclick=()=>{rm=rm.includes(i)?rm.filter(k=>k!==i):rm.concat(i);s.ws.rm=rm;if(w.id===curW)WS.rm=rm.slice();LS.set('vc_'+w.id,JSON.stringify(s));snd(500,.05);draw()};g.appendChild(d)})});
 box.style.display='flex'}
document.getElementById('mwX').onclick=()=>document.getElementById('mobw').style.display='none';
document.getElementById('mobw').onclick=e=>{if(e.target.id==='mobw')e.target.style.display='none'};
// ---- "how to play": short help for new players, shows itself on the very first visit
const helpEl=document.getElementById('help');
function showHelp(){helpEl.style.display='flex';LS.set('vc_help','1')}
document.getElementById('frHelp').onclick=()=>showHelp();
document.getElementById('pHelp').onclick=()=>showHelp();
document.getElementById('helpX').onclick=()=>helpEl.style.display='none';
helpEl.onclick=e=>{if(e.target===helpEl)helpEl.style.display='none'};
