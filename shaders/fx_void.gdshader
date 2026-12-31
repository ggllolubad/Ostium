// The void: a place where light goes in. The room is drawn round it as it is round a great weight (every line near it bends in and is seen twice), a thin ring of the light that
// only just gets away, and dust going round and down. It lights nothing; it takes light from what is near.
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform float clock = 0.0;
uniform float size = 15.0;         // radius of the dark, in own px
uniform float fade = 1.0;
uniform vec2 box = vec2(200.0, 200.0);
uniform vec2 root = vec2(100.0, 100.0);
uniform float dust = 1.0;
uniform float tip = 0.34;          // how the ring of dust lies: 1 full on, 0 edge on
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = UV * box - root; p.y = -p.y;
	float far = min(box.x, box.y) * 0.5;
	float R = size * (1.0 + 0.03 * sin(clock * 5.3) + 0.02 * sin(clock * 11.7)), r = length(p);
	float reach = smoothstep(far, far * 0.55, r);
	if (reach <= 0.0) { discard; }
	vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));
	float px = length(vec2(dFdx(world.x), dFdy(world.y))) / max(length(vec2(dFdx(UV.x) * box.x, dFdy(UV.y) * box.y)), 1e-5);
	vec2 dir = p / max(r, 0.001);
	float pull = R * R * 2.6 / max(r, R * 0.6) * reach;      // light passing at r comes from r - pull
	float tw = 0.55 * R / max(r, R) * reach;
	vec2 q = dir * (r - pull); q = vec2(q.x * cos(tw) - q.y * sin(tw), q.x * sin(tw) + q.y * cos(tw));
	vec3 c = textureLod(screen_texture, SCREEN_UV + vec2(q.x - p.x, -(q.y - p.y)) * px * cpx, 0.0).rgb;
	float near = exp(-(r - R) / (R * 0.95));
	c *= 1.0 - 0.72 * clamp(near, 0.0, 1.0) * reach;                     // it takes the light round it
	c = mix(c, c * vec3(0.80, 0.70, 1.12), clamp(near * 1.4, 0.0, 1.0) * reach);
	// dust going round it, faster nearer in; before it below, behind it above, and the far side lifted over the top as it is seen bent
	float s2 = tip * tip; float ringr = length(vec2(p.x, p.y / tip));
	float a = atan(p.y / tip, p.x);
	float band = smoothstep(R * 1.35, R * 1.7, ringr) * smoothstep(R * 3.3, R * 1.9, ringr);
	float spin = a * 1.6 - clock * 9.0 * pow(R * 1.6 / max(ringr, R), 1.5) + ringr * 0.10;
	float gr = pow(ffbm(vec2(cos(spin), sin(spin)) * 2.2 + ringr * 0.16), 2.0) * 2.4;
	float beam = 0.55 + 0.75 * smoothstep(-1.0, 1.0, -p.x / max(ringr, 1.0));      // the side coming toward us is brighter
	float front = step(p.y, 0.0);
	vec3 hot = mix(vec3(0.34, 0.12, 0.62), vec3(0.93, 0.80, 1.0), smoothstep(R * 2.6, R * 1.45, ringr));
	float disk = band * gr * beam * dust;
	float dark = smoothstep(R + 0.7, R - 0.7, r);
	float halo_r = abs(r - R * 1.30); float halo = exp(-halo_r * halo_r / (R * R * 0.012)) * (0.35 + 0.65 * ffbm(vec2(atan(p.y, p.x) * 2.0 - clock * 3.0, 3.0))) * smoothstep(-0.35 * R, 0.6 * R, p.y + R * 0.4) * dust;
	c += hot * halo * 0.40;
	c += hot * disk * 0.36 * (1.0 - front);
	float thin = r - R * 1.045; c += vec3(0.88, 0.76, 1.0) * exp(-thin * thin / 0.45) * (0.45 + 0.4 * dir.y);
	c = mix(c, vec3(0.004, 0.002, 0.010), dark);
	c += hot * disk * 0.48 * front;
	COLOR = vec4(clamp(c, 0.0, 1.0), reach * fade * COLOR.a);
}
