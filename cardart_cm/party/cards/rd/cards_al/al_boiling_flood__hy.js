'use strict';
// Boiling Flood. Chain: the alchemist has the big copper kettle up in both fists (the near fist on its bail, the far
// fist under its base) and tips it right over -> the boiling water comes out of the spout in one heavy stream ->
// strikes the floor and goes out along it in a scalding flood -> the flood washes in round every foe's feet and breaks
// up their cloaks in a splash, steam boiling off it all along (deal 3 to every foe; Water to every foe).
// Anchors: the kettle hangs from the measured near fist by its bail's top (a point of the cut-out) with its spout tipped
// down toward the floor; the far fist is solved onto a point of the kettle's base (mapped); the stream starts at the
// spout's tip (mapped) and lands on the floor line; the flood runs along the floor line from there; each splash stands
// on the floor at a foe's measured front.
// Layers: back foes -> front foe -> the alchemist -> kettle -> both fists -> stream -> flood (over the foes' feet) ->
// splashes -> steam -> eyes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_boiling_flood', { land: [760, 420] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F3 = hy.foe(C, 'stand', { at: [1030, 612], h: 400, back: true }), F2 = hy.foe(C, 'recoil', { at: [880, 612], h: 412, back: true });
  const F1 = hy.foe(C, 'recoil', { at: [720, 612], h: 446 });
  // the alchemist, whole, the kettle up before his chest
  const scale = 0.84, at = [210, floorY - 275 * scale], base = { torso: 10, head: 10, thigh_n: -10, thigh_f: 12 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const bn = A.reach(C, base, 'n', [392, 232], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R0 = A.hero(C, bn.pose, o), nf = R0.fist('n');
  const id = 'al_boiling_flood', gTop = [742, 22], spI = [18, 566], baseI = [1160, 820];
  const H = A.hold(C, id, gTop, spI, nf, 70, 150, { flip: true, skip: true }), spout = H.at(spI), under = H.at(baseI);
  const bf = A.reach(C, bn.pose, 'f', under, o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o), ff = R.fist('f');
  P.ground(C, at[0] + 10, 170, floorY + 4, 0.45);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s, { flip: true });
  R.over(['hand_n', 'hand_f']);
  // the stream: heavy out of the spout, falling to the floor in a curve, a crown thrown up where it lands
  const land = [spout[0] + 60, floorY - 10], HOT = { body: '#6f9fc6', core: '#f2f8fc', shade: '#1c3854', foam: '#e4f0f8' };
  A.pour(C, [spout, [spout[0] + 30, spout[1] + 24], [spout[0] + 50, spout[1] + (land[1] - spout[1]) * 0.5], [land[0] + 4, land[1] - 40], land], 22, 36, { body: HOT.body, core: HOT.core, shade: HOT.shade, drops: 3, tongues: 3, end: 0.9, twist: [0.35, 0.7] });
  A.crown(C, [land[0] + 4, land[1] - 8], 46, 50, { body: HOT.body, core: HOT.core, shade: HOT.shade, lean: 0.25, n: 5 });
  // the flood along the floor: a body of water surging forward from where the stream lands, rising as it goes, its top
  // in rolling crests that curl forward with foam on them, dark in its depth; running off the right of the frame
  const x0 = land[0] - 50, x1 = 1130, n = 60, lm = S.lumps(r, n + 1, 3), top = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, crest = Math.pow(Math.max(0, Math.sin(t * Math.PI * 4.6 + 0.9)), 4), h = (16 + 58 * Math.pow(Math.min(1, t * 1.6), 0.8)) * (0.6 + 0.5 * lm[i]) + 26 * crest * Math.min(1, t * 3); top.push([x, floorY - h]); }
  top[0][1] = floorY + 4; const T = CK.catmull(top, 4), body = [...T, [x1, 640], [x0, 640]];
  const gid = C.lin(HOT.foam, HOT.shade, 90, [[0, '#d6e8f4'], [0.14, HOT.body], [0.6, '#2c5274'], [1, '#14283c']]);
  C.raw(`<path d="${A.DL(body, true)}" fill="${gid}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`);
  // foam lips on the crests and a lit line along the top; troughs between them shaded
  C.raw(`<path d="${A.DL(T.map(q => [q[0], q[1] + 4]).slice(2))}" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="40 10 16 12" opacity="0.9"/>`);
  for (let i = 6; i < T.length - 6; i++) { const q = T[i], a2 = T[i - 3], b2 = T[i + 3]; if (q[1] < a2[1] - 3 && q[1] < b2[1] - 3 && r() < 0.6) C.raw(`<path d="${smooth([[q[0] - 20, q[1] + 8], [q[0] - 6, q[1] - 4], [q[0] + 10, q[1] - 2], [q[0] + 16, q[1] + 8], [q[0] + 6, q[1] + 6], [q[0] - 4, q[1] + 10]], true, 0.8)}" fill="#f4f9fc" stroke="${INK}" stroke-width="1.6"/>`); }
  for (let i = 4; i < T.length - 4; i += 7) { const q = T[i]; C.raw(`<path d="M${f(q[0] - 18)},${f(q[1] + 20 + r() * 10)}q14,-9 30,-2" fill="none" stroke="#cfe4f2" stroke-width="2" opacity="0.6"/>`); }
  // where it breaks on each foe: a splash thrown up its cloak from its front at the floor
  for (const [F, R2, k] of [[F1, 96, 1], [F2, 74, 2], [F3, 66, 3]]) { const fx = Math.min(...F.outline.map(q => q[0])); A.burst(C, [fx + 18, floorY - 46], R2, { dir: -Math.PI / 2 + 0.25, spread: 1.7, n: 5, drops: 3, col: HOT, shift: k, sag: 0.6, heart: 0.28, wk: 1.25 }); }
  // steam boiling off it all along
  for (const [x, h, w] of [[land[0] + 20, 140, 26], [land[0] + 160, 110, 22], [F1.front[0] + 70, 170, 30], [F2.front[0] + 60, 150, 28], [F3.front[0] + 70, 120, 24]]) S.smoke(C, [[x, floorY - 50], [x - 10, floorY - 50 - h * 0.4], [x + 14, floorY - 50 - h * 0.75], [x - 6, floorY - 50 - h]], w, { col: '#eef2f4', shade: '#8a959c', op: 0.6 });
  for (const F of [F1, F2, F3]) A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `flood bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} spout ${spout.map(Math.round)} under ${under.map(Math.round)}\n`);
  return C.svg();
};
