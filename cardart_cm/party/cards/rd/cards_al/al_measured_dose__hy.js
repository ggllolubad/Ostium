'use strict';
// Measured Dose (B+ pass 2026-12-22). An apothecary's counter by lamplight, close. The bulwark holds a big glass measure steady on the counter by its handle; he bends to it and tips a round flask -> a thin bright
// run falls into the measure -> the dose stands exactly at the gold line. Layers: drawers -> bulwark -> him -> counter -> measure, its handle, gauntlet -> run -> flask -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), BW = require('../parts_bw'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_measured_dose', { land: [560, 330] }), lit = '#ffd890'; A3.drawerWall(C, { L: [560, 130] });
  const J = [566, 556], X = new (require('../kit').Card)('x', { back: false }), j = A3.measureJug(X, J, 262, 88, { sd: 1 });
  const ob = { cls: 'bulwark', at: [900, 640], scale: 1.42, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f', 'bedroll'] }, B = A.fig(C, { torso: 4, head: 16 }, ob, { n: j.grip }); PV.log('al_meas', `B dn ${B.dn} head ${B.bbox('head').map(Math.round)}`); K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit });
  const FL = [392, 214], a = 106, o = { at: [180, 640], scale: 1.42, hide: ['flask'] }, R = A.fig(C, { torso: 8, head: 18 }, o, { f: [398, 250], n: [330, 480] }); PV.log('al_meas', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} lip ${j.lip}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  BW.plankBench(C, 506, 592, { L: [560, 200], lit: '#ffd890' });
  A3.measureJug(C, J, 262, 88, { back: true }); A3.measureJug(C, J, 262, 88, { liq: '#2f9ab4', level: 0.64, mark: 0.64 }); B.top(['hand_n']);
  const rr = a / 57.2958, T = y => [FL[0] + Math.sin(rr) * y * 1.5, FL[1] - Math.cos(rr) * y * 1.5], m = T(92); A2.pourRun(C, [m[0] - 2, m[1] + 12], [m[0] + 22, j.surf[1] + 2], 9, { body: '#48b4cc', lite: '#eafcff', deep: '#0e3a48', seed: 5, sag: 8, brk: 0.97 });
  A2.bigFlask(C, FL, a, 1.5, '#2f9ab4', { shape: 0, level: 0.86, cork: null }); R.top(['hand_f']);
  C.raw(`<ellipse cx="${f(m[0] + 22)}" cy="${f(j.surf[1] + 2)}" rx="20" ry="5" fill="none" stroke="#eafcff" stroke-width="3"/>`); PV.halo(C, [j.surf[0], j.surf[1] + 50], 86, 0.35, '#8ce8ff');
  return C.svg();
};
