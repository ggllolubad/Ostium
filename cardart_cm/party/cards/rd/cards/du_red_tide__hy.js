'use strict';
// Red Tide (hybrid, legendary): a foe has fallen at the front of the line, and its blood does not stay with it: a low
// red wave runs out from the body along the ground, to the feet of the foes behind. The blood moves on its own from
// the dead to the living (not Lacerate's single cut).
const hy = require('../hy');
const S = require('../scene2');
const T = require('../scene3');
module.exports = () => {
  const C = hy.card('du_red_tide', { land: [800, 540] }), FL = 560;
  C.fill(`M0,${FL - 4}L1120,${FL - 14}L1120,612L0,612Z`, '#160c08');
  // the line behind, standing, the nearest one looking down as the tide reaches it
  S.foes(C, [{ x: 760, h: 430, pose: 'cower', feet: FL + 4 }, { x: 920, h: 400, back: true, pose: 'stand', feet: FL - 2 }, { x: 1060, h: 380, back: true, pose: 'stand', feet: FL - 8 }]);
  // the fallen one at the front of the line, face down toward the company
  C.raw(`<ellipse cx="260" cy="${FL + 10}" rx="220" ry="26" fill="#2a0604" opacity="0.9"/>`); // the pool it lies in
  const D = hy.foe(C, 'fallen', { at: [330, FL + 24], h: 420 });
  C.raw(`<path d="M${D.outline.map(q => q.map(Math.round).join(',')).join('L')}Z" fill="#0a0604" opacity="0.55"/>`); // it lies in its own shadow
  // the wave, from the body out to their feet
  // the tide already running on, low, round the feet of the ones further back
  C.raw(`<path d="M780,${FL + 2}Q900,${FL - 10} 960,${FL - 6}T1110,${FL - 12}L1110,${FL + 4}Q1000,${FL + 8} 900,${FL + 10}T780,${FL + 16}Z" fill="#4a0806" stroke="#120202" stroke-width="4"/>`);
  C.line(`M800,${FL}Q900,${FL - 10} 960,${FL - 7}T1100,${FL - 12}`, { w: 2.6, col: '#ffc0b0', op: 0.4 });
  T.bloodWave(C, [380, FL + 6], [800, FL], { h: 120, seed: 4 });
  return C.svg();
};
