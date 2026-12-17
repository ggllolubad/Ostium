'use strict';
// Feretory (exhaust set, Vessel). Chain: what has burnt is kept as a relic: its grey ash lies in a feretory, a small
// gilt shrine made like a church (gabled scale-tiled roof, a ridge cresting, an arcade of rock-crystal windows) set on
// the altar stone -> the Vessel, behind the stone, steadies the shrine's end with her near hand and lifts its roof-lid
// by the front eave with her far hand -> in the ash one cinder still lives: its light and a thread of smoke rise out of
// the open shrine onto the wrist above it, where one band brightens (holds stacks, more with the exhausted pile).
// Gold: the feretory only (a holy thing).
// Anchor: the shrine, drawn as a solid in its own camera (parts_ey.feretory); her far hand is solved onto the lid's
// front eave (a measured point of the model under the lid's turn), her near hand onto the shrine's near top corner.
// Layers: her -> the altar stone (hides her below the waist) -> the shrine (its lid, inner walls, the ash and cinder,
// near walls) -> her hands again over the eave and the corner -> the smoke, the cinder's light, the lit band.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_feretory', { land: [700, 300] }); P.inkDefs(C); Y.defs(C);
  const yFar = 452, yNear = 540;
  const cam = Y.cam3({ o: [748, 530], s: 1.34, yaw: 24, pitch: 24 }), open = 34;
  // where the shrine's measured points fall (a dry run of the model on a scratch card)
  const M = Y.feretory(Y.blank(), cam, { open });
  const knob = M.finL;
  const hands = { n: { view: 'back', sq: 0.7, curls: [0.95, 1.0, 1.05, 1.1], spread: 0, thumb: [0.3, 0.6], cdir: 1 }, f: { view: 'back', sq: 0.84, curls: [0.3, 0.32, 0.34, 0.36], spread: 0.04, thumb: [-0.5, 0.3] } };
  const o = { at: [430, 492], scale: 1.4, rot: 0, hide: ['forearm_f', 'hand_f', 'nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands };
  // the far arm hangs at her side, its hand behind the altar stone; the near hand closes round the lid's orb finial
  const bf = Y.reach({ torso: 3, head: 12 }, o, 'f', [540, 600], { uv: [0.3, 0], sh: [-40, 90], el: [-90, 90] });
  const bn = Y.reachNat(bf.pose, o, 'n', [knob[0] - 2, knob[1] + 2], 30, { uv: [0.42, 0.04], sh: [-70, 60], el: [-150, 150], maxBend: 45 });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, knob }));
  const R = Y.draw(C, pose, o);
  S.slab(C, 90, 1040, yFar, yNear, { col: '#7d786e' });
  C.raw(`<ellipse cx="${f(M.foot[0] + 20)}" cy="${f(M.foot[1] + 6)}" rx="${f(150)}" ry="16" fill="#000" opacity="0.45" filter="url(#eyb6)"/>`);
  // what lies inside: the relic burnt to grey ash, heaped in the box; a charred knuckle of bone in it; one live cinder
  let cin;
  const inside = (C2, cm, { X, Z, yIn }) => { const r = C2.r, h = (x, z) => yIn + 23 + 10 * Math.exp(-Math.pow((x + 10) / 80, 2) - Math.pow(z / 34, 2)) + 2.4 * Math.sin(x * 0.13 + z * 0.2), T = { lit: '#a2a5aa', mid: '#76797f', dark: '#4a4d52' };
    const nx = 18, nz = 8, q = []; for (let j = nz - 1; j >= 0; j--) for (let i = 0; i < nx; i++) { const x0 = -X + 2 * X * i / nx, x1 = -X + 2 * X * (i + 1) / nx, z0 = -Z + 2 * Z * j / nz, z1 = -Z + 2 * Z * (j + 1) / nz;
      const Q = [[x0, h(x0, z0), z0], [x1, h(x1, z0), z0], [x1, h(x1, z1), z1], [x0, h(x0, z1), z1]], n = Y.nrm3(Q), l = Math.max(0, Y.v3.dot(n[1] < 0 ? Y.v3.mul(n, -1) : n, Y.LIGHT)), col = Y.tone(T, l * 1.15);
      q.push(`<path d="${Y.D(Q.map(cm.P), true)}" fill="${col}" stroke="${col}" stroke-width="1.2" stroke-linejoin="round"/>`); }
    C2.raw(`<g filter="url(#eyb2)">${q.join('')}</g>`);
    // flecks and clinker in it, the bone, then the cinder on the heap's crest and its light on the ash round it
    for (let k = 0; k < 14; k++) { const x = -X + 12 + r() * (2 * X - 24), z = -Z + 6 + r() * (2 * Z - 12), p = cm.P([x, h(x, z), z]); C2.raw(`<path d="${Y.D(CK.blob(r, p, 2 + r() * 3.4, 6, 0.5, 0.7), true)}" fill="${r() < 0.5 ? '#2e2a26' : '#d0d2d4'}" opacity="0.85"/>`); }
    { const b0 = cm.P([34, h(34, 6), 6]), b1 = cm.P([62, h(62, -4) + 4, -4]), d = [b1[0] - b0[0], b1[1] - b0[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], at = (t, k) => [b0[0] + u[0] * L * t + n[0] * k, b0[1] + u[1] * L * t + n[1] * k];
      const sh = [at(0, -4), at(0.55, -3.4), at(0.78, -5.5), at(0.9, -8.5), at(1.08, -6.5), at(1.16, -1), at(1.1, 3), at(1.18, 6.5), at(1.02, 8.5), at(0.86, 6), at(0.6, 3.6), at(0, 4.4)];
      C2.raw(`<path d="${Y.D(CK.catmull(sh.concat([sh[0]]), 3), true)}" fill="#5e4c3a" stroke="#140c08" stroke-width="2"/><path d="${Y.D([at(0.1, -1.6), at(0.85, -2.6), at(1.02, -5.5)])}" fill="none" stroke="#a89478" stroke-width="1.6" stroke-linecap="round"/><path d="${Y.D([at(0.5, 2.6), at(0.95, 5)])}" fill="none" stroke="#1e140c" stroke-width="2.4" opacity="0.7"/>`);
      // the ash lapping over its near end: it is sunk in the heap
      const lip = [at(-0.12, -9), at(0.06, -5), at(0.2, 1), at(0.12, 8), at(-0.1, 11)]; C2.raw(`<path d="${Y.D(CK.catmull(lip, 4).concat([at(-0.4, 10), at(-0.4, -8)]), true)}" fill="${T.mid}"/><path d="${Y.D(CK.catmull(lip, 4))}" fill="none" stroke="${T.lit}" stroke-width="1.6" opacity="0.8"/>`); }
    cin = cm.P([-36, h(-36, 0) + 2, 0]);
    C2.raw(`<circle cx="${f(cin[0])}" cy="${f(cin[1])}" r="80" fill="${S.EMBER_HOT}" opacity="0.6" filter="url(#eyb14)"/><circle cx="${f(cin[0])}" cy="${f(cin[1])}" r="30" fill="#ffc070" opacity="0.5" filter="url(#eyb6)"/>`);
    for (const [dx, dy, rr] of [[-20, 5, 6], [17, 4, 5.5], [-8, 9, 4.5]]) S.ember(C2, [cin[0] + dx, cin[1] + dy], rr, { glow: false }); C2.raw(`<circle cx="${f(cin[0])}" cy="${f(cin[1])}" r="34" fill="${S.EMBER_HOT}" opacity="0.55" filter="url(#eyb6)" style="mix-blend-mode:screen"/>`); S.ember(C2, cin, 15, { glow: false }); C2.raw(`<circle cx="${f(cin[0])}" cy="${f(cin[1])}" r="40" fill="#ffb050" opacity="0.35" filter="url(#eyb14)" style="mix-blend-mode:screen"/>`); };
  const F = Y.feretory(C, cam, { open, inside });
  Y.draw(C, pose, o, { only: ['hand_n'] });
  // the cinder's smoke: up out of the open shrine, under the lid's front eave and on past her lifting wrist
  const W = R.J('hand_n'), El = R.J('forearm_n');
  Y.smoke(C, [[cin[0] + 2, cin[1] - 16], [cin[0] - 6, cin[1] - 44], [W[0] + 8, W[1] + 30], [W[0] - 14, W[1] - 10], [El[0] - 4, El[1] + 10], [El[0] - 24, El[1] - 50]], 17, { op: 0.8, col: '#a49c8e' });
  C.raw(`<g style="mix-blend-mode:screen"><circle cx="${f(cin[0])}" cy="${f(cin[1] - 20)}" r="70" fill="${S.EMBER_HOT}" opacity="0.35" filter="url(#eyb14)"/><circle cx="${f(W[0])}" cy="${f(W[1] - 20)}" r="54" fill="${S.EMBER_HOT}" opacity="0.3" filter="url(#eyb14)"/></g>`);
  Y.band(C, R, 'n', 'water');
  if (DBG) for (const q of [knob, R.Hd('n', [0.42, 0.04])]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
