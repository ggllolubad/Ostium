'use strict';
// The Bone Pouch (repair 2026-12-21). A campaign tent at night. The crow-wife upends a big worn drawstring pouch over a drumhead with both fists -> carved knucklebones
// tumble out and hang for a moment in the lamplight; the Bulwark and the duelist lean in to see how they fall. Anchor: the pouch's mouth over the drum.
// Layers: tent, lamp -> Bulwark, duelist -> her -> drum -> bones -> pouch -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_the_bone_pouch', { land: [600, 260] }), r = PV.rng11(6); O.tent(C, { L: [640, 60] });
  const Bu = W.him(C, { torso: 16, head: 14 }, { at: [96, 420], scale: 1.02, feet: { n: [150, 612], f: [30, 610] } }, { n: { to: [236, 400], open: true, curl: 0.4, bend: 1, len: 1.3 }, f: { to: [190, 440], grip: 40 } }); Bu.draw();
  const Du = U.fit(C, 'duelist', { torso: 20, head: 10, cape: -6 }, { at: [1000, 420], scale: 1.08, mirror: true, hide: ['rapier', 'dagger'] }, { n: [868, 420], f: [940, 456] }); K.lit(C, () => Du.draw(), { dx: 5, dy: 4, rim: '#ffd8a0' });
  const o = { at: [404, 470], scale: 1.32 }, neck = [640, 176], R = O.orac(C, 'oracle_augur', { torso: 10, head: 12 }, o, { n: [604, 262], f: [592, 176], off: [84, -4] }); R.draw({ near: false });
  O.fieldDrum(C, [662, 520], 158); PV.halo(C, [660, 400], 220, 0.5, '#ffd8a0');
  const B = [[656, 340, 20, 1.15], [716, 384, 74, 1.1], [598, 392, -36, 1.15], [662, 430, 118, 1.2], [758, 452, 14, 1.0], [560, 458, 60, 1.0]]; for (const [x, y, a, k] of B) { C.raw(`<path d="M${x - 6},${y - 30}v-26M${x + 8},${y - 34}v-18" stroke="#fff0cc" stroke-width="2.6" opacity="0.45" stroke-linecap="round"/>`); O.knuckle(C, [x, y], a, k, x); } for (const [x, y, a] of [[592, 520, 12], [752, 524, -30], [676, 536, 80]]) O.knuckle(C, [x, y], a, 0.95, x, true);
  O.pouch(C, [664, 118], [650, 306], 92); K.lit(C, () => { R.topN(); R.F.top(['hand_n']); });
  return C.svg();
};
