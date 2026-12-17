'use strict';
// Lost Hour (curse token, Oracle). Chain: the great hourglass stands on the floor -> its upper bulb is empty, a few
// grains still stuck to the glass, the neck dry -> all the sand lies heaped in the lower bulb: the hour has run out ->
// the Oracle stands over it with her hand resting on its top, head bowed: the hour is gone and nothing turns it back
// (the company's vigour spent). She stands at the right, facing left; no foe.
// Anchor: the hourglass (built here round its own axis: plates, posts, bulbs); her near hand is solved to rest on its
// top plate. Layers: floor -> hourglass back posts -> bulbs, sand -> front posts, plates -> her.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), U = require('../parts_cu'), CK = require('../../card_kit'), { hy, f, poly } = K;
const FL = 590;
module.exports = () => {
  const C = hy.card('lost_hour', { land: [520, 300] });
  const r = C.r, sm = (pts, cl, t = 1) => K.smooth(pts, cl, t);
  const cx = 470, yT = 262, yB = FL - 8, W = 118, ry = 22, neck = (yT + yB) / 2 + 4;
  C.glow(cx, neck, 300, '#e8c890', 0.35);
  C.raw(`<path d="M0,${FL}L1120,${FL}L1120,612L0,612z" fill="#3e3024" opacity="0.75"/><path d="M0,${FL}L1120,${FL}" stroke="#a08460" stroke-width="3" opacity="0.5"/>`);
  P.ground(C, cx, 300, FL + 2, 0.6);
  const plate = (y, th) => { C.cel(`M${cx - W - 10},${y}A${W + 10},${ry} 0 0,0 ${cx + W + 10},${y}L${cx + W + 10},${y + th}A${W + 10},${ry} 0 0,1 ${cx - W - 10},${y + th}Z`, '#5a3a22', { w: 4, tone: 0.25, hatch: 0.15 });
    C.cel(`M${cx - W - 10},${y}A${W + 10},${ry} 0 1,1 ${cx + W + 10},${y}A${W + 10},${ry} 0 1,1 ${cx - W - 10},${y}Z`, '#8a6038', { w: 4, tone: 0.15, hatch: 0 }); };
  const post = (x, y0, y1, back) => { const w = back ? 9 : 13; C.cel(sm([[x - w, y0], [x - w * 1.5, y0 + 20], [x - w, y0 + 50], [x - w * 0.8, (y0 + y1) / 2], [x - w, y1 - 50], [x - w * 1.5, y1 - 20], [x - w, y1], [x + w, y1], [x + w * 1.5, y1 - 20], [x + w, y1 - 50], [x + w * 0.8, (y0 + y1) / 2], [x + w, y0 + 50], [x + w * 1.5, y0 + 20], [x + w, y0]], true, 0.5), back ? '#4a2e1a' : '#7a5230', { w: 3.4, tone: 0.25, hatch: 0.2 }); };
  // the back post, then the glass
  post(cx + 6, yT + ry - 4, yB - 2, true);
  // a glass bulb: round-bellied, narrowing in a smooth shoulder to the neck (up: the neck is at its foot)
  const bulb = (y0, y1, up) => { const h = y1 - y0, Y = t => up ? y0 + t * h : y1 - t * h, half = [[10, 1], [26, 0.93], [62, 0.8], [W - 16, 0.6], [W - 6, 0.42], [W - 12, 0.22], [W - 40, 0.07], [60, 0.01]];
    const pts = half.map(([x, t]) => [cx - x, Y(t)]).concat(half.slice().reverse().map(([x, t]) => [cx + x, Y(t)])); return sm(pts, true, 1); };
  const up = bulb(yT + 16, neck, true), lo = bulb(neck, yB - 10, false), cid = 'lo' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${lo}"/></clipPath>`);
  C.raw(`<path d="${up}" fill="#d8e6e4" fill-opacity="0.16"/><path d="${lo}" fill="#d8e6e4" fill-opacity="0.16"/>`);
  // all the sand below: a full heap, its cone's peak under the neck, its slope lit on the left
  const sy = neck + 60, sand = [[cx - 140, yB], [cx - 140, sy + 70], [cx - 80, sy + 36], [cx - 30, sy + 8], [cx, sy - 6], [cx + 30, sy + 8], [cx + 80, sy + 36], [cx + 140, sy + 70], [cx + 140, yB]];
  C.raw(`<g clip-path="url(#${cid})"><path d="${sm(sand, true, 0.5)}" fill="#c89a5a" stroke="#4a3018" stroke-width="2.5"/><path d="M${cx - 6},${sy - 2}C${cx - 40},${sy + 20} ${cx - 80},${sy + 40} ${cx - 110},${sy + 60}" stroke="#f0d6a0" stroke-width="5" fill="none" opacity="0.7"/>`);
  for (let i = 0; i < 60; i++) { const x = cx - 100 + r() * 200, y = sy + 30 + r() * (yB - sy - 40); C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r() * 1.4)}" fill="#7a5a30" opacity="0.6"/>`); }
  C.raw('</g>');
  // a few grains still clinging inside the empty upper bulb, and none falling through the neck
  for (let i = 0; i < 14; i++) { const t = r(), x = cx + (r() < 0.5 ? -1 : 1) * (20 + t * 60), y = neck - 30 - t * 90 * r(); C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + r() * 1.3)}" fill="#c89a5a" opacity="0.85"/>`); }
  C.raw(`<path d="${up}" fill="none" stroke="#1a140e" stroke-width="3.4"/><path d="${lo}" fill="none" stroke="#1a140e" stroke-width="3.4"/>`);
  for (const [y0, y1] of [[yT + 40, neck - 40], [neck + 40, yB - 40]]) C.raw(`<path d="M${cx - W + 34},${y0 + 10}Q${cx - W + 22},${(y0 + y1) / 2} ${cx - W + 38},${y1}" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>`);
  C.raw(`<rect x="${cx - 12}" y="${neck - 8}" width="24" height="16" rx="5" fill="#8a6038" stroke="#1a140e" stroke-width="3"/>`);
  // front posts and the two plates
  post(cx - W + 2, yT + ry, yB - 4, false); post(cx + W - 2, yT + ry, yB - 4, false);
  plate(yB - 10, 18); plate(yT, 18);
  // her, at the right facing left, head bowed, the near hand resting on the top plate
  const o = { at: [724, 326], scale: 0.98, hide: ['hourglass'], mirror: true };
  const base = { torso: 6, head: 22 };
  const B = U.reachS(C, 'oracle', base, o, 'n', [cx + W - 30, yT - 8], { ua: [-160, 60, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, B.pose, Object.assign({ cls: 'oracle' }, o));
  P.ground(C, 724, 220, FL + 2, 0.5);
  R.put();
  console.error('  lost hour: fist', R.fist('n').map(Math.round), 'err', B.d.toFixed(1), JSON.stringify(B.pose), 'head', R.bbox('head').map(Math.round));
  return C.svg();
};
