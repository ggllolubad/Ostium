'use strict';
// Field Dressing. Chain (close in, two figures): the wounded duelist, at the right and facing left, holds his sword
// arm out with the forearm level -> the alchemist stands from the waist at the left, his far arm down at his side
// -> a pad of linen lies on the cut and the blood has come up through it -> the alchemist has wound the bandage round
// the forearm over the pad in four turns, each from one edge of the arm to the other and lapping the last -> its loose
// end runs from the last turn up to the roll in his far fist, held up and drawn taut (A hero heals 4; Dosed: 2 more).
// Anchors: the duelist's near fist is solved onto a point level with his shoulder's drop, so the forearm lies level
// and long across the middle; the turns are laid on that forearm's own drawn polygon (its half-width measured at each
// turn); the pad sits under the turns on the same polygon; the alchemist's far fist is solved onto the duelist's
// measured wrist; his near fist onto a point up and back from the last turn, and the strip runs from that turn's top
// edge (measured) to the roll in the fist.
// Layers: the duelist -> the alchemist -> the duelist's forearm and hand again (in front of the alchemist's body) ->
// the pad and the blood -> the turns, elbow end first -> the strip -> the
// roll -> the near fist over the roll.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_field_dressing', { land: [560, 260] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null';
  // the duelist, from the chest up, facing left; his near arm out, forearm level
  const dbase = { torso: -4, head: 8, thigh_f: 0, thigh_n: 0 }, dopt = { cls: 'duelist', scale: 1.62, mirror: true, hide: ['rapier', 'dagger'], at: [880, 548] };
  const D0 = A.hero(C, dbase, dopt), dsh = D0.J('upperarm_n');
  const handT = [dsh[0] - 300, dsh[1] + 112];
  const levelFore = R2 => { const e = R2.J('forearm_n'), w = R2.J('hand_n'); return Math.abs(e[1] - w[1]) * 0.8; };
  const dn = A.reach(C, dbase, 'n', handT, Object.assign({ bend: [0, 160] }, dopt), { ua: [-180, 180, 5], fa: [-160, 160, 5], score: levelFore });
  // his far arm down out of the way (its rest pose has it raised)
  const df = A.reach(C, dn.pose, 'f', [dsh[0] + 40, dsh[1] + 260], Object.assign({ bend: [0, 160] }, dopt), { ua: [-180, 180, 8], fa: [-160, 160, 8] });
  const D = A.hero(C, df.pose, dopt), dw = D.J('hand_n'), de = D.J('forearm_n');
  // the alchemist from the waist at the left
  const scale = 1.36, at = [330, 600], base = { torso: 10, head: 14 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  // his near arm hangs at his side (raised, it would cross his face)
  const bn0 = A.reach(C, base, 'n', [at[0] + 20, at[1] + 20], Object.assign({ bend: [-90, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  // the turns first measured on a probe (where the last one ends), so the near fist can be solved to pull from it
  const pc = new (require('../kit').Card)('x', { back: false });
  const WO = { turns: 4, t0: 0.14, t1: 0.76, w: 30, slant: 1.3, bow: 0.32 }, Wp = A.wrapLinen(pc, D, 'forearm_n', 'forearm_n', 'hand_n', WO);
  const lastTop = Wp.ends[3][0], pull = [lastTop[0] - 60, lastTop[1] - 150];
  // the far fist up in front of his face, forward of it, holding the roll (the far arm passes behind the head)
  const bf = A.reach(C, bn0.pose, 'f', pull, o, { ua: [-120, 180, 4], fa: [-150, 60, 4] }), bn = bn0;
  const R = A.hero(C, bf.pose, o), nf = R.fist('f'), ff = R.fist('n');
  D.put();
  R.put();
  D.over(['forearm_n', 'hand_n']);
  // the pad on the cut, under where the turns go: a folded square of linen lying along the forearm, blood come up through it
  const W0 = Wp, u = W0.u, n = W0.n, pc0 = [W0.a[0] + u[0] * W0.L * 0.46, W0.a[1] + u[1] * W0.L * 0.46], ph = W0.half * 1.02;
  const padP = [[-0.36, -1], [0.38, -1.04], [0.4, 1.02], [-0.34, 1]].map(([x, y]) => [pc0[0] + u[0] * W0.L * x + n[0] * ph * y, pc0[1] + u[1] * W0.L * x + n[1] * ph * y]);
  C.cel(smooth(padP, true, 0.25), '#e6dcc6', { w: 2.4, tone: 0.15, hatch: 0.1, rough: false });
  A.stain(C, [pc0[0] - u[0] * 8, pc0[1] - u[1] * 8], 30, [smooth(padP, true, 0.25)], { ang: Math.atan2(u[1], u[0]) * 180 / Math.PI, long: 1.7 });
  // the turns, from the elbow end toward the wrist, each lapping the last
  const W = A.wrapLinen(C, D, 'forearm_n', 'forearm_n', 'hand_n', WO);
  // the blood has come through the middle turns over the pad
  A.stain(C, [pc0[0] - u[0] * 4, pc0[1] - u[1] * 4], 18, W.bands.slice(1, 3), { ang: Math.atan2(u[1], u[0]) * 180 / Math.PI, long: 1.5 });
  // the loose end: from the last turn's top edge it rises in a soft curve, twisting once, to the roll in his fist
  const e0 = W.ends[3][0], nU = R.J('hand_f'), fa = [nU[0] - R.J('forearm_f')[0], nU[1] - R.J('forearm_f')[1]], fl = Math.hypot(fa[0], fa[1]), fu = [fa[0] / fl, fa[1] / fl], ax = [-fu[1], fu[0]];
  const roll = [nf[0] + ax[0] * 30, nf[1] + ax[1] * 30], off = [-(roll[1] - e0[1]), roll[0] - e0[0]].map(v => v * 0.12);
  // the roll: a fat cylinder of wound linen gripped across its middle, its axis across the forearm, both ends standing
  // out of the fist; its near end shows the spiral of the winding
  const rollAt = A.lerp2(nf, roll, 0.1), ra = Math.atan2(ax[1], ax[0]) * 180 / Math.PI;
  A.inImg(C, [0, 0], rollAt, ra, 1, C2 => {
    C2.cel(poly([[-34, -17], [30, -17], [30, 17], [-34, 17]]), C.lin('#fffaf0', '#a89c84', 90), { w: 2.6, tone: 0.1, hatch: 0, rough: false });
    for (const x of [-24, -14, -4, 6, 16]) C2.raw(`<path d="M${x},-17v34" stroke="#9a8c74" stroke-width="0.8" opacity="0.5"/>`);
    // the end facing us: the wound layers as rings round a small core, the outer layer's edge where it comes off
    C2.raw(`<ellipse cx="30" cy="0" rx="10" ry="17" fill="#efe6d2" stroke="${INK}" stroke-width="2.4"/><ellipse cx="30" cy="0" rx="7" ry="12.5" fill="none" stroke="#a89c84" stroke-width="1.2"/><ellipse cx="30" cy="0" rx="4.2" ry="7.5" fill="none" stroke="#a89c84" stroke-width="1.2"/><ellipse cx="30" cy="0" rx="1.8" ry="3" fill="#8a7c64"/>`);
  });
  const sEnd = [rollAt[0] + ax[0] * 6 + fu[0] * 16, rollAt[1] + ax[1] * 6 + fu[1] * 16];
  A.strip(C, [e0, [A.lerp2(e0, sEnd, 0.35)[0] + off[0], A.lerp2(e0, sEnd, 0.35)[1] + off[1]], [A.lerp2(e0, sEnd, 0.7)[0] - off[0] * 0.5, A.lerp2(e0, sEnd, 0.7)[1] - off[1] * 0.5], sEnd], 24, { tw: [0.5] });
  R.over(['hand_f']);
  const hD = D.bbox('head'), hA = R.bbox('head');
  require('fs').appendFileSync(dbg, `dressing dn ${dn.d.toFixed(1)} df ${df.d.toFixed(1)} bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} dw ${dw.map(Math.round)} de ${de.map(Math.round)} L ${W.L.toFixed(0)} half ${W.half.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} headD ${hD.map(Math.round)} headA ${hA.map(Math.round)}\n`);
  return C.svg();
};
