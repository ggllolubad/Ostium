'use strict';
// Feed the Furnace (exhaust set; Offer: burns a card, brews two flasks). Chain: the alchemist's athanor, a squat round
// furnace of brick, burns behind its arched fire door -> bent to the door he pushes a leaf of his own recipes into the
// fire (Offer: something of his own fed to it) -> the leaf's leading edge catches inside the door, charring and curling,
// the flames licking over it -> on the athanor's iron top the two flasks standing there come to the boil, one orange,
// one grey-green, vapour off their mouths (burns a card, brews two flasks).
// Anchor: the furnace's fire door (its arch is built by parts_ex.furnace, which returns the opening). The leaf is placed
// FROM the door: its far end a set way into the opening, at the height of the coals; his near fist is solved onto the
// leaf's near end, and the leaf then runs from its far end to the fist as solved (so the fist holds it exactly). The flasks stand on the plate's own upper face (returned by the same function), feet on its middle.
// Layers: floor -> glow -> the furnace (bricks, arch, firebox, sill, plate) -> the fire inside the door -> the flasks
// and their brew -> him (bent, near arm forward) -> the leaf (in front of the wall beside the door, which turns away
// from it) and its burning edge -> flames over the edge -> his fist again over the leaf -> vapour.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), M4 = require('../parts_al4'), PV = require('../parts_pv'), ALR = require('../parts_alr'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('al_feed_the_furnace', { land: [720, 400] }); P.inkDefs(C); const r = C.r, yF = 606;
  // the place (AR, 2026-12-23): the stoke-hole under his workshop: rough stone, a barred slit at street height with grey day in it, charcoal in sacks, split wood stacked, a shelf of jars
  { const c = ALR.chamber(C, { v: [540, 250], H: 1.4, zb: 3.9, hw: 3.4, h: 2.9, wall: 'stone', col: '#75695c', floor: 'brick', fcol: '#6a5040', ccol: '#48362a', L: [0.6, 0.9, 2.4], R: 6, warm: '#ffb060', cold: '#0b0908', amb: 0.17, seed: 61, spill: 0.05, wins: [{ x: -0.55, y: 2.0, w: 1.1, h: 0.45, kind: 'square', sky: ['#9aa8ac', '#dcdcc8'], bars: [6, 1], glow: 130 }] });
    ALR.jars(C, c, 1.5, 2.9, 1.95, 3.75, { seed: 13 }); ALR.jars(C, c, -3.1, -1.9, 1.7, 3.75, { seed: 4 }); for (const [x, z, s] of [[-2.75, 3.1, 3], [-2.1, 3.3, 8], [-1.55, 3.4, 5]]) { const q = c.P(x, 0, z), k = c.s(z) / 300; ALR.standSack(C, q, 165 * k, 235 * k, { seed: s, col: '#5e4e40', lite: '#a89072' }); }
    const q0 = Math.random; void q0; let n = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 6 - (y % 2); x++) { const p = c.P(2.0 + x * 0.2 + (y % 2) * 0.1, 0.1 + y * 0.17, 3.3), R = 0.1 * c.s(3.3); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(R)}" ry="${f(R * (0.86 + (n++ % 3) * 0.06))}" fill="${['#b08a58', '#9c764a', '#c09a68'][n % 3]}" stroke="#1c110a" stroke-width="4"/><ellipse cx="${f(p[0] - 1)}" cy="${f(p[1])}" rx="${f(R * 0.5)}" ry="${f(R * 0.46)}" fill="none" stroke="#6a4a2a" stroke-width="1.8"/>`); } }
  // ---- the furnace: squat, its door at the height of his hand
  const AX = 770, AR = 162, AH = 340;
  P.ground(C, AX, AR + 30, yF + 4, 0.6);
  C.glow(AX - 60, yF - 110, 260, '#ffb050', 0.4);
  const Fu = X.furnace(C, AX, yF, AR, AH, { th: -0.6, ySill: yF - 216, dw: 104, dh: 100 });
  const dc = Fu.doorC, dl = Fu.doorL, sy = Fu.sill;
  // the fire in the firebox: live coals on its floor, flames standing on them
  const did = 'fd' + C.id_(); C.def(`<clipPath id="${did}"><path d="${X.D(Fu.door, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${did})">`);
  X.fire(C, [dc[0] + 6, sy - 10], Fu.hw * 1.5, Fu.dh * 0.9, { n: 4, smoke: 0, drift: 0.1, bare: true });
  for (const [u, z] of [[-0.6, 7], [-0.2, 8], [0.2, 7.5], [0.6, 7], [-0.4, 6], [0.4, 6]]) S.ember(C, [dc[0] + u * Fu.hw, sy - 6 - (Math.abs(u) < 0.3 ? 6 : 0)], z, { glow: false });
  C.raw('</g>');
  // ---- the flasks on the plate, standing apart on its middle, fully in frame: one orange, one grey-green, on the boil
  const fl = [['fl_steam', Fu.topC[0] - 52, 108], ['fl_acid', Fu.topC[0] + 50, 96]], mouths = [];
  for (const [fid, x, h] of fl) { const M = K.meta(fid), s = h / M.h, ft = [x, Fu.topC[1] + 6];
    // unstoppered: the cork (the cut-out's top rows, measured: cork to row 112) is cut away and the glass lip drawn
    const nk = fid === 'fl_steam' ? [148, 304] : [321, 474], cutY = 116, at2 = X.at([M.w / 2, M.h - 4], ft, 0, s);
    C.raw(`<ellipse cx="${f(ft[0])}" cy="${f(ft[1] + 1)}" rx="${f(h * 0.3)}" ry="${f(h * 0.05)}" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
    K.lit(C, () => X.pinPart(C, fid, [M.w / 2, M.h - 4], ft, 0, s, [[0, cutY], [M.w, cutY], [M.w, M.h], [0, M.h]]));
    const l0 = at2([nk[0], cutY + 2]), l1 = at2([nk[1], cutY + 2]), lc = [(l0[0] + l1[0]) / 2, l0[1]], lw = (l1[0] - l0[0]) / 2;
    C.raw(`<ellipse cx="${f(lc[0])}" cy="${f(lc[1])}" rx="${f(lw + 1.5)}" ry="${f(lw * 0.34 + 1)}" fill="#3e5a3a" stroke="#140a06" stroke-width="2"/><ellipse cx="${f(lc[0])}" cy="${f(lc[1] + 0.5)}" rx="${f(lw * 0.6)}" ry="${f(lw * 0.18)}" fill="#0c0806"/>`);
    // the boil: bubbles rising through the liquid, a froth at its surface
    for (let b = 0; b < 6; b++) { const q = [x + (r() - 0.5) * h * 0.36, ft[1] - h * (0.08 + 0.22 * r())]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.4 + r() * 2.2)}" fill="none" stroke="#f4ead0" stroke-width="1.1" opacity="0.85"/>`); }
    mouths.push([lc[0], lc[1] - 2]); }
  // ---- the leaf of recipes, placed from the door: its far end well into the opening at the height of the coals
  const far = [dl + Fu.hw * 0.7, sy - 34], Lf0 = 108, ang = 6 * Math.PI / 180, u = [Math.cos(ang), Math.sin(ang)], nn = [-u[1], u[0]], near = [far[0] - u[0] * Lf0, far[1] - u[1] * Lf0], grip = [near[0] + u[0] * 12, near[1] + u[1] * 12];
  // ---- him: bent to the door, knees bent, the near fist solved onto the leaf's near end; far arm out of sight
  const pose = { torso: 46, head: -26, thigh_n: -50, shin_n: 60, thigh_f: 26, shin_f: 22 }, fn = [grip[0], grip[1]], o = { at: [0, 0], scale: 0.96, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: 7, dy: 4, rim: '#ffb868' } }, R0 = M4.man(C, pose, o, {}), sh0 = [R0.P('torso', R0.h.J.upperarm_n.pivot)[0], 0]; o.at = [fn[0] - 172 - sh0[0], yF - 20 - Math.max(R0.J('foot_n')[1], R0.J('foot_f')[1])];
  // the leaf runs from its far end in the door to the fist that actually holds it (the solved fist, a few px past it)
  { const v = X.norm([far[0] - fn[0], far[1] - fn[1]]); u[0] = v[0]; u[1] = v[1]; nn[0] = -v[1]; nn[1] = v[0]; near[0] = fn[0] - v[0] * 14; near[1] = fn[1] - v[1] * 14; }
  const Lf2 = Math.hypot(far[0] - near[0], far[1] - near[1]);
  P.ground(C, o.at[0] + 30, 190, yF, 0.55);
  C.glow(dl - 40, sy - 40, 160, '#ffb050', 0.35);
  const kn = M4.man(C, pose, o, {}).J('shin_n'), R = M4.man(C, pose, o, { n: { to: fn, hand: 'pinch', turn: 0 }, f: { to: [kn[0] + 4, kn[1] - 26], hand: 'open', front: false } }); R.put();
  // the leaf: a sheet of his recipes, a little curled, written in brushed lines with a small drawn vessel. It enters the
  // door from his side, so it is nearer than the wall it crosses beside the door (the door is on the face turned to him)
  const Lf = Lf2, lp = (x, y) => [near[0] + u[0] * x + nn[0] * y, near[1] + u[1] * x + nn[1] * y], W2 = 34;
  const leaf = [lp(0, -W2), lp(Lf * 0.5, -W2 - 3), lp(Lf, -W2 + 2), lp(Lf + 2, 0), lp(Lf, W2 - 2), lp(Lf * 0.5, W2 + 2), lp(0, W2), lp(-2, 0)];
  C.raw('<g>');
  C.cel(smooth(leaf, true, 0.3), '#e8dcbc', { w: 2.6, tone: 0.12, hatch: 0, shadow: X.D([lp(-4, W2 * 0.3), lp(Lf + 4, W2 * 0.2), lp(Lf + 4, W2 + 6), lp(-4, W2 + 6)], true), sh: 'rgba(90,60,30,0.3)' });
  // the fire's light on the paper nearest the door
  const lg = 'll' + C.id_(), g0 = lp(Lf * 0.4, 0), g1 = lp(Lf, 0); C.def(`<linearGradient id="${lg}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="${X.EMBER_HOT}" stop-opacity="0"/><stop offset="1" stop-color="${X.EMBER_HOT}" stop-opacity="0.55"/></linearGradient>`);
  C.raw(`<path d="${smooth(leaf, true, 0.3)}" fill="url(#${lg})"/>`);
  // writing: short brushed lines like words, a small drawn vessel in the corner
  for (let k = 0; k < 5; k++) { const y = -W2 + 12 + k * 12; let x0 = 16; while (x0 < Lf * 0.62) { const l = 5 + r() * 12; if (k > 2 && x0 < 40) { x0 = 42; continue; } const p0 = lp(x0, y), p1 = lp(x0 + l, y + (r() - 0.5)); C.raw(`<path d="M${f(p0[0])},${f(p0[1])}L${f(p1[0])},${f(p1[1])}" stroke="#4a2c18" stroke-width="1.7" stroke-linecap="round" opacity="0.85"/>`); x0 += l + 3 + r() * 4; } }
  { const v = [lp(22, 12), lp(16, 22), lp(17, 30), lp(29, 30), lp(30, 22), lp(24, 12)]; C.raw(`<path d="${smooth(v, false, 0.6)}" stroke="#4a2c18" stroke-width="1.6" fill="none" opacity="0.85"/>`); }
  // its leading third burning: char eaten back in a ragged line from the far edge, the ember line along the border,
  // the burnt edge curled up
  const lid = 'lf' + C.id_(); C.def(`<clipPath id="${lid}"><path d="${smooth(leaf, true, 0.3)}"/></clipPath>`);
  const cutL = Array.from({ length: 9 }, (_, k) => { const y = -W2 - 4 + k * (2 * W2 + 8) / 8; return lp(Lf * (0.7 + 0.08 * r()) + (k % 2) * 5, y); });
  C.raw(`<g clip-path="url(#${lid})"><path d="${X.D(cutL.concat([lp(Lf + 20, W2 + 10), lp(Lf + 20, -W2 - 10)]), true)}" fill="${X.CHAR}"/><path d="${X.D(CK.catmull(cutL, 3))}" fill="none" stroke="${X.EMBER_HOT}" stroke-width="5" opacity="0.6" filter="url(#soft)"/><path d="${X.D(CK.catmull(cutL, 3))}" fill="none" stroke="${X.EMBER}" stroke-width="2.6" stroke-dasharray="9 4" stroke-linecap="round"/></g>`);
  C.raw('</g>');
  // flames licking over the burning edge, out of the door's mouth
  X.fire(C, [lp(Lf * 0.9, 0)[0], lp(Lf * 0.9, 0)[1] + 12], 30, 56, { n: 2, smoke: 0, drift: -0.1, bare: true });
  R.put({ arms: 'n' });
  // vapour off the flasks' mouths: short, rising and thinning
  for (const m of mouths) S.smoke(C, [m, [m[0] + 4, m[1] - 26], [m[0] - 8, m[1] - 54], [m[0] + 6, m[1] - 86]], 16, { col: '#d8d4cc', op: 0.55 });
  C._R = R; return C.svg();
};
