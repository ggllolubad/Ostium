// The abbey keepers as they stand in their rooms (2026-12-02): the Living Ink keepers (worlds/keepers.js, and Mother
// Hild from dirAC2.js) drawn facing left, toward the door the player comes in by. Like the foes, they are drawn facing
// right with the key light set to [0.6, -0.8] and mirrored on export, so after the mirror the light still falls from
// the upper left. Render with render_rig.js worlds/keepers_left <key>.
'use strict';
require('../engine').Fig.forceLight = [0.6, -0.8];
const KP = require('./keepers');
const AC2 = require('../dirAC2');
const hild = AC2.heroes.find(h => h.key === 'smith');
module.exports = {
  heroes: [
    ...KP.heroes.map(h => Object.assign({}, h, { flip: true })),
    { key: 'hild', name: 'Mother Hild', tier: 'human', w: hild.w || 600, h: hild.h || 820, flip: true, build: hild.build },
  ],
};
