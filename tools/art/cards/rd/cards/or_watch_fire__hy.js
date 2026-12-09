'use strict';
// The Watch-Fire (hybrid, legendary): the augur sits by a small fire at the camp's edge, staring out into the dark; the
// company sleep easy around it, faces calm. An open fire under the sky: firelight on the near side of every figure, the
// dark beyond it deep.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('or_watch_fire', { land: [470, 470] });
  const FIRE = [470, 540];
  // the sleepers: sitting slumped against their packs, chins down
  const doze = { torso: -4, head: 50, thigh_n: -84, shin_n: 76, thigh_f: -76, shin_f: 70, upperarm_n: 30, forearm_n: -36, upperarm_f: 110, forearm_f: -30 };
  for (const [x, rig, sc, hide] of [[690, 'duelist', 0.6, ['rapier', 'dagger']], [860, 'alchemist', 0.56, ['flask', 'bandage', 'still']]]) {
    C.cel(`M${x - 56},${480}C${x - 36},${440} ${x + 34},${436} ${x + 48},${476}L${x + 50},${530}C${x + 24},${546} ${x - 40},${544} ${x - 58},${528}Z`, '#2e2418', { w: 4, rough: false });
    hy.heroProbe(C, rig, doze, { at: [x, 536], scale: sc, hide }).draw(); }
  const slump = { torso: 14, head: 34, thigh_n: -86, shin_n: 88, thigh_f: -80, shin_f: 84, upperarm_n: -46, forearm_n: 39 };
  hy.heroProbe(C, 'bulwark', slump, { at: [1010, 470], scale: 0.5, hide: ['mace', 'door'] }).draw();
  // the augur on her stone by the fire, looking off into the dark beyond the camp
  C.cel('M170,470C190,446 300,446 316,470L318,500C300,516 190,516 168,500Z', '#3e3a36', { w: 4.5, rough: false });
  const R = hy.heroProbe(C, 'oracle_augur', { torso: 2, head: -6, thigh_n: -84, shin_n: 86, thigh_f: -80, shin_f: 84, upperarm_n: -30, forearm_n: 30 }, { at: [250, 460], scale: 0.8 });
  R.draw();
  S.fire(C, FIRE, 0.55);
  S.night(C, [[FIRE[0], FIRE[1] - 60, 520], [FIRE[0], FIRE[1] - 30, 260]], 0.78);
  S.glow(C, [FIRE[0], FIRE[1] - 40], 150, '#ffa040', 0.5);
  // the stars over the camp, the only other light
  for (let i = 0; i < 22; i++) C.raw(`<circle cx="${40 + ((i * 263) % 1050)}" cy="${16 + ((i * 97) % 150)}" r="${1.2 + (i % 3) * 0.7}" fill="#f0e8ff" opacity="0.8"/>`);
  return C.svg();
};
