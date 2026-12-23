'use strict';
// node rd/render_all.js <id|id@course>...   every card in the hybrid style (HYBRID_STYLE.md): a hand-made card file
// (rd/cards/<id>__hy.js) when there is one, else the hero or object composer by rule. Writes
// build/emblem2/_hybrid/<id>.jpg (560 x 306) and _full/<id>.png, and logs every logic-pass warning to _hybrid/warn.tsv.
// An attuned Elementalist card's course variant is <id>@<course>, written as <id>_<course>.
process.env.RD_STYLE = 'grit';
try { require('module').enableCompileCache('/tmp/ncc'); } catch (e) {} // compiled parts files are kept between runs
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const OUT = process.env.RD_OUT || '/home/claude/ostium/build/emblem2/_hybrid';
const S = require('../samples');
// slot: at most RD_SLOTS (3) renders at once on this machine: a queue, so that each finishes sooner
async function slot() { const D = '/tmp/rslot', N = +(process.env.RD_SLOTS || 3); fs.mkdirSync(D, { recursive: true });
  for (const t0 = Date.now(); Date.now() - t0 < 240000;) { for (let i = 0; i < N; i++) { const f = `${D}/${i}`; try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); const free = () => { try { if (fs.readFileSync(f, 'utf8') === String(process.pid)) fs.unlinkSync(f); } catch (e) {} };
      process.on('exit', free); for (const g of ['SIGINT', 'SIGTERM']) process.on(g, () => { free(); process.exit(1); }); return; }
    catch (e) { try { const q = +fs.readFileSync(f, 'utf8'); if (q) try { process.kill(q, 0); } catch (x) { fs.unlinkSync(f); } } catch (x) {} } }
    await new Promise(r => setTimeout(r, 300 + Math.random() * 300)); } }
(async () => {
  fs.mkdirSync(path.join(OUT, '_full'), { recursive: true });
  const H = require('./hy_heroes'), O = require('./hy_objects');
  await slot();
  const b = await chromium.launch({ args: ['--disable-gpu', '--in-process-gpu', '--num-raster-threads=1'] }), // same pixels as the default, a third less work
    pg = await b.newPage({ viewport: { width: 1120, height: 612 } });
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
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`, { timeout: 300000 });
    const png = path.join(OUT, '_full', name + '.png');
    await pg.screenshot({ timeout: 300000, path: png, clip: { x: 0, y: 0, width: 1120, height: 612 } });
    execFileSync('python3', ['-c', `from PIL import Image; Image.open('${png}').convert('RGB').resize((560,306), Image.LANCZOS).save('${path.join(OUT, name)}.jpg', quality=92)`]);
    fs.appendFileSync(warnF, warns.map(w => name + '\t' + w.replace(/^\s*HY [^:]+: /, '')).join('\n') + (warns.length ? '\n' : ''));
    process.stdout.write(name + (warns.length ? ' (' + warns.length + ' warnings)' : '') + '\n');
  }
  await b.close();
})();
