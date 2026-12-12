// js/save.js: worlds: save/load and world list
// ---- worlds: each world saved separately (key vc_<id>), list in vcw
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
let WLIST=[],curW=1;const exitScr=document.getElementById('exitScr');
function b64(u){let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function rle(u){const o=[];for(let i=0;i<u.length;){const v=u[i];let n=1;while(n<255&&i+n<u.length&&u[i+n]===v)n++;if(v>=253)o.push(254,v&255,v>>8,n);else o.push(v,n);i+=n}return b64(new Uint8Array(o))}// ids 253+ are written as 254,lo,hi,n (old saves never had them)
function unrle(s,B){const a=atob(s);let k=0;for(let i=0;i<a.length;){let v=a.charCodeAt(i++);if(v===254){v=a.charCodeAt(i)|a.charCodeAt(i+1)<<8;i+=2}const n=a.charCodeAt(i++);B.fill(v,k,k+n);k+=n}}
function snap(){const c=document.createElement('canvas');c.width=c.height=96;try{renderer.render(scene,camera);const s=Math.min(cv.width,cv.height);c.getContext('2d').drawImage(cv,(cv.width-s)/2,(cv.height-s)/2,s,s,0,0,96,96);return c.toDataURL('image/jpeg',.7)}catch(e){return ''}}
// only chunks the player changed are saved; everything else is regenerated from the world seed WO
function saveChunks(){const o={};CH.forEach((c,k)=>{if(c.mod)o[k]=rle(c.b)});return o}
function loadChunks(d){if(d.v===2){WO=d.wo;BS=d.bs||1;BF=d.bf||'';HM=d.hm||null;PC=d.pc||0;MG=d.mg||0;genWorld();for(const k in d.ch){const c={b:new Uint16Array(CSZ),w:new Uint8Array(CSZ),mod:true};unrle(d.ch[k],c.b);CH.set(+k,c)}return}
 // old fixed 96x96 world: keep it as chunks 0..5, the endless world grows around it
 WO=0;BS=1;BF='';HM=null;PC=0;MG=0;genWorld();const A=new Uint8Array(W*H*D);if(d.r)unrle(d.r,A);else{const s=atob(d.b);for(let i=0;i<s.length;i++)A[i]=s.charCodeAt(i)}
 for(let cx=0;cx<W/CS;cx++)for(let cz=0;cz<D/CS;cz++){const c={b:new Uint16Array(CSZ),w:new Uint8Array(CSZ),mod:true};
  for(let y=0;y<H;y++)for(let z=0;z<CS;z++)for(let x=0;x<CS;x++)c.b[x+16*(z+16*y)]=A[(cx*CS+x)+W*((cz*CS+z)+D*y)];CH.set(ck(cx,cz),c)}}
function saveList(){LS.set('vcw',JSON.stringify({c:curW,l:WLIST}))}
function saveGame(){if(NET.guest)return true;// a guest never saves the host's world
 let w=WLIST.find(w=>w.id===curW);if(!w){w={id:curW,n:'Мир '+curW};WLIST.push(w)}w.m=snap();saveList();
 return LS.set('vc_'+curW,JSON.stringify({v:2,e2:1,wo:WO,bs:BS,bf:BF,hm:HM,pc:PC,mg:MG,ch:saveChunks(),hb:HB,cn:CNT,p:[p.x,p.y,p.z],t:tod,a:avI,md:mode,hp,fd:food,cs:CHESTS,bd:bedPt,ws:WS,sp:wSpawn,qs:QS&&Object.assign(QS,{tr:qTr})}))}
function clearLive(){mobs.forEach(m=>scene.remove(m.g));mobs.length=0;items.forEach(o=>scene.remove(o.m));items.length=0;wq.length=0;brk=null;crack.visible=false}
function applyWorld(d){clearLive();loadChunks(d);
// old saves kept mob eggs as 200..299: move them to 1000+ (once; e2 marks saves made after the move)
 const E=v=>!d.e2&&v>=200&&v<300?v+800:v;if(!d.e2&&d.cs)for(const k in d.cs)d.cs[k].forEach(s=>{if(s)s[0]=E(s[0])});
 HB.fill(0);CNT.fill(0);d.hb.forEach((v,i)=>{HB[i]=E(v);CNT[i]=d.cn[i]});for(let i=0;i<9;i++)refresh(i);
 p.x=d.p[0];p.y=d.p[1];p.z=d.p[2];p.vy=0;tod=d.t;avI=d.a||0;drawAv();setMode(d.md||"creative");hp=d.hp??20;food=d.fd??20;dead=false;deadEl.style.display="none";shownStats="";CHESTS=d.cs||{};bedPt=d.bd||null;WS=wsNew(d.ws);wSpawn=d.sp||null;qLoad(d.qs)}
function loadGame(){try{const L=JSON.parse(LS.get('vcw')||'null');
 if(L){WLIST=L.l;curW=L.c}else{const old=LS.get('vc1');if(old&&LS.set('vc_1',old)){LS.del('vc1');WLIST=[{id:1,n:'Мир 1',m:''}];curW=1;saveList()}}
 const d=JSON.parse(LS.get('vc_'+curW)||'null');if(d)applyWorld(d)}catch(e){}}
function play(){exitScr.style.display='none';if(!touchMode)cv.requestPointerLock&&cv.requestPointerLock()}
function showWorlds(ok){const box=document.getElementById('worlds');box.innerHTML='';
 WLIST.forEach(w=>{const d=document.createElement('div');d.className='wc'+(w.id===curW?' on':'');
  const im=document.createElement(w.m?'img':'div');if(w.m)im.src=w.m;else im.className='ph';
  const t=document.createElement('div');t.textContent=w.n;const mb=document.createElement('div');mb.className='wcB';mb.textContent='👾 Мобы';mb.onclick=e=>{e.stopPropagation();mobWorld(w)};d.append(im,t,mb);
  d.onclick=()=>{if(w.id!==curW){const s=JSON.parse(LS.get('vc_'+w.id)||'null');if(!s)return;curW=w.id;applyWorld(s);saveList()}play()};
  box.appendChild(d)});
 document.getElementById('exitTxt').textContent=ok===false?'⚠ Мало места — мир не сохранился':WLIST.length?'Нажми на мир, чтобы продолжить':'Создай свой первый мир! 👆';document.getElementById('verTag').textContent='Версия '+VERS[0][0];
 exitScr.style.display='flex'}
// new world: first ask about a preset; a preset world is made of one biome only
const BIOMES=[['meadow','🌼 Луг'],['forest','🌳 Лес'],['autumn','🍁 Осенний лес'],['jungle','🌴 Джунгли'],['desert','🏜 Пустыня'],['snow','❄ Снежный'],['candy','🍭 Конфетный'],['choco','🍫 Шоколадный'],['cheese','🧀 Сырный'],['crystal','💎 Кристальный'],['neon','💜 Неоновый'],['rainbow','🌈 Радужный'],['cloud','☁ Облачный'],['computer','💻 Компьютерный'],['mushroom','🍄 Грибной'],['icecream','🍦 Мороженый'],['sakura','🌸 Сакуровый'],['lava','🌋 Лавовый'],['fruit','🍓 Фруктовый'],['manglisi','🏡 Манглиси']];
{const wq=document.getElementById('wq'),ask=document.getElementById('wqAsk'),list=document.getElementById('wqList'),back=document.getElementById('wqBack'),tt=document.getElementById('wqT');
 const go=document.getElementById('wqGo');let st='bio',pick=null,rm=[];
 const make=()=>{wq.style.display='none';newWorld(pick?pick[0]:'',pick?pick[1]:'',rm)};
 // steps: bio (preset?) -> bioL (biome list) -> mob (remove mobs?) -> mobL (mob list)
 const show=s=>{st=s;tt.textContent={bio:'Хочешь заготовку? 🗺',bioL:'В каком биоме ты появишься?',mob:'Хочешь убрать каких-то мобов? 👾',mobL:'Нажми на мобов, которых не будет'}[s];
  ask.style.display=s==='bio'||s==='mob'?'block':'none';list.style.display=s==='bioL'||s==='mobL'?'flex':'none';
  back.style.display=s==='bio'?'none':'inline-block';go.style.display=s==='mobL'?'inline-block':'none';list.innerHTML='';
  if(s==='bioL')BIOMES.forEach(([b,n])=>{const d=document.createElement('div');d.className='wqB';d.textContent=n;d.onclick=()=>{pick=[b,n];show('mob')};list.appendChild(d)});
  if(s==='mobL')mobGroups().forEach(([gn,ids])=>{const hd=document.createElement('div');hd.className='mobG';hd.textContent=gn;list.appendChild(hd);
   ids.forEach(i=>{const m=MOBS[i],d=document.createElement('div');d.className='wqB mobB';
   const draw=()=>{const off=rm.includes(i);d.classList.toggle('off',off);d.innerHTML='<img src="'+mobPic(i)+'"><div>'+m[0]+'</div><small>'+(m[11]?'👿 Злой':'🐾 Добрый')+'</small><small>'+(off?'❌ Убран':'✅ Будет')+'</small>'};draw();
   d.onclick=()=>{rm=rm.includes(i)?rm.filter(k=>k!==i):rm.concat(i);draw()};list.appendChild(d)})})};
 document.getElementById('newW').onclick=()=>{pick=null;rm=[];show('bio');wq.style.display='flex'};
 document.getElementById('wqYes').onclick=()=>show(st==='bio'?'bioL':'mobL');
 document.getElementById('wqBack').onclick=()=>show({bioL:'bio',mob:pick?'bioL':'bio',mobL:'mob'}[st]);
 go.onclick=make;
 document.getElementById('wqNo').onclick=()=>{if(st==='bio'){pick=null;show('mob')}else{rm=[];make()}};
 wq.onclick=e=>{if(e.target===wq)wq.style.display='none'}}
function newWorld(bf,bn,rm){curW=WLIST.reduce((a,w)=>Math.max(a,w.id),0)+1;
 WO=Math.random()*400;BS=3;BF='';PC=1;MG=2;HM=bf?{b:bf,x:8,z:8}:null;WS=wsNew({rm});seed=1+Math.floor(Math.random()*2e9);clearLive();genWorld();
 HB.fill(0);CNT.fill(0);for(let i=0;i<9;i++)refresh(i);
 CHESTS={};bedPt=null;qLoad(null);spawnPt(bf);wSpawn=[p.x,p.z];yaw=pitch=0;hp=food=20;dead=false;fly=false;document.body.classList.remove("fly");shownStats="";tod=PER*.12;
 saveGame();play();say('🌍 Новый мир создан!'+(bn?' Ты в биоме: '+bn:'')+(rm&&rm.length?' Убрано мобов: '+rm.length:''))}
