"""How large the things are against one another (three steps and what lies between) and which are drawn tipped back (2026-12-23). Read by shoot.py after all models; it wins over @model's own numbers."""
from kit import MODELS

SIZE = {
    .74: 'ostia rl_tithe_penny rl_bathhouse_token rl_cutpurses_thimble rl_fences_thumb_ring rl_drowned_signet rl_tidestone',
    .84: 'fl_salts rl_pilgrim_badge rl_wax_seal rl_lead_ampoule rl_last_rites_oil rl_queens_stinger rl_plumb_bob rl_grave_dirt_locket rl_gamblers_teeth rl_bone_dice rl_black_pearl rl_toad_stone rl_gallows_thread rl_candle_stub rl_church_nail rl_smoked_glass rl_whetted_spur fl_simple fl_haste fl_focus fl_frost',
    .92: 'rl_lodestone rl_kindling_coal rl_cracked_prism rl_saints_finger rl_garden_seed rl_dosing_spoon rl_retainers_purse rl_cartographers_needle rl_twin_wick_candle fl_fire fl_acid fl_iron fl_brine fl_draught fl_firepot fl_brinejar rl_witch_bottle rl_rime_glass_lens',
    1.10: 'fl_heal rl_iron_hinge rl_sundial_gnomon rl_scrying_bowl rl_thurible rl_water_clock rl_field_kettle rl_hourglass rl_leviathan_molar rl_whetstone_psalter rl_mourning_veil rl_hair_shirt rl_scolds_bridle rl_rearguard_horn rl_anchor_link rl_butchers_hook rl_drowned_lantern rl_wreckers_lantern rl_eel_skin rl_pry_bar_tip rl_moneylenders_scale',
    1.22: 'rl_drum_of_the_charge rl_canary_cage rl_spurred_boot rl_weathervane rl_torn_sky_antler rl_kraken_beak rl_reliquary rl_tithe_box rl_glassblowers_pipe rl_pyre_tongs',
}
LEAN = {
    24: 'rl_candle_stub rl_twin_wick_candle rl_hour_candle rl_black_wick rl_wreckers_lantern rl_water_clock rl_ash_urn rl_scrying_bowl rl_beggars_bowl rl_field_kettle rl_thurible rl_reliquary rl_salamander_ash rl_drum_of_the_charge fl_fire fl_acid fl_draught fl_firepot fl_focus fl_simple fl_brinejar rl_charnel_lamp',
    16: 'medicine medicine_2 rl_retainers_purse rl_tithe_box rl_gallows_thread rl_hourglass t_salt_pouch t_candle_stub rl_warding_salt rl_moneylenders_scale',
}
for s, ids in SIZE.items():
    for i in ids.split():
        if i in MODELS: MODELS[i]['size'] = s
for a, ids in LEAN.items():
    for i in ids.split():
        if i in MODELS and not MODELS[i].get('lean'): MODELS[i]['lean'] = a
