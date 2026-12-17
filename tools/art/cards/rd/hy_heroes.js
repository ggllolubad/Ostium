'use strict';
// Hybrid hero cards made by rule (HYBRID_STYLE.md, the logic pass in art/party/LOGIC_PASS.md). Each card's act (its
// mechanic in hero_routes.HERO) is one of a few archetypes per class; each archetype is a pose that has passed the
// logic pass, its contact point (where the blow, point or effect lands), the foe's answer and the trail.
// heroCard(id, course) returns the card's SVG.
const hy = require('./hy');
const S = require('../samples');
const HR = require('../hero_routes');
const P = require('./parts');
const { poly } = require('./kit');

// the mechanic of each hero card (hero_routes) mapped to an archetype
const ARCH = {
  bulwark: { smash: 'strike', chop: 'strike', swing: 'strike', ring: 'strike', rake: 'strike', edge: 'strike', snap: 'strike', sweep: 'strike', uppercut: 'strike', drag: 'hook', shove: 'shove', charge: 'shove', wade: 'shove', brace: 'guard', beckon: 'taunt', rise: 'taunt' },
  duelist: { thrust: 'thrust', lunge: 'thrust', flick: 'thrust', cut: 'cut', chop: 'cut', graze: 'cut', feint: 'cut', sweep: 'rise_cut', flurry: 'rise_cut', spin: 'spin', circle: 'spin', drag: 'drag', stance: 'guard', bow: 'cut', retreat: 'guard', slip: 'cut', step: 'cut', raise: 'cut', drink: 'cut' },
  alchemist: { flung: 'throw', drop: 'throw', swing: 'throw', thrust: 'pour', point: 'cast', gather: 'raise', brace: 'guard' },
  elementalist: { bolt: 'cast', dart: 'cast', blast: 'cast', flick: 'cast', press: 'cast', rays: 'cast', stroke: 'cast', lash: 'cast', gust: 'cast', sand: 'cast', swing: 'cast', pour: 'pour', gather: 'gather', still: 'gather', brace: 'guard' },
  hexweaver: { pin: 'hex', stab: 'hex', lunge: 'hex', strike: 'hex', cut: 'hex', chop: 'hex', swing: 'hex', gust: 'cast', spit: 'cast', salt: 'cast', scatter: 'cast', press: 'cast', gather: 'gather', reflect: 'guard', brace: 'guard' },
  oracle: { bolt: 'cast', lance: 'cast', lash: 'cast', point: 'cast', thread: 'cast', echo: 'cast', scatter: 'cast', sand: 'cast', pour: 'cast', cut: 'shear', swing: 'shear', thrust: 'cast', raise: 'raise', ward: 'guard', veil: 'guard' },
  vessel: { gather: 'gather', gust: 'cast', strike: 'cast' },
};
// the stream's shape per mechanic: width, a curve, several rays, a scatter of particles
const STYLE = { dart: { w: 14 }, flick: { w: 14 }, bolt: { w: 26 }, lance: { w: 30 }, blast: { w: 54 }, press: { w: 40 }, stroke: { w: 30, bow: 60 }, lash: { w: 22, bow: 120 }, gust: { w: 70, bow: 30 }, rays: { w: 16, rays: 3 }, thread: { w: 10, bow: 40 }, echo: { w: 20, rays: 2 }, scatter: { w: 12, rays: 4 }, sand: { w: 12, rays: 4 }, spit: { w: 18 }, salt: { w: 12, rays: 4 }, point: { w: 22 }, pour: { w: 36 }, swing: { w: 30, bow: 90 }, strike: { w: 30 } };

const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const ELS = hy.ELEM;

// ---- poses: each passed the logic pass (extension on a strike, weapon held as it is held, face clear)
const POSE = {
  bulwark: {
    strike: { pose: { torso: 6, head: 2, upperarm_n: -96, forearm_n: 100, hand_n: 4, thigh_n: -36, shin_n: 40, thigh_f: 30 }, at: [260, 640], scale: 1.18, rot: 2, act: 'strike', weapon: 'mace' },
    hook: { pose: { torso: 6, head: 2, upperarm_n: -96, forearm_n: 100, hand_n: 4, thigh_n: -36, shin_n: 40, thigh_f: 30 }, at: [260, 640], scale: 1.18, rot: 2, act: 'strike', weapon: 'mace' },
    shove: { pose: { torso: 22, head: -4, upperarm_f: -56, forearm_f: 12, hand_f: 34, upperarm_n: 20, forearm_n: -30, thigh_n: -56, shin_n: 52, thigh_f: 44, shin_f: 4 }, at: [300, 520], scale: 1.12, rot: 3 },
    guard: { pose: { torso: 14, head: 4, thigh_n: -60, shin_n: 80, thigh_f: 30, shin_f: 30, upperarm_f: -14, forearm_f: -6, upperarm_n: -20, forearm_n: -30, hand_n: 40 }, at: [400, 500], scale: 1.12, rot: -3 },
    taunt: { pose: { torso: 4, head: -4, thigh_n: -24, shin_n: 26, thigh_f: 22, upperarm_f: -14, forearm_f: -6, upperarm_n: 10, forearm_n: -20, hand_n: 30 }, at: [360, 510], scale: 1.12 },
  },
  duelist: {
    thrust: { pose: { torso: 35, head: -25, thigh_n: -70, shin_n: 75, thigh_f: 40, shin_f: 0, upperarm_n: -66, forearm_n: -4, hand_n: -6, upperarm_f: -20, forearm_f: -150, cape: -38 }, at: [320, 440], scale: 1.08, rot: 2, act: 'thrust', weapon: 'rapier' , vary: { duelist_executioner: { upperarm_n: -110, forearm_n: 60, hand_n: -40, upperarm_f: 0, forearm_f: 0 } } },
    cut: { pose: { torso: 32, head: -20, thigh_n: -64, shin_n: 70, thigh_f: 40, shin_f: 0, upperarm_n: -70, forearm_n: -4, hand_n: -6, upperarm_f: -20, forearm_f: -150, cape: -38 }, at: [280, 460], scale: 1.05, rot: 4, act: 'strike', weapon: 'rapier' , vary: { duelist_executioner: { upperarm_n: -110, forearm_n: 60, hand_n: -40, upperarm_f: 0, forearm_f: 0 } } },
    rise_cut: { pose: { torso: 20, head: -10, upperarm_n: -92, forearm_n: -8, hand_n: 10, upperarm_f: -20, forearm_f: -150, thigh_n: -52, shin_n: 60, thigh_f: 40, cape: -50 }, at: [300, 470], scale: 1.05, rot: 6, act: 'strike', weapon: 'rapier' , vary: { duelist_executioner: { upperarm_f: 0, forearm_f: 0 } } },
    spin: { pose: { torso: 10, head: -6, upperarm_n: -42, forearm_n: -4, hand_n: -6, upperarm_f: -80, forearm_f: -10, thigh_n: -40, shin_n: 40, thigh_f: 34, cape: -70 }, at: [430, 480], scale: 0.95, rot: 4, act: 'strike', weapon: 'rapier' , vary: { duelist_executioner: { upperarm_f: 0, forearm_f: 0 } } },
    drag: { pose: { torso: -24, head: 10, upperarm_n: -84, forearm_n: -6, upperarm_f: -74, forearm_f: -10, thigh_n: -50, shin_n: 20, thigh_f: 40, shin_f: 10, cape: -20 }, at: [330, 470], scale: 1.1, rot: 2, hide: ['rapier', 'dagger'] , vary: { duelist_executioner: { upperarm_f: 0, forearm_f: 0 } } },
    guard: { pose: { torso: 8, head: -10, upperarm_n: -40, forearm_n: 0, hand_n: -40, upperarm_f: -20, forearm_f: -150, thigh_n: -40, shin_n: 44, thigh_f: 36, cape: -30 }, at: [330, 500], scale: 1.05, rot: -3, weapon: 'rapier' , vary: { duelist_executioner: { upperarm_n: -50, forearm_n: 0, hand_n: -40, upperarm_f: 0, forearm_f: 0 } } },
    salute: { pose: { torso: 14, head: -8, upperarm_n: -165, forearm_n: 45, hand_n: -20, upperarm_f: 60, forearm_f: 20, thigh_n: -20, shin_n: 22, thigh_f: 18, cape: -20 }, at: [380, 520], scale: 1.05, weapon: 'rapier' , vary: { duelist_executioner: { upperarm_f: 0, forearm_f: 0 } } },
  },
  alchemist: {
    // far-arm angles rebased (2026-12-16) from the old raised-bottle rest to the low-ready rest: same world angles
    throw: { pose: { torso: 6, head: 0, upperarm_n: -120, forearm_n: 30, hand_n: 0, upperarm_f: -43.7, forearm_f: -46.4, hand_f: 124.1, thigh_n: -44, shin_n: 46, thigh_f: 36 }, at: [300, 480], scale: 1.1, rot: 3, hide: ['flask'], act: 'thrust' , vary: { alchemist_plaguewright: { upperarm_n: -105, forearm_n: 45 } } },
    pour: { pose: { torso: 6, head: 6, upperarm_n: -120, forearm_n: 30, hand_n: 70, upperarm_f: -53.7, forearm_f: -46.4, hand_f: 124.1, thigh_n: -40, shin_n: 44, thigh_f: 36 }, at: [320, 480], scale: 1.1, rot: 3 , vary: { alchemist_plaguewright: { upperarm_n: -105, forearm_n: 45 } } },
    cast: { pose: { torso: 6, head: 0, upperarm_n: -120, forearm_n: 30, hand_n: 0, upperarm_f: -43.7, forearm_f: -46.4, hand_f: 124.1, thigh_n: -40, shin_n: 40, thigh_f: 34 }, at: [300, 480], scale: 1.1, rot: 3, hide: ['flask'], act: 'thrust' , vary: { alchemist_plaguewright: { upperarm_n: -105, forearm_n: 45 } } },
    raise: { pose: { torso: 6, head: -10, upperarm_n: -120, forearm_n: 30, hand_n: -30, upperarm_f: -63.7, forearm_f: -56.4, hand_f: 124.1, thigh_n: -24, shin_n: 26, thigh_f: 22 }, at: [360, 500], scale: 1.08 , vary: { alchemist_plaguewright: { upperarm_n: -105, forearm_n: 45 } } },
    guard: { pose: { torso: 6, head: -6, upperarm_n: -60, forearm_n: -40, hand_n: 0, upperarm_f: -63.7, forearm_f: -56.4, hand_f: 124.1, thigh_n: -30, shin_n: 32, thigh_f: 26 }, at: [380, 490], scale: 1.08, rot: -3 },
  },
  elementalist: {
    cast: { pose: { torso: 8, head: -8, upperarm_n: -42, forearm_n: 46, hand_n: -10, upperarm_f: 60, forearm_f: -20, thigh_n: -36, shin_n: 36, thigh_f: 30 }, at: [300, 480], scale: 1.1, rot: 3, hide: ['sign'] },
    pour: { pose: { torso: 10, head: -14, upperarm_n: -70, forearm_n: 60, hand_n: 20, upperarm_f: 60, forearm_f: -20, thigh_n: -36, shin_n: 36, thigh_f: 30 }, at: [320, 490], scale: 1.1, rot: 2, hide: ['sign'] },
    gather: { pose: { torso: 4, head: -6, upperarm_n: -20, forearm_n: 40, hand_n: 0, upperarm_f: 60, forearm_f: -20, thigh_n: -24, shin_n: 26, thigh_f: 22 }, at: [380, 500], scale: 1.1, hide: ['sign'] },
    guard: { pose: { torso: 4, head: -6, upperarm_n: -20, forearm_n: 40, hand_n: 0, upperarm_f: 60, forearm_f: -20, thigh_n: -24, shin_n: 26, thigh_f: 22 }, at: [380, 500], scale: 1.1, rot: -3, hide: ['sign'] },
  },
  hexweaver: {
    hex: { pose: { torso: 12, head: 8, upperarm_n: 0, forearm_n: -10, upperarm_f: 40, forearm_f: -30, thigh_n: -40, shin_n: 40, thigh_f: 34 }, at: [330, 490], scale: 1.12, rot: 3 },
    cast: { pose: { torso: 18, head: -10, upperarm_n: 20, forearm_n: 0, hand_n: -10, upperarm_f: 60, forearm_f: -30, thigh_n: -40, shin_n: 40, thigh_f: 34 }, at: [300, 480], scale: 1.1, rot: 3, hide: ['pin'] },
    gather: { pose: { torso: 4, head: 0, upperarm_n: 0, forearm_n: -10, upperarm_f: 10, forearm_f: -40, thigh_n: -24, shin_n: 26, thigh_f: 22 }, at: [380, 500], scale: 1.1 },
    guard: { pose: { torso: 4, head: 0, upperarm_n: 0, forearm_n: -10, upperarm_f: 10, forearm_f: -40, thigh_n: -24, shin_n: 26, thigh_f: 22 }, at: [380, 500], scale: 1.1, rot: -3 },
  },
  oracle: {
    cast: { pose: { torso: 16, head: -8, upperarm_f: -84, forearm_f: -6, hand_f: -10, upperarm_n: 40, forearm_n: -30, thigh_n: -34, shin_n: 34, thigh_f: 30 }, at: [300, 470], scale: 1.1, rot: 2, hide: ['hourglass', 'robe_front'] },
    shear: { pose: { torso: 20, head: -16, upperarm_f: -130, forearm_f: -20, hand_f: -20, upperarm_n: 40, forearm_n: -30, thigh_n: -40, shin_n: 40, thigh_f: 34 }, at: [310, 480], scale: 1.1, rot: 3, hide: ['hourglass', 'robe_front'] },
    raise: { pose: { torso: 10, head: -30, upperarm_f: -150, forearm_f: -10, hand_f: -20, upperarm_n: 30, forearm_n: -30, thigh_n: -30, shin_n: 30, thigh_f: 26 }, at: [300, 480], scale: 1.1, rot: 2, hide: ['hourglass', 'robe_front'] },
    guard: { pose: { torso: 4, head: -6, upperarm_f: -40, forearm_f: -20, upperarm_n: 20, forearm_n: -10, thigh_n: -20, shin_n: 20, thigh_f: 18 }, at: [380, 490], scale: 1.1, rot: -3, hide: ['hourglass', 'robe_front'] },
  },
  vessel: {
    cast: { pose: { torso: 6, head: -6, upperarm_n: -105, forearm_n: -60, upperarm_f: 30, forearm_f: -20 }, at: [320, 480], scale: 1.1, rot: 2 },
    gather: { pose: { torso: 0, head: -6, upperarm_n: -105, forearm_n: -60, upperarm_f: 30, forearm_f: -20 }, at: [380, 490], scale: 1.1 },
  },
};
// archetypes that land a blow on a foe, those that land none, and each class's plain attack
const BLOWS = new Set(['strike', 'hook', 'shove', 'thrust', 'cut', 'rise_cut', 'spin', 'drag', 'throw', 'pour', 'cast', 'raise', 'hex', 'shear']);
const NO_BLOW = new Set(['guard', 'taunt', 'salute']);
const ATTACK = { bulwark: 'strike', duelist: 'cut', alchemist: 'throw', elementalist: 'cast', hexweaver: 'hex', oracle: 'cast', vessel: 'cast' };
// where each class acts from: the hand a cast leaves, the weapon whose head or point lands
const HAND = { bulwark: 'hand_n', duelist: 'hand_n', alchemist: 'hand_n', elementalist: 'hand_n', hexweaver: 'hand_n', oracle: 'hand_f', vessel: 'hand_n' };

// the foe's answer to the card: execute and finisher cards bring it down, pulls drag it, the rest strike it back
function foePose(card, arch) {
  const fx = new Set((card.fx || []).map(f => f.t)), st = (card.fx || []).map(f => f.s || '').join(' ');
  if (arch === 'hook' || arch === 'drag' || fx.has('pull')) return 'pulled';
  if (fx.has('execute') || fx.has('consume')) return 'kneel';
  if (/stun|fear|daze|doom|weak/.test(st)) return 'cower';
  if (/bleed|poison|rot/.test(st)) return 'doubled';
  return 'recoil';
}
const many = card => card.target === 'all_enemies';

function heroCard(id, { course } = {}) {
  const card = S.CARDS[id], d = S.describe(id).split(' '), rigKey0 = d[1] === 'hand-made' ? card.cls : d[1];
  const cs = hy.courseOf(id, course), isEl = ELS.includes(cs);
  const cls = card.cls, route = HR.HERO[id] || [null, null], mech = route[1] || (d[0] === 'block' ? 'brace' : 'bolt');
  let A = (ARCH[cls] || {})[mech] || (d[0] === 'block' ? 'guard' : Object.keys(POSE[cls])[0]);
  // the picture follows what the card does: a card that deals damage shows the blow landing, one that deals none shows no blow
  const dmg = (card.fx || []).some(f => f.t === 'dmg'), foeT = /enem/.test(card.target || '');
  if (dmg && foeT && NO_BLOW.has(A)) A = ATTACK[cls];
  else if (dmg && foeT && A === 'gather') A = 'draw_in';
  else if (!dmg && BLOWS.has(A)) A = d[0] === 'block' ? 'guard' : 'gather';
  const T = POSE[cls][A === 'draw_in' ? 'gather' : A] || POSE[cls][Object.keys(POSE[cls])[0]];
  const fig = cls === 'elementalist' ? elKey(rigKey0, cs) : rigKey0;
  const C = hy.card(id, { course: cs, land: [820, 300] }), pal = C.pal;
  const V = (T.vary || {})[fig.replace(/_(fire|frost|lightning|water|toxin|void)$/, '')] || {}, pose = Object.assign({}, T.pose, V);
  const opts = { at: T.at, scale: T.scale, rot: d[0] === 'attack' && T.rot >= 2 ? T.rot : undefined, hide: T.hide || [], hand: HAND[cls], act: T.act, weapon: T.weapon };
  const R = hy.heroProbe(C, fig, pose, opts), hand = R.J(HAND[cls]);
  const st = STYLE[mech] || { w: 26 };
  const fp = foePose(card, A);
  C.mech = mech; C.arch = A;
  const ARCHS = { strike, hook: strike, shove, guard, taunt, thrust, cut, rise_cut: riseCut, spin, drag, salute, throw: throwIt, pour, cast, raise, gather, draw_in: drawIn, hex, shear };
  (ARCHS[A] || cast)(C, R, { card, cls, cs, isEl, hand, st, fp, mech, A, pal });
  return C.svg();
}
// an Elementalist's rig shows its course in the hand's sign
function elKey(key, cs) { const base = key.replace(/_(fire|frost|lightning|water|toxin|void)$/, ''), el = ELS.includes(cs) ? cs : 'fire'; return base === 'elementalist' ? 'elementalist_' + el : base + '_' + el; }

// ---- archetypes: each draws the foes, the hero, the trail and the hit in the order the style asks
function strike(C, R, o) {   // a blunt weapon brought over, head landing on top of the foe's hood
  const head = R.tip('mace'), fist = R.J('hand_n');
  const F = hy.foeAt(C, o.A === 'hook' ? 'pulled' : 'stand', 'head', [head[0] + 34, head[1] + 62], { h: 520, feet: 612, fit: true });
  if (many(o.card)) hy.foe(C, 'recoil', { at: [Math.min(955, F.head[0] + 150), 590], h: 440, back: true });
  const arc = hy.swingArc(R.J('forearm_n'), head, 78);
  if (o.isEl) hy.stream(C, o.cs, arc.slice(0, -1), 22); else C.smear(arc[0], arc[arc.length - 1], -Math.hypot(head[0] - arc[0][0], head[1] - arc[0][1]) * 0.33, 60, { op: 0.5 });
  R.draw();
  hy.hit(C, [head[0] + 6, head[1] + 4], 100, [0.3, -1], { on: F });
}
function shove(C, R, o) {   // the door driven flat into the foe
  const face = R.most('door', [1, 0]);
  C.streaks({ from: [face[0] - 80, face[1] + 40], dir: [1, 0], n: 12, len: 480, spread: 200, col: C.pal[3], op: 0.4 });
  const F = hy.foeAt(C, 'recoil', 'front', [face[0] + 20, face[1] + 60], { h: 520, feet: 610 });
  hy.hit(C, [face[0] + 10, face[1] + 40], 130, [1, -0.1], { on: F });
  R.draw();
}
function guard(C, R, o) {   // the blow comes in and stops on the guard: a door's edge, a parrying blade, a ward
  let stop;
  if (o.cls === 'bulwark') { const top = R.most('door', [0.3, -1]), band = R.pts('door').filter(q => q[1] > top[1] + 70 && q[1] < top[1] + 130); stop = band.reduce((m, q) => q[0] > m[0] ? q : m, band[0] || top); }   // the door's leading edge a hand below the rim
  else if (o.cls === 'duelist') { const t = R.tip('rapier'), h = R.J('hand_n'); stop = [h[0] + (t[0] - h[0]) * 0.55, h[1] + (t[1] - h[1]) * 0.55]; }   // taken on the forte, as a fencer parries
  if (stop) { hy.foeAt(C, 'hack', 'blade', [stop[0] + 6, stop[1] - 4], { h: 500, feet: 610, fit: true }); R.draw(); hy.hit(C, stop, 100, [-1, 0.4]); return; }
  // the ward rings the body; the blow lands on its leading curve at shoulder height, well clear of the face
  const c0 = R.J('torso'), hb = R.bbox('head'), Rw = 270, c = [c0[0], c0[1] - 60], ry = Rw * 0.9, y = Math.min(Math.max(hb[3] + 30, c[1] - ry * 0.8), c[1] - ry * 0.5);
  const wp = [c[0] + Rw * Math.sqrt(Math.max(0, 1 - ((y - c[1]) / ry) ** 2)), y];
  if (wp[0] - hb[2] < 110) wp[0] = hb[2] + 110;
  hy.foeAt(C, 'hack', 'blade', [wp[0] + 8, wp[1] - 6], { h: 500, feet: 610, fit: true });
  C.raw(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${Rw}" ry="${ry}" fill="none" stroke="${C.pal[3]}" stroke-width="9" opacity="0.32"/><ellipse cx="${c[0]}" cy="${c[1]}" rx="${Rw - 14}" ry="${(Rw - 14) * 0.9}" fill="none" stroke="${C.pal[3]}" stroke-width="3" opacity="0.6" stroke-dasharray="26 16"/>`);
  R.draw();
  hy.hit(C, wp, 100, [1, -0.3], { el: o.isEl ? o.cs : 'physical' });
}
function taunt(C, R, o) { hy.foe(C, 'stand', { at: [930, 600], h: 500 }); R.draw(); }
function salute(C, R, o) { R.draw(); const t = R.tip('rapier'); C.raw(`<circle cx="${t[0]}" cy="${t[1]}" r="10" fill="${C.pal[3]}" opacity="0.8"/>`); }
function thrust(C, R, o) {   // the point arrives before the body: the foe's chest on the point
  const tip = R.tip('rapier'), h = R.J('hand_n');
  const F = hy.foeAt(C, o.fp, 'chest', [tip[0] + 40, tip[1] + 6], { h: 520, feet: 610 });
  C.fill(`M${h[0]},${h[1] - 26}L${tip[0]},${tip[1] - 4}L${tip[0]},${tip[1] + 4}L${h[0]},${h[1] + 26}Z`, C.pal[3], 0.3);
  R.draw();
  if (o.isEl) hy.stream(C, o.cs, [h, [(h[0] + tip[0]) / 2, (h[1] + tip[1]) / 2], tip], 18, { source: h });
  hy.hit(C, [tip[0] + 14, tip[1]], 110, [1, 0], { on: F });
}
function cut(C, R, o) {   // a level cut: the smear runs along the blade into the foe at the point
  const tip = R.tip('rapier'), h = R.J('hand_n');
  const F = hy.foeAt(C, o.fp, 'chest', [tip[0] + 40, tip[1] + 10], { h: 520, feet: 610 });
  if (o.isEl) hy.stream(C, o.cs, [[h[0] - 260, h[1] + 90], [h[0] - 40, h[1] + 30], [tip[0] - 20, tip[1]]], 20); else C.smear([h[0] - 260, h[1] + 90], [tip[0] + 30, tip[1]], 60, 60);
  R.draw();
  hy.hit(C, [tip[0] + 6, tip[1] + 2], 105, [1, 0.2], { on: F });
}
function riseCut(C, R, o) {   // a rising cut through two foes, blood along the arc
  const tip = R.tip('rapier'), start = [1060, 470];
  hy.foe(C, 'stand', { at: [1010, 560], h: 470, back: true });
  hy.foe(C, 'doubled', { at: [800, 590], h: 520 });
  if (o.isEl) hy.stream(C, o.cs, [start, [(start[0] + tip[0]) / 2 + 60, (start[1] + tip[1]) / 2 + 40], tip], 22); else C.smear(start, tip, -120, 80);
  R.draw();
  for (const t of [0.62, 0.15]) { const x = tip[0] + (start[0] - tip[0]) * t, y = tip[1] + (start[1] - tip[1]) * t; C.drops([[x + 40, y - 40, 1], [x + 70, y - 10, 0.8], [x + 20, y - 70, 0.7]], '#b01e14', { r: 9, dir: [1, -0.3] }); }
}
function spin(C, R, o) {   // a full turn: the wheel of the cut through every foe
  const tip = R.tip('rapier'), h = R.J('hand_n'), cx = h[0] - 40, rx = tip[0] - cx + 20;
  hy.foe(C, 'recoil', { at: [170, 590], h: 460, back: true, flip: true });
  const F = hy.foeAt(C, o.fp, 'chest', [tip[0] + 40, tip[1] + 10], { h: 480, feet: 610 });
  C.raw(`<ellipse cx="${cx}" cy="${tip[1] + 30}" rx="${rx}" ry="120" fill="none" stroke="${C.pal[2]}" stroke-width="46" opacity="0.5"/><ellipse cx="${cx}" cy="${tip[1] + 30}" rx="${rx}" ry="120" fill="none" stroke="${C.pal[3]}" stroke-width="10" opacity="0.8" stroke-dasharray="900 300"/>`);
  R.draw();
  hy.hit(C, [tip[0] + 10, tip[1]], 105, [1, 0], { on: F });
}
function drag(C, R, o) {   // a chain from the fist to a hook in the foe's collar
  const F = hy.foe(C, 'pulled', { at: [900, 600], h: 540 }), a = R.J('hand_n'), b = [F.head[0] + 20, F.head[1] + 70];
  C.streaks({ from: [b[0] - 40, b[1] + 40], dir: [-1, 0.2], n: 10, len: 300, spread: 160, col: C.pal[3], op: 0.35 });
  for (let i = 0; i < 15; i++) { const t = i / 14, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    P.at(C, p[0], p[1], ang + (i % 2 ? 90 : 0), 1, C2 => C2.raw(`<ellipse cx="0" cy="0" rx="20" ry="10" fill="none" stroke="#140a06" stroke-width="10"/><ellipse cx="0" cy="0" rx="20" ry="10" fill="none" stroke="#9a9ea6" stroke-width="5"/>`)); }
  R.draw();
}
// a stream leaving the hand: its shape from the card's mechanic, landing on the foe
function cast(C, R, o) {
  const src = R.J(o.cls === 'oracle' ? 'hand_f' : 'hand_n');
  const F = hy.foe(C, o.fp, { at: [930, 600], h: 520 });
  if (many(o.card)) hy.foe(C, 'cower', { at: [1050, 580], h: 440, back: true });
  R.draw();
  const tgt = [F.chest[0] - 10, F.chest[1] + (o.cs === 'toxin' ? 80 : 0)], el = o.isEl ? o.cs : 'void', st = o.st;
  const n = st.rays || 1;
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * 50, mid = [(src[0] + tgt[0]) / 2, (src[1] + tgt[1]) / 2 - (st.bow || 0) + off * 0.5];
    if (o.isEl) hy.stream(C, el, [[src[0] + 20, src[1]], mid, [tgt[0], tgt[1] + off * 0.4]], st.w, { source: src });
    else C.line(`M${src[0] + 20},${src[1]}Q${mid[0]},${mid[1]} ${tgt[0]},${tgt[1] + off * 0.4}`, { w: st.w * 0.5, col: C.pal[3], op: 0.7 });
  }
  hy.hit(C, tgt, 130, [1, 0], { on: F });
}
function shear(C, R, o) {   // the hand cuts the air from low to high; a seam opens through the foe
  const src = R.J('hand_f'), F = hy.foe(C, o.fp, { at: [900, 600], h: 520 });
  R.draw();
  hy.stream(C, o.isEl ? o.cs : 'void', [[src[0] + 20, src[1]], [640, 200], [F.chest[0], F.chest[1] - 40], [1000, 440]], 22, { source: src });
  hy.hit(C, [F.chest[0], F.chest[1] - 30], 120, [1, 0.6], { on: F });
}
function raise(C, R, o) {   // the hand raised: the course falls on the foe from above
  const F = hy.foe(C, o.fp === 'recoil' ? 'kneel' : o.fp, { at: [860, 600], h: 520 });
  R.draw();
  const el = o.isEl ? o.cs : 'void';
  hy.stream(C, el, [[F.head[0] - 110, 50], [F.head[0] - 80, F.head[1]], [F.head[0] - 40, 560]], 22);
  hy.hit(C, [F.head[0] - 60, F.head[1] + 140], 140, [0, 1], { on: F });
}
function gather(C, R, o) {   // a power: the course drawn in to the open hand and held there, no foe
  const hd = R.J(HAND[o.cls]), el = o.isEl ? o.cs : 'void';
  const c = [hd[0] + 26, hd[1] - 8];   // held in the open hand: the hand is its source
  R.draw();
  for (let i = 0; i < 26; i++) { const a = (C.r() - 0.5) * Math.PI * 1.4, d = 70 + C.r() * 170, p = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d * 0.75], u = [(c[0] - p[0]) / d, (c[1] - p[1]) / d], l = 18 + C.r() * 30;
    C.raw(`<path d="M${p[0].toFixed(1)},${p[1].toFixed(1)}l${(u[0] * l).toFixed(1)},${(u[1] * l).toFixed(1)}" stroke="${C.pal[3]}" stroke-width="${(2 + C.r() * 3).toFixed(1)}" stroke-linecap="round" opacity="${(0.4 + C.r() * 0.5).toFixed(2)}"/>`); }
  held(C, c, 70);
}
// the course held in or ahead of the hand: a glow and a bright core, no burst (nothing has been struck)
function held(C, c, r) {
  C.glow(c[0], c[1], r * 2.2, C.pal[3], 0.55);
  C.raw(`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 0.34).toFixed(1)}" fill="${C.pal[3]}" opacity="0.9"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#fff8e8" opacity="0.95"/>`);
}
// drawn out of the foe: the course leaves the foe where it is torn out and runs back into the open hand
function drawIn(C, R, o) {
  const F = hy.foe(C, o.fp, { at: [900, 600], h: 520 }), hand = R.J(HAND[o.cls]), el = o.isEl ? o.cs : 'void';
  const src = [F.chest[0] - 20, F.chest[1]], mid = [(src[0] + hand[0]) / 2, Math.min(src[1], hand[1]) - 60];
  R.draw();
  hy.hit(C, src, 110, [-1, 0], { on: F, el });
  hy.stream(C, el, [src, mid, [hand[0] + 24, hand[1] - 6]], 18, { source: src });
  held(C, [hand[0] + 22, hand[1] - 8], 46);
}
function throwIt(C, R, o) {   // the arm follows through; the flask flies on an arc and bursts on the foe
  const h = R.J('hand_n'), F = hy.foe(C, o.fp, { at: [930, 600], h: 520 }), tgt = [F.chest[0] - 10, F.chest[1] - 20];
  const mid = [(h[0] + tgt[0]) / 2, Math.min(h[1], tgt[1]) - 90];
  C.raw(`<path d="M${h[0] + 30},${h[1]}Q${mid[0]},${mid[1]} ${tgt[0]},${tgt[1]}" fill="none" stroke="${C.pal[3]}" stroke-width="3" stroke-dasharray="10 12" opacity="0.6"/>`);
  R.draw();
  const fl = [h[0] + (tgt[0] - h[0]) * 0.55, h[1] + (tgt[1] - h[1]) * 0.55 - 70];
  hy.obj(C, 'fl_fire', { at: fl, h: 110, rot: 40, halo: false });
  hy.hit(C, tgt, 140, [1, 0.2], { on: F });
}
function pour(C, R, o) {   // the flask or the hand tipped over a foe on its knees
  const F = hy.foe(C, 'kneel', { at: [860, 600], h: 520 });
  R.draw();
  const mouth = o.cls === 'alchemist' ? R.tip('flask') : R.J('hand_n'), el = o.isEl ? o.cs : 'water';
  hy.stream(C, el, [mouth, [mouth[0] + 120, mouth[1] - 30], [F.head[0] - 40, F.head[1] + 20], [F.head[0], F.head[1] + 90]], 30, { pour: true, source: mouth });
  hy.hit(C, [F.head[0] + 10, F.head[1] + 120], 140, [0.6, 1], { on: F });
}
function hex(C, R, o) {   // the pin through the poppet; beyond, the foe takes it
  const F = hy.foe(C, o.fp === 'recoil' ? 'doubled' : o.fp, { at: [900, 600], h: 520 });
  R.draw();
  hy.hit(C, [F.chest[0], F.chest[1] + (o.cs === 'toxin' ? 90 : 10)], o.cs === 'toxin' ? 110 : 130, [1, 0.3], { on: F, el: o.isEl ? o.cs : 'void' });
}

module.exports = { heroCard, ARCH, POSE, foePose };
