'use strict';
// Quicklime. Chain: the foe stands soaked, its cloak running wet into the water it stands in -> the alchemist has
// lobbed the sack of burnt lime high at it, its neck come loose -> the lime pours out of the neck as the sack tumbles,
// a white cloud of dust with lumps dropping out of it -> where the lime meets the wet cloak it slakes and flares: fire
// and steam burst from the foe's soaked front (Deal 2, Apply Volatile Fire); 
// Anchors: the lime starts at the sack's neck (a point of the cut-out) and ends on a point of the foe's outline; the
// wet and its runs are clipped to the foe.
// Layers: foe -> the wet on it -> lime cloud -> the alchemist -> the sack -> the flare and its steam.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
const KK = require('../../card_kit');
module.exports = () => {
  const C = hy.card('al_quicklime', { land: [820, 320] });
  P.inkDefs(C);
  // the soaked foe: the wet the lime will slake in lies ON it, sheeting down its hood and cloak (clipped to the foe)
  const fx = 930, fy = 612;
  const F = hy.foe(C, 'recoil', { at: [fx, fy], h: 470 }), hit = [F.front[0] + 8, F.front[1] + 6];
  A.drench(C, F, [F.top[0], F.top[1] - 2], 210, { runs: 8, drips: 2, film: 0.36 });
  // the hero, his far arm high and forward after the lob, the near hand low
  const scale = 1.2, at = [190, 650], base = { torso: -6, head: -10 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const best = A.reach(C, base, 'f', [470, 200], o, { ua: [-180, 150, 4], fa: [-150, 40, 4] });
  const R = A.hero(C, best.pose, o), fist = R.fist('f');
  // the sack in flight, neck first toward the foe, tumbling; the way it came from his hand
  const id = 'al_quicklime', s = 0.2, sc = [640, 196], a = 112, W = A.at([470, 520], sc, a, s), neck = W([470, 30]);
  P.dry(C, A.arc([fist[0] + 26, fist[1] - 14], [sc[0] - 96, sc[1] - 30], 34, 6), 5, C.pal[3], { dry: 1, body: false, op: 0.45, bristles: 3 });
  for (const r of [118, 138]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = -2.6 + i * 0.12; pts.push([sc[0] + Math.cos(t) * r, sc[1] + Math.sin(t) * r * 0.8]); } P.dry(C, pts, 6, C.pal[3], { dry: 0.9, body: false, op: 0.45, bristles: 3 }); }
  // the lime: dust pouring from the neck, spreading and sinking as it goes, heaviest where it reaches the foe
  const path = A.arc(neck, hit, 16, 7);
  path.forEach((q, i) => { const t = i / (path.length - 1);
    for (let k = 0; k < 3; k++) { const c = [q[0] + (C.r() - 0.5) * 34 * t, q[1] + (C.r() - 0.3) * 30 * t], rr = 9 + 36 * t * (0.6 + C.r() * 0.5), d = KK.pathD(KK.blob(C.r, c, rr, 10, 0.3, 0.8), true);
      C.raw(`<path d="${d}" fill="#8a8478" opacity="0.38" transform="translate(3,${f(rr * 0.25)})" filter="url(#soft)"/><path d="${d}" fill="#f2efe6" opacity="${f(0.86 - t * 0.2)}" filter="url(#soft)"/>`); } });
  P.dry(C, path.slice(0, 5), 9, '#f8f6ee', { dry: 0.9, body: false, op: 0.75, bristles: 5 });
  // lumps of it dropping out of the cloud, each a different size: broken white stone, lit above and shaded under
  for (const [t, dy, r, an] of [[0.28, 26, 5, 20], [0.46, 44, 8, -30], [0.62, 30, 4, 60], [0.74, 62, 6.5, 10], [0.9, 50, 3.4, -50]]) { const q = path[Math.round(t * (path.length - 1))];
    P.at(C, [q[0], q[1] + dy], an, r / 8, C2 => C2.cel(poly([[-9, -4], [-2, -9], [8, -5], [9, 4], [1, 9], [-8, 5]]), '#f4f1e8', { w: 2, shadow: poly([[-12, 1], [12, -2], [12, 12], [-12, 12]]), sh: 'rgba(80,74,60,0.5)', hatch: 0, tone: 0.1, rough: false })); }
  R.put();
  A.pin(C, id, [470, 520], sc, a, s);
  // the painted mark on the sack is not part of this picture: the sacking carries on over it, in the sack's own colour
  K.lit(C, () => A.inImg(C, [470, 520], sc, a, s, C2 => { C2.raw(`<ellipse cx="466" cy="505" rx="150" ry="185" fill="#806c45" filter="url(#soft2)"/><ellipse cx="466" cy="505" rx="122" ry="158" fill="#836f47" filter="url(#soft)"/>`);
    for (const [x0, y0, x1, y1] of [[360, 420, 560, 404], [352, 500, 570, 486], [356, 580, 566, 566], [420, 380, 432, 650], [504, 376, 512, 646]]) C2.raw(`<path d="M${x0},${y0}Q${(x0 + x1) / 2 + 6},${(y0 + y1) / 2 + 8} ${x1},${y1}" stroke="#5e4f33" stroke-width="5" fill="none" opacity="0.28"/>`); }));
  // the loose neck: lime caked on its lip
  C.raw(`<path d="${KK.pathD(KK.blob(C.r, [neck[0] + 4, neck[1] + 2], 13, 9, 0.5, 0.8), true)}" fill="#f4f1e8" stroke="${INK}" stroke-width="1.8"/>`);
  // where it meets the soaked cloak it flares: fire up the front out of the slaking lime, steam with it; the lime itself
  // bursts on the foe in a lit, lumpy cloud
  C.glow(hit[0] + 20, hit[1] + 40, 120, '#fff0c0', 0.8);
  A.fire(C, [hit[0] + 34, hit[1] + 150], 122, 200, { n: 4, smoke: 0.3, drift: 0.25, embers: 14 });
  A.dustBurst(C, [hit[0] - 4, hit[1] - 8], 76, { n: 9, lean: [-18, -10] });
  P.puffs(C, [hit[0] + 30, hit[1] - 60], 150, { w: 36, n: 5, drift: -0.4, op: 0.6 });
  A.foeEyes(C, F);
  return C.svg();
};
