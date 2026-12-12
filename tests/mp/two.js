// Multiplayer test: two separate headless Edge browsers act as two phones. Usage: node tests/mp/two.js tests/mp/visit.js
// A scenario gets dev(name) -> {ev, go, until}; it prints PASS/FAIL lines and DONE pass=N fail=M (needs internet for PeerJS).
const {spawn}=require('child_process');const fs=require('fs'),os=require('os'),path=require('path');
const edge=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='file:///'+path.resolve(__dirname,'../../voxelcraft-real.html').split(path.sep).join('/');const procs=[];
async function dev(name){const prof=fs.mkdtempSync(path.join(os.tmpdir(),'vccdp-'));const port=9300+Math.floor(Math.random()*600);
 procs.push(spawn(edge,['--headless=new','--disable-gpu','--user-data-dir='+prof,'--remote-debugging-port='+port,'about:blank']));
 let t;for(let i=0;i<40;i++){try{t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');if(t)break}catch(e){}await sleep(250)}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}
  else if(d.method==='Runtime.consoleAPICalled'){const s=d.params.args.map(a=>a.value??a.description).join(' ');if(/\[net\]/.test(s))console.log('  ['+name+']',s)}
  else if(d.method==='Runtime.exceptionThrown')console.log('  ['+name+' EXC]',d.params.exceptionDetails.exception?.description)};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});return r.result?.result?.value??r.result?.exceptionDetails?.exception?.description};
 const go=async q=>{await send('Page.navigate',{url:BASE+q});await sleep(1000);for(let i=0;i<60;i++){if(await ev("typeof NET!=='undefined'")===true)break;await sleep(500)}};
 const until=async(e,ms=20000)=>{for(let i=0;i<ms/300;i++){if(await ev(e))return true;await sleep(300)}return false};
 return {ev,go,until,send}}
(async()=>{let failed=1;try{const out=[];const L=console.log;console.log=(...a)=>{out.push(a.join(' '));L(...a)};await eval('(async()=>{'+fs.readFileSync(process.argv[2],'utf8')+'})()');failed=out.some(s=>/^FAIL|^DONE pass=0/.test(s))||!out.some(s=>/^DONE/.test(s))?1:0}catch(e){console.log('ERR',e)}
 procs.forEach(p=>p.kill());setTimeout(()=>process.exit(failed),500)})();
