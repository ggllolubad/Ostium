// Wenna's Wound Man alone, on nothing, for the chart the infirmarium panel lays him on (panels/infirmarium.py).
// He is grim/props_ink.js woundMan at the place the old panel had him: the game marks injuries on him by layout.json `body`.
// node woundman.js out.png  (NODE_PATH = npm root -g). 540 x 526 units of the chart, 4 pixels to the unit.
const path = require('path'), fs = require('fs'), out = path.resolve(process.argv[2] || 'woundman.png');
process.chdir(path.join(__dirname, '../../grim'));
const { Art } = require('../../gr'), PI_ = require('../../grim/props_ink');
const a = new Art(540, 526, 6); PI_.woundMan(a, 120, 460, 378, a.R);
const svg = a.svg(true);
(async () => { const { chromium } = require('playwright'); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 540, height: 526 }, deviceScaleFactor: 4 });
  await p.setContent(`<body style="margin:0;background:transparent">${svg.replace(/<\?xml[^>]*>/, '')}</body>`); await p.screenshot({ path: out, omitBackground: true }); await b.close(); })();
