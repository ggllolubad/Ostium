'use strict';
// Recant (repair 2026-12-21). A storm coming over a moor. He thrusts a sealed writ up over the Bulwark's head at the foe beyond ->
// the shell of light round the foe comes apart on that side and is drawn off it in one bright stream -> and the stream breaks on the
// Bulwark's raised door and lies there, a skin of the same light over its boards.
// 3D: in a row, left to right: him, the Bulwark a step ahead, open ground, the foe. The stream runs level across the open ground.
// Layers: sky, turf -> foe, open shell -> him, writ, fist -> Bulwark -> stream -> light on the door, plates.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), Z = require('../parts_pv3'), T = require('../parts_tu'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_recant', { land: [700, 260] }), s = 0.74, lit = '#dcd8ec', o = { at: [172, 384], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 3, head: -8, thigh_f: -16, thigh_n: 10 };
  A.nightSky(C, { moon: null, hor: 440, top: '#231c34', low: '#8c7c94', glow: '#d8c8e0', stars: 0, clouds: 16, seed: 23, roofs: [[[-10, 450], [-10, 400], [170, 372], [380, 410], [560, 384], [800, 404], [960, 366], [1130, 396], [1130, 450]]], tone: ['#3a3048'] });
  A.turf(C, { gy: 440, L: [720, 470], lit: '#b8a8b8', mid: '#4a3e50', dark: '#120e16', seed: 12 });
  const F = { spine: [[966, 584], [964, 500], [964, 412], [974, 340], [986, 298]], k: 0.68, face: -1, head: 4, L: [640, 200], lit, eyes: 'wide', seed: 13, glow: 0.24, near: { el: [930, 432], wr: [876, 392], hand: 'open' }, far: { el: [1050, 380], wr: [1078, 300], hand: 'open', sh: [990, 352] } };
  A.halo(C, [980, 380], 330, 0.35, '#8cc0ff'); A.cloak(C, F); { const n = C.body.length; A.wardEgg(C, [976, 376], 140, 240, { open: [138, 232], seed: 11, cracks: 0 }); const q = C.body.splice(n).filter(e => !(/stroke-width="2.6"/.test(e) && /opacity="0.85"/.test(e))); C.body.push(...q); T.branchCracks(C, [[894, 180, -8, 92], [890, 190, 38, 70], [872, 540, -30, 84], [880, 548, 22, 74], [1098, 280, 120, 60]], { seed: 6 }); }
  for (const x of [150, 634]) C.raw(`<ellipse cx="${x}" cy="592" rx="120" ry="12" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  const R0 = A.hero(C, base, o), hj = R0.J('head'), Qf = A.reach(C, base, 'f', [hj[0] + 176 * s, hj[1] - 104 * s], Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qf.pose, o), hf = R.fist('f');
  const Bw = hy.heroProbe(C, 'bulwark', { torso: 2 }, { at: [584, 412], scale: 0.64 }), hb = Bw.bbox('head'); A.log('pv_recant', `f ${Qf.d.toFixed(1)} hf ${hf.map(Math.round)} ` + Object.keys(Bw).join(',')); for (const b of ['door', 'shield', 'hand_f', 'hand_n', 'head']) { try { A.log('pv_recant', b + ' ' + Bw.bbox(b).map(Math.round)); } catch (e) { } }
  R.put(); Z.turnedSheet(C, [hf[0] - 14, hf[1] - 10], [hf[0] + 2, hf[1] + 292], [hf[0] + 128, hf[1] + 16], [hf[0] + 130, hf[1] + 256], { seed: 7, rows: 10 }); A.figDraw(C, R, Qf.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null });
  Bw.draw();
  // 2026-12-22: the ward comes off the foe's shell in one torn sheet and lands on the Bulwark's raised door
  Z.wardPeel(C, [[894, 196], [862, 176], [822, 194], [786, 250], [752, 312]], [[868, 254], [842, 246], [812, 276], [782, 332], [754, 394]], { seed: 6, rents: 3, strands: 6 });
  // on the door: the light lies over its boards, brightest along the edges it has reached, still spreading
  C.raw('<g transform="translate(74,0)">');
  { const d = K.smooth([[584, 284], [628, 270], [668, 264], [676, 340], [682, 470], [682, 606], [596, 610], [588, 480]], true, 0.15); C.raw(`<path d="${d}" fill="#7cbcff" opacity="0.3" filter="url(#soft2)"/><path d="${d}" fill="#a8d4ff" opacity="0.14"/><path d="${d}" stroke="#7cbcff" stroke-width="14" fill="none" opacity="0.6" filter="url(#soft)"/><path d="${d}" stroke="#eaf6ff" stroke-width="4" fill="none"/>`); A.halo(C, [680, 410], 100, 0.65, '#bfe0ff'); C.raw(`<path d="M676,350Q640,372 612,350M680,404Q636,410 600,398M681,452Q640,468 604,452" stroke="#f4fbff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>`); }
  C.raw('</g>');
  A.wardPlates(C, [[838, 420, 15], [812, 470, 13], [784, 170, 12], [842, 92, 14]], { seed: 4 });
  return C.svg();
};
