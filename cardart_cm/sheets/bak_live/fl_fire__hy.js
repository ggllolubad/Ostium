'use strict';
// Fire Flask (redo). Chain (close crop on the foe's hood): the alchemist's amber flask -> has struck the crown of the
// hood and burst: its belly cracked open on the crown, the neck and shoulder rebounding up off it, big amber shards
// thrown out -> the oil spills out of the break over the crown and runs burning down the front of the hood, dropping
// fire -> the flames rise from the spilled oil itself (Apply 4 Fire).
// Stance: none (a close crop on the foe, no figure; one of the two flask cards without him).
// 3D: the foe faces left (toward the heroes, off the frame); the flask came from the left travelling right and down and
// burst on the front of the crown. What is left of it rebounds up and back, broken end down toward the strike.
// Anchors: the crown's measured drawn outline (edgePts); the strike = the crown point a little forward of its top; the
// broken flask sits just above the strike along the way it came, its break facing the strike; the spill is laid on the
// foe's own outline from the strike (onFoe); the runs start on the spill's measured lower edge; the flames stand on the
// spill; the drops fall from the measured front edge.
// Layers: backdrop -> a warm glow behind -> the foe -> the oil on the hood (clipped) -> the flames on the spill -> the
// hood's dark again under the flames' roots -> the runs -> the foe's eyes -> shards behind -> the broken flask -> the
// oil still pouring out of its break -> shards in front -> falling burning drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), PVs = require('../parts_pv'), M4 = require('../parts_al4'), { hy, poly, smooth, INK } = K;
const OIL = { body: '#e0781c', core: '#fff0b0', shade: '#7a2a06', foam: '#ffd27a' };
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('fl_fire', { land: [600, 210] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  // a lane of lit windows by night, far behind it
  M4.lay(C, () => require('../parts_bm3').washAlley(C, { seed: 8 }), { flip: true, wash: ['#0c0e1a', 0.5], pool: [610, 200, 380, '#ff9a48', 0.42], dim: 0.55, soften: 1.6 });

  C.raw(`<circle cx="620" cy="230" r="300" fill="${C.rad('rgba(255,150,60,0.3)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  // its arm first, so that the hood and shoulder stand before it: a whole raised hand, warding
  PVs.sleeve(C, [600, 640], [452, 640], [392, 486], 1.6, { col: '#110c0a', rim: '#d8b480', op: 0.9, hand: 'open', lw: 3 });
  const F = hy.foe(C, 'stand', { at: [690, 1230], h: 1000, arms: false });
  const E = A.edgePts(F.outline);
  const crownY = x => { let yt = Infinity; for (const p of E) if (Math.abs(p[0] - x) < 5 && p[1] < F.head[1]) yt = Math.min(yt, p[1]); return yt; };
  const top = E.reduce((m, q) => q[1] < m[1] ? q : m, [0, 1e9]);
  const hit = [top[0] - 26, crownY(top[0] - 26)];
  // ---- the spill on the hood: from the strike over the crown and down the front, its lower edge wandering
  const lo = []; for (let x = hit[0] + 110; x >= hit[0] - 70; x -= 12) { const cy = crownY(x); if (!isFinite(cy)) continue; lo.push([x, cy + 26 + 36 * Math.exp(-(((x - hit[0] + 40) / 30) ** 2)) + 6 * Math.sin(x * 0.13)]); }
  A.onFoe(C, F, () => {
    const d = smooth([[hit[0] + 120, hit[1] - 120], [hit[0] - 120, hit[1] - 120], ...lo.slice().reverse()], true, 0.5);
    const gid = 'og' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${g(hit[0])}" cy="${g(hit[1])}" r="150"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.35" stop-color="#e8801e"/><stop offset="1" stop-color="#6a2004"/></radialGradient>`);
    C.raw(`<path d="${d}" fill="url(#${gid})" opacity="0.9"/>`);
  });
  // flames rising from the spill: moderate tongues, the biggest at the strike
  for (const [dx, W, H] of [[0, 76, 140], [48, 60, 110], [-50, 46, 84], [88, 36, 62]]) { const x = hit[0] + dx, cy = crownY(x); if (isFinite(cy)) A.fireO(C, [x, cy + 12], W, H, { n: 3, smoke: 0, embers: 1 }); }
  // the hood's own dark over the flames' roots below the spill line (the fire burns on top, not in front of the face)
  const DK = require('../kit').DK, Dc = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1);
  if (F.cloak) { const lw = 'lw' + C.id_(); C.def(`<clipPath id="${lw}"><path d="${smooth([...lo.map(q => [q[0], q[1] + 2]), [lo[lo.length - 1][0] - 80, lo[lo.length - 1][1] + 400], [lo[0][0] + 120, lo[0][1] + 400]], true, 0.5)}"/></clipPath>`); C.raw(`<g clip-path="url(#${lw})">`); F.dress(); C.raw('</g>'); }
  else A.onFoe(C, F, () => C.raw(`<path d="${smooth([...lo.map(q => [q[0], q[1] + 2]), [lo[lo.length - 1][0] - 80, lo[lo.length - 1][1] + 400], [lo[0][0] + 120, lo[0][1] + 400]], true, 0.5)}" fill="${Dc}"/>`));
  C.raw(`<path d="${smooth(lo, false, 0.5)}" fill="none" stroke="#2a0a02" stroke-width="3" opacity="0.9"/><path d="${smooth(lo.map(q => [q[0], q[1] - 6]), false, 0.5)}" fill="none" stroke="#ffd890" stroke-width="2.4" opacity="0.6"/>`);
  // the hood stands before the shoulder: its opening closed at the bottom, a fold of cloth under it
  { const q = [[548, 426], [556, 474], [574, 500], [602, 512], [632, 504], [655, 478], [664, 426]], d = smooth(q, false, 0.8); C.raw(`<path d="${d}L664,426L548,426Z" fill="#080504"/><path d="${smooth([[549, 446], [553, 480], [570, 514], [602, 530], [640, 520], [668, 488], [672, 446], [663, 446], [654, 478], [632, 504], [602, 512], [574, 500], [556, 474]], true, 0.6)}" fill="#17110e"/><path d="${d}" fill="none" stroke="#d8b480" stroke-width="3" opacity="0.85"/><path d="${smooth([[551, 470], [568, 514], [602, 531], [642, 521], [674, 486]], false, 0.8)}" fill="none" stroke="#d8b480" stroke-width="2.6" opacity="0.6"/>`); }
  // runs of the oil down the front of the hood from the spill's lower edge, each ending in a bead
  for (const [i, len, w] of [[lo.length - 2, 58, 6.5], [lo.length - 5, 70, 5.5], [Math.floor(lo.length / 2) - 1, 46, 5]]) if (lo[i]) A.run(C, [lo[i][0], lo[i][1] - 2], len, w, OIL);
  A.foeEyes(C, F);
  // ---- the flask: amber glass; its belly burst on the crown; what is left (shoulder and neck) rebounds up and back
  const k = 1.15, prof = [[0, 38], [8, 50], [36, 58], [64, 52], [86, 32], [98, 15], [124, 13], [134, 16]].map(([h, r]) => [h * k, r * k]);
  const dir = [0.8, 0.6], a = Math.atan2(-dir[0], dir[1]) * 180 / Math.PI;
  const base = [hit[0] - dir[0] * 2, hit[1] - 22 - dir[1] * 2];
  const SH = [[-120, -40, 20, 30, 0], [60, -150, -40, 26, 1], [-40, -170, 70, 22, 2], [150, -60, 120, 30, 0], [-150, 60, -30, 20, 1], [120, 60, 30, 18, 2], [-90, -110, 160, 16, 0]];
  SH.filter((_, i) => i % 2).forEach(([dx, dy, an, L, v]) => A.glassShard(C, [hit[0] + dx, hit[1] + dy], an, L, { v }));
  // the break: one uneven curved line with a deep bite in it, not a zigzag (2026-12-22); glassVessel asks for each point's offset in turn
  const r0 = C.r, NB = 48; let bi = 0; const bk = { h: 40 * k, n: NB, get amp() { const t = bi / NB, y = 11 * Math.sin(t * 5.2 + 0.7) + 5 * Math.sin(t * 12.3 + 2) + 17 * Math.exp(-Math.pow((t - 0.62) / 0.07, 2)) - 9 * Math.exp(-Math.pow((t - 0.36) / 0.05, 2)); return y * (bi++ % 2 ? -1 : 1); } }; C.r = () => 1;
  const V = A.glassVessel(C, base, a, prof, { brk: bk, cork: '#a87a4a', tint: '#ffb040', far: '#7a3c0a', rimDark: '#4a2004',
    inside: (C2, L) => C2.raw(`<path d="M-90,${g(-70 * k)}Q0,${g(-84 * k)} 90,${g(-70 * k)}L90,40L-90,40Z" fill="${C.rad('#ffd880', '#d0600e', 0.4, 0.6, 0.8)}"/>`) });
  C.r = r0;
  // the oil still pouring out of the break onto the crown
  const bm = V.brk[Math.floor(V.brk.length / 2)];
  A.splashUp(C, [hit[0] + 4, hit[1] + 4], 74, { lean: 0.9, fingers: 4, spray: 10, spread: 2.0, heart: 0.2, col: { body: '#f0902a', core: '#fff2c0', shade: '#a8480e', edge: '#4a1804' } });
  SH.filter((_, i) => !(i % 2)).forEach(([dx, dy, an, L, v]) => A.glassShard(C, [hit[0] + dx, hit[1] + dy], an, L, { v }));
  for (const dy of [150, 250]) { const q = A.frontAt(F, hit[1] + dy); if (q) A.fireDrop(C, [q.p[0] - 34, q.p[1] + 30], 6, [0, 1], 40); }
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `fire hit ${hit.map(Math.round)} brk ${bm.map(Math.round)} mouth ${V.mouth.map(Math.round)}\n`);
  return C.svg();
};
