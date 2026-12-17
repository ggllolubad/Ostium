'use strict';
// Book of Hours (or_the_rubric, Fatebinder). Chain: the Fatebinder holds up her little book of hours, open, and reads
// it -> the lines she reads in red lift off the page and fly across as ribbons of script -> they settle on the Bulwark's
// door as the same red lines, written there a second time (every line she writes, the world reads twice; Prime).
// Anchor: the book (drawn on her near fist, which is solved (O.reach) forward of her near shoulder at its height; the
// book's spine sits in the fist, the pages above it). Each ribbon starts on a red line of the outer (left-hand) page and ends on
// the door's face, on a line across the door at a measured height (the door's drawn outline: its convex hull is the
// clip, so the written lines lie exactly as wide as the door at their height).
// Layers: floor -> the Bulwark and his door (at the left, facing her) -> the script written on the door (clipped to it)
// -> the Fatebinder, mirrored (near arm left for later) -> the book -> her near arm, the fist over the spine -> the
// ribbons of script in the air, page to door.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_the_rubric', C = hy.card(id, { land: [560, 190] }); P.inkDefs(C);
  const g = O.g, D = O.D, r = C.r, floor = 590, RED = '#b01c16', REDd = '#4a0606', REDl = '#f08a7a';
  O.flags(C, 430, { vp: [560, -300], lp: [560, 560], lr: 560, col: '#5c564e', lop: 0.42 });
  // ---- the Bulwark at the left, his door planted before him, facing her
  const bo = { cls: 'bulwark', at: [250, 380], scale: 0.74, hide: ['mace', 'bedroll', 'upperarm_n', 'forearm_n', 'hand_n'] }, bPose = { torso: 2, head: 0 };
  { const B0 = O.hero(C, bPose, bo), fb = Math.max(...['foot_n', 'foot_f', 'shin_n', 'shin_f'].map(b => B0.bbox(b)[3]).filter(isFinite)); bo.at = [bo.at[0], bo.at[1] + floor - fb]; }
  const B = O.hero(C, bPose, bo); P.ground(C, bo.at[0], 220, floor + 2, 0.5); B.over(B.bones(), true);
  // the door's outline (convex hull of its drawn points) and the lines across it
  const hull = (pts => { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); })(B.pts('door'));
  const db = B.bbox('door'), did = 'dclip' + C.id_(); C.def(`<clipPath id="${did}"><path d="${D(hull, true)}"/></clipPath>`);
  const spanAt = y => { const xs = []; for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return [Math.min(...xs), Math.max(...xs)]; };
  // a line of script: a wavy baseline with minims (short upright strokes) and now and then a tall stroke, in red ink
  const script = (x0, x1, y, h = 9, op = 1) => { let s = '', x = x0; const pts = []; for (let xx = x0; xx <= x1; xx += 4) pts.push([xx, y + Math.sin(xx * 0.45) * 1.6]);
    s += `<path d="${D(pts)}" stroke="${REDd}" stroke-width="3.6" fill="none" opacity="${op}"/><path d="${D(pts)}" stroke="${RED}" stroke-width="2.2" fill="none" opacity="${op}"/>`;
    while (x < x1 - 6) { const tall = r() < 0.15, hh = tall ? h * 1.7 : h * 0.6; s += `<path d="M${g(x)},${g(y)} q${g(1)},${g(-hh * 0.6)} ${g(2.5)},${g(-hh)}" stroke="${RED}" stroke-width="2" fill="none" opacity="${op}" stroke-linecap="round"/>`; x += 3.5 + r() * 3; if (r() < 0.14) x += 8; }
    return s; };
  const lines = [0.2, 0.3, 0.4, 0.5].map(t => db[1] + (db[3] - db[1]) * t);
  { let s = ''; for (const y of lines) { const [a, b] = spanAt(y); s += script(a + 14, b - 12, y, 9); } C.raw(`<g clip-path="url(#${did})">${s}</g>`); }
  // ---- the Fatebinder at the right, mirrored (facing him), the book held up in her near fist, head bowed to it
  const o = { cls: 'oracle_fatebinder', at: [860, 380], scale: 0.82, mirror: true, hide: ['hourglass', 'robe_front', 'quill', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 0, head: 12 };
  o.at = [o.at[0], floor - 301 * o.scale];
  const R0 = O.hero(C, base, o), sh = R0.J('upperarm_n');
  const rn = O.reach(C, base, 'n', [sh[0] - 70, sh[1] + 34], o), pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o), q = R.fist('n');
  P.ground(C, o.at[0], 170, floor + 2, 0.5);
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  // ---- the book: a small thick book of hours open upward, its spine down in her fist; two pages curling up from the
  // gutter, lines of black and red script on them, a small painted initial; the red ribbon marker and the open clasp
  // hanging below
  const hb = R.bbox('hand_n'), sp = [(hb[0] + hb[2]) / 2, hb[1] + 8], BW = 74, BH = 58, tilt = 8 * Math.PI / 180;
  const L2 = (x, y) => [sp[0] + x * Math.cos(tilt) - y * Math.sin(tilt), sp[1] + x * Math.sin(tilt) + y * Math.cos(tilt)];
  const pageL = [L2(-2, 0), L2(-BW * 0.5, -10), L2(-BW, -6), L2(-BW - 4, -BH), L2(-BW * 0.5, -BH - 10), L2(-2, -BH + 4)], pageR = [L2(2, 0), L2(BW * 0.5, -10), L2(BW, -6), L2(BW + 4, -BH), L2(BW * 0.5, -BH - 10), L2(2, -BH + 4)];
  // the boards under the pages (dark leather, their edges just showing), then the page block's thickness, then pages
  C.cel(D([L2(-BW - 8, -2), L2(BW + 8, -2), L2(BW + 10, -BH + 4), L2(0, -BH + 10), L2(-BW - 10, -BH + 4)], true), '#4a1a14', { w: 3.5, tone: 0.2 });
  for (const pg of [pageL, pageR]) { C.cel(K.smooth(pg, true), '#efe4c8', { w: 3, shadow: K.smooth([pg[0], pg[1], pg[2], O.lerp(pg[2], pg[3], 0.3), O.lerp(pg[0], pg[5], 0.3)], true), sh: 'rgba(90,60,30,0.3)', hatch: 0, tone: 0.15 }); }
  C.raw(`<path d="${D([L2(0, 2), L2(0, -BH + 6)])}" stroke="#7a6040" stroke-width="2" opacity="0.7"/>`);
  // the script on the pages: black lines, a red one here and there, a red and blue initial at the head of the left page
  const pageLines = []; { let s = ''; for (const [pg, sgn] of [[pageL, -1], [pageR, 1]]) for (let i = 0; i < 6; i++) { const t = 0.18 + i * 0.13, a = L2(sgn * 10, -BH * t - 4), b = L2(sgn * (BW - 8), -BH * t - 8 + (i % 2)), red = (sgn < 0 && (i === 2 || i === 3 || i === 5)) || (sgn > 0 && i === 1);
      if (sgn < 0 && i < 2) continue; const pts = []; for (let k = 0; k <= 10; k++) { const p = O.lerp(a, b, k / 10); pts.push([p[0], p[1] + Math.sin(k * 2.1) * 1.1]); }
      s += `<path d="${D(pts)}" stroke="${red ? RED : '#2a2018'}" stroke-width="${red ? 2.2 : 1.6}" fill="none"/>`; if (red && sgn < 0) pageLines.push(O.lerp(a, b, 0.4)); }
    const ic = L2(-BW * 0.72, -BH * 0.72); s += `<rect x="${g(ic[0] - 9)}" y="${g(ic[1] - 9)}" width="18" height="18" fill="${RED}" stroke="#d8b050" stroke-width="2" transform="rotate(${g(tilt * 180 / Math.PI)} ${g(ic[0])} ${g(ic[1])})"/><circle cx="${g(ic[0])}" cy="${g(ic[1])}" r="4" fill="#2a4a8a"/>`;
    C.raw(s); }
  // the ribbon marker and the open brass clasp hanging from the boards below the fist
  O.thread(C, [L2(4, 2), L2(10, 26), L2(4, 52)], 3.4, { col: RED, dark: REDd, lite: REDl });
  C.raw(`<path d="${D([L2(BW + 6, -10), L2(BW + 14, 14), L2(BW + 10, 30)])}" stroke="#120804" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${D([L2(BW + 6, -10), L2(BW + 14, 14), L2(BW + 10, 30)])}" stroke="#4a1a14" stroke-width="3.4" fill="none" stroke-linecap="round"/><rect x="${g(L2(BW + 10, 30)[0] - 5)}" y="${g(L2(BW + 10, 30)[1] - 3)}" width="10" height="8" rx="2" fill="#b8913f" stroke="#120804" stroke-width="1.6"/>`);
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- the ribbons of script: from each red line on the right page, up and over in an arc and down onto a line on the
  // door; a band of red script that is faint and broken where it peels off the page and solid where it lands
  pageLines.push(L2(-BW * 0.5, -BH * 0.85));
  for (let i = 0; i < Math.min(4, pageLines.length); i++) { const a = pageLines[i], y = lines[i], [xa, xb] = spanAt(y), e = [xb - 8, y], c1 = [a[0] - 130, a[1] - 60 - i * 12], c2 = [e[0] + 170, e[1] - 110 + i * 12], pts = [];
    for (let k = 0; k <= 40; k++) { const t = k / 40, u = 1 - t; pts.push([u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * e[1]]); }
    // a soft red glow under the ribbon, then the ribbon's script: minims standing on the path, square to it
    C.raw(`<path d="${D(pts)}" stroke="${RED}" stroke-width="12" fill="none" opacity="0.14" filter="url(#soft)" stroke-linecap="round"/>`);
    let s = `<path d="${D(pts.slice(3))}" stroke="${REDd}" stroke-width="3.4" fill="none"/><path d="${D(pts.slice(3))}" stroke="${RED}" stroke-width="2" fill="none"/>`;
    for (let k = 2; k < 40; k += (r() < 0.12 ? 2 : 1)) { const p = pts[k], n2 = pts[k + 1], d = O.norm([n2[0] - p[0], n2[1] - p[1]]), nn = [d[1], -d[0]], up = nn[1] < 0 ? nn : [-nn[0], -nn[1]], t = k / 40, hh = (r() < 0.18 ? 15 : 8), op = Math.min(1, t * 2.2);
      if (k < 6 && r() < 0.5) continue; s += `<path d="M${g(p[0])},${g(p[1])} l${g(up[0] * hh)},${g(up[1] * hh)}" stroke="${RED}" stroke-width="2" opacity="${g(op)}" stroke-linecap="round"/>`; }
    C.raw(s); }
  if (process.env.OR_DBG) console.error(JSON.stringify({ db, q, d: rn.d, sp, pageLines }));
  return C.svg();
};
