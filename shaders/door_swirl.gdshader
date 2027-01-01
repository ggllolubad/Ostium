shader_type canvas_item;
// What turns behind the great door (Cole, 2026-12-30: "a ominous sort of swirl animation as behind the door because it's random where you're going"; and later that evening: black with an occasional colour was too boring,
// "I want a little bit more going on"). A maelstrom of all fifteen worlds: three arms wind in to a black eye, and each carries one world after another down into it, their paintings bent round the turn. Between the arms runs an ink line with
// a pale crest; light runs down the crests, sparks are drawn in, and about the eye there is a ring that burns.
uniform float aspect = 0.55;                 // width over height of what it is drawn on
uniform vec2 eye = vec2(0.5, 0.46);
uniform float strength : hint_range(0.0, 2.0) = 1.0;      // how far it has woken
uniform float speed = 1.0;
uniform float ahead = -1.0;                   // set by a film that lets it turn faster for a while: its own clock, seconds
uniform float mist_from = 0.86;               // where the mist over its foot begins, of its height
uniform vec3 foot = vec3(0.0);                // the floor it goes down into, as dark as it is there
uniform sampler2D noise : repeat_enable, filter_linear_mipmap;
uniform sampler2D worlds : repeat_disable, filter_linear_mipmap;      // art/abbey_mock/ink3/door_worlds.py: three across, five down
const float N = 3.0;                          // arms
const float WIND = 1.02;                      // how steeply they wind in
const float LONG = 3.1;                       // a painting's width over its height
const float CELL = 372.0;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void fragment() {
	vec2 p = (UV - eye) * vec2(aspect, 1.0) * 2.0;
	float px = max(length(dFdx(p)), 0.0001);          // one pixel, in p
	float t = ahead < 0.0 ? TIME * speed : ahead;
	float r = length(p) + 0.0001;
	float a = atan(p.y, p.x);
	float l = log(r);
	// it is drawn in as it turns; the drawing wavers, broad and soft
	float n1 = textureLod(noise, vec2(a / 6.28318 + t * 0.010, l * 0.21 + t * 0.026), 5.0).r - 0.5;
	float n2 = textureLod(noise, vec2(a / 6.28318 * 3.0 - t * 0.016, l * 0.55 + t * 0.060), 4.0).r - 0.5;
	float n3 = textureLod(noise, vec2(a / 6.28318 * 6.0, l * 1.1 + t * 0.12), 2.5).r - 0.5;
	float th = a + t * 0.17 + n1 * 0.55 + n2 * 0.16;
	float ll = l + t * 0.085 + n1 * 0.16;
	vec2 g = vec2(N / 6.28318, WIND);
	float turn = th * g.x + ll * g.y;                 // across the arms: 1 from one to the next
	float along = th * g.y - ll * g.x;                // and along them, in the same measure
	float n = floor(turn);
	float v = turn - n;
	along -= floor(n / N) * 6.28318 * g.y;            // where the angle comes round, the same arm goes on
	float arm = mod(n, N);
	float f = length(g) * px / r;                     // one pixel, across an arm
	// --- the world that this stretch of the arm carries
	float s = along / LONG + arm * 0.37 + ((v - 0.5) * 0.55 + n3 * 0.34 + n2 * 0.22) / LONG;
	float id = floor(s);
	float u = s - id;
	float w = mod(id * 7.0 + arm * 4.0, 15.0);
	w = w < 0.0 ? w + 15.0 : w;
	float pic = u - (n3 * 0.34 + n2 * 0.22) / LONG;            // the painting itself lies smooth; only its torn edge is ragged
	vec2 at = vec2(clamp(pic, 0.012, 0.988), clamp(0.03 + v * 0.94 + n2 * 0.03, 0.025, 0.975));
	vec2 cell = vec2(mod(w, 3.0), floor(w / 3.0));
	vec3 c = textureLod(worlds, (cell + at) / vec2(3.0, 5.0), clamp(log2(CELL * f), 0.0, 3.2)).rgb;
	// one light on all of them: deep violet in the shadow, their own colour in the light, brighter as they near the crest
	float y = dot(c, vec3(0.3, 0.55, 0.15));
	c = mix(vec3(0.075, 0.045, 0.16) * (0.4 + y * 2.0), c, smoothstep(0.02, 0.34, y));
	float yy = dot(c, vec3(0.3, 0.55, 0.15));
	float sq = yy * 5.0 + n3 * 0.4;                    // tones laid like ink wash: soft steps, no hard edge in them
	float st = (floor(sq) + smoothstep(0.18, 0.82, fract(sq))) / 5.0;
	c *= mix(1.0, (st + 0.03) / (yy + 0.03), 0.62);
	float round_ = smoothstep(0.0, 0.30, v) * smoothstep(1.0, 0.72, v);
	c *= 0.36 + 0.86 * round_;
	// where one world ends the next shows through it: a ragged tear, slanted with the turn, an ink line down it and a thin lit lip
	float d0 = u * LONG;
	float d1 = (u - 1.0) * LONG;
	float tear = abs(d0) < abs(d1) ? d0 : d1;
	c *= mix(0.42, 1.0, smoothstep(0.0, 0.16, abs(tear)));
	c += vec3(0.60, 0.42, 0.90) * 0.38 * exp(-pow((tear - 0.055) / 0.030, 2.0));
	c = mix(c, vec3(0.012, 0.007, 0.026), 1.0 - smoothstep(0.022, 0.022 + f * 1.6 + 0.006, abs(tear)));
	// --- between the arms: ink, and the pale crest beside it, with light running down it
	float rag = n3 * 0.050 + n2 * 0.030;
	float e = min(v + rag, 1.0 - v - rag);
	float crest = v + rag - 0.052;
	float run = pow(0.5 + 0.5 * sin(along * 2.1 - t * 1.9 + arm * 2.4), 6.0);
	float lip = exp(-pow(crest / 0.026, 2.0));
	c = mix(c, mix(vec3(0.46, 0.34, 0.86), vec3(0.80, 0.70, 0.90), run), lip * (0.40 + 0.26 * run));
	c += vec3(0.42, 0.24, 0.85) * exp(-max(crest, 0.0) / 0.10) * smoothstep(-0.03, 0.0, crest) * (0.08 + 0.26 * run);
	c = mix(c, vec3(0.010, 0.006, 0.020), 1.0 - smoothstep(0.020, 0.020 + f * 1.6 + 0.004, abs(e)));
	c = mix(c, vec3(0.010, 0.006, 0.020), (1.0 - smoothstep(0.006, 0.006 + f * 1.5, abs(crest - 0.045))) * 0.85);
	// painted, not polished: the brightest places held down, and the tooth of the paper in all of it, as on the stones round it
	c = c * 1.10 / (1.0 + 0.62 * dot(c, vec3(0.3, 0.55, 0.15)) + 0.20 * c);
	float tooth = textureLod(noise, UV * vec2(aspect, 1.0) * 3.1, 0.0).r - 0.5;
	c *= 1.0 + 0.34 * tooth;
	// --- sparks drawn in, each with its tail
	for (int k = 0; k < 2; k++) {
		float m = float(k);
		vec2 q = vec2((a + t * (0.42 + 0.20 * m)) / 6.28318 * (13.0 + 8.0 * m) + l * 2.4, l * (3.4 + 1.5 * m) + t * (0.95 + 0.45 * m));
		q.x = mod(q.x, 13.0 + 8.0 * m);
		vec2 cl = floor(q);
		float h = hash(cl + m * 31.0);
		vec2 d = fract(q) - vec2(0.2 + 0.6 * hash(cl + 7.0), 0.25 + 0.3 * hash(cl + 3.0));
		float spark = exp(-pow(d.x / 0.050, 2.0)) * (d.y < 0.0 ? exp(-pow(d.y / 0.045, 2.0)) : exp(-d.y / 0.22));
		c += mix(vec3(0.70, 0.60, 1.0), vec3(1.0, 0.78, 0.45), step(0.6, hash(cl + 11.0))) * spark * step(0.72, h) * smoothstep(0.14, 0.40, r) * 0.85;
	}
	// --- the eye: everything falls into the dark there; a ring burns about it, and breathes
	float claw = pow(0.5 + 0.5 * cos((turn - floor(turn)) * 6.28318 - 0.5), 1.5);        // each arm reaches in, and between them it is torn open: no ring round a dark middle, that is an eye
	float lip2 = 0.225 - 0.130 * claw + n2 * 0.10 + n3 * 0.05 + 0.008 * sin(t * 1.3);
	c *= mix(0.10, 1.0, smoothstep(lip2 - 0.03, 0.46, r));
	c *= mix(1.28, 0.74, smoothstep(0.45, 1.25, r));
	float ray = 0.5 + 0.5 * sin(a * 7.0 + l * 6.0 + t * 0.9 + n1 * 6.0);
	c += vec3(0.78, 0.56, 1.0) * exp(-pow((r - lip2) / 0.011, 2.0)) * claw * 0.34;
	c += vec3(0.46, 0.22, 0.95) * exp(-max(r - lip2, 0.0) / 0.085) * smoothstep(lip2 - 0.012, lip2, r) * (0.22 + 0.40 * ray) * (0.35 + 0.65 * claw);
	float deep = r / lip2;
	c *= smoothstep(lip2 - 0.030, lip2 - 0.008, r);
	float coil = 0.5 + 0.5 * sin(a * 3.0 + log(deep + 0.02) * 5.5 + t * 1.5 + n2 * 5.0);
	c += vec3(0.20, 0.10, 0.42) * pow(coil, 3.0) * smoothstep(0.12, 0.62, deep) * (1.0 - smoothstep(0.80, 0.97, deep)) * 0.85;
	float low = smoothstep(mist_from, mist_from + 0.14, UV.y + n2 * 0.16 + n3 * 0.10 + 0.030 * sin(UV.x * 17.0 + n1 * 8.0) + 0.018 * sin(UV.x * 41.0));                   // toward the threshold a mist of its own light lies over it, so that it ends in no line
	c = mix(c * strength, foot, low * 0.86);
	COLOR = vec4(c, 1.0);
}
