// The floor about the fighters' feet (2026-12-23): what their bodies keep from it and what it gives back of them. One strip under the figures.
//   contact    the floor close to whatever touches it sees less of the room: tight under the sole, wider and paler round the body
//   shadows    from this point of the floor a line to the lamp (or the sun) crosses the plane the figures stand on: if a figure is there, that
//              light is missing here, and only that light (floor_tex: what the floor keeps without it, in the room's own colours). The farther the
//              crossing, the softer the edge.
//   reflection where the floor is wet, the figure upside down from its soles
// `figures` is a small picture of the figures alone as they stand now (scripts/stage_light.gd make_view).
shader_type canvas_item;
render_mode unshaded, blend_premul_alpha;

uniform sampler2D figures : filter_linear, repeat_disable;
uniform vec4 view_rect = vec4(0.0, 96.0, 1600.0, 568.0);
uniform bool stage_on = false;
uniform sampler2D stage_tex : filter_linear, repeat_disable;
uniform sampler2D floor_tex : filter_linear, repeat_disable;
uniform sampler2D front_tex : filter_linear, repeat_disable;
uniform vec4 stage_xf = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 floor_y = vec2(385.0, 632.0);
uniform float floor_end = 480.0;  // row of the painting where the floor begins to end: 480 as the picture does, 584 where it is drawn on below (StageLight.floor_to)
uniform float feet_room_y = 424.2;
uniform float plane_z = 6.3;
uniform vec4 caster0 = vec4(0.0);
uniform vec4 caster1 = vec4(0.0);
uniform float soft0 = 0.1;
uniform float soft1 = 0.1;
uniform vec4 caster2 = vec4(0.0);
uniform float soft2 = 0.1;
uniform vec3 room_ink = vec3(0.04, 0.035, 0.04);
uniform float contact_k = 0.85;
uniform float cast_k = 2.2;      // a shadow is painted a little deeper than it is
uniform float mirror_k = 0.55;

// what the fight leaves on the floor for a while: xy place (metres, across and into the room), z radius, w kind (0 none, 1 wet, 2 scorched, 3 hoar, 4 venom, 5 blood)
uniform vec4 stain[8];
uniform float stain_k[8];
uniform vec4 flash = vec4(0.0);    // the strongest light an effect throws: its place (metres), w how strong
uniform vec3 flash_col = vec3(1.0);
uniform float now = 0.0;

varying vec2 world;

float hsh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float nse(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x), mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x), f.y); }

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

// the figures' picture at a place on their plane: painting units
vec4 fig(vec2 rp) {
	vec2 w = (rp - stage_xf.xy) / stage_xf.zw;
	vec2 uv = (w - view_rect.xy) / view_rect.zw;
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
		return vec4(0.0);
	}
	return textureLod(figures, uv, 0.0);
}

vec2 on_plane(float x, float y) {   // metres on the figures' plane -> painting units
	return vec2(740.0 + x * 652.0 / plane_z, 300.0 - (y - 1.2) * 652.0 / plane_z);
}

// a light nearly overhead: a body is not as flat as its picture, so it leaves a soft pool about the feet, before and behind them, as dark as there is body above
float pool(vec3 p, vec3 d) {
	float dz = (p.z - plane_z) / 0.34, s = 0.0;
	if (abs(dz) > 2.4) {
		return 0.0;
	}
	for (int i = 0; i < 12; i++) {
		float h = 0.12 + 0.16 * float(i), side = (float(i * 5 % 12) - 5.5) * 0.045;
		s += fig(on_plane(p.x + d.x / max(d.y, 0.2) * h + side, h)).a;
	}
	return smoothstep(0.0, 1.0, s / 9.0) * exp(-dz * dz) * 0.6;
}

float shadow(vec3 p, vec4 c, float sf, vec3 keep) {
	if (c.w < 0.5 || min(keep.r, min(keep.g, keep.b)) > 0.985) {   // no such light, or it does not reach this floor
		return 0.0;
	}
	vec3 d = c.w > 1.5 ? c.xyz : c.xyz - p;
	float steep = smoothstep(2.5, 6.0, d.y / max(abs(d.z), 0.02)), under = steep > 0.0 ? pool(p, d) * steep : 0.0;
	if (steep >= 1.0) {
		return under;
	}
	float t = (plane_z - p.z) / d.z, far = length(d) * t;
	if (far < -0.4 || (c.w < 1.5 && t > 1.0) || p.y + d.y * t > 4.0) {
		return under;
	}
	float r = 0.012 + clamp(far * sf, 0.0, 0.5);   // the shadow's edge, metres
	float ry = r + min(0.03 * abs(d.y / d.z), 0.3);   // a low sun races up the body from one row of the picture to the next
	float s = 0.0;
	for (int i = 0; i < 9; i++) {   // the figures are drawn flat, but a body is a foot deep: three slices of it throw the shadow
		float a = float(i) * 2.399963, k = sqrt((float(i) + 0.5) / 9.0) * r, tt = (plane_z + 0.04 * (float(i * 4 % 9) - 4.0) - p.z) / d.z;
		vec3 q = p + d * max(tt, 0.0);
		s += tt < 0.0 ? 0.0 : fig(on_plane(q.x + cos(a) * k, max(q.y + sin(a) * k / r * ry, 0.012))).a;
	}
	return under + smoothstep(0.02, 0.8, s / 9.0) * (1.0 - smoothstep(2.0, 4.0, far) * 0.6) * (1.0 - steep);
}

// deeper, but of the same colour: each colour deepened for itself turned a grey shade navy, and mud under it looked like water (the drained cistern)
vec3 deep(vec3 k) { k = max(k, vec3(0.02)); k = mix(vec3(dot(k, vec3(0.30, 0.55, 0.15))), k, 0.55); return k * pow(max(dot(k, vec3(0.30, 0.55, 0.15)), 0.02), cast_k - 1.0); }

void fragment() {
	vec2 rp = stage_xf.xy + world * stage_xf.zw;
	if (rp.y < 372.0) {
		discard;
	}
	float z = 1.2 * 652.0 / (rp.y - 300.0);
	vec3 p = vec3((rp.x - 740.0) * z / 652.0, 0.0, z);
	float hb = 2.0 / float(textureSize(floor_tex, 0).y);   // half a row: the four tiles lie one under the other
	float v = clamp((rp.y - floor_y.x) / (floor_y.y - floor_y.x), hb, 1.0 - hb), u = rp.x / 1480.0;
	vec4 f0 = textureLod(floor_tex, vec2(u, v / 4.0), 0.0);
	vec3 f1 = textureLod(floor_tex, vec2(u, (1.0 + v) / 4.0), 0.0).rgb;
	vec3 f2 = textureLod(floor_tex, vec2(u, (2.0 + v) / 4.0), 0.0).rgb;
	vec3 fc = textureLod(floor_tex, vec2(u, (3.0 + v) / 4.0), 0.0).rgb;
	// contact
	float dz = z - plane_z;
	float tight = 0.0, wide = 0.0;
	if (abs(dz) < 1.4) {
		for (int i = 0; i < 5; i++) {
			float k = float(i) - 2.0;
			tight += fig(on_plane(p.x + k * 0.035, 0.045)).a;
			wide += fig(on_plane(p.x + k * 0.15, 0.10 + 0.14 * abs(k) + 0.25)).a;
		}
		tight *= 0.2 * exp(-dz * dz * (dz > 0.0 ? 40.0 : 60.0));
		wide *= 0.2 * exp(-dz * dz * 4.5);
	}
	float con = 1.0 - (1.0 - 0.8 * tight) * (1.0 - 0.5 * wide);
	vec3 keep = vec3(1.0) - contact_k * con * (1.0 - room_ink);
	float s0 = shadow(p, caster0, soft0, f0.rgb), s1 = shadow(p, caster1, soft1, f1), s2 = shadow(p, caster2, soft2, f2);
	keep *= mix(vec3(1.0), deep(f0.rgb), s0);
	keep *= mix(vec3(1.0), deep(f1), s1);
	keep *= mix(vec3(1.0), deep(f2), s2);
	// a fire in the air, a stroke of lightning: whoever stands in its way leaves the floor dark behind them
	if (flash.w > 0.01) {
		vec3 fd = flash.xyz - p; float near = flash.w / (1.0 + dot(fd, fd) * 0.55);
		float sf = shadow(p, vec4(flash.xyz, 1.0), 0.10, vec3(0.5));
		vec3 less = 1.0 / (1.0 + mix(vec3(dot(flash_col, vec3(0.30, 0.55, 0.15))), flash_col, 0.25) * near * 1.5);      // hardly coloured: with the fire's own orange taken off it, dry mud turned to teal water
		keep *= mix(vec3(1.0), max(less, vec3(0.55)), sf);
	}
	float wetness = f0.a; vec3 laid = vec3(0.0); vec2 rough = vec2(0.0);
	for (int i = 0; i < 8; i++) {
		if (stain_k[i] < 0.01) { continue; }
		vec2 q = (p.xz - stain[i].xy); float r = length(q) / max(stain[i].z, 0.01), an = nse(p.xz * 5.0 + float(i) * 9.0) * 0.6 + nse(p.xz * 14.0) * 0.3;
		float s = smoothstep(1.0, 0.72, r + (an - 0.45) * 0.75) * stain_k[i], w = stain[i].w;
		if (w < 1.5) { wetness = max(wetness, s * 0.95); keep *= mix(1.0, 0.60, s); }
		else if (w > 5.5) {      // lightning: burnt along the way it ran, in thin crooked branches, that glimmer blue for a moment and are soot then
			vec2 q_ = p.xz * 9.0 + (vec2(nse(p.xz * 14.0), nse(p.xz * 14.0 + 9.0)) - 0.5) * 2.2; float br = min(abs(nse(q_ * 0.5) - 0.5), abs(nse(q_ * 0.9 + 4.0) - 0.5) * 1.3), ln = smoothstep(0.055, 0.012, br) * s;
			keep *= mix(vec3(1.0), vec3(0.34, 0.33, 0.35), clamp(ln + s * 0.22, 0.0, 1.0)); laid += vec3(0.50, 0.46, 1.0) * smoothstep(0.030, 0.0, br) * s * max(stain_k[i] * 2.4 - 1.6, 0.0) * (0.4 + 0.6 * step(0.45, fract(now * 9.0 + an * 3.0)));
		}
		else if (w < 2.5) { keep *= mix(vec3(1.0), vec3(0.42, 0.38, 0.36), s * (0.5 + 0.7 * an)); laid += vec3(0.9, 0.26, 0.05) * smoothstep(0.62, 0.8, nse(p.xz * 22.0)) * s * max(stain_k[i] * 2.0 - 1.0, 0.0) * (0.6 + 0.4 * sin(now * 7.0 + an * 30.0)); }
		else if (w < 3.5) { float ic = s * smoothstep(0.25, 0.7, an + 0.35 * s); keep *= mix(1.0, 0.55, ic); laid += fc * 0.0 + vec3(0.62, 0.72, 0.78) * ic * 0.42 * (0.5 + fc) ; wetness = max(wetness, s * 0.5); }
		else if (w > 4.5) { wetness = max(wetness, s * 0.6); keep *= mix(vec3(1.0), vec3(0.42, 0.07, 0.05), s); }
		else { wetness = max(wetness, s * 0.8); keep *= mix(vec3(1.0), vec3(0.46, 0.56, 0.18), s); laid += vec3(0.16, 0.21, 0.03) * s * (0.4 + fc) * 0.6; }
	}
	// a colour kept unevenly (blue where the warm lamp is gone) is laid on as the floor's own colour in that light
	float k = min(keep.r, min(keep.g, keep.b));
	vec3 add = fc * (keep - k) + laid;
	float a = 1.0 - k;
	// wet floor
	if (wetness > 0.05 && rp.y > feet_room_y - 1.0) {
		float dy = rp.y - feet_room_y;
		// rows of uneven height, each pushed by as much as it likes, and softer the farther down: one even wave drew every bright edge of a figure (the Bulwark's door) out into a zigzag thread, read as a stitched seam
		float row = rp.y / (2.3 + 0.9 * nse(vec2(rp.y * 0.11, 4.0))) + 0.8 * nse(vec2(rp.x * 0.045, rp.y * 0.07)), push = (nse(vec2(row, 1.7)) - 0.5) * 0.15 + (nse(vec2(row * 0.37, 8.3)) - 0.5) * 0.10, soft = 0.5 + 0.055 * dy; vec4 m = vec4(0.0);
		for (int i = -2; i < 3; i++) { m += fig(vec2(rp.x + push * dy + float(i) * soft, feet_room_y - dy - 1.2 + 0.35 * float(i) * soft)) * (i == 0 ? 0.28 : (abs(i) == 1 ? 0.22 : 0.14)); }
		float w = smoothstep(0.1, 0.8, wetness) * mirror_k * exp(-dy * 0.03);
		vec3 mc = clamp((m.rgb - 0.03 * m.a) * 1.15, 0.0, 1.0);
		add = add * (1.0 - w * m.a * 0.6) + mc * w;
		a = 1.0 - (1.0 - a) * (1.0 - w * m.a * 0.6);
	}
	float side = smoothstep(0.0, 60.0, rp.x) * smoothstep(1480.0, 1420.0, rp.x) * smoothstep(372.0, 384.0, rp.y) * (1.0 - smoothstep(floor_end, floor_end + 40.0, rp.y));
	COLOR = vec4(add * side, a * side);
}
