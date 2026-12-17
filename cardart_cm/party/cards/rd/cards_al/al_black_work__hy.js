'use strict';
// Death's Head (al_black_work): the Black Work, the blackening. Chain: the alchemist, close, head bowed, holds a
// death's head on his fist at his chest, turned to face the foe -> out of its eye sockets pours a black, violet-lit
// smoke of the void, rolling across to the dripping foe at right -> where it touches, the water running down the foe
// turns black as ink (black runs above, still blue-silver below) (Deal 4; turn all Water on the target into Void).
// Stance THINK (2nd and last; Tasting Spoon is the first): chest-up close, head bowed; near forearm level across the
// chest, the skull on the fist; far arm low out of the frame.
// Anchors: his near fist is solved to a point ahead of his chest; the skull (library cut-out, flipped to face right; its
// hole patched with a dark inside) is pinned FROM the fist: its jaw's underside, image (260, 820), sits on the fist's
// top; its sockets, image (110, 360) and (330, 350), are where the smoke starts; the smoke ends on the foe's measured
// front edge at its chest (frontAt); the black runs start on that edge.
// Layers: the foe -> its water (blue runs low) -> the black runs above -> foe eyes -> the alchemist -> the skull's
// patched hole -> the skull -> his fist again under its jaw -> the smoke from the sockets -> foe eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_black_work', { land: [600, 160] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, S = require('../surf');
  const VOID = { col: '#3a2252', shade: '#06030a', op: 0.95, lit: '#c8a0f0' }, VOIDB = { body: '#24143a', shade: '#06030a', lit: '#b48ae8', ink: '#000000' };
  const WET = { body: '#6a8ea8', core: '#e4f0f6', shade: '#1c3448', foam: '#cfe4f0' };
  const INKC = { body: '#140a1c', core: '#8a5ab8', shade: '#000000', foam: '#3a2050' };
  // ---- the foe at right, dripping wet
  const F = hy.foe(C, 'stand', { at: [930, 640], h: 520 });
  const hitY = F.chest[1] - 10, hq = A.frontAt(F, hitY), hit = hq ? hq.p : [F.chest[0] - 70, hitY];
  // the water on it: a bright wet sheen down its front edge and hood, and blue runs low down
  A.drench(C, F, [F.chest[0] + 10, hitY + 120], 170, { col: WET, runs: 4, drips: 1, film: 0 });
  A.onFoe(C, F, () => { const fr = []; for (let y = F.head[1] - 40; y < 600; y += 20) { const q = A.frontAt(F, y); if (q) fr.push([q.p[0] + 10, y]); }
    C.raw(`<path d="${smooth(fr, false, 0.5)}" stroke="#a8d0e8" stroke-width="10" fill="none" opacity="0.55" stroke-linecap="round"/><path d="${smooth(fr, false, 0.5)}" stroke="#eaf6ff" stroke-width="3" fill="none" opacity="0.8" stroke-dasharray="40 12 18 10"/>`);
    // the blackening: where the void struck, the water has turned to ink: a ragged black blot spreading over the wet,
    // its edge lit violet where it eats into the water, ink runs from it down the cloak
    const bl = []; for (let i = 0; i < 16; i++) { const a2 = i / 16 * Math.PI * 2, rr = (64 + 14 * Math.sin(i * 2.3)) * (0.85 + r() * 0.3); bl.push([hit[0] + 50 + Math.cos(a2) * rr * 0.9, hit[1] + 20 + Math.sin(a2) * rr * 1.2]); }
    C.raw(`<path d="${smooth(bl, true, 0.5)}" fill="none" stroke="#b088e0" stroke-width="16" opacity="0.7" filter="${A.blurF(C, 6)}"/><path d="${smooth(bl, true, 0.5)}" fill="#05020a"/><path d="${smooth(bl.slice(10, 15), false, 0.5)}" stroke="#d8c0ff" stroke-width="2" fill="none" opacity="0.7"/>`);
    for (let k = 0; k < 5; k++) { const x = hit[0] + 10 + k * 22 + r() * 8, y0 = hit[1] + 70 + r() * 30, L = 80 + r() * 120; A.run(C, [x, y0], L, 4 + r() * 3, { body: '#120818', core: '#b088e0', shade: '#000' }); } });
  A.foeEyes(C, F);
  // ---- the alchemist, chest-up, head bowed over the skull
  const scale = 1.62, o = { at: [300, 690], scale, hide: ['flask'], hand: 'hand_n' };
  const base = { head: 18, torso: 4 };
  const sh = A.hero(C, base, o).J('upperarm_n');
  const bf = A.reach(C, base, 'f', [o.at[0] + 10, o.at[1] + 40], o, { ua: [-180, 180, 8], fa: [-150, 150, 8] });
  const bn = A.reach(C, bf.pose, 'n', [sh[0] + 170, sh[1] + 160], Object.assign({ bend: [-160, -40] }, o), { ua: [-180, 180, 4], fa: [-170, 60, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  // ---- the skull, flipped to face the foe, its jaw on his fist
  const sk = 0.25, jaw = [260, 820], cp = [nf[0] + 4, nf[1] - 12];
  // its cranial hole (image (560, 290)) patched: the dark inside of the skull behind it
  A.inImg(C, jaw, cp, -4, sk, C2 => C2.raw(`<ellipse cx="560" cy="292" rx="66" ry="58" fill="#1a120c"/>`), true);
  A.pin(C, 'al_black_work', jaw, cp, -4, sk, { flip: true });
  require('../rig').rigFig(C, 'alchemist', bn.pose, { at: o.at, scale, rot: C.tilt, hide: o.hide, only: ['hand_n'] });
  const sockA = A.at(jaw, cp, -4, sk, true)([110, 360]), sockB = A.at(jaw, cp, -4, sk, true)([330, 350]);
  // ---- the void pouring out of the sockets and rolling across to the foe's front
  const mid = [(sockA[0] + hit[0]) / 2, Math.min(sockA[1], hit[1]) - 40];
  S.smoke(C, [sockA, [sockA[0] + 50, sockA[1] - 14], mid, [hit[0] - 40, hit[1] - 6], hit], 46, VOID);
  S.smoke(C, [sockB, [sockB[0] + 40, sockB[1] + 16], [mid[0] + 20, mid[1] + 50], [hit[0] - 30, hit[1] + 30]], 34, VOID);
  S.smoke(C, [[sockA[0] + 20, sockA[1] - 6], [mid[0] - 40, mid[1] + 10], [mid[0] + 60, mid[1] + 16], [hit[0] - 20, hit[1]]], 70, Object.assign({}, VOID, { op: 0.95 }));
  // the smoke's dark heart at each socket, so it plainly comes out of them
  for (const q of [sockA, sockB]) C.raw(`<ellipse cx="${f(q[0] + 4)}" cy="${f(q[1])}" rx="11" ry="9" fill="#06030a" opacity="0.9"/>`);
  A.foeEyes(C, F);
  require('fs').appendFileSync(dbg, `black bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} sockA ${sockA.map(Math.round)} hit ${hit.map(Math.round)}\n`);
  return C.svg();
};
