'use strict';
// Buboes Burst (al_buboes_burst). Chain: the sick foes stand in a line, swollen with buboes -> the swellings ripen
// together and break together: on every foe each bubo splits and bursts, spraying yellow-green pus out from the cloak
// in heavy beading tongues and flung drops -> the alchemist, near them at the left, turns his face aside and claps his
// sleeve over his nose and mouth (Every foe takes 1, plus 2 per Toxin on it). Stance NOSE (2nd and last; Stink Pot is
// the first): from the thighs up here (Stink Pot is a full figure), turned half away, sleeve over the nose, far arm low.
// Anchors: the floor line y = 600; the foes stand on it; every bubo sits ON a foe's drawn front or back edge (A.frontAt,
// the edge point at the bubo's height, its outward normal), so it bulges the silhouette, and its burst starts at the
// bubo's own crown and sprays along that normal; the alchemist's near fist is solved onto his own nose.
// Layers: the foes, far first -> each foe's buboes (domes over the edge) -> foe eyes -> the bursts (tongues, drops)
// -> pus runs on the cloaks -> the alchemist -> his near forearm again over his face -> foe eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_buboes_burst', { land: [740, 260] });
  P.inkDefs(C);
  const floorY = 600, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const PUS = { body: '#c8b830', core: '#fff6b0', shade: '#5a5008', foam: '#e8e090' };
  const FD = [[1010, 440, 'stand'], [560, 450, 'stand'], [785, 470, 'recoil']];
  const FS = FD.map(([x, h, pose]) => { P.ground(C, x, 180, floorY + 4, 0.45); const F = hy.foe(C, pose, { at: [x, floorY + 10], h }); A.foeEyes(C, F); return F; });
  // a bubo: the cloak swollen tight over a lump at its edge (the foe's own dark cloth, stretched shiny, a lit rim
  // where the light catches the swell); burst open at its crown: a torn ring of raw yellow round a dark core
  const bubo = (F, q, n, rr) => { const c = [q[0] + n[0] * rr * 0.35, q[1] + n[1] * rr * 0.35], t = [-n[1], n[0]], pts = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, w = Math.cos(a), h = Math.sin(a); pts.push([c[0] + t[0] * rr * 1.25 * w + n[0] * rr * 0.75 * h - n[0] * rr * 0.4, c[1] + t[1] * rr * 1.25 * w + n[1] * rr * 0.75 * h - n[1] * rr * 0.4]); }
    { const gi = 'bw' + C.id_(), l0 = [c[0] - n[0] * rr * 0.4, c[1] - n[1] * rr * 0.4], l1 = [c[0] + n[0] * rr * 0.5, c[1] + n[1] * rr * 0.5]; C.def(`<linearGradient id="${gi}" gradientUnits="userSpaceOnUse" x1="${f(l0[0])}" y1="${f(l0[1])}" x2="${f(l1[0])}" y2="${f(l1[1])}"><stop offset="0" stop-color="#1e1a16"/><stop offset="0.6" stop-color="#4a2a3a"/><stop offset="1" stop-color="#7a4a58"/></linearGradient>`);
    C.raw(`<path d="${smooth(pts, false, 0.6)}Z" fill="url(#${gi})" stroke="${INK}" stroke-width="2.6"/>`); }
    const rim = pts.slice(3, 10); C.raw(`<path d="${smooth(rim, false, 0.6)}" stroke="#d8d0a8" stroke-width="3" fill="none" opacity="0.85"/><path d="${smooth(pts.slice(4, 8).map(q => [q[0] - n[0] * 6, q[1] - n[1] * 6]), false, 0.6)}" stroke="#8a8268" stroke-width="5" fill="none" opacity="0.5"/>`);
    const crown = [c[0] + n[0] * rr * 0.32, c[1] + n[1] * rr * 0.32], op = [], ang = Math.atan2(t[1], t[0]) * 180 / Math.PI;
    for (let i = 0; i < 10; i++) { const a = Math.PI * 2 * i / 10, k = 1 + (i % 2 ? 0.25 : -0.1); op.push([crown[0] + t[0] * Math.cos(a) * rr * 0.62 * k + n[0] * Math.sin(a) * rr * 0.28 * k, crown[1] + t[1] * Math.cos(a) * rr * 0.62 * k + n[1] * Math.sin(a) * rr * 0.28 * k]); }
    C.raw(`<path d="${smooth(op, true, 0.4)}" fill="#6a2a3a" stroke="${INK}" stroke-width="2"/><ellipse cx="${f(crown[0])}" cy="${f(crown[1])}" rx="${f(rr * 0.42)}" ry="${f(rr * 0.17)}" fill="#e0d050" transform="rotate(${f(ang)} ${f(crown[0])} ${f(crown[1])})"/><ellipse cx="${f(crown[0])}" cy="${f(crown[1])}" rx="${f(rr * 0.2)}" ry="${f(rr * 0.08)}" fill="#3a2a06" transform="rotate(${f(ang)} ${f(crown[0])} ${f(crown[1])})"/>`);
    return { c, crown }; };
  const B = [];
  FS.forEach((F, i) => { const hs = [[F.head[1] + 140, false, 44], [F.head[1] + 290, false, 36]];
    for (const [y, back, rr] of hs) { const e = A.frontAt(F, y, back); if (!e) continue; B.push(Object.assign(bubo(F, e.p, e.n, rr), { n: e.n, rr, F })); } });
  FS.forEach(F => A.foeEyes(C, F));
  // the bursts: pus sprayed out of each opening in a cone along its normal: three short jets that thin to a thread
  // and end in a bead, a scatter of drops of uneven size (bigger near, smaller far), a fine mist at the edges
  for (const b of B) { const a0 = Math.atan2(b.n[1], b.n[0]) - 0.15, L = b.rr * 3.6;
    for (let k = 0; k < 3; k++) { const aa = a0 + (k - 1) * 0.35 + (r() - 0.5) * 0.15, d = L * (0.5 + r() * 0.35), u = [Math.cos(aa), Math.sin(aa)], p1 = [b.crown[0] + u[0] * d * 0.5, b.crown[1] + u[1] * d * 0.5], p2 = [b.crown[0] + u[0] * d, b.crown[1] + u[1] * d + d * 0.12];
      A.ribbon(C, [b.crown, p1, p2], b.rr * 0.3, 2.5, { body: PUS.body, core: PUS.core, shade: PUS.shade }); A.bead(C, [p2[0] + u[0] * 8, p2[1] + u[1] * 8 + 3], 4 + r() * 3, u, PUS); }
    for (let k = 0; k < 9; k++) { const aa = a0 + (r() - 0.5) * 1.3, d = L * (0.35 + r() * 0.9), q = [b.crown[0] + Math.cos(aa) * d, b.crown[1] + Math.sin(aa) * d + d * d * 0.0015]; A.bead(C, q, Math.max(2, 7 - d / L * 4 + r() * 2), [Math.cos(aa), Math.sin(aa) + 0.2], PUS); }
    let ms = ''; for (let k = 0; k < 10; k++) { const aa = a0 + (r() - 0.5) * 1.7, d = L * (0.6 + r() * 0.7); ms += `<circle cx="${f(b.crown[0] + Math.cos(aa) * d)}" cy="${f(b.crown[1] + Math.sin(aa) * d)}" r="${f(1 + r() * 1.6)}" fill="${PUS.body}" opacity="0.8"/>`; }
    C.raw(ms); }
  // pus running down the cloaks from the lower bursts
  for (const b of B) { const q = [b.crown[0] - b.n[0] * 6, b.crown[1] + b.rr * 0.2], L = 26 + r() * 14; C.raw(`<path d="M${f(q[0] - 6)},${f(q[1])}C${f(q[0] - 5)},${f(q[1] + L * 0.5)} ${f(q[0] - 9)},${f(q[1] + L)} ${f(q[0])},${f(q[1] + L + 8)}C${f(q[0] + 9)},${f(q[1] + L)} ${f(q[0] + 4)},${f(q[1] + L * 0.5)} ${f(q[0] + 5)},${f(q[1])}Z" fill="${PUS.body}" stroke="${INK}" stroke-width="1.6"/><path d="M${f(q[0] - 2)},${f(q[1] + L * 0.4)}l0,${f(L * 0.4)}" stroke="${PUS.core}" stroke-width="1.6" opacity="0.8"/>`); }
  // the alchemist at the left, from the thighs up, turned half away, his sleeve over his nose
  const scale = 1.2, base = { torso: -12, head: 26 }, o = { at: [170, 640], scale, hide: ['flask'], hand: 'hand_n' };
  const R0 = A.hero(C, base, o), hip = R0.J('pelvis'), nose = R0.nose();
  const bf = A.reach(C, base, 'f', [hip[0] - 40, hip[1] + 40], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [nose[0] - 6, nose[1] + 18], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 60, 3], fa: [-170, 40, 3] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  R.over(['forearm_n', 'hand_n']);
  FS.forEach(F => A.foeEyes(C, F));
  require('fs').appendFileSync(dbg, `buboes bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} nose ${nose.map(Math.round)} n ${B.length}\n`);
  return C.svg();
};
