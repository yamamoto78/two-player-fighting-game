# Duel Arena — Two-Player Fighting Game

[![Duel Arena](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/yamamoto78/two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/yamamoto78/two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**Duel Arena** is a complete two-player fighting game that runs offline in a
desktop browser from static files. Two original fighters — **Ember, the Ember
Knight** and **Storm, the Storm Rogue** — meet in a dusk arena on one screen.
One round, sixty seconds on the clock: the first fighter whose health reaches
zero loses, and the winner is named on the win screen.

## How to play

Press Enter (or click) on the title screen to fight. Press **R** on the win
screen for a rematch.

| | Player 1 — Ember | Player 2 — Storm |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (hold) | ↓ (hold) |
| Punch | F | K |
| Fireball | G | L |

## The fight

- **Punch** — quick, short reach, a little knockback. Best up close.
- **Fireball** — a slower projectile with long range and a cooldown; it can
  be blocked, but blocking still takes a chip of damage.
- **Block** — hold to shrug off punches and fireballs, shown as a bright
  shield arc. A block only works while you face your opponent.
- **Hit-stop** — clean hits freeze the action for a frame, with hit sparks,
  knockback and a screen shake, so every landed blow reads.
- **Jump** — hop over a fireball or close the distance.
- **Round timer** — sixty seconds; if time runs out, the fighter with more
  health takes the round.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no
network requests, no external assets: the art is drawn on canvas and the hit
sounds are synthesized with WebAudio.

## Screenshots

`?shot=start|play|clash|end&seed=1` stages one frozen, reproducible moment
for screenshots: the title screen, a mid-fight fireball, a clash of punches,
and the win screen.

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `buildDossier`.
- `game/index.html` — the page; `game/src/` holds the game, one job a file:
  `config.js` (numbers and fighters), `input.js` (keyboard),
  `fighters.js` (fighter physics and moves), `combat.js` (hits, blocks,
  projectiles, round end), `render.js` (all canvas drawing),
  `audio.js` (synthesized sounds), `shots.js` (screenshot scenes),
  `main.js` (loop and wiring).
- `screenshots/` — four real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
