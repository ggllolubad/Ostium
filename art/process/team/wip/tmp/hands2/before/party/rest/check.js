// Leg lengths of a resting hero against the same hero standing:   node art/party/rest/check.js [id ...]     (no id: every file here). Ends with an error if one is over.
// A thigh or shin seen from the side may be as long as the standing one and no longer (limit 1.05); turned toward us or away it must be shorter. The standing measure is the
// longer of the two legs, since the other is often drawn foreshortened. Arms (upper arm plus forearm, to the wrist) likewise. Every resting figure sets the joints thigh_/shin_/foot_ _n and _f, also under a robe that hides them.
'use strict';
const fs = require('fs'), path = require('path'), LIMIT = 1.05, here = __dirname;
const L = (j, a, b) => j[a] && j[b] ? Math.hypot(j[a].pivot[0] - j[b].pivot[0], j[a].pivot[1] - j[b].pivot[1]) : null;
if (require.main === module) {
const files = fs.readdirSync(here).filter(f => f.endsWith('.js') && !/^(kit_|check|draft)/.test(f)), want = process.argv.slice(2); let bad = 0;
for (const f of files) if (!want.length || want.some(k => fs.readFileSync(path.join(here, f), 'utf8').includes(k.split('__').pop()))) for (const h of require('./' + f).heroes) {
  if (want.length && !want.includes(h.key)) continue;
  const r = h.build().joints, s = h.standing().joints;
  for (const [n, a, b] of [['thigh', 'thigh', 'shin'], ['shin', 'shin', 'foot']]) {
    const S = Math.max(L(s, a + '_n', b + '_n') || 0, L(s, a + '_f', b + '_f') || 0);
    for (const x of ['_n', '_f']) { const q = L(r, a + x, b + x); if (q == null) { console.log(`${h.key} ${n}${x}: NO JOINTS`); bad++; continue; } const k = q / S, o = k > LIMIT; bad += o; console.log(`${h.key} ${n}${x}: ${q.toFixed(0)} against ${S.toFixed(0)} standing = ${k.toFixed(2)}${o ? '   TOO LONG' : ''}`); }
  }
  const arm = (j, x) => { const a = L(j, 'upperarm' + x, 'forearm' + x), b = L(j, 'forearm' + x, 'hand' + x); return a == null || b == null ? null : a + b; }, S = Math.max(arm(s, '_n') || 0, arm(s, '_f') || 0);
  for (const x of ['_n', '_f']) { const q = arm(r, x); if (q == null || !S) { console.log(`${h.key} arm${x}: NO JOINTS`); bad++; continue; } const k = q / S, o = k > LIMIT; bad += o; console.log(`${h.key} arm${x}: ${q.toFixed(0)} against ${S.toFixed(0)} standing = ${k.toFixed(2)}${o ? '   TOO LONG' : ''}`); }
}
process.exit(bad ? 1 : 0);
}
