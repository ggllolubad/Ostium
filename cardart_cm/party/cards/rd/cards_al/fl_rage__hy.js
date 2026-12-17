'use strict';
// Mead. Chain: the alchemist upends the bull's drinking horn, its mouth at his lips and its point in the air, his fist
// round it -> the hot red mead goes down in one (a drop runs from the rim) -> the bull's strength goes into him: his
// shadow, thrown away from the light onto the dark behind him, wears the bull's horns (gains Empower 3).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
const { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('fl_rage', { land: [1000, 170] });
  P.inkDefs(C);
  const at = [700, 600], scale = 1.12, base = { head: -26, torso: -6 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), mouth = R0.mouth();
  // the horn: the lower lip of its mouth at his lips, its point up and forward; legs of its stand cut away
  const id = 'fl_rage', lip = [52, 176], tipI = [712, 930], th = -60, L = 175;
  const H = A.hold(C, id, lip, tipI, [mouth[0] + 8, mouth[1] + 4], th, L, { skip: true });
  const grip = H.at([470, 560]);
  const best = A.reach(C, base, 'f', grip, o, { ua: [-180, 180, 4], fa: [-150, 60, 4] });
  if (best.d > 12) console.warn('  HY fl_rage: fist ' + Math.round(best.d) + ' px off the horn');
  const R = A.hero(C, best.pose, o);
  const horn = [[-10, 100], [80, 10], [300, -10], [420, 90], [560, 500], [640, 640], [700, 760], [740, 900], [730, 950], [690, 950], [640, 860], [560, 760], [440, 620], [260, 400], [60, 260], [-10, 200]];
  // the shadow: the same man thrown large on the dark behind and to the left, away from the light, horned like a bull
  const sid = 'shd' + C.id_();
  C.def(`<filter id="${sid}" x="-20%" y="-20%" width="140%" height="140%"><feFlood flood-color="#0a0604"/><feComposite in2="SourceAlpha" operator="in"/><feGaussianBlur stdDeviation="2.2"/></filter>`);
  const sat = [at[0] - 350, at[1] + 70], ssc = scale * 1.12;
  const S = A.hero(C, best.pose, { at: sat, scale: ssc, hide: ['flask'] });
  C.raw(`<g opacity="0.72">`);
  rigFig(C, 'alchemist', best.pose, { at: sat, scale: ssc, rot: C.tilt, hide: ['flask'], filter: `url(#${sid})` });
  const SH = A.hold(C, id, lip, tipI, S.mouth(), th, L * ssc / scale, { skip: true });
  C.raw(`<g filter="url(#${sid})"><g transform="${A.T(SH.ip, SH.cp, SH.a, SH.s)}"><use href="#${A.def(C, id)}" clip-path="url(#${sid}c)"/></g></g>`);
  C.def(`<clipPath id="${sid}c"><path d="${poly(horn)}"/></clipPath>`);
  // the bull's horns on the shadow's head: sweeping out from the temples and up, thick at the root, to a point
  const hb = S.bbox('head'), hw = hb[2] - hb[0], hc = [(hb[0] + hb[2]) / 2 - hw * 0.08, hb[1] + (hb[3] - hb[1]) * 0.2];
  for (const sg of [-1, 1]) { const r0 = [hc[0] + sg * hw * 0.22, hc[1]], k = hw * 1.4, d = (x, y) => [r0[0] + sg * x * k, r0[1] + y * k];
    C.raw(`<path d="${smooth([d(-0.16, 0.12), d(0.3, 0.1), d(0.75, -0.08), d(0.98, -0.5), d(0.9, -0.95), d(0.84, -0.55), d(0.62, -0.25), d(0.25, -0.12), d(-0.1, -0.12)], true, 0.75)}" fill="#0a0604" filter="url(#${sid})"/>`); }
  C.raw('</g>');
  P.ground(C, at[0] + 20, 220, 600, 0.4);
  R.put();
  A.shard(C, id, horn, H.ip, H.cp, H.a, H.s, { body: '#d8c8a0', band: 0.01 });
  R.over(['hand_f']);
  // a drop of the red run from the rim down his beard
  C.drops([[mouth[0] - 2, mouth[1] + 30, 0.45]], '#8a1a20', { r: 7, dir: [0, 1] });
  return C.svg();
};
