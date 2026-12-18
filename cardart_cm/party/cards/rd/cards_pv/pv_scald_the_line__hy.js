'use strict';
// Scald the Line. Stance HIGH (new camera: a high angle down onto a flagged courtyard): him small at the lower left,
// the loosed bow still up; the foe line runs diagonally away to the upper right.
// Chain: the Pursuivant (small, lower left) has loosed -> a bolt trailing a thick plume of white scalding steam has
// gone straight through a line of four foes that were already smouldering (embers on their cloaks, wisps of smoke) ->
// where it passed through each, steam bursts out of both sides of it in billowing puffs -> it flies on out of the last
// at the upper right, the steam behind it billowing and fading.
// 3D: a camera high above (horizon above the frame): a floor point (X, Z) lands at x = 560 + 700 X / Z,
// y = -60 + 2400 / Z; flagstones from that projection; foes 1.7 m tall at their feet's depth, a little foreshortened
// (seen from above: shorter, hood tops showing). The steam's line from his bow mouth to the last foe's chest.
// Layers: flagstones (fading at the top) -> him -> foes far to near? (near first is wrong: far first) with their
// smoulder -> steam trail and bursts -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_scald_the_line', { land: [760, 230] });
  P.inkDefs(C);
  let z = 19; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const pr = (X, Z) => [560 + 700 * X / Z, -60 + 2400 / Z];
  // ---- flagstones in perspective, fading out toward the top
  const mk = S.floorFade(C, 60, { col: '#4a3e34', op: 0.95, band: 120 });
  C.raw(`<g mask="url(#${mk})">`);
  for (let i = 0; i < 14; i++) { const Z0 = 3.2 * Math.pow(1.16, i), Z1 = Z0 * 1.16;
    for (let j = -10; j <= 10; j++) { const X0 = j * 0.9 + (i % 2) * 0.45, X1 = X0 + 0.9, q = [pr(X0, Z0), pr(X1, Z0), pr(X1, Z1), pr(X0, Z1)];
      if (q.every(p => p[0] < -50 || p[0] > 1170)) continue; const t = 0.85 + rnd() * 0.3;
      C.raw(`<path d="M${q.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="${['#5a4c40', '#544638', '#5e5044'][Math.floor(rnd() * 3)]}" opacity="${f(t)}" stroke="#1e1812" stroke-width="${f(Math.max(0.8, 5 / Z0))}" stroke-opacity="0.6"/>`); } }
  C.raw('</g>');
  // ---- him, small at the lower left, bow still up
  const hp = pr(-1.5, 3.4), Rs = 600 * 1.7 / 3.7 / 695;
  P.ground(C, hp[0], 60, hp[1], 0.5);
  const R = A.hero(C, { head: 8 }, { at: [hp[0], hp[1] - 304 * Rs], scale: Rs, bow: 'loosed' }), nose = A.bow(R).prod;
  // ---- the foes, far to near, smouldering before the hit
  const FP = [[1.6, 8.2], [0.7, 6.7], [0.04, 5.6], [-0.5, 4.7]], Fs = [];
  for (const [X, Z] of FP) { const q = pr(X, Z), h = 600 * 1.7 / Z * 0.95; P.ground(C, q[0], h * 0.4, q[1], 0.45);
    const F = A.darkFoe(C, 'recoil', { at: q, h, flip: true }, { rim: '#e8dccc', op: 0.55 }); Fs.push(F);
    for (let i = 0; i < 4; i++) S.ember(C, [F.chest[0] - h * 0.15 + rnd() * h * 0.3, F.chest[1] + rnd() * h * 0.3], Math.max(2, h * 0.012 + rnd() * 2));
    S.smoke(C, [[F.top[0], F.top[1] + 6], [F.top[0] - h * 0.06, F.top[1] - h * 0.18], [F.top[0] + h * 0.02, F.top[1] - h * 0.32]], Math.max(8, h * 0.06), { op: 0.35 }); }
  R.put();
  // ---- the steam: from his bow mouth through each foe's chest and on out; billowing puffs, growing and fading along it,
  // bursting out of both sides of each foe where the bolt passed
  const end = [Fs[0].chest[0] + 150, Fs[0].chest[1] - 40], u = (() => { const d = [end[0] - nose[0], end[1] - nose[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })(), n = [-u[1], u[0]], Ltot = Math.hypot(end[0] - nose[0], end[1] - nose[1]);
  const puff = (c, r, op) => { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * (0.75 + rnd() * 0.4); pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.85]); }
    const d = K.smooth(pts, true, 0.8); C.raw(`<path d="${d}" fill="#e8ecf0" opacity="${f(op)}"/><path d="${d}" fill="none" stroke="#9aa4ae" stroke-width="2" opacity="${f(op * 0.6)}" transform="translate(${f(r * 0.08)},${f(r * 0.12)})"/><path d="${K.smooth(pts.slice(7, 12), false, 0.8)}" stroke="#ffffff" stroke-width="2.4" fill="none" opacity="${f(op)}"/>`); };
  // the trail through each foe's chest in turn (one straight line in 3D at chest height): soft steam, no outlines
  // (gallery bad_popcorn_steam): freshest and densest just behind the bolt, older and wider and fainter back toward him
  const way = [nose, ...Fs.slice().reverse().map(F => [F.chest[0], F.chest[1] + 6]), end];
  // the trail thins to gaps between foes: each segment drawn only near its two ends (where the bursts feed it), the
  // middle third left nearly clear except a faint thread
  for (let w = 0; w < way.length - 1; w++) { const t0 = w / (way.length - 1), a = way[w], b = way[w + 1], P_ = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const ww = 16 + (1 - t0) * 10, oo = 0.45 + 0.4 * t0;
    A.steamSoft(C, [P_(0.0), P_(0.18), P_(0.34)], ww, { op: oo, seed: 30 + w, curls: 1 });
    A.steamSoft(C, [P_(1.0), P_(0.82), P_(0.64)], ww * 0.9, { op: oo, seed: 40 + w, curls: 1 });
    C.raw(`<path d="M${f(P_(0.3)[0])},${f(P_(0.3)[1])}L${f(P_(0.7)[0])},${f(P_(0.7)[1])}" stroke="#ffffff" stroke-width="4" opacity="${f(oo * 0.25)}" filter="url(#soft)"/>`); }
  // where it passed through each foe, steam blasting out of it: irregular, one side bigger than the other, billowing
  // out AND rising (steam goes up), each burst different in size and angle; wisps above curling up and fading
  const BS = [[1.0, 0.55, -30, 18], [0.6, 1.1, -42, 8], [1.2, 0.4, -22, 28], [0.7, 0.9, -50, 14]];
  Fs.forEach((F, j) => { const hh = F.outline[0][1] - F.top[1], p = [F.chest[0], F.chest[1] + 6], [kR, kL, aR, aL] = BS[j % 4];
    for (const [sg, k, ang] of [[1, kR, aR], [-1, kL, aL]]) { const a = ang * Math.PI / 180, L = hh * 0.55 * k, d = [Math.cos(a) * sg, Math.sin(a) - 0.15];
      const mid = [p[0] + d[0] * L * 0.5 + sg * 6, p[1] + d[1] * L * 0.5 - L * 0.15], tip = [p[0] + d[0] * L, p[1] + d[1] * L - L * 0.45];
      A.steamSoft(C, [[p[0] + sg * hh * 0.08, p[1]], mid, tip], hh * (0.07 + 0.05 * k), { op: 0.9, seed: j * 7 + (sg > 0 ? 1 : 2), curls: 2, dense: 1.2 });
      // a wisp curling up off the burst's end and fading
      const w0 = tip, cw = sg * (8 + 10 * k);
      C.raw(`<path d="M${f(w0[0])},${f(w0[1])}c${f(cw)},${f(-14 * k)} ${f(-cw * 0.4)},${f(-30 * k)} ${f(cw * 0.6)},${f(-44 * k)}c${f(cw * 0.6)},${f(-10)} ${f(cw * 0.1)},${f(-22)} ${f(-cw * 0.3)},${f(-26)}" stroke="#ffffff" stroke-width="${f(2.4 + k)}" fill="none" opacity="0.4" stroke-linecap="round" filter="url(#soft)"/><path d="M${f(w0[0])},${f(w0[1])}c${f(cw)},${f(-14 * k)} ${f(-cw * 0.4)},${f(-30 * k)} ${f(cw * 0.6)},${f(-44 * k)}" stroke="#ffffff" stroke-width="1.4" fill="none" opacity="0.5" stroke-linecap="round"/>`); } });
  // the bolt flying on out of the last foe
  A.bolt(C, end, u, 90, { head: 'iron', w: 7, halo: 1 });
  A.log('pv_scald_the_line', `nose ${nose.map(Math.round)} end ${end.map(Math.round)}`);
  return C.svg();
};
