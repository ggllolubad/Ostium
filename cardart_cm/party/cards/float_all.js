// Every object card at the approved look (Cole, 2026-12-07): the kinds' builders (fa_core.js, fa_k*.js) and the list of
// cards they draw: every object card (not the heroes' attack, cast and block cards) whose kind has a builder.
'use strict';
const K = require('./fa_core');
for (const f of require('fs').readdirSync(__dirname).filter(f => /^fa_k\d+\.js$/.test(f)).sort()) require('./' + f);
const S0 = require('./samples');
const out = {};
for (const id of Object.keys(S0.CARDS)) { let d; try { d = S0.describe(id).split(' '); } catch (e) { continue; } if (['attack', 'cast', 'block'].includes(d[0]) && d[1] !== 'hand-made') continue; if (!K.TYPES[d[1]]) continue; out[id] = () => K.make(id, d[1]);
  if (S0.CARDS[id].cat === 'attuned') for (const c of ['fire', 'frost', 'lightning', 'water', 'toxin', 'void']) out[id + '~' + c] = () => K.make(id + '~' + c, d[1]); }
module.exports = { cards: out, TYPES: K.TYPES };
