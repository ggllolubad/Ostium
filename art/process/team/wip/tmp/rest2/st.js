const A=k=>()=>require('/home/claude/ostium/art/party/worlds/hero_paths_B').heroes.find(h=>h.key===k).build();
const B=k=>()=>require('/home/claude/ostium/art/party/dirAC2').heroes.find(h=>h.key===k).build();
const L=[['alchemist',B('alchemist')],['alchemist__apothecary',A('alchemist_apothecary')],['alchemist__plaguewright',A('alchemist_plaguewright')],['alchemist__transmuter',A('alchemist_transmuter')],['oracle',B('oracle')],['oracle__augur',A('oracle_augur')],['oracle__chronomancer',A('oracle_chronomancer')],['oracle__fatebinder',A('oracle_fatebinder')]];
L.push(["cat",()=>require("/home/claude/ostium/art/party/worlds/hero_paths_A").heroes.find(h=>h.key==="elementalist_catalyst").build()],["bd",()=>require("/home/claude/ostium/art/party/worlds/hero_paths_A").heroes.find(h=>h.key==="duelist_bladedancer").build()]);
module.exports={heroes:L.map(([key,b])=>({key,w:600,h:820,build:b,standing:b}))};
