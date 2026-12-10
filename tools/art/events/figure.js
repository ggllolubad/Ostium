'use strict';
// Posed people for event plates (review of 2026-12-10: "the people are cones and mannequins"). A figure is a skeleton
// of joints placed on the plate (head, neck, pelvis, both shoulders, elbows, hands, hips, knees and feet), dressed in
// a tunic or a robe, a hood or a hat, with hands that open, grip, beg or hang. The gesture comes from the joints, so a
// figure can stand, slump, kneel, lie, hang or lean over a table; the clothes follow the limbs.
//
// Shading: every form takes a crescent shadow (the form minus a copy of itself moved toward the light), so the edge
// between light and shadow follows the form's own curve instead of a straight cut.
//
// pose(name, foot, h, o): a preset skeleton, feet (or the seat, or the lowest point) at `foot`, standing height h, facing
// right unless o.face = -1; o.mod lets a plate move single joints after the preset ({ hR: [dx, dy] } in plate px).
// fig(C, J, o): draws it. Index 0 of every pair is the far side, 1 the near side (the near limbs are drawn last and
// lighter).
const { smooth, poly, f, INK } = require('./plate');
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const len = a => Math.hypot(a[0], a[1]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, perp = a => [-a[1], a[0]];
const LIGHT = norm([-1, -1.1]);

// the shadow of a closed form given by its points: everything of the form not covered by itself moved toward the light
function crescent(pts, k, L = LIGHT, t = 0.6) {
  return 'M-4000,-4000H8000V8000H-4000Z' + smooth(pts.map(p => add(p, mul(L, k))), true, t).replace(/^M/, 'M') + '" fill-rule="evenodd';
}
// a limb as points: a stadium from a (radius ra) to b (radius rb), swelling by bulge in the middle on one side
function limb(a, b, ra, rb, { bulge = 0.12, side = 1 } = {}) {
  const u = norm(sub(b, a)), v = perp(u), ang = Math.atan2(u[1], u[0]), pts = [];
  for (let i = 0; i <= 6; i++) { const t = ang + Math.PI / 2 + Math.PI * i / 6; pts.push([a[0] + Math.cos(t) * ra, a[1] + Math.sin(t) * ra]); }
  const m = lerp(a, b, 0.4), rm = (ra + rb) / 2;
  pts.push(add(m, mul(v, -rm * (1 + (side < 0 ? bulge : 0)))));
  for (let i = 0; i <= 6; i++) { const t = ang - Math.PI / 2 + Math.PI * i / 6; pts.push([b[0] + Math.cos(t) * rb, b[1] + Math.sin(t) * rb]); }
  pts.push(add(m, mul(v, rm * (1 + (side > 0 ? bulge : 0)))));
  return pts;
}
// convex hull (monotone chain), for drapery laid over legs
function hull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const dark = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k)); return '#' + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join(''); };

// ---------- preset skeletons (local units: standing height 1000, feet on y 0, facing +x) ----------
const P = {
  // upright, weight on the back foot, arms hanging
  stand: { head: [8, -918], neck: [0, -846], pelvis: [0, -500], sh: [[-44, -822], [48, -818]], el: [[-62, -650], [66, -644]], ha: [[-50, -486], [96, -488]], hip: [[-36, -508], [40, -500]], kn: [[-34, -262], [50, -258]], ft: [[-40, -24], [64, -20]] },
  // bent at the hips over something in front (a table, a basin), both hands reaching down to it
  bend: { head: [250, -760], neck: [190, -730], pelvis: [0, -520], sh: [[150, -740], [200, -716]], el: [[220, -600], [270, -590]], ha: [[300, -500], [350, -490]], hip: [[-30, -520], [30, -512]], kn: [[-10, -270], [60, -268]], ft: [[-40, -24], [40, -20]] },
  // kneeling upright, shins on the ground behind
  kneel: { head: [30, -650], neck: [20, -580], pelvis: [-10, -260], sh: [[-24, -560], [64, -556]], el: [[-40, -400], [90, -400]], ha: [[-20, -260], [130, -280]], hip: [[-40, -268], [30, -260]], kn: [[50, -40], [120, -36]], ft: [[-200, -24], [-150, -20]] },
  // kneeling and bowed forward, head low over the hands
  bow: { head: [230, -340], neck: [170, -350], pelvis: [-40, -250], sh: [[130, -380], [180, -350]], el: [[200, -230], [240, -210]], ha: [[280, -120], [320, -100]], hip: [[-70, -258], [0, -250]], kn: [[90, -40], [150, -36]], ft: [[-230, -24], [-180, -20]] },
  // sitting on the ground, knees drawn up, arms round them, head down on them
  huddle: { head: [120, -400], neck: [80, -360], pelvis: [-60, -100], sh: [[30, -380], [90, -350]], el: [[150, -240], [190, -230]], ha: [[230, -300], [250, -290]], hip: [[-80, -100], [-40, -96]], kn: [[150, -330], [190, -320]], ft: [[200, -24], [250, -20]] },
  // sitting against a wall, slumped, legs out, head dropped, hands in the lap
  slump: { head: [70, -470], neck: [40, -420], pelvis: [-30, -60], sh: [[-30, -420], [50, -400]], el: [[-20, -230], [70, -220]], ha: [[80, -130], [150, -120]], hip: [[-50, -66], [0, -60]], kn: [[230, -120], [270, -110]], ft: [[450, -30], [490, -24]] },
  // lying on the back, head left of the feet when facing right
  lie: { head: [-470, -60], neck: [-400, -54], pelvis: [-40, -54], sh: [[-380, -80], [-380, -40]], el: [[-220, -90], [-220, -30]], ha: [[-80, -96], [-70, -24]], hip: [[-40, -74], [-30, -36]], kn: [[210, -80], [210, -40]], ft: [[420, -60], [430, -30]] },
  // lying curled on the side, knees drawn up to the chest, hands at the face (head toward +x)
  curl: { head: [250, -120], neck: [175, -150], pelvis: [-150, -150], sh: [[150, -130], [150, -185]], el: [[200, -50], [240, -90]], ha: [[290, -40], [320, -70]], hip: [[-150, -125], [-150, -180]], kn: [[70, -60], [100, -130]], ft: [[-140, -30], [-110, -80]] },
  // hanging from both hands, body slack, toes down
  hang: { head: [20, -790], neck: [10, -730], pelvis: [-10, -390], sh: [[-50, -720], [60, -716]], el: [[-80, -880], [90, -880]], ha: [[-60, -1040], [70, -1046]], hip: [[-40, -390], [30, -386]], kn: [[-30, -170], [40, -180]], ft: [[-40, 0], [24, -10]] },
};
function pose(name, foot, h, { face = 1, mod = {}, s } = {}) {
  const k = h / 1000, src = P[name]; if (!src) throw new Error('no pose ' + name);
  const T = p => [foot[0] + p[0] * k * face, foot[1] + p[1] * k], J = { face, k: s || k };
  for (const [key, v] of Object.entries(src)) J[key] = Array.isArray(v[0]) ? v.map(T) : T(v);
  for (const [key, d] of Object.entries(mod)) {
    if (key.length === 3 && /[01]$/.test(key)) { const b = key.slice(0, 2), i = +key[2]; J[b][i] = add(J[b][i], d); }
    else J[key] = Array.isArray(J[key][0]) ? J[key].map(p => add(p, d)) : add(J[key], d);
  }
  return J;
}

// ---------- hands and feet ----------
// a hand at p, the forearm arriving along dir; mode open | grip | beg (palm up, fingers curled) | limp | claw; s its
// length
function hand(C, p, dir, s, { mode = 'open', skin = '#a89482', face = 1, line = 4 } = {}) {
  const u = norm(dir), v = mul(perp(u), face), at = (a, b) => add(add(p, mul(u, a * s)), mul(v, b * s));
  const palm = [at(-0.1, -0.22), at(0.25, -0.3), at(0.5, -0.22), at(0.55, 0.12), at(0.3, 0.26), at(-0.1, 0.2)];
  const out = [];
  if (mode === 'grip') out.push(smooth([at(-0.1, -0.24), at(0.3, -0.34), at(0.62, -0.2), at(0.64, 0.18), at(0.3, 0.3), at(-0.1, 0.22)], true, 0.8));
  else out.push(smooth(palm, true, 0.8));
  C.cel(out[0], skin, { w: line, shadow: crescent(mode === 'grip' ? [at(-0.1, -0.24), at(0.3, -0.34), at(0.62, -0.2), at(0.64, 0.18), at(0.3, 0.3), at(-0.1, 0.22)] : palm, s * 0.14), hatch: 0.1 });
  const fing = (b, d, w) => { const e = add(b, d); C.raw(`<path d="M${f(b[0])},${f(b[1])}L${f(e[0])},${f(e[1])}" stroke="${INK}" stroke-width="${f(w + line)}" stroke-linecap="round"/><path d="M${f(b[0])},${f(b[1])}L${f(e[0])},${f(e[1])}" stroke="${skin}" stroke-width="${f(w)}" stroke-linecap="round"/>`); };
  const w = s * 0.13;
  if (mode !== 'grip') {
    // each finger in two joints, curling by the mode: open a little, limp more, claw and beg (palm up, cupped) most;
    // the segments taper, so a hand does not read as a bunch of sausages
    const curl = { open: 0.12, limp: 0.45, claw: 1.0, beg: 1.25 }[mode] ?? 0.3, spread = mode === 'open' ? 0.16 : 0.06;
    const rot = (d, a) => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];
    for (let i = 0; i < 4; i++) { const b0 = at(0.5, -0.2 + i * 0.13), d0 = norm(add(u, mul(v, (i - 1.5) * spread))), l = 1 - Math.abs(i - 1.2) * 0.12, sgn = face;
      const d1 = rot(d0, curl * 0.5 * sgn), b1 = add(b0, mul(d1, s * 0.24 * l)), d2 = rot(d0, curl * 1.2 * sgn), b2 = add(b1, mul(d2, s * 0.2 * l));
      fing(b0, sub(b1, b0), w); fing(b1, sub(b2, b1), w * 0.8); }
    const th = norm(add(mul(u, 0.7), mul(v, 0.7))); fing(at(0.1, 0.24), mul(th, s * 0.2), w * 1.1); fing(add(at(0.1, 0.24), mul(th, s * 0.2)), mul(rot(th, -0.5 * face), s * 0.14), w * 0.9);
  } else {
    C.line(`M${f(at(0.36, -0.3)[0])},${f(at(0.36, -0.3)[1])}L${f(at(0.4, 0.2)[0])},${f(at(0.4, 0.2)[1])}`, { w: 2.4, op: 0.7 });
    fing(at(0.2, -0.3), mul(u, s * 0.22), w * 1.1);
  }
  return C;
}
// a boot or a bare foot at the ankle a, toe pointing along dir
function foot(C, a, dir, s, { col = '#1e1814', bare = false, skin = '#a89482' } = {}) {
  const u = norm(dir), v = perp(u), at = (x, y) => add(add(a, mul(u, x * s)), mul(v, y * s));
  const pts = [at(-0.2, -0.2), at(0.1, -0.24), at(0.75, -0.14), at(0.92, 0.04), at(0.8, 0.2), at(-0.2, 0.22)];
  C.cel(smooth(pts, true, 0.7), bare ? skin : col, { w: 4.5, shadow: crescent(pts, s * 0.12), hatch: 0.15 });
  return C;
}

// ---------- the figure ----------
// o: top (tunic or coat colour), legs (trousers), robe ({ col, hem: 0..1 down the legs, ragged }), hood ({ col, turn:
// 1 toward the face side, 0 away from us, down: the head bowed so the hood's mouth points at the ground }), hat
// ('brim' | 'cap' | false), skin, hands ([far, near] modes), gaunt (0..1: thinner limbs, a narrow waist, bare
// forearms), bareArms, bareFeet, rim (the light colour for the outline facing the light), light (direction toward it)
function fig(C, J, o = {}) {
  const k = J.k, U = len(sub(J.neck, J.pelvis)) || 350 * k, face = J.face, gaunt = o.gaunt || 0;
  const top = o.top || '#3a3028', legs = o.legs || dark(top, 0.7), skin = o.skin || '#a89482', far = c => dark(c, 0.62);
  const L = o.light ? norm(o.light) : LIGHT, rim = o.rim === false ? undefined : mul(L, 5), rimCol = o.rimCol;
  const th = a => a * (1 - gaunt * 0.4);
  const R = { ua: th(0.13 * U), fa: th(0.115 * U), cuff: th(0.12 * U), wr: th(0.06 * U), th: th(0.17 * U), kn: th(0.1 * U), an: th(0.07 * U) };
  const W = 5.5;
  // a group of shapes drawn as one: the ink outline of all of them first, then their fills over it, so only the
  // silhouette of the group is inked (a sleeve does not show a seam where it meets the shoulder)
  const group = list => {
    for (const s of list) C.raw(`<path d="${smooth(s.pts, true, s.t || 0.7)}" fill="${INK}" stroke="${INK}" stroke-width="${f(W * 2)}" stroke-linejoin="round" filter="url(#roughG)"/>`);
    for (const s of list) C.cel(smooth(s.pts, true, s.t || 0.7), s.col, { w: 0, shadow: crescent(s.pts, s.k, L, s.t || 0.7), hatch: s.hatch ?? 0.25, rim: s.rim === false ? undefined : rim, rimCol, rimW: 4 });
    for (const s of list) if (s.after) s.after();
  };
  const fold = (a, b, bend) => { const m = add(lerp(a, b, 0.5), bend); C.line(`M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}`, { w: 2.4, op: 0.55 }); };
  const hands = o.hands || ['limp', 'limp'];
  const legDir = i => norm(sub(J.ft[i], J.kn[i]));
  const toe = i => { const d = legDir(i); return norm(add(mul(perp(d), -face * (o.toes === 'down' ? 0.3 : 1)), mul(d, o.toes === 'down' ? 1 : 0.15))); };
  const sp = norm(sub(J.neck, J.pelvis)), v = perp(sp);
  const side = i => Math.sign((J.sh[i][0] - J.neck[0]) * v[0] + (J.sh[i][1] - J.neck[1]) * v[1]) || (i ? 1 : -1);
  const waist = i => add(lerp(J.pelvis, J.neck, 0.32), mul(v, side(i) * (0.21 - gaunt * 0.08) * U));
  // the arm: a loose sleeve with a fold at the elbow, the cuff wider than the wrist, the hand out of it
  const armShapes = i => {
    const col = i ? top : far(top), sk = i ? skin : far(skin), bare = o.bareArms || gaunt > 0.5, cuffAt = bare ? 0.45 : 0.9;
    const cuff = lerp(J.el[i], J.ha[i], cuffAt), out = [];
    out.push({ pts: limb(J.sh[i], J.el[i], R.ua, R.fa * 1.05, { bulge: 0.2 }), col, k: R.ua * 0.8 });
    out.push({ pts: limb(J.el[i], cuff, R.fa * 1.05, bare ? R.fa * 0.9 : R.cuff, { bulge: 0.1 }), col, k: R.fa * 0.8,
      after: () => { const e = J.el[i], d = norm(sub(J.ha[i], J.el[i])), n = perp(d); fold(add(e, mul(n, R.fa * 0.7)), add(add(e, mul(d, R.fa * 1.4)), mul(n, -R.fa * 0.3)), mul(d, -R.fa * 0.3)); } });
    if (bare) out.push({ pts: limb(cuff, J.ha[i], R.wr * 1.25, R.wr, { bulge: 0 }), col: sk, k: R.wr * 0.6, hatch: 0.12 });
    return { out, hand: () => hand(C, J.ha[i], sub(J.ha[i], J.el[i]), 0.27 * U, { mode: hands[i], skin: sk, face }) };
  };
  const legShapes = i => { const col = i ? legs : far(legs);
    return [{ pts: limb(J.hip[i], J.kn[i], R.th, R.kn, { bulge: 0.15 }), col, k: R.th * 0.8 }, { pts: limb(J.kn[i], J.ft[i], R.kn, R.an, { bulge: 0.15, side: -1 }), col, k: R.kn * 0.8 },
      ...(o.bareFeet ? [] : [{ pts: limb(lerp(J.kn[i], J.ft[i], 0.5), J.ft[i], R.an * 1.35, R.an * 1.2, { bulge: 0 }), col: i ? '#241c16' : '#161210', k: R.an * 0.6, hatch: 0.15 }])]; };
  const feet = () => { for (const i of [0, 1]) foot(C, J.ft[i], toe(i), 0.34 * U, { col: i ? '#241c16' : '#161210', bare: o.bareFeet, skin: i ? skin : far(skin) }); };

  // far arm
  const A0 = armShapes(0); group(A0.out); A0.hand();
  // legs, then the skirt of the tunic or the robe over them, the torso, the hood: one group
  const body = [];
  const robe = o.robe === false ? null : Object.assign({ hem: 0.36, flare: 0.8 }, o.robe || {});
  const hm = robe ? robe.hem : 0;
  if (hm < 0.97) { feet(); body.push(...legShapes(0), ...legShapes(1)); } else feet();
  const torso = [add(J.sh[0], mul(sp, R.ua * 0.6)), add(J.sh[0], mul(v, side(0) * R.ua * 0.6)), waist(0), add(J.hip[0], mul(v, side(0) * R.th * 0.8)), add(J.hip[1], mul(v, side(1) * R.th * 0.8)), waist(1), add(J.sh[1], mul(v, side(1) * R.ua * 0.6)), add(J.sh[1], mul(sp, R.ua * 0.6))];
  body.push({ pts: torso, col: top, k: U * 0.22, t: 0.65 });
  if (robe) {
    const rc = robe.col || top, pts = [], hemPts = [];
    for (const i of [0, 1]) { const a = len(sub(J.kn[i], J.hip[i])), legL = a + len(sub(J.ft[i], J.kn[i])), d = hm * legL;
      const q = d <= a ? lerp(J.hip[i], J.kn[i], d / a) : lerp(J.kn[i], J.ft[i], Math.min(1, (d - a) / (legL - a)));
      const ld = d <= a ? norm(sub(J.kn[i], J.hip[i])) : legDir(i), lv = perp(ld), fl = (1 + robe.flare * Math.min(1, d / a)) * R.th;
      pts.push(add(J.hip[i], mul(v, side(i) * R.th * 1.05)), add(q, mul(lv, fl)), add(q, mul(lv, -fl)));
      if (d > a) pts.push(add(J.kn[i], mul(perp(norm(sub(J.kn[i], J.hip[i]))), R.kn * 1.4)), add(J.kn[i], mul(perp(norm(sub(J.kn[i], J.hip[i]))), -R.kn * 1.4)));
      hemPts.push(q); }
    pts.push(waist(0), waist(1));
    // cloth hangs between what holds it up: each span of the hull sags a little toward the middle
    const hp = hull(pts), cen = mul(hp.reduce((s, p) => add(s, p), [0, 0]), 1 / hp.length), out = [];
    for (let i = 0; i < hp.length; i++) { const a = hp[i], b = hp[(i + 1) % hp.length]; out.push(a); const l = len(sub(b, a));
      if (l > 0.5 * U) { const m = lerp(a, b, 0.5); out.push(add(lerp(m, cen, 0.05), robe.ragged ? mul(perp(norm(sub(b, a))), robe.ragged * (C.r() - 0.4)) : [0, 0])); } }
    body.push({ pts: out, col: rc, k: U * 0.24, t: 0.55, hatch: 0.3, after: () => {
      for (let i = 0; i < 4; i++) { const t = (i + 0.6) / 4.2, a = lerp(lerp(J.hip[0], J.hip[1], t), J.pelvis, 0.1), b = lerp(hemPts[0], hemPts[1], t), b2 = lerp(a, b, 0.88);
        fold(a, b2, mul(v, 0.04 * U * (i % 2 ? 1 : -1))); } } });
    body.push({ pts: torso, col: top, k: U * 0.22, t: 0.65 });
  }
  // a cloak or long coat over the shoulders, hanging down the back and open at the front: it hides the joints of the
  // back and gives the figure one cloth silhouette instead of a jointed one
  if (o.cloak) {
    const cl = o.cloak, bk = mul(v, -face), fr = mul(v, face), up = sp, gy = Math.max(J.ft[0][1], J.ft[1][1]) + 6;
    const hemY = Math.min(gy, J.pelvis[1] + (cl.len ?? 0.9) * U), P = (b, a, w, u = 0) => add(add(lerp(J.neck, J.pelvis, a), mul(b, w * U)), mul(up, u * U));
    const hb = [J.pelvis[0] + bk[0] * 0.62 * U, hemY], hf = [J.pelvis[0] + fr[0] * (cl.open ? 0.15 : 0.45) * U, hemY];
    const pts = [P(bk, -0.05, 0.08, 0.06), P(bk, 0.08, 0.42, 0.02), P(bk, 0.4, 0.46), P(bk, 0.8, 0.5), hb, lerp(hb, hf, 0.5), hf, P(fr, 0.75, cl.open ? 0.05 : 0.2), P(fr, 0.35, 0.1), add(J.sh[1], add(mul(fr, 0.12 * U), mul(up, 0.06 * U)))];
    let cp = pts; if (cl.ragged) { cp = []; for (let i = 0; i < pts.length; i++) { cp.push(pts[i]); if (i === 4 || i === 5) { const m = lerp(pts[i], pts[i + 1], 0.5); cp.push(add(m, [0, -cl.ragged * (0.5 + C.r())])); } } }
    body.push({ pts: cp, col: cl.col || dark(top, 0.85), k: U * 0.24, t: 0.55, hatch: 0.3, after: () => {
      for (let i = 0; i < 4; i++) { const a = P(bk, 0.15 + i * 0.05, 0.1 + i * 0.1), b = lerp(hb, hf, 0.78 - i * 0.22); fold(a, lerp(a, b, 0.92), mul(bk, 0.03 * U)); } } });
  }
  // the head
  const hr = 0.24 * U, hd = J.head, hu = norm(sub(hd, J.neck)), hv = mul(perp(hu), face);
  const H = (a, b) => add(add(hd, mul(hu, a * hr)), mul(hv, b * hr));
  let headAfter = null;
  if (o.hood !== false) {
    const hc = (o.hood && o.hood.col) || top, turn = o.hood && o.hood.turn !== undefined ? o.hood.turn : 1;
    const cap = [H(0.2, -1.05), H(0.85, -0.72), H(1.05, -1.0), H(1.12, -0.5), H(1.22, 0.02), H(0.95, 0.72), H(0.35, 1.08), H(-0.35, 1.02), add(J.sh[1], mul(sp, R.ua * 0.2)), add(J.sh[1], mul(v, side(1) * R.ua * 0.85)), add(lerp(J.sh[0], J.sh[1], 0.5), mul(sp, -0.12 * U)), add(J.sh[0], mul(v, side(0) * R.ua * 0.85)), H(-0.7, -1.0)];
    body.push({ pts: cap, col: hc, k: hr * 0.55, t: 0.6, hatch: 0.3 });
    headAfter = () => {
      if (turn) { const op = [H(0.8, 0.1), H(0.62, 0.8), H(0.15, 1.02), H(-0.4, 0.96), H(-0.75, 0.62), H(-0.6, 0.2), H(0.1, 0.02)];
        C.fill(smooth(op, true, 0.8), '#090605', 0.95); C.line(smooth([op[6], op[0]].concat([H(0.85, 0.0)]), false), { w: 2 });
        if (o.chin) C.fill(smooth([H(-0.66, 0.44), H(-0.42, 0.62), H(-0.5, 0.3)], true, 0.8), skin, 0.5); }
      else C.line(smooth([H(1.0, -0.1), H(0, 0.06), H(-0.9, 0.0)], false), { w: 2.5, op: 0.6 });
      fold(H(-0.9, -0.6), add(lerp(J.sh[0], J.sh[1], 0.5), mul(sp, -0.05 * U)), mul(hv, -0.1 * U)); };
  } else {
    const head = [H(1, 0), H(0.7, 0.75), H(-0.1, 0.95), H(-0.8, 0.55), H(-0.9, -0.2), H(-0.3, -0.85), H(0.6, -0.75)];
    body.push({ pts: head, col: o.hair || '#2a2018', k: hr * 0.4 });
    // the face, turned toward the face side, in shadow (eyes belong only to the void): a dark profile with the jaw lit
    const shadeFace = () => { const op = [H(0.75, 0.25), H(0.45, 1.02), H(-0.2, 1.08), H(-0.75, 0.7), H(-0.6, 0.25), H(0.1, 0.15)]; C.fill(smooth(op, true, 0.8), '#0c0807', 0.88); C.fill(smooth([H(-0.72, 0.68), H(-0.5, 0.95), H(-0.3, 0.6)], true, 0.8), skin, 0.6); };
    headAfter = o.faceLit ? null : shadeFace;
    if (o.hat) headAfter = () => { if (!o.faceLit) shadeFace();
      // a hat seen a little from above: the brim an ellipse round the head, its ends drooping, the crown rising out
      // of it, a band round the crown's foot; 'wide' is the physician's broad hat
      const bw = o.hat === 'wide' ? 2.5 : 1.9, hc = o.hatCol || '#1e1a16', U2 = hu;
      const brim = [H(0.25, -bw), H(0.5, -bw * 0.6), H(0.62, 0), H(0.5, bw * 0.6), H(0.25, bw), H(0.12, bw * 0.95), H(0.3, bw * 0.5), H(0.32, 0), H(0.3, -bw * 0.5), H(0.12, -bw * 0.95)];
      C.cel(smooth(brim, true, 0.6), hc, { w: 5, shadow: crescent(brim, hr * 0.2, L), hatch: 0.2, rim, rimCol, rimW: 5 });
      const crown = [H(0.45, -0.9), H(1.2, -0.85), H(1.6, -0.4), H(1.65, 0.3), H(1.3, 0.8), H(0.45, 0.9)];
      C.cel(smooth(crown, true, 0.6), hc, { w: 5, shadow: crescent(crown, hr * 0.35, L), hatch: 0.2, rim, rimCol, rimW: 5 });
      C.line(smooth([H(0.62, -0.9), H(0.7, 0), H(0.62, 0.9)], false), { w: 7, col: '#0c0a08', op: 0.8 }); };
  }
  group(body);
  if (o.belt) { const a = waist(0), b = waist(1); C.line(`M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`, { w: 8, col: o.belt }); }
  if (gaunt > 0.4) { const c = lerp(J.neck, J.pelvis, 0.12); C.line(`M${f(J.sh[0][0])},${f(J.sh[0][1] + 12 * k)}Q${f(c[0])},${f(c[1] + 16 * k)} ${f(J.sh[1][0])},${f(J.sh[1][1] + 12 * k)}`, { w: 2.5, op: 0.6 }); }
  if (headAfter) headAfter();
  const A1 = armShapes(1); group(A1.out); A1.hand();
  return J;
}

module.exports = { pose, fig, hand, foot, crescent, limb, hull, P, LIGHT };
