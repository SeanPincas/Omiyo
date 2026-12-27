import type { Painting } from './mountains.ts';
import { makeNoise, NOISE_SIZE } from './noise.ts';
import { describeRidges } from './ridges.ts';
import { fragmentShaderFor, vertexShader } from './shader.ts';
import type { View } from './view.ts';

export type Painter = {
	paint: (view: View, seconds: number) => void;
	stop: () => void;
};

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
	const shader = gl.createShader(type)!;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	return shader;
}

/** Gives null when this device cannot paint smoothly. The still picture is used then. */
export function createPainter(
	canvas: HTMLCanvasElement,
	painting: Painting,
	ridgeFile: Uint16Array,
	trees: TexImageSource,
	{ mirrored = false, allowSlow = false } = {}
): Painter | null {
	const gl = canvas.getContext('webgl2', {
		antialias: false,
		depth: false,
		failIfMajorPerformanceCaveat: !allowSlow
	});
	if (!gl) return null;

	const program = gl.createProgram();
	gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShader));
	gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShaderFor(painting)));
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	gl.useProgram(program);

	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const place = {
		painted: uniform('painted'),
		view: uniform('view'),
		seconds: uniform('seconds'),
		pixel: uniform('pixel')
	};
	gl.uniform1i(uniform('mirrored'), mirrored ? 1 : 0);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
	const corner = gl.getAttribLocation(program, 'corner');
	gl.enableVertexAttribArray(corner);
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

	const useTexture = (slot: number, name: string, filter: number, edges: number) => {
		gl.activeTexture(gl.TEXTURE0 + slot);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(
			gl.TEXTURE_2D,
			gl.TEXTURE_MAG_FILTER,
			filter === gl.NEAREST ? filter : gl.LINEAR
		);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, edges);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, edges);
		gl.uniform1i(uniform(name), slot);
	};

	const { width, values } = describeRidges(ridgeFile, painting.mountains.length);
	useTexture(0, 'ridges', gl.NEAREST, gl.CLAMP_TO_EDGE);
	gl.texImage2D(
		gl.TEXTURE_2D,
		0,
		gl.RGBA32F,
		width,
		painting.mountains.length,
		0,
		gl.RGBA,
		gl.FLOAT,
		values
	);
	useTexture(1, 'noise', gl.LINEAR, gl.REPEAT);
	gl.texImage2D(
		gl.TEXTURE_2D,
		0,
		gl.RGBA,
		NOISE_SIZE,
		NOISE_SIZE,
		0,
		gl.RGBA,
		gl.UNSIGNED_BYTE,
		makeNoise()
	);
	useTexture(2, 'trees', gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trees);
	gl.generateMipmap(gl.TEXTURE_2D);

	return {
		paint(view, seconds) {
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.clear(gl.COLOR_BUFFER_BIT);
			const part = (y: number) => Math.min(1, Math.max(0, (y - view.y) / view.height));
			const [top, bottom] = mirrored
				? [0, part(painting.height - painting.highest)]
				: [part(painting.highest), 1];
			gl.uniform4f(place.painted, 0, top, 1, bottom);
			gl.uniform4f(place.view, view.x, view.y, view.width, view.height);
			gl.uniform1f(place.seconds, seconds);
			gl.uniform1f(place.pixel, view.width / canvas.width);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		},
		stop() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}
