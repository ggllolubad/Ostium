// A body of liquid held in the air: a skin that trembles, the room upside down in it, light gathered under it, what drips from it. kind 0 water, 1 venom (thick, clouded, bubbling).
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform int kind = 0;
uniform float clock = 0.0;
uniform float power = 1.0;
uniform vec2 wind = vec2(0.0);
uniform float seed = 0.0;
uniform vec2 box = vec2(150.0, 190.0);
uniform vec2 root = vec2(75.0, 165.0);
varying vec2 world;
varying flat vec4 drops[7];      // x, y, radius, how drawn out
varying flat vec4 mid;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	float t = clock, slow = kind == 0 ? 1.0 : 0.45;
	mid = vec4(wind.x * 5.0 + 1.2 * sin(t * 1.3), 26.0 + 1.6 * sin(t * 1.9 * slow), 20.0 * sqrt(power), 0.0);
	for (int i = 0; i < 7; i++) {
		float fi = float(i);
		if (i < 3) {      // swells out of the skin, draws a neck, and lets go below
			float T = (kind == 0 ? 1.7 : 3.1) + 0.5 * fi, u = fract(t / T + fi * 0.37), n = floor(t / T + fi * 0.37);
			float x = (fhash(vec2(n, fi + seed)) - 0.5) * 18.0, hang = smoothstep(0.0, 0.62, u), fall = max(u - 0.62, 0.0) * T;
			drops[i] = vec4(mid.x + x * (1.0 - hang * 0.4), mid.y - mid.z * 0.72 - (kind == 0 ? 10.0 : 22.0) * hang - (kind == 0 ? 210.0 : 120.0) * fall * fall, (kind == 0 ? 3.3 : 3.7) * hang * (1.0 - smoothstep(0.95, 1.0, u)), kind == 0 ? 1.0 : 1.5);
		} else {          // small ones thrown up off a crest, that fall back in
			float T = 0.75 + 0.21 * fi, u = fract(t / T + fi * 0.31), n = floor(t / T + fi * 0.31), a = 0.5 + 2.1 * fhash(vec2(n, fi + seed));
			vec2 v = vec2(cos(a), sin(a)) * (30.0 + 38.0 * fhash(vec2(fi, n)));
			vec2 q = mid.xy + vec2(cos(a), sin(a)) * mid.z * 0.9 + v * u * T - vec2(0.0, 75.0) * u * u * T * T;
			drops[i] = vec4(q, kind == 0 ? (1.0 + 1.6 * fhash(vec2(n, fi * 3.0))) * smoothstep(0.0, 0.1, u) * smoothstep(1.0, 0.9, u) : 0.0, 1.0);
		}
	}
}
float height(vec2 p) {      // how far the liquid stands toward us
	float t = clock * (kind == 0 ? 1.0 : 0.5);
	vec2 q = p - mid.xy; q.x -= q.y * wind.x * 0.2;
	float th = atan(q.y, q.x);
	float R = mid.z + (kind == 0 ? 1.0 : 1.5) * (1.5 * sin(th * 2.0 + t * 2.7) + 1.2 * sin(th * 3.0 - t * 3.9) + 0.6 * sin(th * 5.0 + t * 6.1));
	float f = 1.0 - dot(q, q) / (R * R);
	float s = f > 0.0 ? f * 1.0 : 0.0;
	float field = 1.0 / max(dot(q, q) / (R * R), 0.05);
	field *= field;
	for (int i = 0; i < 7; i++) {
		if (drops[i].z < 0.2) { continue; }
		vec2 e = p - drops[i].xy; e.y /= drops[i].w;
		float k = dot(e, e) / (drops[i].z * drops[i].z);
		k = 1.0 / max(k, 0.05); field += k * k;
	}
	if (field <= 1.0) { return -1.0; }
	float h = 1.0 - 1.0 / sqrt(field);      // runs together where they are close
	float big = sqrt(max(s, 0.0)) * R, small = sqrt(clamp(h * 2.0, 0.0, 1.0)) * 3.0;
	return max(big, small);
}
void fragment() {
	vec2 p = UV * box - root; p.y = -p.y;
	float h = height(p);
	float aa = 0.0;
	for (int i = 0; i < 4; i++) { aa += height(p + vec2(i < 2 ? -0.35 : 0.35, i % 2 == 0 ? -0.35 : 0.35)) >= 0.0 ? 0.25 : 0.0; }
	if (aa <= 0.0) { discard; }
	h = max(h, 0.0);
	float t = clock * (kind == 0 ? 1.0 : 0.4);
	vec2 q = p - mid.xy; float R = mid.z;
	vec2 g = vec2(height(p + vec2(1.0, 0.0)) - height(p - vec2(1.0, 0.0)), height(p + vec2(0.0, 1.0)) - height(p - vec2(0.0, 1.0))) * 0.5;
	// currents under the skin
	float in_ = smoothstep(1.0, 0.6, length(q) / R);
	vec2 cu = q * 0.043 + vec2(t * 0.30, -t * 0.42);
	float c0 = ffbm(cu + 1.6 * vec2(ffbm(cu * 1.3 + t * 0.3), ffbm(cu * 1.3 + 9.0 - t * 0.2)));
	vec2 e = vec2(0.09, 0.0);
	vec2 rip = vec2(ffbm(cu + e.xy + 1.6 * vec2(ffbm(cu * 1.3 + t * 0.3), ffbm(cu * 1.3 + 9.0 - t * 0.2))) - c0, ffbm(cu + e.yx + 1.6 * vec2(ffbm(cu * 1.3 + t * 0.3), ffbm(cu * 1.3 + 9.0 - t * 0.2))) - c0);
	g += rip * in_ * (kind == 0 ? 4.2 : 3.2);
	vec3 n = normalize(vec3(-g, 1.0));
	vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));
	float px = length(vec2(dFdx(world.x), dFdy(world.y))) / max(length(vec2(dFdx(UV.x) * box.x, dFdy(UV.y) * box.y)), 1e-5);      // canvas px in one of ours
	// a ball of water is a lens: what is behind it stands on its head, drawn small
	vec2 look = -vec2(q.x, -q.y) * in_ * 2.1 + -vec2(n.x, -n.y) * 26.0;
	vec3 back = textureLod(screen_texture, SCREEN_UV + look * px * cpx, 0.0).rgb;
	vec2 suv = stage_uv(world);
	vec3 up = side_of(suv, 2), rt = side_of(suv, 0), lt = side_of(suv, 1), fr = side_of(suv, 4), bk = side_of(suv, 5);
	vec3 T = thrown_on(world, vec3(n.x, -n.y, n.z), 60.0);
	vec3 soft = up * clamp(0.5 + n.y * 0.6, 0.0, 1.0) * 0.8 + (n.x > 0.0 ? rt : lt) * abs(n.x) * 0.7 + fr * n.z * 0.3 + T;
	float d = h / R;
	vec3 c;
	if (kind == 0) {
		c = back * exp(-vec3(0.50, 0.17, 0.12) * d) * 1.06;
		c = mix(c, vec3(0.50, 0.62, 0.65) * soft, 0.05 + 0.12 * smoothstep(0.5, 0.75, c0) * in_);
		// light from above is gathered at the bottom of it and dances there
		float ca = pow(1.0 - abs(ffbm(q * 0.13 + vec2(t * 0.5, t * 0.8)) * 2.0 - 1.0), 7.0);
		c += (up * 0.6 + bk * 0.4) * vec3(0.85, 1.0, 1.0) * smoothstep(0.1, -0.95, q.y / R) * in_ * (0.16 + 0.85 * ca) * 0.55;
	} else {
		c = back * exp(-vec3(2.2, 1.35, 4.4) * d);
		vec3 own = mix(vec3(0.17, 0.22, 0.045), vec3(0.42, 0.47, 0.13), smoothstep(0.35, 0.72, c0));
		c = mix(c, own * soft * 1.1, 0.34 + 0.34 * smoothstep(0.4, 0.7, c0));
		c += own * (bk * 0.5 + up * 0.25) * pow(1.0 - clamp(d, 0.0, 1.0), 2.0) * 0.7;      // light comes through its thin edge
		for (int i = 0; i < 6; i++) {      // bubbles climb, swell at the skin and burst
			float fi = float(i), u = fract(clock * (0.16 + 0.03 * fi) + fi * 0.37), m = floor(clock * (0.16 + 0.03 * fi) + fi * 0.37);
			vec2 b = vec2((fhash(vec2(m, fi)) - 0.5) * 1.3, mix(-0.75, 0.8, u)) * R; float r = (1.2 + 2.8 * u) * (0.6 + 0.6 * fhash(vec2(fi, m + 2.0))) * step(u, 0.96);
			float l = length(q - b) / max(r, 0.01);
			if (l < 1.0) { c = mix(c, c * 0.72, 0.5); c += soft * vec3(0.8, 0.95, 0.4) * (smoothstep(0.62, 0.95, l) * 0.42 + smoothstep(0.35, 0.0, length((q - b) / r - vec2(-0.35, 0.4))) * 0.9); }
		}
	}
	float F = 0.025 + 0.975 * pow(1.0 - clamp(n.z, 0.0, 1.0), 4.0);
	c += (soft * 0.7 + bk * 0.35) * F * 0.62;
	vec3 lean = vec3(stage_on ? tile(suv, 6.0).rg : vec2(-0.3, -0.5), 0.0);
	vec3 h1 = normalize(normalize(vec3(lean.x * 0.7 - 0.25, 0.8, 0.55)) + vec3(0.0, 0.0, 1.0));
	c += (up * 1.0 + bk * 0.4) * pow(max(dot(n, h1), 0.0), 90.0) * 1.2;      // the window in it
	c += (up * 0.5 + bk * 0.3) * pow(max(dot(n, normalize(vec3(0.42, -0.35, 0.85))), 0.0), 70.0) * 0.28;
	c *= mix(0.62, 1.0, smoothstep(0.0, 0.22, d));      // the dark line where it turns away
	COLOR = vec4(clamp(c, 0.0, 1.0), aa * COLOR.a);
}
