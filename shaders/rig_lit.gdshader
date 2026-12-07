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

varying vec2 world;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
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
	if (!use_scene || light_count == 0) {
		vec2 kt = normalize(ux * key_dir.x + uy * key_dir.y + vec2(1e-5));
		float S = mix(1.0, m + sx * kt.x + sy * kt.y, key_side);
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
			L += light_col[i].rgb * att * max(S, 0.0) * (light_pos[i].w < 4.5 ? back_k : 1.0);
		}
		vec3 Lc = amb + (L - amb) / (1.0 + soft * (L - amb)) * 0.9;
		Lc = mix(vec3(dot(Lc, vec3(0.2126, 0.7152, 0.0722))), Lc, tint);
		COLOR = vec4(to_srgb(lin * Lc * 1.15), alb.a);
	}
}
