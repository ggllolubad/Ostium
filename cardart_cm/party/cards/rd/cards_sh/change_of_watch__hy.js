'use strict';
// Change of Watch (SB, 2026-12-23). A town's wall walk, the sun just coming up between the merlons. The Bulwark comes up the stair with his lantern still burning -> he closes his gauntlet on the halberd the Pursuivant has held all night -> the Pursuivant, both hands still on it, gives it over; his brazier has burnt down to a thread of smoke. The haft stands between them against the light.
// Wide, whole figures at two heights. Anchor: the haft. Layers: dawn, land, towers -> parapet -> walk -> stair well -> Bulwark on the third step -> near kerb -> brazier -> Pursuivant -> halberd -> fists.
const K = require('../r2kit'), W = require('../parts_bw'), P4 = require('../parts_pv4'), U = require('../parts_du2'), V3 = require('../parts_ve3'), H = require('../parts_sh2'), { hy } = K;
module.exports = () => { const C = hy.card('change_of_watch', { land: [560, 240] }), c = H.dawnWall(C, { sun: [604, 192] }), z = 3.35, s = c.s(z), P = (x, y = 0, zz = z) => c.P(x, y, zz), lit = { dx: -5, dy: 4, rim: '#ffdca0' };
  const hx = 556, a = [hx + 2, P(0, 0, 3.3)[1] - 2], b = [hx - 2, 78], sb = s * 1.92 / 660, sp = s * 1.84 / 640;
  // Bulwark, on the third step, his lantern low at his side
  const fy = P(0, -0.51)[1], bx = P(0.81)[0], ln = [bx + 44, fy - 292 * sb], R = W.him(C, { torso: 5, head: 0 }, { at: [bx, fy - 318 * sb], scale: sb, mirror: true, feet: { n: [bx + 46, fy - 50 * sb + 14], f: [bx - 40, fy - 50 * sb] }, lit: { dx: 5, dy: 4, rim: '#ffdca0' } }, { f: { to: [hx + 2, 330], grip: -90, len: 1.12 }, n: { to: ln, grip: 10, bend: -1, len: 1.3 } });
  c.kerb(() => { require('../parts_pv').halo(C, [ln[0] + 6, ln[1] + 50], 120, 0.85, '#ffc060'); H.glow(C, 0.3, () => { R.top('f', ['upper', 'fore'], true); R.draw({ far: false }); }); H.mute(() => V3.handLantern(C, [ln[0] - 2, ln[1] - 2], 0.62)); H.clip(C, `M600,${ln[1] - 4}H800V612H600Z`, () => R.top('n', ['hand'])); });
  // the night's fire, burnt out
  const q = P(-2.05, 0, 3.7), k = 0.62; H.deadBrazier(C, q, k);
  // Pursuivant, both hands still on it
  const px = P(-0.74)[0], gy = P(0)[1]; H.shade(C, px - 4, gy + 2, 84, 11, 0.65);
  const at = [px, gy - 300 * sp], F = U.fit(C, 'pursuivant', { torso: 0, head: 4 }, { at, scale: sp }, { feet: { n: [px - 40, gy - 34 * sp], f: [px + 34, gy - 34 * sp] } });
  const arms = { f: { to: [hx, 276], hand: 'fist', grip: -90 }, n: { to: [hx + 1, 390], hand: 'fist', grip: -90 } };
  H.glow(C, 0.3, () => P4.man(C, F.pose, { at, scale: sp, lit }, { ...arms, mid: h => { h.arm('f'); h.arm('n'); h.back('f'); h.back('n'); } }).put()); H.halberd(C, a, b, 1, { w: 15 });
  P4.man(C, F.pose, { at, scale: sp, only: 'arms', glow: 0, lit: { dx: 0, dy: 0, rim: '#ffdca0' } }, { n: arms.n, f: { ...arms.f, front: true }, mid: h => { h.hand('f'); h.hand('n'); } }).put();
  // his gauntlet closed on the haft: four fingers right across the front of the wood
  { const G7 = require('../parts_al7'); const e = R.el_f; G7.shaftGrip(C, [hx, 330], [e[0] + (hx + 2 - e[0]) * 0.5, e[1] + (330 - e[1]) * 0.5 - 4], e, sb * 1.05, 8); }
  C.body = C.body.map(x => /^<circle [^>]*fill="#14161a"\/>$/.test(x) ? '' : x);   // no two holes in the blade: they look like eyes
  return C.svg(); };
