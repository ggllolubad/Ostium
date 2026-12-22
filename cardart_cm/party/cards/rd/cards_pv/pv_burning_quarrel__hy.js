'use strict';
// Burning Quarrel. IMPACT (2/2, no figure): a depth diagonal, deep upper left to near lower right.
// Chain: the bolt has gone clean through foe one (mid-size, deep, upper left, jerked back, a burning hole in it) -> it
// leaves a ribbon of fire hanging where it passed, narrow at the hole, widening as it comes toward us -> the bolt, big and
// foreshortened, bites into foe two (near, cropped, three-quarter back) whose shoulder edge is just catching.
// 3D: the flight runs from far left to near right; the bolt's head is nearer to us than its tail, so shaft and head grow
// toward the tip; foe two's front is its left edge from here, so the point goes in behind that edge (drawn under it).
// Layers: floor -> foe one -> hole -> ribbon -> bolt -> foe two -> its catching edge -> embers.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_burning_quarrel', { land: [790, 400] }), r = A.rng11(9);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  S.floorFade(C, 440, { col: '#2a2019', op: 0.92, band: 110 });
  // ---- foe one
  hy.FOE_POSES.pv_jerk = { lean: -20, head: -34 };
  C.raw('<ellipse cx="262" cy="500" rx="110" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  const F1 = A.darkFoe(C, 'pv_jerk', { at: [250, 500], h: 400 }, { rim: '#e8a058', op: 0.6 });
  const h0 = [F1.chest[0] + 26, F1.chest[1] + 26];
  // ---- the bolt's line
  const tip = [880, 440], d = [tip[0] - h0[0], tip[1] - h0[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], T = (a, o = 0) => [tip[0] - u[0] * a + n[0] * o, tip[1] - u[1] * a + n[1] * o];
  const Lb = 262, tail = T(Lb);
  // ---- the wound: a tall uneven oval burnt through the cloth, turned from us, so its near lip hides part of it; dark
  // inside with the fire showing through low and to the right; the edge a thin ember line that thickens and dies; three
  // charred flaps of cloth curling out the way the bolt went
  { const N = 26, jag = [0.95, 1.06, 0.9, 1.0, 1.14, 0.93, 1.02, 0.86, 1.05, 1.1, 0.94, 0.99, 1.12, 0.9, 1.03, 0.88, 1.0, 1.09, 0.95, 1.12, 0.9, 1.0, 1.05, 0.92, 1.08, 0.97], rot = -0.2, E = k => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, x = Math.cos(a) * 19 * k * jag[i], y = Math.sin(a) * 37 * k * jag[i]; return [h0[0] + x * Math.cos(rot) - y * Math.sin(rot), h0[1] + x * Math.sin(rot) + y * Math.cos(rot)]; });
    const edge = E(1), d = K.smooth(edge, true, 0.7), id = 'wd' + C.id_(); A.halo(C, [h0[0] + 8, h0[1]], 105, 0.6);
    C.raw(`<path d="${K.smooth(E(1.3), true, 0.8)}" fill="#050201" opacity="0.8" filter="url(#soft)"/>`);   // the cloth charred round it
    C.def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(h0[0] + 9)}" cy="${f(h0[1] + 8)}" r="32"><stop offset="0" stop-color="#ffc060"/><stop offset="0.35" stop-color="#d0661c"/><stop offset="0.8" stop-color="#3a1206"/><stop offset="1" stop-color="#0c0402"/></radialGradient><clipPath id="${id}c"><path d="${d}"/></clipPath>`);
    C.raw(`<path d="${d}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><path d="M${f(h0[0] - 26)},${f(h0[1] - 44)}Q${f(h0[0] - 4)},${f(h0[1] - 4)} ${f(h0[0] - 18)},${f(h0[1] + 44)}L${f(h0[0] - 40)},${f(h0[1] + 40)}Z" fill="#050201" opacity="0.85" filter="url(#fig)"/></g>`);
    edge.forEach((p, i) => { const b = edge[(i + 1) % N], w = 0.6 + 3 * Math.max(0, Math.sin(i * 0.9 + 0.6)) * (p[0] > h0[0] - 4 ? 1 : 0.55); if (w < 0.75) return; C.raw(`<path d="M${p.map(f)}L${b.map(f)}" stroke="#f07a20" stroke-width="${f(w + 1.4)}" stroke-linecap="round" opacity="0.85"/>`); if (w > 2) C.raw(`<path d="M${p.map(f)}L${b.map(f)}" stroke="#ffd890" stroke-width="${f(w * 0.45)}" stroke-linecap="round"/>`); });
    // the flaps: broad tongues of charred cloth rooted on the lip, bent out along the flight, their tips rolled back over
    for (const [q, r0, r1] of [[[[-2, -35], [14, -46], [33, -40], [40, -27], [31, -25], [22, -31], [15, -22]], 2, 4], [[[13, 18], [28, 22], [41, 34], [38, 45], [29, 41], [23, 34], [4, 34]], 1, 3], [[[-13, 24], [-9, 40], [3, 52], [13, 51], [10, 44], [3, 38], [1, 33]], 1, 3]]) { const p = q.map(e => [h0[0] + e[0], h0[1] + e[1]]), d2 = K.smooth(p, true, 0.8), g2 = 'fp' + C.id_(); C.def(`<linearGradient id="${g2}" gradientUnits="userSpaceOnUse" x1="${f(p[0][0])}" y1="${f(p[0][1])}" x2="${f(p[3][0])}" y2="${f(p[3][1])}"><stop offset="0" stop-color="#0b0503"/><stop offset="0.5" stop-color="#3a1c0c"/><stop offset="1" stop-color="#8a4a1e"/></linearGradient>`);
      C.raw(`<path d="${d2}" fill="url(#${g2})" stroke="#c0661e" stroke-width="1.2" stroke-opacity="0.55"/><path d="M${p[3].map(f)}Q${f((p[3][0] + p[4][0]) / 2 - 3)},${f((p[3][1] + p[4][1]) / 2)} ${p[4].map(f)}" stroke="#ffb050" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.8"/>`); } }
  // ---- the ribbon: a thin hot core hanging in the air where the bolt passed, tongues tearing back and up off it
  { const Lr = l - Lb, Q = t => { const p = [h0[0] + u[0] * Lr * t, h0[1] + u[1] * Lr * t], s = Math.sin(t * 7.5 + 0.4) * 9 * (0.3 + t); return [p[0] + n[0] * s, p[1] + n[1] * s]; };
    const back = Math.atan2(-u[1], -u[0]) * 180 / Math.PI, L1 = [], L2 = [];
    for (let i = 0; i < 34; i++) { const t = Math.pow((i + r() * 0.6) / 34, 0.8), q = Q(t), sz = 0.22 + 0.95 * t, up = r() < 0.72; (i % 2 ? L1 : L2).push({ b: [q[0], q[1] + 2], a: back + (up ? 14 + r() * 40 : -10 - r() * 16), L: (up ? 62 + r() * 62 : 34 + r() * 26) * sz, w: (17 + r() * 12) * sz, s: 9 * sz, ph: r() * 6 }); }
    C.raw(`<path d="M${Array.from({ length: 20 }, (_, i) => Q(i / 19)).map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#ff8a30" stroke-width="46" fill="none" opacity="0.28" filter="url(#soft2)"/>`);
    A.flames(C, L1, { core: 0.5 }); A.flames(C, L2, { core: 1 });
    const up = [], dn = []; for (let i = 0; i <= 26; i++) { const t = i / 26, q = Q(t), w = 1.4 + 8 * t * t + 2 * Math.sin(i * 1.9) * t; up.push([q[0] + n[0] * w, q[1] + n[1] * w]); dn.unshift([q[0] - n[0] * w, q[1] - n[1] * w]); }
    C.raw(`<path d="${K.smooth(up.concat(dn), true, 0.6)}" fill="#ffd88a" filter="url(#soft)" opacity="0.8"/><path d="${K.smooth(up.concat(dn), true, 0.6)}" fill="#fff4d2"/>`); }
  // ---- the bolt, growing toward its head
  { const gid = 'bq' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(T(130, -14)[0])}" y1="${f(T(130, -14)[1])}" x2="${f(T(130, 14)[0])}" y2="${f(T(130, 14)[1])}"><stop offset="0" stop-color="#f0cf94"/><stop offset="0.45" stop-color="#a87a46"/><stop offset="1" stop-color="#4a2e18"/></linearGradient>`);
    const poly = q => 'M' + q.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    const vane = sg => { const pts = [T(Lb - 6, sg * 6), T(Lb + 2, sg * 27), T(Lb - 22, sg * 31), T(Lb - 62, sg * 22), T(Lb - 96, sg * 9)]; C.cel(K.smooth(pts, true, 0.25), sg < 0 ? '#e6d6b0' : '#a8946c', { w: 3, tone: 0.12, hatch: 0.1, rough: false }); for (let i = 0; i < 6; i++) C.raw(`<path d="M${T(Lb - 14 - i * 12, sg * 8).map(f)}L${T(Lb - 4 - i * 13, sg * (26 - i * 2.4)).map(f)}" stroke="#6a5636" stroke-width="1.2" opacity="0.6"/>`); };
    vane(1);
    C.raw(`<path d="${poly([T(Lb, -7), T(50, -12.5), T(50, 12.5), T(Lb, 7)])}" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/>`);
    for (let i = 0; i < 5; i++) { const a = 60 + r() * 60, o = -6 + i * 3; C.raw(`<path d="M${T(a, o).map(f)}L${T(a + 70 + r() * 40, o * 0.75).map(f)}" stroke="#3a2412" stroke-width="1.2" opacity="0.45"/>`); }
    C.raw(`<path d="M${T(56, -9).map(f)}L${T(Lb - 4, -5).map(f)}" stroke="#fff0c8" stroke-width="2" opacity="0.8"/>`);
    vane(-1);
    { const m = [T(Lb - 4, 0), T(Lb - 30, 4), T(Lb - 90, 3)]; C.raw(`<path d="M${m.map(p => p.map(f)).join('L')}" stroke="#d8c49a" stroke-width="5"/><path d="M${m.map(p => p.map(f)).join('L')}" stroke="${INK}" stroke-width="1" opacity="0.6"/>`); }
    for (const a of [Lb - 104, Lb - 110, Lb - 116]) C.raw(`<path d="M${T(a, -10).map(f)}L${T(a, 10).map(f)}" stroke="#2a1a10" stroke-width="2.6"/>`);
    // iron socket and the head going in
    C.cel(poly([T(62, -14), T(30, -19), T(30, 19), T(62, 14)]), '#5a6066', { w: 3, tone: 0.2, hatch: 0.1, rough: false }); C.raw(`<path d="M${T(60, -10).map(f)}L${T(30, -14).map(f)}" stroke="#e8ecf0" stroke-width="2.4"/>`);
    C.cel(poly([T(32, -28), T(-30, 0), T(32, 28)]), '#949aa0', { w: 3, tone: 0.1, hatch: 0, rough: false, shadow: poly([T(32, 0), T(-30, 0), T(32, 30)]) });
    // its tail burning: the ribbon's root
    const back = Math.atan2(-u[1], -u[0]) * 180 / Math.PI; A.flames(C, Array.from({ length: 9 }, (_, i) => ({ b: T(Lb - 8 + (i % 3) * 8, (i - 4) * 4), a: back + (i - 4) * -5 + 14, L: 60 + r() * 70, w: 22, s: 8, ph: i })), { core: 1 }); }
  // ---- foe two, near, three-quarter back: the hood's soft peak falling back, the neck dip, sloping shoulders wider than the
  // hood; turned far enough that the hood's mouth shows as a dark edge at the left with one eye in it, on the bolt
  { const col = A.foeBlack(C, 0.42), body = [[904, 306], [884, 326], [860, 352], [848, 392], [848, 440], [842, 500], [830, 572], [814, 650], [1300, 650], [1290, 470], [1236, 392], [1160, 344], [1104, 318], [1082, 296]], hood = [[912, 322], [894, 290], [886, 250], [890, 208], [906, 170], [932, 140], [966, 118], [1006, 106], [1052, 106], [1092, 122], [1112, 146], [1090, 156], [1082, 182], [1084, 226], [1080, 270], [1066, 308], [1030, 334], [970, 340]];
    const bd = K.smooth(body, true, 0.7), hd = K.smooth(hood, true, 0.8), cid = 'fb' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${bd}"/></clipPath><clipPath id="${cid}h"><path d="${hd}"/></clipPath>`);
    C.raw(`<path d="${bd}" fill="${col}" stroke="#c07a34" stroke-width="4" stroke-opacity="0.8"/><g clip-path="url(#${cid})"><ellipse cx="846" cy="440" rx="130" ry="180" fill="#ff8a30" opacity="0.42" filter="url(#soft2)"/>`);
    // folds fanning out from the shoulders and the nape, each a dark trough with the fire on its left lip
    // each fold a soft wedge, narrow at the shoulder and opening down, its lip toward the fire catching light
    for (const [x0, y0, x1, x2, o] of [[900, 350, 838, 872, 0.62], [930, 352, 892, 930, 0.5], [968, 356, 960, 1004, 0.32], [1022, 352, 1046, 1096, 0.2], [1070, 340, 1140, 1190, 0.12]]) C.raw(`<path d="M${x0},${y0}Q${(x0 + x1) / 2 - 4},470 ${x1},650L${x2},650Q${(x0 + x2) / 2 + 4},480 ${x0},${y0}Z" fill="#000" opacity="0.55" filter="url(#soft)"/><path d="M${x0},${y0 + 16}Q${(x0 + x1) / 2 - 6},470 ${x1 - 4},650" stroke="#e08a3c" stroke-width="2.6" fill="none" opacity="${o}" stroke-linecap="round"/>`);
    // the hood's skirt lying in soft folds on the shoulders
    C.raw('<path d="M884,330Q930,372 1000,366Q1070,362 1112,322" stroke="#000" stroke-width="16" fill="none" opacity="0.6" filter="url(#soft)"/></g>');
    C.raw(`<path d="${hd}" fill="${col}" stroke="#c07a34" stroke-width="4" stroke-opacity="0.8"/><g clip-path="url(#${cid}h)"><ellipse cx="880" cy="280" rx="90" ry="130" fill="#ff8a30" opacity="0.34" filter="url(#soft2)"/>`);
    // the hood's mouth: void, then the lit lip of its edge running up and over to the front
    C.raw('<path d="M870,330L870,150L926,128Q906,184 908,236Q910,290 932,340Z" fill="#050302"/><path d="M940,130Q910,186 911,236Q912,290 936,338" stroke="#000" stroke-width="8" fill="none" opacity="0.5" filter="url(#soft)"/><path d="M936,132Q909,186 911,236Q912,290 936,338" stroke="#e8944a" stroke-width="3" fill="none" opacity="0.85"/>');
    // slack cloth drawn back toward the drooping peak: two soft creases, no ribs
    for (const [q, o] of [['M934,214Q990,152 1088,140', 0.4], ['M944,300Q1010,300 1070,252', 0.28]]) C.raw(`<path d="${q}" stroke="#000" stroke-width="20" fill="none" opacity="0.55" stroke-linecap="round" filter="url(#soft)"/><path d="${q}" stroke="#d08040" stroke-width="2" fill="none" opacity="${o}" transform="translate(-2,-9)" stroke-linecap="round"/>`);
    C.raw('</g>'); A.halo(C, [897, 234], 26, 0.7, '#ffd890'); C.raw(`<ellipse cx="897" cy="234" rx="6" ry="9.5" fill="${C.pal[3]}"/>`);
    // the point is in behind his shoulder's edge: cloth split round it, that edge catching upward from the bite
    const hit = [850, 431]; A.tear(C, [hit[0] + 3, hit[1]], [-u[0], -u[1]], 30, { col: '#1a100a', lit: '#ffb060' });
    const E = [[840, 494], [847, 452], [849, 420], [850, 392], [858, 362], [872, 340]]; A.flames(C, Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 4.99, a = Math.floor(t), q = A.lerp2(E[a], E[a + 1], t - a); return { b: [q[0] + 10 - r() * 10, q[1] + 10], a: -104 + r() * 24, L: 34 + r() * 60 * (1 - Math.abs(i - 5) / 11), w: 16 + r() * 16, s: 9, ph: r() * 6 }; }), { core: 0.9 });
    A.sparks(C, hit, [-0.6, -0.8], 70, { n: 9, sp: 60, seed: 3 }); }
  for (const [x, y, s] of [[470, 196, 3], [540, 238, 2], [410, 176, 2.2], [600, 214, 3.6], [690, 262, 2.6], [520, 372, 2.2], [648, 420, 2.8], [730, 210, 2], [360, 330, 1.8]]) A.fleck(C, [x, y], s, [0.6, -0.5], 3);
  return C.svg();
};
