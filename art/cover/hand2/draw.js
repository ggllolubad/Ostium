// Renders the cover's drawn parts to transparent PNGs in cover space (1260 x 1000 times SF, taller by TALL px at the foot).
//   node draw.js <out dir> <part> [<part> ...]      parts: king_back king_body king_eyes hand_l_back hand_l_front hand_r_back hand_r_front
//   king_eyes takes a state: king_eyes@x,y,look,knot=<file name>
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require(require('path').join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'));
const K = require('./king_front'); const LAY = JSON.parse(fs.readFileSync(path.join(__dirname, 'layout.json'), 'utf8')), G = require('./gauntlets')(LAY.left, LAY.right);
const SF = +(process.env.SF || 1), PAD = 240, W = 1260 + 2 * PAD, H = 1000 + 2 * PAD;   // a margin all round, so nothing that moves or is reframed shows a cut edge
(async () => {
  const [dir, ...parts] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SF }); pg.setDefaultTimeout(1200000);
  for (const a of parts) {
    const [spec, name] = a.split('='), [part, st] = spec.split('@'); let f;
    if (part === 'king_back') f = K.back(); else if (part === 'king_body') f = K.body(); else if (part === 'king_eyes') { const [x, y, look, knot] = (st || '0,0,0,0').split(',').map(Number); f = K.eyes({ x, y, look, knot }); } else f = G[part]();
    const s = f.svg(), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-PAD} ${-PAD} ${W} ${H}"><defs>${s.defs}</defs>${s.body}</svg>`;
    if (process.env.SVG) fs.writeFileSync(`${dir}/${name || part}.svg`, svg);
    await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await pg.screenshot({ path: `${dir}/${name || part}.png`, omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } }); console.log(name || part);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
