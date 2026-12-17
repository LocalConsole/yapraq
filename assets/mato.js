// Mato effekti: yangi surat eskisining ustiga to'lqin bo'lib yopiladi. WebGL bo'lmasa oddiy surat qoladi.
const VS = 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 u;uniform sampler2D A,B;uniform vec2 sa,sb;uniform float p,t;uniform vec3 m;uniform float r;
vec2 fit(vec2 q,vec2 s){return (clamp(q,0.,1.)-.5)*s+.5;}
void main(){
  float f=mix(-.12,1.5,p)+.035*sin(u.x*6.+p*7.)+.018*sin(u.x*15.-p*9.);
  float d=f-u.y;                       // >0: yangi mato yopib bo'lgan joy
  float e=exp(-max(d,0.)*7.)*step(0.,d)*smoothstep(1.,.86,p);
  float w=d*30.+sin(u.x*5.+p*4.)*1.3;
  vec2 k=vec2(u.x*r,u.y)-vec2(m.x*r,m.y); float l=length(k), q=m.z*exp(-l*7.)*sin(l*42.-t*9.);
  vec2 o=vec2(.012*cos(w*.6+u.x*9.),.034*sin(w))*e+k*q*.1;
  vec3 n=texture2D(B,fit(u+o,sb)).rgb, c=texture2D(A,fit(u+k*q*.1,sa)).rgb;
  n*=1.+.42*cos(w)*e; n+=.16*smoothstep(.018,0.,abs(d-.012))*e;
  c*=1.-.5*exp(min(d,0.)*13.)*smoothstep(0.,.08,p);
  gl_FragColor=vec4(mix(c,n,smoothstep(-.002,.002,d))*(1.+q*.5),1.);}`;

function mato(cv, img) {
  const plain = { show(src) { img.src = src; } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return plain;
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return plain;
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return plain;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const L = Object.fromEntries(['A', 'B', 'sa', 'sb', 'p', 't', 'm', 'r'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  const cache = new Map();
  let a = null, b = null, job = 0, start = 0, running = false, touch = { x: .5, y: .5, t: -9e9 };

  function load(src) {
    if (!cache.has(src)) cache.set(src, new Promise((ok, no) => {
      const im = new Image(); im.onerror = no;
      im.onload = () => { try {
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); ok({ tex, r: im.width / im.height });
      } catch (e) { no(e); } };
      im.src = src;
    }).catch((e) => { cache.delete(src); throw e; }));
    return cache.get(src);
  }
  const cover = (o, r) => (o.r > r ? [r / o.r, 1] : [1, o.r / r]);
  function frame(now) {
    const D = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * D), h = Math.round(cv.clientHeight * D);
    if (!w || !b) { running = false; return; }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    const x = Math.min(1, Math.max(0, (now - start) / 1500)), p = 1 - Math.pow(1 - x, 1.5), am = Math.max(0, 1 - (now - touch.t) / 1400), r = w / h;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, (a || b).tex);
    gl.uniform1i(L.A, 0); gl.uniform1i(L.B, 1); gl.uniform2fv(L.sa, cover(a || b, r)); gl.uniform2fv(L.sb, cover(b, r));
    gl.uniform1f(L.p, p); gl.uniform1f(L.t, (now - touch.t) / 1000); gl.uniform3f(L.m, touch.x, touch.y, am * am * .5); gl.uniform1f(L.r, r);
    gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('live');
    if (x < 1 || am > 0) requestAnimationFrame(frame); else { a = b; running = false; }
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  cv.addEventListener('pointerdown', (e) => { const q = cv.getBoundingClientRect(); touch = { x: (e.clientX - q.left) / q.width, y: (e.clientY - q.top) / q.height, t: performance.now() }; wake(); });
  cv.addEventListener('webglcontextlost', () => cv.remove());
  new ResizeObserver(wake).observe(cv);
  return {
    async show(src, instant) {
      const me = ++job; img.src = src; if (instant) { cv.classList.remove('live'); b = null; }
      try {
        const n = await load(src); if (me !== job || n === b) return;
        a = b || n; start = b ? performance.now() : -9e9; b = n; wake();
      } catch { cv.classList.remove('live'); b = null; }
    },
  };
}
