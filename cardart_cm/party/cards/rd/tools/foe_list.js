'use strict';
// node tools/foe_list.js <folder> <id>...: build each card's picture without a browser and log (FOE_LOG) which ones draw a
// stock foe. Same choice of source as render_all.js: the card file, else the hero or object composer.
process.env.RD_STYLE = 'grit';
const path = require('path'), fs = require('fs'), R = path.join(__dirname, '..'); process.chdir(R);
const S = require('../../samples'), H = require('../hy_heroes'), O = require('../hy_objects'); console.warn = () => {};
const [dir, ...ids] = process.argv.slice(2);
for (const id of ids) { const h = path.join(R, dir, id + '__hy.js');
  try { if (fs.existsSync(h)) require(h)(); else if (['attack', 'cast', 'block'].includes(S.describe(id).split(' ')[0])) H.heroCard(id, {}); else O.objCard(id, {}); process.stdout.write(id + '\n'); }
  catch (e) { process.stdout.write('FAIL ' + id + ': ' + e.message.split('\n')[0] + '\n'); } }
