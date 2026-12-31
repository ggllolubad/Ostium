// What an effect needs to stand in the room and not on top of it (2026-12-30; Cole: "ingrained in the world instead of pasted on top"): the measured light of the
// place it is in (the same six sides every figure takes, shaders/stage_light.gdshaderinc), and the light the fight's other effects throw on it.
#include "res://shaders/stage_light.gdshaderinc"
uniform vec4 light_pos[24];
uniform vec4 light_col[24];
uniform int light_count = 0;
uniform vec4 stage_xf = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 stage_y = vec2(30.0, 446.0);

vec2 stage_uv(vec2 w) {
	vec2 rp = stage_xf.xy + w * stage_xf.zw;
	return vec2(clamp(rp.x / 1480.0, 0.0, 1.0), clamp((rp.y - stage_y.x) / (stage_y.y - stage_y.x), 0.032, 0.968));
}
vec3 side_of(vec2 suv, int i) { return stage_on ? tile(suv, float(i)).rgb : (i == 2 ? vec3(1.0) : vec3(0.62)); }      // right, left, above, below, toward us, behind
vec3 thrown_on(vec2 w, vec3 n, float skip) {      // light of the effects round it; `skip`: none from its own
	vec3 F = vec3(0.0);
	for (int i = 0; i < light_count; i++) {
		if (light_pos[i].w < 4.5 && stage_on) { continue; }
		vec2 d2 = light_pos[i].xy - w;
		float rng = max(light_pos[i].z, 1.0), d = length(d2);
		if (d > rng || d < skip) { continue; }
		float win = pow(1.0 - pow(d / rng, 4.0), 2.0);
		F += light_col[i].rgb * light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0)) * (0.35 + 0.65 * max(dot(n, normalize(vec3(d2, 90.0))), 0.0));
	}
	return F;
}
float fhash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fnoise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(fhash(i), fhash(i + vec2(1.0, 0.0)), f.x), mix(fhash(i + vec2(0.0, 1.0)), fhash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float ffbm(vec2 p) { return fnoise(p) * 0.55 + fnoise(p * 2.03 + 5.0) * 0.3 + fnoise(p * 4.1 + 9.0) * 0.15; }
