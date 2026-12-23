// Relight passes for a rig (Cole, 2026-12-07: characters lit by the scene's lights, not their own painted light).
// Usage: node render_rig_lit.js <module> <key> [list]
// Writes out/rig_lit/<module>_<key>/<pass>/NN_<bone>.png for the passes below, the same layers as render_rig.js:
//   flat     the colours, ink and texture with no light (the game's albedo)
//   l r u d  the figure lit from the left, right, top and bottom by a white key over black shadow, hatching and all;
//            tools/art/relight_maps.py turns these into one shading map per layer (how lit each pixel is from each side)
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const PASSES = {
  flat: { flat: true, rim: null },
  l: { light: [-1, 0.0001], keyTint: '#ffffff', shadowTint: '#000000', rim: null },
  r: { light: [1, 0.0001], keyTint: '#ffffff', shadowTint: '#000000', rim: null },
  u: { light: [0.0001, -1], keyTint: '#ffffff', shadowTint: '#000000', rim: null },
  d: { light: [0.0001, 1], keyTint: '#ffffff', shadowTint: '#000000', rim: null },
};
// each layer goes to the page as a file, not through setContent, in a browser with room to work: the largest rulers
// (6 MB of shared defs, 2000 x 1800) crashed the page the other way
const LAUNCH = { args: ['--disable-gpu', '--js-flags=--max-old-space-size=4096'] };
const SS = +process.env.RIG_SS || 1;   // picture px per canvas px (tools/art/figures_dense.py --ss): 2 for figures shown larger than a fight's
async function show(page, svg, tmp) {
  fs.writeFileSync(tmp, svg);
  await page.goto('file://' + tmp);
}
async function main() {
  const [mod, key, list = 'heroes'] = process.argv.slice(2);
  const D = require('./' + mod);
  const { Fig } = require('./engine');
  const h = D[list].find(q => q.key === key);
  const root = `out/rig_lit/${mod}_${key}`;   // the same name as render_rig.js under out/rig
  const browser = await chromium.launch(LAUNCH); let page = null;
  for (const [pass, opts0] of Object.entries(PASSES)) {
    // the passes are named for the page: a mirrored figure is drawn with its light mirrored, so its l pass takes the
    // r light (else the shading map of every flipped figure came out lit from the wrong side)
    const opts = h.flip && opts0.light ? Object.assign({}, opts0, { light: [-opts0.light[0], opts0.light[1]] }) : opts0;
    // passOpts, not forceOpts: modules that relight another's figure (worlds/keepers_yard.js) set forceOpts themselves
    Fig.passOpts = opts;
    let f;
    try { f = h.build(); } finally { Fig.passOpts = null; }
    const W = h.w || 600, H = h.h || 820;
    const dir = `${root}/${pass}`; fs.mkdirSync(dir, { recursive: true });
    for (const x of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${x}`);
    const defs = f.sharedDefs() + f.defs.join('\n');
    // the same margin past the canvas as the painted layers (render_rig.js measures it and keeps it in rig.json)
    const rj = path.resolve(`out/rig/${mod}_${key}/rig.json`), pad = (fs.existsSync(rj) && JSON.parse(fs.readFileSync(rj, 'utf8')).pad) || [0, 0, 0, 0];
    const PW = W + pad[0] + pad[2], PH = H + pad[1] + pad[3];
    const wrap = b => `<g transform="translate(${pad[0]},${pad[1]})">${h.flip ? `<g transform="translate(${W},0) scale(-1,1)">${b}</g>` : b}</g>`;
    const svgOf = b => `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}"><defs>${defs}</defs>${wrap(b)}</svg>`;
    // a fresh page for every pass (one page through all five passes of the largest figures crashed)
    if (page) await page.close();
    page = await browser.newPage({ deviceScaleFactor: SS }); page.setDefaultTimeout(0);   // the largest layers take minutes
    await page.setViewportSize({ width: PW, height: PH });
    const runs = f.runs();
    const nameOf = z => `${String(z).padStart(2, '0')}_${runs[z].bone}`;
    const fast = !process.env.RIG_SLOW && await require('./layers_fast').shoot(page, { defs, items: runs.map((r, z) => ({ name: nameOf(z), body: wrap(r.body) })), PW, PH, ss: SS, dir })
      .then(() => true, e => { console.error('one page per layer: ' + String(e).split('\n')[0]); return false; });
    if (!fast) await page.setViewportSize({ width: PW, height: PH });
    for (let z = 0; !fast && z < runs.length; z++) {
      const name = nameOf(z);
      await show(page, svgOf(runs[z].body), path.resolve(dir, '_layer.svg'));
      await page.screenshot({ path: `${dir}/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: PW, height: PH } });
    }
    fs.rmSync(path.resolve(dir, '_layer.svg'), { force: true });
    console.log(`${key} ${pass}: ${runs.length} layers`);
  }
  fs.writeFileSync(`${root}/passes.json`, JSON.stringify({ key, module: mod, flip: !!h.flip, passes: Object.keys(PASSES), ss: SS }));
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });
