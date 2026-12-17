'use strict';
// Spilt Ink (or_spill_the_ink, Fatebinder). Chain: the Fatebinder tips her ink horn over, mouth down, on purpose -> the
// red ink pours out in one rope to the floor -> it floods across the flags in runnels that crawl like lines of writing
// (a whole chapter at once) -> the runnels reach the Duelist's boots, and the light comes up off the ink round his feet
// (Prime; next round, +1 vigour).
// Anchor: her near fist (solved low before her waist): the horn's narrow tip is in the fist along its grip axis (square
// to the forearm) and the horn curves out from it, forward and down, to its silver-rimmed mouth; the pour starts at the mouth's lip and falls plumb to the floor, where the pool is centred;
// the runnels start at the pool's rim and end at the Duelist's measured toes (his lowest drawn points).
// Layers: floor -> shadows -> the Duelist (right, facing her) -> the Fatebinder (near arm left for later) -> the pool
// and the runnels -> the glow at his feet -> the horn -> her near arm, the fist round the horn -> the pour (over the
// floor, from the lip).
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_spill_the_ink', C = hy.card(id, { land: [600, 330] }); P.inkDefs(C);
  O.flags(C, 380, { vp: [560, -300], lp: [600, 560], lr: 600, col: '#5e5652', lop: 0.5 });
  const INK = { col: '#a8141a', dark: '#4a0608', lite: '#f2a8a0' };
  // ---- the Duelist at right, facing her, waiting; his toes measured
  const od = { cls: 'duelist', at: [920, 440], scale: 0.8, mirror: true, hide: ['dagger', 'rapier', 'upperarm_f', 'forearm_f', 'hand_f'] }, dP = { torso: 0, head: 14 };
  const lowOf = R => Math.max(...['foot_n', 'foot_f', 'shin_n', 'shin_f'].map(b => R.bbox(b)[3]).filter(isFinite));
  od.at = [od.at[0], od.at[1] + 596 - lowOf(O.hero(C, dP, od))];
  const D = O.hero(C, dP, od); P.ground(C, od.at[0] + 10, 100, 598, 0.55); D.put();
  const toes = ['foot_n', 'foot_f', 'shin_n', 'shin_f'].map(b => D.bbox(b)).filter(b => isFinite(b[0])), footY = Math.max(...toes.map(b => b[3])), footX = Math.min(...toes.map(b => b[0]));
  // ---- the Fatebinder left of centre, head bowed to the spill, near fist low before her waist
  const o = { cls: 'oracle_fatebinder', at: [300, 470], scale: 1.2, hide: ['hourglass', 'robe_front', 'quill', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 6, head: 20 };
  const R0 = O.hero(C, base, o), pv = R0.J('pelvis'), tN = [pv[0] + 120, pv[1] - 46];
  const rn = O.reach(C, base, 'n', tN, o), pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o), q = R.fist('n');
  P.ground(C, o.at[0], 190, 606, 0.5);
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  // the horn's axis: the fist's grip axis, the mouth end the lower one; the mouth 62 px from the fist, the tip 70 px
  const ga = R.gripAxis('n'), dn = ga[1] > 0 ? ga : [-ga[0], -ga[1]], tip = [q[0] - dn[0] * 34, q[1] - dn[1] * 34], mouth = [q[0] + 96, q[1] + 58], ctl = [q[0] + dn[0] * 70, q[1] + dn[1] * 70];
  const lip = [mouth[0] + 2, mouth[1] + 10], yF = 590, poolC = [lip[0] + 10, yF];
  // ---- the pool and the runnels across the floor to his toes: wavering lines with small loops in them, like writing
  O.pool(C, poolC, 92, 20, { col: '#4a0608', mid: '#8e1016', lite: '#f0908a' });
  { const r = C.r, end = [footX + 10, footY - 4];
    for (let i = 0; i < 3; i++) { const y0 = poolC[1] - 8 + i * 8, a = [poolC[0] + 50, y0], b = [end[0] - 6 + i * 6, end[1] - 12 + i * 6 + (i > 2 ? 10 : 0)], pts = [];
      for (let k = 0; k <= 14; k++) { const t = k / 14, p = O.lerp(a, b, t); pts.push([p[0] + (r() - 0.5) * 4, p[1] + Math.sin(t * 11 + i * 2) * 7 * (1 - t * 0.4)]); }
      if (i === 2) { const L = pts.length; pts.length = Math.floor(L * 0.75); }
      O.inkStroke(C, pts, 13 - i * 2, Object.assign({}, INK, { pool: i === 1 })); } }
  // the light coming up off the ink at his feet
  C.raw(`<ellipse cx="${f(footX + 30)}" cy="${f(footY - 10)}" rx="90" ry="26" fill="#ff8070" opacity="0.32" filter="url(#soft)"/><ellipse cx="${f(footX + 30)}" cy="${f(footY - 60)}" rx="60" ry="80" fill="#ffd0b0" opacity="0.14" filter="url(#soft)"/>`);
  // ---- the horn: a cow's horn, pale and banded, a silver cap at the mouth, a cord loop at the tip
  O.litG(C, () => { const at = t => { const v = 1 - t; return [v * v * tip[0] + 2 * v * t * ctl[0] + t * t * mouth[0], v * v * tip[1] + 2 * v * t * ctl[1] + t * t * mouth[1]]; }, wAt = t => 2.5 + 13 * Math.pow(t, 0.75);
    const nAt = t => { const a = at(Math.max(0, t - 0.01)), b = at(Math.min(1, t + 0.01)), d = O.norm([b[0] - a[0], b[1] - a[1]]); return [-d[1], d[0]]; };
    const A = [], B = []; for (let i = 0; i <= 24; i++) { const t = i / 24, p = at(t), nn = nAt(t); A.push([p[0] + nn[0] * wAt(t), p[1] + nn[1] * wAt(t)]); B.push([p[0] - nn[0] * wAt(t), p[1] - nn[1] * wAt(t)]); }
    // a round horn: a dark base, a pale lit streak along one side, a shadow along the other (shading across the tube,
    // never a flat blade), growth rings curving round it, the tip black
    let s2 = `<path d="${O.D([...A, ...B.slice().reverse()], true)}" fill="#6a4a2c" stroke="#120a04" stroke-width="2.4" stroke-linejoin="round"/>`;
    s2 += `<path d="${O.D(A.map((p, i) => O.lerp(p, B[i], 0.28)))}" fill="none" stroke="#d8bc8a" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="${O.D(A.map((p, i) => O.lerp(p, B[i], 0.82)))}" fill="none" stroke="#2a1808" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
    s2 += `<path d="${O.D(A.slice(0, 8).map((p, i) => O.lerp(p, B[i], 0.5)))}" fill="none" stroke="#120a04" stroke-width="${f(5)}" stroke-linecap="round" opacity="0.8"/>`;
    for (const t of [0.4, 0.52, 0.63, 0.73, 0.82]) { const p = at(t), w = wAt(t), n = nAt(t), u = [n[1], -n[0]]; s2 += `<path d="M${f(p[0] + n[0] * w)},${f(p[1] + n[1] * w)} Q${f(p[0] + u[0] * w * 0.5)},${f(p[1] + u[1] * w * 0.5)} ${f(p[0] - n[0] * w)},${f(p[1] - n[1] * w)}" fill="none" stroke="#2a1808" stroke-width="1.6" opacity="0.7"/>`; }
    // the mouth: a silver ring round the open end, seen a little end-on (an ellipse across the axis), dark ink inside
    { const m = at(1), w = wAt(1), n = nAt(1), ang = Math.atan2(n[1], n[0]) * 180 / Math.PI;
      s2 += `<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(w + 3)}" ry="${f(w * 0.55 + 3)}" transform="rotate(${f(ang)} ${f(m[0])} ${f(m[1])})" fill="#9aa0a8" stroke="#101014" stroke-width="2"/><ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(w - 1)}" ry="${f(w * 0.55 - 1)}" transform="rotate(${f(ang)} ${f(m[0])} ${f(m[1])})" fill="#3a0406"/>`; }
    C.raw(s2); });
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- the pour: from the lip, thin at first, widening and twisting as it falls, breaking into a rope and drops at the
  // foot where it meets the pool
  { const fall = [lip, [lip[0] + 3, lip[1] + 30], [lip[0] + 1, (lip[1] + yF) / 2], [lip[0] + 6, yF - 26], [poolC[0], yF - 6]];
    const Pp = require('../../card_kit').catmull(fall, 8), N = require('../../card_kit').normals(Pp), wv = i => 4 + 7 * (i / (Pp.length - 1)) + Math.sin(i * 0.7) * 1.4;
    const Ls = Pp.map((p, i) => [p[0] + N[i][0] * wv(i), p[1] + N[i][1] * wv(i)]), Rs = Pp.map((p, i) => [p[0] - N[i][0] * wv(i), p[1] - N[i][1] * wv(i)]);
    C.raw(`<path d="${O.D([...Ls, ...Rs.reverse()], true)}" fill="${INK.col}" stroke="#240203" stroke-width="1.6"/><path d="${O.D(Pp.slice(1).map((p, i) => [p[0] - 2, p[1]]))}" fill="none" stroke="${INK.lite}" stroke-width="1.4" opacity="0.8"/>`);
    for (const [dx, dy, rr] of [[14, -40, 4], [-12, -24, 3], [20, -14, 3.4]]) P.bloodDrop(C, [poolC[0] + dx, yF + dy], rr); }
  if (process.env.OR_DBG) console.error(JSON.stringify({ q, mouth, tip, d: rn.d, footX, footY }));
  return C.svg();
};
