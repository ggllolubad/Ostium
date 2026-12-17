# Shared-tool faults reported by helpers, not yet fixed (fix before the final audit, then re-render users)
- fx_real.fire draws deep-red tips (house rule: embers orange, never red). parts_al has fireO as the corrected copy.
- E.cling('lightning') draws flat white double stripes that read as cracks; E.cling('water') streaks over foe eyes.
- hy.foe(..., {measure:true}) reads C.pal before measuring; crashes on a blank Kit.Card.
- rig.pts() flattens a figure's polygons into one list; cannot clip to the real outline (parts_vs figMask works round it).
- parts_ey.vessel has no mirror option (fix after the ey helper finishes; it owns parts_ey).
- X.kneel (parts_ex): leaning torso robe sticks out past the pooled skirt.
- hy.foe gives no eye points; anatomy check gives false ankle warnings on rigs without foot polygons.
- kit.js #soft/#soft2 filters padded on 2026-12-11 evening: every card using them needs a re-render in the audit.
- S.slab: front face now takes {bottom} for ledges (default off-frame unchanged).
