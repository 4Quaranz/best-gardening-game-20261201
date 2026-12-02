# Kebun Empat Musim — Four-Season Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/4Quaranz/best-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/4Quaranz/best-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser from its own files — no network request, keyboard and mouse. Built for make.fun's **best-gardening-game-20261201-2200** bounty ($100, top 50 share the prize).

You are Mira, keeper of a little garden that must survive all four seasons in 28 days. Plant seeds in 24 beds, keep the soil wet with your watering can, pull the weeds, shoo the pests before they eat your crops, and harvest everything before the harvest festival ends. Each crop loves different seasons: carrots grow anywhere, tomatoes love spring and summer, sunflowers stretch through autumn, and pumpkins ripen in autumn and winter. Rain waters everything for free — but a dry bed stops growing, and a hungry pest never waits.

## Play it

Serve `game/` with any static server and open it in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

- **Plant:** pick a seed on the seed shelf (keys 1–4, or click a card) and click an empty bed. Seeds cost coins; buy more with the card's BELI +1 button
- **Water:** pick the watering can (key 5) and click a thirsty bed, or hold Space over it. Crops only grow while the soil is wet; the tank holds 100 and refills at the well (click it, or key R)
- **Harvest:** click a ripe crop (golden sparkles, "SIAP PANEN") to sell it for coins — coins are your score
- **Weeds:** click a weedy bed to pull it (2 energy). **Pests:** click the beetle to shoo it before it eats the crop
- **Days:** a day lasts 75 seconds, or press N to end it early. Sleeping restores 50 energy, watered crops grow overnight, and the season turns every 7 days
- **Festival:** after day 28 the harvest festival closes the game and shows your final coins, harvest and totals
- **Pause:** P · **Mute:** M · **Restart after the festival:** R or click

## How it works

A small original 2D canvas game written for this entry, split by job across files — `config.js` (tuning: crops, seasons, costs), `random.js` (seeded RNG so `?seed=` replays the same garden), `input.js` (keyboard + mouse), `audio.js` (synthesized WebAudio, no audio files), `world.js` (state, beds, seasons, days, weeds, pests, economy), `render.js` (sky, beds, crops at five growth stages, season calendar, shelves, watering-can cursor, title / pause / festival screens), `shots.js` (deterministic staged scenes), `main.js` (fixed-timestep loop, state machine, self-test). The screenshots are real renders of the game's own code in a headless browser: the summer cover with every growth stage, a weed and a pest in frame, the can pouring on a young tomato; spring day 2; a rainy winter day 24 heavy with pumpkins; and the festival screen with its final score. Run `?selftest=1` in the browser for the built-in 13-check play-test.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the playable game as static files (`index.html` + `style.css` + `src/*.js`).
- `screenshots/` — 4 real renders of the game's own code in a browser (cover first).
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `shots.json` — which `?shot=` scene each screenshot was taken from.

## License

MIT — see [LICENSE](LICENSE).
