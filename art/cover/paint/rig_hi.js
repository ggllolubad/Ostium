// Hi-res rig layers for store art (art/cover/paint/pose.py): render_rig.js at a device scale. Run from art/party.
// Usage: node ../cover/paint/rig_hi.js <module> <key> <scale> <out dir>
// Writes out/rig/<module>_<key>/ : one PNG per draw-order layer (each bound to a bone) + rig.json, and check.png
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
async function main() {
  const [mod, key, sf = '1', outDir] = process.argv.slice(2); const list = 'heroes'; const SF = +sf;
  const D = require(require('path').join(__dirname, '../../party', mod));
  const h = D[list].find(q => q.key === key);
  // RIG_PAD: a margin round the rig's own canvas (in rig px), so parts drawn past its edge (a crown, a raised arm) are not
  // cut off by it
  const PADR = +(process.env.RIG_PAD || 0);
  const f = h.build(), W0 = h.w || 600, H0 = h.h || 820, W = W0 + 2 * PADR, H = H0 + 2 * PADR;
  const dir = outDir; fs.mkdirSync(dir, { recursive: true });
  for (const x of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${x}`);
  const defs = f.sharedDefs() + f.defs.join('\n');
  const wrap = b => `<g transform="translate(${PADR},${PADR})">${h.flip ? `<g transform="translate(${W0},0) scale(-1,1)">${b}</g>` : b}</g>`;
  const svgOf = b => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${wrap(b)}</svg>`;
  const browser = await chromium.launch(); const page = await browser.newPage({ deviceScaleFactor: SF });
  await page.setViewportSize({ width: W, height: H });
  const runs = f.runs(), layers = [];
  for (let z = 0; z < runs.length; z++) {
    const name = `${String(z).padStart(2, '0')}_${runs[z].bone}`;
    await page.setContent(`<html><body style="margin:0;background:transparent">${svgOf(runs[z].body)}</body></html>`);
    await page.screenshot({ path: `${dir}/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
    layers.push({ name, bone: runs[z].bone, z });
  }
  await page.setContent(`<html><body style="margin:0;background:transparent">${svgOf(runs.map(r => r.body).join(''))}</body></html>`);
  await page.screenshot({ path: `${dir}/check.png`, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  await browser.close();
  const mirror = p => { const q = h.flip ? [W0 - p[0], p[1]] : p; return [q[0] + PADR, q[1] + PADR]; };
  const bones = Object.fromEntries(Object.entries(f.joints).map(([k, v]) => [k, { pivot: mirror(v.pivot), parent: v.parent }]));
  const missing = [...new Set(layers.map(l => l.bone))].filter(b => b !== 'root' && !bones[b]);
  fs.writeFileSync(`${dir}/rig.json`, JSON.stringify({ key, module: mod, sf: SF, canvas: [W, H], ground: (f.o.groundY != null ? f.o.groundY : H0) + PADR, flip: !!h.flip, bones, layers, anim: h.anim }, null, 1));
  console.log(`${key}: ${layers.length} layers, ${Object.keys(bones).length} bones${missing.length ? ', MISSING JOINTS: ' + missing.join(',') : ''}`);
}
main().catch(e => { console.error(e); process.exit(1); });
