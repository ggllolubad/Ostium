'use strict';
// Brace and Loose. Reversed, wide. Chain: the Pursuivant (mirrored, at the right) down on one knee behind the stub of a
// broken stone wall, the stock of his bow braced on its broken top -> he has loosed -> the bolt has gone clean through two
// foes standing in a line at the left: in at the near one's chest and out of its back (blood thrown off the exit), on
// into the far one, its vanes in that one's chest and its head out of its back (Pierce 4).
// 3D: the wall's stub stands a half stride before his knee, its top just under the stock's fore-end (measured on the
// aimed bow), its broken top lit, its front face toward us in shade, mortar courses, a fallen block at its foot. The
// bolt's line is the measured tiller line; both foes are placed with their chests on it; entries and exits are the line's
// crossings with each foe's outline.
// Layers: floor (fades) -> far foe -> near foe -> wounds, blood -> bolt (in the far foe) -> trail -> figure -> wall.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_brace_and_loose', { land: [300, 220] });
  P.inkDefs(C);
  const floorY = 600, tilt = C.tilt || 0; S.floorFade(C, 490, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.8, base = { thigh_f: -63, shin_f: 44, thigh_n: -18 + tilt, shin_n: 78, torso: 6 }, o0 = { at: [880, 430], scale: s, mirror: true, bow: 'loosed' };
  const P0 = A.hero(C, base, o0), kneeB = Math.max(...P0.pts('shin_n').map(q => q[1]));
  const o = Object.assign({}, o0, { at: [880, 430 + (floorY - 2 - kneeB)] });
  const R0 = A.hero(C, base, o), hj = R0.J('head');
  const M1 = hy.foe(C, 'recoil', { at: [470, floorY + 12], h: 560, flip: true, measure: true }), cheek = [hj[0] - 22 * s, hj[1] - 24 * s];
  const Q = A.aim(C, base, o, { butt: cheek, deg: Math.round(Math.atan2(M1.chest[1] - cheek[1], M1.chest[0] - cheek[0]) * 180 / Math.PI), ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-150, 150] });
  const B = Q.B, u = B.dir, m = B.boltTip;
  // the foes: chests on the line (foe 1 nearer him, foe 2 behind it), each placed so the line crosses its chest
  const place = (x, h, back) => { const M = hy.foe(C, 'recoil', { at: [x, floorY + 12], h, flip: true, back, measure: true }); const yl = m[1] + u[1] * (M.chest[0] - m[0]) / u[0]; return [x, floorY + 12 + 0 * yl, M, yl]; };
  const yl2 = m[1] + u[1] * (205 - m[0]) / u[0], M2 = hy.foe(C, 'stand', { at: [205, floorY + 12], h: 500, flip: true, back: true, measure: true }), h2 = 500 * (floorY + 12 - yl2) / (floorY + 12 - M2.chest[1]);
  const F2 = hy.foe(C, 'stand', { at: [205, floorY + 12], h: h2, flip: true, back: true });   // sized so its chest is on the line
  const F1 = hy.foe(C, 'recoil', { at: [470, floorY + 12], h: 560, flip: true });
  const X = F => A.crossings(F.outline, m, u);
  const c1 = X(F1), c2 = X(F2), pt = t => [m[0] + u[0] * t, m[1] + u[1] * t];
  const in1 = pt(c1[0]), out1 = pt(c1[c1.length - 1]), in2 = pt(c2[0]), out2 = pt(c2[c2.length - 1]);
  // foe 1: the entry wound at its front, the exit at its back, blood thrown out along the line
  P.blood(C, [in1[0] - 6, in1[1] + 3], 11, { runs: 2, run: 50, fleck: 0 });
  A.tear(C, out1, u, 26, { n: 5 });
  for (const [d, dy, r] of [[24, -8, 5], [48, 6, 4], [72, -4, 3.4], [96, 10, 2.8], [36, 14, 3]]) P.bloodDrop(C, [out1[0] + u[0] * d, out1[1] + u[1] * d + dy], r);
  // foe 2: the bolt in it, vanes in its chest, head out of its back; blood at both
  const L = 1.5 * 101.28 * s * 1.1, tip = [out2[0] + u[0] * 30, out2[1] + u[1] * 30], tipD = Math.hypot(tip[0] - in2[0], tip[1] - in2[1]);
  P.blood(C, [in2[0] - 4, in2[1] + 3], 9, { runs: 1, run: 40, fleck: 0 });
  A.bolt(C, tip, u, L, { w: 9, keep: [0, 32], halo: 2.5, vane: '#e2d4ae' });
  A.bolt(C, tip, u, L, { w: 9, keep: [tipD - 3, L + 6], halo: 2.5, vane: '#e2d4ae' });
  A.tear(C, out2, u, 20, { n: 4 });
  // its flight: a faint trail through the gap between the foes and from the muzzle to foe 1
  A.trailBack(C, [in2[0] - u[0] * 10, in2[1] - u[1] * 10], [-u[0], -u[1]], Math.max(40, Math.hypot(in2[0] - out1[0], in2[1] - out1[1]) - 20), { n: 3, spread: 6, op: 0.4 });
  A.trailBack(C, [in1[0] - u[0] * 20, in1[1] - u[1] * 20], [-u[0], -u[1]], 150, { n: 3, spread: 6, op: 0.35 });
  Q.R.put();
  // ---- the broken wall: the stub of a rubble-stone wall, its courses of rough uneven stones, its top broken away in a
  // ragged step down to the left; the stock rests on its highest stone
  const rest = B.at(2.1, 17), wx0 = rest[0] - 190, wx1 = rest[0] + 50, wTop = rest[1] + 2, Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  let z = 13; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const topAt = x => { const t = (x - wx0) / (wx1 - wx0); return t > 0.62 ? wTop + (t > 0.9 ? 18 : 0) : wTop + 40 + (0.62 - t) * 220; };   // highest by the rest, falling away to the left
  const stone = (x0, x1, y0, y1) => { const j = () => (rnd() - 0.5) * 6, q = [[x0 + j(), y0 + j()], [x1 + j(), y0 + j()], [x1 + j(), y1 + j()], [x0 + j(), y1 + j()]];
    const gid = 'st' + C.id_(), cl = rnd(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cl < 0.5 ? '#8a8476' : '#7a7468'}"/><stop offset="1" stop-color="#3e3a34"/></linearGradient>`);
    C.raw(`<path d="${Dp(q)}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.4"/><path d="M${f(q[0][0] + 3)},${f(q[0][1] + 2)}L${f(q[1][0] - 3)},${f(q[1][1] + 2)}" stroke="#c8c0ae" stroke-width="1.6" opacity="0.8"/>`);
  };
  { const tp = []; for (let x = wx0; x <= wx1; x += 10) tp.push([x, topAt(x) + 4 + (rnd() - 0.5) * 8]); C.raw(`<path d="${Dp([...tp, [wx1, floorY + 6], [wx0, floorY + 6]])}" fill="#1e1a16" stroke="${INK}" stroke-width="2.6"/>`); }
  for (let y = floorY - 44, row = 0, hh = 40; y > wTop - 50; row++, hh = 28 + rnd() * 22, y -= hh) { let x = wx0 + (row % 2 ? 0 : -14);
    while (x < wx1) { const w = 30 + rnd() * 70, x1 = Math.min(wx1 + 6, x + w), xm = (x + x1) / 2, ty = topAt(xm); if (y + 40 > ty + 6) { const yy = Math.max(y, ty); if (y + 40 - yy > 12) stone(x + 2, x1 - 2, yy + 2, y + 40 - 2); } x = x1; } }
  // rubble fallen at its foot and a broken stone on the floor
  for (const [x, w, h] of [[wx0 - 60, 54, 30], [wx0 - 10, 34, 18], [wx1 + 20, 30, 16]]) stone(x, x + w, floorY - h, floorY + 4);
  // the stock lies on the wall's top: the bow and the fists over the wall
  Q.R.over(['crossbow', 'hand_f']); Q.R.over(['hand_n']);
  A.log('pv_brace_and_loose', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} tip ${m.map(Math.round)} in1 ${in1.map(Math.round)} out1 ${out1.map(Math.round)} in2 ${in2.map(Math.round)} out2 ${out2.map(Math.round)} rest ${rest.map(Math.round)}`);
  return C.svg();
};
