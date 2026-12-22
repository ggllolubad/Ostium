'use strict';
// Cleansing Rain (repair 2026-12-21). Night, a street of dark houses. The Vessel is alight, bent over, both hands up before him, fire
// down his back -> from behind he upends his holy-water flask over him, arm at full stretch -> the water comes down in one broad sheet
// and breaks over head and shoulders -> and where it has run the fire is out, going up in steam; only the hem still burns.
// 3D: he stands a step behind the Vessel, at the right, facing left; the flask is straight above the Vessel's shoulders.
// Layers: street -> steam behind -> fire at the back -> Vessel -> fire at the hem -> him -> water -> splash, steam -> flask, near fist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cleansing_rain', { land: [470, 260] }), s = 0.86, r = A.rng11(7), o = { at: [724, 392], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige], hide: ['crossbow'] }, base = { torso: 10, head: 8, thigh_f: -20, shin_f: 10, thigh_n: 14 };
  A.village(C, { seed: 5, gap: [380, 610] });
  const V = hy.heroProbe(C, 'vessel', A.vesselPose(28, 18), { at: [396, 444], scale: 0.74, hide: ['sleeve_n', 'sleeve_f'], mirror: true }), vh = V.J('head'), vt = V.J('torso'), vb = V.bbox('skirt'), sh = [vh[0] + 58, vh[1] + 10];
  A.halo(C, [470, 480], 330, 0.8, '#ff9038'); C.raw(`<ellipse cx="450" cy="600" rx="170" ry="16" fill="#ff9a48" opacity="0.3" filter="url(#soft)"/>`);
  A.steamCloud(C, [[sh[0] + 10, sh[1] + 40], [sh[0] - 40, 150], [sh[0] - 90, 60], [sh[0] - 60, -40]], 50, 150, { seed: 5, op: 0.5 });
  const fl = (l, sd) => A.flames(C, l.map((q, i) => ({ b: [q[0], q[1]], a: -90 + (q[4] || 0) + (r() - 0.5) * 14, L: q[2], w: q[3], s: 6 + r() * 6, ph: sd + i })), { glow: 0.7 });
  A.blaze(C, [436, 600], 236, 170, 13, { seed: 8, lean: 10 });
  V.draw();
  fl([[368, 606, 74, 40, -12], [388, 612, 112, 50, -4], [470, 612, 84, 40, 6], [496, 606, 140, 54, 10], [512, 602, 84, 34, 18]], 11);
  // what the fire has done where it is out: scorch on the back
  for (const [x, y, a, b] of [[sh[0] + 26, sh[1] + 86, 22, 40], [sh[0] - 14, sh[1] + 130, 16, 26]]) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${a}" ry="${b}" fill="#140b06" opacity="0.55" filter="url(#soft)"/>`);
  const g = [sh[0] + 58, sh[1] - 128], Qn = A.reach(C, base, 'f', g, Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o), hn = R.fist('f'); A.log('pv_cleansing_rain', `f ${Qn.d.toFixed(1)} hf ${hn.map(Math.round)} vh ${vh.map(Math.round)}`);
  R.put();
  const m = A.waterFlask(C, hn, [-0.5, 0.86], 0.98);
  A.wetRuns(C, [sh[0], sh[1] + 34], [[-46, 90, 5], [-24, 150, 6], [2, 200, 7], [24, 170, 6], [44, 210, 6.5], [62, 120, 5]], 6);
  A.waterSheet(C, [m, [m[0] - 12, m[1] + 26], [sh[0] + 6, sh[1] - 26], [sh[0] - 2, sh[1] + 40], [sh[0] - 4, sh[1] + 110]], 92, { tear: 0.6, ropes: 8, fan: 1.05, seed: 6, op: 0.8, spray: 30, blobs: 0, ropeLen: [0.2, 0.3], jag: 0.1 });
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.05 + 0.9 * r()), d = 40 + r() * 105; A.bead(C, [sh[0] + Math.cos(a) * d, sh[1] + Math.sin(a) * d * 0.7 + d * 0.12], 2.6 + r() * 5, [Math.cos(a), Math.sin(a)], { long: 1.3 }); }
  A.steamCloud(C, [[sh[0] + 90, sh[1] + 210], [sh[0] + 110, sh[1] + 110], [sh[0] + 90, sh[1] - 10]], 30, 60, { seed: 9, op: 0.55, n: 26 }); A.steamCloud(C, [[sh[0] - 70, sh[1] + 190], [sh[0] - 120, sh[1] + 60], [sh[0] - 150, sh[1] - 90]], 26, 84, { seed: 12, op: 0.5, n: 28 });
  A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null });
  return C.svg();
};
