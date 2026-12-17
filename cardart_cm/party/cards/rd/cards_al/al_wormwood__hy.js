'use strict';
// Wormwood. Chain: the alchemist holds a wooden cup of the bitter wormwood draught low in his near fist; he has dipped
// a sprig of the grey herb in it and, his far arm raised, flicks it at the foe the way a priest sprinkles holy water:
// the sprig's stems run through his fist (the cut ends stand out behind it), the leafy head fans forward and down,
// dripping -> the bitter drops fly in an arc off the leaf tips -> they land on the hex mark brushed on the foe's chest
// (a large violet spiral with a bar slashed through it: the target is hexed) -> each hits the stroke and hisses: the
// stroke is burnt black there, a little steam and smoke goes up off it, and the mark fades round the burns (Deal 2;
// Apply 2 Toxin, 2 more on a hexed foe; "cursed flesh drinks it gladly").
// Anchors: the far fist is solved onto a point up and forward of the far shoulder; the sprig's grip axis is the fist's
// own (across the measured forearm, elbow -> wrist), centred on the measured fist, so the stems pass through the
// fingers: stubs on one side, the head on the other; the drops start at the sprig's computed leaf tips and end on
// points OF the spiral's own stroke; the spiral is laid on the foe's measured chest, its size from the foe's drawn
// width there (A.frontAt both sides), and clipped to the foe; the near fist is solved onto a point in front of the hip
// and the cup is held in it by its stem (the narrowest row of the cut-out, measured), its mouth up.
// Layers: the foe -> the mark (clipped): glow, spiral, bar -> the burns and their ember edges -> eyes -> the
// alchemist -> the cup -> near fist over its stem -> the sprig's stubs and head -> far fist over the stems -> drips and
// flung drops -> the splashes on the mark -> steam and smoke off the burns.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_wormwood', { land: [820, 320] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F = hy.foe(C, 'stand', { at: [900, 612], h: 480 });
  // the mark: centred between the foe's drawn front and back edges at chest height, sized to that width
  const cy = F.chest[1] + 40, fr = A.frontAt(F, cy).p, bk = A.frontAt(F, cy, true).p, c0 = [(fr[0] + bk[0]) / 2 - 4, cy], Rm = Math.abs(bk[0] - fr[0]) * 0.46;
  const spiral = []; for (let i = 0; i <= 46; i++) { const t = i / 46, a = -Math.PI / 2 + t * Math.PI * 2 * 1.7, rr = Rm * (0.14 + 0.86 * t); spiral.push([c0[0] + Math.cos(a) * rr, c0[1] + Math.sin(a) * rr * 1.08]); }
  const bar = [[c0[0] - Rm * 0.95, c0[1] + Rm * 1.05], [c0[0] - Rm * 0.1, c0[1] + Rm * 0.1], [c0[0] + Rm * 0.95, c0[1] - Rm * 1.0]];
  const hitT = [0.8, 0.42], hits = hitT.map(t => spiral[Math.round(t * (spiral.length - 1))]);
  const VIO = '#a874dc';
  A.onFoe(C, F, () => {
    C.raw(`<path d="${A.DL(spiral, false)}" stroke="#b07ae0" stroke-width="30" fill="none" stroke-linecap="round" opacity="0.38" filter="url(#soft)"/>`);
    P.dry(C, spiral, 17, VIO, { dry: 0.2, body: true, op: 1, bristles: 5 });
    P.dry(C, bar, 11, VIO, { dry: 0.35, body: true, op: 1, bristles: 4 });
    // where each drop struck, the stroke is burnt black along a short length of the spiral, with a brown scorch
    // round it and a broken ember line at its edges; either side of the burn the paint has faded
    for (const t of hitT) { const k = Math.round(t * (spiral.length - 1)), seg = spiral.slice(Math.max(0, k - 2), Math.min(spiral.length, k + 3)), fade = spiral.slice(Math.max(0, k - 5), Math.min(spiral.length, k + 6));
      C.raw(`<path d="${A.DL(fade, false)}" stroke="#2a2030" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.45" filter="url(#soft)"/>`);
      C.raw(`<path d="${A.DL(seg, false)}" stroke="#4a2a1a" stroke-width="20" fill="none" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/>`); P.dry(C, seg, 9, '#0e0808', { dry: 0.2, body: true, op: 1, bristles: 4 });
      const NN = CK.normals(seg); for (const sd of [1, -1]) C.raw(`<path d="${A.DL(seg.map((q, i) => [q[0] + NN[i][0] * 7 * sd, q[1] + NN[i][1] * 7 * sd]), false)}" stroke="#d8782a" stroke-width="2.2" fill="none" stroke-dasharray="6 4 3 5" opacity="0.9"/>`); }
  });
  A.foeEyes(C, F);
  // the alchemist from the thighs up, upright
  const scale = 0.98, at = [226, 548], base = { torso: 2, head: 4 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), shF = R0.J('upperarm_f'), hip = R0.J('pelvis');
  // the far arm raised up and forward: the flick
  const bf = A.reach(C, base, 'f', [shF[0] + 120, shF[1] - 150], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [hip[0] + 96, hip[1] - 50], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n'), ff = R.fist('f');
  R.put();
  const H = A.hold(C, 'al_wormwood', [300, 800], [380, 120], [nf[0] + 2, nf[1] + 4], -90, 680 * 0.12);
  R.over(['hand_n']);
  // the sprig: its grip axis across the forearm; the head toward the foe side, the cut ends out the other side
  const th = R.fa('f'), gA = [th + 90, th - 90].reduce((b, a) => (Math.cos(a * Math.PI / 180) > Math.cos(b * Math.PI / 180) ? a : b)), gr = gA * Math.PI / 180, gu = [Math.cos(gr), Math.sin(gr)], gn = [-gu[1], gu[0]];
  // the cut stem ends standing out behind the fist: five stubs, slightly splayed, each with its pale cut face
  for (const [k, l] of [[-6, 30], [-2.5, 36], [1, 32], [4.5, 38], [8, 28]]) { const b = [ff[0] + gn[0] * k, ff[1] + gn[1] * k], e = [b[0] - gu[0] * l + gn[0] * k * 0.6, b[1] - gu[1] * l + gn[1] * k * 0.6];
    C.raw(`<path d="M${f(b[0])},${f(b[1])}L${f(e[0])},${f(e[1])}" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/><path d="M${f(b[0])},${f(b[1])}L${f(e[0])},${f(e[1])}" stroke="#6e7a54" stroke-width="3" stroke-linecap="round"/><circle cx="${f(e[0])}" cy="${f(e[1])}" r="2" fill="#d8dcb8"/>`); }
  const WB = A.wormwoodBunch(C, ff, gA, 1.25, { len: 150, binding: false });
  R.over(['hand_f']);
  // dripping: a drop hanging from each of the lower tips, two more falling below the head
  const DR = { body: '#8a9a7a', core: '#f0f4e8', shade: '#3a4630' };
  const low = WB.tips.slice().sort((a, b) => b[1] - a[1]);
  for (const q of low.slice(0, 3)) A.bead(C, [q[0], q[1] + 8], 5, [0, 1], DR);
  for (const [q, dy] of [[low[0], 40], [low[1], 66]]) A.bead(C, [q[0] + 4, q[1] + dy], 4, [0, 1], DR);
  // the flung drops: from three tips along the flick's arc onto the spiral's stroke where it burns
  const tipsFwd = WB.tips.slice().sort((a, b) => b[0] - a[0]);
  hits.forEach((h, k) => { const tp = tipsFwd[k], arc = t => [tp[0] + (h[0] - tp[0]) * t, tp[1] + (h[1] - tp[1]) * t - 80 * Math.sin(Math.PI * t) * (1 - t * 0.5)];
    const ds = [[[0.12, 5], [0.4, 6.5], [0.74, 4.5]], [[0.2, 4], [0.52, 6], [0.8, 3.5]]][k];
    for (const [t, rr] of ds) { const q = arc(t), q2 = arc(t + 0.03); A.bead(C, q, rr * 1.5, [q2[0] - q[0], q2[1] - q[1]], DR); }
    // where it lands: a splash of the draught on the burnt stroke, a few beads thrown back off it
    A.onFoe(C, F, () => { C.raw(`<path d="${A.DL(CK.blob(r, h, 8, 9, 0.6, 0.5, -0.5), true)}" fill="${DR.body}" stroke="${INK}" stroke-width="1.2" opacity="0.9"/><ellipse cx="${f(h[0] - 2)}" cy="${f(h[1] - 2)}" rx="2.4" ry="1.4" fill="${DR.core}"/>`); });
    for (let i = 0; i < 2; i++) A.bead(C, [h[0] - 12 - i * 10, h[1] - 10 - i * 8], 2.6, [-1, -0.6], DR); });
  // the hiss: off each burn a short spurt of white steam and a curl of smoke, thinning within ~150 px
  // (the smoke leans back off the mark, away from the drops, so the mark stays readable)
  hits.forEach((h, k) => { S.smoke(C, [[h[0] + 4, h[1] - 6], [h[0] + 20, h[1] - 40], [h[0] + 30, h[1] - 84], [h[0] + 52, h[1] - 120 - k * 14]], 12, { col: '#9a9088', shade: '#3a3430', op: 0.45 });
    P.puffs(C, [h[0] + 8, h[1] - 10], 30, { n: 2, w: 14, op: 0.55, drift: 0.5 }); });
  require('fs').appendFileSync(dbg, `wormwood bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} th ${th.toFixed(0)} gA ${gA.toFixed(0)} Rm ${Rm.toFixed(0)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
