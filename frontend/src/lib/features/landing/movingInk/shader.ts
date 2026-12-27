import type { Mountain, Painting } from './mountains.ts';

/** The shader needs a dot in every number. */
const number = (value: number) => value.toFixed(3);

function asShaderText({ dark, fade, edge, brush, wind, foot }: Mountain) {
	const values = [dark, fade, edge, brush, wind].map(number).join(', ');
	const mist = [foot.strength, foot.from, foot.to].map(number).join(', ');
	return `Mountain(${values}, vec3(${mist}))`;
}

/*
	Paints the mountains from back to front, each one a
	black edge with ink fading below it. The ink is measured along the mountain's own edge, and
	that measure moves with time, so the ink flows up and down the curves.
*/
export const vertexShader = `#version 300 es
in vec2 corner;
uniform vec4 painted; // the part of the canvas that has mountains: left, top, right, bottom
out vec2 place;
void main() {
	place = mix(painted.xy, painted.zw, corner);
	gl_Position = vec4(place.x * 2. - 1., 1. - place.y * 2., 0., 1.);
}`;

export const fragmentShaderFor = ({
	width,
	height,
	treesInFront,
	mountains
}: Painting) => `#version 300 es
precision highp float;
precision highp sampler2D;

in vec2 place;
out vec4 color;

uniform vec4 view;      // which part of the painting shows: x, y, width, height
uniform float seconds;
uniform float pixel;    // how much of the painting one screen pixel covers
uniform bool mirrored;
uniform sampler2D ridges;
uniform sampler2D noise;
uniform sampler2D trees;

const vec2 SIZE = vec2(${number(width)}, ${number(height)});
const bool TREES_IN_FRONT = ${treesInFront};
const vec3 INK = vec3(36., 35., 33.) / 255.;
const vec3 PAPER = vec3(243., 240., 232.) / 255.;

struct Mountain { float dark; float fade; float edge; float brush; float wind; vec3 foot; };
const Mountain MOUNTAINS[${mountains.length}] = Mountain[](${mountains.map(asShaderText).join(', ')});

// Clouds whose soft spots are about "cell" pixels wide and high
vec4 clouds(vec2 at, vec2 cell) { return textureLod(noise, at / (cell * 16.), 0.); }

vec3 ridge(float x, int layer) {
	float at = clamp(x / 2., 0., float(textureSize(ridges, 0).x) - 1.001);
	int left = int(at);
	return mix(
		texelFetch(ridges, ivec2(left, layer), 0).xyz,
		texelFetch(ridges, ivec2(left + 1, layer), 0).xyz,
		at - float(left)
	);
}

void cover(inout vec4 paint, vec3 with, float amount) {
	paint = paint * (1. - amount) + vec4(with, 1.) * amount;
}

// The moving ink of one mountain. "edge" is its ridge here, "below" how far under it we are.
float inkOf(int layer, vec3 edge, float below) {
	Mountain mountain = MOUNTAINS[layer];
	float id = float(layer) * 37.7; // so no two mountains share the same clouds
	float gust = seconds * mountain.wind;
	float change = gust / 18.; // how far the curls and pools have changed shape

	// How far along the mountain's edge this ink is, blown forward by the wind
	float along = edge.y - below * edge.z * .55 - gust;

	// Curls, so the ink swirls like mist and is not a sliding picture
	vec2 curl = clouds(vec2(along + gust * .35, below * .8 + change * 5. + id * 9.), vec2(260., 190.)).ba - .5;
	along += curl.x * 190. * smoothstep(0., 90., below);
	float deep = below + curl.y * 130. * smoothstep(0., 120., below);

	// Pools of pure black that travel along the edge, changing shape as they go
	float pools = clouds(vec2(along + id * 31., change * 2.2 + id * 53.), vec2(230., 90.)).r;
	pools = smoothstep(.34, .66, pools);
	float bristles = clouds(vec2(along + id * 11., change * 3. + below * .5), vec2(34., 60.)).g;

	float reach = mountain.fade * (.56 + .92 * pools);
	float body = exp(-pow(max(deep, 0.) / reach, 1.35));
	float black = exp(-below / (mountain.fade * (.035 + .075 * pools)));

	float strokes = clouds(vec2(along + id * 17., deep * .35 - change * 4. + id * 5.), vec2(90., 120.)).g;
	strokes = clamp((strokes - .5) * 2.7 + .5, 0., 1.);
	float wash = clouds(vec2(along * .9 + id * 23., deep + change * 3.), vec2(420., 260.)).b;

	float brush = mountain.brush;
	float shade = body * (1. - brush + brush * strokes * 1.35) * (.55 + .85 * wash) * (.74 + .34 * pools);
	float line = mountain.edge * black * (.34 + .72 * pools) * (.7 + .6 * bristles);
	return clamp(mountain.dark * (shade + line), 0., 1.);
}

vec4 land(vec2 at) {
	vec4 paint = vec4(0.);
	float sharp = max(1.6, pixel * 1.3);

	for (int layer = 0; layer < MOUNTAINS.length(); layer++) {
		vec3 edge = ridge(at.x, layer);
		float below = at.y - edge.x;
		float inside = clamp(below / sharp + .5, 0., 1.);
		if (inside > 0.) {
			// Fresh paper first, so nothing behind this mountain shows through its mist
			cover(paint, PAPER, inside);
			cover(paint, INK, inside * inkOf(layer, edge, max(below, 0.)));
		}
		if (layer == MOUNTAINS.length() - 1 && !TREES_IN_FRONT) {
			cover(paint, INK, textureLod(trees, at / SIZE, max(0., log2(pixel))).a);
		}
		vec3 foot = MOUNTAINS[layer].foot;
		if (at.y > foot.y && foot.x > 0.) {
			float uneven = .65 + .6 * clouds(at + float(layer) * 700., vec2(800., 170.)).a;
			cover(paint, PAPER, paint.a * foot.x * smoothstep(foot.y, foot.z, at.y) * min(uneven, 1.));
		}
	}
	// These trees stand still on their own ground, in front of everything that moves
	if (TREES_IN_FRONT) cover(paint, INK, textureLod(trees, at / SIZE, max(0., log2(pixel))).a);
	return paint;
}

// The thin broken line where land meets water
float shore(vec2 at) {
	float wave = 5. * (clouds(vec2(at.x, 300.), vec2(300.)).r - .5);
	float strength = clamp(.42 + 3. * (clouds(vec2(at.x, 4100.), vec2(210.)).g - .5), 0., .85);
	return strength * exp(-pow((at.y - 1494. - wave) / 2.6, 2.));
}

vec4 lake(vec2 at) {
	float near = at.y / SIZE.y;
	float fine = clouds(at + seconds * vec2(7.5, -5.), vec2(420., 9.)).r - .5;
	float wide = clouds(at - seconds * vec2(6., 6.5), vec2(900., 26.)).g - .5;
	vec2 bent = vec2(
		at.x + (fine + wide) * 105. * (.16 + 1.15 * near),
		SIZE.y - 1. - at.y + wide * 38. * near
	);
	float broken = clamp((fine + wide * 1.3) * 6. + .62, 0., 1.);
	float fade = .7 * pow(clamp(1. - near / .8, 0., 1.), .72);
	return land(vec2(bent.x, min(bent.y, SIZE.y - 1.))) * fade * (.45 + .55 * broken);
}

void main() {
	vec2 at = view.xy + place * view.zw;
	if (mirrored) {
		color = lake(at);
	} else {
		color = land(at);
		if (!TREES_IN_FRONT) cover(color, INK, shore(at));
	}
	// A touch of grain, so long fades have no visible steps
	float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
	color = clamp(color + color.a * grain / 200., 0., 1.);
	color.rgb = min(color.rgb, color.a);
}`;
