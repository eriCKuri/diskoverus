// Packs google.ts into explore/kigali/gtiles.js. It borrows the three.js that the game has already loaded.
// Needs, in the folder given as the first argument: npm i three@0.128.0 3d-tiles-renderer@0.3.46 esbuild@0.28.2 --legacy-peer-deps
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), lib = path.resolve(process.argv[2] || '.'), { build } = createRequire(lib + '/x.js')('esbuild');
await build({
  entryPoints: [here + '/google.ts'], bundle: true, minify: true, format: 'iife', globalName: 'GTILES', target: 'es2020', charset: 'utf8', outfile: here + '/../../../explore/kigali/gtiles.js', nodePaths: [lib + '/node_modules'],
  banner: { js: '/* 3d-tiles-renderer 0.3.46, Apache-2.0, NASA-AMMOS. three.js loaders r128, MIT. */' },
  plugins: [{ name: 'three', setup(b) { b.onResolve({ filter: /^three$|three\.module\.js$/ }, () => ({ path: 'three', namespace: 'g' })); // r128 has this helper under another roof, so here is a small one of our own
    b.onResolve({ filter: /BufferGeometryUtils\.js$/ }, () => ({ path: 'bgu', namespace: 'u' })); b.onLoad({ filter: /.*/, namespace: 'u' }, () => ({ contents: 'export function estimateBytesUsed(g){let n=0;for(const k in g.attributes)n+=g.attributes[k].array.byteLength;return n+(g.index?g.index.array.byteLength:0)}', loader: 'js' }));
    b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: 'module.exports=globalThis.THREE', loader: 'js' })); } }],
});
