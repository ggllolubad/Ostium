# fin.sh "title" "patch note" keys... : dense render, then ship rigs + scripts
cd /home/claude/ostium; export NODE_PATH=$(npm root -g); m=$1; n=$2; shift 2
/home/claude/team/r python3 tools/art/figures_dense.py --jobs 1 --redrawn "$@" || exit 1
P=(); for k in "$@"; do P+=("art/party/worlds/$k.js"); [ data/rigs_li/$k.json -nt art/party/worlds/$k.js ] || { echo "NOT RENDERED $k"; exit 1; }; done
bash /home/claude/team/tmp/keepers2/shipk.sh "$m

Patch-Note: $n

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "$@" -- "${P[@]}" art/party/worlds/kit_pits2.js art/party/worlds/world_IV_b.js art/party/worlds/world_IV.js
