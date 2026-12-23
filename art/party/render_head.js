// The painted rest pose of a figure, one part of it, at any density: for portraits (tools/art/portraits_from_rig.py).
// Usage: node render_head.js <module> <key> <list> <out.png> <x> <y> <w> <h> <scale>   (box in the script's own units)
// Drawn layer by layer like render_rig.js (one page with every layer at once crashes on large figures), then stacked.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
async function main() {
  const [mod, key, list, out, ...n] = process.argv.slice(2);
  const [x, y, w, h, scale] = n.map(Number);
  const H = require('./' + mod)[list].find(q => q.key === key), f = H.build(), W = H.w || 600;
  const defs = f.sharedDefs() + f.defs.join('\n'), tmp = path.resolve(out + '_parts');
  fs.mkdirSync(tmp, { recursive: true });
  const browser = await chromium.launch({ args: ['--disable-gpu', '--js-flags=--max-old-space-size=4096'] });
  const ctx = await browser.newContext({ viewport: { width: Math.ceil(w), height: Math.ceil(h) }, deviceScaleFactor: scale });
  const page = await ctx.newPage(); page.setDefaultTimeout(0);
  const shot = p => page.screenshot({ path: p, omitBackground: true });
  const runs = f.runs();
  for (let z = 0; z < runs.length; z++) {
    const b = H.flip ? `<g transform="translate(${W},0) scale(-1,1)">${runs[z].body}</g>` : runs[z].body;
    fs.writeFileSync(`${tmp}/l.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w)}" height="${Math.ceil(h)}"><defs>${defs}</defs><g transform="translate(${-x},${-y})">${b}</g></svg>`);
    await page.goto('file://' + `${tmp}/l.svg`);
    await shot(`${tmp}/${z}.png`);
  }
  fs.writeFileSync(`${tmp}/all.html`, `<body style="margin:0;background:transparent">${runs.map((_, z) => `<img src="${z}.png" style="position:absolute;left:0;top:0;width:${Math.ceil(w)}px">`).join('')}</body>`);
  await page.goto('file://' + `${tmp}/all.html`);
  await shot(path.resolve(out));
  await browser.close();
  fs.rmSync(tmp, { recursive: true });
}
main().catch(e => { console.error(e); process.exit(1); });
