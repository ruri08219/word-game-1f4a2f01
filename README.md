# word-game-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ruri08219/word-game-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ruri08219/word-game-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

RUNG RUSH — a word-ladder race with a twist on every 3rd rung: turn the START word into the TARGET word in 4-letter steps, changing exactly one letter per rung, each step a real word from the 1,290-word dictionary. Every 3rd rung is a THEME rung — the word must belong to the shown theme (ANIMAL, FOOD, COLOUR, BODY or SKY). 90 seconds on the clock (+10s per finished ladder), 3 hearts for wrong guesses, streak multiplier, 5 ladders to win.

## How to play

- **Goal:** turn the START word into the TARGET word, one letter per step.
  Example: COLD → CORD → WORD → WARD → WARM.
- **Rules:** each step must be a real 4-letter word from the dictionary, and
  differ from the word you stand on by exactly one letter.
- **Twist:** every 3rd rung is a THEME rung — only a word from that theme
  counts. Theme rungs pay +50 bonus points.
- **Score:** 100 pts per rung, +25 per streak step, +250 per finished ladder,
  +10 seconds per finished ladder.
- **Win / lose:** finish 5 ladders to win. Timer hits 0 or hearts hit 0 and
  the game is over — then play again.

## Controls

- Keyboard: type letters, ENTER to climb, BACKSPACE to delete.
- Mouse: tap the on-screen letter keys, ENTER and DEL.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8082 and climb. No network, no build step, no install — plain static files, deterministic seeded ladders. Or hand it in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=e2sxs7f4&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
