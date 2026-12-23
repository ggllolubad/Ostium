'use strict';
// Unheeded Warning (or-b3 redraw, 2026-12-22). A path through a beech wood in autumn. On a great tree by the path a warning is nailed: skull, bones, and a board painted with a hooded man falling on his own sword -> a foe has strode straight past it, caught its foot in a root, and gone down on its own sword, just as painted -> the Augur turns up her palms: she did say.
// Anchor: the board. Layers: wood -> tree, board -> root -> foe -> sword, point through its back -> her.
const K = require('../r2kit'), PV = require('../parts_pv'), W3 = require('../parts_bw3'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), T3 = require('../parts_du3'), A3 = require('../parts_al3'), N = require('../parts_or3'), Q = require('../parts_or4'), V = require('../parts_or5'), B = require('../parts_bm'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_unheeded_warning', { land: [480, 230] }), L = [730, 200], lit = '#ffe8b4'; N.autumnWood(C, { L });
  Y.oakTrunk(C, 480, 560, 100, { sd: 1, seed: 4, lit: '#ffe0a8', col: '#5a4634' }); N.warnBoard(C, [480, 300], 244, 196, -3);
  B.foeLeg(C, { rim: '#ffe0a8' }, [700, 520], [650, 556], [604, 566], 62, 0.8); B.foeLeg(C, { rim: '#ffe0a8' }, [740, 540], [716, 566], [676, 584], 40, 0.8);
  require('../parts_al').tube(C, [[540, 566], [586, 592], [630, 588], [672, 598], [716, 624]], 17, 12, { col: '#5c442e', dark: '#160e08', lite: '#ffe0a0', w: 5 });
  const g = [1010, 548], a = -141; X.boulder(C, [[1010, 612], [1014, 574], [1050, 548], [1100, 556], [1130, 612]], { col: '#6c6a62', lite: '#ffe8b8', seed: 4 }); W3.longSword(C, g, a, 330, { w: 15, lit: '#fffaf0', grip: 60 });
  C.raw('<g transform="translate(-40,-18)">'); const M = Y.foe(C, [[706, 600], [728, 520], [776, 444], [844, 384], [896, 350]], 1.0, 1, { L: [600, 40], lit, eyes: 'wide', seed: 5, head: 6, rimW: 4, glow: 0.16 });
  M.arm([850, 424], [940, 462], [1034, 424], 'open'); M.arm([800, 380], [770, 280], [846, 214], 'open', true);
  { const e = [872, 438]; C.raw(`<ellipse cx="${e[0]}" cy="${e[1] + 4}" rx="36" ry="30" fill="#5c0c08" opacity="0.75" filter="url(#soft)"/>`); V.entry(C, e, -141, 1.5, { tuck: 0, run: 58, seed: 4 }); PV.bleed(C, [e[0] + 9, e[1] + 10], 40, 4.4, 9); }
  T3.through(C, [750, 354], a, 100, { w: 11 }); C.raw('</g>');
  const o = { cls: 'oracle_augur', at: [158, 470], scale: 1.12, torso: -2, head: -2, lit: { dx: -5, dy: 5, rim: lit } }, R = Q.seer(C, o, { n: { to: [292, 470], hand: 'open', palm: true, side: -1, dir: [0, 1] }, f: { to: [352, 300], hand: 'point' } }); R.draw();
  return C.svg();
};
