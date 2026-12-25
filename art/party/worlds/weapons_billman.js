// The three things a Billman can be given (data/run.json). Base, Breaker, Hookman, Shieldmate: all four hold them the same way.
// Only the bill's own layer changes: near fist low on the haft, far fist leading, the haft slides through both when he strikes.
// Shapes as in tools/art/items3d/callings.py.
'use strict';
const K = require('./kit_held');
const { E, INK, at, wire, clip, edge, RUST, small, curve, tube } = K, { add, sub, mul, lerp, rot, mix, ell } = E;
const TH = -50 * Math.PI / 180, h = 96 * 1.055, WN = [306, 520], SOCK = add(WN, rot([3.64 * h, 0], TH)), BUTT = -4.94 * h, H = 0.9;
// Q: canvas px along the haft from where the head begins (the fists are at -369 and -156), v+ is the side of the edge. P: the same, for the heads
const Q = at(SOCK, TH), P = at(SOCK, TH, H);
const fig = (seed, hang) => { const f = K.figure(seed, ['thing'], WN); return hang ? f.joint('held_hang', hang, 'thing') : f; };
const cut = (f, pts, o) => f.part(pts, { shade: 0.3, k: 0.7, hatch: false, cast: false, ...o });
// the bright plate a rune is set in, on a haft
const plate = (f, u, w, h) => { const i = [[u - w, -h], [u + w, -h], [u + w, h], [u - w, h]].map(q => [...Q(...q), 1]); f.flat(i, '#c9ced4', { stroke: INK, sw: 1, k: 0.1 }); f.flat([i[1], i[2], i[3]], '#969da6', { k: 0.1 }); f.line([lerp(i[0], i[2], 0.2), lerp(i[0], i[2], 0.5)], 1.8, '#ffffff', { op: 0.95 }); };
// the pen's hatching on a flat of iron, thinner than its shadow side
function hatch(f, pg, a, d, col = INK, o = 0.34) { const b = E.bbox(pg), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]]; clip(f, pg, () => { for (let k = -R; k < R; k += d) { const m = add(c, mul(n, k + f.r() * 1.2)); f.line([add(m, mul(u, -R)), add(m, [0.6, 0.6]), add(m, mul(u, R))], 0.9, col, { op: o }); } }); }
const lit = (f, l, w, c = '#eef1f2', o = 1) => f.line(l.map(q => P(...q)), w, c, { op: o });

// ------------------------------------------------------------------ HEDGE BILL: a hedger's hook tied to a crooked hazel pole that still has its bark
function hedgeBill() {
  const f = fig(8101), bark = '#75603f';
  f.bone('thing');
  const line = [[BUTT, 3], [-440, -3], [-369, 0], [-300, 5], [-225, -4], [-156, 0], [-80, 4], [-30, -1], [26, 0]].map(q => Q(...q)), W = t => 13 + 1.2 * Math.sin(t * 17) + (Math.abs(t - 0.36) < 0.02 || Math.abs(t - 0.74) < 0.016 ? 2.4 : 0);
  const p = K.shaft(f, line, W, bark, 8101, { N: 60, grain: 24 });
  clip(f, p.pg, () => {   // bark: pale flecks across, a lit side, the peeled end
    f.line(p.C.map((c, i) => add(c, mul(K.nrm(p.C, i), -3.6))), 2.2, '#a98f62', { op: 0.55 });
    for (let i = 0; i < 34; i++) { const j = 7 + Math.floor(f.r() * 50), c = add(p.C[j], mul(K.nrm(p.C, j), (f.r() - 0.6) * 9)), n = K.nrm(p.C, j); f.line([c, add(c, mul(n, 2.4 + f.r() * 2))], 1.2, f.r() < 0.6 ? '#b8a27a' : INK, { op: 0.7 }); }
    f.flat([Q(BUTT - 4, -10), Q(BUTT + 30, -10), Q(BUTT + 24, -4), Q(BUTT + 33, 0), Q(BUTT + 25, 4), Q(BUTT + 29, 10), Q(BUTT - 4, 10)], '#c2a672', { k: 0.2 }); f.line([Q(BUTT + 30, -8), Q(BUTT + 24, -4), Q(BUTT + 33, 0), Q(BUTT + 25, 4), Q(BUTT + 29, 8)], 1.3, INK, { op: 0.85 });
    f.line([Q(BUTT, 4), Q(BUTT + 26, 4)], 2.4, '#7d6440', { op: 0.6 });
  }, 0.6);
  for (const [u, v] of [[-318, -4], [-104, 5]]) { f.part(ell(Q(u, v), 6.2, 5, TH, 10), { fill: '#86694a', shade: 0.4, ...small }); f.line(ell(Q(u, v), 2.6, 2, TH, 8), 1, INK, { op: 0.8 }); }   // where the side twigs were cut
  // the blade: broad, brown-black from the forge and from years of wet, whetted bright only along the edge
  const s = 900, HB = [[.022, .012], [.060, .0175], [.112, .0250], [.158, .0265], [.196, .0150], [.219, -.0140], [.223, -.0500], [.210, -.0860], [.194, -.1040, 1], [.195, -.0840], [.190, -.0600], [.176, -.0400], [.156, -.0330], [.138, -.0400], [.114, -.0520], [.082, -.0545], [.054, -.0450], [.036, -.024], [.022, -.012]];
  const M = (x, z) => P((x - .022) * s + 22, -z * s), bl = HB.map(([x, z, k]) => k ? [...M(x, z), 1] : M(x, z));
  cut(f, bl, { fill: '#7a746e', shade: 0.4, tex: 'mottle8101', texOp: 0.4, inkW: 1.6, inkHeavy: 3.2 });
  clip(f, bl, () => {
    f.flat([[.02, .02], [.06, .024], [.158, .034], [.21, .02], [.232, -.02], [.21, -.022], [.18, .006], [.12, .010], [.06, .004], [.02, .002]].map(q => M(...q)), '#8d8a86', { op: 0.6 });   // the back's bevel, where the light lies
    for (let i = 0; i < 26; i++) { const t = Math.pow(f.r(), 1.5), c = M(.199 + .018 * Math.sin(t * 2.6) + (f.r() - 0.5) * .014, -.098 + t * .085), a = (1 - t) * 6 + 2.5; f.flat(Array.from({ length: 8 }, (_, j) => { const q = j / 8 * 6.283, m = a * (0.6 + f.r() * 0.7); return add(c, [Math.cos(q) * m, Math.sin(q) * m]); }), RUST[i % 4], { op: 0.6, k: 0.7 }); }   // rust, eating up from the point
    for (let i = 0; i < 22; i++) { const c = M(.04 + f.r() * .17, -.03 + f.r() * .045), a = 2 + f.r() * 4; f.flat(ell(c, a, a * 0.7, f.r() * 3, 7), f.r() < 0.5 ? '#4e4a48' : '#7f7a75', { op: 0.45 }); }   // hammer marks
  });
  hatch(f, [[.02, .000], [.07, -.004], [.13, -.006], [.18, -.012], [.208, -.045], [.21, -.09], [.185, -.05], [.15, -.03], [.1, -.05], [.05, -.045], [.02, -.012]].map(q => M(...q)), TH + 1.0, 5.4);
  K.stain(f, bl, M(.075, -.030), 22, 7, RUST, 1, 0.55); K.stain(f, bl, M(.15, .012), 24, 6, RUST, 1, 0.45);
  const eg = [[.194, -.100], [.1925, -.082], [.187, -.0605], [.1745, -.0425], [.156, -.0362], [.139, -.0430], [.1145, -.0545], [.082, -.0565], [.0555, -.0465], [.040, -.029]];
  clip(f, bl, () => { f.line(eg.map(([x, z]) => M(x, z + .0055)), 7, '#9b9fa3', { op: 0.8 }); f.line(eg.map(([x, z]) => M(x, z + .0095)), 1, INK, { op: 0.55 }); f.line(eg.slice(0, 5).map(([x, z]) => M(x, z + .0018)), 2.2, '#dfe3e6'); f.line(eg.slice(5).map(([x, z]) => M(x, z + .0018)), 2.2, '#dfe3e6'); });
  for (const [x, z] of [[.124, -.0485], [.094, -.0555]]) { const a = M(x - .0045, z - .001), m = M(x, z + .0075), b = M(x + .003, z - .001); f.flat([[...a, 1], [...m, 1], [...b, 1]], INK); }   // nicks: fence wire and stones
  // iron ring, straw cord, its end
  K.collar(f, P, 6, 26, 12, 13.5, '#54565c'); K.stain(f, [P(6, -12), P(26, -13), P(26, 13), P(6, 12)], P(18, 4), 9, 3, RUST, 0.4, 0.6);
  // a sprig of the last hedge, under the lashing: up the back, away from the edge
  const tw = [[-40, -8], [-8, -17], [22, -32], [52, -40], [80, -58]].map(q => P(...q)); wire(f, tw, 2.6, '#5c4630');
  const leaf = (u, v, a, k) => { const c = P(u, v), L = z => add(c, rot([z[0] * k, z[1] * k], TH + a)), g = f.r() < 0.5 ? '#64803a' : '#567233'; f.part([[0, 0, 1], [6, -6.5], [14, -7], [23, 0, 1], [14, 7], [6, 6]].map(z => z[2] ? [...L(z), 1] : L(z)), { fill: g, shade: 0.36, ...small }); f.line([L([1, 0]), L([20, 0])], 1.1, '#2f4220', { op: 0.9 }); f.line([L([5, -3.5]), L([15, -4])], 1.3, '#93ad5c', { op: 0.8 }); };
  leaf(-6, -18, -1.9, 0.9); leaf(20, -32, 0.5, 1); leaf(34, -36, -1.7, 1.05); leaf(56, -42, 0.75, 0.95); leaf(78, -56, -0.7, 1.12);
  for (let i = 0; i < 8; i++) { const u = -52 + i * 7, a = Q(u, -9.5), b = Q(u + 4.5, 9.5), m = Q(u + 3.6, 0); f.line([a, m, b], 8, INK); f.line([a, m, b], 5.8, i % 3 ? '#a68a50' : '#957a44'); for (let j = 0; j < 4; j++) { const z = lerp(a, b, 0.14 + j * 0.24); f.line([add(z, rot([-1.6, 1.6], TH)), add(z, rot([2.2, -1.4], TH))], 1, '#5c4826', { op: 0.85 }); } f.line([lerp(a, b, 0.12), lerp(a, b, 0.36)], 1.6, '#d6be84', { op: 0.8 }); }
  { const e = [Q(-46, 9), Q(-55, 16), Q(-52, 27), Q(-60, 36)]; f.line(e, 6, INK); f.line(e, 4, '#a68a50'); f.line(e.map(z => add(z, [-0.8, -0.8])), 1.2, '#d6be84', { op: 0.7 }); }
  return f;
}

// ------------------------------------------------------------------ LONG BILL: the regiment's; straight edge, horn, fluke, a spike as long as all the rest, livery cloth nailed round the grip
function longBill() {
  const f = fig(8102, Q(-192, 6)), ash = '#6a4a30', cl = '#3f726c';
  f.bone('thing');
  K.shaft(f, [Q(BUTT + 10, 0), Q(-250, 0.5), Q(16, 0)], [13, 13], ash, 8102, { N: 40, grain: 26 });
  f.part([Q(BUTT + 24, -8), Q(BUTT + 24, 8), Q(BUTT, 6.5), [...Q(BUTT - 18, 0), 1], Q(BUTT, -6.5)], { fill: '#50555c', shade: 0.45, ...small }); f.line([Q(BUTT + 21, -4.5), Q(BUTT, -3.6)], 1.4, '#aeb3b8', { op: 0.8 });
  // the livery cloth between the hands and a hand's breadth beyond
  const c0 = -345, c1 = -186, t = tube([Q(c0, 0), Q((c0 + c1) / 2, 0), Q(c1, 0)], q => 18.5 + Math.sin(q * 21) * 0.9, 36);
  f.part(t.pg, { fill: cl, tex: 'weave8102', texOp: 0.55, shade: 0.42, k: 0.5, inkW: 1.5, inkHeavy: 2.8, cast: false });
  clip(f, t.pg, () => { f.line([Q(c0, -5.6), Q(c1, -5.6)], 2.4, '#7fb0a8', { op: 0.55 }); for (let u = c0 + 12; u < c1; u += 21) { f.line([Q(u, -10), Q(u + 8, 0), Q(u + 5, 10)], 1.2, INK, { op: 0.6 }); } f.line([Q(c0, 3.4), Q(c1, 2.4)], 1.4, '#203f3c', { op: 0.9 }); }, 0.5);
  for (let i = 0; i < 7; i++) for (const v of [-4.6, 5.6]) f.rivet(Q(c0 + 10 + i * 23 + (v > 0 ? 9 : 0), v), 2.5, '#c09a4c');
  // langets up the haft, the rune's place, the socket
  for (const v of [-6.2, 6.2]) { f.part([Q(-96, v - 2.4), Q(6, v - 2.8), Q(6, v + 2.8), Q(-96, v + 2.4)], { fill: '#454954', shade: 0.4, inkW: 1, sharp: true, cast: false }); for (const u of [-86, -58]) f.rivet(Q(u, v), 1.8, '#9aa0a6'); }
  f.part([Q(-43, -9.5), Q(-19, -9.5), Q(-19, 9.5), Q(-43, 9.5)], { fill: '#454954', shade: 0.42, inkW: 1.4, sharp: true, cast: false }); plate(f, -31, 7.6, 5.4); f.line([Q(-42, -7.6), Q(-20, -7.6)], 1.3, '#a9aeb6', { op: 0.8 });
  K.collar(f, Q, -8, 14, 11.5, 12.5, '#454954');
  // the head
  const s = 780, M = (x, z) => P((x - .016) * s + 6, -z * s * 1.02);
  const HL = [[.016, .0115], [.052, .0120], [.064, .0170], [.072, .040], [.074, .062, 1], [.084, .040], [.094, .0180], [.112, .0100], [.160, .0076], [.2, .0066], [.2, -.0066], [.160, -.0076], [.140, -.0110], [.138, -.022], [.152, -.044], [.178, -.074, 1], [.150, -.0640], [.128, -.0520], [.108, -.0480], [.062, -.0480], [.034, -.0440], [.020, -.026], [.016, -.0115]].map(([x, z, k]) => k ? [...M(x, z), 1] : M(x, z));
  cut(f, HL, { fill: '#8d96a2', shade: 0.34, tex: 'mottle8102', texOp: 0.25, inkW: 1.6, inkHeavy: 3 });
  clip(f, HL, () => {
    f.flat([[.018, .012], [.1, .014], [.14, .006], [.12, -.012], [.06, -.014], [.02, -.010]].map(q => M(...q)), '#aab3bd', { op: 0.55 });
    f.flat([[.071, .03], [.074, .062], [.0775, .056], [.0775, .02]].map(q => M(...q)), '#c4ccd4', { op: 0.75 });
    f.line([[.024, -.020], [.06, -.028], [.106, -.030], [.136, -.036], [.166, -.062]].map(q => M(...q)), 1.1, INK, { op: 0.5 });   // where the bevel of the edge begins
    f.scratches(M(.07, -.02), 26, 7);
  });
  hatch(f, [[.018, -.004], [.07, -.012], [.14, -.013], [.15, -.04], [.178, -.074], [.12, -.049], [.06, -.047], [.02, -.026]].map(q => M(...q)), TH + 1.0, 5.2);
  const eg = [[.175, -.0715], [.150, -.0610], [.128, -.0490], [.107, -.0450], [.062, -.0450], [.035, -.0415]];
  clip(f, HL, () => { f.line(eg.map(([x, z]) => M(x, z + .0035)), 7, '#b4bcc5', { op: 0.85 }); f.line(eg.map(([x, z]) => M(x, z + .0010)), 2.6, '#eef2f5'); });
  // the spike: square, one side lit, its ridge to us
  const sp = [[.104, -.0098], [.150, -.0086], [.296, 0, 1], [.150, .0086], [.104, .0098]].map(([x, z, k]) => k ? [...M(x, z), 1] : M(x, z));
  cut(f, sp, { fill: '#97a0ac', shade: 0.05, inkW: 1.4, inkHeavy: 2.2, k: 0.3 }); f.flat([M(.104, 0), M(.150, 0), M(.294, 0), M(.150, -.0082), M(.104, -.0094)], '#525b67', { k: 0.3 }); f.line([M(.108, 0), M(.288, 0)], 1.1, INK, { op: 0.7, straight: true }); f.line([M(.112, .0052), M(.265, .0012)], 1.7, '#eef2f5', { op: 0.9, straight: true });
  f.raw(`<path d="${E.smooth(sp, true, 0.3)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`);
  f.part([Q(8, -8.5), Q(26, -7), Q(26, 7), Q(8, 8.5)], { fill: '#454954', shade: 0.45, inkW: 1.2, sharp: true, cast: false }); f.rivet(Q(17, 0), 2.2, '#aab0b6');
  // the cloth's two loose ends
  f.bone('held_hang');
  for (const [dx, L, k] of [[5, 46, 0.12], [-3, 60, 0]]) { const a = Q(-192, 7), e = [a, add(a, [dx, L * 0.35]), add(a, [dx - 4, L * 0.7]), add(a, [dx + 1, L])], tb = tube(e, q => 7 + q * 5.5, 14); f.part(tb.pg, { fill: mix(cl, '#000', k), tex: 'weave8102', texOp: 0.5, shade: 0.42, ...small, k: 0.35 }); f.line(tb.C.slice(1, 12).map(z => add(z, [-1.8, 0])), 1.4, '#7fb0a8', { op: 0.6 }); }
  f.part(ell(Q(-192, 6), 5.4, 4.6, TH, 9), { fill: cl, shade: 0.42, ...small }); f.rivet(Q(-192, 5), 2.2, '#c09a4c');
  return f;
}

// ------------------------------------------------------------------ GATE HOOK: an iron from the abbey's gate on a new oak haft; the great hook that held the leaf comes back at him who holds it
function gateHook() {
  const s = 760, M = (x, z) => P((x - .012) * s, -z * s), f = fig(8103, M(.058, -.012)), oak = '#bb9862', ir = '#6a6f7a', D = '#4b4e58';
  f.bone('thing');
  K.shaft(f, [Q(BUTT + 10, 0), Q(-250, -0.5), Q(16, 0)], [14.5, 14.5], oak, 8103, { N: 40, grain: 30 });
  f.part([Q(BUTT + 26, -8.5), Q(BUTT + 26, 8.5), Q(BUTT + 6, 10.5), Q(BUTT - 9, 8), Q(BUTT - 14, 0), Q(BUTT - 9, -8), Q(BUTT + 6, -10.5)], { fill: D, shade: 0.45, ...small }); f.line([Q(BUTT + 22, -5), Q(BUTT - 4, -6)], 1.6, '#a3a8b0', { op: 0.75 });
  K.wound(f, Q, -338, -196, 17, 15, '#5a3a26');
  // the strap up the haft, nails, two bands with a rune's place in each
  f.part([Q(-140, -6.4), Q(14, -7), Q(14, 7), Q(-140, 6.4)], { fill: ir, shade: 0.35, inkW: 1.2, cast: false, k: 0.3 }); f.line([Q(-138, -4.4), Q(8, -5)], 1.5, '#b0b5bd', { op: 0.75 });
  for (const u of [-130, -78, -26]) f.rivet(Q(u, 0), 2.6, '#8e949c');
  for (const u of [-104, -52]) { f.part([Q(u - 14, -11.5), Q(u + 14, -11.5), Q(u + 14, 11.5), Q(u - 14, 11.5)], { fill: D, shade: 0.42, inkW: 1.5, inkHeavy: 2.6, sharp: true, cast: false }); plate(f, u, 8.6, 6.6); f.line([Q(u - 13, -9.6), Q(u + 13, -9.6)], 1.5, '#a3a8b0', { op: 0.8 }); }
  // behind it: the hinge's knuckle with its pin, and the strap's lily, beaten flat
  const L = (a, b) => M(.092 + a * 1.16, .034 + b * 1.2), F = [[-.008, 0], [-.008, .014], [-.017, .022], [-.030, .016], [-.036, .006, 1], [-.047, .018], [-.043, .036], [-.027, .043], [-.015, .038], [-.013, .047], [-.0195, .062], [-.012, .078], [0, .094, 1], [.012, .078], [.0195, .062], [.013, .047], [.015, .038], [.027, .043], [.043, .036], [.047, .018], [.036, .006, 1], [.030, .016], [.017, .022], [.008, .014], [.008, 0]].map(([x, z, k]) => k ? [...L(x, z), 1] : L(x, z));
  cut(f, F, { fill: ir, shade: 0.36, tex: 'mottle8103', texOp: 0.3, inkW: 1.5, inkHeavy: 2.8, k: 0.9 });
  clip(f, F, () => { f.line([L(-.003, .004), L(-.004, .04), L(-.006, .062), L(-.001, .084)], 2.4, '#b9bec6', { op: 0.8 }); f.line([L(-.012, .031), L(-.028, .034), L(-.039, .024)], 2.2, '#b9bec6', { op: 0.75 }); f.line([L(.012, .030), L(.030, .032), L(.039, .020)], 1.6, '#a3a8b0', { op: 0.6 }); });
  f.line([L(-.014, .027), L(0, .031), L(.014, .027)], 1.4, INK, { op: 0.8 }); for (const z of [.016, .046]) f.rivet(L(0, z), 2.6, '#9aa0a9');
  K.stain(f, F, L(.03, .03), 10, 4, RUST, 1, 0.5);
  f.part([[.064, .017], [.071, .015], [.071, .035], [.064, .033]].map(q => M(...q)), { fill: '#6e737c', shade: 0.4, ...small }); f.part([[.114, .015], [.122, .017], [.122, .033], [.114, .035]].map(q => M(...q)), { fill: '#6e737c', shade: 0.4, ...small });
  f.part([[.070, .010], [.115, .010], [.115, .040], [.070, .040]].map(q => M(...q)), { fill: ir, shade: 0.42, inkW: 1.4, inkHeavy: 2.6, cast: false, sharp: true }); f.line([M(.092, .010), M(.092, .040)], 1.5, INK, { op: 0.85 }); f.line([M(.072, .034), M(.113, .034)], 1.8, '#a3a8b0', { op: 0.75 });
  // the great hook, forged round: thickest at the bend, drawn to a point
  const c = [[.004, 0], [.070, 0], [.128, .002], [.176, -.012], [.203, -.046], [.196, -.086], [.160, -.110], [.120, -.106], [.092, -.086]].map(q => M(...q));
  const W = t => { const X = [0, .2, .5, .72, .9, 1], V = [.0142, .0142, .0200, .0180, .0104, .0008]; let i = 0; while (i < 4 && t > X[i + 1]) i++; return (V[i] + (V[i + 1] - V[i]) * (t - X[i]) / (X[i + 1] - X[i])) * 2 * s * H; };
  const hk = tube(c, W, 64);
  f.part(hk.pg, { fill: ir, shade: 0.42, k: 0.6, tex: 'mottle8103', texOp: 0.35, inkW: 1.7, inkHeavy: 3.6, cast: false });
  clip(f, hk.pg, () => {
    const off = (a, b, k) => hk.C.slice(a, b).map((z, i) => add(z, mul(K.nrm(hk.C, i + a), k * W((i + a) / 64))));
    f.line(off(2, 60, 0.3), 5, '#2f3139', { op: 0.55 }); f.line(off(2, 34, -0.22), 4.4, '#878d97', { op: 0.75 }); f.line(off(3, 26, -0.3), 1.8, '#d3d8de', { op: 0.85 }); f.line(off(40, 58, 0.22), 2.2, '#8f959f', { op: 0.6 });
    for (let i = 0; i < 24; i++) { const j = 3 + Math.floor(f.r() * 54), z = add(hk.C[j], mul(K.nrm(hk.C, j), (f.r() - 0.5) * W(j / 64) * 0.8)); f.line([z, add(z, [2 + f.r() * 4, 1 + f.r() * 2])], 1.3, f.r() < 0.55 ? INK : '#9aa0a9', { op: 0.55 }); }
  }, 0.6);
  K.stain(f, hk.pg, M(.17, -.105), 16, 6, RUST, 0.6, 0.5); K.stain(f, hk.pg, M(.06, -.004), 12, 4, RUST, 0.6, 0.45);
  f.line([[.150, -.1000], [.126, -.0965], [.103, -.0860]].map(q => M(...q)), 2.4, '#e8ecef', { op: 0.95 });   // worn bright where the leaf hung
  K.collar(f, Q, -4, 16, 12.5, 13.5, D); K.collar(f, P, 24, 34, 12, 12, D);
  // two links and a ring, hanging from the knuckle's foot
  f.bone('held_hang');
  const a = M(.058, -.012); K.chain(f, [a, add(a, [1, 14]), add(a, [0, 30])], 10, '#5a5e67');
  const rg = add(a, [0, 46]), e = ell(rg, 14, 14, 0, 26), tb = tube([...e, e[0]], [5.4, 5.4], 60); f.part(tb.pg, { fill: ir, shade: 0.42, k: 0.3, hatch: false, inkW: 1.4, inkHeavy: 2, cast: false }); f.line(e.slice(13, 22), 1.6, '#d0d5db', { op: 0.85 });
  return f;
}

const all = hang => Object.fromEntries([['billman', 21], ['billman__breaker', 22], ['billman__hookman', 22], ['billman__shieldmate', 22]].map(([r, z]) => [r, { thing: { as: z + '_bill' }, ...(hang ? { held_hang: { bone: 'bill', z: z + 0.3, hang: 'hang' } } : {}) }]));
module.exports = {
  heroes: [{ key: 'w_hedge_bill', name: 'Hedge Bill', build: hedgeBill }, { key: 'w_long_bill', name: 'Long Bill', build: longBill }, { key: 'w_gate_hook', name: 'Gate Hook', build: gateHook }],
  held: { w_hedge_bill: all(), w_long_bill: all(1), w_gate_hook: all(1) },
};
