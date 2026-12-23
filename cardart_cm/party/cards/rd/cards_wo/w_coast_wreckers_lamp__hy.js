'use strict';
// Wreckers' Lamp (WB, 2026-12-23). A ledge of slate over the surf, black night, a gale. The Hexweaver leans out over the edge and swings a storm lantern low -> its light lies on the water -> a foe comes wading to it, a hand out, the sea already at its breast.
// Layers: sky, headland, sea -> light on the water -> foe (cut at the waterline), surf before it -> ledge -> her, lamp, fist. Anchor: the lamp.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), W5 = require('../parts_bw5'), U = require('../parts_du2'), N = require('../parts_hxu'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_coast_wreckers_lamp', { land: [560, 400] }), warm = '#ffc070', hz = 214, lp = [556, 330];
  H.stormSky(C, hz, { seed: 11, top: '#0a0e16', mid: '#18222e', low: '#3c4c56', lite: '#5c707c', heads: [[0.2, 90], [0.62, 70]] });
  C.raw(H.P0(H.G0([[-20, hz + 6], [-20, 120], [60, 112], [120, 140], [190, 150], [240, 186], [300, hz + 6]], true, 0.4), '#0e151c', 'stroke="#3c4c56" stroke-width="2.4"'));
  H.nightSea(C, hz, 640, { seed: 6, path: [500, 600, 190] });
  PV.halo(C, lp, 560, 0.62, '#ff9a38');
  const wl = 408, f0 = [236, wl]; C.def(`<clipPath id="wlf"><path d="M-10,-10H1130V${wl + 10}Q${f0[0] + 90},${wl - 8} ${f0[0]},${wl + 4}T-10,${wl + 8}Z"/></clipPath>`); C.raw('<g clip-path="url(#wlf)">');
  H.armed(C, { rim: warm }, [f0[0] - 34, wl - 52], [f0[0] - 112, wl - 60], [f0[0] - 128, wl - 140], 0.94, -104, { kind: 'axe', L: 112, side: 1, W: 62 });
  const M = H.foe(C, [f0[0] - 30, wl + 330], 640, { k: 0.94, face: 1, bend: [-30, -14, 6, 26, 40], head: 6, L: lp, lit: warm, glow: 0.2, eyes: 'wide', mark: 'weed', sd: -1, low: false, shadow: false }); A5.foeArm(C, M, M.at(24, 0.3), [f0[0] + 118, wl - 22], [f0[0] + 176, wl - 84], 0.94, { hand: 'open' }); C.raw('</g>');
  W5.foam(C, [[f0[0] - 150, wl + 12], [f0[0] - 60, wl + 4], [f0[0] + 20, wl + 12], [f0[0] + 100, wl + 2], [f0[0] + 190, wl + 12]], [2, 9, 13, 10, 2], 0, { s: 0.6, n: 120, lite: '#fff0d8', mid: '#a8b8b4', deep: '#1c3440', seed: 4 }); H.rings(C, [f0[0] + 10, wl + 18], 150, 0.16, 2, { col: '#ffd8a0', w: 4, front: true });
  H.slateRock(C, [[452, 640], [470, 590], [520, 566], [560, 520], [640, 500], [720, 470], [830, 462], [930, 430], [1030, 420], [1140, 396], [1140, 640]], { L: [lp[0], lp[1] + 60], R: 560, seed: 7, g: 76 });
  H.strands(C, [[520, 566], [560, 522], [640, 502]], 60, { n: 12, w: 8, cols: ['#141c14', '#3c4c20', '#c8a850'], seed: 5 }); H.barnacles(C, [[640, 540], [700, 524], [730, 560]], 17, { seed: 6, n: 12 });
  G.spray(C, [470, 580], 30, 130, -165, -60, { seed: 8, z: 3.4, x: 50, col: '#ffe8c8' }); W5.foam(C, [[380, 604], [440, 592], [476, 580], [510, 584]], [3, 12, 14, 4], 0, { s: 0.7, n: 70, lite: '#fff0d8', mid: '#a8b8b4', deep: '#1c3440', seed: 8 });
  const s = 0.94, o = { at: [806, 296], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, g = [596, 262], R = U.fit(C, 'hexweaver', { torso: 30, head: -14, skirt: 22 }, o, { f: [574, 238], n: [700, 330], feet: { n: [900, 420], f: [742, 446] } });
  G.shade(C, 760, 476, 90, 10, 0.7); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: warm, solid: 1 });
const wr = R.J('hand_f'), e0 = R.J('forearm_f'), l = Math.hypot(wr[0] - e0[0], wr[1] - e0[1]), gp = [wr[0] + (wr[0] - e0[0]) / l * 32, wr[1] + (wr[1] - e0[1]) / l * 32];
  // the lamp's light first, then her far arm again over it: sleeve, forearm, fist round the ring
  PV.halo(C, [gp[0] - 6, gp[1] + 84], 250, 0.4, '#ff9a38'); H.lampOn(C, gp, 98, 10, { glow: 0.001 }); R.top(['upperarm_f', 'forearm_f']); R.top(['head']); N.farFist(C, R, s, { m: -1 });
  return C.svg(); };
