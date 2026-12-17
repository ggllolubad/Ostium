'use strict';
// Mainspring (redo: one idea). Chain: the Chronomancer -> turns a big clock key -> set in the back of a great mainspring
// barrel standing on the floor -> the steel spring inside winds tight round its arbor -> beyond the barrel the Duelist,
// the ally whose speed it takes, stands ready, en garde (take another hero's Momentum, Prime per Momentum taken).
// Anchor: the barrel, built in its own 3D frame (front face centre Cf, radius R, turned phi about the vertical so its open
// face looks left and its back goes away to the right; depth Dp). The arbor's back end is Cf + axis*Dp; the key's shank
// runs on along the axis from it; the bow sits at the shank's end, its two lobes above and below. Her fists are solved
// (O.reach) onto the measured lobe edges: the far fist on the upper lobe, the near fist on the lower lobe, each lobe's
// edge lying square to its forearm (the rig's grip). The turn's wake follows the bow's real circle (the circle about the
// axis, projected).
// Layers: floor -> the Duelist (beyond, at left) -> the barrel's side band and back rim -> its open front: inner wall,
// back plate, the spring (back edge, face, lit front edge per turn, outer turn first), the arbor hub -> the front rim
// ring and its teeth -> wedge chocks at its foot -> the key's shank (from behind the barrel's side) -> the Oracle ->
// the bow -> her fists again over the bow -> the wake of the turn.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_wind_the_spring';
  const C = hy.card(id, { land: [520, 200] }); P.inkDefs(C);
  O.flags(C, 380, { vp: [560, -300], lp: [440, 560], lr: 560, col: '#625c58', lop: 0.42 });
  // ---- the barrel's frame
  const R = 168, Dp = 110, phi = 40 * Math.PI / 180, cph = Math.cos(phi), sph = Math.sin(phi), Cf = [372, 424];
  const fp = (u, v, d = 0) => [Cf[0] + u * cph + d * sph, Cf[1] + v];          // face-plane point (u right, v down) at depth d
  const ring = (r, d = 0, n = 72, a0 = 0, a1 = Math.PI * 2) => { const q = []; for (let k = 0; k <= n; k++) { const t = a0 + (a1 - a0) * k / n; q.push(fp(Math.cos(t) * r, Math.sin(t) * r, d)); } return q; };
  const axis = [sph, 0], back = fp(0, 0, Dp);
  // ---- the Duelist, beyond at the left, en garde: weight forward, rapier level, point toward the foes off the right
  const Du = O.hero(C, { torso: 6, head: 2, upperarm_n: 20, forearm_n: -100, hand_n: -20, upperarm_f: 40, forearm_f: -60 }, { cls: 'duelist', at: [118, 404], scale: 0.86, hide: ['dagger'] });
  P.ground(C, 118, 120, 578, 0.5); Du.put();
  // ---- the key's bow and the Oracle (Chronomancer), mirrored at the right, leaning in over it: her fists are solved
  // onto the two lobes' outer edges of a bow at the shank's nominal end (each forearm level, so its grip lies upright
  // along the lobe's edge); the figure is then moved by what the solve leaves over, so the fists' midpoint sits on the
  // axis line; the bow is built from the two fists (its lobes just inside each fist, its long axis through both).
  const Ls = 380, lobeH = 80, lobeW = 44, bow0 = [back[0] + axis[0] * Ls + 22, back[1]];
  const o = { cls: 'oracle_chronomancer', at: [1010, 560], scale: 1.3, mirror: true, hide: ['hourglass', 'robe_front', 'staff'], hand: 'hand_f' };
  const base = { torso: 14, head: 12, hand_n: 0, hand_f: 0 };
  const tf = [bow0[0] + 4 + lobeW * 0.55, bow0[1] - lobeH * 0.78], tn = [bow0[0] + 4 + lobeW * 0.55, bow0[1] + lobeH * 0.78];
  const bf = O.reach(C, base, 'f', tf, o, { ua: [-170, 60], fa: [-140, 10], score: R2 => 160 * (1 - Math.abs(R2.gripAxis('f')[1])) });
  const bn = O.reach(C, Object.assign({}, base, { upperarm_f: bf.pose.upperarm_f, forearm_f: bf.pose.forearm_f }), 'n', tn, o, { ua: [-150, 60], fa: [-40, 88], score: R2 => 160 * (1 - Math.abs(R2.gripAxis('n')[1])) });
  const R0 = O.hero(C, bn.pose, o), m0 = O.lerp(R0.fist('f'), R0.fist('n'), 0.5), mid0 = O.lerp(tf, tn, 0.5);
  const o2 = Object.assign({}, o, { at: [o.at[0] + mid0[0] - m0[0], o.at[1] + mid0[1] - m0[1]] }), RR = O.hero(C, bn.pose, o2);
  const ff = RR.fist('f'), fn = RR.fist('n'), up = [ff[0] - lobeW * 0.55, ff[1]], dn = [fn[0] - lobeW * 0.55, fn[1]], bowC = O.lerp(ff, fn, 0.5), bowA = O.ang(dn, up) + 90;
  const kEnd = [bowC[0] - 6, back[1]];
  // ---- the barrel
  const brass = '#8a6a34', bDark = '#3c2a12', bLite = '#d8b878', iron = '#24201e';
  O.litG(C, () => {
    // the side band: from the front rim's right half to the back rim's right half (the cylinder going away)
    const side = [...ring(R, 0, 36, -Math.PI / 2, Math.PI / 2), ...ring(R, Dp, 36, Math.PI / 2, -Math.PI / 2)];
    C.raw(`<path d="${O.D(side, true)}" fill="${C.lin(bLite, bDark, 0, [[0, bLite], [0.35, brass], [1, bDark]])}" stroke="#120a04" stroke-width="2.6" stroke-linejoin="round"/>`);
    // turned rings on the side (lathe lines) following the cylinder
    for (const d of [0.3, 0.62]) C.raw(`<path d="${O.D(ring(R, Dp * d, 30, -Math.PI / 2, Math.PI / 2))}" fill="none" stroke="${bDark}" stroke-width="2" opacity="0.55"/>`);
    C.raw(`<path d="${O.D(ring(R - 2, 6, 30, -Math.PI / 2.4, Math.PI / 2.6))}" fill="none" stroke="${bLite}" stroke-width="2" opacity="0.5"/>`);
    // the front rim: teeth all round (the barrel's own gear), then the ring between the outer and inner edge
    { let q = []; const nT = 44; for (let k = 0; k < nT; k++) { const t0 = k / nT * Math.PI * 2, w = Math.PI * 2 / nT; for (const [dt, r] of [[0, R], [w * 0.18, R + 13], [w * 0.5, R + 13], [w * 0.68, R]]) q.push(fp(Math.cos(t0 + dt) * r, Math.sin(t0 + dt) * r)); }
      C.raw(`<path d="${O.D(q, true)}" fill="${C.lin(bLite, bDark, 30, [[0, bLite], [0.5, brass], [1, bDark]])}" stroke="#120a04" stroke-width="2.4" stroke-linejoin="round"/>`); }
    // the open front: inner wall (lit, the near-left inside of the drum), the back plate deeper in, dark between
    const inner = ring(R - 16, 0), cidI = 'bi' + C.id_(); C.def(`<clipPath id="${cidI}"><path d="${O.D(inner, true)}"/></clipPath>`);
    C.raw(`<path d="${O.D(inner, true)}" fill="${C.lin('#6a4e28', '#1a120a', 0)}" stroke="#120a04" stroke-width="2.2"/>`);
    C.raw(`<g clip-path="url(#${cidI})"><path d="${O.D(ring(R - 16, Dp - 10), true)}" fill="${C.rad('#3a2a16', '#140c06', 0.4, 0.4, 0.7)}"/>`);
    // the spring: flat steel strip wound round the arbor, tight in the middle (wound), the last turns easing out to its
    // hook on the wall. Each turn: the strip's back edge in shadow (deeper in the drum), its face, its lit front edge
    const r0 = 26, r1 = R - 30, N = 6.2, pts = [], dd = [];
    for (let k = 0; k <= 520; k++) { const t = k / 520, th = t * N * Math.PI * 2 - Math.PI * 0.6, r = r0 + (r1 - r0) * Math.pow(t, 1.7); pts.push([Math.cos(th) * r, Math.sin(th) * r]); }
    const at3 = (q, d) => fp(q[0], q[1], d), front = pts.map(q => at3(q, 4)), deep = pts.map(q => at3(q, 26));
    C.raw(`<path d="${O.D(deep)}" fill="none" stroke="#08080c" stroke-width="10" stroke-linejoin="round"/>`);
    C.raw(`<path d="${O.D(pts.map(q => at3(q, 15)))}" fill="none" stroke="#3a4658" stroke-width="8" stroke-linejoin="round"/>`);
    C.raw(`<path d="${O.D(front)}" fill="none" stroke="#0a0a10" stroke-width="5.2" stroke-linejoin="round"/><path d="${O.D(front)}" fill="none" stroke="#8c9ab0" stroke-width="3.4" stroke-linejoin="round"/>`);
    // the light catches the upper-left of each turn's front edge
    for (let k = 0; k < pts.length - 6; k += 1) { const q = pts[k], a = Math.atan2(q[1], q[0]); if (a > -2.7 && a < -0.9 && k % 2 === 0) { const p0 = front[k], p1 = front[k + 4]; C.raw(`<path d="M${f(p0[0])},${f(p0[1] - 0.8)}L${f(p1[0])},${f(p1[1] - 0.8)}" stroke="#f2f6ff" stroke-width="1.6" opacity="0.85"/>`); } }
    // the outer end hooked over a stud on the wall
    { const e = pts[pts.length - 1], hk = at3([e[0] * 1.08, e[1] * 1.08], 6); C.raw(`<circle cx="${f(hk[0])}" cy="${f(hk[1])}" r="6" fill="#5a5a62" stroke="#0a0a10" stroke-width="2"/>`); }
    C.raw('</g>');
    // the arbor hub in the middle, its inner end of the spring hooked round it
    const hub = fp(0, 0, 2); C.raw(`<ellipse cx="${f(hub[0])}" cy="${f(hub[1])}" rx="${f(22 * cph)}" ry="22" fill="#5c6068" stroke="#0a0a10" stroke-width="2.4"/><ellipse cx="${f(hub[0] - 3)}" cy="${f(hub[1] - 5)}" rx="${f(9 * cph)}" ry="8" fill="#b8c0cc" opacity="0.7"/><rect x="${f(hub[0] - 6)}" y="${f(hub[1] - 7)}" width="12" height="14" fill="#141418" transform="rotate(20 ${f(hub[0])} ${f(hub[1])})"/>`);
  });
  // the shank: forged iron, coming out from behind the barrel's side (drawn after the barrel, clipped to beyond its
  // silhouette's right edge at the axis, so it reads as going into the back)
  { const a = [back[0] + R * cph - 3, back[1]], b = kEnd, w = 10, cid = 'sk' + C.id_();
    O.litG(C, () => { C.raw(`<path d="${O.D([[a[0], a[1] - w], [b[0], b[1] - w], [b[0], b[1] + w], [a[0], a[1] + w]], true)}" fill="${C.lin('#b8bec8', '#1a1c20', 90, [[0, '#b8bec8'], [0.35, '#5a6068'], [1, '#1a1c20']])}"/>`);
      C.raw(`<path d="M${f(a[0])},${f(a[1] - w + 3)}L${f(b[0])},${f(b[1] - w + 3)}" stroke="#eef2f8" stroke-width="2" opacity="0.7"/>`);
      C.raw(`<rect x="${f(b[0] - 18)}" y="${f(b[1] - 16)}" width="16" height="32" rx="3" fill="#4a4e56"/><path d="M${f(b[0] - 16)},${f(b[1] - 13)}l12,0" stroke="#c8ced8" stroke-width="2"/>`); }); }
  // wedge chocks at its foot, and its shadow on the flags
  P.ground(C, Cf[0] + 30, 230, Cf[1] + R + 8, 0.6);
  for (const [u, s] of [[-0.42, -1], [0.5, 1]]) { const p = fp(Math.sin(u) * R, Math.cos(u) * R, s > 0 ? Dp * 0.6 : 0); const q = [[p[0] - 30 * s, p[1] + 14], [p[0] + 8 * s, p[1] - 6], [p[0] + 14 * s, p[1] + 14]];
    O.litG(C, () => C.raw(`<path d="${O.D(q, true)}" fill="#5e4428" stroke="#140a04" stroke-width="2.2"/><path d="M${f(q[0][0])},${f(q[0][1])}L${f(q[1][0])},${f(q[1][1])}" stroke="#a88a5a" stroke-width="2" opacity="0.7"/>`)); }
  RR.put();
  // the bow: one forged plate, two round wings joined at a waist where the shank's collar meets it, a hole through
  // each wing; its long axis runs from fist to fist (each fist closed on a wing's tip), lit on the upper left
  O.litG(C, () => { const H = Math.hypot(ff[0] - fn[0], ff[1] - fn[1]) / 2 + 12, W = 56, c = O.lerp(ff, fn, 0.5), ua = O.norm([ff[0] - fn[0], ff[1] - fn[1]]), na = [-ua[1], ua[0]], q = [];
    for (let k = 0; k <= 80; k++) { const t = k / 80 * Math.PI * 2, y = -Math.cos(t) * H, w = W * Math.sqrt(Math.max(0, 1 - (y / H) ** 2)) ** 0.6 * (0.22 + 0.78 * Math.sin(Math.PI * Math.abs(y) / H) ** 2) * Math.sign(Math.sin(t)); q.push([c[0] + ua[0] * y + na[0] * w, c[1] + ua[1] * y + na[1] * w]); }
    C.raw(`<path d="${smooth(q, true, 0.5)}" fill="${C.lin('#e0e6f0', '#2a2c34', 50, [[0, '#e0e6f0'], [0.45, '#7a808a'], [1, '#2a2c34']])}" stroke="#0a0a10" stroke-width="2.8" stroke-linejoin="round"/>`);
    for (const s2 of [1, -1]) { const h = [c[0] + ua[0] * H * 0.5 * s2, c[1] + ua[1] * H * 0.5 * s2]; C.raw(`<ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="15" ry="${f(H * 0.2)}" transform="rotate(${f(O.ang([0, 0], ua) - 90)} ${f(h[0])} ${f(h[1])})" fill="#141016" stroke="#0a0a10" stroke-width="1.6"/>`); }
    C.raw(`<path d="${smooth([[c[0] - na[0] * W * 0.6 + ua[0] * H * 0.75, c[1] - na[1] * W * 0.6 + ua[1] * H * 0.75], [c[0] - na[0] * W * 0.85 + ua[0] * H * 0.45, c[1] - na[1] * W * 0.85 + ua[1] * H * 0.45], [c[0] - na[0] * W * 0.6 + ua[0] * H * 0.15, c[1] - na[1] * W * 0.6 + ua[1] * H * 0.15]], false, 0.6)}" fill="none" stroke="#fff" stroke-width="2.2" opacity="0.75"/>`);
    C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="11" fill="#4a4e56" stroke="#0a0a10" stroke-width="2.2"/><circle cx="${f(c[0] - 3)}" cy="${f(c[1] - 3)}" r="4" fill="#c8ced8"/>`); });
  RR.over(['hand_f', 'hand_n'], true);
  // the turn: the bow's tips sweep round the axis (a circle in the plane square to the axis, projected), a wake behind
  { const rr = lobeH * 1.25, trk = []; for (let k = 0; k <= 10; k++) { const t = (-100 - k * 9) * Math.PI / 180; trk.push([bowC[0] + Math.cos(t) * rr * cph * 0.9, bowC[1] + Math.sin(t) * rr]); }
    O.wake(C, trk, 14, '#b8c8e8', { lines: 2, op: 0.4, lite: '#eef4ff' }); }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_ws.txt', JSON.stringify({ tf, tn, ff: RR.fist('f'), fn: RR.fist('n'), df: bf.d, dn: bn.d, gf: RR.gripAxis('f'), gn: RR.gripAxis('n'), head: RR.bbox('head'), du: Du.bbox('head') }));
  C._R = RR; return C.svg();
};
