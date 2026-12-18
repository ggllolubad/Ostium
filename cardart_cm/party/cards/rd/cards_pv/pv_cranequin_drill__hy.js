'use strict';
// Cranequin Drill. Stance PORT (new): the bow held diagonally across his front, butt low at his near hip, nose up and
// forward past his chin in his far fist; his near fist whirling the cranequin's crank at his belly. Unmirrored, cropped
// at the knees; no foe; a barrel at the right.
// Chain: the Pursuivant, drilling for speed -> near fist spinning the crank (two soft motion arcs and a faint after-image
// of the grip a quarter turn back) -> the cranequin's gear-case on the stock just ahead of the butt winds its rack back
// along the tiller -> the claw at the rack's end has dragged the string nearly to the nut; the prod, broadside across
// the bow's top end, is bent -> on the barrel's lid at the right two loaded bolts lie ready (the second Span waits).
// 3D: the bow lies in his front plane (prod across it, seen at cos 35 = 0.82); the gear-case's face toward us, its
// depth running back; the crank axle toward us, the arm in the face's plane.
// Anchors: the butt from his measured pelvis, the nose from his measured head; far fist reach onto the fore-end, near fist
// reach onto the crank grip's place; the crank arm drawn from the hub to the MEASURED near fist.
// Layers: floor -> barrel -> bolts -> figure (rig bow hidden) -> my bow (string to the claw) -> rack -> claw -> case ->
// motion arcs -> crank arm -> grip -> fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cranequin_drill', { land: [620, 230] });
  P.inkDefs(C);
  S.floorFade(C, 520, { col: '#3e3226', op: 0.85, band: 80 });
  // ---- the barrel: staves bulging, iron hoops round it, a lid of boards; its foot below the frame
  const bx = 905, ly = 420, brx = 112, bry = 28;
  { const side = x => [[bx - brx, ly], [bx - brx - 14, ly + 110], [bx - brx - 6, 640], [bx + brx + 6, 640], [bx + brx + 14, ly + 110], [bx + brx, ly]];
    const gid = 'br' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1a0e"/><stop offset="0.6" stop-color="#7a5634"/><stop offset="0.85" stop-color="#9a744c"/><stop offset="1" stop-color="#4a3018"/></linearGradient>`);
    C.raw(`<path d="${K.smooth(side(), false, 0.5)}Z" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/>`);
    for (let i = 1; i < 9; i++) { const t = i / 9, x0 = bx - brx + 2 * brx * t, bul = Math.sin(t * Math.PI) * 0 + (t - 0.5) * 30; C.raw(`<path d="M${f(x0)},${ly + 4}Q${f(x0 + bul)},${ly + 110} ${f(x0 + bul * 0.5)},640" stroke="#24160a" stroke-width="2" fill="none" opacity="0.8"/>`); }
    for (const [y, w] of [[ly + 34, 14], [ly + 150, 16]]) { const rx = brx + (y < ly + 100 ? 8 : 14); C.raw(`<path d="M${bx - rx},${y}A${rx},${bry} 0 0 0 ${bx + rx},${y}" stroke="${INK}" stroke-width="${w + 5}" fill="none"/><path d="M${bx - rx},${y}A${rx},${bry} 0 0 0 ${bx + rx},${y}" stroke="#4a4e52" stroke-width="${w}" fill="none"/><path d="M${bx - rx + 10},${y + 8}A${rx},${bry} 0 0 0 ${bx + rx - 4},${y - 2}" stroke="#a8aeb4" stroke-width="2" fill="none" opacity="0.6"/>`);
      for (const t of [0.2, 0.5, 0.8]) A.rivet(C, [bx - rx + 2 * rx * t, y + Math.sin(t * Math.PI) * bry - 2], 3.4); }
    // the lid: boards across, a chamfered rim
    C.raw(`<ellipse cx="${bx}" cy="${ly}" rx="${brx}" ry="${bry}" fill="#6a4a30" stroke="${INK}" stroke-width="3"/><ellipse cx="${bx}" cy="${ly + 2}" rx="${brx - 12}" ry="${bry - 6}" fill="#8a6644" stroke="#2a1a0e" stroke-width="2"/>`);
    for (const dx of [-50, -10, 30, 70]) C.raw(`<path d="M${bx + dx},${ly - bry + 7}L${bx + dx - 6},${ly + bry - 6}" stroke="#2a1a0e" stroke-width="2"/>`); }
  // two loaded bolts laid ready across the lid, heads to the left, a shadow under each
  for (const [dy, dx] of [[-8, -6], [10, 8]]) { const tp = [bx - 108 + dx, ly + dy - 6], uu = [1, -0.06];
    C.raw(`<path d="M${f(tp[0] + 10)},${f(tp[1] + 9)}L${f(tp[0] + 190)},${f(tp[1] - 2)}" stroke="#1a0e06" stroke-width="9" opacity="0.4" stroke-linecap="round"/>`);
    A.bolt(C, tp, [-uu[0], -uu[1]], 196, { w: 10, halo: 2, vane: ['#5a3a22', '#e2d4ae'] }); }
  // ---- him
  const s = 1.02, o = { at: [360, 404], scale: s, hide: ['crossbow'] }, base = { head: 10, torso: 2 };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis'), hj = R0.J('head');
  const butt = [pv[0] - 36 * s, pv[1] - 34 * s], nose = [hj[0] + 214 * s, hj[1] + 70 * s];
  const L = Math.hypot(nose[0] - butt[0], nose[1] - butt[1]), u = [(nose[0] - butt[0]) / L, (nose[1] - butt[1]) / L];
  const T = (a, b = 0) => [butt[0] + u[0] * a - u[1] * b, butt[1] + u[1] * a + u[0] * b];
  const hub = T(L * 0.2, 4), Rh = 50;
  const grip0 = [hub[0] - 64, hub[1] + 30];
  const rf = A.reach(C, base, 'f', T(L * 0.8, 6), o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const rn = A.reach(C, rf.pose, 'n', grip0, o, { ua: [-180, 180, 5], fa: [-150, 150, 5] });
  const R = A.hero(C, rn.pose, o); R.put();
  // ---- the bow: broadside in his front plane, the string dragged back by the claw nearly to the nut
  const k = 1.3, clawA = L * 0.66, claw = T(clawA);
  const X = A.xbow(C, butt, nose, { k, cant: 0.82, bend: 40, strTo: T(clawA + 30), side: -1, seed: 5 });
  // the rack along the tiller's top face from the case to the claw, its teeth on its upper edge
  A.fbar(C, [T(L * 0.2 + Rh * 0.6, -16), T(clawA - 6, -16)], 15, { pal: A.PAL.iron, t: 5, dents: 3, seed: 9 });
  { const a0 = L * 0.2 + Rh * 0.8, a1 = clawA - 10, nt = Math.floor((a1 - a0) / 11); for (let i = 0; i < nt; i++) { const a = a0 + (i + 0.5) * (a1 - a0) / nt, q = (da, db) => T(a + da, -16 + db);
      C.raw(`<path d="M${f(q(-4, -7)[0])},${f(q(-4, -7)[1])}L${f(q(-2, -14)[0])},${f(q(-2, -14)[1])}L${f(q(2, -14)[0])},${f(q(2, -14)[1])}L${f(q(4, -7)[0])},${f(q(4, -7)[1])}Z" fill="#7a8086" stroke="${INK}" stroke-width="1.4"/>`); } }
  const Cl = A.claw(C, T(clawA - 8, -16), u, 44, { k: 0.75, neck: 10 });
  // ---- the gear-case on the stock ahead of the butt, the cord loop back over the butt's pegs
  for (const sg of [-1, 1]) S.rope(C, [T(L * 0.2 - 10, sg * 30), T(L * 0.08, sg * 22), T(4, sg * 14)], 6, { col: '#b8a074', dark: '#4e3a20', lite: '#e6d6a8' });
  A.drum(C, hub, Rh, { sq: 0.86, bv: [-0.32, 0.22], rivets: 8 });
  // ---- the crank: motion first (soft arcs swept behind the grip, a ghost of the grip a quarter turn back), then the
  // arm from the hub to the measured fist and the turned grip in it
  const nf = R.fist('n'), rr = Math.hypot(nf[0] - hub[0], nf[1] - hub[1]), a0 = Math.atan2(nf[1] - hub[1], nf[0] - hub[0]);
  for (const [dr, op] of [[0, 0.5], [12, 0.3]]) { const pts = []; for (let i = 0; i <= 10; i++) { const a = a0 + 0.35 + i * 0.13; pts.push([hub[0] + Math.cos(a) * (rr + dr), hub[1] + Math.sin(a) * (rr + dr)]); } P.dry(C, pts, 5, '#f0e4cc', { dry: 1, body: false, op, bristles: 4 }); }
  { const ag = a0 + 1.4, gq = [hub[0] + Math.cos(ag) * rr, hub[1] + Math.sin(ag) * rr]; C.raw(`<g opacity="0.22">`); A.fbar(C, [hub, gq], 14, { pal: A.PAL.iron, t: 0 }); C.raw(`<circle cx="${f(gq[0])}" cy="${f(gq[1])}" r="12" fill="#a88262"/></g>`); }
  A.fbar(C, [hub, A.lerp2(hub, nf, 0.55), nf], [18, 15, 13], { pal: A.PAL.iron, t: 6, dents: 2, seed: 4 });
  A.rivet(C, hub, 9, '#4a4e52');
  AL.tube(C, [[nf[0] + 4, nf[1] - 20], [nf[0], nf[1]], [nf[0] - 4, nf[1] + 20]], 15, 13, { col: '#7a5634', dark: '#2a1a0e', lite: '#d8b080', spec: '#f8e0c0', lx: 1, w: 2.4 });
  R.over(['hand_n']); R.over(['hand_f']);
  A.log('pv_cranequin_drill', `rf ${rf.d.toFixed(1)} rn ${rn.d.toFixed(1)} L ${L.toFixed(0)} hub ${hub.map(Math.round)} nf ${nf.map(Math.round)} tips ${X.tipA.map(Math.round)} ${X.tipB.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
