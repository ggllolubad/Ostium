'use strict';
// Blood Debt (exhaust set, Hexweaver, Pactbound; the token Bad Bargain puts in her deck: unplayable, costs 2 HP when
// drawn). Its own art, like Weld Burn: a close view of the price on the hero, no foe.
// Chain: the debt is a tally stick -> it is corded fast along the Pactbound's bandaged forearm, so she carries it ->
// its newest notch is cut and wet with her blood -> the blood runs off the notch down onto the bandage and soaks it,
// and a drop falls from under her wrist (it is paid in her blood whenever it comes round).
// Anchor: her near forearm (the rig's own forearm, its real edges measured with HX.forearm). The stick lies along the
// forearm's upper edge from near the elbow to the wrist; each turn of cord crosses from the stick's upper edge to the
// forearm's lower edge at a measured station; the blood runs from the newest notch over the forearm's measured edge.
// Layers: arm (upper arm, forearm, fist) -> the bandage's blood stain (clipped to the forearm) -> the stick -> the cords
// -> the blood in the notch and its run -> the falling drop.
const K = require('../r2kit'), P = require('../r2parts'), CK = require('../../card_kit'), Y = require('../parts_ey'), X = Y.HX, S = Y.S, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('blood_debt', { land: [640, 300] }); P.inkDefs(C); Y.defs(C);
  const G = require('./blood_debt_geom'), { arm, pose, o } = G;
  // the forearm's real edges, traced from its own pixels (trace/t_ey_debt_arm.py -> trace/ey__debt_arm.json)
  const TR = require('../../../../trace/ey__debt_arm.json'), n = TR.top.length, tOf = i => 0.04 + 0.96 * i / (n - 1);
  const edgeAt = (L, t) => { const k = Math.max(0, Math.min(n - 1.001, (t - 0.04) / 0.96 * (n - 1))), i = Math.floor(k), u = k - i; return Y.lerp(L[i], L[i + 1], u); };
  const top = t => edgeAt(TR.top, t), bot = t => edgeAt(TR.bot, t), across = (t, k) => Y.lerp(top(t), bot(t), k);
  // the light behind: a dim pool so the arm stands out
  C.raw(`<ellipse cx="600" cy="330" rx="420" ry="200" fill="${C.pal[3]}" opacity="0.18" filter="url(#eyb14)"/>`);
  X.draw(C, pose, o, { only: arm });
  // the bandage soaked under the newest notch: blood spread into the wraps on the forearm near the wrist, clipped to it
  { const cid = 'bd' + C.id_(), out = []; for (let i = 0; i <= 16; i++) out.push(top(0.2 + 0.72 * i / 16)); for (let i = 16; i >= 0; i--) out.push(bot(0.2 + 0.72 * i / 16));
    C.def(`<clipPath id="${cid}"><path d="${Y.D(out, true)}"/></clipPath>`); const c = across(0.8, 0.35), hh = Math.hypot(top(0.8)[0] - bot(0.8)[0], top(0.8)[1] - bot(0.8)[1]);
    C.raw(`<g clip-path="url(#${cid})"><path d="${Y.D(CK.blob(C.r, c, hh * 0.42, 12, 0.5, 1.3), true)}" fill="#7a0e08" opacity="0.5" filter="url(#eyb2)"/><path d="${Y.D(CK.blob(C.r, [c[0] + 4, c[1] + 6], hh * 0.22, 10, 0.4, 1.2), true)}" fill="#5a0604" opacity="0.55"/></g>`); }
  // the stick: corded along the top of the forearm from below the elbow to the wrist, its lower half lying on the arm
  const sa = across(0.2, 0.1), sb = across(0.95, 0.1), T = Y.tallyStick(C, sa, sb, 46, { notches: [0.12, 0.25, 0.37, 0.5, 0.62, 0.74, 0.84], seed: 9 });
  // the cords: three turns at each of two stations, from above the stick down round the underside of the forearm
  for (const t0 of [0.34, 0.7]) for (let k = 0; k < 3; k++) { const t = t0 + k * 0.03, ts = (t - 0.2) / 0.75, a = T.at(ts, 1.25), b = bot(t), m = Y.lerp(a, b, 0.5), u = [TR.W[0] - TR.E[0], TR.W[1] - TR.E[1]], ul = Math.hypot(...u);
    S.rope(C, [[a[0] - 2, a[1] - 2], [m[0] + u[0] / ul * 8, m[1] + u[1] / ul * 8], [b[0], b[1] + 3]], 9, { res: 6 }); }
  // the newest notch, wet: blood standing in its cut, a run from it down the stick's face and over onto the bandage
  const nb = T.notch(6), ts = 0.84;
  C.raw(`<path d="${Y.D([T.at(ts - 0.03, 1.02), nb, T.at(ts + 0.03, 1.02)], true)}" fill="#8a0e08" stroke="#3a0402" stroke-width="1.2"/><path d="M${f(nb[0] - 4)},${f(nb[1] - 7)}L${f(nb[0])},${f(nb[1] - 2)}" stroke="#f0a090" stroke-width="1.6"/>`);
  X.bloodRun(C, [nb, T.at(ts + 0.006, -0.3), T.at(ts - 0.004, -0.95), across(0.848, 0.28).map((v, j) => v + (j ? 0 : 3)), across(0.842, 0.55), across(0.852, 0.8)], 9, 5, { bead: false });
  X.bloodRun(C, [across(0.852, 0.78), across(0.86, 0.9), across(0.858, 1.0)], 5.5, 3, { bead: true });
  // and a drop falling from under the wrist
  const dp = bot(0.86); C.raw(`<path d="M${f(dp[0] + 2)},${f(dp[1] + 34)}c-7,10 -7,20 0,22c7,-2 7,-12 0,-22z" fill="#7a0e08" stroke="#2a0302" stroke-width="1.4"/><circle cx="${f(dp[0])}" cy="${f(dp[1] + 48)}" r="2" fill="#f4c0b0"/>`);
  if (DBG) { C.raw(`<path d="${Y.D(TR.top)}" stroke="#0f0" stroke-width="2" fill="none"/><path d="${Y.D(TR.bot)}" stroke="#f0f" stroke-width="2" fill="none"/>`); }
  return C.svg();
};
