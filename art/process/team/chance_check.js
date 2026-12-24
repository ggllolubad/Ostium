// chance_check.js <old script.js> <name in art/party/worlds, without .js>: do the old and the new drawing of a figure use up equally many chance numbers? 'same': nothing drawn after the change can have moved.
'use strict';
const fs = require('fs'), path = require('path'), W = path.resolve(__dirname, '../../party/worlds') + '/', [old, k] = process.argv.slice(2);
const run = (src, t) => { const p = `${W}__check_${t}_${k}.js`; fs.writeFileSync(p, fs.readFileSync(src)); try { const f = require(p).heroes[0].build(); return [0, 1, 2].map(() => f.r().toFixed(6)).join(); } finally { fs.unlinkSync(p); } };
const a = run(old, 'old'), b = run(`${W}${k}.js`, 'new'); console.log(k, a === b ? 'same' : `DIFFERENT ${a} | ${b}`);
