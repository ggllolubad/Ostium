'use strict';
// Door Bar (or_forestalled). Chain: the foe means to strike: its cleaver comes down -> the Oracle, who saw it coming,
// has the door's bar up already, a heavy squared oak beam held slantwise across her in both fists, forearms over it ->
// the cleaver bites into the beam's top face and sticks there, splinters flying, the blow stopped dead (Stun).
// Anchor: her two fists (O.reach, each scored for its grip axis lying along the beam): the beam is the straight line
// through both measured fists, carried on past the far fist to its upper end. The bite is a point on the beam's top
// edge between her far fist and that end; the steel cleaver (parts_hx steelCleaver) is placed so the middle of its edge
// sits 14 px down into the wood there, and the foe's hand is put on the cleaver's grip (the foe's arm F solved back
// through its own frame, O.foeMap).
// Layers: sky -> floor shadows -> the foe (arm, no weapon) -> the Oracle (both arms hidden) -> the beam (front face,
// top face, end grain, iron straps) -> the cleaver -> the beam's front face again over the buried part of the blade,
// a dark notch at the bite -> splinters -> her arms and fists over the beam -> the foe's hand again on the grip.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), HX = require('../parts_hx'), CK = require('../../card_kit'), { hy, f, smooth } = K;
const HF = +(process.env.OR_HF || 0);
module.exports = () => {
  const id = 'or_forestalled';
  const C = hy.card(id, { land: [600, 180] }); P.inkDefs(C);
  const floor = 604, r = C.r || Math.random;
  // ---- the Oracle, braced upright; both fists on one straight beam, each grip lying along it
  const o = { at: [262, 468], scale: 1.24, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: -2, head: -8, hand_n: 0, hand_f: 0 };
  // both arms searched together (scratchpad orp/rt.js: every shoulder and elbow angle at 10-degree steps, both elbows
  // inside the rig's limits -150..8): the near fist low before her waist with its grip rising at 68 degrees, the far fist
  // on that same line 204 px further up it (off it by 11 px), its grip closest to the line's direction
  const bn = { pose: Object.assign({}, base, { upperarm_n: 0, forearm_n: 70 }) }, bf = { pose: Object.assign({}, bn.pose, { upperarm_f: -80, forearm_f: 0, hand_f: HF }) };
  const R = O.hero(C, bf.pose, o), fN = R.fist('n'), fF = R.fist('f');
  const u = O.norm([fF[0] - fN[0], fF[1] - fN[1]]), nT = [u[1], -u[0]];   // nT: toward the beam's top face (up-left of the line)
  const nTop = nT[1] < 0 ? nT : [-nT[0], -nT[1]];
  const w = 44, A = [fN[0] - u[0] * 110, fN[1] - u[1] * 110], B = [fF[0] + u[0] * 150, fF[1] + u[1] * 150], at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  const dv = [nTop[0] * w * 0.42 - u[0] * w * 0.34, nTop[1] * w * 0.42 - u[1] * w * 0.34];   // the top face's depth on the page (seen a little from below its lower end, so that end's grain shows)
  const fr = (p, k) => [p[0] + nTop[0] * k, p[1] + nTop[1] * k], add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
  // front face: from the line's lower edge (-w/2) to its upper edge (+w/2); top face: the upper edge pushed back by dv
  const ftA = fr(A, w / 2), ftB = fr(B, w / 2), fbA = fr(A, -w / 2), fbB = fr(B, -w / 2), front = [fbA, fbB, ftB, ftA], top = [ftA, ftB, add(ftB, dv), add(ftA, dv)], end = [fbA, add(fbA, dv), add(ftA, dv), ftA];
  // ---- the bite: on the beam's edge toward the foe (its right edge), halfway from her far fist to the beam's upper end.
  // A cleaver's edge runs along its handle, so where it bites the side of the beam the blade lies along the beam: its
  // edge along the beam tipped 17 degrees into the wood (the leading corner deepest), its middle 14 px in, the spine and
  // handle standing out toward the foe
  const tF = Math.hypot(fF[0] - A[0], fF[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]), tb = tF + (1 - tF) * 0.5, inn = [-nTop[0], -nTop[1]], bite = fr(at(tb), -w / 2);
  const ck = 1.15, side = -1, cu = O.norm([-u[0] + nTop[0] * 0.3, -u[1] + nTop[1] * 0.3]), cn = [cu[1] * side, -cu[0] * side], ca = Math.atan2(cu[1], cu[0]);
  const mid = add(bite, nTop, 14), hand = [mid[0] - (cu[0] * 70 + cn[0] * 43) * ck, mid[1] - (cu[1] * 70 + cn[1] * 43) * ck];
  // ---- the foe: its arm solved through its own frame so its hand lands on the cleaver's grip, just behind the hand point
  const fat = [792, floor], fh = 520, M = O.foeMap('hack', fat, fh), Q = M.Q, sq = 1, th = -Q.lean * Math.PI / 180;
  const toLocal = q => { const x = (q[0] - fat[0]) / M.s, y = (q[1] - fat[1]) / M.s / sq, d = [x - 0, y + 200], c = Math.cos(-th), s2 = Math.sin(-th); return [d[0] * c - d[1] * s2, -200 + d[0] * s2 + d[1] * c]; };
  const hL = toLocal(hand), sh = [-40, -430], el = [sh[0] + (hL[0] - sh[0]) * 0.55 - 30, sh[1] + (hL[1] - sh[1]) * 0.55 + 10];   // the elbow forward of the line from shoulder to hand: the arm swung down
  P.ground(C, 270, 190, floor + 2, 0.5); P.ground(C, fat[0], 150, floor + 2, 0.5);
  const Fm = hy.foe(C, 'hack', { at: fat, h: fh, weapon: 'none', hand: 'grip', F: [el, hL] });
  // ---- the Oracle, arms left for later
  const Rb = O.hero(C, bf.pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] })); Rb.put();
  // ---- the beam
  const oak = { front: '#6a4528', top: '#9c7246', end: '#b88a58', dark: '#2e1c0e', lite: '#d8b080' };
  const grain = (quad, n, col, op) => { let s = ''; for (let i = 1; i < n; i++) { const t = i / n + (r() - 0.5) * 0.05, a = [quad[0][0] + (quad[3][0] - quad[0][0]) * t, quad[0][1] + (quad[3][1] - quad[0][1]) * t], b = [quad[1][0] + (quad[2][0] - quad[1][0]) * t, quad[1][1] + (quad[2][1] - quad[1][1]) * t], pts = [];
      for (let j = 0; j <= 14; j++) { const k = j / 14, p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], wob = Math.sin(k * 9 + i * 2.1) * 1.6; pts.push([p[0] + nTop[0] * wob, p[1] + nTop[1] * wob]); }
      s += `<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="${col}" stroke-width="1.4" opacity="${op}"/>`; } return s; };
  const ringC = [(end[0][0] + end[2][0]) / 2, (end[0][1] + end[2][1]) / 2];
  let rings = ''; for (let k = 1; k <= 4; k++) rings += `<path d="${O.D(end.map(q => [ringC[0] + (q[0] - ringC[0]) * k / 5, ringC[1] + (q[1] - ringC[1]) * k / 5]), true)}" fill="none" stroke="${oak.dark}" stroke-width="1.3" opacity="0.55" stroke-linejoin="round"/>`;
  // iron straps: a band across the front and top faces, rivets on each
  const strap = t => { const c0 = at(t), c1 = at(t + 0.045), q = [fr(c0, -w / 2 - 1), fr(c1, -w / 2 - 1), fr(c1, w / 2), fr(c0, w / 2)], qt = [fr(c0, w / 2), fr(c1, w / 2), add(fr(c1, w / 2), dv), add(fr(c0, w / 2), dv)], rc = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], rt = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2];
    return `<path d="${O.D(q, true)}" fill="#3a3a42" stroke="#0a0a0c" stroke-width="2"/><path d="${O.D(qt, true)}" fill="#5a5a64" stroke="#0a0a0c" stroke-width="2"/><path d="${O.D([q[3], q[2]])}" stroke="#a8aab4" stroke-width="1.6"/>`
      + [0.25, 0.75].map(k => { const p = [rc[0] + (rt[0] - rc[0]) * k, rc[1] + (rt[1] - rc[1]) * k]; return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.2" fill="#6a6a74" stroke="#0a0a0c" stroke-width="1.2"/><circle cx="${f(p[0] - 1)}" cy="${f(p[1] - 1)}" r="1.1" fill="#d0d2da"/>`; }).join(''); };
  const beam = () => `<path d="${O.D(front, true)}" fill="${oak.front}" stroke="#120a04" stroke-width="3" stroke-linejoin="round"/>` + grain(front, 6, oak.dark, 0.5)
    + `<path d="${O.D(top, true)}" fill="${oak.top}" stroke="#120a04" stroke-width="3" stroke-linejoin="round"/>` + grain(top, 3, oak.dark, 0.4)
    + `<path d="${O.D([add(ftA, nTop, -2), add(ftB, nTop, -2)])}" stroke="${oak.lite}" stroke-width="2" opacity="0.7"/>`
    + `<path d="${O.D(end, true)}" fill="${oak.end}" stroke="#120a04" stroke-width="3" stroke-linejoin="round"/>` + rings
    + `<path d="${O.D([ringC, add(ringC, [end[0][0] - ringC[0], end[0][1] - ringC[1]], 0.85)])}" stroke="${oak.dark}" stroke-width="1.6"/>`   // a check (crack) in the end grain
    // a knot on the front face and a long check along it
    + (() => { const k = fr(at(0.4), -4); return `<ellipse cx="${f(k[0])}" cy="${f(k[1])}" rx="7" ry="4" transform="rotate(${f(Math.atan2(u[1], u[0]) * 180 / Math.PI)},${f(k[0])},${f(k[1])})" fill="#3e2614" stroke="${oak.dark}" stroke-width="1.4"/>`; })()
    + `<path d="${O.D([fr(at(0.55), 6), fr(at(0.68), 8)])}" stroke="${oak.dark}" stroke-width="2" opacity="0.7"/>`
    + strap(0.1) + strap(0.86);
  O.litG(C, () => C.raw(beam()));
  // ---- the cleaver in steel, then the front face again over the part of the blade buried in the wood
  const CL = HX.steelCleaver(C, hand, cu, side, ck);
  { const cid = 'bf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${O.D(front, true)}"/></clipPath>`);
    // the blade's buried part hidden: the front face redrawn over it (only near the bite), its grain too
    const patch = [fr(at(tb - 0.2), -w / 2 - 2), fr(at(tb + 0.2), -w / 2 - 2), fr(at(tb + 0.2), w / 2), fr(at(tb - 0.2), w / 2)];
    C.raw(`<g clip-path="url(#${cid})"><path d="${O.D(patch, true)}" fill="${oak.front}"/>${grain(front, 6, oak.dark, 0.5)}</g>`);
    C.raw(`<path d="${O.D([fbA, fbB])}" stroke="#120a04" stroke-width="3"/>`); }
  // the notch: a dark split in the top face either side of the blade, the wood lifted on its lips
  { const e0 = add(CL.edge[0], nTop, 0), e1 = add(CL.edge[1], nTop, 0), lo = [bite, add(bite, u, -18), add(bite, u, 18)];
    C.raw(`<path d="${O.D([add(bite, u, -40), add(add(bite, u, -8), nTop, 13), add(add(bite, u, 30), nTop, 10), add(bite, u, 44), add(add(bite, u, 6), inn, 4)], true)}" fill="#140a04" opacity="0.95"/>`
    + `<path d="${O.D([add(bite, u, -40), add(add(bite, u, -8), nTop, 13), add(add(bite, u, 30), nTop, 10)])}" fill="none" stroke="#e0b880" stroke-width="2" opacity="0.8"/>`); }
  // splinters: pale slivers of torn oak thrown up and out of the bite
  [[-70, 30, 1.2], [-40, 24, 1], [-10, 28, 1.1], [20, 20, 0.9], [-55, 42, 0.8]].forEach(([a, L, k]) => { const aa = a * Math.PI / 180, d = [Math.cos(aa), Math.sin(aa)], p0 = add(bite, d, 14), p1 = add(bite, d, 14 + L), nn = [-d[1], d[0]];
    C.raw(`<path d="${O.D([add(p0, nn, -2.4 * k), p1, add(p0, nn, 2.4 * k), add(p0, d, -3)], true)}" fill="#e8cc9a" stroke="#2a1608" stroke-width="1.3" stroke-linejoin="round"/>`);
    C.raw(`<path d="${O.D([add(bite, d, 6), add(bite, d, 12)])}" stroke="#f4e4c4" stroke-width="1.2" opacity="0.6"/>`); });
  // ---- her arms and fists over the beam
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true); R.over(['upperarm_f', 'forearm_f', 'hand_f'], true);
  // the foe's hand again, closed on the cleaver's grip (a dark fist over the handle)
  if (Fm.cloak) hy.regrip(C, add(hand, cu, -16 * ck), cu); else { const g = add(hand, cu, -18 * ck); C.raw(`<ellipse cx="${f(g[0])}" cy="${f(g[1])}" rx="${f(18 * M.s / 0.8)}" ry="${f(15 * M.s / 0.8)}" transform="rotate(${f(ca * 180 / Math.PI)},${f(g[0])},${f(g[1])})" fill="${O.foeFill(C)}" stroke="${C.pal[3]}" stroke-width="3" stroke-opacity="0.6"/>`); }
  if (process.env.OR_DBG) console.error(JSON.stringify({ fN, fF,  axN: R.gripAxis('n'), axF: R.gripAxis('f'), u, hand, hL, Fhand: Fm.hand }));
  C._R = R; return C.svg();
};
