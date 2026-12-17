'use strict';
// The Scourged Hand. Chain: a foe reaches in to lay hold of the bulwark -> his scourged hand (door and mace down) has
// shot out and clamped shut round its forearm -> the iron thorns riveted along his gauntlet's knuckles stand into the
// arm and it bleeds, the blood running down from his grip (every card played on an attacking foe deals his Thorns).
// The foe is placed FROM his fist: its forearm passes through the hand that holds it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_the_scourged_hand', { land: [600, 240] }); P.inkDefs(C);
  const pose = { upperarm_n: -84, forearm_n: 70, hand_n: 4, torso: 6, head: 0, thigh_n: -34, shin_n: 36, thigh_f: 26 };
  const o = { at: [320, 488], scale: 1.12, rot: 0, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const probe = rigFig(new (require('../kit').Card)('x', { back: false }), 'bulwark', pose, o), hb = probe.bbox('hand_n'), fist = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  // the foe first, its reaching forearm through the place his fist will close; then him, so the fist is over the arm
  const F = hy.foeAt(C, 'reach', 'fore', [fist[0] + 4, fist[1] + 2], { h: 500, fit: true, feet: 614 });
  K.lit(C, () => rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o)));
  // the thorns: a row of iron spikes riveted along the top of the knuckles, standing up and forward out of the fist
  const top = probe.pts('hand_n'), bins = {}; for (const q of top) { const k = Math.round(q[0] / 12); if (!bins[k] || q[1] < bins[k][1]) bins[k] = q; }
  const ridge = Object.values(bins).sort((a, b) => a[0] - b[0]).slice(1, -1);
  ridge.filter((_, i) => i % 2 === 0).slice(0, 4).forEach((q, i) => { P.spike(C, [q[0], q[1] + 4], -112 + i * 16, 30); C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1] + 5)}" rx="6.5" ry="5" fill="#5a5c64" stroke="#140a06" stroke-width="2.2"/><circle cx="${f(q[0] - 1.6)}" cy="${f(q[1] + 3.4)}" r="1.6" fill="#d8dce2"/>`); });
  // the blood his grip has drawn from the arm: welling at both sides of the fist and running down
  P.blood(C, [hb[2] + 2, fist[1] + 6], 9, { runs: 2, run: 52, fleck: 2 }); P.blood(C, [fist[0] + 4, hb[3] - 2], 7, { runs: 1, run: 40, fleck: 1 });
  return C.svg();
};
