shader_type canvas_item;
render_mode unshaded;
// The camp fire's flames: tongues that climb, sway and break off, laid in the few flat tones and the dark edge of the game's own pen (2026-12-24, scripts/camp_fire.gd).
// UV 0..1 over the sheet, its foot at y = 1. `power` 1: as it burns; .3: burnt low. `calm` 1: hardly moves (Interface effects: Subtle).
uniform float power = 1.0;
uniform float calm = 0.0;
uniform float clock = 0.0;
uniform float seed = 0.0;
uniform float front = 0.0;              // 1: only the low tongues before the logs

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float n2(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = h1(i.x + i.y * 57.0), b = h1(i.x + 1.0 + i.y * 57.0), c = h1(i.x + (i.y + 1.0) * 57.0), d = h1(i.x + 1.0 + (i.y + 1.0) * 57.0);
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y) * 2.0 - 1.0;
}
// how deep p lies inside one tongue: 1 at its heart, 0 at its edge
float tongue(vec2 p, float x0, float h, float w, float s, float t, inout float outer, float best) {
	h *= (0.86 + 0.14 * n2(vec2(t * 1.9 + s * 7.0, s))) * mix(0.42, 1.0, power);
	float v = p.y / h;
	if (v < -0.12 || v > 1.35) { return -1.0; }
	float u = clamp(v, 0.0, 1.0);
	float cx = x0 * (1.0 - 0.45 * u) + w * (1.25 * u * sin(u * 4.4 + s * 3.1 - t * 5.2) + 0.55 * u * n2(vec2(p.y * 9.0 - t * 4.6, s * 3.0)));
	float r = w * 1.05 * pow(u + 0.05, 0.42) * pow(max(1.0 - u, 0.0), 0.82) * 1.75;
	r *= 1.0 + 0.24 * n2(vec2(p.y * 17.0 - t * 8.0, s + 4.0)) + 0.10 * n2(vec2(p.y * 46.0 - t * 15.0, s + 9.0));
	float d = (r - abs(p.x - cx)) / max(w, 0.001) - 0.06 - smoothstep(0.90, 1.12, v);
	if (d > best) { outer = (p.x - cx) * (x0 < 0.0 ? -1.0 : 1.0) / max(w, 0.001); }
	return d;
}
void fragment() {
	vec2 p = vec2((UV.x - 0.5) * 0.92, 1.0 - UV.y) * 0.80;     // metres, nearly: the tallest tongue is .5
	float t = clock * mix(1.0, 0.22, calm) + seed;
	float d = -1.0, outer = 0.0;          // outer: above 0 on the side turned away from the fire's middle
	if (front < 0.5) {
		d = max(d, tongue(p, 0.01, 0.52, 0.056, 1.0, t, outer, d));
		d = max(d, tongue(p, -0.105, 0.38, 0.050, 2.4, t, outer, d));
		d = max(d, tongue(p, 0.115, 0.43, 0.050, 4.1, t, outer, d));
		d = max(d, tongue(p, 0.055, 0.30, 0.044, 5.5, t, outer, d));
		d = max(d, tongue(p, -0.050, 0.29, 0.044, 7.2, t, outer, d));
		d = max(d, tongue(p, -0.175, 0.20, 0.036, 9.1, t, outer, d));
		d = max(d, tongue(p, 0.185, 0.21, 0.036, 0.3, t, outer, d));
	} else {
		d = max(d, tongue(p, -0.075, 0.155, 0.034, 3.3, t, outer, d));
		d = max(d, tongue(p, 0.030, 0.20, 0.036, 6.1, t, outer, d));
		d = max(d, tongue(p, 0.125, 0.135, 0.030, 8.7, t, outer, d));
	}
	float aa = max(fwidth(d), 0.02) * 1.2;
	// heat: from the edge inward, and less of it the higher up
	float up = p.y / mix(0.26, 0.56, power);
	float heat = d * 0.62 + 0.10 * n2(vec2(p.x * 26.0, p.y * 11.0 - t * 5.0)) - 0.34 * up + 0.16;
	heat += 0.022 * n2(p * 120.0);                                            // the tones meet in a ragged edge, as if hatched
	vec3 c = vec3(0.66, 0.15, 0.035);
	float a2 = max(fwidth(heat), 0.015) * 1.4;
	c = mix(c, vec3(0.88, 0.33, 0.07), smoothstep(-a2, a2, heat + 0.02));
	c = mix(c, vec3(0.98, 0.56, 0.16), smoothstep(-a2, a2, heat - 0.20));
	c = mix(c, vec3(1.0, 0.82, 0.40), smoothstep(-a2, a2, heat - 0.40));
	c = mix(c, vec3(1.0, 0.94, 0.70), smoothstep(-a2, a2, heat - 0.56));
	c = mix(c, vec3(1.0, 0.985, 0.90), smoothstep(-a2, a2, heat - 0.76));
	// the pen's edge: at the tips, where a flame is thin and red; its foot melts into the glow of the logs
	float ink = smoothstep(0.30, 0.75, up + 0.10 * n2(p * 14.0 + t));
	float line = mix(smoothstep(0.05, 0.45, n2(vec2(p.y * 15.0 - t * 4.0, p.x * 9.0 + seed))), 1.0, smoothstep(-0.25, 0.20, outer));      // broken on the inner side, whole on the outer
	c = mix(mix(vec3(0.74, 0.20, 0.04), vec3(0.26, 0.045, 0.014), ink), c, max(1.0 - line, smoothstep(0.03, 0.03 + aa + 0.025, d + 0.03 * n2(p * 90.0))));
	c = mix(vec3(0.90, 0.30, 0.05), c, smoothstep(0.01, 0.15, p.y));       // out of the embers
	float a = smoothstep(-aa * 0.5, aa * 0.5, d);
	a *= smoothstep(0.0, 0.05, p.y);
	COLOR = vec4(c, a * mix(0.97, 0.82, clamp(up - 0.55, 0.0, 1.0))) * COLOR.a;
}
