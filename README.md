# emberfall-relics

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rixie712/emberfall-relics/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rixie712/emberfall-relics/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

🔥 **Emberfall Relics** — a complete roguelike deckbuilder for the desktop
browser. You are the Lantern Keeper climbing the burning Emberfall Spire:
choose your path up an 8-floor room map, fight enemies whose intents are
telegraphed above their heads, and build your deck card by card until the
Pyre Warden ends your run on floor 8 — or you end his.

- 🂠 A real deck: draw pile, hand, discard, exhaust, 25 card types with
  costs, rarities, multi-hit, AoE, poison, weak, vulnerable, strength, thorns
- ⚡ Energy counter, block, and big readable HUD in every screen
- 👹 8 enemy types with visible intents (attack / defend / empower / weaken)
- 🗺 Branching room map: battles, elites, rests, shops, events, boss
- 🏆 Card rewards, gold, 6 relics from elites, shop, events, win/lose screens
- 🤖 Auto-play turn button (demo bot) plus full mouse + keyboard play
- 🔊 All sound synthesized with WebAudio — no files, no network, fully offline

## Play it

```sh
node serve.ts
# then open http://localhost:8080
```

Click cards to play them, click an enemy to target it, or use keys
`1`–`9` to play and `E` to end your turn. The game is plain static files
under `game/` — any static server works.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
