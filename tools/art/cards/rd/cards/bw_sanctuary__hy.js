'use strict';
// Sanctuary (hybrid, legendary): the last bastion stands in a church doorway, arms and shield spread across it,
// wounded; the company shelter in the candlelit nave behind him; a foe looms outside in the dark. The man is the door.
// The candlelight is behind him, so he stands dark, edged with light.
const hy = require('../hy');
const S = require('../scene2');
const { capsule, smooth } = require('../kit');
module.exports = () => {
  const C = hy.card('bw_sanctuary', { land: [420, 300] });
  const X0 = 250, X1 = 600, TOP = 70;   // the doorway's jambs and the arch's crown
  // the nave behind: warm dark, rows of candles, the company huddled small in the light
  C.fill(`M${X0},612L${X0},${TOP + 175}A${(X1 - X0) / 2},${(X1 - X0) / 2 + 20} 0 0,1 ${X1},${TOP + 175}L${X1},612Z`, '#5a3a1e');
  S.glow(C, [425, 330], 260, '#ffb050', 0.7);
  for (const [x, y, h] of [[300, 300, 40], [330, 290, 30], [520, 296, 36], [556, 306, 44], [420, 250, 26]]) { C.fill(`M${x - 4},${y}L${x + 4},${y}L${x + 4},${y + h}L${x - 4},${y + h}Z`, '#e8dcc0', 1, 'stroke="#2a1a0c" stroke-width="2"'); S.flame(C, [x, y], 22, ['#ffb040', '#fff0b0', '#a04a10']); S.glow(C, [x, y - 10], 40, '#ffd080', 0.6); }
  for (const [x, h, lean] of [[292, 120, 6], [344, 104, -4], [508, 112, 4], [560, 128, -8]]) { const y = 540, hr = h * 0.17; C.fill(smooth([[x - h * 0.3, y], [x - h * 0.26 + lean, y - h * 0.55], [x - h * 0.16 + lean, y - h + hr * 1.6], [x + h * 0.16 + lean, y - h + hr * 1.6], [x + h * 0.26 + lean, y - h * 0.55], [x + h * 0.3, y]], true, 0.5), '#2a1a10', 0.9); C.raw(`<circle cx="${x + lean * 1.4}" cy="${y - h + hr * 0.6}" r="${hr}" fill="#2a1a10" opacity="0.9"/>`); }
  // the arch and its jambs in dressed stone, the light catching their inner faces
  const arch = `M${X0 - 70},612L${X0 - 70},${TOP + 175}A${(X1 - X0) / 2 + 70},${(X1 - X0) / 2 + 90} 0 0,1 ${X1 + 70},${TOP + 175}L${X1 + 70},612L${X1},612L${X1},${TOP + 175}A${(X1 - X0) / 2},${(X1 - X0) / 2 + 20} 0 0,0 ${X0},${TOP + 175}L${X0},612Z`;
  C.cel(arch, '#4a4440', { w: 5, rough: false });
  for (let y = 230; y < 612; y += 56) { C.line(`M${X0 - 70},${y}L${X0},${y}`, { w: 2.5, col: '#1a1612' }); C.line(`M${X1},${y + 28}L${X1 + 70},${y + 28}`, { w: 2.5, col: '#1a1612' }); }
  for (let i = 1; i < 7; i++) { const t = Math.PI * (i / 7), r1 = (X1 - X0) / 2, cx = (X0 + X1) / 2, cy = TOP + 175; C.line(`M${cx - Math.cos(t) * r1},${cy - Math.sin(t) * (r1 + 20)}L${cx - Math.cos(t) * (r1 + 70)},${cy - Math.sin(t) * (r1 + 90)}`, { w: 2.5, col: '#1a1612' }); }
  // the bastion across the doorway: one hand on the near jamb, the door-shield out to the far one
  const RIG = 'bulwark_last_bastion', O = { at: [430, 400], scale: 0.84, hide: ['mace'] };
  let pose = { torso: 0, head: -4, thigh_n: -16, shin_n: 10, thigh_f: 22, shin_f: 4, hand_n: 0 };
  pose = S.ik(C, RIG, pose, O, 'n', [X0 + 10, 300]);
  const R = hy.heroProbe(C, RIG, pose, O);
  R.draw();
  // his wounds: blood run down from under the helm and from a gash on the arm
  for (const [p, l] of [[S.lerp(R.J('forearm_n'), R.J('hand_n'), 0.4), 38], [S.lerp(R.J('upperarm_n'), R.J('forearm_n'), 0.6), 46], [[R.J('head')[0] + 10, R.J('head')[1] + 40], 34]]) C.raw(`<path d="M${p[0]},${p[1]}c-4,${l * 0.3} 4,${l * 0.6} 1,${l}" stroke="#140604" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${p[0]},${p[1]}c-4,${l * 0.3} 4,${l * 0.6} 1,${l}" stroke="#a8160e" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${p[0] + 1}" cy="${p[1] + l + 3}" r="4" fill="#a8160e" stroke="#140604" stroke-width="1.8"/>`);
  // the foe outside in the dark, nearer us, looming
  hy.foe(C, 'stand', { at: [890, 610], h: 560 });
  S.night(C, [[425, 330, 330]], 0.6);
  return C.svg();
};
