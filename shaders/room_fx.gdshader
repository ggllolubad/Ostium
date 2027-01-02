// The painted fight room answering the fight's light (Cole, 2026-12-07: keep the painted rooms, let the lights act on
// them). The room keeps its painted look; on top of it the effects' lights (RoomLight fx, kind 5: a bolt in flight, an
// element bursting, the Elementalist's held course, sparks off a blow) brighten the walls and floor they pass in their
// own colour, and the fires the painting holds (kind 1) flicker a little on what is near them. The room's other lights
// (sky, windows, candles read off the painting) are already in the painting and add nothing here.
shader_type canvas_item;
render_mode unshaded;

uniform vec4 light_pos[24];    // x, y (canvas px), range (px), kind (1 fire, 5 an effect's light; others ignored)
uniform vec4 light_col[24];    // rgb, intensity
uniform int light_count = 0;
uniform float depth_k = 1.0;   // the far layer takes a little less of an effect's light than the midground
uniform float fx_gain = 0.95;
uniform float fire_flicker = 0.06;
uniform vec2 fade = vec2(0.0);   // from clear to full over these rows of the layer's own px (0, 0: no fade): where one layer runs into the next

uniform bool deep_on = false;    // how far off each point is, is known (room_move.gdshaderinc, move_map a): a flame in a hand does not light the sky, nor a cliff thirty metres away

// a wheel in the painting that turns (tools/art/room_wheel.py): the model drew it for each step of the way, all on one sheet, its alpha where sky shows between
uniform bool wheel_on = false;
uniform sampler2D wheel : filter_linear, repeat_disable;
uniform vec4 wheel_at = vec4(0.0);       // x, y, wide, high: the painting's units
uniform vec4 wheel_how = vec4(1.0);      // pictures across, down, how many, which of them is the painted one
uniform float wheel_now = 0.0;           // which of them it stands at (between two: both)

// cloth that ripples (tools/art/room_cloth.py): the model drew it at so many places of one wave's way, all on one sheet
uniform bool cloth_on = false;
uniform sampler2D cloth : filter_linear, repeat_disable;
uniform vec4 cloth_at = vec4(0.0);       // x, y, wide, high: the painting's units
uniform vec4 cloth_how = vec4(1.0);      // pictures across, down, how many, seconds a wave
uniform float cloth_cut[12];             // where one length ends and the next begins, shares of the width
uniform int cloth_cuts = 0;
uniform float cloth_now = 0.0;

varying float row;

#include "res://shaders/room_move.gdshaderinc"
#include "res://shaders/room_sky.gdshaderinc"

varying vec2 world;
varying vec4 vcol;

vec4 wheel_pic(vec2 q, float i) { vec4 p = textureLod(wheel, (vec2(mod(i, wheel_how.x), floor(i / wheel_how.x)) + q) / wheel_how.xy, 0.0); return vec4(p.rgb, clamp((p.a * 255.0 - 64.0) / 191.0, 0.0, 1.0)); }      // its alpha runs from 64 up: below 20 the import paints over the colour
vec3 wheel_turned(vec3 c, vec2 rp) {
	vec2 q = (rp - wheel_at.xy) / wheel_at.zw, e = min(q, 1.0 - q) * wheel_at.zw;      // units to the edge of its sheet
	if (min(e.x, e.y) < 0.6) { return c; }
	float i = clamp(wheel_now, 0.0, wheel_how.z - 1.001);
	vec4 a = mix(wheel_pic(q, floor(i)), wheel_pic(q, floor(i) + 1.0), fract(i));
	if (sky_on) { a.rgb = room_sky(a.rgb, rp, a.a); }      // (between its spokes the same clouds go by)
	return mix(c, a.rgb, smoothstep(0.6, 3.6, min(e.x, e.y)));
}

vec3 cloth_pic(vec2 q, float i) { return textureLod(cloth, (vec2(mod(i, cloth_how.x), floor(i / cloth_how.x)) + q) / cloth_how.xy, 0.0).rgb; }
vec3 cloth_moved(vec3 c, vec2 rp) {
	vec2 q = (rp - cloth_at.xy) / cloth_at.zw, e = min(q, 1.0 - q) * cloth_at.zw;
	if (min(e.x, e.y) < 0.6) { return c; }
	float id = 0.0; for (int k = 0; k < cloth_cuts; k++) { id += step(cloth_cut[k], q.x); }
	// each length at its own place on the way and at its own pace, now a little faster, now a little slower, as the air comes
	float u = cloth_now / cloth_how.w, i = fract(u * (0.84 + 0.32 * chance(vec2(id, 5.0))) + chance(vec2(id, 9.0)) + 0.16 * sin(u * 1.3 + id * 1.9) + 0.07 * sin(u * 3.1 + id * 4.0)) * cloth_how.z, a = floor(i);
	return mix(c, mix(cloth_pic(q, a), cloth_pic(q, mod(a + 1.0, cloth_how.z)), i - a), smoothstep(0.6, 3.6, min(e.x, e.y)));
}

// The burns that the lightning left on the hive's towers (2027-01-01): painted white-violet, they stood there as lightning that never flickers. Now they are burns, dull as embers, and the charge that is left
// in them runs along a branch now and then and is gone. The drawing stays as it is; only how brightly its own lines shine changes.
uniform float scars = 0.0;
uniform float scar_now = 0.0;
uniform vec3 scar_not[3];      // places that only look like one: x, y, how wide
float slow(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(chance(i), chance(i + vec2(1.0, 0.0)), f.x), mix(chance(i + vec2(0.0, 1.0)), chance(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 scarred(vec3 c, vec3 round_, vec2 rp) {
	float own = (c.b - c.g) - (round_.b - round_.g), line = smoothstep(0.045, 0.13, own) * smoothstep(0.075, 0.13, c.b - c.g) * smoothstep(0.10, 0.25, c.b); if (deep_on) { line *= step(textureLod(move_map, rp / vec2(1480.0, 624.0), 0.0).a, 0.82); }      // (nothing farther off than 40 m: a breach in the wall showed the storm beyond, and it was taken for a burn)
	if (sky_on && rp.y < 478.0) { line *= 1.0 - smoothstep(0.02, 0.25, textureLod(sky_mask, rp / vec2(1480.0, 480.0), 0.0).r); } if (line < 0.01) { return c; }
	for (int i = 0; i < 3; i++) { line *= smoothstep(0.7, 1.0, distance(rp, scar_not[i].xy) / max(scar_not[i].z, 0.01)); }
	float spark_ = 0.0;
	for (int i = 0; i < 4; i++) {      // four of them on the way, each in its own time and elsewhere the next time
		float t = scar_now * (0.26 + 0.06 * float(i)) + 0.37 * float(i), k = floor(t), f = fract(t) / 0.55; if (f > 1.0) { continue; }
		float n = 0.65 * slow(rp / 46.0 + vec2(k * 17.3, float(i) * 9.1)) + 0.35 * slow(rp / 15.0 + vec2(float(i) * 5.0, k * 3.7)), at = mix(0.12, 0.88, f);
		spark_ = max(spark_, (n < at ? smoothstep(0.20, 0.0, at - n) : smoothstep(0.03, 0.0, n - at)) * smoothstep(0.0, 0.15, f) * smoothstep(1.0, 0.8, f) * step(0.35, slow(rp / 130.0 + vec2(k * 7.9, float(i) * 3.3))) * (0.72 + 0.28 * chance(vec2(floor(scar_now * 16.0), float(i) + k))));
	}
	vec3 ember = mix(round_, c, 0.30) * vec3(0.92, 0.84, 1.0);
	return mix(c, mix(ember, max(c, vec3(0.80, 0.73, 1.0)), spark_ * smoothstep(0.07, 0.16, own)), line * scars);
}

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	vcol = COLOR;
	row = VERTEX.y;
}

vec3 to_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 to_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }

float reach(int i, vec2 p) {
	vec2 lp = light_pos[i].xy;
	float rng = max(light_pos[i].z, 1.0);
	float d = length((p - lp) * vec2(1.0, 1.25));
	float win = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0);
	// (what takes light: the wall's light comes a picture or two after the thing that throws it, and a black disc stood where the void had been, 2027-01-01)
	return (light_col[i].w < 0.0 ? light_col[i].w * 0.42 : light_col[i].w) * win / (1.0 + pow(d / (rng * 0.3), 2.0));
}

void fragment() {
	vec4 a = texture(TEXTURE, UV);
	if (sky_on) {
		a.rgb = room_sky(a.rgb, vec2(UV.x * 1480.0, mix(rows.x, rows.y, UV.y)), -1.0);
	}
	if (wheel_on) {
		a.rgb = wheel_turned(a.rgb, vec2(UV.x * 1480.0, mix(rows.x, rows.y, UV.y)));
	}
	if (cloth_on) {
		a.rgb = cloth_moved(a.rgb, vec2(UV.x * 1480.0, mix(rows.x, rows.y, UV.y)));
	}
	if (move_on) {
		a.rgb = room_move(a.rgb, textureLod(TEXTURE, UV, 5.0).rgb, vec2(UV.x * 1480.0, mix(rows.x, rows.y, UV.y)));
	}
	if (scars > 0.0) {
		a.rgb = scarred(a.rgb, textureLod(TEXTURE, UV, 5.0).rgb, vec2(UV.x * 1480.0, mix(rows.x, rows.y, UV.y)));
	}
	a *= vcol;
	vec3 lin = to_lin(a.rgb);
	vec3 add = vec3(0.0);
	float fl = 0.0;
	for (int i = 0; i < light_count; i++) {
		float kind = light_pos[i].w;
		if (kind > 4.5) {
			add += light_col[i].rgb * reach(i, world);
		} else if (kind > 0.5 && kind < 1.5) {
			float fi = float(i);
			fl += min(reach(i, world), 1.0) * (sin(TIME * 7.3 + fi * 1.7) * 0.5 + sin(TIME * 13.1 + fi * 2.9) * 0.3 + sin(TIME * 2.3 + fi * 0.7) * 0.2);
		}
	}
	add *= depth_k * fx_gain;
	if (deep_on) {
		float z = 2.0 * pow(2.0, texture(move_map, vec2(UV.x, mix(rows.x, rows.y, UV.y) / 624.0)).a * 5.3);
		add *= mix(0.06, 1.0, smoothstep(30.0, 11.0, z));
	}
	float day = dot(a.rgb, vec3(0.30, 0.55, 0.15));
	add *= 1.0 - 0.82 * smoothstep(0.42, 0.85, day);      // daylight far off is brighter than any fire in here: it does not change
	// lit like the painted surface would be: the effect's colour times the paint, plus a little of it in the air
	vec3 o = lin * (1.0 + fire_flicker * fl) * (1.0 + min(add, vec3(0.0)) * 1.4) + lin * max(add, vec3(0.0)) * 2.6 + max(add, vec3(0.0)) * 0.03;
	if (fade.x != fade.y) {
		float f = clamp((row - fade.x) / (fade.y - fade.x), 0.0, 1.0);
		a.a *= f * f * (3.0 - 2.0 * f);
	}
	COLOR = vec4(to_srgb(o), a.a);
}
