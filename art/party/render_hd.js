// Runs render_rig.js or render_rig_lit.js at twice (HD) the density: every page it opens gets a device scale of its own, so
// the layers, check.png and the relight passes come out HD times as large while rig.json keeps the figure's own numbers.
// Usage: HD=2 node render_hd.js render_rig.js <module> <key> [list]      (tools/art/keepers_dense.py puts them in the game)
'use strict';
const { chromium } = require('playwright'), path = require('path'), HD = +(process.env.HD || 2), launch = chromium.launch.bind(chromium);
chromium.launch = async o => { const b = await launch(o), np = b.newPage.bind(b); b.newPage = q => np(Object.assign({ deviceScaleFactor: HD }, q)); return b; };
const script = path.resolve(__dirname, process.argv[2]); process.argv.splice(2, 1); process.chdir(__dirname);
require(script);
