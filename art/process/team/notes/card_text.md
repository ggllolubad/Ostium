# Card text sizes (uiB, 2026-12-23). Nothing changed yet: a list and a proposal

Read off every card (tests/card_text_sizes.gd, all 2079 faces, upgraded ones counted apart). Letters are set at 15 px of the stage and step down to 10 as the rules get longer.
At 1280 x 800 one stage px is 0.8 screen px. At 1920 x 1200 it is 1.2, so 10 becomes 12: **no card is under 12 px there when it is lifted.**

| Set at | Faces | Lifted in a fight (x1.0) at 1280x800 | With Reading size Large (x1.25) | Magnified beside a small card (x1.55) | Spoils (x1.75) |
|---|---|---|---|---|---|
| 15 | 548 | 12.0 px | 15.0 px | 18.6 px | 21.0 px |
| 14 | 108 | 11.2 px **under** | 14.0 px | 17.4 px | 19.6 px |
| 13 | 1124 | 10.4 px **under** | 13.0 px | 16.1 px | 18.2 px |
| 12 | 231 | 9.6 px **under** | 12.0 px | 14.9 px | 16.8 px |
| 11 | 36 | 8.8 px **under** | 11.0 px **under** | 13.6 px | 15.4 px |
| 10 | 32 | 8.0 px **under** | 10.0 px **under** | 12.4 px | 14.0 px |

So at 1280 x 800 only the 548 faces set at 15 reach 12 px when lifted in a fight; 1531 fall below it. With Large, only the 68 set at 10 or 11 do.
Cards at rest in a hand, in the merchant's row, the roster and the album's pockets are smaller still, and are read by lifting or magnifying them. The album's lift and the merchant were not measured.

## Proposal (one line of rule, no wording touched)
The lifted card in a fight grows until its rules reach 12 screen px: scale = clamp(12 / (its size x window scale), reading size, 1.55). At 1280 x 800 a 13 px card comes up at 1.15, The Weighing at 1.5; from 1920 x 1200 up nothing changes.
It belongs in UiCard._lift_at and the two calls to _go beside it. It needs a look at how much of the fight the largest ones cover. The words under it need no cut.

## The 68 faces set at 10 or 11, longest first
| Card | Calling | Set at | Letters |
|---|---|---|---|
| The Weighing (ve_the_weighing) | vessel | 10 | 258 |
| The Weighing+ (ve_the_weighing+) | vessel | 10 | 258 |
| Black Death+ (al_black_death+) | alchemist | 10 | 225 |
| Wildfire+ (el_chain_of_sigils+) | elementalist | 10 | 225 |
| Mother's Place+ (ve_mothers_place+) | vessel | 10 | 219 |
| Endless Flagon+ (ve_unstopped_mouth+) | vessel | 10 | 214 |
| Orrery+ (ve_whole_conjunction+) | vessel | 10 | 210 |
| Wildfire (el_chain_of_sigils) | elementalist | 10 | 208 |
| Mother Tongue+ (ve_mothers_tongue+) | vessel | 10 | 203 |
| The Long Night+ (bw_the_long_night+) | bulwark | 10 | 202 |
| Headsman+ (du_the_headsmans_round+) | duelist | 10 | 202 |
| Black Death (al_black_death) | alchemist | 10 | 197 |
| Six Rays (ve_six_rays) | vessel | 10 | 195 |
| Six Rays+ (ve_six_rays+) | vessel | 10 | 195 |
| The Long Night (bw_the_long_night) | bulwark | 10 | 193 |
| Hour Candle (ve_keep_the_hours) | vessel | 10 | 187 |
| Hour Candle+ (ve_keep_the_hours+) | vessel | 10 | 187 |
| Hearth Kept+ (ve_hearth_kept+) | vessel | 10 | 185 |
| Two Blades+ (du_two_blades_one_heart+) | duelist | 10 | 184 |
| Athanor+ (al_athanor+) | alchemist | 10 | 183 |
| Almsgiving (ve_unclench) | vessel | 10 | 182 |
| Witch Ball+ (the_witchs_glass+) | hexweaver | 10 | 182 |
| Almsgiving+ (ve_unclench+) | vessel | 10 | 182 |
| Divining Rod+ (or_cassandra+) | oracle | 10 | 181 |
| Clouded Eye+ (el_clouded_eye_saw+) | elementalist | 10 | 180 |
| Midnight+ (w_spire_midnight+) | world_spire | 10 | 179 |
| Midnight (w_spire_midnight) | world_spire | 10 | 178 |
| Watching Eye (w_sky_something_leans_closer) | world_sky | 10 | 177 |
| Watching Eye+ (w_sky_something_leans_closer+) | world_sky | 10 | 177 |
| Brimful+ (du_the_bowl_runs_over+) | duelist | 10 | 176 |
| Calcination (al_calcination) | alchemist | 10 | 169 |
| Calcination+ (al_calcination+) | alchemist | 10 | 169 |
| Headsman (du_the_headsmans_round) | duelist | 11 | 178 |
| Conduit (ve_conduit) | vessel | 11 | 177 |
| Conduit+ (ve_conduit+) | vessel | 11 | 177 |
| Chalice+ (ve_drink_the_spill+) | vessel | 11 | 176 |
| Athanor (al_athanor) | alchemist | 11 | 175 |
| Danse Macabre+ (du_the_endless_measure+) | duelist | 11 | 175 |
| Mother's Place (ve_mothers_place) | vessel | 11 | 174 |
| Salt (ve_taste) | vessel | 11 | 172 |
| Salt+ (ve_taste+) | vessel | 11 | 172 |
| Plainsong (ve_even_breath) | vessel | 11 | 171 |
| Pass Through+ (ve_pass_through+) | vessel | 11 | 171 |
| Plainsong+ (ve_even_breath+) | vessel | 11 | 171 |
| Litany (ve_chain_word) | vessel | 11 | 170 |
| Red Tide+ (du_red_tide+) | duelist | 11 | 170 |
| Litany+ (ve_chain_word+) | vessel | 11 | 170 |
| Blasting Charge+ (w_pits_blasting_charge+) | world_pits | 11 | 170 |
| The Chymical Wedding+ (al_chymical_wedding+) | alchemist | 11 | 169 |
| Endless Flagon (ve_unstopped_mouth) | vessel | 11 | 167 |
| The Chymical Wedding (al_chymical_wedding) | alchemist | 11 | 167 |
| Gilt Edge+ (ve_gilt_edge+) | vessel | 11 | 167 |
| Conflux+ (el_conflux+) | elementalist | 11 | 165 |
| Midwinter+ (bw_winter_without_end+) | bulwark | 11 | 164 |
| Saint Elmo's Fire (du_st_elmos_fire) | duelist | 11 | 163 |
| Bone Pouch+ (or_the_bone_pouch+) | oracle | 11 | 163 |
| Saint Elmo's Fire+ (du_st_elmos_fire+) | duelist | 11 | 163 |
| Blasting Charge (w_pits_blasting_charge) | world_pits | 11 | 162 |
| The Open Door+ (the_open_door+) | hexweaver | 11 | 162 |
| Mantle (ve_mantle) | vessel | 11 | 161 |
| Mantle+ (ve_mantle+) | vessel | 11 | 161 |
| Orrery (ve_whole_conjunction) | vessel | 11 | 160 |
| Exhale (ve_exhale) | vessel | 11 | 159 |
| Exhale+ (ve_exhale+) | vessel | 11 | 159 |
| Mother Tongue (ve_mothers_tongue) | vessel | 11 | 158 |
| Witch Ball (the_witchs_glass) | hexweaver | 11 | 157 |
| Severed Thread+ (or_the_severed_thread+) | oracle | 11 | 157 |
| Plague Fleas (t_barrow_fleas) | world_barrow | 11 | 152 |
