// Hero path variants, batch A: Bulwark, Duelist, Elementalist (three paths each).
// Each builder is a copy of the accepted base in dirAC.js (same body, face, scale, stance family, bones, badge and
// rubric strip) with only what the path lists changed (bible/01_company.md "Paths:"). Seeds 7100-7108.
'use strict';
const { E, B, G, INK, base } = require('../kit');
const { split, side, sign, COURSES } = require('../dirAC');
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;

// ------------------------------------------------------------------ shared path helpers
// points every `step` px along a polyline, with the unit tangent and normal there
function along(pts, step) {
  const res = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s], b = pts[s + 1], L = E.len(sub(b, a)), d = E.norm(sub(b, a)), n = [-d[1], d[0]];
    for (let u = s ? 0 : 0; u < L; u += step) res.push({ p: add(a, mul(d, u)), d, n });
  }
  return res;
}
// twisted rope: dark body, lighter strand, diagonal lay ticks
function rope(f, pts, w, col = '#8f7a52', o = {}) {
  f.line(pts, w + 2, INK, { straight: o.straight });
  f.line(pts, w, col, { straight: o.straight });
  f.line(pts.map(p => add(p, [-0.6, -w * 0.22])), Math.max(0.8, w * 0.3), mix(col, '#fff', 0.35), { straight: o.straight, op: 0.7 });
  for (const q of along(pts, w * 0.9)) f.line([add(q.p, mul(q.n, w * 0.5)), add(add(q.p, mul(q.n, -w * 0.5)), mul(q.d, w * 0.55))], 0.9, mix(col, '#000', 0.6), { straight: true, op: 0.8 });
}
// a frayed rope end hanging plumb from p
function ropeEnd(f, p, len, w, col = '#8f7a52', sway = 3) {
  const pts = [p, add(p, [sway, len * 0.5]), add(p, [sway * 0.4, len])];
  rope(f, pts, w, col);
  for (let k = -1; k <= 1; k++) f.line([pts[2], add(pts[2], [k * 2.5, 7])], 0.9, col, { op: 0.9 });
}
// icicle hanging plumb from p: faceted, lit facet, dark facet
function icicle(f, p, len, w) {
  const tip = add(p, [0.5, len]);
  f.part([[...add(p, [-w / 2, 0]), 1], add(lerp(p, tip, 0.45), [-w * 0.28, 0]), [...tip, 1], add(lerp(p, tip, 0.4), [w * 0.3, 0]), [...add(p, [w / 2, 0]), 1]], { fill: '#c6d6de', shadow: '#7f97a6', light: '#f4f8fa', shade: 0.4, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false, gritOp: 0.2, k: 0.7 });
  f.line([add(p, [w * 0.12, 1]), add(lerp(p, tip, 0.7), [w * 0.04, 0])], Math.max(0.8, w * 0.18), '#ffffff', { op: 0.8, straight: true });
}
function icicles(f, edge, n, l0, l1) {
  const C = along(edge, 2), m = C.length;
  for (let i = 0; i < n; i++) { const q = C[Math.min(m - 1, Math.floor((i + 0.3 + f.r() * 0.4) / n * m))].p, l = l0 + (l1 - l0) * f.r() * (i % 3 === 1 ? 1.25 : 1); icicle(f, add(q, [0, -2]), l, Math.max(3, l * 0.24)); }
}
// rime crust: a lumpy pale band along a polyline, feathers growing into the wind (dir)
function rime(f, pts, w, dir = [1, -0.15]) {
  if (w > 6.5) {   // hoarfrost: a faint translucent bloom with fine needles growing into the wind, in clumps (review round 3)
    const wd = E.norm(dir), C = along(pts, 2), ph = f.r() * 6;
    f.line(pts, w * 0.55, '#c8d8e2', { op: 0.22 });
    C.forEach((q, i) => { const m = 0.5 + 0.5 * Math.sin(i * 0.45 + ph) * Math.sin(i * 0.16 + ph * 0.5); if (m < 0.3) return;
      for (let k = 0; k < 1 + Math.floor(f.r() * 2); k++) { const b = add(q.p, mul(q.n, (f.r() - 0.5) * w * 0.45)), l = (2 + f.r() * 2.5) * (0.6 + m * 0.7), a = (f.r() - 0.5) * 1.0; f.line([b, add(b, rot(mul(wd, l), a))], 0.9, f.r() < 0.55 ? '#e8f2f8' : '#b4c8d6', { op: 0.85, straight: true }); } });
    return;
  }
  // feathered accretion: lumpy pale growths set just inside the edge (pts), biggest on the windward edge and thinning
  // inward; each lump has a blue-grey shadow under it and ink only on its shadow side; short feathers grow into the wind
  const wd = E.norm(dir), inw = mul(wd, -1), C = along(pts, Math.max(4, w * 0.75)), lumps = [];
  const ph = f.r() * 6;
  C.forEach((q, i) => {
    // growths come in clumps where the wind piles them, with bare metal or wood between: never an even band
    const m = 0.5 + 0.5 * Math.sin(i * 0.62 + ph) * Math.sin(i * 0.23 + ph * 0.5);
    if (m < 0.28 && f.r() < 0.8) return;
    const rA = w * (0.3 + m * 0.42 + f.r() * 0.12);
    lumps.push({ c: add(add(q.p, mul(inw, rA * 0.9 + 1.5)), mul(q.d, (f.r() - 0.5) * 2)), rx: rA * (1 + f.r() * 0.3), ry: rA * (0.7 + f.r() * 0.25), a: Math.atan2(q.d[1], q.d[0]), edge: true });
    if (f.r() < 0.35 + m * 0.5) { const rB = w * (0.16 + m * 0.18 + f.r() * 0.1); lumps.push({ c: add(q.p, mul(inw, rA * 1.8 + rB + 2)), rx: rB * 1.2, ry: rB * 0.8, a: Math.atan2(q.d[1], q.d[0]) + (f.r() - 0.5), edge: false }); }
  });
  const shape = L => ell(L.c, L.rx, L.ry, L.a, 10).map((p, k) => add(p, [(f.r() - 0.5) * L.ry * 0.25, (f.r() - 0.5) * L.ry * 0.25]));
  for (const L of lumps) L.pts = shape(L);
  for (const L of lumps) f.flat(L.pts.map(p => add(p, [1.4, 1.8])), '#7f96a6', { op: 0.85 });
  for (const L of lumps) f.flat(L.pts, L.edge ? '#e2eaee' : '#cfdbe1');
  for (const L of lumps) {
    // ink on the shadow (lower right) side only
    const sh = L.pts.map((p, k) => ({ p, d: E.norm(sub(p, L.c)) })).filter(o => o.d[0] * 0.6 + o.d[1] * 0.8 > 0.25).map(o => o.p);
    if (sh.length > 1) f.line(sh, 0.9, INK, { op: 0.6 });
    f.flat(ell(add(L.c, [-L.rx * 0.3, -L.ry * 0.35]), L.rx * 0.28, L.ry * 0.22, 0, 6), '#ffffff', { op: 0.9 });
  }
  for (const L of lumps) if (L.edge && f.r() < 0.6) { const b = add(L.c, mul(wd, L.ry * 0.5)), l = 1.5 + f.r() * 2; f.line([b, add(b, mul(wd, l))], 0.9, '#f4f8fa', { op: 0.8, straight: true }); }
}
// hoarfrost dusting: tiny pale flecks over an area (inside the silhouette)
function frostDust(f, c, rx, ry, n) { n = Math.round(n * 0.3); for (let i = 0; i < n; i++) { const p = add(c, [(f.r() - 0.5) * 2 * rx, (f.r() - 0.5) * 2 * ry]); f.flat(ell(p, 0.9 + f.r() * 1.3, 0.7 + f.r(), f.r() * 3, 5), '#c8d4da', { op: 0.55 }); } }
// welded iron barb: a hooked thorn rooted at p, pointing along dir, with a bright weld bead at its root
function barb(f, p, dir, len, w, col = '#3c3a38') {
  len *= 1.4; w *= 1.25;
  const d = E.norm(dir), n = [-d[1], d[0]], tip = add(add(p, mul(d, len)), mul(n, len * 0.22));
  f.part([[...add(p, mul(n, w / 2)), 1], add(add(p, mul(d, len * 0.55)), mul(n, w * 0.32)), [...tip, 1], add(add(p, mul(d, len * 0.5)), mul(n, -w * 0.12)), [...add(p, mul(n, -w / 2)), 1]], { fill: col, shade: 0.45, inkW: 1.1, inkHeavy: 1.6, cast: false, k: 0.8 });
  f.line([add(p, mul(n, w * 0.3)), add(add(p, mul(d, len * 0.6)), mul(n, w * 0.25))], 1.2, '#c8c6c0', { op: 0.85 });
  f.line([add(p, mul(n, w * 0.62)), add(p, mul(n, -w * 0.62))], 2.6, '#2e2b2a', { op: 0.95, straight: true }); // weld bead, heat-blued
  f.line([add(p, mul(n, w * 0.5)), add(p, mul(n, -w * 0.5))], 0.9, '#6a5a7a', { op: 0.5, straight: true });
}
// hammered lead patch: soft irregular sheet with heavy rivets
function leadPatch(f, c, rx, ry, a, seed) {
  // a cut sheet, not a disc: four hammered corners, one dog-eared, edges dented in
  const F = frame(c, a, 1), j = () => (f.r() - 0.5) * 0.18;
  const pts = F([[-rx, -ry * (0.8 + j())], [-rx * 0.1, -ry * (1 + j()), 1], [rx * (0.95 + j()), -ry * 0.9, 1], [rx * (1 + j()), ry * 0.1], [rx * 0.8, ry, 1], [-rx * 0.2, ry * (0.9 + j())], [-rx * (1 + j()), ry * 0.85, 1], [-rx * 0.92, 0]]);
  f.part(pts, { fill: '#8c9296', shade: 0.35, inkW: 1.2, tex: 'mottle' + seed, texOp: 0.75, k: 0.5, cast: false });
  f.flat(F([[rx * 0.95, -ry * 0.9], [rx * 0.55, -ry * 0.95], [rx * 0.9, -ry * 0.45]]), '#b4b8bc', { op: 0.7 }); // turned-up corner
  f.line(F([[-rx * 0.7, -ry * 0.3], [-rx * 0.1, -ry * 0.1], [rx * 0.4, ry * 0.3]]), 0.9, '#3a3c3e', { op: 0.6 });
  for (const q of [[-0.75, -0.6], [0.7, -0.55], [0.65, 0.65], [-0.7, 0.6]]) f.rivet(F([[q[0] * rx, q[1] * ry]])[0], 2.3, '#8c8e90');
}

// ------------------------------------------------------------------ BULWARK (base: dirAC.js bulwark)
// path: 'last_bastion' | 'ironwarden' | 'thornguard'
function bulwark(path, seed) {
  const f = new Fig(base(seed));
  const T = t => t + seed;
  const LB = path === 'last_bastion', IW = path === 'ironwarden', TG = path === 'thornguard';
  const H = 100;
  const steel = TG ? '#6d7177' : IW ? '#7d858e' : '#7b8189', steelD = TG ? '#4f5358' : IW ? '#5d646c' : '#5c6168';
  const gamb = '#6e5c43', oak = IW ? '#8a7656' : '#5b412a', leather = '#46301f', mail = '#5d6064', red = '#8e1f17';
  const barbC = '#4a4642';
  const N = [306, 248], C = [270, 338], P = [270, 470];
  const S = B.spine(N, C, P, H);
  const SN = S.at(-0.42, 0.13), SF = S.at(0.5, 0.1);
  const HN = S.at(-0.25, 1.0), HF = S.at(0.3, 0.98);
  const KF = [368, 604], AF = [376, 734], KN = [208, 612], AN = [146, 742];
  const EN = [252, 418], WN = [336, 408];
  const EF = [402, 372], WF = [430, 420];

  // skeleton: identical to the base
  f.joint('pelvis', P).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.25, -0.08), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('mace', WN, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('door', [470, 420], 'hand_f').joint('bedroll', S.at(-0.75, -0.12), 'torso');
  // PATH LOOKS (Cole, 2026-12-16 revision pass: each path must read apart at a glance; same rig, same man, same door
  // and mace; each path changes his head, his body covering and what he carries on his back):
  //   Last Bastion  a battered hounskull bascinet (Cole) over a bloodied bandage, a torn and bloodied company tabard, the near
  //                 pauldron gone and the arm bound, the company's broken banner strapped to his back, arrows in him
  //   Ironwarden    a conical northern helm with the mail drawn up over his face to the eyes, a wolf-fur cloak to the
  //                 calves, fur leg-wraps; rimed on the windward side
  //   Thornguard    a sackcloth penitent's hood over the helm with a crown of iron thorns, the arm plates stripped to a
  //                 hair shirt bound with barbed iron bands, a penance chain wound round him and a stone dragged behind
  const lin = '#cbbf9f', fur = '#6a5d4c', furD = '#463c32', sack = '#6e5e48', sackD = '#52452f';
  // a chain seen side-on: links alternate between rings seen face-on (open, the gap showing through) and rings seen
  // edge-on (short bars), each threaded through the last
  const chain = (pts, w = 6) => { const L = w * 1.5; let i = 0; for (const q of along(pts, L)) { i++; if (i % 2) { const e = ell(q.p, L * 0.7, w * 0.52, Math.atan2(q.d[1], q.d[0]), 12); f.line([...e, e[0]], 3.4, INK); f.line([...e, e[0]], 1.9, '#5e6266'); f.line(e.slice(7, 11), 1, '#a8acb0', { op: 0.8 }); } else { const p0 = add(q.p, mul(q.d, -L * 0.62)), p1 = add(q.p, mul(q.d, L * 0.62)); f.line([p0, p1], w * 0.5 + 2.4, INK, { straight: true }); f.line([p0, p1], w * 0.5, '#4e5155', { straight: true }); f.line([add(p0, mul(q.n, -0.8)), add(p1, mul(q.n, -0.8))], 0.9, '#9a9ea2', { straight: true, op: 0.8 }); } } };
  const pip = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const clipTo = (poly, draw) => { const i0 = f.out.length; draw(); const body = f.out.splice(i0).join('\n'); const id = f.id('ck'); f.defs.push(`<clipPath id="${id}"><path d="M${poly.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L')}Z"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`); };
  // a fur lock hanging from p: a tapered clump, dark at the root, its tip catching the light
  const lock = (p, l, w, col, sway = 0, ink = true) => { (ink ? f.part.bind(f) : (pts, o) => f.flat(pts, o.fill, { k: 0.85 }))([add(p, [-w / 2, 0]), add(p, [-w * 0.36 + sway * 0.3, l * 0.6]), add(p, [sway - w * 0.12, l]), add(p, [sway + w * 0.1, l * 0.96]), add(p, [w * 0.3 + sway * 0.4, l * 0.55]), add(p, [w / 2, 0])], { fill: col, shade: 0.4, inkW: 0.55, inkHeavy: 0.9, cast: false, hatch: false, k: 0.85 }); f.line([add(p, [sway * 0.5 - 1, l * 0.55]), add(p, [sway * 0.9, l * 0.9])], 1.6, '#d2cabc', { op: 0.55 }); f.line([add(p, [sway * 0.2 + 1, l * 0.25]), add(p, [sway * 0.5 + 1, l * 0.6])], 1, '#2a241e', { op: 0.4 }); };
  // a bare upper arm under cloth: deltoid capping the shoulder, biceps before and triceps behind, narrowing to the elbow
  const ARM = TG ? { a: 52, b: 36, p: [[0.1, 0.24, 0.1], [0.42, 0.16, 0.1]], q: [[0.12, 0.16, 0.08], [0.36, 0.28, 0.09]] } : { a: 50, b: 32, p: [[0.1, 0.22, 0.1], [0.4, 0.1, 0.15]], q: [[0.14, 0.14, 0.1], [0.5, 0.2, 0.14]] };
  const bump = (arr, t) => arr.reduce((s, [bt, amp, sg]) => s + amp * Math.exp(-((t - bt) ** 2) / (2 * sg * sg)), 0);
  const armW = (t, sd) => (ARM.a + (ARM.b - ARM.a) * t) / 2 * (1 + bump(sd > 0 ? ARM.p : ARM.q, t));
  const armAt = (t, sd, k = 1) => lp(SN, EN, t, sd * armW(t, sd) * k);   // sd +1 back (P side), -1 front
  // an iron band wrapping the arm at t: only its near half shows, bowing down the arm as it comes round toward us
  const wrapBand = (a, b, t, hw, w = 4.4, sag = 5) => { const d = E.norm(sub(b, a)), n = [-d[1], d[0]], c = lerp(a, b, t), arc = []; for (let i = 0; i <= 10; i++) { const th = Math.PI * i / 10; arc.push(add(c, add(mul(n, Math.cos(th) * hw), mul(d, Math.sin(th) * sag)))); } f.line(arc, w + 2.2, INK); f.line(arc, w, '#4e5155'); f.line(arc.slice(1, 7).map(p => add(p, mul(d, -w * 0.25))), 1, '#9a9ea2', { op: 0.75 }); return { arc, d, n }; };
  f.bone('torso');
  if (LB) {
    // the company's banner on a broken pole, its socket strapped to his back: the last colours of a lost garrison.
    // The cloth hangs from a crossbar, burnt and shot through, the abbey door faded on it
    const pb = S.at(-0.72, 0.62), pt = add(S.at(-0.85, -0.6), [-66, -68]), pd = E.norm(sub(pt, pb));
    f.part(limb(pb, pt, 10, 8, { steps: 8, capB: false }), { fill: '#4a3424', tex: T('wood'), shade: 0.4 });
    f.part([add(pt, [-5, 2]), add(pt, [-2, -10]), add(pt, [1, -4]), add(pt, [4, -14]), add(pt, [6, 2])], { fill: '#b8986a', shade: 0.3, inkW: 1.1, cast: false });   // splintered top
    const cb0 = add(lerp(pb, pt, 0.86), [-44, 4]), cb1 = add(lerp(pb, pt, 0.86), [40, -2]);
    f.part(limb(cb0, cb1, 6, 6, { steps: 4 }), { fill: '#4a3424', shade: 0.4 });
    const bn = [add(cb0, [4, 3]), add(cb1, [-4, 3]), add(cb1, [0, 60]), add(cb1, [-8, 92]), add(cb1, [-20, 78]), add(lerp(cb0, cb1, 0.55), [0, 118]), add(lerp(cb0, cb1, 0.45), [-6, 96]), add(lerp(cb0, cb1, 0.3), [0, 128]), add(cb0, [6, 90]), add(cb0, [2, 52])];
    f.part(bn, { fill: '#7e6a48', tex: T('weave'), texOp: 0.5, shade: 0.45, k: 0.7 });
    const dc = add(lerp(cb0, cb1, 0.5), [0, 52]);
    f.flat([add(dc, [-14, 26]), add(dc, [-14, -2]), add(dc, [-10, -14]), add(dc, [0, -20]), add(dc, [10, -14]), add(dc, [14, -2]), add(dc, [14, 26])], '#4a3a26', { op: 0.75 });   // the faded door
    f.flat([add(dc, [-6, 26]), add(dc, [-6, 0]), add(dc, [0, -8]), add(dc, [6, 0]), add(dc, [6, 26])], '#7e6a48', { op: 0.6 });
    for (const [x, y, r] of [[-18, 20, 6], [16, 40, 5], [-4, 70, 4]]) f.flat([add(dc, [x - r, y]), add(dc, [x, y - r]), add(dc, [x + r * 0.8, y + 1]), add(dc, [x, y + r])], '#0d0a09', { op: 0.9 });   // shot through
    f.flat([bn[4], bn[5], bn[6], bn[7], bn[8], add(bn[8], [10, -14]), add(bn[4], [-10, -16])], '#1a120c', { op: 0.35 });   // burnt along the hem
    f.line([add(cb0, [4, 3]), add(cb1, [-4, 3])], 2, '#2a1d14');
    // the socket strapped to the back plate
    for (const t of [0.04, 0.2]) { const q = lerp(pb, pt, t); f.line([add(q, [-12, 4]), add(q, [12, -4])], 4, '#2e2016', { straight: true }); }
    { const q = lerp(pb, pt, 0.37), n = [-pd[1], pd[0]]; for (let k = 0; k < 4; k++) { const c = add(q, mul(pd, (k - 1.5) * 5)); rope(f, [add(c, mul(n, -8)), add(add(c, mul(n, 8)), mul(pd, 3))], 3.4, '#8a7448', { straight: true }); } rope(f, [add(q, mul(n, -7)), add(q, [14, 14]), [252, 246]], 3.4, '#8a7448'); }   // the pole lashed to the strap over his shoulder
  }
  if (IW) {
    // a long wolf-fur cloak from the shoulders to the calves, hanging behind him and spreading past his back: the pelts
    // shingled in clumped locks that hang plumb, lighter at the tips, the hem ragged with them
    const ck = [S.at(-0.4, -0.24), S.at(-0.95, -0.05), S.at(-1.25, 0.5), [136, 590], [118, 668, 1], [128, 660], [136, 684, 1], [148, 664], [160, 692, 1], [172, 668], [186, 686, 1], [198, 664], [212, 690, 1], [224, 666], [240, 678, 1], [250, 650], S.at(0.0, 1.25), S.at(0.1, 0.3)];
    f.part(ck, { fill: furD, shade: 0.45, hatch: false, shadow: '#2a241e', k: 0.85 });
    clipTo(ck, () => {
      for (let y = 684; y >= 170; y -= 11 + f.r() * 5) for (let x = 98 + f.r() * 8; x < 300; x += 7 + f.r() * 6) {
        const p = [x + (f.r() - 0.5) * 6, y + (f.r() - 0.5) * 10]; if (!pip(add(p, [0, 6]), ck) && !pip(add(p, [0, 22]), ck)) continue;
        const lo = (y - 176) / 504, tn = lo + (f.r() - 0.5) * 0.25, sad = y < 360 && p[0] > 170; lock(p, 26 + f.r() * 20, 11 + f.r() * 7, sad && f.r() < 0.6 ? '#4a443a' : tn < 0.45 ? mix('#7c766c', '#9a948a', f.r()) : tn < 0.7 ? mix('#7c766c', '#8e7250', f.r()) : mix('#8e7250', '#7a6044', f.r()), (f.r() - 0.5) * 7, f.r() < 0.12);
      }
      for (let i = 0; i < 70; i++) { const q = [110 + f.r() * 150, 190 + f.r() * 490]; if (!pip(q, ck)) continue; const l = 10 + f.r() * 12; f.line([q, add(q, [(f.r() - 0.5) * 3, l * 0.5]), add(q, [(f.r() - 0.5) * 5, l])], 0.8, f.r() < 0.5 ? '#d8d0c2' : '#1e1a16', { op: 0.6 }); }   // guard hairs
    });
    for (const [x, y] of [[138, 684], [160, 692], [186, 686], [212, 690]]) lock([x + 2, y - 20], 24, 12, '#7a6044', -2);   // the hem's longest locks
  }
  if (TG) {
    // the penance stone: a broken millstone quarter dragged along the ground behind his near heel on a chain that runs
    // over his near shoulder and down his back, then pulls taut from his hip to the stone
    const SC = [72, 760], bo = [[24, 788], [20, 768], [28, 744], [46, 730], [70, 725], [94, 730], [112, 744], [118, 764], [114, 786], [92, 792], [50, 793]];
    for (let x = 4; x < 20; x += 5) f.line([[x, 792], [x + 3.5, 791.5]], 1.2, '#5a4a36', { op: 0.45, straight: true });   // the ground scraped where it has been dragged
    f.flat(ell([72, 794], 52, 5, 0, 12), '#000', { op: 0.35 });
    f.part(bo, { fill: '#7c8084', tex: T('mottle'), texOp: 0.75, shade: 0.5, k: 0.9, hatch: false });   // the stone: a rounded boulder, cool grey
    clipTo(bo, () => { f.flat([[30, 748], [50, 734], [78, 730], [100, 738], [84, 746], [56, 748]], '#a4a8ac', { op: 0.55 }); for (let i = 0; i < 26; i++) { const q = [28 + f.r() * 86, 736 + f.r() * 52]; f.flat(ell(q, 1.6 + f.r() * 1.6, 1.2 + f.r(), 0, 8), '#3e4246', { op: 0.75 }); f.line([add(q, [-1.4, 1.4]), add(q, [1.4, 1.4])], 0.8, '#b4b8bc', { op: 0.6, straight: true }); } });   // lit on top, pitted all over
    f.flat([[94, 731], [106, 733], [104, 738], [92, 737]], '#9aa0a6', { op: 0.9 }); f.part(ell([99, 734], 7, 3, 0, 10), { fill: '#a8acb0', shade: 0.3, inkW: 0.9, cast: false, hatch: false });   // lead run round the bolt
    const eb = [99, 727]; f.line(ell(eb, 5.5, 6.5, 0, 12).concat([ell(eb, 5.5, 6.5, 0, 12)[0]]), 4.4, INK); f.line(ell(eb, 5.5, 6.5, 0, 12).concat([ell(eb, 5.5, 6.5, 0, 12)[0]]), 2.6, '#5e6266'); f.line(ell(eb, 5.5, 6.5, 0, 12).slice(7, 11), 1, '#b4b8bc', { op: 0.8 });   // the eye-bolt
    chain([[228, 284], S.at(-0.86, 0.32), S.at(-0.92, 0.6), S.at(-0.88, 0.88)], 6);   // the penance chain down his back from the shoulder to the ring on his belt
    chain([S.at(-0.96, 0.92), [176, 560], [150, 640], [124, 700], add(eb, [4, -5])], 6);   // shackled to the bolt's eye
  }

  f.bone('upperarm_f');
  f.part(limb(SF, EF, 44, 36, { q: [[0.4, 0.15, 0.2]] }), { fill: TG ? '#3d3127' : gamb, tex: T(TG ? 'mottle' : 'quilt') });
  if (!TG) f.part(plate(SF, EF, 0.15, 0.75, 46, 40), { fill: steelD });
  else for (const t of [0.3, 0.62]) wrapBand(SF, EF, t, 22, 4, 4);
  if (TG) for (let i = 0; i < 3; i++) barb(f, lp(SF, EF, 0.25 + i * 0.22, 20), E.norm(add([-(EF[1] - SF[1]), EF[0] - SF[0]], [0, 0])), 12, 7, barbC);

  // far leg
  f.bone('thigh_f');
  f.part(limb(HF, KF, 62, 44, { q: [[0.35, 0.18, 0.2]] }), { fill: gamb, tex: T('quilt') });
  f.bone('shin_f');
  f.part(limb(KF, AF, 42, 30, { p: [[0.3, 0.2, 0.18]] }), { fill: gamb });
  f.part(plate(KF, AF, 0.05, 0.95, 44, 34, { bow: 3 }), { fill: steelD });
  if (IW) rime(f, [lp(KF, AF, 0.15, -15), lp(KF, AF, 0.5, -14), lp(KF, AF, 0.85, -12)], 9);
  G.poleyn(f, KF, 0.15, 30, steel, steelD);
  if (IW) { rime(f, [add(KF, [-6, -28]), add(KF, [8, -24]), add(KF, [16, -14])], 8); icicles(f, [add(KF, [-12, 30]), add(KF, [16, 28])], 3, 8, 16); }
  if (LB) leadPatch(f, lerp(KF, AF, 0.45), 13, 18, 0.1, seed);
  if (IW) { const wp = limb(lerp(KF, AF, 0.3), lerp(KF, AF, 0.95), 48, 38, { steps: 5 }); f.part(wp, { fill: '#6e685e', shade: 0.45, hatch: false }); clipTo(wp, () => { for (let t = 0.92; t >= 0.28; t -= 0.07) for (let o = -26; o <= 26; o += 8) lock(add(lp(KF, AF, t, o + (f.r() - 0.5) * 4), [0, -4]), 9 + f.r() * 8, 7 + f.r() * 4, mix('#7c766c', '#8e7250', f.r() * 0.6), (f.r() - 0.5) * 3, false); }); for (let t = 0.32; t < 0.95; t += 0.06) for (const sg of [1, -1]) { const q = lp(KF, AF, t, sg * (48 / 2 - 1)); f.line([q, add(q, [sg * -(1 + f.r() * 2), 4 + f.r() * 4])], 1.1, f.r() < 0.5 ? '#3c362e' : '#a49c8c', { op: 0.85 }); } for (const t of [0.4, 0.58, 0.76, 0.9]) { f.line([lp(KF, AF, t, -23), lp(KF, AF, t + 0.08, 21)], 2.4, '#2e2016'); f.line([lp(KF, AF, t + 0.08, -21), lp(KF, AF, t, 23)], 2.4, '#2e2016'); } }
  if (IW) for (const t of [0.3, 0.95]) { const a0 = lp(KF, AF, t, -25), a1 = lp(KF, AF, t, 25); for (let k = 0; k < 7; k++) lock(add(lerp(a0, a1, k / 6), [0, -7]), 11 + f.r() * 5, 10, mix('#7c766c', '#9a948a', f.r()), (f.r() - 0.5) * 3, false); for (let k = 0; k < 16; k++) { const q = add(lerp(a0, a1, k / 15), [(f.r() - 0.5) * 2, -6 + f.r() * 9]); f.line([q, add(q, [(f.r() - 0.5) * 4, 3 + f.r() * 4])], 0.9, f.r() < 0.5 ? '#d8d0c2' : '#3c362e', { op: 0.7 }); } }   // a rolled band of short fur where the pelt wraps are turned over
  f.bone('foot_f');
  B.boot(f, AF, 1, 54, '#5d6268', { tex: T('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2 });
  if (IW) rime(f, [add(AF, [18, 18]), add(AF, [42, 32]), add(AF, [58, 44])], 7);

  // near leg
  f.bone('thigh_n');
  f.part(limb(HN, KN, 66, 46, { p: [[0.4, 0.15, 0.25]] }), { fill: gamb, tex: T('quilt') });
  f.part(plate(HN, KN, 0.55, 0.95, 52, 44, { bow: 4 }), { fill: steel });
  f.bone('shin_n');
  f.part(limb(KN, AN, 44, 30, { q: [[0.3, 0.25, 0.18]] }), { fill: gamb });
  f.part(plate(KN, AN, 0.06, 0.92, 46, 33, { bow: 3 }), { fill: steel });
  if (LB) leadPatch(f, lerp(KN, AN, 0.55), 14, 20, -0.4, seed);
  if (IW) { const wp = limb(lerp(KN, AN, 0.3), lerp(KN, AN, 0.95), 50, 40, { steps: 5 }); f.part(wp, { fill: '#6e685e', shade: 0.45, hatch: false }); clipTo(wp, () => { for (let t = 0.92; t >= 0.28; t -= 0.07) for (let o = -26; o <= 26; o += 8) lock(add(lp(KN, AN, t, o + (f.r() - 0.5) * 4), [0, -4]), 9 + f.r() * 8, 7 + f.r() * 4, mix('#7c766c', '#8e7250', f.r() * 0.6), (f.r() - 0.5) * 3, false); }); for (let t = 0.32; t < 0.95; t += 0.06) for (const sg of [1, -1]) { const q = lp(KN, AN, t, sg * (50 / 2 - 1)); f.line([q, add(q, [sg * -(1 + f.r() * 2), 4 + f.r() * 4])], 1.1, f.r() < 0.5 ? '#3c362e' : '#a49c8c', { op: 0.85 }); } for (const t of [0.4, 0.58, 0.76, 0.9]) { f.line([lp(KN, AN, t, -24), lp(KN, AN, t + 0.08, 22)], 2.4, '#2e2016'); f.line([lp(KN, AN, t + 0.08, -22), lp(KN, AN, t, 24)], 2.4, '#2e2016'); } }
  if (IW) for (const t of [0.3, 0.95]) { const a0 = lp(KN, AN, t, -25), a1 = lp(KN, AN, t, 25); for (let k = 0; k < 7; k++) lock(add(lerp(a0, a1, k / 6), [0, -7]), 11 + f.r() * 5, 10, mix('#7c766c', '#9a948a', f.r()), (f.r() - 0.5) * 3, false); for (let k = 0; k < 16; k++) { const q = add(lerp(a0, a1, k / 15), [(f.r() - 0.5) * 2, -6 + f.r() * 9]); f.line([q, add(q, [(f.r() - 0.5) * 4, 3 + f.r() * 4])], 0.9, f.r() < 0.5 ? '#d8d0c2' : '#3c362e', { op: 0.7 }); } }   // a rolled band of short fur where the pelt wraps are turned over
  G.poleyn(f, KN, -0.35, 31, steel, steelD);
  f.scratches(lerp(KN, AN, 0.5), 14, 5);
  if (IW) { icicles(f, [add(KN, [-14, 30]), add(KN, [14, 32])], 3, 8, 15); }
  f.bone('foot_n');
  B.boot(f, AN, 1, 54, '#666b72', { tex: T('mottle'), shaft: 0.2, style: 'sabaton', toe: 1.2 });

  // bedroll (base only; the paths carry their own back pieces)
  f.bone('bedroll');
  if (false) {
  f.part(limb(S.at(-0.95, -0.02), S.at(-0.55, -0.22), 46, 46, { steps: 6, capK: 0.5 }), { fill: '#6b5a3e', tex: T('weave'), texOp: 0.5 });
  f.part(ell(S.at(-0.55, -0.22), 14, 23, -0.5, 12), { fill: '#7a684a', shade: 0.3 });
  f.line(ell(S.at(-0.55, -0.22), 7, 12, -0.5, 10), 1, INK, { op: 0.6 });
  for (const tt of [0.3, 0.72]) f.line([lp(S.at(-0.95, -0.02), S.at(-0.55, -0.22), tt, -24), lp(S.at(-0.95, -0.02), S.at(-0.55, -0.22), tt, 24)], 4, '#2b1c12', { straight: true });
  if (IW) rime(f, [S.at(-0.92, -0.28), S.at(-0.75, -0.33), S.at(-0.52, -0.35)], 8, [0.3, -1]);
  }

  // gambeson torso
  f.bone('torso');
  const torso = S.shape([[-0.06, 0.32, 0.3], [0.05, 0.78, 0.55], [0.18, 0.92, 0.8], [0.4, 0.86, 0.86], [0.62, 0.74, 0.8], [0.85, 0.78, 0.76], [1.02, 0.8, 0.68], [1.1, 0.62, 0.5]]);
  f.part(torso, { fill: gamb, tex: T('quilt'), texOp: 0.6 });
  if (TG) {
    // hair shirt: coarse goat-hair cloth worn against the skin, its collar standing out of the gambeson at the throat
    const hs = [S.at(0.1, -0.04), S.at(0.5, 0.0), S.at(0.78, 0.1), S.at(0.8, 0.22), S.at(0.55, 0.24), S.at(0.25, 0.18), S.at(0.05, 0.12)];
    f.part(hs.map((q, i) => i % 2 ? add(q, [0, 3]) : q), { fill: '#3d3127', tex: T('mottle'), texOp: 0.7, shade: 0.45, k: 0.5 });
    for (let i = 0; i < 26; i++) { const t = i / 25, q = lerp(S.at(0.15 + t * 0.6, 0.0 + t * 0.08), S.at(0.15 + t * 0.6, 0.2 + t * 0.02), f.r()); const a = -1.2 + f.r() * 2.2; f.line([q, add(q, rot([5 + f.r() * 4, 0], a))], 0.9, i % 3 ? '#1a140f' : '#7a6a58', { straight: true, op: 0.85 }); }
    for (let i = 0; i < 9; i++) { const q = lerp(S.at(0.3, 0.21), S.at(0.8, 0.23), i / 8); f.line([q, add(q, [(f.r() - 0.5) * 4, 5 + f.r() * 4])], 1, '#2a2018', { straight: true }); } // frayed hem bristles
  }

  // mail skirt
  f.bone('pelvis');
  const sk = [S.at(-0.82, 0.8), S.at(0.8, 0.8), add(S.at(0.85, 1.0), [10, 30]), [395, 560], [372, 586, 1], [330, 556], [300, 590, 1], [262, 560], [225, 590, 1], [200, 556], add(S.at(-0.85, 1.0), [-8, 26])];
  f.part(sk, { fill: mail, tex: T('mail'), texOp: 0.8 });
  f.line([[332, 556], [300, 590], [262, 560], [225, 590]], 1.2, '#2a2a2a', { op: 0.6 });
  if (IW) { icicles(f, [[262, 562], [300, 590], [330, 558], [372, 586]], 5, 8, 18); frostDust(f, [350, 520], 30, 30, 26); }
  if (LB) { f.flat([[300, 486], [310, 484], [314, 540], [306, 578], [300, 576], [304, 530]], '#4a0c08', { op: 0.7 }); f.spatter([290, 540], 30, 16); } // his own blood running from under the faulds

  f.bone('torso');
  const bp = S.shape([[0.12, 0.7, 0.62], [0.3, 0.8, 0.9], [0.5, 0.74, 0.88], [0.64, 0.7, 0.78]]);
  f.part(bp, { fill: steel, shade: 0.45, k: 0.7 });
  f.line([S.at(0.55, 0.14), S.at(0.62, 0.35), S.at(0.55, 0.6)], 1.6, INK, { op: 0.6 });
  f.flat([S.at(0.1, 0.35), S.at(0.24, 0.32), S.at(0.31, 0.4), S.at(0.16, 0.43)], '#2b2e33', { op: 0.5, sharp: true }); f.line([S.at(0.16, 0.43), S.at(0.31, 0.4)], 1.1, '#c8ccd0', { op: 0.6 });   // a dent, its lower lip catching the light
  f.line([S.at(0.05, 0.33), S.at(0.3, 0.42)], 1.2, '#e6e2d8', { op: 0.7 });
  f.part([S.at(-0.45, 0.42), S.at(-0.1, 0.4), S.at(-0.05, 0.56), S.at(-0.48, 0.58)], { fill: '#6d6f70', shade: 0.3, inkW: 1.2 });
  for (const q of [[-0.42, 0.44], [-0.1, 0.43], [-0.08, 0.54], [-0.45, 0.55]]) f.rivet(S.at(q[0], q[1]), 2.4, '#999');
  f.scratches(S.at(0.3, 0.3), 30, 8);
  if (LB) {
    // a hole punched through the breastplate, sheeted over with lead; a split along the medial ridge stitched with wire
    leadPatch(f, S.at(0.35, 0.3), 20, 15, 0.3, seed);
    leadPatch(f, S.at(0.0, 0.2), 13, 10, -0.2, seed);
    f.line([S.at(0.55, 0.42), S.at(0.62, 0.5), S.at(0.56, 0.6)], 2.6, '#151517');
    for (let i = 0; i < 4; i++) { const q = lerp(S.at(0.55, 0.44), S.at(0.57, 0.6), i / 3); f.line([add(q, [-5, -2]), add(q, [5, 2])], 1.2, '#9a9a96', { straight: true }); }
    f.spatter(S.at(0.4, 0.5), 26, 14);
  }
  if (TG) {   // the penance chain wound twice round his body, crossing the breastplate, padlocked at the front
    chain([S.at(-0.6, 0.22), S.at(0.0, 0.34), S.at(0.6, 0.44), S.at(0.86, 0.5)], 6);
    chain([S.at(-0.66, 0.5), S.at(0.0, 0.52), S.at(0.45, 0.535), S.at(0.84, 0.6)], 6);
    const lk = S.at(0.45, 0.47); f.line([add(lk, [-5, 0]), add(lk, [-5, -9]), add(lk, [0, -13]), add(lk, [5, -9]), add(lk, [5, 0])], 4.6, INK); f.line([add(lk, [-5, 0]), add(lk, [-5, -9]), add(lk, [0, -13]), add(lk, [5, -9]), add(lk, [5, 0])], 2.6, '#6a6c70');   // the padlock's shackle through both chains
    f.part([add(lk, [-10, -1]), add(lk, [10, -1]), add(lk, [11, 10]), add(lk, [0, 17]), add(lk, [-11, 10])], { fill: '#5e5a52', shade: 0.4, inkW: 1.3, cast: true, hatch: false }); f.line([add(lk, [-8, 1]), add(lk, [8, 1])], 1.2, '#b0aca0', { op: 0.8 }); f.flat([add(lk, [-1.4, 4]), add(lk, [1.4, 4]), add(lk, [1, 10]), add(lk, [-1, 10])], '#0a0a0a'); f.flat(ell(add(lk, [0, 4]), 2.2, 2.2, 0, 8), '#0a0a0a');
  }
  if (TG) {
    // scratched penitential lines: rows of short strokes gouged into the plate, like a tally of sins

  }
  if (IW) { rime(f, [S.at(0.58, 0.2), S.at(0.72, 0.34), S.at(0.76, 0.55)], 9); frostDust(f, S.at(0.55, 0.4), 22, 34, 28); }
  if (LB) {
    // the company tabard, torn and bloodied: a front panel from the shoulders to mid-thigh, belted, ripped open at the
    // breast (the breastplate and its lead patch show through the tear), cut through below the belt, the hem torn
    // ragged and dark with mud; the company's abbey door on it, faded, as on the banner
    const tb = [S.at(0.05, 0.02), S.at(0.55, 0.0), S.at(0.82, 0.12), S.at(0.88, 0.6), S.at(0.95, 1.05), [392, 604], [384, 590], [377, 600], [366, 584], [352, 612, 1], [344, 596], [331, 604], [322, 588], [312, 616, 1], [302, 598], [290, 606], S.at(-0.1, 1.0), S.at(-0.05, 0.4)];
    f.part(tb, { fill: '#6e5a3e', tex: T('weave'), texOp: 0.5, shade: 0.42, k: 0.8 });
    clipTo(tb, () => {
      for (const [a, b] of [[[0.2, 0.46], [0.26, 0.84]], [[0.46, 0.5], [0.43, 0.84]], [[0.7, 0.48], [0.62, 0.84]]]) { f.line([S.at(...a), S.at(...b)], 1.6, '#4a3a26', { op: 0.6 }); f.line([S.at(a[0] - 0.05, a[1]), S.at(b[0] - 0.04, b[1])], 1, '#9a8664', { op: 0.45 }); }   // blousing down into the belt
      for (const [a, b] of [[[0.1, 0.96], [-0.02, 1.6]], [[0.32, 0.96], [0.3, 1.6]], [[0.56, 0.96], [0.66, 1.6]], [[0.76, 0.96], [0.94, 1.6]]]) { f.line([S.at(...a), S.at(...b)], 2, '#4a3a26', { op: 0.6 }); f.line([S.at(a[0] - 0.05, a[1]), S.at(b[0] - 0.06, b[1])], 1, '#9a8664', { op: 0.5 }); }   // falling from the belt
      const dq = S.at(0.46, 1.2); f.flat([add(dq, [-13, 22]), add(dq, [-13, 0]), add(dq, [-9, -13]), add(dq, [0, -19]), add(dq, [9, -13]), add(dq, [13, 0]), add(dq, [13, 22])], '#43341f', { op: 0.7 });   // the faded door
      f.flat([add(dq, [-5, 22]), add(dq, [-5, 1]), add(dq, [0, -6]), add(dq, [5, 1]), add(dq, [5, 22])], '#6e5a3e', { op: 0.55 });
      f.flat([[270, 560], [410, 556], [410, 640], [270, 640]], '#2a1e12', { op: 0.3 }); f.flat([[270, 584], [410, 578], [410, 640], [270, 640]], '#2a1e12', { op: 0.3 });   // mud soaked up from the hem
      f.flat(ell(S.at(0.62, 0.74), 9, 22, 0.15, 10), '#4e0c08', { op: 0.6 }); f.flat(ell(S.at(0.66, 0.98), 6, 26, 0.1, 10), '#4e0c08', { op: 0.5 });   // his blood, run down the cloth
    });
    // the cut below the belt, the mail showing in it
    const sc = [S.at(0.16, 1.32), S.at(0.24, 1.3), S.at(0.3, 1.33), S.at(0.38, 1.31), S.at(0.5, 1.36), S.at(0.6, 1.4), S.at(0.48, 1.4), S.at(0.4, 1.42), S.at(0.3, 1.38), S.at(0.22, 1.39)];
    f.part(sc, { fill: '#14100c', inkW: 1.2, cast: false, hatch: false, k: 0.3 });
    clipTo(sc, () => f.part(sc.map(q => add(q, [1, 3])), { fill: mail, tex: T('mail'), texOp: 0.85, shade: 0.3, inkW: 0, cast: false, hatch: false }));   // the mail skirt beneath, the cloth's cut edge throwing a shadow into it
    for (const q of sc) f.line([q, add(q, [(f.r() - 0.5) * 4, 3 + f.r() * 2])], 1, '#3a2a1a');
    // the tear at the breast: the cloth's torn edges curl back from it, the plate beneath in their shadow
    const tr = [S.at(0.22, 0.2), S.at(0.32, 0.16), S.at(0.4, 0.21), S.at(0.5, 0.17), S.at(0.62, 0.27), S.at(0.56, 0.33), S.at(0.52, 0.43), S.at(0.41, 0.38), S.at(0.33, 0.45), S.at(0.27, 0.33)];
    f.part(tr, { fill: steel, shade: 0.4, inkW: 1.3, cast: false, k: 0.4 });
    clipTo(tr, () => { leadPatch(f, S.at(0.42, 0.31), 15, 11, 0.3, seed); f.flat([tr[0], tr[1], tr[2], tr[3], tr[4], add(tr[4], [0, 7]), add(tr[3], [0, 8]), add(tr[1], [0, 8]), add(tr[0], [0, 7])], '#14100c', { op: 0.55 }); });
    f.line([tr[5], tr[6], tr[7], tr[8], tr[9]], 1.8, '#a08a64', { op: 0.75 });   // the lower lip curling forward into the light
    for (const q of tr) f.line([q, add(q, [(f.r() - 0.5) * 5, 3 + f.r() * 3])], 1, '#3a2a1a');
    for (const [x, y] of [[392, 604], [366, 584], [352, 612], [331, 604], [312, 616], [290, 606]]) for (let k = 0; k < 2; k++) f.line([[x + k * 3 - 2, y - 1], [x + k * 3 - 2 + (f.r() - 0.5) * 3, y + 5 + f.r() * 4]], 0.9, '#4a3a26');   // threads at the hem
    f.line([S.at(0.82, 0.12), S.at(0.88, 0.6), S.at(0.95, 1.05)], 1.4, mix('#6e5a3e', '#fff', 0.25), { op: 0.5 });
    // the banner's carrying strap: from the socket on his back over the near shoulder, across the chest to the far hip
    { const sp = [S.at(-0.25, 0.0), S.at(0.2, 0.42), S.at(0.6, 0.7), S.at(0.88, 0.84)]; f.line(sp, 9.6, INK); f.line(sp, 7.4, '#4a3221'); f.line(sp.map(q => add(q, [-1, -2])), 1.2, '#8a6a48', { op: 0.6 }); f.stitches(sp.map(q => add(q, [1, 1])), '#b09870', 1); const bk = S.at(0.6, 0.7); f.part([add(bk, [-6, -5]), add(bk, [6, -3]), add(bk, [5, 7]), add(bk, [-7, 5])], { fill: '#8a7448', shade: 0.4, inkW: 1.1, cast: false, sharp: true }); f.line([add(bk, [-3, -2]), add(bk, [3, 4])], 1.4, '#3a2a1a'); }
  }
  // faulds
  for (let i = 0; i < (LB ? 0 : 3); i++) {
    const v0 = 0.64 + i * 0.075;
    f.part([S.at(-0.72 - i * 0.03, v0), S.at(0.8 + i * 0.03, v0 - 0.01), S.at(0.82 + i * 0.03, v0 + 0.1), S.at(-0.75 - i * 0.03, v0 + 0.1)], { fill: i % 2 ? steelD : steel, shade: 0.5, inkW: 1.4, sharp: true });
    f.rivet(S.at(0.6, v0 + 0.05), 2.4); f.rivet(S.at(-0.5, v0 + 0.05), 2.4);
  }
  if (IW) icicles(f, [S.at(0.2, 0.86), S.at(0.85, 0.85)], 3, 7, 13);
  // belt, pouch, badge
  f.part([S.at(-0.82, 0.86), S.at(0.82, 0.85), S.at(0.83, 0.93), S.at(-0.84, 0.95)], { fill: leather, shade: 0.4 });
  f.part([S.at(0.3, 0.85), S.at(0.48, 0.85), S.at(0.48, 0.95), S.at(0.3, 0.95)], { fill: '#8c7a52', shade: 0.4, inkW: 1.2 });
  f.part([S.at(-0.7, 0.9), S.at(-0.4, 0.91), S.at(-0.38, 1.1), S.at(-0.68, 1.11)], { fill: '#563a24', shade: 0.4, tex: T('mottle'), sharp: true });
  f.part([S.at(-0.72, 0.89), S.at(-0.38, 0.9), S.at(-0.4, 0.99), S.at(-0.55, 1.01), S.at(-0.7, 0.98)], { fill: '#4a301c', shade: 0.4, inkW: 1.2 });
  f.rivet(S.at(-0.55, 0.98), 2.2, '#a08a5a');
  f.line([S.at(0.05, 0.93), S.at(0.1, 1.02), S.at(0.06, 1.08)], 1.2, '#2b2119');
  G.badge(f, S.at(0.06, 1.08), 11, '#74777b', 0.08);
  if (TG) {
    { const rg = S.at(-0.84, 0.92); chain([S.at(-0.96, 0.96), add(rg, [-4, 2])], 6); f.line(ell(rg, 6, 7, 0, 12).concat([ell(rg, 6, 7, 0, 12)[0]]), 4.4, INK); f.line(ell(rg, 6, 7, 0, 12).concat([ell(rg, 6, 7, 0, 12)[0]]), 2.6, '#5e6266'); f.line(ell(rg, 6, 7, 0, 12).slice(7, 11), 1, '#b4b8bc', { op: 0.8 }); }   // the drag chain shackled to an iron ring on the belt
    // flagellant's cord: a short wooden handle thrust through the belt, five knotted cords hanging plumb, dark with old blood
    const h0 = S.at(0.58, 0.82), h1 = S.at(0.7, 1.02);
    f.part(limb(h0, h1, 9, 8, { steps: 4 }), { fill: '#4a3424', tex: T('wood'), shade: 0.4, inkW: 1.2, cast: false });
    for (let k = 0; k < 3; k++) f.line([lp(h0, h1, 0.55 + k * 0.12, -5), lp(h0, h1, 0.58 + k * 0.12, 5)], 1.2, '#1c120a', { straight: true });
    for (let i = 0; i < 5; i++) {
      const top = add(h1, [-6 + i * 3, 2]), len = 70 + (i % 2) * 14 + i * 3, sw = (i - 2) * 3;
      const pts = [top, add(top, [sw * 0.4, len * 0.35]), add(top, [sw * 0.9, len * 0.7]), add(top, [sw, len])];
      f.line(pts, 3.4, INK); f.line(pts, 2, i % 2 ? '#5a4632' : '#4a3a2a');
      for (const t of [0.35, 0.7, 1.0]) { const q = add(top, [sw * t, len * t]); f.part(ell(q, 3.4, 3, 0, 8), { fill: '#3a2a1c', inkW: 1, inkHeavy: 1.2, cast: false, shade: 0.4 }); }
      f.flat(ell(add(top, [sw, len + 4]), 1.6, 2.4, 0, 6), '#4a0c08', { op: 0.8 });
    }
    f.part(ell(h1, 7, 6, 0, 10), { fill: '#3a2a1c', inkW: 1.1, cast: false, shade: 0.4 }); // the binding knot
    f.spatter(add(h1, [0, 40]), 16, 8);
  }

  if (IW) {
    // fur mantle over the shoulders and back: wolf pelt, clumped and matted, rimed on the top
    const fur = '#6a5d4c', furD = '#4a4036';
    const mt = [S.at(-0.55, -0.22), S.at(-0.1, -0.2), S.at(0.35, -0.1), S.at(0.7, 0.05), S.at(0.78, 0.18), S.at(0.62, 0.26), S.at(0.52, 0.22), S.at(0.4, 0.3), S.at(0.2, 0.26), S.at(-0.1, 0.34), S.at(-0.4, 0.4), S.at(-0.62, 0.5), S.at(-0.8, 0.58), S.at(-0.92, 0.5), S.at(-1.0, 0.55), S.at(-1.04, 0.38), S.at(-1.0, 0.15), S.at(-0.85, -0.08)];
    f.part(mt, { fill: '#6e685e', shade: 0.45, hatch: false, shadow: '#2e2822', k: 0.85 });
    clipTo(mt, () => { for (let v = 0.56; v >= -0.24; v -= 0.07) for (let u = -1.06; u <= 0.8; u += 0.1) { const q = add(S.at(u + (f.r() - 0.5) * 0.06, v), [0, (f.r() - 0.5) * 5]); lock(q, 16 + f.r() * 16, 10 + f.r() * 6, mix(['#7c766c', '#8a8478', '#686258'][Math.floor(f.r() * 3)], '#8e7250', f.r() * 0.35), (f.r() - 0.5) * 5, f.r() < 0.1); } });
    for (let i = 0; i < 9; i++) { const q = S.at(-1.0 + i * 0.2, 0.5 - i * 0.03 + (i % 2) * 0.04); lock(add(q, [0, -6]), 14 + f.r() * 8, 10, mix('#7c766c', '#8e7250', f.r() * 0.4), (f.r() - 0.5) * 4, false); }   // locks breaking its lower edge
    rime(f, [S.at(-0.7, -0.2), S.at(-0.2, -0.2), S.at(0.3, -0.1), S.at(0.62, 0.04)], 10, [0.3, -1]);
    frostDust(f, S.at(-0.2, 0.0), 40, 14, 30);
  }
  // aventail
  f.bone('head');
  const HC = [328, 198];
  if (TG) f.part([add(HC, [-46, 30]), add(HC, [30, 32]), S.at(0.35, 0.02), S.at(0.15, 0.12), S.at(-0.2, 0.22), S.at(-0.72, 0.12)], { fill: mail, tex: T('mail'), texOp: 0.85 }); // the throat left open on the hair shirt
  else f.part([add(HC, [-46, 30]), add(HC, [40, 32]), S.at(0.7, 0.12), S.at(0.45, 0.2), S.at(-0.2, 0.22), S.at(-0.72, 0.12)], { fill: mail, tex: T('mail'), texOp: 0.85 });
  const hF = frame(HC, 0.1, 112);
  if (LB) {
    // LAST BASTION: the great helm is gone; he fights on in a battered HOUNSKULL BASCINET (Cole, 2026-12-16, from period
    // pieces): a tall skull rising to a peak at the back and falling near-plumb behind to the nape; a long conical visor
    // ("pig face") drawn out to a point well ahead of the face, its lower half pierced with rows of breathing holes, a
    // flanged sight slit between its top edge and the skull's brow, pivoting on a pin at the temple. The mail aventail
    // hangs from an edged rim. Dented, split and patched; the face is never seen, one eye glints in the slit
    const pip = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const sk = [[-0.5, 0.44], [-0.57, 0.12], [-0.56, -0.24], [-0.47, -0.58], [-0.34, -0.84], [-0.2, -0.98, 1], [-0.02, -0.88], [0.18, -0.72], [0.34, -0.52], [0.45, -0.36], [0.5, -0.26], [0.0, -0.26], [-0.14, -0.1], [-0.16, 0.46]];
    f.part(hF(sk), { fill: steel, shade: 0.5, k: 0.85, hatch: false });   // the skull
    f.line(hF([[-0.44, -0.52], [-0.3, -0.78], [-0.18, -0.9], [0.0, -0.82], [0.2, -0.64], [0.36, -0.44]]), 2, '#c8ccd0', { op: 0.85 });   // lit along its crown
    f.flat(hF([[-0.56, -0.2], [-0.5, -0.5], [-0.44, -0.4], [-0.48, 0.1], [-0.5, 0.4]]), steelD, { op: 0.55 });   // the back falling into shade
    f.line(hF([[0.02, -0.31], [0.48, -0.31]]), 1.4, '#c8ccd0', { op: 0.7 });   // the brow's lower edge
    f.flat(hF([[0.0, -0.305], [0.49, -0.305], [0.53, -0.21], [0.02, -0.2]]), '#0a0808');   // the sight slit
    const vz = [[-0.12, -0.22], [0.52, -0.22], [0.68, -0.11], [0.86, 0.01], [1.02, 0.1, 1], [0.86, 0.18], [0.68, 0.28], [0.52, 0.4], [0.38, 0.5], [0.12, 0.55], [-0.06, 0.52], [-0.16, 0.42], [-0.18, 0.02]];
    f.part(hF(vz), { fill: steel, shade: 0.45, k: 0.8, hatch: false });
    f.flat(hF([[0.0, -0.18], [0.52, -0.18], [0.96, 0.09], [0.62, 0.0], [0.0, -0.08]]), '#a4aab2', { op: 0.35 });   // the cone's upper flank catching the light   // the visor, drawn out to a point
    f.flat(hF([[1.02, 0.1], [0.86, 0.18], [0.68, 0.28], [0.52, 0.4], [0.38, 0.5], [0.12, 0.55], [0.1, 0.47], [0.36, 0.42], [0.5, 0.32], [0.7, 0.2]]), steelD, { op: 0.55 });   // its underside turning away into shade
    f.part(hF([[-0.1, -0.222], [0.53, -0.226], [0.56, -0.186], [-0.1, -0.182]]), { fill: '#a4aab0', shade: 0.3, inkW: 1, cast: true, hatch: false, sharp: true }); for (const [u0, u1] of [[-0.08, 0.2], [0.4, 0.52]]) f.line(hF([[u0, -0.215], [u1, -0.218]]), 1.4, '#e4e8ec', { op: 0.9 });   // the slit's flange standing proud of the visor, lit
    f.line(hF([[-0.06, -0.15], [0.5, -0.15], [0.7, -0.04], [0.98, 0.1]]), 1.8, '#c0c4c8', { op: 0.75 });   // the ridge running out to the point
    f.line(hF([[0.5, -0.17], [0.58, 0.02], [0.52, 0.24]]), 1.1, INK, { op: 0.35 });   // the snout swelling out of the visor plate
    // breaths: rows of round holes over the lower half of the snout, the rows converging on the point and the holes
    // shrinking and narrowing as the cone turns away from the eye
    const inV = [[-0.1, -0.08], [0.5, -0.06], [0.93, 0.11], [0.66, 0.25], [0.48, 0.37], [0.3, 0.45], [0.0, 0.47], [-0.1, 0.4]];
    for (let r = 0; r < 5; r++) { const A = [0.04 + r * 0.03, 0.0 + r * 0.09], Z = [0.9, 0.12], n = 10 - r, bw = (r - 1.5) * 0.035;
      for (let i = 0; i < n; i++) { const t = 0.04 + i * 0.085; const q = add(lerp(A, Z, t), [0, Math.sin(Math.PI * t) * bw]); if (!pip(q, inV)) continue;
        const rr = (r === 4 ? 0.017 : 0.022) * (1 - t * 0.4), p = hF([q])[0];
        f.flat(ell(p, rr * 112, rr * 112 * (r === 4 ? 0.65 : 0.85), -0.35, 8), '#0a0808'); f.flat(ell(add(p, [0.6, 0.9]), rr * 50, rr * 30, -0.35, 6), '#9a9ea4', { op: 0.6 }); } }
    // the pivot at the temple: a domed pin through a hinge plate, the visor's rear edge bound in worn latten
    f.line(hF([[-0.15, -0.2], [-0.17, 0.0], [-0.15, 0.44]]), 4, '#7e6c46', { op: 0.95 }); f.line(hF([[-0.13, -0.18], [-0.15, 0.42]]), 1.2, '#c8b078', { op: 0.6 });
    f.part(hF([[-0.2, -0.24], [-0.02, -0.24], [-0.02, -0.02], [-0.2, -0.02]]), { fill: steelD, shade: 0.4, inkW: 1.1, sharp: true });
    f.part(hF(ell([-0.11, -0.13], 0.05, 0.05, 0, 10)), { fill: steel, shade: 0.4, inkW: 1 }); f.rivet(hF([[-0.11, -0.13]])[0], 2.4, '#b0b0b0');
    // the rim: a latten-edged band round the skull's lower edge with the vervelles the aventail is laced to
    f.line(hF([[-0.5, 0.44], [-0.32, 0.46], [-0.16, 0.47]]), 5, '#6e5e3e'); f.line(hF([[-0.5, 0.42], [-0.16, 0.45]]), 1.2, '#c8b078', { op: 0.6 });
    for (let i = 0; i < 4; i++) f.rivet(hF([[-0.46 + i * 0.09, 0.445 + i * 0.006]])[0], 1.8, '#a89060');
    // damage: the point dented in, a split in the crown, a lead patch over a hole in the side, scratches and blood
    f.flat(hF([[0.62, -0.02], [0.76, 0.02], [0.7, 0.1], [0.6, 0.08]]), '#2b2e33', { op: 0.6 }); f.line(hF([[0.62, -0.03], [0.75, 0.01]]), 1.2, '#d0d4d8', { op: 0.7 });
    f.line(hF([[-0.36, -0.82], [-0.26, -0.64], [-0.32, -0.48]]), 2.4, '#151517');
    leadPatch(f, hF([[-0.3, -0.62]])[0], 9, 7, 0.9, seed);   // a hole in the crown beside the split, sheeted over
    for (const [c, r, a] of [[[-0.1, -0.6], 0.08, 0.4], [[0.22, -0.44], 0.06, -0.3], [[-0.42, 0.14], 0.07, 1.2]]) { const dn = hF(ell(c, r, r * 0.55, a, 12)); f.flat(dn.slice(0, 7), '#2b2e33', { op: 0.55 }); f.line(dn.slice(6, 12), 1.4, '#d8dce0', { op: 0.75 }); }   // dents: shadow in the hollow, a lit lip below
    f.line(hF([[0.1, -0.56], [0.36, -0.36]]), 2.2, '#1a1c20'); f.line(hF([[0.11, -0.53], [0.37, -0.33]]), 1, '#e8ecf0', { op: 0.8 });   // a gouge across the brow
    for (let i = 0; i < 4; i++) { const q = hF([[-0.46 + i * 0.09, 0.445 + i * 0.006]])[0], l = 5 + (i % 2) * 5; f.line([add(q, [0, 2]), add(q, [0.5, l * 0.6]), add(q, [0, l])], 1.4, '#7a4a26', { op: 0.85 }); }   // rust running down from the rivets
    f.scratches(hF([[0.3, 0.1]])[0], 18, 6);
    f.spatter(hF([[0.62, 0.16]])[0], 18, 10);
    // the bandage wound round his head beneath it: two turns of bloodied linen show below the rim at the nape, the
    // knot's tails hanging down the aventail behind
    // the bandage under the helm shows only where the aventail is torn open at the nape: a lace broken, a vervelle
    // link hanging loose, the linen turns (warm, frayed, bloodied) seen in the gap
    const gp = [[-0.5, 0.47], [-0.42, 0.48], [-0.36, 0.5], [-0.3, 0.49], [-0.27, 0.56], [-0.31, 0.62], [-0.38, 0.6], [-0.44, 0.66], [-0.5, 0.6]];
    f.part(hF(gp), { fill: '#1a1612', inkW: 1.1, cast: false, hatch: false, k: 0.4 });
    clipTo(hF(gp), () => {
      for (const [v0, col] of [[0.45, '#d6ccb4'], [0.52, '#c4b89e'], [0.59, '#d0c6ac']]) { const top = [[-0.54, v0], [-0.42, v0 + 0.025], [-0.26, v0 + 0.03]], bot = top.map(([u, v]) => [u, v + 0.07]).reverse(); f.part(hF([...top, ...bot]), { fill: col, tex: T('weave'), texOp: 0.5, shade: 0.35, inkW: 0.8, cast: false, hatch: false, k: 0.7, shadow: '#a0947c' }); }
      f.flat(hF([[-0.46, 0.52], [-0.36, 0.53], [-0.34, 0.565], [-0.4, 0.58], [-0.47, 0.57]]), '#6a3a22', { op: 0.5 }); f.flat(hF([[-0.42, 0.535], [-0.37, 0.54], [-0.38, 0.56], [-0.43, 0.56]]), '#5a1810', { op: 0.8 });
    });
    for (const q of hF(gp)) f.line([q, add(q, [(f.r() - 0.5) * 3, 2])], 0.9, '#8a8e92', { op: 0.8 });   // broken rings at the tear's edge
    { const lc = hF([[-0.46, 0.46]])[0]; f.line([lc, add(lc, [-2, 8]), add(lc, [0, 16])], 1.4, '#4a3a2a'); f.line(ell(add(lc, [0, 18]), 2.6, 2.2, 0, 8).concat([ell(add(lc, [0, 18]), 2.6, 2.2, 0, 8)[0]]), 1.4, '#a89060'); }   // the broken lace, a vervelle still threaded on it
    const kq = hF([[-0.46, 0.64]])[0];
    f.part([add(kq, [0, 0]), add(kq, [-5, 8]), add(kq, [-7, 16]), add(kq, [-4, 19]), add(kq, [-5, 23]), add(kq, [-1, 21]), add(kq, [1, 11]), add(kq, [5, 2])], { fill: '#d0c6ac', tex: T('weave'), texOp: 0.5, shade: 0.4, inkW: 0.9, cast: false, hatch: false });   // its loose end, out through the tear
    { const b0 = hF([[0.12, 0.52]])[0]; f.stroke([b0, add(b0, [3, 18]), add(b0, [1, 34]), add(b0, [5, 52])], 4, '#4e0c08', { op: 0.8 }); }   // blood run from under the visor
    f.flat(hF(ell([0.3, -0.262], 0.028, 0.02, 0, 8)), '#f2c46e');   // the one eye
  }
  if (IW) {
    // IRONWARDEN: a tall northern conical helm, four riveted plates rising to a finial (Baltic; Ironwarden's look,
    // no nasal); the mail aventail is laced to its brow band behind and the face flap drawn up over mouth and nose and
    // hooked at the temple, leaving a dark gap for the eyes; a grey beard spills from under the flap, frozen into clumps
    f.flat(hF([[0.04, -0.09], [0.54, -0.09], [0.55, 0.03], [0.04, 0.03]]), '#0d0c0b');   // the eye gap, a narrow dark line under the brim
    // the beard under the flap
    const mv = u => u > 0.12 ? 0.56 - (u - 0.12) / 0.28 * 0.06 : 0.56 - (0.12 - u) / 0.26 * 0.1, bq = u => hF([[u, mv(u) - 0.03]])[0];
    // the beard: one shaggy mass, its hem a run of many small uneven tufts rather than a few big points, combed by
    // the wind slightly back; fine strands of grey and white over it, dark at the roots
    const clumps = [[-0.06, 18, -3], [0.06, 32, -5], [0.17, 46, -6], [0.25, 36, -3], [0.31, 42, -1], [0.43, 16, 2]];
    const bl = u => { let a = clumps[0]; for (const c of clumps) if (c[0] <= u) a = c; const b = clumps.find(c => c[0] > u) || a, t = b === a ? 0 : (u - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const hem = []; for (let u = 0.45; u >= -0.07; u -= 0.018) { const [l, dx] = bl(u), j = (hem.length % 2 ? 0.72 : 1) * (0.85 + f.r() * 0.3); hem.push(add(bq(u), [dx, l * j])); }
    f.part([bq(0.46), bq(0.3), bq(0.1), bq(-0.08), ...hem.reverse()], { fill: '#8e8a82', shade: 0.35, inkW: 0.8, inkHeavy: 1, cast: false, hatch: false, k: 0.5, shadow: '#5e5a52' });
    f.flat([bq(0.46), bq(0.3), bq(0.1), bq(-0.08), add(bq(-0.08), [0, 9]), add(bq(0.1), [0, 10]), add(bq(0.3), [0, 10]), add(bq(0.46), [0, 8])], '#3a3630', { op: 0.5 });   // dark at the roots under the flap
    clumps.forEach(([u, l, dx], k) => { const q = bq(u), w = 12; for (let i = 0; i < 7; i++) { const o = (i / 6 - 0.5) * w, wv = (k % 2 ? 1 : -1) * 2.5; f.line([add(q, [o, 3]), add(q, [o * 0.55 + dx * 0.45 + wv, l * 0.5]), add(q, [o * 0.15 + dx * 0.8 - wv * 0.5, l * 0.85]), add(q, [dx, l])], 0.9, ['#5e5a52', '#b4b0a6', '#d8d8d2', '#8e8a82'][i % 4], { op: 0.75 }); } });   // strands gathered into tapered, slightly wavy locks
    for (const k of [2, 4]) { const [u, l, dx] = clumps[k], q = bq(u); f.line([add(q, [dx * 0.8, l * 0.72]), add(q, [dx, l + 3])], 2.6, '#dfe8ee', { op: 0.85, straight: true }); f.line([add(q, [dx * 0.8 + 0.8, l * 0.72]), add(q, [dx + 0.8, l + 2])], 0.9, '#ffffff', { op: 0.9, straight: true }); }   // two tips frozen stiff
    for (const k of [2, 4]) { const [u, l, dx] = clumps[k], q = add(bq(u), [dx, l - 5]); for (const a of [0, 1.05, 2.1]) f.line([add(q, rot([3.4, 0], a)), add(q, rot([-3.4, 0], a))], 1, '#eef6fa', { op: 0.9, straight: true }); }   // frost crystals on two tips
    { const c = clumps[2]; icicle(f, add(bq(c[0]), [c[2], c[1] - 2]), 8, 3); }
    const mf = [[-0.5, -0.1], [-0.02, -0.1], [0.04, -0.02], [0.28, 0.02], [0.52, -0.02], [0.54, 0.16], [0.5, 0.36], [0.4, 0.5], [0.12, 0.56], [-0.14, 0.46], [-0.3, 0.34], [-0.5, 0.3], [-0.52, 0.1]];
    f.part(hF(mf), { fill: '#6e7276', tex: T('mail'), texOp: 0.9, shade: 0.22, hatch: false });
    f.line(hF([[0.04, -0.01], [0.28, 0.03], [0.52, -0.01]]), 1.4, '#b0b4b8', { op: 0.75 }); f.part(hF(ell([0.51, -0.02], 0.025, 0.025, 0, 8)), { fill: '#8a8a86', shade: 0.4, inkW: 1, cast: false });   // the flap's top edge, sagging between its hooks
    f.part(hF(ell([0.04, -0.03], 0.025, 0.025, 0, 8)), { fill: '#8a8a86', shade: 0.4, inkW: 1, cast: false });   // its hook
    // the helm
    const hm = [[-0.5, -0.08], [-0.48, -0.34], [-0.36, -0.62], [-0.18, -0.94], [0.0, -1.18, 1], [0.16, -0.94], [0.36, -0.62], [0.5, -0.34], [0.54, -0.08]];
    f.part(hF(hm), { fill: steel, shade: 0.45, k: 0.85, hatch: false });
    f.flat(hF([[-0.5, -0.1], [-0.48, -0.34], [-0.36, -0.62], [-0.18, -0.94], [-0.1, -0.9], [-0.28, -0.6], [-0.34, -0.3], [-0.32, -0.1]]), steelD, { op: 0.3 });   // its back edge turning away
    f.flat(hF([[-0.2, -0.1], [-0.16, -0.5], [-0.04, -0.92], [0.04, -0.94], [0.0, -0.5], [0.0, -0.1]]), '#b4bac2', { op: 0.4 });   // the cone's lit face
    f.flat(hF([[0.3, -0.1], [0.3, -0.5], [0.12, -0.92], [0.2, -0.86], [0.42, -0.5], [0.54, -0.1]]), steelD, { op: 0.45 });   // rounding into shadow toward the front
    for (const x of [-0.16, 0.22]) f.line(hF([[x, -0.2], [x * 0.5 + 0.0, -0.7], [0.0, -1.12]]), 2.2, steelD, { op: 0.9 });   // the seams of its four plates
    for (const x of [-0.16, 0.22]) for (let i = 0; i < 4; i++) f.rivet(hF([[x - x * 0.25 * i, -0.3 - i * 0.2]])[0], 1.8, '#9a9a9a');
    f.line(hF([[0.06, -1.02], [0.26, -0.7], [0.4, -0.44]]), 1.6, '#c8ccd0', { op: 0.85 });
    f.part(hF(ell([0.0, -1.18], 0.045, 0.04, 0, 8)), { fill: steelD, shade: 0.4, inkW: 1.1 });   // the finial
    f.part(hF([[-0.52, -0.22], [0.54, -0.22], [0.56, -0.08], [-0.52, -0.06]]), { fill: steelD, shade: 0.4, inkW: 1.2, sharp: true, hatch: false });   // the brow band
    for (let i = 0; i < 7; i++) f.rivet(hF([[-0.44 + i * 0.16, -0.15]])[0], 2.1);
    for (let i = 0; i < 4; i++) { const q = hF([[-0.44 + i * 0.13, -0.05]])[0]; f.line(ell(q, 2.4, 2, 0, 8).concat([ell(q, 2.4, 2, 0, 8)[0]]), 1.4, '#8a8a86'); }   // the vervelles the aventail is laced to
    f.line(hF([[-0.5, -0.05], [-0.02, -0.05]]), 1.4, '#4a3a2a', { op: 0.9 });   // the lace through them
    // rime on the windward face of the cone, in clumps
    rime(f, hF([[0.14, -0.9], [0.3, -0.68]]), 8);
    rime(f, hF([[0.42, -0.46], [0.5, -0.3]]), 7);
    rime(f, hF([[0.54, 0.14], [0.52, 0.3]]), 7);
    frostDust(f, hF([[0.24, 0.3]])[0], 16, 14, 20);
    f.flat(hF(ell([0.3, -0.035], 0.026, 0.018, 0, 8)), '#f2c46e');   // the one eye
  }
  if (TG) {
    const hS = pts => hF(pts.map(p => p[2] ? [0.02 + (p[0] - 0.02) * 0.86, p[1], 1] : [0.02 + (p[0] - 0.02) * 0.86, p[1]]));   // the hood sized to the helm under it
    // THORNGUARD: a sackcloth penitent's hood pulled down over the flat-topped great helm: the helm's top corners tent
    // the cloth and pull folds down from them; a cord gathers it at the neck and the slack below falls over his
    // shoulders in a ragged hem. A slit is hacked through it at the helm's sights; a crown of iron thorns is bound
    // round it at the brow, its near arc dipping across the brow and the far arc hidden behind
    const hd = [[-0.66, 0.94], [-0.52, 0.74], [-0.42, 0.6, 1], [-0.55, 0.4], [-0.61, 0.1], [-0.6, -0.2], [-0.5, -0.31], [-0.57, -0.4], [-0.57, -0.52], [-0.52, -0.6], [-0.45, -0.63], [-0.2, -0.615], [0.12, -0.62], [0.4, -0.64], [0.49, -0.61], [0.55, -0.52], [0.6, -0.42], [0.53, -0.32], [0.58, -0.22], [0.55, -0.12], [0.6, 0.06], [0.58, 0.3], [0.42, 0.6, 1], [0.54, 0.74], [0.72, 0.9], [0.56, 0.98], [0.46, 0.9], [0.32, 1.02], [0.18, 0.94], [0.02, 1.04], [-0.14, 0.94], [-0.3, 1.04], [-0.46, 0.96]];
    f.part(hS(hd), { fill: sack, tex: T('weave'), texOp: 0.85, shade: 0.28, k: 0.8, hatch: false });
    f.flat(hS([[-0.45, -0.63], [-0.2, -0.615], [0.12, -0.62], [0.4, -0.64], [0.34, -0.6], [0.0, -0.59], [-0.36, -0.595]]), '#b8a68c', { op: 0.55 });   // a thin lit sliver: the cloth stretched flat over the helm's top plate
    f.flat(hS([[-0.54, 0.0], [-0.52, -0.46], [-0.44, -0.4], [-0.42, 0.3], [-0.42, 0.6], [-0.5, 0.42]]), sackD, { op: 0.45 });   // the back turning away
    // drag folds hanging from each tented corner, down the sides toward the gathered neck
    for (const [a, m, b, w] of [[[0.42, -0.61], [0.3, -0.2], [0.16, 0.52], 2.2], [[-0.44, -0.61], [-0.3, -0.2], [-0.16, 0.52], 2.2], [[0.47, -0.56], [0.4, -0.1], [0.32, 0.5], 1.6], [[-0.5, -0.56], [-0.42, -0.1], [-0.32, 0.5], 1.6]]) { f.line(hS([a, m, b]), w, '#3e3226', { op: 0.7 }); f.line(hS([a, m, b]).map(q => add(q, [-1.8, 0.4])), 1, '#b8a68c', { op: 0.55 }); }
    f.flat(hS([[-0.42, 0.6], [0.42, 0.6], [0.54, 0.74], [0.72, 0.9], [0.0, 0.8], [-0.66, 0.94], [-0.52, 0.74]]), sackD, { op: 0.4 });   // the slack below the cord, in the cord's shadow
    // tension folds from the tented corners, and from the sag between them, running down to the gathered neck
    for (const [a, m, b] of [[[0.48, -0.56], [0.46, 0.0], [0.36, 0.56]], [[-0.46, -0.56], [-0.44, 0.0], [-0.34, 0.56]], [[0.06, 0.36], [0.08, 0.46], [0.06, 0.58]]]) { f.line(hS([a, m, b]), 1.6, sackD, { op: 0.8 }); f.line(hS([a, m, b]).map(p => add(p, [-1.6, -0.6])), 1, '#b4a288', { op: 0.6 }); }
    for (let i = 0; i < 9; i++) { const u = -0.36 + i * 0.09; f.line(hS([[u, 0.5], [u + 0.01, 0.6]]), 1.2, sackD, { op: 0.8 }); f.line(hS([[u + 0.02, 0.62], [u * 1.2, 0.76]]), 1.2, sackD, { op: 0.7 }); }   // gathers above and below the cord
    f.stitches(hS([[-0.52, -0.3], [-0.54, 0.1], [-0.5, 0.4]]), '#3a2e22', 1);   // a seam down the back
    for (const u of [-0.42, -0.26, -0.1, 0.06, 0.22, 0.38]) { const a = (u - 0.0) * 0.5; f.line(hS([[u + a * 0.2, -0.36], [u + a * 0.5, -0.47]]), 1.3, '#3e3226', { op: 0.7 }); f.line(hS([[u, -0.28], [u + a * 0.4, -0.18]]), 1.3, '#3e3226', { op: 0.6 }); }   // creases radiating from where the crown bites in
    for (const [u, v0, v1] of [[0.36, -0.2, 0.5], [0.46, -0.06, 0.52], [0.28, 0.0, 0.46]]) { f.line(hS([[u, v0], [u + 0.02, (v0 + v1) / 2], [u - 0.01, v1]]), 1.5, '#3e3226', { op: 0.6 }); f.line(hS([[u - 0.025, v0 + 0.02], [u - 0.005, (v0 + v1) / 2], [u - 0.035, v1]]), 1, '#b8a68c', { op: 0.5 }); }   // gravity folds down the face
    for (const [c, rx, ry] of [[[0.3, 0.3], 0.1, 0.07], [[-0.2, -0.3], 0.08, 0.1], [[0.1, 0.4], 0.06, 0.05]]) f.flat(hS(ell(c, rx, ry, 0.3, 10)), '#3a2e20', { op: 0.25 });   // stains
    for (const [u, v] of [[-0.6, -0.1], [-0.6, 0.2], [0.59, 0.0], [0.58, 0.2], [-0.56, -0.48], [0.52, -0.56], [0.2, -0.62]]) { const q = hS([[u, v]])[0], o = u < -0.1 ? -1 : u > 0.3 ? 1 : 0; for (let k = 0; k < 2; k++) f.line([q, add(q, [o * (2 + f.r() * 3), (o ? (f.r() - 0.5) * 3 : -2 - f.r() * 2)])], 0.9, '#4a3c2c', { op: 0.85 }); }   // weave threads and snags breaking the outline
    // the cord at the neck, knotted at the front, its ends hanging
    const cd = hS([[-0.43, 0.58], [-0.2, 0.63], [0.1, 0.64], [0.43, 0.6]]); rope(f, cd, 3.4, '#6a5a40');
    const kn = hS([[0.36, 0.62]])[0]; f.part(ell(kn, 4.4, 4, 0, 8), { fill: '#6a5a40', shade: 0.4, inkW: 1, cast: false }); ropeEnd(f, add(kn, [1, 3]), 26, 2.6, '#6a5a40', 2); ropeEnd(f, add(kn, [4, 3]), 18, 2.6, '#5a4a32', 4);
    // frayed threads along the hem
    for (const q of hS([[0.56, 0.98], [0.32, 1.02], [0.02, 1.04], [-0.3, 1.04], [0.46, 0.9], [-0.14, 0.94]])) for (let k = 0; k < 3; k++) f.line([q, add(q, [(k - 1) * 2 + (f.r() - 0.5) * 2, 4 + f.r() * 4])], 0.9, '#4a3c2c', { op: 0.85 });
    // the sight slit hacked through the cloth: ragged edges, threads standing across it
    const sl = [[0.08, -0.165], [0.16, -0.176], [0.24, -0.163], [0.32, -0.177], [0.42, -0.165], [0.48, -0.17], [0.51, -0.156], [0.51, -0.125], [0.46, -0.118], [0.38, -0.112], [0.28, -0.12], [0.18, -0.11], [0.09, -0.124]];
    f.flat(hS(sl), '#0d0a09');
    hS(sl).forEach((q, i) => { const up = i < 7; for (let k = 0; k < 2; k++) f.line([q, add(q, [(f.r() - 0.5) * 7, (up ? -1 : 1) * (1 + f.r() * 2)])], 1, k ? '#8a7a62' : '#4a3c2c', { op: 0.85 }); });   // frayed threads along the cut's edges
    f.flat(hS([[0.1, -0.44], [0.32, -0.42], [0.26, -0.3], [0.12, -0.32]]), '#9a9488', { op: 0.45 });   // ash rubbed on the brow
    f.flat(hS(ell([0.26, -0.143], 0.026, 0.017, 0, 8)), '#f2c46e');   // the one eye
    // the crown of thorns: a twisted iron band round the hood at the brow, seen as a ring: only its near arc shows,
    // dipping across the brow; the thorns stand out of it at every angle, some bent, a few snapped
    const cc = [0.02, -0.36], ring = []; for (let i = 0; i <= 16; i++) { const th = Math.PI * (0.08 + 0.84 * i / 16); ring.push([cc[0] + 0.55 * Math.cos(th) + (f.r() - 0.5) * 0.02, cc[1] + 0.14 * Math.sin(th) + (f.r() - 0.5) * 0.015]); }
    const cr = hS(ring); f.line(cr, 7, INK); f.line(cr, 4.6, '#4e5155'); for (const q of along(cr, 6)) f.line([add(q.p, mul(q.n, -2.4)), add(add(q.p, mul(q.n, 2.4)), mul(q.d, 3))], 1, '#22252a', { straight: true });
    f.line(cr.slice(2, 9).map(p => add(p, [0, -1.4])), 1, '#9a9ea2', { op: 0.7 });
    for (const [i, a, l] of [[1, [1, -0.6], 13], [3, [0.5, -1], 9], [4, [1, 0.3], 14], [6, [0.1, -1], 16], [7, [-0.4, 0.9], 8], [9, [-0.2, -1], 12], [10, [0.6, 0.8], 10], [12, [-0.7, -1], 15], [13, [-1, 0.2], 7], [15, [-1, -0.5], 12]]) barb(f, cr[i], a, l * 0.8, 5.5, barbC);
  }
  // ------------------------------------------------ the door
  f.bone('door');
  if (IW) {
    // iron-bound pine from a northern chapel: round-headed, pale weathered planks, three full-width iron bands and an
    // iron arch band, a carved ring-cross in the head; rimed on its windward face, icicles under every band
    const TL = [404, 280], TR = [524, 264], BR = [530, 786], BL = [412, 789];
    const arch = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + Math.PI * i / 12; arch.push([464 + Math.cos(a) * 60 + (i / 12) * 0, 272 + Math.sin(a) * 52 - (i / 12) * 8 + (i ? 0 : 0)]); }
    const outline = [...arch.map((p, i) => (i === 0 || i === 12) ? [...p, 1] : p), [...BR, 1], [...BL, 1]];
    const edge = [[390, 288], ...arch.slice(0, 4).map(p => add(p, [-14, 6])).reverse().reverse(), TL, BL, [398, 790]];
    { const ao = arch.slice(0, 8).map((p, i) => add(p, [-13 * (1 - i / 8), 4 * (1 - i / 8)])); f.part([[...BL, 1], [...arch[0], 1], ...arch.slice(1, 8), ...ao.reverse(), [398, 790, 1]], { fill: '#5a4a34', shade: 0.3, inkW: 1.4, k: 0.8 }); }   // the door's thickness on the hinge side, round the arch
    f.part(outline, { fill: oak, tex: T('wood'), texOp: 0.6, shade: 0.35, k: 1 });
    for (let i = 1; i < 5; i++) { const t = i / 5, x0 = 404 + t * 120; f.line([[x0, 272 - Math.sqrt(Math.max(0, 1 - ((x0 - 464) / 60) ** 2)) * 52 - t * 8 + 2], [412 + t * 118, 789]], 2, INK, { straight: true, op: 0.85 }); }
    f.line(arch, 2, '#c8b890', { op: 0.6 });
    // weathered silver grain
    for (let i = 0; i < 8; i++) { const x = 414 + i * 14; f.line([[x, 330 + (i % 3) * 30], [x + 2, 420 + (i % 2) * 40]], 0.9, '#c9bfa8', { op: 0.45 }); }
    // iron arch band and ring-cross carved in the head
    { const o1 = arch.map(p => lerp(p, [464, 300], 0.06)), i1 = arch.map(p => lerp(p, [464, 300], 0.2)); f.part([...o1, ...i1.reverse()], { fill: '#2f3033', shade: 0.4, inkW: 1.3, cast: true }); f.line(arch.map(p => lerp(p, [464, 300], 0.09)), 1.1, '#7a7c80', { op: 0.6 }); }
    for (let i = 1; i < 12; i += 2) f.rivet(lerp(arch[i], [464, 300], 0.13), 2.2, '#888');
    f.line(ell([466, 268], 17, 17, 0, 18).concat([ell([466, 268], 17, 17, 0, 18)[0]]), 2.4, '#3a2c1c');
    f.line([[466, 246], [466, 290]], 2.4, '#3a2c1c', { straight: true }); f.line([[444, 270], [488, 266]], 2.4, '#3a2c1c', { straight: true });
    f.line(ell([466, 268], 17, 17, 0, 18).slice(9, 15), 1, '#d8ccb0', { op: 0.6 });
    // iron bands right across
    for (const y of [350, 520, 690]) {
      f.part([[402, y - 8], [526, y - 22], [527, y - 6], [403, y + 8]], { fill: '#2f3033', shade: 0.4, inkW: 1.4, sharp: true, cast: true });
      for (let k = 0; k < 6; k++) f.rivet([410 + k * 22, y - k * 2.7], 2.4, '#7a7a7a');
      f.flat([[420, y + 9], [500, y - 2], [500, y + 2], [420, y + 13]], '#5a2a12', { op: 0.4 });
      rime(f, [[406, y - 9], [470, y - 17], [524, y - 23]], 6, [0.3, -1]);
      icicles(f, [[408, y + 8], [526, y - 6]], 6, 8, 22);
    }
    // windward face rimed: crust along the right edge and the head
    rime(f, [lerp(arch[7], [464, 300], 0.04), lerp(arch[9], [464, 300], 0.04), lerp(arch[11], [464, 300], 0.04)], 12);
    for (const [y0, y1, w] of [[296, 336, 11], [404, 446, 12], [556, 584, 9], [698, 734, 10]]) rime(f, [[522 + (y0 - 260) / 520 * 5, y0], [522 + (y1 - 260) / 520 * 5, y1]], w);   // windward edge: clumps where the wind piled it, bare wood between
    frostDust(f, [504, 470], 18, 170, 50);
    frostDust(f, [470, 300], 40, 30, 30);
    // tally kept from the old door: re-cut into this one
    for (let i = 0; i < 7; i++) f.line([[436 + i * 6, 398 + i * -0.7], [433 + i * 6, 430]], 1.3, '#4a3a24', { straight: true, op: 0.85 });
    f.line([[431, 423], [478, 402]], 1.3, '#4a3a24', { straight: true, op: 0.85 });
    // keyhole plate, ring handle, rubric strip
    f.part([[410, 560], [432, 558], [434, 610], [412, 612]], { fill: '#2f2f31', shade: 0.4, inkW: 1.2, sharp: true });
    f.flat([[420, 576], [424, 576], [425, 590], [419, 590]], '#000');
    f.part(ell([496, 452], 9, 9), { fill: '#3a3a3a', shade: 0.4 });
    f.line(ell([497, 478], 15, 22, 0.1, 18).concat([ell([497, 478], 15, 22, 0.1, 18)[0]]), 4, '#2b2b2b', { k: 1 });
    f.line(ell([497, 478], 15, 22, 0.1, 18).slice(10, 16), 1.5, '#9a9a9a', { op: 0.8 });
    f.part([[505, 494], [516, 496], [522, 560], [514, 600], [506, 598], [510, 556]], { fill: red, shade: 0.45, inkW: 1.2 });
    f.part([[500, 488], [514, 490], [512, 504], [500, 502]], { fill: mix(red, '#000', 0.2), shade: 0.4, inkW: 1 });
    rime(f, [[507, 520], [516, 560], [514, 596]], 3);
    icicle(f, [510, 600], 12, 4);
    f.flat([[455, 640], [467, 638], [470, 650], [463, 667], [459, 668], [456, 654]], '#4a0c08', { op: 0.7 }); f.spatter([462, 630], 14, 8, '#4a0c08');   // old blood, run down and stopped above the snow on the band
  } else {
    // the church door (base), cracked and roped for the Last Bastion, barbed for the Thornguard
    const TL = [404, 262], TR = [524, 246], BR = [530, 786], BL = [412, 789];
    f.part([[390, 270], TL, BL, [398, 790]], { fill: '#3a2818', shade: 0.3, inkW: 1.4, sharp: true });
    if (LB) {
      // the top right corner smashed away: a jagged bite with split, pale ends of plank
      const face = [TL, [452, 256], [470, 252], [478, 270], [486, 262], [494, 284], [506, 280], [512, 300], [527, 298], BR, BL];
      f.part(face.map(p => [...p, 1]), { fill: oak, tex: T('wood'), texOp: 0.7, shade: 0.35 });
      for (const sp of [[[470, 252], [474, 264], [478, 270]], [[486, 262], [490, 276], [494, 284]], [[506, 280], [509, 292], [512, 300]]]) f.line(sp, 2.2, '#b8986a', { op: 0.9 });
    } else f.part([TL, TR, BR, BL].map(p => [...p, 1]), { fill: oak, tex: T('wood'), texOp: 0.7, shade: 0.35 });
    for (let i = 1; i < 4; i++) { const t = i / 4; f.line([lerp(TL, TR, t), lerp(BL, BR, t)], 2.2, INK, { straight: true, op: 0.9 }); }
    if (!LB) f.line([TL, TR], 2, '#a98a62', { straight: true, op: 0.7 }); else f.line([TL, [452, 256]], 2, '#a98a62', { straight: true, op: 0.7 });
    f.flat([[470, 300], [500, 290], [495, 296], [468, 306]], '#1c120a');
    f.flat([[430, 610], [452, 640], [447, 642], [426, 614]], '#1c120a');
    if (LB) {
      // the door split down its middle seam, the crack opening wider at the top
      const cr = [[478, 270], [474, 330], [480, 380], [470, 450], [476, 520], [468, 600], [472, 660]];
      f.flat([...cr, ...cr.slice(0, -1).reverse().map((p, i) => add(p, [-5 + i * 0.6, 0]))], '#0a0705');
      f.line(cr.map(p => add(p, [1.6, 0])), 1.2, '#b8986a', { op: 0.75 });
    }
    for (const y of [318, 498, 678]) {
      const a = [402, y + 3], b = [508, y - 12];
      if (LB && y === 498) {
        // middle hinge snapped: a stub, its spear end gone, the torn rivet holes left in the wood
        f.part([[396, y - 9], [446, y - 12], [452, y - 2], [444, y + 8], [396, y + 13]], { fill: '#2f2f31', shade: 0.4, inkW: 1.4, sharp: true });
        f.part(ell([392, y + 2], 9, 13, 0), { fill: '#2f2f31', shade: 0.4, inkW: 1.2 });
        f.rivet(lerp(a, b, 0.12), 2.6, '#777'); f.rivet(lerp(a, b, 0.36), 2.6, '#777');
        for (const k of [0.6, 0.84]) f.flat(ell(lerp(a, b, k), 2.4, 2.4, 0, 6), '#0a0705');
        f.flat([[452, y - 6], [508, y - 18], [508, y - 6], [452, y + 6]], '#2a1a0e', { op: 0.45 }); // ghost of the strap
        continue;
      }
      f.part([[396, y - 9], [b[0] - 8, b[1] - 8], [b[0] + 14, b[1]], [b[0] - 8, b[1] + 8], [396, y + 13]], { fill: '#2f2f31', shade: 0.4, inkW: 1.4, sharp: true });
      f.part(ell([392, y + 2], 9, 13, 0), { fill: '#2f2f31', shade: 0.4, inkW: 1.2 });
      for (let k = 0; k < 4; k++) f.rivet(lerp(a, b, 0.12 + k * 0.24), 2.6, '#777');
      f.flat([[420, y + 10], [470, y + 4], [470, y + 7], [420, y + 13]], '#5a2a12', { op: 0.5 });
    }
    for (let i = 0; i < 7; i++) f.line([[436 + i * 6, 380 + i * -0.7], [433 + i * 6, 412]], 1.3, '#c8ab80', { straight: true, op: 0.85 });
    f.line([[431, 405], [478, 384]], 1.3, '#c8ab80', { straight: true, op: 0.85 });
    f.part([[410, 540], [432, 538], [434, 590], [412, 592]], { fill: '#2f2f31', shade: 0.4, inkW: 1.2, sharp: true });
    f.flat([[420, 556], [424, 556], [425, 570], [419, 570]], '#000');
    f.part(ell([496, 452], 9, 9), { fill: '#3a3a3a', shade: 0.4 });
    f.line(ell([497, 478], 15, 22, 0.1, 18).concat([ell([497, 478], 15, 22, 0.1, 18)[0]]), 4, '#2b2b2b', { k: 1 });
    f.line(ell([497, 478], 15, 22, 0.1, 18).slice(10, 16), 1.5, '#9a9a9a', { op: 0.8 });
    f.part([[505, 494], [516, 496], [522, 560], [514, 600], [506, 598], [510, 556]], { fill: red, shade: 0.45, inkW: 1.2 });
    f.part([[500, 488], [514, 490], [512, 504], [500, 502]], { fill: mix(red, '#000', 0.2), shade: 0.4, inkW: 1 });
    f.line([[470, 345], [448, 330]], 3.2, '#3a2a1a', { straight: true });
    f.line([[448, 330], [443, 326], [446, 322]], 2, '#3a2a1a', { straight: true });
    f.flat([[466, 342], [474, 346], [471, 350]], '#000');
    f.flat([[452, 620], [470, 618], [474, 640], [466, 700], [458, 702], [454, 650]], '#4a0c08', { op: 0.75 });
    f.spatter([480, 560], 40, 26);
    if (LB) {
      // more broken shafts in the planks, and the whole door lashed back together with rope: three turns round it,
      // each passing round the hinge edge, knotted on the face with the ends left hanging
      for (const [p0, p1] of [[[446, 440], [420, 420]], [[500, 640], [478, 616]], [[430, 720], [404, 712]]]) { f.line([p0, p1], 3, '#3a2a1a', { straight: true }); f.flat(ell(p0, 3, 2, 0.5, 6), '#000'); }
      f.spatter([440, 470], 30, 18);
      for (const y of [400, 590, 740]) {
        const y2 = y - 15;
        rope(f, [[393, y + 9], [397, y + 1], [404, y + 1], [466, y2 + 7], [527, y2 - 1]], 5, '#9a8458');
        rope(f, [[394, y + 16], [398, y + 9], [404, y + 9], [466, y2 + 15], [527, y2 + 7]], 5, '#8a7448');
        f.part(ell([480, y2 + 9], 7, 8, 0.3, 10), { fill: '#8a7448', shade: 0.45, inkW: 1.1, cast: false, tex: T('hatch'), texOp: 0.4 });
        if (y !== 740) { ropeEnd(f, [480, y2 + 14], 26, 3.6, '#9a8458', 2); ropeEnd(f, [484, y2 + 14], 18, 3.6, '#8a7448', 5); }
        // the turn round the far edge: a short loop over the plank end, in silhouette
        rope(f, [[523, y2 - 2], [529, y2 - 1], [531, y2 + 3], [530, y2 + 8], [526, y2 + 10]], 4.4, '#9a8458');   // bent over the edge's thickness and gone behind
      }
    }
    if (TG) {
      // iron barbs welded on along the outer edge, sticking out in silhouette: no two alike, some bent, some snapped off
      for (const [y, l, a, kind] of [[270, 16, -0.3, 0], [318, 11, -0.05, 0], [350, 20, -0.42, 0], [408, 7, 0.1, 1], [446, 17, -0.18, 0], [516, 14, 0.28, 0], [552, 19, -0.12, 0], [606, 15, 0.9, 2], [652, 16, 0.08, 0], [712, 12, -0.3, 0], [756, 7, 0.0, 1]]) {
        const p = [526 + (y - 246) / 540 * 6, y];
        if (kind === 1) { barb(f, p, [1, a], l, 9, barbC); f.line([add(p, [l * 1.2, -3]), add(p, [l * 1.25, 3])], 1.4, '#a8a6a0', { op: 0.8, straight: true }); }   // snapped
        else if (kind === 2) barb(f, p, [0.5, a], l, 9, barbC);   // bent down by a blow
        else barb(f, p, [1, a], l, 8 + (y % 3), barbC);
      }
      for (let i = 0; i < 6; i++) { const x = 410 + i * 22; barb(f, [x, 262 - (x - 404) * 0.13], [0.1, -1], 15, 8, barbC); }
      for (const y of [318, 498, 678]) for (const k of [0.34, 0.6, 0.86]) { const q = lerp([402, y + 3], [508, y - 12], k); f.flat(ell(add(q, [5, 7]), 11, 4, 0.2, 10), '#14100c', { op: 0.35 }); barb(f, q, [1, -0.3], 10.5, 11, barbC); }
      for (const q of [[440, 405], [482, 585], [452, 745]]) { f.flat(ell(add(q, [5, 7]), 11, 4, 0.2, 10), '#14100c', { op: 0.35 }); barb(f, q, [1, -0.3], 10.5, 11, barbC); }   // standing out of the face toward us, foreshortened, each on its weld
    }
  }

  // ------------------------------------------------ near arm
  f.bone('upperarm_n');
  const TGA = { p: [[0.1, 0.2, 0.1], [0.4, 0.08, 0.15], [0.24, -0.04, 0.025], [0.52, -0.04, 0.025], [0.8, -0.04, 0.025]], q: [[0.14, 0.12, 0.1], [0.48, 0.17, 0.14], [0.24, -0.05, 0.025], [0.52, -0.05, 0.025], [0.8, -0.05, 0.025]] };
  if (LB || TG) f.part(limb(TG ? SN : lp(SN, EN, 0.03), EN, ARM.a, ARM.b, { p: ARM.p, q: ARM.q, capK: TG ? 1.0 : 0.4, steps: 28 }), { fill: TG ? '#5a5248' : gamb, tex: T(TG ? 'weave' : 'quilt'), texOp: TG ? 0.35 : undefined, shade: TG ? 0.5 : undefined, hatch: false });
  else f.part(limb(SN, EN, 46, 38, { p: [[0.45, 0.15, 0.2]] }), { fill: gamb, tex: T('quilt') });
  if (!TG && !LB) f.part(plate(SN, EN, 0.25, 0.85, 46, 40, { bow: 3 }), { fill: steel });
  if (TG) {   // the hair shirt's coarse goat hair lying down the arm, and the cilice: barbed iron bands wrapping it
    const d = E.norm(sub(EN, SN));
    for (let i = 0; i < 90; i++) { const t = 0.05 + f.r() * 0.88, u = f.r() * 2 - 1, sd = u < 0 ? -1 : 1, q = armAt(t, sd, Math.abs(u) * 0.95), nn = [d[1], -d[0]], dir = E.norm(add(mul(nn, -sd * Math.sqrt(1 - u * u)), mul(d, 0.9 * Math.abs(u) + 0.25))); f.line([q, add(q, mul(dir, 3 + f.r() * 3))], 0.9, f.r() < 0.45 ? '#a49c90' : '#14110e', { op: 0.75, straight: true }); }   // short bristles, combed round the arm's curve
    f.line([armAt(0.04, 1, 0.75), armAt(0.14, 1, 0.85), armAt(0.22, 1, 0.6)], 1.8, '#6a6660', { op: 0.5 }); f.line([armAt(0.3, -1, 0.5), armAt(0.38, -1, 0.8), armAt(0.48, -1, 0.6)], 1.6, '#6a6660', { op: 0.45 }); f.line([armAt(0.58, -1, 0.5), armAt(0.66, -1, 0.8), armAt(0.76, -1, 0.6)], 1.6, '#6a6660', { op: 0.45 });   // the cloth lifting into the light between the bands
    for (const [t0, t1] of [[0.16, 0.32], [0.44, 0.6], [0.72, 0.86]]) { f.line([armAt(t0, 1, 0.8), armAt((t0 + t1) / 2, -1, 0.3), armAt(t1, -1, 0.9)], 1.4, '#14110e', { op: 0.6 }); f.line([armAt(t0 + 0.02, 1, 0.7), armAt((t0 + t1) / 2 + 0.02, -1, 0.2)], 1, '#7a7470', { op: 0.5 }); }   // the cloth dragging in diagonal folds between the bands
    f.line([armAt(0.05, 1, 0.92), armAt(0.2, 1, 0.82), armAt(0.36, 1, 0.9), armAt(0.48, 1, 0.82), armAt(0.64, 1, 0.9), armAt(0.76, 1, 0.82)], 2, '#7a7470', { op: 0.45 });   // light along the back of the arm
    for (const o of [-6, 2, 9]) f.line([armAt(0.86, -1, 0.9), add(armAt(0.9, 1, 0.3), [0, o * 0.4]), armAt(0.94, 1, 0.7)].map(q => add(q, [0, o])), 1.2, '#0e0c0a', { op: 0.6 });   // folds crushed at the elbow
    for (let i = 0; i < 40; i++) { const t = 0.06 + f.r() * 0.86, sd = f.r() < 0.5 ? 1 : -1, q = armAt(t, sd, 1.02), o = mul([-(EN[1] - SN[1]), EN[0] - SN[0]], sd / E.len(sub(EN, SN))); f.line([q, add(add(q, mul(o, 3 + f.r() * 4)), [(f.r() - 0.5) * 4, 2])], 0.9, '#2a2018', { op: 0.9 }); }   // hairs standing out of the silhouette
    for (let i = 0; i < 50; i++) { const t = 0.04 + f.r() * 0.9, sd = f.r() < 0.5 ? 1 : -1, q = armAt(t, sd, 0.98), o = mul([-(EN[1] - SN[1]), EN[0] - SN[0]], sd / E.len(sub(EN, SN))); f.line([q, add(add(q, mul(o, 2 + f.r() * 5)), [(f.r() - 0.5) * 3, 1 + f.r() * 3])], 0.9, f.r() < 0.5 ? '#14110e' : '#a49c90', { op: 0.9 }); }   // bristles breaking both edges
    { // where the gambeson's sleeve was torn away: seen from the side the armhole is a near-upright oval round the
      // deltoid; a ragged strip of the quilting is left all round it, its torn edge facing in onto the hair shirt
      const ov = [[230, 292], [231, 272], [238, 254], [250, 241], [266, 236], [281, 243], [290, 258], [294, 278], [294, 302]], cc = [262, 282], inn = [];
      ov.forEach((q, i) => { const v = E.norm(sub(cc, q)); inn.push(add(q, mul(v, 7 + (i % 2 ? 3.5 : 0) + f.r() * 2))); });
      f.part([...ov, ...inn.reverse()], { fill: gamb, tex: T('quilt'), texOp: 0.6, shade: 0.4, inkW: 1, cast: false, hatch: false, k: 0.5 });
      for (const q of inn) f.line([q, add(q, mul(E.norm(sub(cc, q)), 3 + f.r() * 3))], 0.9, f.r() < 0.5 ? '#3a2a1a' : '#a08a64', { op: 0.85 });   // the torn quilting's threads
    }
    { // the hood's slack falling over the near shoulder, lying on the deltoid, its hem ragged
      const sp = [[244, 252], [262, 244], [284, 250], [304, 260], [326, 268], [324, 286], [314, 281], [303, 292], [292, 284], [279, 296], [266, 286], [253, 294], [241, 285], [232, 290], [230, 272]];
      f.part(sp, { fill: sack, tex: T('weave'), texOp: 0.9, shade: 0.35, inkW: 1.1, cast: true, hatch: false, k: 0.7 });
      f.flat([[244, 252], [262, 244], [284, 250], [304, 260], [300, 266], [280, 258], [260, 254], [246, 260]], '#a4927a', { op: 0.35 });   // lit where it rounds over the shoulder
      for (const [a, b] of [[[262, 252], [256, 286]], [[286, 258], [284, 290]], [[306, 266], [310, 288]]]) f.line([a, b], 1.3, sackD, { op: 0.7 });
      for (const q of [[324, 286], [303, 292], [279, 296], [253, 294], [232, 290]]) for (let k = 0; k < 2; k++) f.line([q, add(q, [(f.r() - 0.5) * 3, 3 + f.r() * 4])], 0.9, '#4a3c2c', { op: 0.85 });
    }
    
    for (const [t, sk] of [[0.2, 0.2], [0.46, 0.2], [0.72, 0.16]]) {   // the cilice: a barbed iron band wound round the arm in diagonal turns, biting into the cloth
      const P0 = armAt(t, 1, 1.04), Q0 = armAt(t + sk, -1, 1.04), arc = [0, 0.2, 0.4, 0.6, 0.8, 1].map(u => add(lerp(P0, Q0, u), mul(d, 6 * Math.sin(Math.PI * u))));
      f.line(arc, 7, INK); f.line(arc, 4.6, '#4e5155'); f.line(arc.slice(0, 4).map(q => add(q, mul(d, -1.2))), 1, '#9a9ea2', { op: 0.75 });
      f.line(arc.map(q => add(q, mul(d, 4))), 1.4, '#14110e', { op: 0.5 });   // the cloth puckered under it
      for (const k of [1, 3, 4]) { const q = arc[k], nn = [-d[1], d[0]]; barb(f, q, add(mul(nn, k < 2 ? 0.6 : -0.4), mul(d, 0.6)), 9 + k, 6, barbC); }
    }
  }
  if (LB) {   // the near rerebrace and pauldron torn away: the arm bound in linen over the gambeson in overlapping diagonal turns, blood seeping through at the wound, the arming points cut
    const lw = '#cfc6b0', d = E.norm(sub(EN, SN)), wc = armAt(0.46, 1, 0.35);
    for (const [k, t, h] of [[0, -0.02, 0.11], [1, 0.07, 0.14], [2, 0.18, 0.1], [3, 0.25, 0.13], [4, 0.36, 0.11], [5, 0.44, 0.13], [6, 0.53, 0.08], [7, 0.58, 0.08], [8, 0.63, 0.07]]) {
      const sk = k > 5 ? 0.12 : 0.28, P0 = armAt(t, 1, 1.06), P1 = armAt(t + h, 1, 1.06), Q0 = armAt(t + sk, -1, 1.06), Q1 = armAt(t + sk + h, -1, 1.06);
      const bw = (A, B) => [0.25, 0.5, 0.75].map(u => add(lerp(A, B, u), mul(d, 6.5 * Math.sin(Math.PI * u)))), m0 = bw(P0, Q0)[1], up = bw(P0, Q0), lo = bw(P1, Q1);
      f.part([add(P0, mul([d[1], -d[0]], -1.5)), ...up, Q0, Q1, ...lo.reverse(), add(P1, mul([d[1], -d[0]], -1.5))], { fill: mix(lw, '#5a4a32', [0.08, 0.12, 0.1, 0.16, 0.09, 0.14, 0.18, 0.2, 0.24][k]), tex: T('weave'), texOp: 0.4, shade: 0.45, inkW: 0.9, cast: false, hatch: false, k: 0.6 });
      f.line([lerp(P0, m0, 0.2), m0, lerp(m0, Q0, 0.8)], 1, '#f4efe2', { op: 0.4 });
      if (k >= 3 && k <= 6) { const wd = E.norm(sub(Q0, P0)), dk = Math.abs(k - 4.5), c = add(wc, mul(wd, (k - 4) * 4 + (f.r() - 0.5) * 3)); clipTo([P0, ...up, Q0, Q1, ...lo.slice().reverse(), P1], () => { f.flat([-1, -0.4, 0.3, 1, 0.6, -0.2].map((a, i) => add(c, add(mul(wd, a * (16 - dk * 3) + (f.r() - 0.5) * 4), mul(d, (i < 3 ? -1 : 1) * (5 + f.r() * 3))))), '#6a3a22', { op: 0.5 }); if (dk < 1) f.flat([-0.5, 0.1, 0.6, 0.3, -0.3].map((a, i) => add(c, add(mul(wd, a * 9 + (f.r() - 0.5) * 3), mul(d, (i < 2 ? -1 : 1) * (3 + f.r() * 2))))), '#5a1810', { op: 0.8 }); }); }   // blood soaked through, each turn's soak offset at its edge, darkest over the wound
    }
    { const e0 = armAt(0.79, -1, 1.06), e1 = armAt(0.86, 1, 1.0); f.part([e0, add(e0, [6, 10]), add(e0, [4, 26]), add(e0, [-2, 24]), add(e0, [0, 10]), e1], { fill: mix(lw, '#5a4a32', 0.2), tex: T('weave'), texOp: 0.4, shade: 0.45, inkW: 0.9, cast: false, hatch: false });   // the loose end tucked under at the elbow, hanging
    }
    f.stroke([add(wc, [2, 8]), add(wc, [3, 20]), add(wc, [2, 30])], 2.4, '#5a0e0a', { op: 0.6 });
    for (const dx of [-12, 6]) { const q = add(SN, [dx, -6]); f.line([q, add(q, [2, 16]), add(q, [-2, 28])], 2, '#2e2016'); }
  }
  f.bone('torso');
  if (LB) {
    // two arrows still stuck where they punched through the back plate and the gambeson, their fletching torn
    for (const [p0, v, torn] of [[S.at(-0.7, 0.3), [-44, -36], 0], [S.at(-0.6, 0.12), [-34, -50], 1]]) {
      const p1 = add(p0, mul(E.norm(v), torn ? 128 : 150)), d = E.norm(v), n = [-d[1], d[0]];
      f.line([p0, p1], 4, INK, { straight: true }); f.line([p0, p1], 2.4, '#8a6a44', { straight: true });
      for (const [sg, L, col] of [[1, torn ? 22 : 40, '#d4ccbc'], [-1, 40, '#a49c8c']]) { const b0 = add(p1, mul(d, -4)), b1 = add(p1, mul(d, -4 - L)), tip = sg > 0 && torn ? [add(add(b0, mul(d, -L * 0.5)), mul(n, sg * 4)), add(add(b0, mul(d, -L * 0.8)), mul(n, sg * 2))] : [add(add(b1, mul(d, 4)), mul(n, sg * 4.5))]; f.part([b0, add(add(b0, mul(d, -4)), mul(n, sg * 4.5)), ...tip, b1], { fill: col, shade: 0.3, inkW: 0.9, cast: false, hatch: false, k: 0.3 }); for (let k = 1; k < 5; k++) { const q = lerp(b0, b1, k / 5); f.line([add(q, mul(n, sg * 1)), add(add(q, mul(n, sg * 4)), mul(d, 2))], 0.8, '#5a5248', { op: 0.5 }); } }   // the vanes, one torn
      f.line([add(p1, mul(d, -4)), add(p1, mul(d, -44))], 1.2, '#6a6258', { op: 0.9 });   // the third vane, edge-on
      f.line([add(p1, mul(d, -1)), add(p1, mul(d, 3))], 3.4, '#3a2a1a', { straight: true });
      f.flat(ell(p0, 3.2, 2.2, 0.6, 6), '#000');
    }
  }
  if (IW) {
    // the mantle spilling over the back of the near arm and down below the pauldron, clumped wolf fur
    const fur = '#6a5d4c', furD = '#463c32';
    const fl = [S.at(-0.6, -0.12), add(SN, [16, -10]), add(SN, [22, 18]), lp(SN, EN, 0.42, -6), lp(SN, EN, 0.5, 6), [...lp(SN, EN, 0.62, 12), 1], lp(SN, EN, 0.56, 22), [...lp(SN, EN, 0.7, 28), 1], lp(SN, EN, 0.6, 36), [...S.at(-0.95, 0.62), 1], S.at(-1.0, 0.5), [...S.at(-1.12, 0.56), 1], S.at(-1.1, 0.3), S.at(-1.0, 0.05)];
    f.part(fl, { fill: '#6e685e', shade: 0.45, hatch: false, shadow: '#2a241e', k: 0.8 });
    clipTo(fl, () => { for (let i = 0; i < 40; i++) { const t = f.r(), q = lerp(lerp(S.at(-1.0, -0.05), lp(SN, EN, 0.1, 10), t), lerp(S.at(-1.05, 0.5), lp(SN, EN, 0.6, 30), t), f.r()); lock(q, 10 + f.r() * 20, 9 + f.r() * 7, mix(['#7c766c', '#686258', '#8a8478'][Math.floor(f.r() * 3)], '#8e7250', f.r() * 0.5), (f.r() - 0.5) * 6, false); } for (let i = 0; i < 30; i++) { const q = lerp(lerp(S.at(-1.0, 0.0), lp(SN, EN, 0.1, 10), f.r()), lerp(S.at(-1.05, 0.5), lp(SN, EN, 0.6, 30), f.r()), f.r()), l = 8 + f.r() * 10; f.line([q, add(q, [(f.r() - 0.5) * 3, l])], 0.8, f.r() < 0.5 ? '#d8d0c2' : '#1e1a16', { op: 0.55 }); } });
    for (const q of [lp(SN, EN, 0.62, 12), lp(SN, EN, 0.7, 28), S.at(-0.95, 0.62), S.at(-1.12, 0.56)]) lock(add(q, [0, -16]), 18, 10, mix('#7c766c', '#8e7250', 0.4), -1, false);   // locks at its points
  }
  // the pauldron rides the upper arm, its axis on the arm's own midline from shoulder to elbow (it sat 18 degrees off
  // it, and 6 px to the side; Cole, 2026-12-08)
  const PA = Math.atan2(SN[0] - EN[0], EN[1] - SN[1]), PC = add(SN, rot([0, -4], PA));
  if (!LB && !TG) G.pauldron(f, PC, 42, PA, steel, steelD, 3);
  if (TG) { const lk = S.at(0.45, 0.47); chain([[228, 284], [244, 270], [268, 265], [296, 271], [318, 278], [325, 300], add(lk, [0, -12])], 7); }   // the penance chain over the near shoulder, down the chest into the padlock's shackle with the two turns round his body   // the penance chain over the near shoulder
  if (false) { const PF = frame(PC, PA, 42); for (const [u, v, a] of [[-0.95, 0.2, [-1, -0.5]], [-0.6, -0.4, [-0.6, -1]], [-0.05, -0.66, [0, -1]], [0.5, -0.55, [0.6, -1]], [0.95, 0.0, [1, -0.5]]]) barb(f, PF([[u, v]])[0], a, 15, 8, barbC); }
  if (IW) { rime(f, frame(PC, PA, 42)([[-0.8, -0.22], [-0.3, -0.55], [0.3, -0.58], [0.75, -0.34]]), 9, [0.3, -1]); icicles(f, frame(PC, PA, 42)([[-0.5, 1.2], [0.6, 1.0]]), 3, 8, 16); }
  if (IW) {   // the cloak's edge brought forward over the near shoulder, gathered, and pinned at the front of the shoulder with an iron penannular brooch
    const bc = [292, 258], gf = [[214, 230], [236, 214], [262, 212], [284, 228], [300, 250], [298, 266], [286, 272], [274, 256], [250, 240], [222, 246]];
    f.part(gf, { fill: '#7c766c', shade: 0.45, hatch: false, k: 0.8, shadow: '#2a241e' });
    clipTo(gf, () => { for (let i = 0; i < 70; i++) { const q = lerp(lerp([216, 224], [290, 244], f.r()), lerp([224, 238], [286, 262], f.r()), f.r()); lock(q, 7 + f.r() * 12, 8 + f.r() * 6, mix(['#7c766c', '#8a8478'][Math.floor(f.r() * 2)], '#8e7250', f.r() * 0.4), (f.r() - 0.5) * 4, false); } });
    rime(f, [[220, 228], [246, 212], [272, 214]], 7, [0.3, -1]);   // snow settled on its top
    // the pelt's forelegs, tied off at the pin and hanging down over the front of the shoulder, paws and claws dark
    // the pelt's forelegs, knotted through the brooch ring: two flat tapering strips of fur crossing in the knot, then
    // hanging plumb at unequal lengths, a twist showing the pale hide side, dark clumped paws
    const kn = add(bc, [0, 11]);
    for (const [a0, len, sx, pale] of [[add(kn, [-9, -4]), 56, 4, 0.45], [add(kn, [9, -3]), 40, -5, 0.6]]) {
      const top = add(kn, [sx, 4]), bot = add(top, [sx * 0.3, len]), st = [add(a0, [-4, -3]), add(a0, [4, -3]), add(top, [5.5, 0]), add(lerp(top, bot, 0.5), [4.5, 0]), add(bot, [3.5, 0]), add(bot, [-3.5, 0]), add(lerp(top, bot, 0.5), [-4.5, 0]), add(top, [-5.5, 0])];
      f.part(st, { fill: '#7e7466', shade: 0.4, inkW: 0.8, cast: false, hatch: false, k: 0.6 });
      clipTo(st, () => { for (let y = top[1] + len; y > a0[1] - 6; y -= 5) for (const o of [-3, 2]) lock([lerp(top, bot, Math.max(0, (y - top[1]) / len))[0] + o, y], 7 + f.r() * 4, 6, mix('#7c766c', '#8e7250', f.r() * 0.7), (f.r() - 0.5) * 2, false); });
      const tw = lerp(top, bot, pale); f.flat([add(tw, [-4.5, -4]), add(tw, [4.5, -1]), add(tw, [4, 5]), add(tw, [-4.5, 2])], '#c8b8a0', { op: 0.9 });   // the twist: pale hide side
      for (let i = 0; i < 6; i++) for (const sg of [1, -1]) { const q = add(lerp(top, bot, i / 6), [sg * 5, 0]); f.line([q, add(q, [sg * (1.5 + f.r() * 2), 3 + f.r() * 3])], 0.9, sg > 0 ? '#a49c8c' : '#3c362e', { op: 0.85 }); }   // tufts at its edges
      const pw = add(bot, [0, 4]); for (const [o, r] of [[[0, 0], 6], [[-4, 3], 4], [[4, 3], 4], [[0, 5], 4]]) f.part(ell(add(pw, o), r, r * 0.8, 0, 8), { fill: '#2a241e', shade: 0.35, inkW: 0.8, cast: false, hatch: false });   // the paw, a dark clump
      for (let k = 0; k < 4; k++) f.line([add(pw, [-4.5 + k * 3, 7]), add(pw, [-4.8 + k * 3.2, 10.5])], 1.2, '#d8d0c0');
    }
    f.part([add(kn, [-10, -5]), add(kn, [0, -8]), add(kn, [10, -4]), add(kn, [8, 5]), add(kn, [-2, 7]), add(kn, [-9, 4])], { fill: '#7e7466', shade: 0.45, inkW: 0.9, cast: false, hatch: false });   // the knot
    f.line([add(kn, [-8, -3]), add(kn, [7, 3])], 1.4, '#3c362e', { op: 0.7 }); f.line([add(kn, [6, -3]), add(kn, [-4, 4])], 1.2, '#a49c8c', { op: 0.7 });   // the strips crossing in it
    const e = ell(bc, 8.5, 7, 0.3, 18);
    f.line(e.slice(2, 18), 8.4, INK); f.line(e.slice(2, 18), 5.6, '#4e5155'); f.line(e.slice(10, 15), 1.6, '#b4b8bc', { op: 0.9 });
    for (const k of [2, 17]) f.part(ell(e[k], 4, 4, 0, 8), { fill: '#4e5155', inkW: 1.1, cast: false, hatch: false });
    f.line([add(bc, [-17, -7]), add(bc, [18, 8])], 5.6, INK, { straight: true }); f.line([add(bc, [-17, -7]), add(bc, [18, 8])], 3.4, '#5e6266', { straight: true }); f.line([add(bc, [-15, -7.5]), add(bc, [16, 6.5])], 0.9, '#b4b8bc', { straight: true, op: 0.8 });
  }
  f.scratches(add(SN, [0, -8]), 18, 5);
  if (!IW) f.spatter(add(SN, [20, 4]), 18, LB ? 22 : 10);
  f.bone('forearm_n');
  f.part(limb(EN, WN, 40, 32, { q: [[0.3, 0.2, 0.2]] }), { fill: TG ? '#3d3127' : gamb, tex: TG ? T('mottle') : undefined });
  if (!TG) f.part(plate(EN, WN, 0.12, 0.88, 42, 34, { bow: 2 }), { fill: steel });
  else for (const t of [0.3, 0.66]) wrapBand(EN, WN, t, 20, 4, 4);
  if (TG) for (let i = 0; i < 4; i++) { const q = lp(EN, WN, 0.25 + i * 0.18, -19); barb(f, q, [-0.3, 1], 14, 8, barbC); }
  if (IW) rime(f, [lp(EN, WN, 0.15, 14), lp(EN, WN, 0.5, 14), lp(EN, WN, 0.85, 12)], 7, [0.3, -1]);
  f.part(ell(add(EN, [4, 10]), 22, 13, 0.3, 12), { fill: gamb, tex: T('quilt'), shade: 0.5, cast: false });
  const uA = Math.atan2(EN[1] - SN[1], EN[0] - SN[0]);
  f.part(ell(add(EN, [-6, 6]), 17, 12, uA + 0.6, 14), { fill: steelD, shade: 0.5, k: 0.8 });
  f.line([lp(add(EN, [-6, 6]), add(EN, [10, -8]), -0.6, 0), lp(add(EN, [-6, 6]), add(EN, [10, -8]), 0.4, 0)], 1.2, INK, { op: 0.6 });
  f.rivet(add(EN, [-10, 10]), 2);
  if (TG) barb(f, add(EN, [-14, 14]), [-1, 0.6], 14, 8, barbC); // the couter's own spike
  f.bone('mace');
  const mH = [500, 236], mP = [318, 424];
  f.part(limb(mP, mH, 11, 10, { steps: 6 }), { fill: '#3c2a1c', shade: 0.4, tex: T('wood') });
  for (let i = 0; i < 5; i++) f.line([lp(mP, mH, 0.04 + i * 0.03, -6), lp(mP, mH, 0.06 + i * 0.03, 6)], 1.4, '#1a120b', { straight: true });
  const mA = Math.atan2(mH[1] - mP[1], mH[0] - mP[0]);
  G.maceHead(f, mH, mA, 30);
  if (IW) { rime(f, [add(mH, [-22, -10]), add(mH, [-4, -20]), add(mH, [16, -18])], 7, [0.3, -1]); }
  f.spatter(mH, 18, 14);
  f.line([lp(mP, mH, 0.02, -4), [302, 430], [312, 438], lp(mP, mH, 0.04, 6)], 2, '#2a1a10');
  f.bone('hand_n');
  B.grip(f, WN, EN, mA, 26, steel, { plate: true, cuff: true, maxBend: 40, name: 'bulwark mace' });
  if (TG) for (let i = 0; i < 3; i++) barb(f, add(WN, [-8 + i * 9, -20 + i * 2]), [0.2, -1], 10, 6, barbC); // knuckle spikes on the gauntlet's back
  return f;
}

// ------------------------------------------------------------------ DUELIST (base: dirAC.js duelist)
// Lichtenberg burn: a trunk that forks and forks again, as a surface mark (no glow, nothing in the air)
function scorch(f, p, ang, len, col = '#4a3a22') {
  const br = (q, a, l, w, d) => {
    if (d > 2 || l < 2.5) return;
    const e = add(q, rot([l, 0], a)), m = add(lerp(q, e, 0.5), rot([0, (f.r() - 0.5) * l * 0.35], a));
    f.line([q, m, e], w, col, { op: 0.85 });
    br(m, a + 0.6 + f.r() * 0.3, l * 0.5, w * 0.7, d + 1); br(e, a - 0.5 - f.r() * 0.3, l * 0.55, w * 0.7, d + 1); br(e, a + 0.15, l * 0.45, w * 0.7, d + 1);
  };
  br(p, ang, len, 1.2, 0);
}
// draw with fn(), then clip everything it drew to the path d (stripes on a sleeve)
function clipped(f, d, fn) {
  const i0 = f.out.length; fn(); const body = f.out.splice(i0).join('\n'), id = f.id('cl');
  f.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); f.raw(`<g clip-path="url(#${id})">${body}</g>`);
}
// barber's stripes: red bands winding round a limb from a to b
function barberStripes(f, a, b, wa, wb, n, d, seed) {
  clipped(f, d, () => {
    for (let k = 0; k < n; k++) {
      const t0 = (k + 0.15) / n - 0.1, t1 = t0 + 0.45 / n, sk = 0.18;
      f.part([lp(a, b, t0, wa * 0.8), lp(a, b, t1, wa * 0.8), lp(a, b, t1 + sk, -wb * 0.8), lp(a, b, t0 + sk, -wb * 0.8)], { fill: '#8e1f17', shade: 0.35, inkW: 0.8, inkHeavy: 1, cast: false, tex: 'weave' + seed, texOp: 0.4, sharp: true });
    }
  });
  f.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
}

// path: 'bladedancer' | 'executioner' | 'bloodletter'
// PATH LOOKS (Cole, 2026-12-16 revision pass: each path reads apart at a glance; same rig, same man; each changes at
// least two of head, body garment and back):
//   Bladedancer  the showman fencing master: a slashed black beret with a long ostrich plume, the open linen shirt, two
//                blades, no cape; the sash's long tails thrown back
//   Executioner  the town headsman, who was also its hangman: the black hood, the leather apron, the heading sword; no
//                cape: the hangman's rope coiled and slung across his back, the noose end hanging
//   Bloodletter  the barber-surgeon (Cole: no barber's stripes; roughly accurate to the period): a white linen coif
//                tied under the chin (men's coifs of the 1500s; the Mary Rose surgeon's, 1545, was velvet), a knee-length
//                linen smock under an oiled-leather bib apron, sleeves rolled and BARE hands (no surgical gloves before
//                the 1890s), the sword arm bloodied; lancet, cautery iron and forceps standing in a leather etui hung
//                from the belt (cauteries as in the Mary Rose chest; no breast pockets, no back case: neither is a
//                period form); a falciform amputation knife (sickle blade, edge inside the curve, as the c. 1550 knife
//                in the Science Museum) and a fine-toothed amputation bow-saw raised in the off hand; no sword
function duelist(path, seed) {
  const f = new Fig(base(seed));
  const T = t => t + seed;
  const BD = path === 'bladedancer', EX = path === 'executioner', BL = path === 'bloodletter';
  const H = 96;
  const leath = '#3b302a', leathL = '#4d4038', linen = '#8d877b', breech = '#4a4038', boot = '#3a2a1f', red = '#8e1f17', skin = '#c79a78';
  const shirt = '#b4ab97', shirtD = '#968c78';
  const N = [276, 266], C = [304, 366], P = [282, 466];
  const S = B.spine(N, C, P, H);
  const SN = S.at(0.15, 0.1), SF = S.at(-0.35, 0.08);
  const HN = S.at(0.15, 1.0), HF = S.at(-0.2, 0.98);
  const KN = [372, 606], AN = [402, 742], KF = [214, 602], AF = [156, 744];
  // the heading sword is held in both hands, low and in line, so the far arm comes forward onto the grip
  const bA2 = 0.86, bd2 = [Math.cos(bA2), Math.sin(bA2)], GH2 = [392, 402], L2 = 288;
  let EN = [366, 352], WN = [432, 388], EF = [168, 258], WF = [204, 204];   // far arm (Cole 2026-12-16): elbow raised and only ~30 deg behind the shoulder line, forearm steeper (it was ~70 deg back, past what a shoulder allows)
  if (EX) { WN = sub(GH2, mul(bd2, 17)); WF = sub(GH2, mul(bd2, 52)); EN = [312, 378]; EF = [282, 376]; }
  const HC = [296, 210];
  const RW = EX ? WN : add(WN, [-4, -2]);

  // skeleton: identical names and parents to the base
  f.joint('pelvis', P).joint('torso', S.at(0, 0.9), 'pelvis').joint('head', S.at(0.05, -0.05), 'torso').joint('hair_queue', add(HC, [-42, -8]), 'head');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('dagger', WF, 'hand_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('rapier', RW, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('cape', S.at(-0.45, 0.02), 'torso');
  const ankle = (K, A) => add(E.norm(sub(A, K)), [0.6, 0]);

  // half cape (the Bladedancer goes without it: lighter clothes)
  if (!BD && !EX && !BL) {
    f.bone('cape');
    f.part([S.at(-0.2, -0.02), S.at(-0.7, 0.05), [150, 380], [128, 470], [150, 520], [178, 486], [200, 510], [226, 470], S.at(-0.6, 0.62)], { fill: '#24201f', tex: T('weave'), texOp: 0.4 });
    f.line([[200, 330], [165, 450], [150, 515]], 1.3, INK, { op: 0.7 });
    f.line([[228, 340], [190, 470], [200, 508]], 1.3, INK, { op: 0.7 });
    f.part([S.at(-0.68, 0.06), [146, 384], [122, 474], [130, 482], [160, 392]], { fill: red, shade: 0.4, inkW: 1 });
  }
  const smock = '#a08c70', smockD = '#7e6c54', apr = '#4e3420', aprD = '#36241a';
  const ribbon = (ax, wd, tw, col) => {   // tw = [i0, i1]: the stretch where it turns over, its duller reverse face showing
    const L = [], R = []; ax.forEach((q, i) => { const d = E.norm(sub(ax[Math.min(i + 1, ax.length - 1)], ax[Math.max(i - 1, 0)])), n = [-d[1], d[0]]; L.push(add(q, mul(n, wd[i] / 2))); R.push(add(q, mul(n, -wd[i] / 2))); });
    f.part([...L, ...R.slice().reverse()], { fill: col, shade: 0.4, tex: T('weave'), texOp: 0.35, k: 0.85, hatch: false });
    f.flat([...L.slice(tw[0], tw[1] + 1), ...R.slice(tw[0], tw[1] + 1).reverse()], mix(col, '#000', 0.4), { op: 0.9 });
    f.line(L.slice(0, tw[0] + 1), 1, mix(col, '#fff', 0.3), { op: 0.6 }); f.line(R.slice(tw[1]), 1, mix(col, '#fff', 0.3), { op: 0.6 });   // the lit edge changes sides across the twist
    return { L, R };
  };
  if (EX) {
    // the hangman's rope, coiled and slung across his back: five turns hanging behind his shoulder blades, bound at top
    // and bottom, the noose end let down below the coil
    f.bone('torso');
    const cc = [240, 360];   // its inner edge tucked behind the back
    for (let i = 4; i >= 0; i--) { const c = add(cc, [-i * 3.2, i * 1.2]), lp0 = ell(c, 24 + i * 0.8, 58, 0.14, 24); rope(f, lp0.slice(5, 20), 5, i % 2 ? '#8a7448' : '#9a8458'); }   // the coil's turns, bulging out behind his back
    for (const v of [-40, 34]) { const xl = cc[0] - 12.8 - 26 * Math.sqrt(1 - (v / 58) ** 2) + 3, xr = cc[0] - 4; for (let k = 0; k < 3; k++) rope(f, [[xl, cc[1] + v + k * 4 - 2], [(xl + xr) / 2, cc[1] + v + k * 4 - 4 + Math.sign(v) * 2], [xr, cc[1] + v + k * 4 - 5]], 3.4, '#7a6440'); }   // binding turns, round the bundle only
    { const ne = add(cc, [-12, 52]); rope(f, [ne, add(ne, [2, 10]), add(ne, [6, 16])], 4.4, '#8a7448'); }   // the coil's standing end, tucked under its lower binding
  }

  if (BD) {   // the beret's plume, drawn before the far arm so it lies behind the raised arm and hilt
    f.bone('head');
    // an ostrich plume: a broad soft mass pinned at the rear brim, rising behind the crown, arcing back and drooping;
    // its body is fine flues, so its edge is all loose wisps
    const PL = [[248, 168], [238, 142], [218, 124], [200, 128], [194, 150], [200, 178]], wd = t => 13 * Math.sin(Math.PI * Math.min(1, t * 1.0 + 0.14)) * (1 - t * 0.25);
    const pc = []; for (let i = 0; i <= 40; i++) { const t = i / 40, k = Math.min(PL.length - 2, Math.floor(t * (PL.length - 1))), u = t * (PL.length - 1) - k, q = lerp(PL[k], PL[k + 1], u); pc.push({ q, d: E.norm(sub(PL[k + 1], PL[k])), t }); }
    const up = pc.map(({ q, d, t }) => add(q, mul([-d[1], d[0]], wd(t)))), dn = pc.map(({ q, d, t }) => add(q, mul([d[1], -d[0]], wd(t) * 0.85)));
    f.part([...up, ...dn.reverse()], { fill: '#e6e0d2', shade: 0.3, inkW: 0, cast: false, hatch: false, k: 1 });   // the plume's soft mass
    pc.forEach(({ q, d, t }, i) => { if (i > 0 && i < 40) for (const sg of [1, -1]) for (let k = 0; k < 2; k++) { const n = mul([-d[1], d[0]], sg), L = wd(t) * (sg > 0 ? 1 : 0.85) * (0.9 + f.r() * 0.5), m = add(add(q, mul(n, L * 0.55)), mul(d, -L * 0.25)), e = add(add(add(q, mul(n, L)), mul(d, -L * 0.45)), [0, L * 0.25]); f.line([q, m, e], 0.8, sg < 0 && f.r() < 0.5 ? '#a8a090' : f.r() < 0.5 ? '#fbf8f0' : '#d8d2c4', { op: 0.75 }); } });   // fine flues to a wispy edge
    f.line(pc.map(o => o.q), 1, '#c4bcac', { op: 0.6 });   // the quill
  }
  // far arm
  f.bone('upperarm_f');
  if (BD) { f.part(limb(SF, EF, 44, 36, { p: [[0.45, 0.25, 0.22]], q: [[0.5, 0.2, 0.2]], folds: [[0.3, 'q', 0.25], [0.7, 'p', 0.2]] }), { fill: shirtD, tex: T('weave') }); for (const t of [0.3, 0.55, 0.78]) f.stroke([lp(SF, EF, t, -16), lp(SF, EF, t + 0.06, 0), lp(SF, EF, t + 0.02, 15)], 1.8, mix(shirtD, '#1e1610', 0.72)); }
  else f.part(limb(SF, EF, BL ? 38 : 34, BL ? 32 : 28, { p: [[0.4, 0.2, 0.2]], folds: BL ? [[0.5, 'q', 0.25]] : undefined }), { fill: BL ? smock : linen, tex: T('weave') });
  f.bone('forearm_f');
  if (BD) {
    f.part(limb(EF, WF, 40, 30, { p: [[0.4, 0.3, 0.2]], folds: [[0.5, 'q', 0.3]] }), { fill: shirtD, tex: T('weave') });
    f.part(plate(EF, WF, 0.78, 0.98, 26, 24), { fill: '#7a705e', shade: 0.4, inkW: 1.2 }); // gathered cuff
  } else if (BL) {
    f.part(limb(EF, WF, 28, 22, { p: [[0.4, 0.15, 0.2]] }), { fill: '#d6aa86', shade: 0.15, tex: T('mottle'), texOp: 0.3, hatch: false });   // the forearm bare, the sleeve rolled

    f.part(limb(lerp(EF, WF, -0.04), lerp(EF, WF, 0.16), 36, 34, { steps: 4 }), { fill: smock, shade: 0.4, tex: T('weave'), texOp: 0.4 });   // the rolled sleeve at the elbow
    f.line([lp(EF, WF, 0.12, -14), lp(EF, WF, 0.14, 2)], 1.2, smockD, { op: 0.7 });
  } else f.part(limb(EF, WF, 28, 22), { fill: leath });
  if (BD) {
    // second blade: a slim side-sword raised behind, point up and back, clear of the head
    const dA = Math.atan2(WF[1] - EF[1], WF[0] - EF[0]) - Math.PI / 2 + 0.2, DG = frame(WF, dA, 1);
    f.bone('dagger');
    const g2 = DG([[18, 0]])[0], t2 = DG([[232, 0]])[0];
    G.rapierHilt(f, g2, dA, 20, '#6e6a62', { only: 'back', side: -1 });
    f.part(limb(g2, t2, 8, 2.4, { steps: 6, capK: 2 }), { fill: '#c0c6cc', shade: 0.35, inkW: 1.2, inkHeavy: 1.8 });
    f.line([lp(g2, t2, 0.05, 0), lp(g2, t2, 0.92, 0)], 0.8, '#eef2f5', { straight: true, op: 0.9 });
    scorch(f, lp(g2, t2, 0.3, 0), dA + 0.2, 10);
    f.bone('hand_f');
    B.grip(f, WF, EF, dA, 20, leathL, { name: 'bladedancer second blade' });
    f.bone('dagger');
    G.rapierHilt(f, g2, dA, 20, '#6e6a62', { only: 'front', side: -1 });
  } else if (BL) {
    // the amputation bow-saw raised in the off hand: a wooden handle in the fist, a broad toothed blade, an iron bow frame
    const dA = Math.atan2(WF[1] - EF[1], WF[0] - EF[0]) - Math.PI / 2 + 0.2, DG = frame(WF, dA, 1), DS = pts => DG(pts.map(q => [q[0] + 20, q[1], q[2]]));   // DS: the frame and blade sit clear above the fist, on an iron block at the handle's end
    f.bone('dagger');
    f.part(DG([[-22, -6], [30, -7], [30, 7], [-22, 6], [-26, 0]]), { fill: '#6a4a2a', shade: 0.4, tex: T('wood'), inkW: 1.1, cast: false });   // the wooden handle, through the fist along the knuckle row
    f.part(DG([[26, -8], [40, -8], [42, 10], [26, 10]]), { fill: '#4e5155', shade: 0.35, inkW: 1.1, cast: false, sharp: true }); f.line(DG([[28, -6], [28, 8]]), 1, '#8a8e92', { op: 0.7, straight: true });   // the iron block where bow, blade and handle meet
    const bow = DS([[18, 8], [14, 30, 1], [40, 44], [80, 46], [120, 42], [146, 32, 1], [148, 4]]); f.line(bow, 7.4, INK, { straight: false }); f.line(bow, 5.2, '#4e5155'); f.line(bow.slice(1, 6).map(q => add(q, [-1, -1])), 1.2, '#a8acb0', { op: 0.75 });   // the bow frame, a deep D turning at a corner near each end
    f.part(DS([[14, -2.5], [150, -2.5], [150, 4.5], [14, 4.5]]), { fill: '#b8bec4', shade: 0.25, inkW: 1.1, cast: false, hatch: false, sharp: true });   // the blade: a flat steel strip
    { const z = []; for (let i = 0; i <= 33; i++) { z.push(DS([[16 + i * 4, -2.5]])[0]); if (i < 33) z.push(DS([[18 + i * 4, -5.6]])[0]); } f.line(z, 1.2, INK, { straight: true }); f.line(z.map(q => add(q, [0.3, 0.3])), 0.6, '#d8dde2', { straight: true, op: 0.7 }); }   // its fine teeth, on the edge away from the bow
    f.line(DS([[18, 2.5], [146, 2.5]]), 0.8, '#d0d6dc', { op: 0.6, straight: true });
    for (const x of [16, 148]) { const c = DS([[x, 2]])[0]; f.part(ell(c, 2.6, 2.6, 0, 8), { fill: '#6a6e72', inkW: 0.9, cast: false, hatch: false }); }   // the pins that hold the blade in the bow
    for (const [x, w] of [[64, 14], [88, 22], [122, 10]]) f.flat(DS([[x, -2.5], [x + w, -2.5], [x + w - 3, 1.5], [x + w * 0.4, 3], [x + 2, 0.5]]), '#5a1208', { op: 0.6 }); f.spatter(DS([[100, 0]])[0], 12, 8, '#4a1208');   // blood in the teeth
    f.bone('hand_f');
    B.grip(f, WF, EF, dA, 20, '#e2b896', { name: 'bloodletter saw', shadow: '#b07e5c' });   // bare-handed, as surgeons worked until the 1890s
  } else if (!EX) {
    const dA = Math.atan2(WF[1] - EF[1], WF[0] - EF[0]) - Math.PI / 2 + 0.2, DG = frame(WF, dA, 1);
    f.bone('dagger');
    f.part(DG([[-30, -4], [-22, -5], [-22, 5], [-30, 4]]), { fill: '#5a4a32', shade: 0.4, inkW: 1.1, cast: false });
    f.part(DG([[20, -9], [108, 0], [20, 9]]), { fill: '#b6bcc2', shade: 0.4, inkW: 1.2, sharp: true });
    f.line(DG([[26, 0], [100, 0]]), 0.8, '#eef', { op: 0.8 });
    f.part(DG([[15, -17], [21, -17], [21, 17], [15, 17]]), { fill: '#5a4a32', shade: 0.4, inkW: 1.2, sharp: true });
    f.bone('hand_f');
    B.grip(f, WF, EF, dA, 20, leathL, { name: 'duelist dagger' });
  }

  // far leg back
  f.bone('thigh_f');
  f.part(limb(HF, KF, 56, 34, { q: [[0.3, 0.2, 0.2]], p: [[0.25, 0.12, 0.2]], folds: [[0.85, 'q', 0.35]] }), { fill: breech, tex: T('weave'), texOp: 0.3 });
  f.bone('shin_f');
  f.part(limb(KF, AF, 38, 24, { q: [[0.25, 0.3, 0.16]], folds: [[0.75, 'p', 0.25], [0.55, 'q', 0.2]] }), { fill: boot, tex: T('mottle') });
  split(f, () => B.boot(f, AF, 1, 50, boot, { tex: T('mottle'), knee: add(KF, [-2, 8]), kneeW: 40, cuff: true, strap: true }), [['shin_f', side(AF, mul(ankle(KF, AF), -1), 17)], ['foot_f', side(AF, ankle(KF, AF), 17)]]);

  // torso
  f.bone('torso');
  if (BD) {
    // open linen shirt, loose and bloused over the sash; the neck open to the breastbone
    const torso = S.shape([[-0.05, 0.34, 0.32], [0.06, 0.68, 0.48], [0.2, 0.68, 0.74], [0.42, 0.6, 0.7], [0.62, 0.56, 0.62], [0.8, 0.62, 0.6], [0.92, 0.66, 0.6], [1.0, 0.6, 0.52]]);
    f.part(torso, { fill: shirt, tex: T('weave'), texOp: 0.5, shade: 0.32 });
    const vn = [S.at(0.28, -0.08), S.at(0.62, -0.06), S.at(0.76, 0.12), S.at(0.74, 0.32), S.at(0.68, 0.58), S.at(0.56, 0.34), S.at(0.4, 0.08)];
    f.part(vn, { fill: skin, shade: 0.45, tex: T('mottle'), texOp: 0.4, k: 0.8 });
    f.line([S.at(0.42, 0.04), S.at(0.55, 0.08), S.at(0.7, 0.06)], 1.1, mix(skin, '#000', 0.5), { op: 0.6 }); // collarbone
    f.line([S.at(0.66, 0.14), S.at(0.65, 0.28), S.at(0.62, 0.4)], 1.2, mix(skin, '#000', 0.5), { op: 0.5 }); // breastbone
    for (let i = 0; i < 14; i++) { const q = lerp(S.at(0.56, 0.1), S.at(0.7, 0.3), f.r()); f.line([q, add(q, [1.5 + f.r() * 2, 3 + f.r() * 2])], 0.9, '#3a2a20', { op: 0.7, straight: true }); } // chest hair
    // the open collar flaps lying back, laces hanging loose from their eyelets
    f.part([S.at(0.28, -0.1), S.at(0.44, 0.1), S.at(0.56, 0.32), S.at(0.48, 0.34), S.at(0.32, 0.16), S.at(0.14, -0.02)], { fill: shirt, shade: 0.4, tex: T('weave'), texOp: 0.4, inkW: 1.3 });
    f.part([S.at(0.6, -0.07), S.at(0.78, 0.08), S.at(0.76, 0.24), S.at(0.7, 0.14)], { fill: mix(shirt, '#fff', 0.1), shade: 0.4, inkW: 1.2 });
    for (const q of [S.at(0.5, 0.24), S.at(0.45, 0.16)]) f.part(ell(q, 1.8, 1.8, 0, 6), { fill: '#3a3026', inkW: 0.8, cast: false });
    f.line([S.at(0.5, 0.24), S.at(0.46, 0.4), S.at(0.5, 0.56)], 1.4, '#4a3a2a');
    f.line([S.at(0.45, 0.16), S.at(0.36, 0.3), S.at(0.38, 0.48)], 1.4, '#4a3a2a');
    // folds and wear: drag folds from the shoulder to the bloused waist, a sweat stain, a darn
    for (const l of [[[-0.1, 0.2], [0.0, 0.45], [0.05, 0.7]], [[0.2, 0.36], [0.3, 0.55], [0.25, 0.72]], [[-0.25, 0.3], [-0.3, 0.55], [-0.2, 0.74]]]) f.stroke(l.map(([u, v]) => S.at(u, v)), 2.2, mix(shirt, '#1e1610', 0.75));
    f.stroke([S.at(0.0, 0.62), S.at(0.25, 0.66), S.at(0.5, 0.62)], 2, mix(shirt, '#1e1610', 0.72));
    for (const l of [[[-0.45, 0.12], [-0.5, 0.35], [-0.42, 0.6]], [[-0.05, 0.08], [-0.12, 0.3], [-0.05, 0.52]], [[0.1, 0.42], [0.0, 0.58], [-0.1, 0.72]], [[-0.4, 0.55], [-0.3, 0.64], [-0.15, 0.66]]]) f.stroke(l.map(([u, v]) => S.at(u, v)), 1.8, mix(shirt, '#1e1610', 0.72));
    for (const l of [[[-0.3, 0.15], [-0.32, 0.3]], [[0.15, 0.5], [0.12, 0.62]]]) f.line(l.map(([u, v]) => S.at(u, v)), 1, '#f0e8d8', { op: 0.55 });
    f.flat(ell(S.at(-0.2, 0.42), 14, 18, 0.3, 10), '#6a5a40', { op: 0.3 });
    f.flat(ell(S.at(0.05, 0.25), 8, 6, 0.2, 8), '#6a5a40', { op: 0.25 });
    f.stitches([S.at(-0.32, 0.5), S.at(-0.18, 0.56), S.at(-0.05, 0.5)], '#5a4a3a', 0.9);
  } else {
    const torso = S.shape([[-0.05, 0.3, 0.32], [0.06, 0.62, 0.45], [0.2, 0.6, 0.72], [0.42, 0.52, 0.66], [0.65, 0.45, 0.5], [0.85, 0.55, 0.5], [1.05, 0.6, 0.52], [1.12, 0.5, 0.42]]);
    f.part(torso, { fill: BL ? smock : leath, tex: T(BL ? 'weave' : 'mottle'), texOp: 0.5 });
    if (BL) {
      // the smock gathered at a round neck (the doublet's dark collar showing above it), falling in folds, dried blood down the front, a darn
      for (const l of [[[0.2, 0.05], [0.25, 0.4], [0.22, 0.76]], [[0.4, 0.05], [0.48, 0.4], [0.46, 0.76]], [[-0.1, 0.06], [-0.14, 0.4], [-0.1, 0.76]], [[-0.35, 0.1], [-0.42, 0.45], [-0.38, 0.76]]]) f.stroke(l.map(([u, v]) => S.at(u, v)), 1.8, smockD);
      for (const l of [[[0.3, 0.1], [0.36, 0.4], [0.34, 0.7]], [[0.0, 0.1], [0.04, 0.4], [0.02, 0.7]]]) f.line(l.map(([u, v]) => S.at(u, v)), 1, '#e0d8c8', { op: 0.5 });
      f.part([S.at(-0.12, -0.1), S.at(0.4, -0.08), S.at(0.46, 0.04), S.at(-0.12, 0.06)], { fill: leath, shade: 0.3, inkW: 1.2, hatch: false, texOp: 0.1 });   // the doublet's collar
      f.stitches([S.at(-0.3, 0.07), S.at(0.1, 0.1), S.at(0.46, 0.06)], '#6a604a', 0.8);   // the gathering stitch at the neck
      for (const [c, rx, ry, op] of [[[0.5, 0.44], 9, 14, 0.4], [[0.58, 0.62], 5, 11, 0.4], [[0.3, 0.3], 5, 4, 0.35]]) f.flat(ell(S.at(...c), rx, ry, 0.2, 10).map(q => add(q, [(f.r() - 0.5) * 7, (f.r() - 0.5) * 7])), '#5a1810', { op });
      f.spatter(S.at(0.45, 0.35), 24, 16, '#5a1810');

      // the surgeon's bib apron: oiled leather hung from a strap round the neck, tied at the waist
      for (const [a, b] of [[S.at(0.16, 0.14), S.at(0.06, -0.08)], [S.at(0.6, 0.12), [322, 266]]]) { f.line([a, b], 5.4, INK); f.line([a, b], 3.6, '#6a4a2e'); }
      const ab = [S.at(0.16, 0.14), S.at(0.6, 0.12), S.at(0.67, 0.3), S.at(0.7, 0.62), S.at(0.72, 0.86), S.at(0.0, 0.88), S.at(0.04, 0.6), S.at(0.1, 0.32)];
      f.part(ab, { fill: apr, tex: T('mottle'), texOp: 0.5, shade: 0.45, k: 0.6 });
      f.line([S.at(0.62, 0.2), S.at(0.68, 0.5), S.at(0.7, 0.8)], 1.4, '#c8a070', { op: 0.75 });   // its lit edge
      for (const l of [[[0.4, 0.2], [0.46, 0.3]], [[0.22, 0.42], [0.28, 0.5]], [[0.5, 0.82], [0.58, 0.84]]]) f.line(l.map(([u, v]) => S.at(u, v)), 2, '#a07a50', { op: 0.6 });   // hard highlights on the oiled leather
      f.line([S.at(0.16, 0.14), S.at(0.6, 0.12)], 2, '#7a5a3a', { op: 0.8 });   // its top edge
      for (const [c, rx, ry, op] of [[[0.3, 0.5], 8, 11, 0.45], [[0.55, 0.46], 5, 8, 0.4], [[0.42, 0.56], 4, 3, 0.4]]) f.flat(ell(S.at(...c), rx, ry, 0.2, 10).map(q => add(q, [(f.r() - 0.5) * 7, (f.r() - 0.5) * 7])), '#4a1208', { op });
      f.spatter(S.at(0.4, 0.48), 22, 14, '#4a1208');
    } else {
    f.stroke([S.at(-0.1, 0.12), S.at(0.25, 0.2), S.at(0.55, 0.32)], 2.4);
    f.stroke([S.at(0.0, 0.48), S.at(0.3, 0.46), S.at(0.6, 0.38)], 2);
    f.line([S.at(0.38, 0.02), S.at(0.62, 0.22), S.at(0.5, 0.55), S.at(0.42, 0.8)], 1.6, INK);
    for (let i = 0; i < 7; i++) f.rivet(S.at(0.6 - i * 0.025, 0.2 + i * 0.085), 2, '#8a7c6c');
    f.part([S.at(-0.32, -0.1), S.at(0.38, -0.08), S.at(0.45, 0.04), S.at(-0.35, 0.06)], { fill: linen, shade: 0.4, inkW: 1.2 });
    f.stitches([S.at(-0.2, 0.3), S.at(0.1, 0.38), S.at(0.4, 0.5)]);
    }
  }

  // sash, belt and hangings on the hips
  f.bone('pelvis');
  if (BD) {
    // the shirt's tail flaring out under the sash at the back
    f.part([S.at(-0.6, 0.76), S.at(-0.3, 0.8), S.at(-0.4, 0.92), S.at(-0.56, 0.96), S.at(-0.68, 0.92), S.at(-0.7, 0.84)], { fill: shirtD, tex: T('weave'), texOp: 0.4, shade: 0.45 }); f.line([S.at(-0.66, 0.84), S.at(-0.56, 0.93)], 1, mix(shirt, '#1e1610', 0.6), { op: 0.6 });
  }
  f.part([S.at(-0.58, 0.66), S.at(-0.1, 0.68), S.at(0.52, 0.64), S.at(0.56, 0.71), S.at(0.53, 0.79), S.at(0.0, 0.8), S.at(-0.6, 0.82), S.at(-0.62, 0.74)], { fill: red, shade: 0.45, tex: T('weave'), texOp: 0.4, k: 0.5 });
  for (let i = 0; i < 4; i++) f.stroke([S.at(-0.45 + i * 0.25, 0.8), S.at(-0.32 + i * 0.25, 0.73), S.at(-0.2 + i * 0.25, 0.67)], 2.4, mix(red, '#000', 0.55));
  if (BD) {
    // long sash tails thrown back by the last turn, still swinging
    // the thrown tail: flat cloth flying back from the knot, twisted once, breaking in folds
    { const ax = [[250, 418], [232, 432], [210, 446], [190, 462], [174, 482], [162, 506], [154, 530], [150, 552]]; ribbon(ax, [14, 15, 16, 8, 6, 14, 16, 15], [3, 4], mix(red, '#000', 0.12)); for (let k = -2; k <= 2; k++) f.line([add(ax[7], [k * 3, 6]), add(ax[7], [k * 3 + (f.r() - 0.5) * 2, 13 + Math.abs(k)])], 0.9, mix(red, '#000', 0.3)); }   // the thrown tail: flat ribbon arcing back from the knot and sagging under its own weight, turning over once, fringed




  } else if (BL) f.part([S.at(-0.55, 0.72), [214, 520], [206, 566], [220, 568], [230, 530], S.at(-0.35, 0.82)], { fill: mix(red, '#000', 0.15), shade: 0.45 });
  else f.part([S.at(-0.55, 0.72), [212, 520], [190, 590], [205, 596], [222, 560], [215, 610], [234, 612], [240, 540], S.at(-0.35, 0.82)], { fill: mix(red, '#000', 0.15), shade: 0.45 });
  f.part([S.at(-0.6, 0.84), S.at(0.55, 0.82), S.at(0.56, 0.89), S.at(-0.61, 0.91)], { fill: '#1d1612', shade: 0.4, sharp: true });
  f.part([S.at(0.3, 0.82), S.at(0.44, 0.82), S.at(0.44, 0.91), S.at(0.3, 0.91)], { fill: '#a08858', shade: 0.4, inkW: 1, sharp: true });
  const scab = (a, b, w0, w1, col) => { const d = E.norm(sub(b, a)), n = [-d[1], d[0]]; f.part([add(a, mul(n, w0 / 2)), add(b, mul(n, w1 / 2)), add(add(b, mul(d, 4)), mul(n, 0)), add(b, mul(n, -w1 / 2)), add(a, mul(n, -w0 / 2))], { fill: col, shade: 0.35, inkW: 1.1, cast: false, hatch: false }); f.part([add(b, mul(n, w1 / 2 + 1)), add(add(b, mul(d, 6)), mul(n, 1)), add(add(b, mul(d, 6)), mul(n, -1)), add(b, mul(n, -w1 / 2 - 1)), add(add(b, mul(d, -10)), mul(n, -w1 / 2 - 1)), add(add(b, mul(d, -10)), mul(n, w1 / 2 + 1))], { fill: '#8a8680', shade: 0.35, inkW: 1, cast: false, hatch: false }); f.line([add(a, mul(n, -w0 / 2 + 1.5)), add(b, mul(n, -w1 / 2 + 1))], 1, '#6a5a4a', { op: 0.6 }); f.part([add(a, mul(n, w0 / 2 + 1)), add(a, mul(n, -w0 / 2 - 1)), add(add(a, mul(d, 6)), mul(n, -w0 / 2 - 1)), add(add(a, mul(d, 6)), mul(n, w0 / 2 + 1))], { fill: '#8a8680', inkW: 1, cast: false, sharp: true }); };   // a scabbard: leather tapering to a metal chape, a throat at its mouth
  if (BD) { const a = S.at(-0.32, 0.92); f.line([S.at(-0.3, 0.86), a], 3, '#1d1612'); scab(a, [202, 612], 13, 7, '#2a201a'); } // the second blade's empty scabbard, on its own hanger
  const bdTail = () => {   // the sash's long tail from its knot down over the belt and the scabbards, near plumb, turning over once, fringed
    const kn = S.at(-0.42, 0.76), ax = [kn, [240, 456], [242, 500], [240, 544], [238, 576], [236, 600], [234, 626], [232, 664]];
    ribbon(ax, [14, 15, 16, 16, 7, 6, 15, 16], [4, 5], mix(red, '#000', 0.08));
    for (const sg of [-1, 1]) { const lo = [kn, add(kn, [sg * 8, -9]), add(kn, [sg * 15, -4]), add(kn, [sg * 11, 4])]; f.part(lo, { fill: mix(red, '#fff', 0.06), shade: 0.25, inkW: 1, cast: false, hatch: false, k: 0.9 }); f.line([add(kn, [sg * 4, -4]), add(kn, [sg * 11, -6])], 1, mix(red, '#fff', 0.35), { op: 0.7 }); }   // the knot's two loops, filled with cloth
    f.part(ell(kn, 4, 4.4, 0, 8), { fill: red, shade: 0.3, inkW: 1, cast: false, hatch: false });
    for (let k = -2; k <= 2; k++) f.line([[232 + k * 3, 669], [232 + k * 3 + (f.r() - 0.5) * 2, 676 + Math.abs(k)]], 0.9, mix(red, '#000', 0.3));
  };
  if (!EX && !BL) { const a = S.at(-0.46, 0.92); f.line([S.at(-0.46, 0.86), a], 3, '#1d1612'); scab(a, BD ? [156, 600] : [172, 606], 14, 7, '#1d1612'); }   // the rapier's scabbard on its hanger (a headsman carries none)
  if (BD) bdTail();
  if (BL) {   // the smock's back panel, hanging behind the far thigh
    f.part([S.at(-0.66, 0.88), S.at(0.0, 0.9), [292, 520], [266, 566], [240, 602], [222, 596], [204, 604, 1], [198, 560], [202, 500]], { fill: smockD, tex: T('weave'), texOp: 0.45, shade: 0.3, maxShade: 12, k: 0.8, hatch: false });
    f.flat([[202, 500], [218, 498], [214, 598], [204, 604], [198, 560]], mix(smockD, '#000', 0.25), { op: 0.5 });   // its rear edge turning away
    for (const l of [[[226, 470], [218, 540], [214, 596]], [[254, 470], [248, 540], [236, 598]], [[240, 480], [232, 540], [226, 598]]]) { f.stroke(l, 2.6, mix(smockD, '#000', 0.3)); f.line(l.map(q => add(q, [-2.5, 0])), 1, '#c8b494', { op: 0.5 }); }   // heavy hanging folds
    f.flat([[228, 516], [244, 522], [250, 534], [242, 540], [238, 552], [235, 541], [226, 532]], '#4a1208', { op: 0.4 });   // a hand wiped down it, one run hanging
    for (const x of [206, 220, 236]) f.line([[x, 598], [x + 2, 605]], 1, '#3a2a1a', { op: 0.8 });   // the hem worn to threads
    f.flat([[200, 580], [240, 586], [236, 602], [204, 604]], '#3a2a1a', { op: 0.35 });
  }
  f.line([S.at(0.1, 0.9), S.at(0.15, 0.98)], 1.2, '#2b2119');
  G.badge(f, S.at(0.15, 0.98), 9, '#74777b', 0.1);

  // near leg
  f.bone('thigh_n');
  f.part(limb(HN, KN, 58, 36, { p: [[0.3, 0.18, 0.2]], q: [[0.3, 0.2, 0.22]], folds: [[0.88, 'p', 0.35], [0.5, 'p', 0.15]] }), { fill: breech, tex: T('weave'), texOp: 0.3 });
  f.stroke([lp(HN, KN, 0.86, 14), lp(HN, KN, 0.78, 2), lp(HN, KN, 0.7, -6)], 2.2);
  f.stroke([lp(HN, KN, 0.45, -18), lp(HN, KN, 0.55, -6), lp(HN, KN, 0.6, 6)], 1.8);
  f.line([lerp(HN, KN, 0.3), lerp(HN, KN, 0.55)], 1.1, INK, { op: 0.5 });
  f.bone('shin_n');
  f.part(limb(KN, AN, 40, 26, { p: [[0.25, 0.3, 0.16]], folds: [[0.7, 'q', 0.25], [0.55, 'p', 0.2]] }), { fill: boot, tex: T('mottle') });
  f.stroke([lp(KN, AN, 0.68, -12), lp(KN, AN, 0.72, 0), lp(KN, AN, 0.66, 10)], 2);
  split(f, () => B.boot(f, AN, 1, 50, boot, { tex: T('mottle'), knee: add(KN, [0, 8]), kneeW: 42, cuff: true }), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 17)], ['foot_n', side(AN, ankle(KN, AN), 17)]]);
  f.bone('shin_n');
  f.scratches(lerp(KN, AN, 0.5), 10, 4, '#7a6650');

  if (BL) {
    // the smock's front panel over the near thigh to the knee, slit at the side; blood soaked into the hem, mud on it
    f.bone('pelvis');
    const sm = [S.at(-0.3, 0.9), S.at(0.58, 0.88), [366, 500], [384, 556], [396, 598], [380, 604], [360, 598], [340, 606], [318, 600], [296, 606], [274, 600], [254, 604, 1], [258, 556], [268, 500]];
    f.part(sm, { fill: smock, tex: T('weave'), texOp: 0.5, shade: 0.3, maxShade: 12, k: 0.8, hatch: false });
    for (const [x0, x1] of [[276, 284], [318, 328], [352, 364]]) f.flat([[x0, 478], [x0 + 3, 478], [x1 + 2, 592], [x1 - 6, 594]], smockD, { op: 0.45 });   // shade down the shadow side of each fold (the part shader cut a level band across)
    for (const l of [[[318, 476], [324, 540], [320, 600]], [[346, 478], [358, 540], [360, 600]], [[282, 494], [276, 550], [278, 602]]]) f.stroke(l, 1.8, smockD);
    f.line([[292, 470], [290, 540], [292, 604]], 1.6, mix(smockD, '#000', 0.3), { op: 0.8 });   // the centre-front fold where it hangs across between his legs
    f.line([[372, 520], [388, 586]], 1.2, '#e0d8c8', { op: 0.5 });
    for (const [x0, w, h] of [[206, 26, 18], [262, 18, 24], [300, 18, 34], [334, 26, 16], [370, 20, 24]]) f.flat([[x0, 599], [x0 + w * 0.15, 599 - h * 0.7], [x0 + w * 0.45, 599 - h], [x0 + w * 0.8, 599 - h * 0.55], [x0 + w, 599]], '#5a3a1e', { op: 0.62 });   // mud and blood thrown up the hem, kept inside the cloth
    f.flat([[330, 520], [350, 514], [356, 548], [340, 566], [328, 552]], '#5a1810', { op: 0.5 }); f.spatter([340, 540], 20, 12, '#5a1810');
    const as = [S.at(0.02, 0.9), S.at(0.6, 0.88), [366, 500], [382, 548], [394, 590], [372, 596], [346, 590], [320, 584], [298, 576], [294, 540], [292, 500]];
    f.part(as, { fill: apr, tex: T('mottle'), texOp: 0.5, shade: 0.3, maxShade: 12, k: 0.7, hatch: false });
    for (const [x0, x1] of [[322, 328], [352, 368]]) f.flat([[x0, 480], [x0 + 3, 480], [x1 + 3, 584], [x1 - 6, 586]], aprD, { op: 0.55 });   // the apron's skirt, to above the knee
    for (const l of [[[320, 478], [326, 530], [324, 582]], [[350, 478], [362, 540], [368, 590]]]) { f.stroke(l, 2.6, aprD); f.line(l.map(q => add(q, [-3, 0])), 1, '#a8865a', { op: 0.5 }); }   // broad folds following the thigh
    f.line([[364, 506], [378, 580]], 1.4, '#c8a070', { op: 0.7 }); f.line([[332, 500], [336, 520]], 2, '#a07a50', { op: 0.5 });
    f.flat([[302, 520], [318, 516], [330, 530], [334, 556], [326, 560], [316, 548], [306, 540]], '#4a1208', { op: 0.6 }); for (const [x, y, l] of [[310, 544, 26], [322, 556, 18], [330, 556, 30]]) f.flat([[x - 2, y], [x + 2, y], [x + 1, y + l], [x, y + l + 3], [x - 1, y + l]], '#4a1208', { op: 0.7 });   // where he wipes the blade, the runs dripping down
    for (const k of [0, 1]) { const q = S.at(0.0, 0.88); f.line([q, add(q, [-6 - k * 4, 14 + k * 8])], 1.6, aprD); }   // the waist tie's ends
    // his instruments in a leather etui (the period's case for them) hung by a thong from the belt at the front of the
    // hip, the handles standing out of its mouth; the company's rubric strip knotted on the thong
    { const em = add(S.at(0.6, 0.92), [-8, 14]), th = S.at(0.62, 0.86);   // the case hangs centred under its belt loop
        const ins = [[0, 36, 'lancet'], [1, 60, 'cautery'], [2, 54, 'forceps']];
        for (const [u, h, kind] of ins) { const b = add(em, [-10 + u * 10, 2]), t = add(b, [-2 + u * 2.5, -h]);
          if (kind === 'lancet') { f.part([add(b, [-2.6, 2]), add(t, [-2.2, 10]), add(t, [2.2, 10]), add(b, [2.6, 2])], { fill: '#e4d8bc', shade: 0.3, inkW: 0.9, cast: false, hatch: false }); f.part([add(t, [-2, 10]), add(t, [2, 10]), add(t, [0.4, -4])], { fill: '#f2f6f8', inkW: 0.8, cast: false, hatch: false }); }   // the lancet: a fixed blade in a bone handle (the folding kind is later)
          if (kind === 'cautery') { const m = lerp(b, t, 0.45); f.part([add(b, [-3.6, 2]), add(m, [-3.4, 0]), add(m, [3.4, 0]), add(b, [3.6, 2])], { fill: '#6a4a2a', shade: 0.4, inkW: 1, cast: false, hatch: false, tex: T('wood'), texOp: 0.4 }); f.line([m, add(t, [0, 6])], 3.6, INK); f.line([m, add(t, [0, 6])], 2.2, '#4e5155'); f.part(ell(add(t, [0, 2]), 4, 5.6, 0, 10), { fill: '#3e4246', shade: 0.35, inkW: 1, cast: false, hatch: false }); f.line([add(t, [-1.6, -1]), add(t, [-1.2, 3])], 1, '#b8bcc0', { op: 0.85 }); }   // the cautery iron: wooden handle in the case, iron rod and olive head standing proud
          if (kind === 'probe') { f.line([b, t], 2.6, INK, { straight: true }); f.line([b, t], 1.4, '#b4bac0', { straight: true }); f.part(ell(t, 2.4, 2.4, 0, 8), { fill: '#b4bac0', inkW: 0.8, cast: false, hatch: false }); }
          if (kind === 'forceps') { f.part([add(b, [-4.5, 2]), add(t, [-3.2, 3]), add(t, [-2.4, -1.6]), add(t, [0, -3]), add(t, [2.4, -1.6]), add(t, [3.2, 3]), add(b, [4.5, 2]), add(b, [1.6, 2]), add(t, [0.6, 4]), add(t, [-0.6, 4]), add(b, [-1.6, 2])], { fill: '#a4aaae', shade: 0.3, inkW: 1, cast: false, hatch: false }); f.line([add(t, [-2.4, 4]), add(b, [-3.4, 0])], 1, '#eef2f4', { op: 0.85 }); }   // spring forceps: two steel arms joined in a rounded spring end, the jaws down in the case
          if (kind === 'scalpel') { f.part([add(b, [-2.6, 2]), add(t, [-2.4, 0]), add(t, [2.4, 0]), add(b, [2.6, 2])], { fill: '#3a2a1c', shade: 0.4, inkW: 0.9, cast: false, hatch: false }); }
        }
      const et = [add(em, [-20, -2]), add(em, [20, -3]), add(em, [15, 56]), add(em, [9, 70]), add(em, [-7, 71]), add(em, [-14, 58])];
      f.part(et, { fill: '#5a3a22', tex: T('mottle'), texOp: 0.5, shade: 0.4, inkW: 1.2, k: 0.7, hatch: false });
      f.line([add(em, [-18, 1]), add(em, [18, 0])], 2.4, '#8a6440', { op: 0.8 });   // its rolled lip
      f.line([add(em, [-8, 6]), add(em, [-5, 62])], 1.6, '#a07a50', { op: 0.55 });   // the lit edge of its curve
      f.stitches([add(em, [16, 4]), add(em, [12, 58])], '#a08060', 0.7);
      for (const q of [add(em, [-2, 22]), add(em, [-1, 40])]) f.line([add(q, [-12, 0]), add(q, [12, -1])], 1, '#2a1a10', { op: 0.6 });   // tooled lines
      f.flat([add(em, [2, 8]), add(em, [8, 10]), add(em, [6, 22]), add(em, [3, 18])], '#4a1208', { op: 0.5 });
      const bl0 = [334, 446]; f.part([[329, 429], [339, 429], [340, 447], [337, 450], [331, 450], [328, 447]], { fill: '#a88050', shade: 0.3, inkW: 1, cast: false, hatch: false }); f.line([[330, 432], [338, 432]], 1, '#6a4a2e', { op: 0.7 });   // the thong's loop over the belt, top edge to bottom
      for (const c of [add(em, [-19, -2]), add(em, [19, -3])]) { f.line([bl0, c], 3.6, INK); f.line([bl0, c], 2.4, '#9a7448'); }   // the thong to the mouth's corners
      const rk = add(em, [-15, 24]);   // the rubric strip knotted through a loop on the case's side
      f.part([add(rk, [-4, -3]), add(rk, [4, -3]), add(rk, [4, 3]), add(rk, [-4, 3])], { fill: red, shade: 0.4, inkW: 1, cast: false });
      for (const [o, l, a] of [[-2, 14, 0.15], [2, 11, -0.1]]) { const e = add(add(rk, [o, 2]), rot([0, l], a)); f.line([add(rk, [o, 2]), e], 3.2, INK); f.line([add(rk, [o, 2]), e], 2, red); }
    }
  }
  if (EX) {
    // headsman's apron: heavy leather from the belt to the knee, hanging over the forward thigh, stiff with old blood
    f.bone('pelvis');
    const ap = [S.at(0.0, 0.8), S.at(0.55, 0.78), [360, 478], [382, 530], [400, 584], [412, 612, 1], [392, 620], [366, 628], [340, 632], [316, 630], [296, 632, 1], [292, 580], [288, 520]];
    f.part(ap, { fill: '#4e3828', shade: 0.45, tex: T('mottle'), texOp: 0.6, k: 0.8 });
    for (const l of [[[318, 480], [322, 560], [318, 624]], [[344, 482], [356, 560], [360, 626]], [[300, 500], [298, 570], [300, 622]]]) f.stroke(l, 2.4, '#24180f');
    f.line([[380, 540], [402, 600]], 1.2, '#8a6a4e', { op: 0.6 }); // worn-bright edge over the thigh
    f.flat([[322, 540], [336, 536], [340, 560], [346, 600], [338, 624], [330, 622], [328, 590], [320, 566]], '#3a0a06', { op: 0.55 });   // wiped down the front
    f.flat([[300, 600], [314, 596], [316, 622], [302, 624]], '#3a0a06', { op: 0.5 });
    f.spatter([346, 540], 24, 14, '#4a0c08');
    f.flat([[296, 626], [340, 626], [380, 618], [410, 608], [412, 612], [392, 620], [366, 628], [340, 632], [316, 630], [296, 632]], '#7a5a40', { op: 0.85 });   // the hem curling up, scuffed pale
    f.stitches([[300, 624], [340, 622], [392, 612]], '#a08868', 0.9);
    { const kq = S.at(0.6, 0.8); f.part(ell(kq, 3.6, 3, 0, 8), { fill: '#2a1c12', inkW: 1, cast: false }); for (const [a, l] of [[0.3, 16], [-0.1, 12]]) { const e = add(kq, rot([0, l], a)); f.line([kq, e], 3.4, INK); f.line([kq, e], 2, '#3a2818'); } }   // the strings knotted at the hip
    f.part([S.at(-0.05, 0.79), S.at(0.6, 0.77), S.at(0.6, 0.82), S.at(-0.05, 0.84)], { fill: '#2a1c12', shade: 0.4, sharp: true, inkW: 1.1 }); // its waist strap
    f.rivet(S.at(0.5, 0.8), 2.2, '#8a8a86');
    { const q = S.at(0.2, 0.81); f.line([q, add(q, [-3, 16])], 2.6, red); f.part([add(q, [-4, 14]), add(q, [-1, 15]), add(q, [-5, 34]), add(q, [-9, 32])], { fill: red, shade: 0.4, inkW: 1, cast: false }); }   // the company's rubric strip, tied on the apron strap
  }

  if (EX) {
    // the hood's shoulder cape over the doublet, hem worn ragged
    f.bone('torso');
    const mc = [S.at(-0.5, -0.12), S.at(0.0, -0.14), S.at(0.45, -0.06), S.at(0.66, 0.08), S.at(0.72, 0.3), S.at(0.68, 0.5), S.at(0.54, 0.44), S.at(0.4, 0.5), S.at(0.24, 0.44), S.at(0.06, 0.49), S.at(-0.14, 0.42), S.at(-0.34, 0.47), S.at(-0.52, 0.38), S.at(-0.64, 0.32), S.at(-0.7, 0.1)];
    f.part(mc, { fill: '#332e2e', tex: T('weave'), texOp: 0.4, shade: 0.22, k: 0.75, hatch: false });
    for (const l of [[[250, 252], [238, 280], [232, 318]], [[244, 262], [222, 290], [214, 326]]]) f.stroke(l, 1.8, '#141010');   // the hood's back running down into the cape over the shoulder blade
    for (const [u0, u1] of [[0.3, 0.4], [-0.02, 0.06], [-0.26, -0.34], [0.52, 0.68]]) f.stroke([S.at(u0 * 0.4, -0.08), S.at((u0 + u1) / 2, 0.22), S.at(u1, 0.46)], 1.8, '#141010');   // soft folds falling from the neck to the hem's dips
    f.line([S.at(-0.4, -0.08), S.at(0.1, -0.1), S.at(0.5, -0.02)], 1.1, '#5a5454', { op: 0.5 });
    f.line([S.at(-0.62, 0.31), S.at(-0.5, 0.36), S.at(-0.34, 0.44), S.at(-0.14, 0.39), S.at(0.06, 0.46), S.at(0.24, 0.41), S.at(0.4, 0.47), S.at(0.54, 0.41), S.at(0.66, 0.47)], 2.4, '#4e4848', { op: 0.75 });   // the turned hem, a flat lighter band
    rope(f, [[222, 300], S.at(-0.3, -0.06), S.at(0.12, -0.1), S.at(0.42, 0.1), S.at(0.62, 0.36), S.at(0.66, 0.6), [345, 431]], 4.6, '#8a7448');   // the coil's sling: over the near shoulder and down across his chest
    { const kq = [345, 433]; for (let k = 0; k < 3; k++) rope(f, [add(kq, [-6, -5 + k * 4]), add(kq, [0, -6 + k * 4]), add(kq, [6, -4 + k * 4])], 4, k % 2 ? '#9a8458' : '#8a7448'); rope(f, [add(kq, [5, -6]), add(kq, [-5, 6])], 3.6, '#7a6440'); rope(f, [add(kq, [-2, 6]), add(kq, [-3, 10])], 4.4, '#8a7448');
      const hk = add(kq, [-3, 10]); for (let k = 0; k < 6; k++) rope(f, [add(hk, [-6, k * 4]), add(hk, [6, k * 4 - 1])], 4, k % 2 ? '#9a8458' : '#8a7448', { straight: true });   // the hangman's knot: turns wound round the standing part
      rope(f, [add(hk, [0, 24]), add(hk, [-8, 32]), add(hk, [-9, 50]), add(hk, [-2, 64]), add(hk, [7, 52]), add(hk, [6, 32]), add(hk, [0, 24])], 4.2, '#8a7448'); }   // made fast with a hitch round the belt; the working end is the noose, hanging slack over the apron
  }


  // head
  f.bone('head');
  f.part(limb(S.at(0.05, -0.05), add(HC, [-4, 30]), 34, 30), { fill: skin, shade: 0.5 });
  const hF = frame(HC, -0.1, H);
  if (EX) {
    // headsman's hood: black wool pulled over the whole head, cloth tented over the brow, nose and chin,
    // two eye holes cut and hemmed; the eyes are only shadow inside them
    const hood = '#3a3434', hoodD = '#221d1d';
    f.part(hF([[-0.46, 0.5], [-0.5, 0.1], [-0.44, -0.28], [-0.24, -0.52], [0.06, -0.57], [0.28, -0.47], [0.37, -0.28], [0.35, -0.13], [0.37, -0.02], [0.43, 0.1], [0.38, 0.17], [0.37, 0.3], [0.34, 0.44], [0.27, 0.54], [0.22, 0.64], [0.3, 0.86], [-0.3, 0.86]]), { fill: hood, tex: T('weave'), texOp: 0.45, shade: 0.42, shadow: '#171313', maxShade: 26 });
    f.flat(hF([[0.14, 0.22], [0.36, 0.2], [0.34, 0.44], [0.2, 0.5], [0.06, 0.36]]), hoodD, { op: 0.6 }); // the cloth sinking into the cheek and mouth
    f.flat(hF([[0.22, -0.2], [0.36, -0.2], [0.36, 0.04], [0.26, 0.0]]), '#000', { op: 0.25 }); // socket shadow beside the bridge
    f.stroke(hF([[0.36, -0.28], [0.24, -0.4], [0.04, -0.44]]), 2, '#0e0b0b'); // fold over the brow
    f.line(hF([[0.04, -0.54], [-0.06, -0.3], [-0.12, 0.1], [-0.14, 0.5]]), 1.2, '#4a4444', { op: 0.6 }); // centre seam from crown to nape
    f.stitches(hF([[0.06, -0.6], [-0.04, -0.3], [-0.1, 0.1]]), '#5a5454', 0.8);
    for (const l of [[[0.24, 0.6], [0.1, 0.7], [-0.04, 0.82]], [[0.0, 0.52], [-0.18, 0.64], [-0.26, 0.82]], [[-0.36, 0.0], [-0.42, 0.3], [-0.4, 0.6]]]) f.stroke(hF(l), 2.2, '#0e0b0b');
    f.line(hF([[0.3, -0.4], [0.37, -0.2]]), 1.1, '#6a6262', { op: 0.6 }); // lit brow edge
    // eye holes: hemmed almond cuts, black inside, the lower lid a dark sliver of skin, nothing lit
    const eh = hF(ell([0.135, -0.075], 0.085, 0.04, -0.12, 14));
    f.flat(eh, '#060404');
    f.flat(hF([[0.07, -0.05], [0.13, -0.04], [0.2, -0.06], [0.14, -0.05]]), '#3a2218', { op: 0.6 });
    f.line(eh.concat([eh[0]]), 1.4, '#3e3838');
    f.line(hF([[0.05, -0.1], [0.13, -0.125], [0.22, -0.1]]), 1.6, '#0e0b0b');
    f.flat(hF(ell([0.31, -0.075], 0.022, 0.032, 0, 8)), '#060404');
    f.spatter(hF([[0.2, 0.62]])[0], 10, 5, '#3a0a06');
  } else {
    B.head(f, HC, H, -0.1, {
      skin, jaw: 1.08, chin: 0.03, nose: 1.05, hook: 0.6, mouth: 'smirk', squint: 0.45, browDown: 0.03, age: true, glint: true,
      hairCol: '#2a2420', moustache: true, beard: 'stubble', beardCol: '#3a3430',
      scar: [[0.05, 0.02], [0.17, 0.12], [0.26, 0.2]],
      hair: [[-0.38, -0.12], [-0.33, -0.36], [-0.12, -0.54], [0.12, -0.53], [0.3, -0.4], [0.26, -0.33], [0.06, -0.36], [-0.12, -0.28], [-0.22, -0.12], [-0.3, 0.02]],
      hairLines: [[[-0.25, -0.35], [-0.05, -0.47], [0.2, -0.45]], [[-0.3, -0.2], [-0.15, -0.38], [0.05, -0.43]]],
    });
  }
  if (BD) {
    // a black velvet beret worn rakishly over the near brow, its brim slashed with linen puffed through, a long ostrich
    // plume from the back of the brim, curling up and back and drooping at the tip
    const cap = '#262024', capL = '#3e363c', hF0 = hF, hB = pts => frame(HC, -0.26, H)(pts.map(p => [p[0] + 0.04, p[1] + 0.04, p[2]]));
    f.part(hB([[-0.56, -0.4], [-0.42, -0.42], [-0.4, -0.34], [-0.54, -0.32]]), { fill: '#5a4a30', shade: 0.4, inkW: 0.9, cast: false, sharp: true });   // the band the quill is pinned under
    const ct = [[-0.5, -0.28], [-0.6, -0.36], [-0.62, -0.46], [-0.5, -0.58], [-0.22, -0.66], [0.12, -0.66], [0.38, -0.56], [0.52, -0.42], [0.54, -0.28], [0.46, -0.2], [0.3, -0.22], [0.0, -0.27], [-0.3, -0.28]];
    f.part(hB(ct), { fill: cap, tex: T('weave'), texOp: 0.4, shade: 0.45, k: 1, hatch: false });
    f.flat(hB([[-0.5, -0.52], [-0.2, -0.63], [0.14, -0.63], [0.38, -0.52], [0.1, -0.55], [-0.2, -0.55]]), capL, { op: 0.8 });   // the velvet's lit top
    { const hb = [[-0.54, -0.31], [-0.3, -0.36], [0.0, -0.37], [0.3, -0.32], [0.5, -0.26]]; f.line(hB(hb), 3.4, INK); f.line(hB(hb), 2, '#a08848'); hB(hb).slice(0, 4).forEach((q, i) => { const e = add(q, [(i % 2 ? 1 : -1) * 1.5, 7 + i]); f.line([q, e], 2.6, INK); f.line([q, e], 1.4, '#c8a860'); }); }   // a gilt hatband with aglets hanging from it

  }
  if (BL) {
    // a white linen coif over the skull and ears, tied under the chin, a seam over the crown; the hair hidden
    const cf = [[-0.36, 0.2], [-0.385, -0.12], [-0.33, -0.365], [-0.13, -0.548], [0.1, -0.56], [0.28, -0.43], [0.31, -0.36], [0.2, -0.355], [0.04, -0.33], [-0.03, -0.18], [-0.01, 0.06], [-0.04, 0.28], [-0.14, 0.3], [-0.3, 0.27]];   // ends at the jaw line behind
    f.part(hF(cf), { fill: '#dcd5c3', shade: 0.3, maxShade: 9, k: 0.85, hatch: false, gritOp: 0.18 });   // pale thin linen: the shadow band capped narrow (maxShade) so it no longer lays a hard grey rim round the face but still turns with the scene's lights
    f.flat(hF([[-0.36, 0.2], [-0.385, -0.12], [-0.33, -0.3], [-0.22, -0.2], [-0.14, 0.0], [-0.12, 0.24], [-0.3, 0.27]]), '#b8b0a0', { op: 0.3 });   // the back and nape turning from the light
    f.flat(hF([[-0.3, 0.1], [-0.36, 0.2], [-0.3, 0.27], [-0.18, 0.28], [-0.2, 0.14]]), '#a8a090', { op: 0.3 });
    f.flat(hF([[-0.36, 0.18], [-0.38, 0.02], [-0.32, 0.1], [-0.28, 0.25]]), '#8a7a60', { op: 0.2 });   // grime at the nape
    for (const l of [[[0.1, -0.5], [-0.02, -0.4], [-0.08, -0.3]], [[-0.24, -0.4], [-0.3, -0.2]]]) f.line(hF(l), 1, '#9a9282', { op: 0.6 });   // creases
    for (const l of [[[0.12, -0.5], [0.0, -0.42], [-0.06, -0.32]], [[-0.22, -0.46], [-0.28, -0.3], [-0.27, -0.14]], [[-0.12, 0.08], [-0.2, 0.18], [-0.18, 0.26]]]) f.line(hF(l), 1, '#857d6c', { op: 0.95 });   // crisp creases: linen breaks sharply
    for (const l of [[[-0.3, -0.02], [-0.33, 0.12], [-0.3, 0.24]], [[-0.2, 0.06], [-0.22, 0.18], [-0.2, 0.27]]]) f.line(hF(l), 1.5, '#7e7664', { op: 0.9 });   // two soft folds at the nape
    f.line(hF([[0.22, -0.46], [0.04, -0.53], [-0.16, -0.5], [-0.32, -0.26], [-0.36, 0.16]]), 1.5, '#7e7664', { op: 0.9 }); f.stitches(hF([[0.18, -0.48], [0.02, -0.53], [-0.18, -0.48], [-0.32, -0.24]]), '#8a8474', 0.6);   // the centre seam, front to back   // the crown seam
    { const he = hF([[0.24, -0.36], [0.02, -0.33], [-0.06, -0.18], [-0.04, 0.06], [-0.07, 0.3]]); f.line(he.map(q => add(q, [1.4, 0.4])), 2, '#ece6d8', { op: 0.85 }); f.line(he.map(q => add(q, [2.8, 0.8])), 0.9, '#8a8270', { op: 0.8 }); }   // the thin turned hem round the face
    const tie = hF([[-0.06, 0.3], [-0.06, 0.44], [-0.04, 0.53]]), tie2 = hF([[0.12, 0.48], [0.04, 0.53], [-0.04, 0.53]]); for (const tt of [tie2, tie]) { f.line(tt, 4.2, INK); f.line(tt, 2.4, '#d6cfbe'); }   // both strings, along the jaw from each side, crossing under it
    const tk = tie[2];
    for (const s2 of [-1, 1]) { const lp2 = [tk, add(tk, [s2 * 5, -3]), add(tk, [s2 * 7, 1]), add(tk, [s2 * 3, 2])]; f.part(lp2, { fill: '#d6cfbe', shade: 0.3, inkW: 1, cast: false, hatch: false, k: 0.8 }); }   // the bow's two loops
    f.part(ell(tk, 3, 2.6, 0, 8), { fill: '#e2ddd0', inkW: 1, cast: false, hatch: false });
    for (const [a, l] of [[0.08, 13], [-0.06, 10]]) { const e = add(tk, rot([0, l], a)); f.line([tk, e], 4.2, INK); f.line([tk, e], 2.2, '#d0c8b6'); }   // its ends
  }
  f.bone('hair_queue');
  if (EX) {
    // the hood's cloth bunching where it meets its shoulder cape, and slack under the chin
    f.bone('head');
    for (const l of [[[-0.28, -0.3], [-0.32, 0.0], [-0.3, 0.3]], [[-0.38, -0.1], [-0.42, 0.16], [-0.38, 0.4]]]) { f.stroke(hF(l), 1.8, '#0e0b0b'); f.line(hF(l).map(q => add(q, [1.5, 0])), 1, '#5a5454', { op: 0.45 }); }   // slack falling down the side of the hood
    for (const l of [[[-0.36, 0.42], [-0.2, 0.5], [-0.06, 0.48]], [[-0.3, 0.52], [-0.12, 0.6], [0.06, 0.56]], [[0.12, 0.5], [0.24, 0.56], [0.32, 0.5]]]) { f.stroke(hF(l), 2, '#0e0b0b'); f.line(hF(l).map(q => add(q, [0, -2])), 1, '#5a5454', { op: 0.5 }); }
  } else if (!BL) {
    f.part([add(HC, [-36, -18]), add(HC, [-58, -6]), add(HC, [-70, 30]), add(HC, [-60, 52]), add(HC, [-52, 20]), add(HC, [-38, 0])], { fill: '#2a2420', shade: 0.4 });
    f.line([add(HC, [-50, -16]), add(HC, [-44, -2])], 2.5, red);
    f.bone('head');
    f.line(ell(add(HC, [-17, 21]), 3.5, 4.5, 0, 8).concat([ell(add(HC, [-17, 21]), 3.5, 4.5, 0, 8)[0]]), 1.6, '#8a8680');
  }
  // near arm
  f.bone('upperarm_n');
  let sleeveD = null;
  if (BD) {
    f.line([add(SN, [6, 6]), lp(SN, EN, 0.4, 20), lp(SN, EN, 0.75, 18)], 6, mix(shirt, '#1e1610', 0.35), { op: 0.35 });   // the soft shadow where the sleeve meets the chest
    f.part(limb(SN, EN, 46, 42, { p: [[0.4, 0.22, 0.18]], q: [[0.55, 0.22, 0.18]], folds: [[0.25, 'q', 0.3], [0.5, 'p', 0.25], [0.72, 'q', 0.3], [0.9, 'p', 0.3]] }), { fill: mix(shirt, '#000', 0.07), tex: T('weave'), hatch: false });
    f.stroke([lp(SN, EN, 0.3, -16), lp(SN, EN, 0.45, -2), lp(SN, EN, 0.62, 14)], 2, mix(shirt, '#1e1610', 0.72));
    f.stroke([lp(SN, EN, 0.62, -18), lp(SN, EN, 0.75, -4), lp(SN, EN, 0.85, 12)], 1.8, mix(shirt, '#1e1610', 0.72));
    f.stroke([lp(SN, EN, 0.12, -14), lp(SN, EN, 0.2, 0), lp(SN, EN, 0.3, 16)], 1.6, mix(shirt, '#1e1610', 0.72));
    f.line([lp(SN, EN, 0.4, 8), lp(SN, EN, 0.6, 12)], 1, '#f0e8d8', { op: 0.5 });
  } else if (BL) {
    // the smock's sleeve rolled above the elbow for the work
    f.part(limb(SN, EN, 46, 36, { p: [[0.3, 0.22, 0.2]], q: [[0.4, 0.2, 0.2]], folds: [[0.45, 'q', 0.3], [0.6, 'p', 0.25]] }), { fill: smock, tex: T('weave') });
    for (const l of [[[0.2, -14], [0.35, 0], [0.5, 14]], [[0.5, -16], [0.62, -2], [0.72, 12]]]) f.stroke(l.map(([t, o]) => lp(SN, EN, t, o)), 1.8, smockD);
    f.part(limb(lerp(SN, EN, 0.78), lerp(SN, EN, 1.0), 42, 40, { steps: 4 }), { fill: mix(smock, '#fff', 0.08), shade: 0.4, tex: T('weave'), texOp: 0.4 });   // the roll
    f.line([lp(SN, EN, 0.82, -20), lp(SN, EN, 0.85, -2), lp(SN, EN, 0.84, 18)], 1.4, smockD, { op: 0.7 }); f.line([lp(SN, EN, 0.95, -14), lp(SN, EN, 0.97, 6)], 1, '#e0d4bc', { op: 0.5 });   // the roll's turned edge and its lit lip
  } else {
    f.part(limb(SN, EN, EX ? 48 : 44, 30, { p: [[0.22, EX ? 0.34 : 0.28, 0.16]], q: [[0.35, 0.2, 0.2]], folds: [[0.9, 'q', 0.3]] }), { fill: leath, tex: T('mottle') });
    if (!EX) for (const off of [-9, 0, 9]) f.part(limb(lp(SN, EN, 0.18, off), lp(SN, EN, 0.75, off * 0.7), 5, 4, { steps: 5 }), { fill: linen, shade: 0.35, inkW: 1, inkHeavy: 1.5, cast: false });
  }
  f.bone('forearm_n');
  if (BD) {
    f.part(limb(EN, WN, 46, 30, { p: [[0.35, 0.3, 0.2]], q: [[0.5, 0.25, 0.2]], folds: [[0.2, 'q', 0.3], [0.6, 'p', 0.2]] }), { fill: shirt, tex: T('weave') });
    f.stroke([lp(EN, WN, 0.2, 18), lp(EN, WN, 0.4, 4), lp(EN, WN, 0.6, -14)], 1.8, mix(shirt, '#1e1610', 0.72));
  } else if (BL) {
    // the forearm bare and bloodied to the elbow: runs drying from the wrist up, the sinew showing
    f.part(limb(EN, WN, 40, 19, { p: [[0.16, 0.34, 0.14]], q: [[0.2, 0.2, 0.14], [0.8, -0.1, 0.1]] }), { fill: '#d6aa86', shade: 0.4, tex: T('mottle'), texOp: 0.3, hatch: false });
    f.line([lp(EN, WN, 0.15, 6), lp(EN, WN, 0.55, 4), lp(EN, WN, 0.8, 2)], 1, mix(skin, '#000', 0.4), { op: 0.5 });
    for (const [o, t0, w, op] of [[-8, 0.18, 3.4, 0.7], [-2, 0.3, 2.4, 0.6], [4, 0.12, 3, 0.65], [9, 0.36, 2.2, 0.55], [-5, 0.42, 2, 0.5]]) f.flat([lp(EN, WN, t0, o - w * 0.3), lp(EN, WN, (t0 + 0.86) / 2, o - w * 0.6 + (f.r() - 0.5) * 2), lp(EN, WN, 0.86, o - w), lp(EN, WN, 0.86, o + w), lp(EN, WN, (t0 + 0.86) / 2, o + w * 0.5 + (f.r() - 0.5) * 2), lp(EN, WN, t0, o + w * 0.3)], '#6a3420', { op });   // dried streaks run along the arm from the wrist
    for (const [o, w] of [[-6, 1.6], [3, 1.2], [8, 1.4]]) f.flat([lp(EN, WN, 0.04, o - w * 0.4), lp(EN, WN, 0.2, o - w), lp(EN, WN, 0.36, o - w * 0.8), lp(EN, WN, 0.36, o + w * 0.8), lp(EN, WN, 0.2, o + w), lp(EN, WN, 0.04, o + w * 0.4)], '#6a3420', { op: 0.45 });   // thin dried smears on up to the rolled sleeve
    for (const [o, t0, w] of [[7, 0.46, 3.6], [-4, 0.6, 2.6], [1, 0.7, 2]]) f.flat([lp(EN, WN, 0.9, o - w), lp(EN, WN, (t0 + 0.9) / 2, o - w * 0.7), lp(EN, WN, t0, o), lp(EN, WN, (t0 + 0.9) / 2, o + w * 0.8), lp(EN, WN, 0.9, o + w)], '#9a1e14', { op: 0.9 });   // still wet: runs from the hand back up the arm, thickest on its underside
    f.line([lp(EN, WN, 0.56, -6), lp(EN, WN, 0.7, -4)], 1, '#e05a48', { op: 0.7 });
    f.line([lp(EN, WN, 0.1, -6), lp(EN, WN, 0.45, -5), lp(EN, WN, 0.8, -3)], 1, mix(skin, '#000', 0.45), { op: 0.55 });   // a tendon
    f.line([lp(EN, WN, 0.2, 6), lp(EN, WN, 0.4, 3), lp(EN, WN, 0.55, 5)], 1.1, '#8a6a7a', { op: 0.45 });   // a vein
    for (const [t, o, a] of [[0.25, -12, -0.4], [0.33, -11, -0.2], [0.29, -13, -0.6]]) { const q = lp(EN, WN, t, o); f.line([q, add(q, rot([0, -4], a))], 0.8, '#4a2a1a', { op: 0.45 }); }   // a few hairs
    for (const [t, l] of [[0.4, 12], [0.6, 16]]) { const q = lp(EN, WN, t, 12); f.flat([add(q, [-2, -1]), add(q, [2, -1]), add(q, [1.4, l - 3]), add(q, [0, l]), add(q, [-1.4, l - 3])], '#8a1a12', { op: 0.95 }); f.flat(ell(add(q, [0, l - 1]), 2.2, 2.6, 0, 8), '#8a1a12'); }   // drips hanging from its underside

  } else { f.part(limb(EN, WN, 34, 24, { p: [[0.25, 0.25, 0.2]], folds: [[0.15, 'q', 0.3]] }), { fill: leath, tex: T('mottle') }); if (EX) { const d1 = E.norm(sub(EN, WN)), d2 = E.norm(sub(EN, SN)), bi = E.norm(add(d1, d2)), tip = add(EN, mul(bi, 12)); f.part([add(EN, mul(d2, -16)), tip, add(EN, mul(d1, -16)), add(EN, mul(bi, -6))], { fill: leath, tex: T('mottle'), shade: 0.4, inkW: 0.8, cast: false, k: 1 }); f.line([add(EN, mul(bi, 2)), add(tip, mul(bi, -6))], 2, '#2a2420', { op: 0.6 });   // a shadow fold inside it   // the elbow's point, the sleeve drawn tight over it
      for (const q of [add(EN, mul(d2, -16)), add(EN, mul(d1, -16))]) f.stroke([q, add(tip, mul(bi, -3))], 1.6, '#141010');   // two tight sleeve folds meeting at the point
      f.line([lp(EN, WN, 0.2, -12), lp(EN, WN, 0.5, -9)], 1.4, '#6a5a50', { op: 0.6 }); } }   // the forearm tapering from it
  f.bone('torso');
  if (EX) {   // the hood's shoulder cape coming round over the near shoulder and the front of the chest under the chin, its hem curving round the body
    const cp = [S.at(0.02, -0.06), S.at(0.3, -0.02), S.at(0.5, 0.03), S.at(0.68, 0.12), S.at(0.72, 0.3), S.at(0.68, 0.5), S.at(0.6, 0.44), lp(SN, EN, 0.36, -24), lp(SN, EN, 0.46, -10), lp(SN, EN, 0.38, 4), lp(SN, EN, 0.46, 16), lp(SN, EN, 0.34, 26), S.at(-0.2, 0.3), S.at(-0.24, 0.0)];
    f.part(cp, { fill: '#332e2e', tex: T('weave'), texOp: 0.4, shade: 0.22, k: 0.75, hatch: false });
    f.line([S.at(0.68, 0.48), S.at(0.6, 0.43), lp(SN, EN, 0.35, -22), lp(SN, EN, 0.44, -10), lp(SN, EN, 0.37, 4), lp(SN, EN, 0.44, 16), lp(SN, EN, 0.33, 24)], 2.4, '#4e4848', { op: 0.75 });   // its turned hem, uneven where it drapes
    for (const [a, b] of [[S.at(0.3, -0.04), lp(SN, EN, 0.42, -10)], [S.at(0.14, -0.06), lp(SN, EN, 0.42, 14)], [S.at(0.5, 0.02), S.at(0.62, 0.42)]]) f.stroke([a, lerp(a, b, 0.5), b], 1.8, '#141010');
    for (const [a, b] of [[hF([[0.12, 0.74]])[0], S.at(0.34, 0.2)], [hF([[-0.06, 0.78]])[0], S.at(0.12, 0.24)]]) f.stroke([a, lerp(a, b, 0.5), b], 1.6, '#141010');   // the hood running on into the cape: folds from the jaw down into it   // folds falling into the hem's dips
    rope(f, [S.at(0.12, -0.1), S.at(0.42, 0.1), S.at(0.62, 0.36)], 4.6, '#8a7448');   // the sling lying over it
  }
  if (BL) { const sp = [[278, 246], [284, 256], [292, 264], [301, 271]], L = [], R = []; sp.forEach((q, i) => { const d = E.norm(sub(sp[Math.min(i + 1, 3)], sp[Math.max(i - 1, 0)])), n = [-d[1], d[0]]; L.push([...add(q, mul(n, 2.3)), 1]); R.push([...add(q, mul(n, -2.3)), 1]); }); f.part([...L, ...R.reverse()], { fill: '#5a3c24', shade: 0.3, inkW: 1, cast: false, hatch: false, sharp: true }); f.line(sp.map(q => add(q, [-0.6, -1])), 0.9, '#a07a50', { op: 0.6 }); }   // the bib's neck strap, lying over the collarbone above the arm
  if (!BD && !EX && !BL) {
    f.part(ell(add(SN, [8, -2]), 26, 18, -0.4, 14), { fill: leathL, shade: 0.5 });
    f.stitches([lp(SN, EN, 0.05, -14), lp(SN, EN, 0.08, 14)]);
  }
  if (BD) f.stroke([add(SN, [-14, -10]), add(SN, [4, -16]), add(SN, [22, -8])], 2.2, mix(shirt, '#1e1610', 0.72)); // shoulder seam
  f.bone('forearm_n');
  if (!BL) f.part(plate(EN, WN, BD ? 0.74 : 0.55, 1.0, 34, 38), { fill: '#241c17', shade: 0.4 });   // the glove's gauntlet cuff (the surgeon works bare-handed)
  if (BL) { f.flat(ell(lp(EN, WN, 0.94, 6), 8, 5, 0.4, 10).map(q => add(q, [(f.r() - 0.5) * 3, (f.r() - 0.5) * 3])), '#5a1810', { op: 0.7 }); }   // blood on the back of the hand

  // the main blade
  f.bone('rapier');
  if (EX) {
    // heading sword: broad, straight, square-tipped; a short fuller, an engraved wheel, long two-hand grip, pear pommel
    const BF = frame(GH2, bA2, 1), tipC = add(GH2, mul(bd2, L2));
    f.part(BF([[-82, -5], [-6, -5], [-6, 5], [-82, 5]]), { fill: '#2a1c14', shade: 0.4, inkW: 1.1, cast: false });
    for (let i = 0; i < 8; i++) f.line(BF([[-74 + i * 9, -5], [-70 + i * 9, 5]]), 1.2, '#140c08', { straight: true });
    f.part(BF([[-82, -10], [-88, -11], [-92, -7], [-92, 7], [-88, 11], [-82, 10], [-80, 5], [-80, -5]]), { fill: '#5a5a58', shade: 0.45, inkW: 1.2, cast: false, sharp: true }); f.line(BF([[-86, -9], [-86, 9]]), 1, '#8a8a86', { op: 0.6, straight: true });   // a disc pommel, edge-on along the grip, its facet
    f.part(BF([[2, -11], [L2, -10, 1], [L2 + 3, -5], [L2 + 3, 5], [L2, 10, 1], [2, 11]]), { fill: '#8a9198', shade: 0.3, maxShade: 5, inkW: 1.3, inkHeavy: 2.2, grime: false, hatch: false });   // steel with its shadow band capped narrow (maxShade): uncapped, the band fell across the whole square end of so long a blade; capped, it still turns with the scene's lights
    f.flat(BF([[2, 2, 1], [L2, 2, 1], [L2 + 2.5, 5, 1], [L2, 9.5, 1], [2, 10.5, 1]]), '#6e757c', { op: 0.55 });   // the lower bevel a step darker, end to end
    for (const [a, b, o] of [[0.1, 0.4, -3], [0.35, 0.7, 2], [0.62, 0.97, -1]]) f.line(BF([[L2 * a, o], [L2 * b, o + 1]]), 1, '#7a8188', { op: 0.5, straight: true });   // faint grinding streaks along it
    f.line(BF([[L2, -9], [L2 + 3, -5], [L2 + 3, 5]]), 1.2, '#c8ced4', { op: 0.7 });   // the square tip's bevel
    f.line(BF([[8, 8], [L2 - 3, 7.5]]), 2.4, '#e0e6ec', { straight: true, op: 0.8 });   // the bright edge   // a darker bevel lane along the edge   // the tip kept bright (it fell into the ground grime)
    f.line(BF([[6, -8], [L2 - 2, -7.5]]), 1, '#c8ced4', { straight: true, op: 0.7 }); // bevel
    f.line(BF([[10, 0], [L2 * 0.42, 0]]), 2.2, '#6a7078', { straight: true }); // fuller
    f.line(BF([[10, -1.4], [L2 * 0.42, -1.4]]), 0.8, '#e0e4e8', { straight: true, op: 0.7 });
    const wc = BF([[L2 * 0.56, 0]])[0];
    for (const [a0, a1] of [[0.3, 1.5], [2.0, 3.0], [3.6, 4.6], [5.0, 5.9]]) { const arc = []; for (let i = 0; i <= 4; i++) { const a = a0 + (a1 - a0) * i / 4; arc.push(add(wc, [Math.cos(a) * 5, Math.sin(a) * 5])); } f.line(arc, 1, '#3a4048', { op: 0.85 }); }   // the wheel's rim engraved in broken strokes
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; f.line([add(wc, [Math.cos(a) * 1.5, Math.sin(a) * 1.5]), add(wc, [Math.cos(a) * 5, Math.sin(a) * 5])], 0.8, '#3a4048', { straight: true, op: 0.8 }); } // the breaking wheel
    for (let k = 0; k < 3; k++) f.line(BF([[L2 * 0.66 + k * 9, -5], [L2 * 0.66 + k * 9 + 5, 4]]), 0.9, '#4a5058', { straight: true, op: 0.7 }); // worn engraved script
    scorch(f, BF([[L2 * 0.3, 6]])[0], bA2 + 0.3, 12);
    f.spatter(tipC, 20, 10);
    f.part(BF([[-3, -34], [4, -33], [5, 33], [-3, 34], [-6, 30], [-5, -30]]), { fill: '#5a5652', shade: 0.45, inkW: 1.3 });
    f.part(BF(ell([0, -36], 4, 5, 0, 8)), { fill: '#5a5652', inkW: 1, cast: false }); f.part(BF(ell([0, 36], 4, 5, 0, 8)), { fill: '#5a5652', inkW: 1, cast: false });
    f.bone('hand_f');
    B.grip(f, WF, EF, bA2, 20, leathL, { name: 'executioner pommel hand', maxBend: 38 });
    f.bone('hand_n');
    const fa = Math.atan2(WN[1] - EN[1], WN[0] - EN[0]);
    B.grip(f, WN, EN, bA2 - Math.PI / 2, 20, '#2a201a', { cuff: true, inline: true, bend: bA2 - fa });
  } else if (BL) {
    // a falciform amputation knife (a sickle blade, edge on the inside of the curve, to cut round the limb before the saw; cf. the Science Museum's falciform knife of about 1550, 26 cm overall), bone handle with a brass ferrule, no guard
    const gh = [444, 396], bA = Math.atan2(518 - 396, 588 - 446), BF0 = frame(gh, bA, 1), BF = pts => BF0(pts.map(q => [q[0] * 0.76, q[1] * 0.86, q[2]]));
    const bl = [[2, -6], [34, -8], [62, -6], [84, 1], [98, 12], [104, 24, 1], [92, 16], [76, 8], [54, 5], [28, 6], [2, 6]];
    f.part(BF(bl), { fill: '#bcc2c8', shade: 0.38, inkW: 1.2, inkHeavy: 2 });
    f.line(BF([[8, 4.5], [30, 4.5], [54, 3.5], [76, 6.5], [92, 14]]), 1, '#eef2f5', { op: 0.8 }); // the edge's bevel, on the inside of the curve
    f.line(BF([[6, -3.5], [40, -5], [70, -2]]), 1.6, '#6a7078', { op: 0.7 });
    scorch(f, BF([[30, 0]])[0], bA - 0.3, 10); scorch(f, BF([[64, 0]])[0], bA + 0.4, 7);
    f.flat(BF([[58, 4.5], [76, 7.5], [92, 15], [101, 22], [93, 17.5], [77, 10.5], [60, 7.5]]), '#6a1008', { op: 0.85 });   // blood smeared along the edge
    { const tp = BF([[103, 23]])[0]; f.flat([add(tp, [-1.8, 0]), add(tp, [1.8, 0]), add(tp, [1.2, 9]), add(tp, [0, 12]), add(tp, [-1.2, 9])], '#7a140c', { op: 0.95 }); }   // one drip hanging plumb from the point
    f.part(BF0([[-4, -7], [3, -7], [3, 7], [-4, 7]]), { fill: '#a08850', shade: 0.4, inkW: 1.1, sharp: true });   // brass ferrule, no guard
    f.bone('hand_n');
    B.grip(f, add(WN, [-4, -2]), EN, -Math.PI / 2, 20, '#d6aa86', { inline: true, shadow: '#b07e5c' });   // bare (the bone grip runs along the forearm through the palm, its butt hidden under the wrist)
    f.part(BF0([[5, -7.5], [10, -7.5], [10, 7.5], [5, 7.5]]), { fill: '#c0a060', shade: 0.35, inkW: 1, cast: false, sharp: true }); f.line(BF0([[6, -6], [6, 6]]), 1, '#e8d090', { op: 0.7, straight: true });   // the brass bolster ring where the blade leaves the fist
    { const c = add(WN, [-4, -2]);   // the hand the bloodiest part of the arm: dried over the knuckles and the back, wet in the creases, a run over the bolster onto the blade
      f.flat([add(c, [-14, -8]), add(c, [-2, -13]), add(c, [10, -11]), add(c, [14, -2]), add(c, [6, 4]), add(c, [-6, 2]), add(c, [-15, -1])], '#5a2414', { op: 0.55 });
      f.flat([add(c, [-4, -10]), add(c, [6, -9]), add(c, [9, -3]), add(c, [0, -2])], '#6a1a10', { op: 0.6 });
      for (const [p0, p1] of [[[2, -2], [12, 0]], [[0, 4], [11, 6]], [[-2, 9], [9, 11]]]) f.line([add(c, p0), add(c, p1)], 1.4, '#9a1e14', { op: 0.85 });
      f.flat([...BF0([[0, -4], [12, -3], [20, 1], [12, 3], [2, 2]])], '#7a160e', { op: 0.85 }); }
    scorch(f, add(WN, [-10, -8]), -0.4, 9, '#5a3a22'); // the burn on the sword hand
  } else {
    const bA = Math.atan2(518 - 396, 588 - 446), tip = [588, 518], gh = [444, 396];
    f.part(limb(gh, tip, 8.5, 2.5, { steps: 6, capK: 2 }), { fill: '#c6ccd2', shade: 0.35, inkW: 1.2, inkHeavy: 1.8 });
    f.line([lp(gh, tip, 0.05, 0), lp(gh, tip, 0.95, 0)], 0.8, '#eef2f5', { straight: true, op: 0.9 });
    for (const tt of [0.35, 0.6]) f.line([lp(gh, tip, tt, -2), lp(gh, tip, tt + 0.03, 3), lp(gh, tip, tt + 0.06, -1)], 1, '#5b4a2c', { op: 0.8, straight: true });
    G.rapierHilt(f, gh, bA, 19, '#7a746a', { only: 'back' });
    f.bone('hand_n');
    B.grip(f, add(WN, [-4, -2]), EN, -Math.PI / 2, 20, '#2a201a', { cuff: true, inline: true });
    f.bone('rapier');
    G.rapierHilt(f, gh, bA, 19, '#7a746a', { only: 'front' });
  }
  return f;
}
// ------------------------------------------------------------------ ELEMENTALIST (base: dirAC.js elementalist)
// the base's sign() is not exported, so the fire sign is drawn here exactly as the base draws it
function fireSign(f, fx, ink6) {
  const s = f.o.seed, X = (dx, dy) => [fx[0] + dx, fx[1] + dy];
  f.line([X(6, 30), X(0, 22), X(4, 14)], 1.4, '#3a2a40', { op: 0.6 });
  f.raw(`<circle cx="${fx[0]}" cy="${fx[1]}" r="46" fill="#ff9c3a" opacity="0.16" filter="url(#soft${s})"/>`);
  f.flat([X(-10, 26), X(-14, 4), X(-4, -20), X(2, -34), X(6, -14), X(14, 6), X(10, 26)], '#e0662a', { op: 0.95 });
  f.flat([X(-5, 24), X(-6, 6), X(0, -10), X(6, 8), X(5, 24)], '#ffd27a');
  for (const [dx, dy] of [[-8, -40], [10, -46], [2, -54]]) f.flat(ell(X(dx, dy), 2, 1.2, 0.6, 6), '#3a3030', { op: 0.7 });
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + Math.PI / 6 + i * Math.PI / 3, q = add(fx, [Math.cos(a) * 46, Math.sin(a) * 34 - 2]), r = i === 0 ? 5 : 3;
    if (i === 0) f.raw(`<circle cx="${q[0]}" cy="${q[1]}" r="9" fill="${ink6[i]}" opacity="0.3" filter="url(#soft${s})"/>`);
    f.flat(ell(q, r, r, 0, 8), ink6[i]);
  }
}
// a small course glyph in one ink: ring plus the course's stroke (used for the ward sigils and the hood's embroidery)
function glyph(f, c, r, col, k, w = 1.3, o = {}) {
  const e = ell(c, r, r, 0, 12); f.line(e.concat([e[0]]), w, col, o);
  const X = (dx, dy) => add(c, [dx * r, dy * r]);
  const m = [[[X(-0.5, 0.5), X(0, -0.6), X(0.5, 0.5)]], [[X(0, -0.7), X(0, 0.7)], [X(-0.6, 0), X(0.6, 0)]], [[X(-0.3, -0.7), X(0.2, -0.1), X(-0.2, 0.1), X(0.3, 0.7)]], [[X(-0.6, -0.1), X(-0.2, 0.2), X(0.2, -0.2), X(0.6, 0.1)]], [[X(-0.5, -0.5), X(0.5, 0.5)], [X(-0.1, 0.4), X(0.4, -0.1)]], [[X(-0.4, 0), X(0.4, 0)]]][k];
  for (const l of m) f.line(l, w * 0.85, col, Object.assign({ straight: true }, o));
}

// path: 'accumulator' | 'catalyst' | 'prismatic'
// ELEMENTALIST PATH LOOKS (revision pass, Dec 2026: each path changes at least two of headwear, body garment, back)
// MAGIC (Cole, Dec 16): "more magical, leaning into the fantasy side, still grounded and gritty". Every path carries the
// course light as part of real things: the attuned course faint in the eye, ink crept up the wrist veins with light under
// it, a chained grimoire whose pages glow along the fore-edge, the astrolabe ring's attuned sigil lit, the hem's sigil
// band holding its courses, frost needles and scorch worked into the wool. Small, soft, course-coloured; never an aura.
//   Accumulator  the road scholar who carries his stored Focus: a tall slumped felt hat, brim pinned up behind, chin
//                cord, a jay's feather and a course-paper in the band; the robe hitched into the belt at the front hip over
//                buckled leather gaiters; the hammered brass vessel on its frame, the Focus leaking light at its seams
//   Catalyst     the quick experimenter: shorn scalp inked with wards; a knee-length sleeveless dark scholar's gown over
//                a linen shirt, sleeves rolled off the inked forearms, the wards half-lit; gartered hose; a girdle book at
//                the belt so both hands are free; written course-slips torn loose and turning off the warding hand
//   Prismatic    the seer: a pointed hood with the six sigils lit round the face, one eye milky white; a hip-length
//                indigo-black mantle with a ragged hem hung with cut-glass prisms and brass tokens, closed by a horn toggle
function elementalist(path, seed, el = 'fire') {
  const f = new Fig(base(seed));
  const T = t => t + seed;
  const AC = path === 'accumulator', CA = path === 'catalyst', PR = path === 'prismatic';
  const H = 94;
  const wool = '#7c705d', woolD = '#5f5546', leather = '#4b3322', skin = '#c4a184', ink6 = ['#b8341f', '#8fb2c9', '#c9a43a', '#2f4f8f', '#7d9a3a', '#4b2a5c'];
  // MAGIC (Cole, Dec 16: "more magical, still grounded and gritty"): the course light comes out of real things (his skin,
  // the eye, the book's pages, the vessel's seams, the astrolabe ring), small, soft and course-coloured, never an aura
  const GLOW6 = ['#ff8a3a', '#bfe4f4', '#ffd86a', '#6a9ae0', '#a8d860', '#9a6ac8'], gcol = GLOW6[Math.max(0, COURSES.indexOf(el))];
  const glow = (c, r, col, op) => f.raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${col}" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);
  const glowLine = (pts, w, col, op) => f.raw(`<polyline points="${pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" filter="url(#soft${f.o.seed})"/>`);
  // ink crept up the veins of the wrist from years of casting: dark branching lines, the course light faint under them
  // a short iron chain: open links alternating with edge-on bars, hanging between two fixed points
  const chainRun = (a, b, sag) => {
    const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)), pt = t => add(lerp(a, b, t), [0, sag * 4 * t * (1 - t)]);
    for (let k = 0; k < n; k++) {
      const p = pt((k + 0.5) / n), q0 = pt(k / n), q1 = pt((k + 1) / n), ang = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]);
      if (k % 2) f.line([q0, q1], 2.6, '#2a2a28', { straight: true }), f.line([q0, q1], 1.2, '#7a7a72', { straight: true });
      else { const e = ell(p, 4, 2.4, ang, 10); f.line(e.concat([e[0]]), 1.6, '#2a2a28'); f.line(e.slice(5, 9), 0.8, '#9a9a90'); }
    }
  };
  const skinCA = '#d2ae8e';
  // a linen shirt sleeve rolled to just below the elbow: a soft off-white roll with its fold rings, narrower than the arm's
  // upper sleeve so it reads as cloth, not a plate cop
  const sleeveRoll = (a, b, col) => {
    f.part([lp(a, b, -0.06, 17), lp(a, b, 0.0, 19), lp(a, b, 0.13, 17), lp(a, b, 0.16, 15), lp(a, b, 0.16, -14), lp(a, b, 0.12, -16), lp(a, b, 0.0, -16), lp(a, b, -0.06, -14)], { fill: col, tex: T('weave'), texOp: 0.3, shade: 0.2, k: 0.6 });
    for (const t of [0.03, 0.08, 0.13]) f.line([lp(a, b, t - 0.01, 16), lp(a, b, t + 0.01, 0), lp(a, b, t, -15)], 1.1, '#6a5e48', { op: 0.75 });
  };
  const veins = (a, b, flip, tl = 0.42) => {
    const T2 = t => 1 - (1 - t) * (1 - tl) / 0.58;
    for (const [t0, o0, t1, o1, t2, o2] of [[1.0, 2, T2(0.7), 5 * flip, tl, 3 * flip], [0.96, -3, T2(0.78), -6 * flip, T2(0.6), -9 * flip]]) {
      const l = [lp(a, b, t0, o0), lp(a, b, t1, o1), lp(a, b, t2, o2)];
      glowLine(l, 3.2, gcol, 0.35); f.line(l, 1.1, '#2a2440', { op: 0.75 });
      f.line([l[1], lp(a, b, t1 - 0.12 * (1 - tl) / 0.58, o1 + 5 * flip)], 0.8, '#2a2440', { op: 0.6 });
    }
  };
  // the upper body turns about the hips: the Accumulator bowed forward under the vessel, the Catalyst drawn back
  const th = AC ? 0.28 : CA ? -0.1 : 0, Q = [266, 486];
  const R = p => add(Q, rot(sub(p, Q), th)), Rp = a => a.map(R);
  const N = AC ? add(R([312, 280]), [-4, 14]) : CA ? add(R([312, 280]), [-6, -8]) : R([312, 280]), C = AC ? add(R([256, 362]), [-30, -6]) : CA ? add(R([256, 362]), [24, 0]) : R([256, 362]), P = [266, 486];
  const S = B.spine(N, C, P, H);
  const SN = S.at(-0.25, 0.14), SF = S.at(0.42, 0.12);
  // the Catalyst: sign hand lifted to eye level, off hand thrown out from the body mid-ward, book clamped under the far arm
  const EN = CA ? [334, 366] : R([317, 395]), WN = CA ? [392, 286] : R([368, 318]);
  const EF = CA ? [346, 410] : R([350, 425]), WF = CA ? [418, 364] : R([396, 416]);
  const AF = [356, 752], AN = [214, 754], KF = [326, 628], KN = [228, 630], HF = S.at(0.3, 1.0), HN = S.at(-0.2, 1.0);
  const WB = S.at(0, 0.82), dW = S.T(0.82);
  const SG = CA ? add(WN, [26, -48]) : R([394, 270]), BK = CA ? [356, 522] : R([412, 410]);
  // path garments (revision pass, Dec 2026): the Accumulator hitches his robe up to mid-calf over gaitered legs for the
  // road; the Catalyst wears a knee-length sleeveless scholar's gown over a linen shirt; the Prismatic a floor cope
  const hk = AC ? (640 - 560) / 190 : CA ? (612 - 560) / 190 : 1, hy = (y, x = 250) => y <= 560 ? y : 560 + (y - 560) * hk * (AC ? 1.2 - 0.55 * Math.min(1, Math.max(0, (x - 200) / 210)) : 1), hp = q => [q[0], hy(q[1], q[0]), q[2]];   // Accumulator: the hem swags up toward the tuck at the front hip
  const gown = CA ? '#3a332c' : wool, linen = '#d8cfb8', linenD = '#b4a88e';
  const rotP = (q, c, a) => add(c, rot(sub(q, c), a));
  const AFr = CA ? rotP(AF, [AF[0] + 44 * 1.1, 788], 24 * Math.PI / 180) : AF;   // the Catalyst's front heel lifted, up on the toes

  f.joint('pelvis', P).joint('torso', S.at(0, 0.85), 'pelvis').joint('head', S.at(0.15, -0.05), 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('book', BK, CA ? 'torso' : 'hand_f'); // Catalyst: a girdle book hung from the belt, both hands free for the ward
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('sign', SG, 'hand_n');
  f.joint('thigh_f', HF, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HN, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('skirt', WB, 'pelvis').joint('satchel', [268, 568], 'torso');
  if (AC) f.joint('vessel', S.at(-0.7, 0.3), 'torso');

  // ---- Accumulator: the brass vessel rides high on the back, drawn first so the body and straps lie over it
  let VF = null;
  if (AC) {
    const ang = Math.PI / 2 + 0.3; // leaning forward with the bowed back, but nearer upright than the spine: it sits on the shoulders and the small of the back
    VF = frame(S.at(-1.0, 0.42), ang, 1); // local x runs down the back, local -y toward the body
    const brass = '#9c7c38', brassD = '#6e5626', verd = '#4f7a62';
    f.bone('vessel');
    // ash-wood carrying frame behind it
    for (const y of [-40, 40]) f.part(limb(VF([[-150, y]])[0], VF([[110, y * 0.9]])[0], 9, 9, { steps: 6 }), { fill: '#5a4630', tex: T('wood'), shade: 0.4, inkW: 1.2 });
    const prof = [[-150, 14], [-138, 20], [-122, 22], [-104, 40], [-80, 54], [-40, 60], [10, 60], [50, 54], [76, 46], [86, 48], [92, 40]];
    const body = [...prof.map(([x, y]) => [x, -y]), ...prof.slice().reverse().map(([x, y]) => [x, y])];
    f.part(VF(body), { fill: brass, shade: 0.42, tex: T('mottle'), texOp: 0.18, shadow: '#4a3a1a', k: 0.9 });
    // the brass's turned-away side and underside in shadow, so it reads round and heavy, not a flat yellow plank
    f.flat(VF([[-104, 26], [-40, 40], [10, 42], [50, 36], [86, 30], [92, 40], [50, 54], [10, 60], [-40, 60], [-80, 54], [-104, 40]]), '#3a2c12', { op: 0.5 });
    f.flat(VF([[-80, 10], [-40, 22], [10, 24], [60, 20], [86, 28], [50, 40], [10, 44], [-40, 42], [-90, 30]]), '#3a2c12', { op: 0.22 });
    // hammered brass: raised along riveted seams between the hoops, dimpled by the hammer
    f.line(VF([[-104, 6], [-40, 8], [10, 7], [76, 5]]), 1.4, brassD, { op: 0.8 });
    for (let k = 0; k < 9; k++) f.rivet(VF([[-96 + k * 20, 7]])[0], 1.6, '#d8bc70');
    for (let k = 0; k < 22; k++) { const x = -110 + f.r() * 190, y = -50 + f.r() * 100; f.line(VF([[x, y], [x + 4, y + 1.5]]), 1, f.r() < 0.5 ? '#e8d08a' : '#6a5224', { op: 0.55, straight: true }); }
    // iron hoops, a thin line of verdigris only where they bite the brass
    for (const x of [-78, -6, 62]) {
      f.part(VF([[x - 6, -61], [x + 6, -61], [x + 6, 61], [x - 6, 61]]).map((q, i) => i % 2 ? [...q, 1] : q), { fill: '#4a4438', shade: 0.4, inkW: 1.2, cast: false, sharp: true });
      for (let k = -2; k <= 2; k++) f.rivet(VF([[x, k * 22]])[0], 2.2, '#8a8a7a');
      f.line(VF([[x + 7, -56], [x + 7, 56]]), 1.3, verd, { op: 0.55 });
      // the stored Focus leaks where the hoops have sprung the seam: a hairline of course light along the edge
      glowLine(VF([[x - 7, -48], [x - 7, 4]]), 3, '#ffd890', 0.45); f.line(VF([[x - 7, -44], [x - 7, -6]]), 0.9, '#fff0c0', { op: 0.75 });
    }
    // the lit shoulder: one hard highlight from the upper left down the vessel's top, then a softer second
    f.line(VF([[-112, -36], [-80, -50], [-30, -56], [40, -52]]), 2.6, '#f4e2a4', { op: 0.85 });
    f.line(VF([[-70, -40], [-20, -44], [30, -42]]), 1.2, '#f4e2a4', { op: 0.45 });
    f.scratches(VF([[20, -30]])[0], 30, 8, '#f0dca0');
    // sight-glass let into the belly in a riveted bezel: the stored Focus turning inside, lit from within
    const sg = VF([[-50, -30], [24, -30], [24, -12], [-50, -12]]);
    f.part(VF([[-56, -36], [30, -36], [30, -6], [-56, -6]]), { fill: brassD, shade: 0.35, inkW: 1.3, sharp: true, cast: false, hatch: false });
    f.part(sg, { fill: '#2a2230', shade: 0.2, inkW: 1.4, sharp: true, cast: false, hatch: false });
    glow(VF([[-14, -21]])[0], 22, '#ffe2a0', 0.35);
    for (let k = 0; k < 6; k++) f.line(VF([[-46 + k * 2, -27 + k * 2.4], [-24 + k * 6, -14 - k * 1.4], [-4 + k * 4, -26 + k], [20, -16 - k * 1.6]]), 1.6, GLOW6[k], { op: 0.9 });
    f.line(VF([[-48, -27], [20, -27]]), 1, '#e8f0f4', { op: 0.6, straight: true });
    for (const q of VF([[-53, -33], [27, -33], [27, -9], [-53, -9]])) f.rivet(q, 2, '#c8b070');
    // neck, sealed stopper: a pewter cap under a waxed-leather cover tied down with cord
    f.part(VF([[-162, -20], [-146, -24], [-146, 24], [-162, 20]]), { fill: '#7a7c78', shade: 0.4, inkW: 1.3, tex: T('mottle'), texOp: 0.4 });
    f.part(VF([[-176, -14], [-162, -22], [-150, -26], [-150, 26], [-162, 22], [-176, 14]]), { fill: '#3a2c20', shade: 0.4, inkW: 1.1, cast: false, tex: T('mottle'), texOp: 0.4 });
    for (const x of [-156, -152]) f.line(VF([[x, -27], [x, 27]]), 1.6, '#8f7a52');
    f.line(VF([[-150, -24], [-150, 24]]), 2.2, '#3a2a1a');
    // fine arcs where the Focus bleeds at the stopper: hair-thin, pale, a few px long
    for (const [y0, s] of [[-30, -1], [28, 1]]) { const l = VF([[-150, y0], [-156, y0 + s * 6], [-150, y0 + s * 10], [-158, y0 + s * 16]]); glowLine(l, 3, '#bfe4f4', 0.5); f.line(l, 0.8, '#eef8ff', { op: 0.85, straight: true }); }
    // a stopcock near the foot, its key tied down
    f.part(VF([[56, -58], [70, -58], [70, -76], [62, -82], [56, -76]]), { fill: brassD, shade: 0.4, inkW: 1.2, cast: false });
    f.part(VF(ell([63, -84], 7, 4, 0, 8)), { fill: brass, shade: 0.4, inkW: 1, cast: false });
    f.flat(VF([[66, -78], [70, -86], [72, -96]]), '#3a2a1a', { op: 0.0 });
    // a drip of ink-dark residue run down from the stopper
    f.stroke(VF([[-140, 22], [-120, 30], [-100, 44], [-80, 52]]), 2.4, '#2a1a30', { op: 0.6 });
  }

  // far arm
  f.bone('upperarm_f');
  f.part(limb(SF, EF, 36, 30), { fill: CA ? linenD : woolD, tex: T('weave') });
  f.bone('foot_f');
  { const i0 = f.out.length; B.boot(f, AF, 1, 44, '#3d2d1f', { shaft: 0.3, toe: 1.15, strap: true });
    if (CA) { const g = f.out.splice(i0).join(''), tx = AF[0] + 44 * 1.1; f.raw(`<g transform="rotate(24 ${tx} 788)">${g}</g>`); } } // Catalyst: up on the toes of the front foot
  f.bone('foot_n');
  B.boot(f, AN, 1, 44, '#35271b', { shaft: 0.3, toe: 1.15 });
  if (AC || CA) {
    const hose = AC ? '#5a5040' : '#3e3430';
    for (const [hb, kb, ab, H0, K0, A0] of [['thigh_f', 'shin_f', 0, HF, KF, AFr], ['thigh_n', 'shin_n', 0, HN, KN, AN]]) {
      f.bone(hb); f.part(limb(H0, K0, 50, 34, { p: [[0.3, 0.15, 0.2]] }), { fill: hose, tex: T('weave'), texOp: 0.4 });
      // the shin: swells at the calf (behind, +offset), narrows to the ankle, a knee break at the top
      const shin = [lp(K0, A0, -0.04, 15), lp(K0, A0, 0.18, 19), lp(K0, A0, 0.36, 20), lp(K0, A0, 0.62, 14), lp(K0, A0, 0.86, 9), lp(K0, A0, 1.0, 9), lp(K0, A0, 1.0, -9), lp(K0, A0, 0.8, -9), lp(K0, A0, 0.45, -13), lp(K0, A0, 0.15, -15), lp(K0, A0, -0.04, -15)];
      f.bone(kb); f.part(shin, { fill: hose, tex: T('weave'), texOp: 0.4 });
      f.line([lp(K0, A0, 0.02, -13), lp(K0, A0, 0.06, -2), lp(K0, A0, 0.03, 8)], 1.3, '#1e1814', { op: 0.6 });   // the knee's crease
      if (AC) {   // leather gaiters for the road: shaped to the calf, buckled up the outer side, the stocking turned over the top
        const gt = [lp(K0, A0, 0.2, 21), lp(K0, A0, 0.36, 22), lp(K0, A0, 0.62, 16), lp(K0, A0, 0.86, 12), lp(K0, A0, 0.98, 13, 1), lp(K0, A0, 0.98, -12, 1), lp(K0, A0, 0.8, -11), lp(K0, A0, 0.45, -15), lp(K0, A0, 0.2, -17)];
        f.part(gt, { fill: '#5a3e28', tex: T('mottle'), shade: 0.4, inkW: 1.1 });
        f.line([lp(K0, A0, 0.3, 14), lp(K0, A0, 0.6, 10), lp(K0, A0, 0.9, 7)], 1.2, '#8a6a48', { op: 0.5 });   // the lit calf
        for (let k = 0; k < 4; k++) {   // straps across the shin, each to a small iron buckle on the outer face
          const t = 0.34 + k * 0.17, a = lp(K0, A0, t, -14 + k), b = lp(K0, A0, t + 0.02, 18 - k * 2);
          f.line([a, b], 3.4, '#2a1c12'); f.line([a, b], 2, '#4a3020');
          const bq = lp(K0, A0, t + 0.01, 2); f.part([add(bq, [-4, -3]), add(bq, [4, -3]), add(bq, [4, 3]), add(bq, [-4, 3])], { fill: '#5a5a54', shade: 0.3, inkW: 0.9, cast: false, sharp: true });
        }
        f.part([lp(K0, A0, 0.14, 19), lp(K0, A0, 0.2, 22), lp(K0, A0, 0.2, -17), lp(K0, A0, 0.13, -16)], { fill: '#6a5c48', tex: T('weave'), shade: 0.35, inkW: 1 });   // the stocking's turned top
      } else {
        // the garter: a band tied under the knee, its ends hanging
        f.line([lp(K0, A0, 0.12, 17), lp(K0, A0, 0.13, -15)], 3.4, INK); f.line([lp(K0, A0, 0.12, 17), lp(K0, A0, 0.13, -15)], 2.2, '#6e5c3e');
        const kq = lp(K0, A0, 0.13, -12); f.line([kq, add(kq, [-2, 12]), add(kq, [1, 18])], 1.6, '#6e5c3e'); f.line([kq, add(kq, [3, 10])], 1.4, '#6e5c3e');
        f.line([lp(K0, A0, 0.3, 12), lp(K0, A0, 0.6, 10), lp(K0, A0, 0.85, 6)], 1.1, '#6a5c56', { op: 0.6 });   // the lit calf
      }
    }
  }
  // robe
  const prof = [[-0.05, 0.36, 0.34], [0.08, 0.66, 0.5], [0.3, 0.7, 0.72], [0.6, 0.66, 0.72], [0.9, 0.78, 0.74]];
  const robe = [...S.shape(prof).slice(0, 5), [392, 560], ...[[418, 690], [408, 748, 1], [380, 740], [350, 756, 1], [310, 742], [270, 760, 1], [230, 744], [186, 758, 1], [168, 690]].map(hp), [184, 560], ...S.shape(prof).slice(5)];
  split(f, () => f.part(robe, { fill: gown, tex: T('weave'), texOp: 0.5 }), [['skirt', side(S.at(0, 0.66), dW)], ['torso', side(WB, mul(dW, -1))]]);
  f.bone('skirt');
  for (const [a, b2, c] of [[[300, 520], [320, 640], [312, 740]], [[250, 540], [232, 650], [236, 740]], [[350, 560], [378, 660], [386, 740]], [[205, 600], [198, 700], [192, 750]]]) f.line([a, b2, c].map(hp), 1.5, INK, { op: 0.65 });
  // the hem's sigil band: a dark dyed border with the six course sigils worked in it, each faintly holding its course
  f.flat([[176, 704], [404, 692], [408, 742], [172, 754]].map(hp), '#2a2018', { op: 0.55 });
  for (let i = 0; i < 6; i++) {
    const x = 194 + i * 37 + (AC || CA ? 8 - i * 3 : 0), y = hy(722 - (i % 2) * 6, x);
    const ring = ell([x, y], 8, 8, 0, 9).concat([ell([x, y], 8, 8, 0, 9)[0]]);
    glow([x, y], 9, GLOW6[i], 0.28);
    f.line(ring, 3.6, '#a89c84', { op: 0.35 });
    f.line(ring, 2, i === 5 ? '#5e3a74' : ink6[i], { op: 0.95 });
    f.line([[x - 6, y + 6], [x + 6, y - 6]], 1.6, i === 5 ? '#5e3a74' : ink6[i], { straight: true });
  }
  f.line([[180, 704], [400, 692]].map(hp), 1.4, '#2a2016', { op: 0.7 });
  f.line([[176, 742], [404, 730]].map(hp), 1.4, '#2a2016', { op: 0.7 });
  f.flat([[170, 742], [410, 730], [412, 750], [170, 760]].map(hp), '#1e160d', { op: 0.45 });
  // the six courses worked into the wool by years of casting: frost needles grown up the back of the skirt, ink runs
  // down the front from the belt, scorch at the hem
  {
    for (let k = 0; k < 16; k++) { const b0 = hp([186 + f.r() * 30, 600 + f.r() * 90]), a = -1.9 + (f.r() - 0.5) * 0.7, l = 6 + f.r() * 9; f.line([b0, add(b0, rot([l, 0], a))], 0.9, '#c8dce4', { op: 0.75, straight: true }); f.line([add(b0, rot([l * 0.5, 0], a)), add(b0, rot([l * 0.5, 0], a)).map((v, j) => v + (j ? -3 : 3))], 0.7, '#c8dce4', { op: 0.6, straight: true }); }
    glow(hp([200, 650]), 22, '#bfe4f4', 0.12);
  }
  for (const [x0, col, l] of [[330, ink6[3], 60], [346, ink6[5], 40], [318, ink6[3], 28]]) { const a = [x0, 548], b = [x0 + 3, 548 + l]; f.line([a, lerp(a, b, 0.5), b], 1.6, col, { op: 0.6 }); f.flat(ell(b, 2, 2.6, 0, 6), col, { op: 0.6 }); }
  for (const x of [230, 300, 372]) scorch(f, hp([x, 750]), -Math.PI / 2 + (f.r() - 0.5) * 0.6, 16, '#2a1a10');
  if (AC) {   // the skirt hitched up into the belt at the front, a fat roll of gathered wool over it
    f.part([S.at(0.2, 0.84), S.at(0.8, 0.8), S.at(0.9, 0.92), S.at(0.7, 1.02), S.at(0.3, 1.0)], { fill: woolD, tex: T('weave'), texOp: 0.5, shade: 0.45, k: 0.8 });
    for (const u of [0.38, 0.56, 0.72]) f.stroke([S.at(u, 0.84), S.at(u + 0.03, 0.98)], 1.8, '#241e14');
    // drag folds from the tuck: the skirt pulled up toward the front hip, the hem swagging up to it
    f.bone('skirt');
    for (const [p0, p1, p2] of [[S.at(0.7, 0.98), [372, 560], [392, 600]], [S.at(0.5, 1.0), [330, 570], [326, 616]], [S.at(0.3, 1.0), [286, 580], [262, 622]]]) f.stroke([p0, p1, p2], 2.2, '#241e14');
    f.line([[400, 586], [360, 600], [300, 614]], 1.2, '#a8987c', { op: 0.5 });
  }
  if (AC) for (const l of [[[220, 480], [206, 520], [200, 560]], [[330, 470], [346, 500], [360, 540]]]) f.stroke(l, 2.2, '#2a2016'); // the robe dragged tight across the bent back and hips

  f.bone('torso');
  const belt = [[-0.8, 0.775], [-0.4, 0.79], [0.0, 0.8], [0.4, 0.8], [0.76, 0.785], [0.76, 0.845], [0.4, 0.86], [0.0, 0.86], [-0.4, 0.85], [-0.81, 0.835]].map(([u, v]) => S.at(u, v));
  f.part(belt.map((q, i) => (i === 0 || i === 4 || i === 5 || i === 9) ? [...q, 1] : q), { fill: '#8a7552', shade: 0.4, tex: T('hatch'), texOp: 0.5, k: 0.6 });
  for (let i = 0; i < 14; i++) f.line([S.at(-0.76 + i * 0.11, 0.785), S.at(-0.71 + i * 0.11, 0.85)], 1, INK, { op: 0.55, straight: true });
  const kn = S.at(0.42, 0.83);
  f.part(ell(kn, 9, 8, 0.3, 10), { fill: '#7c6848', shade: 0.45, tex: T('hatch'), texOp: 0.5 });
  f.stroke([add(kn, [-2, 4]), add(kn, [-8, 40]), add(kn, [-4, 84])], 6, '#7c6848');
  f.stroke([add(kn, [3, 4]), add(kn, [8, 34]), add(kn, [12, 66])], 5.5, '#6e5c3e');
  for (const e of [add(kn, [-4, 84]), add(kn, [12, 66])]) for (let k = -1; k <= 1; k++) f.line([e, add(e, [k * 3, 9])], 1, '#8a7552');
  f.line([S.at(0.2, 0.84), [300, 560], [296, 600]], 2.2, '#8a7552');
  f.part(ell([296, 616], 16, 16, 0, 14), { fill: '#a5713a', shade: 0.5, inkW: 1.3 });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; f.part(ell(add([296, 616], [Math.cos(a) * 12, Math.sin(a) * 12]), 3, 3, 0, 6), { fill: ink6[i], shade: 0.3, inkW: 0.8 }); }
  f.part(ell([296, 616], 6, 6, 0, 8), { fill: '#6b4520', shade: 0.4, inkW: 1 });
  // the astrolabe ring holds whatever course he is attuned to: its matching sigil lit, the light caught on the copper
  { const i = Math.max(0, COURSES.indexOf(el)), a = i * Math.PI / 3, q = add([296, 616], [Math.cos(a) * 12, Math.sin(a) * 12]); glow(q, 9, gcol, 0.7); f.flat(ell(q, 1.6, 1.6, 0, 6), mix(gcol, '#fff', 0.6)); glow([296, 616], 20, gcol, 0.14); }
  // a charm on a thong from the belt: a folded course-paper sealed with green wax, the seal stamped with the toxin course
  if (!PR) { const k0 = S.at(0.1, 0.84), k1 = add(k0, [-4, 34]);
    f.line([k0, lerp(k0, k1, 0.5), k1], 1.4, '#3a2a1c');
    f.part([add(k1, [-9, -2]), add(k1, [8, -4]), add(k1, [10, 18]), add(k1, [-7, 20])], { fill: '#d4c49c', shade: 0.3, inkW: 1, cast: false, sharp: true });
    f.line([add(k1, [-6, 6]), add(k1, [6, 5])], 0.8, '#4a3a2a', { op: 0.7, straight: true }); f.line([add(k1, [-5, 12]), add(k1, [7, 11])], 0.8, '#4a3a2a', { op: 0.7, straight: true });
    f.part([add(k1, [-4, 0]), add(k1, [3, -3]), add(k1, [6, 3]), add(k1, [1, 7]), add(k1, [-5, 5])], { fill: '#4e6a2a', shade: 0.35, inkW: 0.9, cast: false }); }
  if (PR) {
    // the seer's mantle: a hip-length shoulder cape of indigo-black wool over the robe, its hood up, its hem cut ragged and
    // hung with what he scries by: cut-glass prisms and brass tokens on knotted cords; closed at the throat by a horn toggle
    f.bone('torso');
    const mC = '#2e2b36', mant = [S.at(0.44, -0.02), S.at(0.1, -0.14), S.at(-0.4, -0.12), S.at(-0.85, 0.0), S.at(-1.08, 0.22), S.at(-1.16, 0.5), [S.at(-1.12, 0.72)[0], S.at(-1.12, 0.72)[1], 1], S.at(-0.94, 0.66), [...S.at(-0.78, 0.76), 1], S.at(-0.6, 0.68), [...S.at(-0.36, 0.74), 1], S.at(-0.16, 0.66), [...S.at(0.06, 0.72), 1], S.at(0.26, 0.62), [...S.at(0.5, 0.66), 1], S.at(0.58, 0.42), S.at(0.56, 0.2)];
    f.part(mant, { fill: mC, tex: T('weave'), texOp: 0.5, shade: 0.3, k: 0.85 });
    for (const l of [[S.at(-0.6, -0.04), S.at(-0.84, 0.3), S.at(-0.92, 0.62)], [S.at(-0.3, -0.06), S.at(-0.46, 0.34), S.at(-0.6, 0.64)], [S.at(0.0, -0.06), S.at(-0.1, 0.3), S.at(-0.16, 0.62)], [S.at(0.3, 0.06), S.at(0.3, 0.36), S.at(0.26, 0.58)]]) f.stroke(l, 2, '#15121a');   // folds falling from the shoulder
    f.line([S.at(-0.5, -0.08), S.at(-0.9, 0.08), S.at(-1.08, 0.32)], 1.4, '#5a5668', { op: 0.6 });   // the lit shoulder
    // the six course sigils worked round the mantle's hem in couched thread, faintly holding their courses
    for (let k = 0; k < 6; k++) { const q = S.at(-0.98 + k * 0.28, 0.6 - (k % 2) * 0.02); glow(q, 7, GLOW6[k], 0.3); glyph(f, q, 5, ink6[k], k, 1.6); }
    // charms on knotted cords tied through the hem: cut-glass prisms (angular, pale, the light split along their edges)
    // and brass tokens
    for (const [u, v, len, kind, a] of [[-1.0, 0.7, 26, 'prism', 0.1], [-0.7, 0.72, 18, 'token', -0.05], [-0.42, 0.7, 30, 'prism', -0.1], [-0.12, 0.68, 22, 'prism', 0.08], [0.18, 0.66, 16, 'token', 0.0], [0.42, 0.64, 24, 'prism', -0.08]]) {
      const t0 = S.at(u, v), t1 = add(t0, [len * Math.sin(a), len]);
      f.line([t0, lerp(t0, t1, 0.5), t1], 1.1, '#3a3428'); f.flat(ell(t0, 1.8, 1.4, 0, 6), '#3a3428');
      if (kind === 'prism') {
        const P = frame(add(t1, [0, 9]), Math.PI / 2 + a, 1), pr = P([[-9, 0], [-5, -4], [7, -4], [11, 0], [7, 4], [-5, 4]]);
        glow(add(t1, [0, 9]), 9, '#e8f0ff', 0.35);
        f.part(pr, { fill: '#c8d8de', shade: 0.25, inkW: 1, cast: false, sharp: true, hatch: false });
        f.line(P([[-5, -4], [7, -4]]), 1, GLOW6[0], { op: 0.75, straight: true }); f.line(P([[-5, 0], [9, 0]]), 0.8, '#ffffff', { op: 0.8, straight: true }); f.line(P([[-5, 4], [7, 4]]), 1, GLOW6[3], { op: 0.75, straight: true });
        f.line(P([[7, -4], [11, 0], [7, 4]]), 0.9, GLOW6[2], { op: 0.7, straight: true });
      } else {
        const c = add(t1, [0, 5]); f.part([add(c, [-5, -5]), add(c, [5, -5]), add(c, [6, 3]), add(c, [0, 7]), add(c, [-6, 3])], { fill: '#9a7a3a', shade: 0.35, inkW: 1, cast: false, sharp: true });
        f.line([add(c, [-3, -1]), add(c, [3, 2])], 0.9, '#4a3a1a', { op: 0.8, straight: true });
      }
    }
    // the horn toggle closing it at the throat, its cord loop over the toggle
    { const m = S.at(0.5, 0.06); f.part([add(m, [-10, -3]), add(m, [10, -5]), add(m, [11, 1]), add(m, [-9, 3])], { fill: '#c8b896', shade: 0.35, inkW: 1.1, cast: false });
      f.line([add(m, [-4, -4]), add(m, [-12, -12]), add(m, [-2, -14]), add(m, [2, -4])], 1.4, '#3a3428'); }
  }
  const strap = [S.at(0.35, 0.05), S.at(-0.2, 0.4), S.at(-0.72, 0.8), [262, 540], [268, 568]];
  f.line(strap, 6, '#3a2618');
  f.line(strap, 1, '#7a5a3a', { op: 0.6, dash: '3 3' });
  f.bone('satchel');
  f.line([[176, 572], [180, 530], S.at(-0.86, 0.88)], 6, '#2e1e12');
  f.bone('torso');
  if (AC) {
    // the vessel's harness: two broad straps over the shoulders and one round the waist, buckled, biting into the wool
    const st = (pts, w) => { f.line(pts, w + 2.4, INK); f.line(pts, w, '#4a3020'); f.line(pts, 1, '#8a6a48', { op: 0.6, dash: '3 3' }); };
    st([VF([[-110, 40]])[0], S.at(-0.4, -0.08), S.at(0.1, -0.02), S.at(0.5, 0.14), S.at(0.55, 0.36), S.at(0.3, 0.55), S.at(-0.6, 0.58)], 8);
    st([VF([[60, 50]])[0], S.at(-0.8, 0.7), S.at(-0.2, 0.72), S.at(0.6, 0.7)], 7);
    for (const q of [S.at(0.53, 0.26), S.at(0.2, 0.71)]) { f.part(ell(q, 6, 7, 0, 8), { fill: '#6a6a60', shade: 0.4, inkW: 1.1, cast: false }); f.line([add(q, [-3, 0]), add(q, [3, 0])], 1.4, INK, { straight: true }); }
    for (const l of [[[0.1, 0.0], [0.05, 0.1]], [[0.45, 0.12], [0.36, 0.2]]]) f.stroke(l.map(([u, v]) => S.at(u, v)), 2, '#2a2016'); // wool bunched under the strap
  }
  const rk = R([212, 468]);
  f.part([add(rk, [-7, -6]), add(rk, [7, -9]), add(rk, [8, 4]), add(rk, [-6, 7])], { fill: '#8e1f17', shade: 0.4, inkW: 1.1, cast: false });
  f.part([add(rk, [-2, 4]), add(rk, [-10, 34]), add(rk, [-4, 38]), add(rk, [4, 6])], { fill: '#8e1f17', shade: 0.4, inkW: 1.1 });
  f.part([add(rk, [3, 4]), add(rk, [10, 26]), add(rk, [15, 24]), add(rk, [7, 3])], { fill: '#6e1610', shade: 0.4, inkW: 1.1 });
  f.bone('satchel');
  for (let i = 0; i < 4; i++) f.part(limb([172 + i * 14, 545 - i * 3], [184 + i * 12, 600], 13, 13, { steps: 4 }), { fill: '#d1c09a', shade: 0.4, inkW: 1.1 });
  f.part([[140, 570], [240, 566], [246, 650], [232, 666], [150, 668], [136, 650]].map(q => add(q, [22, 0])), { fill: leather, shade: 0.45, tex: T('mottle'), k: 0.6 });
  f.part([[136, 566], [244, 562], [240, 610], [190, 622], [140, 606]].map(q => add(q, [22, 0])), { fill: '#3e2a1b', shade: 0.4, k: 0.6 });
  f.rivet([212, 612], 3, '#a08a5a');
  f.part([[260, 562], [276, 562], [276, 578], [260, 578]], { fill: '#6a5a3a', shade: 0.3, inkW: 1, cast: false });
  f.bone('torso');
  f.line([S.at(-0.28, 0.85), S.at(-0.26, 0.92)], 1.2, '#2b2119');
  G.badge(f, S.at(-0.26, 0.92), 10, '#74777b', -0.06);
  f.bone('satchel');
  f.stitches([[168, 650], [258, 648]]);
  f.spatter([232, 640], 18, 6, '#2f4f8f');

  // hood: down on the back (base), or up over the coif with the six sigils worked round it (Prismatic)
  f.bone('torso');
  if (!PR && !CA) {
    f.part([S.at(-0.55, -0.12), S.at(-0.1, -0.16), S.at(0.45, -0.04), S.at(0.55, 0.14), S.at(0.3, 0.24), S.at(0.0, 0.2), S.at(-0.4, 0.34), S.at(-0.78, 0.3), S.at(-0.85, 0.1)], { fill: woolD, tex: T('weave'), k: 0.7 });
    f.stroke([S.at(-0.5, 0.0), S.at(-0.3, 0.12), S.at(-0.2, 0.28)], 2.2);
    f.stroke([S.at(0.0, -0.05), S.at(0.15, 0.08), S.at(0.25, 0.2)], 2);
  } else if (PR) {
    // the hood's fall over the shoulders, cut to sit under the up-turned hood
    f.part([S.at(-0.6, -0.04), S.at(0.0, -0.1), S.at(0.5, 0.0), S.at(0.6, 0.16), S.at(0.3, 0.26), S.at(0.0, 0.22), S.at(-0.4, 0.32), S.at(-0.8, 0.26), S.at(-0.85, 0.08)], { fill: '#34303e', tex: T('weave'), k: 0.7 });
    f.stroke([S.at(-0.5, 0.06), S.at(-0.3, 0.16), S.at(-0.2, 0.28)], 2.2);
  }
  const HC = AC ? add(R([338, 232]), [-4, 6]) : R([338, 232]), hA = CA ? 0.04 : 0.4 + th + (AC ? -0.06 : 0); // Catalyst: chin up, looking level along the arm at the sign
  const cF = frame(HC, hA, H);
  f.bone('head');
  if (PR) {
    // hood shell behind the head
    f.part(cF([[-0.7, 0.62], [-0.84, 0.0], [-0.84, -0.5], [-0.78, -0.86], [-0.62, -1.18, 1], [-0.34, -0.94], [0.2, -0.72], [0.46, -0.5], [0.42, -0.2], [0.0, 0.2], [-0.3, 0.66]]), { fill: '#2e2b36', tex: T('weave'), k: 0.8 });   // the pointed seer's hood, its peak slumped back
    f.stroke(cF([[-0.62, -1.1], [-0.56, -0.86], [-0.6, -0.6]]), 1.8, '#15121a'); f.line(cF([[-0.8, -0.5], [-0.76, -0.86], [-0.64, -1.12]]), 1.2, '#5a5668', { op: 0.6 });
  }
  f.part(limb(S.at(0.15, -0.05), add(HC, [-6, 28]), 26, 24), { fill: skin, shade: 0.5 });
  B.head(f, HC, H, hA, {
    skin, jaw: 0.92, chin: -0.01, nose: 1.12, hook: 0.3, mouth: CA ? 'grim' : 'set', squint: CA ? 0.0 : PR ? 0.2 : 0.05, browDown: CA ? -0.05 : -0.02, gaunt: true, age: true, glint: !PR,
    iris: PR ? '#b4b0a6' : '#2a1d10', eyeWhite: PR ? '#a89e8c' : undefined, hairCol: CA ? '#8d8272' : '#8a8170', beard: 'stubble', beardCol: '#6a6258', browCol: '#5a544a', noEar: !CA,
    hair: CA ? [[-0.44, 0.14], [-0.45, -0.12], [-0.4, -0.3], [-0.32, -0.36], [-0.3, -0.24], [-0.24, -0.12], [-0.2, -0.02], [-0.24, 0.08], [-0.32, 0.18]] : [[-0.42, 0.0], [-0.38, -0.36], [-0.14, -0.57], [0.14, -0.57], [0.33, -0.42], [0.31, -0.3], [0.12, -0.36], [0.0, -0.3], [-0.06, -0.12], [-0.04, 0.12], [-0.02, 0.36], [-0.12, 0.42], [-0.3, 0.36], [-0.42, 0.2]],
  });
  if (!CA) {
  f.line(cF([[-0.15, -0.55], [-0.2, -0.2], [-0.24, 0.3]]), 1.2, INK, { op: 0.6 });
  f.stitches(cF([[-0.13, -0.5], [-0.17, -0.2], [-0.21, 0.28]]), '#d8cbb0', 0.8);
  for (const l of [[[0.02, -0.33], [0.1, -0.24], [0.06, -0.14]], [[-0.02, -0.28], [0.04, -0.16], [0.0, -0.06]]]) f.line(cF(l), 1.1, '#9a948a', { op: 0.85 });
  f.flat(cF(ell([0.02, 0.2], 0.06, 0.05, 0.2, 8)), '#3a1d24', { op: 0.3 });
  f.stroke(cF([[-0.06, 0.38], [0.04, 0.52], [0.1, 0.6]]), 3.4, '#8a8170');
  f.stroke(cF([[0.08, 0.56], [0.06, 0.72], [0.0, 0.82]]), 3, '#7a7262');
  } else {
    // close-cropped scalp: stubble grain following the skull, a nick, the skull's planes showing through
    for (let i = 0; i < 60; i++) { const u = -0.4 + f.r() * 0.62, v = -0.5 + f.r() * 0.42; if (u * u * 1.6 + (v + 0.12) * (v + 0.12) > 0.17) continue; const q = cF([[u, v]])[0]; f.line([q, add(q, rot([2.2, 0], hA + 2.4 + u))], 0.8, '#2e2a24', { op: 0.7, straight: true }); }
    f.line(cF([[-0.36, -0.2], [-0.2, -0.44], [0.06, -0.5]]), 1, '#b8ac98', { op: 0.5 }); // lit crown
    f.line(cF([[-0.2, -0.3], [-0.14, -0.26]]), 1.2, '#7a3a2a', { op: 0.8 }); // razor nick
  }
  if (AC) {   // a broad-brimmed felt hat for the road over the coif, its brim dipping with the bowed head
    // a tall soft felt crown slumped forward, the brim turned up at the back and pinned there, a cord under the chin so
    // it stays on the bowed head; course-papers and a jay's feather pushed into the band
    const felt = '#4a4034';
    f.part(cF([[-0.34, -0.36], [-0.62, -0.44], [-0.74, -0.62], [-0.58, -0.6], [-0.34, -0.5]]), { fill: mix(felt, '#000', 0.25), tex: T('mottle'), texOp: 0.4, shade: 0.3, k: 0.8 });   // the brim turned up behind
    f.part(cF([[-0.3, -0.4], [0.2, -0.44], [0.62, -0.42], [0.86, -0.34], [0.6, -0.27], [0.1, -0.28], [-0.32, -0.32]]), { fill: mix(felt, '#000', 0.15), tex: T('mottle'), texOp: 0.4, shade: 0.35, k: 0.9 });   // the brim in front
    f.part(cF([[-0.36, -0.4], [-0.42, -0.62], [-0.38, -0.88], [-0.2, -1.04], [0.06, -1.02], [0.2, -0.9], [0.18, -0.74], [0.28, -0.6], [0.3, -0.42]]), { fill: felt, tex: T('mottle'), texOp: 0.4, shade: 0.4, k: 0.9 });   // the crown
    f.stroke(cF([[-0.14, -1.0], [-0.1, -0.84], [-0.16, -0.66]]), 1.6, '#2a2218');   // its slump and dents
    f.stroke(cF([[0.16, -0.86], [0.06, -0.78]]), 1.4, '#2a2218');
    f.part(cF([[-0.38, -0.4], [0.31, -0.41], [0.29, -0.5], [-0.4, -0.5]]), { fill: '#3a2a1c', shade: 0.35, inkW: 1, cast: false });   // its band
    f.line(cF([[-0.3, -0.31], [0.1, -0.3], [0.6, -0.29], [0.84, -0.34]]), 1.4, '#6a5c48', { op: 0.7 });   // the brim's lit near edge
    f.line(cF([[-0.56, -0.5], [-0.5, -0.56]]), 2, '#8a8a80', { straight: true });   // the pin holding the turned-up back
    f.line(cF([[-0.2, -0.46], [-0.34, -0.9], [-0.4, -1.08]]), 1.6, '#2a3a5a');   // a jay's feather in the band
    for (let k = 0; k < 4; k++) f.line(cF([[-0.27 - k * 0.03, -0.62 - k * 0.1], [-0.2 - k * 0.03, -0.66 - k * 0.1]]), 1.2, k % 2 ? '#6a9ad0' : '#1e2030', { straight: true });
    f.part(cF([[0.0, -0.44], [0.1, -0.66], [0.2, -0.64], [0.14, -0.44]]), { fill: '#d8c8a0', shade: 0.25, inkW: 0.9, cast: false });   // a course-paper tucked in the band
    for (let k = 0; k < 3; k++) f.line(cF([[0.06 + k * 0.025, -0.5], [0.09 + k * 0.025, -0.62]]), 0.9, ink6[3], { op: 0.85, straight: true });   // written over, no ring
    // the chin cord: from the band behind the ear, down the cheek and under the jaw
    f.line(cF([[-0.3, -0.38], [-0.22, 0.0], [-0.06, 0.4], [0.12, 0.6]]), 1.3, '#3a2a1c', { op: 0.9 });
  }
  if (!PR) {   // the attuned course burning faintly in the eye: a pinpoint in the iris and a little light on the lid
    glow(cF([[0.135, -0.058]])[0], 6, gcol, 0.6);
    f.flat(cF(ell([0.136, -0.057], 0.011, 0.008, 0, 6)), mix(gcol, '#fff', 0.45), { op: 0.9 });
  }
  f.flat(cF(ell([0.12, 0.03], 0.07, 0.025, 0.1, 8)), '#3a1d24', { op: 0.35 });
  f.line(cF([[0.08, 0.13], [0.2, 0.17]]), 2, '#2f4f8f', { op: 0.7 });
  if (PR) {
    // the clouded eye: a milky film over the iris, the lid hanging lower over it; small, under the brow
    // milky white over the whole eye, no pupil, a faint split-light sheen on it: it shows as a pale spot even small
    glow(cF([[0.134, -0.056]])[0], 6, '#e8f0ff', 0.45);
    f.flat(cF(ell([0.134, -0.056], 0.03, 0.017, 0, 10)), '#e2e8ea', { op: 0.95 });
    f.line(cF([[0.112, -0.062], [0.15, -0.05]]), 0.8, GLOW6[1], { op: 0.7, straight: true }); f.line(cF([[0.118, -0.05], [0.152, -0.044]]), 0.7, GLOW6[2], { op: 0.55, straight: true });
    f.line(cF([[0.1, -0.072], [0.134, -0.078], [0.168, -0.068]]), 1.3, INK, { op: 0.9 });
  }
  if (CA) {
    // ward sigils inked on the face: a ring-and-bar on the brow, three ticks under the eye, a line down the jaw
    // a chain of wards from the temple up over the scalp, and down the side of the neck to the collar
    const chainS = [[0.1, -0.3], [-0.02, -0.4], [-0.16, -0.46], [-0.3, -0.38]], ch = cF(chainS);
    f.line(ch, 1.3, '#4b2a5c', { op: 0.9 });
    ch.forEach((c, k) => glyph(f, c, 5.2, ink6[[5, 0, 3, 1][k]], [5, 0, 3, 1][k], 1.8));
    const n0 = cF([[-0.12, 0.3]])[0], n1 = S.at(0.12, -0.02), nk = [n0, lerp(n0, n1, 0.5), n1];
    f.line(nk, 1.3, '#4b2a5c', { op: 0.9 });
    glyph(f, lerp(n0, n1, 0.2), 4.6, ink6[4], 4, 1.6); glyph(f, lerp(n0, n1, 0.65), 4.6, ink6[2], 2, 1.6);
    for (let k = 0; k < 3; k++) f.line(cF([[0.08 + k * 0.05, 0.04], [0.1 + k * 0.05, 0.1]]), 1.3, ink6[3], { straight: true });
    f.line(cF([[-0.08, 0.14], [-0.04, 0.3], [0.06, 0.42]]), 1.3, ink6[4], { op: 0.9 });
    f.flat(cF(ell([0.24, 0.0], 0.02, 0.015, 0, 6)), '#d8e4ea', { op: 0.6 }); // a bead of sweat
  }
  if (CA) {
    // no hood: the gown's neck stands open over the shirt, its collar a band of pale linen
    f.bone('torso');
    f.part([S.at(-0.36, -0.08), S.at(0.1, -0.11), S.at(0.48, -0.03), S.at(0.49, 0.02), S.at(0.1, -0.05), S.at(-0.35, -0.03)], { fill: linen, tex: T('weave'), shade: 0.3, inkW: 1, hatch: false });
    f.line([S.at(0.5, 0.06), S.at(0.3, 0.2), S.at(0.12, 0.36)], 2.2, '#1e1814');   // the gown's open front edge
    f.line([S.at(-0.36, 0.0), S.at(0.08, -0.04), S.at(0.46, 0.04)], 0.9, '#8a7e66', { op: 0.7 });
    f.bone('head');
  }
  if (PR) {
    // hood front: deep shadow inside, then the rim framing the face
    f.flat(cF([[-0.3, -0.44], [-0.06, -0.52], [0.24, -0.46], [0.36, -0.34], [0.12, -0.38], [-0.14, -0.34], [-0.22, 0.0], [-0.18, 0.36], [-0.32, 0.42], [-0.38, 0.0]]), '#120e0c', { op: 0.85 });
    const rim = [[0.52, -0.32, 1], [0.46, -0.52], [0.2, -0.74], [-0.22, -0.78], [-0.62, -0.54], [-0.78, 0.0], [-0.74, 0.52], [-0.62, 0.92], [-0.2, 1.02], [0.2, 0.88], [0.32, 0.7, 1], [0.16, 0.62], [-0.08, 0.5], [-0.22, 0.3], [-0.28, 0.0], [-0.24, -0.32], [-0.08, -0.5], [0.14, -0.52], [0.36, -0.4]];
    f.part(cF(rim), { fill: '#3a3644', tex: T('weave'), texOp: 0.5, shadow: '#1a1820' });
    for (const l of [[[0.1, 0.72], [-0.1, 0.84], [-0.4, 0.86]], [[-0.3, 0.5], [-0.5, 0.62], [-0.56, 0.84]], [[-0.66, -0.2], [-0.7, 0.1], [-0.66, 0.4]]]) f.stroke(cF(l), 2, '#2a2418');
    // six course sigils embroidered in a ring round the face, linked by a couched thread: a halo of the Courses
    const hc = [0.0, -0.02], hr = 0.56, angs = [-62, -98, -134, -170, -206, -242];
    const arc = []; for (let a = -50; a >= -254; a -= 8) arc.push(cF([[hc[0] + Math.cos(a * Math.PI / 180) * hr, hc[1] + Math.sin(a * Math.PI / 180) * hr * 1.08]])[0]);
    f.line(arc, 2.6, '#3a3022', { op: 0.6 }); f.line(arc, 1.4, '#b8ab8a', { dash: '2 1.6' });
    angs.forEach((a, k) => {
      const c = cF([[hc[0] + Math.cos(a * Math.PI / 180) * hr, hc[1] + Math.sin(a * Math.PI / 180) * hr * 1.08]])[0];
      f.part(ell(c, 8.5, 8.5, 0, 14), { fill: '#24212c', shade: 0.3, inkW: 1, inkHeavy: 1.2, cast: false, hatch: false });
      glow(c, 11, GLOW6[k], 0.5);   // each sigil holds its course: lit from the thread, not a halo round the head
      glyph(f, c, 6.2, k === 5 ? '#7a4a96' : ink6[k], k, 2.2);
      glyph(f, add(c, [-0.6, -0.6]), 6.2, mix(ink6[k], '#fff', 0.35), k, 0.7, { op: 0.7 }); // the thread's sheen
    });
  }

  // far forearm and the book
  if (CA) {
    // a girdle book: the leather wrapper runs on past the boards into a tail knotted under the belt, so the book hangs
    // upside down at the front hip and swings up to be read; both hands stay free for the ward
    f.bone('book');
    const BKF = frame(BK, -0.12, 1), kt = S.at(0.6, 0.82);
    const tail = [BKF([[-6, -30]])[0], lerp(BKF([[0, -34]])[0], kt, 0.5), kt];
    f.line(tail, 9, INK); f.line(tail, 6.6, '#4a2c1c'); f.line(tail.map(q => add(q, [1.5, 0])), 1, '#7a5238', { op: 0.6 });
    f.part(BKF([[-22, -28], [-8, -34], [10, -34], [24, -28], [22, 30], [-20, 32]]), { fill: '#4a2c1c', tex: T('mottle'), shade: 0.4, k: 0.7 });   // the wrapper
    f.part(BKF([[-18, -24], [18, -26], [20, 26], [-16, 28]]), { fill: '#5a321e', sharp: true, tex: T('mottle'), shade: 0.4 });   // the board under it
    f.part(BKF([[20, -26], [26, -24], [28, 24], [20, 26]]), { fill: '#dccaa0', sharp: true, shade: 0.25, inkW: 1 });   // the fore-edge
    glowLine(BKF([[24, -20], [25, 20]]), 6, mix(gcol, '#fff4d0', 0.5), 0.55); f.line(BKF([[24, -18], [25, 18]]), 1, '#fff4d0', { op: 0.8, straight: true });
    for (const [x, y] of [[-14, -20], [14, -22], [16, 22], [-12, 24]]) { const q = BKF([[x, y]])[0]; f.part([add(q, [0, -4]), add(q, [3, 0]), add(q, [0, 4]), add(q, [-3, 0])], { fill: '#6a6a62', shade: 0.3, inkW: 0.8, cast: false, sharp: true }); }   // iron corner bosses
    f.line(BKF([[-2, -22], [-1, 22]]), 1, '#2a120a', { op: 0.6, straight: true });
    f.part([add(kt, [-6, -4]), add(kt, [6, -6]), add(kt, [8, 4]), add(kt, [-5, 6])], { fill: '#4a2c1c', shade: 0.4, inkW: 1.1, cast: false });   // the knot over the belt
  }
  f.bone('forearm_f');
  if (CA) {
    // sleeve shoved up to the elbow: a thick roll of wool, then the bare thin forearm written over with wards
    // (diagonal limbs: low shade, or the part shader throws the whole forearm into shadow and it reads as cloth)
    f.part([lp(EF, WF, 0.0, 14), lp(EF, WF, 0.3, 16), lp(EF, WF, 0.7, 11), lp(EF, WF, 1.0, 9), lp(EF, WF, 1.0, -9), lp(EF, WF, 0.6, -11), lp(EF, WF, 0.25, -13), lp(EF, WF, 0.0, -13)], { fill: skinCA, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
    f.part(limb(lp(EF, WF, 0.72), add(WF, [2, -1]), 18, 17), { fill: mix(skinCA, '#2f4f8f', 0.22), shade: 0.16, tex: T('mottle'), cast: false });
    for (let k = 0; k < 3; k++) { const c = lp(EF, WF, 0.26 + k * 0.17, k % 2 ? -2 : 2), i = (k * 2) % 6; glow(c, 8, GLOW6[i], 0.45); glyph(f, c, 5.4, ink6[i], i, 1.8); }
    f.line([lp(EF, WF, 0.14, 10), lp(EF, WF, 0.6, 9)], 1, ink6[5], { op: 0.8 });
    veins(EF, WF, -1, 0.5);
    sleeveRoll(EF, WF, linenD);
  } else {
    f.part(limb(EF, WF, 32, 24, { folds: [[0.3, 'q', 0.25]] }), { fill: woolD, tex: T('weave') });
    f.part(limb(lp(EF, WF, 0.7), add(WF, [2, -1]), 18, 16), { fill: mix(skin, '#2f4f8f', 0.25), shade: 0.45, tex: T('mottle'), cast: false });
  }
  const sT = R([420, 312]), sB = R([432, 398]);
  if (!CA) {
  f.bone('book');
  const cT = R([380, 322]), cB = R([390, 406]);
  f.part(Rp([[360, 330], [374, 324], [384, 408], [370, 412]]), { fill: '#3a1a10', sharp: true, inkW: 1.3 });
  f.part(Rp([[372, 324], [384, 320], [394, 406], [382, 408]]), { fill: '#dccaa0', sharp: true, shade: 0.25, inkW: 1.2 });
  for (let k = 1; k < 4; k++) f.line(Rp([[372 + k * 3, 324 - k], [382 + k * 3, 408 - k * 0.5]]), 0.8, '#7a6a48', { op: 0.75, straight: true });
  f.part(Rp([[374, 318], [416, 308], [422, 314], [384, 322]]), { fill: '#e4d6b0', sharp: true, shade: 0.2, inkW: 1.1 });
  f.part([cT, sT, sB, cB], { fill: '#5a2a1c', sharp: true, tex: T('mottle'), shade: 0.4 });
  f.line(Rp([add([380, 322], [6, 6]), add([420, 312], [-6, 6]), add([432, 398], [-6, -6]), add([390, 406], [6, -6]), add([380, 322], [6, 6])]), 1.1, '#2a120a', { straight: true, op: 0.8 });
  { const m = lerp(lerp(cT, sT, 0.5), lerp(cB, sB, 0.5), 0.5), u = rot([0, -13], th), v = rot([9, 0], th);   // an iron lozenge boss on the cover, angular so it never reads as an eye
    f.part([add(m, u), add(m, v), sub(m, u), sub(m, v)], { fill: '#5a5a54', shade: 0.35, inkW: 1.1, cast: false, sharp: true });
    f.line([add(m, u), sub(m, u)], 0.9, '#2a2a28', { op: 0.7, straight: true }); }
  // the pages lit from inside: the grimoire is working, a thin warm light along the fore-edge
  glowLine(Rp([[378, 326], [388, 404]]), 7, mix(gcol, '#fff4d0', 0.5), 0.55);
  f.line(Rp([[379, 330], [388, 400]]), 1.2, '#fff4d0', { op: 0.8, straight: true });
  for (const [c0, sg] of [[[380, 322], 1], [[390, 406], -1]]) f.part(Rp([c0, add(c0, [10, -2]), add(c0, [11, sg * 10]), add(c0, [1, sg * 12])]), { fill: '#6e6a62', sharp: true, inkW: 1 });
  f.part(Rp([[420, 312], [430, 314], [442, 396], [432, 398]]), { fill: '#4a2216', sharp: true, shade: 0.35, inkW: 1.3 });
  for (let k = 0; k < 4; k++) { const a = lerp([420, 312], [432, 398], 0.15 + k * 0.23); f.line(Rp([a, add(a, [11, 1])]), 2.4, '#2a120a', { straight: true }); }
  f.line(Rp([[386, 322], [380, 352], [386, 376], [380, 398]]), 2, '#b8341f');
  f.part(Rp([[384, 318], [396, 284], [410, 278], [404, 314]]), { fill: '#e6d9b8', shade: 0.3, inkW: 1 });
  // a grimoire is never set down: chained from an iron staple at its foot to a hook on the belt
  { const st = R([388, 410]), hk2 = S.at(0.55, 0.82);
    f.line([add(st, [-3, -2]), add(st, [-3, 4]), add(st, [3, 4]), add(st, [3, -2])], 1.8, '#3a3a36');
    chainRun(add(st, [0, 4]), add(hk2, [0, -2]), 14);
    f.line([add(hk2, [-3, -6]), add(hk2, [-3, 0]), add(hk2, [1, 2])], 2, '#3a3a36'); }
  }
  f.bone('hand_f');
  if (CA) B.hand(f, WF, -0.85, 21, mix(skin, '#2f4f8f', 0.15), { spread: 0.85, curl: 0.12, fingerCols: [mix(skin, ink6[5], 0.4), mix(skin, ink6[4], 0.4), mix(skin, ink6[3], 0.4), mix(skin, ink6[2], 0.4)], tipCols: [ink6[5], ink6[4], ink6[3], ink6[2]], thumbTip: ink6[1] }); // thrown out mid-ward, fingers splayed
  else B.hand(f, R([412, 414]), -0.22 + th, 20, skin, { spread: 0.15, curl: -0.55, tipCols: [ink6[3], ink6[4], ink6[5], ink6[5]] });
  if (CA) {
    // the ward he is throwing: three written course-slips torn loose and turning in the air off the splayed fingers,
    // each lit at its written sigil (no rings: the slips' marks are strokes, so nothing reads as an eye)
    for (const [dx, dy, a, i] of [[30, -36, 0.5, 3], [44, 4, -0.4, 4], [24, 34, 0.9, 1]]) {
      const c = add(WF, [dx, dy]), P = frame(c, a, 1), cu = (f.r() - 0.5) * 4;
      glow(c, 10, GLOW6[i], 0.4);
      f.part(P([[-7, -9], [6, -10 + cu], [8, 9], [-6, 10 - cu]]), { fill: '#d8c8a0', shade: 0.2, inkW: 1, cast: false, k: 0.6 });
      f.line(P([[-4, -5], [0, -2], [-2, 2], [3, 5]]), 1.3, ink6[i], { straight: true }); f.line(P([[-4, 6], [4, 4]]), 0.9, '#4a3a2a', { op: 0.6, straight: true });
      f.line(P([[-7, 10 - cu], [-9, 13], [-5, 14]]), 0.8, '#6a5a40', { op: 0.6 });   // its torn edge
    }
  }

  // near arm
  f.bone('upperarm_n');
  f.part(limb(SN, EN, 40, 36, { p: [[0.5, 0.18, 0.2]], q: [[0.3, 0.1, 0.2]], folds: [[0.85, 'q', 0.3], [0.45, 'p', 0.2]] }), { fill: CA ? linen : wool, tex: T('weave'), shade: CA ? 0.25 : undefined });
  if (CA) {   // the gown's armhole: its shoulder seam lies over the top of the arm, the shirt sleeve billows out below it
    f.part([lp(SN, EN, -0.1, 22), lp(SN, EN, -0.14, 0), lp(SN, EN, -0.08, -20), lp(SN, EN, 0.08, -21), lp(SN, EN, 0.16, -8), lp(SN, EN, 0.13, 6), lp(SN, EN, 0.06, 20)], { fill: gown, tex: T('weave'), shade: 0.3, k: 0.7 });
    f.line([lp(SN, EN, 0.08, -21), lp(SN, EN, 0.16, -8), lp(SN, EN, 0.13, 6), lp(SN, EN, 0.06, 20)], 1.4, '#a89c82', { op: 0.4 });
    for (const [t, o] of [[0.32, -14], [0.5, -16], [0.68, -12]]) f.line([lp(SN, EN, t, o), lp(SN, EN, t + 0.1, o + 10), lp(SN, EN, t + 0.12, o + 22)], 1.3, '#8a7e66', { op: 0.75 });   // soft folds in the linen
  }
  f.stroke([lp(SN, EN, 0.6, -14), lp(SN, EN, 0.72, -2), lp(SN, EN, 0.86, 8)], 2);
  f.bone('forearm_n');
  if (CA) {
    // bare forearm with the ward sigils written up it in all six inks; the rolled sleeve sits at the elbow
    f.part([lp(EN, WN, 0.0, 15), lp(EN, WN, 0.3, 17), lp(EN, WN, 0.7, 12), lp(EN, WN, 1.0, 9), lp(EN, WN, 1.0, -9), lp(EN, WN, 0.6, -11), lp(EN, WN, 0.25, -14), lp(EN, WN, 0.0, -14)], { fill: skinCA, shade: 0.16, tex: T('mottle'), texOp: 0.25 });
    f.line([lp(EN, WN, 0.15, -8), lp(EN, WN, 0.8, -6)], 1, mix(skinCA, '#000', 0.4), { op: 0.5 }); // the ulna's edge
    for (let k = 0; k < 4; k++) { const c = lp(EN, WN, 0.22 + k * 0.16, k % 2 ? 3 : -2); glow(c, 8, GLOW6[k + 1], 0.45); glyph(f, c, 5.6, ink6[k + 1], k + 1, 1.9); }
    f.line([lp(EN, WN, 0.1, 9), lp(EN, WN, 0.5, 10), lp(EN, WN, 0.9, 8)], 1.1, ink6[0], { op: 0.9 });
    f.line([lp(EN, WN, 0.12, -10), lp(EN, WN, 0.72, -9)], 1, ink6[5], { op: 0.85, dash: '4 2' });
    f.part(limb(lp(EN, WN, 0.84), WN, 17, 16), { fill: mix(skinCA, '#2f4f8f', 0.3), shade: 0.16, tex: T('mottle'), cast: false });
    veins(EN, WN, 1, 0.5);
    sleeveRoll(EN, WN, linen);
  } else {
    const sleeve = [lp(EN, WN, -0.08, 18), lp(EN, WN, 0.4, 19), lp(EN, WN, 0.78, 21), [WN[0] - 10, WN[1] - 20, 1], [WN[0] - 4, WN[1] + 4], [WN[0] - 14, WN[1] + 36], [WN[0] - 26, WN[1] + 66, 1], [WN[0] - 52, WN[1] + 72], [EN[0] + 26, EN[1] + 44], [EN[0] - 2, EN[1] + 20], lp(EN, WN, -0.12, -14)];
    f.part(sleeve, { fill: wool, tex: T('weave'), k: 0.8 });
    f.flat([[WN[0] - 10, WN[1] - 16], [WN[0] - 5, WN[1] + 4], [WN[0] - 14, WN[1] + 32], [WN[0] - 20, WN[1] + 10]], '#1a1410', { op: 0.85 });
    f.stroke([[EN[0] + 20, EN[1] + 12], [EN[0] + 46, EN[1] + 40], [WN[0] - 40, WN[1] + 62]], 2.2);
    f.stroke([[EN[0] + 40, EN[1] + 4], [WN[0] - 36, WN[1] + 22], [WN[0] - 28, WN[1] + 50]], 1.8);
    f.line([[WN[0] - 50, WN[1] + 70], [WN[0] - 28, WN[1] + 64]], 1, '#cfc3a8', { op: 0.5, dash: '2 2' });
    f.flat(ell([WN[0] - 30, WN[1] + 46], 7, 4, 0.4, 8), '#2f4f8f', { op: 0.5 });
    f.part(limb(lp(EN, WN, 0.82), WN, 20, 18), { fill: mix(skin, '#2f4f8f', 0.35), shade: 0.45, tex: T('mottle'), cast: false });
    veins(EN, WN, 1, 0.84);
  }
  f.bone('sign');
  if (el === 'fire') fireSign(f, SG, ink6); else sign(f, SG, el, ink6); // the attuned course (data/rigs_li variants)
  f.bone('hand_n');
  B.hand(f, WN, CA ? -0.95 : -0.78 + th, 24, skin, { spread: CA ? 0.75 : 0.45, curl: CA ? 0.3 : 0.5, fingerCols: [mix(skin, ink6[0], 0.5), mix(skin, ink6[1], 0.5), mix(skin, ink6[2], 0.5), mix(skin, ink6[3], 0.5)], tipCols: [ink6[0], ink6[1], ink6[2], ink6[3]], thumbTip: ink6[4] });
  return f;
}

const PATHS = [
  ['bulwark', 'last_bastion', 'The Last Bastion', bulwark, 7100],
  ['bulwark', 'ironwarden', 'The Ironwarden', bulwark, 7101],
  ['bulwark', 'thornguard', 'The Thornguard', bulwark, 7102],
  ['duelist', 'bladedancer', 'The Bladedancer', duelist, 7103],
  ['duelist', 'executioner', 'The Executioner', duelist, 7104],
  ['duelist', 'bloodletter', 'The Bloodletter', duelist, 7105],
  // the Elementalist's paths are the owner's picks from the Dec 16 concepts, built in hero_elementalist_X.js concept():
  // Accumulator = the charge-porter, Catalyst = the living ward, Prismatic = the star-gazer (elementalist() above is retired)
  ['elementalist', 'accumulator', 'The Accumulator', (p, s, el) => require('./hero_elementalist_X').concept('porter', s, el), 7120],
  ['elementalist', 'catalyst', 'The Catalyst', (p, s, el) => require('./hero_elementalist_X').concept('ward', s, el), 7122],
  ['elementalist', 'prismatic', 'The Prismatic', (p, s, el) => require('./hero_elementalist_X').concept('stars', s, el), 7125],
];

module.exports = {
  heroes: PATHS.map(([calling, path, name, fn, seed]) => ({ key: `${calling}_${path}`, name, tier: 'human', w: 600, h: 820, flip: false, build: () => fn(path, seed) })),
  // each Elementalist path attuned to the other five courses: only the sign differs (imported as layer variants)
  signs: PATHS.filter(p => p[0] === 'elementalist').flatMap(([calling, path, name, fn, seed]) => COURSES.filter(el => el !== 'fire').map(el =>
    ({ key: `${calling}_${path}_${el}`, name, tier: 'human', w: 600, h: 820, flip: false, build: () => fn(path, seed, el) }))),
  along, rope, ropeEnd, icicle, icicles, rime, frostDust, barb, leadPatch, glyph, fireSign, scorch,
};
