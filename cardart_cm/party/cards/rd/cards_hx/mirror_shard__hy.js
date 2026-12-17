'use strict';
// Mirror Shard. Chain: the Bulwark plants his door before the foes (he holds Taunt) -> the Hexweaver binds a shard of
// broken mirror flat on its face with her knotted cord, two turns round the door -> she hauls the knot tight with both
// fists -> the shard catches the light: its jagged edges stand out from the door's face, so whatever strikes the door
// strikes glass (a hero gains Thorns and Ward; more Thorns with Taunt).
// Anchor: the door (the Bulwark rig's 'door' bone: its drawn polygon, mirrored to face her). The shard
// (rd/hx_obj/mirror_shard.png, the void hole filled; trace/hx__mirror_shard.json: body, c) is pinned on the door's face;
// each turn of cord runs between the door's two real edges at its height (where a level line meets the door's outline)
// and tucks just past them; the knot sits on the door's near edge, and her two fists are solved onto the cord's two free
// ends beside it.
// Layers: Bulwark (door) -> shard -> cord turns -> knot -> hero -> the free ends into her fists -> both fists again ->
// glint on the shard.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K, { rigFig } = require('../rig');
const CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
function hull(P0) { const p = P0.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
// where a level line at y meets a polygon: its left and right crossing
function span(pg, y) { const xs = []; for (let i = 0; i < pg.length; i++) { const a = pg[i], b = pg[(i + 1) % pg.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return [Math.min(...xs), Math.max(...xs)]; }
module.exports = () => {
  const C = hy.card('mirror_shard', { land: [640, 300] }); P.inkDefs(C);
  const ob = { at: [826, 344], scale: 1.0, mirror: true, hide: ['mace'] };
  const Rb = rigFig(X.blank(), 'bulwark', {}, ob), door = hull(Rb.pts('door'));
  K.lit(C, () => rigFig(C, 'bulwark', {}, Object.assign({ filter: 'url(#fig)' }, ob)));
  // the shard on the door's face, a little below its middle
  const dys = door.map(q => q[1]), dy0 = Math.min(...dys), dy1 = Math.max(...dys), yc = dy0 + (dy1 - dy0) * 0.47, sp = span(door, yc), dc = [(sp[0] + sp[1]) / 2, yc];
  const id = 'mirror_shard', T = X.feats(id), ss = (sp[1] - sp[0]) * 0.86 / 718, sh = X.pinPlan(id, T.points.c, [dc[0] + 4, dc[1]], 8, ss);
  sh.put(C);
  // two turns of cord across the door's face, edge to edge, over the shard
  const turns = [yc - 58 * ss / 0.15, yc + 52 * ss / 0.15].map(y => { const [x0, x1] = span(door, y); return { y, x0: x0 - 3, x1: x1 + 3 }; });
  for (const t of turns) { const sag = 5; S.rope(C, [[t.x0, t.y - 2], [(t.x0 + t.x1) / 2, t.y + sag], [t.x1, t.y - 3]], 7, CORD); }
  // the knot on the door's near edge, on the lower turn, with the two free ends out of it
  const kn = [turns[1].x0 + 4, turns[1].y + 2];
  // her fists: together at waist height, a forearm's length out from the knot, pulling the ends apart
  const sc = 1.04, o = { at: [312, 598 - 176 * 1.04], scale: sc, rot: 0, hide: ['poppet', 'pin'] };
  const base = { torso: 8, head: 4, thigh_n: -12, shin_n: 12, thigh_f: 10 };
  const near = X.reachPick(base, o, 'n', [kn[0] - 58, kn[1] + 18], R => -R.J('forearm_n')[1], { tol: 6 });
  const far = X.reachPick(near.pose, o, 'f', [kn[0] - 64, kn[1] - 16], R => -R.J('forearm_f')[1], { tol: 6 }), pose = far.pose;
  X.draw(C, pose, o);
  const Fn = X.fist(X.probe(pose, o), 'n'), Ff = X.fist(X.probe(pose, o), 'f');
  S.rope(C, [kn, X.lerp(kn, Fn, 0.5), Fn], 6, CORD); S.rope(C, [kn, X.lerp(kn, Ff, 0.5), Ff], 6, CORD);
  X.knot(C, kn, 12, 80, CORD);
  for (const [Q, a] of [[Fn, 120], [Ff, 200]]) { const tl = [[Q[0] - 4, Q[1] + 8], [Q[0] - 10, Q[1] + 34], [Q[0] - 6, Q[1] + 60]]; S.rope(C, tl, 5.5, CORD); X.fray(C, tl[2], 95, 10); }
  X.draw(C, pose, o, { only: ['hand_n', 'hand_f'] });
  // the shard catching the light: a hard glint off its upper edge
  X.glint(C, sh.at([300, 140]), 40, -24);
  if (process.env.HXDBG) console.warn('  HY mirror_shard: ' + ['near', near.a, near.b, near.d.toFixed(1), 'far', far.a, far.b, far.d.toFixed(1), 'door', [dy0, dy1].map(Math.round), 'span', sp.map(Math.round), 'knot', kn.map(Math.round)].join(' '));
  return C.svg();
};
