// A Living Ink figure lit by the scene it stands in (Cole, 2026-12-07), on a BoneRig drawn from relit layers: each
// layer is its flat colour (TEXTURE) with a shading map beside it (NORMAL_TEXTURE, tools/art/import_living_ink.py
// shade_map) that says how lit each pixel is when the light comes from the right or left (R), from below or above (G),
// and on average (B), hatching and the parts' shadows on one another included. Every light in the scene is laid on
// from its own direction at each pixel, so a candle at the figure's feet lights it from below, a window behind rims it,
// and a figure between two fires is lit from both sides. With no scene lights (menus, previews) the figure takes the
// painted look's key light from the upper left.
shader_type canvas_item;
render_mode unshaded;

uniform vec4 light_pos[24];   // canvas px, range, kind
uniform vec4 light_col[24];   // colour, intensity
uniform int light_count = 0;
uniform bool use_scene = false;
uniform float unit_ambient = 0.5;
uniform vec4 ambient_col : source_color = vec4(0.78, 0.8, 0.88, 1.0);
uniform float flicker = 0.07;
uniform float relief = 1.0;                  // how strongly the shading map turns toward and away from a light (form)
uniform float back_k = 1.0;                  // how much of a room light (kinds 0-4: in the painting, behind the figures) reaches the side we see
uniform float tint = 1.0;                    // how much of the lights' colour the figure takes (1 all; less keeps its own colours)
uniform float soft = 1.0;                    // how hard bright light is rolled off (1: the fight's; lower keeps more of a lamp's contrast)
uniform float light_height = 180.0;          // how far in front of the figures the scene's lights stand, canvas px
uniform vec2 key_dir = vec2(-0.6, -0.8);     // the painted look's light, toward it, screen axes
uniform float key_side = 0.85;               // how far round to the side the painted key light stands (0 front, 1 side)

// the room's measured light (scripts/stage_light.gd): four small tiles, read at this pixel's own place on the fighters' plane
#include "res://shaders/stage_light.gdshaderinc"
uniform vec4 stage_xf = vec4(0.0, 0.0, 1.0, 1.0);   // canvas px -> the painting's units: offset, scale
uniform vec2 stage_y = vec2(30.0, 446.0);
uniform float side_p = 1.15;                 // how soon a form that turns away from us takes its own side's light (2: a smooth cylinder)
uniform float expo = 1.32;

varying vec2 world;
varying float flick;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	flick = sin(TIME * 7.3) * 0.5 + sin(TIME * 13.1 + 1.0) * 0.3 + sin(TIME * 2.3) * 0.2;
}

vec3 to_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 to_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }

void fragment() {
	vec4 alb = texture(TEXTURE, UV);
	if (alb.a < 0.003) {
		discard;
	}
	vec3 sm = texture(NORMAL_TEXTURE, UV).rgb;
	float sx = (sm.r - 0.5) * 2.0, sy = (sm.g - 0.5) * 2.0, m = sm.b * 1.5;
	// screen directions into this layer's own texture axes (a bone turns, a figure faces left: the map turns with it)
	vec2 ux = dFdx(UV) / TEXTURE_PIXEL_SIZE, uy = dFdy(UV) / TEXTURE_PIXEL_SIZE;
	vec3 lin = to_lin(alb.rgb);
	vec3 L;
	if (stage_on) {
		vec2 rp = stage_xf.xy + world * stage_xf.zw;
		vec2 uv = vec2(rp.x / 1480.0, clamp((rp.y - stage_y.x) / (stage_y.y - stage_y.x), 0.032, 0.968));
		// the layer's own axes against the screen's, both ways, scale taken out
		vec2 ax = normalize(vec2(ux.x, uy.x) + vec2(1e-6, 0.0)), ay = normalize(vec2(ux.y, uy.y) + vec2(0.0, 1e-6));
		float gx = sx * ax.x + sy * ay.x, gy = sx * ax.y + sy * ay.y;   // the map's slopes turned to screen axes
		if (stage_flip) {
			gx = -gx;
			uv.x = 1.0 - uv.x;
		}
		// each pixel takes the light of the sides it is turned to, and no other: what turns from the light falls into the room's shade
		vec2 g = clamp(vec2(gx, gy) * relief, -1.0, 1.0), w = pow(abs(g), vec2(side_p));
		float ws = w.x + w.y;
		w *= min(1.0, 0.82 / max(ws, 1e-3));
		vec3 K = tile(uv, 4.0).rgb * (1.0 - w.x - w.y) + tile(uv, g.x > 0.0 ? 0.0 : 1.0).rgb * w.x + tile(uv, g.y > 0.0 ? 3.0 : 2.0).rgb * w.y;
		float warm = clamp((K.r - K.b) / max(K.r, 1e-3) * 2.0 - 0.7, 0.0, 1.0);
		K *= mix(1.0, m, 0.6) * expo * (1.0 + 0.06 * flick * warm);
		// steam, smoke, spray: thin things scatter the light of all sides, nearly without its colour (a dark yellow reads as green)
		float thin = (1.0 - smoothstep(0.45, 0.85, alb.a)) * (1.0 - smoothstep(0.12, 0.3, max(alb.r, max(alb.g, alb.b)) - min(alb.r, min(alb.g, alb.b))));
		K = mix(K, vec3(dot(K, vec3(0.30, 0.55, 0.15))) * vec3(1.06, 0.99, 0.92), thin * 0.75);
		vec3 c = alb.rgb * K;
		// what burns by itself (a candle's flame, embers) is not dimmed by the room
		float glow = smoothstep(0.84, 0.95, alb.r) * smoothstep(0.4, 0.62, alb.r - alb.b) * smoothstep(0.1, 0.3, alb.g - alb.b);
		glow = max(glow, (1.0 - smoothstep(0.25, 0.6, alb.a)) * smoothstep(0.55, 0.8, alb.r) * smoothstep(0.1, 0.3, alb.r - alb.b));   // its halo
		c = mix(c, alb.rgb, glow);
		c = mix(c, 1.0 - 0.3 * exp(-(c - 0.7) / 0.3), step(0.7, c));   // the brightest roll off, never clip
		if (light_count > 0) {   // what flies through the fight lights them on top (RoomLight fx, kind 5)
			vec3 F = vec3(0.0);
			for (int i = 0; i < light_count; i++) {
				vec2 lp = light_pos[i].xy;
				float rng = max(light_pos[i].z, 1.0);
				float d = length((world - lp) * vec2(1.0, 1.25));
				float win = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0);
				float att = light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0));
				if (abs(att) < 0.002) {
					continue;
				}
				vec3 l3 = normalize(vec3(lp - world, light_pos[i].w > 5.5 ? 46.0 : light_height));      // kind 6: held close, or on the body itself
				float S = mix(1.0, m + relief * (gx * l3.x + gy * l3.y) / max(length(l3.xy), 1e-4), length(l3.xy));
				F += light_col[i].rgb * att * max(S, 0.1);
			}
			c = to_srgb(max(to_lin(c) + (F.r + F.g + F.b < 0.0 ? to_lin(c) * max(F, vec3(-0.9)) : lin * F / (1.0 + 0.4 * F)), 0.0));      // (the void takes light: less than nothing)
		}
		COLOR = vec4(c, alb.a);
	} else if (!use_scene || light_count == 0) {
		vec2 kt = normalize(ux * key_dir.x + uy * key_dir.y + vec2(1e-5));
		float S = max(mix(1.0, m + sx * kt.x + sy * kt.y, key_side), 0.14);   // a sleeve turned right away is dark, never a black hole
		COLOR = vec4(to_srgb(lin * S), alb.a);
	} else {
		vec3 amb = unit_ambient * ambient_col.rgb * m;
		L = amb;
		for (int i = 0; i < light_count; i++) {
			vec2 lp = light_pos[i].xy;
			float rng = max(light_pos[i].z, 1.0);
			float d = length((world - lp) * vec2(1.0, 1.25));
			float win = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0);
			float att = light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0));
			float fi = float(i);
			att *= 1.0 + flicker * (light_pos[i].w < 1.5 ? 1.0 : 0.0) * (sin(TIME * 7.3 + fi * 1.7) * 0.5 + sin(TIME * 13.1 + fi * 2.9) * 0.3);
			if (att < 0.002) {
				continue;
			}
			vec3 l3 = normalize(vec3(lp - world, light_height));
			vec2 lt = ux * l3.x + uy * l3.y;
			float side = length(l3.xy);
			lt = lt / max(length(lt), 1e-5);
			float S = mix(1.0, m + relief * (sx * lt.x + sy * lt.y), side);
			L += light_col[i].rgb * att * max(S, 0.1) * (light_pos[i].w < 4.5 ? back_k : 1.0);
		}
		vec3 Lc = amb + (L - amb) / (1.0 + soft * (L - amb)) * 0.9;
		Lc = mix(vec3(dot(Lc, vec3(0.2126, 0.7152, 0.0722))), Lc, tint);
		COLOR = vec4(to_srgb(lin * Lc * 1.15), alb.a);
	}
}
