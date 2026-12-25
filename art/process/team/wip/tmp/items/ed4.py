f='/home/claude/ostium/tools/art/items3d/callings.py'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r(".rot('z', 68).rot('y', -s * 24).move(.0125, .0165, s * .1590)",".rot('z', -66).rot('y', s * 24).move(.0125, .0160, s * .1600)")
r("ringy((.0405, .0185, s * .1490), .0062, .0020)","ringy((.0405, .0230, s * .1485), .0066, .0022)")
r("b.dark(ball(.0046, n=9).move(.0105, .0110, s * .1595))","b.dark(ball(.0050, n=9).move(.0100, .0120, s * .1610))")
r("(.052, .018, .052)], 6), np.linspace(.0030, .0016, 19)","(.066, .018, .056)], 6), np.linspace(.0030, .0016, 19)")
r("links([(.066, .010, -.018), (.050, .006, -.034), (.026, .005, -.044)]","links([(.062, .020, -.010), (.052, .008, -.032), (.028, .005, -.046)]")
r("ringy((.004, .0050, -.056), .0185, .0042)","ringy((.0085, .0050, -.055), .0185, .0042)")
i=s.index("    for y0 in (.0440, .0640): pt("); j=s.index("    # two lugs",i)
s=s[:i]+"""    for a in (-.23, -.115, .115, .23): pt([(a, y) for y in np.linspace(.034, .056 + .024 * np.sqrt(1 - (a / .34) ** 2), 6)], .0007)      # its planks
    for y0 in (.0430, .0620):
        for s_ in (-1, 1): pt([(s_ * a, y0) for a in np.linspace(.34, .10, 6)], .0018)
"""+s[j:]
open(f,'w').write(s)
