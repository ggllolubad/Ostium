'use strict';
// Cover the Fire (exhaust set, Vessel, Hearth). Chain: the fire lies low against the back of the hearth, a bed of
// embers -> the Hearth Vessel, standing at the hearth's side, lowers the fire cover over it by its strap handle: a
// pierced clay hood shaped as a quarter of a dome, whose flat back closes against the hearth's back wall -> under it
// the fire keeps: its light stands in the holes and spills from under the rim -> and so do the courses she holds: the
// bands on her lowering forearm stay lit (held stacks do not fade this round).
// Anchor: the hearth, built in one camera (parts_ey.cam3): its floor, its back wall, the embers against the wall and
// the hood (parts_ey.couvreFeu) above them, its back on the wall's plane. Her far hand is solved onto the hood's handle.
// Layers: the hearth floor and back wall -> her -> the embers and their light -> the hood -> her forearm and hand over
// the handle -> the lit bands.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_cover_the_fire', { land: [820, 420] }); P.inkDefs(C); Y.defs(C);
  const cam = Y.cam3({ o: [700, 566], s: 1.3, yaw: -34, pitch: 17 }), WX = 120, Rr = 104, lift = 34;
  const M = Y.couvreFeu(Y.blank(), cam, [WX, 0, 0], Rr, { lift });
  const grip = M.handle;
  const hands = { f: { view: 'back', sq: 0.66, curls: [0.95, 1.0, 1.05, 1.1], spread: 0, thumb: [0.3, 0.6], cdir: 1 }, n: { view: 'back', sq: 0.84, curls: [0.3, 0.32, 0.34, 0.36], spread: 0.04, thumb: [-0.5, 0.3] } };
  const o = { at: [392, 382], scale: 1.24, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands };
  const base = { torso: 22, head: 26 };
  const bf = Y.reachNat(base, o, 'f', [grip[0], grip[1] + 2], 70, { uv: [0.45, 0.04], sh: [-140, 60], el: [-150, 150], maxBend: 45 });
  const bn = Y.reach(bf.pose, o, 'n', [430, 470], { uv: [0.3, 0], sh: [-30, 80], el: [-60, 90] });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, grip }));
  const P3 = cam.P, poly3 = (Q, fill, w = 3, extra = '') => C.raw(`<path d="${Y.D(Q.map(P3), true)}" fill="${fill}" stroke="#140c08" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`);
  // the hearth floor: flagstones, the fire's light on them toward the wall
  const FL = [[-700, 0, -460], [WX, 0, -460], [WX, 0, 150], [-200, 0, 700], [-700, 0, 700]];
  const yFar = Math.min(P3([-700, 0, -460])[1], P3([WX, 0, -460])[1]); C.raw(`<g mask="url(#${require('../surf').fadeMask(C, yFar, 90)})">`);   // the far edge dissolves (Cole, 2026-12-17)
  poly3(FL, '#6e6a62');
  { let s2 = ''; for (const x of [-420, -300, -180, -60]) s2 += `M${f(P3([x, 0, -460])[0])},${f(P3([x, 0, -460])[1])}L${f(P3([x + 10, 0, 150])[0])},${f(P3([x + 10, 0, 150])[1])}`; for (const z of [-360, -250, -150, -60, 40]) s2 += `M${f(P3([-700, 0, z])[0])},${f(P3([-700, 0, z])[1])}L${f(P3([WX, 0, z])[0])},${f(P3([WX, 0, z])[1])}`;
    const fc = 'fc' + C.id_(), fg = 'fg' + C.id_(), a = P3([WX, 0, 150]), b = P3([-700, 0, -460]); C.def(`<clipPath id="${fc}"><path d="${Y.D(FL.map(P3), true)}"/></clipPath><linearGradient id="${fg}" gradientUnits="userSpaceOnUse" x1="${f(b[0])}" y1="${f(b[1])}" x2="${f(a[0] - 200)}" y2="${f(a[1] - 60)}"><stop offset="0" stop-color="#0c0a08" stop-opacity="0"/><stop offset="0.6" stop-color="#0c0a08" stop-opacity="0.3"/><stop offset="1" stop-color="#0c0a08" stop-opacity="0.92"/></linearGradient>`);
    C.raw(`<g clip-path="url(#${fc})"><path d="${s2}" stroke="#2a241e" stroke-width="2" opacity="0.7" fill="none"/><rect x="0" y="0" width="1120" height="612" fill="url(#${fg})"/></g>`); }
  C.raw('</g>');
  // the back wall: coursed stone, black with soot over the fire
  const WL = [[WX, 0, -460], [WX, 0, 150], [WX, 520, 150], [WX, 520, -460]];
  poly3(WL, '#5a564e');
  { const cid = 'cw' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Y.D(WL.map(P3), true)}"/></clipPath>`); let s2 = '', r = C.r;
    for (let k = 1; k < 14; k++) { const y = k * 38; s2 += `M${f(P3([WX, y, -460])[0])},${f(P3([WX, y, -460])[1])}L${f(P3([WX, y, 150])[0])},${f(P3([WX, y, 150])[1])}`; for (let j = 0; j < 12; j++) { const z = -460 + (j + (k % 2) * 0.5) * 56; s2 += `M${f(P3([WX, y, z])[0])},${f(P3([WX, y, z])[1])}L${f(P3([WX, y - 38, z])[0])},${f(P3([WX, y - 38, z])[1])}`; } }
    const sc = P3([WX, 120, 0]), gl = P3([WX, 30, 0]);
    C.raw(`<g clip-path="url(#${cid})"><path d="${s2}" stroke="#25211c" stroke-width="2.2" fill="none"/><ellipse cx="${f(sc[0])}" cy="${f(sc[1])}" rx="120" ry="190" fill="#120c08" opacity="0.75" filter="url(#eyb14)"/><ellipse cx="${f(gl[0])}" cy="${f(gl[1])}" rx="150" ry="90" fill="${S.EMBER}" opacity="0.45" filter="url(#eyb14)"/></g>`); }
  const R = Y.draw(C, pose, o);
  // the embers, heaped against the wall's foot, back ones first
  const coals = []; { const r = Y.blank().r; for (let k = 0; k < 34; k++) { const z = -88 + r() * 176, x = WX - 6 - r() * 86 * Math.sqrt(1 - Math.pow(z / 96, 2)), h = 6 + 18 * (1 - Math.abs(z) / 96) * ((x - WX + 92) / 92); coals.push([x, Math.max(4, h * r()), z]); } }
  coals.sort((a, b) => cam.depth(b) - cam.depth(a));
  { const g = P3([WX - 40, 8, 0]); C.raw(`<ellipse cx="${f(g[0])}" cy="${f(g[1])}" rx="170" ry="40" fill="${S.EMBER_HOT}" opacity="0.6" filter="url(#eyb14)"/>`); }
  for (const q of coals) S.ember(C, P3(q), 9 + 4 * (1 - cam.depth(q) / 200) * 0.6, { glow: false });
  // the light under the hood's rim, spilling on the floor and the embers, then the hood itself
  { const g = P3([WX - 60, lift * 0.5, 0]); C.raw(`<ellipse cx="${f(g[0])}" cy="${f(g[1])}" rx="150" ry="34" fill="${S.EMBER_HOT}" opacity="0.5" filter="url(#eyb14)"/>`); }
  const Cv = Y.couvreFeu(C, cam, [WX, 0, 0], Rr, { lift });
  Y.draw(C, pose, o, { only: ['forearm_f', 'hand_f'] });
  for (const k of ['toxin', 'water', 'lightning']) Y.band(C, R, 'f', k, { glow: 0.8 });
  if (DBG) for (const q of [grip, R.Hd('f', [0.45, 0.04]), Cv.front, Cv.crown]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
