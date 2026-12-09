'use strict';
// a test sheet (not a card): one rig large, in the pose given as JSON in ZOOM_POSE, ZOOM_CLS the class, ZOOM_AT the point
const { Card } = require('../kit');
const { rigFig } = require('../rig');
module.exports = () => {
  const C = new Card('z', { back: false }), cls = process.env.ZOOM_CLS || 'bulwark', pose = JSON.parse(process.env.ZOOM_POSE || '{}'), at = JSON.parse(process.env.ZOOM_AT || '[560,700]');
  C.raw('<rect width="1120" height="612" fill="#5a5a5a"/>');
  rigFig(C, cls, pose, { at, scale: +(process.env.ZOOM_S || 2.4) });
  return C.svg();
};
