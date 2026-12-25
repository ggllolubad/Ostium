// hand_draft.js out.png module key scale [x y w h]: one figure, or a piece of it large, from its script in a second or two (NODE_PATH=$(npm root -g)). x y w h in the SCRIPT's own units (not turned over); the picture is shown as the game shows it.
'use strict';
const { chromium } = require('playwright'); const path = require('path'), P = path.resolve(__dirname, '../../party');
(async () => { const [out, mod, key, S_, ...c] = process.argv.slice(2), S = +S_, D = require(P + '/worlds/' + mod), h = D.heroes.find(q => q.key === key) || D.heroes[0], W = h.w || 600, H = h.h || 820; let [x, y, w, k] = c.length ? c.map(Number) : [0, 0, W, H];
  const s = h.build().svg(), X = h.flip ? W - x - w : x, b = h.flip ? `<g transform="translate(${W},0) scale(-1,1)">${s.body}</g>` : s.body;
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: Math.round(w * S), height: Math.round(k * S) } });
  await p.setContent(`<html><body style="margin:0;background:#96948e"><svg xmlns="http://www.w3.org/2000/svg" width="${w * S}" height="${k * S}" viewBox="${X} ${y} ${w} ${k}"><defs>${s.defs}</defs>${b}</svg></body></html>`);
  await p.screenshot({ path: out }); await br.close(); })().catch(e => { console.error(e); process.exit(1); });
