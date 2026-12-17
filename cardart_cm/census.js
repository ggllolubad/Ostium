'use strict';
// node census.js [batch...]: run every card file in node only (no browser) and record, per card, the hero figures it
// draws (module, key, hide, only) through card_kit.hero, parts names in hide/only that the figure no longer has, and
// any error (a missing object cut-out shows as ENOENT). Writes census.json.
const fs = require('fs'), path = require('path');
const RD = '/home/claude/cardart_cm/party/cards/rd';
process.env.RD_STYLE = 'grit';
const CK = require('/home/claude/cardart_cm/party/cards/card_kit');
const orig = CK.hero; let cur = null; const bonesOf = {};
CK.hero = function (mod, key, pose = {}, list = 'heroes', o = {}) {
  const r = orig.call(this, mod, key, pose, list, o);
  const id = mod + ':' + key;
  if (!bonesOf[id]) { bonesOf[id] = new Set(r.f.runs().map(x => x.bone)); }
  if (cur) { const miss = [...(o.hide || []), ...(o.only || [])].filter(b => !bonesOf[id].has(b));
    const e = cur.heroes[id] = cur.heroes[id] || { n: 0, missing: [] }; e.n++; for (const m of miss) if (!e.missing.includes(m)) e.missing.push(m); }
  return r;
};
const batches = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(RD).filter(d => /^cards_/.test(d) && d !== 'cards_pr').map(d => d.slice(6));
const out = {};
for (const B of batches) for (const f of fs.readdirSync(path.join(RD, 'cards_' + B)).filter(f => f.endsWith('__hy.js'))) {
  const id = f.slice(0, -7), p = path.join(RD, 'cards_' + B, f);
  cur = out[B + '/' + id] = { heroes: {} }; const t0 = Date.now(); process.stderr.write(B + '/' + id + ' ');
  const warn = console.warn; console.warn = () => {};
  try { delete require.cache[require.resolve(p)]; const m = require(p); if (typeof m === 'function') m(); else cur.err = 'not a function'; }
  catch (e) { cur.err = e.message.split('\n')[0].slice(0, 200); }
  console.warn = warn; cur.ms = Date.now() - t0; process.stderr.write(cur.ms + '\n');
  fs.writeFileSync('/home/claude/cardart_cm/census.json', JSON.stringify(out));
}
cur = null;
fs.writeFileSync('/home/claude/cardart_cm/census.json', JSON.stringify(out, null, 0));
const n = Object.keys(out).length, withHero = Object.values(out).filter(v => Object.keys(v.heroes).length).length, errs = Object.values(out).filter(v => v.err).length;
console.log(`cards ${n}, drawing a hero ${withHero}, errors ${errs}`);
