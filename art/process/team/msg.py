import sys,subprocess
m=sys.argv[1]; n=sys.argv[2]; r=subprocess.run(['/home/claude/team/ship','-m',m+'\n\nPatch-Note: '+n+'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>',*sys.argv[3:]],capture_output=True,text=True); print('\n'.join(l for l in (r.stdout+r.stderr).split('\n') if 'pushed' in l or 'STOP' in l or 'FAIL' in l or 'nothing' in l or 'rror' in l))
