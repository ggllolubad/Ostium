'use strict';
// Hoarfrost Barbs (hybrid): ice has formed along every spike of the bulwark's armour and shield, long and sharp as
// nails; a foe's sword arm has caught on them. Ice spikes on metal, not living briar: the icicles hang down from the
// spikes.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('bw_hoarfrost_barbs', { land: [560, 260] });
  const R = hy.heroProbe(C, 'bulwark_thornguard', { torso: 6, head: 4, thigh_n: -24, shin_n: 20, thigh_f: 22, shin_f: 4, upperarm_n: -30, forearm_n: 40 }, { at: [330, 410], scale: 0.86, hide: ['mace'] });
  // the spikes: every point of the shield's outline that stands proud of its edge
  const pts = R.pts('door'), bb = R.bbox('door'), edge = pts.filter(p => p[0] > bb[2] - 26 && p[1] > bb[1] + 30 && p[1] < bb[3] - 40);
  const spikes = []; for (const p of edge.sort((a, b) => a[1] - b[1])) if (!spikes.length || p[1] - spikes[spikes.length - 1][1] > 34) spikes.push(p);
  const F = hy.foeAt(C, 'reach', 'hand', [spikes[2] ? spikes[2][0] + 20 : bb[2] + 20, spikes[2] ? spikes[2][1] + 10 : 260], { h: 470, feet: 610, weapon: 'sword', F: [[-120, -470], [-216, -440]] });
  hy.E.cling(C, 'frost', F);
  R.draw();
  // icicles hanging from every spike, and from the shoulders' plates
  const sh = R.J('upperarm_n'), hd = R.bbox('head');
  const hangs = spikes.concat([[sh[0] - 20, sh[1] - 6], [sh[0] + 10, sh[1] - 10], [hd[0] + 10, hd[3] - 6]]);
  hangs.forEach((p, i) => { const L = 34 + (i * 13) % 26, w = 7; C.raw(`<path d="M${f(p[0] - w)},${f(p[1])}L${f(p[0] + w)},${f(p[1])}L${f(p[0] + 1)},${f(p[1] + L)}Z" fill="#e8f4ff" stroke="#3a5a78" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(p[0] - 2)},${f(p[1] + 3)}L${f(p[0])},${f(p[1] + L * 0.7)}" stroke="#ffffff" stroke-width="2"/>`); });
  // the caught arm: the sleeve hooked on the ice, a few shards knocked loose
  const h = F.hand; for (const [dx, dy] of [[-30, -30], [-10, -44], [-44, 6]]) C.raw(`<path d="M${h[0] + dx},${h[1] + dy}l8,-12l6,10Z" fill="#e8f4ff" stroke="#3a5a78" stroke-width="2"/>`);
  return C.svg();
};
