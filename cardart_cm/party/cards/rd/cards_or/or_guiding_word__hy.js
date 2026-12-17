'use strict';
// Guiding Word (close two-shot). Chain: the Oracle stands at the Elementalist's back and speaks into the bell of a
// speaking horn -> the horn's narrow end lies at his ear, so the word goes into it and nowhere else -> he hears it and
// his flame steadies to a point (Prime 4; another hero gains 2 Focus).
// Anchor: the two heads (rig boxes): his ear (his head box, back of centre) and her mouth (her head box, front, low).
// The horn (trace/or__or_guiding_word.json, patched copy) is placed from those two points: its traced narrow end on his
// ear, the centre of its traced bell opening at her mouth (mirrored, so the bell faces her); its traced grip point (where
// the blot was patched) is where her far fist is solved to, so her fingers close on the horn there.
// Layers: the Oracle -> the Elementalist (nearer, lower) -> her far arm again, inked and haloed (it reaches over his
// shoulder) with the fist -> the horn (its bell at her mouth, its
// underside lying on her fist).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_guiding_word', { land: [760, 200] }); P.inkDefs(C);
  const id = 'or_guiding_word', F = O.feats(id);
  // the Oracle behind him, leaning in, head bent toward his ear; he stands nearer and lower (cut at the chest)
  const oO = { at: [236, 650], scale: 1.5, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, baseO = { torso: 18, head: 14, upperarm_n: 34, forearm_n: 74, hand_n: 0, hand_f: 0 };
  const E = O.hero(C, { torso: -4, head: -2, upperarm_n: 0, forearm_n: 0 }, { cls: 'elementalist_fire', at: [830, 790], scale: 1.5, hide: ['book'] });
  const eh = E.bbox('head'), ear = [eh[0] + (eh[2] - eh[0]) * 0.36, eh[1] + (eh[3] - eh[1]) * 0.56];
  // she stands in until her far fist reaches the grip: the horn hangs from her mouth to his ear, so where she stands
  // moves the grip too; three rounds settle it
  let Hh, grip, bn, R;
  for (let it = 0; it < 4; it++) { const R0 = O.hero(C, baseO, oO), oh = R0.bbox('head'), mouth = [oh[2] - (oh[2] - oh[0]) * 0.06, oh[1] + (oh[3] - oh[1]) * 0.8];
    // the horn from her mouth (its bell) to his ear (its tip), mirrored so the bell opens back toward her
    const mI = F.points.mouth, tI = F.points.tip, L = Math.hypot(ear[0] - mouth[0], ear[1] - mouth[1]), a = O.ang(mouth, ear);
    Hh = O.along(id, mI, tI, [mouth[0] + 8, mouth[1] + 4], a, L, true);
    // the horn rests on her far fist just behind the bell: measured on the cut-out, at image x 1100 the horn's body runs
    // from y 148 to 458 (the strap hangs apart below it); the fist's centre is 14 px under that lower edge, so the horn's
    // underside lies on her curled fingers
    { const e = Hh.at([1100, 458]); grip = [e[0], e[1] + 14]; } bn = O.reach(C, baseO, 'f', grip, oO); R = O.hero(C, bn.pose, oO);
    const q = R.fist('f'); if (bn.d < 4) break; oO.at = [oO.at[0] + (grip[0] - q[0]) * 1.3, oO.at[1] + (grip[1] - q[1]) * 1.3]; }
  const mouth = 0, L = 0;
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_gw.txt', JSON.stringify({ mouth, ear, grip, fist: R.fist('f'), miss: bn.d, at: oO.at }));
  R.put();
  E.put();
  // her far arm again over his shoulder, with its ink edge and halo so the sleeve reads from shoulder to fist
  R.over(['upperarm_f', 'forearm_f', 'hand_f'], true);
  O.drawPin(C, Hh);
  C._R = R; return C.svg();
};
