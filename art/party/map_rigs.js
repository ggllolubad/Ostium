// Every rig the game holds (data/rigs_li/*.json "source") traced back to the module, exported list and key that draws
// it, for the relight batch (tools/art/relight_all.py). Prints JSON: {source dir: [module, list, key]}.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const want = new Map();
for (const f of fs.readdirSync(path.join(ROOT, 'data', 'rigs_li'))) {
  if (!f.endsWith('.json')) continue;
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rigs_li', f), 'utf8'));
  want.set(j.source.replace(/^rig\//, ''), f.slice(0, -5));
}
const mods = ['dirAC', 'dirAC2', ...fs.readdirSync(path.join(__dirname, 'worlds')).filter(f => /^(world_|hero_|crypt|folk_li|keepers)/.test(f) && f.endsWith('.js')).map(f => 'worlds/' + f.slice(0, -3)),
  ...(fs.existsSync(path.join(__dirname, 'rest')) ? fs.readdirSync(path.join(__dirname, 'rest')).filter(f => f.endsWith('.js') && !f.startsWith('kit_')).map(f => 'rest/' + f.slice(0, -3)) : [])];   // the company at rest by the fire
const out = {};
for (const mod of mods) {
  let D; try { D = require('./' + mod); } catch (e) { console.error('skip', mod, e.message); continue; }
  for (const [list, arr] of Object.entries(D)) {
    if (!Array.isArray(arr)) continue;
    for (const h of arr) {
      if (!h || !h.key || typeof h.build !== 'function') continue;
      const dir = `${mod}_${h.key}`;
      if (want.has(dir) && !out[dir]) out[dir] = [mod, list, h.key];
      for (const el of ['fire', 'frost', 'lightning', 'water', 'toxin', 'void']) if (want.has(dir.replace(new RegExp('_' + el + '$'), '')) && dir.endsWith('_' + el)) out[dir] = [mod, list, h.key];
    }
  }
}
const missing = [...want.keys()].filter(d => !out[d]);
console.error('mapped', Object.keys(out).length, 'missing', missing.length, missing.slice(0, 20).join(' '));
console.log(JSON.stringify(out));
