// World II, the Leech Swarm, redrawn (2026-12-23). "The fen's own. They wait in the warm shallows." The village barber's jar of medicinal leeches,
// brown glass, dropped and staved in, and what has come of them since: medicinal leeches as they are, olive with the two rust lines down the back,
// but as long as a forearm. The jar lies where it fell, its linen lid still tied round the neck, some still finding their way out by the hole. The heap
// has something under it. It is the barber.
// Built facing right. The jar lies on its side, mouth toward the right and a little to us; the heap spills from it; four rear up and feel for warmth.
'use strict';
const M = require('./kit_mire3');
const { C, G, W3, E, INK, F2, F3, V2, pal, clip, split, side, form, CL, SK, rnd } = M;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 790;
const LC = [pal('#34372a', { d: '#1c1e18', dd: '#0c0d0b', l: '#777b5c' }), pal('#2c2b25', { d: '#181815', dd: '#0a0a09', l: '#6a6757' }), pal('#46301f', { d: '#271a14', dd: '#110b09', l: '#8f6a4a' })];
// a leech along pts, tail first. w its thickest; o.fed: blown tight with blood, stripes stretched thin; o.k: which colouring; o.look: the head lifted, its cup open
function leech(f, pts, w, o = {}) {
  const S = F2.spline(pts, 8), n = 8, P = Array.from({ length: n }, (_, i) => S[Math.round(i / (n - 1) * (S.length - 1))]), pr = o.fed ? [0.4, 0.86, 1.06, 1.12, 1.04, 0.74, 0.38, 0.26] : [0.42, 0.72, 0.94, 1, 0.92, 0.74, 0.5, 0.36], T = F2.tube(P, pr.map(v => v * w), { curve: true, steps: 5 }), c = o.fed ? LC[2] : LC[o.k ?? 0], N = n - 1;
  const d0 = norm(sub(P[1], P[0])), d1 = norm(sub(P[N], P[N - 1])), nm = T.normal(N / 2), lit = nm[0] * f.L[0] + nm[1] * f.L[1] > 0 ? 1 : -1;
  // the tail's sucker, a disc set flat on what it holds
  form(f, ell(add(P[0], mul(d0, -w * 0.06)), w * 0.22, w * 0.36, Math.atan2(d0[1], d0[0]), 12), { fill: c.c, shadow: c.dd, light: c.l, shade: 0.4, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }, null);
  const q = [...T.poly.slice(0, T.S.length), add(T.at(N, 0.5), mul(d1, w * 0.12)), add(T.at(N, -0.5), mul(d1, w * 0.12)), ...T.poly.slice(T.S.length), add(T.at(0, -0.4), mul(d0, -w * 0.12)), add(T.at(0, 0.4), mul(d0, -w * 0.12))];
  if (o.cast !== false) f.flat(q.map(z => add(z, [-w * 0.12, w * 0.2])), '#070605', { op: 0.55 });
  form(f, q, { fill: c.c, shadow: c.d, light: c.l, shade: 0.06, inkW: 1.6, inkHeavy: 3, cast: false, hatch: false, gritOp: 0.25 }, () => {
    f.flat(T.band(-0.05, N, -lit * 0.18, -lit * 1.2, 24), c.d, { op: 0.85 }); f.flat(T.band(-0.05, N, -lit * 0.56, -lit * 1.2, 24), c.dd, { op: 0.6 }); f.flat(T.band(0.2, N - 0.2, lit * 0.5, lit * 0.86, 24), c.l, { op: 0.4 });
    // the two rust lines and the black beading between them
    for (const [v, k] of [[lit * 0.34, 0.2], [-lit * 0.14, 0.14]]) { f.flat(T.band(0.3, N - 0.1, v - k * 0.5, v + k * 0.5, 24), '#8a4e25', { op: v * lit > 0 ? 0.85 : 0.6 }); f.line(T.run(0.3, N - 0.1, v, 20), Math.max(1, w * 0.04), '#c78a4a', { op: 0.5 }); }
    const m = Math.round(T.S.reduce((a, s, i) => i ? a + E.len(sub(s.c, T.S[i - 1].c)) : 0, 0) / (w * 0.17)); for (let i = 1; i < m; i++) { const t = N * i / m; f.line([T.at(t, 1), T.at(t + 0.05, 0.4), T.at(t + 0.06, 0), T.at(t + 0.05, -0.4), T.at(t, -1)], 1, '#080706', { op: rnd(f, 0.25, 0.6) }); if (i % 3 === 0) f.flat(ell(T.at(t, lit * 0.1), w * 0.06, w * 0.05, 0, 6), '#080706', { op: 0.9 }); }
    // wet: the light runs along it in pieces
    let t = 0.4; while (t < N - 0.6) { const l = rnd(f, 0.3, 1.1); f.stroke(T.run(t, Math.min(N - 0.2, t + l), lit * 0.68, 5), w * 0.085, '#e9ead2', { op: 0.75 }); t += l + rnd(f, 0.5, 1.5); } });
  // the head: a lip drawn out over a dark cup, flesh of one piece with the neck
  if (o.look) { const F = frame(add(P[N], mul(d1, w * 0.06)), Math.atan2(d1[1], d1[0]), w), up = rot([0, -1], Math.atan2(d1[1], d1[0]))[1] < 0 ? 1 : -1, y = v => v * up; form(f, F([[-0.3, y(-0.2)], [0, y(-0.23)], [0.24, y(-0.24)], [0.4, y(-0.12)], [0.34, y(-0.02)], [0.22, y(0.1)], [0.14, y(0.23)], [-0.02, y(0.24)], [-0.3, y(0.2)]]), { fill: c.c, shadow: c.d, light: c.l, shade: 0.2, inkW: 0, inkHeavy: 0, cast: false, hatch: false }, null); f.line(F([[-0.24, y(-0.2)], [0, y(-0.23)], [0.24, y(-0.24)], [0.4, y(-0.12)], [0.34, y(-0.02)], [0.22, y(0.1)], [0.14, y(0.23)], [-0.02, y(0.24)], [-0.24, y(0.2)]]), 2.2, INK); f.flat(F([[0.3, y(-0.06)], [0.2, y(-0.02)], [0.1, y(0.1)], [0.08, y(0.19)], [0.15, y(0.16)], [0.24, y(0.06)]]), '#3c1a16', { stroke: INK, sw: 1 }); f.line(F([[-0.1, y(-0.14)], [0.12, y(-0.16)], [0.3, y(-0.15)]]), 1.5, '#e9ead2', { op: 0.7 }); }
  return T;
}
function leechSwarm() { const f = M.fig(244, { groundY: GY, inkHeavy: 4 }); draw(f); return W3.tidy(f); }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), fo = (l, w, c, o) => V2.fold(f, l, w, c, o);
  const JA = -0.2, J0 = [172, 690], J = q => q.map(([x, y, z]) => { const p = add(J0, rot([x, y], JA)); return z ? [...p, 1] : p; }), mouth = J([[178, 0]])[0];
  const RE = [[[[398, 640], [380, 580], [392, 522], [430, 486], [470, 486]], 32], [[[458, 632], [470, 568], [456, 506], [474, 452], [512, 440]], 35], [[[512, 664], [534, 606], [528, 552], [548, 516], [566, 520]], 28], [[[338, 680], [312, 628], [318, 578], [346, 548], [372, 552]], 27]];
  f.joint('ground', [320, GY]).joint('jar', J([[-60, 92]])[0], 'ground').joint('heap', [430, GY - 10], 'ground').joint('spill', mouth, 'jar').joint('crawler', [150, 780], 'ground'); RE.forEach((r, i) => f.joint('leech_' + (i + 1), r[0][0], 'heap'));
  f.bone('ground'); M.ground(f, [310, GY - 2], 270, 12, { n: 15, sedge: [[40, 34, 6]] });

  // ================= the jar
  f.bone('jar');
  const GL = pal('#7d4f22', { d: '#4a2c14', dd: '#211309', l: '#c08a45' }), body = [[-128, -60], [-116, -84], [-90, -94], [-30, -96], [50, -95], [92, -88], [124, -70], [140, -56], [156, -54], [172, -62], [184, -60], [192, -30], [194, 4], [190, 36], [180, 58], [168, 60], [154, 52], [138, 56], [120, 72], [88, 90], [40, 96], [-40, 96], [-94, 92], [-120, 80], [-132, 50], [-138, 0]];
  form(f, J(body), { fill: GL.c, shadow: GL.d, light: GL.l, shade: 0.12, maxShade: 12, inkW: 1.8, inkHeavy: 4.6, hatch: false, cast: true }, () => {
    // through the glass: the far wall lighter, dregs lying level in the low side, dark shapes in them
    FL(J([[-140, -96], [130, -96], [120, -40], [-120, -34], [-150, -40]]), '#a87434', 0.4); const wl = 716; FL([[20, wl + 6], [120, wl], [230, wl - 4], [380, wl], [380, 830], [20, 830]], '#2a190c', 0.7); f.line([[24, wl + 6], [120, wl], [230, wl - 4], [350, wl]], 2.6, '#c6934e', { op: 0.6 });
    for (const [p, w] of [[[[60, 742], [100, 726], [150, 738], [190, 728]], 26], [[[120, 764], [170, 750], [230, 760], [270, 744]], 28], [[[210, 706], [250, 716], [290, 700]], 22], [[[80, 700], [110, 688], [150, 700]], 20]]) { const T = F2.tube(p, p.map((_, i) => w * (i === 0 || i === p.length - 1 ? 0.16 : 1)), { curve: true }); f.flat(T.poly, '#120b07', { op: 0.7 }); f.stroke(T.run(0.3, p.length - 1.4, T.normal(1)[1] < 0 ? 0.5 : -0.5), 3, '#96683a', { op: 0.6 }); }
    FL(J([[-150, 40], [-60, 64], [60, 68], [130, 50], [130, 110], [-150, 110]]), GL.dd, 0.6); FL(J([[-150, -100], [-112, -90], [-120, -30], [-124, 40], [-108, 100], [-150, 100]]), GL.dd, 0.55); FL(J([[116, -80], [142, -60], [146, 0], [142, 60], [118, 80], [128, 0]]), GL.dd, 0.4);
    // light on the outside of it: a window's worth along the top, a thread low down where the ground gives some back
    FL(J([[-96, -78], [-40, -82], [30, -82], [84, -76], [80, -62], [20, -68], [-50, -67], [-92, -62]]), '#f0cf93', 0.75); FL(J([[-108, -50], [-100, -58], [-96, -40], [-104, -28]]), '#f0cf93', 0.6); f.stroke(J([[-100, 82], [-20, 87], [70, 84]]), 3.4, '#a9743a', { op: 0.7 }); for (const [x, y] of [[-70, -22], [-20, 10], [30, -30], [70, 24], [-90, 18]]) f.flat(J(ell([x, y], 3, 2, 0, 7)), '#d6a562', { op: 0.6 }); });
  // the neck's collar and the linen lid, tied, slipped, soaked
  f.line(J([[140, -57], [146, -20], [147, 20], [140, 57]]), 2.6, INK, { op: 0.8 });
  // its mouth, open to us
  { const mo = J(ell([184, 0], 17, 58, 0, 22)); f.flat(mo, '#0d0806', { stroke: INK, sw: 3 }); f.line(J(ell([184, 0], 14, 54, 0, 22).slice(5, 17)), 4.6, '#a87434', { op: 0.9 }); f.line(J(ell([187, 0], 16, 57, 0, 22).slice(16, 22)), 2.6, '#f0cf93', { op: 0.9 }); }
  // stove in: a shard gone from its near side, cracks running out from it along the glass
  { const h = [[-62, -40, 1], [-34, -64, 1], [-6, -52, 1], [22, -58, 1], [30, -30, 1], [14, -8, 1], [20, 14, 1], [-14, 20, 1], [-40, 4, 1], [-52, -10, 1]]; f.flat(J(h), '#0d0806', { stroke: INK, sw: 2.6 }); clip(f, J(h), () => { FL(J([[-70, -70], [40, -70], [40, -42], [-70, -34]]), '#553214', 0.8); }); f.line(J(h.map(q => [q[0] + 1.6, q[1] + 1.8, 1])).slice(3, 9), 3, '#d8a860', { straight: true }); f.line(J(h.map(q => [q[0], q[1], 1])).slice(0, 4), 1.6, '#f3dcae', { straight: true, op: 0.8 });
    for (const c of [[[-62, -40], [-84, -52], [-104, -44]], [[30, -30], [58, -40], [84, -30], [112, -40]], [[20, 14], [44, 34], [52, 58], [74, 72]], [[-14, 20], [-22, 46], [-14, 70]], [[-34, -64], [-40, -82], [-34, -94]], [[58, -40], [64, -62], [58, -80]]]) { f.line(J(c.map(q => [...q, 1])), 2.2, INK, { straight: true, op: 0.85 }); f.line(J(c.map(q => [q[0] + 1.4, q[1] + 1.4, 1])), 1.1, '#f0cf93', { straight: true, op: 0.75 }); } }
  // the label: laid paper, brown, one corner gone, the beast drawn on it so that nobody could mistake it
  { const L = pal('#b3a071', { d: '#7a6a47', dd: '#4a3f2b', l: '#e0d2a4' }), l = [[42, 6, 1], [70, 2], [104, 6, 1], [107, 34], [103, 62, 1], [84, 66, 1], [76, 58, 1], [64, 70], [42, 66, 1], [40, 36]]; form(f, J(l), { fill: L.c, shadow: L.d, light: L.l, shade: 0.15, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }, () => { FL(J([[36, 44], [70, 48], [110, 40], [110, 80], [36, 80]]), L.d, 0.75); FL(J([[84, 0], [112, 0], [112, 30], [92, 20]]), '#6a4a2a', 0.5); { const T = F2.tube(J([[46, 54], [58, 38], [72, 48], [86, 36], [102, 48]]), [3, 9, 10, 8, 3], { curve: true }); f.flat(T.poly, '#3a2a1a', { op: 0.85 }); for (let i = 1; i < 14; i++) f.line([T.at(i * 0.28, -0.8), T.at(i * 0.28, 0.8)], 0.9, L.c, { op: 0.7 }); } for (const [y, a, b] of [[14, 50, 98], [22, 56, 92]]) { let x = a; while (x < b) { const w = rnd(f, 3, 8), q = J([[x, y - rnd(f, 1, 4)], [x + w * 0.4, y + 2], [x + w, y - rnd(f, 0, 4)]]); f.line(q, 1.4, '#4a3826', { op: 0.75 }); x += w + 2.4; } } f.line(J([[60, 58], [72, 57], [80, 58]]), 1.4, '#4a3826', { op: 0.6 }); }); }
  { const P = C.linen, cl = J([[150, -58], [170, -66], [182, -56], [180, -30], [176, -4], [180, 24], [176, 48], [186, 70], [174, 92], [160, 78], [150, 60], [152, 20], [150, -20]]); f.bone('jar'); form(f, cl, CL(f, P, { inkHeavy: 3.2, texOp: 0.25 }), () => { FL(J([[140, -20], [160, -10], [166, 40], [170, 100], [140, 100]]), P.d, 0.8); for (const [y0, y1] of [[-50, -44], [-30, -26], [-8, -8], [14, 12], [36, 34]]) fo(J([[156, y0], [168, (y0 + y1) / 2], [184, y1]]), 6, P); FL(J([[150, 50], [190, 40], [190, 100], [150, 100]]), '#5c4a30', 0.6); }); const s = J([[151, -58], [157, -20], [157, 20], [151, 58]]); f.line(s, 6, INK); f.line(s, 3.4, '#9a865a'); f.stroke(J([[153, 50], [146, 72], [150, 94]]), 3.6, INK); f.stroke(J([[153, 50], [146, 72], [150, 93]]), 1.9, '#9a865a'); }
  M.moss(f, J([[-126, -70], [-100, -92], [-66, -96]]), 8, { hang: 15 });

  // ================= out of the hole and down the glass; out of the mouth on to the heap
  f.bone('spill'); leech(f, J([[-6, -20], [-34, -50], [-60, -78], [-94, -100], [-108, -84]]), 25, { look: true, k: 1 }); leech(f, J([[10, -14], [44, -46], [70, -88], [104, -98]]), 23, { k: 0, look: true }); leech(f, J([[176, -6], [204, 10], [226, 40], [262, 52]]), 32, { k: 0 }); leech(f, J([[180, 24], [198, 48], [204, 76], [240, 96]]), 29, { k: 1 });

  // ================= the heap: what lies under it first
  f.bone('heap');
  const mound = [[290, GY - 4], [306, 740], [340, 690], [382, 650], [430, 634], [480, 644], [516, 680], [536, 730], [544, GY - 4]];
  f.flat(mound, '#0a0907'); // the dark between them
  const curl = (c, a, l, b) => { const F = frame(c, a, l); return F([[-0.5, 0], [-0.25, b * 0.5], [0, b * 0.35], [0.25, -b * 0.4], [0.5, -b * 0.1]]); }, coil = (c, a, r) => Array.from({ length: 7 }, (_, i) => { const t = a + i * 0.78, k = r * (1 - i * 0.045); return [c[0] + Math.cos(t) * k, c[1] + Math.sin(t) * k * 0.72]; });
  // from the back and the top down to the front, no two lying alike
  for (const [x, y, a, l, b, w, k] of [[440, 626, 0.1, 118, 0.3, 28, 1], [388, 642, -0.55, 104, -0.36, 27, 0], [492, 640, 0.8, 100, 0.35, 27, 0], [336, 680, -1.0, 98, 0.35, 26, 1], [530, 684, 1.15, 96, -0.4, 27, 1], [434, 656, 2.9, 128, 0.42, 31, 0], [306, 728, -1.25, 92, 0.3, 26, 0], [556, 734, 1.4, 92, 0.3, 26, 0], [486, 678, -0.35, 124, 0.45, 31, 1], [376, 684, 0.35, 116, -0.45, 29, 0], [440, 690, 0.1, 116, -0.4, 29, 1], [330, 730, 0.7, 96, 0.4, 27, 1], [528, 724, -0.9, 100, 0.4, 28, 0], [404, 716, -0.4, 108, 0.42, 29, 0], [480, 712, 0.55, 100, -0.4, 30, 1], [366, 746, 0.2, 104, 0.4, 28, 1], [440, 736, 2.8, 116, 0.36, 29, 0]]) leech(f, curl([x, y], a, l, b), w, { k });
  leech(f, coil([330, 756], 2.2, 27), 25, { k: 0 }); leech(f, curl([462, 700], 0.4, 88, 0.2), 38, { fed: true }); leech(f, curl([300, 776], 0.1, 90, 0.24), 27, { k: 0 }); leech(f, curl([366, 774], 0.0, 84, 0.18), 37, { fed: true });
  // the barber's hand, come out at the front with his cuff on it, and what is still at the wrist
  { const P = pal('#b5ab8f', { d: '#776d5a', dd: '#3d3730', l: '#ebe3c8' }); const cu = [[414, 744], [444, 736], [462, 746], [466, 768], [452, 784], [420, 786], [404, 768]]; f.flat(ell([440, 768], 44, 24, 0, 14), '#080706', { op: 0.7 }); form(f, cu, CL(f, C.linen, { inkHeavy: 3.4, texOp: 0.2 }), () => { FL([[400, 768], [470, 762], [470, 792], [400, 792]], C.linen.d, 0.8); fo([[424, 744], [432, 760], [428, 782]], 8, C.linen); fo([[446, 740], [454, 756], [450, 780]], 8, C.linen); }); f.flat(ell([456, 752], 4, 3.4, 0, 8), '#8a7a58', { stroke: INK, sw: 1.2 });
    M.hand(f, [462, 764], -0.06, 118, P, { view: 'palm', fl: 1, curls: [0.34, 0.5, 0.66, 0.84], cdir: -1, spread: 0.16, sq: 0.74, thumb: [-0.8, 0.5] }); f.flat([[492, 760], [498, 755], [505, 760], [499, 766]], '#5e1c17', { stroke: '#2c0d0a', sw: 1.2 }); f.stroke([[499, 764], [503, 773], [512, 778]], 3.4, '#5e1c17', { op: 0.9 }); }
  leech(f, [[440, 722], [462, 736], [474, 756], [466, 776], [444, 784]], 27, { k: 1 }); leech(f, curl([396, 784], 3.0, 84, 0.2), 26, { k: 0 });

  // ================= those that have felt somebody coming
  RE.forEach(([p, w], i) => { f.bone('leech_' + (i + 1)); leech(f, p, w, { k: i % 2, look: true }); });
  // one more drapes over their feet, so none of them stands on a cut end
  f.bone('heap'); leech(f, [[356, 656], [392, 636], [430, 648], [468, 630], [500, 640]], 29, { k: 0 }); leech(f, [[486, 694], [510, 668], [540, 676], [548, 704]], 26, { k: 1 }); leech(f, [[366, 712], [340, 692], [314, 690], [300, 714]], 26, { k: 1 });
  f.bone('crawler'); leech(f, [[108, 784], [150, 768], [190, 778], [226, 762], [250, 774]], 27, { k: 0, look: true }); 
}
module.exports = { leech, leechSwarm, heroes: [{ key: 'leech_swarm', name: 'Leech Swarm', tier: 'small', w: 600, h: 820, flip: true, build: leechSwarm }] };
