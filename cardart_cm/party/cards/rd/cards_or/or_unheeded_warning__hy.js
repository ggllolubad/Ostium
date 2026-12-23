'use strict';
// Unheeded Warning (or-b3 redraw, 2026-12-22). A path through a beech wood in autumn. On a great tree by the path a warning is nailed: skull, bones, and a board painted with a hooded man falling on his own sword -> a foe has strode straight past it, caught its foot in a root, and gone down on its own sword, just as painted -> the Augur turns up her palms: she did say.
// Anchor: the board. Layers: wood -> tree, board -> root -> foe -> sword, point through its back -> her.
const K = require('../r2kit'), PV = require('../parts_pv'), W3 = require('../parts_bw3'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), T3 = require('../parts_du3'), A3 = require('../parts_al3'), N = require('../parts_or3'), Q = require('../parts_or4'), V = require('../parts_or5'), B = require('../parts_bm'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_unheeded_warning', { land: [480, 230] }), L = [730, 200], lit = '#ffe8b4'; N.autumnWood(C, { L });
  Y.oakTrunk(C, 480, 560, 100, { sd: 1, seed: 4, lit: '#ffe0a8', col: '#5a4634' }); N.warnBoard(C, [480, 300], 244, 196, -3);
  B.foeLeg(C, { rim: '#ffe0a8' }, [724, 520], [716, 560], [704, 580], 14, 0.8); B.foeLeg(C, { rim: '#ffe0a8' }, [664, 510], [640, 548], [612, 566], 26, 0.84);
  V.treeRoot(C, [[512, 470], [540, 536], [580, 578], [626, 590], [668, 584], [708, 600], [752, 622]], [3, 11, 17, 13, 12, 8, 5], { seed: 5 }); V.treeRoot(C, [[600, 584], [628, 604], [650, 622]], [7, 5, 3], { seed: 8 });
  { const r = PV.rng11(6); for (let i = 0; i < 46; i++) { const x = 566 + r() * 190, y = 592 + r() * 22, t = r() * 6.28, l = 7 + r() * 5, u = [Math.cos(t) * l, Math.sin(t) * l * 0.6]; if (x < 700 && y < 600) continue; C.raw(`<path d="M${x - u[0]},${y - u[1]}Q${x - u[1] * 0.7},${y + u[0] * 0.5} ${x + u[0]},${y + u[1]}Q${x + u[1] * 0.7},${y - u[0] * 0.5} ${x - u[0]},${y - u[1]}Z" fill="${['#c87830', '#a85424', '#d8a048', '#8c4420'][i % 4]}" stroke="#2c1408" stroke-width="1.6"/>`); } }
  const g = [1010, 548], a = -141; X.boulder(C, [[1010, 612], [1014, 574], [1050, 548], [1100, 556], [1130, 612]], { col: '#6c6a62', lite: '#ffe8b8', seed: 4 }); W3.longSword(C, g, a, 330, { w: 15, lit: '#fffaf0', grip: 60 });
  C.raw('<g transform="translate(-40,-18)">'); const M = Y.foe(C, [[716, 566], [738, 502], [780, 438], [844, 384], [896, 350]], 1.0, 1, { L: [600, 40], lit, eyes: 'wide', seed: 5, head: 6, rimW: 4, glow: 0.16 });
  M.arm([850, 424], [940, 462], [1034, 424], 'open'); M.arm([800, 380], [770, 280], [846, 214], 'open', true);
  { const e = [872, 438]; V.entry(C, e, -141, 1.5, { tuck: 0, run: 24, seed: 4 }); for (const [x, y, k] of [[-14, 70, 4.4], [-10, 104, 3.6], [-18, 128, 3]]) C.raw(`<path d="M${e[0] + x},${e[1] + y - k * 2.6}Q${e[0] + x + k * 1.3},${e[1] + y} ${e[0] + x},${e[1] + y + k}Q${e[0] + x - k * 1.3},${e[1] + y} ${e[0] + x},${e[1] + y - k * 2.6}Z" fill="#a82014" stroke="#2c0403" stroke-width="1.8"/>`); }
  V.bladeOut(C, [750, 354], a, 100, 11); C.raw('</g>');
  const o = { cls: 'oracle_augur', at: [158, 470], scale: 1.12, torso: -2, head: -2, lit: { dx: -5, dy: 5, rim: lit } }, R = Q.seer(C, o, { n: { to: [292, 470], hand: 'open', palm: true, side: -1, dir: [0, 1] }, f: { to: [352, 300], hand: 'point' } }); R.draw();
  return C.svg();
};
