'use strict';
// Potash (exhaust set). Chain: the alchemist carries a pot of wood ash, the grey leavings of everything burnt (pot
// ash) -> with the ash shovel in his other hand he has flung a scoop of it: it leaves the shovel's lip as a grey
// cloud, lumps and a live cinder or two in it, and arcs over -> onto the foe's front: where the ash lies on the cloak
// it bites like lye, the cloth turning green and running, a green fume coming off it (Toxin that grows with the pile).
// Anchor: the rig's two fists. The pot hangs from the near fist by its own bail (a point of the cut-out); its ash is
// heaped on its traced mouth (trace/ex__al_prima_materia.json); the shovel's handle is in the far fist, along the
// forearm; the cloud starts on the shovel's lip (a point of the cut-out) and ends on a point of the foe's own front;
// the green is clipped to the foe.
// Layers: foe -> the green on it -> the shovel -> him -> the pot, its ash, his fist over the bail -> the ash cloud ->
// ash lying on the foe -> fume.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, smooth } = K;
const TR = require('/home/claude/cardart_cm/trace/ex__al_prima_materia.json');
module.exports = () => {
  const C = hy.card('al_potash', { land: [880, 300] }); P.inkDefs(C); const r = C.r, yF = 596;
  // the foe, and where the ash will land on its front
  const F = hy.foe(C, 'recoil', { at: [900, 610], h: 456 }), hit = [(F.chest[0] + F.front[0]) / 2 + 6, F.chest[1] + 26];
  P.ground(C, F.outline[0][0] + 70, 130, 604, 0.4);
  // the lye's work, clipped to the foe: the cloak gone green round where the ash lies, darker where it has bitten
  // deepest, runs of it going down the cloth
  const fid = 'fo' + C.id_(); C.def(`<clipPath id="${fid}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
  const blob = (c, R, n = 16, j = 0.34, sq = 1.15) => smooth(CK.blob(r, c, R, n, j, sq), true, 1);
  let g = `<path d="${blob([hit[0] + 14, hit[1] + 12], 86)}" fill="#44591f" opacity="0.92"/><path d="${blob([hit[0] + 4, hit[1] + 2], 62)}" fill="#6a8a2c"/><path d="${blob([hit[0] - 8, hit[1] - 10], 34, 10, 0.5, 1)}" fill="#9cba44" opacity="0.85"/>`;
  // runs of it going down the cloth: each wanders, thins as it goes and ends in a bead (never even bars)
  const run = (pts, w0, w1) => { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp), A = [], B = []; Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.8 + 0.4 * Math.sin(t * 9 + w0)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); }); const e = Pp[Pp.length - 1], rr = w1 * 1.15;
    return `<path d="${CK.pathD([...A, ...B.reverse()], true)}" fill="#5a7826" stroke="#26300f" stroke-width="1.3"/><path d="M${Pp.map(q => `${f(q[0] - 1)},${f(q[1])}`).join('L')}" fill="none" stroke="#a8c452" stroke-width="${f(w1 * 0.45)}" opacity="0.7"/><circle cx="${f(e[0])}" cy="${f(e[1] + rr * 0.5)}" r="${f(rr)}" fill="#5a7826" stroke="#26300f" stroke-width="1.3"/><circle cx="${f(e[0] - rr * 0.35)}" cy="${f(e[1] + rr * 0.2)}" r="${f(rr * 0.32)}" fill="#dceaa0" opacity="0.85"/>`; };
  const hx = hit[0], hy0 = hit[1] + 52;
  g += run([[hx - 34, hy0], [hx - 40, hy0 + 26], [hx - 36, hy0 + 58]], 9, 4);
  g += run([[hx + 2, hy0 + 10], [hx + 8, hy0 + 50], [hx - 2, hy0 + 104], [hx + 6, hy0 + 172]], 14, 5.5);
  g += run([[hx + 46, hy0 - 4], [hx + 52, hy0 + 40], [hx + 44, hy0 + 96]], 10, 4.5);
  for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = 14 + r() * 50; g += `<path d="${blob([hit[0] + Math.cos(a) * d, hit[1] + Math.sin(a) * d * 0.9], 3 + r() * 5, 7, 0.6, 1)}" fill="#1c260c" opacity="0.75"/>`; }
  C.raw(`<g clip-path="url(#${fid})">${g}</g>`);
  // him: stepping in, the far arm flung forward and up at the end of the throw, the near hand down at his hip with the pot
  const pose = { torso: 6, head: -6, upperarm_f: 16, forearm_f: 104, hand_f: 0, upperarm_n: 0, forearm_n: 0, thigh_n: 8, thigh_f: -12 };
  const o = { at: [0, 0], scale: 0.86, rot: 0, hide: ['flask'] };
  const R0 = X.fig(C, 'alchemist', pose, o), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]); o.at = [262, yF + 2 - sole];
  const R = X.fig(C, 'alchemist', pose, o); P.ground(C, o.at[0] + 20, 190, 602, 0.45);
  // the ash shovel: its wooden grip in the far fist, its rod running on along the forearm
  const fa = X.deg([R.J('hand_f')[0] - R.J('forearm_f')[0], R.J('hand_f')[1] - R.J('forearm_f')[1]]), fistF = R.fist('f');
  const sh = P.pinAlong(C, 've_stoke', [598, 88], [190, 820], fistF, fa - 4, 178);
  R.draw();
  // the pot: hung by its bail from his near fist; its ash heaped on its traced mouth; the fist again over the bail
  const pid = 'al_prima_materia', ps = 0.2, pa = 4, bail = [424, 8], fistN = R.fist('n'), pAt = X.at(bail, [fistN[0] + 2, fistN[1] - 2], pa, ps);
  K.lit(C, () => P.pin(C, pid, bail, [fistN[0] + 2, fistN[1] - 2], pa, ps, { filter: 'url(#fig)' }));
  X.ashCap(C, TR.regions.ash.map(pAt), { t: 34, live: 1, scoop: 0.7 });
  R.over(['hand_n']);
  // the flung ash: off the shovel's lip, up and over, widening as it goes, down onto the foe's front
  const lip = sh.at([142, 928]), top = [(lip[0] + hit[0]) / 2 + 10, Math.min(lip[1], hit[1]) - 40];
  const path = [lip, [lip[0] + (top[0] - lip[0]) * 0.5, lip[1] + (top[1] - lip[1]) * 0.8], top, [top[0] + (hit[0] - top[0]) * 0.6, top[1] + (hit[1] - top[1]) * 0.42], [hit[0] - 6, hit[1] - 8]];
  P.dry(C, path.slice(0, 3), 16, '#b4b8be', { dry: 0.8, body: false, op: 0.7, bristles: 7 });
  S.smoke(C, X.even(path, 40), 44, { col: '#a4a7ac', shade: '#3e4046', op: 0.6 });
  P.dry(C, path.slice(2), 9, '#c6c9cd', { dry: 1, body: false, op: 0.4, bristles: 5 });
  // lumps of clinker and two live cinders carried in it
  const Pp = CK.catmull(path, 10);
  for (const [t, dy, z] of [[0.2, 16, 4], [0.36, -14, 5.5], [0.5, 22, 3.6], [0.64, 8, 6], [0.78, 34, 4.4], [0.9, -6, 3.4]]) { const q = Pp[Math.round(t * (Pp.length - 1))]; C.raw(`<path d="${X.D(CK.blob(r, [q[0], q[1] + dy], z, 6, 0.5, 0.8), true)}" fill="${z > 5 ? '#6a655e' : '#3a342e'}" stroke="#1a1410" stroke-width="1.2"/>`); }
  for (const [t, dy] of [[0.3, 6], [0.58, -18]]) { const q = Pp[Math.round(t * (Pp.length - 1))]; S.ember(C, [q[0], q[1] + dy], 4.2); }
  // the ash lying where it struck, and the fume coming off the bitten cloth
  C.raw(`<g clip-path="url(#${fid})"><path d="${blob([hit[0] - 4, hit[1] - 6], 30, 11, 0.6, 1.1)}" fill="#a4a7ac" opacity="0.85" filter="url(#soft)"/><path d="${blob([hit[0] - 8, hit[1] - 12], 16, 9, 0.6, 1)}" fill="#c6c9cd" opacity="0.8"/></g>`);
  P.puffs(C, [hit[0] + 26, hit[1] - 50], 150, { col: '#93a557', shade: '#27311a', w: 30, n: 5, drift: 0.22, op: 0.5 });
  C._R = R; return C.svg();
};
