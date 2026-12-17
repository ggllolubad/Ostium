'use strict';
// Banked Fire (exhaust set, Vessel, Hearth). Chain: the fire has burnt down to a bed of live coals -> the Hearth
// Vessel, both hands on the hearth shovel, draws grey ash up over them -> the ash lies heaped in a bank over the fire,
// and the fire's glow shows through it (live coals half under the ash) and along the foot where the last coals are still bare (Block that
// grows with the exhausted pile: the more ash, the higher the bank). Unlike Banked Coals: she works, and it is ash.
// Anchor: the shovel's own handle line and blade (trace/ey__ve_stoke). The shovel is pinned by its handle; both her
// fists are solved onto points of the handle; the bank is heaped so that its slope passes under the blade.
// Layers: the fire's glow -> her -> the shovel -> her fists again over the handle -> bare coals at the bank's foot ->
// the ash on the blade -> the bank -> the coals half buried in it, their glow.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_banked_fire', { land: [760, 470] }); P.inkDefs(C); Y.defs(C);
  const id = 've_stoke', s = 0.42, ip = [549.5, 150], K0 = [476, 214], at = q => P.pinAt(ip, K0, 0, s, q, true);
  const h1 = at([264.5, 726]), hd = Math.atan2(h1[1] - K0[1], h1[0] - K0[0]) * 180 / Math.PI, onH = t => Y.lerp(K0, h1, t);
  const cd = 1, grip = { view: 'back', sq: 0.7, curls: [1.0, 1.05, 1.1, 1.1], spread: 0, thumb: [0.3, 0.7], cdir: cd }, uv = [0.6, 0.12 * cd];
  const o = { at: [318, 334], scale: 0.9, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands: { n: grip, f: grip } };
  const bf = Y.reachAim({ torso: 9, head: 12 }, o, 'f', onH(0.5), hd - 90, { uv, sh: [-90, 30], el: [-150, 150] });
  const bn = Y.reachAim(bf.pose, o, 'n', onH(0.1), hd - 90, { uv, sh: [-90, 30], el: [-150, 150] });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, hd }));
  const blade = [[125, 675], [17, 832], [29, 884], [250, 1002], [289, 985], [365, 808], [258, 727]].map(at), bc = at([190, 840]);
  C.raw(`<ellipse cx="800" cy="560" rx="330" ry="120" fill="#ff9a40" opacity="0.32" filter="url(#eyb14)"/>`);
    P.ground(C, 330, 170, 600, 0.4);
  const R = Y.draw(C, pose, o);
  Y.lit(C, () => Y.pin(C, id, ip, K0, 0, s, { flip: true }));
  Y.draw(C, pose, o, { only: ['hand_f'] }); Y.draw(C, pose, o, { only: ['hand_n'] });
  // the ash she has drawn up lies on the blade, against its leading edge, and slides off it onto the coals
  const e0 = blade[2], e1 = blade[3], cidb = 'bf' + C.id_(); C.def(`<clipPath id="${cidb}"><path d="${Y.D(blade, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cidb})">`); { const L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), u = [(e1[0] - e0[0]) / L, (e1[1] - e0[1]) / L]; Y.ashHeap(C, [e0[0] - u[0] * 44, e0[1] - u[1] * 44 + 4], [e1[0] + u[0] * 44, e1[1] + u[1] * 44 + 4], 64); } C.raw('</g>');
  // the last bare coals at the bank's foot, a low flame still on them
  const foot = [e1[0] + 4, 588];
  Y.fire(C, [foot[0] - 44, foot[1] + 2], 60, 44, { n: 3, drift: -0.1 });
  for (const [dx, dy, rad] of [[-92, 2, 11], [-66, -4, 13], [-36, 0, 12], [-8, -5, 13], [-52, 8, 10], [-20, 9, 11], [16, 4, 10]]) S.ember(C, [foot[0] + dx, foot[1] + dy], rad, { glow: true });
  // the ash sliding off the blade's edge: a thin grey fall, a few flakes
  Y.smoke(C, [Y.lerp(e0, e1, 0.7), [e1[0] - 8, e1[1] + 16], [foot[0] - 14, foot[1] - 12]], 12, { col: '#9a9da2', shade: '#3e4046', op: 0.7 });
  for (const [t, dy] of [[0.5, 14], [0.75, 22], [0.9, 10]]) { const q = Y.lerp(e0, e1, t); C.raw(`<path d="${Y.D(require('../../card_kit').blob(C.r, [q[0], q[1] + dy], 3.4, 6, 0.5, 0.7), true)}" fill="#8a8d92" stroke="#1a1410" stroke-width="1"/>`); }
  // the bank: ash heaped over the fire, rising from where the blade stands
  const B = S.ashBank(C, foot[0] + 22, 1200, 612, 196, { live: 2, peak: 0.5 });
  // the fire under it showing through: its light where the ash lies thin, and live coals half under the ash
  const T = B.top, at2 = (u, d) => { const q = T[Math.round(u * (T.length - 1))]; return [q[0], q[1] + d]; };
  const cidk = 'bk' + C.id_(); C.def(`<clipPath id="${cidk}"><path d="${Y.D(T.concat([[1200, 640], [foot[0] + 22, 640]]), true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cidk})">`);
  for (const [u, d, rr] of [[0.2, 66, 46], [0.36, 110, 60], [0.5, 70, 44], [0.62, 130, 56]]) { const q = at2(u, d); C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${rr}" ry="${f(rr * 0.6)}" fill="${S.EMBER_HOT}" opacity="0.34" filter="url(#eyb14)"/>`); }
  C.raw('</g>');
  for (const [u, d, rad] of [[0.2, 60, 9], [0.3, 112, 12], [0.4, 62, 10], [0.47, 132, 11], [0.56, 74, 12], [0.64, 140, 10], [0.72, 60, 9], [0.36, 168, 9]]) Y.buried(C, at2(u, d), rad, { col: d > 96 ? '#55575c' : S.ASH });
  if (DBG) for (const q of [K0, h1, bc, onH(0.1), onH(0.5)].concat(blade)) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
