// node surf/collect.js <module> <key> <out.json>: every part whose stuff is named, with its outline
'use strict';
const [mod, key, out] = process.argv.slice(2); const { Fig } = require('../engine'); Fig.surfCollect = [];
const D = require('../' + mod), h = D.heroes.find(q => q.key === key); h.build();
require('fs').writeFileSync(out, JSON.stringify(Fig.surfCollect)); console.log(key, Fig.surfCollect.length, 'surfaces');
