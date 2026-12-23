'use strict';
// Sponge. In the bath house of a garrison the Bulwark stands fouled all over with the courses, fire, frost, toxin, lightning, void; he draws a bath sponge as big as a loaf up over the breastplate: it drinks every colour off him, and where it has passed the steel is bare and bright.
// Anchor: the sponge on the breastplate, the colours running into it. Layers: bath house -> Bulwark, courses laid on him, the clean path -> streams -> sponge -> him, both hands on it.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A = require('../parts_al'), EL = require('../parts_el2'), E4 = require('../parts_el4'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), D = require('../parts_ve7'), G = require('../parts_ve10'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_sponge', { land: [440, 330] }), lit = '#ffe8c0'; G.soldiersBath(C, {});
  G.bathTub(C, [92, 556], 120, 120, { canopy: true }); G.bathTub(C, [610, 512], 84, 88, { cloth: true }); G.boiler(C, 940, 1096, 524, 262);
  const Bw = W.him(C, { torso: -2, head: 4 }, { at: [318, 520], scale: 1.24, lit: { dx: 5, rim: lit } }, { n: { to: [214, 560], len: 1.3, bend: 1 }, f: { to: [560, 566], len: 1.3, bend: 1 } }), draw = () => H.crisp(C, () => Bw.draw(), { k: 1.1 });
  const c = [420, 322], path = [[370, 492], [366, 452], [382, 400], [416, 340]];
  draw();
  E4.onFig(C, () => Bw.draw(), () => { const id = 'sp' + C.id_(); C.def(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="#fff"/><path d="${G.S(path, false)}" stroke="#000" stroke-width="92" fill="none" style="filter:blur(1.5px)"/></mask>`); C.raw(`<g mask="url(#${id})">`); C.raw('<rect x="150" y="230" width="480" height="400" fill="#1a120e" opacity="0.42"/>');
    G.torn(C, () => { for (const [x, y, rx, ry, k, o] of [[262, 250, 60, 54, 'fire', 0.75], [330, 330, 54, 44, 'fire', 0.5], [220, 410, 40, 60, 'frost', 0.75], [206, 520, 44, 50, 'frost', 0.6], [300, 420, 44, 60, 'toxin', 0.95], [290, 474, 40, 26, 'toxin', 0.6], [474, 424, 26, 34, 'void', 0.7], [500, 480, 22, 30, 'void', 0.6], [430, 250, 60, 30, 'lightning', 0.8], [330, 150, 60, 60, 'fire', 0.3]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${G.CX[k][1]}" opacity="${Math.min(0.85, o * 0.8)}"/>`); }, { k: 60, freq: 0.018, blur: 6, seed: 5 });
    D.frostPlates(C, [[212, 398, 32], [262, 392, 20], [196, 470, 32], [216, 540, 24], [240, 350, 22]]);
    C.raw('</g>'); }, { op: 0.95, blend: 'normal' });
  // the clean path: bare steel, wet
  { const id = 'cp' + C.id_(); C.def(`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><path d="${G.S(path, false)}" stroke="#fff" stroke-width="88" fill="none"/></mask>`); C.raw(`<g mask="url(#${id})">`); V.bright(C, 1.95, () => Bw.draw(), [0.98, 1, 1.04]); C.raw('</g>'); }
  E4.onFig(C, () => Bw.draw(), () => { G.L(C, path.map(p => [p[0] - 24, Math.min(462, p[1] - 8)]), 8, '#ffffff', 0.8); G.L(C, path.map(p => [p[0] + 22, Math.min(466, p[1] + 4)]), 3.4, '#ffffff', 0.7); for (const s of [-46, 46]) G.L(C, path.map(p => [p[0] + s, Math.min(474, p[1] + s * 0.2)]), 3, '#eafaff', 0.7); }, { op: 0.9, blend: 'screen' });
  H.crisp(C, () => Bw.top('n'), { k: 1.1 });
  E4.onFig(C, () => Bw.top('n'), () => D.frostPlates(C, [[212, 392, 22], [176, 418, 24], [196, 466, 30], [214, 506, 24], [190, 500, 18]], { seed: 6 }), { op: 0.95, blend: 'normal' });
  X.icicles(C, [[184, 516, 22], [197, 521, 34], [211, 522, 26], [223, 516, 16]]);
  C6.blaze(C, 222, 318, 232, 78, { n: 6, seed: 8, lean: -8, w: 0.9 });
  V.oozing(C, [[272, 416], [296, 408], [322, 414], [330, 428], [300, 438], [274, 432]], [[284, 428, 44, 9], [306, 432, 66, 11], [322, 426, 34, 7]], { col: '#5a9a20', seed: 5 });
  EL.arc(C, [362, 250], [446, 228], { w: 7, seed: 5 }); EL.arc(C, [452, 214], [476, 262], { w: 6, seed: 9 });
  // each colour drawn into it, a stream that widens to the sponge
  const run = (q, w, k, s) => { const [dk, md, lt, gl] = G.CX[k]; PV.halo(C, q[2], 60, 0.4, gl); G.torn(C, () => { G.P(C, A.ribD(q, [w * 0.2, w * 0.6, w * 0.9, w * 1.1], 40, 0.3, s), md, 'opacity="0.95"'); G.P(C, A.ribD(q.map(p => [p[0], p[1] - 1]), [w * 0.05, w * 0.3, w * 0.45, w * 0.5], 40, 0.4, s + 2), lt, 'opacity="0.95"'); }, { k: 14, freq: 0.04, blur: 0.6, seed: s }); };
  run([[290, 222], [326, 232], [356, 258], [376, 290]], 19, 'fire', 3); run([[258, 372], [284, 350], [312, 336], [350, 326]], 17, 'frost', 5); run([[306, 424], [320, 398], [340, 380], [366, 360]], 17, 'toxin', 7); run([[520, 520], [506, 480], [486, 452], [470, 430], [452, 400]], 10, 'void', 21); run([[500, 486], [492, 452], [474, 420], [440, 366]], 17, 'void', 9); run([[398, 236], [412, 246], [418, 260], [420, 284]], 12, 'lightning', 11);
  X.bathSponge(C, c, 96, 68, -8, { soak: [[-0.6, -0.55, 'fire', 24], [-0.9, 0.1, 'frost', 22], [-0.7, 0.62, 'toxin', 24], [0.36, 0.8, 'void', 26], [0, -0.92, 'lightning', 22]], dents: [[450, 300, 13], [446, 316, 13], [452, 332, 12], [470, 284, 12], [420, 384, 16]], water: [-0.42, -0.2, 0.02, 0.3] });
  const R = M.monk(C, { torso: 10, head: 8 }, { at: [764, 500], scale: 1.12, mirror: true, lit: { dx: 5, rim: lit } }, { n: { to: [508, 312], open: true, view: 'back', point: 184, bend: 1, len: 1.1, drop: 44, curls: [0.3, 0.3, 0.34, 0.4] }, f: { to: [452, 398], flat: true, point: 178, cup: 0.5, bend: 1, len: 1.12, drop: 36 } });
  H.crisp(C, () => R.draw(), { k: 1.12 });
  for (const [x, y, z] of [[352, 470, 6], [384, 470, 6], [392, 420, 5], [414, 404, 6]]) C.raw(`<path d="M${x},${y - z * 1.8}Q${x + z},${y} ${x},${y + z}Q${x - z},${y} ${x},${y - z * 1.8}Z" fill="#e4f4fa" stroke="#28404c" stroke-width="2"/>`);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
