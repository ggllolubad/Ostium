// A figure in the fight's light (2026-11-29), on the CanvasGroup holding its rig. Each light brightens and tints the
// side of the figure that faces it and leaves the far side in shadow, and lays a rim of its colour along the
// silhouette's edge on that side. Away from every light the figure sinks to the room's ambient.
shader_type canvas_item;
render_mode unshaded;

uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform vec4 light_pos[24];
uniform vec4 light_col[24];
uniform int light_count = 0;
uniform float unit_ambient = 0.5;
uniform vec4 ambient_col : source_color = vec4(0.78, 0.8, 0.88, 1.0);
uniform float side = 0.6;      // how much darker the far side is than the lit side
uniform float rim = 1.1;
uniform float flicker = 0.07;
uniform vec2 unit_c = vec2(800.0, 500.0);    // the figure's middle, canvas px
uniform vec2 unit_half = vec2(80.0, 140.0);  // half its width and height, canvas px
// The rigs are painted already shaded, lit from the upper left (the game's key light). Where a fight light comes from
// another side, that painted shading is divided back out before the new light is laid on, so the figure is not lit
// from two directions at once.
uniform vec2 paint_dir = vec2(-0.664, -0.748);   // toward the painted light, screen axes
uniform float baked = 0.4;                        // how strong the painted shading is taken to be
// a relit rig (shaders/rig_lit.gdshader) is already lit by the scene, layer by layer: here it only gets its rim
uniform bool relit = false;
uniform float rim_relit = 0.1;
// a relit figure's back light (Cole, 2026-12-07): the room's main light, set each frame by UiUnit (toward it, screen
// axes; colour times how much of the room's light it is), edging the silhouette on that side
uniform vec2 back_dir = vec2(0.0, -1.0);
uniform vec3 back_col = vec3(0.0);
uniform float back_w = 3.0;    // px

// the room's measured light (scripts/stage_light.gd): the rim from the light behind, the air before the figure, the ground over the shoes
uniform bool stage_on = false;
uniform sampler2D stage_tex : filter_linear, repeat_disable;
uniform sampler2D front_tex : filter_linear, repeat_disable;
uniform vec4 stage_xf = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 stage_y = vec2(30.0, 446.0);
uniform vec2 front_y = vec2(416.0, 428.0);
uniform float feet_room_y = 424.2;
uniform vec3 room_ink = vec3(0.04, 0.035, 0.04);
uniform float room_sat = 0.3;
uniform float rim_px = 3.0;      // canvas px
uniform float rim_k = 1.0;
uniform float body_k = 0.42;
uniform float hem_k = 1.0;
uniform float air_k = 1.0;
uniform float grade_k = 1.0;

varying vec2 world;

vec4 tile(vec2 uv, float i) {
	return textureLod(stage_tex, vec2(uv.x, (i + uv.y) / 8.0), 0.0);
}

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

vec3 to_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 to_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }

void fragment() {
	vec4 c = textureLod(screen_texture, SCREEN_UV, 0.0);
	if (c.a < 0.003) {
		discard;
	}
	c.rgb /= c.a;
	if (stage_on) {
		vec2 rp = stage_xf.xy + world * stage_xf.zw;
		vec2 uv = vec2(rp.x / 1480.0, clamp((rp.y - stage_y.x) / (stage_y.y - stage_y.x), 0.032, 0.968));
		vec4 back = tile(uv, 5.0), lean = tile(uv, 6.0), air = tile(uv, 7.0);
		vec3 kf = tile(uv, 4.0).rgb, kr = tile(uv, 0.0).rgb, kl = tile(uv, 1.0).rgb;
		vec3 o = c.rgb;
		vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));   // one canvas px
		// the whole body is round too: toward the side it ends on it takes that side's light
		float rt = 1.0 - 0.5 * (textureLod(screen_texture, SCREEN_UV + vec2(cpx.x * 8.0, 0.0), 0.0).a + textureLod(screen_texture, SCREEN_UV + vec2(cpx.x * 19.0, 0.0), 0.0).a);
		float lt = 1.0 - 0.5 * (textureLod(screen_texture, SCREEN_UV - vec2(cpx.x * 8.0, 0.0), 0.0).a + textureLod(screen_texture, SCREEN_UV - vec2(cpx.x * 19.0, 0.0), 0.0).a);
		float bt = clamp(rt - lt, -1.0, 1.0);
		vec3 ks = (bt > 0.0 ? kr : kl) / max(kf, vec3(0.02));
		o *= mix(vec3(1.0), clamp(ks, vec3(0.36), vec3(1.4)), body_k * abs(bt));
		// one picture: the ink takes the room's own darkest colour, colours lean a little to its strength of colour
		float l = dot(o, vec3(0.30, 0.55, 0.15));
		o = mix(vec3(l), o, mix(1.0, clamp(0.62 + room_sat * 1.1, 0.7, 1.08), grade_k));
		o = room_ink * grade_k + o * (1.0 - room_ink * grade_k);
		// close to the floor the figure and the ground shade each other
		float hgt = feet_room_y - rp.y;
		o *= mix(0.6, 1.0, smoothstep(-1.0, 20.0, hgt));
		// the light from behind comes round the edge: wide and all round from a great opening, on one side from a lamp
		vec2 px = cpx * rim_px;
		vec2 dirv = vec2(0.0);
		float open = 0.0;
		for (int i = 0; i < 8; i++) {
			float a = float(i) * 0.7853982 + 0.39;
			vec2 q = vec2(cos(a), sin(a));
			float h = 1.0 - textureLod(screen_texture, SCREEN_UV + q * px * (i % 2 == 0 ? 1.0 : 0.5), 0.0).a;
			dirv += q * h;
			open += h;
		}
		open *= 0.125;
		vec2 n = dirv / max(length(dirv), 1e-3);
		float ll = min(length(lean.rg), 1.0);
		float turn = mix(0.36, max(dot(n, lean.rg / max(ll, 1e-3)), 0.0) * 1.5, smoothstep(0.1, 0.75, ll));
		float edge = smoothstep(0.03, 0.5, open) * turn * c.a * smoothstep(0.5, 7.0, hgt);   // none along the soles
		vec3 rl = back.rgb * rim_k / max(1.0, max(back.r, max(back.g, back.b)) / 1.1);
		float rs = max(rl.r, max(rl.g, rl.b));
		o = mix(o, max(rl * (0.6 + 0.6 * o), o), edge * smoothstep(0.12, 0.9, rs));
		// and light from one side, where it is stronger than what faces us, runs along that edge (a fire down the hall)
		vec3 sl = n.x > 0.0 ? kr : kl;
		sl *= 1.5;   // grazing light is strongest
		float more = smoothstep(0.0, 0.4, dot(sl - kf, vec3(0.30, 0.55, 0.15)));
		o = mix(o, max(sl * (0.35 + 0.8 * o), o), smoothstep(0.05, 0.5, open) * abs(n.x) * more * 0.8 * smoothstep(0.5, 7.0, hgt));
		// what the floor throws up, on hems and shins
		o += o * tile(vec2(uv.x, 0.94), 3.0).rgb * hem_k * exp(-max(hgt - 6.0, 0.0) * 0.045) * smoothstep(0.0, 10.0, hgt);
		// the lit air between the eye and the figure
		o = o * (1.0 - air.a * air_k) + air.rgb * air_k;
		// pebbles, snow, mud stand before the shoes
		float fa = 0.0;
		if (rp.y > front_y.x) {
			fa = textureLod(front_tex, vec2(uv.x, min((rp.y - front_y.x) / (front_y.y - front_y.x), 0.97)), 0.0).r;
			fa = smoothstep(0.25, 0.75, fa);
		}
		COLOR = vec4(clamp(o, 0.0, 1.0), c.a * (1.0 - fa));
	} else {
	vec3 lin = to_lin(c.rgb);
	vec2 o = (world - unit_c) / unit_half;
	vec2 nb = o * vec2(1.0, 0.3);
	float pf = dot(nb, normalize(paint_dir * vec2(1.0, 0.55))) / max(length(nb), 0.35);
	float B = mix(1.0 - baked, 1.0 + baked * 0.5, smoothstep(-0.9, 0.9, pf));
	vec3 L = unit_ambient * ambient_col.rgb;
	vec3 rimc = vec3(0.0);
	for (int i = 0; i < light_count; i++) {
		vec2 lp = light_pos[i].xy;
		float rng = max(light_pos[i].z, 1.0);
		// a figure is lit by how near its middle is to the light, not each pixel: the whole body shares one strength
		float d = length((unit_c - lp) * vec2(1.0, 1.25));
		float win = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0);
		float att = light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0));
		float fi = float(i);
		att *= 1.0 + flicker * (light_pos[i].w < 1.5 ? 1.0 : 0.0) * (sin(TIME * 7.3 + fi * 1.7) * 0.5 + sin(TIME * 13.1 + fi * 2.9) * 0.3);
		if (att < 0.002) {
			continue;
		}
		vec2 ld = normalize((lp - unit_c) * vec2(1.0, 0.55) + vec2(0.0001));
		// which way this part of the body faces: across the width mostly, a little up and down
		vec2 n = o * vec2(1.0, 0.3);
		float facing = dot(n, ld) / max(length(n), 0.35);
		float lit = mix(1.0 - side, 1.0 + side * 0.5, smoothstep(-0.9, 0.9, facing));
		// the more this light differs from the painted one, the more of the painted shading it undoes
		float agree = dot(ld, normalize(paint_dir * vec2(1.0, 0.55)));
		float undo = mix(1.0 / B, 1.0, smoothstep(0.3, 0.95, agree));
		L += light_col[i].rgb * att * lit * undo;
		// rim: this pixel is on the silhouette's edge facing the light if the figure ends just beyond it
		// (a relit figure's rim is wider: the lights in the painting stand behind it and edge it in their colour)
		vec2 st = ld * SCREEN_PIXEL_SIZE * (relit ? 2.2 : 1.1);
		float a1 = textureLod(screen_texture, SCREEN_UV + st, 0.0).a;
		float a2 = textureLod(screen_texture, SCREEN_UV + st * 2.0, 0.0).a;
		float edge = clamp(c.a - min(a1, a2) * 1.1, 0.0, 1.0);
		rimc += light_col[i].rgb * min(att, 1.0) * edge;
	}
	vec3 Lc = unit_ambient * ambient_col.rgb + (L - unit_ambient * ambient_col.rgb) / (1.0 + (L - unit_ambient * ambient_col.rgb)) * 0.9;
	vec3 outc = (relit ? lin : lin * Lc * 1.15) + rimc * rim * (relit ? rim_relit : 0.16) * (0.5 + lin * 2.0);
	if (relit && dot(back_col, back_col) > 0.0) {
		vec2 bd = normalize(back_dir) * SCREEN_PIXEL_SIZE;
		float b1 = textureLod(screen_texture, SCREEN_UV + bd * back_w * 0.5, 0.0).a;
		float b2 = textureLod(screen_texture, SCREEN_UV + bd * back_w, 0.0).a;
		float b3 = textureLod(screen_texture, SCREEN_UV + bd * back_w * 1.6, 0.0).a;
		float be = clamp(c.a - min(min(b1, b2), b3) * 1.05, 0.0, 1.0);
		outc += back_col * be * (0.08 + lin * 1.4);
	}
	COLOR = vec4(to_srgb(outc), c.a);
	}
}
