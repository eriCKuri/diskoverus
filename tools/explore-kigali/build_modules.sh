#!/bin/sh
# Checks src/modules/world and src/modules/city and packs them into explore/kigali/modules.js (the global MOD that both games use).
cd "$(dirname "$0")/../.." && tsc -p src/tsconfig.json && npx -y esbuild@0.28.2 src/modules/index.ts --bundle --format=iife --global-name=MOD --target=es2020 --minify --charset=utf8 --outfile=explore/kigali/modules.js
