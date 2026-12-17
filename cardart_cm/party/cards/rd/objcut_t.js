'use strict';
// node rd/objcut.js <id>...  the current pipeline's object for each card (float_cards: the fa_k models with their
// element effects), cut out alone on transparency at twice card size, trimmed: build/emblem2/_objcut/<id>.png.
// The hybrid redesign drops these into its action scenes instead of hand-drawn objects.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const OUT = process.env.OC_OUT || '/home/claude/ostium/build/emblem2/_objcut';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const SCN = require('../float_cards');
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 }, deviceScaleFactor: 2 });
  for (const id of process.argv.slice(2)) {
    const svg = SCN[id](), keepFx = process.env.NOFX ? false : true;
    await pg.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await pg.evaluate(keepFx => { const sv = document.querySelector('svg'); const g = document.getElementById('kObj');
      for (const ch of [...sv.children]) { if (ch.tagName === 'defs') continue; const lay = ch.dataset && ch.dataset.lay; ch.style.display = (ch.contains(g) || (keepFx && lay && /fx/.test(lay))) ? '' : 'none'; }
      if (g) g.parentElement.removeAttribute('filter'); }, keepFx);
    const png = path.join(OUT, id + '_raw.png');
    await pg.screenshot({ path: png, omitBackground: true, clip: { x: 0, y: 0, width: 1120, height: 612 } });
    execFileSync('python3', ['-c', `from PIL import Image; im=Image.open('${png}'); bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im.crop(bb).save('${path.join(OUT, id)}.png'); print('${id}', im.size, bb)`], { stdio: 'inherit' });
    fs.unlinkSync(png);
  }
  await b.close();
})();
