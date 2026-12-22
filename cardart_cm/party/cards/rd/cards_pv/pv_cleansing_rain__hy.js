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
  const V = hy.heroProbe(C, 'vessel', A.vesselPose(28, 18), { at: [378, 484], scale: 0.74, hide: ['sleeve_n', 'sleeve_f'], mirror: true }), vh = V.J('head'), vt = V.J('torso'), vb = V.bbox('skirt'), sh = [vh[0] + 58, vh[1] + 10];
  A.halo(C, [470, 480], 330, 0.8, '#ff9038'); C.raw(`<ellipse cx="450" cy="600" rx="170" ry="16" fill="#ff9a48" opacity="0.3" filter="url(#soft)"/>`);
  // steam only where the water has reached the flames: soft, behind him, off the fire at his back
  A.steamJet(C, [[540, 500], [556, 430], [534, 350], [560, 262], [540, 170]], 26, 54, { seed: 5, op: 0.5 });
  const fl = (l, sd) => A.flames(C, l.map((q, i) => ({ b: [q[0], q[1]], a: -90 + (q[4] || 0) + (r() - 0.5) * 14, L: q[2], w: q[3], s: 6 + r() * 6, ph: sd + i })), { glow: 0.7 });
  A.blaze(C, [436, 600], 236, 170, 13, { seed: 8, lean: 10 });
  V.draw();
  fl([[368, 606, 74, 40, -12], [388, 612, 112, 50, -4], [470, 612, 84, 40, 6], [496, 606, 140, 54, 10], [512, 602, 84, 34, 18]], 11);
  // what the fire has done where it is out: scorch on the back
  for (const [x, y, a, b] of [[sh[0] + 26, sh[1] + 86, 22, 40], [sh[0] - 14, sh[1] + 130, 16, 26]]) C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${a}" ry="${b}" fill="#140b06" opacity="0.55" filter="url(#soft)"/>`);
  const g = [sh[0] + 74, sh[1] - 204], Qn = A.reach(C, base, 'f', g, Object.assign({ bend: [-150, 0] }, o)), R = A.hero(C, Qn.pose, o), hn = R.fist('f'); A.log('pv_cleansing_rain', `f ${Qn.d.toFixed(1)} hf ${hn.map(Math.round)} vh ${vh.map(Math.round)}`);
  R.put();
  const m = A.waterFlask(C, hn, [-0.42, 0.91], 0.98);
  // down his back: a few thin runs
  A.wetRuns(C, [sh[0], sh[1] + 22], [[-30, 110, 3.4], [-6, 170, 4], [18, 140, 3.4], [40, 180, 3.8]], 6);
  const ld = [sh[0] - 8, sh[1] + 2]; A.pourSheet(C, m, ld, 92, { seed: 9, ropes: 8, tear: 0.6, sag: -16, op: 1.2 });
  // where it breaks: a low ragged crown of drops off his shoulder and the back of his head, a wet light along them
  C.raw(`<path d="M${f(ld[0] - 46)},${f(ld[1] + 4)}Q${f(ld[0] - 8)},${f(ld[1] - 14)} ${f(ld[0] + 40)},${f(ld[1] + 14)}" stroke="#dff2ff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/>`);
  for (let i = 0; i < 24; i++) { const a = -Math.PI * (0.04 + 0.92 * r()), d = 16 + Math.pow(r(), 1.4) * 84, p = [ld[0] + Math.cos(a) * d * 1.05, ld[1] + Math.sin(a) * d * 0.55 + d * 0.1]; if (p[0] < vh[0] + 26) continue; A.bead(C, p, 2.2 + r() * 4, [Math.cos(a), Math.sin(a)], { long: 1.5 }); }
  A.steamJet(C, [[sh[0] + 70, 566], [sh[0] + 92, 500], [sh[0] + 74, 420], [sh[0] + 100, 340]], 20, 40, { seed: 9, op: 0.3 }); A.steamJet(C, [[sh[0] - 86, 580], [sh[0] - 112, 520], [sh[0] - 104, 450], [sh[0] - 140, 380]], 18, 34, { seed: 12, op: 0.26 });
  A.figDraw(C, R, Qn.pose, { hide: ['crossbow'], skip: o.skip, bow: 'loosed', only: ['hand_f'], filter: null });
  return C.svg();
};
