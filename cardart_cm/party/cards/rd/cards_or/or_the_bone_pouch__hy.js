'use strict';
// Bone Pouch (or_the_bone_pouch, Augur). Chain: the Augur holds up her leather pouch of omen bones, its mouth open ->
// the knucklebones that once warned others rise out of it in a stream -> they wheel round the company (the Bulwark at
// her left, the Duelist at her right) in a ring, like moons, warding them (every hero gains Block and Ward).
// Anchor: the pouch (hung from her rope belt at the near hip; her near fist, solved (O.reach) to the front of her hip,
// holds its lip, and the pouch's neck is drawn from the fist's measured lower edge): the
// stream of bones starts at the pouch's mouth and runs up into the ring; the ring is an ellipse centred on her, wide
// enough to pass round all three (its ends just outside the outer figures' drawn bboxes), at their chest height; the
// bones on its far half are drawn before the figures, those on its near half after them.
// Layers: floor -> the far half of the ring (bones, the faint path) -> the Bulwark, the Duelist (mirrored) -> the Augur
// (near arm left for later) -> the pouch and its thong to the belt -> her near arm and fist over its lip -> the stream
// out of the mouth ->
// the near half of the ring.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_the_bone_pouch', C = hy.card(id, { land: [560, 200] }); P.inkDefs(C);
  const g = O.g, D = O.D, r = C.r, floor = 590;
  O.flags(C, 430, { vp: [560, -300], lp: [560, 560], lr: 560, col: '#5c564e', lop: 0.42 });
  // ---- the three: the Augur in the middle, the Bulwark at the left and the Duelist (mirrored) at the right, both
  // turned in to her
  const sA = 0.74, oA = { cls: 'oracle_augur', at: [520, floor - 301 * sA], scale: sA, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'] }, bA = { torso: -4, head: -10 };
  const oB = { cls: 'bulwark', at: [250, 380], scale: 0.62, hide: ['door', 'mace', 'bedroll', 'upperarm_f', 'forearm_f', 'hand_f'] }, pB = { torso: 0, head: -10, upperarm_n: 8, forearm_n: 16 };
  const oD = { cls: 'duelist', at: [850, 380], scale: 0.7, mirror: true, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, pD = { torso: -2, head: -12, upperarm_n: 10, forearm_n: 24 };
  // (stood on the floor by the lowest drawn point of their feet or shins: the Duelist's foot bones carry no outline)
  for (const [oo, pp] of [[oB, pB], [oD, pD]]) { const R0 = O.hero(C, pp, oo), fb = Math.max(...['foot_n', 'foot_f', 'shin_n', 'shin_f'].map(b => R0.bbox(b)[3]).filter(isFinite)); oo.at = [oo.at[0], oo.at[1] + floor - fb]; }
  const RA0 = O.hero(C, bA, oA), sh = RA0.J('upperarm_n'), pv = RA0.J('pelvis');
  const rn = O.reach(C, bA, 'n', [pv[0] + 46, pv[1] + 6], oA), pose = Object.assign({}, bA, rn.pose), RA = O.hero(C, pose, oA), q = RA.fist('n');
  const RB = O.hero(C, pB, oB), RD = O.hero(C, pD, oD);
  // ---- the ring: centred on the Augur at chest height, passing just outside the Bulwark's and the Duelist's outlines
  const bbB = ['torso', 'head', 'upperarm_n', 'forearm_n', 'hand_n', 'pelvis'].map(b => RB.bbox(b)).filter(b => isFinite(b[0])), bbD = ['torso', 'head', 'upperarm_n', 'forearm_n', 'hand_n', 'pelvis', 'cape', 'rapier'].map(b => RD.bbox(b)).filter(b => isFinite(b[0]));
  const xL = Math.min(...bbB.map(b => b[0])) - 26, xR = Math.max(...bbD.map(b => b[2])) + 26, cy = RA.J('torso')[1] + 6, RC = [(xL + xR) / 2, cy], RX = (xR - xL) / 2, RY = 74, tilt = -3 * Math.PI / 180;
  const ring = th => { const x = Math.cos(th) * RX, y = Math.sin(th) * RY; return [RC[0] + x * Math.cos(tilt) - y * Math.sin(tilt), RC[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
  // the bones' places round the ring (th: sin > 0 is the near half), each a little off the line, turned as they tumble
  const bones = []; for (let i = 0; i < 18; i++) bones.push({ th: i / 18 * 2 * Math.PI + 0.12, a: r() * 360, k: 1.15 + r() * 0.2, j: 0 });
  const drawHalf = near => { let s = ''; const pts = []; for (let i = 0; i <= 60; i++) { const th = (near ? 0 : Math.PI) + i / 60 * Math.PI; pts.push(ring(th)); }
    // the path: a faint pale wake along the ring (brighter on the near half)
    C.raw(`<path d="${D(pts)}" stroke="#f4ead0" stroke-width="${near ? 16 : 10}" fill="none" opacity="${near ? 0.16 : 0.08}" stroke-linecap="round" filter="url(#soft)"/><path d="${D(pts)}" stroke="#fff6e0" stroke-width="${near ? 2.2 : 1.4}" fill="none" opacity="${near ? 0.45 : 0.25}" stroke-linecap="round"/>`);
    for (const b of bones) { const sn = Math.sin(b.th); if ((sn > 0) !== near) continue; const p = ring(b.th), pp = [p[0], p[1] + b.j], kk = b.k * (near ? 1.15 : 0.8);
      // each bone's own short trail behind it along the ring (they wheel anticlockwise as seen: toward lower th)
      const tr = []; for (let m = 0; m <= 6; m++) { const t2 = b.th + m * 0.045; const q2 = ring(t2); tr.push([q2[0], q2[1] + b.j]); }
      C.raw(`<path d="${D(tr)}" stroke="#f4ead0" stroke-width="${g(5 * kk)}" fill="none" opacity="${near ? 0.3 : 0.18}" stroke-linecap="round" filter="url(#soft)"/>`);
      O.knuckle(C, pp, b.a, kk); if (!near) C.raw(`<circle cx="${g(pp[0])}" cy="${g(pp[1])}" r="${g(15 * kk)}" fill="#1a1018" opacity="0.28"/>`); } };
  drawHalf(false);
  for (const oo of [oB, oA, oD]) P.ground(C, oo.at[0], 150, floor + 2, 0.5);
  RB.over(RB.bones(), true); RD.over(RD.bones(), true);
  O.hero(C, pose, Object.assign({}, oA, { hide: [...oA.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  // ---- the pouch: a soft leather sack hung from her rope belt by a thong, at her near hip; her fist holds its lip and
  // pulls the gathered mouth open. Lopsided belly sagging with the weight, creases running down from the tied neck,
  // the frill above the tie turned open round a dark mouth, the thong's knot at the belt.
  const hb = RA.bbox('hand_n'), neck = [q[0] + 4, hb[3] + 4], PH = 128, PW = 90, leather = '#8a6a44';
  { const n0 = neck, body = [[n0[0] - 15, n0[1]], [n0[0] - 26, n0[1] + 16], [n0[0] - PW * 0.42, n0[1] + PH * 0.42], [n0[0] - PW * 0.56, n0[1] + PH * 0.8], [n0[0] - PW * 0.3, n0[1] + PH * 1.02], [n0[0] + PW * 0.18, n0[1] + PH * 0.96], [n0[0] + PW * 0.44, n0[1] + PH * 0.74], [n0[0] + PW * 0.4, n0[1] + PH * 0.38], [n0[0] + 24, n0[1] + 14], [n0[0] + 15, n0[1]]];
    const bd = K.smooth(body, true);
    C.cel(bd, leather, { w: 4.5, shadow: K.smooth([[n0[0] - PW * 0.7, n0[1] + PH * 0.3], [n0[0] - PW * 0.1, n0[1] + PH * 0.45], [n0[0] + PW * 0.1, n0[1] + PH * 1.1], [n0[0] - PW * 0.7, n0[1] + PH * 1.1]], true), sh: 'rgba(20,8,2,0.5)', hatch: 0.25, tone: 0.22 });
    // the weave of the cloth over it (fine crossing hatch, clipped to the sack)
    { const wid = O.weave(C, '#1a0c04', 0.3, 4.5); C.raw(`<path d="${bd}" fill="${wid}"/>`); }
    let s = '';
    // creases fanning down from the tied neck, the belly's lit side, a worn patch, the bottom seam
    for (let i = 0; i < 5; i++) { const x0 = n0[0] - 12 + i * 6, a = (-0.5 + i * 0.25); s += `<path d="M${g(x0)},${g(n0[1] + 14)} q${g(a * 18)},${g(18 + r() * 6)} ${g(a * 30 + (r() - 0.5) * 6)},${g(34 + r() * 14)}" stroke="#2a1408" stroke-width="1.8" fill="none" opacity="0.65" stroke-linecap="round"/>`; }
    s += `<path d="M${g(n0[0] + PW * 0.32)},${g(n0[1] + PH * 0.3)} Q${g(n0[0] + PW * 0.5)},${g(n0[1] + PH * 0.55)} ${g(n0[0] + PW * 0.34)},${g(n0[1] + PH * 0.86)}" stroke="#d09a64" stroke-width="3.2" fill="none" opacity="0.55" stroke-linecap="round"/>`;
    s += `<ellipse cx="${g(n0[0] + PW * 0.1)}" cy="${g(n0[1] + PH * 0.62)}" rx="12" ry="9" fill="#a8784a" opacity="0.3"/>`;
    for (let i = 0; i < 7; i++) { const t = i / 6, x = n0[0] - PW * 0.36 + t * PW * 0.72, y = n0[1] + PH * (0.93 + Math.sin(t * Math.PI) * 0.05); s += `<path d="M${g(x - 3)},${g(y - 2)} l5,3" stroke="#d8c09a" stroke-width="1.4" opacity="0.7"/>`; }
    // the tie round the neck: two turns of thong
    for (const dy of [2, 8]) s += `<path d="M${g(n0[0] - 17)},${g(n0[1] + dy)} Q${g(n0[0])},${g(n0[1] + dy + 5)} ${g(n0[0] + 17)},${g(n0[1] + dy)}" stroke="#120804" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${g(n0[0] - 17)},${g(n0[1] + dy)} Q${g(n0[0])},${g(n0[1] + dy + 5)} ${g(n0[0] + 17)},${g(n0[1] + dy)}" stroke="#b08c58" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    C.raw(s);
    // the frill above the tie, pulled open: an irregular leather rim round the dark mouth (her fist holds its near lip)
    const fr = [], fr2 = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI, w = 26 + Math.sin(i * 1.7) * 3; fr.push([n0[0] + Math.cos(a) * w, n0[1] - 2 + Math.sin(a) * 15 + (i % 2 ? 3 : 0)]); fr2.push([n0[0] + Math.cos(a) * w * 0.7, n0[1] - 1 + Math.sin(a) * 8]); }
    C.raw(`<path d="${D(fr.concat([[n0[0] + 16, n0[1] + 2], [n0[0] - 16, n0[1] + 2]]), true)}" fill="${leather}" stroke="#120804" stroke-width="3" stroke-linejoin="round"/><path d="${D(fr2.concat([[n0[0] + 15, n0[1]], [n0[0] - 15, n0[1]]]), true)}" fill="#120604"/><path d="${D(fr.slice(2, 9))}" stroke="#d09a64" stroke-width="1.8" fill="none" opacity="0.6"/>`);
    // the thong from the neck up to the rope belt, knotted there
    const belt = [n0[0] - 10, RA.J('pelvis')[1] - 22]; O.thread(C, [[n0[0] - 12, n0[1] + 4], [n0[0] - 18, (n0[1] + belt[1]) / 2], belt], 3.2, { col: '#b08c58', dark: '#4e3820', lite: '#e6d0a0' }); O.cordKnot(C, belt, 0, 5.5, { col: '#b08c58', dark: '#4e3820', lite: '#e6d0a0' }); }
  const mouth = [neck[0] + 4, neck[1] - 8];
  RA.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- the stream: bones lifting out of the mouth, one behind another, up and round into the ring's near-left side
  { const join = ring(Math.PI * 0.75), c1 = [mouth[0] + 40, mouth[1] - 110], c2 = [join[0] + 160, join[1] - 120], pts = [];
    for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t; pts.push([u * u * u * mouth[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * join[0], u * u * u * mouth[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * join[1]]); }
    C.raw(`<path d="${D(pts)}" stroke="#f4ead0" stroke-width="10" fill="none" opacity="0.14" stroke-linecap="round" filter="url(#soft)"/>`);
    for (const t of [0.1, 0.24, 0.4, 0.57, 0.74]) { const p = pts[Math.round(t * 30)]; O.knuckle(C, p, r() * 360, 0.9 + t * 0.3); } }
  drawHalf(true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ xL, xR, RC, q, d: rn.d, B: RB.bbox('torso'), Dd: RD.bbox('torso'), oB: oB.at, oD: oD.at }));
  return C.svg();
};
