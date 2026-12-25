import re
R='/home/claude/ostium/'
def sub(p,f):
    s=open(R+p).read(); t=f(s); assert t!=s,p; open(R+p,'w').write(t)
sub('scripts/table_set.gd', lambda s: re.sub(r'(const SHOPS := \{[^}]*)\}', r'\1, "guesthouse": "res://scripts/table_guesthouse.gd", "chapter": "res://scripts/table_chapter.gd"}', s, 1))
