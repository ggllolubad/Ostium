'use strict';
// Quickening. Close, chest up: the elementalist stands at the RIGHT behind a writing table, facing left, bent over a
// strip of paper; his near palm pins the strip's end flat, his far fist dashes the brush along it so fast that the hand
// leaves two fading after-images behind it.
// Chain: the strip unrolls from its roll at the left across the table -> his quickened hand writes the courses' runes
// along it one after another, right to left (fire, frost, lightning, water, toxin) -> the hand is already on the fifth
// while the ink of the first is still wet, the hand seen where it was a moment ago over the third and the fourth -> each
// rune flares as it is finished, the newest brightest (gain Focus; the Rite: each Conjunction quickens him again).
// Anchors: the table top is a plane (far edge, near edge); the strip lies on it, its outline computed from that plane
// (the far edge nearer the table's far edge, all points on the top face); every rune sits on the strip's centre line,
// squashed to lie flat on the table; the brush's point is ON the fifth rune's last stroke and the far fist is solved
// (reachAlly) so its grip lies up the brush's line from that point, the fist turned so the brush runs along its axis; the
// after-images are the same arm solved onto the third and fourth runes; the near palm is solved onto the strip's right end.
// Layers: table (top, planks, front edge); strip (shadow, paper, roll at its left end); runes (oldest to newest) and
// their glow; speed streaks; after-image arms (faint, the oldest faintest) with their brushes; hero; brush; far fist over
// the brush; the rune's light on his face and hands.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_quickened_hand', C = hy.card(id, { land: [420, 380], course: 'lightning' });
  P.inkDefs(C);
  // ---- the table: a top face seen from a little above (far edge y0, near edge y1), its front edge below
  const y0 = 330, y1 = 520, xL = -30, xR = 1150, k0 = 0.88;   // the far edge is k0 times as wide (a little perspective)
  const cx = 560, TP = (u, w) => { const y = y0 + (y1 - y0) * w, s = k0 + (1 - k0) * w; return [cx + (u - cx) * s, y]; };   // u = x along the near edge, w = 0 far .. 1 near
  // ---- the strip: lying on the table from its roll (left) to under his palm (right), between table depths wA..wB
  const sx0 = 170, sx1 = 1010, wA = 0.2, wB = 0.6, SP = (x, w) => TP(x, wA + (wB - wA) * w);   // w = 0 far edge .. 1 near edge of the strip
  // ---- the runes along the strip's centre line, right (first) to left (the one being written)
  const ORDER = ['fire', 'void', 'frost', 'toxin'], RX = [835, 730, 625, 520], RC = RX.map(x => SP(x, 0.5)), RS = 88, SQ = 0.62;
  // the fourth half written: its stave down, the brush laying the branch now
  const r5 = EL.runePts('toxin', RC[3], RS, { sy: SQ });
  const br = r5[1], tip = [br[0][0] + (br[1][0] - br[0][0]) * 0.7, br[0][1] + (br[1][1] - br[0][1]) * 0.7];
  // ---- the hero, facing left, and his writing arm solved onto each place it has been
  const cls = 'elementalist', ao = { mirror: true, hide: ['sign', 'book'] }, sc = 1.45, at = [930, 370];
  const base = { torso: 36, head: 22, thigh_n: -4, shin_n: 4, thigh_f: 6, hand_n: 10, hand_f: 0 };
  // the near palm flat on the strip's right end
  let pose = EL.reachAlly(C, cls, base, at, sc, ao, '_n', A => A.palm(), SP(sx1 - 34, 0.45), { sh: [-140, 40], el: [0, 130] }).pose;
  const tipOf = q => [q[0], q[1]], gripFor = q => [q[0] + 64, q[1] - 104];   // the brush leans back toward him, its grip up its line
  const solve = (q, p0) => { let p = EL.reachAlly(C, cls, p0, at, sc, ao, '_f', A => A.grip(), gripFor(q), { sh: [-150, 40], el: [0, 72] }).pose;
    // turn the fist so the brush (its axis through the grip) points at the rune
    let best = null; for (let h = -180; h <= 180; h += 4) { const pp = Object.assign({}, p, { hand_f: h }), A = EL.ally(C, cls, pp, at, sc, ao), g = A.grip(), ax = A.gripAxis(0), want = Math.atan2(q[1] - g[1], q[0] - g[0]), d = Math.abs(((Math.atan2(ax[1], ax[0]) - want) * 180 / Math.PI + 540) % 360 - 180); if (!best || d < best.d) best = { d, h }; }
    p = Object.assign({}, p, { hand_f: best.h }); p = EL.reachAlly(C, cls, p, at, sc, ao, '_f', A => A.grip(), gripFor(q), { sh: [-150, 40], el: [0, 72] }).pose; return p; };
  const ghostAt = [[tip[0] + 110, tip[1] - 2], [tip[0] + 55, tip[1] - 1]];
  const poses = [solve(ghostAt[0], pose), solve(ghostAt[1], pose), solve(tip, pose)];
  // the hero first: the table is drawn over him (he stands behind it), his arms again over the table
  { const A0 = EL.ally(C, cls, poses[2], at, sc, ao); A0.put(); }
  C.cel(poly([TP(xL, 0), TP(xR, 0), TP(xR, 1), TP(xL, 1)]), '#6a4a2e', { w: 3.5, tone: 0.3, hatch: 0.08 });
  for (let k = 1; k < 4; k++) C.raw(`<path d="M${f(TP(xL, k / 4)[0])},${f(TP(xL, k / 4)[1])}L${f(TP(xR, k / 4)[0])},${f(TP(xR, k / 4)[1])}" stroke="#2a1a0c" stroke-width="2.2" opacity="0.55"/>`);
  for (let k = 0; k < 14; k++) { const w = (k + 0.5) / 14, a = -20 + (k * 137) % 900, L = 120 + (k * 61) % 200; C.raw(`<path d="${CK.pathD([TP(a, w), TP(a + L * 0.5, w + 0.01 * Math.sin(k)), TP(a + L, w)], false)}" stroke="#3a2614" stroke-width="1.3" fill="none" opacity="0.4"/>`); }
  const tableFront = () => {
  C.cel(poly([TP(xL, 1), TP(xR, 1), [xR, y1 + 30], [xL, y1 + 30]]), '#4a3220', { w: 3, tone: 0.2, hatch: 0 });
  C.raw(`<path d="M${xL},${y1 + 1}L${xR},${y1 + 1}" stroke="#c8a070" stroke-width="2.4" opacity="0.6"/><rect x="${xL}" y="${y1 + 30}" width="${xR - xL}" height="${612 - y1 - 30}" fill="#1a1008"/><rect x="${xL}" y="${y1 + 30}" width="${xR - xL}" height="14" fill="#000" opacity="0.4"/>`); };
  tableFront();
  const stripOut = [...[0, 0.25, 0.5, 0.75, 1].map(t => SP(sx0 + (sx1 - sx0) * t, 0 + 0.02 * Math.sin(t * 9))), ...[1, 0.75, 0.5, 0.25, 0].map(t => SP(sx0 + (sx1 - sx0) * t, 1 + 0.02 * Math.sin(t * 7 + 1)))];
  C.raw(`<path d="${poly(stripOut.map(q => [q[0] + 5, q[1] + 6]))}" fill="#000" opacity="0.4" filter="url(#soft)"/>`);
  C.cel(smooth(stripOut, true, 0.1), '#e6d8b0', { w: 2.6, tone: 0.18, hatch: 0 });
  // the paper's thickness along its near edge, and its right end lifting a little off the table where it ends
  C.raw(`<path d="${CK.pathD([0, 0.25, 0.5, 0.75, 1].map(t => { const q = SP(sx0 + (sx1 - sx0) * t, 1 + 0.02 * Math.sin(t * 7 + 1)); return [q[0], q[1] + 2]; }), false)}" stroke="#9a8a64" stroke-width="2" fill="none"/>`);
  // the roll at the left end: the rest of the strip wound up, a short cylinder lying across the strip's width
  { const a = SP(sx0, -0.08), b = SP(sx0, 1.08), r = 22, L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];   // n: across the roll's axis, pointing left
    const c0 = [a[0] + n[0] * r * 0.8, a[1] + n[1] * r * 0.8 - r * 0.6], c1 = [b[0] + n[0] * r * 0.8, b[1] + n[1] * r * 0.8 - r * 0.6];
    C.cel(poly([[c0[0] - r * 0.95, c0[1]], [c1[0] - r * 0.95, c1[1]], [c1[0], c1[1] + r], [c0[0], c0[1] + r], [c0[0] + r * 0.4, c0[1] - r * 0.6]]), '#d8c89e', { w: 2.6, tone: 0.3, hatch: 0, shadow: poly([[c0[0] - r, c0[1]], [c1[0] - r, c1[1]], [c1[0] - r * 0.2, c1[1] + r], [c0[0] - r * 0.2, c0[1] + r]]) });
    C.raw(`<ellipse cx="${f(c1[0] - r * 0.3)}" cy="${f(c1[1] + r * 0.2)}" rx="${f(r * 0.72)}" ry="${f(r * 0.95)}" fill="#e6d8b0" stroke="#2a1a0a" stroke-width="2.4"/>`);
    for (const k of [0.62, 0.4, 0.2]) C.raw(`<ellipse cx="${f(c1[0] - r * 0.3)}" cy="${f(c1[1] + r * 0.2)}" rx="${f(r * 0.72 * k)}" ry="${f(r * 0.95 * k)}" fill="none" stroke="#8a7650" stroke-width="1.3"/>`); }
  ORDER.forEach((k, i) => { if (i === 3) return; EL.glow(C, RC[i], 70 + i * 10, k, 0.3 + i * 0.16); EL.runePaint(C, k, RC[i], RS, { sy: SQ, w: 11 }); });
  EL.glow(C, RC[3], 130, 'toxin', 0.95); EL.glow(C, RC[3], 56, 'toxin', 0.9);
  EL.inkStroke(C, [r5[0][0], [(r5[0][0][0] + r5[0][1][0]) / 2, (r5[0][0][1] + r5[0][1][1]) / 2], r5[0][1]], 11, 'toxin', { drips: 0 });
  EL.inkStroke(C, [br[0], [(br[0][0] + tip[0]) / 2, (br[0][1] + tip[1]) / 2], tip], 11, 'toxin', { drips: 0, tail: false });
  // speed streaks: the brush's point swept along the strip from where it was to where it is, and the fist's path above
  { const A0 = EL.ally(C, cls, poses[0], at, sc, ao), A1 = EL.ally(C, cls, poses[1], at, sc, ao), A2 = EL.ally(C, cls, poses[2], at, sc, ao), gs = [A0.grip(), A1.grip(), A2.grip()];
    for (const [dy, w, op] of [[-26, 3, 0.35], [-6, 4, 0.5], [14, 3, 0.35], [34, 2.4, 0.25]]) C.raw(`<path d="${CK.pathD([[gs[0][0] + 30, gs[0][1] + dy - 6], [gs[1][0], gs[1][1] + dy + 6], [gs[2][0] + 24, gs[2][1] + dy]], false)}" stroke="#f4ecd0" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}"/>`); }
  // the after-images: the same arm and brush where they were a moment ago, faint, the older fainter
  const drawArm = (p, q, op) => { const A = EL.ally(C, cls, p, at, sc, ao), g = A.grip(), L = Math.hypot(q[0] - g[0], q[1] - g[1]), ax = [(q[0] - g[0]) / L, (q[1] - g[1]) / L];
    C.raw(`<g opacity="${op}">`); A.put(['upperarm_f', 'forearm_f', 'hand_f']); EL.brush(C, g, ax, L - 34, { back: 44, w: 5.4, hair: 30, ink: 'toxin' }); A.put(['hand_f']); C.raw('</g>'); return A; };
  drawArm(poses[0], ghostAt[0], 0.2); drawArm(poses[1], ghostAt[1], 0.36);
  // the hero himself
  const A = EL.ally(C, cls, poses[2], at, sc, ao), g = A.grip(), Lg = Math.hypot(tip[0] - g[0], tip[1] - g[1]), ax = [(tip[0] - g[0]) / Lg, (tip[1] - g[1]) / Lg];
  console.warn('grip ' + g.map(Math.round) + ' want ' + gripFor(tip).map(Math.round) + ' palm ' + A.palm().map(Math.round) + ' eye ' + A.eye().map(Math.round) + ' poses ' + JSON.stringify(poses[2]));
  A.put(['upperarm_f', 'forearm_f', 'hand_f', 'upperarm_n', 'forearm_n', 'hand_n']);
  EL.brush(C, g, ax, Lg - 34, { back: 44, w: 5.4, hair: 30, ink: 'toxin' });
  A.put(['hand_f']);
  // the new rune's light on his face and hands
  EL.lightOn(C, cls, poses[2], { at, scale: sc, hide: ao.hide, mirror: true, rot: 0 }, { from: RC[3], cols: ['#e0f0a0', '#e0f0a0'], k: 10, rim: 0.8, wash: 0.22, spot: [A.eye(), 90] });
  return C.svg();
};
