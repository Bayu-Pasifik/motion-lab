import { useEffect, useRef, useState } from 'react';
import { gsap, useRaf, usePointer, fitCanvas, Scrubber, Note, lerp, clamp } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

const tlx = () => gsap.timeline({ defaults: { ease: 'none' } });

// ---- tiny raw WebGL helper: one full-screen quad + image texture ----------
const VERT = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';

function makeSource(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#ff5a36');
  grad.addColorStop(0.5, '#7a3cff');
  grad.addColorStop(1, '#19d3ff');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 9; i++) g.fillRect(((i * 97) % w) - 10, 20 + ((i * 53) % (h - 60)), 70, 14);
  g.fillStyle = '#0e0e10';
  g.font = `800 ${Math.round(h * 0.34)}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('WEBGL', w / 2, h / 2);
  return c;
}

function glQuad(canvas, frag) {
  const gl = canvas.getContext('webgl');
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeSource(1024, 512));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return {
    render(u) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      for (const [k, v] of Object.entries(u)) {
        const l = gl.getUniformLocation(prog, k);
        if (Array.isArray(v)) gl.uniform2f(l, v[0], v[1]);
        else gl.uniform1f(l, v);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    // Do not lose the context: React StrictMode re-runs effects on the same canvas.
    destroy() {
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}

const sizeCanvas = (c) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  c.width = Math.round(c.clientWidth * dpr);
  c.height = Math.round(c.clientHeight * dpr);
};

const FRAG_DISTORT = `precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform vec2 m;uniform float t,amt;
void main(){vec2 d=uv-m;float r=length(d);float f=exp(-r*r*14.)*amt;
vec2 o=normalize(d+1e-4)*f*.09*sin(t*4.-r*28.);
vec2 q=uv+o;gl_FragColor=texture2D(tex,q);}`;

const GlDistort = () => {
  const cv = useRef(null);
  const gl = useRef(null);
  const st = useRef({ m: [0.5, 0.5], tm: [0.5, 0.5], amt: 0, tamt: 0 });
  const [ok, setOk] = useState(true);
  useEffect(() => {
    sizeCanvas(cv.current);
    gl.current = glQuad(cv.current, FRAG_DISTORT);
    if (!gl.current) setOk(false);
    return () => gl.current?.destroy();
  }, []);
  const pr = usePointer(({ x, y }) => { st.current.tm = [x, y]; st.current.tamt = 1; }, { leave: () => { st.current.tamt = 0; } });
  useRaf((t) => {
    const s = st.current;
    s.m = [lerp(s.m[0], s.tm[0], 0.12), lerp(s.m[1], s.tm[1], 0.12)];
    s.amt = lerp(s.amt, prefersReducedMotion() ? 0 : s.tamt, 0.08);
    gl.current?.render({ m: s.m, t: t / 1000, amt: s.amt });
  });
  return (
    <div ref={pr} className="demo zone">
      <canvas ref={cv} className="fill-canvas" aria-label="Gambar terdistorsi di sekitar kursor" />
      {!ok && <p className="note center-abs">WebGL tidak tersedia di browser ini.</p>}
      <span className="hint-badge">Arahkan kursor ke gambar (WebGL asli)</span>
    </div>
  );
};

const FRAG_RGB = `precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform float s,off;
void main(){vec2 u=vec2(uv.x,fract(uv.y+off));
float r=texture2D(tex,u+vec2(s,0.)).r;float g=texture2D(tex,u).g;float b=texture2D(tex,u-vec2(s,0.)).b;
gl_FragColor=vec4(r,g,b,1.);}`;

const RgbShift = () => {
  const cv = useRef(null);
  const scRef = useRef(null);
  const gl = useRef(null);
  const st = useRef({ s: 0, ts: 0, off: 0 });
  const [ok, setOk] = useState(true);
  useEffect(() => {
    sizeCanvas(cv.current);
    gl.current = glQuad(cv.current, FRAG_RGB);
    if (!gl.current) setOk(false);
    const sc = scRef.current;
    let last = sc.scrollTop;
    let lt = performance.now();
    const on = () => {
      const now = performance.now();
      const v = (sc.scrollTop - last) / Math.max(1, now - lt);
      last = sc.scrollTop;
      lt = now;
      st.current.ts = clamp(v * 0.012, -0.06, 0.06);
      st.current.off = sc.scrollTop / 900;
    };
    sc.addEventListener('scroll', on, { passive: true });
    return () => { sc.removeEventListener('scroll', on); gl.current?.destroy(); };
  }, []);
  useRaf(() => {
    const s = st.current;
    s.ts = lerp(s.ts, 0, 0.05);
    s.s = lerp(s.s, prefersReducedMotion() ? 0 : s.ts, 0.2);
    gl.current?.render({ s: s.s, off: s.off });
  });
  return (
    <div className="scroller-wrap">
      <div ref={scRef} className="scroller" data-lenis-prevent>
        <div className="scroll-track" style={{ height: 2000 }}>
          <div className="pin">
            <canvas ref={cv} className="fill-canvas" aria-label="Gambar dengan pergeseran RGB mengikuti kecepatan scroll" />
            {!ok && <p className="note center-abs">WebGL tidak tersedia.</p>}
          </div>
        </div>
      </div>
      <span className="hint-badge">Gulir cepat: kanal warna terpisah ↓</span>
    </div>
  );
};

const ParticleField = () => {
  const cv = useRef(null);
  const size = useRef({ w: 0, h: 0 });
  const pts = useRef([]);
  const rot = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  useEffect(() => {
    size.current = (({ w, h }) => ({ w, h }))(fitCanvas(cv.current, 1.5));
    pts.current = Array.from({ length: 520 }, () => {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = 150 * Math.cbrt(Math.random());
      const s = Math.sqrt(1 - u * u);
      return { x: Math.cos(a) * s * r, y: u * r, z: Math.sin(a) * s * r, h: Math.random() * 60 + 160 };
    });
  }, []);
  const pr = usePointer(({ x, y }) => { rot.current.ty = (x - 0.5) * 3; rot.current.tx = (y - 0.5) * -3; });
  useRaf(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext('2d');
    const { w, h } = size.current;
    const r = rot.current;
    r.x = lerp(r.x, r.tx, 0.06);
    r.y = lerp(r.y, r.ty, 0.06);
    r.ty += prefersReducedMotion() ? 0 : 0.004;
    g.clearRect(0, 0, w, h);
    const cy = Math.cos(r.y), sy = Math.sin(r.y), cx = Math.cos(r.x), sx = Math.sin(r.x);
    for (const p of pts.current) {
      const x1 = p.x * cy - p.z * sy;
      const z1 = p.x * sy + p.z * cy;
      const y2 = p.y * cx - z1 * sx;
      const z2 = p.y * sx + z1 * cx;
      const k = 380 / (380 + z2);
      g.fillStyle = `hsl(${p.h} 90% ${50 + z2 / 8}%)`;
      g.globalAlpha = clamp(0.25 + k * 0.5, 0.15, 1);
      g.beginPath();
      g.arc(w / 2 + x1 * k, h / 2 + y2 * k, 1.6 * k, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  return (
    <div ref={pr} className="demo zone">
      <canvas ref={cv} className="fill-canvas" aria-label="Medan partikel 3D berputar mengikuti kursor" />
      <span className="hint-badge">Gerakkan kursor untuk memutar</span>
      <span className="note-abs">Proyeksi 3D di canvas 2D; R3F `Points` memakai GPU untuk jutaan titik.</span>
    </div>
  );
};

const CameraPath = () => {
  const d = 'M30 250 C 90 60, 170 60, 220 150 S 340 250, 390 70 S 470 40, 560 120';
  return (
    <Scrubber
      screens={4}
      hint="Gulir: kamera menyusuri jalur ↓"
      build={(sc) => {
        const path = sc.querySelector('.cp-path');
        const cam = sc.querySelector('.cp-cam');
        const len = path.getTotalLength();
        const o = { p: 0 };
        return tlx().to(o, {
          p: 1,
          onUpdate: () => {
            const a = path.getPointAtLength(o.p * len);
            const b = path.getPointAtLength(Math.min(len, o.p * len + 2));
            const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
            cam.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})`);
            path.style.strokeDasharray = `${o.p * len} ${len}`;
          },
        });
      }}
    >
      <svg viewBox="0 0 600 300" className="draw-svg wide" aria-label="Kamera bergerak di sepanjang jalur melengkung">
        <path d={d} fill="none" stroke="#2a2a30" strokeWidth="2" strokeDasharray="4 6" />
        <path className="cp-path" d={d} fill="none" stroke="#e8ff59" strokeWidth="3" />
        <g className="cp-cam"><path d="M0 0 L46 -22 L46 22 Z" fill="rgba(232,255,89,.22)" /><circle r="7" fill="#e8ff59" /></g>
        {[[220, 150], [390, 70], [560, 120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#59ffd1" />)}
      </svg>
    </Scrubber>
  );
};

const Skeletal = () => (
  <Scrubber
    screens={4}
    hint="Gulir: animasi model mengikuti scroll ↓"
    build={() =>
      tlx()
        .to('.rb-a', { rotation: -70, svgOrigin: '200 220' }, 0)
        .to('.rb-b', { rotation: 100, svgOrigin: '200 130' }, 0.15)
        .to('.rb-c', { rotation: -60, svgOrigin: '200 60' }, 0.35)
        .to('.rb-claw', { scale: 0.6, svgOrigin: '200 20', transformOrigin: 'center' }, 0.7)
    }
  >
    <svg viewBox="0 0 400 260" className="draw-svg" aria-label="Lengan robot digerakkan oleh scroll">
      <rect x="150" y="226" width="100" height="24" rx="6" fill="#2a2a30" />
      <g className="rb-a"><rect x="190" y="130" width="20" height="96" rx="8" fill="#e8ff59" />
        <g className="rb-b"><rect x="190" y="60" width="20" height="76" rx="8" fill="#59ffd1" />
          <g className="rb-c"><rect x="190" y="14" width="20" height="52" rx="8" fill="#ff7ab8" />
            <g className="rb-claw"><path d="M184 14 L200 -4 L216 14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>
          </g>
        </g>
      </g>
    </svg>
    <Note>Simulasi dengan SVG. Model GLTF asli memakai Drei <code>useAnimations</code> + <code>ScrollControls</code>.</Note>
  </Scrubber>
);

const LottieScrub = () => {
  const [frame, setFrame] = useState(1);
  return (
    <Scrubber
      screens={4}
      hint="Gulir: frame animasi mengikuti scroll ↓"
      build={(sc) => {
        const ring = sc.querySelector('.lt-ring');
        const tick = sc.querySelector('.lt-tick');
        const dot = sc.querySelector('.lt-dot');
        const rl = ring.getTotalLength();
        const tl = tick.getTotalLength();
        const o = { f: 1 };
        return tlx().to(o, {
          f: 120,
          onUpdate: () => {
            const f = o.f;
            setFrame(Math.round(f));
            ring.style.strokeDasharray = rl;
            ring.style.strokeDashoffset = rl * (1 - clamp(f / 60, 0, 1));
            tick.style.strokeDasharray = tl;
            tick.style.strokeDashoffset = tl * (1 - clamp((f - 60) / 30, 0, 1));
            const pop = f > 90 ? 1 + Math.sin(clamp((f - 90) / 30, 0, 1) * Math.PI) * 0.18 : 1;
            dot.setAttribute('transform', `translate(100 100) scale(${pop}) translate(-100 -100)`);
          },
        });
      }}
    >
      <svg viewBox="0 0 200 200" className="draw-svg sq" aria-label="Animasi vektor dengan frame mengikuti scroll">
        <g className="lt-dot">
          <circle className="lt-ring" cx="100" cy="100" r="70" fill="none" stroke="#e8ff59" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 100 100)" />
          <path className="lt-tick" d="M68 102 L92 126 L136 78" fill="none" stroke="#59ffd1" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="frame-info mono">frame {frame} / 120</span>
      <Note>Simulasi pada SVG; lottie-web memutar file JSON dengan cara scrub yang sama.</Note>
    </Scrubber>
  );
};

const RiveState = () => {
  const ref = useRef(null);
  const [state, setState] = useState('idle');
  const stRef = useRef('idle');
  const set = (s) => { stRef.current = s; setState(s); };
  const pr = usePointer(({ x, y }) => {
    if (stRef.current === 'happy') return;
    gsap.to('.rv-pupil', { x: (x - 0.5) * 16, y: (y - 0.5) * 12, duration: 0.25 });
    const near = Math.hypot(x - 0.5, y - 0.5) < 0.22;
    if (near && stRef.current !== 'curious') set('curious');
    if (!near && stRef.current === 'curious') set('idle');
  }, { leave: () => { if (stRef.current === 'curious') set('idle'); gsap.to('.rv-pupil', { x: 0, y: 0, duration: 0.3 }); } });
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (state === 'curious') gsap.to('.rv-body', { scale: 1.08, duration: 0.4, ease: 'back.out(2)', transformOrigin: '50% 100%' });
      else gsap.to('.rv-body', { scale: 1, duration: 0.4, transformOrigin: '50% 100%' });
      if (state === 'happy') {
        gsap.timeline({ onComplete: () => set('idle') })
          .to('.rv-body', { y: -50, duration: 0.25, ease: 'power2.out' })
          .to('.rv-body', { y: 0, duration: 0.5, ease: 'bounce.out' });
      }
    }, ref);
    return () => ctx.revert();
  }, [state]);
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone center">
      <svg viewBox="0 0 200 200" width="240" height="240" className="rv-svg" role="img" aria-label="Karakter dengan state machine">
        <g className="rv-body">
          <ellipse cx="100" cy="120" rx="60" ry="56" fill="#e8ff59" />
          <circle cx="78" cy="108" r="14" fill="#fff" /><circle cx="122" cy="108" r="14" fill="#fff" />
          <g className="rv-pupil"><circle cx="78" cy="108" r="6" fill="#0e0e10" /><circle cx="122" cy="108" r="6" fill="#0e0e10" /></g>
          <path d={state === 'happy' ? 'M78 140 Q100 168 122 140' : state === 'curious' ? 'M88 144 Q100 150 112 144' : 'M82 144 H118'} fill="none" stroke="#0e0e10" strokeWidth="5" strokeLinecap="round" />
        </g>
      </svg>
      <button type="button" className="btn" onClick={() => set('happy')}>Klik: senang</button>
      <Note>State machine: <b className="mono">{state}</b>. Dekati karakter untuk "curious". Rive asli memakai file .riv dan input state machine.</Note>
    </div>
  );
};

// ---- morph on scroll: circle -> square -> star -------------------------
const N = 72;
const shapes = {
  circle: (i) => { const a = (i / N) * Math.PI * 2; return [Math.cos(a) * 70, Math.sin(a) * 70]; },
  square: (i) => { const a = (i / N) * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a); const m = 1 / Math.max(Math.abs(c), Math.abs(s)); return [c * m * 62, s * m * 62]; },
  star: (i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; const k = (i * 5) / N; const f = Math.abs((k % 1) - 0.5) * 2; const r = lerp(38, 82, f); return [Math.cos(a) * r, Math.sin(a) * r]; },
};
const pathOf = (a, b, t) =>
  Array.from({ length: N }, (_, i) => {
    const p = shapes[a](i); const q = shapes[b](i);
    return `${i ? 'L' : 'M'}${(100 + lerp(p[0], q[0], t)).toFixed(1)} ${(100 + lerp(p[1], q[1], t)).toFixed(1)}`;
  }).join('') + 'Z';

const MorphScroll = () => (
  <Scrubber
    screens={4}
    hint="Gulir: bentuk berubah ↓"
    build={(sc) => {
      const el = sc.querySelector('.ms-path');
      el.setAttribute('d', pathOf('circle', 'square', 0));
      const o = { p: 0 };
      return tlx().to(o, {
        p: 1,
        onUpdate: () => {
          const p = o.p;
          const d = p < 0.5 ? pathOf('circle', 'square', gsap.parseEase('power2.inOut')(p * 2)) : pathOf('square', 'star', gsap.parseEase('power2.inOut')((p - 0.5) * 2));
          el.setAttribute('d', d);
          el.setAttribute('fill', `hsl(${70 + p * 120} 100% 62%)`);
        },
      });
    }}
  >
    <svg viewBox="0 0 200 200" className="draw-svg sq" aria-label="Bentuk berubah dari lingkaran ke kotak ke bintang">
      <path className="ms-path" fill="#e8ff59" />
    </svg>
  </Scrubber>
);

export default {
  'distorsi-gambar-webgl': GlDistort,
  'rgb-shift-berdasarkan-scroll': RgbShift,
  'particle-field-3d': ParticleField,
  'kamera-mengikuti-jalur-spline': CameraPath,
  'animasi-gltf-mengikuti-scroll': Skeletal,
  'lottie-scroll-driven': LottieScrub,
  'rive-interaktif': RiveState,
  'morph-svg-saat-scroll': MorphScroll,
};
