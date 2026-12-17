'use strict';
// Stirrup Cup (al_war_tonics). Brew a Mead and a Quicksilver; improve flasks on the belt.
// (The duelist drinks: the bulwark's closed helm has no mouth to drink through.)
// Chain: the alchemist has filled a stirrup cup (the footless horn-shaped cup of the parting drink, that cannot be
// set down and must be drunk off at one go) from his mead flask -> the duelist, armed to go, throws his head back and
// drinks it off in one, the cup upended at his lips -> the alchemist stands behind his shoulder with the flask still
// in his fist, watching it go down. One idea: the parting cup drunk off before the fight.
// Stance BEHIND (1): the alchemist half hidden behind the duelist (who is nearer); his near fist at his
// chest with the mead flask, elbow down; far arm hidden.
// Anchor: the floor line (598) for both; the duelist's mouth (measured off his head's drawn outline) is the anchor for
// the cup's rim; his near fist is solved to the point on the cup's body below the rim; the alchemist's fist is solved
// to a point before his chest; the flask's neck is in that fist.
// Layers: the alchemist (further) -> his flask -> his fist again -> the duelist (nearer, overlapping the alchemist's
// front) -> the cup at the duelist's lips -> the duelist's fist again round it -> a last trickle at the corner of his
// mouth.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_war_tonics', { land: [760, 200] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the duelist, nearer, right of centre, head thrown back
  const bsc = 0.9, bbase = { torso: -14, head: -44 }, bh = ['rapier', 'dagger'];
  const B00 = A.hero(C, bbase, { cls: 'duelist', at: [680, 400], scale: bsc, hide: bh });
  const blow = Math.max(B00.J('foot_n')[1], B00.J('foot_f')[1]) + 8, ob = { cls: 'duelist', at: [680, 400 + floorY - blow], scale: bsc, hide: bh };
  const B0 = A.hero(C, bbase, ob), hb = B0.bbox('head');
  // his mouth: on the front of his face, about two thirds down the head's drawn box (his head is tipped back)
  const mouth = [hb[2] - 14, hb[1] + (hb[3] - hb[1]) * 0.66];
  // the cup: rim at his lips, its point up and out (drunk off, upended); grip on its body below the rim
  const cupS = 0.135, cupAng = -62 * Math.PI / 180, rimI = [214, 168], tipI = [777, 952], gripI = [470, 520];
  const gL = Math.hypot(gripI[0] - rimI[0], gripI[1] - rimI[1]) * cupS;
  const grip = [mouth[0] + Math.cos(cupAng) * gL + 6, mouth[1] + Math.sin(cupAng) * gL];
  const bn = A.reach(C, bbase, 'n', grip, Object.assign({ bend: [-160, -30] }, ob), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const B = A.hero(C, bn.pose, ob), bf = B.fist('n');
  // ---- the alchemist, further back, at the duelist's left shoulder
  const asc = 0.8, abase = { torso: 2, head: 0 }, ah = ['flask', 'upperarm_f', 'forearm_f', 'hand_f'];
  const A00 = A.hero(C, abase, { at: [455, 400], scale: asc, hide: ah }), alow = Math.max(A00.J('foot_n')[1], A00.J('foot_f')[1]) + 8;
  const oa = { at: [455, 400 + floorY - alow - 14], scale: asc, hide: ah }, A0 = A.hero(C, abase, oa), ash = A0.J('upperarm_n');
  const an = A.reach(C, abase, 'n', [ash[0] + 84, ash[1] + 70], Object.assign({ bend: [-160, -40] }, oa), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, an.pose, oa), nf = R.fist('n');
  require('fs').appendFileSync(dbg, `stirrup mouth ${mouth.map(Math.round)} grip ${grip.map(Math.round)} bf ${bf.map(Math.round)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} an ${an.d.toFixed(1)}\n`);
  // ---- draw, back to front
  P.ground(C, R.J('pelvis')[0], 160, floorY - 8, 0.4);
  R.put();
  // the mead flask in his fist, held by its neck, uncorked, a bead of mead at the lip
  const fk = 1.15, fmouth = [nf[0] + 2, nf[1] - 22 * fk];
  A.flask(C, fmouth, fk, { liq: '#c8902a', level: fmouth[1] + 70 * fk, cork: false });
  R.over(['hand_n']);
  A.bead(C, [fmouth[0] + 8, fmouth[1] + 4], 4, [0.3, 1], { body: '#d8a040', core: '#fff0c0', shade: '#6a4008' });
  P.ground(C, B.J('pelvis')[0], 220, floorY + 4, 0.55);
  B.put();
  // the stirrup cup: rim at his lips, upended, his fist round its body
  A.hold(C, 'al_war_tonics', rimI, tipI, mouth, cupAng * 180 / Math.PI, Math.hypot(tipI[0] - rimI[0], tipI[1] - rimI[1]) * cupS);
  B.over(['hand_n']);
  // the last of it: a trickle from the corner of his mouth into his beard
  A.run(C, [mouth[0] - 6, mouth[1] + 8], 26, 3, '#c8902a');
  return C.svg();
};
