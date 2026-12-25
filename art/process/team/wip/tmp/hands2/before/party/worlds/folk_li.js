// The garth's townsfolk. All of them were redrawn on 2026-12-23 in folk_new.js (seated guests: keeper_seated.js); the drawings
// of 2026-12-02 that stood here are in git before that day. The file stays because the rigs name it as their source
// (data/rigs_li/folk_*.json "source") and tools/art/keepers_dense.py asks it for its keys.
'use strict';
require('../engine').Fig.forceLight = [0.6, -0.8];
module.exports = { heroes: require('./folk_new').heroes };
