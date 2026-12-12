const r=Math.floor(Math.random()*1e5),hn='host'+r,gn='guest'+r;let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?pass++:fail++};
const H=await dev('H'),G=await dev('G');
await H.go(`?nick=${hn}&friends=${gn}`);await G.go(`?nick=${gn}&friends=${hn}`);
// guest has an own world first, to check it stays untouched
await G.ev(`newWorld('','',[]);put(Math.floor(p.x),40,Math.floor(p.z),5);saveGame();showWorlds();1`);
const gOwn=await G.ev(`localStorage.getItem('vc_'+curW)`);
await H.ev(`newWorld('','',[]);window.MARK=[Math.floor(p.x)+2,40,Math.floor(p.z)];put(...MARK,7);1`);
ok(await G.until(`NET.ok&&NET.st['${hn}']&&NET.st['${hn}'].w`,45000),'guest sees host online in a world');
await G.ev(`[...document.querySelectorAll('.frF')].find(b=>b.textContent.startsWith('${hn}')).click();1`);
ok(await G.ev(`getComputedStyle(frEl('frVisit')).display!=='none'`),'visit button shown');
await G.ev(`frEl('frVisit').click();1`);
ok(await H.until(`frEl('mpAsk').style.display==='flex'`),'host is asked: '+await H.ev(`frEl('mpAskT').textContent`));
await H.ev(`frEl('mpNo').click();1`);
ok(await G.until(`frEl('frVisT').textContent.includes('не пустил')`),'deny shown: '+await G.ev(`frEl('frVisT').textContent`));
await G.ev(`frEl('frVisit').click();1`);await H.until(`frEl('mpAsk').style.display==='flex'`);await H.ev(`frEl('mpYes').click();1`);
ok(await G.until(`NET.guest==='${hn}'`),'guest entered');
const hw=await H.ev(`JSON.stringify([WO,get(...MARK)])`),gw=await G.ev(`JSON.stringify([WO,get(...${'['}${await H.ev('MARK.join(",")')}])])`);
ok(hw===gw,'same world and host block: host '+hw+' guest '+gw);
ok(await G.ev(`!shown('exitScr')&&frEl('pSave').textContent.includes('Выйти из гостей')`),'guest playing, exit button renamed');
ok(await H.ev(`NET.guests.has('${gn}')&&NET.fr.length>=1`),'host has the guest');
await sleep(2000);ok((await H.ev(`JSON.stringify(NET.st['${gn}'])`)).includes('в гостях'),'host sees guest status: '+await H.ev(`JSON.stringify(NET.st['${gn}'])`));
// guest builds and "saves": host world must not be written on the guest
await G.ev(`put(Math.floor(p.x),41,Math.floor(p.z),5);saveGame();1`);
ok(await G.ev(`localStorage.getItem('vc_'+curW)`)===gOwn,'guest own save untouched');
await G.ev(`frEl('pSave').click();1`);
ok(await G.until(`!NET.guest&&shown('exitScr')`),'guest left to own worlds');
ok(await G.ev(`localStorage.getItem('vc_'+curW)`)===gOwn,'own save still the same after leaving');
ok(await H.until(`NET.guests.size===0`),'host knows guest left');
// visit again, then host exits the world: guest is sent home
await G.ev(`[...document.querySelectorAll('.frF')].find(b=>b.textContent.startsWith('${hn}')).click();1`);
await G.ev(`frEl('frVisit').click();1`);await H.until(`frEl('mpAsk').style.display==='flex'`);await H.ev(`frEl('mpYes').click();1`);
ok(await G.until(`NET.guest==='${hn}'`),'second visit');
await H.ev(`frEl('pSave').click();1`);
ok(await G.until(`!NET.guest&&shown('exitScr')`),(await G.ev(`frEl('exitTxt').textContent`)).includes('вышел')&&'host left -> guest home: '+await G.ev(`frEl('exitTxt').textContent`));
console.log(`DONE pass=${pass} fail=${fail}`);
