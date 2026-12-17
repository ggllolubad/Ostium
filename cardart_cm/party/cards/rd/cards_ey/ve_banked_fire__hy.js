'use strict';
// Banked Fire (exhaust set, Vessel, Hearth). Redo 2 (director: the loads read as grey boulders with faces).
// Chain: the fire has burnt down; most of it already lies under a low bank of fine grey ash -> the Hearth Vessel, both
// hands on the hearth shovel, holds a load of loose ash over the last bare coals at the bank's foot and tips it -> the
// ash slides off the blade's lip and falls as powder onto the coals, burying them -> the glow shows only through the
// thin ash at the bank's foot and in cracks of its crust (Block that grows with the exhausted pile: the more ash, the
// higher the bank). Unlike Banked Coals: she works, and it is ash.
// Anchor: the shovel (library ve_stoke; its blade outline traced in trace/ey__ve_stoke.json, its handle line measured
// the same way). It is pinned by its grip end; both her fists are solved onto points of its handle; the blade's lip
// (the traced edge furthest from the handle) is where the powder starts, and the powder lands on the bare coals,
// which are laid under the lip; the bank's left foot starts just past them.
// Layers: the fire's glow -> floor shadow -> bare coals -> the bank (its foot thin over the coals' right end) -> her ->
// the shovel -> her fists again over the handle -> the load on the blade -> the falling powder -> the fresh ash it
// has laid on the coals.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_banked_fire', { land: [760, 470] }); P.inkDefs(C); Y.defs(C);
  const id = 've_stoke', s = 0.42, a0 = [549.5, 150], a1 = [190, 840], K0 = [420, 236], hang = 31, SH = Y.pinTurn(id, a0, a1, K0, hang, s, 0.42, -1), at = SH.at;
  const h1 = at([264.5, 726]), hd = Math.atan2(h1[1] - K0[1], h1[0] - K0[0]) * 180 / Math.PI, onH = t => Y.lerp(K0, h1, t);
  const cd = 1, grip = { view: 'back', sq: 0.7, curls: [1.0, 1.05, 1.1, 1.1], spread: 0, thumb: [0.3, 0.7], cdir: cd }, uv = [0.6, 0.12 * cd];
  const o = { at: [300, 340], scale: 0.9, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands: { n: grip, f: grip } };
  const bf = Y.reachAim({ torso: 8, head: 14 }, o, 'f', onH(0.55), hd - 90, { uv, sh: [-90, 30], el: [-150, 150] });
  const bn = Y.reachAim(bf.pose, o, 'n', onH(0.12), hd - 90, { uv, sh: [-90, 30], el: [-150, 150] });
  const pose = bn.pose;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ df: Math.round(bf.d), dn: Math.round(bn.d), hd: Math.round(hd) }));
  // the blade's traced outline on the card; its lip = the traced outline points furthest along the shovel's axis
  const BL0 = require('../../../../trace/ey__ve_stoke.json').regions.blade, ax = Y.lerp([0, 0], [a1[0] - a0[0], a1[1] - a0[1]], 1 / Math.hypot(a1[0] - a0[0], a1[1] - a0[1])), pr = q => (q[0] - a0[0]) * ax[0] + (q[1] - a0[1]) * ax[1], pmax = Math.max(...BL0.map(pr));
  const BL = BL0.map(at), lipPts = BL0.filter(q => pr(q) > pmax - 34).map(at).sort((p, q) => p[0] - q[0]), far = at(BL0.reduce((b, q) => (pr(q) > pr(b) ? q : b)));
  const lipA = lipPts[0], lipB = lipPts[lipPts.length - 1], floorY = 590;
  const land = [(lipA[0] + lipB[0]) / 2 + 16, floorY];
  // the fire's glow over the hearth
  C.raw(`<ellipse cx="${f(land[0] + 60)}" cy="${f(floorY - 20)}" rx="300" ry="90" fill="#ff9a40" opacity="0.26" filter="url(#eyb14)"/>`);
  P.ground(C, 330, 170, 600, 0.4);
  // the last bare coals, under the lip
  Y.coals(C, land[0] - 80, land[0] + 90, floorY + 2, { rows: 2, size: 16, seed: 3 });
  // the bank: low and long, its foot thin over the coals' right end
  const B = Y.ashMound(C, land[0] + 20, 1170, floorY, 124, { pk: 0.5, seed: 5, hot: [0.0, 0.22], cracks: 3, ex: 0.6, lumpy: 0.05 });
  const R = Y.draw(C, pose, o);
  Y.lit(C, () => SH.draw(C));
  Y.draw(C, pose, o, { only: ['hand_f'] }); Y.draw(C, pose, o, { only: ['hand_n'] });
  // the load: loose ash heaped on the blade, covering it to within a finger of its rim, slumped toward the lip and
  // spilling over it: the blade's own outline shrunk toward its middle, its upper side lifted into a low soft dome
  { const c = BL.reduce((a, q) => [a[0] + q[0] / BL.length, a[1] + q[1] / BL.length], [0, 0]), sh = BL.map(q => Y.lerp(c, q, 0.86)), ys = sh.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const lmp = S.lumps(C.r, sh.length, 2), dome = sh.map((q, i) => { const up = 1 - (q[1] - y0) / (y1 - y0 || 1); return [q[0], q[1] - (12 + 10 * lmp[i]) * Math.pow(Math.max(0, up), 0.7)]; });
    const pile = CK.catmull(dome.concat([dome[0]]), 4), gid = 'ld' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y0 - 16)}" x2="0" y2="${f(y1)}"><stop offset="0" stop-color="#b4b7bc"/><stop offset="0.5" stop-color="#85888d"/><stop offset="1" stop-color="#55575c"/></linearGradient>`);
    const cl = 'lc' + C.id_(); C.def(`<clipPath id="${cl}"><path d="${Y.D(pile, true)}"/></clipPath>`);
    C.raw(`<path d="${Y.D(pile, true)}" fill="url(#${gid})"/><g clip-path="url(#${cl})"><path d="${Y.D(pile.filter(q => q[1] > c[1]).map(q => Y.lerp(q, c, -0.1)))}" fill="none" stroke="#3a3c41" stroke-width="16" opacity="0.5" filter="url(#eyb6)"/><path d="${Y.D(pile.filter(q => q[1] < c[1] - 4).map(q => Y.lerp(q, c, 0.25)))}" fill="none" stroke="#d6d9dc" stroke-width="5" opacity="0.6" filter="url(#eyb2)"/></g><path d="${Y.D(pile.filter(q => q[1] < c[1] + 2))}" fill="none" stroke="#24201e" stroke-width="1.6" opacity="0.6"/>`);
    let fl = ''; for (let k = 0; k < 46; k++) { const q = Y.lerp(c, pile[Math.floor(C.r() * pile.length)], Math.sqrt(C.r()) * 0.9); fl += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.5 + C.r() * 0.9)}" fill="${C.r() < 0.6 ? '#d4d7da' : '#4a4c50'}" opacity="0.5"/>`; } C.raw(fl);
    // the slump over the lip
    Y.ashHeap(C, Y.lerp(lipA, lipB, -0.1), Y.lerp(lipA, lipB, 1.1), 7); }
  // the powder falling off the lip onto the coals, and the fresh ash it has already laid over them
  Y.powder(C, lipA, lipB, floorY - 12, { drift: 16, n: 6, w: 9, seed: 4, cloud: 0.9 });
  Y.ashMound(C, land[0] - 46, land[0] + 70, floorY + 2, 22, { pk: 0.45, seed: 9, hot: [0.0, 1.0], ridges: [], cracks: 1, lumpy: 0.2 });
  if (DBG) for (const q of [K0, h1, onH(0.12), onH(0.55), lipA, lipB, far, land]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
