// Relic icons at the card-object bar (Cole, 2026-12-16: the new relic set at the Ironbound benchmark, then the old 24
// redone to match). Each relic is a solid prop built in rl_defs_*.js with the same builders as the passed card objects
// (fa_core: turned bodies, hoops, slabs, tubes, rivets; fx_real for frost, fire, smoke), drawn alone and cut out on
// transparency. rl_grade.py then grades it (the cards' gritty grade, stains and paper grain inside the object only), adds
// the soft cast shadow and writes the 512 px master and the 128 px game icon.
//
// Run from the staging tree (art/party with tools/art/cards linked in as cards/), symlinks preserved:
//   NODE_PRESERVE_SYMLINKS=1 node --preserve-symlinks --preserve-symlinks-main cards/relics/rl_build.js OUTDIR [id ...]
// Writes OUTDIR/<id>.svg (the object alone, cropped) for every relic def, or only the ids given.
'use strict';
const fs = require('fs'), path = require('path');
require('../float_cards');
const FA = require('../fa_core');
// each batch file loads on its own: a helper's half-saved file must not break another helper's build (it only warns,
// and a requested id that did not load is an error below)
for (const f of fs.readdirSync(__dirname).filter(f => /^rl_defs_.*\.js$/.test(f)).sort()) { try { require('./' + f); } catch (e) { console.error('WARNING: ' + f + ' did not load: ' + e.message.split('\n')[0]); } }
const OUT = path.resolve(process.argv[2] || '/tmp/rl/out');
const only = process.argv.slice(3);
fs.mkdirSync(OUT, { recursive: true });
const ids = Object.keys(FA.TYPES).filter(k => k.startsWith('rl_') && (!only.length || only.includes(k)));
const missing = only.filter(k => !FA.TYPES[k]); if (missing.length) { console.error('ERROR: not defined (its file failed to load?): ' + missing.join(', ')); process.exit(1); }
process.env.CARD_EPIC = process.env.CARD_EPIC ?? '1';
let failed = false;
const cerr = console.error;
for (const id of ids) {
  // a def that throws at draw time is caught inside FA.make and only printed: drop the stale svg first and fail the run,
  // so rl.sh (pipefail) stops before grading an old render
  try { fs.unlinkSync(path.join(OUT, id + '.svg')); } catch (e) {}
  let errs = 0; console.error = (...a) => { errs++; cerr(...a); };
  let svg;
  try { svg = FA.make(id, id); } catch (e) { errs++; cerr('ERROR in ' + id + ': ' + e.message); }
  console.error = cerr;
  if (errs || !svg) { cerr('ERROR: ' + id + ' did not draw cleanly; no svg written'); failed = true; continue; }
  // keep the defs and the object layer ('mid', the kObj group, plus 'fxr' effects drawn on it); drop the room and the
  // epic filter's backdrop shadow (the icon gets its own shadow in rl_grade.py)
  const defs = svg.match(/<defs>[\s\S]*?<\/defs>/g).join('')
    .replace(/x="0" y="0" width="1120" height="612"/g, 'x="-300" y="-300" width="1720" height="1212"');   // card-sized filter regions widened to the padded canvas
  const lay = n => { const m = svg.match(new RegExp(`<g data-lay="${n}"[\\s\\S]*?(?=<g data-lay="|</svg>)`)); return m ? m[0] : ''; };
  let body = ['mid', 'fx', 'fxr'].map(lay).join('');
  body = body.replace(/ filter="url\(#k(Epic|Drop)\)"/g, '');
  // a canvas padded 300 px all round the card, so nothing the object reaches is cut off before it is cropped
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1212" viewBox="-300 -300 1720 1212">${defs}${body}</svg>`;
  fs.writeFileSync(path.join(OUT, id + '.svg'), out);
  console.log(id, out.length);
}
if (failed) process.exit(1);
