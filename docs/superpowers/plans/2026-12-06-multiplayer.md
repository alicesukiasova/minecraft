# Игра с друзьями (мультиплеер) — план работы

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Игроки находят друг друга по нику и играют вместе в мире хозяина через интернет: общие блоки, игроки, чат, время, мобы, вещи и сундуки.

**Architecture:** Хозяин — главный: его телефон хранит мир и считает воду, пшеницу, мобов, вещи, сундуки; гости шлют ему действия, он применяет и рассылает всем. Связь — PeerJS DataConnection (JSON). Весь сетевой код — в новом блоке `<script>` в конце `voxelcraft-real.html` (видит `let/const` главного скрипта) и вызывается из главного скрипта через маленькие крючки (`put`, `loop`, `drop`, `act`…). Транспорт подменяемый, поэтому тесты гоняют хозяина и гостя в двух iframe без интернета.

**Tech Stack:** один HTML, Three.js r128 (CDN), PeerJS 1.5.4 (CDN), без npm. Тесты — страница `tests/mp-test.html`, запуск через `python -m http.server` + Chrome headless.

**Spec:** [docs/superpowers/specs/2026-12-05-multiplayer-design.md](../specs/2026-12-05-multiplayer-design.md) — исполнитель читает спек целиком перед первой задачей.

## Global Constraints

- Всё в одном файле `voxelcraft-real.html`; без сборщиков и npm. Единственная новая внешняя зависимость: `<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script>`.
- Если PeerJS не загрузился (`typeof Peer==='undefined'`) — одиночная игра работает как раньше, кнопка «👫 С друзьями» показывает «Нет интернета — игра с друзьями недоступна».
- Весь текст в игре — по‑русски. Код и комментарии — по‑английски, в стиле файла.
- Формат сохранений `vcw`, `vc_<id>`, `vc_look`, `vc_pad` не меняется. Новые ключи: `vc_nick` (строка), `vc_friends` (JSON‑массив ников).
- Гость **никогда** не пишет в `vc_<id>`/`vcw` (мир хозяина не сохраняется у гостя).
- Ник: после `trim()` длина 2–16 символов. ID PeerJS = `'vxc-' + hex(UTF-8(nick.trim().toLowerCase()))`.
- До 4 игроков в мире (хозяин + 3 гостя); 4‑й гость получает `deny {why:'full'}`.
- Автосохранение хозяина каждые 60 с, пока мир открыт для друзей.
- Ожидание при обрыве связи — 30 с; таймаут подключения — 10 с.
- Управление пальцами не должно ухудшиться: все новые окна — крупные кнопки, `onpointerdown`/`onclick` как в остальных окнах, с `stopPropagation`.
- После каждой задачи: тесты зелёные → коммит → `git push origin main` (так велит CLAUDE.md). Сломанное не пушить.
- Версия игры: каждая задача добавляет строку в начало массива `VERS` (номер +0.01 от текущего, текст по‑русски, что нового).

## Review Focus

1. **Гость нажал «💾 Сохранить и выйти» или закрыл вкладку** — его собственные миры не тронуты, мир хозяина у него не сохраняется (тест в Task 3).
2. **Блок, поставленный во время генерации нового чанка у гостя или хозяина** — не уходит в сеть (иначе поток тысяч `blk`) (тест в Task 5).
3. **Два гостя одновременно подбирают одну вещь** — вещь достаётся ровно одному, второй ничего не получает, вещь не дублируется (тест в Task 8).
4. **Старый мир Алисы (сохранение `v:2` и старый `vc1`) открывается как раньше** после всех изменений, в том числе мир, открытый для друзей и автосохранённый (тест в Task 5).
5. **Ник с русскими буквами, пробелами по краям и разным регистром** («  Маша », «маша») — один и тот же ID; ник из 1 или 17 символов отклоняется (тест в Task 1).

---

## Файлы

- Modify: `voxelcraft-real.html`
  - `<head>`: подключение PeerJS после Three.js.
  - HTML: окно `#mp` (С друзьями), окно `#mpAsk` (пустить?), значок `#mpBadge`; CSS к ним в существующем `<style>`.
  - Главный скрипт: крючки (по одной строке) в `put`, `loop`, `drop`, `updItems`, `act`, `breakBlock`, `toggleDoor`, `till`, `plant`, `hitMob`, `spawnMob`, `updateMobs`, `natSpawn`, `chestAt`/обработчики сундука, `sendChat`, `saveGame`, `showWorlds`, `daylight`.
  - Новый блок `<script>` после главного: весь код мультиплеера (`// ==== multiplayer ====`).
- Create: `tests/mp-test.html` — тестовая страница: грузит игру в iframe `host` и `guest` (`voxelcraft-real.html?test=1`), соединяет их заглушкой транспорта, пишет результаты в `<pre id="out">` и в конце строку `DONE pass=N fail=M`.
- Create: `tests/run.sh` — запускает сервер и Chrome headless, печатает строки `PASS/FAIL` и `DONE`.

## Как запускать тесты (для всех задач)

```bash
bash tests/run.sh            # все тесты
bash tests/run.sh nick       # только тесты, чьё имя начинается с "nick"
```
Ожидание: последняя строка `DONE pass=N fail=0`. `run.sh` делает: `python -m http.server 8765` в корне репо (в фоне), затем
`"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --use-angle=swiftshader --virtual-time-budget=60000 --dump-dom "http://localhost:8765/tests/mp-test.html?only=$1"`, вырезает содержимое `#out`, гасит сервер, код выхода 1 если есть `FAIL`.

В тестах глобальные переменные игры читаются так: `H.eval('CH')`, функции — `H.put(...)` (`H = host iframe contentWindow`, `G = guest`).

---

### Task 1: Тестовая страница, ник и окно «С друзьями» (без сети)

**Files:**
- Create: `tests/mp-test.html`, `tests/run.sh`
- Modify: `voxelcraft-real.html` (PeerJS `<script>`, `?test=1`, окно `#mp`, кнопка «👫 С друзьями» на экране миров `exitScr`, новый блок `<script>`)

**Interfaces:**
- Produces:
  - Тестовый движок в `mp-test.html`: `test(name, async fn)`, `eq(a,b,msg)`, `ok(v,msg)`, `waitFor(fn, ms=5000)`, `sleep(ms)`, `loadPair(): Promise<{H,G}>`, `loadOne(query): Promise<Window>`. Все iframe одного origin делят один `localStorage`, поэтому при `TEST` `mpSetNick` пишет ник и в `localStorage`, и в `window.TEST_NICK`, а `mpGetNick` сначала читает `window.TEST_NICK`. `loadPair` перед загрузкой удаляет `vc_nick` и `vc_friends`. (два свежих iframe, ждёт `w.mpReady===true`).
  - `?test=1` в игре: `window.TEST=true`; не просит pointer lock, не играет звук, не показывает экран миров при старте.
  - `nickOk(nick:string): boolean`
  - `nickToId(nick:string): string`
  - `mpGetNick(): string` (из `vc_nick`, `''` если нет), `mpSetNick(nick): boolean` (сохраняет, если `nickOk`)
  - `mpFriends(): string[]`, `mpAddFriend(nick): void` (без дублей по `nickToId`, новые — в начало, максимум 20)
  - `mpShow(): void` — открывает окно `#mp`; `mpHide(): void`
  - `window.mpReady=true` в конце блока мультиплеера.

- [ ] **Step 1: Написать `tests/run.sh` и `tests/mp-test.html` с тестами**

```js
test('nick_ok', async()=>{const {H}=await loadPair();
  ok(H.nickOk('Ал'));ok(H.nickOk('  Маша  '));ok(!H.nickOk('А'));ok(!H.nickOk('x'.repeat(17)));ok(!H.nickOk('   '))});
test('nick_id', async()=>{const {H}=await loadPair();
  eq(H.nickToId('  Маша '),H.nickToId('маша'));ok(/^vxc-[0-9a-f]+$/.test(H.nickToId('Маша 1')));eq(H.nickToId('ab'),'vxc-6162')});
test('nick_saved', async()=>{const {H}=await loadPair();
  ok(H.mpSetNick('Алиса'));eq(H.localStorage.getItem('vc_nick'),'Алиса');ok(!H.mpSetNick('A'));eq(H.mpGetNick(),'Алиса')});
test('friends_list', async()=>{const {H}=await loadPair();H.localStorage.removeItem('vc_friends');
  H.mpAddFriend('Маша');H.mpAddFriend('Петя');H.mpAddFriend(' маша ');eq(H.mpFriends().length,2);eq(H.mpFriends()[0].trim().toLowerCase(),'маша')});
test('mp_window', async()=>{const {H}=await loadPair();H.mpShow();ok(H.document.getElementById('mp').style.display!=='none')});
```

- [ ] **Step 2: Запустить — должны упасть**
Run: `bash tests/run.sh` → `FAIL nick_ok ... nickOk is not a function` и т.д.

- [ ] **Step 3: Реализовать функции и окно**
Окно `#mp` (в стиле окна сундука/инвентаря): поле «Мой ник» + «Сохранить», кнопка «🏠 Открыть мой мир для друзей», поле «Ник друга» + «🚪 Зайти в гости», список друзей (тап = заполнить поле и зайти — пока заглушка `say('Скоро!')`), «✖ Закрыть». Кнопка «👫 С друзьями» — на экране миров рядом с кнопками новых миров. Hex от UTF‑8 — через `TextEncoder`.

- [ ] **Step 4: Запустить — все зелёные**
Run: `bash tests/run.sh` → `DONE pass=5 fail=0`. Открыть игру двойным щелчком: одиночная игра работает, кнопка видна.

- [ ] **Step 5: Коммит и пуш**
```bash
git add voxelcraft-real.html tests/ && git commit -m "Multiplayer 1: nick and friends window" && git push origin main
```

---

### Task 2: Регистрация ника в PeerJS и «ник занят»

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `nickToId`, `mpGetNick` (Task 1)
- Produces:
  - `mpPeerFactory: (id:string)=>PeerLike` — по умолчанию `id=>new Peer(id)`; тесты заменяют.
  - `PeerLike`: `on('open'|'error'|'connection'|'disconnected', cb)`, `connect(id,{reliable:true}) => ConnLike`, `destroy()`, `id`. Ошибка занятого ID: `{type:'unavailable-id'}`.
  - `ConnLike`: `peer` (ID другой стороны), `open`, `send(obj)`, `close()`, `on('open'|'data'|'close'|'error', cb)`.
  - `MP` — объект состояния: `{role:'off'|'host'|'guest', peer:PeerLike|null, nick:string, conns:Map<string,{conn,nick,look,ok:boolean}>, hostConn:ConnLike|null, kicked:Set<string>}`.
  - `mpRegister(): Promise<'ok'|'taken'|'error'|'nonick'>` — регистрирует `nickToId(mpGetNick())`; при `'taken'` окно пишет «Ник „<ник>“ сейчас уже занят. Выбери другой ник».
  - В `mp-test.html`: `FakeNet` — общая на оба iframe заглушка: `FakeNet.factory(id)` создаёт `FakePeer`, занятые ID дают `unavailable-id`, `connect` создаёт пару `FakeConn`, доставка асинхронная (`setTimeout 0`), `send` клонирует через `JSON.parse(JSON.stringify())`. `loadPair()` ставит `H.mpPeerFactory=G.mpPeerFactory=FakeNet.factory`.

- [ ] **Step 1: Тесты**
```js
test('reg_ok', async()=>{const {H}=await loadPair();H.mpSetNick('Алиса');eq(await H.mpRegister(),'ok');eq(H.MP.peer.id,H.nickToId('Алиса'))});
test('reg_taken', async()=>{const {H,G}=await loadPair();H.mpSetNick('Маша');G.mpSetNick(' маша ');
  eq(await H.mpRegister(),'ok');eq(await G.mpRegister(),'taken');ok(G.document.getElementById('mp').textContent.includes('занят'))});
test('reg_nonick', async()=>{const {H}=await loadPair();H.localStorage.removeItem('vc_nick');eq(await H.mpRegister(),'nonick')});
```
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать `MP`, `mpPeerFactory`, `mpRegister`** (повторный вызов при уже открытом peer с тем же ID → сразу `'ok'`; при смене ника старый peer `destroy()`). PeerJS‑ошибки `network`/`server-error` → `'error'` и текст «Нет связи. Проверь интернет».
- [ ] **Step 4: `bash tests/run.sh` → все зелёные.** Ручная проверка: две вкладки https://localhost не нужны — открыть игру в двух вкладках Chrome через `python -m http.server`, задать одинаковый ник → во второй «занят».
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 2: register nick, detect taken nick"`.

---

### Task 3: Открыть мир, зайти в гости, «пустить?», получить мир

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `MP`, `mpRegister`, `mpPeerFactory`, `mpAddFriend`
- Produces:
  - `mpOpenWorld(): Promise<boolean>` — хозяин: регистрирует, `MP.role='host'`, слушает `connection`.
  - `mpCloseWorld(): void` — всем `{k:'bye'}`, закрыть соединения, `MP.role='off'`.
  - `mpJoin(friendNick:string): Promise<'ok'|'deny'|'full'|'kicked'|'timeout'|'error'>` — гость: регистрирует свой ник, `connect(nickToId(friendNick))`, шлёт `hello`, ждёт `world` (таймаут 10 с).
  - `mpLeave(why?:string): void` — гость уходит: возвращает свой последний мир (`curW`) из `vc_<curW>` через `applyWorld`, показывает экран миров, `why` — текст в `exitTxt`.
  - `mpAsk(nick:string): Promise<boolean>` — окно `#mpAsk` «<ник> хочет зайти — пустить?» Да/Нет; тесты заменяют.
  - `mpSnapshot(): object` — `{wo,bs,bf,hm,pc,ws,ch:saveChunks(),t:tod,md:mode,cs:CHESTS,sp:[x,y,z] (позиция хозяина), players:[{id,nick,look}]}`.
  - `mpApplySnapshot(s): void` — гость: как `applyWorld`, но инвентарь гостя пустой в выживании, в творческом — как обычно; гость появляется в `s.sp` (+1 по x).
  - `mpSend(conn,msg)`, `mpBroadcast(msg, exceptPeerId?)`, `mpOnData(fromPeerId, msg)` — единая точка разбора по `msg.k`.
  - Сообщения этой задачи: `{k:'hello',look}`, `{k:'deny',why:'no'|'full'|'kicked'}`, `{k:'world',s}`, `{k:'bye'}`. Ник отправителя берётся из `conn.peer` + ник из `hello` принимается, только если `nickToId(hello.nick)===conn.peer`.
  - Если снимок больше 60 000 символов JSON — слать `{k:'wpart',i,n,d}` частями по 60 000 и собрать у гостя.
  - `saveGame()` у гостя (`MP.role==='guest'`) ничего не делает и возвращает `true`; кнопка «💾 Сохранить и выйти» у гостя = «🚪 Выйти из гостей» (`mpLeave()`).

- [ ] **Step 1: Тесты**
```js
test('join_ok', async()=>{const {H,G}=await pairWithNicks('Алиса','Маша');H.mpAsk=async()=>true;
  H.put(5,40,5,4);await H.mpOpenWorld();eq(await G.mpJoin('алиса'),'ok');
  eq(G.MP.role,'guest');eq(G.eval('get(5,40,5)'),4);eq(G.eval('WO'),H.eval('WO'))});
test('join_deny', async()=>{const {H,G}=await pairWithNicks('Алиса','Маша');H.mpAsk=async()=>false;
  await H.mpOpenWorld();eq(await G.mpJoin('Алиса'),'deny');eq(G.MP.role,'off')});
test('join_full', async()=>{const {G4}=await joined4();eq(await G4.mpJoin('Алиса'),'full')});
test('join_nobody', async()=>{const {G}=await pairWithNicks('Алиса','Маша');eq(await G.mpJoin('Никто'),'error')});
test('join_big_world', async()=>{const {H,G}=await pairWithNicks('Алиса','Маша');H.mpAsk=async()=>true;
  for(let x=0;x<200;x++)for(let z=0;z<200;z+=3)H.put(x,30,z,7);await H.mpOpenWorld();eq(await G.mpJoin('Алиса'),'ok');eq(G.eval('get(199,30,198)'),7)});
test('guest_no_save', async()=>{const {H,G}=await pairWithNicks('Алиса','Маша');H.mpAsk=async()=>true;
  const before=G.localStorage.getItem('vc_'+G.eval('curW'));await H.mpOpenWorld();await G.mpJoin('Алиса');
  G.saveGame();eq(G.localStorage.getItem('vc_'+G.eval('curW')),before);G.mpLeave();eq(G.MP.role,'off')});
test('fake_nick_rejected', async()=>{/* G registered as Маша sends hello{nick:'Петя'} — host shows ask with 'Маша' */
  const {H,G}=await pairWithNicks('Алиса','Маша');let asked='';H.mpAsk=async n=>{asked=n;return true};
  await H.mpOpenWorld();G.mpHelloNick='Петя';await G.mpJoin('Алиса');eq(asked,'Маша')});
```
`pairWithNicks(a,b)` — помощник в `mp-test.html`: `loadPair()` + `mpSetNick` у обоих. `joined()`, `joined3()`, `joined4()` — помощники, появляются в этой задаче: хозяин «Алиса» с `mpAsk=async()=>true` и открытым миром, гости уже зашли: `joined()` → «Маша» (G); `joined3()` → ещё «Петя» (G2); `joined4()` → ещё «Катя» (G3) и плюс незашедший iframe G4 с ником «Оля». `G.mpHelloNick` — тестовая подмена ника в `hello` (только при `TEST`).
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.** Кнопки окна `#mp` подключить к `mpOpenWorld`/`mpJoin`; при успехе `mpAddFriend` (у гостя — ник хозяина, у хозяина — ник гостя); значок `#mpBadge` «🌐 N» в углу, пока `role!=='off'`.
- [ ] **Step 4: `bash tests/run.sh` → все зелёные.** Ручная проверка на двух вкладках с настоящим PeerJS: гость видит мир хозяина.
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 3: host opens world, guest joins"`.

---

### Task 4: Видим друг друга

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `mpBroadcast`, `mpOnData`, `MP.conns`
- Produces:
  - `RP: Map<string,{g:THREE.Group,m:object(buildMob result),nick:string,x,y,z,yaw,tx,ty,tz,tyaw}>` — другие игроки (ключ — peer ID).
  - `mpAddPlayer(id,nick,look)`, `mpRemovePlayer(id)`.
  - `mpBuildPlayer(look:{LOOK-объект, avI:number}): mob-like` — строит `buildMob(999)` с чужим видом: временно подменить глобальные `LOOK`/`avI`, построить, вернуть обратно.
  - Ник над головой: `THREE.Sprite` с canvas‑текстом, высота 2.3.
  - `mpTick(dt)` — вызывается в `loop` после `updMe`; шлёт `{k:'pos',x,y,z,yaw,pitch}` не чаще 10 раз/с и только если сдвиг > 0.05 или поворот > 0.02; двигает `RP` к цели (`lerp` с коэффициентом `min(1,dt*10)`); анимирует ноги как в `updMe`.
  - Хозяин пересылает `pos` гостя остальным как `{k:'pos',id,...}`; `{k:'join',id,nick,look}`/`{k:'leave',id}` всем.
  - Точка игрока на мини‑карте (`drawMap`), цвет `#ffd030`.

- [ ] **Step 1: Тесты**
```js
test('see_each_other', async()=>{const {H,G}=await joined();G.eval('p.x+=3;p.z+=2');
  await waitFor(()=>{const r=H.RP.get(G.MP.peer.id);return r&&Math.abs(r.tx-G.eval('p.x'))<.01});
  ok(H.RP.get(G.MP.peer.id).nick==='Маша');ok(G.RP.has(H.MP.peer.id))});
test('three_players', async()=>{const {H,G,G2}=await joined3();await waitFor(()=>G.RP.size===2&&G2.RP.size===2&&H.RP.size===2)});
test('leave_removes', async()=>{const {H,G}=await joined();const id=G.MP.peer.id;G.mpLeave();await waitFor(()=>!H.RP.has(id))});
```
`joined()` / `joined3()` — помощники из Task 3.
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.**
- [ ] **Step 4: Тесты зелёные + ручная проверка: в двух вкладках видно человечка друга с ником, он ходит плавно.**
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 4: see other players"`.

---

### Task 5: Общие блоки и автосохранение хозяина

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `MP`, `mpBroadcast`, `mpOnData`
- Produces:
  - `netMute:number` (счётчик), `netAct:number` (счётчик: «идёт действие игрока»), `netQ:Map<string,[x,y,z,t]>`.
  - Крючок в `put(x,y,z,t)`: если `MP.role==='host' && !netMute` или `MP.role==='guest' && netAct && !netMute` → `netQ.set(x+','+y+','+z,[x,y,z,t])`.
  - `netMute++/--` вокруг тела `genChunk` и `buildVillage` и применения входящих `blk`. `netAct++/--` вокруг `act`, `breakBlock`, `toggleDoor`, `till`, `plant` (через `try/finally`).
  - `mpFlush()` — в `mpTick`: если `netQ` не пуст — `{k:'blk',b:[[x,y,z,t],...]}`; хозяин — всем, гость — хозяину. Хозяин применяет `blk` гостя и рассылает всем, кроме автора.
  - `mpApplyBlocks(b)` — `put` под `netMute` + `rebuildAt` один раз на колонку.
  - У гостя выключены `stepWater`, `growCrops`, `lavaTick` для блоков (урон от лавы гостю остаётся), `natSpawn`, логика `updateMobs` (рисование мобов — в Task 7).
  - Автосохранение: у хозяина `saveGame()` каждые 60 с, пока `role==='host'`, и в `mpCloseWorld`. `showWorlds` у хозяина не закрывает мир.

- [ ] **Step 1: Тесты**
```js
test('blk_guest_to_host', async()=>{const {H,G,G2}=await joined3();G.eval('netAct++;put(10,50,10,5);netAct--');
  await waitFor(()=>H.eval('get(10,50,10)')===5&&G2.eval('get(10,50,10)')===5)});
test('blk_host_to_guest', async()=>{const {H,G}=await joined();H.eval('put(11,50,11,6)');await waitFor(()=>G.eval('get(11,50,11)')===6)});
test('blk_no_echo_storm', async()=>{const {H,G}=await joined();let n=0;H.mpCount=k=>{if(k==='blk')n++};
  G.eval('netAct++;put(12,50,12,5);netAct--');await waitFor(()=>H.eval('get(12,50,12)')===5);await sleep(500);ok(n<=2,'blk messages '+n)});
test('blk_gen_not_sent', async()=>{const {H,G}=await joined();let n=0;H.mpCount=(k,m)=>{if(k==='blk')n+=m.b.length};
  H.eval('p.x+=400');await sleep(2000);ok(n<50,'sent '+n)});
test('guest_water_off', async()=>{const {H,G}=await joined();H.eval('put(20,60,20,9)');
  await waitFor(()=>G.eval('get(20,59,20)')===9,8000) /* water flowed at host, arrived at guest */});
test('autosave_and_old_saves', async()=>{const {H}=await joined();H.eval('put(30,50,30,5)');H.mpAutosaveNow();
  const s=JSON.parse(H.localStorage.getItem('vc_'+H.eval('curW')));eq(s.v,2);H.eval('applyWorld')(s);eq(H.eval('get(30,50,30)'),5)});
test('old_vc1_save_loads', async()=>{const fx=await (await fetch('fixtures/vc1-old.json')).text();
  localStorage.removeItem('vcw');localStorage.setItem('vc1',fx);const W=await loadOne('?test=1');
  eq(JSON.parse(W.localStorage.getItem('vcw')).l[0].n,'Мир 1');eq(W.eval('get(2,20,2)')!==undefined,true);ok(W.localStorage.getItem('vc1')===null)});
```
`H.mpCount(kind,msg)` — тестовый крючок, вызывается при каждой отправке (только при `TEST`). `H.mpAutosaveNow()` — то же, что таймер. Для `old_vc1_save_loads` сохранить фикстуру старого формата в `tests/fixtures/vc1-old.json` (снять с текущей игры: `{r:rle(...)}`‑формат из `loadChunks`).
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.**
- [ ] **Step 4: Тесты зелёные + ручная проверка: строишь/ломаешь в одной вкладке — сразу во второй; вода течёт у обоих одинаково.**
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 5: shared blocks, host autosave"`.

---

### Task 6: Чат, время суток, «Выгнать»

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `mpBroadcast`, `MP.conns`, `MP.kicked`, `mpLeave`
- Produces:
  - `sendChat()`: если `role!=='off'` и не команда — `{k:'chat',s}` (ник добавляет хозяин по `conn.peer`); у всех `say('<ник>: <s>')`, у себя по‑прежнему `say('Ты: '+s)`. Команды `/день` `/ночь` у гостя не работают: `say('Время меняет хозяин мира')`.
  - Хозяин шлёт `{k:'time',t:tod}` раз в 5 с и сразу после `/день`/`/ночь`; гость ставит `tod=t`.
  - Чат‑события: «<ник> зашёл в мир», «<ник> вышел».
  - `mpKick(peerId)` — `{k:'deny',why:'kicked'}`, закрыть соединение, `MP.kicked.add(nickToId(ник))`; повторное `hello` от такого ID → сразу `deny kicked` без `mpAsk`. Гость: `mpLeave('Хозяин попросил тебя выйти')`.
  - В окне `#mp` у хозяина — список гостей с кнопкой «Выгнать» и кнопка «🔒 Закрыть мир для друзей».

- [ ] **Step 1: Тесты**
```js
test('chat_all', async()=>{const {H,G,G2}=await joined3();G.document.getElementById('cin').value='привет';G.sendChat();
  await waitFor(()=>G2.document.getElementById('clog').textContent.includes('Маша: привет')&&H.document.getElementById('clog').textContent.includes('Маша: привет'))});
test('time_sync', async()=>{const {H,G}=await joined();H.eval('tod=PER*.62');H.mpSendTime();await waitFor(()=>Math.abs(G.eval('tod')-H.eval('tod'))<1)});
test('guest_no_time_cmd', async()=>{const {G}=await joined();const t=G.eval('tod');G.document.getElementById('cin').value='/день';G.sendChat();
  ok(G.document.getElementById('clog').textContent.includes('Время меняет хозяин'))});
test('kick', async()=>{const {H,G}=await joined();H.mpAsk=async()=>{throw 'asked again'};H.mpKick(G.MP.peer.id);
  await waitFor(()=>G.MP.role==='off');eq(await G.mpJoin('Алиса'),'kicked')});
```
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.**
- [ ] **Step 4: Тесты зелёные + ручная проверка.**
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 6: chat, time, kick"`.

---

### Task 7: Общие мобы

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `mpBroadcast`, `RP` (позиции гостей), `hitMob`, `spawnMob`, `buildMob`
- Produces:
  - Каждый моб у хозяина получает `m.nid` (растущий счётчик `mobNid`) в `spawnMob`.
  - Хозяин: `{k:'mobAdd',id,i,x,y,z,b}` (b — биом для жителя/голема, как в `spawnMob`), `{k:'mobDel',id,burst:boolean}`, раз в 200 мс `{k:'mobs',a:[[id,x,y,z,yaw,hp],...]}` — мобы в радиусе 64 от любого гостя. Новому гостю после `world` — `mobAdd` всех мобов.
  - Гость: `GM: Map<number,mob>` — модели мобов, плавное движение к цели и анимация ног (вынести анимационную часть `updateMobs` в `animMob(m,dt,moving)` и звать её у обоих).
  - Злые мобы у хозяина выбирают цель: ближайший из `p` и `RP` (замена прямого использования `p` в `updateMobs` на `mobTarget(m)` → `{x,y,z,peerId|null}`). Попадание по гостю → `{k:'hurt',n}` этому гостю; гость зовёт `hurt(n)`.
  - Гость бьёт: `act('break')` попал в моба из `GM` → `{k:'hitMob',id,d:[dx,dy,dz],dm:dmgOf(HB[cur])}`; хозяин применяет через `hitMob`, добыча — общие вещи (Task 8; до Task 8 — как сейчас, у хозяина).
  - Яйцо у гостя → `{k:'spawn',i,x,y,z}`; гость тратит яйцо (`use()`), хозяин `spawnMob`.

- [ ] **Step 1: Тесты**
```js
test('mob_visible', async()=>{const {H,G}=await joined();H.eval('spawnMob(0,p.x+3,p.y,p.z)');await waitFor(()=>G.GM.size>=1)});
test('mob_moves', async()=>{const {H,G}=await joined();H.eval('spawnMob(2,p.x+3,p.y,p.z)');await waitFor(()=>G.GM.size>=1);
  const id=H.eval('mobs[mobs.length-1].nid');H.eval('mobs[mobs.length-1].x+=2');await waitFor(()=>Math.abs(G.GM.get(id).tx-H.eval('mobs[mobs.length-1].x'))<.01)});
test('guest_hits_mob', async()=>{const {H,G}=await joined();H.eval('spawnMob(0,p.x+3,p.y,p.z)');await waitFor(()=>G.GM.size>=1);
  const id=[...G.GM.keys()][0];for(let i=0;i<20;i++)G.mpHitMob(id,[1,0,0],5);await waitFor(()=>!H.eval('mobs').some(m=>m.nid===id)&&!G.GM.has(id))});
test('mob_hurts_guest', async()=>{const {H,G}=await joined();G.eval("setMode('survival');hp=20");H.mpHurt(G.MP.peer.id,3);await waitFor(()=>G.eval('hp')===17)});
test('guest_egg', async()=>{const {H,G}=await joined();const n=H.eval('mobs.length');G.mpSpawn(5,1,40,1);await waitFor(()=>H.eval('mobs.length')===n+1)});
test('guest_no_own_mobs', async()=>{const {G}=await joined();await sleep(3000);eq(G.eval('mobs.length'),0)});
```
`mpHitMob(id,d,dm)`, `mpHurt(peerId,n)`, `mpSpawn(i,x,y,z)` — функции, через которые идут эти сообщения (их же вызывает игра).
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.** Сердечки над мобом у гостя (`heartsTick`) работают по `hp` из `mobs`.
- [ ] **Step 4: Тесты зелёные + ручная проверка: гость видит свинью хозяина, бьёт её, ночью зомби идёт к гостю.**
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 7: shared mobs"`.

---

### Task 8: Общие вещи на земле и сундуки

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: `drop`, `updItems`, `give`, `CHESTS`, `chestAt`, `chDraw`, `mpBroadcast`
- Produces:
  - Вещи: у хозяина `o.nid` (счётчик `itemNid`); `{k:'itemAdd',id,x,y,z,t,n,v:[vx,vy,vz]}`, `{k:'itemDel',id}`. Гость: `drop(...)` при `role==='guest'` не создаёт вещь, а шлёт `{k:'drop',x,y,z,t,n,v}`. Гость рисует вещи из `itemAdd` в `GI: Map<number,item>` (физика падения как у хозяина, локально).
  - Подбор у гостя: вещь рядом → `{k:'take',id}` один раз (флаг `o.asked`); хозяин: если вещь ещё есть — `{k:'got',t,n}` этому гостю + `itemDel` всем; иначе игнор. Гость в `got` зовёт `give(t)` n раз; что не влезло — `{k:'drop',...}` обратно у своих ног. Хозяин подбирает как сейчас + `itemDel` всем.
  - Сундуки: `{k:'chestGet',key}` → `{k:'chest',key,c}`. Гость открывает сундук: окно показывает «…» пока не пришёл `chest`. Любое изменение сундука (обработчики клеток `chGrid`/`chHot`) → `{k:'chest',key,c}` хозяину (гость) или всем (хозяин); хозяин рассылает. Если окно этого сундука открыто — `chDraw()`.
  - Гость не вызывает `chestAt` для генерации добычи (её решает хозяин).
  - Сломанный сундук: хозяин выкидывает вещи (общие), удаляет `CHESTS[key]`, шлёт `{k:'chestDel',key}`.

- [ ] **Step 1: Тесты**
```js
test('item_shared', async()=>{const {H,G}=await joined();H.eval('drop(p.x+5,p.y+1,p.z,4,3)');await waitFor(()=>G.GI.size===1)});
test('guest_drop_shared', async()=>{const {H,G}=await joined();const n=H.eval('items.length');G.eval('drop(p.x+5,p.y+1,p.z+5,4,1)');
  await waitFor(()=>H.eval('items.length')===n+1);eq(G.eval('items.length'),0)});
test('take_once', async()=>{const {H,G,G2}=await joined3();H.eval('drop(p.x+20,p.y+1,p.z,7,1)');await waitFor(()=>G.GI.size===1&&G2.GI.size===1);
  const id=[...G.GI.keys()][0];const c1=G.eval('CNT.reduce((a,b)=>a+b,0)'),c2=G2.eval('CNT.reduce((a,b)=>a+b,0)');
  G.mpTake(id);G2.mpTake(id);await sleep(500);
  eq(G.eval('CNT.reduce((a,b)=>a+b,0)')+G2.eval('CNT.reduce((a,b)=>a+b,0)'),c1+c2+1);eq(H.eval('items').some(o=>o.nid===id),false)});
test('chest_shared', async()=>{const {H,G}=await joined();H.eval("CHESTS['1,40,1']=newChest();CHESTS['1,40,1'][0]=[4,5]");
  G.mpChestGet('1,40,1');await waitFor(()=>G.eval("CHESTS['1,40,1']")?.[0][1]===5);
  G.mpChestSet('1,40,1',[[7,2],...Array(17).fill([0,0])]);await waitFor(()=>H.eval("CHESTS['1,40,1'][0][0]")===7)});
```
`mpTake(id)`, `mpChestGet(key)`, `mpChestSet(key,c)` — функции, через которые идут эти сообщения.
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.** Добыча моба, убитого гостем (Task 7), теперь падает общими вещами автоматически, потому что `drop` у хозяина рассылает `itemAdd`.
- [ ] **Step 4: Тесты зелёные + ручная проверка: гость ломает блок — вещь видят оба, подбирает один; сундук общий.**
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 8: shared items and chests"`.

---

### Task 9: Список друзей, обрывы связи, переподключение, финальная проверка

**Files:** Modify `voxelcraft-real.html`, `tests/mp-test.html`

**Interfaces:**
- Consumes: всё выше
- Produces:
  - Список друзей в окне `#mp`: тап по нику → `mpJoin(ник)`.
  - Обрыв (`close`/`error`/`disconnected` у соединения или peer): гость показывает «Связь потеряна, пробую снова…» и повторяет `mpJoin(хозяин)` каждые 5 с до 30 с; при успехе — без вопроса «пустить?» (хозяин помнит ID в `MP.recent: Map<peerId, time>` 30 с и пускает сам), позиция и инвентарь гостя сохраняются. Через 30 с — `mpLeave('Связь с миром потеряна')`.
  - Хозяин при обрыве гостя: держит его человечка 30 с полупрозрачным, затем `leave`.
  - Хозяин потерял peer‑сервер (`disconnected`): `peer.reconnect()` до 30 с; гости в это время не выкидываются, если их соединения живы.
  - `document.visibilitychange` → при возврате проверить соединение и переподключиться.
  - Хозяин открывает другой мир на экране миров → `mpCloseWorld()` перед `applyWorld`.
  - Записать в `CLAUDE.md` раздел «Игра с друзьями» в 3–5 строк: где код, как запустить тесты (`bash tests/run.sh`), что хозяин — главный.

- [ ] **Step 1: Тесты**
```js
test('reconnect_no_ask', async()=>{const {H,G}=await joined();let asks=0;H.mpAsk=async()=>{asks++;return true};
  FakeNet.dropLink(H.MP.peer.id,G.MP.peer.id);await waitFor(()=>G.MP.role==='guest'&&G.MP.hostConn.open,10000);eq(asks,0)});
test('give_up_after_30s', async()=>{const {H,G}=await joined();G.MP_WAIT=1000;FakeNet.kill(H.MP.peer.id);
  await waitFor(()=>G.MP.role==='off',5000);ok(G.document.getElementById('exitTxt').textContent.includes('потеряна'))});
test('switch_world_closes', async()=>{const {H,G}=await joined();H.mpCloseWorld();await waitFor(()=>G.MP.role==='off')});
test('no_peerjs_single_player', async()=>{const W=await loadOne('?test=1&nopeer=1');ok(W.eval('typeof Peer')==='undefined');
  W.mpShow();ok(W.document.getElementById('mp').textContent.includes('Нет интернета'));W.eval('put(3,40,3,5)');eq(W.eval('get(3,40,3)'),5)});
```
`MP_WAIT` (по умолчанию 30000) — время ожидания; `FakeNet.dropLink(a,b)`, `FakeNet.kill(id)`; `?nopeer=1` при `TEST` не подключает PeerJS; `loadOne(query)` — один iframe.
- [ ] **Step 2: Запустить — падают.**
- [ ] **Step 3: Реализовать.**
- [ ] **Step 4: Все тесты зелёные (`DONE pass=… fail=0`). Ручная проверка с настоящим PeerJS на сайте после пуша: два телефона (или телефон + компьютер) в разных сетях — зайти в гости, построить, побить моба, открыть сундук, свернуть игру на 10 с и вернуться.** Если телефоны в мобильной сети не соединяются — записать это в итог для Алисы (TURN‑сервер — отдельная будущая задача по спеку).
- [ ] **Step 5: Коммит и пуш** — `"Multiplayer 9: friends list, reconnect, docs"`.
