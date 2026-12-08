'use strict';
// a test sheet: every foe pose of hy.foe side by side (not a card); FOES_ROW=1 shows the second four
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_lunge', { land: [560, 300] });
  const ps = Object.keys(hy.FOE_POSES).slice(process.env.FOES_ROW ? 4 : 0).slice(0, 4);
  ps.forEach((p, i) => { hy.foe(C, p, { at: [170 + i * 260, 540], h: 420 }); C.raw(`<text x="${170 + i * 260}" y="590" fill="#fff" font-size="26" text-anchor="middle">${p}</text>`); });
  return C.svg();
};
