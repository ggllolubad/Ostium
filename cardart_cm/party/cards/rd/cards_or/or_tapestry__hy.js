'use strict';
// Tapestry. Chain: a tapestry hangs on the wall, and woven into it stand the foes, three hooded figures in dark wool ->
// one red weft thread runs through all three at the breast -> the Fatebinder, standing off to the left, draws that
// thread out of the weave -> where it runs, every woven foe is pulled apart along it, red wool spilling from the split
// (deal damage to every foe).
// Anchor: the tapestry's own paint (trace/or__or_tapestry.json: the green field inside its border, the rod's two ends,
// the hanging's left edge). The rod's ends rest on two pegs in the wall; the field is repainted on the card inside its
// traced outline (clip) and the three foes are woven in it standing on its lower edge; the thread runs at their
// measured breast height and leaves the hanging at the traced left edge at that height. Her near fist is solved
// (O.reach) to a point drawn back behind her hip; the thread runs taut from the exit to that fist.
// Layers: wall -> floor -> the tapestry (its cut-out) -> the field repainted (ground, warp, motif) -> the woven foes ->
// the splits along the thread and their red frays -> the thread across the field -> the pegs under the rod's ends ->
// the Fatebinder -> the thread from the exit to her fist -> her fist again over the thread.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_tapestry', F = O.feats(id);
  const C = hy.card(id, { land: [700, 200] }); P.inkDefs(C);
  const yb = 548, Lp = [700, 120];
  O.wall(C, yb, Lp, { lf: [700, 200], lr: 1000, dark: 0.82, warm: 0.2 });
  O.flags(C, yb, { vp: [560, -300], lp: [520, 600], lr: 520, col: '#605852', lop: 0.4 });
  // the tapestry on its two pegs
  const sc = 0.44, H = O.place(id, F.points.rodL, [478, 52], 0, sc);
  O.drawLit(C, H);
  const fld = F.regions.field.map(q => H.at(q)), fx0 = Math.min(...fld.map(q => q[0])), fx1 = Math.max(...fld.map(q => q[0])), fy0 = Math.min(...fld.map(q => q[1])), fy1 = Math.max(...fld.map(q => q[1]));
  // (the traced outline runs round the pale shape standing on the field's foot; the field itself is the box it spans)
  const fbox = [[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1]], cid = 'fd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${O.D(fbox, true)}"/></clipPath>`);
  // ---- the field repainted: green ground, a woven ground strip at the foot, a row of gold-thread roundels at the top
  const wv = O.weave(C, '#0a1408', 0.35, 4);
  C.raw(`<g clip-path="url(#${cid})"><rect x="${f(fx0 - 4)}" y="${f(fy0 - 4)}" width="${f(fx1 - fx0 + 8)}" height="${f(fy1 - fy0 + 8)}" fill="#2a4630"/>`);
  C.raw(`<rect x="${f(fx0 - 4)}" y="${f(fy1 - 34)}" width="${f(fx1 - fx0 + 8)}" height="40" fill="#5a4026"/>`);
  for (let k = 0; k < 7; k++) { const x = fx0 + (fx1 - fx0) * (k + 0.5) / 7; C.raw(`<circle cx="${f(x)}" cy="${f(fy0 + 20)}" r="7" fill="#b89440" stroke="#3a2a10" stroke-width="1.6"/>`); }
  // ---- the three woven foes, standing on the ground strip, facing left (toward her); dark indigo wool, a stitched
  // pale outline, pale wool eyes
  const fh = 300, feet = fy1 - 18, xs = [fx0 + 58, fx0 + 212, fx0 + 310], poses = ['stand', 'doubled', 'stand'], Fs = xs.map((x, i) => hy.foe(C, poses[i], { at: [x, feet], h: fh - (i === 1 ? 0 : 16), measure: true }));
  for (const Fm of Fs) { const d = smooth(Fm.outline, true, 0.75);
    if (Fm.cloak) { Fm.dress(C, { col: '#1e1a30', rim: '#c8b88a', lw: 2.4 }); continue; }   // woven: its folds in the thread's own pale colour
    C.raw(`<path d="${d}" fill="#1e1a30"/><path d="${d}" fill="none" stroke="#c8b88a" stroke-width="2.4" stroke-dasharray="5 3"/>`);
    for (const dx of [-11, 6]) C.raw(`<circle cx="${f(Fm.head[0] + dx * fh / 600 * 1.6)}" cy="${f(Fm.head[1] - 2)}" r="3.6" fill="#e8dcb8"/>`); }
  // the weave over everything in the field: warp lines running down, the cloth's crossing hatch
  for (let x = fx0; x < fx1; x += 5) C.raw(`<path d="M${f(x)},${f(fy0)}L${f(x)},${f(fy1)}" stroke="#000" stroke-width="1" opacity="0.14"/>`);
  C.raw(`<rect x="${f(fx0 - 4)}" y="${f(fy0 - 4)}" width="${f(fx1 - fx0 + 8)}" height="${f(fy1 - fy0 + 8)}" fill="${wv}"/>`);
  // ---- the red weft at the foes' breast height, being drawn out: the weave puckers toward it; along it every woven foe
  // is split, the split gaping, red wool spilling from it in loose strands
  const ty = Fs[1].chest[1] + 6, line = []; for (let k = 0; k <= 30; k++) { const x = fx1 - 6 - (fx1 - fx0 - 6) * k / 30; line.push([x, ty + Math.sin(k * 1.7) * 1.6]); }
  for (let x = fx0 + 12; x < fx1 - 8; x += 22) for (const s of [-1, 1]) C.raw(`<path d="M${f(x)},${f(ty + s * 28)}L${f(x - 9)},${f(ty + s * 6)}" stroke="#0a1008" stroke-width="2" opacity="0.4"/>`);
  for (const Fm of Fs) { const sp = O.spanAt(O.foePoly(Fm), ty); if (!sp) continue; const a = sp[0] + 2, b = sp[1] - 2, gap = [[a, ty - 2], [(a + b) / 2, ty - 9], [b, ty - 2], [b, ty + 2], [(a + b) / 2, ty + 10], [a, ty + 2]];
    C.raw(`<path d="${smooth(gap, true, 0.5)}" fill="#3a0606" stroke="#120202" stroke-width="1.6"/>`);
    for (let k = 0; k < 5; k++) { const x = a + (b - a) * (k + 0.5) / 5 + (C.r() - 0.5) * 6, L = 16 + C.r() * 26; O.thread(C, [[x, ty + 5], [x + (C.r() - 0.5) * 6, ty + 5 + L * 0.5], [x + (C.r() - 0.5) * 10, ty + 5 + L]], 2.6); } }
  C.raw('</g>');
  // the thread across the field (over the splits), then out through the border at the traced left edge
  const lft = F.lines.left.map(q => H.at(q)), ex = lft.reduce((m, q) => Math.abs(q[1] - ty) < Math.abs(m[1] - ty) ? q : m, lft[0]), exit = [ex[0] + 2, ty];
  O.thread(C, [...line, [fx0 - 2, ty], exit], 3.6);
  // the pegs under the rod's ends
  for (const q of [F.points.rodL, F.points.rodR]) { const p = H.at(q); P.peg(C, [p[0] + (q === F.points.rodL ? 8 : -8), p[1] + 9], 0.75); }
  // ---- the Fatebinder at the left, standing, her near arm drawn back past her hip with the thread's end in her fist
  const o = { cls: 'oracle_fatebinder', at: [250, 452], scale: 1.12, hide: ['hourglass', 'quill'], hand: 'hand_n' };
  const base = { torso: -6, head: 8, upperarm_f: 30, forearm_f: 10, hand_n: 0, hand_f: 0 };
  const tN = [150, 470];
  const bn = O.reach(C, base, 'n', tN, o, { ua: [-150, 90], fa: [-40, 88] }), R = O.hero(C, bn.pose, o), fist = R.fist('n');
  P.ground(C, 250, 130, 604, 0.5); R.put();
  O.thread(C, [exit, O.lerp(exit, fist, 0.5), [fist[0] + 4, fist[1] - 2]], 3.6);
  R.over(['hand_n'], true);
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_tp.txt', JSON.stringify({ fist, d: bn.d, pose: bn.pose, exit, fld: [fx0, fy0, fx1, fy1], ty }));
  C._R = R; return C.svg();
};
