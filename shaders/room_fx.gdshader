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

varying float row;

#include "res://shaders/room_move.gdshaderinc"

varying vec2 world;
varying vec4 vcol;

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
	return light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0));
}

void fragment() {
	vec4 a = texture(TEXTURE, UV);
	if (move_on) {
		a.rgb = room_move(a.rgb, textureLod(TEXTURE, UV, 5.0).rgb, vec2(UV.x * 1480.0, mix(rows.x, rows.y, UV.y)));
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
