> Renamed by Alice: дядя Вано -> дедушка Аршак (bald), дедушка Аршак -> дядя Вано (new villager arshak), Нино -> Алиса, Мариам -> Настя. Below is the old text; vk keys unchanged.

# Manglisi quests, steps 3 and 4: implementation plan

Spec: [docs/quests-plan.md](quests-plan.md) (Alice's approved list, in Russian). The quest ideas, as Alice approved them:

| # | Quest | Idea |
|---|---|---|
| 20 | 🧠 Загадки дедушки | 7 hard riddles in a row |
| 17 | 💧 Родник | find a spring in the hills from Arshak's description |
| 36 | ⛰ Эхо | climb the highest hill near the village |
| 22 | 🐱 Котёнок на дереве | get a kitten down from a tall tree |
| 14 | 🐐 Белла на крыше | the goat climbed onto a roof, build her a staircase |
| 19 | ✨ Светлячки | at night catch 5 fireflies |
| 34 | 🗝 Ключ и ворона | a crow stole a key, chase it |
| 29 | 🕷 Паук в подвале | drive a big spider out of a cellar |
| 16 | 📮 Почта на скорость | deliver 3 letters in 2 minutes ⏱ |
| 15 | 🌉 Мост | build a bridge over the stream behind the village |
| 35 | 🏠 Домик для Беллы | build a shed for the goat |
| 27 | ❤ Картина | lay out a heart of blocks on a house wall |
| 33 | 🌸 Цветы | collect 8 different flowers for Nino's mum |
| 21 | 🌲 Лабиринт | walk a maze of fir trees to the exit |
| 24 | 💎 Пещера под холмом | find a diamond in a dark cave |
| 9 | 💰 Клад Манглиси | a chain of riddles, then dig up the treasure |
| 40 | 👑 Король монстров | final night battle near the village |
| 10 | 🎆 Праздник | fireworks and the title "honorary citizen of Manglisi" |

## Context

The game is a phone-first voxel game in vanilla JS (Three.js r128 from CDN), files loaded by plain `<script src>` in order from [voxelcraft-real.html](../voxelcraft-real.html). Read [CLAUDE.md](../CLAUDE.md) first.

The quest system already exists:
- [js/quest.js](../js/quest.js): the goat quest, `QS` save state, `QN` villager names, `qMob(vk)`, `qGround`, `qMark`, `qSay(who,text,buttons)` / `qBack()` dialogs, `qTap`, `qLoad`.
- [js/quests.js](../js/quests.js): `qDef({...})` quest definitions (see the header comment for the fields), helpers (`qSpot`, `qArea`, `qAsk` riddles, `qObj` / `qPickOne` floating objects, `qRooms`, `qVSpot`, `qFreeAt`, `qVill2`, `qKill`, `qFeedTap`), the engine (`qNext`, `qStat`, `qStart`, `qWin`, `qTalk`, `qChain`), the helper arrow (`qGoal`, `qGuide`, `qMap2`) and the journal (`qJOpen`).
- Read the 15 existing quests there before writing new ones: copy their style (dense one-line code, short English comments, simple Russian in-game text).
- Villager keys (vk): `arsen`, `bald` (дядя Вано), `curly` (Нино), `straight` (Мариам), plus `bella` (goat), `hen0-2`, `frog0-4`. Manglisi villagers are spawned in `natSpawn` in [js/mobs.js](../js/mobs.js) (look for `dv=`), their looks in `buildMob` (look for `vk==='bald'`).
- Village geometry: `buildDacha` in [js/terrain.js](../js/terrain.js). `qV()` = village centre [vx,vz], `qVH()` = ground height. North = -z, east = +x.
- Tests: [tests/quest-animals.js](../tests/quest-animals.js) is the model. Run with `node tests/mp/two.js tests/<file>.js` (opens headless Edge, the game runs at about half speed there). Leftover Edge processes slow everything: kill them with PowerShell, filtering processes whose command line contains `vccdp-`.

## Global Constraints

- All text the player sees is in **simple Russian for a child** (short sentences, emoji welcome). Code and comments in English.
- Plain `<script>` globals, no modules, no npm, no build tools. New quest code goes in a **new file `js/quests2.js`**, loaded right after `js/quests.js` and before `js/main.js` in voxelcraft-real.html (same `?v=1.34` until Task 6). Engine changes go in js/quests.js / js/quest.js.
- Do **not** bump the version (`?v=`) or touch js/versions.js before Task 6.
- Phone first: every quest must be playable with taps and the touch joystick. Talking = tapping a villager; picking things up = walking into them (`qPickOne`) or tapping.
- Old saves must keep working: quest state lives in `QS.a[id]` and must be plain JSON. `qLoad` already drops unknown ids.
- Blocks change only through `put()`. When a quest builds something in the world (cellar, maze, cave, stream, tree), build it once, at `start`, and only on free/natural ground away from houses and the street; remember in the quest state that it was built.
- Monsters: if a quest needs monsters it has `cant:()=>WS.mon?'':'…'`. Quest creatures that are not monsters (kitten, crow, fireflies, the cellar spider) must work even when monsters are off.
- A quest's helper `goal` must always lead somewhere useful; search quests give an area (`r`), not the exact spot.
- This is our own game: no real Minecraft names, textures or characters.
- Every task adds its own test file (below), and before committing **all** of these must pass: `powershell -ExecutionPolicy Bypass -File tests\smoke.ps1` → `SMOKE OK`; `node tests/mp/two.js tests/quest-goat.js`, `tests/quest-village.js`, `tests/quest-animals.js` and every quest test added by earlier tasks → `DONE pass=N fail=0`.
- Commit on the current branch (`quests-step3-4`) at the end of the task. Never push, never merge.

### Who gives what (binding)

Each villager's quests unlock one after another in `QQ` order; new quests are appended after the existing 15, so a villager's new quests come after their old ones.
- `arshak` (new, 👴 Дедушка Аршак): 20 riddles → 17 spring → 36 echo → 29 spider → 15 bridge → 9 treasure
- `arsen`: 14 Bella on the roof → 35 Bella's shed
- `bald`: 34 key and crow → 24 cave → 40 monster king
- `curly`: 22 kitten → 19 fireflies → 33 flowers → 21 maze
- `straight`: 16 speed mail → 27 picture → 10 festival

Quest ids (binding): `griddle` (20), `spring` (17), `echo` (36), `kitten` (22), `roof` (14), `firefly` (19), `crow` (34), `spider` (29), `mail` (16), `bridge` (15), `shed` (35), `heart` (27), `flowers` (33), `maze` (21), `cave` (24), `treasure` (9), `king` (40), `fest` (10).

---

## Task 1: Grandpa Arshak, engine fix, quests 20 / 17 / 36

**New villager `arshak`** — «👴 Дедушка Аршак», for "you help": «дедушке Аршаку».
- Add him to `QN`, `QG`, `QBYE` and wherever villager keys are listed (`qTap`, the mob spawn list in `natSpawn`, minimap ❗).
- He lives in Manglisi: spawn him like `bald` (the `dv` list) and keep him near his big two-storey house (see `qRooms()`: the house at x vx-8..vx-2, z vz-15..vz-11).
- Looks: an old man, clearly different from дядя Вано: white hair and a big white beard, a flat cap, a dark waistcoat. Use `buildMob` like the other `vk` villagers.
- He must also be added to the hint dialogs the goat quest shows before the goat is found (any villager tapped before the goat says "help Arsen").

**Engine fix: blocked quests must not block a villager's chain.** In `qNext(vk)`: a not-done, not-active quest whose `cant()` returns text is skipped if a later quest of the same villager can be given; if every remaining quest is blocked, return the first blocked one (so its `cant` message is still shown). `qStat` (journal) must agree: a skipped blocked quest shows 🔒 with its `cant` text, the next one shows ❗. Keep existing behaviour for `night` otherwise. Add a check for this to the new test (turn `WS.mon` off, finish Vano's quests before `night`, and see that `crow` — which does not exist yet — is not needed: test with a fake extra quest or by checking `qNext('bald')` logic on `night` alone; choose what is testable now and note it in the report).

**20 `griddle` Загадки дедушки** (arshak): 7 hard riddles in a row from a pool of at least 14 (new ones, not Nino's `QZ`), one mistake → start again with new riddles (like `qNino`). Harder than Nino's: logic and word riddles a 9-year-old can still solve. Reward: something good (e.g. a diamond tool).

**17 `spring` Родник** (arshak): Arshak describes where the spring is in words only, using sides of the world and landmarks («иди на север от моего дома, к самому высокому месту рядом, родник бьёт из камня у вершины»). At `start` pick a real spot 30–60 blocks from the village on higher ground and put a small spring there with `put()` (a stone ring with a water block, built once). The helper gives only a big search area (`r` ~20). Walking up to the spring fills «💧 кувшин родниковой воды» (quest state, not an item); bring it to Arshak. Reward e.g. a water bucket item if one exists, else something else useful.

**36 `echo` Эхо** (arshak): at `start` find the highest ground point within 80 blocks of the village (sample a grid, use `qGround`). Goal = that point (no `r`, it is a place you can see). When the player stands within 3 blocks of it and at least at its height, play an echo: «Э-ге-гей!» then the same sound quieter 2–3 times (use `snd`), say a nice line about the view, then return to Arshak. Reward something.

**Test:** `tests/quest-arshak.js` — Arshak spawns; journal shows his quest with ❗ after the goat; all three quests can be finished (answer riddles by clicking the right button — the right answer is the first in your pool list, so the test can read the pool; teleport to the spring and to the echo peak); one wrong riddle answer restarts; saving and loading keeps `QS.d`.

## Task 2: Quests 14 / 22 / 16

**14 `roof` Белла на крыше** (arsen): Bella (`qMob('bella')`) is put on top of a roof she can't come down from (e.g. a house roof across the road; check heights in `buildDacha`). Bella must stay there (like the hide quest pins Mariam with `home`/`hr`) and bleat now and then. The player builds a staircase from blocks and reaches her; tapping Bella when you are next to her on the roof → she jumps down and follows you (`m.fol` like hens/goat) back to her pen (`qPen`). Then talk to Arsen. If Bella is not loaded/near, she should appear on the roof when the player comes close (like other quests handle missing mobs).

**22 `kitten` Котёнок на дереве** (curly): a kitten «🐱 Мурка» sits at the top of a tall tree near the village, 8–12 blocks up. If there is no tall enough tree, grow one at `start` with `put()` (trunk + leaves, built once). The kitten is a small model (boxes, like `qObj` kinds) or a small mob; it meows when you are near. Climb up (build blocks), walk into or tap the kitten → it rides on your shoulder (show it near the camera or just set a state + journal line), bring it to Nino.

**16 `mail` Почта на скорость** (straight): three letters to three different villagers (not Mariam) in 2:00 ⏱. Timer in the journal line and in the helper text. The helper leads to the next addressee; order is free. Time out → letters return, you can try again (like `hide` fails). Win → reward.

**Test:** `tests/quest-roof.js` — all three can be finished; for mail also check that running out of time fails the quest and it can be taken again.

## Task 3: Quests 19 / 34 / 29

**19 `firefly` Светлячки** (curly): only at night (if it is day, the quest still starts but the journal line says «Светлячки прилетят ночью 🌙» and fireflies don't show; there is a bed to skip the day). At night 5 (or more) glowing dots fly slowly over the meadow near the village, wandering and dodging a bit when you come close. Catch = touch them (within ~1.3 blocks). Make them glow (emissive / additive sprite / small point light for at most one of them). Bring the jar «✨ банка светлячков» to Nino.

**34 `crow` Ключ и ворона** (bald): a crow «🐦‍⬛» (box model) carrying a key flies from perch to perch (roofs, trees, fence posts) around the village. When you get within ~3 blocks it caws and flies to the next perch (smooth flight, not a jump). After it has been caught up with 4 times it is tired and drops the key on the ground; pick it up and bring it to Vano. The helper shows the crow's current perch (it can be seen, so no `r`).

**29 `spider` Паук в подвале** (arshak): Arshak's cellar: at `start` dig a small cellar under/next to his house with `put()` (room ~5×5×3 under the ground, a way down: stairs or a ladder block if one exists, a few cobweb-looking blocks if one exists, dark). Inside, a big spider (scale up the existing spider mob, much more HP, named «🕷 Большой паук»). It is a quest creature: it must appear even with monsters off and must not walk out of the cellar. Beat it (`qKill` / `hitMob` already call the quest `kill` hook — check it also works when the mob is not a natural monster). Then tell Arshak.

**Test:** `tests/quest-creatures.js` — all three finished (set the time to night for fireflies; teleport near the crow 4 times; hit the spider until it dies, also with `WS.mon=false`).

## Task 4: Quests 15 / 35 / 27 / 33 (building)

**15 `bridge` Мост** (arshak): there is a stream behind the village that has no bridge. At `start` find water 2–6 blocks wide within ~60 blocks; if there is none, dig a stream at `start` (a 3-wide, 2-deep water channel ~12 long on open ground, built once). Mark the two banks with flags (`qObj` kind `flag`). Done when there is a walkable line of solid blocks from one flag to the other at about water level +1 (check every frame / slow tick), or simply when the player walks from one flag to the other without touching water (choose the one that is reliable; the player can't fly — check `fly`). Then talk to Arshak.

**35 `shed` Домик для Беллы** (arsen): build a shed for Bella next to her pen. Show the plot with 4 corner flags (e.g. 4×4 inside). Done when the plot has walls (most of the border blocks at heights +1 and +2 are solid, with a 1-block gap allowed for the door) and a roof (most blocks over the plot at height +3 or +4 are solid). The journal line shows progress («стены 12 из 16, крыша 5 из 16»). Then Bella goes in and Arsen thanks you.

**27 `heart` Картина** (straight): Mariam shows a picture of a heart (a small pixel heart, e.g. 7×6, in the dialog as emoji squares 🟥⬜). The player builds it from red blocks (any red-ish block: list them, e.g. red wool/concrete/brick if they exist; use names in textures) on the wall of Mariam's house (one marked wall, a flag shows it). Done when the heart pattern is found on that wall in the right place or anywhere on the wall (any offset). Journal shows how many red blocks of the heart are in place.

**33 `flowers` Цветы** (curly): the game has no flower items, so flowers are quest objects (add a `flower` kind to `qObj` with a colour and a simple model: stem + petals). 8 different flowers (different names and colours: ромашка, мак, василёк, колокольчик, тюльпан, одуванчик, фиалка, роза) are scattered 20–70 blocks from the village in different directions; each found flower says its name. The helper shows a big area for the nearest unfound flower. Bring them to Nino («для мамы»).

**Test:** `tests/quest-build.js` — all four finished; the bridge, shed and heart are built by the test with `put()` and the quest must notice them.

## Task 5: Quests 21 / 24 / 9 (big adventures)

**21 `maze` Лабиринт** (curly): at `start` build a fir-tree maze (walls of leaves/log blocks, 3 high so you can't see over; about 15×15 cells is fine, ~31×31 blocks) on flat-ish open ground 30–60 blocks from the village, built once with a proper maze algorithm (every cell reachable, one entrance, one exit). Flying and breaking the walls is cheating: if the player flies inside or breaks a maze block, say «Нечестно! 😜» and teleport back to the entrance. At the exit there is a prize (`qObj` gift). Helper leads to the entrance only; inside it says «Найди выход!».

**24 `cave` Пещера под холмом** (bald): at `start` carve a winding dark tunnel (2 wide, 3 high, 25–40 blocks long, going down) into a hill near the village, built once, with a few side branches that end in dead ends. At the end: a diamond (`qObj` with a gem look, or a diamond ore block if it exists — then it must be mined). No torches inside: the player needs to bring their own. Bring the diamond to Vano.

**9 `treasure` Клад Манглиси** (arshak): a chain of 4 riddles; each answer is a place in the village (e.g. «где плещется вода?» → the pool; «где живёт рогатая?» → Bella's pen; the church/a house/the fountain — use places that exist in `buildDacha`). Each place has a note (`qObj` kind `note`) with the next riddle; go there and walk into it. The last note says where to dig (a spot outside the village, given by sides of the world and steps from a landmark). Dig there (break the ground block at that spot, at most 3 deep) → a chest/treasure appears → reward: lots of good things (gold, diamonds, an egg). Helper: only to the village for riddles; a search area for the dig spot.

**Test:** `tests/quest-adventure.js` — all three finished (walk the maze by teleporting to the exit; check the cheat rule once; mine the diamond / pick it up; solve the treasure chain and break the dig block with `put`).

## Task 6: Finale 40 / 10, version 1.35, docs

**40 `king` Король монстров** (bald): only given when every other quest except `king` and `fest` is done (blocked quests with `cant` count as done for this rule). `cant` when monsters are off. At night (wait for night or sleep), at a marked field next to the village, the King «👑 Король монстров» appears: a big, strong monster (scale up an existing hostile mob, crown on the head, a health bar over him or in the journal line) with waves of 2–3 normal monsters around him. Beat him → reward. If the player dies, the King leaves and the quest can be tried again.

**10 `fest` Праздник** (straight): only when every other quest is done (again, quests blocked by `cant` don't block it, so worlds without monsters can still finish). Mariam invites you to the festival: all villagers gather in the middle of the street, fireworks (particles / coloured sprites flying up and bursting, with sounds) for ~15 s, and each villager says a thank-you line. Title «🏅 Почётный житель Манглиси» shown in the journal header after that. Big reward.

**Version and docs:**
- `?v=1.35` on every `<script>`/`<link>` in voxelcraft-real.html.
- js/versions.js: a new 1.35 entry at the top (the file uses CRLF; insert after the line matching `/const VERS=\[\r?\n/`), in Russian, describing the 18 new quests and дедушка Аршак, short, in the same style as the 1.34 entry.
- Help text in voxelcraft-real.html: mention дедушка Аршак if the help lists villagers.
- docs/quests-plan.md: mark steps 3 and 4 as done.

**Test:** `tests/quest-finale.js` — load a save with every other quest done, King appears at night and can be beaten (hit him until he dies), the festival runs and gives the title; journal shows all quests ✅.
