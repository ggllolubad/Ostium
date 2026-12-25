R='/home/claude/ostium/'
def app(f,a,b,n=1):
    s=open(R+f).read(); assert s.count(a)==n,(f,a,s.count(a)); open(R+f,'w').write(s.replace(a,b))
app('scripts/table_set.gd','"sacristy": "res://scripts/table_sacristy.gd",','"sacristy": "res://scripts/table_sacristy.gd", "infirmarium": "res://scripts/table_infirmarium.gd",')
s=open(R+'tests/table_shops_test.gd').read().rstrip('\n')
s+='''

# ---------------------------------------------------------------- the Infirmarium (2026-12-24)
func _before_infirmarium() -> void:
	d.stock.gear = []
	while d.roster.size() < 9:
		d.roster.append(Abbey.make_hero(Data.CLASS_ORDER[d.roster.size() % Data.CLASS_ORDER.size()], "Faith", 1))
	var h: Dictionary = d.roster[0]
	h.stress = 120
	h.injuries = ["broken_arm", "festering", "shaken"]
	h.deck.append("dread")
	h.shattered = 2
	d.roster[1].stress = 40
	Abbey.save()

func _do_infirmarium() -> void:
	var h: Dictionary = d.roster[0]
	var A: Dictionary = Abbey.A.infirmarium
	var id := int(h.id)
	ok(count("patient:") == 7 and count("own:") >= 7 and P.pieces.filter(func(p): return p.place == "theirs").size() == 1, "seven patients to a page, each with their own thing, the chosen one's on the sheet")
	ok(String(P.pieces.filter(func(p): return String(p.key).begins_with("patient:"))[0].key) == "patient:%d" % id, "the worst off lies first")
	ok(await press("patient:%d" % int(d.roster[1].id)) and P.sel_hero == int(d.roster[1].id) and words().contains("Stress  40 / 200") and words().contains("No injuries"), "a press on a slip lays that patient's sheet out")
	ok(P.pieces.any(func(p): return p.key == "own:%d" % int(d.roster[1].id) and p.place == "theirs") and P.pieces.any(func(p): return p.key == "own:%d" % id and p.place == "own"), "and their thing on it; the other goes back to its slip")
	ok(not await press("remedy:dread") and not await press("remedy:mend"), "what they do not need cannot be bought")
	ok(await press("patient:%d" % id) and words().contains("Shattered. 2 descents") and words().contains("Dread and afflictions in the deck: 1") and count("treat:") == 3, "the worst off: three hurts written by the body, Dread, Shattered")
	var o := int(d.ostia)
	ok(await press("treat:broken_arm") and not Abbey.hero(id).injuries.has("broken_arm") and int(d.ostia) == o - int(A.treat.price), "a hurt is set by its slip (%d)" % int(A.treat.price))
	ok(await press_tip("Shaken") and Abbey.hero(id).injuries == ["festering"], "and by the part of the body itself")
	o = int(d.ostia)
	ok(await press("remedy:ease") and int(Abbey.hero(id).stress) == 120 - int(A.ease.n) and int(d.ostia) == o - int(A.ease.price), "vinegar and smoke ease %d stress" % int(A.ease.n))
	ok(await press("remedy:dread") and Run.dread_count(Abbey.hero(id).deck) == 0, "the Dread is lifted")
	ok(await press("remedy:mend") and Abbey.can_descend(Abbey.hero(id)) and words().contains("Fit to descend"), "the Shattered is mended")
	ok(await press_tip("The next page") and count("patient:") == d.roster.size() - 7, "the other patients on the next page")
	ok(await press_tip("The page before") and count("patient:") == 7, "and back")
	# a save read anew between the drawing and the press: the living hero is the one that is treated
	Run.meta.roster = Run.meta.roster.map(func(x): return x.duplicate(true))
	d = Run.meta
	var s0 := int(Abbey.hero(id).stress)
	ok(await press("remedy:ease") and int(Abbey.hero(id).stress) < s0, "the hero is looked up when it is pressed")
	d.ostia = 5
	P.refresh()
	ok(not await press("remedy:ease") and not await press("treat:festering"), "without ostia nothing is done")
	d.ostia = 900
	var keep: Array = d.roster
	d.roster = []
	P.refresh()
	await fr(3)
	ok(words().contains("Nobody lies here") and count("patient:") == 0 and not await press("remedy:ease"), "an empty ward says so")
	d.roster = keep
	P.refresh()
'''
open(R+'tests/table_shops_test.gd','w').write(s)
app('tests/table_look.gd','	"sacristy": [','	"infirmarium": ["patient:903", "treat:broken_arm", "remedy:ease", "remedy:dread", "remedy:mend"],\n	"sacristy": [')
app('tests/table_look.gd','	if shop == "scriptorium":\n		_codex(d)','''	if shop == "infirmarium":
		for q in [[0, 60, ["torn_tendon"], 1, 0], [1, 34, [], 0, 0], [2, 88, ["broken_ribs"], 0, 0], [3, 146, ["broken_arm", "festering", "shaken"], 2, 2], [4, 12, [], 0, 0]]:
			var h: Dictionary = d.roster[q[0]]
			h.stress = q[1]
			h.injuries = q[2]
			h.shattered = q[4]
			for i in q[3]:
				h.deck.append("dread")
		var nm := {900 + 3: "Aldith Coyle", 904: "Brother Osric"}
		for h in d.roster:
			h.name = nm.get(int(h.id), h.name)
	if shop == "scriptorium":
		_codex(d)''')
