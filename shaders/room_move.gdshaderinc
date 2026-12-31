// Water that lies, runs and falls in the painted rooms (2026-12-31). The room is not covered with anything: its own painted water is looked at through a skin that moves.
// What is water, and which way it runs, comes out of the room's own model (tools/art/room_move.py); scripts/room_alive.gd hands it over. Place: the painting's units
// (1480 x 624), and metres on its floor (the eye 1.2 m up, horizon at row 300, 652 units to a metre at one metre off).
uniform bool move_on = false;
uniform sampler2D move_map : filter_linear, repeat_disable;       // r lying water, g falling water, b light off the water on the walls, a open sea
uniform sampler2D flow_map : filter_linear, repeat_disable;       // rows 300..624: r along the stream, g across it (metres), b metres to the shore, a 1 it runs
uniform sampler2D ripples : filter_linear_mipmap, repeat_enable;
uniform sampler2D own_tex : filter_linear, repeat_disable;        // this picture itself (handing TEXTURE on through functions does not compile)
uniform sampler2D next_tex : filter_linear, repeat_disable;       // the picture the painting goes on in, above or below this one
uniform vec2 rows = vec2(0.0, 480.0);                             // which rows of the painting this picture holds
uniform vec2 next_rows = vec2(468.0, 624.0);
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
uniform vec4 sea = vec4(0.0);      // metres it lies below us, which way it runs (x, z), m/s
uniform vec4 ring[8];              // place on the floor (metres), seconds since it was struck, how hard

vec3 painted_at(vec2 rp) {
	bool beyond = rp.y < rows.x + 0.5 || rp.y > rows.y - 0.5;
	bool there = rp.y > next_rows.x && rp.y < next_rows.y;
	return beyond && there ? textureLod(next_tex, vec2(rp.x / 1480.0, (rp.y - next_rows.x) / (next_rows.y - next_rows.x)), 0.0).rgb
		: textureLod(own_tex, vec2(rp.x / 1480.0, clamp((rp.y - rows.x) / (rows.y - rows.x), 0.002, 0.998)), 0.0).rgb;
}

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

// The open sea is too rough for a mirror: the painted waves themselves come on. The picture is carried along the way they run and let go again, twice, half a beat apart,
// so that one is always fresh where the other fades; and all of it heaves.
vec3 rolling(vec3 c, vec2 rp, float cov) {
	float z = clamp((1.2 + sea.x) * 652.0 / max(rp.y - 300.0, 3.0), 2.0, 160.0), x = (rp.x - 740.0) * z / 652.0;
	vec2 fl = vec2(x, z); float beat = 3.4;
	vec3 w = vec3(0.0); float far = 652.0 / z;
	float swell = sin(dot(fl, sea.yz) * 0.62 - now * 1.55 + 1.6 * sin(x * 0.21)) * 0.5 + sin(dot(fl, sea.yz) * 1.4 - now * 2.4 + x * 0.3) * 0.22;
	vec2 rip = lean(fl / 5.0 - sea.yz * now * 0.12) * 0.5 + lean(fl / 2.1 - sea.yz * now * 0.3 + 0.3) * 0.4;
	for (int i = 0; i < 2; i++) {
		float u = fract(now / beat + 0.5 * float(i)), k = 1.0 - abs(2.0 * u - 1.0);
		vec2 m = -sea.yz * sea.w * beat * (u - 0.5);                      // where this water was: metres over the sea
		float dz = clamp(m.y, -0.4 * z, 0.4 * z);
		vec2 o = vec2(m.x * far, (1.2 + sea.x) * 652.0 * (1.0 / (z + dz) - 1.0 / z)) + vec2(rip.x * 3.0, rip.y * 2.2 + swell * min(far * 0.09, 7.0));
		float h = 1.0;
		for (int j = 0; j < 3; j++) { if (texture(move_map, (rp + o * h) / vec2(1480.0, 624.0)).a > 0.85) { break; } h *= j == 2 ? 0.0 : 0.45; }
		w += painted_at(rp + o * h) * k;
	}
	w *= 1.0 + 0.10 * swell + 0.16 * rip.y;
	return mix(c, w, smoothstep(0.3, 0.95, cov));
}

vec3 lying(vec3 c, vec2 rp, float cov) {
	float z = 1.2 * 652.0 / max(rp.y - 300.0, 4.0);
	vec2 fl = vec2((rp.x - 740.0) * z / 652.0, z);
	vec4 f = textureLod(flow_map, vec2(rp.x / 1480.0, (rp.y - 300.0) / 324.0), 0.0);
	float go = smoothstep(0.4, 0.9, f.a), s = now * run;
	// along the stream (y) and across it (x). Two sheets of ripples: one carried by the water, one that runs slower over it, so their crossings come and go
	vec2 q = go > 0.5 ? vec2(f.g, f.r) : fl, a = go > 0.5 ? vec2(0.0, -s) : vec2(now * 0.035, now * 0.05), b = go > 0.5 ? vec2(0.03 * s, -s * 0.62) : vec2(now * -0.045, now * 0.028);
	vec2 n = lean((q + a) / 1.7) * 0.6 + lean((q.yx * vec2(1.0, -1.0) + b.yx * vec2(1.0, -1.0)) / 1.13 + 0.37).yx * vec2(-1.0, 1.0) * 0.45 + lean((q + a * 1.25) / 0.61 + 0.71) * 0.28;
	float blow = mix(1.0, 0.25 + 2.6 * smoothstep(0.46, 0.66, texture(ripples, fl / vec2(21.0, 34.0) + vec2(now * 0.013, now * 0.006)).b), gust * (1.0 - go));
	n *= chop * mix(0.35 * blow, 1.0, go) * smoothstep(0.0, 0.10, f.b + 0.02);
	// where a drop or a foot has struck: rings that go out and die
	vec2 rg = vec2(0.0); float crest = 0.0;
	for (int i = 0; i < 8; i++) {
		if (ring[i].w <= 0.0) { continue; }
		vec2 d = fl - ring[i].xy; float r = length(d) + 1e-3, t = ring[i].z, front = 0.05 + 0.42 * t, x = (r - front) / (0.06 + 0.05 * t);
		float h = cos(x * 3.6) * exp(-x * x) * ring[i].w * exp(-t * 1.5) / (0.5 + 1.6 * r);
		rg += d / r * h; crest += max(h, 0.0) * smoothstep(0.0, 0.15, t);
	}
	if (rain > 0.0) { n += rained(fl) * 0.7 * (rain_at.z > 0.0 ? mix(rain_at.w, 1.0, smoothstep(rain_at.z, rain_at.z * 0.5, distance(fl, rain_at.xy))) : 1.0) * smoothstep(11.0, 5.0, z); }
	n += rg * 1.6;
	// a mirror that leans by n turns what is seen in it by twice as much: far up and down, little to the sides, as every sheet of water seen low
	vec2 off = vec2(n.x * (1.2 / z) * 1.6, n.y) * 26.0;
	off.y = clamp(off.y, -34.0, 34.0) * mix(1.0, 0.55, smoothstep(9.0, 20.0, z));
	float k = 1.0;
	for (int i = 0; i < 4; i++) {      // never out over the shore: what is seen there is mud, not water
		vec2 t = (rp + off * k) / vec2(1480.0, 624.0);
		if (texture(move_map, t).r > 0.9) { break; }
		k *= i == 3 ? 0.0 : 0.5;
	}
	vec3 w = painted_at(rp + off * k);
	// what leans away from us sees higher and paler sky, what leans toward us sees down into the water
	float up = n.y;
	w *= 1.0 + clamp(up * 0.55, -0.32, 0.30);
	// the crest that catches the light, drawn like the rest of the room: a thin pale stroke, not a gleam
	float cr = smoothstep(0.42, 0.72, up) + smoothstep(0.10, 0.28, crest);
	w = mix(w, max(pale, w), clamp(cr, 0.0, 1.0) * glint * 0.75);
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
	return mix(c, w, smoothstep(0.15, 0.85, cov));
}

vec3 falling(vec3 c, vec2 rp) {
	for (int i = 0; i < falls; i++) {
		vec4 b = fall[i];
		if (rp.x < b.x - 4.0 || rp.x > b.y + 4.0 || rp.y < b.z - 3.0 || rp.y > b.w + 5.0) { continue; }
		float m = fall_k[i].x, v = fall_k[i].y; vec2 p = vec2(rp.x - b.x, rp.y - b.z) * m;
		float wob = (texture(ripples, vec2(p.x / 0.9, p.y / 3.4 - now * v / 3.4)).a - 0.5) * 2.0;
		float g = texture(move_map, (rp + vec2(wob * 2.4, 0.0)) / vec2(1480.0, 624.0)).g;
		if (g < 0.02) { continue; }
		// two sheets of it, one behind the other, torn into threads; faster the farther it has dropped
		float a = texture(ripples, vec2(p.x / 1.1, p.y / 2.6 - now * v / 2.6)).a, d = texture(ripples, vec2(p.x / 0.62 + 0.4, p.y / 1.7 - now * v * 0.8 / 1.7)).a;
		float th = smoothstep(0.40, 0.68, a * 0.6 + d * 0.4);
		vec3 w = painted_at(rp + vec2(wob * 1.6, 0.0));
		w = mix(w * 0.80, max(white, w), th * fall_k[i].z);
		c = mix(c, w, smoothstep(0.1, 0.7, g));
	}
	return c;
}

vec3 room_move(vec3 c, vec2 rp) {
	vec4 m = texture(move_map, rp / vec2(1480.0, 624.0));
	if (m.r > 0.12) { c = lying(c, rp, m.r); }
	if (m.a > 0.25) { c = rolling(c, rp, m.a); }
	if (falls > 0) { c = falling(c, rp); }
	if (shimmer > 0.0 && m.b > 0.02) {      // the light the moving water throws up: a net of bright lines that opens and closes
		vec2 q = rp / vec2(150.0, 120.0);
		float a = texture(ripples, q + vec2(now * 0.021, now * 0.013)).b, b = texture(ripples, q * 0.83 + vec2(-now * 0.017, now * 0.019) + 0.4).b;
		float net = pow(clamp(1.0 - abs(a - b) * 7.0, 0.0, 1.0), 3.0);
		c += c * net * m.b * shimmer;
	}
	return c;
}
