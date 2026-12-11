class_name UiPile
extends Control
## One of a hero's piles of cards, drawn as a stack of the game's own card backs with its count written in the door,
## where a card's back has the keyhole (Cole, 2026-12-11: the draw deck and the exhausted cards stand in the fight
## screen's bottom-right corner, so a glance tells how many cards are left before the deck comes round again and how
## many are out of the fight).
##
## The pile is as thick as its count: every card under the top one shows its edge, up to EDGES_MAX, so seven cards
## look like seven and one looks like one. The bottom card stays put and the top card rises as the pile grows.
##
## "draw": face-down cards squared up, their paper edges showing down the side.
## "belt": the company's flasks, squared up like the draw deck, on their own green back with a flask in the ring.
## "exhaust": cards out of the fight, charred the way an exhausted card burns when it is played (card_fx.gdshader),
##            edges eaten away, lying askew on one another.
## An empty pile is the inked outline of where its cards would lie.

const BACK := preload("res://assets/art/ui/card/pile_back.png")             # the card back, keyhole left out
const CHARRED := preload("res://assets/art/ui/card/pile_back_charred.png")  # the same, burnt (tools/art/card_fx.py)
const BELT := preload("res://assets/art/ui/card/pile_back_belt.png")        # the flasks' back: green, a flask in the ring
const BULB_Y := 278.0 / 504.0   # the middle of the flask's bulb, down the belt card
const W0 := 70.0
const H0 := 95.0
const DOOR_Y := 263.0 / 504.0   # the middle of the door's opening, down the card
const EDGES_MAX := 10           # card edges drawn; a thicker pile than this looks the same and the number says the rest
const STEP := Vector2(0.9, 1.35)   # how far each card under the top one shows, right and down
const PAPER_EDGE := Color(0.66, 0.60, 0.47)

## this pile's card size: W0 x H0 times the scale it was made with
var W := W0
var H := H0
var k_size := 1.0
var kind := "draw"
var count := -1
var _tw: Tween = null

func _init(k := "draw", scale_by := 1.0) -> void:
	kind = k
	k_size = scale_by
	W = W0 * scale_by
	H = H0 * scale_by
	custom_minimum_size = Vector2(W + 12.0, H + 12.0) + STEP * float(EDGES_MAX - 1)
	size = custom_minimum_size
	pivot_offset = Vector2(size.x / 2.0, size.y - 4.0)
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_default_cursor_shape = Control.CURSOR_HELP

## Where the bottom card lies in this control (the top card rises from it as the pile grows).
func card_rect() -> Rect2:
	return Rect2(Vector2(6.0, 6.0) + STEP * float(EDGES_MAX - 1), Vector2(W, H))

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
	scale = Vector2(1.1, 1.1)
	_tw = create_tween()
	_tw.tween_property(self, "scale", Vector2.ONE, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

## How many cards' edges the pile shows for a count: one each, up to EDGES_MAX.
static func layers(n: int) -> int:
	return clampi(n, 0, EDGES_MAX)

func _draw() -> void:
	var n: int = max(0, count)
	var r0 := card_rect()
	var k := layers(n)
	if k == 0:
		# nothing here: the place is marked in ink, dashed, like a space left on the page
		var col := Color(UiStyle.CREAM.r, UiStyle.CREAM.g, UiStyle.CREAM.b, 0.34)
		for seg in [[r0.position, Vector2(r0.end.x, r0.position.y)], [Vector2(r0.end.x, r0.position.y), r0.end],
				[r0.end, Vector2(r0.position.x, r0.end.y)], [Vector2(r0.position.x, r0.end.y), r0.position]]:
			draw_dashed_line(seg[0], seg[1], col, 1.5, 5.0, true)
		return
	var half := Vector2(W, H) / 2.0
	var rr := Rect2(-half, Vector2(W, H))
	draw_set_transform(r0.get_center(), 0.0, Vector2.ONE)
	draw_rect(Rect2(rr.position + Vector2(3.0, 4.0), rr.size), Color(0, 0, 0, 0.5))   # the pile's shadow on the table
	for i in k:
		var top := i == k - 1
		var at := r0.get_center() - STEP * float(i)   # card 0 lies on the table; each one above it sits up and left
		if kind == "exhaust":
			# burnt cards do not stack square: each lies a little off the last
			var rot: float = [-0.04, 0.05, -0.06, 0.03, 0.06, -0.02, 0.045, -0.05, 0.025, -0.035][i % 10]
			draw_set_transform(at, -0.02 if top else rot, Vector2.ONE)
			var shade := 1.0 if top else 0.55 + 0.04 * float(i % 4)
			draw_texture_rect(CHARRED, rr, false, Color(shade, shade, shade))
		else:
			draw_set_transform(at, 0.0, Vector2.ONE)
			if top:
				draw_texture_rect(BELT if kind == "belt" else BACK, rr, false)
				draw_rect(rr, UiStyle.INK, false, 2.0)
				# a worn edge catches the light, so the card stands off the dark of the hand row
				draw_rect(rr.grow(-1.5), Color(UiStyle.CREAM.r, UiStyle.CREAM.g, UiStyle.CREAM.b, 0.28), false, 1.0)
			else:
				# a card under the top one: all that shows is its paper edge, inked along its rim
				draw_rect(rr, PAPER_EDGE.darkened(0.18 if i % 2 == 0 else 0.0))
				draw_rect(rr, UiStyle.INK, false, 1.0)
		if top:
			var ink := Color(0.86, 0.80, 0.70) if kind == "exhaust" else UiStyle.CREAM
			_number(Vector2(0.0, H * ((BULB_Y if kind == "belt" else DOOR_Y) - 0.5)), str(n), int(round((21.0 if n < 10 else 15.0) * k_size)), ink)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

## The count, centred on a point: the cards' own small capitals, with an ink edge so it holds on any ground.
func _number(c: Vector2, txt: String, fs: int, col: Color) -> void:
	var f: Font = UiStyle.font_sc
	var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var at := c + Vector2(-w / 2.0, (f.get_ascent(fs) - f.get_descent(fs)) / 2.0 - 1.0)
	draw_string_outline(f, at, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 3, Color(UiStyle.INK.r, UiStyle.INK.g, UiStyle.INK.b, col.a))
	draw_string(f, at, txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

## Rounds of drawing the deck still holds: 6 cards at 4 a round is 2 (the second draw empties it and shuffles the
## discards back in to finish).
static func rounds_left(cards: int, per_round: int) -> int:
	if cards <= 0 or per_round <= 0:
		return 0
	return int(ceil(float(cards) / float(per_round)))
