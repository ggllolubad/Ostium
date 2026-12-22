'use strict';
const K = require('../r2kit'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => { const C = hy.card('zz_probe', { land: [560, 300] }); C.raw('<rect width="1120" height="612" fill="#5a5048"/>');
  const put = (pose, x, y, s, o = {}) => { const h = CK.hero('dirAC', 'elementalist_fire', pose, 'signs', o), p = h.joint('pelvis'); C.def(h.defs); C.raw(`<g filter="url(#fig)"><g transform="translate(${x},${y}) scale(${s}) translate(${-p[0]},${-p[1]})">${h.body}</g></g>`); return h; };
  const h = put({}, 230, 330, 0.95); put({}, 640, 560, 1.9, {}); put({}, 960, 330, 0.95, { only: ['head', 'torso', 'pelvis'] });
  console.error(Object.keys(h)); for (const b of ['pelvis','torso','head','upperarm_n','forearm_n','hand_n','upperarm_f','forearm_f','hand_f','thigh_n','shin_n','foot_n','thigh_f','shin_f','foot_f','robe','skirt','book','sign']) { try { console.error(b, h.joint(b).map(Math.round)); } catch (e) { console.error(b, 'none'); } }
  return C.svg(); };
