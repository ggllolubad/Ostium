import re
f='/home/claude/ostium/tools/art/items3d/callings.py'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80]; s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# drop experiments left in the text
r("b.iron(flat(H, .0105, y + .004, .0016, .0009, .0036, 4), .34, ('#6b6a70', '#a4603a'), .45, whole=None) if False else b.iron(flat(H, .0105, y + .004, .0016, .0009, .0036, 4), .34, ('#6b6a70', '#a4603a'), .45)",
  "b.iron(flat(H, .0105, y + .004, .0030, .0010, .0036, 4), .30, ('#565a63', '#7e4a30'), .25, shine=.30, gloss=8)")
i=s.index("    b.cloth(thick(grid(lambda u, v: (-.080"); j=s.index("\n",i); s=s[:i]+s[j+1:]
r("b.iron(lathe([(.0001, -.020), (.0150, -.020), (.0150, -.0075), (.0142, -.0068), (.0142, -.0058), (.0150, -.0050), (.0150, .0090), (.0001, .0090)], 20).rot('x', 0).move(.092, y + .004, .022), 0, I) if False else ","")
i=s.index("    setting(b, 0, 0, 0, .0001) if False"); j=s.index("\n",i); s=s[:i]+s[j+1:]
i=s.index("    for s in (-1, 1): setting(b, 0, 0, 0, .0001)"); j=s.index("\n",i); s=s[:i]+s[j+1:]
i=s.index("; b.cord(add([ringy((-.128, .0150, -.002)"); j=s.index("\n",i); s=s[:i]+s[j:]
# the plate only: the game draws the setting itself
i=s.index("    m = box(x - s, x + s, y - .0010"); j=s.index("\n\n",i)
s=s[:i]+"    (b.brass if brass else b.iron)(box(x - s, x + s, y - .0010, y + .0030, z - s, z + s, .0016, (3, 1, 3)))\n"+s[j:]
r('"""the plate a rune is hammered into: a low iron lozenge with a sunk middle"""','"""a bare plate where a rune is hammered in: the setting itself is drawn by the game (CampView.SOCKET_AT)"""')
# hedge bill: the beak
i=s.index("    H = [(.022, .012), (.060, .0165)"); j=s.index("\n",i)
s=s[:i]+"    H = [(.022, .012), (.060, .0175), (.112, .0250), (.158, .0265), (.196, .0150), (.219, -.0140), (.223, -.0500), (.210, -.0860), (.194, -.1040), (.195, -.0840), (.190, -.0600), (.176, -.0400), (.156, -.0330), (.138, -.0400), (.114, -.0520), (.082, -.0545), (.054, -.0450), (.036, -.024), (.022, -.012)]"+s[j:]
i=s.index("    edge(b, [(.196, -.074)"); j=s.index("\n",i)
s=s[:i]+"    edge(b, [(.1955, -.098), (.1960, -.080), (.1900, -.0575), (.1755, -.0385), (.1560, -.0318), (.1400, -.0375)], y + .0085, .0028); edge(b, [(.130, -.0440), (.112, -.0505), (.083, -.0528), (.058, -.0445), (.044, -.030)], y + .0085, .0030)"+s[j:]
r("((.133, -.0485), (.097, -.0585))","((.122, -.0480), (.094, -.0535))")
# long bill: cold, not mirrored
r("b.steel(flat(H, .0120, y, .0016, .0003, .0034, 2, .0046), .03, ('#a7aebb', '#7d8491'))","b.steel(flat(H, .0120, y, .0034, .0006, .0034, 2, .0046), 0, ('#7f8796', '#5a616e'), shine=.42, gloss=9)")
r("0, ('#bcc3cf', '#8c93a0'))","0, ('#a9b1bf', '#767d8a'))")
r("[.0142, .0142, .0168, .0150, .0088, .0010]","[.0142, .0142, .0190, .0176, .0104, .0010]")
# horn bow
open(f,'w').write(s)
