'use strict';
// Lift (Vessel, Hearth). Redo 2. Chain: the Bulwark has gone down on one knee, slumped, his armour crusted with rime
// -> he holds his near arm out and down to her -> the Vessel, standing clear of him, takes his wrist in her near fist
// and hauls, leaning back against his weight (her whole figure turned back about the hips) -> the cold comes off him
// where she holds him: the rime creeps from his forearm over her fist and along the top of her forearm into her pale
// blue band, which lights (takes all of his largest course; he gains Block).
// Anchor: his wrist (the rig's hand_n joint, mirrored figure; his hand is hidden: it is inside her grip). Her near arm
// is solved straight from her shoulder so her fist's grip point lands on that wrist. The rime runs along the
// up-facing edges of each of his armour pieces (the run of each bone's drawn hull whose outward normal faces up), and
// on her the same way (her fist's and forearm's up-facing edges). Both figures at the same scale (house rule).
// Layers: the ground -> him -> the rime on his up-facing edges -> her (leaning back) -> her near hand again over his
// wrist (no second halo) -> the rime creeping on to her -> the lit band. Camera: kit zoom 1.18 on the grip.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), V = require('../parts_vs'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.VS_DBG;
module.exports = () => {
  const C = hy.card('ve_lift', { land: [560, 200], course: 'frost' }); P.inkDefs(C); V.defs(C);
  // the camera moved in on the grip (kit zoom: the ground behind stays); the grip at the middle of the card
  C.zoom = { z: 1.18, c: [480, 300], to: [560, 292] };
  // the Bulwark kneeling on his far knee, slumped, facing her (mirrored), his near arm held up to her
  const bo = { at: [720, 401], scale: 0.85, mirror: true, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f', 'hand_n'] };   // his near hand is inside her fist
  // slumped forward over his raised knee, helm bowed, the near arm held out and down to her, straight (forearm_n 100
  // is the mirrored rig's straight elbow, measured); the arm passes under the helm, so the visor stays clear
  const bp = { torso: 20, head: 15, thigh_n: -74, shin_n: 104, thigh_f: -14, shin_f: 96, upperarm_n: -94, forearm_n: 100 };
  const B0 = V.heroProbe('bulwark', bp, bo), wr = B0.J('hand_n'), el = B0.J('forearm_n');
  const fa = Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 180 / Math.PI;   // his forearm's direction on the card
  // the Vessel at the same scale, standing clear of him and leaning back (the whole figure turned back about her
  // hips, feet forward); her near arm straight from the shoulder to his wrist, the fist closed round it
  const o = { at: [380, 338], scale: 0.85, rot: -8, hide: ['nimbus', 'sleeve_n', 'sleeve_f', 'upperarm_f', 'forearm_f', 'hand_f'].concat(V.HIDE_STACKS), hands: { n: V.FIST } };
  const base = { torso: -6, head: 4 }, vsh = V.probe(base, o).J('upperarm_n'), aim = Math.atan2(wr[1] - vsh[1], wr[0] - vsh[0]) * 180 / Math.PI;
  const bn = V.reachNat(base, o, 'n', wr, aim, { uv: [0.45, 0.04], sh: [-180, 180], el: [-150, -90], maxBend: 30 });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ bp, pose, dn: bn.d, wr, el, fa }));
  P.ground(C, 560, 540, 600, 0.45);
  const B = V.hero(C, 'bulwark', bp, bo);
  // the rime: along the upper edge of each armour piece (the top chain of the bone's drawn outline), thinner on the
  // forearm's far end and gone from the wrist, where her hand has taken it
  const top = (bone, a = 0, b = 1, F = B) => { const h = V.hull(F.pts(bone)), c = h.reduce((s2, p) => [s2[0] + p[0] / h.length, s2[1] + p[1] / h.length], [0, 0]), n = h.length;
    // the hull's edges whose outward normal faces up (where frost settles); the longest run of them, in order
    const upE = h.map((p, i) => { const q = h[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(d[0], d[1]) || 1; let nn = [d[1] / l, -d[0] / l]; if ((m[0] - c[0]) * nn[0] + (m[1] - c[1]) * nn[1] < 0) nn = [-nn[0], -nn[1]]; return nn[1] < -0.3; });
    let best = [], i0 = upE.findIndex(v => !v); if (i0 < 0) i0 = 0;
    for (let k = 1, run = []; k <= n; k++) { const i = (i0 + k) % n; if (upE[i]) { if (!run.length) run.push(h[i]); run.push(h[(i + 1) % n]); if (run.length > best.length) best = run.slice(); } else run = []; }
    const ch = best[0][0] <= best[best.length - 1][0] ? best : best.slice().reverse();
    const L = []; let t = 0; for (let i = 0; i < ch.length; i++) { if (i) t += Math.hypot(ch[i][0] - ch[i - 1][0], ch[i][1] - ch[i - 1][1]); L.push(t); }
    const pts = []; for (let k = 0; k <= 12; k++) { const s2 = (a + (b - a) * k / 12) * t; let j = 0; while (j < L.length - 2 && L[j + 1] < s2) j++; const u = (s2 - L[j]) / ((L[j + 1] - L[j]) || 1); pts.push(V.lerp(ch[j], ch[j + 1], u)); }
    return pts; };
  const RIME = [['head', 0.05, 0.95, 11], ['bedroll', 0, 1, 10], ['torso', 0.3, 0.9, 10], ['upperarm_n', 0.1, 0.95, 10], ['forearm_n', 0.6, 1, 7], ['thigh_n', 0.1, 0.9, 10], ['foot_n', 0.1, 0.9, 6]];
  const chains = RIME.map(([b, a, c, w]) => [top(b, a, c), w]);
  for (const [pts, w] of chains) P.rime(C, pts, w);
  const R = V.draw(C, pose, o);
  V.draw(C, pose, o, { only: ['hand_n'], filter: undefined });   // no second halo over his forearm
  // the cold drawn off him: a thin thread of frost from his wrist, under her fist, along her forearm to the band
  const E = R.J('forearm_n'), W = R.J('hand_n'), bandC = V.lerp(E, W, 0.63);
  if (DBG) { for (const [pts] of chains) C.raw(`<path d="${V.D(pts)}" stroke="#0ff" stroke-width="2" fill="none"/>`); for (const q of [wr, el, bandC]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#f0f"/>`); }
  // the cold drawn off him: the rime creeps on from his forearm over the top of her fist and up her forearm's upper
  // edge (the top chain of her drawn forearm) to the band, which burns pale blue
  P.rime(C, top('forearm_n', 0.55, 0.85).concat(top('hand_n', 0.1, 0.9, R).reverse()), 6);
  P.rime(C, top('forearm_n', 0.35, 1, R), 6);
  V.band(C, R, 'n', 'water', { glow: 1.4 });   // the pale blue of the water band, lit
  return C.svg();
};
