f='/home/claude/ostium/art/abbey_mock/ink3/table_infirmarium.py'; s=open(f).read()
i=s.index("def veins(S, out, arm):"); j=s.index("def one_skin(")
s=s[:i]+'''VEINS = [[(.06, .75), (.24, .52), (.38, .66), (.56, .42), (.74, .52)], [(.38, .66), (.52, .86), (.70, .92)], [(.10, -.70), (.30, -.46), (.48, -.62), (.70, -.40)], [(.30, -.46), (.44, -.22), (.62, -.16)]]
def veins(S, out):
    """a forked vein on either side, blue in the skin (a tube of its own gets a black line); old brown splashes that vinegar did not lift"""
    for q in VEINS:
        P = np.interp(np.linspace(0, len(q) - 1, 22), np.arange(len(q)), [t for t, a in q]), np.interp(np.linspace(0, len(q) - 1, 22), np.arange(len(q)), [a for t, a in q])
        for t, a in zip(*P): S.stains.append((*out(t, a), .0085, .62, '#6f6a80'))
    for t, a, r_ in ((.30, .10, .024), (.36, .22, .012), (.22, -.16, .013), (.60, -.20, .030)): S.stains.append((*out(t, a), r_, .75, '#6a3426'))


'''+s[j:]
s=s.replace("veins(S, out, S.meshes[h0][1]);","veins(S, out);")
open(f,'w').write(s)
