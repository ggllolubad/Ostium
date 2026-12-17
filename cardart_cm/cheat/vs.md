# Vessel (batch "vs") cheat sheet
- Rig: the stock Vessel rig has open palms only; parts_ey makes closed hands (require it, never edit it).
  parts_ey.vessel has no mirror option: write a wrapper in parts_vs if you need her facing left.
- A near arm held level draws as a long horizontal wool block that hides the far shoulder.
- parts_ey.band knows only toxin, water and lightning bands; pass t by hand for frost; fire and void have none.
- rig.pts() flattens polygons: to clip to a figure's real outline use parts_vs figMask.
- hy.foe(..., {measure:true}) needs the real card C (crashes on a blank Kit.Card).
- Avoid E.cling('lightning') and E.cling('water'). Communion/Ewer arm silhouette is used up.
- Hearth cards must not repeat the exhaust set's Vessel hearth cards (CM/out/ey/_full/ve_*.png).
- Stances: CM/sheets/stance_vs.txt.
- Passed references: CM/out/vs/_full/ve_weigh.png, ve_take_into_me.png, ve_draw_breath.png, CM/out/ey/_full/ve_feretory.png.
