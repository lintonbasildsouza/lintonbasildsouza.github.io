/* Motion layer: WebGL hero field, staggered reveals, header edge, arrow nudges.
   Everything here is optional polish: if it fails, the page still works. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* Header gains an edge once the page has moved. */
  const onScroll = () => root.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Wrap a trailing or leading arrow in links so it can nudge on hover. */
  function arrows(scope) {
    scope.querySelectorAll("a, button").forEach((el) => {
      if (el.querySelector(".ar")) return;
      const t = el.lastChild, f = el.firstChild;
      if (t && t.nodeType === 3 && /\s?→\s*$/.test(t.nodeValue)) {
        t.nodeValue = t.nodeValue.replace(/\s?→\s*$/, " ");
        el.insertAdjacentHTML("beforeend", '<span class="ar" aria-hidden="true">→</span>');
      } else if (f && f.nodeType === 3 && /^\s*←\s?/.test(f.nodeValue)) {
        f.nodeValue = f.nodeValue.replace(/^\s*←\s?/, " ");
        el.insertAdjacentHTML("afterbegin", '<span class="ar" aria-hidden="true">←</span>');
      }
    });
  }

  /* Staggered reveal: one entrance per group, 30-80ms non-uniform steps, never blocks clicks. */
  const GROUPS = [
    ".hero .hero-text > *", ".hero .photo",
    "#hl > li", "#svcs > li", "#featured > li", ".wl > li", "#chapters > .chap",
    ".threads > li", ".carry li", ".inds > li", ".regions > li", ".sl-grid > *", ".facts > div", ".net-list > li", ".playlist > li",
  ];
  const HEADS = ".block > h2, .block > .all-head, .block > .lead, .phead > *";
  const STEPS = [0, 50, 90, 145, 190, 250, 290, 330];
  function reveal() {
    if (!("IntersectionObserver" in window)) return;
    root.classList.add("js-motion");
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const mark = (els) => els.forEach((el, i) => {
      if (el.classList.contains("rv") || el.offsetParent === null) return;
      el.classList.add("rv");
      el.style.setProperty("--d", (reduce ? 0 : STEPS[Math.min(i, STEPS.length - 1)]) + "ms");
      io.observe(el);
    });
    document.querySelectorAll(HEADS).forEach((h) => mark([h]));
    GROUPS.forEach((sel) => {
      const els = [...document.querySelectorAll(sel)];
      const byParent = new Map();
      els.forEach((el) => {
        const k = el.parentElement;
        if (!byParent.has(k)) byParent.set(k, []);
        byParent.get(k).push(el);
      });
      byParent.forEach(mark);
    });
    // Safety net: anything still hidden after 2.5s is shown (e.g. printed or odd viewports).
    setTimeout(() => document.querySelectorAll(".rv:not(.in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add("in");
    }), 2500);
  }

  /* WebGL hero: a quiet grid of dots (24px pitch, on the 8-point grid) with a slow flow of light. */
  function heroGL() {
    const hero = document.querySelector(".hero");
    if (!hero || hero.offsetParent === null) return;
    const c = document.createElement("canvas");
    c.className = "hero-gl";
    c.setAttribute("aria-hidden", "true");
    const gl = c.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) return;
    hero.prepend(c);
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;
uniform vec2 r;uniform float t,dpr,narrow;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 px=gl_FragCoord.xy/dpr; float pitch=24.;
  vec2 cell=mod(px,pitch)-pitch*.5; vec2 id=floor(px/pitch);
  vec2 uv=gl_FragCoord.xy/r;
  float flow=n(id*.09+vec2(t*.05,-t*.035))*.65+n(id*.21-vec2(t*.02,0.))*.35;
  float near=1.-smoothstep(0.,220.,length(px-m));
  float k=smoothstep(.42,.9,flow)+near*.55;
  float rad=mix(.7,2.4,clamp(k,0.,1.));
  float dot=1.-smoothstep(rad-.6,rad+.6,length(cell));
  float mask=mix(smoothstep(.18,.85,uv.x),.55,narrow)*smoothstep(0.,.25,uv.y)*smoothstep(1.,.75,uv.y);
  float a=dot*(.10+.42*clamp(k,0.,1.))*mask;
  gl_FragColor=vec4(vec3(.122,.31,.847)*a,a);
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) { c.remove(); return; }
    const pr = gl.createProgram();
    gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.remove(); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (k) => gl.getUniformLocation(pr, k);
    const uR = U("r"), uT = U("t"), uD = U("dpr"), uN = U("narrow"), uM = U("m");
    let dpr = 1, W = 0, H = 0, mx = -9999, my = -9999, tx = -9999, ty = -9999;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const b = c.getBoundingClientRect();
      W = Math.max(1, Math.round(b.width * dpr)); H = Math.max(1, Math.round(b.height * dpr));
      c.width = W; c.height = H; gl.viewport(0, 0, W, H);
    };
    size();
    new ResizeObserver(() => { size(); if (reduce || !running) draw(performance.now()); }).observe(c);
    if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
      hero.addEventListener("pointermove", (e) => { const b = c.getBoundingClientRect(); tx = e.clientX - b.left; ty = b.height - (e.clientY - b.top); }, { passive: true });
      hero.addEventListener("pointerleave", () => { tx = ty = -9999; });
    }
    const t0 = performance.now();
    function draw(now) {
      // ease the pointer lens toward the target so it trails smoothly
      if (tx < -999) { mx = my = -9999; } else { mx = mx < -999 ? tx : mx + (tx - mx) * 0.12; my = my < -999 ? ty : my + (ty - my) * 0.12; }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uR, W, H); gl.uniform1f(uT, reduce ? 12 : (now - t0) / 1000);
      gl.uniform1f(uD, dpr); gl.uniform1f(uN, innerWidth < 900 ? 1 : 0); gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    let running = false, visible = true, raf = 0;
    const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
    const set = () => {
      const want = visible && !document.hidden && !reduce;
      if (want && !running) { running = true; raf = requestAnimationFrame(loop); }
      if (!want && running) { running = false; cancelAnimationFrame(raf); }
    };
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; set(); }).observe(hero);
    document.addEventListener("visibilitychange", set);
    draw(performance.now());
    requestAnimationFrame(() => c.classList.add("on"));
    set();
  }

  function go() {
    try { arrows(document); } catch (e) {}
    try { heroGL(); } catch (e) {}
    try { reveal(); } catch (e) {}
  }
  if (window.SITE_READY) go(); else document.addEventListener("site:ready", go, { once: true });
})();
