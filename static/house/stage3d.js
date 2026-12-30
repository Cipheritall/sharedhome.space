// Shared 3D parts for the villa's exterior on Today and its rooms: a little WebGL, shapes, props and light.
// No library, so it works offline and under a strict content policy.
export const SEASON = {
  winter: { lawn: '#cfd3d4', leaf: '#4b5a4c', drop: ['#ffffff'] },
  spring: { lawn: '#8a9a6a', leaf: '#667a4e', drop: [] },
  summer: { lawn: '#7d8c5c', leaf: '#56683f', drop: [] },
  autumn: { lawn: '#97895c', leaf: '#5f6a41', drop: ['#a8713a'] },
};

// ---- light by time of day: direction, sun, sky, bounce, and how bright the lamps are ----
export const LIGHT = {
  morning: { L: [0.8, 0.6, 0.42], sun: [0.56, 0.46, 0.34], sky: [0.48, 0.46, 0.47], soil: [0.33, 0.3, 0.29], lamp: 0.32 },
  day: { L: [0.62, 0.78, 0.42], sun: [0.52, 0.48, 0.41], sky: [0.5, 0.505, 0.52], soil: [0.35, 0.335, 0.32], lamp: 0.2 },
  evening: { L: [0.85, 0.4, 0.36], sun: [0.62, 0.36, 0.22], sky: [0.4, 0.35, 0.41], soil: [0.27, 0.23, 0.26], lamp: 0.95 },
  night: { L: [0.45, 0.8, 0.4], sun: [0.17, 0.18, 0.27], sky: [0.27, 0.26, 0.34], soil: [0.2, 0.17, 0.19], lamp: 1.5 },
};

// Labels start at their object, stay inside the picture, and nudge each other apart.
export function settle(labels, anchors, project, W, H, low, speed) {
  const L = [...labels].map(([k, el]) => { const [x, y] = project(anchors[k]); return { el, x, y, w: el._w || (el._w = el.offsetWidth), h: 28 }; });
  const inside = l => { l.x = Math.max(l.w / 2 + 6, Math.min(W - l.w / 2 - 6, l.x)); l.y = Math.min(H - low, l.y); };
  for (const l of L) { l.ox = l.x; l.oy = l.y; inside(l); }
  for (let n = 0; n < 10; n++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const p = L[i], q = L[j], gx = (p.w + q.w) / 2 + 5 - Math.abs(p.x - q.x), gy = (p.h + q.h) / 2 + 4 - Math.abs(p.y - q.y);
    if (gx <= 0 || gy <= 0) continue;
    if (gx < gy) { const d = (p.x < q.x ? -1 : 1) * gx / 2; p.x += d; q.x -= d; } else { const d = (p.y < q.y ? -1 : 1) * gy / 2; p.y += d; q.y -= d; }
    inside(p); inside(q);
  }
  for (const l of L) { // ease the nudge, not the object it belongs to
    const o = l.el._o || (l.el._o = [l.x - l.ox, l.y - l.oy]); o[0] += (l.x - l.ox - o[0]) * speed; o[1] += (l.y - l.oy - o[1]) * speed;
    l.el.style.transform = `translate(${(l.ox + o[0]).toFixed(1)}px,${(l.oy + o[1]).toFixed(1)}px) translate(-50%,-50%)`;
  }
}

export function stage3d(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;

  // ---- small maths (column-major 4x4) ----
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(n => n / l); };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const place = (x, y, z, { s = 1, sy = s, ry = 0, rz = 0 } = {}) => {
    const c = Math.cos(ry), n = Math.sin(ry), C = Math.cos(rz), N = Math.sin(rz);
    return new Float32Array([c * C * s, N * s, -n * C * s, 0, -c * N * sy, C * sy, n * N * sy, 0, n * s, 0, c * s, 0, x, y, z, 1]);
  };

  // ---- shapes: position, normal, colour, own light ----
  function shape(build) {
    const d = [], spin = o => { const c = Math.cos(o.ry || 0), n = Math.sin(o.ry || 0), C = Math.cos(o.rz || 0), N = Math.sin(o.rz || 0); return p => { const x = p[0] * C - p[1] * N, y = p[0] * N + p[1] * C; return [x * c + p[2] * n, y, -x * n + p[2] * c]; }; };
    const put = (p, n, c, e, o) => { const r = spin(o), q = r(p), m = r(n), a = o.at || [0, 0, 0]; d.push(q[0] + a[0], q[1] + a[1], q[2] + a[2], ...m, ...c, e); };
    const tri = (a, b, c, col, o = {}) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = unit([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]); for (const p of [a, b, c]) put(p, n, hex(col), o.e || 0, o); };
    const quad = (a, b, c, e, col, o) => { tri(a, b, c, col, o); tri(a, c, e, col, o); };
    const box = (w, h, z, col, o) => {
      const x = w / 2, k = z / 2;
      quad([-x, 0, k], [x, 0, k], [x, h, k], [-x, h, k], col, o); quad([x, 0, -k], [-x, 0, -k], [-x, h, -k], [x, h, -k], col, o);
      quad([x, 0, k], [x, 0, -k], [x, h, -k], [x, h, k], col, o); quad([-x, 0, -k], [-x, 0, k], [-x, h, k], [-x, h, -k], col, o);
      quad([-x, h, k], [x, h, k], [x, h, -k], [-x, h, -k], col, o); quad([-x, 0, -k], [x, 0, -k], [x, 0, k], [-x, 0, k], col, o);
    };
    const tube = (r1, r2, h, col, o = {}) => {
      const n = o.n || 20, k = o.k || 1, up = (r1 - r2) / h;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, at = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r * k], no = t => unit([Math.cos(t), up, Math.sin(t) / k]);
        const p = [at(a, r1, 0), at(a, r2, h), at(b, r2, h), at(b, r1, 0)], m = [no(a), no(a), no(b), no(b)];
        for (const j of [0, 1, 2, 0, 2, 3]) put(p[j], m[j], hex(col), o.e || 0, o);
        if (r2) tri([0, h, 0], at(b, r2, h), at(a, r2, h), o.top || col, o);
      }
    };
    const ball = (r, col, o = {}) => {
      const n = o.n || 14, m = Math.ceil(n * 0.6), sy = o.sy || 1, P = (i, j) => { const t = (i / n) * Math.PI * 2, f = (j / m) * Math.PI; return [Math.sin(f) * Math.cos(t), Math.cos(f), Math.sin(f) * Math.sin(t)]; };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const k of [0, 1, 2, 0, 2, 3]) put([q[k][0] * r, q[k][1] * r * sy, q[k][2] * r], q[k], hex(col), o.e || 0, o); }
    };
    build({ tri, quad, box, tube, ball });
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    return { buf, n: d.length / 10 };
  }

  // ---- shaders: one for the picture, one for the depth seen from the sun ----
  function compile(vert, frag, names) {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n${frag}`]]) {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
      gl.attachShader(pr, sh);
    }
    ['p', 'n', 'c', 'e'].forEach((a, i) => gl.bindAttribLocation(pr, i, a));
    gl.linkProgram(pr);
    return { pr, u: Object.fromEntries(names.map(k => [k, gl.getUniformLocation(pr, k)])) };
  }
  const main = compile(`attribute vec3 p,n,c;attribute float e;uniform mat4 V,M,S;varying vec3 N,C,W,Q;varying float E;void main(){vec4 w=M*vec4(p,1.);W=w.xyz;N=mat3(M)*n;C=c;E=e;Q=(S*w).xyz*.5+.5;gl_Position=V*w;}`,
    `varying vec3 N,C,W,Q;varying float E;uniform vec3 L,sun,sky,soil,eye,lampAt[8],lampIs[8];uniform vec4 T,haze;uniform float A,G,F,t,shade;uniform sampler2D D;
     float seen(vec2 q,float z){return step(z,dot(texture2D(D,q),vec4(1.,1./255.,1./65025.,1./16581375.)));}
     float light(vec3 n){if(shade<.5||Q.x<.01||Q.x>.99||Q.y<.01||Q.y>.99||Q.z>.999)return 1.;float z=Q.z-.0026-.0075*(1.-max(dot(n,L),0.)),s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=seen(Q.xy+vec2(float(i),float(j))*.00085,z);return s/9.;}
     vec3 finish(vec3 o,float own){o=mix(o,smoothstep(0.,1.,o),.22);float far=max(length(W.xz)-20.,0.);return mix(o,haze.rgb,haze.a*smoothstep(0.,9.,far)*(1.-step(.99,own)));}
     void main(){vec3 n=normalize(N),v=normalize(eye-W);
     if(F>.5){ // the pool: slow ripples, light from below at night, the sky on top
       float f=1.-smoothstep(30.,70.,distance(W,eye));vec2 q=W.xz;
       vec3 m=normalize(vec3((sin(q.x*2.1+t*.7)+sin(q.x*1.2-q.y*1.9+t*.5)+.5*sin(q.y*4.1+q.x*2.7-t*.9))*.035*f,1.,(sin(q.y*2.4-t*.6)+sin(q.x*1.9+q.y*.8+t*.45)+.5*sin(q.x*4.4-q.y*3.1+t*.8))*.035*f));
       float net=pow(.5+.5*sin(q.x*2.6+sin(q.y*2.2+t*.5)*1.4+t*.3),6.)+pow(.5+.5*sin(q.y*2.9+sin(q.x*2.4-t*.4)*1.3),6.);
       vec3 o=T.rgb*(.35+.75*(sky+sun))+T.rgb*lampIs[7]*.55+vec3(.9,1.,1.)*net*.05*(sun+lampIs[7]*.5);
       o=mix(o,haze.rgb,.08+pow(1.-max(dot(m,v),0.),4.)*.6);o+=sun*1.2*pow(max(dot(reflect(-L,m),v),0.),120.);
       o*=mix(.75,1.,light(vec3(0.,1.,0.)));gl_FragColor=vec4(finish(o,0.),1.)*A;return;}
     vec3 c=mix(C,C*T.rgb,T.a);float s=light(n),own=max(max(E,0.),G),gloss=max(-E,0.);vec3 l=mix(soil,sky,n.y*.5+.5)*mix(.8,1.,s)+sun*max(dot(n,L),0.)*s,r=reflect(-v,n),shine=sun*pow(max(dot(r,L),0.),60.)*s;
     for(int i=0;i<8;i++){vec3 d=lampAt[i]-W;float g=dot(d,d);vec3 k=d*inversesqrt(g+.001);float a=1./(1.+g*.34);l+=lampIs[i]*(max(dot(n,k),0.)*.8+.2)*a;shine+=lampIs[i]*pow(max(dot(r,k),0.),48.)*a*1.6;}
     float edge=pow(1.-max(dot(n,v),0.),4.);
     vec3 o=mix(c*l,c,own)+gloss*(shine*mix(vec3(1.),c*1.7,step(.75,gloss))+mix(soil,haze.rgb,r.y*.5+.5)*(.1+.55*edge)*mix(vec3(1.),c*1.8,step(.75,gloss)));
     gl_FragColor=vec4(finish(o,own),1.)*A;}`, ['V', 'M', 'S', 'L', 'sun', 'sky', 'soil', 'lampAt', 'lampIs', 'eye', 'T', 'haze', 'A', 'G', 'F', 't', 'shade', 'D']);
  if (!main) return null;
  const depth = compile('attribute vec3 p;uniform mat4 S,M;varying float z;void main(){gl_Position=S*M*vec4(p,1.);z=gl_Position.z*.5+.5;}', 'varying float z;void main(){vec4 k=fract(clamp(z,0.,.9999)*vec4(1.,255.,65025.,16581375.));gl_FragColor=k-k.yzww*vec4(1./255.,1./255.,1./255.,0.);}', ['S', 'M']);
  const U = main.u;
  gl.useProgram(main.pr); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  // The sun's own picture of the scene. Without it, things simply cast no shadow.
  const SIZE = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)), map = depth && gl.createFramebuffer(), tex = gl.createTexture();
  let mapped = false;
  if (map) {
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIZE, SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SIZE, SIZE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, map); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    mapped = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  let shot = null;
  let bound = null;
  const wire = mesh => { if (bound !== mesh) { bound = mesh; gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf); [[3, 0], [3, 12], [3, 24], [1, 36]].forEach(([n, o], i) => gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o)); } };
  function draw(mesh, M, { tint, a = 1, glow = 0, sea = 0 } = {}) {
    wire(mesh);
    gl.uniformMatrix4fv(U.M, false, M); gl.uniform4f(U.T, ...(tint || [0, 0, 0]), tint ? 1 : 0); gl.uniform1f(U.A, a); gl.uniform1f(U.G, glow); gl.uniform1f(U.F, sea);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
  }

  // ---- things both islands use ----
  const BRASS = '#c79a4b', thing = {
    flake: shape(k => k.ball(0.03, '#ffffff', { e: 0.4, n: 5 })),
    bulb: shape(k => { k.ball(0.17, '#fff1d6', { n: 16 }); }), cord: shape(k => { k.box(0.012, 1, 0.012, '#1c1b1f'); }), ring: shape(k => k.tube(0.09, 0.07, 0.09, BRASS, { at: [0, 0.13, 0], n: 12, e: -0.9 })),
    letter: shape(k => { k.box(0.46, 0.3, 0.014, '#f5efe4'); k.tri([-0.23, 0.3, 0.012], [0, 0.12, 0.016], [0.23, 0.3, 0.012], '#e2d8c6'); k.ball(0.035, '#7c2530', { at: [0, 0.13, 0.014], sy: 1, n: 10 }); }),
    gold: shape(k => k.tube(0.3, 0.3, 1, '#d2a24a', { top: '#ecc673', n: 30, e: -0.85 })), glass: shape(k => k.tube(0.34, 0.34, 1, '#dfe9ec', { n: 30, e: -0.6 })),
    bag: shape(k => { k.box(0.34, 0.46, 0.2, '#b99a72'); k.box(0.3, 0.015, 0.16, '#6e5740', { at: [0, 0.455, 0] }); for (const s of [-1, 1]) k.box(0.012, 0.12, 0.012, '#8a6d4e', { at: [s * 0.07, 0.46, 0.09] }); k.box(0.14, 0.012, 0.012, '#8a6d4e', { at: [0, 0.57, 0.09] }); }),
    lantern: shape(k => { k.box(0.26, 0.03, 0.26, '#1c1b1f'); k.box(0.26, 0.03, 0.26, '#1c1b1f', { at: [0, 0.4, 0] }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.02, 0.4, 0.02, '#1c1b1f', { at: [x * 0.115, 0, z * 0.115] }); k.tube(0.05, 0.05, 0.16, '#f7ead2', { at: [0, 0.03, 0], n: 12, e: 0.5 }); k.tube(0.03, 0.004, 0.1, '#ffc56b', { at: [0, 0.2, 0], n: 8, e: 1 }); }),
    beam: shape(k => { k.box(1.5, 0.035, 0.035, BRASS, { e: -0.9 }); k.ball(0.05, BRASS, { at: [0, 0.03, 0], e: -0.9, n: 12 }); }), pan: shape(k => { k.tube(0.07, 0.27, 0.07, BRASS, { n: 26, e: -0.9 }); for (const a of [0, 2.1, 4.2]) k.tri([Math.cos(a) * 0.255, 0.07, Math.sin(a) * 0.255], [0, 0.62, 0], [Math.cos(a) * 0.255 + 0.012, 0.07, Math.sin(a) * 0.255 + 0.012], BRASS); }), post: shape(k => { k.tube(0.26, 0.24, 0.05, BRASS, { n: 28, e: -0.9 }); k.tube(0.03, 0.02, 1.25, BRASS, { n: 12, e: -0.9 }); k.ball(0.055, BRASS, { at: [0, 1.29, 0], e: -0.9, n: 12 }); }), weight: shape(k => { k.tube(0.1, 0.1, 0.16, '#ffffff', { n: 20, e: -0.5 }); k.tube(0.035, 0.05, 0.06, BRASS, { at: [0, 0.16, 0], n: 12, e: -0.9 }); }),
    marker: shape(k => { for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, b = a + Math.PI / 18, p = (t, r) => [Math.cos(t) * r, 0.02, Math.sin(t) * r]; k.quad(p(b, 0.27), p(b, 0.32), p(a, 0.32), p(a, 0.27), '#ffffff', { e: 0.55 }); } }),
    pool: shape(k => k.quad([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 0, -0.5], [-0.5, 0, -0.5], '#ffffff')),
  };
  const PEOPLE = { a: hex('#4a6fc4'), b: hex('#c0563f'), both: hex('#8a6a9a') }, I = place(0, 0, 0);
  // Draws the scene as the sun sees it: `list` casts shadows within `reach` of `mid`.
  function shine(T, mid, reach, list) {
    const L = unit(T.L), z = L, x = unit([z[2], 0, -z[0]]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], far = reach * 2.6, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], grid = (2 * reach) / SIZE, snap = v => Math.round(v / grid) * grid;
    shot = new Float32Array([x[0] / reach, y[0] / reach, -z[0] / far, 0, x[1] / reach, y[1] / reach, -z[1] / far, 0, x[2] / reach, y[2] / reach, -z[2] / far, 0, -snap(dot(x, mid)) / reach, -snap(dot(y, mid)) / reach, dot(z, mid) / far, 1]);
    if (!mapped) return;
    gl.useProgram(depth.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, map); gl.viewport(0, 0, SIZE, SIZE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(depth.u.S, false, shot);
    for (const [m, M, o] of list) if (!o?.a) { wire(m); gl.uniformMatrix4fv(depth.u.M, false, M); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(main.pr);
  }
  function begin(V, T, { dim = 1, lamps = [], haze, eye, time = 0 }) {
    gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix4fv(U.V, false, V); gl.uniform3f(U.L, ...unit(T.L)); for (const k of ['sun', 'sky', 'soil']) gl.uniform3f(U[k], ...T[k].map(v => v * dim));
    const at = new Float32Array(24), is = new Float32Array(24); lamps.slice(0, 8).forEach(([x, y, z, n, c = [1, 0.7, 0.42]], i) => { at.set([x, y, z], i * 3); is.set(c.map(v => v * n), i * 3); }); gl.uniform3fv(U.lampAt, at); gl.uniform3fv(U.lampIs, is); gl.uniform4f(U.haze, ...(haze || [0, 0, 0]), haze ? 1 : 0); gl.uniform3f(U.eye, ...eye); gl.uniform1f(U.t, time);
    gl.uniform1f(U.shade, mapped && shot ? 1 : 0); if (shot) gl.uniformMatrix4fv(U.S, false, shot); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.D, 0);
  }
  // `sharp` goes down on slow devices.
  function size(sharp = 2) {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(sharp, devicePixelRatio || 1), w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    return [box.width, box.height];
  }
  const drop = list => { for (const m of list) if (m) gl.deleteBuffer(m.buf); bound = null; };
  return { gl, hex, unit, mul, place, shape, draw, thing, PEOPLE, I, begin, shine, size, drop, person: folk({ shape, place, mul, drop, thing, hex }) };
}

// ---- people: slender, like the figures in an architect's model ----
export const LOOKS = {
  skin: ['#f1d3ba', '#e0b48f', '#c48e63', '#a06a42', '#74482c', '#4c2e1d'],
  hair: ['none', 'short', 'parted', 'curly', 'bob', 'long', 'bun', 'tail'],
  hairColor: ['#1f1916', '#4a3021', '#7d5232', '#b98d54', '#8d8a88', '#e4e0da', '#7a2f22'],
  face: ['none', 'glasses', 'shades', 'moustache', 'beard'],
  top: ['shirt', 'knit', 'blazer', 'suit', 'coat', 'dress'],
  topColor: ['#f1ece2', '#b98f62', '#24334f', '#3b3b40', '#6a2430', '#2d4a3e', '#8fa3b0', '#17161a'],
  legs: ['#17161a', '#3b3b40', '#24334f', '#b9a78a', '#e8e1d3', '#5b4433'],
  hat: ['none', 'fedora', 'panama', 'beret'],
  extra: ['none', 'scarf', 'bag', 'flute', 'book', 'briefcase'],
};
export const lookOf = (who, saved) => { const d = { skin: LOOKS.skin[1], hair: who === 'a' ? 'parted' : 'short', hairColor: LOOKS.hairColor[who === 'a' ? 1 : 0], face: 'none', top: who === 'a' ? 'blazer' : 'knit', topColor: LOOKS.topColor[who === 'a' ? 2 : 1], legs: LOOKS.legs[who === 'a' ? 3 : 1], hat: 'none', extra: 'none' }; for (const k in LOOKS) if (LOOKS[k].includes(saved?.[k])) d[k] = saved[k]; return d; };

// Builds a figure once per look, then poses it: { walk, toast, t }. `own` is the ring at their feet.
function folk({ shape, place, mul, drop, thing, hex }) {
  const made = {};
  function build(L) {
    const jacket = L.top === 'blazer' || L.top === 'suit' || L.top === 'coat', C = L.topColor, inner = L.top === 'shirt' || C !== '#f1ece2' ? '#f1ece2' : '#24334f', legs = L.top === 'suit' ? C : L.legs, shoe = '#1b1613', H = 1.655;
    const body = shape(k => {
      if (L.top === 'dress') { k.tube(0.235, 0.125, 0.62, C, { at: [0, 0.5, 0], n: 26, k: 0.82 }); k.tube(0.125, 0.155, 0.3, C, { at: [0, 1.1, 0], n: 24, k: 0.72 }); } else {
        k.ball(jacket ? 0.1 : 0.122, legs, { at: [0, 0.92, 0], sy: 0.9, n: 18 }); k.tube(0.138, 0.128, 0.16, L.top === 'shirt' ? legs : C, { at: [0, 0.95, 0], n: 24, k: 0.74 }); k.tube(0.128, 0.17, 0.32, C, { at: [0, 1.1, 0], n: 24, k: 0.7 }); if (L.top === 'shirt') k.tube(0.134, 0.132, 0.035, '#2a1d15', { at: [0, 1.08, 0], n: 24, k: 0.74 });
      }
      k.ball(0.171, C, { at: [0, 1.405, 0], sy: 0.4, n: 20 });
      if (jacket) { k.tube(L.top === 'coat' ? 0.215 : 0.17, 0.142, L.top === 'coat' ? 0.52 : 0.22, C, { at: [0, L.top === 'coat' ? 0.58 : 0.87, 0], n: 26, k: 0.8 }); k.tri([-0.062, 1.44, 0.1], [0, 1.16, 0.127], [0.062, 1.44, 0.1], inner); for (const s of [-1, 1]) k.tri([s * 0.062, 1.45, 0.105], [s * 0.115, 1.36, 0.115], [0, 1.14, 0.135], C, { e: 0.08 }); if (L.top === 'suit') k.tri([-0.018, 1.42, 0.118], [0, 1.2, 0.136], [0.018, 1.42, 0.118], '#6a2430'); if (L.top === 'coat') { k.tube(0.148, 0.148, 0.045, C, { at: [0, 1.07, 0], n: 24, k: 0.8, e: 0.06 }); } }
      if (L.top === 'knit') k.tube(0.066, 0.06, 0.1, C, { at: [0, 1.44, 0], n: 18 }); else if (L.top === 'shirt') for (const s of [-1, 1]) k.box(0.075, 0.045, 0.02, C, { at: [s * 0.04, 1.44, 0.062], rz: s * -0.5 });
      k.tube(0.052, 0.047, 0.13, L.skin, { at: [0, 1.43, 0], n: 16 });
      // a face suggested rather than drawn
      k.ball(0.107, L.skin, { at: [0, H, 0], sy: 1.24, n: 24 }); k.ball(0.082, L.skin, { at: [0, H - 0.065, 0.022], sy: 0.95, n: 18 }); k.tube(0.017, 0.007, 0.055, L.skin, { at: [0, H - 0.035, 0.107], n: 8 }); for (const s of [-1, 1]) { k.ball(0.019, L.skin, { at: [s * 0.107, H - 0.015, 0], sy: 1.5, n: 8 }); k.box(0.028, 0.006, 0.006, '#2a2020', { at: [s * 0.038, H + 0.004, 0.101] }); k.box(0.036, 0.006, 0.006, L.hairColor, { at: [s * 0.039, H + 0.032, 0.1] }); } k.box(0.036, 0.006, 0.006, '#8f4a40', { at: [0, H - 0.072, 0.1] });
      const c = L.hairColor, hat = L.hat !== 'none';
      if (L.hair !== 'none') k.ball(0.117, c, { at: [0, H + 0.028, -0.016], sy: 1.16, n: 22 });
      if (L.hair === 'parted') { k.ball(0.075, c, { at: [0.035, H + 0.108, 0.052], sy: 0.52, n: 14 }); k.ball(0.055, c, { at: [-0.055, H + 0.1, 0.045], sy: 0.5, n: 12 }); }
      if (L.hair === 'curly') for (let i = 0; i < 26; i++) { const t = i * 2.4, f = Math.acos(1 - (i + 0.5) / 20), z = Math.sin(f) * Math.sin(t); if (z > 0.5 && Math.cos(f) < 0.6) continue; if (hat && Math.cos(f) > 0.3) continue; k.ball(0.042, c, { at: [Math.sin(f) * Math.cos(t) * 0.118, H + 0.035 + Math.cos(f) * 0.135, z * 0.115 - 0.012], n: 8 }); }
      if (L.hair === 'bob' || L.hair === 'long') { const n = L.hair === 'long' ? 0.34 : 0.15; k.tube(0.105, 0.121, n, c, { at: [0, H - n + 0.02, -0.03], n: 22, k: 0.72 }); for (const s of [-1, 1]) k.ball(0.036, c, { at: [s * 0.1, H - 0.05, 0.03], sy: 2.1, n: 10 }); k.ball(0.105, L.skin, { at: [0, H - 0.005, 0.0165], sy: 1.14, n: 22 }); }
      if (L.hair === 'bun') k.ball(0.057, c, { at: [0, H + 0.045, -0.145], n: 14 });
      if (L.hair === 'tail') { k.ball(0.036, c, { at: [0, H + 0.05, -0.135], n: 10 }); for (let i = 0; i < 6; i++) k.ball(0.04 - i * 0.0035, c, { at: [0, H + 0.01 - i * 0.045, -0.155 - Math.sin(i * 0.6) * 0.012], n: 9 }); }
      if (L.face === 'glasses' || L.face === 'shades') { for (const s of [-1, 1]) { if (L.face === 'shades') k.box(0.062, 0.042, 0.012, '#101014', { at: [s * 0.041, H - 0.016, 0.106], e: -0.7 }); else for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; k.ball(0.0042, '#2a2020', { at: [s * 0.041 + Math.cos(a) * 0.028, H + 0.004 + Math.sin(a) * 0.024, 0.112], n: 5 }); } k.box(0.005, 0.006, 0.11, '#2a2020', { at: [s * 0.104, H + 0.006, 0.055] }); } k.box(0.022, 0.005, 0.006, '#2a2020', { at: [0, H + 0.008, 0.113] }); }
      if (L.face === 'moustache') for (const s of [-1, 1]) k.ball(0.02, c, { at: [s * 0.017, H - 0.054, 0.1], sy: 0.4, n: 8 });
      if (L.face === 'beard') { k.ball(0.086, c, { at: [0, H - 0.075, 0.02], sy: 0.86, n: 18 }); k.ball(0.066, L.skin, { at: [0, H - 0.02, 0.05], sy: 0.9, n: 14 }); }
      const y = H + 0.085;
      if (L.hat === 'fedora' || L.hat === 'panama') { const m = L.hat === 'panama' ? '#eadfc7' : '#33302f', b = L.hat === 'panama' ? '#24334f' : '#17161a'; k.tube(0.205, 0.2, 0.012, m, { at: [0, y, 0], n: 30, k: 1.1 }); k.tube(0.122, 0.1, 0.115, m, { at: [0, y + 0.01, 0], n: 26, k: 1.1 }); k.tube(0.1245, 0.12, 0.03, b, { at: [0, y + 0.012, 0], n: 26, k: 1.1 }); }
      if (L.hat === 'beret') k.ball(0.145, '#6a2430', { at: [0.025, H + 0.118, -0.012], sy: 0.4, n: 20 });
      if (L.extra === 'scarf') { k.tube(0.083, 0.072, 0.07, '#b98f62', { at: [0, 1.435, 0.006], n: 20 }); k.box(0.055, 0.36, 0.018, '#b98f62', { at: [0.045, 1.09, 0.135] }); }
      if (L.extra === 'bag') { k.box(0.2, 0.15, 0.07, '#7a4a2c', { at: [-0.27, 0.86, 0.02], e: -0.3 }); k.box(0.02, 0.5, 0.012, '#7a4a2c', { at: [-0.175, 0.98, 0.04], rz: 0.1 }); }
    });
    const arm = shape(k => { const sleeve = L.top === 'dress' ? 0 : 0.52; k.ball(0.056, C, { n: 12 }); if (sleeve) { k.tube(0.039, 0.052, 0.28, C, { at: [0, -0.28, 0], n: 14 }); k.tube(0.034, 0.039, 0.24, C, { at: [0, -0.52, 0], n: 14 }); if (jacket) k.tube(0.03, 0.03, 0.02, inner, { at: [0, -0.538, 0], n: 12 }); } else { k.tube(0.03, 0.041, 0.28, L.skin, { at: [0, -0.28, 0], n: 14 }); k.tube(0.024, 0.03, 0.25, L.skin, { at: [0, -0.53, 0], n: 14 }); } k.ball(0.032, L.skin, { at: [0, -0.565, 0], sy: 1.45, n: 10 }); });
    const flute = shape(k => { k.tube(0.03, 0.03, 0.006, '#ffffff', { e: -0.5, n: 14 }); k.tube(0.004, 0.004, 0.09, '#ffffff', { n: 6 }); k.tube(0.012, 0.026, 0.12, '#f0d28a', { at: [0, 0.09, 0], n: 14, e: 0.35 }); });
    const held = shape(k => { if (L.extra === 'book') { k.box(0.13, 0.18, 0.035, '#6a2430', { at: [0, -0.68, 0.02] }); k.box(0.012, 0.17, 0.028, '#f1ece2', { at: [0.066, -0.675, 0.02] }); } else if (L.extra === 'briefcase') { k.box(0.09, 0.26, 0.36, '#5b3a26', { at: [0, -0.88, 0], e: -0.35 }); k.box(0.02, 0.05, 0.1, '#2a1d15', { at: [0, -0.62, 0] }); for (const z of [-0.09, 0.09]) k.box(0.096, 0.03, 0.03, '#c79a4b', { at: [0, -0.7, z], e: -0.9 }); } else k.tri([0, 0, 0], [0, 0, 0], [0, 0, 0], C); });
    const leg = shape(k => { const col = L.top === 'dress' ? L.skin : legs; k.tube(0.055, 0.078, 0.44, col, { at: [0, -0.44, 0], n: 16 }); k.tube(0.037, 0.055, 0.42, col, { at: [0, -0.86, 0], n: 16 }); k.ball(0.045, shoe, { at: [-0.012, -0.885, 0], sy: 0.75, n: 12, e: -0.4 }); k.ball(0.04, shoe, { at: [-0.085, -0.895, 0], sy: 0.55, n: 12, e: -0.4 }); k.ball(0.04, shoe, { at: [-0.05, -0.895, 0], sy: 0.6, n: 12, e: -0.4 }); });
    return { body, arm, held, flute, leg };
  }
  return function person(add, who, look, own, base, { walk = 0, toast = 0, t = 0 } = {}) {
    const key = JSON.stringify(look);
    if (made[who]?.key !== key) { if (made[who]) drop(Object.values(made[who].part)); made[who] = { key, part: build(look) }; }
    const { body, arm, held, flute, leg } = made[who].part, q = Math.PI / 2, step = Math.sin(t * 6.2) * 0.42 * walk;
    add(thing.marker, mul(base, place(0, 0, 0)), { tint: hex(own), a: 0.999 });
    add(body, mul(base, place(0, Math.abs(Math.cos(t * 6.2)) * 0.018 * walk, 0, { sy: 1 + Math.sin(t * 1.5) * 0.0025, rz: walk ? 0 : Math.sin(t * 0.55) * 0.012 })));
    for (const s of [-1, 1]) {
      add(leg, mul(base, place(s * 0.075, 0.93, 0, { ry: q + (walk ? 0 : s * 0.12), rz: s * step })));
      const glass = s > 0 && (toast || look.extra === 'flute'), lift = toast ? 1.75 + Math.sin(t * 1.2) * 0.06 : 1.05, M = mul(place(s * 0.193, 1.395, 0, { rz: s * (glass ? 0.16 : 0.09) }), place(0, 0, 0, { ry: q, rz: glass ? -lift : -s * step * 0.7 - 0.06 }));
      add(arm, mul(base, M));
      if (glass) { const d = 0.6; add(flute, mul(base, place(0.2 + Math.sin(0.16) * d * 0.4, 1.395 - Math.cos(lift) * d - 0.02, Math.sin(lift) * d))); } else if (s > 0 && (look.extra === 'book' || look.extra === 'briefcase')) add(held, mul(base, M));
    }
  };
}
