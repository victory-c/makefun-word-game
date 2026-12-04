# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/victory-c/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/victory-c/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Tumbleword** is a safecracking word game for desktop browsers. Each vault is a row of letter tumblers seen through a window two or three letters tall: every row of the window must spell a word **at the same time**. Turning one tumbler changes a letter in every row at once, so you solve a whole stack of words together, and later vaults add *linked* tumblers that drag their neighbour along.

![Tumbleword in play](screenshots/1-play.jpg)
![A vault cracked](screenshots/3-cracked.jpg)

- **Six vaults, one heist clock.** From a 3-letter piggy bank to the 5-letter Grand Reserve; every crack adds time, and at 0:00 the alarm catches you.
- **Readable feedback on every turn.** A row that spells a word lights green with a lamp, the log calls out rows that light and break, and the toast names each new word.
- **Par and stars.** A breadth-first solver computes every vault's exact par (fewest turns), so ★★★ means a perfect crack.
- **Stethoscope.** Three per heist: gold marks show where a tumbler's code letters sit.
- Any real word opens a row, not only the hidden answer (4,400 hand-written words; vault answers come from the 2,150 most everyday ones).
- Keyboard (arrows / WASD, H, Esc) and mouse (click, ▲▼ buttons, scroll wheel). Sounds are synthesised live; no assets, no network, no build step.

Code map: `game/src/vault.js` (tumbler rules), `builder.js` (vault generation), `solver.js` (par search), `heist.js` (clock, loot, stars), `vault-view.js` / `hud.js` / `screens.js` (drawing), `input.js`, `audio.js`, `shots.js` (the screenshot scenes, `?shot=play&seed=7`).

## Run it

```sh
node serve.ts          # then open http://localhost:8080
# or any static server:  python3 -m http.server -d game 8080
# hand-in (writes game/, screenshots/ and dossier.json):
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=dsps50bd&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
