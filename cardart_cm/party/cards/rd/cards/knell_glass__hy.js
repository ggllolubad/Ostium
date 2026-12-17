'use strict';
// Knell Glass (hybrid): a foe swings at the company, but the hexweaver's dark hand mirror turns the blow into the foe
// beside it; in the glass, a funeral bell swings over both foes' heads. The turned blow lands on the neighbour; the
// bell is only in the reflection, not in the room.
const hy = require('../hy');
const S = require('../scene2');
const { f, smooth } = require('../kit');
module.exports = () => {
  const C = hy.card('knell_glass', { land: [700, 240] });
  const RIG = 'hexweaver_mirrorhex', O = { at: [220, 430], scale: 0.86, hide: ['mirror', 'handbell', 'staff'] };
  const M = [430, 210];
  let pose = { torso: 4, head: 4, thigh_n: -24, shin_n: 20, thigh_f: 22, shin_f: 4 };
  pose = S.ik(C, RIG, pose, O, 'n', [M[0] - 6, M[1] + 110]);
  const R = hy.heroProbe(C, RIG, pose, O);
  // the swinger: its arm thrown back round behind it, the cleaver landing on the neighbour's hood
  const B = hy.foe(C, 'recoil', { at: [900, 610], h: 440 });
  const A = hy.foe(C, 'stand', { at: [700, 610], h: 470, weapon: 'cleaver', F: [[50, -520], [150, -560]] });
  R.draw();
  hy.hit(C, [B.head[0] - 20, B.head[1] - 30], 100, [1, 0.2], { on: B });
  // the arc of the turned blow, from toward the company round to the neighbour
  C.smear([A.head[0] - 160, A.head[1] + 20], [A.blade[0], A.blade[1]], -80, 30);
  // the dark glass with the bell in it, swinging over two small hooded heads
  S.handMirror(C, M, 76, -6, { frame: '#2a1e18', glass: '#08070c' });   // black glass (touch-up 2026-12-09)
  C.raw(`<clipPath id="kg"><circle cx="${M[0]}" cy="${M[1]}" r="74"/></clipPath><g clip-path="url(#kg)">`);
  for (const dx of [-26, 26]) C.raw(`<path d="M${M[0] + dx - 18},${M[1] + 80}L${M[0] + dx - 14},${M[1] + 40}Q${M[0] + dx},${M[1] + 22} ${M[0] + dx + 14},${M[1] + 40}L${M[0] + dx + 18},${M[1] + 80}Z" fill="#2c2638"/><circle cx="${M[0] + dx - 5}" cy="${M[1] + 42}" r="2.4" fill="${C.pal[3]}"/><circle cx="${M[0] + dx + 4}" cy="${M[1] + 42}" r="2.4" fill="${C.pal[3]}"/>`);
  C.raw(`<g transform="rotate(16 ${M[0]} ${M[1] - 60})"><path d="M${M[0]},${M[1] - 70}L${M[0]},${M[1] - 40}" stroke="#a89870" stroke-width="3"/><path d="M${M[0] - 26},${M[1] + 8}Q${M[0] - 24},${M[1] - 40} ${M[0]},${M[1] - 44}Q${M[0] + 24},${M[1] - 40} ${M[0] + 26},${M[1] + 8}Z" fill="#6a6052" stroke="#16120e" stroke-width="3" opacity="0.8"/><circle cx="${M[0]}" cy="${M[1] + 12}" r="6" fill="#16120e"/></g>`);
  C.raw(`<path d="M${M[0] - 60},${M[1] - 30}a70,70 0 0,1 30,-30" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.5"/></g>`);
  return C.svg();
};
