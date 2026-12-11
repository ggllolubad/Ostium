'use strict';
// The Weeping Figurehead (Icebound Fleet): "A ship's figurehead, a woman carved in oak. She is crying real tears, and
// they freeze." The bow of a ship locked in the ice, seen from the side and a little ahead: its planked hull sweeping
// up to the stem, the bowsprit running out overhead. Under it she leans out from the stem, carved in brown oak, hair
// streaming back into the hull's carving, hands crossed on her breast, her carved lids closed. Real tears run glassy
// down her cheek and hang in an icicle off her chin; the ones that fell lie on the ice below as pearls.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('figurehead', { room: 'fleet_ice', crop: { cx: 0.2, zoom: 1.6, cy: 0.42, dim: 0.7 }, light: '#e0e8ee' });
  const L = '#e0e8ee', cel = (pts, col, k, t = 0.6, o = {}) => C.cel(smooth(pts, true, t), col, Object.assign({ w: 6, shadow: F.crescent(pts, k, undefined, t), hatch: 0.25, rim: [-4, -4], rimW: 6, rimCol: L }, o));
  // the bowsprit overhead, running out to the upper left
  C.raw(`<path d="M760,190L-20,40" stroke="${INK}" stroke-width="46" stroke-linecap="round"/><path d="M760,190L-20,40" stroke="#4a3624" stroke-width="34" stroke-linecap="round"/><path d="M760,178L-20,28" stroke="#8a7a68" stroke-width="5" opacity="0.6"/>`);
  for (const x of [200, 420]) C.raw(`<path d="M${x},${f(40 + (x + 20) * 0.19)}L${x + 60},${f(260)}" stroke="${INK}" stroke-width="7"/>`);
  // the hull: the stem a long curve, planks following it, the rail along the top, frozen into the ice at the foot
  // the bow: the stem a long curve, the planks running back from it and opening out along the hull, like a fan
  const stem = t => { const a = [720, 70], c = [470, 420], b = [600, 980]; return [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]; };
  const sp = []; for (let i = 0; i <= 12; i++) sp.push(stem(i / 12));
  const hull = [[1210, 50], [1210, 1000]].concat(sp.slice().reverse());
  cel(hull, '#3a2a1c', 90, 0.3, { hatch: 0.2 });
  for (let i = 1; i < 12; i++) { const p = stem(i / 12); C.raw(`<path d="M${f(p[0])},${f(p[1])}Q${f(p[0] + 260)},${f(p[1] + 10 - i * 4)} 1210,${f(60 + i * 82)}" stroke="#140c06" stroke-width="4" fill="none"/>`); }
  // the stem post itself, a heavy timber down the leading edge
  C.raw(`<path d="M720,70Q470,420 600,980" stroke="${INK}" stroke-width="44" fill="none"/><path d="M720,70Q470,420 600,980" stroke="#5a4028" stroke-width="32" fill="none"/>`);
  C.raw(`<path d="M690,112L1210,72" stroke="${INK}" stroke-width="30"/><path d="M690,112L1210,72" stroke="#5a4430" stroke-width="20"/>`);
  // frost on the planking, heaviest low down
  C.haze(900, 880, 700, 200, '#e8f0f4', 0.45);
  // the ice the ship is locked in
  C.raw(`<path d="M-10,930Q600,900 1210,940L1210,1090L-10,1090Z" fill="#b8c8d0" stroke="${INK}" stroke-width="5"/>`);
  for (let i = 0; i < 7; i++) C.raw(`<path d="M${f(C.r() * 1200)},${f(960 + C.r() * 110)}l${f(60 + C.r() * 120)},${f((C.r() - 0.5) * 30)}" stroke="#7a8c96" stroke-width="2.5"/>`);
  C.raw('<g transform="translate(-300,-230) scale(1.48)">');
  // her: leaning out from the stem under the bowsprit, oak, the hair flowing back into a scroll on the stem
  const oak = '#8a6440';
  // the hair: carved locks streaming back from the brow and down over the stem
  for (const [dx, dy, col] of [[60, 20, '#5a3e24'], [30, 0, '#6a4a2c'], [0, -10, '#7a5634']]) {
    const lock = [[480, 250 + dy], [540, 236 + dy], [610 + dx, 290 + dy], [650 + dx, 400 + dy], [620 + dx, 520 + dy], [640 + dx, 580 + dy], [590 + dx, 560 + dy], [580 + dx, 470 + dy], [560 + dx * 0.5, 380 + dy], [500, 320 + dy]];
    cel(lock, col, 18, 0.7);
    C.line(`M${500},${270 + dy}Q${600 + dx},${330 + dy} ${610 + dx},${500 + dy}`, { w: 2.6, op: 0.55 }); }
  const body = [[470, 410], [520, 420], [560, 500], [572, 580], [620, 640], [680, 650], [690, 700], [600, 700], [520, 650], [470, 590], [440, 520], [430, 460]];
  cel(body, oak, 34, 0.65);
  for (let i = 0; i < 3; i++) C.line(`M${470 + i * 14},${560 + i * 18}Q${520 + i * 10},${650 + i * 6} ${620 + i * 10},${672 + i * 6}`, { w: 2.6, op: 0.55 });
  C.raw('<path d="M690,676a22,22 0 1,1 -30,-20a12,12 0 1,1 14,12" fill="none" stroke="#1a120a" stroke-width="6"/>');
  // the head in profile, facing out over the ice: brow, nose, lips, chin; the lid carved closed
  const head = [[482, 258], [516, 250], [544, 290], [542, 350], [520, 400], [480, 420], [454, 408], [446, 392], [436, 386], [440, 372], [430, 366], [436, 356], [420, 340], [438, 326], [436, 300], [450, 272]];
  cel(head, oak, 22, 0.55);
  C.line('M456,316q12,6 24,-2', { w: 3 }); C.line('M462,318l-2,6M470,320l-1,7', { w: 2 });
  C.line('M446,384q8,4 14,0', { w: 2.5 });
  // the neck down into the breast, the hands crossed on it
  cel([[478, 396], [506, 392], [524, 432], [500, 448], [474, 432]], oak, 8, 0.9, { rim: false });
  for (const [a, b] of [[[540, 470], [460, 510]], [[530, 500], [470, 470]]]) { const pts = F.limb(a, b, 22, 18); cel(pts, oak, 10, 0.7); }
  F.hand(C, [462, 510], [-1, 0.4], 48, { mode: 'limp', skin: oak, face: -1 });
  F.hand(C, [472, 470], [-1, -0.4], 48, { mode: 'limp', skin: oak, face: -1 });
  // the tears: glassy runnels from under the lid down the cheek, an icicle hanging off the chin
  C.raw(`<path d="M462,324Q458,350 452,378" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M462,324Q458,350 452,378" stroke="#d8eef8" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  C.raw(`<path d="M446,404L452,404L449,480Z" fill="#d8eef8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M440,406L444,406L442,440Z" fill="#d8eef8" stroke="${INK}" stroke-width="3"/>`);
  C.glow(450, 420, 60, '#ffffff', 0.6);
  C.raw('</g>');
  // the tears that fell: frozen pearls in a scatter on the ice under her
  for (let i = 0; i < 16; i++) { const x = 340 + C.r() * 260, y = 960 + C.r() * 70, r = 7 + C.r() * 6;
    C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#e8f0f2" stroke="${INK}" stroke-width="3"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.3)}" fill="#ffffff"/>`); }
  C.glow(460, 1000, 160, '#e8f4ff', 0.35);
  C.safe('face', 450, 340);
  return C.svg();
};
