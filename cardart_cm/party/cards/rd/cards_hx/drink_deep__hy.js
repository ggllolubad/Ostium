'use strict';
// Drink Deep (hx-c K, 2026-12-22). A low vaulted still-room lit by the hearth under a copper still. She throws her head back and drinks from a great green rummer -> what she drinks is the poison out of the foe behind it: it leaves its hood and breast as green vapour and runs into the glass -> what is left of the foe is ash-grey, its eyes going out, sinking on to the bench.
// Anchor: the glass. Layers: vault, still -> foe -> vapour -> her -> glass (back, drink, her nose behind it, front) -> near fist round the stem.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), A3 = require('../parts_al3'), Z = require('../parts_hx5'), PR = require('../parts_pvr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('drink_deep', { land: [560, 260] }), lit = '#ffd8a0'; Z.stillVault(C, { still: [524, 500], L: [540, 440] });
  PV.halo(C, [930, 330], 340, 0.95, '#b89c6c'); const M = Y.foe(C, [[960, 720], [958, 620], [944, 520], [914, 432], [882, 384]], 1.02, -1, { L: [520, 260], lit: '#e4f4c4', eyes: 'none', head: 10, seed: 5, rimW: 4, alw: 3.6, col0: '#070708' });
  for (const [e, w] of [[M.eyesAt[0], 8], [M.eyesAt[1], 6.6]]) { PV.halo(C, e, 20, 0.35, '#c8d890'); C.raw(`<ellipse cx="${f(e[0])}" cy="${f(e[1])}" rx="${w}" ry="${w * 0.42}" fill="#a8b080" transform="rotate(-18 ${f(e[0])} ${f(e[1])})"/>`); }
  M.arm([948, 446], [1022, 502], [1050, 410], 'open', true); M.arm([890, 450], [812, 560], [866, 536], 'open', false);
  const o = { at: [220, 716], scale: 1.9, hide: ['pin', 'poppet'] }, mouth = [300, 288], a = -38, k = 0.86, t = a * Math.PI / 180, low = [mouth[0] + 24, mouth[1] - 12], rimc = [low[0] + 50 * k * Math.sin(t), low[1] - 50 * k * Math.cos(t)], at = (x, y) => [rimc[0] + (x * Math.cos(t) - y * Math.sin(t)) * k, rimc[1] + (x * Math.sin(t) + y * Math.cos(t)) * k], gn = at(214, 8);
  const gas = { body: '#86c028', shade: '#28440a', lite: '#ecffa0', glow: 0.5, seed: 5, tear: 32, thin: 0.42 }; 
  // the vapour: out of its breast, up behind the glass, over the upper edge of its mouth and down into it
  A3.gasMass(C, [A.ribD([[884, 540], [838, 506], [780, 440], [720, 350], [640, 280], [540, 236], [440, 190], [370, 130]], [4, 24, 32, 28, 34, 28, 26, 24], 70, 0.3, 4), A.ribD([[886, 500], [830, 440], [760, 360], [690, 290], [600, 236], [500, 180]], [2, 14, 18, 20, 18, 16], 60, 0.3, 6), A.ribD([[742, 420], [690, 420], [650, 396], [622, 404]], [10, 13, 8, 2], 30, 0.3, 8)], gas);
  // her far arm whole: sleeve from behind her breast, a bent elbow, the wrapped forearm up to the stem
  o.hide = ['pin', 'poppet', 'upperarm_f', 'forearm_f']; const R = U.fit(C, 'hexweaver', { torso: -8, head: -46 }, o, { f: gn, n: [392, 510] }), L6 = require('../parts_hx6'); const FA = () => PR.farArm2(C, [352, 474], [540, 424], [gn[0] - 2, gn[1] + 8], 1.7, { over: 0.16 }); FA(); L6.clean(C, () => K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit })); { const id = 'fa' + C.id_(); C.def(`<clipPath id="${id}"><path d="M389,-10H1130V622H389Z"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); FA(); C.raw('</g>'); } L6.clean(C, () => R.top(['forearm_n', 'hand_n']));   // once behind her, once clear of her halo
  { const c = [676, 424]; C.g(`translate(${c[0]},${c[1]}) rotate(66)`, C2 => { X.body(C2, 'M-9,-10H9V10H-9Z', { col: '#c87c4c', dark: '#3c1c0c', lite: '#ffe0b0', w: 3.6, r: 4 }); }); }   // the collar that joins the still's pipe
  const y0 = low[1] - 40; Z.goblet5(C, rimc, a, k, 'back', { y0 }); Z.goblet5(C, rimc, a, k, 'front');
  A3.gasMass(C, [A.ribD([[430, 150], [372, 112], [316, 126], [282, 168], [296, 214], [330, 236]], [14, 24, 25, 22, 18, 6], 50, 0.3, 9)], gas);
  R.top(['hand_f']);
  // it pours over the lower edge of the glass into her open mouth; some runs down her chin
  // it runs over the lower edge of the glass, one short smooth lip of it, into her open mouth
  { const [x, y] = low, P = (a2, b2) => [x + a2, y + b2]; C.raw(`<path d="${smooth([P(-20, -20), P(-10, -15), P(-2, -6), P(3, 2), P(-3, 5), P(-10, 8), P(-17, 14), P(-23, 21), P(-29, 22), P(-29, 15), P(-24, 6), P(-20, -6)], true, 0.9)}" fill="#a0dc34" stroke="#4c8014" stroke-width="1.6"/>`); X.line(C, [P(-15, -13), P(-10, -5), P(-15, 4), P(-23, 14)], 3.4, '#f4ffc0', 0.9); for (const [dx, dy, z] of [[-38, 30, 3], [-30, 42, 2.4]]) C.raw(`<ellipse cx="${f(x + dx)}" cy="${f(y + dy)}" rx="${z}" ry="${z * 1.4}" fill="#a0dc34" stroke="#4c8014" stroke-width="1.2"/>`); }
  return C.svg();
};
