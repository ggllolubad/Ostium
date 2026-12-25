W="bulwark/last_bastion,pursuivant/arbalester,billman/breaker,duelist"; O=$1; shift; C=""; for r in "$@"; do C="$C drowned:lantern:$W:n:$r"; done
/home/claude/team/look tests/camp_shot.gd /home/claude/team/shots/$O $C 2>&1 | grep -E "SCRIPT|Parse|Invalid" | head -3; ls /home/claude/team/shots/$O | wc -l
