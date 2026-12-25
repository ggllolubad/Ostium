import json,sys
P=sys.argv[1]+'/'
def sub(f,pairs):
    s=open(P+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:100]); s=s.replace(a,b)
    open(P+f,'w').write(s)
G=[('w_hedge_bill','Hedge Bill','C',{'might':1},'+1 Might.','billman',0),
('w_long_bill','Long Bill','U',{'might':1,'front_block':4},'+1 Might; the hero in front begins with 4 Block.','billman',1),
('w_gate_hook','Gate Hook','R',{'might':2,'block':4,'front_block':4},'+2 Might; begin with 4 Block, as does the hero in front.','billman',2),
('w_worm_eaten_arbalest','Worm-Eaten Arbalest','C',{'spanned':1},'Begin each fight Spanned.','pursuivant',0),
('w_horn_bow','Horn Bow','U',{'spanned':1,'might':1},'+1 Might; begin each fight Spanned.','pursuivant',1),
('w_witch_finders_bow',"Witch-Finder's Bow",'R',{'spanned':1,'might':2,'shot_pierce':1},'+2 Might; begin Spanned; the first Shot has Pierce 1 more.','pursuivant',2),
('w_tin_ewer','Tin Ewer','C',{'held':1},'Begin each fight holding 1 stack of a random course.','vessel',0),
('w_chrism_jar','Chrism Jar','U',{'held':2,'ward':1},'Begin with 1 Ward, holding 2 stacks of a random course.','vessel',1),
('w_empty_monstrance','Empty Monstrance','R',{'held':3,'held_apart':1,'ward':2},'Begin with 2 Ward, holding 1 stack each of 3 random courses.','vessel',2)]
g=''
for i,n,r,st,t,c,k in G:
    d=json.dumps({'name':n,'slot':'weapon','rarity':r,'stats':st,'text':t,'cls':c,'sockets':k},indent=1,ensure_ascii=False)
    g+='  "%s": '%i+d.replace('\n','\n  ')+',\n'
R=[('rl_boarding_grapnel','Boarding Grapnel','The Billman gains 4 Block the first time each round it pulls a foe.','C','billman'),
('rl_eel_spear','Eel-Spear','Whenever the Billman pulls a foe, that foe gains 1 Bleed.','U','billman'),
('rl_windlass_crank','Windlass Crank',"The first time each round the bow is Spanned, the Pursuivant's next Shot deals 3 more.",'C','pursuivant'),
('rl_splintered_pavise','Splintered Pavise','The Pursuivant gains 3 Block each time the bow is Spanned.','U','pursuivant')]
q=''
for i,n,t,k,c in R: q+='  "%s": '%i+json.dumps({'name':n,'text':t,'tier':k,'cls':c},indent=1,ensure_ascii=False).replace('\n','\n  ')+',\n'
sub('data/run.json',[('  "a_padded_jack": {\n',g+'  "a_padded_jack": {\n'),('  "rl_rusted_gate_key": {\n',q+'  "rl_rusted_gate_key": {\n')])
json.load(open(P+'data/run.json'))
sub('scripts/combat.gd',[
('"shot_dmg_fight": 0, "shot_pierce": 0,','"shot_dmg_fight": 0, "shot_pierce": 0, "shot_pierce_fight": 0,'),
("""		var fxs: Array = setup.get("start", []) + h.get("passives", [])
""","""		if st.get("front_block", 0) > 0:
			var f := in_front_of(s, h)   # the Billman's Long Bill and Gate Hook; nobody in rank 1 is in front
			if not f.is_empty():
				_gain_block(s, f, int(st.front_block))
		if st.get("held", 0) > 0 and h.get("key", "") == "vessel":
			_start_held(s, h, int(st.held), int(st.get("held_apart", 0)) > 0)
		var fxs: Array = setup.get("start", []) + h.get("passives", [])
"""),
("""			_exec(s, h, {"name": "start", "cat": "physical", "fx": [fx]}, tl, ctx.duplicate(), false)
	if s.get("sim", false):
""","""			_exec(s, h, {"name": "start", "cat": "physical", "fx": [fx]}, tl, ctx.duplicate(), false)
		if st.get("spanned", 0) > 0:
			# the Pursuivant's weapons: the bow is brought to the fight Spanned. Nobody Spans it here (no relic answers it)
			h.st.spanned = max(int(h.st.spanned), min(span_cap(h), int(h.st.spanned) + int(st.spanned)))
			h.spanned_start = int(h.st.spanned)
		h.st.shot_pierce_fight = int(st.get("shot_pierce", 0))   # the Witch-Finder's Bow: waits for the first Shot
	if s.get("sim", false):
"""),
("""# ------------------------------------------------------------------ helpers
## The fight's random numbers""","""## What the Vessel's weapon has it hold as the fight begins: n stacks of one random course, or 1 each of n different ones.
## Drawn from the fight's own numbers, so every player of a co-op company sees the same.
static func _start_held(s: Dictionary, v: Dictionary, n: int, apart: bool) -> void:
	var ring: Array = Data.ELEMENTS.duplicate()
	for i in (mini(n, ring.size()) if apart else 1):
		var e: String = ring[_rand(s) % ring.size()]
		ring.erase(e)
		_hold(s, v, e, 1 if apart else n)

# ------------------------------------------------------------------ helpers
## The fight's random numbers"""),
("""		_ev(s, {"t": "status", "unit": h.id, "text": "Spanned", "sfx": "status.spanned"})
		_log(s, "%s spans the bow." % h.name)
""","""		_ev(s, {"t": "status", "unit": h.id, "text": "Spanned", "sfx": "status.spanned"})
		_log(s, "%s spans the bow." % h.name)
		Relics.spanned(s, h)   # Windlass Crank, Splintered Pavise
"""),
("ctx.pierce_bonus = int(h.st.shot_pierce) + int(h.st.pierce_plus)\n","ctx.pierce_bonus = int(h.st.shot_pierce) + int(h.st.pierce_plus) + int(h.st.get(\"shot_pierce_fight\", 0))\n"),
("		h.st.shot_pierce = 0\n		h.st.shot_cheap = 0\n","		h.st.shot_pierce = 0\n		h.st.shot_pierce_fight = 0\n		h.st.shot_cheap = 0\n"),
("		Paths.foe_moved(s, actor, t, r0)\n","		if rank_of(s, t) < r0:\n			Relics.pulled(s, actor, t)   # Boarding Grapnel, Eel-Spear\n		Paths.foe_moved(s, actor, t, r0)\n"),
])
sub('scripts/relics.gd',[("# ------------------------------------------------------------------ deaths, Death's Door, healing\n","""# ------------------------------------------------------------------ the Billman and the Pursuivant (2026-12-24)
## The Billman moved a foe forward by a card or a path.
static func pulled(s: Dictionary, h: Dictionary, t: Dictionary) -> void:
	if h.get("key", "") != "billman":
		return
	if has(s, "rl_boarding_grapnel") and _once_round(s, "relic_grapnel_%d" % int(h.id)):
		Combat._gain_block(s, h, 4)
	if has(s, "rl_eel_spear") and not t.dead:
		Combat._add_status(s, h, t, "bleed", 1, false)

## The Pursuivant's bow went from slack to Spanned (or took one Span more). A bow brought to the fight Spanned does not count.
static func spanned(s: Dictionary, h: Dictionary) -> void:
	if h.get("key", "") != "pursuivant":
		return
	if has(s, "rl_windlass_crank") and _once_round(s, "relic_crank_%d" % int(h.id)):
		h.st.shot_dmg_fight += 3
	if has(s, "rl_splintered_pavise"):
		Combat._gain_block(s, h, 3)

# ------------------------------------------------------------------ deaths, Death's Door, healing
""")])
sub('scripts/run.gd',[
("		if C.gear[id].rarity == want:\n			cand.append(id)\n","		if C.gear[id].rarity == want and calling_known(C.gear[id].get(\"cls\")):\n			cand.append(id)\n"),
("## The deed that earns a calling ({} for the starting three).","""## False only for what is made for the Vessel before it has come to the gate: a thing found or sold must not name the secret
## (as the album keeps its leaves sewn shut). Read from meta, which a co-op guest has from the host: both draw alike.
static func calling_known(cls) -> bool:
	return String(cls if cls != null else "") != "vessel" or class_unlocked("vessel") or r.get("heroes", []).any(func(h): return h.key == "vessel")

## The deed that earns a calling ({} for the starting three)."""),
("		elif hw == \"\":\n			cand.append(id)","		elif hw == \"\" and calling_known(C.relics[id].get(\"cls\")):\n			cand.append(id)"),
("					if not meta.relics.has(id) and String(C.relics[id].get(\"hoard\", \"\")) == \"\":\n","					if not meta.relics.has(id) and String(C.relics[id].get(\"hoard\", \"\")) == \"\" and calling_known(C.relics[id].get(\"cls\")):\n"),
])
sub('scripts/abbey.gd',[("String(Run.C.relics[k].get(\"hoard\", \"\")) == \"\")\n	free.shuffle()","String(Run.C.relics[k].get(\"hoard\", \"\")) == \"\" and Run.calling_known(Run.C.relics[k].get(\"cls\")))\n	free.shuffle()")])
