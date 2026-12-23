// Empaqueta todo en un solo HTML: código, fuentes y estilos. «--serve» lo recompila y sirve en http://localhost:5173
import { build } from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
const f = (fam, w, file) =>
  `@font-face{font-family:"${fam}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}) format("woff2")}`;
export async function make() {
  const r = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    minify: !process.argv.includes('--claro'),
    format: 'esm',
    target: 'es2022',
    write: false,
    legalComments: 'none',
  });
  const bar = 'node_modules/@fontsource/barlow/files/barlow-latin-',
    con = 'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-';
  const fonts = [
    [500, 500],
    [600, 600],
    [700, 700],
  ]
    .map(([w]) => f('Barlow', w, `${bar}${w}-normal.woff2`))
    .concat(
      [600, 700].map(w => f('Barlow Condensed', w, `${con}${w}-normal.woff2`)),
      f('DSEG', 400, 'node_modules/dseg/fonts/DSEG7-Classic/DSEG7Classic-Bold.woff2'),
    )
    .join('');
  const html = fs
    .readFileSync('index.template.html', 'utf8')
    .replace('/*FONTS*/', () => fonts)
    .replace('/*JS*/', () => r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync('dist/index.html', html);
  fs.writeFileSync('dist/.nojekyll', '');
  console.log(`dist/index.html · ${(html.length / 1024).toFixed(0)} KB`);
}
await make();
if (process.argv.includes('--serve'))
  http
    .createServer(async (q, s) => {
      try {
        await make();
        s.setHeader('content-type', 'text/html; charset=utf-8');
        s.end(fs.readFileSync('dist/index.html'));
      } catch (e) {
        s.end('<pre>' + e.message);
      }
    })
    .listen(5173, () => console.log('http://localhost:5173'));
