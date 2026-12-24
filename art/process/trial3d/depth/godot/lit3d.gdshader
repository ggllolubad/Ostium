// A Living Ink figure with a hidden depth (trial, 2026-12-23). Each layer is its colour and ink with the painted light taken out (TEXTURE) and
// beside it (NORMAL_TEXTURE) the way its surface faces (rg), its height over the layer's own net (b) and the pen's hatching (a). The light is laid
// on in the drawing's own five tones, edge for edge as the pen does it, so they move with the light and stay ink; hatching comes out in the shade only.
shader_type canvas_item;
render_mode unshaded;
#include "res://depth3d/space.gdshaderinc"
#include "res://shaders/stage_light.gdshaderinc"
uniform sampler2D depth_tex : filter_nearest, repeat_disable;
uniform vec4 light_pos[24];
uniform vec4 light_col[24];
uniform int light_count = 0;
uniform float light_height = 180.0;
uniform vec4 stage_xf = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 stage_y = vec2(30.0, 446.0);
uniform vec2 key_dir = vec2(-0.6, -0.8);     // no room: the painted look's light
uniform float expo = 1.18;
uniform float shade_k = 1.0;                 // how strong the parts' own shadows are
uniform int show = 0;

varying vec2 world;
varying vec3 rp3;       // where this point is: the grid, turned
varying float flick;
varying float plain;

void vertex() {
	vec2 w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy, r = to_rig(w);
	plain = CUSTOM0.y;
	rp3 = turned(vec3(r, CUSTOM0.x));
	if (plain > 0.5) { rp3 = vec3(r, 0.0); }
	vec2 dw = to_canvas(rp3.xy - r);
	VERTEX += inverse(mat2(MODEL_MATRIX[0].xy, MODEL_MATRIX[1].xy)) * dw;
	world = w + dw;
	flick = sin(TIME * 7.3) * 0.5 + sin(TIME * 13.1 + 1.0) * 0.3 + sin(TIME * 2.3) * 0.2;
}

vec3 to_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 to_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }

float depth_at(vec2 g) {
	vec4 d = textureLod(depth_tex, (g - view_rect.xy) / view_rect.zw, 0.0);
	return d.a < 0.5 ? -9999.0 : (d.r * 255.0 + d.g) / 255.0 * 2.0 * Z0 - Z0;
}
// how much of a light standing toward l (rig axes, y down, z to us) reaches p past the figure's own parts
float reach(vec3 p, vec3 l) {
	float side = max(length(l.xy), 0.05), up = l.z / side, t = 2.0, t0 = 0.0;
	vec2 d = l.xy / side;
	for (int i = 0; i < 24; i++) {
		float over = depth_at(p.xy + d * t) - p.z - up * t;
		if (over > 2.6 && over < 170.0) {   // found: feel back for the edge of it, so that the shadow grows evenly and not in steps
			float t1 = t;
			for (int k = 0; k < 4; k++) {
				float tm = 0.5 * (t0 + t1), o = depth_at(p.xy + d * tm) - p.z - up * tm;
				if (o > 2.6 && o < 170.0) { t1 = tm; over = o; } else { t0 = tm; }
			}
			// a part close over this one throws an edge, one far before it only takes some of the light
			return 1.0 - (1.0 - smoothstep(30.0, 85.0, t1)) * (1.0 - 0.55 * smoothstep(25.0, 120.0, up * t1));
		}
		t0 = t;
		t += clamp(t * 0.18, 1.2, 4.6);
	}
	return 1.0;
}
// the hollow places between the parts: what stands out round this point keeps the room's light from it
float hollow(vec3 p) {
	float o = 0.0;
	for (int i = 0; i < 20; i++) {
		float a = float(i) * 2.399963, k = sqrt((float(i) + 0.7) / 20.0);
		float h = depth_at(p.xy + vec2(cos(a), sin(a)) * k * 30.0) - p.z;
		o += smoothstep(3.0, 30.0, h) * (1.0 - smoothstep(60.0, 150.0, h)) * (1.12 - k);
	}
	return min(o * 0.115, 1.0);
}
// the pen's five tones, as shares of the stuff's own middle colour
float tones(float l, float w) {
	float t = 0.27;
	t = mix(t, 0.52, smoothstep(0.13 - w, 0.13 + w, l));
	t = mix(t, 0.82, smoothstep(0.40 - w, 0.40 + w, l));
	t = mix(t, 1.17, smoothstep(0.70 - w, 0.70 + w, l));
	return mix(t, 1.34, smoothstep(0.93 - w, 0.93 + w, l));
}

// the tone of a place: its own five steps, and over them the shadow of another part, soft where that part is far off
float shaded(float l, float v) { return tones(l, 0.02) * mix(0.5, 1.0, v); }

// cold stuffs (ice, frosted skin) go bluer in the shade, as they are painted
vec3 cold(vec3 c, float t) {
	float l = dot(c, vec3(0.30, 0.55, 0.15));
	return max(mix(vec3(l), c, 1.0 + 1.1 * clamp(1.05 - t, 0.0, 0.7) * smoothstep(0.02, 0.12, c.b - c.r)), 0.0);
}

void fragment() {
	vec4 alb = texture(TEXTURE, UV);
	if (alb.a < 0.003) {
		discard;
	}
	if (plain > 0.5) {
		COLOR = alb;
	} else {
	vec4 sm = texture(NORMAL_TEXTURE, UV);
	vec2 s = (sm.rg - 0.5) * 2.0;
	vec3 n = vec3(s, sqrt(max(1.0 - dot(s, s), 0.02)));
	vec2 ux = dFdx(UV) / TEXTURE_PIXEL_SIZE, uy = dFdy(UV) / TEXTURE_PIXEL_SIZE;
	vec2 ax = normalize(vec2(ux.x, uy.x) + vec2(1e-6, 0.0)), ay = normalize(vec2(ux.y, uy.y) + vec2(0.0, 1e-6));
	n.xy = vec2(n.x * ax.x + n.y * ay.x, n.x * ax.y + n.y * ay.y);   // screen axes
	float flip = sign(rig_back.x);
	float c0 = cos(rig_turn), s0 = sin(rig_turn) * flip;
	n = vec3(n.x * c0 + n.z * s0, n.y, n.z * c0 - n.x * s0);
	vec3 p = vec3(rp3.xy, rp3.z + (sm.b - 0.5) * 64.0);
	const float wd = 0.02;
	float hol = hollow(p);
	vec3 c;
	float lam, vis;
	if (stage_on) {
		vec2 q = stage_xf.xy + world * stage_xf.zw;
		vec2 uv = vec2(q.x / 1480.0, clamp((q.y - stage_y.x) / (stage_y.y - stage_y.x), 0.032, 0.968));
		vec3 kr = tile(uv, 0.0).rgb, kl = tile(uv, 1.0).rgb, ku = tile(uv, 2.0).rgb, kd = tile(uv, 3.0).rgb, kf = tile(uv, 4.0).rgb;
		const vec3 Y = vec3(0.30, 0.55, 0.15);
		float lr = dot(kr, Y), ll = dot(kl, Y), lu = dot(ku, Y), ld = dot(kd, Y), lf = dot(kf, Y);
		// where most of the light stands: from the sides' difference; the pen never models from straight ahead, so with an even light it leans as the drawing does
		vec2 df = vec2(lr - ll, ld - lu) / max(lf, 0.05);
		vec2 side = df + vec2(-0.6, -0.8) * 0.22;
		float k = clamp(length(side) * 1.5, 0.55, 1.15);
		vec3 l3 = normalize(vec3(normalize(side) * k, 0.72));
		lam = dot(n, l3);
		vis = mix(1.0, reach(p, vec3(l3.x * flip, l3.yz)), shade_k);
		vec3 w = n * n;
		vec3 K = kf * w.z + (n.x > 0.0 ? kr : kl) * w.x + (n.y > 0.0 ? kd : ku) * w.y;   // the room's colours from the side each place looks to
		float one = clamp(length(df) * 0.9, 0.0, 1.0);                                      // an even room models softly, one lamp hard
		float t = pow(shaded(lam, vis), mix(0.62, 1.0, one));
		K = mix(K, kf, 0.35) * t * expo * (1.0 - 0.55 * hol);
		c = cold(alb.rgb, t) * K;
		c *= 1.0 - sm.a * 0.5 * smoothstep(0.46, 0.38, min(lam, vis));
		float glow = smoothstep(0.84, 0.95, alb.r) * smoothstep(0.4, 0.62, alb.r - alb.b) * smoothstep(0.1, 0.3, alb.g - alb.b);
		c = mix(c, alb.rgb, glow);
		c = mix(c, 1.0 - 0.3 * exp(-(c - 0.7) / 0.3), step(0.7, c));
	} else {
		vec3 l3 = normalize(vec3(key_dir * 0.78, 0.62));
		lam = dot(n, l3);
		vis = mix(1.0, reach(p, vec3(l3.x * flip, l3.yz)), shade_k);
		float m = min(lam, vis);
		c = cold(alb.rgb, shaded(lam, vis)) * shaded(lam, vis) * (1.0 - 0.45 * hol);
		c *= 1.0 - sm.a * 0.5 * smoothstep(0.46, 0.38, m);
	}
	if (light_count > 0 && stage_on) {
		vec3 lin = to_lin(alb.rgb), F = vec3(0.0);
		int best = 0;
		float ba = 0.0;
		for (int i = 0; i < light_count; i++) {
			float d = length((world - light_pos[i].xy) * vec2(1.0, 1.25)), rng = max(light_pos[i].z, 1.0);
			float a = light_col[i].w * pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0) / (1.0 + pow(d / (rng * 0.3), 2.0));
			if (a > ba) { ba = a; best = i; }
		}
		for (int i = 0; i < light_count; i++) {
			vec2 lp = light_pos[i].xy;
			float rng = max(light_pos[i].z, 1.0), d = length((world - lp) * vec2(1.0, 1.25));
			float att = light_col[i].w * pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0) / (1.0 + pow(d / (rng * 0.3), 2.0));
			if (att < 0.002) {
				continue;
			}
			float perpx = 1.0 / max(length(rig_back.xy), 1e-4);          // grid units in a canvas px
			vec3 to = vec3(lp - world, light_height - p.z / perpx);
			vec3 l3 = normalize(to);
			float v = i == best ? reach(p, vec3(l3.x * flip, l3.yz)) : 1.0;
			F += light_col[i].rgb * att * tones(dot(n, l3), wd) * mix(0.35, 1.0, v) * (1.0 - 0.5 * hol);
		}
		c = to_srgb(to_lin(c) + lin * F / (1.0 + 0.4 * F));
	}
	if (show == 1) { c = n * 0.5 + 0.5; }
	if (show == 2) { c = vec3(p.z / 400.0 + 0.5); }
	if (show == 3) { c = vec3(vis, 1.0 - hol, lam); }
	COLOR = vec4(c, alb.a);
	}
}
