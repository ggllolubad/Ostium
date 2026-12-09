'use strict';
// The Leech-Book (hybrid, legendary): night at the company's camp. The apothecary sits on a log by a lamp with a fat
// herbal open across her knees, reading aloud; the company rest around her, bandaged; a jar of leeches stands open at
// her elbow. The lamp is the only light, and it falls on the page and her face first.
const hy = require('../hy');
const S = require('../scene2');
module.exports = () => {
  const C = hy.card('al_leech_book', { land: [430, 380] });
  const lamp = [520, 470];
  // the company resting off to the right, dimmer the further they are from the lamp
  const sleep = { torso: 0, head: 10, upperarm_n: 14, forearm_n: 10, upperarm_f: 10, forearm_f: 0 };
  // dozing sitting up against his pack, chin on his chest
  const doze = { torso: -4, head: 50, thigh_n: -84, shin_n: 76, thigh_f: -76, shin_f: 70, upperarm_n: 30, forearm_n: -36, upperarm_f: 110, forearm_f: -30 };
  C.cel('M598,450C618,410 688,406 702,446L704,500C678,516 614,514 596,498Z', '#3e3024', { w: 4, rough: false });
  const D = hy.heroProbe(C, 'duelist', doze, { at: [652, 506], scale: 0.62, hide: ['rapier', 'dagger'] }); D.draw();
  const slump = { torso: 14, head: 30, thigh_n: -86, shin_n: 88, thigh_f: -80, shin_f: 84, upperarm_n: -46, forearm_n: 39 };
  const B = hy.heroProbe(C, 'bulwark', slump, { at: [940, 420], scale: 0.62, hide: ['mace', 'door'] }); 
  C.cel('M900,448C930,436 1010,436 1040,448L1040,470C1010,482 930,482 900,470Z', '#3a2a1e', { w: 4, rough: false });
  B.draw();
  { const h = D.bbox('head'), y = h[1] + (h[3] - h[1]) * 0.28; S.bandage(C, [h[0] + 6, y + 6], [h[2] - 4, y - 4], 15); }
  S.bandage(C, B.J('forearm_n'), B.J('hand_n'), 14);
  // the apothecary on her log, the herbal open on her knees, her head bowed to it
  const sit = { torso: 10, head: 24, thigh_n: -84, shin_n: 86, thigh_f: -80, shin_f: 84, upperarm_n: -49, forearm_n: 25, hand_n: 10, upperarm_f: 61, forearm_f: 8 };
  C.cel('M190,430C230,414 360,414 400,430L400,458C360,474 230,474 190,458Z', '#4a3222', { w: 4.5, rough: false, light: 'M196,428C240,418 350,418 396,428L396,436C350,426 240,426 196,436Z' });
  const A = hy.heroProbe(C, 'alchemist_apothecary', sit, { at: [300, 410], scale: 0.86, hide: ['flask', 'bandage', 'still'] });
  A.draw();
  const knee = A.J('shin_n'), hn = A.J('hand_n');
  S.book(C, [hn[0] - 70, hn[1] + 18], 190, -6, { flat: 0.2 });
  // the leech jar open at her elbow, its lid off beside it
  hy.obj(C, 'al_leech_jar', { at: [150, 470], h: 120 });
  C.cel('M190,522C196,512 226,512 232,522L232,528C226,536 196,536 190,528Z', '#6a5a48', { w: 3.5, rough: false });
  // the lamp on the ground in front of her
  hy.obj(C, 't_pits_lamp', { at: lamp, h: 130 });
  S.night(C, [[lamp[0] - 30, lamp[1] - 90, 430], [lamp[0], lamp[1] - 40, 220]], 0.74);
  S.glow(C, [lamp[0], lamp[1] - 10], 130, '#ffb050', 0.55);
  return C.svg();
};
