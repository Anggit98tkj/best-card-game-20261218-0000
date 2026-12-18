# Ember & Tide

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Anggit98tkj/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Anggit98tkj/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An open-hand card duel against Mira, the Tide-Reader. You see every card she
holds and she telegraphs her intent each round, so the game is about reading
and countering, never guessing. Four suits, each with its own colour and
shape: Ember burns Grove, Grove roots Star, Star outshines Tide, Tide douses
Ember. A glowing current suit rotates every round and grants +3, winning a
suit clash grants shield, two wins in a row grant Momentum +2, Sparks burst
for +4, Wards shield you, and you hold three swaps for the whole duel. First
to burn the other's 24 life to zero wins.

## How to play

- Click a card to select it, click it again (or the Play button) to play it.
- Keys 1-5 pick a card, arrow keys move the selection, Enter plays, S swaps
  the selected card for a fresh draw (three swaps per duel).
- Watch Mira's intent: behind on life she strikes with her strongest card,
  ahead she guards with her weakest, level she hunts the current suit.
- Cards of the glowing current suit fight at +3; the suit cycle adds +2 and
  shield. Damage is the power difference, soaked by shield first.

## Run it

Serve the game folder with the bundled tiny server (Node 22):

    node serve.ts

then open http://localhost:8080 in a desktop browser. The game itself is
plain static files under `game/` and plays fully offline. To produce the
make.fun hand-in bundle:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

<sub>Entered on [make.fun](https://make.fun/?ref=e5tq5tyr&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
