'use strict';
// Divining Rod (or_cassandra, Augur). Chain: a foe hews at the Bulwark and its cleaver bites into his door (it hits
// another hero) -> the Augur dowses with a forked hazel rod, a prong in each fist, and its stem wrenches over and points at it -> the foe is thrown
// back by its own blow, one of her omen bones driven into its striking forearm (it takes damage and is Marked).
// Anchor: the foe's empty hand (measured on a probe of the foe): the cleaver it let go of hangs with its haft's end just
// beyond that hand, its blade bitten into the Bulwark's door, and the Bulwark is placed so the door's drawn leading face
// (measured at the bite's height) stands at the blade; the bone sits in the middle of the foe's forearm (its elbow and
// hand, measured). The Augur's two fists are solved (O.reach, near then far) to points low before her waist; each prong runs
// from its fist to the fork, and the stem runs on from the fork aimed at the bone in the foe's forearm.
// Layers: floor -> foe in the middle (with the bone and its blood) -> the Bulwark at the right (mirrored) and his door ->
// the cleaver in the door -> the Augur at the left
// (near arm left for later) -> the far prong, her far forearm and fist over it -> the near prong, the stem -> her near
// arm and fist over the near prong.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_cassandra', C = hy.card(id, { land: [600, 180] }); P.inkDefs(C);
  const g = O.g, D = O.D, r = C.r, floor = 690;   // the floor line lies below the frame: a closer shot, all three cut at the shins
  O.flags(C, 450, { vp: [560, -300], lp: [600, 560], lr: 560, col: '#5c564e', lop: 0.42 });
  // ---- the foe in the middle, facing right, thrown back by its own blow, its empty hand still out where it let go
  const fh = 480, fx = 600, cAng = 180 - 18, cS = 0.7, cu = [Math.cos(cAng * Math.PI / 180), Math.sin(cAng * Math.PI / 180)];
  const Fm = hy.foe(C, 'rebound', { at: [fx, floor], h: fh, weapon: 'none', flip: true, measure: true });
  // the cleaver it let go of: its haft's end 22 px beyond the hand, the blade bitten into the door's face
  const haftEnd = [Fm.hand[0] + 22, Fm.hand[1] + 46], hit = [haftEnd[0] - cu[0] * 180 * cS, haftEnd[1] - cu[1] * 180 * cS];
  // ---- the Bulwark at the right, mirrored (facing the foe), braced behind his door: placed so the door's leading
  // (left) face, measured at the bite's height, stands at the bite
  const bo = { cls: 'bulwark', at: [960, 380], scale: 0.84, mirror: true, hide: ['mace', 'bedroll', 'upperarm_n', 'forearm_n', 'hand_n'] }, bPose = { torso: 8, head: 4 };
  { const B0 = O.hero(C, bPose, bo), fb = Math.max(...['foot_n', 'foot_f', 'shin_n', 'shin_f'].map(k => B0.bbox(k)[3]).filter(isFinite)); bo.at = [bo.at[0], bo.at[1] + floor - fb]; }
  { const B1 = O.hero(C, bPose, bo), fl = B1.pts('door').filter(q => Math.abs(q[1] - hit[1]) < 16).reduce((m, q) => Math.min(m, q[0]), 1e9); bo.at = [bo.at[0] + hit[0] - 6 - fl, bo.at[1]]; }
  const B = O.hero(C, bPose, bo), db = B.bbox('door');
  P.ground(C, fx, 150, floor + 2, 0.5); P.ground(C, bo.at[0], 220, floor + 2, 0.5);
  const F = hy.foe(C, 'rebound', { at: [fx, floor], h: fh, weapon: 'none', flip: true });
  // the omen bone driven into the middle of its forearm, blood running from the wound
  const fa = O.lerp(F.elbow, F.hand, 0.5), fu = O.norm([F.hand[0] - F.elbow[0], F.hand[1] - F.elbow[1]]);
  { const a = Math.atan2(fu[1], fu[0]) + 2.0, tip = [fa[0] + Math.cos(a) * 6, fa[1] + Math.sin(a) * 6], butt = [fa[0] - Math.cos(a) * 44, fa[1] - Math.sin(a) * 44];
    O.bloodRun(C, [[fa[0], fa[1] + 6], [fa[0] + 2, fa[1] + 22], [fa[0] - 1, fa[1] + 40]], 6, 3);
    O.litG(C, () => { const nn = [-Math.sin(a), Math.cos(a)];
      C.raw(`<path d="${D([[butt[0] + nn[0] * 7, butt[1] + nn[1] * 7], [tip[0] + nn[0] * 2, tip[1] + nn[1] * 2], [tip[0] - nn[0] * 2, tip[1] - nn[1] * 2], [butt[0] - nn[0] * 6, butt[1] - nn[1] * 6]], true)}" fill="#e6dcc4" stroke="#140a04" stroke-width="2.4" stroke-linejoin="round"/>`
        + `<ellipse cx="${g(butt[0])}" cy="${g(butt[1])}" rx="9" ry="7" transform="rotate(${g(a * 180 / Math.PI)} ${g(butt[0])} ${g(butt[1])})" fill="#efe6d0" stroke="#140a04" stroke-width="2.4"/><path d="${D([O.lerp(butt, tip, 0.15), O.lerp(butt, tip, 0.8)].map(p => [p[0] + nn[0] * 2.5, p[1] + nn[1] * 2.5]))}" stroke="#fffaf0" stroke-width="1.6" opacity="0.8"/><path d="${D([O.lerp(butt, tip, 0.2), O.lerp(butt, tip, 0.85)].map(p => [p[0] - nn[0] * 3, p[1] - nn[1] * 3]))}" stroke="#8a7a5a" stroke-width="1.6" opacity="0.7"/>`); });
    C.raw(`<path d="M${g(tip[0])},${g(tip[1])} l3,2" stroke="#6a0a06" stroke-width="4" stroke-linecap="round"/>`); }
  B.put();
  // the cleaver bitten into the door's face, its haft standing out toward the foe, a few splinters lifted round the bite
  P.cleaver(C, hit, cAng, cS);
  for (const [dx, dy, a] of [[-2, -20, -40], [-4, 22, 30]]) C.raw(`<path d="M${g(hit[0] + dx)},${g(hit[1] + dy)} l${g(Math.cos(a * Math.PI / 180) * 14)},${g(Math.sin(a * Math.PI / 180) * 14)} l-3,4 Z" fill="#c8a070" stroke="#140a04" stroke-width="1.4"/>`);
  // ---- the Augur at the left, dowsing: both fists low before her waist, each on one prong of the forked rod, the stem
  // out ahead of her and wrenched over toward the foe. The far fist sits a little ahead of and above the near one (the
  // far upper arm hangs hidden behind her body; only its forearm shows)
  const o = { cls: 'oracle_augur', at: [150, 380], scale: 0.96, hide: ['hourglass', 'robe_front'] }, base = { torso: 8, head: 8 };
  { o.at = [o.at[0], floor - 301 * o.scale]; }
  const R0 = O.hero(C, base, o), pv = R0.J('pelvis'), sh = R0.J('upperarm_n');
  const tn = [sh[0] + 100, pv[1] - 36], tf = [tn[0] + 22, tn[1] - 48];
  const rn = O.reach(C, base, 'n', tn, o), b1 = Object.assign({}, base, rn.pose), rf = O.reach(C, b1, 'f', tf, o, { ua: [-30, 30], fa: [-140, 6] }), pose = Object.assign({}, b1, rf.pose), R = O.hero(C, pose, o), qn = R.fist('n'), qf = R.fist('f');
  P.ground(C, o.at[0], 170, floor + 2, 0.5);
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  // the rod: each prong runs out of its fist (the far one first, behind) forward to the fork; the stem goes on from the
  // fork toward the bone in the foe's arm, bowing down and then up as it is pulled
  const mid = O.lerp(qn, qf, 0.5), aim = O.norm([fa[0] - mid[0], fa[1] - mid[1]]), fork = [mid[0] + aim[0] * 80, mid[1] + aim[1] * 80];
  for (const [qq, s2] of [[qf, -1], [qn, 1]]) { const b = [qq[0] - aim[0] * 18, qq[1] - aim[1] * 18 + s2 * 6], m = O.lerp(qq, fork, 0.5); O.twig(C, [b, qq, [m[0] + 4, m[1] + 9 * s2], fork], 9, 7.5, { nodes: 1 }); if (s2 < 0) R.over(['forearm_f', 'hand_f'], true); }
  const tip = [fork[0] + aim[0] * 104, fork[1] + aim[1] * 104 - 4], m2 = O.lerp(fork, tip, 0.5);
  O.twig(C, [fork, [m2[0], m2[1] + 12], tip], 10, 4.5, { nodes: 2 });
  // the quiver of the pull: short arcs either side of the stem's tip
  { const nn = [-aim[1], aim[0]]; for (const k of [0, 1]) for (const s2 of [-1, 1]) { const c = [tip[0] - aim[0] * (14 + k * 12), tip[1] - aim[1] * (14 + k * 12)], a2 = [c[0] + nn[0] * s2 * (12 + k * 6), c[1] + nn[1] * s2 * (12 + k * 6)];
    C.raw(`<path d="M${g(a2[0] - aim[0] * 8)},${g(a2[1] - aim[1] * 8)} Q${g(a2[0] + nn[0] * s2 * 4)},${g(a2[1] + nn[1] * s2 * 4)} ${g(a2[0] + aim[0] * 8)},${g(a2[1] + aim[1] * 8)}" stroke="#f4e8c8" stroke-width="${g(2 - k * 0.6)}" fill="none" opacity="${g(0.75 - k * 0.25)}" stroke-linecap="round"/>`); } }
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ db, hit, haftEnd, fx, bat: bo.at, hand: F.hand, qn, qf, dn: rn.d, df: rf.d, fork }));
  return C.svg();
};
