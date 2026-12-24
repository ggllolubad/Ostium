// The three things an Oracle can be given (data/run.json). She lifts them where the hourglass hung; the hourglass goes to her rope belt.
// Base: the dice lie in her open hand, their cup on her wrist; the lens she holds out before her; the astrolabe hangs from her fist by its own ring.
// Augur, Chronomancer and Fatebinder have that hand full (staff, quill): all three things hang there by the hourglass's cord.
'use strict';
const K = require('./kit_held'), B = require('../body'), T2 = require('./kit_touch2');
const { E, INK, at, wire, clip, GREEN, S, small, curve, tube, turned, collar } = K, { add, sub, mul, lerp, rot, mix, ell, frame } = E;
const skin = '#d4c0ae', skinS = '#7a6672', red = '#8e2018', bn = '#d8cba6';
const WN = [394, 300], EN = [316, 394], P0 = [400, 312], BELT = [330, 482];
const fig = seed => { const f = K.figure(seed, ['thing', 'hand', 'dice', 'front', 'hang', 'hook'], WN); return f.joint('held_belt', BELT); };

// a cord from p down to y, red strip tied on it
function cord(f, p, l) {
  f.line([p, add(p, [2, l * 0.5]), add(p, [1, l])], 3.4, INK); f.line([p, add(p, [2, l * 0.5]), add(p, [1, l])], 1.7, '#b09a62');
  f.part([add(p, [-4, l * 0.25]), add(p, [4, l * 0.2]), add(p, [7, l * 0.62]), add(p, [3, l * 0.72]), add(p, [6, l * 1.1]), add(p, [0, l * 1.05]), add(p, [-3, l * 0.6])], { fill: red, shade: 0.4, ...small });
}
// where the hand is shut on a staff, the cord comes out over the edge of the fist before it falls
function hook(f) { f.bone('hook'); const l = [add(P0, [-15, -5]), add(P0, [-8, -11]), add(P0, [-1, -7]), add(P0, [0, 3])]; f.line(l, 4, INK); f.line(l, 2.1, '#b09a62'); }
// her hourglass, put by on the rope
function putBy(f) {
  f.bone('held_belt');
  const k = BELT, c = add(k, [0, 48]), w = '#4a3020', W = (x, y) => add(c, [x * 0.86, y * 0.86]);
  cord(f, k, 22); f.part(ell(add(k, [0, 1]), 5, 4, 0, 9), { fill: red, shade: 0.4, ...small });
  f.part(S([W(-12, -21), W(12, -21), W(2.4, 0), W(12, 21), W(-12, 21), W(-2.4, 0)]), { fill: '#c8d4d8', shade: 0.25, inkW: 1.2, cast: false, hatch: false });
  f.flat([W(-7, -11), W(7, -11), W(1, -1), W(-1, -1)], '#cdbb92'); f.flat([W(-10, 20), W(10, 20), W(0, 9)], '#cdbb92'); f.line([W(0, -1), W(0, 10)], 1, '#cdbb92'); f.line([W(-8, -18), W(-3.6, -8)], 1.3, '#fff', { op: 0.75 });
  for (const x of [-14, 14]) { f.line([W(x, -21), W(x, 21)], 3.8, INK, { straight: true }); f.line([W(x, -21), W(x, 21)], 1.9, w, { straight: true }); }
  for (const y of [-25, 25]) f.part(S([W(-17, y - 3.6), W(17, y - 3.6), W(17, y + 3.6), W(-17, y + 3.6)]), { fill: w, shade: 0.4, ...small });
}

// ------------------------------------------------------------------ BONE DICE
function die(f, c, s, a, pips) {   // a cube of old bone: top, near side, far side
  const ca = Math.cos(a), sa = Math.sin(a), X = [ca * s, sa * s * 0.5], Y = [-sa * s, ca * s * 0.5], Z = [0, -s * 0.92], V = (x, y, z) => add(c, add(add(mul(X, x - 0.5), mul(Y, y - 0.5)), mul(Z, z)));
  const fc = [[[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0.16, pips[0]], [[[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], sa > 0 ? 0 : -0.3, pips[1]], [[[1, 1, 1], [1, 0, 1], [1, 0, 0], [1, 1, 0]], sa > 0 ? -0.34 : 0, pips[2]], [[[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], 0, pips[1]]];
  const J = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  const vis = [true, ca > 0, (X[1] * 1) > 0, X[1] < 0];
  fc.forEach(([v, l, n], i) => { if (!vis[i]) return; const p = v.map(z => V(...z)); f.part(S(p), { fill: mix(bn, l > 0 ? '#fff' : '#3a2618', Math.abs(l) * 1.25), shade: 0.14, maxShade: 2, inkW: 1.3, inkHeavy: 1.7, cast: false, hatch: l < 0, k: 0.3 });
    for (const [u, w] of J[n]) { const m = add(lerp(lerp(p[0], p[1], 0.5 + u * 0.27), lerp(p[3], p[2], 0.5 + u * 0.27), 0.5 + w * 0.27), [0, 0]); f.flat(ell(m, s * 0.085, s * (i ? 0.1 : 0.06), 0, 7), '#22150e'); } });
  f.line([V(0.05, 1, 0.97), V(0.95, 1, 0.97)], 0.9, '#fff8e4', { op: 0.7, straight: true });
}
function cup(f, p, l, full) {   // the leather cup, hung mouth up
  const t = add(p, [1, l]), Q = (y, x) => add(t, [x, y]);
  for (const x of [-15, 15]) { const h = [Q(27, x), Q(12, x * 0.45), Q(-2, 0)]; f.line(h, 3, INK); f.line(h, 1.4, '#b09a62'); }   // two threads of the cord, through holes under its rim
  cord(f, p, l);
  f.part(ell(Q(25, 0), 21, 6.5, 0, 18), { fill: '#1c110b', shade: 0, inkW: 1.6, inkHeavy: 2, cast: false });
  if (full) { die(f, Q(24, -9), 16, 0.5, [5, 3, 2]); die(f, Q(25, 9), 16, 1.05, [4, 6, 1]); die(f, Q(18, 1), 15.5, 0.75, [6, 2, 5]); }
  const b = turned(f, Q, [[26, 21], [30, 21.5], [50, 19.5], [70, 18.5], [74, 17]], '#8a5630', { rings: [] });
  f.flat([Q(25, -21), Q(29, -12), Q(31, 0), Q(29, 12), Q(25, 21), Q(20, 21), Q(24, 0), Q(20, -21)].slice(0, 5).concat([Q(27.5, 14), Q(29, 0), Q(27.5, -14)]), '#b07a4a', { op: 0.9 }); f.line([Q(25, -21), Q(29.5, -11), Q(31, 0), Q(29.5, 11), Q(25, 21)], 1.6, INK);
  clip(f, b, () => { const z = [-20, -12, -4, 4, 12, 20].map((x, i) => Q((i % 2 ? 44 : 56) + 2 * Math.cos(x / 14), x)); f.line(z, 2.6, '#22130b', { straight: true }); f.line(z.map(c => add(c, [0, 2.2])), 0.9, '#c08a58', { straight: true, op: 0.6 }); f.stitches([Q(32, 13), Q(48, 12.4), Q(72, 11)], '#d8b88a', 1); for (const y of [36, 66]) f.line([Q(y, -21), Q(y + 3.5, 0), Q(y, 21)], 1.4, INK, { op: 0.75 }); });
}
const MF = q => add(WN, rot(q, 0.06));
const FRONT = [[-16, -9], [-3, -15], [4, -27], [13, -36], [24, -34], [23, -26], [17, -18], [13, -8], [20, -5], [31, -5.5], [44, -4], [51, -12], [52, -24], [58, -31], [67, -22], [64, 6], [30, 22], [-16, 22]];   // the thumb, the near finger and the palm's rim: what lies before the thing held
function openHand(f, M, sk, elbow, T) { f.bone('hand'); T2.cupHand(f, M, sk, [], { elbow }); }
function openFront(f, M, sk, elbow) { f.bone('front'); clip(f, FRONT.map(q => [...M(q), 1]), () => T2.cupHand(f, M, sk, [], { elbow }), 0.01); }
function boneDice() {
  const f = fig(7701);
  f.bone('thing'); cup(f, P0, 26, false);
  const w = [add(WN, [-8, -8]), add(WN, [-3, 2]), add(WN, [2, 9]), add(WN, [7, 15])];
  openHand(f, MF, skin, EN);
  f.bone('dice'); f.flat([[8, -4], [14, -18], [30, -24], [48, -20], [54, -8], [36, -3]].map(MF), '#1c120e', { op: 0.6 }); die(f, MF([24, -9]), 18.5, 0.45, [6, 5, 3]); die(f, MF([44, -12]), 17.5, 1.1, [4, 2, 6]); die(f, MF([33, -27]), 17, 0.8, [5, 3, 1]);
  openFront(f, MF, skin, EN); f.line(w, 4.2, INK); f.line(w, 2.2, '#b09a62');   // the cord round her wrist, that the cup hangs by
  f.bone('hang'); cup(f, P0, 26, true);
  hook(f); putBy(f); return f;
}

// ------------------------------------------------------------------ SEER'S LENS: grey glass in a gilt oval, a constellation burning in it that is in no sky
function lens(f, Q, r) {
  const vg = '#7a7348', br = '#b08a3c', c = u => Q(66 + u, 0);
  turned(f, Q, [[-52, 4], [-48, 8], [-40, 9.5], [-30, 7], [2, 6.8], [14, 7.4]], '#6e4426', { rings: [3] }); f.line([Q(-26, -3), Q(10, -3)], 1.2, '#c08a58', { op: 0.6 });
  turned(f, Q, [[12, 6], [16, 9.5], [21, 6.5], [27, 9], [31, 8], [36, 11], [41, 9]], vg, { rings: [1, 3] });
  const ov = k => ell(c(0), r * 1.14 * k, r * k, Math.atan2(...sub(Q(1, 0), Q(0, 0)).reverse()), 40);
  f.part(ov(1.32), { fill: vg, shade: 0.4, inkW: 1.6, inkHeavy: 3, cast: true }); f.line([...ov(1.17), ov(1.17)[0]], 3.4, mix(vg, '#000', 0.45)); f.line([...ov(1.12), ov(1.12)[0]], 2.2, br); f.line(ov(1.13).slice(18, 30), 1.6, '#ffe6a8', { op: 0.9 });
  const o = ov(1.24); for (let i = 1; i < 40; i += 5) { f.part(ell(o[i], 3, 3, 0, 8), { fill: br, shade: 0.35, ...small }); }
  f.part(ov(1), { fill: '#59707a', shade: 0.4, light: '#8aa6ae', shadow: '#26343c', hatch: false, inkW: 1.3, inkHeavy: 1.6, cast: false });
  clip(f, ov(1), () => { f.stroke([Q(66 - r * 0.7, -r * 0.35), Q(66 - r * 0.2, -r * 0.75), Q(66 + r * 0.5, -r * 0.6)], 6, '#d8ecf0', { op: 0.5 }); f.flat([Q(66 - r, r * 0.4), Q(66 + r * 0.2, r * 0.5), Q(66 + r, -r * 0.1), Q(66 + r, r), Q(66 - r, r)], '#1c2a34', { op: 0.35 });
    const s = [[-0.62, -0.32], [-0.1, -0.5], [0.16, -0.08], [0.62, -0.28], [0.6, 0.3], [0.16, -0.08], [-0.24, 0.42]].map(([x, y]) => Q(66 + x * r, y * r)); K.glowLine(f, s, 7, '#ffe79a', 0.35); f.line(s, 1.3, '#ffe79a', { straight: true });
    for (const p of s) { K.glow(f, p, 5, '#ffe79a', 0.6); const a = 3.6; f.flat(S([add(p, [0, -a]), add(p, [1, -1]), add(p, [a, 0]), add(p, [1, 1]), add(p, [0, a]), add(p, [-1, 1]), add(p, [-a, 0]), add(p, [-1, -1])]), '#fffbe0'); } }, 1);
  for (const [u, v] of [[18, 3], [34, -4], [66, r * 1.24]]) f.flat(ell(Q(u, v), 2.6, 1.8, u, 7), GREEN[u % 4], { op: 0.8 });
}
function seersLens() {
  const f = fig(7702), A = -54 * Math.PI / 180;
  f.bone('thing'); lens(f, at(add(WN, [2, 0]), A), 25);
  { const p = at(add(WN, [2, 0]), A)(-46, 0), l = [p, add(p, [-8, 10]), add(p, [-2, 20]), add(p, [6, 12]), add(p, [2, 1])]; f.line(l, 3.6, INK); f.line(l, 1.9, '#5c4a7a'); }
  f.bone('hand'); B.grip(f, WN, EN, -Math.PI / 2 - 0.9, 18, skin, { shadow: skinS, tex: 'mottle' + f.o.seed, inline: true, bend: -0.08, quiet: true });
  f.line([...ell(add(WN, [5, -5]), 3, 4, 0, 8), ell(add(WN, [5, -5]), 3, 4, 0, 8)[0]], 1.6, '#cfc8b8');   // her ring of bone
  f.bone('hang'); const Qh = at(add(P0, [1, 30]), Math.PI / 2);
  { const l = [add(P0, [0, 2]), add(P0, [-6, 18]), add(P0, [-2, 36]), add(P0, [4, 36]), add(P0, [8, 18]), add(P0, [2, 2])]; f.line(l, 3.6, INK); f.line(l, 1.9, '#5c4a7a'); }
  f.part(ell(add(P0, [0, 8]), 4.5, 5, 0, 9), { fill: red, shade: 0.4, ...small }); lens(f, (u, v) => Qh((u + 52) * 0.8, v * 0.8), 25);
  hook(f); putBy(f); return f;
}

// ------------------------------------------------------------------ DROWNED ASTROLABE: it hangs by its ring, as they do, and is still wet
function astrolabe() {
  const f = fig(7703), vg = '#6f6a40', br = '#b08a3c';
  f.bone('thing'); cord(f, P0, 20);
  const c = add(P0, [2, 76]), R = 37, C = (r, a) => add(c, [Math.cos(a) * r, Math.sin(a) * r]), P = (x, y) => add(c, [x, y]);
  { const r = ell(P(0, -57), 7.5, 7.5, 0, 14); wire(f, [...r, r[0]], 3.4, br); f.part(ell(P(0, -46.5), 4.6, 4.2, 0, 10), { fill: br, shade: 0.4, ...small }); }
  f.part([P(-15, -31), P(-10, -39), P(-4, -44), P(4, -44), P(10, -39), P(15, -31)], { fill: vg, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false });   // the throne
  f.part(ell(c, R, R, 0, 34), { fill: vg, shade: 0.34, maxShade: 11, inkW: 1.6, inkHeavy: 3.2 });
  { const e = r => { const l = ell(c, r, r, 0, 34); return [...l, l[0]]; }; f.line(e(R - 1.8), 1.2, '#cdbb78', { op: 0.6 }); f.flat(ell(c, R - 8, R - 8, 0, 30), '#2f3a30'); f.line(e(R - 8), 1.5, INK); for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; f.line([C(R - 7, a), C(R - (i % 3 ? 4.4 : 2.6), a)], 1, INK, { op: 0.85, straight: true }); } }
  const ring = (o, r, w) => { const l = ell(P(...o), r, r, 0, 28); f.line([...l, l[0]], w + 1.8, INK); f.line([...l, l[0]], w, br); f.line(l.slice(14, 22), 0.9, '#ffe0a0', { op: 0.8 }); };
  for (const [a, b] of [[[-29, 0], [29, 0]], [[0, -29], [0, 29]]]) { f.line([P(...a), P(...b)], 4.6, INK, { straight: true }); f.line([P(...a), P(...b)], 2.6, '#9a7834', { straight: true }); }
  ring([0, 6], 21, 2.8); ring([4, -5], 11, 2.4);   // the rete: the sun's road and the pole's
  for (const a of [0.5, 1.4, 2.5, 3.6, 4.5, 5.6]) { const p = C(17, a), d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]]; f.part(S([add(p, mul(n, 2.8)), add(p, mul(d, 10)), add(p, mul(n, -2.8))]), { fill: br, shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false }); }
  { const a = -0.62, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], q = (u, v) => add(c, add(mul(d, u), mul(n, v))); f.part(S([q(-36, -1), q(-28, -3.6), q(28, -3.6), q(36, 1), q(28, 3.6), q(-28, 3.6)]), { fill: mix(br, '#fff', 0.14), shade: 0.35, inkW: 1.4, inkHeavy: 2, cast: false }); f.line([q(-27, -1.6), q(27, -1.6)], 1.1, '#ffe6a8', { op: 0.8, straight: true }); }
  f.part(ell(c, 5, 5, 0, 8), { fill: br, shade: 0.4, ...small }); f.line([P(-1.8, -1.8), P(0.6, -2.4)], 1.2, '#ffe6a8');
  for (let i = 0; i < 12; i++) { const a = f.r() * 6.283, r = R * (0.7 + 0.28 * f.r()); f.flat(ell(C(r, a), 2 + f.r() * 3, 1.6 + f.r() * 1.8, a, 8), GREEN[Math.floor(f.r() * 4)], { op: 0.8 }); }
  for (const [x, y, r] of [[25, -20, 5], [31, -13, 3.6], [19, -26, 3.4]]) { const p = P(x, y); f.part(ell(p, r, r * 0.86, 0.4, 9), { fill: '#b8ae94', shade: 0.4, ...small }); f.line([add(p, [-r * 0.4, 0]), add(p, [r * 0.35, r * 0.1])], 1.2, INK, { op: 0.8 }); }
  for (const [p, w, l] of [[[P(-14, -30), P(-28, -16), P(-32, 6), P(-25, 24), P(-29, 42), P(-24, 56)], 7.5, '#47602a'], [[P(-29, 8), P(-38, 20), P(-36, 36), P(-41, 48)], 6, '#33491f']]) { const t = tube(p, q => w * (0.7 + 0.5 * Math.sin(q * 7)) * (1 - 0.55 * q), 34); f.part(t.pg, { fill: l, shade: 0.4, k: 0.7, ...small }); f.line(t.C.slice(1, 32), 0.9, '#9ab05a', { op: 0.75 }); }
  hook(f); putBy(f); return f;
}

// where each rig's cord hangs from, and where on the rope the hourglass goes
const at3 = (belt) => ({ bone: 'pelvis', hang: 'hang', ...belt });
const hang = (part, glass, piv, belt) => ({ [part]: { as: glass, at: [piv[0] - P0[0], piv[1] - P0[1]] }, held_belt: at3(belt) });
const others = part => ({
  oracle__augur: { ...hang(part, '35_hourglass', [458, 392], { z: 24.3, at: [-46, 2] }), hook: { bone: 'hand_n', z: 35.3, at: [58, 80] } },
  oracle__chronomancer: { ...hang(part, '35_hourglass', [458, 392], { z: 24.3, at: [-50, 2] }), hook: { bone: 'hand_n', z: 35.3, at: [58, 80] } },
  oracle__fatebinder: hang(part, '35_hourglass', [388, 398], { z: 24.3, at: [8, 2] }),
});
const bb = { bone: 'pelvis', z: 14.3, hang: 'hang' };
module.exports = {
  heroes: [{ key: 'w_bone_dice', name: 'Bone Dice', build: boneDice }, { key: 'w_seers_lens', name: "Seer's Lens", build: seersLens }, { key: 'w_astrolabe', name: 'Drowned Astrolabe', build: astrolabe }],
  held: {
    w_bone_dice: { oracle: { thing: { as: '23_hourglass' }, hand: { as: '24_hand_n' }, dice: { bone: 'hand_n', z: 24.2 }, front: { bone: 'hand_n', z: 24.4 }, held_belt: bb }, ...others('hang') },
    w_seers_lens: { oracle: { thing: { bone: 'hand_n', z: 23.2 }, hand: { as: '24_hand_n' }, held_belt: bb, hide: ['23_hourglass'] }, ...others('hang') },
    w_astrolabe: { oracle: { thing: { as: '23_hourglass' }, held_belt: bb }, ...others('thing') },
  },
};
