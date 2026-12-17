'use strict';
// Salt Spray. Chain: the alchemist flings the scallop of wet sea salt backhand, his near arm out level along the
// cast -> the brine leaves the shell's far rim in one wide flat body, salt crystals flying in it -> it breaks on the
// chest of the foe in front (3 Water) -> and goes on past its shoulder onto the hood of the foe behind it (2 Water).
// Anchors: the shell's foot is in the rig's measured near fist; the brine starts at the far point of the shell's rim
// (a point of the cut-out) and ends on a point of the front foe's outline; the second body ends on the rear foe's crown.
// Layers: rear foe -> front foe -> wet on both (clipped) -> the two bodies of brine, crystals -> the alchemist -> shell -> fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_salt_spray', { land: [770, 270] });
  P.inkDefs(C);
  const FB = hy.foe(C, 'stand', { at: [1010, 612], h: 404, back: true });
  const F = hy.foe(C, 'recoil', { at: [786, 612], h: 446 }), hit = A.lerp2(F.shoulder, F.front, 0.35);
  const scale = 0.9, at = [186, 598 - 262 * scale], base = { torso: 8, head: -2, thigh_f: -16, shin_f: 12, thigh_n: 14, shin_n: 4, upperarm_f: 150, forearm_f: 30 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const best = A.reach(C, base, 'n', [at[0] + 176, at[1] - 150], o, { ua: [-180, 180, 4], fa: [-150, 40, 4] });
  const R = A.hero(C, best.pose, o), fist = R.fist('n');
  const id = 'al_salt_spray', H = A.hold(C, id, [110, 1000], [620, 330], fist, -10, 116, { skip: true }), rimP = H.at([960, 250]);
  A.drench(C, F, [hit[0] + 46, hit[1] - 20], 120, { runs: 4, drips: 1, wide: 0.9 });
  A.drench(C, FB, [FB.top[0], FB.top[1]], 60, { runs: 3, drips: 1 });
  A.slosh(C, [H.at([820, 300]), ...A.arc(rimP, [hit[0] - 4, hit[1]], 74).slice(1)], 62, { fingers: 5, drops: 3, head: 0.5, fan: 1.5, start: 0.3, flen: 1.0, sag: 0.45 });
  A.slosh(C, A.arc([hit[0] + 14, hit[1] - 96], [FB.top[0] - 8, FB.top[1] + 4], 90), 38, { fingers: 3, drops: 2, head: 0.42, fan: 0.9, tear: 1, start: 0.26, flen: 1.0 });
  // crystals of salt flying in the brine: each a small cut cube, a different size, lit on top
  const mid = A.arc(rimP, hit, 74);
  for (const [i, dx, dy, k, an] of [[1, 6, -40, 1.1, 20], [2, 20, 34, 0.7, -30], [3, -10, -52, 0.85, 50], [4, 14, -64, 0.6, 10], [5, 30, 30, 0.9, 70]]) P.at(C, [mid[i][0] + dx, mid[i][1] + dy], an, k, C2 => { C2.cel(poly([[-6, -6], [6, -6], [6, 6], [-6, 6]]), '#f4f2ea', { w: 1.8, tone: 0.1, hatch: 0, shadow: poly([[-6, 1], [6, 1], [6, 6], [-6, 6]]), sh: 'rgba(90,100,110,0.45)', rough: false }); C2.raw('<path d="M-6,-6L-2,-9L10,-9L6,-6ZM6,-6L10,-9L10,3L6,6Z" fill="#cfd6da" stroke="#140a06" stroke-width="1.2"/>'); });
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s);
  R.over(['hand_n']);
  return C.svg();
};
