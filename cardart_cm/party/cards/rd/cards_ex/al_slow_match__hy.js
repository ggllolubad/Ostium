'use strict';
// Slow Match (exhaust set; Wake: Toxin and Fire on one foe, Toxin on the ones beside it). Chain: a coil of slow match
// (cord steeped in the alchemist's own poison) lies at his feet -> he holds the cord up through his near fist to his
// far fist, the lit end aloft, smouldering, a thin thread of smoke rising off it -> he flicks it at the foes and sparks
// fly off the lit end in a falling arc onto the middle foe -> where they land its cloak smoulders: char eaten into it
// with an ember line and small flames (Fire), and green fumes curl up off the burn (Toxin), drifting a little onto the
// two foes beside it (Toxin beside).
// Anchor: the lit end of the cord, held in his far fist (solved). The coil is the library's coil (el_sulphur_match)
// cut to its coiled part and laid on the floor before his feet; the cord runs from the coil's own exit point (a point
// of the cut-out) through his near fist to the lit end. The sparks run from the lit end to a point on the middle foe's
// own outline (its shoulder), where the burn sits; the fumes start on the burn.
// Layers: foes (side ones further back) -> the burn and its flames on the middle foe -> green fumes -> the coil -> him
// -> the cord -> his fists over it -> the lit end and its smoke thread -> the sparks.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('al_slow_match', { land: [700, 260] }); P.inkDefs(C); const r = C.r, yF = 598;
  // ---- the three foes in a row, the middle one nearest
  const Fs = [];
  for (const [x, h, pose, back] of [[560, 360, 'stand', true], [1000, 370, 'reach', true], [770, 440, 'recoil', false]]) { P.ground(C, x, h * 0.2, yF + 2, 0.45); Fs.push({ x, h, pose, back }); }
  const [FL, FR, FM] = Fs.map(q => hy.foe(C, q.pose, { at: [q.x, yF], h: q.h, back: q.back }));
  // the burn on the middle foe's near shoulder (it faces him, so its front is its near side): a ragged patch of char
  // eaten in from its edge, clipped to its own outline, the ember line broken along the char's border, small flames on it
  const ol = FM.outline, sh = ol.filter(q => q[0] < FM.chest[0] && q[1] > FM.top[1] + 70 && q[1] < FM.top[1] + 210);
  const fid = 'fm' + C.id_(); C.def(`<clipPath id="${fid}"><path d="${smooth(ol, true, 0.75)}"/></clipPath>`);
  const burn = sh[Math.floor(sh.length * 0.45)], inw = X.norm([FM.chest[0] - burn[0], FM.chest[1] - burn[1]]);
  // the burn: a ragged patch eaten into the cloak from its edge, black-brown, its border broken by a line of ember
  const bc = [burn[0] + inw[0] * 14, burn[1] + inw[1] * 14 + 10], hole = CK.blob(r, bc, 34, 12, 0.42, 0.7).map(q => [q[0], bc[1] + (q[1] - bc[1]) * 1.5]);
  C.raw(`<g clip-path="url(#${fid})"><path d="${X.D(hole, true)}" fill="${X.CHAR}" stroke="#0c0806" stroke-width="1.6"/>`);
  let el = ''; const hq = CK.catmull(hole.concat([hole[0]]), 3); for (let i = 0; i < hq.length - 1; i++) { if (r() < 0.4) continue; el += `M${f(hq[i][0])},${f(hq[i][1])}L${f(hq[i + 1][0])},${f(hq[i + 1][1])}`; }
  C.raw(`<path d="${el}" fill="none" stroke="${X.EMBER_HOT}" stroke-width="4" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/><path d="${el}" fill="none" stroke="${X.EMBER}" stroke-width="2.4" stroke-linecap="round"/></g>`);
  X.fire(C, [burn[0] + 10, burn[1] + 14], 36, 62, { n: 3, smoke: 0, drift: 0.15, bare: true });
  // the Toxin: green fumes curling up off the burn; on the foes beside it, thinner wisps rising off the shoulder nearest
  // the burn where the fumes have reached them (all short: they rise and thin within a hand or two)
  const gc = { col: '#a4b860', shade: '#34421c' };
  S.smoke(C, [[burn[0] + 4, burn[1] - 22], [burn[0] - 14, burn[1] - 62], [burn[0] + 10, burn[1] - 104], [burn[0] - 6, burn[1] - 146]], 34, Object.assign({ op: 0.85 }, gc));
  for (const [F, sg] of [[FL, 1], [FR, -1]]) { const q = F.outline.filter(p => (p[0] - F.chest[0]) * sg > 0 && p[1] > F.top[1] + 60 && p[1] < F.top[1] + 140).reduce((b, p) => (!b || p[1] < b[1] ? p : b), null) || F.shoulder;
    S.smoke(C, [[q[0], q[1] - 6], [q[0] - sg * 10, q[1] - 40], [q[0] + sg * 8, q[1] - 74], [q[0] - sg * 4, q[1] - 104]], 22, Object.assign({ op: 0.62 }, gc)); }
  // ---- him: standing, the cord up through his near fist at the waist to his far fist, the lit end held aloft
  const cls = 'alchemist', o = { at: [0, 0], scale: 0.84, hide: ['flask'] }, base = { torso: 2, head: 2, thigh_n: 6, thigh_f: -6 };
  const R0 = X.fig(C, cls, base, o), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]); o.at = [220, yF + 2 - sole];
  const R1 = X.fig(C, cls, base, o), hb = R1.bbox('head'), mouth = [hb[2] - 4, hb[1] + (hb[3] - hb[1]) * 0.68];
  const bf = X.reach2(cls, base, o, 'f', [mouth[0] + 96, mouth[1] - 36], { ua: [-170, 60], fa: [-150, 150] });
  const bn = X.reach2(cls, bf.pose, o, 'n', [mouth[0] + 40, mouth[1] + 200], { ua: [-170, 60], fa: [-150, 150] }), R = X.fig(C, cls, bn.pose, o), ff = R.fist('f'), fn = R.fist('n');
  console.error('  slow match: far', ff.map(Math.round), bf.d.toFixed(1), 'near', fn.map(Math.round), bn.d.toFixed(1));
  // ---- the coil on the floor before his feet: the library coil cut to its coiled part
  const cid = 'el_sulphur_match', cs = 0.21, cAt = X.at([420, 700], [fn[0] + 70, yF - 16], 0, cs), exit = cAt([800, 560]);
  P.ground(C, fn[0] + 70, 120, yF - 4, 0.4);
  X.pinPart(C, cid, [420, 700], [fn[0] + 70, yF - 16], 0, cs, [[0, 470], [770, 470], [830, 560], [830, 900], [0, 900]]);
  R.draw();
  // ---- the cord: from the coil's exit, up through the near fist, on up to the far fist and a hand's breadth past it,
  // the last span of it burnt grey where the match has already smouldered back
  const tipDir = X.norm([0.7, -1]), tip = [ff[0] + tipDir[0] * 46, ff[1] + tipDir[1] * 46];
  S.rope(C, [exit, [exit[0] + 6, exit[1] - 60], [fn[0] + 8, fn[1] + 40], fn, [fn[0] + 4, fn[1] - 60], [ff[0] - 4, ff[1] + 60], ff, tip], 5, { col: '#a88a5a', res: 8 });
  const ash0 = [ff[0] + tipDir[0] * 26, ff[1] + tipDir[1] * 26];
  C.raw(`<path d="M${f(ash0[0])},${f(ash0[1])}L${f(tip[0])},${f(tip[1])}" stroke="#140a06" stroke-width="9.5" stroke-linecap="round"/><path d="M${f(ash0[0])},${f(ash0[1])}L${f(tip[0])},${f(tip[1])}" stroke="#8a8a88" stroke-width="5" stroke-linecap="round"/><path d="M${f(ash0[0] - 1)},${f(ash0[1] - 1)}L${f(tip[0] - 1)},${f(tip[1] - 1)}" stroke="#c4c4c0" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 3"/>`);
  R.over(['hand_n', 'hand_f']);
  // the lit end: a coal on the cord's end; a thin thread of smoke rising off it and thinning within a short span
  C.raw(`<circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="20" fill="${X.EMBER_HOT}" opacity="0.45" filter="url(#soft)"/>`); S.ember(C, tip, 6.5);
  P.dry(C, [[tip[0] + 2, tip[1] - 8], [tip[0] - 4, tip[1] - 34], [tip[0] + 8, tip[1] - 62]], 3.2, '#c8c4bc', { dry: 0.5, body: false, op: 0.75, bristles: 3 });
  S.smoke(C, [[tip[0] + 8, tip[1] - 56], [tip[0] - 4, tip[1] - 86], [tip[0] + 10, tip[1] - 116]], 16, { op: 0.4 });
  // ---- the sparks: flicked off the lit end, flying out and falling onto the burn; each a glowing fleck with a short
  // trail back along its flight
  const land = [burn[0] + 2, burn[1] + 2], mid = [(tip[0] + land[0]) / 2, Math.min(tip[1], land[1]) - 50];
  const arc = t => [(1 - t) * (1 - t) * tip[0] + 2 * (1 - t) * t * mid[0] + t * t * land[0], (1 - t) * (1 - t) * tip[1] + 2 * (1 - t) * t * mid[1] + t * t * land[1]];
  for (const [t, z, off] of [[0.14, 3.4, -5], [0.32, 2.6, 9], [0.5, 3.6, -4], [0.7, 2.6, 7], [0.86, 3.2, -6]]) { const p = arc(t), pb = arc(t - 0.04), q = [p[0], p[1] + off], qb = [pb[0], pb[1] + off];
    C.raw(`<path d="M${f(qb[0])},${f(qb[1])}L${f(q[0])},${f(q[1])}" stroke="${X.EMBER_HOT}" stroke-width="${f(z * 0.9)}" stroke-linecap="round" opacity="0.55"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(z * 2.2)}" fill="${X.EMBER_HOT}" opacity="0.35" filter="url(#soft)"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(z)}" fill="#ffd27a" stroke="${X.EMBER}" stroke-width="1"/>`); }
  C._R = R; return C.svg();
};
