'use strict';
// Their Fight Is Mine (bm-g, 2026-12-22). A hand's breadth from him in the dark. The Alchemist stands at the edge with a green lamp up; three armed foes are coming at the Alchemist -> we do not see them, we see what he sees: they are mirrored in the steel of his hat's brim, bent with its curve -> under the brim his eye is already on them.
// Anchor: three foes in the steel; second: the eye. Light: the green lamp, left. Layers: dark -> face -> crown -> brim, mirrored foes -> alchemist's shoulder, lamp.
const K = require('../r2kit'), B2 = require('../parts_bm2'), B4 = require('../parts_bm4'), PV = require('../parts_pv'), A2 = require('../parts_al2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_their_fight_is_mine', { land: [560, 280] }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#080a08"/>'); PV.halo(C, [186, 480], 380, 0.6, '#4c9c30');
  B4.brimFace(C, { mirror: R => { C.raw('<g opacity="0.94" style="filter:blur(0.7px)">'); B4.mirrorFoe(C, R, 0.25, 0.066, 0.34, 1.02, 1, 'sword', { seed: 3 }); B4.mirrorFoe(C, R, 0.475, 0.074, 0.36, 1.04, 1, 'axe', { seed: 5 }); B4.mirrorFoe(C, R, 0.79, 0.066, 0.36, 1.02, -1, 'cleaver', { seed: 8 }); C.raw('</g>'); } });
  B2.rigged(C, () => { B4.greenLamp(C, [186, 396], 1.06); B4.linenShoulder(C, [186, 396]); }, { lit: '#c8ff90', dx: -4, k: 1.1 }); return C.svg(); };
