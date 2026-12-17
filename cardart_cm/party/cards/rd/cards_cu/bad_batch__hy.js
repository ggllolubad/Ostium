'use strict';
// Bad Batch (curse token, Alchemist). Chain: a flask of his own brew has cracked in his hand -> green fume leaks from the
// crack -> it curls up over his fist and along his sleeve toward him -> he leans back from it, holding it off at arm's
// length (the batch is poisoning its maker). Close: from the hip up, no foe.
// Anchor: the near fist (solved); the flask hangs from it by the neck; the crack and the fume start on the flask's body.
// Layers: glow -> flask (under the fingers) -> him -> stain on the cuff -> crack -> fume up the sleeve.
const K = require('../r2kit'), S = require('../surf'), P = require('../r2parts'), A = require('../parts_al'), U = require('../parts_cu'), { hy } = K;
module.exports = () => {
  const C = hy.card('bad_batch', { land: [640, 420] });
  const o = { at: [320, 690], scale: 1.62, hide: ['flask'] };
  const base = { torso: -10, head: -24, upperarm_f: 120, forearm_f: 100 };
  const B = U.reachS(C, 'alchemist', base, o, 'n', [560, 372], { ua: [-110, -20, 3], fa: [-110, 0, 3], score: R => { const e = R.J('forearm_n'), h = R.J('hand_n'); return Math.max(0, h[1] - (e[1] - 50)) * 2; } });
  const R = A.hero(C, B.pose, o), fist = R.fist('n'), k = 1.6;
  const mouth = [fist[0] + 2, fist[1] - 2];
  C.glow(fist[0], fist[1] + 120, 230, '#9ab040', 0.32);
  A.flask(C, mouth, k, { liq: '#6e8a1e', level: mouth[1] + 44 * k, cork: true, a: 6 });
  R.put();
  // the crack across the flask's belly, and where the fume leaks from it
  const c0 = [mouth[0] - 26 * k, mouth[1] + 70 * k], c1 = [mouth[0] + 30 * k, mouth[1] + 84 * k];
  const cr = U.jag(C, c0, c1, 7, 7); U.crack(C, cr, { w: 3.4, branch: 4 });
  const src = cr[4];
  // fume: out of the crack, curling round the fist and climbing the forearm to the elbow and on toward his face
  const el = R.J('forearm_n'), sh = R.J('upperarm_n'), head = R.J('head');
  // the forearm's upper edge (elbow to fist), lifted clear so the arm itself stays in view under the fume
  const fa = [fist[0] - el[0], fist[1] - el[1]], fl = Math.hypot(...fa), nn = [fa[1] / fl, -fa[0] / fl], up = t => [el[0] + fa[0] * t + nn[0] * 34, el[1] + fa[1] * t + nn[1] * 34];
  A.billows(C, [[src[0] + 6, src[1] - 8], [src[0] + 26, src[1] - 46], up(1.0), up(0.66), up(0.33), up(0.02), [el[0] - 30, el[1] - 40]], 11, 24, { n: 11, op: 0.8, jit: 0.4 });
  S.smoke(C, [[el[0] - 30, el[1] - 50], [el[0] - 34, el[1] - 100], [head[0] + 50, head[1] + 30]], 18, { col: '#9aae3a', shade: '#3c4a1a', op: 0.4 });
  S.smoke(C, [[src[0] - 22, src[1] + 4], [src[0] - 46, src[1] - 20], [src[0] - 42, src[1] - 56]], 12, { col: '#9aae3a', shade: '#3c4a1a', op: 0.5 });
  // a bead of the batch weeping from the crack
  A.run(C, [cr[2][0], cr[2][1] + 2], 26, 6, '#7e9a24');
  console.error('  bad batch: fist', fist.map(Math.round), 'err', B.d.toFixed(1), JSON.stringify(B.pose), 'elbow', el.map(Math.round), 'sh', sh.map(Math.round), 'head', head.map(Math.round));
  return C.svg();
};
