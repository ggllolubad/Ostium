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
uniform vec3 white = vec3(0.9);    // and of the falling water
uniform vec4 fall[4];              // left, right, top, foot of each fall
uniform vec4 fall_k[4];            // metres to a unit there, m/s, how white, -
uniform int falls = 0;
uniform float rain = 0.0;          // how thick rain falls into it
uniform vec4 rain_at = vec4(0.0);  // x, z, how far round it, what falls elsewhere (all 0: everywhere)
uniform float gust = 0.0;          // wind in patches over still water
uniform float hot = 0.0;           // how strongly what glows here (its place in map g, where no water falls) burns up and dims: coals, molten rock, the throat of a vent
uniform vec2 hot_way = vec2(0.0, -6.0);    // which way the heat creeps, units a second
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

vec3 lying(vec3 c, vec3 calm, vec2 rp, float cov) {
	vec3 was = c;
	float z = 1.2 * 652.0 / max(rp.y - 300.0, 4.0);
	vec2 fl = vec2((rp.x - 740.0) * z / 652.0, z);
	vec4 f = textureLod(flow_map, vec2(rp.x / 1480.0, (rp.y - 300.0) / 324.0), 0.0);
	float go = smoothstep(0.4, 0.9, f.a), s = now * run;
	// along the stream (y) and across it (x). Two sheets of ripples: one carried by the water, one that runs slower over it, so their crossings come and go
	vec2 q = go > 0.5 ? vec2(f.g, f.r) : fl, a = go > 0.5 ? vec2(0.0, -s) : vec2(now * 0.07, now * 0.11), b = go > 0.5 ? vec2(0.03 * s, -s * 0.62) : vec2(now * -0.10, now * 0.06);
	vec2 n = lean((q + a) / 1.7) * 0.6 + lean((q.yx * vec2(1.0, -1.0) + b.yx * vec2(1.0, -1.0)) / 1.13 + 0.37).yx * vec2(-1.0, 1.0) * 0.45 + lean((q + a * 1.25) / 0.61 + 0.71) * 0.28;
	// wind over still water comes in patches, each a dark, ruffled field with a bright forward edge that goes across the pool; where it lies the water holds no picture
	vec2 wq = fl / vec2(9.0, 5.5) - vec2(now * 0.055, now * 0.021); float patch_ = smoothstep(0.48, 0.60, texture(ripples, wq).b * 0.72 + texture(ripples, wq * 2.3 + 0.4).b * 0.28);
	float blow = mix(1.0, 0.55 + 1.25 * patch_, gust * (1.0 - go));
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
		float v = log2(max(rp.y - 292.0, 2.0)) * 1.15, a1 = texture(ripples, vec2(rp.x / 230.0 + now * 0.011, v - now * 0.050)).b, a2 = texture(ripples, vec2(rp.x / 170.0 - now * 0.014, v * 1.31 + now * 0.043 + 0.37)).b;
		up += (a1 + a2 - 1.0) * mix(1.6, 2.1, gust) * chop * blow * smoothstep(4.5, 8.0, z) * smoothstep(0.0, 0.10, f.b + 0.02);
	}
	float deep = smoothstep(0.16, 0.34, -up) * 0.55 + smoothstep(0.42, 0.62, -up) * 0.35;
	float sky = smoothstep(0.14, 0.32, up) * 0.34 + smoothstep(0.40, 0.58, up) * 0.40;
	// water that runs or is stirred holds no picture: the joints of the wall painted in it stood still under the ripples like brickwork. It keeps their light, not their lines
	c = mix(c, calm, max(mix(0.22, 0.92, go), (1.0 - go) * clamp(0.62 * patch_ * gust + 0.55 * smoothstep(0.10, 0.45, abs(up)), 0.0, 0.85)));
	vec3 w = c * (1.0 + clamp(up, -0.4, 0.4) * 0.6);
	w = mix(w, c * 0.52, deep * mix(0.75, 1.0, far));
	w = mix(w, max(pale * 0.92, w), sky * glint);
	w = mix(w, max(pale * 1.08, w), smoothstep(0.10, 0.26, crest) * 0.8);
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
	return mix(was, w, smoothstep(0.15, 0.85, cov));
}

vec3 falling(vec3 c, vec3 calm, vec2 rp) {
	for (int i = 0; i < falls; i++) {
		vec4 b = fall[i];
		if (rp.x < b.x - 4.0 || rp.x > b.y + 4.0 || rp.y < b.z - 6.0 || rp.y > b.w + 5.0) { continue; }
		float m = fall_k[i].x, v = fall_k[i].y; vec2 p = vec2(rp.x - b.x, rp.y - b.z) * m;
		float g = texture(move_map, rp / vec2(1480.0, 624.0)).g;
		if (g < 0.45 && (g < 0.02 || texture(move_map, (rp + vec2(0.0, 2.0)) / vec2(1480.0, 624.0)).g > 0.45)) {
			// over its lip: the water comes forward out of the dark and rounds over the edge; seen from here that is a narrow, uneven, shining band above it
			float hi_ = clamp(0.13 / m, 2.0, 5.0), below = texture(move_map, (rp + vec2(0.0, hi_)) / vec2(1480.0, 624.0)).g;
			if (below > 0.05 && rp.y < b.z + 40.0) {
				float rise = 0.0;
				for (int k = 1; k <= 5; k++) { float y = hi_ * float(k) / 5.0; if (texture(move_map, (rp + vec2(0.0, y)) / vec2(1480.0, 624.0)).g > 0.45) { rise = y; break; } }
				if (rise > 0.0) {
					float w_ = 1.5 * smoothstep(0.34, 0.66, texture(ripples, vec2(p.x / 2.6 + now * 0.03, now * 0.12)).b * 0.8 + texture(ripples, vec2(p.x / 0.8, now * 0.2 + 0.5)).b * 0.2) + 0.12, u = rise / hi_ / w_;
					float a_ = texture(ripples, vec2(p.x / 0.8, u * 0.12 - now * 0.35)).a;
					vec3 l = mix(white * 0.62, white * 1.05, smoothstep(0.40, 0.70, a_ + 0.18 * (1.0 - u)));
					c = mix(c, l, smoothstep(1.0, 0.55, u) * fall_k[i].z);
				}
			}
			continue;
		}
		// two sheets of it, one behind the other, torn into threads; faster the farther it has dropped
		float a = texture(ripples, vec2(p.x / 1.1, p.y / 2.6 - now * v / 2.6)).a, d = texture(ripples, vec2(p.x / 0.62 + 0.4, p.y / 1.7 - now * v * 0.8 / 1.7)).a;
		float th = smoothstep(0.40, 0.68, a * 0.6 + d * 0.4);
		vec3 w = mix(c * 0.80, max(white, c), th * fall_k[i].z);
		// it rounds over the edge now a little higher, now a little lower: no straight cut
		float over = 0.0; for (int k = 1; k <= 4; k++) { if (texture(move_map, (rp - vec2(0.0, 1.3 * float(k))) / vec2(1480.0, 624.0)).g < 0.3) { over = 1.0 - float(k - 1) / 4.0; break; } }
		if (over > 0.0) {
			float dip = smoothstep(0.62, 0.36, texture(ripples, vec2(p.x / 2.6 + now * 0.03, now * 0.12)).b * 0.8 + texture(ripples, vec2(p.x / 0.8, now * 0.2 + 0.5)).b * 0.2);
			w = mix(w, calm * 0.80, smoothstep(0.0, 0.35, over - (1.0 - dip) - 0.12)); w = mix(w, max(w, white * 0.98), smoothstep(0.30, 0.0, abs(over - (1.0 - dip) + 0.05)) * 0.55);
		}
		// where it strikes a ledge or the ground it breaks white, and never twice alike
		float under = 1.0 - texture(move_map, (rp + vec2(0.0, 5.0)) / vec2(1480.0, 624.0)).g, boil = texture(ripples, vec2(p.x / 0.8 + now * 0.31, p.y / 0.8 - now * 0.77)).b;
		w = mix(w, white * 1.12, smoothstep(0.35, 0.60, boil) * smoothstep(0.35, 0.95, under) * 0.9);
		c = mix(c, w, smoothstep(0.1, 0.7, g));
	}
	return c;
}

vec3 room_move(vec3 c, vec3 calm, vec2 rp) {
	vec4 m = texture(move_map, rp / vec2(1480.0, 624.0));
	if (m.r > 0.12) { c = lying(c, calm, rp, m.r); }
	if (falls > 0) { c = falling(c, calm, rp); }
	else if (hot > 0.0 && m.g > 0.02) {      // the glow goes over it in slow drifts, now here now there; where it is brightest it goes toward straw. The rock itself stands still
		vec2 q = rp - hot_way * now;
		float a = texture(ripples, q / vec2(260.0, 200.0)).b, b = texture(ripples, (rp - hot_way * now * 0.45 + 60.0) / vec2(105.0, 90.0)).b, e = texture(ripples, (rp - hot_way * now * 1.7) / vec2(46.0, 40.0) + 0.3).b;
		float g = smoothstep(0.30, 0.70, a * 0.50 + b * 0.36 + e * 0.14);
		if (hot_beat > 0.0) { float u = fract(now / hot_beat); g = g * 0.55 + 0.45 * smoothstep(0.0, 0.38, u) * smoothstep(1.0, 0.45, u); }
		float lit = smoothstep(0.10, 0.75, c.r) * m.g * hot;
		vec3 up = 1.0 - (1.0 - c) * (1.0 - vec3(0.60, 0.34, 0.08) * c.r), down = c * vec3(0.66, 0.46, 0.40);
		c = mix(c, mix(down, up, g), lit);
	}
	if (shimmer > 0.0 && m.b > 0.02) {      // the light the moving water throws up: a net of bright lines that opens and closes
		vec2 q = rp / vec2(150.0, 120.0);
		float a = texture(ripples, q + vec2(now * 0.021, now * 0.013)).b, b = texture(ripples, q * 0.83 + vec2(-now * 0.017, now * 0.019) + 0.4).b;
		float net = pow(clamp(1.0 - abs(a - b) * 7.0, 0.0, 1.0), 3.0);
		c += c * net * m.b * shimmer;
	}
	return c;
}
