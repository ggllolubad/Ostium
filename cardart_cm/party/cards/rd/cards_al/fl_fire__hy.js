'use strict';
// Fire Flask. Chain (close crop on the foe's head): the alchemist's amber flask -> strikes the crown of the foe's hood
// -> the glass bursts (the neck and shoulder still whole, the body gone in flying amber shards) -> the oil in it is
// thrown up and over the hood alight, and runs burning down the front of the hood (Apply 4 Fire).
// Stance: none (a close crop on the foe, no figure; the flask is the card's thing).
// 3D: the foe faces left (toward the heroes, off the frame); the flask came from the left, travelling right and a
// little down, and struck the front of the hood near its crown; the oil carries on forward over the crown and splashes
// back up and out from the strike.
// Anchors: the hood's measured drawn front edge (frontAt) at the strike height; the flask's broken front sits on that
// point along the line of flight; the burning sheet is laid on the foe's own outline (onFoe) from the strike; the runs
// start on its lower edge; each flame stands on the oil.
// Layers: backdrop -> warm glow behind the hood -> the foe -> the burning sheet on the hood (clipped to it) -> the runs
// -> the flames on the hood -> the foe's eyes again -> the shards behind -> the flask's rear half -> the burst of oil
// out of it -> the shards in front -> embers.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, poly, smooth, INK } = K;
const OIL = { body: '#e0781c', core: '#fff0b0', shade: '#7a2a06', foam: '#ffd27a' };
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('fl_fire', { land: [560, 200] });
  P.inkDefs(C);
  // warm light behind the hood so the dark foe stands off the fire palette
  C.raw(`<circle cx="600" cy="200" r="300" fill="${C.rad('rgba(255,150,60,0.32)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  const F = hy.foe(C, 'stand', { at: [680, 1210], h: 1000 });
  // the strike: the hood's front edge just below its crown
  const S = A.frontAt(F, 236), hit = S.p, nrm = S.n, dir = [0.8, 0.6];   // dir: the flask's line of flight
  // the burning oil laid over the hood from the strike, over the crown and down the front (clipped to the hood)
  // the glaze: oil spread from the strike over the crown and down the front of the hood (clipped to the hood): bright
  // and thick at the strike, darker and thinner away from it; its lower edge wanders
  const crownY = x => { let yt = Infinity; for (const p of A.edgePts(F.outline)) if (Math.abs(p[0] - x) < 5 && p[1] < F.head[1]) yt = Math.min(yt, p[1]); return yt; };
  const glazeLo = [];
  for (let x = hit[0] + 150; x >= hit[0] - 40; x -= 14) glazeLo.push([x, Math.min(crownY(x) + 30 + 12 * Math.sin(x * 0.09), hit[1] + 34)]);
  A.onFoe(C, F, () => {
    const d = smooth([[hit[0] - 40, hit[1] - 240], [hit[0] + 200, hit[1] - 240], ...glazeLo], true, 0.6);
    const gid = 'og' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${g(hit[0])}" cy="${g(hit[1])}" r="220"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.3" stop-color="#ec8a24"/><stop offset="1" stop-color="#8a3008"/></radialGradient>`);
    // a thin wet film only: the oil's lit edge along the crown, the dark hood still showing under it
    C.raw(`<path d="${d}" fill="url(#${gid})" opacity="0.32"/>`);
    C.raw(`<path d="${smooth([[hit[0] + 14, hit[1] - 30], [hit[0] + 50, crownY(hit[0] + 50) + 14], [hit[0] + 110, crownY(hit[0] + 110) + 12]], false, 0.8)}" stroke="#fffbe0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  });
  // runs of burning oil down the front of the hood, from the sheet's lower edge
  for (const [dx, W, H] of [[26, 84, 170], [84, 74, 150], [128, 48, 92]]) A.fireO(C, [hit[0] + dx, crownY(hit[0] + dx) + 14], W, H, { n: 3, smoke: 0, embers: 1 });
  // the hood's crown again over the flames' roots: its dark edge, and the oil on it catching the fire
  const crn = A.edgePts(F.outline).filter(q => q[1] < hit[1] + 50 && q[0] > hit[0] - 30 && q[0] < hit[0] + 175).sort((p, q) => p[0] - q[0]);
  // the hood under the flames: its own dark again over the fire's glow (the flames rise from the crown, not in front of the face)
  const DK = require('../kit').DK, Dc = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.1), lowC = crn.map(q => [q[0], q[1] + 5]);
  A.onFoe(C, F, () => C.raw(`<path d="${smooth([...lowC, [lowC[lowC.length - 1][0] + 60, lowC[lowC.length - 1][1] + 300], [lowC[0][0] - 60, lowC[0][1] + 300]], true, 0.5)}" fill="${Dc}" opacity="0.8"/>`));
  C.raw(`<path d="${smooth(crn, false, 0.6)}" fill="none" stroke="#1a0c06" stroke-width="4" stroke-linecap="round"/>`);
  C.raw(`<path d="${smooth(crn.map(q => [q[0], q[1] - 3]), false, 0.6)}" fill="none" stroke="#ffd27a" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`);
  // the oil running burning down the front of the hood from the strike
  for (const [dy, len, w] of [[24, 110, 7], [80, 60, 6]]) { const q = A.frontAt(F, hit[1] + dy).p; A.run(C, [q[0] + 7, q[1]], len, w, OIL); }
  A.foeEyes(C, F);
  // ---- the flask: the game's Fire Flask, its neck trailing back along the line of flight, the body burst against the
  // hood: the neck, shoulder and label still whole above a jagged break, the lower body (with the oil) gone in shards
  const ID = 'fl_fire', s = 0.22, a = Math.atan2(-dir[0], dir[1]) * 180 / Math.PI;   // image down (mouth -> foot) along the flight
  const brk = A.jagLine(C, [-20, 872], [584, 858], 7, 30);   // the break across the body, image px
  const keep = [[-20, -20], [584, -20], ...brk.slice().reverse()];
  // pin the image so the break's middle lies on the strike
  const ipB = [282, 868], cpB = [hit[0] - dir[0] * 6, hit[1] - dir[1] * 6];
  const AT = A.at(ipB, cpB, a, s);
  // the shards: pieces of the lower body thrown out from the strike (each its own piece of the image, glass edges)
  const pcs = [[[40, 880], [190, 870], [170, 990], [70, 960]], [[200, 880], [360, 875], [330, 1000], [220, 990]], [[370, 880], [530, 870], [500, 980], [390, 1000]], [[120, 990], [300, 1000], [260, 1068], [140, 1060]], [[310, 1000], [470, 990], [420, 1065]]];
  const fly = [[-70, -120, -40], [30, -170, 70], [-120, 40, 120], [190, -60, -100], [-30, 110, 30]];
  const piece = (i) => { const pc = pcs[i], c = pc.reduce((m, q) => [m[0] + q[0] / pc.length, m[1] + q[1] / pc.length], [0, 0]), [dx, dy, rr] = fly[i];
    A.shard(C, ID, pc, c, [hit[0] + dx, hit[1] + dy], a + rr, s * 1.05, { body: '#b8d0a8', band: 4 }); };
  const glass = (i) => { const [dx, dy, rr] = fly[i], L = [34, 24, 30, 20, 22][i], W = [12, 9, 13, 8, 9][i];
    C.g(`translate(${g(hit[0] + dx * 0.8)},${g(hit[1] + dy * 0.8)}) rotate(${g(rr)})`, C2 => { const pp = [[-L, 0], [-L * 0.2, -W], [L, -W * 0.2], [L * 0.3, W * 0.8]];
      C2.raw(`<path d="${poly(pp)}" fill="#5a7a4a" fill-opacity="0.85" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${pp[0][0] + 3},${pp[0][1] - 1}L${pp[1][0]},${pp[1][1] + 1.5}L${pp[2][0] - 3},${pp[2][1]}" stroke="#f2fae8" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.9"/>`); }); };
  [0, 2, 4].forEach(glass);
  A.shard(C, ID, keep, ipB, cpB, a, s, { body: '#b8d0a8', band: 4 });
  // the oil thrown out of the broken body: up and back from the strike, beading, alight
  // the oil splashed back up out of the break: a low crown of burning tongues, and burning drops flung clear
  for (const [dx, dy, r] of [[-60, -110, 6], [-20, -150, 5], [40, -140, 4.5], [-90, -60, 4]]) A.fireDrop(C, [hit[0] + dx, hit[1] + dy], r, [dx / 100, dy / 100], 34);
  [1, 3].forEach(glass);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `fire hit ${hit.map(Math.round)} mouth ${AT([282, 0]).map(Math.round)}\n`);
  return C.svg();
};
