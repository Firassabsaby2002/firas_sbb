/* Footer rose — a procedural, softly lit 3D rose drawn with plain WebGL (no libraries).
   Falls back to the CSS bloom if WebGL is unavailable. Respects prefers-reduced-motion. */
(function () {
  'use strict';
  var canvas = document.getElementById('roseCanvas');
  if (!canvas) return;
  var gl = null;
  try { gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
  if (!gl) { canvas.remove(); return; }
  document.documentElement.classList.add('has-webgl-rose');

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- tiny matrix helpers (column-major) ---------- */
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  function persp(fov, asp, n, f) {
    var t = 1 / Math.tan(fov / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f);
    return o;
  }
  function lookAt(e, c, u) {
    var z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross(u, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
      -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function trans(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }

  /* ---------- geometry ---------- */
  var P = [], N = [], C = [], I = [];
  var deg = Math.PI / 180;

  // One petal / leaf: a bent, cupped surface placed around the rose's vertical axis.
  function addPart(o) {
    var U = 12, V = 16, base = P.length / 3, verts = [];
    var ct = Math.cos(o.tilt), st = Math.sin(o.tilt), ca = Math.cos(o.az), sa = Math.sin(o.az);
    for (var j = 0; j <= V; j++) {
      var v = j / V;
      var w = o.leaf
        ? o.W * Math.pow(Math.sin(Math.PI * v), 0.9) * (1 - 0.15 * v)
        : o.W * Math.pow(Math.sin(Math.PI * (0.06 + v * 0.5 + v * v * 0.26)), 0.7);
      for (var i = 0; i <= U; i++) {
        var u = i / U * 2 - 1;
        var x = u * w;
        var y = v * o.L;
        var z = -o.cup * u * u * w;                                  // cupped across the width
        z += o.bend * v * v * o.L;                                   // leans in (−) or out (+)
        if (v > 0.5) z += o.roll * Math.pow((v - 0.5) / 0.5, 2) * o.L; // tip rolls back
        z += o.curl * Math.pow(Math.abs(u), 3) * v * o.L;            // edges flick outward
        z += o.wave * Math.sin(u * 5 + o.az * 3) * v * 0.02;         // gentle natural ripple
        // tilt away from the axis, push out by radius, lift, then spin around the axis
        var y1 = y * ct - z * st, z1 = y * st + z * ct + o.r;
        y1 += o.y0;
        var X = x * ca + z1 * sa, Z = -x * sa + z1 * ca;
        verts.push(X, y1, Z);
        // colour: deep at the base, lighter toward the edge and tip
        var col;
        if (o.leaf) {
          col = mix(o.c0, o.c1, v * 0.8 + Math.abs(u) * 0.2);
          if (Math.abs(u) < 0.08) col = mix(col, o.c2, 0.55);       // midrib
        } else {
          var edge = Math.min(1, Math.pow(v, 1.4) * 0.85 + Math.pow(Math.abs(u), 2) * v * 0.6);
          col = mix(o.c0, o.c1, Math.min(1, v * 1.4));
          col = mix(col, o.c2, edge);
          var ao = 0.55 + 0.45 * Math.min(1, v * 2.2);                // soft occlusion at the base
          col = [col[0] * ao, col[1] * ao, col[2] * ao];
        }
        C.push(col[0], col[1], col[2]);
      }
    }
    for (var k = 0; k < verts.length; k++) P.push(verts[k]);
    for (j = 0; j < V; j++) for (i = 0; i < U; i++) {
      var a = base + j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1;
      I.push(a, c, b, b, c, d);
    }
  }

  var DEEP = hex('#B23A5C'), MID = hex('#E68399'), EDGE = hex('#F7C4C8');
  var INNER0 = hex('#B0284F'), INNER1 = hex('#DA5677'), INNER2 = hex('#F39BAE');
  var COUNT = 26, GOLD = 137.508 * deg;

  // leaves first (beneath), then sepals, then petals outer → inner
  [[20, 1.0], [140, 0.92], [255, 0.86]].forEach(function (lf) {
    addPart({ leaf: true, L: 1.28 * lf[1], W: 0.4 * lf[1], tilt: 104 * deg, az: lf[0] * deg, r: 0.12, y0: -0.2,
      cup: 0.22, bend: 0.1, roll: 0.05, curl: 0, wave: 1,
      c0: hex('#4F6147'), c1: hex('#9DB08D'), c2: hex('#3E4E38') });
  });
  for (var s = 0; s < 5; s++) {
    addPart({ leaf: true, L: 0.42, W: 0.1, tilt: 118 * deg, az: (s * 72 + 36) * deg, r: 0.06, y0: -0.1,
      cup: 0.3, bend: 0.15, roll: 0.1, curl: 0, wave: 0,
      c0: hex('#566A4D'), c1: hex('#8FA27F'), c2: hex('#465840') });
  }
  for (var k = COUNT - 1; k >= 0; k--) {
    var t = k / (COUNT - 1);
    var L = 0.3 + 0.5 * Math.pow(t, 0.6);
    addPart({
      L: L,
      W: L * (0.5 + 0.32 * t),
      tilt: (3 + 82 * Math.pow(t, 1.5)) * deg,
      az: k * GOLD,
      r: 0.025 + 0.11 * Math.pow(t, 0.8),
      y0: -0.16 * t,
      cup: 1.05 - 0.6 * t,
      bend: -0.22 * Math.pow(1 - t, 2) + 0.06 * t,
      roll: 0.42 * Math.max(0, (t - 0.4) / 0.6),
      curl: 0.34 * t,
      wave: t,
      c0: t < 0.35 ? INNER0 : DEEP,
      c1: t < 0.35 ? INNER1 : MID,
      c2: t < 0.35 ? INNER2 : EDGE
    });
  }

  // smooth normals from faces
  for (var n0 = 0; n0 < P.length; n0++) N.push(0);
  for (var f = 0; f < I.length; f += 3) {
    var ia = I[f] * 3, ib = I[f + 1] * 3, ic = I[f + 2] * 3;
    var e1 = [P[ib] - P[ia], P[ib + 1] - P[ia + 1], P[ib + 2] - P[ia + 2]];
    var e2 = [P[ic] - P[ia], P[ic + 1] - P[ia + 1], P[ic + 2] - P[ia + 2]];
    var fn = cross(e1, e2);
    [ia, ib, ic].forEach(function (q) { N[q] += fn[0]; N[q + 1] += fn[1]; N[q + 2] += fn[2]; });
  }

  /* ---------- shaders ---------- */
  var vs = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uM;uniform mat4 uVP;uniform mat3 uNM;' +
    'varying vec3 vN;varying vec3 vC;varying vec3 vW;' +
    'void main(){vec4 w=uM*vec4(aP,1.0);vW=w.xyz;vN=uNM*aN;vC=aC;gl_Position=uVP*w;}';
  var fs = 'precision mediump float;varying vec3 vN;varying vec3 vC;varying vec3 vW;uniform vec3 uEye;' +
    'void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uEye-vW);' +
    'vec3 l1=normalize(vec3(-0.45,0.85,0.55));vec3 l2=normalize(vec3(0.7,0.25,0.45));vec3 l3=normalize(vec3(0.1,0.35,-1.0));' +
    'float d1=max((dot(n,l1)+0.3)/1.3,0.0);float d2=max(dot(n,l2),0.0);' +
    'float tr=max(dot(-n,l1),0.0)*0.38;' +
    'float rim=pow(1.0-max(dot(n,v),0.0),2.6)*0.38+max(dot(n,l3),0.0)*0.18;' +
    'float sp=pow(max(dot(n,normalize(l1+v)),0.0),30.0)*0.14;' +
    'float hemi=0.5+0.5*n.y;vec3 amb=mix(vec3(0.55,0.3,0.36),vec3(1.0,0.86,0.86),hemi)*0.42;'+
    'vec3 c=vC*(amb+0.8*d1+0.18*d2)+vC*tr*vec3(1.0,0.68,0.72)*1.2+rim*vec3(1.0,0.7,0.76)*0.45+vec3(sp);' +
    'c=c/(1.0+c*0.1);c=mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,1.18);gl_FragColor=vec4(c,1.0);}';
  function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) { document.documentElement.classList.remove('has-webgl-rose'); canvas.remove(); return; }
  gl.useProgram(prog);

  function buf(data, attr, size) {
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, attr); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
  buf(P, 'aP', 3); buf(N, 'aN', 3); buf(C, 'aC', 3);
  var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  var big = P.length / 3 > 65535;
  var ext = big ? gl.getExtension('OES_element_index_uint') : null;
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(I) : new Uint16Array(I), gl.STATIC_DRAW);
  var idxType = big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  if (big && !ext) { canvas.remove(); return; }

  var uM = gl.getUniformLocation(prog, 'uM'), uVP = gl.getUniformLocation(prog, 'uVP'), uNM = gl.getUniformLocation(prog, 'uNM'), uEye = gl.getUniformLocation(prog, 'uEye');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  var eye = [0, 2.35, 3.55];
  var VP = mul(persp(30 * deg, 1, 0.1, 20), lookAt(eye, [0, 0.02, 0], [0, 1, 0]));

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw(time) {
    resize();
    var still = reduceMQ.matches;
    var tt = still ? 0 : time / 1000;
    var ang = still ? 0.6 : tt * 0.32;
    var bob = still ? 0 : Math.sin(tt * 0.9) * 0.05;
    var sway = still ? 0 : Math.sin(tt * 0.6) * 0.06;
    var M = mul(trans(0, bob, 0), mul(rotX(0.12 + sway), rotY(ang)));
    gl.uniformMatrix4fv(uM, false, M);
    gl.uniformMatrix4fv(uVP, false, VP);
    gl.uniformMatrix3fv(uNM, false, new Float32Array([M[0], M[1], M[2], M[4], M[5], M[6], M[8], M[9], M[10]]));
    gl.uniform3fv(uEye, eye);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, I.length, idxType, 0);
  }

  var visible = false, raf = 0;
  function loop(t) { draw(t); if (visible && !reduceMQ.matches) raf = requestAnimationFrame(loop); else raf = 0; }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '120px' });
  io.observe(canvas);
  window.addEventListener('resize', function () { if (!raf) draw(performance.now()); });
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', function () { draw(performance.now()); kick(); });
  draw(0);
})();
