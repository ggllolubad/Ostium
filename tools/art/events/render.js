'use strict';
// node tools/art/events/render.js [--install] <id>...
// draws each event plate from tools/art/events/plates/<id>.js to build/events/<id>.png (1200 x 1080) and a 600 x 540
// preview; --install also writes assets/art/events/<id>.webp, the file the event page looks for
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(ROOT, 'build/events');
(async () => {
  const args = process.argv.slice(2), install = args.includes('--install'), ids = args.filter(a => !a.startsWith('--'));
  fs.mkdirSync(path.join(OUT, '_svg'), { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 1080 } });
  for (const id of ids) {
    const t0 = Date.now(), mod = path.join(__dirname, 'plates', id + '.js'); delete require.cache[require.resolve(mod)];
    const svg = require(mod)();
    fs.writeFileSync(path.join(OUT, '_svg', id + '.svg'), svg);
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    const png = path.join(OUT, id + '.png');
    await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: 1200, height: 1080 } });
    const dst = install ? path.join(ROOT, 'assets/art/events', id + '.webp') : '';
    if (dst) fs.mkdirSync(path.dirname(dst), { recursive: true });
    execFileSync('python3', ['-c', `from PIL import Image
im = Image.open('${png}').convert('RGB')
im.resize((600, 540), Image.LANCZOS).save('${path.join(OUT, id + '_600.jpg')}', quality=90)
if '${dst}': im.save('${dst}', 'WEBP', quality=88, method=6)`]);
    console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's' + (dst ? ' -> ' + path.relative(ROOT, dst) : ''));
  }
  await b.close();
})();
