cd /home/claude/team/tmp/weapons; O=$PWD/fights; mkdir -p $O; export SHOT_SIZE=1920x1200
for w in w_notched_rapier w_stormglass_blade w_widowmaker w_ash_staff w_drowned_sceptre w_prism_rod w_cracked_retort w_brass_alembic w_philosophers_still w_bone_dice w_seers_lens w_astrolabe w_rag_poppet w_coffin_nail w_witch_skull w_gatebreaker; do ./g.sh $O fight $w - ossuary:49 silence_tundra:181 foundry_floor:75; done
FRAMES=100 ./g.sh $O/bw blow w_gatebreaker - foundry_floor:75 overhead
FRAMES=80 ./g.sh $O/al blow w_brass_alembic - foundry_floor:75 throw
FRAMES=60 ./g.sh $O/du blow w_widowmaker - foundry_floor:75 thrust
echo F1
