'use strict';
// Censer (exhaust set, Vessel; Kindled). Chain: a fire already burns: the embers of what was burnt lie banked on the
// floor, a flame still standing in them -> the Vessel holds her brass censer out by its cords and lowers it into that
// flame -> the charcoal inside takes (its piercings glow) and it begins to smoke -> the smoke rolls up past her wrist
// in the colour of the band lit there (a thing lit from a fire that already burns).
// Anchor: her far fist (the measured hollow of the closed hand). The cords run from the fist to the cut-out's own cord
// ends (trace/ve_heavy_air), the censer hangs plumb below, the flame stands on the bank under its foot, and the smoke
// starts at its traced piercings. Layers: the bank's glow -> her -> the flame -> cords and censer -> her fist again
// over the cords -> the ember bank in front (hides her feet) -> glow in the piercings, smoke, the lit band.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_censer', { land: [640, 420] }); P.inkDefs(C); Y.defs(C);
  const id = 've_heavy_air', s = 0.28, cd = 1;
  const hands = { f: { view: 'back', sq: 0.6, curls: [0.9, 0.95, 1.0, 1.05], spread: 0, thumb: [0.3, 0.6], cdir: cd } };
  const o = { at: [372, 352], scale: 0.95, rot: 0, hide: ['nimbus', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands };
  const uv = [0.6, 0.12 * cd], best = Y.reachAim({ torso: 3, head: 6 }, o, 'f', [572, 176], 80, { uv, sh: [-145, -135], el: [-175, -100] });
  const pose = best.pose; pose.sleeve_f = -(pose.upperarm_f + pose.forearm_f + pose.torso);
  const R0 = Y.probe(pose, o), G = R0.Hd('f', uv);
  // the censer hangs plumb from the fist: its middle cord's top 62 px under the hollow
  const ip = [211.5, 1], cp = [G[0], G[1] + 54], at = q => P.pinAt(ip, cp, 0, s, q), foot = at([212, 1086]), holes = [[88.9, 670.6], [128.4, 678], [168, 682.3], [251, 681.8], [291, 678], [334, 672]].map(at);
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, d: best.d, bend: Y.wristBend(best.R, 'f'), G, foot }));
  const bankY = foot[1] + 34;
  C.raw(`<ellipse cx="${f(foot[0])}" cy="${f(bankY - 10)}" rx="330" ry="80" fill="#ff9a40" opacity="0.3" filter="url(#eyb14)"/>`);
  const R = Y.draw(C, pose, o);
  // the fire that already burns: a flame standing in the embers, up round the censer's foot
  Y.fire(C, [foot[0], bankY + 10], 176, 150, { n: 5, drift: 0.08 });
  // cords from the fist to the cut-out's cord ends, then the censer (brass)
  C.def('<filter id="brass" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1.02 0.16 0 0 0.03  0.22 0.66 0 0 0.01  0.06 0.12 0.26 0 0  0 0 0 1 0"/></filter>');
  for (const q of [[119, 0], [211.5, 1], [298.5, 1]]) { const e = at(q), d = `M${f(G[0])},${f(G[1] + 2)}L${f(e[0])},${f(e[1] + 4)}`; C.raw(`<path d="${d}" stroke="#1a120c" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#c9a24e" stroke-width="1.9" stroke-linecap="round" fill="none"/>`); }
  Y.lit(C, () => Y.pin(C, id, ip, cp, 0, s, { tint: 'brass' }));
  Y.fire(C, [foot[0] - 8, bankY + 12], 70, 58, { n: 3, drift: -0.1, bare: true });
  // the bank of embers across the floor, in front
  const B = S.ashBank(C, 150, 1100, 612, 612 - bankY + 4, { live: 8, peak: 0.42 });
  // the charcoal inside has caught: the piercings glow; smoke out of them and up past her wrist, in the band's colour
  for (const h of holes) C.raw(`<circle cx="${f(h[0])}" cy="${f(h[1])}" r="7" fill="${S.EMBER_HOT}" opacity="0.6" filter="url(#eyb6)"/><circle cx="${f(h[0])}" cy="${f(h[1] + 0.5)}" r="2.6" fill="${S.EMBER_HOT}"/>`);
  const col = '#d8c878', sh = '#5a5030', top = at([212, 424]);
  Y.smoke(C, [[holes[4][0], holes[4][1] - 6], [holes[5][0] + 30, holes[5][1] - 50], [G[0] + 56, G[1] + 90], [G[0] + 40, G[1] + 6], [G[0] + 66, G[1] - 60], [G[0] + 130, G[1] - 120]], 30, { col, shade: sh, op: 0.6 });
  Y.smoke(C, [[holes[0][0] - 4, holes[0][1] - 6], [holes[0][0] - 26, holes[0][1] - 54], [top[0] - 34, top[1] - 50], [top[0] - 10, top[1] - 110]], 16, { col, shade: sh, op: 0.5 });
  Y.draw(C, pose, o, { only: ['forearm_f', 'hand_f'] });
  Y.band(C, R, 'f', 'lightning');
  if (DBG) for (const q of [G, foot, top].concat(holes)) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
