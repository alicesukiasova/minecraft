// js/net.js: friends by nickname (PeerJS): pick your nick, add friends, see who is online and in which world
// Peer id = 'vxc-' + hex(UTF-8(lowercase nick)); since v1.27 a nick is only latin letters and digits (old Russian nicks must be renamed). The PeerJS server refuses an id that is
// already online: that is how a taken nick is found. Each device keeps one secret token (vc_tok): the server gives an id
// back to the same token at once, so a reload or a second tab of the same phone never sees its own nick as "taken".
// Tabs of one browser talk over BroadcastChannel: the tab that goes online takes the nick, the others step aside.
// Test hooks: ?nick=A&friends=B,C (not saved; each test page acts as a separate device).
const NET={peer:null,nick:'',ok:false,fr:[],st:{},cn:{},w:undefined,test:false};
const nk=n=>n.trim().toLowerCase();
const nickId=n=>'vxc-'+[...new TextEncoder().encode(nk(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
const nickOk=n=>/^[A-Za-z0-9]{2,16}$/.test(n.trim());
{const q=new URLSearchParams(location.search);NET.test=q.has('nick');
 if(NET.test){NET.nick=q.get('nick');NET.fr=(q.get('friends')||'').split(',').filter(Boolean)}
 else{NET.nick=LS.get('vc_nick')||'';try{NET.fr=JSON.parse(LS.get('vc_friends')||'[]')}catch(e){NET.fr=[]}}}
const rndTok=()=>Array.from({length:3},()=>Math.random().toString(36).slice(2)).join('').slice(0,24);
NET.tok=NET.test?rndTok():LS.get('vc_tok')||'';if(!NET.tok){NET.tok=rndTok();LS.set('vc_tok',NET.tok)}
NET.bc=!NET.test&&typeof BroadcastChannel!=='undefined'?new BroadcastChannel('vc-net'):null;NET.away=false;
const frSave=()=>{if(!NET.test)LS.set('vc_friends',JSON.stringify(NET.fr))};
// where am I: the name of the open world, or null on the home screen
const myWorld=()=>shown('exitScr')?null:((WLIST.find(w=>w.id===curW)||{}).n||'Мир');
function netStart(n,cb){
 if(typeof Peer==='undefined'){cb&&cb(false,'Нет интернета — друзья недоступны');return}
 if(NET.peer){NET.peer.destroy();NET.peer=null;NET.ok=false}
 NET.away=false;const p=new Peer(nickId(n),{token:NET.tok});NET.peer=p;
 const done=(ok,m)=>{if(cb){const f=cb;cb=null;f(ok,m)}};
 p.on('open',()=>{NET.ok=true;if(NET.bc)NET.bc.postMessage({t:'own'});NET.nick=n.trim();console.log('[net] online as '+NET.nick);done(true);frPoll();frUI()});
 p.on('error',e=>{
  if(e.type==='unavailable-id'){console.log('[net] nick taken');p.destroy();if(NET.peer===p){NET.peer=null;NET.ok=false}done(false,'Такой ник уже занят — придумай другой');frUI()}
  else if(e.type==='peer-unavailable'){const id=(String(e.message).match(/vxc-[0-9a-f]+/)||[])[0];const f=NET.fr.find(f=>nickId(f)===id);if(f&&NET.st[nk(f)]){NET.st[nk(f)]=null;frUI()}}
  else done(false,'Не получилось подключиться — проверь интернет')});
 // a hidden tab does not reconnect by itself, so two tabs never fight over the nick
 p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p.disconnected&&document.visibilityState==='visible')p.reconnect()},3000));
 p.on('connection',frConn)}
// one data connection per friend; both sides send {t:'st', nick, w} when it opens and whenever their world changes
function frConn(c){
 c.on('open',()=>c.send({t:'st',nick:NET.nick,w:myWorld()}));
 c.on('data',d=>{if(!d||d.t!=='st'||typeof d.nick!=='string'||!nickOk(d.nick))return;const k=nk(d.nick);c.k=k;NET.cn[k]=c;
  NET.st[k]={w:typeof d.w==='string'?d.w.slice(0,40):null};console.log('[net] '+k+' online, world: '+NET.st[k].w);frUI()});
 c.on('close',()=>{if(c.k&&NET.cn[c.k]===c){delete NET.cn[c.k];NET.st[c.k]=null;console.log('[net] '+c.k+' offline');frUI()}});
 c.on('error',()=>{})}
function frPoll(){if(!NET.ok)return;NET.fr.forEach(f=>{const c=NET.cn[nk(f)];if(c&&c.open)return;frConn(NET.peer.connect(nickId(f),{reliable:true}))})}
setInterval(frPoll,10000);
setInterval(()=>{const w=myWorld();if(w===NET.w)return;NET.w=w;Object.values(NET.cn).forEach(c=>{if(c.open)c.send({t:'st',nick:NET.nick,w})})},1500);
// another tab of this browser went online with our nick: step aside until this tab is looked at again
function netYield(){if(NET.peer){NET.peer.destroy();NET.peer=null}NET.ok=false;NET.away=true;NET.cn={};NET.st={};console.log('[net] nick taken over by another tab');frUI()}
function netBack(){if(!NET.away&&!(NET.peer&&NET.peer.disconnected&&!NET.peer.destroyed))return;
 if(!NET.test)NET.nick=LS.get('vc_nick')||NET.nick;if(nickOk(NET.nick))netAuto(NET.nick)}
if(NET.bc)NET.bc.onmessage=e=>{if(e.data&&e.data.t==='own'&&(NET.peer||NET.away))netYield()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')netBack()});
// ---- the friends corner on the home screen
const frEl=id=>document.getElementById(id);let frMode='',frSel=null;
function frUI(){const row=frEl('frRow');[...row.querySelectorAll('.frF')].forEach(e=>e.remove());
 NET.fr.forEach(f=>{const b=document.createElement('div');b.className='frB frF';const s=NET.st[nk(f)];b.textContent=f+(s?' 🟢':' ⚪');
  b.onclick=e=>{e.stopPropagation();frSel=frSel===f?null:f;frBoxOpen('');frCard()};row.appendChild(b)});
 frEl('frMe').textContent=typeof Peer==='undefined'?'Нет интернета — друзья недоступны':NET.away?'⚠ Игра открыта в другой вкладке. Нажми сюда, чтобы играть с друзьями здесь':NET.nick&&!nickOk(NET.nick)?'⚠ Ник «'+NET.nick+'» больше не подходит — нажми сюда и придумай новый ✏':NET.nick?'Ты: '+NET.nick+(NET.ok?' 🟢 в сети':' ⚪ подключаюсь…')+'  ✏ поменять ник':'';
 frCard()}
function frCard(){const el=frEl('frCard');if(!frSel||!NET.fr.includes(frSel)){el.style.display='none';return}el.style.display='flex';
 const s=NET.st[nk(frSel)];el.querySelector('.t').textContent=frSel+(s?(s.w?' — 🟢 в сети, играет в мире «'+s.w+'»':' — 🟢 в сети, выбирает мир'):' — ⚪ не в сети')}
function frBoxOpen(m){frMode=m;frEl('frBox').style.display=m?'flex':'none';const i=frEl('frIn');i.value='';i.classList.remove('bad');frEl('frErr').textContent='';
 if(m){i.placeholder=m==='me'?'Твой ник':'Ник друга';frEl('frGo').textContent=m==='me'?'✓':'+';
  frEl('frHint').textContent=(m==='me'?(NET.nick?'Новый ник':'Сначала придумай свой ник'):'Напиши ник друга')+' (английские буквы и цифры):';
  if(m==='me'&&nickOk(NET.nick))i.value=NET.nick;setTimeout(()=>i.focus(),50)}}
const frBad=t=>{frEl('frIn').classList.add('bad');frEl('frErr').textContent=t};
frEl('frAdd').onclick=e=>{e.stopPropagation();frSel=null;frCard();const m=NET.nick&&NET.ok?'friend':'me';frBoxOpen(frMode===m?'':m)};
// tap your own nick to change it
frEl('frMe').onclick=e=>{e.stopPropagation();if(typeof Peer==='undefined'||!NET.nick)return;if(NET.away)return netBack();frSel=null;frCard();frBoxOpen(frMode==='me'?'':'me')};
// only latin letters and digits: other characters are removed while typing
frEl('frIn').oninput=()=>{const i=frEl('frIn'),v=i.value.replace(/[^A-Za-z0-9]/g,'');if(v===i.value)return;i.value=v;frBad('Только английские буквы (a–z) и цифры')};
frEl('frGo').onclick=e=>{e.stopPropagation();const i=frEl('frIn'),n=i.value.trim();i.classList.remove('bad');frEl('frErr').textContent='';
 if(!nickOk(n))return frBad('Ник — от 2 до 16 английских букв или цифр');
 if(frMode==='me'){if(NET.ok&&n===NET.nick)return frBoxOpen('');const old=NET.ok?NET.nick:'';
  frEl('frErr').textContent='Проверяю ник…';
  netStart(n,(ok,m)=>{if(!ok){frBad(m);if(old)setTimeout(()=>netAuto(old),500);return}
   const ch=old&&nk(old)!==nk(NET.nick);if(!NET.test)LS.set('vc_nick',NET.nick);frBoxOpen('');
   say('👫 Твой ник: '+NET.nick+(ch?'. Скажи друзьям новый ник!':''))});return}
 if(nk(n)===nk(NET.nick))return frBad('Это твой ник');
 if(NET.fr.some(f=>nk(f)===nk(n)))return frBad('Этот друг уже есть');
 NET.fr.push(n);frSave();frBoxOpen('');frUI();frPoll()};
frEl('frIn').onkeydown=e=>{if(e.key==='Enter')frEl('frGo').click()};
frEl('frDel').onclick=e=>{e.stopPropagation();NET.fr=NET.fr.filter(f=>f!==frSel);frSave();frSel=null;frUI()};
frEl('fr').onclick=e=>e.stopPropagation();
frUI();
// on start, use the saved nick; right after a reload the server may still hold the old id for a few seconds, so retry
function netAuto(n){let tries=0;const go=()=>!(tries&&NET.ok)&&netStart(n,(ok,m)=>{if(ok)return;if(++tries<4&&typeof Peer!=='undefined')setTimeout(go,5000);else frEl('frMe').textContent='⚠ '+m+'  ✏'});go()}
if(NET.nick&&nickOk(NET.nick))netAuto(NET.nick);
