'use strict';
// Flash Pan. Chain: kneeling, the alchemist has pushed a shallow brass pan of sulphur along the floor on its long iron
// handle, right up to the foe's feet -> the sulphur has gone off in one white flash: a glare too bright to look at,
// standing up out of the pan, with a sheet of orange flame rolling up off it -> the flame takes on the foe's cloak, which
// catches along its front (Apply 2 Volatile Fire) -> he leans back hard from it, braced on his far fist, his face turned
// up and away; yellow sulphur smoke rolls up over the flash.
// Anchors: the pan lies on the floor line at the foe's measured front hem; the near fist is solved onto a point low in
// front of him and the handle runs from that fist to the pan's back rim (computed from the pan's own ellipse); the far
// fist is solved onto the floor behind his hip; the kneel is solved so his knee and foot stand on the floor line; the
// flash stands on the pan's centre; the fire on the cloak is on the foe's front outline, clipped to the foe.
// Layers: the foe -> fire caught on its front (clipped) -> eyes -> the alchemist -> the handle -> near fist over it
// -> the pan (far rim, the spent powder, near rim) -> the glare and its light on the floor -> the flame sheet -> smoke.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_flash_pan', { land: [700, 360] });
  P.inkDefs(C);
  const floorY = 598, dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F = hy.foe(C, 'cower', { at: [860, 612], h: 452 });
  // the pan: on the floor just in front of the foe's front hem
  const hemX = Math.min(...F.outline.filter(q => q[1] > floorY - 60).map(q => q[0])), pc = [hemX - 92, floorY - 8], prx = 58, pry = 17;
  // the cloak catches along its front, low to high, clipped to the foe
  A.onFoe(C, F, () => { const fr = F.outline.slice(0, 4);
    for (const [k, w, h] of [[0.08, 70, 120], [0.4, 60, 104], [0.7, 46, 80]]) { const q = A.lerp2(fr[0], fr[fr.length - 1], k); A.fireO(C, [q[0] + 30, q[1] + 10], w, h, { n: 3, smoke: 0.2, drift: 0.35, embers: 4 }); }
  });
  A.foeEyes(C, F);
  // the alchemist kneeling on his far knee (near thigh level, near shin down to the floor, far shin back along it),
  // his face turned up and away from the flash; the kneel is set from its joints so the near foot and the far knee
  // both stand on the floor line
  const scale = 0.94, base = { torso: -10, head: -12, thigh_n: -86, shin_n: 76, thigh_f: 4, shin_f: 88 }, o0 = { scale, hide: ['flask', 'apron'], hand: 'hand_n' };
  const K0 = A.hero(C, base, Object.assign({ at: [230, 400] }, o0)), low = Math.max(K0.J('foot_n')[1] + 10 * scale, K0.J('shin_f')[1] + 16 * scale);
  const at = [240, 400 + floorY - low], o = Object.assign({ at }, o0);
  const R0 = A.hero(C, base, o), hip = R0.J('pelvis'), eye = R0.eye();
  // the far arm flung out behind him for balance as he leans away from it
  const bf = A.reach(C, base, 'f', [hip[0] - 120, hip[1] - 40], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  // the near fist low in front of him on the handle's end
  const bn = A.reach(C, bf.pose, 'n', [hip[0] + 96, hip[1] + 14], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n'), ff = R.fist('f');
  P.ground(C, hip[0] + 10, 170, floorY + 4, 0.45);
  R.put();
  // the handle: from just behind the fist to the pan's back rim, a forged iron rod with a lit top edge and a hook end
  const back = [pc[0] - prx * 0.96, pc[1] - 2], hu = [(back[0] - nf[0]), (back[1] - nf[1])], hl = Math.hypot(hu[0], hu[1]), u = [hu[0] / hl, hu[1] / hl], n = [-u[1], u[0]];
  const t0 = [nf[0] - u[0] * 28, nf[1] - u[1] * 28];
  C.cel(poly([[t0[0] + n[0] * 4.5, t0[1] + n[1] * 4.5], [back[0] + n[0] * 3.5, back[1] + n[1] * 3.5], [back[0] - n[0] * 3.5, back[1] - n[1] * 3.5], [t0[0] - n[0] * 4.5, t0[1] - n[1] * 4.5]]), '#3e3834', { w: 2.2, tone: 0.1, hatch: 0, rough: false });
  C.raw(`<path d="M${f(t0[0] - n[0] * 1.5)},${f(t0[1] - n[1] * 1.5)}L${f(back[0] - n[0] * 1.5)},${f(back[1] - n[1] * 1.5)}" stroke="#d8b890" stroke-width="1.6" opacity="0.8"/><path d="M${f(t0[0])},${f(t0[1])}q${f(-u[0] * 14 + n[0] * 10)},${f(-u[1] * 14 + n[1] * 10)} ${f(-u[0] * 6 + n[0] * 18)},${f(-u[1] * 6 + n[1] * 18)}" stroke="${INK}" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M${f(t0[0])},${f(t0[1])}q${f(-u[0] * 14 + n[0] * 10)},${f(-u[1] * 14 + n[1] * 10)} ${f(-u[0] * 6 + n[0] * 18)},${f(-u[1] * 6 + n[1] * 18)}" stroke="#4a443e" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  R.over(['hand_n']);
  // the flash: the light it throws on the floor round the pan, then the glare itself, standing up out of the pan
  C.raw(`<ellipse cx="${f(pc[0])}" cy="${f(pc[1] + 4)}" rx="${f(prx * 4)}" ry="${f(pry * 3)}" fill="#fff4c0" opacity="0.35" filter="url(#soft2)"/>`);
  C.glow(pc[0], pc[1] - 70, 320, '#fff2c8', 0.9);
  const core = [pc[0], pc[1] - 40];
  { const gid = C.rad('#ffffff', 'rgba(255,240,190,0)', 0.5, 0.5, 0.5); C.raw(`<ellipse cx="${f(core[0])}" cy="${f(core[1])}" rx="170" ry="150" fill="${gid}"/>`);
    // the glare's spikes: hard thin shafts of light of unequal length thrown out from the core, a few long, most short
    let d = ''; for (let i = 0; i < 17; i++) { const a = -Math.PI * (0.02 + 0.96 * i / 16) + (r() - 0.5) * 0.12, L = (i % 4 === 1 ? 260 : 100 + r() * 90), w = 5 + r() * 4, tipP = [core[0] + Math.cos(a) * L, core[1] + Math.sin(a) * L * 0.9], b1 = [core[0] + Math.cos(a + 1.57) * w, core[1] + Math.sin(a + 1.57) * w], b2 = [core[0] - Math.cos(a + 1.57) * w, core[1] - Math.sin(a + 1.57) * w]; d += `M${f(b1[0])},${f(b1[1])}L${f(tipP[0])},${f(tipP[1])}L${f(b2[0])},${f(b2[1])}Z`; }
    C.raw(`<path d="${d}" fill="#fffbe8" opacity="0.85"/>`);
    C.raw(`<ellipse cx="${f(core[0])}" cy="${f(core[1] + 6)}" rx="70" ry="52" fill="#ffffff" filter="url(#soft)"/>`); }
  // the sheet of flame rolling up off the flash and over the foe's front, leaning toward it
  A.fireO(C, [pc[0] + 40, pc[1] - 20], 70, 140, { n: 4, smoke: 0.1, drift: 0.9, embers: 8 });
  C.glow(core[0], core[1] - 30, 200, '#ffffff', 0.85);
  C.raw(`<ellipse cx="${f(core[0] - 4)}" cy="${f(core[1] + 10)}" rx="40" ry="26" fill="#ffffff" opacity="0.9" filter="url(#soft)"/>`);
  // the pan: a shallow brass dish seen from above at a low angle: its far rim, the inside, the near wall's outside
  const E = (k, dy = 0, n2 = 40) => Array.from({ length: n2 }, (_, i) => { const t = i / n2 * Math.PI * 2; return [pc[0] + Math.cos(t) * prx * k, pc[1] + dy + Math.sin(t) * pry * k]; });
  const wallH = 12, outer = E(1), base2 = E(0.86, wallH);
  const wall = [...outer.slice(0, 21), ...base2.slice(0, 21).reverse()];
  C.cel(A.DL(wall, true), C.lin('#e8c060', '#6a4410', 90), { w: 2.6, tone: 0.1, hatch: 0, rough: false });
  C.raw(`<path d="${A.DL(outer, true)}" fill="#4a3010" stroke="${INK}" stroke-width="2.6"/><path d="${A.DL(E(0.84, 2), true)}" fill="#2a1a0a"/><path d="${A.DL(outer.slice(22, 38), false)}" fill="none" stroke="#fff0b0" stroke-width="2.4" opacity="0.9"/><path d="${A.DL(outer.slice(2, 19), false)}" fill="none" stroke="#fffbe0" stroke-width="3" opacity="0.95"/>`);
  // the spent sulphur: a low crust, yellow at its edge, glowing white where it still burns
  C.raw(`<path d="${A.DL(CK.blob(r, [pc[0], pc[1] + 1], 1, 14, 0.25, 1).map(q => [pc[0] + q[0] * prx * 0.6, pc[1] + 1 + q[1] * pry * 0.55]), true)}" fill="#d8c040" stroke="#7a6010" stroke-width="1.4"/>`);
  // the white heart of the flash standing on the burning powder, in front of the pan's far rim
  C.raw(`<ellipse cx="${f(pc[0])}" cy="${f(pc[1] - 10)}" rx="44" ry="22" fill="#ffffff" opacity="0.95" filter="url(#soft)"/>`);
  // sulphur smoke rolling up over it all, yellow-grey, drawn off toward the foe
  S.smoke(C, [[pc[0] - 10, pc[1] - 120], [pc[0] - 40, pc[1] - 210], [pc[0] - 100, pc[1] - 290], [pc[0] - 170, pc[1] - 350]], 50, { col: '#b4ac78', shade: '#5a5430', op: 0.6 });
  A.billows(C, [[pc[0] - 120, pc[1] - 330], [pc[0] - 190, pc[1] - 390]], 36, 50, { n: 3, jit: 0.5, wisps: 1, op: 0.7, col: { body: '#b4ac78', shade: '#5a5430', lit: '#f0e8b8', ink: '#3a3418' } });
  // sparks of burning sulphur flung out low along the floor and onto him
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.0 + r() * 0.32), L = 70 + r() * 170, q = [pc[0] + Math.cos(a) * L, pc[1] - 20 + Math.sin(a) * L * 0.6]; S.ember(C, q, 2.5 + r() * 2.5, { glow: true }); }
  require('fs').appendFileSync(dbg, `flashpan bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} hip ${hip.map(Math.round)} pan ${pc.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};
