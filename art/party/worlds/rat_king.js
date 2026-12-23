// World IX, the Rat King, redrawn (2026-12-23). "The barrow rats froze together at the tails. There is one of them now, and it is always
// hungry." Not a heap: a wheel. Every tail runs to one frozen knot and every rat strains away from it, so the thing is a burst of heads
// thrown outward on all sides, with four great bucks at the foot of it clawing it along the floor. What it has eaten sticks out between
// the bodies: long bones like spokes, the king's household silver, a child's shoe. Built facing right.
//   Rats come from the crypt's own tool (crypt_rats.js), in six poses, each turned to its place in the wheel; the ones on the far half
//   are mirrored with the light turned back, so the whole mound is lit from one side. Layers: dark, bones, outer ring, middle ring, knot,
//   inner ring, the four at the front. Bones as before.
'use strict';
const B = require('./kit_barrow2');
const { rat } = require('./crypt_rats');
const { C, G, W3, E, INK, F2, F3, pal, clip, split, side, rnd } = B;
const { add, sub, mul, lerp, rot, mix, lp, ell, frame, norm } = E;
const GY = 1966, K0 = [1070, 1330];
const CO = [{ c: '#6a6a63', d: '#33363a', l: '#aeac9e', dd: '#15181b' }, { c: '#5e5143', d: '#2d2824', l: '#a08c70', dd: '#141111' }, { c: '#474846', d: '#222528', l: '#85867d', dd: '#0e1012' }, { c: '#837d6b', d: '#444239', l: '#c3bba2', dd: '#1d1d1b' }, { c: '#544a40', d: '#282523', l: '#8f8069', dd: '#121011' }];
// six ways to strain at a rope, nose at +x, one head = 100
const POSE = [
  { sp: [[-196, 8], [-130, -30], [-50, -42], [28, -28], [70, -10]], w: [72, 124, 112, 88, 66], head: { at: [128, 6], a: 0.06, open: 0.42, ear: -0.6 }, hind: [[-150, 4], [-100, 44], [-158, 72], [-112, 84]], hindF: [[-120, 10], [-60, 46], [-108, 78], [-64, 88]], fore: [[34, 6], [64, 52], [96, 76], [124, 82]], foreF: [[52, 0], [96, 40], [130, 58], [158, 62]] },
  { sp: [[-190, 14], [-130, -14], [-54, -30], [20, -30], [64, -34]], w: [70, 116, 104, 82, 62], head: { at: [116, -46], a: -0.42, open: 0.6, ear: -0.9 }, hind: [[-146, 14], [-94, 46], [-152, 76], [-104, 86]], fore: [[34, -6], [82, 24], [118, 4], [146, -10]], foreF: [[46, -14], [96, 2], [138, -22], [166, -36]], hackle: true },
  { sp: [[-170, 16], [-126, -34], [-56, -62], [14, -46], [50, -20]], w: [76, 128, 118, 90, 68], head: { at: [98, 14], a: 0.5, open: 0.1, ear: -0.35 }, hind: [[-130, 6], [-78, 40], [-132, 74], [-86, 84]], fore: [[24, 4], [52, 52], [84, 70], [110, 74]] },
  { sp: [[-200, 0], [-134, -20], [-54, -26], [32, -14], [78, 4]], w: [66, 112, 100, 80, 60], head: { at: [134, 22], a: 0.22, open: 0.7, ear: -1.0, scar: true }, hind: [[-156, 4], [-112, 48], [-166, 76], [-120, 88]], fore: [[36, 12], [58, 60], [94, 84], [122, 88]], foreF: [[56, 10], [104, 44], [142, 50], [170, 46]], hackle: true },
  { sp: [[-180, 10], [-128, -30], [-50, -48], [22, -44], [60, -40]], w: [74, 122, 108, 84, 64], head: { at: [112, -38], a: -0.16, open: 0.0, ear: -0.3 }, hind: [[-138, 6], [-88, 42], [-146, 72], [-100, 84]], fore: [[30, -4], [70, 34], [102, 50], [130, 54]] },
  { sp: [[-184, 6], [-126, -26], [-48, -34], [26, -18], [68, 6]], w: [70, 118, 108, 86, 66], head: { at: [120, 34], a: 0.62, open: 0.5, ear: -0.7 }, hind: [[-140, 4], [-92, 44], [-148, 74], [-102, 84]], fore: [[30, 10], [44, 60], [74, 86], [102, 92]] },
];
function ratKing() { const f = B.fig(920, { groundY: GY, grimeY: 99999, inkW: 2.4, inkHeavy: 5 }, 1.7); draw(f); return f; }
function draw(f) {
  const FL = (p, c, op) => f.flat(p, c, { op }), L0 = f.L;
  f.joint('floor', [1100, GY]).joint('mound', [1100, 1700], 'floor').joint('crest', [1000, 800], 'mound').joint('mass_front', [1600, 1700], 'mound').joint('core', K0, 'mound');
  const FR = [[1500, 1800, 2.3, 0, 0.06, 0], [560, 1812, 2.2, 1, 0.05, 3], [1846, 1840, 1.9, 0, 0.04, 5], [250, 1846, 1.8, 1, 0.04, 2]]; FR.forEach((q, i) => f.joint('front_' + (i + 1), [q[0] - (q[3] ? -200 : 200), q[1]], 'mass_front'));
  // one rat set down at p, turned by a, s its size, m mirrored: drawn in its own space with the light carried into it
  const put = (bone, p, a, s, m, n, c, o = {}) => { f.bone(bone); const i0 = f.out.length, nm = f.marks.length, P = POSE[n], j = () => rnd(f, -7, 7), J = q => q && q.map(z => [z[0] + j(), z[1] + j() * 0.6]); const li = rot(L0, m ? a : -a); f.L = m ? [-li[0], li[1]] : li; if (m) { const r = rot(L0, -a); const z = rot([L0[0], L0[1]], -a); f.L = [-z[0], z[1]]; }
    rat(f, 1, { bone, c, sp: J(P.sp), w: P.w.map(v => v * rnd(f, 0.92, 1.1)), head: Object.assign({}, P.head, { s: 100, a: P.head.a + rnd(f, -0.1, 0.1), open: P.head.open * rnd(f, 0.8, 1.15) }), hind: J(P.hind), hindF: P.hindF, fore: J(P.fore), foreF: P.foreF, tail: null, hackle: P.hackle, hw: 92, glint: '#dfe6b8', belly: '#6b6a5c', mange: f.r() < 0.6 ? [[rnd(f, 0.8, 2.6), rnd(f, -0.3, 0.4), rnd(f, 9, 15)]] : null }); f.L = L0;
    if (o.more) o.more();
    f.marks.length = nm; const g = f.out.splice(i0).join('\n'); f.raw(`<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${(a * 57.2958).toFixed(2)}) scale(${(m ? -s : s).toFixed(3)},${s.toFixed(3)})">${g}</g>`); };
  // a bare tail along pts, thick at its root (the last point), ringed; dead ones grey
  const tail = (pts, w, k = 0) => { const T = F2.tube(pts, pts.map((_, i) => w * (0.42 + 0.58 * i / (pts.length - 1))), { curve: true, steps: 7 }), c = [['#94736a', '#46312f', '#d3b3a5'], ['#7c6f69', '#3a3434', '#b8aba0'], ['#a07d6c', '#4b3530', '#dcbfa8']][k % 3]; f.part(T.poly, { fill: c[0], shadow: c[1], light: c[2], shade: 0.4, maxShade: w * 0.3, inkW: 2, inkHeavy: 4.4, hatch: false, castOp: 0.6 }); for (let i = 1; i < T.S.length - 1; i++) f.line([T.at(T.S[i].T, -0.9), T.at(T.S[i].T + 0.02, 0), T.at(T.S[i].T, 0.9)], 1.7, INK, { op: 0.4 }); f.stroke(T.run(0.2, T.len - 0.2, T.normal(1)[1] < 0 ? 0.45 : -0.45, 12), w * 0.2, '#ecd6c6', { op: 0.5 }); };

  f.bone('floor'); B.soil(f, [1090, GY - 6], 1010, 34, { n: 60 });
  // ---- the dark between them: fur packed and frozen, plaits of tails running through it
  f.bone('mound');
  const el = (r, t, sx = 1.08, sy = 0.98) => [K0[0] + Math.cos(t) * r * sx, K0[1] + Math.sin(t) * r * sy];
  { const d = [[210, GY], [170, 1760], [220, 1460], [310, 1140], [480, 840], [740, 600], [1040, 500], [1370, 580], [1640, 810], [1830, 1120], [1930, 1460], [1980, 1760], [1950, GY]]; B.form(f, d, { fill: '#2a2c29', shadow: '#101314', light: '#474a42', shade: 0.2, maxShade: 90, inkW: 0, inkHeavy: 0, hatch: false }, () => { for (let i = 0; i < 420; i++) { const t = rnd(f, -3.4, 0.3), r = rnd(f, 160, 900), p = el(r, t), v = norm(sub(p, K0)), l = rnd(f, 40, 90); f.stroke([p, add(p, rot(mul(v, l * 0.5), 0.1)), add(p, mul(v, l))], rnd(f, 6, 12), ['#15191a', '#3f423b', '#20241f', '#56594d'][i % 4], { op: 0.8 }); } }); }
  // ---- the spokes: what it could not swallow
  const bn = (t, r0, r1, w, br) => F2.longBone(f, el(r0, t), el(r1, t), w, { broken: br });
  bn(-2.52, 520, 985, 34, true); bn(-1.72, 560, 1010, 38, false); bn(-0.62, 560, 1000, 36, true); bn(-1.16, 600, 960, 28, true); bn(-2.05, 600, 930, 28, false); bn(-0.16, 600, 940, 32, false); bn(-2.95, 600, 920, 30, true);

  // ---- three rings of rats, the outer first. Each strains along its own spoke
  const ring = (n, r, t0, t1, s, off) => { const a = []; for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * (i + 0.5) / n + rnd(f, -0.06, 0.06); a.push({ t, r: r * rnd(f, 0.93, 1.07), s: s * rnd(f, 0.9, 1.14), n: (i * 5 + off) % 6, c: CO[(i * 3 + off) % 5] }); } return a; };
  const set = (R, dim) => { const zone = q => { const p = el(q.r, q.t); return p[1] < 860 ? 'crest' : p[0] > 1450 && p[1] > 1050 ? 'mass_front' : 'mound'; }; for (const z of ['mound', 'crest', 'mass_front']) for (const q of R.filter(v => zone(v) === z)) { const p = el(q.r, q.t), m = Math.cos(q.t) < -0.06; let a = q.t; if (m) a = q.t + Math.PI; // turned so its back stays up
        put(z, p, a, q.s, m, q.n, dim ? { c: mix(q.c.c, '#1c2022', 0.3), d: mix(q.c.d, '#101314', 0.4), l: mix(q.c.l, '#3a3f3c', 0.4), dd: q.c.dd } : q.c); } };
  set(ring(15, 700, -Math.PI - 0.22, 0.24, 1.62, 1), true);
  // silver and shoes, between the bodies
  f.bone('mound'); { const S = C.silver; const g = frame([420, 1240], -0.5, 1.5); G.bronze(f, g([[-44, -60], [44, -60], [38, -10], [14, 18], [10, 60], [34, 76], [-34, 76], [-10, 60], [-14, 18], [-38, -10]]), { col: S, facet: 16, rim: 4, s: 1.5 }); f.flat(g(ell([0, -60], 44, 11, 0, 16)), S.dd, { stroke: INK, sw: 3 });
    const m = frame([1560, 1010], 0.35, 1.7); G.bronze(f, m([[-54, -72], [0, -84], [54, -70], [62, -10], [46, 48], [12, 82], [-20, 80], [-48, 44], [-62, -14]]), { col: S, facet: 20, rim: 4, s: 1.6 }); for (const x of [-26, 26]) f.flat(m([[x - 17, -14, 1], [x, -22], [x + 17, -14, 1], [x, -7]]), '#0b0d0e', { stroke: INK, sw: 2.4 }); f.line(m([[0, -26], [-7, 14], [8, 18]]), 5, S.d); f.flat(m([[-20, 42, 1], [0, 37], [20, 42, 1], [0, 48]]), '#0b0d0e', { stroke: INK, sw: 2.4 }); }
  set(ring(11, 470, -Math.PI - 0.12, 0.1, 1.78, 4), false);
  // ---- the knot: tails hauled round each other until they froze: a fist of them
  f.bone('core');
  const ends = []; for (let i = 0; i < 15; i++) { const t = -Math.PI - 0.5 + i / 14 * (Math.PI + 1), r = rnd(f, 300, 390); ends.push([el(r, t), t]); }
  FL(ell(K0, 250, 220, 0, 20), '#0c0f10', 0.85);
  ends.forEach(([e, t], i) => { const a = t + 2.2 + (i % 3) * 0.7, q = add(K0, mul([Math.cos(a), Math.sin(a) * 0.86], rnd(f, 60, 130))), z = add(K0, mul([Math.cos(a + 1.4), Math.sin(a + 1.4) * 0.86], rnd(f, 90, 150))); tail([z, q, add(K0, mul([Math.cos(t - 0.5), Math.sin(t - 0.5)], 120)), lerp(K0, e, 0.7), e], rnd(f, 34, 48), i); });
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.4, R = 108 + (i % 3) * 18, P = k => add(K0, [Math.cos(a + k) * R * 1.05, Math.sin(a + k) * R * 0.88]); tail([P(-0.2), P(0.55), lerp(P(1.2), K0, 0.14 + 0.1 * (i % 3)), P(1.9), P(2.6)], rnd(f, 38, 54), i + 1); }
  for (const [a, b, c] of [[[-80, -76], [10, -10], [90, 80]], [[96, -66], [6, 20], [-92, 70]], [[-20, -110], [-36, 0], [10, 116]]]) tail([a, b, c].map(q => add(K0, q)), 52, a[0] > 0 ? 0 : 2);
  { const S = Array.from({ length: 34 }, () => { const t = rnd(f, 0, 6.28), r = rnd(f, 30, 190); return add(K0, [Math.cos(t) * r, Math.sin(t) * r * 0.85]); }); for (const p of S) { const r = rnd(f, 4, 10); f.flat([[p[0] - r, p[1]], [p[0] - r * 0.2, p[1] - r * 0.7], [p[0] + r, p[1] - r * 0.1], [p[0] + r * 0.1, p[1] + r * 0.6]], '#d3e0df', { op: 0.75 }); } B.rime(f, [[930, 1220], [1000, 1180], [1080, 1172], [1160, 1194]], 20); B.ice(f, [[960, 1456, 70, 11], [1010, 1480, 48, 9], [1080, 1488, 96, 13], [1150, 1470, 60, 10]]); B.mould(f, [1168, 1380], 44, 34, { k: 2.4 }); }
  // the lower ring, over the edge of the knot
  set([{ t: -3.02, r: 330, s: 1.8, n: 1, c: CO[3] }, { t: -0.12, r: 340, s: 1.9, n: 3, c: CO[0] }, { t: 0.5, r: 400, s: 1.8, n: 0, c: CO[1] }, { t: 2.66, r: 400, s: 1.75, n: 5, c: CO[2] }], false);

  // ---- the foot of it: a strip of linen, a coffin plate, a skull, a child's shoe; then the four that drag it
  f.bone('mound'); F2.skull(f, [1060, 1820], 0.2, 170, { view: 'front', crack: true }); F2.longBone(f, [820, 1900], [1040, 1932], 34, {}); { const q = frame([900, 1800], -0.3, 1.7), P = C.umber; B.form(f, q([[-60, -30], [-34, -34], [-20, -10], [20, 0], [56, 6], [70, 24], [64, 36], [-58, 36], [-66, 6]]), B.LE(f, P, { inkW: 2.6, inkHeavy: 5 }), () => { FL(q([[-70, 0], [-20, 6], [70, 24], [70, 50], [-70, 50]]), P.d, 0.7); f.stroke(q([[-20, -10], [0, 4], [30, 6]]), 7, P.dd); }); f.line(q([[-62, 32], [64, 32]]), 6, INK); for (const x of [-8, 4, 16]) f.line(q([[x, -10], [x + 7, 6]]), 5, '#b7aa84'); }
  { const p = frame([1290, 1890], -0.12, 1.6), S = { c: '#6b7072', d: '#3b4144', dd: '#1b1f22', l: '#9ea5a4', h: '#d6dcd8' }; G.bronze(f, p([[-90, -34], [80, -40], [94, 30], [-84, 40]].map(q => [...q, 1])), { col: S, facet: 18, rim: 4, s: 1.5 }); for (const [y, l] of [[-14, 110], [2, 130], [18, 60]]) for (let x = -66; x < -66 + l; x += 13) f.line(p([[x, y - 5], [x + rnd(f, -3, 5), y + 5]]), 4, S.dd, { op: 0.9 }); for (let i = 0; i < 6; i++) f.stroke(p([[10 + i * 11, 8], [16 + i * 11, 20], [14 + i * 11, 34]]), 6, S.h, { op: 0.85 }); }
  for (let i = 0; i < 26; i++) { const p = [rnd(f, 700, 1400), rnd(f, 1912, 1958)], r = rnd(f, 9, 15); f.flat(ell(add(p, [0, 5]), r, r * 0.46, 0, 10), INK); f.flat(ell(p, r, r * 0.46, 0, 10), i % 3 ? '#8b8a72' : '#a98f4c', { stroke: INK, sw: 2.2 }); f.line(ell(p, r * 0.6, r * 0.26, 0, 9).slice(4, 8), 2, '#dcd8b6', { op: 0.8 }); }
  for (const i of [2, 3, 0, 1]) { const [x, y, s, m, a, n] = FR[i], b = 'front_' + (i + 1), g = m ? -1 : 1; f.bone(b); tail([lerp(K0, [x, y], 0.12), [lerp(K0, [x, y], 0.4)[0], K0[1] + 180], [x - g * 330 * s / 2, y - 80 * s / 2], [x - g * 205 * s, y + 14 * s]], 26 * s, i); put(b, [x, y], m ? -a : a, s, !!m, n, CO[[3, 0, 1, 2][i]], { more: () => { if (i < 2) B.bubo(f, [58, 26], 24, 19, 0.3, C.skin, { veins: 3 }); } }); }
  // rime along the crowns of the wheel, mould where it has taken, ice off the lowest edge
  f.bone('crest'); B.rime(f, [[700, 640], [780, 560], [860, 520]], 18); B.rime(f, [[1180, 500], [1280, 520], [1370, 580]], 18); B.mould(f, [980, 700], 60, 34, { k: 2.6 }); f.bone('mound'); B.mould(f, [470, 1040], 56, 50, { k: 2.6 }); B.mould(f, [700, 1460], 60, 36, { k: 2.4 }); B.rime(f, [[300, 1180], [360, 1090], [420, 1010]], 16); f.bone('mass_front'); B.mould(f, [1660, 1330], 52, 44, { k: 2.6 }); B.rime(f, [[1640, 900], [1720, 960], [1790, 1050]], 16);
  // plague fleas: a dust that hangs about the front
  for (let i = 0; i < 90; i++) { const p = [rnd(f, 1500, 2080), rnd(f, 1500, 1900)], r = rnd(f, 1.6, 3.6); f.flat(ell(p, r * 1.3, r, rnd(f, 0, 3), 6), '#14100e', { op: 0.85 }); }
}
module.exports = { ratKing, heroes: [{ key: 'rat_king', name: 'The Rat King', tier: 'ruler', w: 2200, h: 2000, flip: true, build: ratKing }] };
