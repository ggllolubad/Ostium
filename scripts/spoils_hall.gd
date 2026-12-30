class_name SpoilsHall
extends SpoilsView
## The end of a fight on the floor of its room, for the crypt and the Gauntlet: no purse, no loot, only one card for each hero's deck, one hero after another. The floor, its light, the way down
## and how cards lie are SpoilsView's; what is chosen goes to main.gd as before (main.spoils). main.gd's old sheets stay for a room without a floor and with the setting "spoils_floor" off.

var main: Node
var title := ""
var picks: Callable             # hero's place in the company -> three card ids
var done: Callable
var page: Control
var turn := -1

## `m`: main.gd, the fight won and still standing. Takes main's overlay for itself, so whatever clears that clears this.
static func open_hall(m: Node, r: String, t: String, of: Callable, after: Callable) -> SpoilsHall:
	var v := SpoilsHall.new()
	v.main = m
	v.ui = m.run_ui
	v.title = t
	v.picks = of
	v.done = after
	v._ground(r)
	v.z_index = 40               # above the fight's HP plates
	v.mouse_filter = Control.MOUSE_FILTER_STOP
	m._clear_overlay()
	m.overlay = v
	m.add_child(v)
	v._fall_in()
	return v

func _main() -> Node:
	return main

func _page() -> Control:
	return page

func _people() -> Array:
	return main.s.heroes.map(func(h): return {"key": h.key, "name": String(h.name), "hp": maxi(0, int(h.hp)), "max": int(h.max_hp), "stress": int(h.stress), "dead": false, "level": 1})

func _begin() -> void:
	main.board.visible = true        # it lies under this floor, ready for the next fight
	_take("")

func _furnish() -> void:
	_gloom(Vector2(230, 42), Vector2(900, 190), 0.88, true)
	_say(title, Vector2(24, 14), 24, UiStyle.font_sc, CREAM, HORIZONTAL_ALIGNMENT_LEFT, null, 900.0)
	var line := "The room is won."
	if main.crypt and int(main.crypt_pos) < Data.CRYPT.fights.size() - 1:
		line += "   Next: %s" % String(Data.CRYPT.fights[int(main.crypt_pos) + 1].name)
	_say(line, Vector2(24, 46), 20, UiStyle.font_it, SOFT, HORIZONTAL_ALIGNMENT_LEFT, null, 900.0)
	_company()
	for i in main.s.heroes.size():
		_pack(i, i)

## The hero whose turn it was takes `cid` ("" for nothing), and the next one's cards are turned over.
func _take(cid: String) -> void:
	var hs: Array = main.s.heroes
	if turn >= 0 and cid != "":
		main.spoils[hs[turn].key] = cid
		UiFeel.taken({"card": cid}, busts.get(turn, Vector2(70, 930)))
	turn += 1
	_clear_cards()
	if page != null:
		page.queue_free()
	if turn >= hs.size():
		page = null
		done.call()
		return
	page = Control.new()
	page.size = size
	page.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(page)
	_turn_of(turn)
	var h: Dictionary = hs[turn]
	var from: Vector2 = cam.see(packs[turn][0]._p.at) if packs.has(turn) else Vector2(1426, 296)
	for c in packs.get(turn, []):
		c.queue_free()
	packs.erase(turn)
	for i in range(turn + 1, hs.size()):
		var at: Array = _pack_at(i - turn - 1)
		for k in packs[i].size():
			packs[i][k].go(_spot(at[0] + Vector2(k * 1.5, 0)) + Vector3(0, k * 0.0055, 0), at[1] + [-0.05, 0.06, 0.0][k], PACK_W, 0.3)
		_gloom(at[0] + Vector2(0, 102), Vector2(260, 84))
		_say(("%s is next" if i == turn + 1 else "then %s") % String(hs[i].name).get_slice(" ", 0), at[0] + Vector2(0, 90), 18, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, page)
	var ids: Array = picks.call(turn)
	var n := ids.size()
	var still := TableView.still_eye()
	for i in n:
		var id: String = ids[i]
		var at := Vector2(_x(i, n), CARD_Y + [2.0, 12.0, -2.0, 8.0][i % 4])
		var yaw: float = [0.045, -0.02, -0.05, 0.03][i % 4]
		var c := CardLie.new()
		lying.add_child(c)
		c.lay(main, id, {"cam": cam, "at": _spot(at if still else from) + Vector3(0, 0.002, 0), "yaw": yaw, "w": CARD_W if still else PACK_W, "light": light, "seed": hash(id) + i, "late": 0 if still else 2 + i * 2})
		if not still:
			c.go(_spot(at) + Vector3(0, 0.002, 0), yaw, CARD_W, 0.42, true, 0.07 * i)
		cards.append(c)
		var rar := String(Data.CARDS[id].get("rarity", "C"))
		_gloom(at + Vector2(0, -212), Vector2(300, 96))
		_say({"C": "common", "U": "uncommon", "R": "rare", "L": "legendary"}.get(rar, ""), at + Vector2(0, -226), 20, UiStyle.font_sc, GILT if rar in ["R", "L"] else CREAM, HORIZONTAL_ALIGNMENT_CENTER, page)
		var r := Rect2(at + Vector2(-UiCard.W * 0.875, -UiCard.H * 0.875 - 4), Vector2(UiCard.W, UiCard.H) * 1.75)
		r.position.y = minf(r.position.y, 698.0 - r.size.y)
		var cv := UiCard.new()
		cv.setup(main, h.id, -1, id)
		cv.scale = Vector2(1.75, 1.75)
		cv.position = r.position + Vector2(0, 18)
		cv.base_y = cv.position.y
		cv.reward_cb = _take.bind(id)
		page.add_child(cv)
		_ready_card(cv, c, r)
	_gloom(Vector2(806, 751), Vector2(760, 110))
	_say("One card for %s's deck, or none" % h.name, Vector2(806, 736), 22, UiStyle.font_it, CREAM, HORIZONTAL_ALIGNMENT_CENTER, page, 760.0)
	_gloom(Vector2(1405, 940), Vector2(360, 110))
	var nb: Button = main._button("Take nothing", Vector2(1305, 918), Vector2(200, 42), page)
	_word_button(nb, 26, true)
	nb.pressed.connect(_take.bind(""))
