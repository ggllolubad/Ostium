'use strict';
// Transmute (redo 2). Chain (wide): the foe is burning -> the alchemist has thrown a flask of the cold reagent and is
// already cocked back with a second -> the first has burst on the foe's chest: a crust of ice and rime spreading from
// the strike, the broken neck frozen in it -> on the side the frost has reached, the flames have turned to ice where
// they stood: the same tongues of flame, still standing up, now pale blue and see-through, rimed at their roots ->
// on the far side, where the frost has not reached yet, the fire still burns (Deal 3; turn Fire into Frost).
// Stance WINDUP (2nd and last; Superheat is the other): full figure; near arm cocked back over the shoulder with the
// second flask; far arm low and forward for balance.
// Anchors: the floor line; his feet measured onto it; the near fist solved to a point up and back from the near
// shoulder; the strike on the foe's measured front edge at the chest; each flame (ice or fire) stands on the foe's
// measured drawn outline (frontAt, front or back) and the rime follows the outline between them.
// Layers: backdrop -> floor (faded) -> the foe -> the far side's fire -> the ice crust and the flask's neck -> the ice
// flames and their rime -> the foe's eyes again -> the alchemist -> the second flask in his fist -> the fist again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
// fire recoloured as ice: the same shapes, its dark reds turned deep blue, its oranges and yellows pale blue and white
const ICE = [[/#5a1206|#5a1606|#6a1808/gi, '#1a3448'], [/#a02a0c|#b8360e|#c0400f/gi, '#3c6a8a'], [/#e2561a|#ee7a28|#ff8a30/gi, '#6fa2c2'],
  [/#ffa238|#ffb040/gi, '#9cc6dc'], [/#ffd27a|#ffd468|#ffe08a/gi, '#c4e2ee'], [/#ffe9a8|#fff4c0|#fff6d8|#fffdf0/gi, '#eaf7fb']];
module.exports = () => {
  const C = hy.card('al_transmute', { land: [760, 260] });
  P.inkDefs(C);
  const FL = 566;
  S.floorFade(C, FL, { col: '#2c3440', op: 0.75, band: 100 });
  P.ground(C, 800, 210, FL + 34, 0.55);
  const F = hy.foe(C, 'stand', { at: [800, FL + 40], h: 470 });
  const iceFire = (base, W, H) => { let s = A.FXR.fire(C.r, base, W, H, { n: 3, smoke: 0, embers: 0 }); for (const [a, b] of ICE) s = s.replace(a, b); C.raw(`<g opacity="0.94">${s}</g>`);
    // a hard catch-light down the lit side of the ice
    C.raw(`<path d="M${base[0] - W * 0.22},${base[1] - H * 0.12}Q${base[0] - W * 0.3},${base[1] - H * 0.45} ${base[0] - W * 0.08},${base[1] - H * 0.78}" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  };
  // the far side still burns
  const bk1 = A.frontAt(F, F.head[1] + 90, true).p, bk2 = A.frontAt(F, F.head[1] + 230, true).p;
  A.fireO(C, [bk1[0] - 16, bk1[1] + 12], 58, 130, { n: 3, smoke: 0, embers: 2 });
  A.fireO(C, [bk2[0] - 16, bk2[1] + 10], 54, 112, { n: 3, smoke: 0, embers: 2 });
  // the burst on the chest: a crust of ice spread from the strike (clipped to the cloak), the neck frozen in it
  const hit = A.frontAt(F, F.head[1] + 200).p, hc = [hit[0] + 34, hit[1]], crust = [];
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = (k % 2 ? 0.8 : 1) * (0.85 + C.r() * 0.3); crust.push([hc[0] + Math.cos(a) * 50 * r, hc[1] + Math.sin(a) * 40 * r]); }
  A.onFoe(C, F, () => S.iceFace(C, crust, { cracks: 5 }));
  A.inImg(C, [0, 0], [hc[0] - 10, hc[1] + 4], 160, 0.9, C2 => {
    C2.cel(poly([[0, -12], [30, -11], [40, -18], [52, -6], [46, 8], [30, 11], [0, 12]]), C.lin('#eef7fa', '#7aa0b4', 90), { w: 2.4, hatch: 0, rough: false });
    C2.cel(poly([[52, -13], [66, -13], [66, 13], [52, 13]]), '#8a6a4a', { w: 2.2, hatch: 0 });
    C2.raw(`<path d="M4,-5L34,-6" stroke="#ffffff" stroke-width="2.4" opacity="0.9"/>`);
  });
  // rime run up the front edge from the crust to the frozen flames
  const fr = [];
  for (let y = hc[1] - 44; y > F.head[1] + 130; y -= 26) fr.push(A.frontAt(F, y).p.map((v, i) => v + (i ? 0 : 6)));
  P.rime(C, fr, 9);
  // the flames on the near side, frozen where they stood
  const fs1 = A.frontAt(F, F.head[1] + 120).p, fs2 = A.frontAt(F, F.head[1] + 320).p;
  iceFire([fs1[0] + 30, fs1[1] + 14], 80, 170);
  iceFire([fs2[0] + 22, fs2[1] + 10], 58, 110);
  A.foeEyes(C, F);
  // the alchemist: full figure at the left, cocked back with the second flask, far arm low and forward
  const scale = 0.86, base = { newRest: true, torso: -8, head: -4 }, o0 = { scale, hide: ['flask'], hand: 'hand_n' };
  const Rp = A.hero(C, base, Object.assign({ at: [400, 400] }, o0)), sole = Math.max(Rp.bbox('shin_n')[3], Rp.bbox('shin_f')[3]);
  const o = Object.assign({ at: [270, 400 + FL + 36 - sole] }, o0), R0 = A.hero(C, base, o), hip = R0.J('pelvis'), hb = R0.bbox('head');
  const bf = A.reach(C, base, 'f', [hip[0] + 110, hip[1] - 60], o, { ua: [-120, 180, 6], fa: [-150, 60, 6] });
  const bn = A.reach(C, bf.pose, 'n', [hb[0] - 60, hb[1] + 40], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 180, 6], fa: [-170, 60, 6] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  P.ground(C, R.J('pelvis')[0], 200, FL + 34, 0.5);
  R.put();
  // the cocked arm is on his near side, in front of the tank on his back: drawn again over it
  R.over(['forearm_n']);
  // the second flask: the neck in his fist, its round body behind, the cold reagent pale blue in it
  A.flask(C, [nf[0] + 4, nf[1] - 4], 0.8, { liq: '#5aa8d8', level: nf[1] + 30, cork: true, a: 150 });
  R.over(['hand_n']);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `transmute bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
