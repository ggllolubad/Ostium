'use strict';
// Witch's Bridle (pv-b, third picture, 2026-12-22). A farrier's yard at dusk, the forge open and red at the right. Close to us a big pale grey horse in a leather bridle, the iron bit hot in its mouth; it snorts smoke and embers -> the Pursuivant stands at its neck, quiet, one hand on the cheek strap -> far across the yard two armed foes come on with their robes alight, and the blue wards round them are crumbling into sparks.
// Anchor: the horse's head. Layers: yard -> far foes -> horse -> him -> hand on the strap -> breath.
const K = require('../r2kit'), T9 = require('../parts_pvt'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V5 = require('../parts_pv5'), PR = require('../parts_pvr'), S2 = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_witchs_bridle', { land: [440, 330] }), lit = '#ffb870'; Z.forgeYard(C);
  // far off: two foes, alight, their wards going
  for (const [x, y, k, w, sd] of [[104, 492, 0.52, 'axe', 4], [286, 452, 0.42, 'sword', 6]]) { const P = (a2, b2) => [x + a2 * k, y - b2 * k]; PV.halo(C, P(0, 150), 260 * k, 0.6, '#ff8a34'); G.soft(C, x, y + 2, 110 * k, 9 * k, 0.7); S.wardBreak(C, P(0, 190), 176 * k, 250 * k, { open: [-78, 70], seed: sd, chips: 12 });
    if (w === 'axe') V5.armed(C, P(-20, 292), P(-96, 326), P(-126, 408), k, -100, { rim: '#ffa850', L: 116 * k, side: 1, back: 60 * k }); else { PV.sleeve(C, P(-20, 292), P(-90, 330), P(-92, 416), k, { col: '#0b0908', rim: '#ffa850', op: 0.9, drop: 0, lw: 2.4, hand: null }); V5.longBlade(C, P(-94, 404), P(-128, 566), 5); PV.gripFist(C, P(-93, 412), [-0.2, -0.98], k, { col: '#0b0908', rim: '#ffa850', op: 0.9 }); }
    const M = Y.foe(C, [P(-4, 0), P(-2, 116), P(6, 228), P(18, 318), P(28, 366)], k, 1, { L: [560, 300], lit: '#ffa850', eyes: 'wide', seed: sd, rimW: 2.6, alw: 2.4, glow: 0.1, head: 2 }); M.arm(P(34, 286), P(98, 216), P(146, 256), 'open'); T9.fire(C, [P(-92, 6), P(-30, -2), P(40, 2), P(92, 6)], 150 * k, { n: 5, seed: sd, lean: -0.15, char: 8 * k, loose: 1 }); T9.fire(C, [P(-58, 226), P(-26, 218), P(8, 226)], 84 * k, { n: 3, seed: sd + 3, lean: -0.15, char: 16 * k, loose: 0 }); PV.wardPlates(C, [[190, 380, 26], [256, 336, 20], [168, 460, 20], [206, 120, 20], [150, 60, 16]].map(q => [...P(q[0], q[1]), q[2] * k])); }
  const p = [668, 116], Q = require('../parts_fxe').horse().horseHead(C, p, 0.98, 40), chk = Q(150, 72);
  const ng = [770, 404], R = { fistAt: () => ng }, him = x => G.man(C, { torso: 2, head: 4 }, { at: [872, 500], scale: 1.0, mirror: true, lit: { dx: 5, dy: 4, rim: lit }, ...x }, { f: { to: chk, hand: 'fist', grip: 60 }, n: { to: ng, hand: 'fist', grip: 80 } }).put(); him({}); PV.log('wb', JSON.stringify([chk, Q(392, 42)]));
  { const b = Q(330, 118), g = R.fistAt('n'); Z.strap(C, [b, [b[0] + 60, b[1] + 60], [(b[0] + g[0]) / 2 + 10, g[1] + 52], [g[0] - 50, g[1] + 26], [g[0] - 2, g[1] - 2], [g[0] + 6, g[1] + 34], [g[0] - 2, g[1] + 78]], 15, { col: '#7a4428', seed: 9 }); }
  PR.gloveFist(C, ng, 80, 1.12, { fa: -30 }); PR.gloveFist(C, chk, 62, 1.12, { fa: -12 });
  Z.snort(C, Q(400, 44), [-0.62, 1], 190);
  return C.svg();
};
