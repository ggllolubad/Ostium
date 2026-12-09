'use strict';
// Icebound Retort (hybrid): the bulwark slams his spiked, frosted shield into a foe already white with rime; shards of
// ice and blood fly together. The foe is frosted before the blow; shards fly away from the point of impact.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('bw_icebound_retort', { land: [640, 300] });
  const pose = { torso: 20, head: 10, thigh_n: -60, shin_n: 60, thigh_f: 40, shin_f: 20, upperarm_n: -50, forearm_n: 50, upperarm_f: -40, forearm_f: 0 };
  const R = hy.heroProbe(C, 'bulwark_thornguard', pose, { at: [300, 420], scale: 0.86, hide: ['mace'], act: 'bash' });
  const face = R.most('door', [1, -0.7]), imp = [face[0] + 2, face[1] + 40];
  const F = hy.foeAt(C, 'recoil', 'chest', [imp[0] + 60, imp[1] + 20], { h: 470, feet: 610 });
  hy.E.cling(C, 'frost', F);
  R.draw();
  // frost on the shield's spikes
  for (const p of R.pts('door').filter((p, i) => i % 7 === 0)) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" fill="#eef6ff" stroke="#3a5a78" stroke-width="1.4"/>`);
  hy.hit(C, imp, 140, [1, -0.1], { on: F, el: 'frost' });
  // the shards: ice and blood flying out from the impact together
  for (let i = 0; i < 10; i++) { const a = -1.1 + i * 0.24, r = 90 + (i * 37) % 80, p = [imp[0] + Math.cos(a) * r, imp[1] + Math.sin(a) * r];
    if (i % 3 === 0) C.drops([[p[0], p[1], 0.9]], '#a8160e', { r: 8, dir: [Math.cos(a), Math.sin(a)] });
    else C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(Math.cos(a) * 20)},${f(Math.sin(a) * 20 - 6)}l${f(-Math.cos(a) * 8 + 6)},${f(-Math.sin(a) * 8 + 10)}Z" fill="#eef6ff" stroke="#3a5a78" stroke-width="2"/>`); }
  return C.svg();
};
