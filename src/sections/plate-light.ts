// The court picture with its light. Plain WebGL2, no library.
// 1. Trail: a soft patch of light stays where the mouse was moving, and the picture bends a little there.
// 2. Beam: a wide slanted sunbeam on the wall leans slowly toward the mouse.
// 3. Always there: brighter wall, soft floor in front of the shoe, film grain.
const COLS = 160, ROWS = 90;                                     // the trail is a small, soft map
const RADIUS = 0.132, CORE = 0.025;                              // size of the patch, part of the screen height
const FADE = 0.9;                                                // seconds until about a third of the light is left
const BEND = 0.0075;                                             // strongest bend, part of the screen height

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D uPlate, uTrail;
uniform vec2 uCover;                                             // object-fit: cover
uniform float uAspect, uBeam, uPicture;                          // width / height of the screen, of the picture
void main() {
  vec4 trail = texture(uTrail, uv);
  vec2 q = (uv + trail.xy / vec2(uAspect, 1.) - .5) * uCover + .5;   // the place in the picture
  vec3 c = texture(uPlate, q).rgb;

  // the floor in front of the shoe is out of focus, with warm light under the heel
  float soft = smoothstep(.862, .895, q.y) * smoothstep(.45, .49, q.x) * smoothstep(.79, .755, q.x);
  if (soft > 0.) {
    vec3 sum = c;
    for (int i = 1; i < 25; i++) {
      float a = float(i) * 2.4;
      sum += texture(uPlate, q + vec2(cos(a) / uPicture, sin(a)) * sqrt(float(i) / 24.) * .010).rgb;
    }
    c = mix(c, sum / 25., soft);
    vec2 heel = vec2(q.x * uPicture - 1.2985, q.y - .9523);
    heel = pow(vec2(abs(heel.x), max(0., -heel.y - .16 * heel.x)) / vec2(.136, .036), vec2(4.));
    c = mix(c, vec3(.764, .564, .261), .65 * exp(-heel.x - heel.y) * soft);
  }

  // room light: the middle of the wall is brighter, bright places stay as they are
  float r = (q.x * uPicture - .898 - .28 * (.5 - q.y)) / .445;
  c *= 1. + .60 * exp(-.5 * r * r) * max(0., 1. - 1.62 * dot(c, vec3(.333)));

  // the sunbeam and the patch of light that follow the mouse
  float d = ((uv.x - uBeam) * uAspect - .133 - .612 * (.5 - uv.y)) / .296;
  c *= 1. + exp(-.5 * d * d) * mix(.36, .10, smoothstep(0., .65, uv.y));
  c += vec3(.160, .143, .102) * trail.z * smoothstep(.04, .26, dot(c, vec3(.333)));   // less on black

  // fine film grain, it does not move
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .032;
  color = vec4(c, 1.);
}`;

export function createPlateLight(canvas: HTMLCanvasElement, plate: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
  };
  texture(0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, plate);
  texture(1);                                                    // unit 1 stays active, only the trail changes
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uCover = uniform("uCover"), uAspect = uniform("uAspect"), uBeam = uniform("uBeam"), uPicture = uniform("uPicture");
  gl.uniform1i(uniform("uPlate"), 0);
  gl.uniform1i(uniform("uTrail"), 1);

  const trail = new Float32Array(COLS * ROWS * 4);               // bend x, bend y, light, unused
  let aspect = 1, beam = 0.5, glow = 0, first = true;
  let x = 0, y = 0;                                              // where the light is, in parts of the screen height

  /** Lights the trail along the way from (x0, y0) to (x1, y1). */
  const paint = (x0: number, y0: number, x1: number, y1: number, speed: number) => {
    const light = Math.min(1, (speed / 0.324) ** 2.4);           // slow movement gives almost no light
    if (light < 0.01) return;
    const dx = x1 - x0, dy = y1 - y0, length = Math.hypot(dx, dy), push = (BEND * Math.min(1, speed / 0.5)) / length;
    const cell = aspect / COLS, row = 1 / ROWS;
    const c0 = Math.max(0, Math.floor((Math.min(x0, x1) - RADIUS) / cell)), c1 = Math.min(COLS - 1, Math.ceil((Math.max(x0, x1) + RADIUS) / cell));
    const r0 = Math.max(0, Math.floor((Math.min(y0, y1) - RADIUS) / row)), r1 = Math.min(ROWS - 1, Math.ceil((Math.max(y0, y1) + RADIUS) / row));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const px = (c + 0.5) * cell - x0, py = (r + 0.5) * row - y0;
      const h = Math.min(1, Math.max(0, (px * dx + py * dy) / (length * length)));
      const s = Math.min(1, Math.max(0, (RADIUS - Math.hypot(px - h * dx, py - h * dy)) / (RADIUS - CORE)));
      const a = s * s * (3 - 2 * s), i = (r * COLS + c) * 4;
      trail[i] += (dx * push - trail[i]) * a * 0.35;             // the picture moves against the mouse
      trail[i + 1] += (dy * push - trail[i + 1]) * a * 0.35;
      trail[i + 2] = Math.max(trail[i + 2], a * light);
    }
    glow = 1;
  };

  return {
    resize(width: number, height: number, pixelRatio: number) {
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = width / height;
      const picture = plate.naturalWidth / plate.naturalHeight;
      gl.uniform2f(uCover, Math.min(1, aspect / picture), Math.min(1, picture / aspect));
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uPicture, picture);
      first = true;
    },

    /** mouse: 0 to 1 in both directions, or null before the first move. Draws only when something changed. */
    update(mouse: { x: number; y: number } | null, delta: number) {
      const dt = Math.min(delta, 0.05);
      const before = beam;
      if (mouse) beam += (mouse.x - beam) * (1 - Math.exp(-dt / 0.515));
      if (glow > 0.004) {
        const keep = Math.exp(-dt / FADE);
        for (let i = 0; i < trail.length; i++) trail[i] *= keep;
        glow *= keep;
      } else if (glow) { trail.fill(0); glow = 0; first = true; }
      if (mouse) {
        const k = 1 - Math.exp(-dt / 0.125), x0 = x, y0 = y;
        x += (mouse.x * aspect - x) * k;
        y += (mouse.y - y) * k;
        if (dt > 0) paint(x0, y0, x, y, Math.hypot(x - x0, y - y0) / dt);
      }
      if (!first && !glow && Math.abs(beam - before) < 0.00005) return;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, COLS, ROWS, 0, gl.RGBA, gl.FLOAT, trail);
      gl.uniform1f(uBeam, beam);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      first = false;
    },

    /** Puts the light under the mouse without painting a line to it. */
    jump(mouse: { x: number; y: number }) { x = mouse.x * aspect; y = mouse.y; },
  };
}
