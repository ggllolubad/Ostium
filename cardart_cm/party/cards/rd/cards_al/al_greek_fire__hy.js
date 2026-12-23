'use strict';
// Greek Fire (AA, 2026-12-23). Night at sea. From the foredeck of a galley he bears down on the pump of a bronze siphon -> the lion's mouth over the prow throws a burning stream -> it lies on the water itself and burns there,
// and it has closed all round a boat with a foe in it. Layers: sky, sea -> fire behind the boat -> boat, foe -> fire before it -> stream -> oars, hull -> him, siphon -> lion.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), PV = require('../parts_pv'), E3 = require('../parts_el3'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_greek_fire', { land: [800, 400] }), lit = '#ffb860', H = 214, B = [842, 452], M0 = [520, 262], r = Z.rng(7);
  C.raw(`<rect x="-10" y="-10" width="1140" height="240" fill="${Z.lin(C, [0, 0], [0, H], [[0, '#0a1420'], [0.7, '#1c2e3a'], [1, '#3a4a4a']])}"/>`);
  for (let i = 0; i < 46; i++) { const x = r() * 1120, y = r() * 150; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.7 + r() * 1.5)}" fill="#e8ecd8" opacity="${f(0.3 + r() * 0.5)}"/>`); }
  PV.halo(C, [B[0], 230], 420, 0.5, '#c86a20');
  // a dark coast far off
  C.raw(`<path d="M-10,${H + 2}V196Q90,170 190,188T400,196Q520,206 640,${H}Z" fill="#101c22"/><path d="M880,${H + 2}Q980,190 1130,184V${H + 2}Z" fill="#141c1e"/>`);
  Z.waves(C, H, 640, { base: ['#1e3238', '#081014'], cold: '#7a9ca0', lights: [[B[0], B[1] - 10, 460, '#ff9a38', 0.85]], n: 760, seed: 5 });
  const FC = { cols: ['#b04c14', '#ec8a28', '#ffcc60', '#fff8d8'] }, T = (x, y, a, l, w, b, s) => A2.tongue([x, y], a, l, w, b, s);
  // the ring of fire on the water, its far half
  const far = [], X = [[-300, 28], [-262, 8], [-215, -10], [-168, -24], [-118, -32], [-66, -38], [-14, -40], [40, -39], [92, -34], [142, -26], [190, -14], [232, 2], [262, 22]]; X.forEach(([x, y], i) => { const k = 0.75 + 0.5 * r(), edge = Math.abs(x) > 220 ? 0.72 : 1; far.push(T(B[0] + x, B[1] + y + 8, -90 + (r() - 0.5) * 24 + 5, (i % 3 === 1 ? 236 : 150) * k * edge, 25 + r() * 8, i % 2 ? 26 : -26, i + 2)); if (i % 2) far.push(T(B[0] + x + 24, B[1] + y + 8, -96, 84 * k, 18, 20, i + 40)); });
  A2.tornFire(C, [A.ribD(X.map(([x, y]) => [B[0] + x, B[1] + y]), [10, 20, 22, 20, 10], 40, 0.2, 3), ...far], [], { ...FC, seed: 6, warp: 40, r: [7, 17, 32], eat: 0.6, glow: 0.7 });
  // the boat and the foe in it, axe still up, one arm thrown before its hood
  const b = E3.rowBoat(C, [B[0], B[1] + 20], 158, 3); b.back();
  const fp = b.P(0.04, 0.02); Z.foe(C, fp, 330, { k: 0.52, face: -1, bend: [0, 2, 8, 16, 24], head: -12, L: [B[0] - 120, B[1] - 40], lit, glow: 0.3, eyes: 'wide', seed: 4, shadow: false, back: { sh: [896, 262], el: [946, 250], wr: [962, 170], a: -80, kind: 'axe', L: 64, side: -1 }, armN: [[812, 316], [776, 258], { hand: 'open', flip: true }] });
  { const raw = C.raw; C.raw = function (t) { const u = String(t); if (u.includes('#1c2a2e') || u.includes('#7a8a84') || u.includes('#c8c0a0')) return this; return raw.call(C, t); }; b.front(); C.raw = raw; }
  C.raw(`<path d="${smooth([[684, 486], [740, 478], [842, 484], [940, 484], [1000, 478], [1010, 500], [930, 524], [842, 530], [750, 524], [690, 506]], true, 0.9)}" fill="#24180e" opacity="0.85" ${Z.blur(C, 5)}/>`); Z.waves(C, 482, 560, { base: ['#2a1a0e', '#4a2a12'], cold: '#c87a34', lights: [[842, 520, 260, '#ffb450', 0.8]], n: 90, seed: 3, x0: 690, x1: 996, clip: 'M690,488Q840,506 998,484Q960,530 846,538Q730,534 690,488Z' });
  // the near half of the ring: it lies on the water in front of the planks, low in the middle so that the boat shows
  const near = [], Y = [[-300, 30, 78], [-268, 52, 104], [-226, 72, 74], [-176, 88, 46], [-122, 98, 56], [-66, 104, 34], [-8, 106, 44], [50, 104, 34], [108, 98, 58], [160, 86, 48], [208, 70, 84], [246, 50, 96], [272, 28, 66]]; Y.forEach(([x, y, h], i) => near.push(T(B[0] + x, B[1] + y + 6, -90 + (r() - 0.5) * 26, h * (0.9 + r() * 0.3), 15 + h * 0.09, i % 2 ? 24 : -24, i + 60), T(B[0] + x + 22, B[1] + y + 6, -80 + (r() - 0.5) * 30, h * 0.6, 12, i % 2 ? -20 : 20, i + 90)));
  C.raw(`<path d="${A.ribD(Y.map(([x, y]) => [B[0] + x, B[1] + y + 14]), [14, 26, 28, 26, 14], 40, 0.2, 8)}" fill="#ff9430" opacity="0.5" ${Z.blur(C, 9)}/>`);
  A2.tornFire(C, [A.ribD(Y.map(([x, y]) => [B[0] + x, B[1] + y]), [8, 15, 17, 15, 8], 40, 0.25, 9), ...near], [], { ...FC, seed: 11, warp: 26, r: [5, 12, 22], eat: 0.5, glow: 0.6 });
  for (let i = 0; i < 26; i++) PV.fleck(C, [560 + r() * 520, 60 + r() * 330], 1 + r() * 1.5, [0.2, -1], 3);
  // the galley: oars out of the hull, planks sweeping up into the prow
  const dk = x => 446 - Math.pow(Math.max(0, x - 60) / 400, 2.2) * 62, HW = [[-20, dk(0)], [120, dk(120)], [250, dk(250)], [360, dk(360)], [452, dk(452)]], stem = [[470, 372], [462, 440], [430, 520], [372, 640]];
  for (const [x, y, ex, ey] of [[36, 520, -70, 660], [142, 522, 60, 650], [246, 520, 176, 650]]) void [x, y, ex, ey];
  C.raw(`<path d="${smooth(HW.map(([x, y], i) => [x - 4, y - 26 + i * 5]), false)}L452,440L-20,470Z" fill="#1c110a" stroke="${INK}" stroke-width="4"/>`); Z.line(C, HW.map(([x, y], i) => [x - 4, y - 28 + i * 5]), 9, '#6a4630'); Z.line(C, HW.map(([x, y], i) => [x - 4, y - 31 + i * 5]), 2.4, '#e0a468', 0.7);
  // foredeck: its inner side shows a little over the rail
  // siphon: a bronze boiler on its deck block, a rocker over it, the pipe forward to the lion
  const BR = { col: '#a8742e', dark: '#2a1507', lite: '#ffd488', w: 4.6, lx: 1, spec: '#fff2c8' }, bx = 352, by = 452;
  A.tube(C, [[bx + 36, 372], [bx + 72, 350], [bx + 88, 300], [bx + 116, 268], [480, 262]], 26, 24, { ...BR, col: '#96642a' });
  A.lathe(C, [bx, by], [[0, 52], [10, 56], [14, 50], [88, 50], [94, 55], [104, 55], [120, 34], [126, 12]], { e: 0.2, ...BR }); for (const h of [30, 72]) C.raw(`<path d="M${bx - 50},${by - h}Q${bx},${by - h + 12} ${bx + 50},${by - h}" stroke="#2a1507" stroke-width="3" fill="none" opacity="0.7"/>`);
  A.tube(C, [[bx, 338], [bx, 276]], 19, 15, BR); // post of the rocker
  const g1 = [214, 236], g2 = [262, 252], e2 = [402, 298.5], bar = X2 => A.tube(X2, [[180, 225], [300, 264.5], [e2[0] + 6, e2[1] + 2]], 15, 15, { col: '#8a5e38', dark: '#24140a', lite: '#f0c48c', w: 4 });
  A.tube(C, [[392, 297], [391, 356]], 9, 9, { col: '#8a8a84', dark: '#22221f', lite: '#f4f0e0', w: 3.6 });
  const R = Z.al(C, { torso: 16, head: -4, thigh_f: -30, shin_f: 24, thigh_n: 14, shin_n: 10 }, { foot: [134, 474], scale: 0.6, ground: false, lit: { dx: 5, dy: 4, rim: '#ffb060' } }, { n: { to: g2, grip: -162 }, f: { to: g1, grip: -162, front: true }, both: bar });
  R.put(); C.raw(`<circle cx="${bx}" cy="282" r="10" fill="#c89440" stroke="${INK}" stroke-width="4"/><circle cx="391" cy="295" r="6" fill="#c8c4b4" stroke="${INK}" stroke-width="3.4"/>`);
  // the near side of the hull stands before his boots
  C.raw(`<path d="${smooth([...HW, ...stem], false, 0.8)}L-20,640Z" fill="${Z.lin(C, [470, 380], [-20, 560], [[0, '#8a5a34'], [0.3, '#5e3e26'], [1, '#22160e']])}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`);
  for (let k = 1; k < 6; k++) { const q = HW.map(([x, y], i) => [x - k * k * 1.2 * (i / 4) - k * 7 * (i / 4), y + k * 31 + k * 2 * (i / 4)]); Z.line(C, q, 3.6, '#0c0704', 0.9); Z.line(C, q.map(p => [p[0], p[1] + 4]), 1.8, '#d89a5c', 0.5); for (let i = 0; i < 3; i++) { const p = Z.lerp(q[i], q[i + 1], 0.5); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1] - 14)}" r="3" fill="#120a05"/>`); } }
  for (const [x, y] of [[62, 524], [176, 520], [288, 506]]) { C.raw(`<ellipse cx="${x}" cy="${y}" rx="17" ry="14" fill="#0a0604" stroke="#b07a48" stroke-width="3.4"/>`); A.tube(C, [[x + 2, y + 1], [x + 60, y + 52], [x + 128, y + 118]], 13, 11, { col: '#9a7048', dark: '#2a1a0e', lite: '#f0c088', w: 3.6 }); }
  Z.line(C, stem.map(p => [p[0] - 7, p[1]]), 15, INK); Z.line(C, stem.map(p => [p[0] - 7, p[1]]), 8, '#b07a48');
  Z.line(C, HW.map(p => [p[0], p[1] + 2]), 24, INK); Z.line(C, HW.map(p => [p[0], p[1] + 2]), 16, '#80563a'); Z.line(C, HW.map(p => [p[0], p[1] - 3]), 4, '#f0b878', 0.8);
  Z.lionSide(C, M0, 0.92, { a: 6 }); 
  // the stream: out of the lion, down in one arc on to the ring's near left end
  const S = [[M0[0] - 10, M0[1] + 6], [M0[0] + 18, M0[1] + 9], [M0[0] + 48, M0[1] + 22], [584, 322], [604, 404], [600, 486]];
  A2.tornFire(C, [A.ribD(S, [3, 8, 14, 24, 30, 40], 40, 0.16, 5), T(560, 280, -36, 74, 12, 24, 5), T(600, 340, -28, 84, 15, 26, 8), T(612, 400, -40, 76, 15, 22, 3), T(566, 330, 128, 54, 11, 22, 4), T(578, 420, 140, 50, 12, 20, 9), T(566, 490, -120, 70, 16, 22, 7), T(640, 490, -58, 92, 17, -24, 6)], [A.ribD(S.slice(1, 5), [2, 6, 9, 8], 30, 0, 2)], { ...FC, seed: 9, warp: 22, r: [5, 11, 19], eat: 0.4, glow: 0.8 });
  PV.halo(C, [M0[0] + 26, M0[1] + 8], 60, 0.55, '#ffd070');
  return C.svg(); };
