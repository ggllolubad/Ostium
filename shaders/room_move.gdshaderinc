// Water that lies, runs and falls in the painted rooms (2026-12-31). NO DRAWING IS BENT (Cole, 2026-12-31): the painted picture, with what the painter mirrored in the water,
// stays exactly where it is. What moves over it is worked out: the skin of the water, each side of a ripple showing the sky or the deep, foam, rings, threads of falling water.
// What is water, and which way it runs, comes out of the room's own model (tools/art/room_move.py); scripts/room_alive.gd hands it over. Place: the painting's units
// (1480 x 624), and metres on its floor (the eye 1.2 m up, horizon at row 300, 652 units to a metre at one metre off).
uniform bool move_on = false;
uniform sampler2D move_map : filter_linear, repeat_disable;       // r lying water, g falling water, b light off the water on the walls, a open sea
uniform sampler2D flow_map : filter_linear, repeat_disable;       // rows 300..624: r along the stream, g across it (metres), b metres to the shore, a 1 it runs
uniform sampler2D ripples : filter_linear_mipmap, repeat_enable;
uniform vec2 rows = vec2(0.0, 480.0);                             // which rows of the painting this picture holds
uniform float now = 0.0;
uniform float run = 0.0;           // m/s
uniform float chop = 1.0;
uniform float glint = 0.8;
uniform float foam = 0.0;
uniform float shimmer = 0.0;
uniform vec3 pale = vec3(0.8);     // the palest of this water as painted
uniform vec3 lamp = vec3(0.0);     // the light of the lamps mirrored in it (black: none are; where they stand in it: map b)
uniform vec3 white = vec3(0.9);    // and of the falling water
uniform vec4 fall[4];              // left, right, top, foot of each fall
uniform vec4 fall_k[4];            // metres to a unit there, m/s, how white, -
uniform int falls = 0;
uniform float rain = 0.0;          // how thick rain falls into it
uniform vec4 rain_at = vec4(0.0);  // x, z, how far round it, what falls elsewhere (all 0: everywhere)
uniform vec2 still_from = vec2(0.0);   // (z) from here on it goes over into the open sea, whose own waves run on over it (room_sea.gdshader): its own ripples end before that, never at a line
uniform float gust = 0.0;          // wind in patches over still water
uniform float hot = 0.0;           // how strongly what glows here (its place in map g, where no water falls) burns up and dims: coals, molten rock, the throat of a vent
uniform vec2 hot_way = vec2(0.0, -6.0);    // which way the heat creeps, units a second
uniform float crust = 0.0;         // how much of the cone is cooled rock, between channels it runs down in (room for the eye in what is painted as one blaze)
uniform vec2 crust_at = vec2(0.0); // the mouth it comes out of (the painting's x, y)
uniform float hot_beat = 0.0;      // it swells and sinks as one, as a breath: seconds a breath
uniform vec4 ring[8];              // place on the floor (metres), seconds since it was struck, how hard

vec2 lean(vec2 p) { return (texture(ripples, p).rg - 0.5) * 2.0; }

float chance(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// rain: in every hand's breadth of water a drop now and then, each with its own small ring
vec2 rained(vec2 fl) {
	vec2 s = vec2(0.0);
	for (int l = 0; l < 2; l++) {
		vec2 g = fl / 0.34 + float(l) * 7.3, c = floor(g); float t = now * 1.15 + chance(c + 3.1) * 9.0, u = fract(t), k = floor(t);
		vec2 at = 0.3 + 0.4 * vec2(chance(c + k * 0.37), chance(c.yx + k * 0.73));
		vec2 d = (g - c - at) * 0.34; float r = length(d) + 1e-3, x = (r - 0.02 - 0.12 * u) / 0.016;
		s += d / r * cos(x * 2.4) * exp(-x * x) * (1.0 - u) * smoothstep(0.17, 0.12, r) * step(chance(c * 1.7 + k), rain);
	}
	return s;
}

uniform int posts = 0;             // posts that stand in still water: their painted mirror is taken out like the lamps' (room_move.py), and this one is broken by the ripples. It had sides as straight as a ruler
uniform vec4 post[16];             // where each stands (the painting's x), half as wide as, the row of its foot, the row its mirror ends
uniform vec3 post_c[16];

// The mirror of a post: slices that lie flat, each pushed to one side, a little under the foot and more the nearer they come to us; some are open water
vec3 mirrored(vec3 c, vec2 rp) {
	for (int i = 0; i < posts; i++) {
		vec4 p = post[i]; float t = rp.y - p.z; if (t < -2.0 || rp.y > p.w + 4.0 || abs(rp.x - p.x) > p.y * 2.0 + 14.0) { continue; }
		float near_ = clamp((rp.y - 300.0) / 200.0, 0.10, 1.6), loose = smoothstep(0.0, 26.0 * (0.4 + near_), t), y_ = rp.y / (4.4 * sqrt(near_)) + 0.7 * (texture(ripples, vec2(rp.x / (60.0 * near_) + now * 0.03, now * 0.05 + float(i) * 0.31)).b - 0.5) - now * 0.26, r_ = floor(y_), f_ = fract(y_);
		float a_ = chance(vec2(r_, 3.0 + float(i))), b_ = chance(vec2(r_, 7.0 + float(i))), a2 = chance(vec2(r_ + 1.0, 3.0 + float(i))), b2 = chance(vec2(r_ + 1.0, 7.0 + float(i))), k_ = smoothstep(0.80, 1.0, f_);
		float push = mix((a_ - 0.5) * 2.0 + 0.5 * sin(now * (0.8 + b_) + a_ * 40.0), (a2 - 0.5) * 2.0 + 0.5 * sin(now * (0.8 + b2) + a2 * 40.0), k_) * (0.30 + 1.25 * loose) * (1.8 + 0.66 * p.y);
		float wide = p.y * (1.0 - 0.30 * loose * mix(b_, b2, k_)), side = smoothstep(0.9, -0.9, abs(rp.x + push - p.x) - wide), open_ = smoothstep(0.30 * loose + 0.02, 0.30 * loose - 0.10, abs(f_ - 0.5) * 2.0 * (0.35 + 0.65 * b_)) * step(0.02, loose);
		float a = side * (1.0 - 0.85 * open_) * smoothstep(-1.0, 0.5, t) * smoothstep(p.w + 3.0, p.w - 0.25 * (p.w - p.z), rp.y) * mix(0.92, 0.62, loose);
		c = mix(c, post_c[i] * (0.86 + 0.28 * smoothstep(-1.0, 1.0, (rp.x + push - p.x) / p.y)), a);
	}
	return c;
}

vec3 footed(vec3 c, vec2 rp) {      // and where each goes in: a dark wet rim, and a broken line of light that rides up and down round it
	for (int i = 0; i < posts; i++) {
		vec4 p = post[i]; float u = (rp.x - p.x) / (p.y * 1.55); if (abs(u) > 1.0 || abs(rp.y - p.z) > 12.0) { continue; }
		float curve = p.z + 0.30 * p.y * sqrt(max(1.0 - u * u, 0.0)) - 0.06 * p.y + 0.5 * sin(now * 1.3 + float(i)), y = rp.y - curve, k = clamp(p.y / 9.0, 0.35, 1.0);
		c = mix(c, c * 0.45, 0.8 * smoothstep(2.6 * k, 0.0, abs(y + 1.2 * k)) * smoothstep(0.72, 0.60, abs(u)));
		c = mix(c, max(c, pale * 0.9), 0.75 * smoothstep(1.1 * k, 0.3 * k, abs(y - 0.9 * k)) * smoothstep(0.42, 0.60, texture(ripples, vec2(rp.x / 40.0 + now * 0.05, 0.37 * float(i) + now * 0.03)).b) * smoothstep(1.0, 0.7, abs(u)));
	}
	return c;
}

vec3 lying(vec3 c, vec3 calm, vec2 rp, float cov, float lit) {
	vec3 was = c; bool lamps = lamp.r > 0.0;
	if (lamps) { c = mix(c, calm * mix(0.98, 0.80, smoothstep(345.0, 430.0, rp.y)), smoothstep(0.12, 0.40, lit)); }      // the painter's still picture of the lamp is out of the water
	if (posts > 0) { c = mirrored(c, rp); }
	float z = 1.2 * 652.0 / max(rp.y - 300.0, 4.0);
	vec2 fl = vec2((rp.x - 740.0) * z / 652.0, z);
	vec4 f = textureLod(flow_map, vec2(rp.x / 1480.0, (rp.y - 300.0) / 324.0), 0.0);
	float go = smoothstep(0.4, 0.9, f.a), s = now * run;
	// along the stream (y) and across it (x). Two sheets of ripples: one carried by the water, one that runs slower over it, so their crossings come and go
	vec2 q = go > 0.5 ? vec2(f.g, f.r) : fl, a = go > 0.5 ? vec2(0.0, -s) : vec2(now * 0.07, now * 0.11), b = go > 0.5 ? vec2(0.03 * s, -s * 0.62) : vec2(now * -0.10, now * 0.06);
	vec2 n = lean((q + a) / 1.7) * 0.6 + lean((q.yx * vec2(1.0, -1.0) + b.yx * vec2(1.0, -1.0)) / 1.13 + 0.37).yx * vec2(-1.0, 1.0) * 0.45 + lean((q + a * 1.25) / 0.61 + 0.71) * 0.28;
	// wind over still water comes in patches, each a dark, ruffled field with a bright forward edge that goes across the pool; where it lies the water holds no picture
	vec2 wq = fl / vec2(9.0, 5.5) - vec2(now * 0.055, now * 0.021); float patch_ = smoothstep(0.48, 0.60, texture(ripples, wq).b * 0.72 + texture(ripples, wq * 2.3 + 0.4).b * 0.28);
	float blow = mix(1.0, 0.16 + 1.55 * patch_, gust * (1.0 - go));
	if (go < 0.5) {      // the long low waves such a wind leaves, seen as bands that come toward us
		n = n * 0.80 + lean((fl + vec2(now * 0.16, now * 0.34)) / vec2(5.2, 3.6)) * vec2(0.35, 0.75) * (0.55 + 0.45 * patch_ * gust);
	}
	n *= chop * mix(0.95 * blow, 1.0, go) * smoothstep(0.0, 0.10, f.b + 0.02);
	// where a drop or a foot has struck: rings that go out and die
	vec2 rg = vec2(0.0); float crest = 0.0;
	for (int i = 0; i < 8; i++) {
		if (ring[i].w <= 0.0) { continue; }
		vec2 d = fl - ring[i].xy; float r = length(d) + 1e-3, t = ring[i].z, front = 0.05 + 0.42 * t, x = (r - front) / (0.06 + 0.05 * t);
		float h = cos(x * 3.6) * exp(-x * x) * ring[i].w * exp(-t * 1.5) / (0.5 + 1.6 * r);
		rg += d / r * h; crest += max(h, 0.0) * smoothstep(0.0, 0.15, t);
	}
	if (rain > 0.0) { n += rained(fl) * 1.3 * (rain_at.z > 0.0 ? mix(rain_at.w, 1.0, smoothstep(rain_at.z, rain_at.z * 0.5, distance(fl, rain_at.xy))) : 1.0) * smoothstep(11.0, 5.0, z); }
	n += rg * 1.6;
	// Each side of a ripple shows something else: what leans away from us the pale sky, what leans toward us the dark under the water. Between them the painted mirror
	// stands still. Drawn like the rest of the room, in strokes with an edge, not as a gleam
	float up = n.y + n.x * 0.25, far = smoothstep(16.0, 5.0, z);
	if (go < 0.5) {      // farther off the ripples are finer than the picture and would show as glass: there the eye sees dashes, that open and close as two sets of them cross
		float v = log2(max(rp.y - 292.0, 2.0)) * 1.15, w_ = (rp.x - 740.0) / clamp((rp.y - 288.0) / 62.0, 0.30, 1.6), a1 = texture(ripples, vec2(w_ / 230.0 + now * 0.011, v - now * 0.050)).b, a2 = texture(ripples, vec2(w_ / 170.0 - now * 0.014, v * 1.31 + now * 0.043 + 0.37)).b;
		up += (a1 + a2 - 1.0) * mix(1.6, 2.1, gust) * chop * blow * smoothstep(4.5, 8.0, z) * smoothstep(0.0, 0.10, f.b + 0.02);
	}
	float own = still_from.y > 0.0 ? smoothstep(still_from.y, still_from.x, z) : 1.0; up *= own;
	float deep = smoothstep(0.16, 0.34, -up) * 0.55 + smoothstep(0.42, 0.62, -up) * 0.35;
	float sky = smoothstep(0.14, 0.32, up) * 0.34 + smoothstep(0.40, 0.58, up) * 0.40;
	// water that runs or is stirred holds no picture: the joints of the wall painted in it stood still under the ripples like brickwork. It keeps their light, not their lines
	c = mix(c, calm, own * max(mix(0.22, 0.92, go), (1.0 - go) * clamp(0.62 * patch_ * gust + 0.72 * smoothstep(0.08, 0.36, abs(up)), 0.0, 0.85)));
	if (go < 0.5) {      // a light mirrored in it is the first thing a ripple breaks: the drawing stays where it is, but the water shows it only between its dashes
		float over = smoothstep(0.10, 0.34, dot(c - calm, vec3(0.30, 0.55, 0.15)));
		c = mix(c, calm * 1.25, over * smoothstep(-0.10, 0.16, up * 0.6 + 3.2 * (texture(ripples, vec2(rp.x / 130.0 + now * 0.02, rp.y / 26.0 - now * 0.22)).b - 0.5)) * 0.94);
	}
	vec3 w = c * (1.0 + clamp(up, -0.4, 0.4) * 0.6);
	w = mix(w, c * 0.52, deep * mix(0.75, 1.0, far));
	w = mix(w, max(pale * 0.92, w), sky * glint);
	w = mix(w, max(pale * 1.08, w), smoothstep(0.10, 0.26, crest) * 0.8);
	// a lamp in stirred water is no picture of a lamp: it is a trail of broken pieces that lie flat, each pushed a little to one side, some long, some hardly there; they open, close and drift,
	// closest under the lamp and thinner toward us. Dimmer than the lamp itself
	if (lamps) {
		float near_ = clamp((rp.y - 300.0) / 200.0, 0.10, 1.6), y_ = (rp.y > 440.0 ? sqrt(rp.y - 300.0) * 4.6 : rp.y / (4.3 * sqrt(near_))) + 0.55 * smoothstep(1.1, 0.5, near_) * (textureLod(ripples, vec2(rp.x / (70.0 * near_) + now * 0.03, now * 0.05), 3.5).b - 0.5) - now * 0.22, rung = floor(y_), fr_ = fract(y_);
		float r1_ = chance(vec2(rung, 3.0)), r2_ = chance(vec2(rung, 7.0)), push = (2.2 + near_ * 7.0) * (1.4 * (r2_ - 0.5) + 0.6 * sin(now * (0.7 + r1_) + r2_ * 40.0)), here_ = 0.5 + 0.5 * sin(now * (0.9 + 1.2 * r1_) + r2_ * 40.0);
		// (close to us the first measure stood nearly still from row to row, and a dash grew as tall as a hand and slanted)
		float l_ = texture(move_map, (rp + vec2(push, 0.0)) / vec2(1480.0, 624.0)).b;
		if (l_ > 0.30) {
			float nr_ = clamp((rp.y - (fr_ - 0.5) * 4.3 * sqrt(near_) - 300.0) / 200.0, 0.10, 1.6);      // (one measure for the whole rung: taken anew for each row it drew the dashes out slantwise, like scratches)
			float long_ = mix(1.0, 3.2, smoothstep(0.55, 0.85, nr_));      // (close to us long strokes: cut as fine as far off they were a bar code)
			float side = texture(ripples, vec2(rp.x / (46.0 * nr_ * long_) + rung * 0.37 + now * 0.05, rung * 0.61)).b, thin_ = 0.20 + 0.26 * r1_;      // no two as thick, and each thins out to its ends
			float l_far = 0.0; for (int k_ = -3; k_ < 4; k_++) { l_far += texture(move_map, (rp + vec2(push + 3.6 * float(k_), 0.0)) / vec2(1480.0, 624.0)).b * (1.0 - 0.22 * abs(float(k_))) / 4.36; }      // (its own edge is a hard one: looked at a little blurred, so that the strokes run out)
			float a_ = smoothstep(0.44, 0.66, l_ * 0.80 + 0.06 - 0.30 * r1_ + 0.30 * (here_ - 0.5) + 0.62 * (side - 0.5) + 1.1 * (texture(ripples, vec2(rp.x / (17.0 * nr_ * long_) + rung * 0.73, rung * 0.29 + now * 0.07)).b - 0.5)); a_ = mix(a_, smoothstep(0.16 + 0.22 * r2_, 0.98, l_far * (0.72 + 0.50 * here_) + 0.45 * (side - 0.5)) * smoothstep(0.20, 0.45, here_), smoothstep(0.55, 0.85, nr_)); float body_ = smoothstep(thin_ + 0.16, thin_ - 0.06, abs(fr_ - 0.5) / max(a_, mix(0.25, 0.04, smoothstep(0.55, 0.85, nr_))));
			w += lamp * a_ * body_ * mix(1.0, 0.45 + 0.55 * here_, smoothstep(0.55, 0.85, nr_)) * (0.16 + 0.50 * l_ * l_) + lamp * 0.045 * smoothstep(0.34, 1.0, l_);
		}
	}
	// foam: long threads and flecks that go with the water, thickest under the fall, gathered along the shores
	if (foam > 0.0 && go > 0.1) {
		float th = texture(ripples, vec2(f.g / 2.6, (f.r - s) / 3.1)).a, fk = texture(ripples, (q + a) / 1.9 + 0.13).b;
		float near_fall = exp(-max(f.r, 0.0) / 1.6), edge = smoothstep(0.30, 0.04, f.b) * 0.10;
		float fo = smoothstep(0.66, 0.74, th * 0.42 + fk * 0.58 + edge + near_fall * 0.22);
		w = mix(w, pale * 1.04, fo * foam * go * 0.62 * smoothstep(0.0, 0.05, f.b));
	}
	// the water draws back from the mud and comes over it again: a wet dark line along the shore
	float lap = smoothstep(0.075 + 0.03 * sin(q.y * 2.3 + q.x * 3.0 + now * 1.4), 0.0, f.b);
	w *= 1.0 - 0.20 * lap;
	return posts > 0 ? footed(mix(was, w, smoothstep(0.15, 0.85, cov)), rp) : mix(was, w, smoothstep(0.15, 0.85, cov));
}

float is_fall(vec2 rp) { return texture(move_map, rp / vec2(1480.0, 624.0)).g; }
// Falling water. The painter drew it in torn pieces, one to a ledge; what falls here is one sheet: over the lip, down past the ledges and into the basin. How wide it is at each height
// comes from those pieces, closed up; it hangs before the stone, so the stone shows through where it is thin.
vec3 falling(vec3 c, vec3 calm, vec2 rp) {
	for (int i = 0; i < falls; i++) {
		vec4 b = fall[i];
		if (rp.x > b.x - 8.0 && rp.x < b.y + 8.0 && rp.y > b.z - 48.0 && rp.y < b.z + 3.0) {      // the channel it comes out of: a dark hole in the wall, and in its floor a skin of water that runs to the lip and catches the light
			float off = fall_k[i].x * 652.0, in_ = 0.0;
			for (int k = 0; k < 9; k++) { in_ += smoothstep(off + 1.0, off + 2.0, 2.0 * pow(2.0, texture(move_map, (rp + 0.9 * vec2(float(k % 3) - 1.0, float(k / 3) - 1.0)) / vec2(1480.0, 624.0)).a * 5.3)) / 9.0; }
			in_ = smoothstep(0.25, 0.75, in_);
			float dark = smoothstep(b.z - 40.0, b.z - 24.0, rp.y) * 0.35 + 0.45, flat_ = smoothstep(b.z - 11.0, b.z - 8.0, rp.y + 0.7 * sin(rp.x * 0.5 + now * 1.7));
			vec3 hole = c * mix(vec3(0.52, 0.58, 0.58), vec3(0.27, 0.33, 0.33), dark);
			float k_ = 6.0 / max(rp.y - (b.z - 14.0), 1.0), gl = texture(ripples, vec2((rp.x - 0.5 * (b.x + b.y)) * k_ / 46.0, k_ * 0.9 + now * 0.34)).b * 0.6 + texture(ripples, vec2(rp.x * k_ / 21.0 + 0.3, k_ * 1.7 + now * 0.52)).a * 0.4;
			hole = mix(hole, mix(calm * 0.34, white * 0.92, smoothstep(0.50, 0.66, gl)), flat_ * 0.9);
			c = mix(c, hole, in_);
		}
		if (rp.x < b.x - 8.0 || rp.x > b.y + 8.0 || rp.y < b.z - 6.0 || rp.y > b.w + 7.0) { continue; }
		float m = fall_k[i].x, v = fall_k[i].y; vec2 p = vec2(rp.x - b.x, rp.y - b.z) * m;      // metres from its top corner
		// how much of it is hereabouts: the pieces looked at from above and below at once
		float g = 0.0, wide = 0.0, torn_ = 15.0 * (texture(ripples, vec2(p.x / 1.3 + 0.2, 0.31 + now * 0.05)).b - 0.5) + 9.0 * (texture(ripples, vec2(p.x / 0.42, 0.77 - now * 0.09)).b - 0.5);      // where it comes off a ledge its edge is ragged
		for (int k = -4; k <= 4; k++) { float y = clamp(rp.y + torn_ + float(k) * 6.5, b.z + 1.0, b.w - 1.0), q = 1.0 - abs(float(k)) / 6.0; g += (is_fall(vec2(rp.x - 1.4, y)) + is_fall(vec2(rp.x + 1.4, y)) + 2.0 * is_fall(vec2(rp.x, y))) * 0.25 * q; wide += q; }
		g /= wide;
		float drop_ = max(p.y, 0.0), t = now * v;
		// threads: long, drawn out by the fall, faster the farther they have come; two sheets one behind the other
		float s_ = sqrt(drop_ + 0.10) * 1.9;
		float a = texture(ripples, vec2(p.x / 0.95, s_ * 0.55 - t * 0.42)).a, d = texture(ripples, vec2(p.x / 0.52 + 0.4, s_ * 0.80 - t * 0.55)).a, e = texture(ripples, vec2(p.x / 2.2 + 0.7, s_ * 0.30 - t * 0.22)).b;
		float th = smoothstep(0.36, 0.72, a * 0.50 + d * 0.32 + e * 0.18);
		float body = smoothstep(0.10, 0.42, g + 0.22 * (a - 0.5) + 0.12 * (e - 0.5));
		// over the lip: it comes out of the dark as a rounded edge, as thick as a hand, and is never level
		float lip = (b.z - rp.y) + 2.0 + 0.9 * sin(p.x * 3.1 + now * 1.9) + 0.6 * sin(p.x * 7.3 - now * 2.7), in_ = smoothstep(0.30, 0.65, is_fall(vec2(rp.x, b.z + 3.0)) * 0.5 + is_fall(vec2(rp.x - 3.0, b.z + 3.0)) * 0.25 + is_fall(vec2(rp.x + 3.0, b.z + 3.0)) * 0.25);
		if (rp.y < b.z + 1.0) { body = in_ * smoothstep(4.2, 2.2, lip); }
		if (body <= 0.01) { continue; }
		vec3 w = mix(c * 0.62 + calm * 0.16, white, th * 0.80);
		w = mix(calm * 0.50, w, smoothstep(-3.0, 9.0, rp.y - b.z));      // it comes out of the dark of the arch and only lightens as it falls
		// where it strikes the basin it breaks up in white, soft and never twice alike
		float foot = smoothstep(17.0, 1.0, b.w + 3.0 - rp.y - 11.0 * texture(ripples, vec2(p.x / 1.1 + now * 0.21, p.y / 0.9 - now * 0.6)).b);
		w = mix(w, white * 1.05, foot * 0.75);
		c = mix(c, w, body * (0.62 + 0.34 * th) * fall_k[i].z / 0.9);

	}
	for (int i = 0; i < falls; i++) {      // and all along its foot it goes up again: a low restless heap of white, never level, never gone
		vec4 b = fall[i]; float m = fall_k[i].x, x = (rp.x - 0.5 * (b.x + b.y)) / (0.5 * (b.y - b.x) + 9.0); if (abs(x) > 1.0 || rp.y < b.w - 30.0 || rp.y > b.w + 14.0) { continue; }
		vec2 p = vec2(rp.x - b.x, rp.y - b.z) * m; float t = now * fall_k[i].y, n1 = texture(ripples, vec2(p.x / 2.3, t * 0.16)).b, n2 = texture(ripples, vec2(p.x / 0.9 + 0.3, t * 0.34)).b, n3 = texture(ripples, vec2(p.x / 2.4, p.y / 2.0 + t * 0.20)).b * 0.7 + texture(ripples, vec2(p.x / 1.1 + 0.5, p.y / 0.9 + t * 0.34)).b * 0.3;
		float hi = (5.0 + 15.0 * n1 + 9.0 * (n2 - 0.5)) * sqrt(1.0 - x * x), lo = 7.0 + 5.0 * n2, y = b.w + 1.0 - rp.y;
		float h_ = smoothstep(hi, hi * 0.35, y + 7.0 * (n3 - 0.5)) * smoothstep(-lo * sqrt(1.0 - x * x), 4.0 - lo * sqrt(1.0 - x * x), y + 3.0 * (n1 - 0.5));
		c = mix(c, mix(calm * 0.8 + 0.1, white * 1.04, smoothstep(0.30, 0.66, n3 + 0.02 * y)), h_ * 0.82);
	}
	return c;
}

vec3 room_move(vec3 c, vec3 calm, vec2 rp) {
	vec4 m = texture(move_map, rp / vec2(1480.0, 624.0));
	if (m.r > 0.12) { c = lying(c, calm, rp, m.r, m.b); }
	if (falls > 0) { c = falling(c, calm, rp); }
	else if (hot > 0.0 && m.g > 0.02) {      // the glow goes over it in slow drifts, now here now there; where it is brightest it goes toward straw. The rock itself stands still
		vec2 w1 = normalize(hot_way + vec2(1e-3)), q = vec2(dot(rp, vec2(-w1.y, w1.x)), dot(rp, w1) - length(hot_way) * now);      // across the way it creeps, and along it: long veins, never blots
		float a = texture(ripples, q / vec2(95.0, 520.0)).b, b = texture(ripples, (q + vec2(40.0, 0.35 * length(hot_way) * now)) / vec2(36.0, 230.0)).b;
		float g = 0.5 + 0.26 * sin(now * 0.9 + rp.x * 0.011) + 1.3 * (a * 0.6 + b * 0.4 - 0.5); g = clamp(g, 0.0, 1.0);
		if (hot_beat > 0.0) { float u = fract(now / hot_beat); g = g * 0.55 + 0.45 * smoothstep(0.0, 0.38, u) * smoothstep(1.0, 0.45, u); }
		// the crust between stays as dark as it is painted: only what is painted glowing burns up and dims, the hottest most
		float heat = smoothstep(0.42, 0.88, c.r) * smoothstep(0.10, 0.45, c.r - c.b), lit = heat * m.g * hot;
		vec3 up = c * vec3(1.10, 1.16, 1.0) + vec3(0.16, 0.09, 0.01) * heat, down = c * vec3(0.84, 0.70, 0.62);
		c = mix(c, mix(down, up, g), lit);
		if (crust > 0.0) {      // what comes out of the throat runs down in a few narrow channels that fan out with the cone; between them the rock has cooled and stands still, black, lit only along the banks.
			// (Plates of crust were tried first: whatever their shape they read as an animal's coat)
			float dy = rp.y - crust_at.y, u = (rp.x - crust_at.x) / (15.0 + 0.70 * max(dy, 0.0)); u += 0.10 * (texture(ripples, vec2(u * 0.20, rp.y / 150.0)).b - 0.5);
			float bed = texture(ripples, vec2(u * 0.33 + 0.13, rp.y / 760.0)).b * 0.62 + texture(ripples, vec2(u * 0.81 + 0.40, rp.y / 330.0)).b * 0.38, rough = texture(ripples, rp / 46.0).b - 0.5, fine_ = texture(ripples, rp / vec2(19.0, 30.0)).b - 0.5;
			float level_ = 0.018 * sin(now * 0.7 + u * 5.0), bank = 0.515 - bed + 0.05 * rough + 0.03 * fine_ + level_;      // over 0: rock; under it: it runs
			float rock = smoothstep(-0.006, 0.014, bank) * crust * smoothstep(0.35, 0.75, m.g) * smoothstep(-2.0, 16.0, dy) * step(abs(u), 1.6);
			vec3 stone = vec3(0.17, 0.085, 0.055) * (0.80 + 1.5 * rough + 1.3 * fine_ + 0.35 * dot(c, vec3(0.33))) + vec3(0.62, 0.20, 0.03) * smoothstep(0.060, 0.0, bank) * (0.75 + 0.5 * g);
			float down_ = texture(ripples, vec2(u * 1.1 + 0.6, (rp.y - now * 13.0) / 95.0)).b * 0.6 + texture(ripples, vec2(u * 2.3, (rp.y - now * 21.0) / 48.0)).b * 0.4;      // hotter and cooler gouts that go down with it
			c = mix(mix(c, c * mix(vec3(0.80, 0.52, 0.36), vec3(1.18, 1.14, 1.05), smoothstep(0.40, 0.60, down_)), smoothstep(0.35, 0.75, m.g) * crust * step(abs(u), 1.6)), max(stone, vec3(0.0)), rock);
		}
	}
	if (shimmer > 0.0 && m.b > 0.02 && !(lamp.r > 0.0 && m.r > 0.12)) {      // the light the moving water throws up: a net of bright lines that opens and closes
		vec2 q = rp / vec2(150.0, 120.0);
		float a = texture(ripples, q + vec2(now * 0.021, now * 0.013)).b, b = texture(ripples, q * 0.83 + vec2(-now * 0.017, now * 0.019) + 0.4).b;
		float net = pow(clamp(1.0 - abs(a - b) * 7.0, 0.0, 1.0), 3.0);
		c += c * net * m.b * shimmer;
	}
	return c;
}
