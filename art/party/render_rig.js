// Usage: node render_rig.js <module> <key> [list]   (list = exported array name, default heroes)
// Writes out/rig/<module>_<key>/ : one PNG per draw-order layer (each bound to a bone) + rig.json, and check.png
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
// each layer goes to the page as a file, not through setContent, in a browser with room to work: the largest rulers
// (6 MB of shared defs, 2000 x 1800) crashed the page the other way
const LAUNCH = { args: ['--disable-gpu', '--js-flags=--max-old-space-size=4096'] };
const SS = +process.env.RIG_SS || 1;   // picture px per canvas px (tools/art/figures_dense.py --ss): 2 for figures shown larger than a fight's
async function show(page, svg, tmp) {
  fs.writeFileSync(tmp, svg);
  await page.goto('file://' + tmp);
}
if (process.env.FIG_SURF) require('./engine').Fig.surfDir = process.env.FIG_SURF;   // the surface pass (surf/surf.py)
async function main() {
  const [mod, key, list = 'heroes'] = process.argv.slice(2);
  const D = require('./' + mod);
  const h = D[list].find(q => q.key === key);
  const f = h.build(), W = h.w || 600, H = h.h || 820;
  const dir = `out/rig/${mod}_${key}`; fs.mkdirSync(dir, { recursive: true });
  for (const x of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${x}`);
  const defs = f.sharedDefs() + f.defs.join('\n');
  const runs = f.runs(), layers = [];
  const browser = await chromium.launch(LAUNCH); const page = await browser.newPage({ deviceScaleFactor: SS }); page.setDefaultTimeout(0);   // the largest layers take minutes
  // the figure's own extent (Cole, 2026-12-09: no art cut off by its box): parts drawn past the rig's canvas (a crown, a
  // halo, a raised weapon) get a margin of their own, so the layers hold the whole drawing. Measured on the geometry
  // alone (no defs: nothing is painted from it, and the full defs with every layer at once crashed the largest rulers).
  // The canvas, pivots and ground stay as drawn; rig.json's pad [left, top, right, bottom] says how far the layer
  // images reach past it.
  const flipG = b => h.flip ? `<g transform="translate(${W},0) scale(-1,1)">${b}</g>` : b;
  await page.setViewportSize({ width: W, height: H });
  await show(page, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g id="__all">${flipG(runs.map(r => r.body).join(''))}</g></svg>`, path.resolve(dir, '_measure.svg'));
  const bb = await page.evaluate(() => { const r = document.getElementById('__all').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
  fs.rmSync(path.resolve(dir, '_measure.svg'), { force: true });
  const M = 32, over = v => v > 0.5 ? Math.min(Math.ceil(v), 1300) + M : 0;   // at most 1300 (the Wind-Seller's cord goes 700 up): a half-plane 9000 wide inside a clip (kit_coast2's slate) is no art, and pages 18000 wide take an hour (2026-12-24)
  const pad = [over(-bb[0]), over(-bb[1]), over(bb[2] - W), over(bb[3] - H)];
  const PW = W + pad[0] + pad[2], PH = H + pad[1] + pad[3];
  const wrap = b => `<g transform="translate(${pad[0]},${pad[1]})">${flipG(b)}</g>`;
  const svgOf = b => `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}"><defs>${defs}</defs>${wrap(b)}</svg>`;
  await page.setViewportSize({ width: PW, height: PH });
  const nameOf = z => `${String(z).padStart(2, '0')}_${runs[z].bone}`;
  const fast = !process.env.RIG_SLOW && await require('./layers_fast').shoot(page, { defs, items: runs.map((r, z) => ({ name: nameOf(z), body: wrap(r.body) })), PW, PH, ss: SS, dir })
    .then(() => true, e => { console.error('one page per layer: ' + String(e).split('\n')[0]); return false; });
  await page.setViewportSize({ width: PW, height: PH });
  for (let z = 0; z < runs.length; z++) {
    const name = nameOf(z);
    if (fast) { layers.push({ name, bone: runs[z].bone, z }); continue; }
    await show(page, svgOf(runs[z].body), path.resolve(dir, '_layer.svg'));
    await page.screenshot({ path: `${dir}/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: PW, height: PH } });
    layers.push({ name, bone: runs[z].bone, z });
  }
  fs.rmSync(path.resolve(dir, '_layer.svg'), { force: true });
  // the whole figure from its layers (one page holding every layer's SVG at once crashed on the largest rulers)
  const html = path.resolve(dir, '_check.html');
  fs.writeFileSync(html, `<html><body style="margin:0;background:transparent">${layers.map(l => `<img src="${l.name}.png" style="position:absolute;left:0;top:0;width:${PW}px">`).join('')}</body></html>`);
  await page.goto('file://' + html);
  await page.screenshot({ path: `${dir}/check.png`, omitBackground: true, clip: { x: 0, y: 0, width: PW, height: PH } });
  fs.unlinkSync(html);
  await browser.close();
  const mirror = p => h.flip ? [W - p[0], p[1]] : p;
  const bones = Object.fromEntries(Object.entries(f.joints).map(([k, v]) => [k, { pivot: mirror(v.pivot), parent: v.parent }]));
  const missing = [...new Set(layers.map(l => l.bone))].filter(b => b !== 'root' && !bones[b]);
  fs.writeFileSync(`${dir}/rig.json`, JSON.stringify({ key, module: mod, canvas: [W, H], pad, ss: SS, ground: f.o.groundY, flip: !!h.flip, bones, layers, anim: h.anim }, null, 1));
  console.log(`${key}: ${layers.length} layers, ${Object.keys(bones).length} bones${pad.some(v => v) ? ', pad ' + pad.join(',') : ''}${missing.length ? ', MISSING JOINTS: ' + missing.join(',') : ''}`);
}
main().catch(e => { console.error(e); process.exit(1); });
