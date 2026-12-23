'use strict';
// Ship's Broth (SE, 2026-12-23). The galley of a ship frozen into the fleet, the great pot under ice behind. The Bulwark holds out his bowl in both gauntlets -> the dead cook tips a ladle over it: the broth comes as slush and lumps -> in the ice that has dropped into the bowl a knuckle bone sticks up and a whole eye looks out, at us.
// Close. Anchor: the bowl. Layers: galley -> cook, ladle -> him -> bowl, ice, eye, bone -> slush falling -> plated fingers.
const K = require('../r2kit'), W = require('../parts_bw'), PG = require('../parts_grip'), Z = require('../parts_al6'), A5 = require('../parts_al5'), X = require('../parts_sh4'), N = require('../parts_fxc'), { W2, PV, G1 } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_fleet_broth', { land: [600, 380], course: 'frost' }), lit = '#d0ecff'; X.iceGalley(C);
  const F = W2.foe(C, [1010, 930], 830, { k: 1.24, face: -1, mark: 'none', bend: [0, 0, 0, -6, -26], head: 10, L: [560, 200], lit, eyes: 'wide', seed: 6, far: null, shadow: false }), sh = F.at(24.4, 0.1), e = [886, 446], w = [806, 284], lp = [642, 210];
  const bw = [596, 446], R0 = 166, rim = '#dceeff', R = W.him(C, { torso: 6, head: 14 }, { at: [196, 640], scale: 1.5, lit: { dx: -5, dy: 4, rim } }, { n: { to: [bw[0] - R0 - 20, bw[1] + 56], grip: 0, bend: 1, len: 1.3 }, f: { to: [bw[0] - 70, bw[1] + 6], grip: 90, len: 1.0, bend: 1 } });
  X.halo(C, 0.3, () => { X.clip(C, 'M-10,-10H1130V505H-10Z', () => R.farArm()); R.draw({ far: false }); });
  const lad = Z.ladleSide(C, lp, 64, 150, [886, 306], { w: 21, liq: '#a8b488' }); lad.haft(); A5.foeArm(C, F, sh, e, w, 1.2, { hand: null, lw: 4 }); { const u = [886 - lad.up[0], 306 - lad.up[1]], l = Math.hypot(...u), g = lad.at(l - 88); void g; PV.gripFist(C, g, [u[0] / l, u[1] / l], 1.2, { col: F.col, rim: F.rim, op: 0.95, lw: 3 }); } lad.bowl();
  const B = X.brothBowl(C, bw, R0), x = bw[0], y = bw[1];
  B.inside(() => { X.iceBlock(C, [[x - 128, y + 6], [x - 84, y - 26], [x - 40, y - 18], [x - 30, y + 22], [x - 70, y + 60], [x - 120, y + 44]], () => {}, { seed: 9 });
    X.iceBlock(C, [[x + 74, y - 20], [x + 116, y - 24], [x + 146, y + 8], [x + 120, y + 44], [x + 70, y + 40]], () => {}, { seed: 5 });
    X.boneP(C, [x - 62, y + 24], [x - 108, y - 98], 13, { col: '#f4ead0' });
    X.iceBlock(C, [[x - 66, y - 14], [x - 48, y - 52], [x - 12, y - 60], [x + 10, y - 82], [x + 50, y - 62], [x + 58, y - 26], [x + 84, y - 4], [x + 76, y + 40], [x + 30, y + 66], [x - 34, y + 60], [x - 70, y + 34]], () => X.eyeball(C, [x + 4, y - 6], 42, [0.1, 0.12]), { seed: 6 }); });
  N.brothPour(C, [lad.lip[0] + 2, lad.lip[1] + 2], [lad.lip[0] + 12, y + 6], 20, { seed: 5 });
  B.front(); PG.overEdge(C, [bw[0] - R0 + 16, bw[1] + 58], 0, 1.6, { lit: '#e8f4ff' });
  return C.svg(); };
