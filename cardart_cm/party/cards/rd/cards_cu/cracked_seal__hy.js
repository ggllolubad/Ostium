'use strict';
// Cracked Seal (curse token, Vessel). Chain: the inked bands round her forearm each hold a course -> one band (the
// water's) has split across -> its colour leaks from the split, runs down the forearm over the wrist and the back of
// the hand -> it drips from her fingertips: what she held is spilling out of her (a card lost). Close on the arm,
// her head bowed over it; no foe.
// Anchor: the forearm's own band (V.band, between the limb's real edges); the split is drawn across that band, the run
// starts at it and follows the forearm's axis to the wrist and the hand's own frame (Hd) to the fingertips.
// Layers: her -> the intact bands -> the split band -> its crack -> the run -> the drops.
const K = require('../r2kit'), P = require('../r2parts'), V = require('../parts_vs'), A = require('../parts_al'), U = require('../parts_cu'), { hy, f } = K;
const WAT = { body: '#62acf4', core: '#eef8ff', shade: '#24589a' };
module.exports = () => {
  const C = hy.card('cracked_seal', { land: [560, 300], course: 'water' }); P.inkDefs(C); V.defs(C);
  const open = { view: 'back', sq: 0.62, curls: [0.22, 0.28, 0.34, 0.42], spread: 0.08, thumb: [0.1, 0.3], cdir: 1 };
  const o = { at: [470, 360], scale: 0.9, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands: { n: open, f: V.FIST } };
  const base = { torso: 8, head: 26 };
  const sh = V.probe(base, o).J('upperarm_n'), tN = [sh[0] + 215, sh[1] + 95];
  const bn = V.reachNat(base, o, 'n', tN, 62, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 40 });
  const shf = V.probe(bn.pose, o).J('upperarm_f');
  const bf = V.reachNat(bn.pose, o, 'f', [shf[0] + 20, shf[1] + 230], 90, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 40 });
  const pose = bf.pose;
  const Rp = V.probe(pose, o), el = Rp.J('forearm_n'), tipN = Rp.tips('n'), hb = Rp.bbox('head');
  const mid = [(el[0] + tipN[1][0]) / 2, (Math.min(el[1], hb[1] + 40) + tipN[1][1]) / 2 + 20];
  C.zoom = { z: 3.3, c: [(el[0] + tipN[1][0]) / 2, (el[1] + tipN[1][1]) / 2 + 12], to: [600, 270] };
  const R = V.draw(C, pose, o);
  // the bands: the lightning band whole, the water band split
  V.band(C, R, 'n', 'lightning', { op: 0.6, glow: 0.35 });
  const Bw = V.band(C, R, 'n', 'water', { op: 1, glow: 0.45 });
  // the split: a jagged break straight across the band, dark in the gap, a lit lip on its upper side
  const a = [Bw.c[0] - Bw.n[0] * Bw.w * 0.52, Bw.c[1] - Bw.n[1] * Bw.w * 0.52], b = [Bw.c[0] + Bw.n[0] * Bw.w * 0.52, Bw.c[1] + Bw.n[1] * Bw.w * 0.52];
  U.crack(C, U.jag(C, a, b, 6, 4), { w: 4, branch: 2 });
  // the run: out of the split, down the forearm to the wrist, over the back of the hand to the middle fingertip
  const wr = R.J('hand_n'), fing = R.tips('n'), k1 = R.Hd('n', [0.35, 0.02]), k2 = R.Hd('n', [0.7, 0.04]);
  const tip = fing[2] || fing[1];
  const run = [[Bw.c[0] + Bw.u[0] * 6, Bw.c[1] + Bw.u[1] * 6], [(Bw.c[0] + wr[0]) / 2 + Bw.n[0] * 4, (Bw.c[1] + wr[1]) / 2 + Bw.n[1] * 4], wr, k1, k2, tip];
  // the colour as wet paint lying on the skin: a streak that swells and narrows, a lit wet core, a faint dark edge
  const paint = (pts, w) => { const d = K.smooth(pts, false, 0.8); C.raw(`<path d="${d}" fill="none" stroke="${WAT.shade}" stroke-width="${w + 3}" stroke-linecap="round" opacity="0.45"/><path d="${d}" fill="none" stroke="${WAT.body}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WAT.core}" stroke-width="${Math.max(1.5, w * 0.25)}" stroke-linecap="round" opacity="0.8" transform="translate(-1.5,-1.5)"/>`); };
  paint(run, 4.5);
  // a bead swelling under the split, where the band's lower edge is
  const lowE = [Bw.c[0] + Bw.n[0] * Bw.w * 0.5, Bw.c[1] + Bw.n[1] * Bw.w * 0.5], dn = lowE[1] > Bw.c[1] ? lowE : [Bw.c[0] - Bw.n[0] * Bw.w * 0.5, Bw.c[1] - Bw.n[1] * Bw.w * 0.5];
  paint([[dn[0] - 3, dn[1] - 6], [dn[0], dn[1] + 6], [dn[0] + 1, dn[1] + 12]], 4);
  // drops: one hanging from the fingertip, two falling below it
  const drop = (p, rr, L) => C.raw(`<path d="M${f(p[0])},${f(p[1] - L)}C${f(p[0] + rr * 0.4)},${f(p[1] - rr)} ${f(p[0] + rr)},${f(p[1] - rr * 0.2)} ${f(p[0] + rr)},${f(p[1])}A${f(rr)},${f(rr)} 0 0,1 ${f(p[0] - rr)},${f(p[1])}C${f(p[0] - rr)},${f(p[1] - rr * 0.2)} ${f(p[0] - rr * 0.4)},${f(p[1] - rr)} ${f(p[0])},${f(p[1] - L)}Z" fill="${WAT.body}" stroke="${WAT.shade}" stroke-width="1.6"/><circle cx="${f(p[0] - rr * 0.35)}" cy="${f(p[1] - rr * 0.1)}" r="${f(rr * 0.3)}" fill="#fff" opacity="0.85"/>`);
  drop([tip[0], tip[1] + 6], 3.4, 9); drop([dn[0] + 1, dn[1] + 17], 3, 8); drop([tip[0] + 1, tip[1] + 28], 3, 8); drop([tip[0] - 1, tip[1] + 52], 2.6, 7);
  console.error('  seal: d', bn.d.toFixed(1), JSON.stringify(pose), 'band', Bw.c.map(Math.round), 'tip', tip.map(Math.round), 'mid', mid.map(Math.round));
  return C.svg();
};
