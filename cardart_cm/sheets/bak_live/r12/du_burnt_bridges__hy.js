'use strict';
// Burnt Bridges (exhaust set). Chain: the plank bridge he came over has burnt behind him: planks gone, the beams
// charred through and still smouldering, smoke going up -> there is no way back, so he goes forward: he launches
// himself off the last sound planks, his rear toe still on them -> the rapier at full reach -> home in the foe that
// waits on the bank (a hit that grows with the exhausted pile).
// Anchor: the bridge deck (one projection: far edge, near edge). His rear toe is put on a plank of it; the foe is
// placed FROM the rapier's point (its chest on the point, its feet on the bank).
// Layers: far beam and far posts -> smoke -> planks -> near beam, near posts -> the bank -> the foe -> him -> the hit.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly } = K;
const WOOD = '#8a6842', WOOD_D = '#5e4530', WOOD_T = '#a4835a';
module.exports = () => {
  const C = hy.card('du_burnt_bridges', { land: [930, 280] }); P.inkDefs(C); const r = C.r;
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const yFar = 428, yNear = 478, sh = 22, xEnd = 506, bankY = [yFar - 2, yNear + 4];
  // the bridge, drawn as one lit subject (so its charred half still shows against the dark)
  C.raw('<g filter="url(#fig)">');
  // the far beam and far posts (behind the deck): charred where the bridge burnt
  X.timber(C, [xEnd + 8, yFar + 10], [-44, yFar + 20], 8, { col: WOOD_D, char: [0.42, 1.2], cracks: 7 });
  for (const x of [50, 400]) X.timber(C, [x + sh, yFar + 16], [x + sh - 4, 660], 11, { col: WOOD_D, char: x < 200 ? [0, 0.5] : null, cracks: 2 });
  // the planks: the top face of each (lit) and its end grain along the near edge; gone or charred where it burnt
  const plank = (x, w, o = {}) => { const top = [[x, yFar], [x + w, yFar], [x + w - sh, yNear], [x - sh, yNear]], dy = o.sag || 0, T = top.map((q, i) => [q[0] + (i > 1 ? (o.skew || 0) : 0), q[1] + (i > 1 ? dy : 0)]);
    C.cel(poly([T[3], T[2], [T[2][0], T[2][1] + 9], [T[3][0], T[3][1] + 9]]), o.char ? '#241a14' : WOOD_D, { w: 3, tone: 0.1, hatch: 0.2 });
    C.cel(poly(T), o.char ? '#3a2c24' : WOOD_T, { w: 3.2, tone: 0.14, hatch: 0.12, shadow: poly([[T[1][0] - 9, T[1][1]], T[1], T[2], [T[2][0] - 9, T[2][1]]]) });
    if (!o.char) for (let k = 0; k < 2; k++) { const u = 0.25 + k * 0.4 + r() * 0.1; C.line(`M${f(x + w * u)},${f(yFar + 4)}L${f(x + w * u - sh * 0.8)},${f(yNear + dy - 4)}`, { w: 1.2, col: '#2a180c', op: 0.45 }); }
    return T; };
  // (left to right) three charred planks still lying on the burnt beams, the last one dropped at its near end; the
  // gap where the deck is gone; then the sound planks, the first of them burning at its edge
  const burnt = [plank(-30, 50, { char: true }), plank(26, 46, { char: true, sag: 6 }), plank(86, 48, { char: true, sag: 22, skew: -10 })];
  for (const T of burnt) { S.charOn(C, [T[0], T[1]], 8, { inward: [T[0][0], T[0][1] + 30] }); S.charOn(C, [T[1], T[2]], 7, { inward: [T[0][0], T[0][1] + 20] }); }
  let x = 262; const sound = [];
  for (const w of [44, 52, 48, 54, 50, 48, 52]) { if (x + w > xEnd + 20) break; sound.push(plank(x, w, { char: sound.length === 0 })); x += w + 3; }
  // the burnt edge of the deck: char eating into the first sound planks from the gap, a broken ember line along it
  S.charOn(C, [sound[0][0], sound[0][3]].map(q => [q[0] + 2, q[1]]), 20, { inward: [sound[0][0][0] + 60, sound[0][0][1] + 20] });
  S.charOn(C, [sound[1][0], sound[1][3]].map(q => [q[0] - 2, q[1]]), 15, { inward: [sound[1][0][0] + 60, sound[1][0][1] + 20] });
  // the near beam under the deck's near edge: sound under him, charred toward the gap and burnt through there; its
  // other stub sagging from the far post
  X.timber(C, [xEnd + 2, yNear + 19], [204, yNear + 30], 11, { col: WOOD, char: [0.5, 1], broken: true, cracks: 4 });
  X.timber(C, [-44, yNear + 24], [150, yNear + 44], 11, { col: WOOD, char: [0, 1], broken: true, cracks: 6 });
  for (const [px, ch] of [[34, [0, 0.55]], [384, null]]) X.timber(C, [px, yNear + 28], [px - 6, 664], 13, { col: WOOD, char: ch, cracks: 2 });
  C.raw('</g>');
  const ends = [[152, yNear + 42], [204, yNear + 30]];
  for (const q of ends) S.ember(C, q, 6);
  // smoke off the burnt ends, going up and drifting back the way he came
  S.smoke(C, X.even([[ends[0][0] - 6, ends[0][1] - 12], [128, 360], [92, 280], [128, 200], [78, 110], [118, 20]], 60), 50, { op: 0.3 });
  S.smoke(C, X.even([[ends[1][0] + 8, ends[1][1] - 14], [250, 370], [226, 300], [262, 230], [222, 150], [250, 80]], 56), 38, { op: 0.26 });
  // the bank the bridge lands on: a shelf of rock, its top lit, its face falling away under it
  S.slab(C, xEnd - 14, 1220, bankY[0], bankY[1], { col: '#55524c', inset: sh });
  // him: launched off the last planks, his body one line from the rear toe to the point
  const pose = { torso: 26, head: -22, upperarm_n: -94, forearm_n: 8, hand_n: 0, upperarm_f: -30, forearm_f: 76, thigh_n: -74, shin_n: 104, thigh_f: 25, shin_f: 4, cape: -50 };
  const o = { at: [0, 0], scale: 0.68, rot: 16 };
  const R0 = X.fig(C, 'duelist', pose, o), toe0 = R0.most('shin_f', [-0.5, 1]);
  const toeAt = [sound[sound.length - 2][0][0] + 6, (yFar + yNear) / 2 + 2];
  o.at = [toeAt[0] - toe0[0], toeAt[1] - toe0[1]];
  const R = X.fig(C, 'duelist', pose, o), tip = R.tip('rapier');
  // the foe on the bank, placed from the point: its chest on it
  const F = hy.foeAt(C, 'recoil', 'collar', [tip[0] + 6, tip[1] - 32], { h: 420, near: [[-112, -322], [-34, -344]], far: [[116, -330], [150, -244]], feet: (bankY[0] + bankY[1]) / 2 + 6, fit: true });
  P.ground(C, F.outline[0][0] + 60, 120, (bankY[0] + bankY[1]) / 2 + 8, 0.4);
  R.draw();
  // the point is in: blood at the throat, running down the cloak
  P.blood(C, [tip[0] + 2, tip[1] + 3], 8, { runs: 2, run: 46, fleck: 3 });
  console.error('  bridges: tip', tip.map(Math.round), 'foe s', F.s.toFixed(3), 'toe', toeAt.map(Math.round));
  C._R = R; return C.svg();
};
