shader_type canvas_item;
// What turns behind the great door (Cole, 2026-12-30: "a ominous sort of swirl animation as behind the door because it's random where you're going"): a slow maelstrom drawn as everything else is,
// flat bands of colour with an ink line between them, falling inward to a black eye. Now and then one arm of it takes the colour of some world, never for long.
uniform float aspect = 0.55;                 // width over height of what it is drawn on
uniform vec2 eye = vec2(0.5, 0.46);
uniform float strength : hint_range(0.0, 1.0) = 1.0;      // how far it has woken
uniform float speed = 1.0;
uniform vec3 foot = vec3(0.0);                // the floor it goes down into, as dark as it is there
uniform sampler2D noise : repeat_enable, filter_linear_mipmap;
const vec3 W[8] = vec3[8](vec3(0.16, 0.50, 0.47), vec3(0.62, 0.45, 0.12), vec3(0.62, 0.20, 0.10), vec3(0.42, 0.62, 0.78), vec3(0.45, 0.28, 0.66), vec3(0.40, 0.48, 0.20), vec3(0.74, 0.60, 0.36), vec3(0.66, 0.30, 0.38));

void fragment() {
	vec2 p = (UV - eye) * vec2(aspect, 1.0) * 2.0;
	float t = TIME * speed;
	float r = length(p) + 0.0001;
	float a = atan(p.y, p.x);
	float l = log(r);
	// the drawing wavers, as if each line were drawn by hand and carried round (broad, soft noise only: fine grain read as dust)
	vec2 q = vec2(a / 6.2832, l * 0.42);
	float n1 = textureLod(noise, vec2(q.x * 1.0 + t * 0.012, q.y * 0.5 + t * 0.030), 5.0).r - 0.5;
	float n2 = textureLod(noise, vec2(q.x * 3.0 - t * 0.020, q.y * 1.3 + t * 0.060), 4.0).r - 0.5;
	float n3 = textureLod(noise, vec2(q.x * 6.0, q.y * 2.6 + t * 0.10), 2.5).r - 0.5;
	float turn = a / 6.2832 * 5.0 + l * 1.75 + t * 0.22 + n1 * 1.1 + n2 * 0.55;      // five arms, wound in
	float arm = fract(turn);
	float which = mod(floor(turn), 5.0);
	float rag = n3 * 0.10;
	// flat tones in an arm, each with its ink line: deep, dark cloud, cloud, a pale crest
	// where the angle comes round from half a turn to minus half, its change is no edge: measured there with the angle begun elsewhere
	float a2 = a < 0.0 ? a + 6.28318530718 : a;
	float rest = l * 1.75 + n1 * 1.1 + n2 * 0.55;
	float f = min(fwidth(turn), fwidth(a2 / 6.2832 * 5.0 + rest)) + 0.004;
	float b0 = smoothstep(0.14, 0.14 + f, arm + rag) * (1.0 - smoothstep(0.93, 0.93 + f, arm - rag));
	float b1 = smoothstep(0.34, 0.34 + f, arm + rag * 1.3) * (1.0 - smoothstep(0.86, 0.86 + f, arm - rag));
	float b2 = smoothstep(0.58, 0.58 + f, arm + rag * 1.6) * (1.0 - smoothstep(0.79, 0.79 + f, arm - rag * 0.6));
	vec3 deep = vec3(0.035, 0.028, 0.070);
	vec3 dim = vec3(0.085, 0.065, 0.165);
	vec3 mid = vec3(0.17, 0.13, 0.31);
	vec3 pale = vec3(0.42, 0.37, 0.66);
	float slot = floor(t * 0.13 + which * 1.7);
	float when = fract(t * 0.13 + which * 1.7);
	vec3 far = W[int(mod(slot * 5.0 + which * 3.0, 8.0))];
	float seen = smoothstep(0.05, 0.35, when) * (1.0 - smoothstep(0.60, 0.95, when));
	dim = mix(dim, far * 0.22, seen * 0.8);
	mid = mix(mid, far * 0.50, seen * 0.85);
	pale = mix(pale, far * 1.15 + 0.05, seen * 0.80);
	vec3 c = mix(deep, dim, b0);
	c = mix(c, mid, b1);
	c = mix(c, pale, b2);
	// ink along every edge, and strokes that follow the arm
	float e = 0.011 + 0.012 * smoothstep(0.2, 1.2, r) * 0.0;
	float line = 0.0;
	line = max(line, 1.0 - smoothstep(e, e + f * 1.4, abs(arm + rag - 0.14)));
	line = max(line, 1.0 - smoothstep(e, e + f * 1.4, abs(arm + rag * 1.3 - 0.34)));
	line = max(line, 1.0 - smoothstep(e, e + f * 1.4, abs(arm + rag * 1.6 - 0.58)));
	line = max(line, 1.0 - smoothstep(e, e + f * 1.4, abs(arm - rag * 0.6 - 0.79)));
	line = max(line, 1.0 - smoothstep(e, e + f * 1.4, abs(arm - rag - 0.93)));
	float st = turn * 9.0 + n2 * 3.0;
	float stroke = (1.0 - smoothstep(0.07, 0.07 + f * 13.0, abs(fract(st) - 0.5))) * smoothstep(0.02, 0.14, n3 + n1 * 0.5) * b0;
	c = mix(c, vec3(0.010, 0.008, 0.018), max(line * 0.95, stroke * 0.75));
	// it falls into the dark toward its eye, and is lost at the door's edge too
	float hole = smoothstep(0.10, 0.44, r + n1 * 0.12);
	c *= hole * mix(1.25, 0.70, smoothstep(0.35, 1.25, r));
	c += vec3(0.26, 0.20, 0.46) * exp(-pow((r - 0.19 - 0.012 * sin(t * 1.7)) / 0.035, 2.0)) * (0.5 + n2);
	c = mix(c * strength, foot, smoothstep(0.80, 0.99, UV.y + n2 * 0.05));                     // toward the threshold it sinks into the floor's own dark, and ends in no line
	COLOR = vec4(c, 1.0);
}
