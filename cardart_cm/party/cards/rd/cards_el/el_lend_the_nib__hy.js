'use strict';
// Spare Quill. Chain: the elementalist holds out his spare quill, its nib still wet with water ink -> the alchemist
// reaches across and closes his hand on the shaft above the elementalist's fist -> the quill passes from one hand to the
// other (another hero gains Focus and Thrift: a scholar's pen lent to him).
// Anchors: the quill lies along his far fist's axis; the alchemist is placed FROM the point of the quill's shaft his hand
// closes on. Layers: alchemist; elementalist; quill; the wet nib; the elementalist's fist, then the alchemist's hand,
// over the shaft.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const { rigFig } = require('../rig');
module.exports = () => {
  const id = 'el_lend_the_nib', C = hy.card(id, { land: [560, 260], course: 'water' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = EL.aimFar(C, Object.assign({ torso: 10, head: 0, upperarm_f: -70, forearm_f: 0, thigh_n: -20, shin_n: 22, thigh_f: 18 }, EL.HANG), [230, 480], 1.05, -76, o);
  const R = EL.hero(C, pose, [230, 480], 1.05, o), ax = R.gripAxis(0), g = R.grip();
  // the quill through his fist, feather up, nib below
  const gI = [190, 600], fI = [560, 120], s = 0.23, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(fI[1] - gI[1], fI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q);
  const take = T([356, 384]);   // on the bare shaft above his fist, below the vane (the quill's own pixels)
  // the alchemist, facing him, his near hand closing on the shaft above the fist
  const apose = { torso: 6, head: 6, upperarm_n: -84, forearm_n: 4, hand_n: 0, upperarm_f: 80, forearm_f: 40 };
  const A0 = rigFig(new (require('../kit').Card)('x', { back: false }), 'alchemist', apose, { at: [0, 0], scale: 1.0, mirror: true, hide: ['flask'] }), h0 = A0.J('hand_n');
  const aat = [take[0] - h0[0] + 26, take[1] - h0[1] + 10];
  const Aput = only => K.lit(C, () => rigFig(C, 'alchemist', apose, { at: aat, scale: 1.0, mirror: true, hide: ['flask'], only, filter: 'url(#fig)' }));
  P.ground(C, 300, 150, 600); P.ground(C, aat[0], 150, 600);
  Aput();
  R.put();
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  // the nib wet with water ink, a drop hanging from it
  const nib = T([18, 832]);
  EL.inkBlot(C, [nib[0] + 4, nib[1] - 8], 6, 'water', { runs: 1, run: 16, fleck: 0 });
  R.over(['hand_f']);
  Aput(['hand_n']);
  return C.svg();
};
