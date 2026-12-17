'use strict';
// Signet. Chain: the signet spins on the edge of its band on the floor, like a spun coin (swept strokes either side of
// it) -> it has turned up frost's rune, cut into its gold bezel -> beside it lies the soft red wax it was pressed into: a
// domed seal with a pressed rim and that rune standing in it -> rime grows along the rune's groove in the wax (Attune to
// the course you choose).
// Anchor: the stone flag both things rest on. The ring's foot (the lowest point of its band, an image point) and the seal
// both lie on the flag's top face, each with its own contact shadow.
// Layers: flag; shadows; spin strokes; ring; bezel and rune; the seal, its rune, rime and breath of cold.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_turn_the_ring', C = hy.card(id, { land: [600, 330], course: 'frost' });
  P.inkDefs(C);
  const M = K.meta(id), h = 500, at = [520, 300], s = h / M.h, ip = [M.w / 2, M.h / 2], toC = q => P.pinAt(ip, at, 0, s, q);
  const foot = toC([420, 684]);
  S.slab(C, 70, 1056, foot[1] - 96, foot[1] + 150, { col: '#6a665e', inset: 80 });
  C.raw(`<ellipse cx="${f(foot[0])}" cy="${f(foot[1] + 4)}" rx="${f(200 * s)}" ry="${f(26 * s)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  // the spin round the band's upright axis: swept arcs either side of it
  { const ax = toC([350, 430]); for (const [dy, rx, side, op, w] of [[-120, 400, -1, 0.75, 9], [0, 420, -1, 0.6, 8], [110, 390, -1, 0.45, 6], [-80, 400, 1, 0.7, 9], [40, 420, 1, 0.55, 7]]) {
    const pts = []; for (let i = 0; i <= 8; i++) { const t = (side < 0 ? 172 - i * 8 : 8 + i * 8) * Math.PI / 180; pts.push([ax[0] + Math.cos(t) * rx * s, ax[1] + dy * s + Math.sin(t) * 80 * s]); }
    P.dry(C, side < 0 ? pts.reverse() : pts, w, C.pal[3], { dry: 0.9, op, bristles: 4, body: false, profile: t => 0.25 + 0.75 * t }); } }
  // the ring alone (the cut-out's flat wax disc left out: the seal is drawn below as wax)
  K.lit(C, () => EL.pinPart(C, id, ip, at, 0, s, [[0, 0], [1056, 0], [1056, 590], [700, 600], [592, 690], [520, 916], [0, 916]], { filter: 'url(#fig)' }));
  // the band's metal: a shadow along its lower right curve, a hard light along its upper left, glints
  const band = (a0, a1) => { const o = []; for (let i = 0; i <= 24; i++) { const t = (a0 + (a1 - a0) * i / 24) * Math.PI / 180, x = 352 + Math.cos(t) * 318, y = 432 + Math.sin(t) * 240; o.push(toC([x, y])); } return o; };
  C.raw(`<path d="${require('../../card_kit').pathD(band(-10, 150), false)}" fill="none" stroke="#3a2608" stroke-width="${f(12 * s)}" opacity="0.45"/>`);
  C.raw(`<path d="${require('../../card_kit').pathD(band(170, 250), false)}" fill="none" stroke="#fff4cc" stroke-width="${f(7 * s)}" opacity="0.7"/>`);
  // the bezel: a gold boss, lit upper left and shadowed lower right, the old cross polished out, frost's rune cut in it
  const bc = toC([436, 168]), gid = 'bz' + C.id_();
  C.def(`<radialGradient id="${gid}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.35" stop-color="#d8b05a"/><stop offset="0.8" stop-color="#8a6420"/><stop offset="1" stop-color="#4a3008"/></radialGradient>`);
  C.raw(`<ellipse cx="${f(bc[0])}" cy="${f(bc[1])}" rx="${f(160 * s)}" ry="${f(136 * s)}" transform="rotate(-14 ${f(bc[0])} ${f(bc[1])})" fill="url(#${gid})"/>`);
  C.raw(`<ellipse cx="${f(bc[0])}" cy="${f(bc[1])}" rx="${f(138 * s)}" ry="${f(116 * s)}" transform="rotate(-14 ${f(bc[0])} ${f(bc[1])})" fill="none" stroke="#5a3c10" stroke-width="2" opacity="0.6"/>`);
  EL.runeCut(C, 'frost', bc, 150 * s, { a: -14, sy: 0.85, groove: '#2a1a04', lip: '#fff2c0', wall: '#6a4a14', w: 9 });
  for (const q of [[-60, -70], [-30, -84]]) C.raw(`<ellipse cx="${f(bc[0] + q[0] * s)}" cy="${f(bc[1] + q[1] * s)}" rx="${f(10 * s)}" ry="${f(4 * s)}" fill="#ffffff" opacity="0.85" transform="rotate(-30 ${f(bc[0] + q[0] * s)} ${f(bc[1] + q[1] * s)})"/>`);
  // the seal, lying flat by it: domed red wax, its pressed rim, frost's rune standing in it; rime along the rune's groove
  const sc = toC([830, 790]);
  C.raw(`<ellipse cx="${f(sc[0] + 8)}" cy="${f(sc[1] + 16)}" rx="${f(220 * s)}" ry="${f(90 * s)}" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  EL.glow(C, sc, 120, 'frost', 0.5);
  EL.waxSeal(C, sc, 160 * s, { rune: 'frost', sq: 0.5, a: 0 });
  for (const st of EL.runePts('frost', sc, 160 * s, { sy: 0.5 })) P.rime(C, st.map(q => [q[0] + 2, q[1] - 2]), 6);
  P.puffs(C, [sc[0] - 4, sc[1] - 20], 120, { w: 24, n: 4, drift: 0.25, col: '#e8f4f8', shade: '#6a8a9a', op: 0.4 });
  return C.svg();
};
