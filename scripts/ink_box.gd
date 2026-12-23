class_name InkBox
extends StyleBox
## The interface's paper, cloth, iron and slate at their own scale (2026-12-23). Every panel and button used to be one
## small picture stretched to its size: streaked paper, broken outlines, soft at 4K. Here a panel is a seamless leaf with
## corners and torn edges laid over it (tools/art/ui/boxes.py), and a button is a piece of a long strip with its two ends
## laid over it (tools/art/ui/strips.py). Pictures are drawn at D px per stage px.
##   InkBox.make("paper")  paper (sheet or slip by its size), sheet, slip, slip_hover, slip_down, slip_off, slip_sel, field: any size
##   InkBox.strip("plate") scroll_s, banner, plate, tag, slate, and each with _hover, _down, _off: buttons
## InkFace (scripts/ink_face.gd) dresses a Button in a strip or a slip and passes softly from one state to the next.

const D := 2.5
const G := 8.0      # stage px round a sheet in its picture: shadow and ragged edge
const F := 14.0     # stage px over which a strip's ends fade out over its body
## corner, edge length, the leaf inside, its tint, how far the leaf stops short of the edge
const BOXES := {
	"sheet": [36.0, 240.0, "leaf", Color(1, 1, 1), 7.0],
	"slip": [14.0, 160.0, "leaf_s", Color(1, 1, 1), 4.0],
	"slip_hover": [14.0, 160.0, "leaf_s", Color(1.042, 1.031, 0.984), 4.0],
	"slip_down": [14.0, 160.0, "leaf_s", Color(0.869, 0.83, 0.729), 4.0],
	"slip_off": [14.0, 160.0, "leaf_s", Color(0.877, 0.883, 0.891), 4.0],
	"slip_sel": [14.0, 160.0, "leaf_s", Color(1.021, 1.004, 0.958), 4.0],
	"field": [14.0, 160.0, "leaf_s", Color(0.894, 0.861, 0.781), 4.0],
}
const LEAF := {"leaf": 512.0, "leaf_s": 256.0}
## folder, left end, body, right end, picture height, top of the face, height of the face, the smallest and largest scale
const STRIPS := {
	"scroll_s": ["ink/", 34.0, 330.0, 34.0, 54.0, 8.0, 30.0, 0.62, 1.15],
	"banner": ["ink/", 34.0, 330.0, 34.0, 60.0, 8.0, 33.0, 0.62, 1.35],
	"plate": ["shop/", 22.0, 330.0, 22.0, 58.0, 5.0, 46.0, 0.5, 1.2],
	"tag": ["shop/", 40.0, 320.0, 16.0, 54.0, 6.0, 40.0, 0.6, 1.2],
	"tongue": ["ink/", 30.0, 190.0, 40.0, 68.0, 4.0, 56.0, 0.6, 1.2],
	"tongue_on": ["ink/", 30.0, 190.0, 40.0, 68.0, 4.0, 56.0, 0.6, 1.2],
	"wash": ["ink/", 30.0, 330.0, 30.0, 44.0, 4.0, 36.0, 0.6, 1.4],
	"wash_on": ["ink/", 30.0, 330.0, 30.0, 44.0, 4.0, 36.0, 0.6, 1.4],
	"groove": ["mark/", 9.0, 330.0, 9.0, 16.0, 3.0, 10.0, 0.6, 1.2],
	"groove_fill": ["mark/", 9.0, 330.0, 9.0, 16.0, 3.0, 10.0, 0.6, 1.2],
	"slate": ["shop/", 16.0, 300.0, 16.0, 58.0, 5.0, 46.0, 0.5, 1.2],
}
const DIR := "res://assets/art/ui/"

var kind := "sheet"
var tex: Texture2D
var leaf: Texture2D
var is_strip := false
var auto_size := false  # "paper": a torn sheet when it is large, a cut slip when it is small
var piece := 0.0        # which part of a strip's body this button is cut from, 0..1
var tint := Color.WHITE

static var _tex := {}
static func _load(p: String) -> Texture2D:
	if not _tex.has(p):
		_tex[p] = load(DIR + p + ".png") if ResourceLoader.exists(DIR + p + ".png") else null   # a state with nothing to show
	return _tex[p]

static func make(k: String, pad := Vector2(12, 6)) -> InkBox:
	var b := InkBox.new()
	b.auto_size = k == "paper"
	if k != "paper":
		b._use(k)
	b._pad(pad.x, pad.x, pad.y, pad.y)
	return b

func _use(k: String) -> void:
	kind = k
	tex = _load("box/" + k)
	leaf = _load("box/" + String(BOXES[k][2]))

static func strip(k: String, state := "") -> InkBox:
	var b := InkBox.new()
	b.kind = k
	b.is_strip = true
	b.tex = _load(String(STRIPS[k][0]) + k + state)
	b._pad(0, 0, 0, 0)
	return b

func _pad(l: float, r: float, t: float, b: float) -> void:
	content_margin_left = l
	content_margin_right = r
	content_margin_top = t
	content_margin_bottom = b

func _get_draw_rect(rect: Rect2) -> Rect2:
	return rect.grow(12.0)

func _draw(ci: RID, rect: Rect2) -> void:
	paint(ci, rect, Color.WHITE)

func paint(ci: RID, rect: Rect2, mod: Color) -> void:
	if auto_size:
		_use("sheet" if rect.size.y >= 150.0 and rect.size.x >= 230.0 else "slip")
	if tex == null or rect.size.x < 2.0 or rect.size.y < 2.0:
		return
	if is_strip:
		_paint_strip(ci, rect, mod * tint)
	else:
		_paint_box(ci, rect, mod * tint)

func _put(ci: RID, r: Rect2, src: Rect2, mod: Color, t: Texture2D) -> void:
	RenderingServer.canvas_item_add_texture_rect_region(ci, r, t.get_rid(), Rect2(src.position * D, src.size * D), mod, false, false)

# ------------------------------------------------------------------ a sheet
func _paint_box(ci: RID, rect: Rect2, mod: Color) -> void:
	var b: Array = BOXES[kind]
	var C: float = b[0]
	var L: float = b[1]
	# a chip too small for two corners has them drawn smaller
	var k: float = minf(1.0, minf(rect.size.x, rect.size.y) / (2.0 * C))
	var P: float = LEAF[b[2]]
	var inn := rect.grow(-float(b[4]) * k)
	var lt: Color = mod * (b[3] as Color)
	lt.a = mod.a
	# which part of the leaf: another for each size of panel, so two neighbours are not the same piece of paper
	var oy: float = fposmod(rect.size.x * 0.37 + rect.size.y * 0.61, P * 0.5)
	var y := 0.0
	while y < inn.size.y - 0.01:
		var sy: float = fposmod(oy + y, P)
		var h: float = minf(P - sy, inn.size.y - y)
		var x := 0.0
		while x < inn.size.x - 0.01:
			var sx: float = fposmod(oy * 0.7 + x, P)
			var w: float = minf(P - sx, inn.size.x - x)
			_put(ci, Rect2(inn.position + Vector2(x, y), Vector2(w, h)), Rect2(sx, sy, w, h), lt, leaf)
			x += maxf(w, 0.02)
		y += maxf(h, 0.02)
	var c := C + G
	var S := 2.0 * c + L
	var o := rect.grow(G * k)
	var ck := c * k
	var p1 := o.end - Vector2(ck, ck)
	_put(ci, Rect2(o.position, Vector2(ck, ck)), Rect2(0, 0, c, c), mod, tex)
	_put(ci, Rect2(Vector2(p1.x, o.position.y), Vector2(ck, ck)), Rect2(S - c, 0, c, c), mod, tex)
	_put(ci, Rect2(Vector2(o.position.x, p1.y), Vector2(ck, ck)), Rect2(0, S - c, c, c), mod, tex)
	_put(ci, Rect2(p1, Vector2(ck, ck)), Rect2(S - c, S - c, c, c), mod, tex)
	for side in 2:
		var ln: float = (o.size.x if side == 0 else o.size.y) - 2.0 * ck
		if ln < 0.5:
			continue
		# the edge is made of quarters of L, each beginning and ending on the straight; a run of up to four is one piece
		var q := L / 4.0
		var n := maxi(1, roundi(ln / (q * k)))
		var u := ln / n
		if ln < q * k * 0.7:   # shorter than a quarter: a slice from round a place where the edge is straight
			var l := ln / k
			var at := c + q - l / 2.0
			if side == 0:
				_put(ci, Rect2(o.position + Vector2(ck, 0), Vector2(ln, ck)), Rect2(at, 0, l, c), mod, tex)
				_put(ci, Rect2(Vector2(o.position.x + ck, p1.y), Vector2(ln, ck)), Rect2(at, S - c, l, c), mod, tex)
			else:
				_put(ci, Rect2(o.position + Vector2(0, ck), Vector2(ck, ln)), Rect2(0, at, c, l), mod, tex)
				_put(ci, Rect2(Vector2(p1.x, o.position.y + ck), Vector2(ck, ln)), Rect2(S - c, at, c, l), mod, tex)
			continue
		var i := 0
		var from := int(ln) % 3
		while i < n:
			var m := mini(4 - from, n - i)
			var a := ck + i * u
			var s0 := c + from * q
			if side == 0:
				_put(ci, Rect2(o.position + Vector2(a, 0), Vector2(m * u, ck)), Rect2(s0, 0, m * q, c), mod, tex)
				_put(ci, Rect2(Vector2(o.position.x + a, p1.y), Vector2(m * u, ck)), Rect2(s0, S - c, m * q, c), mod, tex)
			else:
				_put(ci, Rect2(o.position + Vector2(0, a), Vector2(ck, m * u)), Rect2(0, s0, c, m * q), mod, tex)
				_put(ci, Rect2(Vector2(p1.x, o.position.y + a), Vector2(ck, m * u)), Rect2(S - c, s0, c, m * q), mod, tex)
			i += m
			from = 0

# ------------------------------------------------------------------ a strip
## The scale a strip is drawn at on a button this tall.
static func strip_scale(k: String, h: float) -> float:
	var g: Array = STRIPS[k]
	return clampf(h / float(g[6]), float(g[7]), float(g[8]))

func _paint_strip(ci: RID, rect: Rect2, mod: Color) -> void:
	var g: Array = STRIPS[kind]
	var A: float = g[1]
	var M: float = g[2]
	var B: float = g[3]
	var H: float = g[4]
	var T: float = g[5]
	var FH: float = g[6]
	var k := strip_scale(kind, rect.size.y)
	var w := rect.size.x
	if w < (A + B) * k:   # a very short button: smaller ends
		k = maxf(0.3, w / (A + B))
	var fh := rect.size.y / k      # the face's height in the picture's own px; the middle of it stretches to it
	# rows: above and round the top edge, the middle, the bottom edge and what hangs below
	var cut := FH * 0.3
	var rows := [[0.0, T + cut, -T * k, (T + cut) * k], [T + cut, FH - 2.0 * cut, cut * k, (fh - 2.0 * cut) * k],
		[T + FH - cut, H - T - FH + cut, (fh - cut) * k, (H - T - FH + cut) * k]]
	var body := w - (A + B) * k
	var need := body / k
	var bx := A + F + 2.0
	if need > M:
		need = M
	else:
		bx += (M - need) * piece
	for r in rows:
		var y: float = rect.position.y + r[2]
		if body > 0.5:
			_put(ci, Rect2(rect.position.x + A * k, y, body, r[3]), Rect2(bx, r[0], need, r[1]), mod, tex)
		var f := clampf(need, 0.0, F)
		_put(ci, Rect2(rect.position.x, y, (A + f) * k, r[3]), Rect2(0, r[0], A + f, r[1]), mod, tex)
		_put(ci, Rect2(rect.end.x - (B + f) * k, y, (B + f) * k, r[3]), Rect2(A + F + M + 4.0 + F - f, r[0], B + f, r[1]), mod, tex)
