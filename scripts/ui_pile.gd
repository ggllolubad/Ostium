class_name UiPile
extends Control
## One of a hero's piles of cards, drawn as a stack of card backs with its count written in the ring on the top card,
## where a card's back has the door and keyhole (Cole, 2026-12-11: the draw deck and the exhausted cards stand beside
## the order summary, so a glance tells how many cards are left before the deck comes round again and how many are
## out of the fight).
##
## "draw": face-down cards squared up, the deck the hero draws from.
## "exhaust": cards out of the fight, thrown askew, gone cold and grey, an ink blot on the corner.
## An empty pile is the inked outline of where its cards would lie.

const BACK := preload("res://assets/art/ui/card/back.png")
const BACK_COUNT := preload("res://assets/art/ui/card/back_count.png")   # the same back with the ring left empty
const W := 62.0
const H := 84.0
const RING_Y := 250.0 / 504.0   # the ring's centre down the card (tools/art/card_fx.py)
## the six courses round the ring, in the card back's own colours and order
const COURSES := [Color8(196, 87, 63), Color8(90, 120, 166), Color8(169, 130, 47), Color8(63, 111, 160), Color8(98, 128, 79), Color8(109, 90, 138)]

var kind := "draw"
var count := -1
var _blot: Texture2D = null
var _tw: Tween = null

func _init(k := "draw") -> void:
	kind = k
	custom_minimum_size = Vector2(W + 10.0, H + 12.0)
	size = custom_minimum_size
	pivot_offset = Vector2(W / 2.0 + 4.0, H + 4.0)
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_default_cursor_shape = Control.CURSOR_HELP

func _ready() -> void:
	_blot = load("res://assets/art/ui/card/blot_%d.png" % (2 if kind == "exhaust" else 0))

## Sets the count; a change gives the pile a small bump so the eye catches a card arriving or leaving.
func set_count(n: int, bump := true) -> void:
	if n == count:
		return
	var first := count < 0
	count = n
	queue_redraw()
	if first or not bump or not is_inside_tree():
		return
	if _tw != null and _tw.is_valid():
		_tw.kill()
	scale = Vector2(1.12, 1.12)
	_tw = create_tween()
	_tw.tween_property(self, "scale", Vector2.ONE, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

## How many card backs the stack shows for a count: enough to read "a few" from "many" without counting them.
static func layers(n: int) -> int:
	if n <= 0:
		return 0
	if n <= 2:
		return 1
	if n <= 5:
		return 2
	if n <= 9:
		return 3
	return 4

func _draw() -> void:
	var n: int = max(0, count)
	var base := Vector2(5.0, 9.0)
	var k := layers(n)
	var txt := str(n)
	var fs := 25 if n < 10 else 21
	var ink := UiStyle.CREAM
	if k == 0:
		# nothing here: the place is marked in ink, dashed, like a space left on the page
		var r := Rect2(base, Vector2(W, H))
		var col := Color(UiStyle.CREAM.r, UiStyle.CREAM.g, UiStyle.CREAM.b, 0.34)
		for seg in [[r.position, Vector2(r.end.x, r.position.y)], [Vector2(r.end.x, r.position.y), r.end],
				[r.end, Vector2(r.position.x, r.end.y)], [Vector2(r.position.x, r.end.y), r.position]]:
			draw_dashed_line(seg[0], seg[1], col, 1.5, 5.0, true)
		return   # no number: the font's old-style nought reads as a letter o, and the empty outline says it already
	for i in k:
		var top := i == k - 1
		var up := float(k - 1 - i)   # the top card is drawn last; the ones under it peek out above-left
		var at := base + Vector2(-1.6 * up, -2.2 * up)
		var rot := 0.0
		var tint := Color.WHITE
		if kind == "exhaust":
			# thrown down, not squared: each card a little off the last, and greyed like paper gone cold
			rot = -0.055 if top else [0.09, -0.13, 0.05][i % 3]
			tint = Color(0.78, 0.78, 0.80)
		draw_set_transform(at + Vector2(W, H) / 2.0, rot, Vector2.ONE)
		var rr := Rect2(-Vector2(W, H) / 2.0, Vector2(W, H))
		draw_rect(Rect2(rr.position + Vector2(2.0, 3.0), rr.size), Color(0, 0, 0, 0.45))   # contact shadow
		draw_texture_rect(BACK_COUNT if top else BACK, rr, false, tint)
		if kind == "exhaust":
			draw_rect(rr, Color(0.62, 0.61, 0.60, 0.30))   # an ash wash: the colour has gone out of it
		# a worn edge catches the light, so the card stands off the dark of the hand row
		draw_rect(rr, UiStyle.INK, false, 2.0)
		draw_rect(rr.grow(-1.5), Color(UiStyle.CREAM.r, UiStyle.CREAM.g, UiStyle.CREAM.b, 0.30 if kind == "draw" else 0.20), false, 1.0)
		if top:
			# the ring and its six courses again in ink that stays sharp at this size (the texture's are a hair wide)
			var rc := Vector2(0.0, H * (RING_Y - 0.5))
			var rad := W * 112.0 / 372.0
			var dim := 1.0 if kind == "draw" else 0.62
			draw_arc(rc, rad, 0.0, TAU, 40, Color(UiStyle.CREAM.r, UiStyle.CREAM.g, UiStyle.CREAM.b, 0.9 * dim), 1.4, true)
			for j in 6:
				var ang := -PI / 2.0 + float(j) * PI / 3.0
				var dp := rc + Vector2(cos(ang), sin(ang)) * rad
				draw_circle(dp, 2.6, UiStyle.INK)
				var cc: Color = COURSES[j] if kind == "draw" else Color(0.55, 0.54, 0.53)
				draw_circle(dp, 1.9, cc)
			if kind == "exhaust" and _blot != null:
				# ink spilt over the corner: these are struck out for this fight
				draw_texture_rect(_blot, Rect2(Vector2(W * 0.04, H * 0.12), Vector2(W * 0.58, W * 0.58)), false, Color(UiStyle.INK.r, UiStyle.INK.g, UiStyle.INK.b, 0.95))
				ink = Color(0.80, 0.78, 0.74)
			_number(Vector2(0.0, H * (RING_Y - 0.5)), txt, fs, ink)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

## The count, centred on a point: the cards' own small capitals, with an ink edge so it holds on any tint.
func _number(c: Vector2, txt: String, fs: int, col: Color) -> void:
	var f: Font = UiStyle.font_sc
	var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var at := c + Vector2(-w / 2.0, (f.get_ascent(fs) - f.get_descent(fs)) / 2.0 - 1.0)
	draw_string_outline(f, at, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 4, Color(UiStyle.INK.r, UiStyle.INK.g, UiStyle.INK.b, col.a))
	draw_string(f, at, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

## The names in a pile for its tooltip, each once with its count ("Mace Blow x2"), in A to Z order: the order of the
## draw deck is not shown.
static func names(ids: Array) -> String:
	var seen := {}
	for id in ids:
		var c: Dictionary = Data.CARDS.get(String(id), {})
		var nm := String(c.get("name", String(id)))
		seen[nm] = int(seen.get(nm, 0)) + 1
	var keys := seen.keys()
	keys.sort()
	var out := []
	for nm in keys:
		out.append(nm if int(seen[nm]) == 1 else "%s x%d" % [nm, int(seen[nm])])
	return ", ".join(out)

## Rounds of drawing the deck still holds: 6 cards at 4 a round is 2 (the second draw empties it and shuffles the
## discards back in to finish).
static func rounds_left(cards: int, per_round: int) -> int:
	if cards <= 0 or per_round <= 0:
		return 0
	return int(ceil(float(cards) / float(per_round)))
