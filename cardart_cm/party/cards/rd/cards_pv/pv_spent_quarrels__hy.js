'use strict';
// Spent Quarrels. Close crop on his hip, no foe. Chain: the Pursuivant (cropped: chest to thighs) draws a bolt from the
// quiver at his right hip with his near fist -> the quiver holds a motley sheaf of bolts he has gathered back off the
// floor, heads up: a broad barbed head, a needle bodkin, a plain iron head, a bent shaft, one mended with a thick twine
// whipping -> the one in his fist comes out re-fletched: one vane of leather, one of grey goose feather, one cut from a
// scrap of written parchment, its binding new red thread (Shot: every spent bolt comes back).
// 3D: the quiver hangs at his near hip (the rig's own quiver, measured at figure [262, 455] for its mouth), redrawn here
// larger over it as a leather case with a stitched seam, a rim of hardened leather at the mouth and a strap to the belt;
// the bolts lean in it at different angles, heads up. The drawn bolt runs up out of the mouth through his fist.
// Anchors: the quiver's mouth from the rig point; the near fist solved onto a point a bolt's half-length above the
// mouth; the drawn bolt on the line from the mouth to the fist, the fist redrawn over its shaft.
// Layers: figure (bow hidden) -> quiver back rim and inside -> bolts in it -> quiver body (over their lower ends) ->
// front rim -> the drawn bolt -> the fist over it.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_spent_quarrels', { land: [860, 120] });
  P.inkDefs(C);
  // closer: everything built at scale 1.7, then the layer enlarged 1.45 about the quiver's mouth
  const Z = 1.45, ZT = [500, 420]; C.raw(`<g transform="translate(${f(ZT[0] - 430 * Z)},${f(ZT[1] - 372 * Z)}) scale(${Z})">`);
  const s = 1.7, mouth = [430, 372], at = [mouth[0] - (262 - 318) * s, mouth[1] - (455 - 486) * s], o = { at, scale: s, hide: ['crossbow', 'upperarm_f', 'forearm_f', 'hand_f'] };   // the far arm is behind his body on the far side
  const R0 = A.hero(C, {}, o);
  const pull = [mouth[0] + 96, mouth[1] - 118];   // up and out to his right, the bolt half drawn on a slant
  const rn = A.reach(C, {}, 'n', pull, o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rn.pose, o); R.put();
  const fist = R.fist('n');
  // ---- the quiver: a stiff leather case hanging from the belt, its mouth an ellipse (seen a little from above)
  const qw = 52, qe = 0.34, axis = [-0.12, 1], al = Math.hypot(...axis), ax = [axis[0] / al, axis[1] / al], bot = [mouth[0] + ax[0] * 300, mouth[1] + ax[1] * 300];
  const ring = (c, w) => Array.from({ length: 32 }, (_, i) => { const t = i / 32 * Math.PI * 2; return [c[0] + Math.cos(t) * w, c[1] + Math.sin(t) * w * qe]; });
  const Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  C.raw(`<path d="${Dp(ring(mouth, qw))}" fill="#120a06" stroke="${INK}" stroke-width="3"/>`);
  // ---- the bolts in it, heads up, each different (back ones first)
  const bolts = [
    { dx: -22, ang: -98, L: 230, head: 'broad', w: 12, up: 150, shaft: '#9a7a4e' },
    { dx: 40, ang: -66, L: 230, head: 'iron', w: 12, up: 130, shaft: '#7a6040', bent: 1 },
    { dx: -6, ang: -92, L: 230, head: 'silver', w: 10, up: 132, shaft: '#a8824e' },
    { dx: -50, ang: -114, L: 230, head: 'iron', w: 13, up: 96, shaft: '#8a6a44', twine: 1 },
  ];
  for (const b of bolts) { const base = [mouth[0] + b.dx, mouth[1] + 4], r = b.ang * Math.PI / 180, d = [Math.cos(r), Math.sin(r)];
    let tip = [base[0] + d[0] * b.up, base[1] + d[1] * b.up];
    if (b.bent) { const mid = [base[0] + d[0] * b.up * 0.5, base[1] + d[1] * b.up * 0.5], r2 = (b.ang + 24) * Math.PI / 180, d2 = [Math.cos(r2), Math.sin(r2)]; tip = [mid[0] + d2[0] * b.up * 0.5, mid[1] + d2[1] * b.up * 0.5];
      A.bolt(C, mid, d, b.L, { head: 'iron', w: b.w, keep: [b.L * 0.2, b.L * 0.2 + b.up * 0.5], shaft: b.shaft });
      A.bolt(C, tip, d2, b.L, { head: b.head, w: b.w, keep: [0, b.up * 0.5 + 2], shaft: b.shaft });
      C.raw(`<circle cx="${f(mid[0])}" cy="${f(mid[1])}" r="5" fill="${b.shaft}" stroke="${INK}" stroke-width="1.6"/>`); }
    else A.bolt(C, tip, d, b.L, { head: b.head, w: b.w, keep: [0, b.up], shaft: b.shaft });
    if (b.twine) for (let k = 0; k < 7; k++) { const p = [base[0] + d[0] * (b.up * 0.4 + k * 4), base[1] + d[1] * (b.up * 0.4 + k * 4)]; C.raw(`<path d="M${f(p[0] - 8)},${f(p[1] + 3)}L${f(p[0] + 8)},${f(p[1] - 3)}" stroke="#2e2416" stroke-width="5" stroke-linecap="round"/><path d="M${f(p[0] - 7)},${f(p[1] + 2.4)}L${f(p[0] + 7)},${f(p[1] - 2.8)}" stroke="#cbbd98" stroke-width="3" stroke-linecap="round"/>`); }
    // mud caked on the lower shaft of the broadhead
    if (b.head === 'broad') { const p = [base[0] + d[0] * 24, base[1] + d[1] * 24]; C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="9" ry="14" fill="#3a2a1a" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${f(p[0] + 2)}" cy="${f(p[1] - 4)}" rx="3" ry="4" fill="#6a5034"/>`); } }
  // ---- the quiver's body over their lower ends: a leather tube, shaded round, a stitched seam, wear on its edge
  AL.tube(C, [mouth, A.lerp2(mouth, bot, 0.5), bot], qw * 2, qw * 1.84, { col: '#5a3a24', dark: '#1e1208', lite: '#a07650', spec: '#d8b08a', lx: 1, w: 3, open: true });
  { const sm = [mouth[0] + qw * 0.55, mouth[1] + 8], se = [bot[0] + qw * 0.5, bot[1]]; C.raw(`<path d="M${f(sm[0])},${f(sm[1])}L${f(se[0])},${f(se[1])}" stroke="#1a0e06" stroke-width="2.2"/>`);
    for (let i = 1; i < 22; i++) { const p = A.lerp2(sm, se, i / 22); C.raw(`<path d="M${f(p[0] - 4)},${f(p[1] - 2)}L${f(p[0] + 4)},${f(p[1] + 2)}" stroke="#c8a878" stroke-width="1.4" opacity="0.8"/>`); } }
  // the mouth's rim: a band of hardened leather, its front half over the bolts, lit along its top
  { const rr = ring(mouth, qw), front = rr.slice(0, 17); C.raw(`<path d="${Dp(front, false)}" stroke="${INK}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${Dp(front, false)}" stroke="#6a4a30" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${Dp(front.map(p => [p[0], p[1] - 3]), false)}" stroke="#c8a07a" stroke-width="2" fill="none" opacity="0.8"/>`); }
  // ---- the drawn bolt: from inside the mouth up through his fist, its head above the fist; re-fletched with three
  // mismatched vanes just clearing the rim, a new red binding
  const d0 = [fist[0] - mouth[0] - 6, fist[1] - mouth[1]], dl = Math.hypot(...d0), du = [d0[0] / dl, d0[1] / dl], nn = [-du[1], du[0]];
  const Lb = 1.9 * 101.28 * s * 0.72, tail = [mouth[0] + 6 + du[0] * 26, mouth[1] + du[1] * 26], tip = [tail[0] + du[0] * Lb, tail[1] + du[1] * Lb];
  // re-fletched with two mismatched vanes (dark leather and a scrap of written parchment), its binding new red thread
  A.bolt(C, tip, du, Lb, { head: 'iron', w: 14, halo: 3, vane: ['#5a3a22', '#eadfc0'], shaft: '#b8925c' });
  { const v = [tail[0] + du[0] * 34 + nn[0] * 14, tail[1] + du[1] * 34 + nn[1] * 14]; for (let i = 0; i < 3; i++) { const q = [v[0] + du[0] * i * 9, v[1] + du[1] * i * 9]; C.raw(`<path d="M${f(q[0])},${f(q[1])}L${f(q[0] + nn[0] * 8 + du[0] * 6)},${f(q[1] + nn[1] * 8 + du[1] * 6)}" stroke="#3a2a1a" stroke-width="1.6"/>`); } }
  { const p = [tail[0] + du[0] * Lb * 0.42, tail[1] + du[1] * Lb * 0.42]; for (const k of [0, 6, 12]) { const q = [p[0] + du[0] * k, p[1] + du[1] * k]; C.raw(`<path d="M${f(q[0] - nn[0] * 9)},${f(q[1] - nn[1] * 9)}L${f(q[0] + nn[0] * 9)},${f(q[1] + nn[1] * 9)}" stroke="#4a0a06" stroke-width="5.5"/><path d="M${f(q[0] - nn[0] * 8)},${f(q[1] - nn[1] * 8)}L${f(q[0] + nn[0] * 8)},${f(q[1] + nn[1] * 8)}" stroke="#c8301e" stroke-width="3.4"/>`); } }
  R.over(['hand_n']);
  C.raw('</g>');
  A.log('pv_spent_quarrels', `rn ${rn.d.toFixed(1)} fist ${fist.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
