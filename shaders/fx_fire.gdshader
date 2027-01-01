// Fire out of a real simulation (tools/fx/gas_sim.py): R how bright (square root), G how hot, B the smoke in it. It gives light and does not take it; its smoke takes the room's.
shader_type canvas_item;
render_mode unshaded, blend_premul_alpha;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D tex : filter_linear, repeat_disable;
uniform vec2 grid = vec2(8.0, 6.0);
uniform float frames = 48.0;
uniform bool loops = true;
uniform float frame = 0.0;
uniform float gain = 3.4;
uniform float fade = 1.0;          // 1 whole; toward 0 it burns out from its thin places
uniform float smoke = 0.5;
uniform vec2 wind = vec2(0.0);     // bends it: how far its end is carried off, in its own heights
uniform float root_v = 0.92;       // where its root is (V)
uniform float root_soft = 0.0;     // 1: no body to it at the root (a fire that stands on cloth, on a floor), only the tongues
uniform float crisp = 0.0;         // 1: its tongues have an edge, as everything beside it in an inked room has
uniform float ragged = 0.0;        // 1, for the void's flame on somebody: its line comes and goes and its tips are torn thin (a room's black fire keeps the painter's even line)
uniform float cool = 0.0;          // 0 to 1, for a burst as it ends: what is no longer hot is soot and gone, not red cloth
uniform float grain = 0.0;         // tongues and holes inside a large body of it, that the simulation is too coarse for
uniform float hue = 0.0;           // 0 fire; 1 the void's flame, that burns black at the heart and violet at the edge; 2 green, foul
// a fire that belongs to the room stands at its own place in it: what is nearer hides it (scripts/room_alive.gd)
uniform bool in_room = false;
uniform sampler2D move_map : filter_linear, repeat_disable;
uniform float stands = 0.0;        // metres off
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec3 cell(vec2 uv, float f) {
	f = loops ? mod(f, frames) : clamp(f, 0.0, frames - 1.0);
	vec2 px = 0.75 / vec2(textureSize(tex, 0)) * grid;
	uv = clamp(uv, px, 1.0 - px);
	return textureLod(tex, (vec2(mod(f, grid.x), floor(f / grid.x)) + uv) / grid, 0.0).rgb;
}
void fragment() {
	float clear = 1.0;
	if (in_room) {
		vec2 rp = stage_xf.xy + world * stage_xf.zw;
		// (asked at four points round about, so that the edge of what hides it is a smooth one)
		float lim = log2((stands - 0.12) * 0.5) / 5.3; clear = 0.0;
		for (int i = 0; i < 4; i++) { clear += 0.25 * step(lim, texture(move_map, (rp + vec2(float(i & 1), float(i >> 1)) * 0.9 - 0.45) / vec2(1480.0, 624.0)).a); }
		if (clear < 0.01) { discard; }
	}
	float up = max((root_v - UV.y) / root_v, 0.0);
	vec2 uv = UV - vec2(wind.x * up * up, wind.y * up * (1.0 - up) * 0.5);
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { discard; }
	float f0 = floor(frame);
	vec3 s = mix(cell(uv, f0), cell(uv, f0 + 1.0), frame - f0);
	float I = s.r * s.r, h = s.g;
	float r_ = mix(1.0, smoothstep(-0.02, 0.24, up + 0.10 * (fnoise(vec2(UV.x * 7.0, frame * 0.25)) - 0.5)), root_soft);
	I *= r_; s.b *= r_;
	if (root_soft < 0.5 && root_v > 0.94) { I *= smoothstep(0.0, 0.05, 1.0 - UV.y - 0.012 - 0.05 * fnoise(vec2(UV.x * 11.0, frame * 0.12))); }      // a bed of it ends below in coals and gaps, not in a line
	if (grain > 0.0) { float g_ = ffbm(UV * vec2(17.0, 13.0) + vec2(2.5 * fnoise(UV * 6.0 + frame * 0.06), frame * 0.16)); I *= mix(1.0, 0.30 + 1.45 * smoothstep(0.26, 0.72, g_), grain); h = clamp(h + (g_ - 0.5) * 0.75 * grain, 0.0, 1.0); }
	if (cool > 0.0) { float hot = smoothstep(0.18 + 0.38 * cool, 0.34 + 0.46 * cool, h + 0.10 * (fnoise(UV * 15.0 + frame * 0.1) - 0.5)); I *= mix(1.0, hot, smoothstep(0.0, 0.35, cool)); s.b = max(s.b, (1.0 - hot) * s.r * 0.55 * cool); }
	I *= 1.0 - smoothstep(0.62, 0.95, cool);
	float I0 = I;
	if (crisp > 0.0) { float k = smoothstep(0.055, 0.30, I); I = mix(I, k * (0.20 + 0.76 * smoothstep(0.12, 1.05, I)), crisp); h = mix(h, floor(h * 6.0 + 0.5 + 0.35 * (fnoise(UV * vec2(9.0, 14.0) + frame * 0.1) - 0.5)) / 6.0, crisp * 0.45); }
	float hold = smoothstep(0.0, 0.35, fade * 1.35 - (1.0 - s.r));
	I *= hold;
	// the colours soot has at its heat: deep red, orange, straw; never white but at the thickest
	vec3 c = vec3(1.25 * h + 0.10, 0.62 * pow(max(h - 0.10, 0.0), 1.55), 0.40 * pow(max(h - 0.46, 0.0), 2.2));
	if (hue > 2.5) { }
	else if (hue > 1.5) { c = vec3(0.52 * pow(h, 1.3), 0.60 * h, 0.07 * h * h) * 0.8; }
	else if (hue > 0.5) { float e = 1.0 - smoothstep(0.06, 0.80, I); c = mix(vec3(0.10, 0.05, 0.20), vec3(0.50, 0.24, 0.92), e) * (0.35 + 0.65 * h);
	}
	vec3 e = c * I * gain;
	e = 1.0 - exp(-e * 1.25);
	float sm = s.b * smoke * mix(0.4, 1.0, hold) * smoothstep(0.0, 0.25, fade);
	// its smoke goes on past the picture it was filmed in, and stopped there in a straight line, a black box over what stood behind (2026-12-31): it thins before it gets there
	sm *= smoothstep(0.0, 0.20, min(uv.x, 1.0 - uv.x)) * smoothstep(0.0, 0.34, uv.y) * smoothstep(0.0, 0.05, 1.0 - uv.y);
	vec2 suv = stage_uv(world);
	vec3 soot = vec3(0.055, 0.050, 0.048) + 0.13 * side_of(suv, 2) + e * 0.12;
	float a = clamp(sm + (hue > 0.5 && hue < 1.5 ? smoothstep(0.02, mix(0.75, 0.16, crisp), I) * mix(0.80, 0.96, crisp) : mix(I * 0.55, smoothstep(0.0, 0.22, I) * 0.97, crisp)), 0.0, 1.0);
	vec4 o = vec4(e + soot * sm * (1.0 - I), a);
	if (hue > 0.5 && hue < 1.5 && crisp > 0.0) {      // in the painted rooms it stands as the painter had it: a black body, whole to the tip of every tongue, and round it one thin violet edge, as wide at the foot as at the tip
		// (its body is one shape, not the lace the simulation has inside: looked at a little blurred, so that only the tongues themselves have an edge)
		float Ib = I0 * 2.0; vec2 gr = vec2(0.0);
		for (int k = 0; k < 8; k++) { float an = float(k) * 0.7854; vec2 o_ = vec2(cos(an), sin(an) * 1.2) * (k % 2 == 0 ? 0.022 : 0.013) * mix(1.0, 0.42, ragged); vec3 q_ = mix(cell(clamp(uv + o_, 0.0, 1.0), f0), cell(clamp(uv + o_, 0.0, 1.0), f0 + 1.0), frame - f0); float v_ = q_.r * q_.r * r_; Ib += v_; gr += v_ * o_ / dot(o_, o_); }
		Ib *= 0.1 * hold * (1.0 - 0.85 * ragged * smoothstep(0.42, 0.90, up));      // (what had torn off and flew by itself was blots)
		 gr *= 0.25 * hold * fwidth(UV);      // how fast it changes from one line of the screen to the next: from the taps themselves, or the edge is a row of little steps
		float d_ = (Ib - 0.060) / (length(gr) + 0.004), body = smoothstep(-0.6, 0.6, d_), rim = smoothstep(2.4, 0.8, d_) * smoothstep(0.005, 0.05, up);
		float vein = smoothstep(0.72, 0.95, s.g) * smoothstep(0.55, 0.70, fnoise(vec2(UV.x * 16.0, UV.y * 7.0 + frame * 0.10))) * 0.22;
		vec3 vi = vec3(0.47, 0.24, 0.95), b_ = mix(vec3(0.012, 0.008, 0.030), vi * (0.62 + 0.38 * fnoise(UV * vec2(12.0, 9.0) - vec2(0.0, frame * 0.2))), clamp(rim + vein, 0.0, 1.0));
		if (ragged <= 0.0) {      // (a grader, 2027-01-01: "black paper cut out, with a neon line". Its line is thick where a tongue leans out and gone where it turns in, its heart glows deep down, and what licks up goes through the black)
			float lick = fnoise(vec2(uv.x * 7.0 + 1.2 * sin(uv.y * 8.0 + frame * 0.11), uv.y * 5.0 + frame * 0.19)), turn_ = fnoise(vec2(uv.x * 5.0 + 3.0, uv.y * 4.0 + frame * 0.13)), heart = smoothstep(0.25, 0.95, s.g) * smoothstep(0.85, 0.10, up);
			vec3 deep_ = vec3(0.016, 0.010, 0.036) + vec3(0.150, 0.060, 0.330) * smoothstep(0.40, 0.80, lick) * (0.35 + 0.65 * smoothstep(0.1, 0.8, s.g)) + vec3(0.34, 0.15, 0.62) * heart * smoothstep(0.35, 0.75, lick + 0.2 * turn_);
			float line_ = smoothstep(3.4 - 2.6 * smoothstep(0.35, 0.75, turn_), 0.5, d_) * smoothstep(0.005, 0.05, up) * (0.25 + 0.75 * smoothstep(0.30, 0.62, turn_));
			// (again, the same day: "flat, even, neon". Five steps now from black to a dull violet, dark at the heart, the light only in the skin of it and there never the same twice)
			float skin_ = smoothstep(7.5, 0.0, d_ + 3.0 * (lick - 0.5)), fold2 = fnoise(vec2(uv.x * 13.0 + 2.0 * sin(uv.y * 7.0 + frame * 0.09), uv.y * 9.0 + frame * 0.27));
			vec3 dusk = vec3(0.300, 0.150, 0.520); deep_ = mix(vec3(0.014, 0.009, 0.030), vec3(0.085, 0.040, 0.165), smoothstep(0.35, 0.75, lick)); deep_ = mix(deep_, vec3(0.150, 0.072, 0.285), 0.8 * smoothstep(0.45, 0.80, fold2) * (0.3 + 0.7 * smoothstep(0.9, 0.2, up)));
			deep_ = mix(deep_, dusk * 0.72, skin_ * (0.35 + 0.65 * turn_)); vi = dusk; line_ *= 0.80;
			b_ = mix(deep_, mix(dusk, vec3(0.440, 0.250, 0.700), smoothstep(0.55, 0.85, lick)), line_); body *= smoothstep(0.0, 0.10, 1.0 - UV.y - 0.02 - 0.16 * fnoise(vec2(UV.x * 9.0, frame * 0.07))); body *= mix(1.0, smoothstep(-0.4, 5.0, d_ + 3.5 * lick), smoothstep(0.25, 0.85, up));
		}
		if (ragged > 0.0) {      // depth in it: folds of plum going up through the black; light only where a tongue turns
			float fold_ = fnoise(vec2(uv.x * 9.0 + 1.6 * sin(uv.y * 9.0 + frame * 0.14), uv.y * 7.0 + frame * 0.22)), lit_ = smoothstep(0.42, 0.78, fnoise(vec2(uv.x * 6.0 + 7.0, uv.y * 5.0 + frame * 0.17)));
			vec3 in2 = vec3(0.010, 0.006, 0.022) + vec3(0.105, 0.050, 0.215) * smoothstep(0.50, 0.85, fold_) * smoothstep(0.1, 0.8, s.g) + vi * vein * 0.6;
			b_ = mix(in2, vi * (0.5 + 0.6 * lit_), rim * lit_ * smoothstep(0.02, 0.30, up)); body *= mix(1.0, smoothstep(0.0, 9.0, d_ + 5.0 * fold_), 0.35 + 0.35 * smoothstep(0.15, 0.7, up));
		}
		o = vec4(b_ * body + vi * 0.16 * smoothstep(0.0, 0.060, Ib) * (1.0 - body), body * 0.97);
	}
	if (hue > 2.5) {      // a fire that takes light, as a fire: it licks and parts like any other, but where that is hottest this is blackest; what light it has stands at its edges and in threads that go up through it
		float k_ = smoothstep(0.015, 0.16, I), deep_ = smoothstep(0.10, 0.62, I), th_ = smoothstep(0.52, 0.66, ffbm(UV * vec2(13.0, 5.0) + vec2(0.8 * sin(UV.y * 9.0 + frame * 0.10), frame * 0.20))) * (1.0 - 0.55 * deep_);
		vec3 vi_ = mix(vec3(0.34, 0.13, 0.86), vec3(0.74, 0.56, 1.0), smoothstep(0.55, 0.10, I) * smoothstep(0.02, 0.10, I));
		vec3 b_ = mix(vi_ * (0.45 + 0.75 * h), vec3(0.010, 0.005, 0.022) + vec3(0.15, 0.06, 0.34) * th_, smoothstep(0.05, 0.34, I));
		o = vec4(b_ * k_, k_ * mix(0.72, 0.97, deep_));
	}
	COLOR = o * COLOR.a * clear;
}
