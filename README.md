# Starforge Duel

![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/saya62543-pixel/card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/saya62543-pixel/card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game for the [make.fun bounty "Make the best card game"](https://make.fun/bounty/best-card-game-20261218-0000). It runs offline in a desktop browser from static files — no network requests, no build step, all art drawn in code on a canvas, all sound synthesized with WebAudio.

## The game

You are **Kaia, Lantern Keeper**, duelling **Vex, the Eclipse Herald**, on a lantern-lit forge table under the stars. Four suits — **Ember ▲, Tide ●, Grove ◆, Star ★** — each told apart by colour *and* shape, 24 original cards, two copies each in a 48-card deck.

- **Three lanes.** Play cards from your hand into empty lanes; at end of turn every card strikes the card opposite it, or the hero behind an empty lane. First hero from 20 life to 0 falls.
- **Resonance.** Two or more of your board cards sharing a suit each gain +1 ATK — build a hand around one suit, or spread for answers.
- **Readable opponent.** Vex plays its best trade, completes its own resonances and holds its dragon as a finisher, so its energy tells you what is coming and you can counter the lane it wants.
- **Real decisions every hand:** guards pull attacks, thorns punish them, frost freezes a lane, the Mirror Sage copies what it faces, the Comet Rider flies over the board, and energy grows 1→8 so early tempo trades against late giants.
- Title screen, mid-duel table with both hands, life and energy totals, and victory/defeat screens with confetti or eclipse.

**Controls:** click a card, then a glowing lane (or keys 1–8 to select, Q/W/R for the lane). END TURN button, E, or Enter ends the turn.

## Run it

Serve `game/` with any static server and open `index.html`, or from the repo root:

```
node serve.ts   # http://localhost:8080
```

Hand-in (writes `dossier.json` beside copies of `game/` and `screenshots/`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/` — `cards.js` (suits and the 24-card pool), `state.js` (rules), `ai.js` (Vex), `render.js` (canvas table and cards), `audio.js` (synthesized sound), `main.js` (input and turn flow)
- `main.ts` — hands the game in; `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game: the duel, the title, victory, defeat

MIT licensed.
