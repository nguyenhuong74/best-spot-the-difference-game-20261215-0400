# Mirror Harbor — Seven Little Lies

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nguyenhuong74/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/nguyenhuong74/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a sleepy harbour town where the copyist
keeps telling seven little lies per picture. Three hand-drawn canvas scenes —
Dawn Ferry, Night Market and Star Observatory — each hide exactly seven
changed details between the original (panel A) and the copy (panel B): a gull
vanishes, a lantern changes colour, a ringed planet loses its ring.

Click either panel where something changed. Found lies get a gold ring with a
green tick on both pictures, the remaining counter and found-dots track your
progress, and a streak bonus rewards sharp eyes. Wrong taps cost 25 points,
hints (three per scene) pulse around one unfound lie for 40, and beating the
par time earns a speed bonus. Keyboard play is fully supported: arrow keys
move a shared crosshair mirrored on both panels, Enter guesses, H hints,
1–3 switch scenes, R restarts. All art is drawn with canvas paths and every
sound is a Web Audio oscillator — no libraries, no assets, no network.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To rebuild the
hand-in dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?ref=6nfavmbn).
