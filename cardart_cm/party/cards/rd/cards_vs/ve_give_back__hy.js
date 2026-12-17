'use strict';
// Ewer (Vessel, Mouth). Chain: the deep blue band on the Vessel's forearm is full -> she lifts a pewter ewer, her near
// fist on its handle and her far hand under its foot, and tips it -> water pours from the spout's lip in one falling
// rope that thins and breaks into drops -> it comes down on a foe's hood, splashing, running off it (gives her held
// stacks; deals 2 per stack): the band it came from burns as it empties.
// Anchor: the ewer's handle (traced centre line, trace/vs__ve_give_back.json) in her near fist; the ewer is set by
// that point, her far palm is solved under its traced foot, the pour starts at the traced spout lip, and the foe is
// placed from where the pour comes down.
// Layers: the ground -> the foe -> her -> the ewer -> her near fist again round the handle -> her far hand again under
// the foot -> the lit band -> the pour -> the splash and the water running off the foe.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
const Y_run = (C, p, L, w) => { const pts = [p, [p[0] + 3, p[1] + L * 0.35], [p[0] + 1, p[1] + L * 0.7], [p[0] + 4, p[1] + L]]; require('../parts_ey').HX.bloodRun(C, pts, w, w * 0.5, { fill: '#4f8ab6', edge: '#0c1e30', lite: '#bfe2f2', glint: '#ffffff' }); };
module.exports = () => {
  const C = hy.card('ve_give_back', { land: [760, 330], course: 'water' }); P.inkDefs(C); V.defs(C);
  const T = V.feats('ve_give_back'), hl = T.lines.handle, hIm = hl[Math.round(hl.length * 0.5)], lipIm = T.points.lip, footIm = [(T.points.footL[0] + T.points.footR[0]) / 2, T.points.footR[1]];
  const es = 0.23, ea = 52, flip = true;
  const map = (q, cp) => { const r = ea * Math.PI / 180, x = (q[0] - hIm[0]) * (flip ? -es : es), y = (q[1] - hIm[1]) * es; return [cp[0] + x * Math.cos(r) - y * Math.sin(r), cp[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const hands = { n: V.FIST, f: { view: 'palm', sq: 0.86, curls: [0.3, 0.32, 0.36, 0.4], spread: 0.04, thumb: [-0.6, 0.3], cdir: -1 } };
  const o = { at: [250, 318], scale: 0.93, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f'].concat(V.HIDE_STACKS), hands };
  const Kit = require('../kit');
  const base = { torso: 10, head: 4 };
  // the handle runs about upright in the tipped ewer: the fist's knuckles square across it
  const want = [452, 158], hdir = Math.atan2(...(() => { const a = map(hl[Math.round(hl.length * 0.35)], want), b = map(hl[Math.round(hl.length * 0.65)], want); return [b[1] - a[1], b[0] - a[0]]; })()) * 180 / Math.PI;
  const bn = V.reachNat(base, o, 'n', want, hdir - 90, { uv: [0.45, 0.04], sh: [-180, 180], el: [-180, 180], maxBend: 55 });
  const grip = V.probe(bn.pose, o).Hd('n', [0.45, 0.04]);
  const lip = map(lipIm, grip), foot = map(footIm, grip);
  // her far palm under the ewer's belly: the traced body outline's lowest point on her side of the foot
  const belly = T.regions.body.map(q => map(q, grip)).filter(q => q[0] < foot[0] - 10).reduce((m, q) => (q[1] > m[1] ? q : m), [0, -1e9]);
  const bf = V.reachNat(bn.pose, o, 'f', [belly[0] + 6, belly[1] + 12], -40, { uv: [0.4, 0], sh: [-180, 180], el: [-180, 180], maxBend: 55 });
  const pose = bf.pose;
  // the pour: off the lip, thrown a little forward, falling
  // the foe first (measured), then the pour from the lip to the top of its hood: thrown forward, falling
  // its height chosen so the top of its hood is a fall's drop below the lip (the foe stands on the floor)
  const m1 = hy.foe(C, 'kneel', { at: [0, 0], h: 500, measure: true }), fh = Math.max(380, Math.min(540, 500 * (606 - lip[1] - 110) / -m1.top[1])), m0 = hy.foe(C, 'kneel', { at: [0, 0], h: fh, measure: true }), top = [lip[0] + 150, 606 + m0.top[1]], land = [top[0] + 34, top[1] + 14];
  const fall = t => [lip[0] + (land[0] - lip[0]) * t, lip[1] + (land[1] - lip[1]) * t * t - 24 * t * (1 - t)];
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, dn: bn.d, df: bf.d, grip, lip, foot, belly, land, hdir }));
  P.ground(C, 600, 500, 604, 0.45);
  const F = hy.foe(C, 'kneel', { at: [top[0] - m0.top[0], 606], h: fh });
  const R = V.draw(C, pose, o);
  V.pin(C, 've_give_back', hIm, grip, ea, es, { flip });
  V.draw(C, pose, o, { only: ['hand_n'] });
  V.draw(C, pose, o, { only: ['hand_f'] });
  V.band(C, R, 'n', 'water');
  hy.stream(C, 'water', [0, 0.25, 0.5, 0.75, 1].map(fall), 22, { pour: true, source: lip });
  // the water running off the back of its hood and down its back (clipped to it), the front of the hood left dry
  { const cid = 'gb' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})">`); for (const [dx, L, w] of [[8, 120, 7], [22, 170, 6], [34, 90, 5]]) Y_run(C, [land[0] + dx, land[1] + 6], L, w); C.raw('</g>'); }
  hy.E.burst(C, 'water', [land[0] + 4, land[1]], 34, [0.8, -0.3]);
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ fh, top: F.top, head: F.head }));
  if (DBG) for (const q of [grip, lip, foot, land, belly, F.head]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
