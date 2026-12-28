# src/modules/world

The source for `explore/kigali/modules.js`, which the city and the parks both load as `MOD`.
Build: `sh tools/explore-kigali/build_modules.sh`, then `python3 ../../tools/explore-kigali/ver.py` from `explore/kigali`.

# src/world/animalFactory.js

First try at Kuri's animal blueprint (28 Dec 2026): animals put together from separate parts. Kuri found them not smooth, so it is
NOT used. The chosen way is one sculpted skin per animal: `tools/explore-kigali/wild/beasts.py` writes `explore/kigali/beasts.json`,
`explore/kigali/park_beasts.js` draws and moves it. Look at them all with `testAnimals.html` in the repo root.
