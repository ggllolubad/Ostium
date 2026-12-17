'use strict';
// Aspergill. Chain: the Pursuivant, leaning in, has flicked the aspergill up and forward from his near fist (his old
// church kit: a short turned handle of tarnished gilt pewter, a hollow pierced ball) -> holy water thrown from the
// ball's holes in a long arc of drops of many sizes, thick near the ball and scattering as it flies -> coming down on
// two foes standing in a line: the near one, cowering with its arms over its hood, splashed full (2 Water), the one
// behind it caught by the tail of the throw (1 Water); a short hiss of steam where it lands. His crossbow stays at his
// hip in his far hand.
// 3D: both foes on one line going away from him; the arc's peak above the near foe. Anchors: the near fist is solved
// onto a point up and forward of his head (clear of his face); the aspergill runs from the fist along the follow-through
// (-48 deg); the arc starts at the ball and ends on the measured hood tops (foe 1's crown, then foe 2's).
// Layers: foe 2 -> foe 1 -> figure (bow hidden) -> bow at rest + far hand (a second probe at the base pose) ->
// aspergill -> the throw (drops) -> splashes and steam on the hoods.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_aspergill', { land: [760, 160] });
  P.inkDefs(C);
  const s = 0.92, base = { torso: 8, thigh_f: -10, shin_f: 8 }, o = { at: [230, 452], scale: s };
  // the FAR arm flicks (the near arm passes behind his head and hat in the rig's layers, so a raised near fist floats);
  // the near hand keeps the bow at his hip, muzzle up, as at rest
  const R0 = A.hero(C, base, o), hj = R0.J('head');
  const r = A.reach(C, base, 'f', [hj[0] + 150 * s, hj[1] - 110 * s], o, { ua: [-180, 60, 5], fa: [-150, 20, 5] });
  const F2 = hy.foe(C, 'stand', { at: [1015, 612], h: 440, back: true });
  const F1 = hy.foe(C, 'cower', { at: [790, 612], h: 450 });
  const R = A.hero(C, r.pose, o); R.put();
  // ---- the aspergill in the far fist: the handle through the fist, the ball out ahead along the follow-through
  const fist = R.fist('f'), da = -40 * Math.PI / 180, d = [Math.cos(da), Math.sin(da)], n = [-d[1], d[0]];
  const hb = [fist[0] - d[0] * 26, fist[1] - d[1] * 26], ht = [fist[0] + d[0] * 66, fist[1] + d[1] * 66], Rb2 = 23, bc = [ht[0] + d[0] * (Rb2 + 4), ht[1] + d[1] * (Rb2 + 4)];
  const GLD = { col: '#9a8456', dark: '#3e321e', lite: '#e0cc94', spec: '#fff4d0' };
  AL.tube(C, [hb, A.lerp2(hb, ht, 0.5), ht], 13, 11, Object.assign({ lx: 1, w: 2.4 }, GLD));
  // a knop at the grip's end and a collar under the ball
  for (const [p, rr] of [[hb, 9], [ht, 10]]) C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rr)}" ry="${f(rr * 0.62)}" transform="rotate(${f(da * 180 / Math.PI + 90)} ${f(p[0])} ${f(p[1])})" fill="#8a7448" stroke="${INK}" stroke-width="2.2"/>`);
  R.over(['hand_f']);   // the fist closed over the handle
  // the ball: a hollow sphere of tarnished gilt, lit from the upper right, pierced with holes in rings that follow its
  // curve (round at the middle, squeezed to slits toward its edge), a seam round its middle
  { const gid = 'ab' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.66" cy="0.3" r="0.8"><stop offset="0" stop-color="#f4e2a8"/><stop offset="0.35" stop-color="#b89c62"/><stop offset="0.8" stop-color="#5a4628"/><stop offset="1" stop-color="#2e2414"/></radialGradient>`);
    C.raw(`<circle cx="${f(bc[0])}" cy="${f(bc[1])}" r="${Rb2}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.8"/>`);
    for (const lat of [-0.75, -0.38, 0, 0.38, 0.75]) for (let j = 0; j < 9; j++) { const lon = -1.4 + j * 0.35 + (lat * 3 % 1) * 0.17, x = Math.sin(lon) * Math.cos(lat * 1.1), y = Math.sin(lat * 1.1), z = Math.cos(lon) * Math.cos(lat * 1.1); if (z < 0.2) continue;
      const p = [bc[0] + x * Rb2 * 0.88, bc[1] + y * Rb2 * 0.88], rx = 2.4 * Math.max(0.35, Math.sqrt(1 - x * x)), ry = 2.4 * Math.max(0.35, Math.sqrt(1 - y * y));
      C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="#1a1208"/><path d="M${f(p[0] - rx)},${f(p[1] + ry * 0.4)}A${f(rx)},${f(ry)} 0 0 0 ${f(p[0] + rx)},${f(p[1] + ry * 0.4)}" stroke="#f0dca0" stroke-width="0.9" fill="none" opacity="0.7"/>`); }
    C.raw(`<path d="M${f(bc[0] - Rb2)},${f(bc[1])}A${f(Rb2)},${f(Rb2 * 0.3)} 0 0 0 ${f(bc[0] + Rb2)},${f(bc[1])}" stroke="#2e2414" stroke-width="1.6" fill="none" opacity="0.8"/><ellipse cx="${f(bc[0] + Rb2 * 0.35)}" cy="${f(bc[1] - Rb2 * 0.45)}" rx="${f(Rb2 * 0.22)}" ry="${f(Rb2 * 0.14)}" fill="#fff8e0" opacity="0.85"/>`); }
  // ---- the throw: a long arc from the ball, up over foe 1 and down onto both hoods. Drops of many sizes: thick and
  // close near the ball (where the water left it as a burst), thinning out and scattering along the arc; the tail end
  // falls on foe 2.
  const t1 = F1.top, t2 = F2.top;
  const arc = t => { const a = bc, b = [t2[0] - 10, t2[1] + 6], pk = 75; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pk * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - 0.35 * t)]; };
  const WAT = { body: '#d6e6f0', core: '#ffffff', shade: '#7f98aa', edge: '#2a3a48' };
  let z = 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  // clear drops along the arc: a few large ones and many smaller, close near the ball and thinning out along the way;
  // each a teardrop with its shade side, catch-light and a soft glow (parts_al clearBead), its tail back along its flight
  for (let i = 0; i < 34; i++) { const t = 0.04 + Math.pow(i / 34, 1.25) * 0.92 + (rnd() - 0.5) * 0.02, q = arc(t), q2 = arc(Math.min(1, t + 0.02)), dir = [q2[0] - q[0], q2[1] - q[1]];
    const spread = 4 + t * 30, off = [(rnd() - 0.5) * spread * 1.2, (rnd() - 0.5) * spread], big = rnd() < 0.2, rr = (big ? 7 + rnd() * 3 : 3 + rnd() * 3.5) * (1.05 - t * 0.4);
    AL.clearBead(C, [q[0] + off[0], q[1] + off[1]], rr, dir, { long: 1.5 + rnd() * 0.6, col: WAT, glow: 0.5 }); }
  // the drops coming down on the hoods: a few falling streaks, a splash on each crown, wet sheen and steam
  for (const [x, y, rr] of [[t1[0] - 30, t1[1] - 70, 3.6], [t1[0] + 12, t1[1] - 50, 4.2], [t1[0] - 6, t1[1] - 95, 3], [t2[0] - 14, t2[1] - 44, 3], [t2[0] + 10, t2[1] - 66, 2.6]]) AL.rainDrop(C, [x, y], rr, [0.25, 1], 34, WAT);
  AL.splashUp(C, [t1[0] - 4, t1[1] + 4], 30, { fingers: 5, spray: 8, lean: 0.2, heart: 0.16 });
  AL.splashUp(C, [t2[0] - 2, t2[1] + 4], 18, { fingers: 4, spray: 5, lean: 0.25, heart: 0.16 });
  P.puffs(C, [t1[0] + 10, t1[1] - 2], 46, { n: 3, w: 30, op: 0.4, drift: 0.4 });
  A.log('pv_aspergill', `reach d ${r.d.toFixed(1)} pose ${JSON.stringify(r.pose)} fist ${fist.map(Math.round)} ball ${bc.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
