'use strict';
// node rd/render_all.js <id|id@course>...   every card in the hybrid style (HYBRID_STYLE.md): a hand-made card file
// (rd/cards/<id>__hy.js) when there is one, else the hero or object composer by rule. Writes
// build/emblem2/_hybrid/<id>.jpg (560 x 306) and _full/<id>.png, and logs every logic-pass warning to _hybrid/warn.tsv.
// An attuned Elementalist card's course variant is <id>@<course>, written as <id>_<course>.
process.env.RD_STYLE = 'grit';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const OUT = process.env.RD_OUT || '/home/claude/ostium/build/emblem2/_hybrid';
const S = require('../samples');
(async () => {
  fs.mkdirSync(path.join(OUT, '_full'), { recursive: true });
  const H = require('./hy_heroes'), O = require('./hy_objects');
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1120, height: 612 } }); pg.setDefaultTimeout(200000);
  const warnF = path.join(OUT, 'warn.tsv'), warns = [];
  const realWarn = console.warn; console.warn = m => { warns.push(m); };
  for (const arg of process.argv.slice(2)) {
    const [id, course] = arg.split('@'), name = course ? `${id}_${course}` : id;
    const hand = path.join(__dirname, process.env.RD_HAND_DIR || 'cards', id + '__hy.js');
    let svg; warns.length = 0;
    try {
      if (!process.env.AUTO && fs.existsSync(hand) && (!course || (delete require.cache[require.resolve(hand)], require(hand).courses))) { delete require.cache[require.resolve(hand)]; svg = require(hand)(course); }
      else if (['attack', 'cast', 'block'].includes(S.describe(id).split(' ')[0])) svg = H.heroCard(id, { course });
      else svg = O.objCard(id, { course });
    } catch (e) { realWarn('FAIL ' + name + ': ' + e.message.split('\n')[0]); continue; }
    fs.writeFileSync(path.join(OUT, '_full', name + '.svg'), svg);
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    const png = path.join(OUT, '_full', name + '.png');
    await pg.screenshot({ path: png, clip: { x: 0, y: 0, width: 1120, height: 612 } });
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').resize((560,306), Image.LANCZOS).save('${path.join(OUT, name)}.jpg', quality=92)`]);
    fs.appendFileSync(warnF, warns.map(w => name + '\t' + w.replace(/^\s*HY [^:]+: /, '')).join('\n') + (warns.length ? '\n' : ''));
    process.stdout.write(name + (warns.length ? ' (' + warns.length + ' warnings)' : '') + '\n');
  }
  await b.close();
})();
