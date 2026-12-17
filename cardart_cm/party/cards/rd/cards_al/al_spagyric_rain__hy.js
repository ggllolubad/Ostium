'use strict';
// Spagyric Rain (al_spagyric_rain). Chain: the alchemist, leaning back, hauls on a rope in both fists -> the rope runs
// up over a pulley hung from a beam above the foes -> it lifts a wide copper pan with a perforated bottom, full of
// brine that burns -> through its holes falls a rain of two kinds at once, burning drops and drops of brine -> it
// falls on all three foes; where it lands it hisses up in steam and sparks (Apply X Fire and X Water to every foe).
// Stance HAUL (new): full figure, leaning back; near fist on the rope at the chest, far fist further up the same
// rope, forward at head height.
// Anchors: the floor line y = 598; his feet are measured onto it; the far fist is solved to a point ahead of his
// head, the near fist to a point further down the rope's line; the rope is then drawn THROUGH the two measured fists
// and carried on up that line to the first pulley (so it is placed from the fists); along under the beam to a second
// pulley over the foes; the pan hangs under it by its bail; the holes are laid on the pan's underside; each drop starts at a hole; the foes stand under the pan.
// Layers: beam -> the rope along under the beam to a second pulley and down to the pan -> the pulley blocks -> the pan (underside, holes, rim, flames) ->
// floor shadows -> the foes -> the rain (behind the foes' fronts: none; all of it in front) -> steam and sparks on
// the hoods -> foe eyes again -> the alchemist -> the rope from the pulley through his fists to the floor -> his fists
// again round it.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_spagyric_rain', { land: [800, 300] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  // ---- the alchemist, full figure at the left, leaning back on the rope
  const scale = 0.92, base = { torso: -16, head: -12 }, o0 = { scale, hide: ['flask'], hand: 'hand_f' };
  const R00 = A.hero(C, base, Object.assign({ at: [230, 400] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [230, 400 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), hd = R0.J('head'), ch = R0.J('torso');
  const fT = [hd[0] + 120, hd[1] + 20], dirP = [0.86, -0.51];   // the rope's line runs up and right toward the pulley
  const nT = [fT[0] - dirP[0] * 92, fT[1] - dirP[1] * 92];
  const bf = A.reach(C, base, 'f', fT, o, { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const bn = A.reach(C, bf.pose, 'n', nT, Object.assign({ bend: [-150, 0] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bn.pose, o), ff = R.fist('f'), nf = R.fist('n');
  // the rope's line through the two measured fists, carried on up to the beam
  const u = [ff[0] - nf[0], ff[1] - nf[1]], ul = Math.hypot(u[0], u[1]), uu = [u[0] / ul, u[1] / ul];
  const beamY = 44, tP = (beamY + 30 - ff[1]) / uu[1], pul = [ff[0] + uu[0] * tP, ff[1] + uu[1] * tP];   // the rope leaves the sheave's left side here
  const sheave = [pul[0] + 16, pul[1]];
  require('fs').appendFileSync(dbg, `spag hip ${hip.map(Math.round)} hd ${hd.map(Math.round)} bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} ff ${ff.map(Math.round)} nf ${nf.map(Math.round)} pul ${pul.map(Math.round)}\n`);
  // ---- the beam across the top, the pulley block hung from it
  C.raw(`<path d="${poly([[-10, beamY - 40], [1130, beamY - 52], [1130, beamY - 14], [-10, beamY - 4]])}" fill="#3a2616" stroke="${INK}" stroke-width="3.4"/><path d="M-10,${beamY - 8}L1130,${beamY - 18}" stroke="#7a5432" stroke-width="3"/><path d="M200,${beamY - 30}q90,-6 200,-3M640,${beamY - 40}q120,-4 260,-6" stroke="#1e140a" stroke-width="2" fill="none"/>`);
  // a second pulley above the pan: the rope runs from the first along under the beam to it, then down to the bail
  const sheave2 = [790, sheave[1]], panC = [sheave2[0] - 10, 182], panW = 330, panD = 64;
  const ring = [panC[0], panC[1] - 74];
  S.rope(C, [[sheave[0], sheave[1] - 16], [(sheave[0] + sheave2[0]) / 2, sheave[1] - 13], [sheave2[0], sheave[1] - 16]], 8);
  S.rope(C, [[sheave2[0] - 16, sheave2[1]], [ring[0] - 4, (sheave2[1] + ring[1]) / 2], ring], 8);
  // the pulleys: an iron hook from the beam, a wooden block, the sheave's rim showing
  for (const sv of [sheave, sheave2]) {
  C.raw(`<path d="M${f(sv[0])},${beamY - 10}L${f(sv[0])},${f(sv[1] - 28)}" stroke="${INK}" stroke-width="7"/><path d="M${f(sv[0])},${beamY - 10}L${f(sv[0])},${f(sv[1] - 28)}" stroke="#6a6e74" stroke-width="3"/>`);
  C.raw(`<path d="${smooth([[sv[0] - 20, sv[1] - 26], [sv[0] + 20, sv[1] - 26], [sv[0] + 24, sv[1] + 6], [sv[0] + 10, sv[1] + 26], [sv[0] - 10, sv[1] + 26], [sv[0] - 24, sv[1] + 6]], true, 0.6)}" fill="#6a4628" stroke="${INK}" stroke-width="3"/><circle cx="${f(sv[0])}" cy="${f(sv[1])}" r="15" fill="#2a1a10" stroke="${INK}" stroke-width="2"/><circle cx="${f(sv[0])}" cy="${f(sv[1])}" r="5" fill="#8a8e94" stroke="${INK}" stroke-width="1.6"/><path d="M${f(sv[0] - 18)},${f(sv[1] - 20)}q16,-6 34,0" stroke="#b08050" stroke-width="2" fill="none"/>`);
  }
  // ---- the pan: a wide shallow copper bowl seen from a little below, hung level on its bail
  const L = panC[0] - panW / 2, Rr = panC[0] + panW / 2, rimY = panC[1], ry = 10;
  C.raw(`<path d="M${f(L + 6)},${f(rimY)}Q${f(L - 10)},${f(rimY - 70)} ${f(ring[0])},${f(ring[1])}Q${f(Rr + 10)},${f(rimY - 70)} ${f(Rr - 6)},${f(rimY)}" stroke="${INK}" stroke-width="6" fill="none"/><path d="M${f(L + 6)},${f(rimY)}Q${f(L - 10)},${f(rimY - 70)} ${f(ring[0])},${f(ring[1])}Q${f(Rr + 10)},${f(rimY - 70)} ${f(Rr - 6)},${f(rimY)}" stroke="#5a5e64" stroke-width="2.6" fill="none"/>`);
  // the far rim and the burning brine showing over it (flames licking up, steam above)
  C.raw(`<ellipse cx="${f(panC[0])}" cy="${f(rimY)}" rx="${f(panW / 2)}" ry="${ry}" fill="#3a1a0a" stroke="${INK}" stroke-width="3"/>`);
  for (const [x, w, h] of [[-110, 60, 46], [-30, 80, 62], [60, 70, 52], [120, 50, 38]]) A.fireO(C, [panC[0] + x, rimY + 2], w, h);
  P.puffs(C, [panC[0] + 20, rimY - 40], 70, { n: 5, w: 60, op: 0.55, drift: 0.4 });
  // the underside: a shallow dome below the rim, copper lit from above-left, darker underneath, holes in rows
  const und = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = L + panW * t, y = rimY + Math.sin(Math.PI * t) * panD + ry * Math.sin(Math.PI * t) * 0.3; und.push([x, y]); }
  const ug = 'pg' + C.id_(); C.def(`<linearGradient id="${ug}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#e09a62"/><stop offset="0.35" stop-color="#b8693a"/><stop offset="1" stop-color="#4a200c"/></linearGradient>`);
  const pd = smooth([[L, rimY], ...und.slice(1, -1), [Rr, rimY], [Rr - 30, rimY + ry * 0.7], [panC[0], rimY + ry], [L + 30, rimY + ry * 0.7]], true, 0.5);
  C.raw(`<path d="${pd}" fill="url(#${ug})" stroke="${INK}" stroke-width="3.6"/>`);
  // the near rim: a rolled lip, lit
  C.raw(`<path d="M${f(L)},${f(rimY)}A${f(panW / 2)},${ry} 0 0 0 ${f(Rr)},${f(rimY)}" stroke="${INK}" stroke-width="9" fill="none"/><path d="M${f(L)},${f(rimY)}A${f(panW / 2)},${ry} 0 0 0 ${f(Rr)},${f(rimY)}" stroke="#d08850" stroke-width="5" fill="none"/><path d="M${f(L + 30)},${f(rimY + 4)}A${f(panW / 2)},${ry} 0 0 0 ${f(panC[0])},${f(rimY + ry)}" stroke="#ffd2a0" stroke-width="2" fill="none"/>`);
  // the holes: rows across the dome, each foreshortened by where it sits on the curve (narrow near the sides)
  const holes = [];
  for (let row = 0; row < 3; row++) { const v = 0.35 + row * 0.24; for (let k = 0; k < 9 - row * 2; k++) { const t = 0.12 + (0.76 * (k + 0.5)) / (9 - row * 2) + (row % 2) * 0.02, x = L + panW * t, yb = rimY + Math.sin(Math.PI * t) * panD, y = rimY + ry + (yb - rimY - ry) * v, sq = Math.sin(Math.PI * t);
    holes.push([x, y]); C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3.6 * sq + 1)}" ry="${f(2.4)}" fill="#1a0a04"/><path d="M${f(x - 3 * sq)},${f(y + 2.4)}q${f(3 * sq)},2 ${f(6 * sq)},0" stroke="#e0a06a" stroke-width="1" fill="none"/>`); } }
  // the burning pan lights the space under it (the foes stand dark against that light)
  { const gg = 'pl' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="${f(panC[0])}" cy="${f(panC[1] + 120)}" r="420"><stop offset="0" stop-color="#f0a050" stop-opacity="0.7"/><stop offset="0.55" stop-color="#c06a2a" stop-opacity="0.4"/><stop offset="1" stop-color="#c06a2a" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="${f(panC[0])}" cy="${f(panC[1] + 160)}" rx="460" ry="380" fill="url(#${gg})"/>`); }
  // ---- the foes under the pan
  const foes = [[panC[0] - 170, 330, 'cower'], [panC[0] + 6, 372, 'recoil'], [panC[0] + 196, 350, 'stand']];
  const FS = foes.map(([x, h, pose]) => { P.ground(C, x, 170, floorY + 4, 0.4); return hy.foe(C, pose, { at: [x, floorY + 10], h }); });
  // wet on them: the brine running down the fronts of their hoods
  FS.forEach(F => A.drench(C, F, [F.head[0], F.head[1] - 34], 120, { col: { body: '#9ab4c8', core: '#ffffff', shade: '#4a6478' }, runs: 3, drips: 0, film: 0 }));
  // ---- the rain: from the holes down over all three; fire and brine mixed, never in step
  const eyesOf = FS.map(F => F.head);
  const nearEye = q => eyesOf.some(e => Math.abs(q[0] - e[0]) < 34 && q[1] > e[1] - 34 && q[1] < e[1] + 24);
  const lean = [0.1, 1];
  for (let k = 0; k < 64; k++) { const h0 = holes[Math.floor(r() * holes.length)], spread = (h0[0] - panC[0]) * 0.5, t = 0.12 + r() * 0.95, y = h0[1] + 30 + t * (floorY - 120 - h0[1]), x = h0[0] + spread * t + lean[0] * (y - h0[1]) + (r() - 0.5) * 30;
    if (nearEye([x, y])) continue;
    const dir = [spread / 300 + lean[0], 1], rr = 3.6 + r() * 3, len = 44 + r() * 46;
    if (k % 2) A.fireDrop(C, [x, y], rr, dir, len); else A.rainDrop(C, [x, y], rr + 0.4, dir, len); }
  // where it strikes the hoods: a little splash of brine off each crown, a burning drop skipping off
  const WAT = { body: '#c8d6e2', core: '#ffffff', shade: '#71889a', edge: '#1c2a36' };
  FS.forEach((F, i) => { const top = [F.head[0] + 2, F.head[1] - 36];
    // (no steam puffs on the hoods: at hand size they read as white heads)
    A.splashUp(C, top, 30, { lean: (i - 1) * 0.3, fingers: 5, spread: 2.6, spray: 4, col: WAT });
    A.fireDrop(C, [top[0] + (i % 2 ? -34 : 36), top[1] - 18], 3.2, [i % 2 ? -1 : 1, -0.6], 22); });
  FS.forEach(F => A.foeEyes(C, F));
  // ---- the alchemist and his rope
  P.ground(C, hip[0], 190, floorY + 4, 0.55);
  R.put();
  const tail = [nf[0] - uu[0] * 26, nf[1] - uu[1] * 26];
  S.rope(C, [pul, [(pul[0] + ff[0]) / 2, (pul[1] + ff[1]) / 2 + 3], ff, nf, tail, [tail[0] - 8, tail[1] + 60], [tail[0] - 10, (tail[1] + floorY) / 2 + 40], [tail[0] - 4, floorY - 8], [tail[0] + 36, floorY - 3], [tail[0] + 80, floorY - 6]], 8);
  R.over(['hand_n', 'hand_f']);
  return C.svg();
};
