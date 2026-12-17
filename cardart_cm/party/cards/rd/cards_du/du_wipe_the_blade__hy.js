'use strict';
// Sheathe. Chain: the fight's work done for now, the duelist stands easy, head bowed -> he slides his dagger home into
// the scabbard (the card's own) that hangs at his hip from his sash: the last hand's breadth of bare blade still
// shows between the guard and the scabbard's mouth, his fist on the hilt pushing it in -> the line steadies round
// him: his guard is closed (Block), the others breathe out (shed stress).
// Anchor: his fist (rig hand box). The cut-out is split across its own axis between guard and locket: the hilt half
// sits with its grip in the fist; the scabbard half is set on down the same axis, a short gap on, so it lies across
// his hip; the bare blade is drawn in the gap, its end under the scabbard's mouth; the strap runs from the locket to
// his sash (rig pelvis). Layers: hero, strap, blade, scabbard (over the blade's end), hilt, his hand again over the grip.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), PT = require('../parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_wipe_the_blade', { land: [560, 300] });
  const pose = { torso: -6, head: 26, thigh_n: -10, shin_n: 8, thigh_f: 6, shin_f: 4, upperarm_n: 30, forearm_n: -40, hand_n: 0, upperarm_f: -100, forearm_f: 0, cape: -6 };
  const O = { at: [540, 440], scale: 1.18, hide: ['rapier', 'dagger'] }, R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  P.ground(C, 540, 210);
  const id = 'du_wipe_the_blade', hb = R.bbox('hand_n'), fc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  // the cut-out's axis (tip to grip) and the split point between guard and locket, in its own pixels
  const tipI = [20, 880], gripI = [668, 72], p0 = [604, 150], ax = D.norm([gripI[0] - tipI[0], gripI[1] - tipI[1]]), nI = [-ax[1], ax[0]];
  const half = k => [[p0[0] + nI[0] * 900, p0[1] + nI[1] * 900], [p0[0] - nI[0] * 900, p0[1] - nI[1] * 900], [p0[0] - nI[0] * 900 + ax[0] * 1600 * k, p0[1] - nI[1] * 900 + ax[1] * 1600 * k], [p0[0] + nI[0] * 900 + ax[0] * 1600 * k, p0[1] + nI[1] * 900 + ax[1] * 1600 * k]];
  // on the card: the scabbard hangs down and back across his hip (ang), the hilt stands gap px out of it
  const ang = 119, s = 0.215, gap = 38, pomI = [704, 26], ar = ang * Math.PI / 180, dir = [Math.cos(ar), Math.sin(ar)], nn = [-dir[1], dir[0]], rot = ang - D.deg([-ax[0], -ax[1]]);
  const gOff = Math.hypot(pomI[0] - p0[0], pomI[1] - p0[1]) * s + 4;   // the pommel end of the grip sits in his fist, so the guard shows under it
  const H = [fc[0] + dir[0] * gOff, fc[1] + dir[1] * gOff], M = [H[0] + dir[0] * gap, H[1] + dir[1] * gap];
  const lk = [M[0] + dir[0] * 14, M[1] + dir[1] * 14], sash = R.J('pelvis');
  K.lit(C, () => { R.draw();
    // the strap from his sash to the scabbard's locket
    C.cel(K.poly([[sash[0] + 22, sash[1] - 44], [sash[0] + 34, sash[1] - 50], [lk[0] + 3, lk[1] - 6], [lk[0] - 7, lk[1] + 3]]), '#4a2e1e', { w: 3, hatch: 0.2 });
    // the bare blade between guard and mouth: steel, a ridge down it, a lit edge
    const bw = 6, B0 = [H[0] - dir[0] * 4, H[1] - dir[1] * 4], B1 = [M[0] + dir[0] * 8, M[1] + dir[1] * 8], q = (p, k) => [p[0] + nn[0] * bw * k, p[1] + nn[1] * bw * k];
    C.cel(K.poly([q(B0, 1), q(B1, 0.9), q(B1, -0.9), q(B0, -1)]), PT.steelFill(C), { w: 2.6, shadow: K.poly([q(B0, 0), q(B1, 0), q(B1, -1), q(B0, -1)]), hatch: 0.1, tone: 0.1, rough: false });
    C.raw(`<path d="M${f(q(B0, 0.55)[0])},${f(q(B0, 0.55)[1])}L${f(q(B1, 0.5)[0])},${f(q(B1, 0.5)[1])}" stroke="#ffffff" stroke-width="1.5" opacity="0.8"/>`);
    D.pinClip(C, id, p0, M, rot, s, half(-1));
    D.pinClip(C, id, p0, H, rot, s, half(1));
    D.only(C, 'duelist', pose, O, ['hand_n']); });
  return C.svg();
};
