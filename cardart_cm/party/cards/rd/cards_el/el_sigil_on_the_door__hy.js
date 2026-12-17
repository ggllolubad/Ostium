'use strict';
// Warded Door. Two heroes; the elementalist near the camera, arm at full stretch. Chain: the bulwark holds the oak
// door up in the front rank, his body behind it -> the elementalist steps in past him and reaches to the door's face -> his inked finger finishes a ward
// rune brushed on the oak, wet and glowing -> the door is warded where the blows land (Ward; more in rank 1).
// Anchors: the door stands where the bulwark's own door is measured to be; the rune sits on the door's face; the
// elementalist is placed FROM his fingertip, which rests on the end of the rune's last stroke.
// Layers: bulwark; door; elementalist; rune; his arm again over the rune's glow.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_sigil_on_the_door', C = hy.card(id, { land: [640, 300], course: 'water' });
  P.inkDefs(C);
  // the bulwark, his own door swapped for this oak church door, held where his door would be
  const bs = 0.78, B = P.bulwark(C, { torso: 4, head: -4 }, [640, 400], bs, { hide: ['door'] });
  const db = P.bulwark(C, { torso: 4, head: -4 }, [640, 400], bs, {}).bbox('door'), M = K.meta(id), dh = (db[3] - db[1]) * 0.92;
  const dc = [(db[0] + db[2]) / 2 + 20, (db[1] + db[3]) / 2 - 10];
  // the elementalist in front of him, near arm out at full stretch past the bulwark, fingertip on the door's face
  const rp = [dc[0] - 10, dc[1] - dh * 0.2], sc = 0.95, ep = { torso: 10, head: -6, upperarm_n: -60, forearm_n: 90, hand_n: 20 };
  const t0 = EL.hero(C, ep, [0, 0], sc, { hide: ['sign', 'book'] }).tipOf('index'), fin = [rp[0], rp[1] + 60];   // the foot of the rune's stave (its last stroke, 120 tall): his fingertip rests exactly there
  const R = EL.hero(C, ep, [fin[0] - t0[0], fin[1] - t0[1]], sc, { hide: ['sign', 'book'] });
  P.ground(C, 620, 180, 600);
  B.put();
  EL.obj(C, id, { at: dc, h: dh });
  R.put();
  // the rune on the oak, brushed in water ink, glowing; his finger at the end of its last stroke
  EL.glow(C, rp, 110, 'water', 0.8);
  EL.runePaint(C, 'ward', rp, 120, { w: 14, ink: 'water' });
  R.over(['upperarm_n', 'forearm_n', 'hand_n']);
  return C.svg();
};
