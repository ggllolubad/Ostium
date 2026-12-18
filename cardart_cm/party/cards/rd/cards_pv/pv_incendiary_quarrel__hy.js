'use strict';
// Incendiary Quarrel. Stance SHIELD (new): mirrored, the loosed bow lowered in the near fist, the far forearm thrown up
// level across in front of the hat brim against the flare. Reversed, medium, depth to the left. Not a FLIGHT layout
// (lantern_quarrel / kill_shot had him tiny and the bolt alone as the subject).
// Chain: the Pursuivant (right) has loosed a bolt wrapped in burning tow -> a thin smoke line from his bow to foe 1 (two
// strides off, centre): a scorched entry hole in its front, a burning exit hole in its back, burning tow-shreds and
// sparks blown out of it -> the bolt in flight between the two, its tow wrap flaming back along the shaft, a trail of
// fire behind it -> its point just driving into foe 2 (deeper, left), whose cloak is catching: flames climbing its
// front -> the flare lights him; he throws his far forearm up across his brim.
// 3D: foe 1 two strides from him, foe 2 four strides further and to the left; the flight line one straight line from
// his bow mouth through foe 1's chest to foe 2's chest.
// Anchors: the line from his MEASURED bow nose to foe 2's measured chest; foe 1's entry/exit from crossings with its
// outline; the bolt along the same line.
// Layers: floor -> foe 2 + its fire -> fire trail -> bolt -> foe 1 + holes + shreds -> smoke line -> him -> far arm over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), FX = require('../fx_common'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_incendiary_quarrel', { land: [330, 300] });
  P.inkDefs(C);
  S.floorFade(C, 440, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 71; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  // ---- him (measured first): far forearm up across the brim, loosed bow low
  const s = 0.72, o = { at: [910, 392], scale: s, mirror: true, bow: 'loosed' }, base = { head: 8, torso: 6 };
  const hj = A.hero(C, base, o).J('head');
  const EL = [hj[0] - 78 * s, hj[1] + 4 * s];
  const rf = A.reach(C, base, 'f', [hj[0] - 4 * s, hj[1] - 34 * s], o, { ua: [-180, 180, 6], fa: [-150, 150, 6], score: Rr => Math.hypot(Rr.J('forearm_f')[0] - EL[0], Rr.J('forearm_f')[1] - EL[1]) * 0.6 });
  const R = A.hero(C, rf.pose, o), Bw = A.bow(R), nose = Bw.prod;
  // ---- foes measured
  const F2m = hy.foe(C, 'recoil', { at: [290, 556], h: 400, flip: true, measure: true }), F1m = hy.foe(C, 'recoil', { at: [640, 604], h: 470, flip: true, measure: true });
  const tgt = [F2m.chest[0] + 10, F2m.chest[1] - 10], u = (() => { const d = [tgt[0] - nose[0], tgt[1] - nose[1]], l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; })();
  const ts = A.crossings(F1m.outline, nose, u), inT = ts[0], outT = ts[ts.length - 1], entry = [nose[0] + u[0] * inT, nose[1] + u[1] * inT], exit = [nose[0] + u[0] * outT, nose[1] + u[1] * outT];
  const t2 = A.crossings(F2m.outline, nose, u), hitT = t2[0], hit = [nose[0] + u[0] * (hitT + 12), nose[1] + u[1] * (hitT + 12)];
  // ---- foe 2, catching: flames climbing its front from where the bolt goes in, its light on the floor
  C.raw(`<ellipse cx="${f(F2m.chest[0])}" cy="560" rx="200" ry="34" fill="#ff9a40" opacity="0.25" filter="url(#soft2)"/>`);
  const F2 = A.darkFoe(C, 'recoil', { at: [290, 556], h: 400, flip: true }, { rim: '#ffb060', op: 0.8 });
  C.raw(`<circle cx="${f(hit[0])}" cy="${f(hit[1])}" r="90" fill="#ffa040" opacity="0.3" filter="url(#soft2)"/>`);
  for (const [dx, dy, w, h] of [[-6, 30, 40, 90], [14, -10, 34, 80], [-20, 70, 30, 60], [10, 110, 26, 50]]) AL.fireO(C, [hit[0] + dx, hit[1] + dy], w, h, { n: 2, smoke: 0, embers: 1 });
  // ---- the fire trail from foe 1's exit to the bolt's tail, flames streaming back, a short smoke wake above it
  const Lb = 120, tail = [hit[0] - u[0] * Lb, hit[1] - u[1] * Lb];
  S.smoke(C, [[exit[0] - u[0] * 10, exit[1] - u[1] * 10 - 10], [(exit[0] + tail[0]) / 2, (exit[1] + tail[1]) / 2 - 24], [tail[0] + 20, tail[1] - 30]], 24, { op: 0.4 });
  FX.flameJet(C, [tail[0] - u[0] * 4, tail[1] - u[1] * 4], [exit[0], exit[1]], { w: 26, len: Math.hypot(tail[0] - exit[0], tail[1] - exit[1]) * 0.7, n: 2 });
  // ---- the bolt: shaft, vanes, head buried in foe 2; burning tow wrapped behind the head, flames blown back
  A.bolt(C, hit, u, Lb + 26, { head: 'iron', w: 8, keep: [14, 1e9] });
  const tw = [hit[0] - u[0] * 34, hit[1] - u[1] * 34], n = [-u[1], u[0]];
  C.raw(`<ellipse cx="${f(tw[0])}" cy="${f(tw[1])}" rx="16" ry="9" transform="rotate(${f(Math.atan2(u[1], u[0]) * 180 / Math.PI)} ${f(tw[0])} ${f(tw[1])})" fill="#6a4a2a" stroke="${INK}" stroke-width="2"/>`);
  for (let i = -2; i <= 2; i++) C.raw(`<path d="M${f(tw[0] + u[0] * i * 6 + n[0] * 9)},${f(tw[1] + u[1] * i * 6 + n[1] * 9)}l${f(-n[0] * 18 + u[0] * 4)},${f(-n[1] * 18 + u[1] * 4)}" stroke="#3a2414" stroke-width="1.6"/>`);
  C.raw(`<g transform="rotate(${f(Math.atan2(u[1], u[0]) * 180 / Math.PI - 90)} ${f(tw[0])} ${f(tw[1])})">`); AL.fireO(C, [tw[0], tw[1] + 6], 30, 70, { n: 2, smoke: 0, embers: 0 }); C.raw('</g>');
  // ---- foe 1: the bolt has gone through it: scorched entry, burning exit hole with shreds of burning tow and sparks
  const F1 = A.darkFoe(C, 'recoil', { at: [640, 604], h: 470, flip: true }, { rim: '#ffb060', op: 0.6 });
  C.raw(`<circle cx="${f(exit[0])}" cy="${f(exit[1])}" r="40" fill="#ffa040" opacity="0.35" filter="url(#soft)"/>`);
  { const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = (i % 2 ? 9 : 14) + rnd() * 4; pts.push([exit[0] + 6 + Math.cos(a) * r * 0.7, exit[1] + Math.sin(a) * r]); }
    C.raw(`<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#1a0c06" stroke="#ff9a30" stroke-width="3.4"/>`); }
  S.charOn(C, A.curve([[exit[0] + 10, exit[1] - 30], [exit[0] + 18, exit[1]], [exit[0] + 10, exit[1] + 32]], 10), 14);
  AL.fireO(C, [exit[0] + 4, exit[1] + 10], 22, 46, { n: 2, smoke: 0, embers: 1 });
  A.sparks(C, exit, [-u[0], -u[1]].map(v => -v), 60, { n: 9, sp: 40, seed: 3 });
  A.tear(C, exit, u, 20, { seed: 4 });
  for (let i = 0; i < 4; i++) { const q = [exit[0] + u[0] * (30 + i * 22) + (rnd() - 0.5) * 30, exit[1] + u[1] * (30 + i * 22) + (rnd() - 0.5) * 30]; S.ember(C, q, 4 + rnd() * 3); }
  { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = 7 + rnd() * 3; pts.push([entry[0] - 4 + Math.cos(a) * r * 0.6, entry[1] + Math.sin(a) * r]); } C.raw(`<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="#120806" stroke="#c86a28" stroke-width="2.4"/>`); }
  // the thin smoke line from his bow to the entry hole
  S.smoke(C, [nose, [(nose[0] + entry[0]) / 2, (nose[1] + entry[1]) / 2 - 6], entry], 10, { op: 0.35 });
  // ---- him, the forearm thrown up over the brim, lit on the fire side
  R.put(); R.over(['forearm_f', 'hand_f']);
  A.log('pv_incendiary_quarrel', `rf ${rf.d.toFixed(1)} nose ${nose.map(Math.round)} entry ${entry.map(Math.round)} exit ${exit.map(Math.round)} hit ${hit.map(Math.round)}`);
  return C.svg();
};
