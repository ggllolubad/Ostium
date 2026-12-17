'use strict';
// Chaser. Chain (wide two-shot): the duelist, at left, throws his head back and downs the dose the alchemist poured
// him -> the alchemist, turned toward him to see it go down, does not even look round: he flings the emptied bottle back
// over his own shoulder -> it tumbles end over end across the room and is about to crack on the foe's hood
// ("One for the hero, one for the foe. Both thrown hard.") (Deal 5; Dosed: deal 3 more).
// Stance: TOSS (new): full figure facing LEFT (toward the duelist), the near arm flung up and back over his shoulder,
// fist open-high behind his head where the bottle has just left it; the far arm hidden. (Unlike WINDUP, the body faces
// away from the target and the throw has already gone.)
// 3D: the duelist faces right (toward the alchemist and the foe beyond), nearer the left edge; the alchemist faces left,
// his back to the foe; the bottle flies from behind his head, over the gap, to the foe at right, which faces left.
// Anchors: one floor line for all; the duelist's mouth measured off his head's drawn box, the flask's mouth on it, his
// fist solved onto the flask's body; the alchemist's near fist solved to a point up and behind his head; the bottle's
// path an arc from that fist to the foe's measured hood front; the bottle drawn on that arc near its end.
// Layers: backdrop -> floor -> the foe -> the alchemist -> the duelist (nearer the left edge, apart from the
// alchemist: a gap between them) -> his flask and fist -> the arc's trail -> the bottle -> the foe's eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('al_chaser', { land: [760, 260] });
  P.inkDefs(C);
  const FL = 584, dbg = process.env.AL_DBG || '/dev/null';
  S.floorFade(C, FL - 30, { col: '#3a2a1e', op: 0.75, band: 100 });
  // ---- the foe at right
  P.ground(C, 940, 170, FL + 6, 0.5);
  const F = hy.foe(C, 'stand', { at: [950, FL + 10], h: 430 });
  // ---- the alchemist, facing left, centre-left
  const asc = 0.84, abase = { newRest: true, torso: -4, head: 4 }, ah = ['flask', 'upperarm_f', 'forearm_f', 'hand_f'];
  const A00 = A.hero(C, abase, { at: [560, 400], scale: asc, hide: ah, mirror: true }), alow = Math.max(A00.bbox('shin_n')[3], A00.bbox('shin_f')[3]);
  const oa = { at: [560, 400 + FL - alow], scale: asc, hide: ah, mirror: true }, A0 = A.hero(C, abase, oa), ahb = A0.bbox('head');
  const an = A.reach(C, abase, 'n', [ahb[2] + 96, ahb[1] + 34], oa, { ua: [-180, 180, 6], fa: [-160, 160, 6] });
  const R = A.hero(C, an.pose, oa), nf = R.fist('n');
  // ---- the duelist, facing right, at the left, head thrown back, the dose at his lips
  const bsc = 0.86, bbase = { newRest: true, torso: -12, head: -40 }, bh = ['rapier', 'dagger'];
  const B00 = A.hero(C, bbase, { cls: 'duelist', at: [230, 400], scale: bsc, hide: bh });
  const blow = Math.max(B00.J('foot_n')[1], B00.J('foot_f')[1]) + 8, ob = { cls: 'duelist', at: [230, 400 + FL - blow], scale: bsc, hide: bh };
  const B0 = A.hero(C, bbase, ob), bhb = B0.bbox('head'), mouth = [bhb[2] - 14, bhb[1] + (bhb[3] - bhb[1]) * 0.66];
  // the flask upended at his lips: its mouth at the lips, its body up and out; the grip a hand's breadth up it
  const fA = -58 * Math.PI / 180, grip = [mouth[0] + Math.cos(fA) * 40 + 4, mouth[1] + Math.sin(fA) * 40];
  const bn = A.reach(C, bbase, 'n', grip, Object.assign({ bend: [-160, -30] }, ob), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const B = A.hero(C, bn.pose, ob), bf = B.fist('n');
  // ---- draw, back to front
  P.ground(C, R.J('pelvis')[0], 170, FL + 2, 0.45);
  R.put();
  P.ground(C, B.J('pelvis')[0], 160, FL + 2, 0.45);
  B.put();
  // the duelist's flask: a small green phial, upended, its mouth at his lips
  A.flask(C, mouth, 0.62, { liq: '#8a2a1e', level: mouth[1] - 50, cork: false, a: 180 + 32 });
  B.over(['hand_n']);
  // the empty bottle: thrown from behind the alchemist's head, tumbling along an arc to the foe's hood
  const hood = A.frontAt(F, F.head[1] - 20).p, path = A.arc([nf[0] + 10, nf[1] - 10], [hood[0] - 10, hood[1]], 16, 10);
  A.trail(C, path[7], [path[7][0] - path[5][0], path[7][1] - path[5][1]], { n: 3, len: 110, spread: 22, w: 4, op: 0.4 });
  for (const i of [3, 5]) C.raw(`<circle cx="${g(path[i][0])}" cy="${g(path[i][1])}" r="2.4" fill="#e8d8b8" opacity="0.5"/>`);
  A.flask(C, path[7], 0.74, { liq: '#8a2a1e', level: path[7][1] + 200, cork: false, a: 130 });
  // a last drop shaken out of it as it turns
  A.bead(C, [path[7][0] - 30, path[7][1] + 26], 4, [0.4, 1], { body: '#8a2a1e', core: '#f0a090', shade: '#3a0a06' });
  A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `chaser an ${an.d.toFixed(1)} nf ${nf.map(Math.round)} ahead ${ahb.map(Math.round)} bn ${bn.d.toFixed(1)} bf ${bf.map(Math.round)} mouth ${mouth.map(Math.round)} bhead ${bhb.map(Math.round)}\n`);
  return C.svg();
};
