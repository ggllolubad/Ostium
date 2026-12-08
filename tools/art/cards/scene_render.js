// Render card scenes (cards/scene_cards.js): node cards/scene_render.js [ids...]  (no ids: all of them)
// Each is drawn at 1120 x 612, shot with Chromium and downscaled once (Lanczos) to 560 x 306, as render.js does, into
// build/emblem2/_scene/<id>.jpg (the full-size png beside it in _full).
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const FLOAT = process.argv.includes('-float');   // the object alone on the card's backdrop (float_cards.js)
const OUT = '/home/claude/ostium/build/emblem2/' + (process.env.CARD_EPIC === '1' ? '_epic' : FLOAT ? '_float' : '_scene');
(async () => {
  const SCN0 = require(FLOAT ? './float_cards' : './scene_cards'), SCN = Object.fromEntries(Object.entries(SCN0).filter(([k, v]) => typeof v === 'function' && !/^[a-z]+[A-Z]/.test(k) && k !== 'voidHole'));
  const ids = process.argv.slice(2).filter(a => !a.startsWith('-'));
  const list = ids.length ? ids : Object.keys(SCN);
  fs.mkdirSync(path.join(OUT, '_full'), { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 } });
  for (const id of list) {
    const t0 = Date.now(), svg = SCN[id]();
    const f = path.join(OUT, '_full', id.replace(/~/g, '_'));
    fs.writeFileSync(f + '.svg', svg);
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    await pg.screenshot({ path: f + '.png', clip: { x: 0, y: 0, width: 1120, height: 612 } });
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}.png').convert('RGB').resize((560,306), Image.LANCZOS).save('${path.join(OUT, id.replace(/~/g, '_'))}.jpg', quality=92)`]);
    console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
