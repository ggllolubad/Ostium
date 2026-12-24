import sys,subprocess,os
sys.argv=['x']+sys.argv[1:]
src=open('/home/claude/ostium/tools/art/spoils_floors.py').read(); src=src[:src.index('for room in A:')].replace("os.path.abspath(__file__)","'/home/claude/ostium/tools/art/spoils_floors.py'").replace("'-O3', ","'-fsyntax-only', ")
class S(Exception): pass
exec(src)
W='/home/claude/team/tmp/spoils/fl/chk'; os.makedirs(W,exist_ok=True)
for r in A:
    for l in (False,True):
        try: draw(r,W,l)
        except subprocess.CalledProcessError as e: print(r,l,'compile failed')
        except Exception as e: print(r,l,'compiles' if 'bin' in str(e) else e)
