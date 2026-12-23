// node build.js   Bundles src/ into ewe-lose.js for index.html, and packs everything into one file, dist/ewe-lose.html
import { buildSync } from 'esbuild'; import fs from 'node:fs';
const o = { bundle: true, minify: true, target: 'es2021', write: false }, read = f => fs.readFileSync(f, 'utf8');
const worker = buildSync({ ...o, entryPoints: ['src/worker.js'] }).outputFiles[0].text;
buildSync({ ...o, write: true, format: 'iife', entryPoints: ['src/main.js'], outfile: 'ewe-lose.js', define: { WORKER: JSON.stringify(worker) } });
const css = read('style.css').replace(/url\((font\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')})`);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/ewe-lose.html', read('index.html').replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`).replace('<script src="ewe-lose.js"></script>', () => `<script>${read('ewe-lose.js').replace(/<\/script/g, '<\\/script')}</script>`));
