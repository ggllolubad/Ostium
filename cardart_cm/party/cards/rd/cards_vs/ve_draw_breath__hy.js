'use strict';
// Draw Breath (Vessel, core). Chain: fire has caught on the Alchemist's sleeve -> the Vessel, close beside him, tips
// her head back and draws breath, her near palm raised and turned to him -> the in-breath is a draught: his flames lean
// off his arm toward her palm and one tongue is pulled away, thinning as it crosses -> it goes into her open
// palm, and the vermilion of her fingertips burns with it (she takes 1 stack of his largest course).
// Anchor: her near palm (rig hand frame, solved to chin height). The Alchemist is placed a measured gap from that palm;
// the fire stands on the outer edge of his drawn upper arm (measured from its polygon); the drawn tongue runs from the
// fire's crest to the palm's centre.
// Layers: him (mirrored, facing her) -> the char and the fire on his sleeve -> the drawn tongue -> her -> her palm's light and the
// lit fingertips.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG, { rigFig } = require('../rig');
module.exports = () => {
  const C = hy.card('ve_draw_breath', { land: [720, 330] }); P.inkDefs(C); V.defs(C);
  // her: chest-up, head tipped back for the in-breath; near palm up at chin height in front of her, fingers up
  const o = { at: [300, 690], scale: 1.95, rot: 0, hide: ['nimbus', 'sleeve_n', 'sleeve_f', 'forearm_f', 'hand_f'].concat(V.HIDE_STACKS.filter(k => k !== 'stack_fire')) };
  const base = { torso: -5, head: -12, upperarm_f: 10 };
  const bn = V.reachNat(base, o, 'n', [520, 250], -78, { uv: [0.35, 0], sh: [-170, 60], el: [-160, 160], maxBend: 40 });
  const pose = bn.pose; pose.sleeve_n = 0;
  const R0 = V.probe(pose, o), palm = R0.Hd('n', [0.35, 0]);
  // him: the Alchemist, mirrored to face her, chest-up, his head turned down from the fire on his sleeve
  const ao = { at: [1000, 760], scale: 1.7, mirror: true, hide: ['flask'] }, apose = { torso: 12, head: 12, upperarm_f: 125, forearm_f: -10 };
  const A0 = V.heroProbe('alchemist', apose, ao), pv = A0.J('upperarm_f');
  const ubb = A0.bbox('upperarm_f'), yS = ubb[1] + (ubb[3] - ubb[1]) * 0.42;
  // where it has caught: his upper arm's outer (her) edge, well down from the shoulder, clear of his face
  const sb = A0.pts('upperarm_f').filter(q => Math.abs(q[1] - yS) < 12).reduce((m, q) => (q[0] < m[0] ? q : m), [1e9, 0]);
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, d: bn.d, palm, sb }));
  const A = V.hero(C, 'alchemist', apose, ao);
  const sh = [sb[0] + 16, sb[1]];
  // where it has caught: the wool of his sleeve charred under the fire, its edge a broken ember line (clipped to him)
  { const mk = V.figMask(C, () => rigFig(C, 'alchemist', apose, Object.assign({}, ao, { only: ['upperarm_f', 'torso'] })));
    const r = C.r, cc = [sh[0] + 4, sh[1] + 12], blob = CK.blob(r, cc, 30, 12, 0.5, 0.7); C.raw(`<g mask="url(#${mk})"><path d="${V.D(CK.catmull(blob.concat([blob[0]]), 4), true)}" fill="${S.CHAR}" opacity="0.92"/>`); S.charOn(C, CK.catmull(blob.concat([blob[0]]), 4), 5, { inward: cc }); C.raw('</g>'); }
  // the fire on his sleeve leans to her palm and is drawn off it
  V.draught(C, [sh[0] + 6, sh[1] + 4], [palm[0] + 4, palm[1] + 2], 92, 132, { lean: 0.6, licks: 5, bow: -18 });
  const R = V.draw(C, pose, o);
  // her palm takes it: its light in the palm and on the vermilion of the fingertips, the fire seal on the hand lit
  V.light(C, palm, 64, '#ff8a3a', 0.6);
  for (const q of R.tips('n')) V.light(C, q, 16, '#ff8a3a', 0.7);
  { const q = R.J('stack_fire'); V.light(C, q, 22, '#ffb060', 0.8); }
  if (DBG) for (const q of [palm, sh]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="5" fill="#0ff"/>`);
  return C.svg();
};
