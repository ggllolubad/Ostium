'use strict';
// Break the Bench (exhaust set; Offer). Chain: the long bench stood across his small fire -> his mace has come down on
// the middle of it and the seat plank has snapped: both halves have dropped into a V, their splintered ends down in
// the flames, chips still in the air -> the fire comes up through the break and has the broken ends already (char, a
// broken ember line): he is feeding his own bench to it (burns a card from his own hand).
// Anchor: the floor line and the break point over the fire. Each half is built in its own frame from its outer feet
// (which stay on the floor) and turned about them, so its broken end comes down to the fire; the fire stands on the
// floor under the break; the mace's head is solved onto the broken ends; the chips start there.
// Layers: glow -> the fire -> each half (far legs, stretcher stub, near leg, apron, seat plank, splinters) -> char on
// the ends in the fire -> a low lick of flame in front -> him -> his mace's head over the break -> chips.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly } = K;
const WOOD = '#8a6842', WOOD_D = '#6a4c30', WOOD_T = '#a8855a', PALE = '#d6b88c';
module.exports = () => {
  const C = hy.card('bw_break_the_bench', { land: [690, 420] }); P.inkDefs(C); const r = C.r;
  const yF = 590, cx = 716, half = 236, seatH = 122, th = 17, Lleg = 26;
  // one half in its own frame: origin at its outer near foot, x toward the break, y up (negative); sg mirrors it
  const halfBench = (foot, sg, ang, jag) => {
    // (P.at closed its own group; draw in an explicit one so the mirror and the turn are one transform)
    C.raw(`<g transform="translate(${f(foot[0])},${f(foot[1])}) scale(${sg},1) rotate(${ang})">`);
    const board = (pts, col, o = {}) => C.cel(poly(pts), col, Object.assign({ w: 3.6, hatch: 0.2, tone: 0.16 }, o));
    // far legs (behind, darker), the snapped stub of the stretcher, the near leg
    board([[44, -6], [58, -6], [72, -seatH], [56, -seatH]], WOOD_D, { tone: 0.1 });
    board([[half - 62, -8], [half - 48, -8], [half - 40, -seatH], [half - 56, -seatH]], WOOD_D, { tone: 0.1 });
    board([[12, -44], [118, -40], [126, -36], [112, -33], [124, -29], [12, -30]], WOOD_D, { shadow: poly([[0, -36], [140, -34], [140, -20], [0, -20]]) });
    board([[-6, 0], [12, 0], [Lleg + 8, -seatH], [Lleg - 12, -seatH]], WOOD, { shadow: poly([[4, 4], [20, 4], [Lleg + 14, -seatH], [Lleg, -seatH]]), light: poly([[-6, 0], [0, 0], [Lleg - 6, -seatH], [Lleg - 12, -seatH]]) });
    board([[half - 108, 0], [half - 90, 0], [half - 82, -seatH], [half - 100, -seatH]], WOOD, { shadow: poly([[half - 98, 4], [half - 84, 4], [half - 76, -seatH], [half - 90, -seatH]]) });
    // the apron under the seat, and the seat plank: its front edge (in shadow) and its top face (lit), ending in the break
    const j = jag, ex = half;   // j: the break's offsets along the plank, top to bottom
    board([[2, -seatH + 2], [ex - 26 + j[3], -seatH + 2], [ex - 34 + j[4], -seatH + 22], [8, -seatH + 20]], WOOD_D, { tone: 0.1 });
    const y0 = -seatH - 24, y1 = -seatH + 2, yt = y0 - 11;
    board([[-34, y0], [ex + j[1], y0], [ex + j[2] - 10, y0 + 9], [ex + j[3] + 6, y0 + 17], [ex + j[4] - 8, y1], [-34, y1]], WOOD, { shadow: poly([[-40, y0 + 10], [ex + 30, y0 + 10], [ex + 30, y1 + 6], [-40, y1 + 6]]), hatch: 0.25 });
    board([[-34, y0], [-20, yt], [ex + j[0] - 4, yt], [ex + j[1], y0]], WOOD_T, { tone: 0.08, hatch: 0, light: poly([[-30, y0 - 2], [-20, yt], [ex, yt], [ex, yt + 4], [-22, yt + 4]]) });
    for (let k = 0; k < 4; k++) { const y = y0 + 5 + k * 5 + r() * 2, x0 = -26 + r() * 60, x1 = x0 + 70 + r() * 110; C.line(`M${f(x0)},${f(y)}C${f(x0 + 40)},${f(y + 1.5)} ${f(x1 - 40)},${f(y - 1.5)} ${f(Math.min(ex - 12, x1))},${f(y + 0.6)}`, { w: 1.3, col: '#2a180c', op: 0.5 }); }
    // the bench's arm at its outer end: a post up from the seat and the arm rail on it
    board([[-27, yt + 2], [-14, yt + 2], [-12, yt - 46], [-25, yt - 46]], WOOD, { shadow: poly([[-20, yt + 4], [-10, yt + 4], [-8, yt - 50], [-18, yt - 50]]) });
    board([[-40, yt - 58], [34, yt - 52], [38, yt - 46], [34, yt - 41], [-40, yt - 46], [-44, yt - 52]], WOOD_T, { shadow: poly([[-50, yt - 49], [44, yt - 45], [44, yt - 36], [-50, yt - 40]]), tone: 0.1 });
    // the break: long splinters of fresh pale wood standing out of the plank's end, and the pale torn face
    C.raw(`<path d="${poly([[ex + j[1] - 12, y0 + 1], [ex + j[1], y0], [ex + j[2] - 10, y0 + 9], [ex + j[3] + 6, y0 + 17], [ex + j[4] - 8, y1], [ex + j[4] - 22, y1 - 1]])}" fill="${PALE}" opacity="0.9"/>`);
    X.splinters(C, [[ex + j[0] - 6, yt + 2], [ex + j[1], y0], [ex + j[2] - 8, y0 + 9], [ex + j[3] + 4, y0 + 17], [ex + j[4] - 8, y1]], [1, 0.08], { len: 30, w: 7, lw: 1.8, n: 7 });
    C.raw('</g>');
    const rr = ang * Math.PI / 180, M = (x, y) => { const xr = x * Math.cos(rr) - y * Math.sin(rr), yr = x * Math.sin(rr) + y * Math.cos(rr); return [foot[0] + sg * xr, foot[1] + yr]; };
    return { M, top: M(ex, y0), bot: M(ex - 6, y1), under: [M(ex - 70, y1 + 1), M(ex - 34, y1 + 1), M(ex - 8, y1)], y0, y1, ex }; };
  const footL = [cx - half - 6, yF], footR = [cx + half + 6, yF];
  P.ground(C, cx, 300, yF + 4);
  C.glow(cx, yF - 60, 240, '#ffb050', 0.42);
  // the fire, standing on the floor under the break
  X.fire(C, [cx, yF + 4], 150, 210, { n: 4, smoke: 0.4, drift: 0.04 });
  const HR = halfBench(footR, -1, th, [0, 6, -4, 8, -2]), HL = halfBench(footL, 1, th, [0, -5, 7, -3, 6]);
  // the broken ends are in the fire: char along the underside of each, a broken ember line where it stops
  for (const H of [HL, HR]) S.charOn(C, H.under, 13, { inward: [H.under[1][0], H.under[1][1] - 30] });
  X.fire(C, [cx + 4, yF + 6], 74, 62, { n: 3, smoke: 0, bare: true });
  // him: bent right over at the bottom of the blow, the mace's head down on the broken ends
  // (a deep stride: rear leg driven back, front knee bent; the front shin is solved so both soles are on the floor)
  const o = { at: [0, 0], scale: 0.9, rot: 0, hide: ['door', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 30, head: -12, thigh_n: 30, shin_n: 4, foot_n: -24, thigh_f: -42, shin_f: 44, hand_n: 0 };
  { let bs = 1e9, bv = 44; for (let v = 20; v <= 70; v += 2) { const t = X.fig(C, 'bulwark', Object.assign({}, base, { shin_f: v }), o), d = Math.abs(t.bbox('foot_n')[3] - t.bbox('foot_f')[3]); if (d < bs) { bs = d; bv = v; } } base.shin_f = bv; }
  const R0 = X.fig(C, 'bulwark', base, o), sole = Math.max(R0.bbox('foot_n')[3], R0.bbox('foot_f')[3]); o.at = [282, yF + 6 - sole];
  const target = [cx - 6, (HL.top[1] + HR.top[1]) / 2 - 16];
  let pose = null, bd = 1e9; for (let ua = -86; ua <= -20; ua += 3) for (let fa = 10; fa <= 64; fa += 3) for (let m = 16; m <= 56; m += 8) { const p2 = Object.assign({}, base, { upperarm_n: ua, forearm_n: fa, mace: m }), t = X.fig(C, 'bulwark', p2, o), tip = t.tip('mace'), d = Math.hypot(tip[0] - target[0], tip[1] - target[1]) + Math.abs(fa - 24) * 0.3; if (d < bd) { bd = d; pose = p2; } }
  const R = X.fig(C, 'bulwark', pose, o); P.ground(C, o.at[0] - 10, 170, yF + 4);
  R.draw();
  // chips of the plank thrown up and out from the break
  const top = [cx, target[1] - 30];
  for (const [dx, dy, a, k] of [[-86, -70, -40, 1.2], [40, -120, 62, 1.0], [112, -52, 18, 1.35], [-24, -168, -80, 0.8], [168, -124, 40, 0.9], [-150, -138, 10, 0.7], [78, -196, -30, 0.65]]) X.woodChip(C, [top[0] + dx, top[1] + dy], a, k);
  for (const [dx, dy, a, L] of [[-66, -52, -140, 44], [52, -84, -62, 52], [124, -30, -22, 40]]) { const q = [top[0] + dx, top[1] + dy], rr = a * Math.PI / 180; P.dry(C, [[q[0] - Math.cos(rr) * (L + 26), q[1] - Math.sin(rr) * (L + 26)], [q[0] - Math.cos(rr) * 26, q[1] - Math.sin(rr) * 26]], 4, C.pal[3], { dry: 1, body: false, op: 0.4, bristles: 3 }); }
  console.error('  bench: tip err', bd.toFixed(1), JSON.stringify(pose));
  C._R = R; return C.svg();
};
