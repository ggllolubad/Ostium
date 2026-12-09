// Render SVG files to PNG at their own pixel size (chromium), times SCALE if set: node svg_png.js in.svg=out.png [...]
'use strict';
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const a of process.argv.slice(2)) {
    const [svg, png] = a.split('=');
    const src = fs.readFileSync(svg, 'utf8'), m = /width="(\d+)" height="(\d+)"/.exec(src), w = +m[1], h = +m[2];
    const sc = +(process.env.SCALE || 1), pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: sc });
    await pg.goto('file://' + path.resolve(svg)); await pg.waitForTimeout(400);
    await pg.screenshot({ path: png, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } }); await pg.close();
    console.log(png);
  }
  await b.close();
})();
