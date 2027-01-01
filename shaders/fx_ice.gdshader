// Ice: real six-sided crystals worked out at every pixel (where the line of sight enters and leaves each one), so the room behind is broken by their faces, light runs on their
// edges, and they can grow and turn. Up to six in one picture: a cluster in a hand, a splinter in the air, spikes out of a floor.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform vec2 box = vec2(150.0, 190.0);      // size of the picture in its own px
uniform vec2 root = vec2(75.0, 165.0);
uniform int count = 1;
uniform vec4 at[6];        // foot x, y (from the root, y up), length, half width
uniform vec4 set_[6];      // lean (rad, right), tilt toward us (rad), turn about itself (rad), 1: pointed at both ends
uniform float seed = 0.0;
uniform float rime = 1.0;          // hoar about the roots
uniform float fade = 1.0;
uniform vec4 ice_col : source_color = vec4(0.80, 0.92, 0.96, 1.0);      // (not "tint": RoomLight sets one of its own on every material)
uniform float bend = 15.0;
uniform float milk = 0.45;          // how clouded: 0 like glass
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void plane(vec3 n, float d, vec3 o, inout float t0, inout float t1, inout vec3 n0, inout vec3 n1, inout float t0b, inout float t1b) {
	// inside: dot(n, p) < d; sight runs along -z
	float e = d - dot(n, o), c = -n.z;
	if (abs(c) < 1e-4) { if (e < 0.0) { t0 = 1e5; } return; }
	float t = e / c;
	if (c < 0.0) { if (t > t0) { t0b = t0; t0 = t; n0 = n; } else if (t > t0b) { t0b = t; } }
	else { if (t < t1) { t1b = t1; t1 = t; n1 = n; } else if (t < t1b) { t1b = t; } }
}
vec4 shade(vec2 p, vec2 cpx, vec2 suv, vec2 scr) {
	float best = 1e4, bt = 0.0, edge = 0.0, edge2 = 0.0, along = 0.0, skin = 1.0; vec3 N0 = vec3(0.0), N1 = vec3(0.0); vec2 lp = vec2(0.0); float hid = 0.0, fat = 1.0;
	for (int i = 0; i < count; i++) {
		float L = at[i].z, W = at[i].w;
		if (L < 1.0) { continue; }
		vec2 q = p - at[i].xy;
		float cl = cos(set_[i].x), sl = sin(set_[i].x), ct = cos(set_[i].y), st = sin(set_[i].y);
		vec3 ax = vec3(sl * ct, cl * ct, st), u = vec3(cl, -sl, 0.0), v = cross(ax, u);
		vec3 o = vec3(dot(vec3(q, 0.0), u), dot(vec3(q, 0.0), ax), dot(vec3(q, 0.0), v)) ;
		if (dot(q, q) > (L + W * 2.0) * (L + W * 2.0) * 1.3) { continue; }
		float t0 = -1e4, t1 = 1e4, t0b = -1e4, t1b = 1e4; vec3 n0 = vec3(0.0), n1 = vec3(0.0);
		vec3 O = vec3(q, 0.0);
		for (int k = 0; k < 6; k++) {
			float h = fhash(vec2(float(k) + 3.0, float(i) + seed)), a = set_[i].z + (float(k) + 0.35 * (h - 0.5)) * 1.0471976;
			vec3 r = u * cos(a) + v * sin(a);
			plane(r, W * (0.78 + 0.4 * h), O, t0, t1, n0, n1, t0b, t1b);
			float h2 = fhash(vec2(float(k) + 11.0, float(i) + seed * 1.7)), g = 0.42 + 0.30 * h2;      // the point's faces, never even
			vec3 m = normalize(r * cos(g) * 1.0 + ax * sin(g));
			plane(m, dot(m, ax * L), O, t0, t1, n0, n1, t0b, t1b);
			if (set_[i].w > 0.5) { vec3 m2 = normalize(r * cos(g * 0.8) - ax * sin(g * 0.8)); plane(m2, 0.0, O, t0, t1, n0, n1, t0b, t1b); }
		}
		if (set_[i].w < 0.5) { plane(-ax, W * 0.6, O, t0, t1, n0, n1, t0b, t1b); }
		if (t1 > t0 && t0 > -5e3) {
			float z = t0;
			hid += (t1 - t0);
			if (z < best) {
				best = z; fat = clamp(W / 6.0, 0.25, 3.0); bt = t1 - t0; N0 = n0; N1 = n1; edge = t0 - t0b; edge2 = t1b - t1; along = dot(vec3(q, -t0), ax) / L; lp = vec2(dot(vec3(q, -t0), u), dot(vec3(q, -t0), ax)) + float(i) * 17.0;
				skin = min(t1 - t0, 3.0) / 3.0;
			}
		}
	}
	float hoar = 0.0;
	if (rime > 0.0) {      // needles of hoar about the roots
		float r = length(p * vec2(1.0, 1.5) - vec2(0.0, 1.0)), th = atan(p.y, p.x);
		float w = 13.0 + 7.0 * fnoise(vec2(th * 6.0 + seed, 1.0)) + 5.0 * fnoise(vec2(th * 17.0, seed));
		hoar = smoothstep(w + 3.0, w - 6.0, r) * (0.55 + 0.6 * fnoise(p * 0.8 + seed)) * rime;
	}
	float body = best < 5e3 ? smoothstep(0.0, 0.35, skin) : 0.0;
	float a = max(body, hoar);
	if (a < 0.01) { return vec4(0.0); }
	vec3 up = side_of(suv, 2), rt = side_of(suv, 0), lt = side_of(suv, 1), fr = side_of(suv, 4), bk = side_of(suv, 5);
	vec3 c = vec3(0.0);
	if (body > 0.0) {
		vec2 off = vec2(N0.x, -N0.y) * 0.8 - vec2(N1.x, -N1.y) * 0.9;
		vec3 back = textureLod(screen_texture, scr - off * cpx * bend * 0.3, 0.0).rgb;      // (hardly moved: no drawing behind it is bent)
		c = back * exp(-vec3(0.020, 0.009, 0.006) * min(hid, 60.0));
		vec3 n = N0;
		vec3 face = up * max(n.y, 0.0) * 1.15 + (n.x > 0.0 ? rt : lt) * abs(n.x) * 0.9 + fr * max(n.z, 0.0) * 0.72 + side_of(suv, 3) * max(-n.y, 0.0) * 0.4 + bk * 0.2;
		vec3 all = max(max(up, bk), max(rt, lt));
		face = face * 0.62 + (up + rt + lt + fr + bk) * 0.075 + all * 0.10;      // light that enters by any face wanders about in it: ice glows with whatever is brightest near it
		face = mix(face, vec3(dot(face, vec3(0.30, 0.55, 0.15))), 0.4);      // it keeps some of its own cold colour in a warm room
		vec3 T = thrown_on(world, vec3(n.x, -n.y, n.z), 0.0);
		// what is caught inside it: veils of small bubbles, a healed crack
		float veil = smoothstep(0.50, 0.78, ffbm(lp * vec2(0.16, 0.055) + seed)) * 0.85 + smoothstep(0.045, 0.0, abs(ffbm(lp * vec2(0.09, 0.05) + 7.0 + seed) - 0.5)) * 0.45;
		float cloud = clamp(milk + (veil - 0.35) * 0.55 + smoothstep(0.42, 0.0, along) * 0.42, 0.0, 0.92);
		c = mix(c, ice_col.rgb * (face * 0.78 + T * 0.22), cloud);
		float F = 0.04 + 0.96 * pow(1.0 - clamp(n.z, 0.0, 1.0), 4.0);
		c += (face * 0.7 + bk * 0.3) * F * 0.5;
		// each face shines as one, when it is turned right; the back faces glint through
		c += 0.7 * (up + bk * 0.5) * (smoothstep(0.90, 0.995, dot(n, normalize(vec3(-0.25, 0.62, 0.74)))) * 0.55 + smoothstep(0.93, 1.0, dot(vec3(N1.x, N1.y, -N1.z), normalize(vec3(0.35, 0.5, 0.79)))) * 0.25);
		c += (up * 0.7 + fr * 0.3 + T * 0.6) * (smoothstep(0.9 * fat, 0.0, edge) * 0.20 + smoothstep(0.8 * fat, 0.0, edge2) * 0.05);
		c *= mix(0.66, 1.0, smoothstep(0.0, 0.7, skin));      // it darkens where it turns away, as glass does
	}
	vec3 white = vec3(0.86, 0.92, 0.95) * (up * 0.75 + fr * 0.25 + thrown_on(world, vec3(0.0, -0.4, 0.9), 0.0)) * (0.72 + 0.4 * fnoise(p * 1.3));
	c = mix(c, white, hoar * (1.0 - body * 0.35));
	return vec4(clamp(c, 0.0, 1.0) * a, a);
}
void fragment() {
	vec2 p = UV * box - root; p.y = -p.y;
	p += (vec2(fnoise(p * 0.22 + seed), fnoise(p * 0.22 + seed + 31.0)) - 0.5) * 2.4 + (vec2(fnoise(p * 0.7 + seed), fnoise(p * 0.7 + seed + 17.0)) - 0.5) * 0.9;      // grown and chipped, not cut: no edge of it is ruled
	vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));
	vec2 suv = stage_uv(world), o = vec2(dFdx(UV.x) * box.x, dFdy(UV.y) * box.y) + vec2(dFdy(UV.x) * box.x, dFdx(UV.y) * box.y);      // one screen pixel in ours
	vec4 c = shade(p + o * vec2(0.27, 0.12), cpx, suv, SCREEN_UV) + shade(p + o * vec2(-0.12, -0.32), cpx, suv, SCREEN_UV) + shade(p + o * vec2(-0.26, 0.24), cpx, suv, SCREEN_UV);
	c /= 3.0;      // faces seen nearly edge on are thinner than a pixel
	if (c.a < 0.01) { discard; }
	COLOR = vec4(c.rgb / c.a, c.a * fade * COLOR.a);
}
