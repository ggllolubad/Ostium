'use strict';
// Cauldron (al_prima_materia), redo. Chain: the alchemist stands behind his iron cauldron of prima materia (the grey
// first matter all six courses came from) and heaves his long paddle up out of it in both fists -> the paddle's blade
// comes up over the far rim and the grey matter flies off it as heavy ropes that stretch and break into drops (no
// single mass: nothing in it can read as a creature), while more of it hangs off the blade in drips back into the pot
// -> the ropes strike a foe striped in the six courses -> every stripe flares at once (Conjoin 1, plus 1 per course).
// Stance SWINGUP (2nd and last; Hurled Pitch is the first): leaning back a little, near fist low on the shaft at the
// chest, far fist higher up it, the paddle angled up and out toward the foe; here waist-up behind the cauldron.
// Anchors: the floor line y = 598; the cauldron's three legs stand on it, a small fire between them; the paddle's
// line runs from behind the near rim (its handle end hidden by the cauldron) up to the blade over the far rim; both
// fists are solved onto points of that line; the blade is built on the line's end; every rope of matter starts on a
// point of the blade's far edge and ends on the foe's drawn front edge (A.frontAt); the drips start on the blade's
// lower edge and fall plumb; the stripes are clipped to the foe's own outline.
// Layers: the foe -> its course stripes and flare (clipped to it) -> eyes -> the alchemist (the cauldron hides him
// below the chest) -> the paddle's shaft -> both fists over it -> the fire, legs and cauldron (body, ears, the
// churned matter inside) -> the blade, its coat of matter and the drips -> the flung ropes and drops -> their splats
// on the foe -> foe eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_prima_materia', { land: [760, 300] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const PASTE = { body: '#7c766a', core: '#c4bdae', shade: '#2e2a24' };
  // the foe, striped in the six courses, each stripe flaring
  P.ground(C, 900, 240, floorY + 4, 0.5);
  const F = hy.foe(C, 'recoil', { at: [920, 612], h: 500 });
  const xs = F.outline.map(q => q[0]), x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20;
  const COURSES = [['#ff7a20', '#ffe0a0'], ['#8ad0f0', '#f0fbff'], ['#f0d020', '#fffbd0'], ['#2a6ad0', '#bcd8ff'], ['#5ab030', '#d8ffb0'], ['#9a40d0', '#ecc8ff']];
  A.onFoe(C, F, () => { COURSES.forEach(([c, hi], i) => { const y = F.head[1] + 70 + i * 56, sag = 18, d = `M${f(x0)},${f(y)}Q${f((x0 + x1) / 2)},${f(y + sag)} ${f(x1)},${f(y - 6)}`;
    C.raw(`<path d="${d}" stroke="${c}" stroke-width="36" fill="none" opacity="0.55" filter="${A.blurF(C, 8)}"/><path d="${d}" stroke="${c}" stroke-width="20" fill="none"/><path d="${d}" stroke="${hi}" stroke-width="6" fill="none" opacity="0.9"/>`); }); });
  // the flare: each stripe bursts at the foe's front edge in its own colour
  COURSES.forEach(([c, hi], i) => { const y = F.head[1] + 70 + i * 56 + 4, q = A.frontAt(F, y); if (!q) return; C.glow(q.p[0], q.p[1], 46, c, 0.8);
    let rays = ''; for (let k = 0; k < 5; k++) { const a = Math.atan2(q.n[1], q.n[0]) + (k - 2) * 0.38, L = 22 + r() * 22; rays += `M${f(q.p[0] + Math.cos(a) * 6)},${f(q.p[1] + Math.sin(a) * 6)}L${f(q.p[0] + Math.cos(a) * L)},${f(q.p[1] + Math.sin(a) * L)}`; }
    C.raw(`<path d="${rays}" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity="0.8"/><path d="${rays}" stroke="${hi}" stroke-width="2" stroke-linecap="round"/>`); });
  A.foeEyes(C, F);
  // the cauldron's placement (drawn later): its body's base above the legs
  const cb = [400, floorY - 46];
  const CP = [[0, 46], [14, 94], [44, 128], [86, 136], [118, 124], [130, 116], [136, 120], [140, 124]];
  const cau0 = A.lathe(C, cb, CP, { draw: false, e: 0.26 }), M = cau0.top.c;
  // the paddle's line: from its handle end (behind the near rim) up to the blade's root over the far rim
  const Lo = [M[0] - 120, M[1] + 30], Bt = [M[0] + 150, M[1] - 190], pl = Math.hypot(Bt[0] - Lo[0], Bt[1] - Lo[1]), pd = [(Bt[0] - Lo[0]) / pl, (Bt[1] - Lo[1]) / pl], pn = [pd[1], -pd[0]];
  const onP = s0 => [Lo[0] + pd[0] * pl * s0, Lo[1] + pd[1] * pl * s0];
  // the alchemist behind it, waist up over the rim, leaning back a little; near fist low on the shaft, far fist high
  const scale = 1.15, at = [300, 560], base = { torso: -6, head: 2 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const tLo = onP(0.3), tHi = onP(0.62);
  const bn = A.reach(C, base, 'n', tLo, Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 120, 3], fa: [-170, 60, 3] });
  const bf = A.reach(C, bn.pose, 'f', tHi, o, { ua: [-150, 180, 3], fa: [-160, 60, 3] });
  const R = A.hero(C, bf.pose, o), nf = R.fist('n'), ff = R.fist('f');
  R.put();
  const WOOD = { lx: 1, col: '#8a5a30', dark: '#2a1608', lite: '#e0b07a', spec: '#fff0d8' };
  A.tube(C, [Lo, onP(0.5), Bt], 15, 14, WOOD);
  R.over(['hand_n', 'hand_f']);
  // the fire under it, between the legs, and the legs: three stubby iron feet
  A.fireO(C, [cb[0] + 6, floorY], 120, 70, { n: 4, smoke: 0, embers: 3 });
  const IRON = { lx: 1, col: '#3a3a3e', dark: '#0e0e10', lite: '#9a9aa4', spec: '#e8e8f0', e: 0.26, rimLit: '#c8c8d0', sp: 30, ks: 0.6 };
  for (const uu of [-0.7, 0.05, 0.75]) { const q = cau0.at(10, uu); A.tube(C, [q, [q[0] + uu * 14, floorY - 20], [q[0] + uu * 20, floorY + 2]], 18, 14, IRON); }
  // the cauldron: black iron, round-bellied, a thick lip; the grey matter heaving inside round the paddle
  const cau = A.lathe(C, cb, CP, Object.assign({ top: 'open', inside: '#6c6a64', w: 3.6 }, IRON));
  { const tc = cau.top, cid = 'cm' + C.id_(); C.def(`<clipPath id="${cid}"><ellipse cx="${f(tc.c[0])}" cy="${f(tc.c[1])}" rx="${f(tc.rx * 0.92)}" ry="${f(tc.ry * 0.88)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><ellipse cx="${f(tc.c[0] - 10)}" cy="${f(tc.c[1] - 4)}" rx="${f(tc.rx * 0.7)}" ry="${f(tc.ry * 0.6)}" fill="#a8a6a0" opacity="0.8" filter="${A.blurF(C, 6)}"/>`);
    for (let i = 0; i < 6; i++) { const q = [tc.c[0] + (r() - 0.5) * tc.rx * 1.4, tc.c[1] + (r() - 0.5) * tc.ry * 1.2], rr = 5 + r() * 9; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr)}" ry="${f(rr * 0.6)}" fill="#bcbab2" stroke="#3a3a36" stroke-width="1.6"/><path d="M${f(q[0] - rr * 0.5)},${f(q[1] - rr * 0.25)}q${f(rr * 0.4)},${f(-rr * 0.3)} ${f(rr * 0.8)},0" stroke="#f4f2ea" stroke-width="1.4" fill="none"/>`); }
    C.raw('</g>');
    // ears on the rim and the iron bail standing up behind
    for (const sd of [-1, 1]) { const q = cau.at(130, sd * 0.98); C.raw(`<circle cx="${f(q[0] + sd * 6)}" cy="${f(q[1])}" r="10" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${f(q[0] + sd * 6)}" cy="${f(q[1])}" r="10" fill="none" stroke="#5a5a60" stroke-width="3.5"/>`); } }
  // the blade: a broad oak paddle blade on the shaft's end, its face to us, rounded at the tip; the matter coats its
  // upper half and hangs off its lower edge in drips back into the cauldron
  const BL = 150, BW = 40, bp = (s0, k) => [Bt[0] + pd[0] * BL * s0 + pn[0] * k, Bt[1] + pd[1] * BL * s0 + pn[1] * k];
  const blade = [bp(-0.06, -10), bp(0.08, -BW * 0.86), bp(0.5, -BW), bp(0.9, -BW * 0.82), bp(1.0, -BW * 0.3), bp(1.0, BW * 0.3), bp(0.9, BW * 0.82), bp(0.5, BW), bp(0.08, BW * 0.86), bp(-0.06, 10)];
  { const bd = smooth(blade, true, 0.5), gi = 'pb' + C.id_(), q0 = bp(0.5, BW), q1 = bp(0.5, -BW);
    C.def(`<linearGradient id="${gi}" gradientUnits="userSpaceOnUse" x1="${f(q0[0])}" y1="${f(q0[1])}" x2="${f(q1[0])}" y2="${f(q1[1])}"><stop offset="0" stop-color="#e0b07a"/><stop offset="0.45" stop-color="#9a6838"/><stop offset="1" stop-color="#3a200c"/></linearGradient>`);
    C.raw(`<path d="${bd}" fill="url(#${gi})" stroke="${INK}" stroke-width="3.2"/>`);
    let gr = ''; for (let j = 0; j < 4; j++) { const k = -BW * 0.6 + j * BW * 0.4, a = bp(0.04, k * 0.9), b = bp(0.94, k); gr += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; }
    C.raw(`<path d="${gr}" stroke="#4a2a10" stroke-width="1.4" opacity="0.6"/>`); }
  // the coat of matter on the blade: lumpy, over its tip and down its lower (far) face, wet-lit
  { const cp = []; const NC = 16;
    for (let i = 0; i <= NC; i++) { const s0 = 0.5 + 0.56 * i / NC, k = BW * (s0 > 0.95 ? Math.max(0.1, 0.82 - (s0 - 0.95) * 7) : 0.95) + 5 + 6 * Math.abs(Math.sin(i * 1.7)); cp.push(bp(Math.min(s0, 1.06), k)); }
    for (let i = NC; i >= 0; i--) { const s0 = 0.42 + 0.64 * i / NC, k = -BW * (s0 > 0.95 ? Math.max(0.1, 0.82 - (s0 - 0.95) * 7) : 0.95) - 5 - 7 * Math.abs(Math.sin(i * 2.3)); cp.push(bp(Math.min(s0, 1.06), k)); }
    // its back edge across the blade: ragged, where the matter ends on the wood
    cp.push(bp(0.48, -BW * 0.3), bp(0.56, BW * 0.1), bp(0.5, BW * 0.6));
    C.raw(`<path d="${smooth(cp, true, 0.5)}" fill="${PASTE.body}" stroke="${INK}" stroke-width="2.8"/>`);
    for (const [s0, k, rr] of [[0.66, 12, 11], [0.82, -14, 13], [0.94, 10, 9], [0.74, -26, 8]]) { const q = bp(s0, k);
      C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr)}" ry="${f(rr * 0.75)}" fill="#8e887c" stroke="#3a362e" stroke-width="1.6"/><path d="M${f(q[0] - rr * 0.6)},${f(q[1] - rr * 0.2)}q${f(rr * 0.5)},${f(-rr * 0.6)} ${f(rr * 1.1)},${f(-rr * 0.3)}" stroke="#ece6d8" stroke-width="2" fill="none" stroke-linecap="round"/>`); } }
  // drips hanging plumb off the blade's lower edge, falling back into the cauldron
  for (const [s0, L] of [[0.62, 70], [0.8, 46], [0.45, 98]]) { const q = bp(s0, -BW * 0.95); A.stream(C, [q, [q[0] + 2, q[1] + L * 0.5], [q[0] + 4, q[1] + L]], 12, 6, { thick: true, twists: 1, breakAt: 0.72, beads: 2, col: PASTE }); }
  // the flung matter: a short sheet leaves the blade's tip and tears into tongues of uneven length; heavy blobs of
  // uneven size fly on ahead and beside it, falling as they go; two reach the foe and burst on it
  const tip = bp(1.04, 0), hitA = A.frontAt(F, F.chest[1] - 10), hitB = A.frontAt(F, F.chest[1] + 90);
  const path = [tip, [tip[0] + 50, tip[1] - 8], [(tip[0] + hitA.p[0]) / 2 + 10, (tip[1] + hitA.p[1]) / 2 - 24], [hitA.p[0] - 50, hitA.p[1] - 26], [hitA.p[0] - 8, hitA.p[1] - 6]];
  A.pitchSheet(C, path, 54, { tear: 0.42, ropes: 4, drips: 1, gobs: 3, w0: 0.8, col: { body: '#7c766a', core: '#ddd6c6', shade: '#2e2a24', foam: '#a8a294' } });
  for (const [tt, off, rr] of [[0.42, 52, 8], [0.6, 74, 6], [0.78, 104, 9]]) { const q = [tip[0] + (hitB.p[0] - tip[0]) * tt, tip[1] + (hitB.p[1] - tip[1]) * tt + off - 30]; A.bead(C, q, rr, [0.3, 1], PASTE); }
  // where it strikes: splats of matter on the cloak, a drip from each
  A.onFoe(C, F, () => { P.splat(C, [hitA.p[0] + 22, hitA.p[1] + 2], 40, PASTE.body); P.splat(C, [hitB.p[0] + 18, hitB.p[1] + 6], 28, PASTE.body); });
  A.bead(C, [hitA.p[0] + 10, hitA.p[1] + 50], 6, [0, 1], PASTE); A.bead(C, [hitB.p[0] + 6, hitB.p[1] + 44], 5, [0, 1], PASTE);
  A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `cauldron bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} M ${M.map(Math.round)} Bt ${Bt.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
