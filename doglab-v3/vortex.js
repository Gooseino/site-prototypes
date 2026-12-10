const gate = document.querySelector('#portal');
const stage = gate.querySelector('.portal-stage');
const art = gate.querySelector('.vortex-art');
const image = art.querySelector('img');
const canvas = art.querySelector('canvas');
const guide = gate.querySelector('.portal-guide');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function makeRenderer() {
  const gl = canvas.getContext('webgl', {alpha: true, antialias: false, premultipliedAlpha: false});
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  attach(gl.VERTEX_SHADER, `
    attribute vec2 position;
    varying vec2 uv;
    void main() {
      uv = vec2(position.x, -position.y) * 0.5 + 0.5;
      gl_Position = vec4(position, 0., 1.);
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D ink;
    uniform float t;
    void main() {
      vec2 p = uv - vec2(.494,.53);
      float r = length(p);
      float a = atan(p.y,p.x);
      float core = 1. - smoothstep(.015,.42,r);
      float twist = core * (.43 * sin(t) + .22 * sin(1.7*t - 12.*r));
      twist += .034 * sin(3.*a - 1.25*t + 8.*r);
      float w = 1. + .018 * sin(4.*a + t - 10.*r) + .009 * sin(9.*a - 1.8*t);
      vec2 sampleAt = vec2(.494,.53) + r*w*vec2(cos(a+twist),sin(a+twist));
      gl_FragColor = texture2D(ink,sampleAt);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  canvas.width = canvas.height = Math.min(1024, image.naturalWidth);
  gl.viewport(0,0,canvas.width,canvas.height);
  const time = gl.getUniformLocation(program, 't');
  return seconds => {
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    art.classList.add('ready');
  };
}

let draw = null;
let frame = 0;
let visible = false;
function schedule() {
  if (visible && !frame) frame = requestAnimationFrame(render);
}
function render(time) {
  frame = 0;
  const distance = gate.offsetHeight - stage.offsetHeight;
  const progress = distance > 0 ? Math.max(0, Math.min(1, -gate.getBoundingClientRect().top / distance)) : 0;
  const fade = Math.max(0, Math.min(1, (progress - .68) / .32));
  stage.style.setProperty('--crossing', fade);
  stage.style.setProperty('--portal-alpha', 1 - fade);
  stage.style.setProperty('--zoom', 1 + 8 * progress ** 2.4);
  guide.style.opacity = String(Math.max(0, 1 - progress * 3));
  guide.inert = progress > .33;
  if (draw && fade < 1) draw(reduced.matches ? 0 : (time * .001) % 628.3185);
  if (draw && !reduced.matches && progress < 1) schedule();
}
function configure() {
  gate.classList.toggle('is-animated', !reduced.matches);
  schedule();
}
function initializeInk() {
  try { draw = makeRenderer(); } catch { draw = null; }
  schedule();
}
if (image.complete && image.naturalWidth) initializeInk();
else image.addEventListener('load', initializeInk, {once:true});
canvas.addEventListener('webglcontextlost', () => {
  draw = null;
  art.classList.remove('ready');
});
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(gate);
new ResizeObserver(schedule).observe(stage);
window.addEventListener('scroll', schedule, {passive:true});
reduced.addEventListener('change', configure);
configure();
