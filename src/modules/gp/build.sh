#!/bin/sh
# Type-check, then make the one file the game loads.
cd "$(dirname "$0")" && npx -y -p typescript@5 tsc -p . && npx -y esbuild@0.25 index.ts --bundle --format=iife --target=es2019 --jsx-factory=h --minify-syntax --outfile=../../../explore/kigali/gp.js
