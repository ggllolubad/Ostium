# Hexweaver (batch "hx") cheat sheet
- Rig: the Hexweaver's limbs are one outline, so rig bbox() returns Infinity: use the X.* limb helpers in parts_hx.js.
  In X.forearm the joint line runs near the limb's lower edge: for mid-forearm take the midpoint of bot(t,1), top(t,1).
- Library cut-outs with holes: fill them with rd/hx_obj/clean.py / clean2.py and add the id to HAVE in parts_hx.js.
- Body parts only from the rig (a glove cut-out standing in for her hand was rejected).
- Rendering is slow: render ONE card at a time.
- Stances: CM/sheets/stance_hx.txt ("As drawn" sections). "Far arm up-forward" is at its limit (Clapper, Corpse Candle).
- Passed references: CM/out/hx/_full/blood_offering.png, corpse_candle.png, knell.png, mirror_shard.png.
- Used up: fist at mouth (Whispered Name, Echoing Hex); near fist at chin + far arm hanging (Bad Tidings, Hand It Back).
- Foes' stock cleaver is foe-coloured: a blade biting another foe vanishes; draw steel over it. Two dark foes that
  touch merge into one shape: keep a gap or a light edge between them.
- S.smoke at w~40 reads as beads; use w>=70. FX.stroke(r,'void') reads as an umbrella: do not use.
- Probe tool: CM/hx_tmp/q.js renders one card in ~3 s plus solve time.
- More passed references: martyrs_pin.png, bad_tidings.png, silver_lie.png, cracked_glass.png.
- Used up (2 each): rest silhouette; far-forward/near-back; kneeling; near arm out level (Glint, Contagion) at 2.
- Use parts_hx steelCleaver for any cleaver that must read; cut (not gash, not splitGlow) for wounds.
- More passed references: contagion.png, bind_the_fear.png, witchs_ladder.png, weeping_sores.png.
- Also closed (2 uses): near arm forward-down, near arm up-forward, far arm forward-down, near fist on hip, two hands
  on one object in front, braced under a blow. Seated fails unless a prop covers the lap.
- Thin gold/energy streams read as wires or handles; a mask under ~150 px on a hood does not read.
- Foes in dark background areas render as outlines only: give them a lit rim or place them over lighter ground.
- More passed references: lych_gate.png, blood_on_the_poppets.png, backed_with_silver.png.
