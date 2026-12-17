'use strict';
// Fleam. Chain: three foes stand round the duelist -> the bloodletter's fleam (the card's own: three lancet blades
// fanned from one handle) is open in his fist at arm's length and he turns once right round with it (the blades' path
// brushed as one ring round him) -> a single cut is left on each foe, at the height of the ring, where the ring met
// it, blood starting from it (Bleed 2 on every foe; the worst-bled left open: Vulnerable).
// Anchor: his fist (rig hand box) holds the fleam's handle; the ring is the circle its blade tips travel round his
// body (centre: his torso joint, radius: out to the tips, from the pin). Every foe is placed FROM the ring (its own
// front edge on it) and each cut is where the ring crosses that foe's outline.
// Layers: foes, the ring's far side (behind him), hero with the fleam in his fist, the short end of the ring's near
// side where it comes round onto the left foe (nothing of it crosses his body), the cuts and their blood.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_open_every_vein', { land: [560, 320] });
  const pose = { torso: 24, head: -10, upperarm_n: -36, forearm_n: -2, hand_n: -10, upperarm_f: -80, forearm_f: -40, thigh_n: 12, shin_n: 34, thigh_f: -28, shin_f: 60, cape: -90 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [540, 452], scale: 0.9, hide: ['rapier'], hand: 'hand_n' });
  const id = 'du_open_every_vein', gI = [176, 706], eI = [283, 458], L = 64, G = D.grip(R), hb = R.bbox('hand_n'), fc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  const a = G.ang - D.deg([eI[0] - gI[0], eI[1] - gI[1]]), s = L / Math.hypot(eI[0] - gI[0], eI[1] - gI[1]), tips = [[290, 4], [476, 46], [645, 136]].map(q => P.pinAt(gI, fc, a, s, q));
  const lead = tips.reduce((b, q) => (q[0] > b[0] ? q : b)), c = [R.J('torso')[0], lead[1] + 6], rx = lead[0] - c[0], ry = 32;
  const ring = (a0, a1) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = a0 + (a1 - a0) * i / 16; pts.push([c[0] + Math.cos(t) * rx, c[1] + Math.sin(t) * ry]); } return pts; };
  // the foes, each set on the ring: one in front of the blades now, one at the ring's other end, one on its far side
  const F1 = D.foeEdgeAt(C, 'recoil', c[0] + rx - 8, c[1], { h: 450 });
  const mL = hy.foe(C, 'recoil', { at: [0, 600], h: 400, flip: true, measure: true }), FL = hy.foe(C, 'recoil', { at: [c[0] - rx + 10 - D.spanAt(D.foePoly(mL), c[1])[1], 600], h: 400, flip: true });
  const aB = Math.PI * 1.2, pB = [c[0] + Math.cos(aB) * rx, c[1] + Math.sin(aB) * ry], F2 = hy.foe(C, 'recoil', { at: [pB[0] + 30, 540], h: 360, back: true });
  P.ground(C, 560, 190); P.ground(C, F1.outline[0][0] + 90, 150);
  // the ring's far side, behind him
  P.dry(C, ring(Math.PI * 1.02, Math.PI * 1.98), 15, C.pal[3], { dry: 0.9, op: 0.42, bristles: 5, body: false, profile: t => 0.45 + 0.55 * t });
  K.lit(C, () => { D.hold(C, R, 'n', id, gI, eI, L, { at: fc }); R.draw(); });
  // the near side only where the ring comes round onto the left foe: a short end of it, clear of his body
  P.dry(C, ring(Math.PI * 0.83, Math.PI * 0.995), 13, C.pal[3], { dry: 0.9, op: 0.4, bristles: 5, body: false, profile: t => 0.25 + 0.75 * t });
  // the nicks: where the ring met each foe's body
  const nick = (w, k, ang) => { const v = [Math.cos(ang) * 15 * k, Math.sin(ang) * 15 * k]; D.gash(C, [[w[0] - v[0], w[1] - v[1]], w, [w[0] + v[0], w[1] + v[1]]], 8 * k, { well: false }); D.bloodRun(C, [[w[0] + v[0] * 0.3, w[1] + 4], [w[0] + v[0] * 0.3 + 1, w[1] + 20 + 26 * k]], 5 * k + 1.5, 3.4); };
  nick(D.onFoe(F1, c[1] + 2, 0.24), 1, 0.5); nick(D.onFoe(FL, c[1] + 2, 0.24), 0.9, -0.5); nick(D.onFoe(F2, pB[1] + 2, 0.4), 0.75, 0.2);
  return C.svg();
};
