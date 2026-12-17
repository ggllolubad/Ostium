'use strict';
// Calx (exhaust set; a heal that grows with the burnt pile). Chain: the Duelist kneels holding out his forearm, a cut
// across it bleeding -> the alchemist stands over him with a squat clay crucible fresh out of the furnace, held in smith's
// tongs, its lip still charred and glowing, the calx (the metal's burnt leavings) inside -> he tips it and the pale
// powder breaks off the lip and sifts down in a dusty fall -> it lands on the cut and cakes there in a pale crust over
// the blood: where it lies the bleeding stops; past it the cut still runs.
// Anchor: the cut, a point on the top edge of the Duelist's near forearm (from the rig's own forearm polygons). The
// crucible is placed FROM it: the mouth's lowest lip point straight above the cut. The tongs pinch the
// crucible's rim; the fist is placed FROM the rim (along the tongs) and his far arm is solved to that fist.
// Layers: floor -> alchemist -> Duelist -> the cut and its blood -> the crucible -> the tongs (inner jaw over the rim,
// handles, outer jaw on the wall) -> his far fist again over the handles -> the falling calx -> the crust on the cut.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), Kit = require('../kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('al_calx', { land: [560, 260] }); P.inkDefs(C); const r = C.r, yF = 598;
  C.raw(`<path d="M-20,${yF - 40}L1140,${yF - 40}L1140,640L-20,640Z" fill="#241c16" opacity="0.9"/><path d="M-20,${yF - 40}L1140,${yF - 40}" stroke="#5a4a3a" stroke-width="2" opacity="0.6"/>`);
  // ---- the Duelist, down on his rear knee, his near forearm held out level to be seen to
  const dcls = 'duelist', dO = { at: [0, 0], scale: 1.04, rot: 0, hide: ['dagger', 'rapier', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const dbase = { torso: 6, head: 18, upperarm_n: 30, forearm_n: -16, thigh_f: -19, shin_f: 80, cape: 6, hair_queue: 10 };
  { let b = 1e9, v = 80; for (let a2 = 50; a2 <= 92; a2 += 2) { const q = X.fig(C, dcls, Object.assign({}, dbase, { shin_f: a2 }), dO), d = Math.abs(q.bbox('shin_f')[3] - (q.J('shin_f')[1] + 20 * dO.scale)); if (d < b) { b = d; v = a2; } } dbase.shin_f = v; }
  let dpose = null; { let bd = 1e9; for (let t = -74; t <= -30; t += 2) { const p2 = Object.assign({}, dbase, { thigh_n: t, shin_n: 12 - t }), q = X.fig(C, dcls, p2, dO), d = Math.abs(q.bbox('shin_n')[3] - q.bbox('shin_f')[3]); if (d < bd) { bd = d; dpose = p2; } } }
  const D0 = X.fig(C, dcls, dpose, dO), low = Math.max(D0.bbox('shin_n')[3], D0.bbox('shin_f')[3]); dO.at = [330, yF + 6 - low];
  { const Dk = X.fig(C, dcls, dpose, dO), shd = Dk.J('upperarm_n'), lvl = R => { const a2 = R.J('forearm_n'), b2 = R.J('hand_n'); return Math.abs(Math.atan2(b2[1] - a2[1], b2[0] - a2[0]) * 180 / Math.PI - 10) * 0.8; };
    const b = X.reach2(dcls, dpose, dO, 'n', [shd[0] + 150, shd[1] + 92], { ua: [-170, 120], fa: [-150, 150], score: lvl }); dpose = b.pose; }
  const D = X.fig(C, dcls, dpose, dO);
  // the cut: on the forearm's top edge, a little toward the wrist; the edge itself (the rig's polygon) carries the crust
  const ftop = X.topOf(D, dcls, 'forearm_n', 3), fx0 = ftop[0][0], fx1 = ftop[ftop.length - 1][0], cx = fx0 + (fx1 - fx0) * 0.36;
  const near = (x) => ftop.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b));
  const cut = near(cx), fbot = X.polysOf(D, dcls, 'forearm_n').flat().filter(q => Math.abs(q[0] - cx) < 10).reduce((b, q) => (q[1] > b[1] ? q : b), cut);
  // ---- the crucible, placed from the cut: its lip 104 px straight above it, tipped down toward the Duelist
  const ang = 156, ck = 1.1, g0 = X.crucible(new Kit.Card('x', { back: false }), [0, 0], ang, ck), lipT = [cut[0] + 2, cut[1] - 84], m = [lipT[0] - g0.lip[0], lipT[1] - g0.lip[1]];
  const rimT = [m[0] + g0.rimTop[0], m[1] + g0.rimTop[1]], out = g0.n[1] < 0 ? g0.n : [-g0.n[0], -g0.n[1]], along = [-g0.u[0], -g0.u[1]];
  // ---- the alchemist, facing him (mirrored), bent over the arm; his far fist on the tongs' handles, solved
  const cls = 'alchemist', pose0 = { torso: 26, head: 8, thigh_n: -6, shin_n: 8, thigh_f: -2, shin_f: 4 }, o = { at: [0, 0], scale: 1.04, mirror: true, hide: ['flask'] };
  const R0 = X.fig(C, cls, pose0, o), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]), sh0 = R0.J('upperarm_f'); o.at = [rimT[0] + 300 - sh0[0], yF + 2 - sole];
  let best = null; for (const ta of [-24, -12, 0, 12]) for (const tl of [150, 176]) { const t = ta * Math.PI / 180, g = [rimT[0] + Math.cos(t) * tl, rimT[1] + Math.sin(t) * tl], b = X.reach2(cls, pose0, o, 'f', g, { ua: [-170, 90], fa: [-150, 150] }); const sc = b.d + Math.abs(ta + 6) * 0.12; if (!best || sc < best.sc) best = { sc, b, g, ta, tl }; }
  const R = X.fig(C, cls, best.b.pose, o), ff = R.fist('f'), g = ff;
  console.error('  calx: cut', cut.map(Math.round), 'lip', lipT.map(Math.round), 'fist err', best.b.d.toFixed(1), 'tong', best.ta, best.tl);
  P.ground(C, o.at[0] + 10, 130, yF + 2, 0.45); R.draw();
  P.ground(C, dO.at[0] + 20, 150, yF + 4, 0.5); D.draw();
  // ---- the cut: a gash along the top of the forearm, wet, the blood welling out of it and running down the side of the
  // arm, a drop gathering under it and one falling
  const fu = X.norm([ftop[ftop.length - 1][0] - ftop[0][0], ftop[ftop.length - 1][1] - ftop[0][1]]), gash = [[cut[0] - fu[0] * 20, cut[1] - fu[1] * 20 + 3], [cut[0], cut[1] + 4.5], [cut[0] + fu[0] * 18, cut[1] + fu[1] * 18 + 3]];
  C.raw(`<path d="${X.D(CK.catmull(gash, 4))}" stroke="#240302" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${X.D(CK.catmull(gash, 4))}" stroke="#7a0c06" stroke-width="3.6" stroke-linecap="round" fill="none"/>`);
  P.blood(C, [cut[0] + 10, cut[1] + 5], 6, { runs: 1, run: 9, fleck: 0 });
  P.bloodDrop(C, [cut[0] + 12, fbot[1] + 6], 3.6); P.bloodDrop(C, [cut[0] + 12, fbot[1] + 40], 3);
  // ---- the crucible in the tongs
  const Cr = X.crucible(C, m, ang, ck);
  X.rimTongs(C, g, Cr.rimTop, out, along);
  R.over(['hand_f']);
  // ---- the calx: breaking off the lip and sifting down onto the cut
  const land = [cut[0] - 3, cut[1] - 4];
  X.sift(C, Cr.lip, land, { w0: 7, w1: 30, n: 520 });
  // the crust where it lands: a pale lumpy cake lying ON the forearm's own top edge over the near half of the gash
  // (on the forearm's own top edge: its foot pressed onto the sleeve a few px below the edge, its top heaped above it)
  const seg = CK.catmull(ftop.filter(q => q[0] > cut[0] - 30 && q[0] < cut[0] + 10), 3), ns = seg.length, lmC = S.lumps(r, ns, 3);
  const cTop = seg.map((q, i) => { const t = i / (ns - 1), e = Math.sqrt(Math.min(1, Math.min(t, 1 - t) / 0.25)); return [q[0], q[1] - (2 + 6 * lmC[i]) * e]; }), cFoot = seg.map((q, i) => { const t = i / (ns - 1), e = Math.sqrt(Math.min(1, Math.min(t, 1 - t) / 0.3)); return [q[0], q[1] + (3 + 5 * lmC[(i + 3) % ns]) * e]; });
  const crust = CK.catmull(cTop, 2).concat(CK.catmull(cFoot, 2).reverse());
  C.raw(`<path d="${X.D(crust, true)}" fill="#d6d2c8" stroke="#3e3a34" stroke-width="1.6" stroke-linejoin="round"/><path d="${X.D(seg.map(q => [q[0], q[1] + 2]).concat(cFoot.slice().reverse()), true)}" fill="#9a968e" opacity="0.55"/><path d="${X.D(cTop.slice(2, -2).map(q => [q[0], q[1] + 1.6]))}" fill="none" stroke="#f6f4ee" stroke-width="1.8" stroke-linecap="round"/>`);
  for (let k = 0; k < 10; k++) { const q = seg[Math.floor(r() * ns)]; C.raw(`<path d="${X.D(CK.blob(r, [q[0] + (r() - 0.5) * 4, q[1] + (r() - 0.3) * 6], 0.8 + r() * 1.2, 5, 0.6, 0.7), true)}" fill="${r() < 0.5 ? '#7a766e' : '#f2f0ea'}" opacity="0.85"/>`); }
  for (let k = 0; k < 8; k++) { const q = [cut[0] - 18 + r() * 30, cut[1] - 4 + r() * 10]; C.raw(`<path d="${X.D(CK.blob(r, q, 1.1 + r() * 1.6, 5, 0.6, 0.7), true)}" fill="#ebe8e0" opacity="0.9"/>`); }
  C.raw(`<ellipse cx="${f(land[0])}" cy="${f(land[1] - 4)}" rx="30" ry="10" fill="#efece4" opacity="0.28" filter="url(#soft)"/>`);
  C._R = R; return C.svg();
};
