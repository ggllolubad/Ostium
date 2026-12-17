'use strict';
// Purge. Chain: the bulwark is down on one knee, burning with fever and poison -> the duelist stands over him and
// tips the jar of clear purging draught (the card's own) out over his bowed helm, the jar in his fist -> the cold
// draught falls in one stream, breaks on the helm and runs down over it -> where it runs, the fever is sweated out
// of him: a sickly green steam boils up off his helm and shoulders and drifts away (loses ailments, heals).
// Anchor: the duelist's fist (rig hand box): the jar's middle sits in it. The stream starts on the jar's mouth (its
// low lip, from the pin) and ends on the top of the bulwark's helm (rig head box); the runs follow the helm's own
// edges; the steam starts on the helm and the near shoulder (rig joints).
// Layers: floor shadows, bulwark, jar (what is left of the draught lying level in it), duelist (fist over the jar),
// stream, splash and runs on the helm, steam.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly, INK } = K;
module.exports = () => {
  const C = hy.card('du_let_the_fever_out', { land: [640, 260] });
  const B = P.bulwark(C, { torso: 14, head: 18, thigh_n: -70, shin_n: 90, thigh_f: 0, shin_f: 90, upperarm_n: 10, forearm_n: -10, upperarm_f: 0, forearm_f: 0 }, [664, 562], 0.74, { hide: ['mace'] });
  // the helm's own outline (the hull of the rig's head polygons), from its topmost point: the stream lands there
  const hb = B.bbox('head'), HU = D.hull(B.pts('head')), land = [HU[0][0], HU[0][1] + 3], shN = B.J('upperarm_n');
  const pose = { torso: 4, head: 20, upperarm_n: -96, forearm_n: 26, hand_n: 34, upperarm_f: -100, forearm_f: 0, thigh_n: -20, shin_n: 16, thigh_f: 18, shin_f: 8, cape: -12 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [452, 470], scale: 1.04, hide: ['rapier', 'dagger'], hand: 'hand_n' });
  P.ground(C, 460, 190); P.ground(C, 680, 200);
  B.put();
  const id = 'du_let_the_fever_out', midI = [294, 560], mouthI = [294, 20], fb = R.bbox('hand_n'), fc = [(fb[0] + fb[2]) / 2, (fb[1] + fb[3]) / 2];
  let pin;
  K.lit(C, () => { pin = D.pinAlong(C, id, midI, mouthI, fc, 30, 96);
    // tipped, what is left of the draught lies level in the low corner by the mouth (the painted fill is covered)
    D.inImg(C, midI, fc, pin.a, pin.s, C2 => C2.cel(poly([[20, 290], [567, 290], [567, 1000], [20, 1000]]), '#7d8e88', { w: 0, hatch: 0, tone: 0.2, rough: false }));
    const O = D.outline(id, pin, { inset: 12 }), ys = Math.max(...O.map(q => q[1])) - 30, Lq = D.below(O, ys);
    C.raw(`<path d="M${Lq.map(q => `${f(q[0])},${f(q[1])}`).join('L')}Z" fill="#a8c0c4" opacity="0.85"/>`);
    C.cel(poly([[40, 590], [500, 590], [500, 820], [40, 820]].map(q => pin.at(q))), '#d8c8a0', { w: 2.4, hatch: 0, tone: 0.15 });
    D.inImg(C, midI, fc, pin.a, pin.s, C2 => C2.raw(`<path d="M70,120C60,400 62,700 80,960" stroke="#ffffff" stroke-width="34" fill="none" opacity="0.45" stroke-linecap="round"/><path d="M112,160C104,400 106,640 116,900" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.5"/><path d="M530,90C548,400 548,700 520,980" stroke="#1a2a28" stroke-width="40" fill="none" opacity="0.35"/><ellipse cx="294" cy="28" rx="240" ry="34" fill="none" stroke="#e8f4f4" stroke-width="16" opacity="0.6"/><ellipse cx="294" cy="28" rx="240" ry="34" fill="none" stroke="#1a2a28" stroke-width="5" opacity="0.6"/>`));
    R.draw(); });
  // the stream: off the mouth's low lip, out along the jar's tilt, then falling under its own weight onto the helm
  const lipA = pin.at([90, 70]), lipB = pin.at([498, 70]), lip = lipA[1] > lipB[1] ? lipA : lipB, ax = D.norm([pin.at(mouthI)[0] - fc[0], pin.at(mouthI)[1] - fc[1]]);
  const W = { fill: '#b9cdd0', edge: '#3a4a4e', lite: '#ffffff' }, pts = [];
  // (it leaves along the jar's own axis at speed V and gravity G bends it down: V and G are solved so it ends on the helm)
  { const dx = land[0] - lip[0], dy = land[1] - lip[1], V = dx / ax[0], G = dy - ax[1] * V; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([lip[0] + ax[0] * V * t, lip[1] + ax[1] * V * t + G * t * t]); } }
  D.pour(C, pts, 13, 6, Object.assign({ brk: 0.92, drops: 2 }, W));
  // it breaks on the helm: a crown of drops, and runs down over the helm's brow and its back edge
  D.landing(C, land, Object.assign({ w: 24 }, W));
  // (each run follows the helm's outline round from the landing, a little inside it: one down its back, one down its brow)
  const hh = hb[3] - hb[1], wet = { fill: W.fill, edge: W.edge, lite: '#ffffff', glint: '#ffffff' };
  D.bloodRun(C, D.along(HU, hh * 0.95, 1, 5), 9, 5, wet); D.bloodRun(C, D.along(HU, hh * 0.3, -1, 5), 8, 4.5, wet);
  // the fever leaving him: green steam off the helm and the near shoulder
  for (const [p, hgt, w] of [[[hb[2] + 4, hb[1] - 4], 230, 40], [[shN[0] + 34, shN[1] - 40], 170, 34], [[hb[0] - 12, hb[1] + 14], 150, 26]]) P.puffs(C, p, hgt, { w, n: 10, drift: 0.5, col: '#a9bb62', shade: '#2a3010', op: 0.75, curls: 1 });
  return C.svg();
};
