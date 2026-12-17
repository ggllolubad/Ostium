'use strict';
// Whip (or_accelerate, Chronomancer). Chain: the Chronomancer, leaning into the stroke, has cracked her whip -> the
// lash runs out from the handle in her fist and its tip snaps across the foe's forearm as it swings -> the blow is
// knocked off its time: the cleaver is torn out of its hand and tumbles away behind it (Delay, Deal 3).
// Anchor: her near fist (the arm solved straight forward-down, upper arm and forearm in line): the handle (cut-out,
// patched, clipped to its traced outline, its own lash cut away) is pinned with its grip point in the fist along the
// grip axis; the lash starts at the handle's traced top; its tip ends at the foe's measured forearm (hy.foe's hand and
// elbow), where the crack is drawn; the cleaver flies from the foe's hand on up and back.
// Layers: sky -> floor -> shadows -> foe (no weapon) -> the Chronomancer (near arm left for later) -> lash -> handle ->
// near arm and fist over the handle -> the crack -> the cleaver in the air and its spin.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), HX = require('../parts_hx'), EX = require('../parts_ex'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_accelerate', C = hy.card(id, { land: [560, 300] }); P.inkDefs(C);
  O.flags(C, 430, { vp: [560, -300], lp: [520, 560], lr: 520, col: '#5e5652', lop: 0.42 });
  // ---- the Chronomancer: near arm straight forward and down (upper arm and forearm in line, 40 degrees below level)
  const o = { cls: 'oracle_chronomancer', at: [250, 470], scale: 1.25, hide: ['hourglass', 'robe_front', 'staff'] }, base = { torso: 20, head: -8 };
  const lev = R => { const a = R.J('forearm_n'), b = R.J('hand_n'), an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, u = R.J('upperarm_n'), e = R.J('forearm_n'), au = Math.atan2(e[1] - u[1], e[0] - u[0]) * 180 / Math.PI; return Math.abs(an - 40) * 2 + Math.abs(au - an) * 1.5; };
  const rn = O.reach(C, base, 'n', [440, 420], o, { score: lev }), pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o), q = R.fist('n'), ga = R.gripAxis('n');
  // ---- the foe at right, its forearm out in the swing (chop), no weapon in its hand
  const fat = [868, 604];
  P.ground(C, 250, 220, 606, 0.5); P.ground(C, fat[0], 180, 606, 0.5);
  const F = hy.foe(C, 'chop', { at: fat, h: 470, weapon: 'none' });
  const fh = F.hand, fe = F.elbow, fu = O.norm([fh[0] - fe[0], fh[1] - fe[1]]), hit = O.lerp(fe, fh, 0.72);
  const Rb = O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })); Rb.put();
  // ---- the handle: grip point a third of the way up from the butt, in the fist, along the grip axis
  const wid = 'or_accelerate', bt = O.traced(wid, 'butt'), tp = O.traced(wid, 'top'), gI = O.lerp(bt, tp, 0.3), hs = 0.22;
  const H = O.along(wid, gI, tp, q, Math.atan2(ga[1], ga[0]) * 180 / Math.PI, Math.hypot(tp[0] - gI[0], tp[1] - gI[1]) * hs), top = H.at(tp);
  // ---- the lash: out of the handle's top along it, a long belly sagging under the line, rising to the foe's forearm,
  // its tip snapping over the top of the forearm and past it
  const dir = O.norm([hit[0] - top[0], hit[1] - top[1]]), nrm = [-dir[1], dir[0]], Ld = Math.hypot(hit[0] - top[0], hit[1] - top[1]);
  const sag = (t, k) => [top[0] + dir[0] * Ld * t + nrm[0] * k, top[1] + dir[1] * Ld * t + nrm[1] * k];
  const lpts = [top, [top[0] + ga[0] * 34, top[1] + ga[1] * 34], sag(0.3, 46), sag(0.55, 58), sag(0.8, 30), [hit[0] - fu[0] * 4, hit[1] - 16], [hit[0] + 10, hit[1] - 24]];
  O.litG(C, () => O.lash(C, lpts, 8.5, 2.6, { col: '#a07a4c', dark: '#4e3218', lite: '#f0d4a0' }));
  O.drawLit(C, H, { clip: O.traced(wid, 'handle') });
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // ---- the crack on the forearm, and the cleaver torn out of the hand, tumbling up and away behind the foe
  EX.knock(C, [hit[0] + 2, hit[1] - 8], [0.3, -1], 46, { sp: 70 });
  // the cleaver: thrown up out of the hand (the crack came from below-left), turning over in the air above the arm and
  // clear of the hood; its path from the hand drawn as a fading arc, two spin strokes round it
  const hd = F.head, cl = [fh[0] - 6, Math.min(fh[1] - 170, hd[1] - 70)], ca = -60 * Math.PI / 180;
  C.raw(`<path d="M${f(fh[0] + 4)},${f(fh[1] - 18)} Q${f(fh[0] + 26)},${f((fh[1] + cl[1]) / 2)} ${f(cl[0] + 14)},${f(cl[1] + 60)}" fill="none" stroke="#e8dcc8" stroke-width="3" stroke-dasharray="1 0" stroke-linecap="round" opacity="0.35"/>`);
  O.litG(C, () => HX.steelCleaver(C, cl, [Math.cos(ca), Math.sin(ca)], 1, 0.9));
  const sc = O.lerp(cl, [cl[0] + Math.cos(ca) * 60, cl[1] + Math.sin(ca) * 60], 0.6);
  for (const [a0, a1] of [[200, 260], [20, 80]]) { const r = 88, p0 = [sc[0] + Math.cos(a0 * Math.PI / 180) * r, sc[1] + Math.sin(a0 * Math.PI / 180) * r], p1 = [sc[0] + Math.cos(a1 * Math.PI / 180) * r, sc[1] + Math.sin(a1 * Math.PI / 180) * r];
    C.raw(`<path d="M${f(p0[0])},${f(p0[1])} A${r},${r} 0 0 1 ${f(p1[0])},${f(p1[1])}" fill="none" stroke="#e8dcc8" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/>`); }
  if (process.env.OR_DBG) console.error(JSON.stringify({ q, ga, top, fh, fe, hit, d: rn.d }));
  return C.svg();
};
