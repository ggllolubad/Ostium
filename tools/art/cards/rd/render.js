'use strict';
// node rd/render.js <id>...   draws each card from rd/cards/<id>.js to build/emblem2/_redesign/<id>.jpg (560x306)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const OUT = '/home/claude/ostium/build/emblem2/_redesign' + (process.env.RD_STYLE === 'grit' ? '_grit' : '');
(async () => {
  fs.mkdirSync(path.join(OUT, '_full'), { recursive: true });
  const ids = process.argv.slice(2);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 } });
  for (const id of ids) {
    const t0 = Date.now(); const mod = path.join(__dirname, 'cards', id + '.js'); delete require.cache[require.resolve(mod)];
    const svg = require(mod)();
    fs.writeFileSync(path.join(OUT, '_full', id + '.svg'), svg);
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    const png = path.join(OUT, '_full', id + '.png');
    await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: 1120, height: 612 } });
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').resize((560,306), Image.LANCZOS).save('${path.join(OUT, id)}.jpg', quality=92)`]);
    console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
