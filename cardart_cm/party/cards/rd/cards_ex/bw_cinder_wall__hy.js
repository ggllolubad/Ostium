'use strict';
// Cinder Wall (exhaust set). Chain: what has burnt (his exhausted cards) lies as cinders -> he has raked them into a
// bank against the foot of the door, a wall of cinder on top of the wall of oak -> he crouches behind it; some of the
// cinders still glow (Block that grows with the exhausted pile).
// Anchor: the door's real foot (R.pts('door')), from which the bank is placed. Layers: him and the door, then the
// bank over the door's foot, then the live cinders and their smoke.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_cinder_wall', { land: [620, 300] }); P.inkDefs(C);
  const pose = { torso: 16, head: 6, thigh_n: -64, shin_n: 84, thigh_f: 28, shin_f: 34, upperarm_f: -14, forearm_f: -6, upperarm_n: -24, forearm_n: -26, hand_n: 36 };
  const o = { at: [400, 430], scale: 1.0, rot: -2, hide: ['mace'] };
  const probe = rigFig(new (require('../kit').Card)('x', { back: false }), 'bulwark', pose, o), door = probe.pts('door');
  const dx0 = Math.min(...door.map(q => q[0])), dx1 = Math.max(...door.map(q => q[0])), foot = Math.max(...door.map(q => q[1]));
  P.ground(C, (dx0 + dx1) / 2, 330);
  K.lit(C, () => rigFig(C, 'bulwark', pose, Object.assign({ filter: 'url(#fig)' }, o)));
  // the bank: heaped highest against the door's face, running out in front of it
  const B = S.ashBank(C, dx0 - 330, dx1 + 360, Math.min(foot, 600) - 4, 118, { live: 8, peak: 0.5 });
  for (const q of B.lives.slice(0, 3)) S.smoke(C, [[q[0], q[1] - 10], [q[0] + 14, q[1] - 70], [q[0] - 8, q[1] - 150], [q[0] + 24, q[1] - 240]], 26, { op: 0.9 });
  return C.svg();
};
