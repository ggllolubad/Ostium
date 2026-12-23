// Takes the pictures of a rig's layers many at a time (2026-12-23): the layers of a pass are laid side by side on one page, with only
// the definitions they use, and one screenshot is cut into the layer files (split_layers.py). The pictures match one page per
// layer but for grain at some edge pixels; small figures take half the time, large ones four fifths. Used by render_rig.js and render_rig_lit.js; if a sheet fails they fall back to
// one page per layer (RIG_SLOW=1 forces that).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RE = /<(filter|pattern|clipPath|linearGradient|radialGradient|mask|g|path|symbol|image|marker)\b[^>]*\bid="([^"]+)"[^>]*?(\/>|>[\s\S]*?<\/\1>)/g;
function table(defs) { const m = new Map(); let r, n = 0; RE.lastIndex = 0; while ((r = RE.exec(defs))) { m.set(r[2], r[0]); n += r[0].length; } return n > defs.length * 0.98 ? m : null; }
function used(map, body) {   // the definitions a body needs, and what those need, in their own order
  const need = new Set(), q = [body];
  while (q.length) for (const r of q.pop().matchAll(/(?:url\(["']?#|href="#)([^)"']+)/g)) if (map.has(r[1]) && !need.has(r[1])) { need.add(r[1]); q.push(map.get(r[1])); }
  return need;
}
const MAXPX = 14e6, MAXSIDE = 7600;
// items: [{ name, body }] (body already flipped and moved); writes dir/<name>.png, each PW x PH css px at density ss
async function shoot(page, { defs, items, PW, PH, ss, dir }) {
  const map = table(defs), cols = Math.max(1, Math.min(items.length, Math.floor(MAXSIDE / (PW * ss)), Math.ceil(Math.sqrt(MAXPX / (PW * PH * ss * ss)))));
  const rows = Math.max(1, Math.min(Math.floor(MAXSIDE / (PH * ss)), Math.floor(MAXPX / (PW * PH * ss * ss * cols))));
  const n = cols * rows, jobs = [];
  for (let i = 0; i < items.length; i += n) {
    const part = items.slice(i, i + n), c = Math.min(cols, part.length), W = c * PW, H = Math.ceil(part.length / c) * PH;
    let d = defs;
    if (map) { const need = new Set(); for (const p of part) for (const k of used(map, p.body)) need.add(k); d = [...map].filter(([k]) => need.has(k)).map(([, t]) => t).join(''); }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${d}</defs>` +
      part.map((p, k) => `<svg x="${(k % c) * PW}" y="${Math.floor(k / c) * PH}" width="${PW}" height="${PH}" overflow="hidden">${p.body}</svg>`).join('') + '</svg>';
    const tmp = path.resolve(dir, '_sheet.svg'), png = path.resolve(dir, `_sheet${i}.png`);
    fs.writeFileSync(tmp, svg);
    await page.setViewportSize({ width: W, height: H });
    await page.goto('file://' + tmp);
    await page.screenshot({ path: png, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
    fs.unlinkSync(tmp);
    jobs.push({ png, w: Math.round(PW * ss), h: Math.round(PH * ss), cols: c, names: part.map(p => path.resolve(dir, p.name + '.png')) });
  }
  const jf = path.resolve(dir, '_split.json'); fs.writeFileSync(jf, JSON.stringify(jobs));
  execFileSync('python3', [path.join(__dirname, 'split_layers.py'), jf]);
}
module.exports = { shoot };
