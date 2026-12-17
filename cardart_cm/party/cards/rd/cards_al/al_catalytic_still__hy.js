'use strict';
// Catalytic Still, redo (al_catalytic_still). Chain: across the nave a foe striped in the six courses flares in a
// Conjunction -> its flare is the card's one light: the rays and the warm light on the copper come from it, and the
// still on the alchemist's back answers: its condenser coil, lit and fogged, runs a glowing catalyst down a copper
// drip-pipe drawn off its top turn and run forward along his side to a little tap in front of his chest -> a bright drop falls from the tap
// into the flask he holds up under it, which is filling with the glowing catalyst: a Steam Flask brewed (Rite: each
// Conjunction, Brew a Steam Flask). No dashed lines: the link is the flare's light and the stream of drops.
// Stance FLICK (2nd and last): from the knees up, side on, upright; near elbow at the hip, forearm forward, the flask
// held upright by its neck under the tap; far arm hidden behind him.
// Anchors: the coil and its outlet are the rig's own (measured off a gridded render of the rig at rest: coil centre
// (-102, -87) and outlet (-120, -23) from the pelvis, in rig units, mapped through the figure's scale and tilt); the
// drip-pipe starts on the coil's top turn (coil centre lifted 34 px) and runs forward, falling a little, to the tap
// 86 px ahead of the pelvis at the coil's height (as high as his near fist can hold a flask under it: the rig's hand
// reaches no lower than the hip, so the old outlet behind the hip is out of reach); the flask's mouth is set plumb under the tap; his near fist is solved onto the
// flask's neck; the drops fall plumb from the tap's mouth into the flask's mouth; the card's light sits on the burst.
// Layers: the foe -> its flare -> foe eyes -> the alchemist -> warm light and fog on the coil -> the drip-pipe and tap
// -> his near forearm again (over the pipe) -> the flask -> his near fist again (fingers round the neck) -> the drops
// -> the glow in the flask.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const floorY = 600, F0 = { at: [930, floorY + 10], h: 400 };
  const C = hy.card('al_catalytic_still', { land: [925, 330] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // the foe across the nave, bursting: its six courses thrown out of it at once
  P.ground(C, 940, 180, floorY + 4, 0.4);
  const F = hy.foe(C, 'stand', F0);
  const bc = [F.chest[0] + 6, F.chest[1] + 10];
  const COURSES = ['#ff7a20', '#8ad0f0', '#f0d020', '#2a6ad0', '#5ab030', '#9a40d0'];
  C.glow(bc[0], bc[1], 200, '#ffd090', 0.7);
  // the burst: tongues of flame in the six course colours thrown out of its chest, mostly outward and up, of uneven
  // length and curl (no even star), a white-hot heart, sparks
  // the Conjunction: the foe striped in the six courses, every stripe flaring out of its edges at once, a white-hot
  // flash at its heart
  { const xs = F.outline.map(q => q[0]), x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20, CC = [['#ff7a20', '#ffe0a0'], ['#8ad0f0', '#f0fbff'], ['#f0d020', '#fffbd0'], ['#2a6ad0', '#bcd8ff'], ['#5ab030', '#d8ffb0'], ['#9a40d0', '#ecc8ff']];
    A.onFoe(C, F, () => { CC.forEach(([c, hi], i) => { const y = F.head[1] + 70 + i * 46, d = `M${f(x0)},${f(y)}Q${f((x0 + x1) / 2)},${f(y + 16)} ${f(x1)},${f(y - 6)}`;
      C.raw(`<path d="${d}" stroke="${c}" stroke-width="30" fill="none" opacity="0.55" filter="${A.blurF(C, 8)}"/><path d="${d}" stroke="${c}" stroke-width="17" fill="none"/><path d="${d}" stroke="${hi}" stroke-width="5" fill="none" opacity="0.9"/>`); }); });
    CC.forEach(([c, hi], i) => { for (const back of [false, true]) { const q = A.frontAt(F, F.head[1] + 74 + i * 46, back); if (!q) continue;
      let rays = ''; for (let k = 0; k < 5; k++) { const a = Math.atan2(q.n[1], q.n[0]) + (k - 2) * 0.36, L = 26 + r() * 26; rays += `M${f(q.p[0] + Math.cos(a) * 6)},${f(q.p[1] + Math.sin(a) * 6)}L${f(q.p[0] + Math.cos(a) * L)},${f(q.p[1] + Math.sin(a) * L)}`; }
      C.raw(`<path d="${rays}" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity="0.85"/><path d="${rays}" stroke="${hi}" stroke-width="2" stroke-linecap="round"/>`); } });
    C.raw(`<circle cx="${f(bc[0])}" cy="${f(bc[1])}" r="70" fill="#fff8e8" opacity="0.85" filter="${A.blurF(C, 16)}"/><circle cx="${f(bc[0])}" cy="${f(bc[1])}" r="30" fill="#ffffff" opacity="0.9" filter="${A.blurF(C, 6)}"/>`); }
  for (let i = 0; i < 10; i++) { const a = -Math.PI + r() * Math.PI * 1.4, d = 90 + r() * 70; require('../surf').ember(C, [bc[0] + Math.cos(a) * d, bc[1] + Math.sin(a) * d], 3 + r() * 3); }
  A.foeEyes(C, F);
  // the alchemist, from the knees up, side on; the still on his back
  const scale = 1.1, at = [450, 425], tilt = C.tilt || 0, cs = Math.cos(tilt * Math.PI / 180), sn = Math.sin(tilt * Math.PI / 180);
  const rp = q => [at[0] + (q[0] * cs - q[1] * sn) * scale, at[1] + (q[0] * sn + q[1] * cs) * scale];
  const coil = rp([-102, -87]), outlet = rp([-120, -23]), tank = rp([-84, -200]), tap = [at[0] + 72, coil[1] - 38];
  const GOLD = { body: '#ffc860', core: '#fffbe8', shade: '#a8601a' };
  const kf = 1.45, tm = [tap[0] + 12, tap[1] + 20], fm = [tm[0], tm[1] + 26];
  const base = { head: 2 }, o = { at, scale, hide: ['flask', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' };
  const bn = A.reach(C, base, 'n', [fm[0] + 2, fm[1] + 30 * kf], Object.assign({ bend: [-150, -20] }, o), { ua: [-180, 180, 4], fa: [-170, 60, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  // the still in the flare's light: a warm wash on the tank and coil, the coil fogged and beaded with condensation
  C.glow(tank[0] + 20, tank[1], 120, '#ffd8a0', 0.4);
  C.glow(coil[0], coil[1], 70, '#fff0c8', 0.45);
  for (let j = 0; j < 16; j++) { const q = [coil[0] + (r() - 0.5) * 64, coil[1] + (r() - 0.5) * 74], rr = 2 + r() * 2.5; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="#e8f0f4" stroke="#5a6a74" stroke-width="0.8" opacity="0.85"/><circle cx="${f(q[0] - rr * 0.3)}" cy="${f(q[1] - rr * 0.3)}" r="${f(rr * 0.35)}" fill="#fff"/>`); }
  P.puffs(C, [coil[0] - 26, coil[1] - 30], 100, { n: 4, w: 30, op: 0.55, drift: -0.35 });
  // the drip-pipe: from the coil's outlet forward along his belt line to a little brass tap at his front
  const p0 = [coil[0] + 26, coil[1] - 48], pipe = [p0, [p0[0] + 50, p0[1] + 6], [tap[0] - 60, tap[1] + 2], [tap[0], tap[1]]];
  A.tube(C, pipe, 17, 16, { lx: 1, col: '#b8693a', dark: '#3a1a0c', lite: '#f6c08a' });
  for (const t of [0.35, 0.7]) { const q = A.lerp2(pipe[2], pipe[3], t); C.raw(`<path d="M${f(q[0] - 3)},${f(q[1] - 9)}l0,18" stroke="${INK}" stroke-width="5"/><path d="M${f(q[0] - 3)},${f(q[1] - 9)}l0,18" stroke="#6a4a2a" stroke-width="2.4"/>`); }
  // the tap: a brass elbow turning down, a key on top, its mouth just above the flask
  A.tube(C, [[tap[0] - 4, tap[1]], [tap[0] + 10, tap[1] + 4], tm], 22, 14, { lx: 1, col: '#c8a050', dark: '#4a3010', lite: '#fff0b0' });
  C.raw(`<path d="M${f(tap[0] + 4)},${f(tap[1] - 10)}l0,-16m-13,0l26,0" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${f(tap[0] + 4)},${f(tap[1] - 10)}l0,-16m-13,0l26,0" stroke="#e0b860" stroke-width="4.6" stroke-linecap="round"/>`);
  R.over(['forearm_n']);
  // the flask held up under the tap, filling with the glowing catalyst
  C.glow(fm[0], fm[1] + 76 * kf, 80, '#fff4d0', 0.55);
  A.flask(C, fm, kf, { liq: '#ffd070', level: fm[1] + 72 * kf, cork: false, tint: '#fff2d8' });
  // the catalyst glows: a bright core in the liquid
  C.raw(`<ellipse cx="${f(fm[0])}" cy="${f(fm[1] + 88 * kf)}" rx="${f(18 * kf)}" ry="${f(10 * kf)}" fill="#fffbe8" opacity="0.7" filter="${A.blurF(C, 5)}"/>`);
  require('../rig').rigFig(C, 'alchemist', bn.pose, { at, scale, rot: C.tilt, hide: o.hide, only: ['hand_n'] });   // no halo: its pale rim read as a loop over the flask
  // the drops: one swelling on the tap's mouth, one falling, one striking the surface with a ring
  A.bead(C, [tm[0], tm[1] + 6], 6.5, [0, 1], GOLD);
  A.bead(C, [tm[0], tm[1] + 20], 4.5, [0, 1], GOLD);
  C.glow(tm[0], tm[1] + 16, 22, '#fff2c0', 0.6);
  { const sy = fm[1] + 72 * kf; C.raw(`<ellipse cx="${f(fm[0])}" cy="${f(sy + 1)}" rx="9" ry="2.5" fill="none" stroke="#fffbe8" stroke-width="1.6" opacity="0.9"/>`); }
  require('fs').appendFileSync(dbg, `still bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} coil ${coil.map(Math.round)} outlet ${outlet.map(Math.round)} tap ${tap.map(Math.round)} mouth ${fm.map(Math.round)} bot ${Math.round(fm[1] + 108 * kf)} tilt ${tilt}\n`);
  return C.svg();
};
