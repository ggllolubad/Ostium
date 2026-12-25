cd /home/claude/ostium/art/abbey_mock/ink3; export INK3_CACHE=/home/claude/team/tmp/shrine/cache
for w in pyre foundry spire garden mire sky barrow silence coast hive fleet pits drowned rime baths; do /home/claude/team/r python3 shrine.py draft near:$w /home/claude/team/tmp/shrine/n_$w.jpg .5 full lit > /home/claude/team/tmp/shrine/n_$w.log 2>&1; done; echo done
