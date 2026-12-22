'use strict';
// Reliquary (repair 2026-12-22). A ruined cloister under siege: he holds a small gilded house-shaped shrine high before him in both hands; its light stands as a pale
// wall in front of the two of them -> three arrows burst on it -> the oracle at his side is untouched. Anchor: the shrine.
// Layers: cloister, fires -> dome behind -> oracle -> him -> shrine, hands -> dome front -> arrows.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_bear_it', { land: [560, 170] }), c = [384, 410], rx = 384, ry = 384;
  M.siegeCloister(C);
  const id = 'dm' + C.id_(); C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${c[0]}" cy="${c[1]}" r="${rx}"><stop offset="0" stop-color="#fff2c8" stop-opacity="0.10"/><stop offset="0.8" stop-color="#fff0c0" stop-opacity="0.16"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0.5"/></radialGradient>`); C.raw(`<circle cx="${c[0]}" cy="${c[1]}" r="${rx}" fill="url(#${id})"/>`);
  const o = A.fig(C, { torso: 14, head: 12 }, { cls: 'oracle', at: [176, 356], scale: 0.86 }, {}); C.raw(`<ellipse cx="180" cy="600" rx="110" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>`); K.lit(C, () => o.draw());
  const sp = [534, 190], R = M.monk(C, { torso: 8, head: -8 }, { at: [386, 356], scale: 0.9, legs: { n: { a: [308, 560] }, f: { a: [452, 566] } } }, { n: { to: [sp[0] - 36, sp[1] + 14], open: true, curl: 0.4, bend: 1, len: 1.1, wrist: 10 }, f: { to: [sp[0] + 40, sp[1] + 12], open: true, curl: 0.4, bend: 1, len: 1.2, wrist: 10 } });
  R.shadow(386, 598, 130); R.draw(); R.heart('gold', 46, 0.7); M.reliquary(C, sp, 128); R.top('f', ['hand']); R.top('n', ['mouth', 'fore', 'hand', 'sleeve']); R.veins('n', 'gold'); R.veins('f', 'gold', 0.8);
  // the front of the light
  const arc = (a0, a1, k = 1) => Array.from({ length: 30 }, (_, i) => { const t = (a0 + (a1 - a0) * i / 29) * Math.PI / 180; return [c[0] + Math.cos(t) * rx * k, c[1] + Math.sin(t) * ry * k]; }); const sh = smooth([...arc(-86, 36), ...arc(30, -80, 0.93)], true, 0.8); C.raw(`<path d="${sh}" fill="#fff4d0" opacity="0.5"/><path d="${smooth(arc(-88, 37), false)}" stroke="#ffe0a0" stroke-width="16" fill="none" opacity="0.4" filter="url(#soft)"/><path d="${smooth(arc(-86, 36), false)}" stroke="#fffaf0" stroke-width="5" fill="none"/>`);
  for (const [t, d, sd] of [[-33, [-0.94, 0.3], 3], [-9, [-1, 0.08], 7], [16, [-0.98, -0.12], 11]]) { const p = [c[0] + Math.cos(t * Math.PI / 180) * rx, c[1] + Math.sin(t * Math.PI / 180) * ry]; for (const [k, op] of [[26, 0.9], [46, 0.6], [70, 0.35]]) C.raw(`<path d="${smooth(arc(t - k * 0.17, t + k * 0.17, 1 - k * 0.0012), false)}" stroke="#ffffff" stroke-width="${f(9 - k * 0.08)}" fill="none" opacity="${op}" stroke-linecap="round"/>`); M.arrowBreak(C, [p[0] + 6, p[1]], d, 220, { seed: sd }); }
  return C.svg();
};
