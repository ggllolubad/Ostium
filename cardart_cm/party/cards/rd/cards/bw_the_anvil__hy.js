'use strict';
// The Anvil (hybrid, legendary): the ironwarden has set his shield on the ground like an anvil and braces behind it; a
// foe's hammer rings off it, and the shock runs back up the haft into the foe, who reels. He does not move. Sparks at
// the point of contact; the recoil goes back along the haft.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('bw_the_anvil', { land: [600, 250] });
  const pose = { torso: 16, head: 6, thigh_n: -56, shin_n: 64, thigh_f: 36, shin_f: 40, upperarm_n: -40, forearm_n: 40, upperarm_f: -4, forearm_f: 0, hand_f: 0 };
  const R = hy.heroProbe(C, 'bulwark_ironwarden', pose, { at: [330, 420], scale: 0.86, hide: ['mace'] });
  const top = R.most('door', [0.2, -1]), face = R.most('door', [1, -0.2]);
  // the foe thrown back by its own blow: the hammer's head still on the shield's face, high up
  const hit = [face[0] + 2, top[1] + 70];
  const m = hy.foe(C, 'rebound', { at: [0, 0], h: 470, weapon: 'hammer', measure: true });
  const F = hy.foe(C, 'rebound', { at: [hit[0] - m.blade[0] + 26, 610], h: 470, weapon: 'hammer' });
  R.draw();
  // the shock back up the haft: ripple marks across it, from the head to the hands
  const hd = F.blade, hn = F.hand, u = S.unit(hd, hn), n = [-u[1], u[0]];
  for (let i = 1; i <= 4; i++) { const p = S.lerp(hd, hn, i / 5); C.line(`M${p[0] + n[0] * 16},${p[1] + n[1] * 16}Q${p[0] + u[0] * 8},${p[1] + u[1] * 8} ${p[0] - n[0] * 16},${p[1] - n[1] * 16}`, { w: 3, col: C.pal[3], op: 0.85 }); }
  C.streaks({ from: hn, dir: u, n: 6, len: 120, spread: 50, col: C.pal[3], op: 0.5 });
  // the ring: arcs off the shield's face where the hammer struck, and the sparks
  for (const r of [40, 66, 92]) C.raw(`<path d="M${hit[0] + 6},${hit[1] - r}A${r},${r} 0 0,1 ${hit[0] + 6},${hit[1] + r}" stroke="${C.pal[3]}" stroke-width="3" fill="none" opacity="${1 - r / 130}"/>`);
  hy.hit(C, [hit[0] + 4, hit[1]], 100, [1, -0.3]);
  return C.svg();
};
