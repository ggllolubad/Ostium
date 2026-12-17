'use strict';
// Small Beer. Chain: the alchemist, between blows, lifts the pewter tankard by its handle in his far fist -> the lid is off it and the head
// stands high -> he tips it to his mouth, head back, and
// drinks; the froth stands over the rim and runs down the side at his lips -> the other hand hangs loose at his side:
// the ease of it (heals 3, sheds 3 stress).
// Anchors: the near point of the tankard's rim is placed on the rig's own mouth point; the far fist is solved onto the
// tankard's handle.
// Layers: the alchemist -> the tankard's body (the cut-out below its rim line) -> its open mouth and the froth -> his fist over the handle -> drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_draught', { land: [540, 200] });
  P.inkDefs(C);
  const at = [372, 540], scale = 1.16, base = { head: -16, torso: -3 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), mouth = R0.mouth();
  // the tankard: the near point of its rim at his lips, tipped toward him, its foot up and away
  const id = 'fl_draught', s = 0.158, a = -48, ip = [150, 100], cp = [mouth[0] + 7, mouth[1] + 1], W = A.at(ip, cp, a, s);
  const best = A.reach(C, base, 'f', W([968, 540]), o, { ua: [-60, 90, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, best.pose, o);
  R.put();
  const rim = [[150, 84], [300, 114], [500, 142], [790, 164]];
  A.shard(C, id, [[-20, 92], ...rim, [1100, 162], [1100, 1100], [-20, 1100]], ip, cp, a, s, { body: '#cfd2d4', band: 0.01, filter: 'url(#fig)' });
  A.inImg(C, ip, cp, a, s, C2 => {
    // the open mouth: the dark inside, the far wall catching the light, the beer's head filling it
    C2.raw(`<path d="M150,96C300,56 610,86 790,166C620,214 330,174 150,96Z" fill="#33210f" stroke="${INK}" stroke-width="10"/><path d="M300,86C460,84 640,112 760,160" fill="none" stroke="#e8eaec" stroke-width="9" opacity="0.5"/>`);
    // the froth: heaped above the rim in lumps, slumping over the lip at his mouth and running down the pewter
    C2.cel(smooth([[136, 104], [170, 44], [248, 62], [316, 14], [410, 66], [500, 40], [590, 104], [690, 118], [780, 168], [640, 192], [420, 172], [240, 152]], true, 0.6), '#f4ecd8', { w: 9, shadow: poly([[100, 136], [800, 136], [800, 220], [100, 220]]), sh: 'rgba(120,90,40,0.3)', hatch: 0.1, light: poly([[180, 50], [500, 38], [520, 80], [200, 90]]), rough: false });
    C2.cel(smooth([[122, 92], [176, 122], [160, 250], [182, 400], [150, 470], [112, 440], [92, 300], [64, 164]], true, 0.6), '#efe6d0', { w: 8, shadow: poly([[110, 240], [200, 240], [200, 480], [110, 480]]), sh: 'rgba(120,90,40,0.3)', hatch: 0.1, rough: false });
    for (const [x, y, r] of [[230, 100, 17], [372, 76, 12], [470, 112, 19], [300, 130, 9], [585, 134, 13], [140, 330, 10]]) C2.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf6e8" stroke="#a89878" stroke-width="4.5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="#ffffff"/>`);
    // froth going over the far side of the rim too, and a run of it down the pewter under the handle
    C2.cel(smooth([[690, 150], [760, 136], [806, 168], [800, 250], [816, 360], [786, 420], [758, 380], [764, 260], [742, 200]], true, 0.6), '#efe6d0', { w: 8, shadow: poly([[770, 150], [830, 150], [830, 430], [770, 430]]), sh: 'rgba(120,90,40,0.3)', hatch: 0.1, rough: false });
  });
  R.over(['hand_f']);
  // beer run from the corner of his mouth into his beard
  A.bead(C, [mouth[0] - 6, mouth[1] + 26], 3.2, [0, 1], { body: '#e8dcb8', core: '#ffffff', shade: '#8a7a50' }); A.bead(C, [mouth[0] + 3, mouth[1] + 46], 2.2, [0, 1], { body: '#e8dcb8', core: '#ffffff', shade: '#8a7a50' });
  return C.svg();
};
function DLs(pp, close = true) { return 'M' + pp.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + (close ? 'Z' : ''); }
