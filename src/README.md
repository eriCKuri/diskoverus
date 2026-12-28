# src/modules/world

The source for `explore/kigali/modules.js`, which the city and the parks both load as `MOD`.
Build: `sh tools/explore-kigali/build_modules.sh`, then `python3 ../../tools/explore-kigali/ver.py` from `explore/kigali`.

# src/world/animalFactory.js

Animals from Kuri's blueprint of 28 Dec 2026: a plain script for three.js r128 (global `AnimalFactory`), no build step.
Look at them with `testAnimals.html` in the repo root. Not used by the live game yet. `/src/*` is hidden from visitors,
so before the game uses it, copy the file to `explore/kigali/` and run `ver.py`.
