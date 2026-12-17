'use strict';
// Knotwork (or_reading_the_knots, Augur). Chain: a foe stands bound in a Hexweaver's black cord, three turns round its
// body, knotted along its length in groups like words -> the cord's tail runs off the lowest turn, down and along the
// floor to the Augur, who stands with it slack through both fists at her waist, head bowed, reading it knot by knot like
// a line of text -> each knot she has read lights, and on the foe the turns she has read bite in (Deal 3): the foe
// doubles against them, the cord pinching its body, a red cut where the read knot bites.
// Anchor: the foe (hy.foe, measured outline): each turn runs across its drawn outline at three heights (spanAt), from
// one edge to the other, bowed down across its front and tucked past both edges. The tail leaves the lowest turn's
// front end and lies along the floor line to a point under her fists; her near fist and far fist are solved (O.reach)
// to two points on the rising cord a hand's width apart, and the cord loops down between them and hangs from the far
// fist to the floor.
// Layers: floor -> shadows -> the foe -> the turns (back to front) and their knots -> the Augur (arms left for later)
// -> the cord on the floor and up to her -> her far arm -> the loop between the fists -> her near arm over the cord.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const id = 'or_reading_the_knots', C = hy.card(id, { land: [640, 300] }); P.inkDefs(C);
  O.flags(C, 410, { vp: [560, -300], lp: [600, 560], lr: 560, col: '#5c5450', lop: 0.42 });
  const CORD = { col: '#6e5274', dark: '#2a1430', lite: '#d0b0d8' };
  // ---- the foe at right, doubled a little against the cord
  const fat = [840, 604]; P.ground(C, fat[0], 150, 606, 0.5);
  const F = hy.foe(C, 'recoil', { at: fat, h: 530, weapon: 'none' }), pg = O.foePoly(F);
  const fb = [Math.min(...pg.map(q => q[0])), Math.min(...pg.map(q => q[1])), Math.max(...pg.map(q => q[0])), Math.max(...pg.map(q => q[1]))];
  // ---- the turns: three heights down its body; each from its left edge (front, toward her) to its right edge
  const H = fb[3] - fb[1], ys = [fb[1] + H * 0.4, fb[1] + H * 0.56, fb[1] + H * 0.72];
  // each turn lies square to the body's own axis there (the axis from the outline's span centres 24 px above and below)
  const mid = y => { const sp = O.spanAt(pg, y); return (sp[0] + sp[1]) / 2; };
  const turns = ys.map((y, i) => { const sp = O.spanAt(pg, y), sl = (mid(y + 24) - mid(y - 24)) / 48, xm = (sp[0] + sp[1]) / 2, yAt = x => y - sl * (x - xm), sw = 6 + i * 2;
    const a = [sp[0] + 3, yAt(sp[0]) - sw], b = [sp[1] - 3, yAt(sp[1]) + sw], m = [xm, yAt(xm) + 12];
    return { a, b, m, pts: [a, [O.lerp(a, m, 0.5)[0], O.lerp(a, m, 0.5)[1] + 4], m, [O.lerp(m, b, 0.5)[0], O.lerp(m, b, 0.5)[1] + 4], b] }; });
  // the pinch: where a turn crosses, the body is drawn in a little (dark creases above and below the cord)
  for (const t of turns) C.raw(`<path d="${O.D(t.pts.map(q => [q[0], q[1] - 7]))}" fill="none" stroke="#000" stroke-width="3" opacity="0.5"/><path d="${O.D(t.pts.map(q => [q[0], q[1] + 7]))}" fill="none" stroke="#000" stroke-width="2.4" opacity="0.4"/>`);
  for (const t of turns) S.rope(C, t.pts, 12, CORD);
  // knots along a turn at fractions ks; lit: read already
  const knotAt = (pts, k, lit) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(k * n)), u = k * n - i, a = pts[i], b = pts[i + 1], p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    O.cordKnot(C, p, ang, 12.5, Object.assign({}, lit === 2 ? { col: '#c0a070', dark: '#5a3a1a', lite: '#fff4d0' } : lit ? { col: '#7a5a6a', lite: '#e8d0e0' } : CORD, { lit: lit === 2, kind: KN[(kc++) % KN.length] })); return p; };
  let kc = 0; const KN = [1, 2, 1, 1, 2, 1, 1, 1, 2];
  // words: groups of knots with gaps between them; on the foe the first turn is read through (lit), the rest not yet
  const groups = [[0.18], [0.44, 0.58], [0.84]];
  turns.forEach((t, i) => groups.forEach(g => g.forEach(k => knotAt(t.pts, k, i === 0 ? 1 : 0))));
  // the read turn bites: blood beading out under it at the front, one run down the body
  { const t = turns[0], p = O.lerp(t.pts[1], t.pts[2], 0.6); P.blood(C, [p[0], p[1] + 9], 9, { runs: 1, run: 34, fleck: 0 }); }
  // ---- the Augur at left, head bowed, both fists low before her waist on the cord
  const o = { cls: 'oracle_augur', at: [300, 470], scale: 1.18, hide: ['hourglass', 'robe_front'] }, base = { torso: 6, head: 22 };
  const R0 = O.hero(C, base, o), pv = R0.J('pelvis'), tN = [pv[0] + 70, pv[1] - 26], tF = [tN[0] + 62, tN[1] + 6];
  const rn = O.reach(C, base, 'n', tN, o), rf = O.reach(C, Object.assign({}, base, rn.pose), 'f', tF, o, { ua: [-150, 30], fa: [-140, 6] });
  const pose = Object.assign({}, base, rn.pose, rf.pose), R = O.hero(C, pose, o), qn = R.fist('n'), qf = R.fist('f');
  P.ground(C, o.at[0], 200, 606, 0.5);
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] })).put();
  // ---- the tail: off the lowest turn's front end, down the foe's front to the floor, along the floor to her, up to her
  // far fist; between the fists a loop hangs; from the near fist the end hangs to the floor
  const t0 = turns[2].a, yF = 598;
  const tail = [t0, [t0[0] - 18, t0[1] + 40], [t0[0] - 40, yF - 6], [t0[0] - 110, yF], [qf[0] + 150, yF - 2], [qf[0] + 60, yF - 8], [qf[0] + 22, qf[1] + 80], qf];
  C.raw(`<path d="${O.D(tail.slice(2, 6).map(q => [q[0], q[1] + 6]))}" fill="none" stroke="#000" stroke-width="10" opacity="0.35" filter="url(#soft)"/>`);
  R.over(['upperarm_f', 'forearm_f', 'hand_f'], true);
  S.rope(C, tail, 10, CORD);
  const loop = [qf, O.lerp(qf, qn, 0.5).map((v, j) => v + (j ? 30 : 0)), qn], end = [qn, [qn[0] - 10, qn[1] + 60], [qn[0] - 2, qn[1] + 110], [qn[0] + 14, yF]];
  S.rope(C, loop, 10, CORD); R.over(['hand_f'], true); S.rope(C, end, 10, CORD);
  // knots along the cord: those on the floor still to come (dark); the one between her fists, being read now, lit, as is
  // the turn on the foe it speaks of
  for (const k of [0.2, 0.3, 0.5, 0.58, 0.8]) knotAt(tail, k, false);
  knotAt(loop, 0.5, 2); for (const k of [0.4, 0.55, 0.8]) knotAt(end, k, false);
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ tN, tF, qn, qf, dn: rn.d, df: rf.d, fb }));
  return C.svg();
};
