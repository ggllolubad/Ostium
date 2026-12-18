'use strict';
// No Sanctuary. Stance TEAR (new): striding forward, near arm flung back low and straight past the hip (fist behind him
// at hip height), the torn charm garland streaming from it; far arm low forward for balance; bow hidden. Figure-left.
// Chain: the Pursuivant has ripped the garland of warding charms off a wayside shrine in one backhand pull -> the cord
// runs taut from his fist across in front of his near thigh toward the shrine; past the point where it snapped it whips
// loose -> charms (twig poppets, bones, little bags, bent nails, lead tokens) fly off it, their pale glow going out ->
// on the shrine's peg-rail only frayed stubs are left -> behind the shrine three foes flinch, arms up, heads turned,
// their pale ward-skins breaking off them in shards.
// 3D: shrine a stride ahead of him (centre): a square stone post, a niche block with a small pitched roof, a carved
// saint and a candle in the niche, a pegged charm-rail across the niche's top front under the eaves. Foes 2-4 steps beyond
// it, deeper (feet higher, smaller), spaced so none overlaps another. Light: the candle in the niche (land).
// Anchors: the cord from the MEASURED near fist; the far fist solved low; foes measured for ward shards.
// Layers: floor -> foes + ward shards -> shrine + rail -> flying charms -> him -> garland + strung charms -> fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_no_sanctuary', { land: [582, 318] });
  P.inkDefs(C);
  S.floorFade(C, 450, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 21; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  // ---- foes behind the shrine, flinching back from it, spaced apart
  // F2 deepest (middle, small, arm over its head); F1 nearest the shrine, recoiling, forearm thrown up before its eyes;
  // F3 turned away (facing right), hunched, hands to its head
  const FD = [['recoil', [878, 528], 290, 2, false, 'over'], ['recoil', [760, 556], 340, 1, false, 'shield'], ['cower', [990, 556], 320, 3, true, null]];
  for (const [pose, at, h, sd, flip, arm] of FD) { P.ground(C, at[0], 120, at[1] - 2, 0.35); const F = A.darkFoe(C, pose, { at, h, flip }), k = h / 420;
    if (arm) { const sh = [F.shoulder[0] + 6, F.shoulder[1] + 4];
      const el = arm === 'shield' ? [sh[0] - 46 * k, sh[1] - 6 * k] : [sh[0] - 30 * k, sh[1] - 50 * k], wr = arm === 'shield' ? [F.head[0] - 30 * k, F.head[1] - 34 * k] : [F.head[0] + 6 * k, F.top[1] - 16 * k];
      A.foeArm(C, sh, el, wr, 0.8 * k, { hand: 'open', dark: 0.55 }); }
    A.wardSkin(C, F, { amt: 0.35, seed: sd, dir: [0.6, -1], n: 9, k: 0.85, spread: 90 }); }
  // ---- the shrine
  const ink = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`, SD = [16, -9];   // the side faces recede up-right
  const box = (x0, x1, y0, y1, cf, cs, ct) => { C.raw(`<path d="${Dp([[x1, y1], [x1 + SD[0], y1 + SD[1]], [x1 + SD[0], y0 + SD[1]], [x1, y0]])}" fill="${cs}" ${ink}/>`);
    if (ct) C.raw(`<path d="${Dp([[x0, y0], [x0 + SD[0], y0 + SD[1]], [x1 + SD[0], y0 + SD[1]], [x1, y0]])}" fill="${ct}" ${ink}/>`);
    const gid = 'sg' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="${cf}"/><stop offset="1" stop-color="#4a463e"/></linearGradient>`);
    C.raw(`<path d="${Dp([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}" fill="url(#${gid})" ${ink}/>`); };
  P.ground(C, 590, 190, 600, 0.6);
  box(536, 630, 578, 604, '#8a8476', '#3e3a34', '#a49e8e');            // footing stone
  box(556, 612, 368, 580, '#8a8476', '#3a3630');                       // post
  for (const y of [430, 492, 540]) C.raw(`<path d="M558,${y}L610,${y + 2}" stroke="#3a362e" stroke-width="2" opacity="0.6"/>`);   // courses
  for (let i = 0; i < 14; i++) { const x = 560 + rnd() * 48, y = 380 + rnd() * 190; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + rnd() * 4)}" fill="#6a7a4a" opacity="0.5"/>`); }   // lichen
  box(508, 658, 252, 372, '#928c7c', '#3e3a34', '#aaa494');            // niche block
  // the niche: an arched recess, dark inside, a small carved saint and a candle stub
  C.raw(`<path d="M530,364L530,300Q530,268 583,266Q636,268 636,300L636,364Z" fill="#1a1410" ${ink}/><path d="M536,364L536,302Q537,276 583,274" stroke="#5a5448" stroke-width="5" fill="none" opacity="0.6"/>`);
  { const sx = 566; C.raw(`<path d="M${sx - 12},362L${sx - 14},318Q${sx - 12},300 ${sx},298Q${sx + 12},300 ${sx + 13},318L${sx + 12},362Z" fill="#6a6458" stroke="${INK}" stroke-width="2"/><path d="M${sx + 4},300Q${sx + 12},302 ${sx + 13},318L${sx + 12},362L${sx + 5},362Z" fill="#c8a870" opacity="0.6"/><circle cx="${sx}" cy="290" r="9" fill="#706a5c" stroke="${INK}" stroke-width="2"/><path d="M${sx + 2},282A9,9 0 0 1 ${sx + 8},294" stroke="#e0c080" stroke-width="2.4" fill="none"/><path d="M${sx - 13},286A14,14 0 0 1 ${sx + 13},286" stroke="#d8c078" stroke-width="2.4" fill="none" opacity="0.8"/><path d="M${sx - 6},320L${sx + 5},344M${sx + 6},322L${sx - 3},352" stroke="#6a6458" stroke-width="1.6"/>`); }
  C.raw(`<rect x="606" y="336" width="10" height="26" fill="#e4d8b8" stroke="${INK}" stroke-width="1.8"/><path d="M606,340Q604,348 607,352" stroke="#f4ecd4" stroke-width="2" fill="none"/>`);
  C.raw(`<circle cx="611" cy="322" r="26" fill="#ffb050" opacity="0.35" filter="url(#soft)"/>`); AL.fireO(C, [611, 336], 9, 20, { n: 1, smoke: 0, embers: 0 }); C.raw(`<ellipse cx="611" cy="328" rx="2.4" ry="5" fill="#fff4c8"/>`);
  // the roof: two shingled slopes on a ridge running back, eaves overhanging the niche
  { const L = [494, 262], T = [583, 196], Rr = [672, 262], B = [SD[0] * 2, SD[1] * 2];
    C.raw(`<path d="${Dp([T, [T[0] + B[0], T[1] + B[1]], [Rr[0] + B[0], Rr[1] + B[1]], Rr])}" fill="#3a2a1e" ${ink}/>`);
    C.raw(`<path d="${Dp([L, T, Rr, [Rr[0], Rr[1] + 9], T.map((v, i) => v + [0, 9][i]), [L[0], L[1] + 9]])}" fill="#5a4030" ${ink}/>`);
    for (let i = 1; i < 6; i++) { const t = i / 6; C.raw(`<path d="M${f(L[0] + (T[0] - L[0]) * t)},${f(L[1] + (T[1] - L[1]) * t)}l${f(B[0])},${f(B[1])}M${f(Rr[0] + (T[0] - Rr[0]) * t)},${f(Rr[1] + (T[1] - Rr[1]) * t)}l${f(B[0])},${f(B[1])}" stroke="#1e1610" stroke-width="1.6" opacity="0.7"/>`); }
    C.raw(`<path d="M${f(L[0])},${f(L[1])}L${f(T[0])},${f(T[1])}" stroke="#d8b888" stroke-width="2" opacity="0.7"/>`);
    C.raw(`<path d="M${T[0]},${T[1] - 2}L${T[0]},${T[1] - 26}M${T[0] - 9},${T[1] - 18}L${T[0] + 9},${T[1] - 18}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${T[0]},${T[1] - 2}L${T[0]},${T[1] - 26}M${T[0] - 9},${T[1] - 18}L${T[0] + 9},${T[1] - 18}" stroke="#8a8476" stroke-width="3" stroke-linecap="round"/>`); }
  // the charm-rail: a pegged wooden rail across the niche's top front, under the eaves; frayed cord stubs on its pegs,
  // one medal still hanging at its far end
  A.fbar(C, [[504, 278], [662, 280]], 13, { pal: A.PAL.wood, t: 4, grain: 4, seed: 7 });
  const pegs = [[520, 280], [560, 281], [600, 281], [640, 282]];
  for (const [i, q] of pegs.entries()) { C.raw(`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#4a3220" stroke="${INK}" stroke-width="2"/>`);
    if (i > 0 && i < 3) A.cord(C, [q, [q[0] + 1, q[1] + 7], [q[0] - 1, q[1] + 11]], { w: 2.6, fray: true }); }
  A.cord(C, [pegs[3], [642, 292], [641, 300]], { w: 2.4 }); A.charm2(C, [641, 300], 4, 1.1, 'medal', { lit: 0.7 });
  // ---- him: striding at them, the near arm flung back past the hip
  const s = 0.74, o = { at: [228, 388], scale: s, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 8, head: -4, thigh_f: -26, shin_f: 12, thigh_n: 16 };
  const rn = A.reach(C, base, 'n', [228 - 180 * s, 388 - 40 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const rf = A.reach(C, rn.pose, 'f', [228 + 70 * s, 388 - 25 * s], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const R = A.hero(C, rf.pose, o);
  const fn = R.fist('n');
  // the garland: a heavy twisted cord strung with charms, rising from his fist (flung back past his hip) to the rail,
  // sagging a little under its charms; at the rail it has just torn off its first peg, the frayed end whipping up
  const tear0 = [512, 276], gar = A.curve([[fn[0] + 4, fn[1] + 2], [210, 352], [330, 334], [430, 306], [490, 286], tear0], 40);
  const glow = d => C.raw(`<path d="M${d.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#dce8f4" stroke-width="16" fill="none" opacity="0.2" filter="url(#soft)"/>`);
  // charms flying off near the tear, glow fading as they leave the shrine
  const fly = [['corn', [452, 206], -30, 1.5, 0.5], ['bell', [398, 236], 25, 1.4, 0.4], ['rag', [508, 178], 50, 1.3, 0.5], ['exvoto', [350, 212], -15, 1.4, 0.2], ['medal', [690, 300], 30, 1.3, 0.6]];
  for (const [t, p, a, k, l] of fly) { A.charm2(C, p, a, k, t, { lit: l }); C.raw(`<path d="M${f(p[0] + 8)},${f(p[1] + 30)}l${f(18 + rnd() * 10)},${f(10 + rnd() * 8)}" stroke="#e8dcc4" stroke-width="2" opacity="0.3" stroke-linecap="round"/>`); }
  R.put();
  glow(gar); S.rope(C, gar, 9, { col: '#c8a878', dark: '#4e3820', lite: '#ecd8aa' });
  { const e = tear0, tl = A.curve([e, [520, 262], [530, 252]], 6); S.rope(C, tl, 8, { col: '#c8a878', dark: '#4e3820', lite: '#ecd8aa' }); A.cord(C, [tl[tl.length - 2], tl[tl.length - 1]], { w: 4, fray: true }); }
  // the charms strung along it, each on a short tie, hanging (gravity down), heavier toward the shrine end
  const TY = ['medal', 'corn', 'rag', 'exvoto', 'bell', 'medal', 'corn', 'rag'];
  for (let i = 0; i < 7; i++) { const q = gar[6 + i * 4], k = 1.25 + i * 0.03; A.cord(C, [q, [q[0] + 1, q[1] + 6]], { w: 2 }); A.charm2(C, [q[0] + 1, q[1] + 6], (rnd() - 0.5) * 16, k, TY[i], { lit: 0.12 + i * 0.05 }); }
  R.over(['hand_n']);
  A.log('pv_no_sanctuary', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} fn ${fn.map(Math.round)} ff ${R.fist('f').map(Math.round)}`);
  return C.svg();
};
