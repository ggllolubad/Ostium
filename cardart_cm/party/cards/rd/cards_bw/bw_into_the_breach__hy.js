'use strict';
// Muddy Boot. Chain: two heroes trade places in the mud: the bulwark's boot comes down forward into the puddle with a
// splash (he steps up into the gap) -> the other's boot steps back past it the other way -> mud thrown up off his heel.
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_into_the_breach', { land: [560, 300] });
  C.raw(`<ellipse cx="560" cy="592" rx="420" ry="36" fill="#2a1e14" opacity="0.9" filter="url(#kRag)"/><path d="M200,586C380,576 700,576 940,588" stroke="#6a5a48" stroke-width="3" fill="none" opacity="0.7"/>`); P.inkDefs(C);
  // a leg: trouser from off the top of the frame down into the boot; rot tips the boot (a step), lift raises it
  const legs = (x, col, flip, bh, rot, lift) => { const bA = [x, 600 - bh / 2 - lift], cuff = P.objPt('bw_into_the_breach', bA, bh, rot, [410, 60], flip), top = [cuff[0] + (flip ? 1 : -1) * rot * 2.4, -30], w = bh * 0.17;
    C.cel(capsule(top, cuff, w, w * 0.95), col, { w: 5, shadow: capsule([top[0] + w * 0.5, top[1]], [cuff[0] + w * 0.5, cuff[1]], w * 0.55, w * 0.5), hatch: 0.3 });
    K.obj(C, 'bw_into_the_breach', { at: bA, h: bh, flip, rot }); };
  // the other hero stepping back out of the gap: heel up, mud dripping off the sole
  legs(330, '#2a2228', true, 320, 26, 110);
  C.streaks({ from: [470, 420], dir: [1, 0.1], n: 6, len: 140, spread: 90, col: C.pal[3], op: 0.7 });
  C.drops([[300, 600 - 40, 0.6], [340, 590, 0.5]], '#5a4632', { r: 8, dir: [0, 1] });
  // the bulwark's boot coming down forward into the puddle
  legs(700, '#4a4c52', false, 380, -8, 0);
  C.streaks({ from: [580, 380], dir: [-1, -0.2], n: 6, len: 140, spread: 90, col: C.pal[3], op: 0.7 });
  P.liquid(C, [[680, 592], [610, 540], [560, 530]], 30, 10, { body: '#5a4632', core: '#8a7458', shade: '#1a120a', splash: false });
  P.liquid(C, [[790, 592], [860, 530], [910, 520]], 28, 8, { body: '#5a4632', core: '#8a7458', shade: '#1a120a', splash: false });
  C.drops([[600, 500, 0.6], [880, 500, 0.5], [640, 470, 0.4]], '#5a4632', { r: 9, dir: [0, 1] });
  return C.svg();
};
