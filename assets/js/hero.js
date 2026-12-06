/* Hero background: a slow, breathing field of points (Three.js).
   Reacts to the cursor, follows the theme, pauses off-screen,
   and renders a single still frame for reduced-motion users. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('.hero__canvas');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

if (canvas && webglOk()) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 2.4, 7.5);
  camera.lookAt(0, 0, 0);

  const isSmall = window.innerWidth < 700;
  const COLS = isSmall ? 90 : 170, ROWS = isSmall ? 50 : 80;
  const W = 22, D = 12;
  const positions = new Float32Array(COLS * ROWS * 3);
  const seeds = new Float32Array(COLS * ROWS);
  let i = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      positions[i * 3] = (c / (COLS - 1) - 0.5) * W;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = (r / (ROWS - 1) - 0.5) * D;
      seeds[i] = Math.random();
      i++;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const css = () => getComputedStyle(document.documentElement);
  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uColorA: { value: new THREE.Color(css().getPropertyValue('--accent').trim() || '#6d8bff') },
    uColorB: { value: new THREE.Color(css().getPropertyValue('--accent-2').trim() || '#a78bfa') },
    uAlpha: { value: 1 },
    uPixel: { value: renderer.getPixelRatio() }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */`
      uniform float uTime; uniform vec2 uMouse; uniform float uPixel;
      attribute float aSeed;
      varying float vH; varying float vFade; varying float vSeed;
      void main() {
        vec3 p = position;
        float t = uTime * 0.35;
        float h = sin(p.x * 0.45 + t) * 0.35
                + sin(p.z * 0.7 - t * 1.3) * 0.28
                + sin((p.x + p.z) * 0.25 + t * 0.6) * 0.45;
        vec2 m = vec2(uMouse.x * 9.0, -uMouse.y * 5.0);
        float d = distance(p.xz, m);
        h += exp(-d * d * 0.12) * 0.9 * sin(d * 1.6 - uTime * 2.2);
        p.y = h;
        vH = h; vSeed = aSeed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.6 + aSeed * 1.6) * uPixel * (7.0 / -mv.z);
        vFade = smoothstep(18.0, 4.0, -mv.z) * smoothstep(11.0, 6.0, abs(p.x));
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColorA; uniform vec3 uColorB; uniform float uAlpha;
      varying float vH; varying float vFade; varying float vSeed;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.0, length(uv));
        vec3 col = mix(uColorA, uColorB, clamp(vH * 0.6 + 0.5, 0.0, 1.0));
        gl_FragColor = vec4(col, a * vFade * (0.35 + vSeed * 0.5) * uAlpha);
      }`
  });
  const points = new THREE.Points(geo, mat);
  points.rotation.x = -0.12;
  scene.add(points);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 700 ? 9.5 : 7.5;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('themechange', () => {
    uniforms.uColorA.value.set(css().getPropertyValue('--accent').trim());
    uniforms.uColorB.value.set(css().getPropertyValue('--accent-2').trim());
    if (reduceMotion) renderer.render(scene, camera);
  });

  const target = new THREE.Vector2();
  window.addEventListener('pointermove', (e) => {
    target.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  });

  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0 }).observe(canvas);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uMouse.value.lerp(target, 0.05);
    camera.position.x += (uniforms.uMouse.value.x * 0.6 - camera.position.x) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  if (reduceMotion) { uniforms.uTime.value = 4.0; renderer.render(scene, camera); }
  else frame();
}
