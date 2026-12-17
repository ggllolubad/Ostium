'use strict';
// a test sheet (not a card): one class's rig in five poses given as JSON in PROBE_POSES, PROBE_CLS the class
const hy = require('../hy');
const { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('bw_hunker', { land: [560, 300] }), cls = process.env.PROBE_CLS || 'elementalist', ps = JSON.parse(process.env.PROBE_POSES);
  ps.forEach((pose, i) => { rigFig(C, cls, pose, { at: [110 + i * 225, 420], scale: 0.62 });
    C.raw(`<text x="${110 + i * 225}" y="600" fill="#fff" font-size="15" text-anchor="middle">${JSON.stringify(pose).replace(/"/g, '').slice(0, 40)}</text>`); });
  return C.svg();
};
