// The measured light of the place a figure stands in, for every shader that draws figures (scripts/stage_light.gd): the fights, the Abbey's rooms, the yard.
// Six sides of a small cube at the figure's place, each saying how much of its own colour a surface facing that way shows: right, left, above, below, toward us,
// behind; then where the light behind leans to, and the air before it. Either as small tiles over the place (stage_tex), or for one figure alone (stage_k).
uniform bool stage_on = false;
uniform sampler2D stage_tex : filter_linear, repeat_disable;
uniform bool stage_at = false;       // this figure has its own twelve values: the six sides at its chest, then at its shins
uniform vec3 stage_k[12];
uniform vec2 stage_lean = vec2(0.0);
uniform bool stage_flip = false;     // the figure is shown mirrored: its left is the place's right
uniform vec3 room_ink = vec3(0.04, 0.035, 0.04);
uniform float room_sat = 0.3;
uniform float rim_k = 1.0;
uniform float body_k = 0.42;
uniform float hem_k = 0.3;        // the floor's light is in the measurement itself (side 3): here only a touch more where cloth hangs close over it
uniform float grade_k = 1.0;

vec4 tile(vec2 uv, float i) {
	if (stage_at) {
		int k = int(i);
		return k < 6 ? vec4(mix(stage_k[k], stage_k[k + 6], uv.y), 1.0) : (k == 6 ? vec4(stage_lean, 0.0, 1.0) : vec4(0.0));
	}
	return textureLod(stage_tex, vec2(uv.x, (i + uv.y) / 8.0), 0.0);
}

// The finished figure in its place. o: its colour, lit by rig_lit. uv: its place among the tiles. hgt: how high over the soles, in units of which a metre has 103.5.
// rt, lt: how much of the space just right and left of here is empty. dirv, open: which way the empty space round this point lies, and how much of it there is.
vec3 stage_finish(vec3 o, vec2 uv, float hgt, float rt, float lt, vec2 dirv, float open, float alpha) {
	vec4 back = tile(uv, 5.0), lean = tile(uv, 6.0);
	vec3 kf = tile(uv, 4.0).rgb, kr = tile(uv, 0.0).rgb, kl = tile(uv, 1.0).rgb;
	// the whole body is round too: toward the side it ends on it takes that side's light
	float bt = clamp(rt - lt, -1.0, 1.0);
	vec3 ks = (bt > 0.0 ? kr : kl) / max(kf, vec3(0.02));
	o *= mix(vec3(1.0), clamp(ks, vec3(0.36), vec3(1.4)), body_k * abs(bt));
	// one picture: the ink takes the room's own darkest colour, colours lean a little to its strength of colour
	float l = dot(o, vec3(0.30, 0.55, 0.15));
	o = mix(vec3(l), o, mix(1.0, clamp(0.62 + room_sat * 1.1, 0.7, 1.08), grade_k));
	o = room_ink * grade_k + o * (1.0 - room_ink * grade_k);
	// close to the floor the figure and the ground shade each other
	o *= mix(0.6, 1.0, smoothstep(-1.0, 20.0, hgt));
	// the light from behind comes round the edge: wide and all round from a great opening, on one side from a lamp
	vec2 n = dirv / max(length(dirv), 1e-3);
	float ll = min(length(lean.rg), 1.0);
	float turn = mix(0.36, max(dot(n, lean.rg / max(ll, 1e-3)), 0.0) * 1.5, smoothstep(0.1, 0.75, ll));
	float edge = smoothstep(0.03, 0.5, open) * turn * alpha * smoothstep(0.5, 7.0, hgt);   // none along the soles
	vec3 rl = back.rgb * rim_k / max(1.0, max(back.r, max(back.g, back.b)) / 1.1);
	float rs = max(rl.r, max(rl.g, rl.b));
	o = mix(o, max(rl * (0.6 + 0.6 * o), o), edge * smoothstep(0.12, 0.9, rs));
	// and light from one side, where it is stronger than what faces us, runs along that edge (a fire down the hall)
	vec3 sl = (n.x > 0.0 ? kr : kl) * 1.5;   // grazing light is strongest
	float more = smoothstep(0.0, 0.4, dot(sl - kf, vec3(0.30, 0.55, 0.15)));
	o = mix(o, max(sl * (0.35 + 0.8 * o), o), smoothstep(0.05, 0.5, open) * abs(n.x) * more * 0.8 * smoothstep(0.5, 7.0, hgt));
	// what the floor throws up, on hems and shins
	o += o * tile(vec2(uv.x, 0.94), 3.0).rgb * hem_k * exp(-max(hgt - 6.0, 0.0) * 0.045) * smoothstep(0.0, 10.0, hgt);
	return o;
}
