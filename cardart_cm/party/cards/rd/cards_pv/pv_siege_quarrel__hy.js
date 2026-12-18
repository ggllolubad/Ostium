'use strict';
// Siege Quarrel. Stance RECOIL (2/2), small and deep. Depth staging: the foe huge in the right foreground, him small at
// the left in the middle distance.
// Chain: the Pursuivant (small, left) has loosed; his bow kicked up -> a bolt as thick as a thumb (heavy square head,
// long leather vanes; w 24 at this distance, the thickest bolt in the calling) on a trail that widens toward us -> has
// split the foe's plank shield down the grain: the two halves burst apart along a jagged splintered seam, the iron rim
// bent open at the split, slivers flying -> the head driven on through the gap into the foe's chest; the foe rocks back.
// 3D: the camera at his eye height: he stands far off (feet on the floor at 488), the foe a step from the camera (its
// feet below the frame). The bolt flies level, so its projected line falls toward us (perspective). The shield is turned
// toward the camera (its face at ~0.62 width, its thickness on its right edge); the foe's near hand grips its right half
// at the edge.
// Anchors: aim() for his pose; the hit point on the shield's seam at the foe's measured chest height; the halves turned
// about their outer foot corners; the bolt on the line muzzle -> hit.
// Layers: floor -> him -> trail -> foe -> foe arm -> left half -> splinters behind -> bolt -> right half -> splinters in
// front -> his shock arcs.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_siege_quarrel', { land: [610, 380] });
  P.inkDefs(C);
  S.floorFade(C, 410, { col: '#3e3226', op: 0.85, band: 100 });
  const s = 0.42, base = { torso: -14, head: -10 }, o = { at: [210, 384], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, base, o), hj = R0.J('head'), cheek = [hj[0] + 22 * s, hj[1] - 40 * s];
  const Q = A.aim(C, base, o, { butt: cheek, deg: 4, ua: [-180, 180, 6], fa: [-160, 40, 6], bend: [-150, 5], wrist: [-180, 180] });
  Q.R.put();
  const m = Q.B.boltTip, hit = [640, 352], u0 = [hit[0] - m[0], hit[1] - m[1]], ul = Math.hypot(u0[0], u0[1]), u = [u0[0] / ul, u0[1] / ul], nn = [-u[1], u[0]];
  // the kick at his shoulder: two short arcs behind the butt
  { const bt = Q.B.butt; for (const [r, op] of [[12, 0.6], [19, 0.35]]) C.raw(`<path d="M${f(bt[0] - r * 0.3)},${f(bt[1] - r)}A${r},${r} 0 0 0 ${f(bt[0] - r * 0.3)},${f(bt[1] + r)}" stroke="#f0e4cc" stroke-width="2.2" fill="none" opacity="${op}"/>`); }
  // the trail: from the muzzle, widening as it comes toward us
  { const a = [m[0] + u[0] * 14, m[1] + u[1] * 14], b = [hit[0] - u[0] * 300, hit[1] - u[1] * 300], gid = 'tr' + C.id_();
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="#efe2c6" stop-opacity="0.05"/><stop offset="1" stop-color="#efe2c6" stop-opacity="0.4"/></linearGradient>`);
    C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0] + nn[0] * 16)},${f(b[1] + nn[1] * 16)}L${f(b[0] - nn[0] * 16)},${f(b[1] - nn[1] * 16)}Z" fill="url(#${gid})"/>`);
    A.trailBack(C, [hit[0] - u[0] * 190, hit[1] - u[1] * 190], u, 90, { n: 4, spread: 10, op: 0.45 }); }
  // the foe, rocked back
  const F = hy.foe(C, 'recoil', { at: [740, 990], h: 880 });
  // ---- the shield: four planks, turned toward us. S(a, b): a across (-1 left .. 1 right), b down (-1 top .. 1 foot)
  const c = [668, 520], W = 200, H = 480, wx = [0.62, 0.1], hy2 = [0.05, 1];
  const S0 = (a, b) => [c[0] + wx[0] * W * a + hy2[0] * H / 2 * b, c[1] + wx[1] * W * a + hy2[1] * H / 2 * b];
  const bh = (hit[1] - c[1]) / (H / 2), sa = -0.06;   // the seam: the joint between the 2nd and 3rd planks, a little left of centre
  let zz = 5; const rnd = () => ((zz = (zz * 9301 + 49297) % 233280) / 233280);
  const seam = []; { let a = sa; for (let i = 0; i <= 30; i++) { const b = -1 + i / 15, near = Math.abs(b - bh) < 0.5 ? 1.7 : 1; a = sa + Math.max(-0.07, Math.min(0.07, a - sa + (rnd() - 0.5) * 0.07 * near)); seam.push([a + (rnd() < 0.18 ? (rnd() - 0.5) * 0.1 * near : 0), b]); } }   // a ragged split along the grain, worst round the hit
  const turn = (p, piv, d, sh) => { const r = d * Math.PI / 180, x = p[0] - piv[0], y = p[1] - piv[1]; return [piv[0] + x * Math.cos(r) - y * Math.sin(r) + sh[0], piv[1] + x * Math.sin(r) + y * Math.cos(r) + sh[1]]; };
  const halves = [{ side: -1, piv: S0(-1, 1), d: -21, sh: [-20, 24] }, { side: 1, piv: S0(1, 1), d: 8, sh: [28, 2] }];
  const halfPoly = h => { const sm = seam.map(([a, b]) => S0(a, b)); return h.side < 0 ? [S0(-1, -1), ...sm, S0(-1, 1)] : [S0(1, -1), S0(1, 1), ...sm.slice().reverse()]; };
  const drawHalf = h => { const T = p => turn(p, h.piv, h.d, h.sh), poly = halfPoly(h).map(T), D = 'M' + poly.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
    // its thickness: a dark strip along its outer right side (the right half) or the split face (the left half)
    const thick = h.side > 0 ? [S0(1, -1), S0(1, 1)].map(T) : seam.map(([a, b]) => T(S0(a, b)));
    C.raw(`<path d="M${thick.map(p => f(p[0]) + ',' + f(p[1])).join('L')}L${thick.slice().reverse().map(p => f(p[0] + 11) + ',' + f(p[1] + 3)).join('L')}Z" fill="${h.side > 0 ? '#2a1a0e' : '#c8a070'}" stroke="${INK}" stroke-width="2.6"/>`);
    const gid = 'sh' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(S0(-1, -1)[0])}" y1="${f(S0(-1, -1)[1])}" x2="${f(S0(1, 1)[0])}" y2="${f(S0(1, 1)[1])}"><stop offset="0" stop-color="#8a6644"/><stop offset="0.5" stop-color="#6a4a30"/><stop offset="1" stop-color="#3a2616"/></linearGradient>`);
    C.raw(`<path d="${D}" fill="url(#${gid})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    // plank joints and grain (vertical, along b), nails at the battens behind
    const cid = 'hc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${D}"/></clipPath>`); let g = `<g clip-path="url(#${cid})">`;
    for (const a of [-0.5, 0.5]) { const p = [S0(a, -1), S0(a, 1)].map(T); g += `<path d="M${f(p[0][0])},${f(p[0][1])}L${f(p[1][0])},${f(p[1][1])}" stroke="#1a0e06" stroke-width="3"/><path d="M${f(p[0][0] + 3)},${f(p[0][1])}L${f(p[1][0] + 3)},${f(p[1][1])}" stroke="#b08a60" stroke-width="1.4" opacity="0.6"/>`; }
    for (let k = 0; k < 26; k++) { const a = -1 + rnd() * 2, b0 = -1 + rnd() * 1.4, b1 = b0 + 0.3 + rnd() * 0.5, p = [S0(a, b0), S0(a + (rnd() - 0.5) * 0.04, b1)].map(T); g += `<path d="M${f(p[0][0])},${f(p[0][1])}Q${f((p[0][0] + p[1][0]) / 2 + (rnd() - 0.5) * 6)},${f((p[0][1] + p[1][1]) / 2)} ${f(p[1][0])},${f(p[1][1])}" stroke="#2a1a0e" stroke-width="${f(1 + rnd())}" opacity="0.55" fill="none"/>`; }
    // a faded painted band across it (red ochre, chipped)
    { const p = [S0(-1, -0.1), S0(1, 0.25), S0(1, 0.42), S0(-1, 0.07)].map(T); g += `<path d="M${p.map(q => f(q[0]) + ',' + f(q[1])).join('L')}Z" fill="#7a2a1a" opacity="0.55"/>`; }
    g += '</g>'; C.raw(g);
    for (const b of [-0.6, 0.55]) for (const a of [-0.78, -0.28, 0.22, 0.72]) if ((a < sa) === (h.side < 0)) A.rivet(C, T(S0(a, b)), 4.2, '#3a3e42');
    // the iron rim along its outer edges, bent open where it was torn at the seam
    const top = h.side < 0 ? [S0(-1, 0.3), S0(-1, -1), S0(-0.5, -1.02), S0(sa - 0.02, -1)] : [S0(1, 0.3), S0(1, -1), S0(0.5, -1.02), S0(sa + 0.06, -1)];
    const tp = top.map(T), end = tp[3], bentTip = [end[0] + h.side * 6, end[1] - 26];
    A.fbar(C, [...tp, bentTip], 13, { pal: A.PAL.iron, t: 4, dents: 2, seed: 7 + h.side });
    for (let i = 0; i < 3; i++) A.rivet(C, A.lerp2(tp[0], tp[1], 0.2 + i * 0.3), 3.6);
    // the splintered split face: long pale slivers standing proud along the seam near the hit
    const sm = seam.map(([a, b]) => T(S0(a, b)));
    for (let i = 5; i < 26; i += 2) { const p = sm[i], L = 12 + rnd() * 22 * (Math.abs(seam[i][1] - bh) < 0.5 ? 1.8 : 0.8), d = [-h.side * 0.9, -0.4 + rnd() * 0.8];
      C.raw(`<path d="M${f(p[0])},${f(p[1] - 3)}L${f(p[0] + d[0] * L)},${f(p[1] + d[1] * L)}L${f(p[0])},${f(p[1] + 4)}Z" fill="#d8b888" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`); }
    return poly; };
  // the foe's near arm: behind the right half, its hand gripping that half's right edge
  { const T = p => turn(p, halves[1].piv, halves[1].d, halves[1].sh), ed = T(S0(1, -0.8)); A.foeArm(C, F.shoulder, [F.shoulder[0] + 70, F.shoulder[1] + 110], [ed[0] + 4, ed[1] + 6], 880 / 600, { hand: 'fist' }); }
  drawHalf(halves[0]);
  // slivers flying (behind the bolt), then the bolt through the seam, its head buried in the foe behind the right half
  const sliv = (p, a, L, w) => C.raw(`<path d="M${f(p[0])},${f(p[1])}L${f(p[0] + Math.cos(a) * L)},${f(p[1] + Math.sin(a) * L)}L${f(p[0] + Math.cos(a + 0.12) * L * 0.4 + Math.cos(a + 1.57) * w)},${f(p[1] + Math.sin(a + 0.12) * L * 0.4 + Math.sin(a + 1.57) * w)}Z" fill="#c8a070" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`);
  for (let i = 0; i < 6; i++) { const a = Math.atan2(u[1], u[0]) + (rnd() - 0.5) * 2.4 - 1.2, d = 40 + rnd() * 70; sliv([hit[0] + Math.cos(a) * d, hit[1] + Math.sin(a) * d], a + (rnd() - 0.5), 18 + rnd() * 26, 4); }
  // the bolt has gone through the split: only its tail (vanes) stands out of the seam on his side; the shaft is hidden
  // by the right half; it shows again between the right half's back edge and the foe, its head sunk in the foe's chest
  const rp0 = halfPoly(halves[1]).map(p => turn(p, halves[1].piv, halves[1].d, halves[1].sh)), xs = A.crossings(rp0, hit, u), xR = xs.length ? xs[xs.length - 1] : 160;
  const pe = [hit[0] + u[0] * (xR + 46), hit[1] + u[1] * (xR + 46)], tip = [pe[0] + u[0] * 70, pe[1] + u[1] * 70], tail = [hit[0] - u[0] * 110, hit[1] - u[1] * 110];
  const L = Math.hypot(tip[0] - tail[0], tip[1] - tail[1]), dHit = Math.hypot(tip[0] - hit[0], tip[1] - hit[1]);
  A.bolt(C, tip, u, L, { head: 'heavy', w: 24, halo: 3, keep: [74, L + 5], vane: ['#5a3a22', '#e2d4ae'] });   // the right half, drawn next, hides it where it passes behind the board
  drawHalf(halves[1]);
  // splinters burst off the right half's split edge where the bolt tore through it
  const ent = [hit[0] + u[0] * (xs.length ? xs[0] : 60), hit[1] + u[1] * (xs.length ? xs[0] : 60)];
  for (let i = 0; i < 9; i++) { const a = Math.atan2(u[1], u[0]) + Math.PI + (rnd() - 0.5) * 2.6, d = 10 + rnd() * 36; sliv([ent[0] + Math.cos(a) * d, ent[1] + Math.sin(a) * d], a + (rnd() - 0.5) * 0.9, 14 + rnd() * 22, 3); }
  for (let i = 0; i < 6; i++) { const a = -0.3 + (rnd() - 0.5) * 3.6, d = 60 + rnd() * 110; sliv([hit[0] + Math.cos(a) * d, hit[1] + Math.sin(a) * d], a + (rnd() - 0.5) * 0.8, 16 + rnd() * 30, 3 + rnd() * 3); }
  // beyond the boards: the shaft into the foe's chest, blood where it went in
  P.blood(C, [pe[0] + u[0] * 8, pe[1] + u[1] * 8 + 4], 13, { runs: 2, run: 60, fleck: 3 });
  for (const [d, dy, r] of [[-14, -16, 4.5], [-30, -8, 3.6], [-8, 20, 3]]) P.bloodDrop(C, [pe[0] + u[0] * d, pe[1] + u[1] * d + dy], r);
  // its fingers curled round the right half's back edge onto the board's face (it holds the shield by the edge)
  { const T = p => turn(p, halves[1].piv, halves[1].d, halves[1].sh), e0 = T(S0(1, -0.92)), e1 = T(S0(1, -0.68)), ev = [e1[0] - e0[0], e1[1] - e0[1]], el = Math.hypot(ev[0], ev[1]), eu = [ev[0] / el, ev[1] / el], en = [-eu[1], eu[0]];
    const sd = (en[0] < 0 ? 1 : -1);   // toward the board's face (left of the edge)
    for (let i = 0; i < 4; i++) { const c = [e0[0] + eu[0] * (8 + i * 15), e0[1] + eu[1] * (8 + i * 15)], tipF = [c[0] - en[0] * sd * 22, c[1] - en[1] * sd * 22];
      C.raw(`<path d="M${f(c[0] + en[0] * sd * 10 - eu[0] * 7)},${f(c[1] + en[1] * sd * 10 - eu[1] * 7)}L${f(tipF[0] - eu[0] * 6)},${f(tipF[1] - eu[1] * 6)}Q${f(tipF[0] - en[0] * sd * 6)},${f(tipF[1] - en[1] * sd * 6)} ${f(tipF[0] + eu[0] * 6)},${f(tipF[1] + eu[1] * 6)}L${f(c[0] + en[0] * sd * 10 + eu[0] * 7)},${f(c[1] + en[1] * sd * 10 + eu[1] * 7)}Z" fill="#1a1210" stroke="#c8a070" stroke-opacity="0.6" stroke-width="2.6" stroke-linejoin="round"/>`); } }
  A.sparks(C, ent, u, 30, { n: 4, sp: 40, seed: 3 });
  A.log('pv_siege_quarrel', `d ${Q.d.toFixed(1)} m ${m.map(Math.round)} F ${F.chest.map(Math.round)} eyes ${F.head.map(Math.round)}`);
  return C.svg();
};
