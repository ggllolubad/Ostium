'use strict';
// The game's drawn figures in poses of the redesign's own: any angle at every joint, the whole figure turned,
// scaled and cropped by the card, plus per-bone scale for foreshortening (a limb reaching toward us drawn larger).
// A figure is named by its class (bulwark) or its rig key: a path (bulwark_last_bastion, alchemist_transmuter), an
// Elementalist course (elementalist_frost) or a path in a course (elementalist_catalyst_void), the Vessel, or the
// Billman and Pursuivant (base and paths, worlds/hero_billman.js and hero_pursuivant.js).
const K = require('../card_kit');
const E = require('../../engine');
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
// every bone's drawn polygons at rest, for tips, extents and the logic checks
const shapeCache = {};
function shapes(mod, key, list) {
  const id = mod + ':' + key; if (shapeCache[id]) return shapeCache[id];
  const proto = E.Fig.prototype, orig = proto.part, polys = {};
  proto.part = function (pts, o) { if (Array.isArray(pts) && pts.length > 2) { const b = this.marks[this.marks.length - 1].bone; (polys[b] = polys[b] || []).push(pts.map(q => [q[0], q[1]])); } return orig.call(this, pts, o); };
  try { K.hero(mod, key, {}, list); } finally { proto.part = orig; }
  return (shapeCache[id] = polys);
}
function rigFig(C, cls, pose, { at = [560, 306], anchor = 'pelvis', scale = 1, rot = 0, hide = [], only, mirror = false, filter } = {}) {
  const [mod, key, list] = figOf(cls);
  const h = K.hero(mod, key, pose, list, { hide, only });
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
