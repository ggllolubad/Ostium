'use strict';
// Plague Pit (al_black_rot). Chain: the alchemist has dug a plague pit in the floor and stands at its edge like a
// sexton, his spade planted in the spoil heap -> three sick foes stand knee-deep in the black rot that fills it -> the
// rot climbs them: from the muck up, their cloaks have gone black, and above that the green blotches of their sickness
// are blackening at the edges, black veins running up into them (Double the Toxin on every foe). Stance BELT (2nd and
// last; Athanor is the first): full figure standing square, near fist on his hip with the elbow out, far hand resting
// on the T-grip of the spade planted in front of him.
// Anchors: the floor line y = 552 (the pit's far rim lies on it); the pit is an ellipse in the floor (the far wall's
// cut earth shows inside its far rim, the near rim crosses in front of the foes); the muck's surface is an ellipse
// inside it, and each foe's lower part is hidden by the muck drawn over it; the rot is clipped to each foe's own
// outline and starts at the muck line; the spoil heap lies on the floor at the pit's left rim; the spade's blade is
// buried in the heap and its haft runs up to the far fist, which is solved onto the T-grip; the near fist is solved
// onto his hip.
// Layers: floor -> the pit's far wall (cut earth) -> the foes -> rot on each (clipped) -> foe eyes -> the muck surface
// over their legs (bubbles, sheen, a thin fume) -> the near rim -> the alchemist -> his near fist again -> the spoil
// heap -> the spade (haft, buried blade's shoulder, grip) -> his far fist over the grip -> foe eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_black_rot', { land: [760, 250] });
  P.inkDefs(C);
  const floorY = 540, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const PC = [790, 552], PRX = 300, PRY = 46;            // the pit's rim (an ellipse cut in the floor)
  const MU = [PC[0], PC[1] + 22], MRX = PRX * 0.97, MRY = PRY * 0.8;   // the muck's surface, below the far rim
  const ell = (c, rx, ry, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)]; });
  // the floor: flags seen a little from above, running off the bottom of the frame
  { const gi = 'fl' + C.id_(); C.def(`<linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a463e" stop-opacity="0"/><stop offset="0.35" stop-color="#4a463e" stop-opacity="0.7"/><stop offset="1" stop-color="#6a645a"/></linearGradient>`);
    C.raw(`<rect x="0" y="440" width="1120" height="172" fill="url(#${gi})"/>`);
    // flag joints running toward the far wall, and the cross joints closer together as they recede
    let jt = ''; for (let i = -6; i <= 12; i++) { const xb = 560 + i * 150, xt = 560 + i * 70; jt += `M${f(xt)},470L${f(xb)},612`; }
    for (const y of [482, 506, 538, 580]) jt += `M0,${y}L1120,${y}`;
    C.raw(`<path d="${jt}" stroke="#1e1a16" stroke-width="2" opacity="0.45"/>`); }
  // the pit: the hole's inside, its far wall cut earth (dark, roots, a lit lip on the floor's edge)
  const rimD = smooth(ell(PC, PRX, PRY, 0, 2 * Math.PI, 60), true, 0.5), rid = 'rim' + C.id_(); C.def(`<clipPath id="${rid}"><path d="${rimD}"/></clipPath>`);
  { const gi = 'pw' + C.id_(); C.def(`<linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3424"/><stop offset="0.6" stop-color="#160e08"/><stop offset="1" stop-color="#0a0604"/></linearGradient>`);
    C.raw(`<path d="${rimD}" fill="url(#${gi})"/>`);
    const far = ell(PC, PRX, PRY, Math.PI, 2 * Math.PI); let rt = ''; for (let i = 0; i < 10; i++) { const q = far[3 + Math.floor(r() * (far.length - 6))]; rt += `M${f(q[0])},${f(q[1] + 3)}q${f((r() - 0.5) * 12)},${f(8 + r() * 6)} ${f((r() - 0.5) * 8)},${f(14 + r() * 8)}`; }
    C.raw(`<g clip-path="url(#${rid})"><path d="${rt}" stroke="#7a5a3a" stroke-width="2" fill="none" opacity="0.8"/></g>`); }
  // the muck's surface: black rot, a sick green sheen, clipped to the hole
  { const gi = 'mk' + C.id_();
    C.def(`<radialGradient id="${gi}" cx="0.45" cy="0.3" r="0.75"><stop offset="0" stop-color="#2e3a1a"/><stop offset="0.55" stop-color="#11160a"/><stop offset="1" stop-color="#050604"/></radialGradient>`);
    C.raw(`<g clip-path="url(#${rid})"><path d="${smooth(ell(MU, MRX, MRY, 0, 2 * Math.PI, 60), true, 0.5)}" fill="url(#${gi})" stroke="#050604" stroke-width="2"/>`);
    for (let j = 0; j < 10; j++) { const q = [MU[0] + (r() - 0.5) * MRX * 1.7, MU[1] + (r() - 0.2) * MRY * 0.9], rr = 4 + r() * 8;
      C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr)}" ry="${f(rr * 0.55)}" fill="#1e2812" stroke="#050604" stroke-width="1.4"/><path d="M${f(q[0] - rr * 0.5)},${f(q[1] - rr * 0.2)}q${f(rr * 0.4)},${f(-rr * 0.35)} ${f(rr * 0.9)},${f(-rr * 0.1)}" stroke="#b4c890" stroke-width="1.4" fill="none"/>`); }
    C.raw(`<path d="M${f(MU[0] - MRX * 0.7)},${f(MU[1] - 6)}q${f(MRX * 0.6)},-12 ${f(MRX * 1.3)},-2" stroke="#7a9048" stroke-width="3" fill="none" opacity="0.4"/></g>`); }
  // the foes, standing in the muck: each clipped at its own waterline, a ring of muck pushed up round it
  const FD = [[620, 420, 'stand', -0.15], [800, 440, 'recoil', -0.6], [975, 415, 'stand', -0.05]];
  const FS = FD.map(([x, h, pose, z]) => { const wl = MU[1] + MRY * z, cid = 'wl' + C.id_();
    C.def(`<clipPath id="${cid}"><rect x="0" y="-200" width="1120" height="${f(wl + 200)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})">`); const F = hy.foe(C, pose, { at: [x, wl + 150], h }); C.raw('</g>'); F.wl = wl; return F; });
  // the rot on each: black from the muck up to a ragged, uneven line; above it the green blotches of the sickness,
  // blackening at their edges, black veins creeping up into them
  FS.forEach((F, i) => { const xs = F.outline.map(q => q[0]), x0 = Math.min(...xs) - 10, x1 = Math.max(...xs) + 10, top = F.head[1] + 150 + i * 16;
    A.onFoe(C, F, () => {
      // the sickness: the whole cloak gone a sick green, under the black
      C.raw(`<rect x="${f(x0)}" y="${f(F.head[1] - 80)}" width="${f(x1 - x0)}" height="${f(F.wl - F.head[1] + 100)}" fill="#5a7a26" opacity="0.42"/>`);
      for (let j = 0; j < 4; j++) { const c = [x0 + 30 + r() * (x1 - x0 - 60), F.head[1] + 70 + r() * (top - F.head[1] - 60)], rr = 16 + r() * 14, bl = [];
        for (let k = 0; k < 9; k++) { const a = Math.PI * 2 * k / 9, q = rr * (0.7 + r() * 0.5); bl.push([c[0] + Math.cos(a) * q * 1.2, c[1] + Math.sin(a) * q * 0.9]); }
        C.raw(`<path d="${smooth(bl, true, 0.7)}" fill="#6a8a2a" opacity="0.8"/><path d="${smooth(bl, true, 0.7)}" fill="none" stroke="#0a0806" stroke-width="5" stroke-dasharray="${f(rr * 1.4)} ${f(rr * 0.8)}" opacity="0.9"/>`); }
      const nL = 18, wl = lumpsOf(nL + 1), edge = []; for (let k = 0; k <= nL; k++) { const x = x0 + (x1 - x0) * k / nL; edge.push([x, top + (wl[k] - 0.5) * 50]); }
      // two or three tongues of the black reaching higher
      for (let k = 0; k < 3; k++) { const j = 2 + Math.floor(r() * (nL - 4)); edge[j] = [edge[j][0], edge[j][1] - 40 - r() * 40]; }
      const gi = 'rt' + C.id_(); C.def(`<linearGradient id="${gi}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top - 60)}" x2="0" y2="${f(top + 60)}"><stop offset="0" stop-color="#0a0806" stop-opacity="0.75"/><stop offset="1" stop-color="#050403" stop-opacity="0.97"/></linearGradient>`);
      C.raw(`<path d="${smooth([...edge, [x1, F.wl + 60], [x0, F.wl + 60]], true, 0.6)}" fill="url(#${gi})"/>`);
      let vn = ''; for (let k = 0; k < 5; k++) { const q = edge[2 + Math.floor(r() * (nL - 4))]; vn += `M${f(q[0])},${f(q[1] + 4)}q${f((r() - 0.5) * 16)},${f(-20 - r() * 16)} ${f((r() - 0.5) * 20)},${f(-40 - r() * 40)}`; }
      C.raw(`<path d="${vn}" stroke="#0a0806" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${f(x0 + 30)},${f(top + 50)}q${f((x1 - x0) * 0.2)},-10 ${f((x1 - x0) * 0.4)},6" stroke="#6a7a5a" stroke-width="3" fill="none" opacity="0.45"/>`); });
    A.foeEyes(C, F);
    // the ring of muck pushed up round it at its waterline
    const near = F.outline.filter(q => Math.abs(q[1] - F.wl) < 30).map(q => q[0]); if (near.length) { const a = Math.min(...near), b = Math.max(...near), y = F.wl;
      C.raw(`<path d="M${f(a - 16)},${f(y + 2)}q${f((b - a) / 2 + 16)},-18 ${f(b - a + 32)},0q${f(-(b - a) / 2 - 16)},14 ${f(-(b - a) - 32)},0z" fill="#161c0c" stroke="${INK}" stroke-width="2"/><path d="M${f(a - 4)},${f(y - 4)}q${f((b - a) / 2 + 4)},-10 ${f(b - a + 8)},0" stroke="#8aa25a" stroke-width="2" fill="none" opacity="0.7"/>`); } });
  require('../surf').smoke(C, [[MU[0] - 220, MU[1] - 6], [MU[0] - 200, MU[1] - 80], [MU[0] - 240, MU[1] - 150]], 30, { col: '#6a7a3a', shade: '#1e2a0a', op: 0.4 });
  // the near rim: the floor's cut edge in front of the hole, a lit lip on the floor side
  { const near = ell(PC, PRX, PRY, 0, Math.PI); C.raw(`<path d="${smooth(near, false, 0.5)}" stroke="${INK}" stroke-width="3.4" fill="none"/><path d="${smooth(near.map(q => [q[0], q[1] + 4]), false, 0.5)}" stroke="#b09878" stroke-width="2.4" fill="none" opacity="0.7"/>`); }
  function lumpsOf(n) { const v = []; let a = r(), b = r(); for (let k = 0; k < n; k++) { if (k % 3 === 0) { a = b; b = r(); } const t = (k % 3) / 3; v.push(a + (b - a) * (t * t * (3 - 2 * t))); } return v; }
  // the alchemist at the left, standing square on the floor
  const scale = 0.86, base = { torso: -2, head: 10 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, Object.assign({ at: [170, 300] }, o0)), low = Math.max(R00.J('foot_n')[1], R00.J('foot_f')[1]) + 8;
  const o = Object.assign({ at: [170, 300 + floorY - low] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis');
  P.ground(C, hip[0], 190, floorY + 4, 0.5);
  // the spade: planted in the spoil heap in front of him, its T-grip at his hip's height, a little forward
  const grip = [hip[0] + 104, hip[1] + 10], blade = [grip[0] + 56, floorY - 18];
  const bf = A.reach(C, base, 'f', grip, o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const out = R2 => { const sh = R2.J('upperarm_n'), e = R2.J('forearm_n'); return Math.max(0, e[0] - (sh[0] - 50 * scale)) * 0.8; };
  const bn = A.reach(C, bf.pose, 'n', [hip[0] - 30, hip[1] - 14], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 180, 3], fa: [-170, 60, 3], score: out });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n'), ff = R.fist('f');
  R.put();
  // the spoil heap: earth thrown up at the pit's left rim, lumpy, lit along its top, clods rolling off
  { const hc = [blade[0] + 10, floorY + 6], pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = hc[0] - 120 + 240 * t, h = 70 * Math.pow(Math.sin(Math.PI * t), 1.2) * (0.85 + 0.3 * r()); pts.push([x, hc[1] - h]); }
    const gi = 'sp' + C.id_(); C.def(`<linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a48"/><stop offset="0.5" stop-color="#4a3424"/><stop offset="1" stop-color="#1e140c"/></linearGradient>`);
    C.raw(`<path d="${smooth([...pts, [hc[0] + 120, hc[1] + 10], [hc[0] - 120, hc[1] + 10]], true, 0.5)}" fill="url(#${gi})" stroke="${INK}" stroke-width="3"/><path d="${smooth(pts.slice(2, -2), false, 0.5)}" stroke="#c8a87c" stroke-width="2.4" fill="none" opacity="0.7"/>`);
    for (let j = 0; j < 7; j++) { const q = [hc[0] - 90 + r() * 180, hc[1] - 6 - r() * 40], rr = 5 + r() * 7; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr)}" ry="${f(rr * 0.7)}" fill="#5a4230" stroke="${INK}" stroke-width="1.6"/><path d="M${f(q[0] - rr * 0.6)},${f(q[1] - rr * 0.3)}q${f(rr * 0.5)},${f(-rr * 0.5)} ${f(rr)},0" stroke="#c8a87c" stroke-width="1.2" fill="none"/>`); } }
  // the spade: ash haft, the iron blade's shoulders showing above the earth it is driven into, a T-grip in the fist
  P.haft(C, blade, [grip[0] + 4, grip[1] + 6], { r: 7, col: '#8a6238' });
  { const u = [grip[0] - blade[0], grip[1] - blade[1]], l = Math.hypot(u[0], u[1]), d = [u[0] / l, u[1] / l], nn = [-d[1], d[0]], b0 = [blade[0] - d[0] * 4, blade[1] - d[1] * 4];
    const sh = [[b0[0] + nn[0] * 22, b0[1] + nn[1] * 22], [b0[0] - nn[0] * 22, b0[1] - nn[1] * 22], [b0[0] - nn[0] * 20 - d[0] * 18, b0[1] - nn[1] * 20 - d[1] * 18], [b0[0] + nn[0] * 20 - d[0] * 18, b0[1] + nn[1] * 20 - d[1] * 18]];
    C.raw(`<path d="${A.DL(sh, true)}" fill="#5a5a60" stroke="${INK}" stroke-width="2.6"/><path d="M${f(sh[0][0])},${f(sh[0][1])}L${f(sh[1][0])},${f(sh[1][1])}" stroke="#c8c8d0" stroke-width="2" opacity="0.8"/>`);
    const g0 = [grip[0] + 4 - nn[0] * 24, grip[1] + 6 - nn[1] * 24], g1 = [grip[0] + 4 + nn[0] * 24, grip[1] + 6 + nn[1] * 24];
    A.tube(C, [g0, [grip[0] + 4, grip[1] + 6], g1], 12, 12, { lx: 1, col: '#8a6238', dark: '#2a1608', lite: '#e0b07a', spec: '#fff0d8' }); }
  R.over(['hand_f']);
  FS.forEach(F => A.foeEyes(C, F));
  require('fs').appendFileSync(dbg, `pit bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} grip ${grip.map(Math.round)} hip ${hip.map(Math.round)}\n`);
  return C.svg();
};
