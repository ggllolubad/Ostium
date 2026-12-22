'use strict';
// The hybrid style (rd/HYBRID_STYLE.md) as code: every card made with these helpers gets the same palette rule, the
// same foes, the same object verbs, the same scales. A card file only says what is particular to it.
const path = require('path'), fs = require('fs');
const { Card, smooth, poly, capsule, DK, f } = require('./kit');
const { rigFig } = require('./rig');
const P = require('./parts');
const E = require('./elem');
const OBJ = '/home/claude/ostium/build/emblem2/_objcut';
const ELEM = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void'];

// ---- card, palette, tilt (rules 1, 2)
// cards drawn ahead of their data (docs/design/art-new-cards-01.md): the effects their work order describes, so the
// palette rule can read them; the real entry in data/cards.json wins as soon as it exists
const DRAFTS = {
  du_misericorde: { cls: 'duelist', target: 'enemy', cat: 'physical', fx: [{ t: 'dmg', n: 3 }, { t: 'execute', n: 5, if: 't.mark>0' }] },
  du_nick: { cls: 'duelist', target: 'enemy', cat: 'physical', fx: [{ t: 'status', n: 1, s: 'bleed' }, { t: 'status', n: 2, s: 'bleed', if: 'same_target' }] },
  bw_bloodied_oath: { cls: 'bulwark', target: 'self', cat: 'physical', fx: [{ t: 'self_dmg', n: 2 }, { t: 'status', n: 1, s: 'thrift', to: 'self' }] },
  al_corked_bottle: { cls: 'alchemist', target: 'enemy', cat: 'physical', fx: [{ t: 'dmg', n: 5 }, { t: 'apply', n: 2, e: 'fire', if: 'dosed' }] },
  el_spill_the_well: { cls: 'elementalist', target: 'enemy', cat: 'attuned', fx: [{ t: 'dmg', n: 2, per: 't.attuned', max: 12 }] },
  du_opened_seam: { cls: 'duelist', target: 'enemy', cat: 'physical', fx: [{ t: 'status', n: 2, s: 'bleed' }, { t: 'status', n: 3, s: 'bleed', if: 't.mark>0' }] },
  du_telltale: { cls: 'duelist', target: 'enemy', cat: 'physical', fx: [{ t: 'status', n: 1, s: 'mark' }] },
};
Object.assign(DRAFTS, require('./drafts_exhaust.json'));   // the exhaust update's new cards (2026-12-11), drawn ahead of their data
const CARDS = Object.assign({}, DRAFTS, JSON.parse(fs.readFileSync('/home/claude/ostium/data/cards.json', 'utf8')));
const cardOf = id => CARDS[id.replace(/__hy$/, '')] || {};
const seedOf = id => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 9973 + 1;
function typeOf(id) { return DK.typeOf(cardOf(id)); }
// the card's course: named by the card file, else its category, else the element a physical card applies (Arc Cut shows
// its lightning), else physical; an attuned card shows the Elementalist's default ink (water) unless the file names one
function courseOf(id, course) { if (course) return course; const cd = cardOf(id), c = cd.cat; if (ELEM.includes(c)) return c; if (c === 'attuned') return 'water';
  const ap = (cd.fx || []).find(x => x.t === 'apply' && ELEM.includes(x.e)); return ap ? ap.e : 'physical'; }
function palOf(id, course) { const cs = courseOf(id, course); return ELEM.includes(cs) ? DK.PAL[cs] : DK.PAL[typeOf(id)]; }
// the camera's tilt by type: [lowest, highest, default], in degrees, positive leaning the hero into the act
const TILT = { attack: [2, 8, 4], skill: [-5, 0, -3], power: [-2, 2, 0] };
const warn = (C, m) => { (C.warns = C.warns || []).push(m); console.warn('  HY ' + C.id + ': ' + m); };
function tiltOf(id, want, C) { const [lo, hi, d] = TILT[typeOf(id)]; if (want == null) return d; if (C && (want < lo || want > hi)) warn(C, `tilt ${want} outside ${typeOf(id)} ${lo}..${hi}, clamped`); return Math.max(lo, Math.min(hi, want)); }
// a new card: its seed, palette and light by rule; the light sits on the landing point
function card(id, { land, course } = {}) {
  const cs = courseOf(id, course), pal = palOf(id, cs);
  const C = new Card(id, { seed: seedOf(id), pal, focus: land || [840, 300], course: ELEM.includes(cs) ? cs : undefined });
  const glow = C.glow; C.glow = function (...a) { return keep(C, () => glow.apply(C, a)); };
  C.course = cs; C.tilt = tiltOf(id); C.kind = typeOf(id); C.cardId = id; C.land = land || [840, 300];
  return C;
}

// ---- heroes (rule 3): the game's figure, halo on, tilted by the card's type; the head and acting hand checked in frame
function hero(C, cls, pose, { at, scale = 1.1, rot, hide = [], probe = false, hand, act, weapon, mirror = false } = {}) {
  // mirror: true faces the figure left (passed on to the rig; the joint checks below assume a right-facing figure)
  const o = { at, scale, rot: tiltOf(C.cardId || C.id, rot, probe ? null : C), hide, mirror };
  const R = rigFig(probe ? new Card('x', { back: false }) : C, cls, pose, Object.assign({}, o, probe ? {} : { filter: 'url(#fig)' }));
  if (!probe) { let hb; try { hb = R.bbox('head'); } catch (e) { const j = R.J('head'); hb = [j[0], j[1], j[0], j[1]]; }
    if (hb[1] < 50 || hb[3] > 562 || hb[0] < 0 || hb[2] > 1120) warn(C, `head ${hb.map(Math.round)} not wholly in the window`);
    // the near arm drawn across the face hides it (the rigs draw the near arm over the head)
    const face = [hb[0] + (hb[2] - hb[0]) * 0.3, hb[1] + (hb[3] - hb[1]) * 0.2, hb[2] - (hb[2] - hb[0]) * 0.1, hb[1] + (hb[3] - hb[1]) * 0.55];   // the eyes' band; the chin and gorget may sit behind a forward arm
    for (const b of ['upperarm_n', 'forearm_n', 'hand_n']) { let q; try { q = R.pts(b); } catch (e) { continue; } const inF = q.filter(p => p[0] > face[0] && p[0] < face[2] && p[1] > face[1] && p[1] < face[3]).length;
      if (q.length && inF / q.length > 0.2) { warn(C, `${b} crosses the face`); break; } }
    if (!mirror) anatomy(C, R, pose);
    if (act || weapon) logicChecks(C, R, act, weapon, hand || 'hand_n');
    if (hand) { const p = R.J(hand); if (p[1] < 50 || p[1] > 562 || p[0] < 0 || p[0] > 1120) warn(C, `${hand} at ${p.map(Math.round)} outside the window`); } }
  return R;
}
// the logic pass's measurable rules (art/party/LOGIC_PASS.md §2, §3): a strike lands with the arm near full extension;
// a blunt weapon is held upright and cocked, never inverted; a blade on a thrust runs on from the forearm
const BLUNT = { mace: 1, hammer: 1, flail: 1 }, BLADE = { rapier: 1, dagger: 1, pin: 1, knife: 1 };
function logicChecks(C, R, act, weapon, hand) {
  const side = hand.endsWith('_f') ? '_f' : '_n', sh = R.J('upperarm' + side), el = R.J('forearm' + side), wr = R.J('hand' + side);
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, diff = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const fore = ang(el, wr), bend = diff(ang(sh, el), fore);
  if ((act === 'strike' || act === 'thrust') && bend > 45) warn(C, `${act}: elbow bent ${Math.round(bend)} degrees at contact (extend the arm)`);
  if (weapon) { let tip; try { tip = R.tip(weapon); } catch (e) { return; } const haft = diff(ang(wr, tip), fore);
    if (BLUNT[weapon]) { if (tip[1] > wr[1] + 10) warn(C, `${weapon} inverted: head below the fist`); if (haft < 15 || haft > 110) warn(C, `${weapon} at ${Math.round(haft)} degrees to the forearm (hold it 15..110)`); }
    if (BLADE[weapon] && act === 'thrust' && haft > 30) warn(C, `${weapon} ${Math.round(haft)} degrees off the forearm on a thrust`); }
}
// joints and anatomy (LOGIC_PASS.md §2): every joint bends the way and as far as a body's does. The figures face right
// unmirrored, so a joint's bend is measured on the card: the signed angle from the bone above to the bone below
// (negative turns toward the front of a limb hanging down). Elbows only flex forward and knees only back, neither past
// about 155 degrees; neither runs more than 10 degrees past straight. The shoulder raises an arm forward and up past the
// head but swings it back no more than about 70 degrees behind the body; the hip lifts a thigh forward to about 135 and
// back to about 60. The head keeps within 50 degrees of the torso's line, the torso within -40..70 of the pelvis's,
// and a foot stays within 50 degrees of square to its shin.
const JOINT = {
  elbow: [-160, 12], knee: [-12, 160], shoulder: [-75, 190], hip: [-65, 140], neck: [-50, 50], waist: [-45, 75], ankle: [-55, 55],
};
// the joints' angles at rest, per rig: a three-quarter far arm or a figure facing the viewer (the Vessel) projects
// onto the card with bends a side view would not allow, so each joint's range is widened to take in its own rest
// angle (and a foot is measured against its own rest set, since its drawing's far point may be the heel)
const REST = {};
const FRONT = { vessel: 1 };
function jointAngles(R) {
  const J = n => { try { return R.J(n); } catch (e) { return null; } }, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const wrap = d => ((d % 360) + 540) % 360 - 180, rel = (a0, a1) => wrap(a1 - a0), has = b => !!(R.h && R.h.J[b]);
  const head = J('head'), tor = J('torso'); if (!head || !tor) return {};
  const down = ang(head, tor), out = {};
  for (const s of ['n', 'f']) {
    if (has('upperarm_' + s) && has('forearm_' + s) && has('hand_' + s)) { const sh = J('upperarm_' + s), el = J('forearm_' + s), wr = J('hand_' + s), au = ang(sh, el); out['elbow_' + s] = rel(au, ang(el, wr)); out['shoulder_' + s] = -rel(down, au); }
    if (has('thigh_' + s) && has('shin_' + s) && has('foot_' + s)) { const hp = J('thigh_' + s), kn = J('shin_' + s), an = J('foot_' + s), at = ang(hp, kn), as = ang(kn, an); out['knee_' + s] = rel(at, as); out['hip_' + s] = -rel(down, at);
      let toe; try { toe = R.tip('foot_' + s); } catch (e) { toe = null; } if (toe) out['ankle_' + s] = rel(as, ang(an, toe)); }
  }
  return out;
}
function anatomy(C, R, pose = {}) {
  const key = R.key || '?', base = key.split('_')[0];
  if (!REST[key]) { const { Card: Cd } = require('./kit'); REST[key] = jointAngles(rigFig(new Cd('x', { back: false }), key, {}, { at: [400, 500] })); }
  const now = jointAngles(R), rest = REST[key], wrap = d => ((d % 360) + 540) % 360 - 180;
  for (const [j, v] of Object.entries(now)) {
    const kind = j.replace(/_[nf]$/, ''), r0 = rest[j];
    let [lo, hi] = FRONT[base] && (kind === 'elbow' || kind === 'knee') ? [-165, 165] : JOINT[kind];
    if (kind === 'ankle') { const dv = wrap(v - r0); if (Math.abs(dv) > 50) warn(C, `anatomy: ${j} turned ${Math.round(dv)} degrees from rest (allowed -50..50)`); continue; }
    if (r0 != null) { lo = Math.min(lo, r0 - 15); hi = Math.max(hi, r0 + 15); }
    if (v < lo || v > hi) warn(C, `anatomy: ${j} at ${Math.round(v)} degrees (allowed ${Math.round(lo)}..${Math.round(hi)})`);
  }
  // the neck and waist turn from the rig's upright rest, so they are read from the pose itself
  for (const [j, k] of [['neck', 'head'], ['waist', 'torso']]) { const v = pose[k] || 0, [lo, hi] = JOINT[j]; if (v < lo || v > hi) warn(C, `anatomy: ${j} at ${v} degrees (allowed ${lo}..${hi})`); }
}
// measure a pose before drawing it (to aim effects at the hand or the blade's tip); draw() then puts it on the card
function heroProbe(C, cls, pose, opts = {}) { const R = hero(C, cls, pose, Object.assign({}, opts, { probe: true })); R.draw = () => hero(C, cls, pose, opts); return R; }

// ---- the hit (rule 6): the element's own effect, or the ink spray for a physical blow
// the element effects differ in how much of their radius they fill: the void's hole and the frost's shards read far
// bigger than a fire at the same radius, so each is scaled to look the same size on the card
const EF_SCALE = { fire: 0.8, frost: 0.9, lightning: 0.7, water: 1.0, toxin: 0.9, void: 0.8, physical: 0.85 };
function hit(C, p, R = 150, dir = [1, 0], { on, el } = {}) { if (R < 90 || R > 230) warn(C, `hit radius ${R} outside 100..200`);
  if (on && on.outline) { const xs = on.outline.map(q => q[0]), ys = on.outline.map(q => q[1]); if (p[0] < Math.min(...xs) - 40 || p[0] > Math.max(...xs) + 40 || p[1] < Math.min(...ys) - 40 || p[1] > Math.max(...ys) + 40) warn(C, `the hit at ${p.map(Math.round)} lands in the air, not on its foe`); } const e = el || C.course, k = EF_SCALE[e] || 1;
  if (on) E.cling(C, e, on);
  if (ELEM.includes(e)) E.burst(C, e, p, R * k, dir); else C.burst(p, R * k, { dir }); }
// the element travelling along a path, drawn for that path (rd/elem.js), never a repeated stamp
function stream(C, el, pts, w, o = {}) { if (o.source && Math.hypot(pts[0][0] - o.source[0], pts[0][1] - o.source[1]) > 60) warn(C, `${el} trail starts ${Math.round(Math.hypot(pts[0][0] - o.source[0], pts[0][1] - o.source[1]))} px from its source`); return E.stream(C, el, pts, w, o); }
function fall(C, el, box, n, o) { return E.fall(C, el, box, n, o); }

// ---- foes (rule 4): one family of hooded silhouettes, posed to answer the act. A smooth pillar of a cloak with the
// hood rising out of it, two eyes and nothing else; arms only when the pose needs them, thin and dark. Local units:
// feet on y 0, the hood's top at y -600, facing -x (toward the heroes). The lean turns everything above the knees
// toward -x (negative: away from the heroes, as when struck). Returns points on the card for aiming effects.
const FOE_POSES = {
  stand: { lean: 3, head: 0 },
  strike: { lean: -6, head: -6, F: [[-40, -540], [-62, -650]], cleaver: true },
  raise: { lean: -4, head: -4, F: [[-126, -500], [-186, -612]], cleaver: true },   // the strike wound up with the forearm clear of the hood (Nick cuts across it)
  chop: { lean: 16, head: 8, F: [[-120, -480], [-200, -420]], cleaver: true },
  hack: { lean: 8, head: 6, F: [[-100, -580], [-170, -520]], cleaver: true },   // the cleaver coming down from above onto a guard held high
  recoil: { lean: -18, head: -26 },
  rebound: { lean: -16, head: -22, F: [[-110, -470], [-196, -430]], cleaver: true },   // thrown back by its own blow, the arm still out
  reach: { lean: 4, head: 2, F: [[-110, -450], [-200, -420]] },   // an empty hand reaching out (to grab, to touch)
  doubled: { lean: 20, head: 46, squash: 0.86 },
  pulled: { lean: 28, head: 4, B: [[80, -360], [140, -290]], stagger: true },
  cower: { lean: 14, head: 22, F: [[-132, -410], [-74, -560]], B: [[118, -404], [34, -574]] },   // elbows out wide, forearms up over the hood: reads as arms shielding the head, not lumps on it
  kneel: { lean: 10, head: 4, kneel: true },
  fallen: { lean: 86, head: -14, rigid: true, F: [[-92, -486], [-88, -628]] },   // laid out flat on the floor, hood at the far end, one arm flung out
};
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], mul2 = (a, k) => [a[0] * k, a[1] * k], norm2 = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
// place a foe so that a point of it (head, hand, blade, chest) lands on a target point; returns the foe drawn there
// with fit (and feet), the foe's height is chosen so the part reaches the target while its feet stay on the floor
function foeAt(C, pose, part, target, o = {}) { o = Object.assign({ h: 500 }, o);
  if (o.fit && o.feet != null) { const m0 = foe(C, pose, Object.assign({}, o, { at: [0, 0], measure: true })); o.h = Math.round(o.h * (o.feet - target[1]) / -m0[part][1]); }
  const m = foe(C, pose, Object.assign({}, o, { at: [0, 0], measure: true })); const q = m[part]; return foe(C, pose, Object.assign({}, o, { at: [target[0] - q[0], (o.feet ?? target[1] - q[1])] })); }
function foe(C, pose = 'stand', { at, h = 500, back = false, flip = false, measure = false, F: armF, weapon, hand: handO, gripDir } = {}) {
  // o.hand: 'grip' = the near hand is a closed fist on something the card draws itself (gripDir: the handle's way, on the card);
  // a cleaver drawn after the foe (parts_hx steelCleaver, r2parts cleaver) gets the fist over its handle by itself (regrip)
  // o.F overrides the pose's near arm ([elbow, hand] in the foe's frame); o.weapon: 'cleaver' (the pose's own), 'hammer',
  // 'sword' or 'none'
  const Q0 = FOE_POSES[pose];
  const Q = Q0 && Object.assign({}, Q0, armF ? { F: armF } : {}, weapon ? { cleaver: weapon !== 'none', weapon } : {}); if (!Q) throw new Error('no foe pose ' + pose); if (h < 320 || h > 580) warn(C, `foe height ${h} outside 330..560`);
  const pal = C.pal, s = h / 600 * (back ? 0.85 : 1);
  const D = DK.mix(DK.mix(pal[1], pal[0], 0.3), '#000000', back ? 0.4 : 0.1), hip = [0, -200], th = -Q.lean * Math.PI / 180;
  const rot = (p, t, o) => { const d = [p[0] - o[0], p[1] - o[1]]; return [o[0] + d[0] * Math.cos(t) - d[1] * Math.sin(t), o[1] + d[0] * Math.sin(t) + d[1] * Math.cos(t)]; };
  const sq = Q.kneel ? 0.72 : Q.squash || 1, neck = [0, -470], ht = -Q.head * Math.PI / 180;
  const T = Q.rigid ? p => { const q = rot(p, th, [0, 0]); return [q[0] + 300, q[1] - 96]; } : p => { const k = Math.max(0, Math.min(1, -p[1] / 200)); const q = rot(p, th * k, hip); return [q[0], q[1] * sq]; };
  const H = p => T(rot(p, ht, neck));
  let body = [[-92, 0], [-98, -150], [-82, -320], [-62, -420], [-46, -462]];
  if (Q.stagger) body = [[-150, 0], [-130, -120], [-82, -320], [-62, -420], [-46, -462]];
  if (Q.kneel) body = [[-150, 0], [-168, -80], [-120, -150], [-82, -320], [-62, -420], [-46, -462]];
  // the draped foe (Cole, 2026-12-21: every card). FOE=plain draws the old smooth pillar, for comparison. Same calls, poses
  // and measured points; only the hood's own outline is peaked.
  const CK = CLOAK();
  const hood = CK ? [[-56, -500], [-54, -556], [-14, -594], [40, -602], [65, -554], [58, -486]] : [[-50, -500], [-44, -566], [-12, -600], [26, -592], [50, -548], [54, -486]];
  const back_ = [[64, -430], [86, -320], [100, -150], [96, 0]];
  const outline = body.map(T).concat(hood.map(H)).concat(back_.map(T));
  const shapes = [], edges = [];
  const armD = (sh, A) => { const e = T(A[0]), w = T(A[1]), u = norm2(sub2(w, e)); return capsule(T(sh), e, 30, 24) + capsule(e, w, 24, 18) + capsule(add2(w, mul2(u, 4)), add2(w, mul2(u, 16)), 22, 20); };
  if (Q.B) shapes.push(armD([40, -430], Q.B));
  shapes.push(smooth(outline, true, 0.75));
  if (Q.F) shapes.push(armD([-40, -430], Q.F));
  if (Q.cleaver && Q.weapon === 'hammer') { const w = T(Q.F[1]), e = T(Q.F[0]), d = [w[0] - e[0], w[1] - e[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], hd = [w[0] + u[0] * 96, w[1] + u[1] * 96];
    shapes.push(poly([[w[0] - n[0] * 6, w[1] - n[1] * 6], [hd[0] - n[0] * 6, hd[1] - n[1] * 6], [hd[0] + n[0] * 6, hd[1] + n[1] * 6], [w[0] + n[0] * 6, w[1] + n[1] * 6]]));
    edges.push([[hd[0] - n[0] * 36 + u[0] * 15, hd[1] - n[1] * 36 + u[1] * 15], [hd[0] + n[0] * 36 + u[0] * 15, hd[1] + n[1] * 36 + u[1] * 15]]);
    shapes.push(poly([[hd[0] - n[0] * 40 - u[0] * 18, hd[1] - n[1] * 40 - u[1] * 18], [hd[0] + n[0] * 40 - u[0] * 18, hd[1] + n[1] * 40 - u[1] * 18], [hd[0] + n[0] * 40 + u[0] * 18, hd[1] + n[1] * 40 + u[1] * 18], [hd[0] - n[0] * 40 + u[0] * 18, hd[1] - n[1] * 40 + u[1] * 18]])); }
  else if (Q.cleaver && Q.weapon === 'sword') { const w = T(Q.F[1]), e = T(Q.F[0]), d = [w[0] - e[0], w[1] - e[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
    edges.push([[w[0] + n[0] * 5 + u[0] * 14, w[1] + n[1] * 5 + u[1] * 14], [w[0] + u[0] * 184, w[1] + u[1] * 184]]);
    shapes.push(poly([[w[0] - n[0] * 22, w[1] - n[1] * 22], [w[0] + n[0] * 22, w[1] + n[1] * 22], [w[0] + n[0] * 22 + u[0] * 8, w[1] + n[1] * 22 + u[1] * 8], [w[0] + n[0] * 7 + u[0] * 8, w[1] + n[1] * 7 + u[1] * 8], [w[0] + u[0] * 190, w[1] + u[1] * 190], [w[0] - n[0] * 7 + u[0] * 8, w[1] - n[1] * 7 + u[1] * 8], [w[0] - n[0] * 22 + u[0] * 8, w[1] - n[1] * 22 + u[1] * 8]])); }
  else if (Q.cleaver) { const w = T(Q.F[1]), e = T(Q.F[0]), d = [w[0] - e[0], w[1] - e[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
    edges.push([[w[0] + u[0] * 36 + n[0] * 37, w[1] + u[1] * 36 + n[1] * 37], [w[0] + u[0] * 109 + n[0] * 41, w[1] + u[1] * 109 + n[1] * 41]]);
    shapes.push(poly([[w[0] - n[0] * 7, w[1] - n[1] * 7], [w[0] + u[0] * 100 - n[0] * 7, w[1] + u[1] * 100 - n[1] * 7], [w[0] + u[0] * 112 + n[0] * 44, w[1] + u[1] * 112 + n[1] * 44], [w[0] + u[0] * 34 + n[0] * 40, w[1] + u[1] * 34 + n[1] * 40], [w[0] + n[0] * 8, w[1] + n[1] * 8]])); }
  const nArm = (Q.B ? 1 : 0) + (Q.F ? 1 : 0) + 1;
  const rimOp = back ? 0.3 : 0.6, eyeOp = back ? 0.6 : 0.95, er = pose === 'cower' || pose === 'fallen' ? 0.55 : 1;
  const ckArgs = { C, at, s, flip, back, body, back_, outline, T, H, Q, D, weapon: shapes.slice(nArm), edges, er, eyeOp, handO, gripDir };
  if (!measure && CK && Q.F) { const e = [at[0] + T(Q.F[0])[0] * s * (flip ? -1 : 1), at[1] + T(Q.F[0])[1] * s], w = [at[0] + T(Q.F[1])[0] * s * (flip ? -1 : 1), at[1] + T(Q.F[1])[1] * s]; (C._hands = C._hands || []).push({ p: w, u: norm2(sub2(w, e)), k: s * 0.86, back, hold: handO === 'grip' }); }
  const FOE2 = CK && (C.foe2 ?? process.env.FOE2 === '1'), g2 = { Q, T, at, s, flip, back, pose, handO, gripDir };   // foe2.js: the full hooded foe with arms (2026-12-22)
  let M2 = null; if (!measure && FOE2) { const o2 = arguments[2] || {}; if (Q.F) C._hands.pop(); M2 = require('./foe2').draw(C, g2, { eyes: o2.eyes, arms: o2.arms, near: o2.near, far: o2.far, nearHand: o2.nearHand, farHand: o2.farHand }); }
  if (!measure && !FOE2) C.g(`translate(${f(at[0])},${f(at[1])}) scale(${(flip ? -s : s).toFixed(4)},${s.toFixed(4)})`, C2 => {   // 4 decimals: f() rounds a scale to 1, which drew foes up to 7% off the points this returns
    if (CK) { cloakBody(C2, ckArgs); return; }
    // the rim first, every shape stroked, then the fills over it, so only the outline of the whole figure shows
    for (const d of shapes) C2.fill(d, D, 1, `stroke="${pal[3]}" stroke-width="${f(5 / s)}" stroke-opacity="${rimOp}" stroke-linejoin="round"`);
    for (const d of shapes) C2.fill(d, D);
    for (const [a, b] of edges) C2.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="${pal[3]}" stroke-width="${f(5 / s)}" stroke-opacity="${back ? 0.35 : 0.75}" stroke-linecap="round" fill="none"/>`);
    for (const [x, y, r] of [[-20, -532, 7.5], [8, -534, 6.5]]) { const p = H([x, y]); C2.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * er)}" fill="${pal[3]}" opacity="${eyeOp}"/>`); }
  });
  const toCard = p => [at[0] + p[0] * s * (flip ? -1 : 1), at[1] + p[1] * s], hd = toCard(H([0, -530])), outlineC = M2 ? [...M2.outline.slice(0, 16), ...hood.map(H).map(toCard), ...M2.outline.slice(16)] : outline.map(toCard);
  if (!measure && (hd[0] < 70 || hd[0] > 1050 || hd[1] < 80 || hd[1] > 540)) warn(C, `foe head at ${hd.map(Math.round)} outside the window`);
  if (!measure) (C._heads = C._heads || []).push(hd);
  if (!measure) { keepOut(C, outlineC); logFoe(C); }
  // dress: the foe drawn again (or for the first time, after measure) with its own colours: { col, rim, lw, op, eyes, arms, behind }.
  // For cards and helpers that used to repaint F.outline as one flat shape.
  const dress = (C3 = C, o = {}) => { if (FOE2) { keepOut(C3, outlineC); logFoe(C3); return require('./foe2').draw(C3, g2, Object.assign({ eyes: typeof o.eyes === 'string' ? o.eyes : undefined, over: o }, 'near' in o ? { near: o.near } : {}, 'far' in o ? { far: o.far } : {}, o.arms === false ? { arms: false } : {}, { nearHand: o.nearHand, farHand: o.farHand })); } keepOut(C3, outlineC); logFoe(C3); return C3.g(`translate(${f(at[0])},${f(at[1])}) scale(${(flip ? -s : s).toFixed(4)},${s.toFixed(4)})`, C2 => cloakBody(C2, Object.assign({}, ckArgs, { C: C3 }, { over: o }))); };
  return { cloak: CK, dress, outline: outlineC, facing: flip ? 1 : -1, head: toCard(H([0, -530])), chest: toCard(T([-20, -360])), hand: Q.F ? toCard(T(Q.F[1])) : null, elbow: Q.F ? toCard(T(Q.F[0])) : null, fore: Q.F ? toCard(T(mul2(add2(Q.F[0], Q.F[1]), 0.5))) : null, blade: Q.cleaver ? toCard(T(add2(Q.F[1], mul2(norm2(sub2(Q.F[1], Q.F[0])), Q.weapon === 'sword' ? 190 : Q.weapon === 'hammer' ? 96 : 110)))) : null, top: toCard(H([0, -600])), front: toCard(T([-90, -300])), shoulder: toCard(T([-70, -420])), collar: toCard(T([-16, -468])), s };
}

// FOE_LOG=<file>: note every card that draws a stock foe (sheets/audit/foe_cards.tsv is made from it)
const logFoe = C => { const id = C.cardId || C.id; if (process.env.FOE_LOG && id && !C._fl) { C._fl = 1; fs.appendFileSync(process.env.FOE_LOG, id + '\n'); } };
const CLOAK = () => process.env.FOE !== 'plain';
// the cloth a foe of this card is cut from (its unlit black), for an arm drawn apart from its body
const cloakCol = (C, back = false) => { const DKm = DK.mix; return DKm(DKm(DKm(C.pal[1], C.pal[0], 0.3), '#000000', back ? 0.4 : 0.1), '#000000', back ? 0.72 : 0.62); };
// foes are solid: light and smoke laid over a foe after it is drawn are held back inside its outline (keep), so they show
// beside it and not through it. A card about ghosts or vanishing sets C.ghost = true and is left alone.
function keepOut(C, outline) { if (CLOAK() && !C.ghost && C.def) (C._keep = C._keep || []).push(smooth(outline, true, 0.75)); }
function keepId(C, level = 0.22) { if (!C._keep || C.ghost || !CLOAK()) return null; const k = Math.round(level * 255), key = C._keep.length + ':' + k; C._km = C._km || {}; if (!C._km[key]) { C._km[key] = 'ko' + C.id_(); C.def(`<mask id="${C._km[key]}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1520" height="1012"><rect x="-200" y="-200" width="1520" height="1012" fill="#fff"/>${C._keep.map(d => `<path d="${d}" fill="rgb(${k},${k},${k})"/>`).join('')}</mask>`); } return C._km[key]; }
function keep(C, fn, level) { const id = keepId(C, level); if (!id) return fn(); C.raw(`<g mask="url(#${id})">`); const v = fn(); C.raw('</g>'); return v; }
// the wide glow that fx_real.fire lays round itself, held back the same way (the flames themselves are untouched)
function keepFire(C, s) { const id = keepId(C, 0.25); return id ? s.replace(/<ellipse [^>]*opacity="0\.42"[^>]*\/>/, m => `<g mask="url(#${id})">${m}</g>`) : s; }
// the drawing, in the foe's own frame, on the outline and transforms foe() has already worked out: near-black cloth lit
// from the card's light (C.land), folds down the lean, a short cape, a peaked hood with a dark hollow, sleeves where the pose has arms
function cloakBody(C2, { C, at, s, flip, back, body, back_, outline, T, H, Q, D, weapon, edges, er, eyeOp, handO, gripDir, over = {} }) {
  const PV = require('./parts_pv'), pal = C.pal, m = DK.mix, id = 'fk' + C.id_(), lp = v => v / s, sd = ((C.land || [at[0] - 1, 0])[0] >= at[0] ? 1 : -1) * (flip ? -1 : 1), dim = back ? 0.55 : 1, r = require('./kit').rng(1 + Math.round(Math.abs(at[0] * 7 + at[1])));
  const base = over.col || m(D, '#000000', back ? 0.72 : 0.62), rimHi = over.rim || pal[3], hot = m(base, rimHi, (Q.rigid ? 0.05 : back ? 0.1 : 0.2) * (over.col ? 0.6 : 1)), op = over.op != null ? over.op / 0.75 : 1, lw = over.lw || 4.4, cx = T([0, -300])[0];
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(cx + sd * 100)}" y1="0" x2="${f(cx - sd * 100)}" y2="0"><stop offset="0" stop-color="${hot}"/><stop offset="0.35" stop-color="${m(base, hot, 0.35)}"/><stop offset="0.75" stop-color="${base}"/></linearGradient><linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="${f(cx + sd * 110)}" y1="0" x2="${f(cx - sd * 110)}" y2="0"><stop offset="0" stop-color="${rimHi}" stop-opacity="${Math.min(1, 0.95 * dim * op)}"/><stop offset="1" stop-color="${rimHi}" stop-opacity="${Math.min(1, 0.42 * dim * op)}"/></linearGradient>`);
  const col = `url(#${id})`, rim = `url(#${id}r)`, st = (d, w, c, op) => C2.raw(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
  const arm = (sh, A) => { const e = T(A[0]), w = T(A[1]), u = norm2(sub2(w, e)); const grip = handO === 'grip' && A === Q.F, ac = m(base, hot, 0.25); PV.sleeve(C2, T(sh), e, add2(w, mul2(u, grip ? -14 : -10)), 0.8, { col: ac, rim, op: 1, hand: grip ? null : (weapon.length || handO === 'fist') && A === Q.F ? 'fist' : 'open', drop: 22, lw: lp(3.2), flip: A === Q.B });
    if (grip) PV.gripFist(C2, w, gripDir ? [gripDir[0] * (flip ? -1 : 1), gripDir[1]] : u, 0.86, { col: ac, rim: rimHi, op: 0.8 * dim, lw: lp(2.4) }); };
  if (Q.B && over.arms !== false) arm([40, -430], Q.B);
  // body and hood in one outline, a worn hem
  const a0 = outline[outline.length - 1], b0 = outline[0], hem = [1, 2, 3, 4, 5, 6].map(i => { const t = i / 7; return [a0[0] + (b0[0] - a0[0]) * t, a0[1] + (b0[1] - a0[1]) * t + (i % 2 ? 7 : -4)]; });
  const bd = smooth([...outline, ...hem], true, 0.75); C.def(`<clipPath id="${id}c"><path d="${bd}"/></clipPath>`);
  C2.raw(`<path d="${bd}" fill="${col}" stroke="${rim}" stroke-width="${f(lp(lw))}" stroke-linejoin="round"/><g clip-path="url(#${id}c)">`);
  // folds: from the cape's edge to the hem, spaced between the body's own front and back edges
  const ex = (L, y) => { const q = L.slice().sort((p, z) => p[1] - z[1]); for (let i = 1; i < q.length; i++) if (y <= q[i][1]) { const t = (y - q[i - 1][1]) / (q[i][1] - q[i - 1][1] || 1); return q[i - 1][0] + (q[i][0] - q[i - 1][0]) * Math.max(0, t); } return q[q.length - 1][0]; };
  const at2 = (o, y) => { const a = ex(body, y), b = ex(back_, y); return T([a + (b - a) * o, y]); }, big = s > 0.34;
  for (const o of big ? [0.16, 0.34, 0.5, 0.67, 0.84] : [0.3, 0.62]) { const o1 = o + (r() - 0.5) * 0.07, y0 = -395 + r() * 40, y1 = r() < 0.25 ? -110 - r() * 60 : 10, q = []; for (let i = 0; i <= 5; i++) { const t = i / 5, y = y0 + (y1 - y0) * t; q.push(at2(0.5 + (o1 - 0.5) * (0.7 + 0.35 * t), y)); } const d = smooth(q, false, 0.85); st(d, 11, '#000', 0.6); st(smooth(q.map(p => [p[0] + sd * 5.5, p[1]]), false, 0.85), Math.max(2.4, lp(1.3)), rim, 0.34); }
  // the cape over the shoulders: its edge, the shadow under it
  { const q = []; for (let i = 0; i <= 8; i++) { const o = -0.06 + 1.12 * i / 8; q.push(at2(o, -372 - 26 * Math.pow(2 * o - 1, 2) + (i % 2 ? 9 : -5) * (0.6 + r() * 0.8))); } const d = smooth(q, false, 0.8); st(smooth(q.map(p => [p[0], p[1] + 9]), false, 0.8), 20, '#000', 0.5); st(d, lp(2.8), rim, 0.85); if (big) for (const o of [0.25, 0.55, 0.8]) { const e = smooth([at2(o, -446), at2(o, -410), at2(o, -380)], false); st(e, 7, '#000', 0.6); st(smooth([at2(o, -446), at2(o, -410), at2(o, -380)].map(p => [p[0] + sd * 4, p[1]]), false), Math.max(2, lp(1.1)), rim, 0.3); } }
  C2.raw('</g>');
  // hood: its lower edge, two creases, the hollow, the brim (over.behind: seen from behind, so cloth only)
  const hoodG = () => {
  st(smooth([[-56, -494], [-34, -474], [-6, -450], [20, -456], [44, -468], [60, -488]].map(H), false, 0.6), lp(2.2), rim, 0.5);
  if (big) for (const q of [[[44, -600], [46, -550], [38, -486]], [[28, -598], [36, -546], [28, -478]]]) { st(smooth(q.map(H), false), 7, '#000', 0.6); st(smooth(q.map(p => H([p[0] + sd * 4, p[1]])), false), Math.max(2, lp(1.1)), rim, 0.35); }
  if (over.behind) for (const q of [[[24, -596], [8, -544], [6, -474]], [[8, -594], [-18, -540], [-24, -480]], [[-14, -590], [-40, -540], [-44, -490]]]) { st(smooth(q.map(H), false), 7, '#000', 0.6); st(smooth(q.map(p => H([p[0] + sd * 4, p[1]])), false), Math.max(2, lp(1.1)), rim, 0.35); }
  else { C2.raw(`<path d="${smooth([[-50, -548], [-32, -578], [-4, -584], [18, -562], [25, -526], [14, -490], [-8, -464], [-36, -482], [-52, -514]].map(H), true, 0.75)}" fill="#030202"/>`); // the brim: bright over the brow and down the cheek, gone before the chin (a lit curve under two eyes reads as a smile)
    st(smooth([[-46, -562], [-32, -579], [-4, -586], [19, -563], [26, -528]].map(H), false, 0.85), lp(2.6), rim, 0.9); st(smooth([[26, -528], [24, -508], [16, -490]].map(H), false, 0.85), lp(1.8), rim, 0.45); }
  if (over.eyes !== false && !over.behind) for (const [x, y, e] of [[-20, -532, 7.5], [8, -534, 6.5]]) { const p = H([x, y]); C2.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(e * er)}" fill="${pal[3]}" opacity="${eyeOp}"/>`); }
  };
  const front = () => {
  for (const d of weapon) C2.fill(d, D, 1, `stroke="${pal[3]}" stroke-width="${f(lp(4))}" stroke-opacity="${back ? 0.3 : 0.6}" stroke-linejoin="round"`);
  for (const [a, b] of edges) st(`M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`, lp(5), pal[3], back ? 0.35 : 0.75);
  if (Q.F) arm([-40, -430], Q.F); };
  // a raised arm goes up BEHIND the hood (it never crosses the face), except where the pose covers the face on purpose (cower)
  const hoodP = [[-56, -497], [-54, -556], [-14, -594], [40, -602], [65, -554], [59, -488], [44, -468], [20, -456], [-6, -450], [-34, -474]].map(H);
  const nearHood = Q.F && er === 1 && (() => { const e = T(Q.F[0]), w = T(Q.F[1]), S0 = T([-40, -430]); for (let i = 3; i <= 20; i++) { const t = i / 10, p = t <= 1 ? [S0[0] + (e[0] - S0[0]) * t, S0[1] + (e[1] - S0[1]) * t] : [e[0] + (w[0] - e[0]) * (t - 1), e[1] + (w[1] - e[1]) * (t - 1)]; if (hoodP.some((q, j) => { const z = hoodP[(j + 1) % hoodP.length]; return [0, 0.5].some(v => Math.hypot(p[0] - q[0] - (z[0] - q[0]) * v, p[1] - q[1] - (z[1] - q[1]) * v) < 26); })) return true; } return false; })();
  if (nearHood && over.arms !== false) { front(); C2.raw(`<path d="${smooth(hoodP, true, 0.75)}" fill="${col}" stroke="${rim}" stroke-width="${f(lp(lw * 0.9))}"/>`); hoodG(); }
  else { hoodG(); if (over.arms !== false) front(); }
}
// the foe's fist closed over a handle a card has just drawn: the raised or striking hand nearest p, if one is within reach
function regrip(C, p, g, reach = 60) { if (!CLOAK() || !C._hands) return; let b = null; for (const h of C._hands) { const d = Math.hypot(h.p[0] - p[0], h.p[1] - p[1]); if (d < reach * h.k * 1.3 && (!b || d < b.d)) b = { h, d }; }
  if (b) require('./parts_pv').gripFist(C, p, g, b.h.k, { col: cloakCol(C, b.h.back), rim: C.pal[3], op: b.h.back ? 0.45 : 0.8 }); }
// ---- objects (rule 5): the game's model, cut out; and its verbs
function objFile(id) { const b = id.replace(/__hy$/, ''), p = path.join(OBJ, b + '.png'); if (!fs.existsSync(p)) throw new Error('no object cut for ' + b + ': run node rd/objcut.js ' + b); return p; }
function obj(C, id, { at, h = 480, w, rot = 0, flip = false, op = 1, halo = true } = {}) { return C.img(objFile(id), { at, h: w ? undefined : h, w, rot, flip, op, filter: halo ? 'url(#fig)' : undefined }); }
const V = {
  thrown(C, id, { at, h = 420, rot = 50, from = [-1, 0.2], land, R = 150, on }) {
    const d = Math.hypot(from[0], from[1]), u = [from[0] / d, from[1] / d];
    C.streaks({ from: [at[0] + u[0] * 60, at[1] + u[1] * 60], dir: [-u[0], -u[1]], n: 12, len: 420, spread: 120, col: C.pal[3], op: 0.45 });
    obj(C, id, { at: [at[0] + u[0] * 110, at[1] + u[1] * 110], h, rot: rot - 18, op: 0.18, halo: false });
    if (land) hit(C, land, R, [-u[0], -u[1]], { on });
    obj(C, id, { at, h, rot });
  },
  shatter(C, id, { at, h = 460, rot = -20, R = 210, on }) {
    hit(C, [at[0] + 30, at[1] + 20], R, [1, 0.1], { on });
    obj(C, id, { at, h, rot });
    const k = h / 460; C.line(`M${f(at[0] - 20 * k)},${f(at[1] - 70 * k)}L${f(at[0] + 18 * k)},${f(at[1] - 10 * k)}L${f(at[0] - 8 * k)},${f(at[1] + 30 * k)}L${f(at[0] + 36 * k)},${f(at[1] + 80 * k)}`, { w: 5, col: '#ffffff', op: 0.9 });
    for (let i = 0; i < 11; i++) { const a = C.r() * Math.PI * 2, d = h * 0.45 + C.r() * 180; P.at(C, at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d * 0.7, a * 57, 0.6 + C.r() * 0.6, C2 => C2.cel(poly([[-14, -6], [18, -2], [10, 8], [-12, 6]]), 'rgba(215,225,215,0.75)', { w: 2.5 })); }
  },
  crash(C, id, { at, h = 480, rot = -12, floor = 500 }) {
    C.streaks({ from: [at[0], at[1] - h * 0.4], dir: [0, 1], n: 12, len: 260, spread: h * 0.6, col: C.pal[3], op: 0.35 });
    C.fill(`M0,${floor}L1120,${floor - 14}L1120,612L0,612Z`, '#140c06');
    for (const [dx, dy] of [[-420, 40], [-260, 110], [-80, 120], [120, 116], [300, 100], [460, 30]]) C.line(`M${at[0]},${floor + 5}L${f(at[0] + dx * 0.5)},${f(floor + 20 + dy * 0.5)}L${f(at[0] + dx)},${f(floor + 20 + dy)}`, { w: 7, col: C.pal[3], op: 0.8 });
    for (const [dx, y, a, s] of [[-280, -30, -30, 1], [280, -40, 26, 1.1], [-360, -80, -50, 0.7], [380, -90, 44, 0.6]]) P.at(C, at[0] + dx, floor + y, a, s, C2 => C2.cel(poly([[-40, -16], [40, -20], [46, 14], [-36, 20]]), '#3a2a16', { w: 5 }));
    P.burstFlecks(C, [at[0], floor], 20, '#b89a6a', 300);
    obj(C, id, { at: [at[0], floor - h * 0.48], h, rot });
    C.raw(`<ellipse cx="${at[0]}" cy="${floor + 6}" rx="${f(h * 0.5)}" ry="24" fill="${C.pal[3]}" opacity="0.45" style="mix-blend-mode:screen"/>`);
  },
  ring(C, id, { at, h = 540, rot = -22, ringAt }) {
    const rc = ringAt || [at[0], at[1] + h * 0.2];
    for (const [r, w, op] of [[h * 0.55, 11, 0.55], [h * 0.75, 8, 0.4], [h * 0.95, 6, 0.28], [h * 1.15, 4, 0.18]]) C.raw(`<path d="M${f(rc[0] - r)},${f(rc[1])}A${f(r)},${f(r * 0.8)} 0 0 1 ${f(rc[0] + r)},${f(rc[1])}" fill="none" stroke="${C.pal[3]}" stroke-width="${w}" opacity="${op}" transform="rotate(${rot} ${f(rc[0])} ${f(rc[1])})"/>`);
    C.smear([at[0] - h * 0.6, at[1] + h * 0.5], [at[0] + h * 0.3, at[1] + h * 0.45], -h * 0.3, 50, { op: 0.5 });
    obj(C, id, { at, h, rot });
  },
  pour(C, id, { at, h = 440, rot = -60, mouth, land, R = 160, w = 60, flip = false, on, col }) {
    if (mouth && land) { const mid = [(mouth[0] + land[0]) / 2, Math.min(mouth[1], land[1]) - 30]; if (ELEM.includes(C.course)) E.stream(C, C.course, [mouth, [mouth[0] + (mid[0] - mouth[0]) * 0.5, mouth[1] - 20], mid, land], w, { pour: true }); else { const d = `M${mouth[0]},${mouth[1]}Q${mid[0]},${mid[1]} ${land[0]},${land[1]}`; C.line(d, { w: w + 8, col: '#140a06', op: 0.85 }); C.line(d, { w, col: col || C.pal[3], op: 0.9 }); C.line(d, { w: w * 0.25, col: '#ffffff', op: 0.25 }); } }
    obj(C, id, { at, h, rot, flip });
    if (land) hit(C, land, R, [1, 0.4], { on });
  },
  rise(C, id, { at, h = 480, rot = 4 }) {
    C.raw(`<ellipse cx="${at[0]}" cy="${f(at[1] + h * 0.55)}" rx="${f(h * 0.6)}" ry="40" fill="${C.pal[3]}" opacity="0.35" filter="url(#soft2)"/>`);
    C.streaks({ from: [at[0], at[1] + h * 0.1], dir: [0, -1], n: 12, len: 300, spread: h * 0.55, col: C.pal[3], op: 0.35 });
    obj(C, id, { at, h, rot });
    for (let i = 0; i < 34; i++) { const x = at[0] + (C.r() - 0.5) * h * 1.6, y = at[1] - h * 0.6 + C.r() * h * 1.1; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + C.r() * 3)}" fill="${C.pal[3]}" opacity="${(0.3 + C.r() * 0.6).toFixed(2)}"/>`); }
  },
  ward(C, id, { at, h = 460, rot = -3, R = 300, from = [1, 0], foe: withFoe = true }) {
    // the blow that the ward stops: a foe's cleaver coming down on its leading curve (source, contact, reaction)
    const wp = [at[0] + Math.cos(-0.35) * R * from[0], at[1] + Math.sin(-0.35) * R * 0.82];
    if (withFoe) foeAt(C, 'hack', 'blade', [wp[0] + 8 * from[0], wp[1] - 6], { h: 500, feet: 610, fit: true, flip: from[0] < 0 });
    C.raw(`<ellipse cx="${at[0]}" cy="${at[1]}" rx="${R}" ry="${f(R * 0.82)}" fill="none" stroke="${C.pal[3]}" stroke-width="10" opacity="0.32"/><ellipse cx="${at[0]}" cy="${at[1]}" rx="${R - 14}" ry="${f((R - 14) * 0.82)}" fill="none" stroke="${C.pal[3]}" stroke-width="3" opacity="0.6" stroke-dasharray="26 16"/>`);
    obj(C, id, { at, h, rot });
    if (withFoe) hit(C, wp, 100, [from[0], -0.3]);
    else for (const a of [-0.5, 0, 0.45]) { const p = [at[0] + Math.cos(a) * R * from[0], at[1] + Math.sin(a) * R * 0.82]; C.streaks({ from: [p[0] + 40 * from[0], p[1]], dir: [-from[0], 0], n: 2, len: 220, spread: 8, col: C.pal[3], op: 0.5 }); C.burst(p, 60, { dir: from }); }
  },
  swing(C, id, { at, h = 440, rot = 24, pivot, wake, flip = false, chain = true }) {
    // the chain from the pivot to the object's top, and the swing's arc trailing behind it round the pivot
    const r = rot * Math.PI / 180, top = [at[0] + Math.sin(r) * h * 0.5, at[1] - Math.cos(r) * h * 0.5], pv = pivot || [top[0] - h * 0.4, top[1] - h * 0.6];
    const L = Math.hypot(at[0] - pv[0], at[1] - pv[1]), a0 = Math.atan2(at[1] - pv[1], at[0] - pv[0]), a1 = a0 + 0.6;
    // speed arcs: thin lines round the pivot behind the object, at its top, middle and bottom
    for (const [dr, op] of [[-0.3, 0.3], [-0.1, 0.45], [0.1, 0.45], [0.3, 0.3]]) { const Lr = L + dr * h, q0 = [pv[0] + Math.cos(a1) * Lr, pv[1] + Math.sin(a1) * Lr], q1 = [pv[0] + Math.cos(a0 + 0.08) * Lr, pv[1] + Math.sin(a0 + 0.08) * Lr];
      C.raw(`<path d="M${f(q0[0])},${f(q0[1])}A${f(Lr)},${f(Lr)} 0 0 0 ${f(q1[0])},${f(q1[1])}" fill="none" stroke="${C.pal[3]}" stroke-width="7" opacity="${op}"/>`); }
    if (wake) wake(C);
    if (chain) C.line(`M${f(pv[0])},${f(pv[1])}L${f(top[0])},${f(top[1])}`, { w: 10, col: '#140a06' }); if (chain) C.raw(`<path d="M${f(pv[0])},${f(pv[1])}L${f(top[0])},${f(top[1])}" stroke="#9a9080" stroke-width="4" stroke-dasharray="12 6"/>`);
    obj(C, id, { at, h, rot, flip });
  },
};

// the path a swung weapon's head travels: an arc round the pivot (the fist, or the shoulder) from angle a0 to a1
// (degrees, screen: -90 is straight up), ending where the head is now; for trails and smears that follow the swing
function swingArc(pivot, head, back = 110, n = 9) { const r = Math.hypot(head[0] - pivot[0], head[1] - pivot[1]), a1 = Math.atan2(head[1] - pivot[1], head[0] - pivot[0]), a0 = a1 - back * Math.PI / 180, pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, rr = r * (0.92 + 0.08 * i / n); pts.push([pivot[0] + Math.cos(a) * rr, pivot[1] + Math.sin(a) * rr]); } return pts; }
module.exports = { card, hero, heroProbe, hit, stream, fall, E, foeAt, swingArc, foe, obj, V, palOf, typeOf, courseOf, FOE_POSES, ELEM, CLOAK, cloakCol, keep, keepFire, regrip };
