'use strict';
// The game's drawn figures in poses of the redesign's own: any angle at every joint, the whole figure turned,
// scaled and cropped by the card, plus per-bone scale for foreshortening (a limb reaching toward us drawn larger).
// A figure is named by its class (bulwark) or its rig key: a path (bulwark_last_bastion, alchemist_transmuter), an
// Elementalist course (elementalist_frost) or a path in a course (elementalist_catalyst_void), the Vessel, or the
// Billman and Pursuivant (base and paths, worlds/hero_billman.js and hero_pursuivant.js).
const K = require('../card_kit');
const E = require('../../engine');
const JT = require('./parts_joint');
const FIG = { bulwark: ['dirAC', 'bulwark', 'heroes'], duelist: ['dirAC', 'duelist', 'heroes'], alchemist: ['dirAC2', 'alchemist', 'heroes'], oracle: ['dirAC2', 'oracle', 'heroes'], hexweaver: ['dirAC2', 'hexweaver', 'heroes'], elementalist: ['dirAC', 'elementalist_fire', 'signs'], vessel: ['worlds/hero_vessel', 'vessel', 'heroes'], billman: ['worlds/hero_billman', 'billman', 'heroes'], pursuivant: ['worlds/hero_pursuivant', 'pursuivant', 'heroes'] };
const ELS = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void'];
function figOf(name) {
  if (FIG[name]) return FIG[name];
  const m = /^elementalist_([a-z]+)$/.exec(name);
  if (m && ELS.includes(m[1])) return ['dirAC', name, 'signs'];
  const p = /^(elementalist_[a-z]+)_([a-z]+)$/.exec(name);
  if (p && ELS.includes(p[2])) return p[2] === 'fire' ? ['worlds/hero_paths_A', p[1], 'heroes'] : ['worlds/hero_paths_A', name, 'signs'];
  const nc = /^(billman|pursuivant)_[a-z]+$/.exec(name);   // the new callings keep base and paths in one module
  if (nc) return ['worlds/hero_' + nc[1], name, 'heroes'];
  return [/^(bulwark|duelist|elementalist)_/.test(name) ? 'worlds/hero_paths_A' : 'worlds/hero_paths_B', name, 'heroes'];
}
// The Alchemist's idle changed on 2026-12-16 (and two redesigned paths moved an arm) (low ready: far arm down, flask held low; the herbalist's near arm too).
// Every card pose until then was written as angles from the OLD rest, so a pose for an alchemist figure is rebased:
// each arm bone gets the turn that carries the new rest arm onto the old one, and the card draws what was reviewed.
// A pose written against the new rest says { newRest: true }.
const OLD_REST = {   // rest pivots (shoulder, elbow, wrist) of the arms that moved, from dirAC2 / hero_paths_B before 6f01dfd95
  alchemist: { f: [[346, 300], [468, 231], [414, 171]] },
  alchemist_transmuter: { f: [[346, 300], [468, 231], [414, 171]] },
  alchemist_plaguewright: { f: [[346, 300], [404, 374], [466, 356]] },
  alchemist_apothecary: { f: [[346, 300], [442, 282], [494, 240]], n: [[252, 306], [236, 410], [286, 478]] },
  // the redesigned paths whose rest arm moved after their cards were drawn (rest pivots at c4e0eb7ea, the last card ship)
  duelist: { f: [[248, 290], [148, 272], [207, 238]] },   // far arm raised to a high guard (Dec 16)
  duelist_bladedancer: { f: [[248, 290], [148, 272], [207, 238]] },
  duelist_bloodletter: { f: [[248, 290], [148, 272], [207, 238]] },
  oracle_augur: { n: [[262, 352], [316, 394], [394, 300]] },
  elementalist_prismatic: { n: [[277, 293], [317, 395], [368, 318]] },
};
const rebaseCache = {};
function rebase(key, mod, list, pose) {
  const old = OLD_REST[key] || OLD_REST[key.replace(/_(fire|frost|lightning|water|toxin|void)$/, '')]; if (!old || pose.newRest) return pose;
  if (!rebaseCache[key]) {
    const J = K.hero(mod, key, {}, list).J, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, d = {};
    for (const [s, [sh, el, wr]] of Object.entries(old)) {
      const nsh = J['upperarm_' + s].pivot, nel = J['forearm_' + s].pivot, nwr = J['hand_' + s].pivot;
      const oU = ang(sh, el), nU = ang(nsh, nel), oF = ang(el, wr) - oU, nF = ang(nel, nwr) - nU;
      d['upperarm_' + s] = oU - nU; d['forearm_' + s] = oF - nF;
    }
    rebaseCache[key] = d;
  }
  let p = Object.assign({}, pose); if (p.vary && p.vary[key]) Object.assign(p, p.vary[key]); delete p.vary;
  for (const [b, v] of Object.entries(rebaseCache[key])) p[b] = (p[b] || 0) + v;
  return p;
}
// every bone's drawn polygons at rest, for tips, extents and the logic checks
const shapeCache = {};
function shapes(mod, key, list) {
  const id = mod + ':' + key; if (shapeCache[id]) return shapeCache[id];
  const proto = E.Fig.prototype, orig = proto.part, polys = {};
  proto.part = function (pts, o) { if (Array.isArray(pts) && pts.length > 2) { const b = this.marks[this.marks.length - 1].bone; (polys[b] = polys[b] || []).push(pts.map(q => [q[0], q[1]])); } return orig.call(this, pts, o); };
  try { K.hero(mod, key, {}, list); } finally { proto.part = orig; }
  return (shapeCache[id] = polys);
}
function rigFig(C, cls, pose, { at = [560, 306], anchor = 'pelvis', scale = 1, rot = 0, hide = [], only, mirror = false, filter, measure = false } = {}) {
  const [mod, key, list] = figOf(cls);
  pose = rebase(key, mod, list, pose);
  if (only && only.includes('head') && !only.includes('plait')) only = [...only, 'plait'];   // the Hexweaver's plait goes wherever her head goes
  if (hide.includes('head') && !hide.includes('plait')) hide = [...hide, 'plait'];
  if (key === 'hexweaver' && rot && pose.plait === undefined) pose = Object.assign({}, pose, { plait: (mirror ? rot : -rot) - ((pose.pelvis || 0) + (pose.torso || 0) + (pose.head || 0) + (pose.lean || 0)) });   // and hangs plumb when the whole figure is turned
  let h = K.hero(mod, key, pose, list, { hide, only, measure: measure || C.id === 'x' }); if (C.id !== 'x') h = JT.mend(h, key, h.pose || pose, { hide, only });   // shoulders and elbows joined (parts_joint.js)
  const A = h.joint(anchor);
  C.def(h.defs);
  const t = `translate(${at[0]},${at[1]}) rotate(${rot}) scale(${mirror ? -scale : scale},${scale}) translate(${-A[0]},${-A[1]})`;
  C.raw(`<g transform="${t}"${filter ? ` filter="${filter}"` : ''}>${h.body}</g>`);
  const r = rot * Math.PI / 180, sx = mirror ? -scale : scale;
  const map = p => { const x = (p[0] - A[0]) * sx, y = (p[1] - A[1]) * scale; return [at[0] + x * Math.cos(r) - y * Math.sin(r), at[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  const S = () => shapes(mod, key, list);
  // the far end of a bone's drawing from its pivot (a blade's point, a mace's head), on the card
  const tip = bone => { const pv = h.J[bone].pivot; let far = pv, fd = 0; for (const poly of (S()[bone] || [])) for (const q of poly) { const d = Math.hypot(q[0] - pv[0], q[1] - pv[1]); if (d > fd) { fd = d; far = q; } } return map(h.at(bone, far)); };
  const pts = bone => (S()[bone] || []).flat().map(q => map(h.at(bone, q)));
  const bbox = bone => { const P2 = pts(bone); return [Math.min(...P2.map(q => q[0])), Math.min(...P2.map(q => q[1])), Math.max(...P2.map(q => q[0])), Math.max(...P2.map(q => q[1]))]; };
  // the drawing's point furthest along a direction (the leading edge of a door, the top of a raised weapon)
  const most = (bone, dir) => pts(bone).reduce((b, q) => (q[0] * dir[0] + q[1] * dir[1] > b[0] * dir[0] + b[1] * dir[1] ? q : b));
  const bones = () => Object.keys(h.J);
  return { h, map, J: n => map(h.joint(n)), P: (bone, p) => map(h.at(bone, p)), tip, pts, bbox, most, bones, key };
}
module.exports = { rigFig, FIG, figOf };
