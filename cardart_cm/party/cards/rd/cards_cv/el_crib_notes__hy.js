'use strict';
// Crib Notes (Elementalist, Blotted Page). Chain: close on him: he raises his near forearm before his eyes, the sleeve
// rolled back on it -> on the turned-back lining of the sleeve, lines of tiny notes are written in ink -> he reads
// them, his eye on the lines -> as the sleeve turned, the wet ink has smeared: a dark drag of ink blots out a run
// of the lines (the spoiled page to come).
// Anchor: his near forearm (set, raised on a slant beside his face); the lining band is laid between the forearm's measured
// edges, and the rows of notes across it.
// Layers: him -> the lining band on the forearm -> the notes -> the smear -> his near hand again.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), CV = require('../parts_cv'), Kit = require('../kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('el_crib_notes', { land: [760, 160] }); P.inkDefs(C);
  const sc = 2.3, at = [250, 820], o = { hide: ['sign', 'book'], hand: 'hand_n' }, ink = 'void';
  let pose = { torso: -4, head: 6, upperarm_f: 30, forearm_f: 20 };
  pose = Object.assign(pose, { upperarm_n: -62, forearm_n: 62, hand_n: -10 });   // the forearm raised on a slant beside his face
  const R = EL.hero(C, pose, at, sc, o);
  R.put();
  // the forearm's axis and its real half-widths (from its drawn polygon) at stations along it
  const Ej = R.J('forearm_n'), Wn = R.J('hand_n'), L = Math.hypot(Wn[0] - Ej[0], Wn[1] - Ej[1]), u = [(Wn[0] - Ej[0]) / L, (Wn[1] - Ej[1]) / L], n = [-u[1], u[0]];
  const pts = R.pts('forearm_n');
  const half = t => { let a = 0, b = 0; for (const q of pts) { const du = (q[0] - Ej[0]) * u[0] + (q[1] - Ej[1]) * u[1], dn = (q[0] - Ej[0]) * n[0] + (q[1] - Ej[1]) * n[1]; if (Math.abs(du - t * L) < L * 0.1) { a = Math.min(a, dn); b = Math.max(b, dn); } } return [a, b]; };
  // the turned-back sleeve: a broad cuff of cloth rolled up round the forearm, its inside lining toward us; at2(t, k)
  // = a point on it (t along the forearm, k across it -1..1), the cuff wider than the arm and widening toward the elbow
  const t0 = 0.1, t1 = 0.68, Wd = t => 42 + 10 * Math.sin(Math.PI * (t - t0) / (t1 - t0)) + 6 * (t1 - t) / (t1 - t0);
  const at2 = (t, k) => { const bow = (1 - k * k) * 7; return [Ej[0] + u[0] * (t * L + bow) + n[0] * k * Wd(t), Ej[1] + u[1] * (t * L + bow) + n[1] * k * Wd(t)]; };
  const side = (k) => { const o2 = []; for (let i = 0; i <= 10; i++) o2.push(at2(t0 + (t1 - t0) * i / 10, k)); return o2; };
  const across = (t) => { const o2 = []; for (let i = 0; i <= 10; i++) o2.push(at2(t, -1 + 2 * i / 10)); return o2; };
  const band = side(-1).concat(across(t1), side(1).reverse(), across(t0).reverse());
  C.raw(`<path d="${CV.D(band, true)}" fill="#e6d8b8" stroke="#2a1e10" stroke-width="3" stroke-linejoin="round"/><path d="${CV.D(side(0.5).concat(side(1).reverse()), true)}" fill="#a8946c" opacity="0.45"/>`);
  // the rolled edge of the cuff (the sleeve's outside, turned over) along its wrist end, and its seam at the elbow end
  const ed = across(t1).map(q => [q[0] - u[0] * 2, q[1] - u[1] * 2]);
  C.raw(`<path d="${CV.D(ed)}" fill="none" stroke="#2a1e10" stroke-width="17" stroke-linecap="round"/><path d="${CV.D(ed)}" fill="none" stroke="#6e5e4a" stroke-width="12" stroke-linecap="round"/><path d="${CV.D(ed.map(q => [q[0] - u[0] * 3, q[1] - u[1] * 3]))}" fill="none" stroke="#a89478" stroke-width="3" stroke-linecap="round"/>`);
  // the notes: rows of tiny script across the lining, each a wavering line of small loops
  const rr = Kit.rng(11), rows = 8;
  for (let i = 0; i < rows; i++) { const t = t0 + 0.05 + (t1 - t0 - 0.13) * i / (rows - 1), k0 = -0.8 + rr() * 0.1, k1 = 0.8 - rr() * 0.4, q = [];
    for (let j = 0; j <= 26; j++) { const k = k0 + (k1 - k0) * j / 26, p = at2(t, k), w = Math.sin(j * 2.1 + i) * 2.6 + (rr() - 0.5) * 1.8; q.push([p[0] + u[0] * w, p[1] + u[1] * w]); }
    C.raw(`<path d="${K.smooth(q, false, 0.6)}" fill="none" stroke="#3a1e4e" stroke-width="2" stroke-linecap="round" opacity="0.9"/>`); }
  // the smear: wet ink dragged across three of the rows as the sleeve turned
  const sm = [at2(0.22, -0.7), at2(0.32, -0.3), at2(0.4, 0.15), at2(0.5, 0.62)];
  EL.inkStroke(C, sm, 18, ink, { drips: 1, tail: true });
  K.lit(C, () => require('../rig').rigFig(C, 'elementalist', pose, { at, scale: sc, rot: C.tilt, hide: o.hide, only: ['hand_n'], filter: 'url(#fig)' }));
  CV.dbg(C, [Ej, Wn, R.palm(), R.eye()]);
  return C.svg();
};
