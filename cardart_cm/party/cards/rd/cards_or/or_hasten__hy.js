'use strict';
// Hasten. Chain: the Oracle leans in to her brass orrery and takes the outer planet by its stalk -> she hauls it round
// its ring toward her, faster than the heavens turn it -> its wake streaks back along the ring it has just run (the
// ring's own traced ellipse: behind the sun, round the far end and back along the near side), with the planet's
// after-images in it -> the days ahead come early: what the company does next is already under way (Prime 3).
// Anchor: her fist (rig). The orrery is placed FROM it: the traced stalk under the planet (trace/or__or_hasten.json)
// lies in the fist, so the planet stands on top of her hand. The wake is laid on the ring's fitted ellipse and is cut
// where the traced sun and planet stand in front of the far arc. The stone is placed from the orrery's traced foot.
// Layers: stone -> orrery -> wake -> the Oracle (fist over the stalk).
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_hasten', { land: [700, 250] }); P.inkDefs(C);
  const id = 'or_hasten', F = O.feats(id), sc = 0.48;
  const o = { at: [326, 364], scale: 1.08, hide: ['hourglass'] }, pose = { torso: 13, head: 4, upperarm_n: -22, forearm_n: 70, hand_n: 26 };
  const R = O.hero(C, pose, o), fist = R.fist('n');
  const st = F.lines.stalk, gI = O.lerp(st[0], st[st.length - 1], 0.3), H = O.place(id, gI, [fist[0] + 2, fist[1]], 0, sc, true);
  const foot = O.tracedAt(id, 'foot', H), fx = foot.map(q => q[0]), fy = Math.max(...foot.map(q => q[1]));
  S.slab(C, Math.min(...fx) - 130, Math.max(...fx) + 190, fy - 40, fy + 22, { inset: 50 });
  P.ground(C, (Math.min(...fx) + Math.max(...fx)) / 2, 130, fy - 4, 0.5);
  O.drawPin(C, H);
  // the ring as the ellipse it is: a point on it at parameter u, in card space
  const E = F.ell, ell = u => H.at([E.cx + E.A * Math.cos(u) * Math.cos(E.t) - E.B * Math.sin(u) * Math.sin(E.t), E.cy + E.A * Math.cos(u) * Math.sin(E.t) + E.B * Math.sin(u) * Math.cos(E.t)]);
  const uOf = q => { let bu = 0, bd = 1e9; for (let u = 0; u < 6.2832; u += 0.004) { const p = ell(u), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; bu = u; } } return bu; };
  const pc = H.at(F.points.planetC), up = uOf(pc), dir = ell(up + 0.05)[0] < pc[0] ? 1 : -1;   // dir: the way round that carries the planet toward her (to the left along the far arc)
  const track = (u0, turn, n = 70) => Array.from({ length: n + 1 }, (_, i) => ell(u0 - dir * turn * i / n));
  const sun = O.tracedAt(id, 'sun', H), pl = O.tracedAt(id, 'planet', H), cid = 'hw' + C.id_();
  C.def(`<clipPath id="${cid}"><path clip-rule="evenodd" d="M0,0H1120V612H0Z ${O.D(sun, true)} ${O.D(pl, true)}"/></clipPath>`);
  // the planet's after-images in its wake: smeared along the track, no outline, fainter the further back
  const rp = F.rad.planet * H.s, ghost = (C2, p, k, a) => C2.raw(`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(a)})"><ellipse cx="0" cy="0" rx="${f(rp * (1.5 - 0.3 * k))}" ry="${f(rp * (0.62 + 0.3 * k))}" fill="#e6bb74" opacity="${f(0.2 + 0.5 * k)}"/><ellipse cx="${f(rp * 0.2)}" cy="${f(-rp * 0.3)}" rx="${f(rp * 0.7)}" ry="${f(rp * 0.16)}" fill="#fff2d6" opacity="${f(0.6 * k)}"/></g>`);
  C.raw(`<g clip-path="url(#${cid})">`);
  O.wake(C, track(up - dir * 0.06, 4.6), rp * 1.5, '#e9b866', { lines: 4, op: 0.5, ghosts: [0.29, 0.34, 0.4], ghost });
  C.raw('</g>');
  P.ground(C, 340, 150, 650, 0.4);
  R.put();
  // the planet again, clear of the light round her hand: it stands on top of her fist
  O.drawPin(C, H, { clip: F.regions.planet, filter: null });
  C._R = R; return C.svg();
};
