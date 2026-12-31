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
	vec2 q = go > 0.5 ? vec2(f.g, f.r) : fl, a = go > 0.5 ? vec2(0.0, -s) : vec2(now * 0.035, now * 0.05), b = go > 0.5 ? vec2(0.03 * s, -s * 0.62) : vec2(now * -0.045, now * 0.028);
	vec2 n = lean((q + a) / 1.7) * 0.6 + lean((q.yx * vec2(1.0, -1.0) + b.yx * vec2(1.0, -1.0)) / 1.13 + 0.37).yx * vec2(-1.0, 1.0) * 0.45 + lean((q + a * 1.25) / 0.61 + 0.71) * 0.28;
	float blow = mix(1.0, 0.45 + 1.5 * smoothstep(0.46, 0.66, texture(ripples, fl / vec2(21.0, 34.0) + vec2(now * 0.013, now * 0.006)).b), gust * (1.0 - go));
	n *= chop * mix(0.62 * blow, 1.0, go) * smoothstep(0.0, 0.10, f.b + 0.02);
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
	float deep = smoothstep(0.16, 0.34, -up) * 0.55 + smoothstep(0.42, 0.62, -up) * 0.35;
	float sky = smoothstep(0.14, 0.32, up) * 0.34 + smoothstep(0.40, 0.58, up) * 0.40;
	// water that runs or is stirred holds no picture: the joints of the wall painted in it stood still under the ripples like brickwork. It keeps their light, not their lines
	c = mix(c, calm, mix(0.45, 0.92, go));
	vec3 w = c * (1.0 + clamp(up, -0.4, 0.4) * 0.6);
	w = mix(w, c * 0.52, deep * mix(0.6, 1.0, far));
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

vec3 falling(vec3 c, vec2 rp) {
	for (int i = 0; i < falls; i++) {
		vec4 b = fall[i];
		if (rp.x < b.x - 4.0 || rp.x > b.y + 4.0 || rp.y < b.z - 3.0 || rp.y > b.w + 5.0) { continue; }
		float m = fall_k[i].x, v = fall_k[i].y; vec2 p = vec2(rp.x - b.x, rp.y - b.z) * m;
		float g = texture(move_map, rp / vec2(1480.0, 624.0)).g;
		if (g < 0.02) { continue; }
		// two sheets of it, one behind the other, torn into threads; faster the farther it has dropped
		float a = texture(ripples, vec2(p.x / 1.1, p.y / 2.6 - now * v / 2.6)).a, d = texture(ripples, vec2(p.x / 0.62 + 0.4, p.y / 1.7 - now * v * 0.8 / 1.7)).a;
		float th = smoothstep(0.40, 0.68, a * 0.6 + d * 0.4);
		vec3 w = mix(c * 0.80, max(white, c), th * fall_k[i].z);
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
	if (falls > 0) { c = falling(c, rp); }
	if (shimmer > 0.0 && m.b > 0.02) {      // the light the moving water throws up: a net of bright lines that opens and closes
		vec2 q = rp / vec2(150.0, 120.0);
		float a = texture(ripples, q + vec2(now * 0.021, now * 0.013)).b, b = texture(ripples, q * 0.83 + vec2(-now * 0.017, now * 0.019) + 0.4).b;
		float net = pow(clamp(1.0 - abs(a - b) * 7.0, 0.0, 1.0), 3.0);
		c += c * net * m.b * shimmer;
	}
	return c;
}
