'use strict';
// Execution Bolt. TARGET (new): the foe is the subject, centred; he is out of frame at the left.
// Chain: the duellist has cut the foe three times and is stepping away, turning from it, rapier low and red -> the foe is down
// on its knees, one hand on the ground, bleeding -> a heavy bolt from the left, a hand short of its chest.
// 3D: the foe kneels three-quarter toward us, facing left: shins on the ground (near one toward us, far one behind), haunches on
// the heels, trunk sagging forward over its planted right hand. The duellist is a step behind and beyond, at the right.
// Layers: floor -> duellist -> foe (far leg, trunk, near thigh and shin, hood) -> propping arm -> cuts, blood -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_execution_bolt', { land: [400, 300] }), r = A.rng11(8);
  S.floorFade(C, 470, { col: '#33261e', op: 0.92, band: 100 }); A.halo(C, [520, 330], 380, 0.6, '#c06a34');
  // ---- the duellist, walking off to the right, back to it, the blade hanging behind him
  const o = { cls: 'duelist', at: [908, 330], scale: 0.86, hide: ['dagger'] }, base = { newRest: true, torso: 4, head: 6, thigh_n: 4, thigh_f: -4, upperarm_n: 62, forearm_n: 34, upperarm_f: -96, forearm_f: -60 }, R0 = A.hero(C, base, o), cur = A.ang(R0.J('hand_n'), R0.tip('rapier')), D = A.hero(C, Object.assign({}, base, { hand_n: 108 - cur }), o);
  C.raw('<ellipse cx="910" cy="592" rx="150" ry="14" fill="#000" opacity="0.55" filter="url(#soft)"/>'); D.draw(); const hd = D.J('hand_n'), t1 = D.tip('rapier'), tp = A.lerp2(hd, t1, 1.5), bl = t => A.lerp2(hd, tp, t);
  // the blade again, plain: steel, wet red down its last half, a drop leaving the point
  { const u = [(tp[0] - hd[0]), (tp[1] - hd[1])], l = Math.hypot(...u), n = [-u[1] / l, u[0] / l], q = (t, w) => [bl(t)[0] + n[0] * w, bl(t)[1] + n[1] * w].map(f); C.raw(`<path d="M${q(0.16, -5)}L${q(1.02, 0)}L${q(0.16, 5)}Z" fill="#c8d0d6" stroke="${INK}" stroke-width="2.4"/><path d="M${q(0.18, -1)}L${q(0.98, 0)}" stroke="#ffffff" stroke-width="1.6"/><path d="M${q(0.5, -4)}L${q(1.02, 0)}L${q(0.42, 4)}L${q(0.55, 1)}Z" fill="#a01c12"/><path d="M${q(0.62, -1)}L${q(0.94, 0)}" stroke="#ff8a74" stroke-width="1.3"/>`); P.bloodDrop(C, [tp[0], tp[1] + 16], 4.5); P.bloodDrop(C, [tp[0] + 3, tp[1] + 40], 3); }
  // ---- the foe
  const col = '#0b0706', rim = '#dc9458', body = (p, t = 0.75) => C.raw(`<path d="${K.smooth(p, true, t)}" fill="${col}" stroke="${rim}" stroke-width="3.4" stroke-opacity="0.85" stroke-linejoin="round"/>`), fold = (d, w = 11, o2 = 0.4) => C.raw(`<path d="${d}" stroke="#000" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.7"/><path d="${d}" stroke="${rim}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${o2}" transform="translate(-${f(w * 0.5)},-1)"/>`);
  C.raw('<ellipse cx="530" cy="586" rx="230" ry="20" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  body([[560, 520], [610, 510], [690, 530], [742, 552], [752, 572], [730, 580], [640, 576], [570, 572]]);   // far shin, trailing
  // trunk, leaning forward: back rising from the heels, shoulders, chest hanging over the planted arm
  body([[452, 540], [432, 470], [404, 400], [386, 344], [396, 296], [430, 262], [482, 250], [540, 268], [592, 318], [630, 388], [656, 460], [664, 520], [640, 560], [560, 566], [490, 562]]);
  // near leg: thigh forward and down to the knee on the ground, shin folded back under it, the foot's sole behind
  body([[596, 470], [636, 480], [664, 516], [660, 552], [600, 566], [520, 590], [452, 600], [410, 594], [402, 572], [430, 550], [500, 512], [552, 480]]);
  body([[424, 590], [520, 584], [620, 566], [690, 560], [728, 566], [752, 556], [768, 566], [764, 594], [740, 604], [600, 606], [470, 608]]);
  fold('M640,500Q560,520 440,574', 10, 0.45); fold('M650,538Q590,556 500,582', 9, 0.4); fold('M600,340Q622,420 612,476', 12, 0.25); fold('M540,300Q568,390 556,468', 11, 0.22); fold('M470,440Q486,500 484,540', 10, 0.35); fold('M700,572Q722,578 736,592', 6, 0.5);
  // hood, hanging forward
  body([[410, 336], [380, 332], [352, 318], [336, 290], [334, 256], [346, 222], [372, 198], [408, 188], [446, 196], [484, 214], [516, 240], [500, 252], [484, 262], [476, 292], [452, 322]], 0.8);
  C.raw('<path d="M380,328Q348,296 354,246Q358,220 378,204" stroke="#000" stroke-width="12" fill="none" opacity="0.7"/><path d="M388,330Q357,298 363,248Q367,222 386,206" stroke="#dc9458" stroke-width="2.4" fill="none" opacity="0.6"/>'); for (const [x, y, k] of [[362, 268, 6], [385, 273, 7.4]]) C.raw(`<circle cx="${x}" cy="${y}" r="${k}" fill="${C.pal[3]}"/>`);
  // the arm it is propped on: straight down, the open hand flat on the ground; the other pressed to its side
  A.sleeve(C, [436, 336], [388, 440], [356, 548], 1.05, { col, rim, op: 0.85, hand: null, drop: 0 });
  { const h = [352, 566]; C.raw(`<path d="${K.smooth([[334, 552], [376, 552], [384, 572], [372, 584], [338, 584], [326, 572]], true, 0.8)}" fill="${col}" stroke="${rim}" stroke-width="3" stroke-opacity="0.85"/>`); for (const [dx, dy, L] of [[-22, 6, 28], [-15, 14, 32], [-3, 18, 30], [11, 16, 24]]) { const a = [h[0] + dx, h[1] + dy], b = [a[0] + dx * 0.9 - 6, a[1] + L * 0.5]; C.raw(`<path d="M${a.map(f)}L${b.map(f)}" stroke="${rim}" stroke-width="13" stroke-linecap="round" opacity="0.85"/><path d="M${a.map(f)}L${b.map(f)}" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`); } }
  // ---- three cuts, each its own length and lie, the cloth parted along it, blood running down from the low end
  for (const [q, w, runs] of [[[[428, 352], [466, 372], [520, 382]], 12, [[442, 66], [498, 112]]], [[[470, 296], [512, 322], [566, 372]], 10, [[552, 58]]], [[[494, 440], [540, 432], [600, 446]], 13, [[522, 34], [574, 72]]]]) { const c = A.curve(q, 16), U = [], V = []; c.forEach((p, i) => { const t = i / 16, k = w * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.06)), 0.8) * (0.8 + r() * 0.4) * 0.5; U.push([p[0], p[1] - k]); V.unshift([p[0], p[1] + k]); }); const d = K.smooth([...U, ...V], true, 0.6);
    for (const [x, L] of runs) { const i = c.reduce((b, p, j) => (Math.abs(p[0] - x) < Math.abs(c[b][0] - x) ? j : b), 0), y = c[i][1], sw = -6 - r() * 10, rd = `M${f(x)},${f(y)}c${f(3)},${f(L * 0.3)} ${f(sw * 1.4)},${f(L * 0.55)} ${f(sw)},${f(L)}`, w0 = 3 + r() * 3.4; C.raw(`<path d="${rd}" stroke="#4a0c08" stroke-width="${f(w0 + 2.6)}" fill="none" stroke-linecap="round"/><path d="${rd}" stroke="#a81e14" stroke-width="${f(w0)}" fill="none" stroke-linecap="round"/><path d="${rd}" stroke="#ff8a74" stroke-width="1.1" fill="none" opacity="0.7" transform="translate(-1,2)"/>`); }
    C.raw(`<path d="${d}" fill="#8a1810" stroke="#2a0705" stroke-width="3"/><path d="${K.smooth(U.slice(1, -1), false, 0.6)}" stroke="#e8a068" stroke-width="2.4" fill="none" opacity="0.8" transform="translate(0,-2)"/><path d="${K.smooth(c.slice(3, 13), false, 0.6)}" stroke="#e04a34" stroke-width="3" fill="none" stroke-linecap="round"/>`); for (let i = 0; i < 4; i++) { const p = U[2 + Math.floor(r() * 12)]; C.raw(`<path d="M${p.map(f)}l${f((r() - 0.5) * 10)},${f(-5 - r() * 8)}" stroke="#c88a58" stroke-width="1.3" opacity="0.7"/>`); } }
  C.raw('<ellipse cx="470" cy="600" rx="96" ry="9" fill="#5a0f0a" opacity="0.9"/><path d="M400,598q60,-7 130,-1" stroke="#e06a54" stroke-width="2" fill="none" opacity="0.6"/>'); P.bloodDrop(C, [446, 470], 4);
  // ---- the bolt: from the left edge, on its way in under the hood
  { const tip = [368, 356], u = [0.985, 0.17]; C.raw(`<path d="M-10,${f(tip[1] - 70)}L${f(tip[0] - 60)},${f(tip[1] - 12)}" stroke="#ffe0b0" stroke-width="26" opacity="0.16" filter="url(#soft)"/>`); A.trailBack(C, [70, 305], u, 160, { n: 3, spread: 12, op: 0.5 }); A.bolt(C, tip, u, 318, { w: 19, head: 'heavy', vane: '#e2d4ae' }); C.raw(`<path d="M${f(tip[0] - 20)},${f(tip[1] - 16)}l26,16l-28,8" stroke="#fff" stroke-width="1.6" fill="none" opacity="0.6"/>`); }
  return C.svg();
};
