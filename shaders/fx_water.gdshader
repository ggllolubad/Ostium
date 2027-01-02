// Water out of a real simulation (tools/fx/water_sim.py): R, G which way its surface leans, B how thick, A where it is. Clear water has no colour to speak of: what is seen
// is the room behind it, darker for what it is deep; the light of the room on its shoulders; white where it is torn small; and the ink line everything in this world has about it.
// What stands behind it is not bent (2027-01-01: bent, every inked line behind it became a ring of agate, and Cole wants no drawing bent). Venom is the same with a colour that eats the light.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D tex : filter_linear, repeat_disable;
uniform vec2 grid = vec2(6.0, 5.0);
uniform float frames = 30.0;
uniform float frame = 0.0;
uniform float fade = 1.0;
uniform float stop_y = 1e6;        // the floor under it, on the canvas: nothing of it is seen lower
uniform float thin = 0.0;          // 0 to 1: only the middle of each strand is drawn: threads and sheets, not sausages (blood)
uniform float turn = 0.0;          // how far the picture is turned on the screen, so its light is not turned with it
uniform float flip = 1.0;
uniform float flip_y = 1.0;
uniform vec3 eats = vec3(0.95, 0.34, 0.22);      // how much of each colour a depth of it keeps
uniform vec4 milk : source_color = vec4(0.72, 0.86, 0.88, 0.16);      // what floats in it, and how much
uniform float smooth_ = 1.0;       // venom is thick: its skin is smoother
uniform float bend = 24.0;         // how much what is behind it blurs, px
uniform vec4 ink_ = vec4(0.05, 0.13, 0.14, 0.8);      // the line about it
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec4 cell(vec2 uv, float f) {
	f = clamp(f, 0.0, frames - 1.0);
	vec2 px = 0.75 / vec2(textureSize(tex, 0)) * grid;
	uv = clamp(uv, px, 1.0 - px);
	return textureLod(tex, (vec2(mod(f, grid.x), floor(f / grid.x)) + uv) / grid, 0.0);
}
void fragment() {
	vec4 s = cell(UV, floor(frame));
	vec2 fp = vec2(abs(dFdx(UV.x)) + abs(dFdy(UV.x)), abs(dFdx(UV.y)) + abs(dFdy(UV.y)));
	if (max(fp.x * float(textureSize(tex, 0).x) / grid.x, fp.y * float(textureSize(tex, 0).y) / grid.y) > 1.8) {      // drawn much smaller than it is: looked at in nine places, or a small drop turns to white grit
		s = vec4(0.0);
		for (int i = 0; i < 9; i++) { s += cell(UV + (vec2(float(i % 3), float(i / 3)) - 1.0) * fp * 0.33, floor(frame)) / 9.0; }
	}
	// what flew out of the simulation's box thins before the box ends: it was cut off in a straight line (2026-12-31)
	float in_box = smoothstep(0.0, 0.07, UV.x) * smoothstep(0.0, 0.07, 1.0 - UV.x) * smoothstep(0.0, 0.06, UV.y) * smoothstep(0.0, 0.03, 1.0 - UV.y);
	s.a = clamp((s.a - 0.62 * thin) / (1.0 - 0.62 * thin), 0.0, 1.0); s.b *= 1.0 - 0.45 * thin;
	float a = smoothstep(0.10, 0.60, s.a) * in_box * fade * smoothstep(stop_y + 4.0, stop_y - 10.0, world.y + 9.0 * (fnoise(vec2(world.x * 0.06, 2.0)) - 0.5));      // (an edge, not a glow)
	if (a < 0.01) { discard; }
	vec2 wd_ = 5.0 / vec2(textureSize(tex, 0)) * grid; float mass = 0.0;      // is this part of a body of it, or spray
	for (int i = 0; i < 4; i++) { mass += cell(UV + vec2(i < 2 ? 1.0 : -1.0, (i & 1) == 0 ? 1.0 : -1.0) * wd_, floor(frame)).a * 0.25; }
	mass = smoothstep(0.25, 0.85, mass);
	vec2 n = (s.rg - 0.5) * 2.0;
	n *= vec2(flip, flip_y);
	n = vec2(n.x * cos(turn) - n.y * sin(turn), n.x * sin(turn) + n.y * cos(turn));
	n *= smooth_;
	float nz = sqrt(max(1.0 - dot(n, n), 0.03));
	vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));
	vec3 back = textureLod(screen_texture, SCREEN_UV, 0.0).rgb;      // (as it is: blurred, a shirt behind it looked smeared)
	vec2 suv = stage_uv(world);
	vec3 up = side_of(suv, 2), rt = side_of(suv, 0), lt = side_of(suv, 1), fr = side_of(suv, 4), bk = side_of(suv, 5);
	vec3 round_ = (up * clamp(0.5 - n.y * 0.7, 0.0, 1.0) + (n.x > 0.0 ? rt : lt) * abs(n.x) + fr * nz * 0.4) * 0.75;
	vec3 T = thrown_on(world, vec3(n, nz), 0.0);
	vec3 c = back * exp(-eats * s.b * 1.6);
	float torn = (1.0 - s.b) * (1.0 - nz) ;                       // small and steep: it scatters
	c = mix(c, milk.rgb * (round_ + T), clamp(milk.a * (0.5 + s.b * 1.6) + torn * 0.42 * smooth_, 0.0, 0.97));
	float F = 0.03 + 0.97 * pow(1.0 - nz, 4.0);
	c += (round_ * 0.8 + bk * 0.35) * F * 0.6;
	// the glint of whatever is brightest: overhead, on the side the light comes from, and each thing that flashes
	vec3 lean = vec3(stage_on ? tile(suv, 6.0).rg : vec2(-0.3, -0.5), 0.0);
	vec3 h1 = normalize(normalize(vec3(lean.x * 0.8 + 0.12, -0.85, 0.45)) + vec3(0.0, 0.0, 1.0));
	c += (up * 0.9 + bk * 0.4) * pow(max(dot(vec3(n, nz), h1), 0.0), 60.0) * mix(0.35, 1.1, mass) * (0.25 + 1.05 * smoothstep(0.32, 0.70, fnoise(world * 0.028 + 3.0))) * smooth_ * smooth_ * smooth_;
	c += T * pow(1.0 - nz, 2.0) * 0.5;
	// the ink about it: where it ends, as wide on the screen whatever its size; deeper below than above, where the light comes from
	float wd = max(fwidth(s.a), 0.004), rim = smoothstep(3.2, 0.9, (s.a - 0.40) / wd) * smoothstep(-0.4, 1.0, (s.a - 0.16) / wd);
	c = mix(c, ink_.rgb * (0.35 + 0.65 * back), rim * ink_.a * (0.55 + 0.45 * smoothstep(-0.5, 0.5, n.y)) * mix(0.22, 1.0, mass) * mix(0.45, 1.0, smoothstep(0.03, 0.22, s.b)));      // (a line round every drop was frogspawn)
	COLOR = vec4(clamp(c, 0.0, 1.0), a * COLOR.a);
}
