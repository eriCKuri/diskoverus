# The game's TypeScript

- `modules/world`: map checks, characters, traffic, camera.
- `modules/city`: the living city. `contracts.ts` holds the shapes (WorldEvent, NPCRole, NPCState, SurfaceQueryResult, RoadSegmentConfig, RegionConfig). `eventBus`, `npcBrain`, `streetProfile`, `enforcement`, `rhythm`, `microEvents`, `surface`, `regions`, `worldTiles`.
- `modules/tiles`: the Google 3D tiles adapter, packed on its own into `explore/kigali/gtiles.js`.
- `modules/gp`: the race.
- `data/rwanda_places.json`: reference places from OpenStreetMap (ODbL). Not from Google, whose terms don't allow keeping its map data.

The game connects to these in `explore/kigali/alive.js` (people, hours, street moments) and `law.js` (cameras, officers, pursuits, sellers and visitors).

Build: `sh tools/explore-kigali/build_modules.sh`, then `python3 ../../tools/explore-kigali/ver.py` from `explore/kigali`.
Tiles adapter: `node src/modules/tiles/build.mjs <folder with the npm packages>` (versions are in that file).

## Turning on Google's 3D tiles
1. In Google Cloud: a project with billing, the Map Tiles API on, and an API key limited to the Map Tiles API and to `https://diskoverus.com/*`. Set a daily quota. This costs money per use.
2. In Netlify: an environment variable `VITE_GOOGLE_MAPS_API_KEY` with that key, and `sh tools/explore-kigali/tiles_key.sh` as (part of) the build command.
3. Publish again. The pause menu then shows "Real 3D view (Google)". Without a key the button doesn't exist and nothing is loaded from Google.
A key used in a browser can be seen by visitors, so the limits in step 1 are what protects it. Never commit it.
Not checked: whether Google has 3D buildings for Kigali. Look at it in Google Earth first.

## Adding a region
1. Add its reference point to `regions` in `data/rwanda_places.json` and its id to `RegionId` in `contracts.ts`.
2. Add it to `REGIONS` in `regions.ts`. `page` is empty for a place inside the city game, or a page address such as `parks.html#akagera`. Use `status: 'planned'` until it's built.
3. In `alive.js`: `REG.register('my_region', { load(){…}, unload(){…} })`. `unload` must clear what `load` made; `MOD.disposeTree(object)` frees meshes. Then `REG.enter('my_region')`. `bugesera_circuit` is the working example.

# src/world/animalFactory.js

First try at Kuri's animal blueprint (28 Dec 2026): animals put together from separate parts. Kuri found them not smooth, so it is
NOT used. The chosen way is one sculpted skin per animal: `tools/explore-kigali/wild/beasts.py` writes `explore/kigali/beasts.json`,
`explore/kigali/park_beasts.js` draws and moves it. Look at them all with `testAnimals.html` in the repo root.
