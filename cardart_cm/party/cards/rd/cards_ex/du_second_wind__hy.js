'use strict';
// Second Wind (exhaust set; Wake). Chain: the smoke of what has burnt had him down on one knee -> a fresh wind comes
// against it: it tears the smoke off him and carries it away behind, his cape and queue streaming with it -> he lifts
// his face into the clean air and draws it in (the wind's last strands funnel into his mouth, narrowing to it), chest out, the rapier
// coming back up into line: his second wind.
// Anchor: the rig. The smoke starts on his back and trailing leg (measured) and runs downwind; the breath's strokes end
// on his mouth (a point of the rig's own head); the floor's ash is drawn over his knee and sole.
// Layers: wind -> the far smoke, off his back -> him -> the ash floor -> thin smoke over his trailing leg -> the breath.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_second_wind', { land: [640, 250] }); P.inkDefs(C); const r = C.r, yF = 586;
  // down on the rear knee, the front foot planted (its shin solved upright so knee and sole are both on the floor)
  const base = { torso: -14, head: -20, upperarm_n: 24, forearm_n: -22, upperarm_f: -30, forearm_f: -110, thigh_f: -19, shin_f: 80, cape: 58, hair_queue: 56 };
  const o = { at: [0, 0], scale: 0.92, rot: 0 };
  // (rear shin solved so the knee and the tucked toe are both down; then the front thigh so its sole is on the same floor)
  { let b = 1e9, v = 80; for (let a = 50; a <= 92; a += 2) { const q = X.fig(C, 'duelist', Object.assign({}, base, { shin_f: a }), o), d = Math.abs(q.bbox('shin_f')[3] - (q.J('shin_f')[1] + 20 * o.scale)); if (d < b) { b = d; v = a; } } base.shin_f = v; }
  let pose = null, bd = 1e9; for (let t = -74; t <= -30; t += 2) { const p2 = Object.assign({}, base, { thigh_n: t, shin_n: 12 - t }), q = X.fig(C, 'duelist', p2, o), d = Math.abs(q.bbox('shin_n')[3] - q.bbox('shin_f')[3]); if (d < bd) { bd = d; pose = p2; } }
  const R0 = X.fig(C, 'duelist', pose, o), low = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]); o.at = [590, yF + 6 - low];
  const R = X.fig(C, 'duelist', pose, o), mouth = R.P('head', [323, 232]), back = R.J('cape'), knee = R.J('shin_f'), heel = R.most('shin_f', [-1, 0.2]), hb = R.bbox('head');
  // the wind, from in front of him: short dry strokes, each bending a little, thicker where it meets him
  for (let i = 0; i < 11; i++) { const y = 50 + (i * 47 + r() * 30) % 500, x0 = 700 + r() * 420, L = 190 + r() * 150, k = (r() - 0.5) * 40; P.dry(C, [[x0, y], [x0 - L * 0.5, y + k * 0.35], [x0 - L, y + k]], 5 + r() * 5, '#e8eef2', { dry: 1, body: false, op: 0.3, bristles: 4 }); }
  // the smoke torn off him: one bank of it rolling away behind him, from his back, his cape's hem and his trailing
  // leg, widening and thinning downwind
  const cb = R.bbox('cape'), ym = (cb[1] + heel[1]) / 2;
  S.smoke(C, X.even([[cb[0] + 50, ym - 10], [cb[0] - 60, ym - 34], [cb[0] - 190, ym + 6], [cb[0] - 330, ym - 30], [-90, ym - 6]], 60), 108, { op: 0.3 });
  S.smoke(C, X.even([[back[0] - 20, back[1] - 6], [cb[0] + 30, cb[1] - 16], [cb[0] - 100, cb[1] - 52], [cb[0] - 230, cb[1] - 12], [cb[0] - 370, cb[1] - 70], [-90, cb[1] - 30]], 66), 60, { op: 0.32 });
  S.smoke(C, X.even([[heel[0] + 30, heel[1] - 30], [heel[0] - 70, heel[1] - 56], [heel[0] - 190, heel[1] - 24], [heel[0] - 320, heel[1] - 70], [-90, heel[1] - 34]], 66), 66, { op: 0.32 });
  R.draw();
  // the floor: ash, live cinders in it back where the smoke comes from
  const prof = CK.catmull([...X.lumpRun(C, [-60, yF - 26], [300, yF - 8], 6, 9), ...X.lumpRun(C, [360, yF - 4], [1180, yF - 2], 9, 4)], 3);
  C.raw(`<g mask="url(#${require('../surf').fadeMask(C, yF + 4, 50)})">`);   // the ash's top edge softens into the backdrop (Cole, 2026-12-17)
  X.ashGround(C, prof, { live: 4, shade: 22, clinker: 12, liveIn: [0, 300], ridges: 0 }); C.raw('</g>');
  // the last of the smoke still clinging to his trailing leg
  S.smoke(C, X.even([[knee[0] - 10, knee[1] - 10], [heel[0] + 10, heel[1] - 30], [heel[0] - 90, heel[1] - 20], [heel[0] - 200, heel[1] - 46]], 60), 34, { op: 0.2 });
  // the breath, going IN: strands of the clean wind drawn together as into a funnel, broad and loose far from him,
  // narrowing all the way to a thread at his lips (thickest far off, nothing at the mouth), motes carried in with them
  // (each strand is a wind streak that turns in: level and faint where it leaves the wind, gathering and brightening as it nears him)
  const strand = (pts, w0) => { const Pp = CK.catmull(pts.map(q => [mouth[0] + q[0], mouth[1] + q[1]]), 10), N = CK.normals(Pp), n = Pp.length, wd = t => w0 * Math.pow(1 - t, 1.2) + 0.5, K2 = 9;
    for (let k = 0; k < K2; k++) { const i0 = Math.floor(k * (n - 1) / K2), i1 = Math.min(n - 1, Math.floor((k + 1) * (n - 1) / K2) + 1), A = [], B = []; for (let i = i0; i <= i1; i++) { const w = wd(i / (n - 1)); A.push([Pp[i][0] + N[i][0] * w, Pp[i][1] + N[i][1] * w]); B.push([Pp[i][0] - N[i][0] * w, Pp[i][1] - N[i][1] * w]); }
      const t = (k + 0.5) / K2, op = 0.46 * Math.min(1, t / 0.45); C.raw(`<path d="${CK.pathD([...A, ...B.reverse()], true)}" fill="#f1f5f6" opacity="${f(op)}"/>`); }
    P.dry(C, Pp.filter((_, i) => i > n * 0.3 && (i % 4 === 0 || i === n - 1)), w0 * 0.45, '#ffffff', { dry: 0.9, body: false, op: 0.45, bristles: 3, profile: t => Math.pow(1 - t, 1.1) });
    return Pp; };
  const St = [strand([[300, -128], [230, -126], [160, -104], [96, -60], [44, -20], [6, -1]], 13), strand([[320, -44], [240, -44], [166, -38], [100, -24], [46, -9], [6, 0]], 12), strand([[316, 52], [236, 52], [162, 44], [96, 28], [44, 10], [6, 1]], 12), strand([[286, 138], [216, 136], [150, 110], [90, 62], [42, 22], [6, 2]], 11)];
  for (const Pp of St) for (const t of [0.12, 0.36, 0.58, 0.78]) { const q = Pp[Math.round((t + r() * 0.08) * (Pp.length - 1))]; C.raw(`<circle cx="${f(q[0] + (r() - 0.5) * 8)}" cy="${f(q[1] + (r() - 0.5) * 8)}" r="${f(2.6 * (1 - t) + 0.6)}" fill="#ffffff" opacity="${f(0.75 - t * 0.3)}"/>`); }
  C._R = R; return C.svg();
};
