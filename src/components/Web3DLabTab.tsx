import React, { useEffect, useRef, useState, useMemo } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import {
  Box, Cpu, Sparkles, Copy, CheckCircle2, Sliders, Layers,
  RotateCcw, Play, Pause, Maximize2, Orbit, Flame, Zap, Code2, ShieldCheck
} from 'lucide-react';

type LabSceneId = 'blackhole' | 'metaballs' | 'splat' | 'digital-twin' | 'spatial-glass';
type SplatShape = 'torus' | 'dna' | 'galaxy' | 'quantum' | 'cube';
type MetalPreset = 'chrome' | 'iridescent' | 'gold' | 'plasma';

interface GpuInfo {
  webgpu: boolean;
  webgl2: boolean;
  renderer: string;
}

// ============================================================================
// WebGL2 Fullscreen Shader Helper
// ============================================================================
function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('Shader compile error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const BLACKHOLE_FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_speed;
uniform float u_lensing;
uniform float u_glow;
out vec4 fragColor;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec3 ro = vec3(0.0, 0.45, -4.4);
  vec3 rd = normalize(vec3(uv, 1.35));

  float pitch = (u_mouse.y - 0.5) * 1.4;
  float yaw = (u_mouse.x - 0.5) * 3.14;
  ro.yz *= rot(pitch);
  rd.yz *= rot(pitch);
  ro.xz *= rot(yaw);
  rd.xz *= rot(yaw);

  vec3 pos = ro;
  vec3 dir = rd;
  vec3 col = vec3(0.0);
  float hitHorizon = 0.0;

  for (int i = 0; i < 84; i++) {
    float r = length(pos);
    if (r < 0.52) {
      hitHorizon = 1.0;
      break;
    }
    if (r > 12.0) break;

    // Gravitational light bending (Schwarzschild approximation)
    vec3 gravity = -normalize(pos) * (u_lensing * 0.095) / (r * r + 0.05);
    dir = normalize(dir + gravity);

    float stepSize = clamp(r * 0.085, 0.035, 0.24);
    vec3 nextPos = pos + dir * stepSize;

    // Accretion disk crossing
    if ((pos.y * nextPos.y <= 0.0) || abs(pos.y) < 0.06) {
      float rad = length(pos.xz);
      if (rad > 0.65 && rad < 3.4) {
        float ang = atan(pos.z, pos.x);
        float swirl = ang + u_time * u_speed * (1.8 / (rad + 0.3));
        float rings = fbm(vec2(rad * 4.5, swirl * 2.2));
        float density = smoothstep(0.65, 1.05, rad) * (1.0 - smoothstep(1.9, 3.4, rad));
        density *= exp(-abs(pos.y) * 28.0);
        float doppler = 0.65 + 0.55 * cos(ang + 1.2);
        vec3 innerCol = vec3(0.65, 0.88, 1.0);
        vec3 midCol = vec3(1.0, 0.52, 0.16);
        vec3 outerCol = vec3(0.55, 0.12, 0.85);
        vec3 diskCol = mix(innerCol, midCol, smoothstep(0.7, 1.5, rad));
        diskCol = mix(diskCol, outerCol, smoothstep(1.6, 3.1, rad));
        col += diskCol * density * (0.45 + 0.9 * rings) * doppler * 0.28 * u_glow;
      }
    }

    // Photon ring glow
    float photon = exp(-abs(r - 0.72) * 14.0) * 0.022 * u_glow;
    col += vec3(0.5, 0.78, 1.0) * photon;

    pos = nextPos;
  }

  // Deep starfield background
  if (hitHorizon < 0.5) {
    vec2 starUv = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0))) * 14.0;
    float star = pow(hash(floor(starUv * 6.0)), 22.0) * 1.4;
    float nebula = fbm(starUv * 0.35 + u_time * 0.02);
    col += vec3(0.06, 0.08, 0.18) * nebula * 0.55 + vec3(0.85, 0.92, 1.0) * star;
  }

  col = 1.0 - exp(-col * 1.35);
  col = pow(col, vec3(0.92));
  fragColor = vec4(col, 1.0);
}`;

const METABALLS_FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_smooth;
uniform float u_speed;
uniform int u_preset;
out vec4 fragColor;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

float map(vec3 p) {
  float t = u_time * u_speed;
  vec3 mPos = vec3((u_mouse.x - 0.5) * 3.0, (0.5 - u_mouse.y) * 2.2, 0.0);
  float d = sdSphere(p - mPos, 0.52);

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec3 c = vec3(
      sin(t * (0.7 + fi * 0.14) + fi * 1.7) * 1.25,
      cos(t * (0.6 + fi * 0.12) + fi * 2.1) * 0.85,
      sin(t * 0.5 + fi * 2.9) * 0.95
    );
    float r = 0.42 + 0.12 * sin(t + fi);
    d = smin(d, sdSphere(p - c, r), u_smooth);
  }
  return d;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.002, -0.002);
  return normalize(
    e.xyy * map(p + e.xyy) +
    e.yyx * map(p + e.yyx) +
    e.yxy * map(p + e.yxy) +
    e.xxx * map(p + e.xxx)
  );
}

vec3 envColor(vec3 r) {
  float y = r.y * 0.5 + 0.5;
  vec3 sky = mix(vec3(0.03, 0.04, 0.09), vec3(0.18, 0.25, 0.55), y);
  float band1 = smoothstep(0.65, 0.95, sin(r.x * 4.0 + r.z * 3.0 + u_time * 0.6));
  float band2 = smoothstep(0.75, 0.98, cos(r.y * 6.0 - r.x * 2.5));
  sky += vec3(0.08, 0.85, 0.95) * band1 * 0.7;
  sky += vec3(0.85, 0.22, 0.92) * band2 * 0.65;
  return sky;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec3 ro = vec3(0.0, 0.0, 4.0);
  vec3 rd = normalize(vec3(uv, -1.65));

  float t = 0.0;
  bool hit = false;
  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < 0.002) { hit = true; break; }
    if (t > 10.0) break;
    t += d;
  }

  vec3 col = mix(vec3(0.02, 0.03, 0.06), vec3(0.08, 0.05, 0.16), uv.y * 0.5 + 0.5);
  col += vec3(0.03, 0.12, 0.22) * exp(-length(uv) * 2.2);

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    vec3 refl = reflect(rd, n);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);
    vec3 env = envColor(refl);

    vec3 l1 = normalize(vec3(2.0, 3.0, 3.0));
    vec3 l2 = normalize(vec3(-3.0, -1.5, 2.0));
    float spec1 = pow(max(dot(reflect(-l1, n), v), 0.0), 48.0);
    float spec2 = pow(max(dot(reflect(-l2, n), v), 0.0), 28.0);
    float diff = max(dot(n, l1), 0.0);

    if (u_preset == 0) {
      // Liquid Chrome
      col = env * 0.95 + vec3(1.0) * spec1 + vec3(0.2, 0.9, 1.0) * fresnel * 0.85;
    } else if (u_preset == 1) {
      // Iridescent Hologram
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fresnel * 1.4 + vec3(0.0, 0.33, 0.67) + u_time * 0.12));
      col = env * 0.45 + irid * (0.55 + fresnel * 0.9) + vec3(1.0) * spec1 * 0.9;
    } else if (u_preset == 2) {
      // Molten 24K Gold
      vec3 gold = vec3(1.0, 0.76, 0.25);
      col = gold * (0.25 + diff * 0.65) + env * gold * 0.7 + vec3(1.0, 0.95, 0.7) * spec1 * 1.1;
    } else {
      // Cyber Neon Plasma
      vec3 base = mix(vec3(0.05, 0.02, 0.15), vec3(0.95, 0.15, 0.65), fresnel);
      col = base + vec3(0.0, 0.95, 1.0) * spec2 + vec3(1.0, 0.8, 1.0) * spec1;
    }
  }

  col = 1.0 - exp(-col * 1.15);
  fragColor = vec4(col, 1.0);
}`;

// ============================================================================
// Main Component: Web3DLabTab
// ============================================================================
export const Web3DLabTab: React.FC = () => {
  const [scene, setScene] = useState<LabSceneId>('blackhole');
  const [isPlaying, setIsPlaying] = useState(true);
  const [fps, setFps] = useState(60);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [gpuInfo, setGpuInfo] = useState<GpuInfo>({ webgpu: false, webgl2: false, renderer: 'Detecting...' });

  // Blackhole params
  const [bhSpeed, setBhSpeed] = useState(1.2);
  const [bhLensing, setBhLensing] = useState(1.1);
  const [bhGlow, setBhGlow] = useState(1.2);

  // Metaballs params
  const [mbSmooth, setMbSmooth] = useState(0.55);
  const [mbSpeed, setMbSpeed] = useState(1.0);
  const [mbPreset, setMbPreset] = useState<MetalPreset>('iridescent');

  // Gaussian Splat / Particle Swarm params
  const [splatShape, setSplatShape] = useState<SplatShape>('torus');
  const [splatCount, setSplatCount] = useState(3200);
  const [splatSize, setSplatSize] = useState(2.2);
  const [splatAutoSpin, setSplatAutoSpin] = useState(true);

  // Digital Twin params
  const [twinAngle, setTwinAngle] = useState(0.65);
  const [twinElevation, setTwinElevation] = useState(0.42);
  const [twinSelectedRack, setTwinSelectedRack] = useState(2);
  const [twinThermalMode, setTwinThermalMode] = useState(false);

  // Spatial Glass 3D Card params
  const [spatialTilt, setSpatialTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [spatialDepth, setSpatialDepth] = useState(36);
  const [spatialPerspective, setSpatialPerspective] = useState(950);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.48, dragging: false, lastX: 0, lastY: 0, rotX: 0.35, rotY: 0.5 });

  // Detect WebGPU & WebGL2 capability once
  useEffect(() => {
    const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
    let hasWebGL2 = false;
    let renderer = 'Software / Canvas 2D';
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2');
      if (gl) {
        hasWebGL2 = true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        if (ext) {
          renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'WebGL2 Hardware GPU';
        } else {
          renderer = gl.getParameter(gl.RENDERER) || 'WebGL2 GPU';
        }
      }
    } catch {}
    setGpuInfo({ webgpu: hasWebGPU, webgl2: hasWebGL2, renderer });
  }, []);

  // ==========================================================================
  // WebGL2 Shader Runner (Blackhole & Metaballs)
  // ==========================================================================
  useEffect(() => {
    if (scene !== 'blackhole' && scene !== 'metaballs') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, scene === 'blackhole' ? BLACKHOLE_FRAG : METABALLS_FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uSpeed = gl.getUniformLocation(prog, 'u_speed');
    const uLensing = gl.getUniformLocation(prog, 'u_lensing');
    const uGlow = gl.getUniformLocation(prog, 'u_glow');
    const uSmooth = gl.getUniformLocation(prog, 'u_smooth');
    const uPreset = gl.getUniformLocation(prog, 'u_preset');

    let rafId = 0;
    let tAccum = 0;
    let lastTs = performance.now();
    let frameCount = 0;
    let fpsTimer = performance.now();

    const presetIdx = { chrome: 0, iridescent: 1, gold: 2, plasma: 3 }[mbPreset];

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;
      if (isPlaying) tAccum += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, tAccum);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);

      if (scene === 'blackhole') {
        gl.uniform1f(uSpeed, bhSpeed);
        gl.uniform1f(uLensing, bhLensing);
        gl.uniform1f(uGlow, bhGlow);
      } else {
        gl.uniform1f(uSmooth, mbSmooth);
        gl.uniform1f(uSpeed, mbSpeed);
        gl.uniform1i(uPreset, presetIdx);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      frameCount++;
      if (now - fpsTimer > 500) {
        setFps(Math.round((frameCount * 1000) / (now - fpsTimer)));
        frameCount = 0;
        fpsTimer = now;
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [scene, isPlaying, bhSpeed, bhLensing, bhGlow, mbSmooth, mbSpeed, mbPreset]);

  // ==========================================================================
  // 3D Gaussian Splatting / Neural Point Cloud Engine
  // ==========================================================================
  useEffect(() => {
    if (scene !== 'splat') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const N = splatCount;
    const currX = new Float32Array(N);
    const currY = new Float32Array(N);
    const currZ = new Float32Array(N);
    const targX = new Float32Array(N);
    const targY = new Float32Array(N);
    const targZ = new Float32Array(N);
    const hueArr = new Float32Array(N);

    const buildTargets = (shape: SplatShape) => {
      for (let i = 0; i < N; i++) {
        const u = (i / N) * Math.PI * 2;
        const rRand = (i * 1.6180339) % 1;
        if (shape === 'torus') {
          const p = 3, q = 2;
          const t = u * 4;
          const r = 1.15 + 0.45 * Math.cos(q * t);
          const jitter = (rRand - 0.5) * 0.22;
          targX[i] = r * Math.cos(p * t) + jitter;
          targY[i] = r * Math.sin(p * t) + jitter;
          targZ[i] = 0.65 * Math.sin(q * t) + (Math.sin(i * 12.9) * 0.16);
          hueArr[i] = 190 + (i / N) * 140;
        } else if (shape === 'dna') {
          const strand = i % 2 === 0 ? 1 : -1;
          const h = (i / N - 0.5) * 3.4;
          const angle = h * 3.8 + (strand > 0 ? 0 : Math.PI);
          if (i % 9 === 0) {
            const bridge = (rRand - 0.5) * 1.5;
            targX[i] = Math.cos(angle) * bridge;
            targY[i] = h;
            targZ[i] = Math.sin(angle) * bridge;
            hueArr[i] = 45;
          } else {
            targX[i] = Math.cos(angle) * 0.85 + (rRand - 0.5) * 0.12;
            targY[i] = h;
            targZ[i] = Math.sin(angle) * 0.85 + (rRand - 0.5) * 0.12;
            hueArr[i] = strand > 0 ? 185 : 300;
          }
        } else if (shape === 'galaxy') {
          const arms = 4;
          const arm = i % arms;
          const dist = Math.pow(rRand, 0.7) * 2.1;
          const angle = dist * 2.8 + (arm * Math.PI * 2) / arms + Math.sin(i) * 0.35;
          targX[i] = Math.cos(angle) * dist;
          targY[i] = (Math.sin(i * 7.3) * 0.28) * Math.exp(-dist * 0.7);
          targZ[i] = Math.sin(angle) * dist;
          hueArr[i] = 210 + dist * 60;
        } else if (shape === 'quantum') {
          const phi = Math.acos(1 - 2 * ((i + 0.5) / N));
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;
          const shell = (i % 3 === 0) ? 1.55 : (i % 3 === 1 ? 1.0 : 0.48);
          targX[i] = shell * Math.sin(phi) * Math.cos(theta);
          targY[i] = shell * Math.sin(phi) * Math.sin(theta);
          targZ[i] = shell * Math.cos(phi);
          hueArr[i] = shell > 1.2 ? 175 : shell > 0.7 ? 265 : 330;
        } else {
          const side = Math.ceil(Math.cbrt(N));
          const ix = i % side;
          const iy = Math.floor(i / side) % side;
          const iz = Math.floor(i / (side * side));
          targX[i] = (ix / (side - 1) - 0.5) * 2.2;
          targY[i] = (iy / (side - 1) - 0.5) * 2.2;
          targZ[i] = (iz / (side - 1) - 0.5) * 2.2;
          hueArr[i] = 150 + (iy / side) * 160;
        }
      }
    };

    buildTargets(splatShape);
    for (let i = 0; i < N; i++) {
      currX[i] = targX[i] * 0.35 + (Math.random() - 0.5) * 2.5;
      currY[i] = targY[i] * 0.35 + (Math.random() - 0.5) * 2.5;
      currZ[i] = targZ[i] * 0.35 + (Math.random() - 0.5) * 2.5;
    }

    let rafId = 0;
    let frameCount = 0;
    let fpsTimer = performance.now();

    const loop = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.fillStyle = '#05070e';
      ctx.fillRect(0, 0, w, h);

      if (isPlaying && splatAutoSpin && !mouseRef.current.dragging) {
        mouseRef.current.rotY += 0.008;
      }

      const cosY = Math.cos(mouseRef.current.rotY);
      const sinY = Math.sin(mouseRef.current.rotY);
      const cosX = Math.cos(mouseRef.current.rotX);
      const sinX = Math.sin(mouseRef.current.rotX);
      const fov = Math.min(w, h) * 0.82;
      const cx = w * 0.5;
      const cy = h * 0.5;

      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < N; i++) {
        currX[i] += (targX[i] - currX[i]) * 0.065;
        currY[i] += (targY[i] - currY[i]) * 0.065;
        currZ[i] += (targZ[i] - currZ[i]) * 0.065;

        const x1 = currX[i] * cosY - currZ[i] * sinY;
        const z1 = currX[i] * sinY + currZ[i] * cosY;
        const y2 = currY[i] * cosX - z1 * sinX;
        const z2 = currY[i] * sinX + z1 * cosX + 4.2;

        if (z2 < 0.2) continue;
        const scale = fov / z2;
        const sx = cx + x1 * scale;
        const sy = cy + y2 * scale;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

        const alpha = Math.min(0.92, Math.max(0.15, (5.8 - z2) * 0.25));
        const rad = Math.max(1.0, (splatSize * dpr * 2.2) / z2);
        ctx.fillStyle = `hsla(${hueArr[i]}, 92%, 66%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      frameCount++;
      if (now - fpsTimer > 500) {
        setFps(Math.round((frameCount * 1000) / (now - fpsTimer)));
        frameCount = 0;
        fpsTimer = now;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [scene, splatShape, splatCount, splatSize, splatAutoSpin, isPlaying]);

  // ==========================================================================
  // 3D Cyber-Fab / AI GPU Cluster Digital Twin Engine
  // ==========================================================================
  useEffect(() => {
    if (scene !== 'digital-twin') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;
    let frameCount = 0;
    let fpsTimer = performance.now();

    const loop = (now: number) => {
      if (isPlaying) t += 0.015;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.fillStyle = '#050811';
      ctx.fillRect(0, 0, w, h);

      const yaw = twinAngle + (isPlaying ? Math.sin(t * 0.35) * 0.12 : 0);
      const pitch = twinElevation;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
      const fov = Math.min(w, h) * 0.95;
      const cx = w * 0.5;
      const cy = h * 0.56;

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX + 7.5;
        const s = fov / Math.max(0.5, z2);
        return { x: cx + x1 * s, y: cy - y2 * s, s, z: z2 };
      };

      // Draw Cleanroom Floor Grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.16)';
      ctx.lineWidth = 1 * dpr;
      for (let g = -4; g <= 4; g++) {
        const a = project(g * 0.8, 0, -3.2);
        const b = project(g * 0.8, 0, 3.2);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

        const c = project(-3.2, 0, g * 0.8);
        const d = project(3.2, 0, g * 0.8);
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }

      // Draw 6 AI GPU / Semiconductor Cleanroom Racks
      const racks = [
        { id: 0, x: -2.0, z: -1.1, temp: 41.2, load: 82, name: 'FAB-EUV-01' },
        { id: 1, x: 0.0, z: -1.1, temp: 48.6, load: 91, name: 'GPU-H200-A' },
        { id: 2, x: 2.0, z: -1.1, temp: 62.4, load: 97, name: 'GPU-B200-X' },
        { id: 3, x: -2.0, z: 1.2, temp: 38.9, load: 64, name: 'METRO-3D-1' },
        { id: 4, x: 0.0, z: 1.2, temp: 44.1, load: 79, name: 'FAB-ETCH-2' },
        { id: 5, x: 2.0, z: 1.2, temp: 52.8, load: 88, name: 'EDGE-AI-04' },
      ];

      // Painter's sort back to front
      const sorted = [...racks].sort((a, b) => project(b.x, 0.8, b.z).z - project(a.x, 0.8, a.z).z);

      const drawBox = (rx: number, rz: number, bw: number, bh: number, bd: number, stroke: string, fill: string) => {
        const v = [
          project(rx - bw, 0, rz - bd),
          project(rx + bw, 0, rz - bd),
          project(rx + bw, 0, rz + bd),
          project(rx - bw, 0, rz + bd),
          project(rx - bw, bh, rz - bd),
          project(rx + bw, bh, rz - bd),
          project(rx + bw, bh, rz + bd),
          project(rx - bw, bh, rz + bd),
        ];
        const faces = [
          [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]
        ];
        faces.forEach((f) => {
          ctx.beginPath();
          ctx.moveTo(v[f[0]].x, v[f[0]].y);
          for (let k = 1; k < 4; k++) ctx.lineTo(v[f[k]].x, v[f[k]].y);
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.strokeStyle = stroke;
          ctx.stroke();
        });
        return v;
      };

      sorted.forEach((r) => {
        const isSel = r.id === twinSelectedRack;
        const hot = r.temp > 55;
        const height = 1.45 + (r.load / 100) * 0.55;
        const stroke = twinThermalMode
          ? (hot ? 'rgba(244,63,94,0.95)' : r.temp > 45 ? 'rgba(245,158,11,0.9)' : 'rgba(16,185,129,0.85)')
          : (isSel ? 'rgba(34,211,238,1)' : 'rgba(139,92,246,0.65)');
        const fill = twinThermalMode
          ? (hot ? 'rgba(244,63,94,0.22)' : r.temp > 45 ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.14)')
          : (isSel ? 'rgba(6,182,212,0.24)' : 'rgba(30,41,59,0.35)');

        ctx.lineWidth = (isSel ? 2.2 : 1.2) * dpr;
        drawBox(r.x, r.z, 0.52, height, 0.45, stroke, fill);

        // Animated telemetry laser pulse ring on selected rack
        if (isSel) {
          const pulseY = ((t * 0.9) % height);
          const p0 = project(r.x - 0.55, pulseY, r.z - 0.48);
          const p1 = project(r.x + 0.55, pulseY, r.z - 0.48);
          const p2 = project(r.x + 0.55, pulseY, r.z + 0.48);
          const p3 = project(r.x - 0.55, pulseY, r.z + 0.48);
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 2 * dpr;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.closePath();
          ctx.stroke();
        }

        // Floating HUD Label
        const top = project(r.x, height + 0.35, r.z);
        ctx.font = `700 ${Math.round(10.5 * dpr)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = isSel ? '#67e8f9' : '#cbd5e1';
        ctx.fillText(r.name, top.x, top.y);
        ctx.font = `600 ${Math.round(9.5 * dpr)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = hot ? '#fb7185' : '#34d399';
        ctx.fillText(`${r.temp}°C · ${r.load}%`, top.x, top.y + 13 * dpr);
      });

      frameCount++;
      if (now - fpsTimer > 500) {
        setFps(Math.round((frameCount * 1000) / (now - fpsTimer)));
        frameCount = 0;
        fpsTimer = now;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [scene, twinAngle, twinElevation, twinSelectedRack, twinThermalMode, isPlaying]);

  // Pointer interaction on 3D canvas
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    mouseRef.current.dragging = true;
    mouseRef.current.lastX = e.clientX;
    mouseRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);

    if (scene === 'metaballs') {
      mouseRef.current.x = nx;
      mouseRef.current.y = ny;
    } else if (mouseRef.current.dragging) {
      const dx = e.clientX - mouseRef.current.lastX;
      const dy = e.clientY - mouseRef.current.lastY;
      mouseRef.current.lastX = e.clientX;
      mouseRef.current.lastY = e.clientY;

      if (scene === 'blackhole') {
        mouseRef.current.x = Math.max(0, Math.min(1, mouseRef.current.x + dx * 0.002));
        mouseRef.current.y = Math.max(0.1, Math.min(0.9, mouseRef.current.y + dy * 0.002));
      } else if (scene === 'splat') {
        mouseRef.current.rotY += dx * 0.01;
        mouseRef.current.rotX = Math.max(-1.4, Math.min(1.4, mouseRef.current.rotX + dy * 0.01));
      } else if (scene === 'digital-twin') {
        setTwinAngle((a) => a + dx * 0.008);
        setTwinElevation((el) => Math.max(0.1, Math.min(1.1, el + dy * 0.005)));
      }
    }
  };

  const handlePointerUp = () => {
    mouseRef.current.dragging = false;
  };

  const handleSpatialMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setSpatialTilt({
      rx: (0.5 - py) * 26,
      ry: (px - 0.5) * 26,
      gx: px * 100,
      gy: py * 100,
    });
  };

  // Generated R3F / WebGL2 / AI Prompt Code per Scene
  const codeBundle = useMemo(() => {
    if (scene === 'blackhole') {
      return {
        title: 'WebGL2 GLSL Gravitational Lensing Shader (Three.js / R3F)',
        code: `// React Three Fiber + Custom GLSL Raymarching Black Hole
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const uniforms = {
  u_time: { value: 0 },
  u_speed: { value: ${bhSpeed.toFixed(1)} },
  u_lensing: { value: ${bhLensing.toFixed(1)} },
  u_glow: { value: ${bhGlow.toFixed(1)} },
};
// Schwarzschild gravity bending loop inside fragmentShader:
// dir = normalize(dir - normalize(pos) * (u_lensing * 0.095) / (r * r + 0.05));`,
        aiPrompt: `"React Three Fiber(R3F)와 WebGL2 GLSL 프래그먼트 셰이더를 사용해 슈바르츠실트 중력 렌징 블랙홀을 구현해줘. 강착원반 회전속도(${bhSpeed}), 중력 굴절 강도(${bhLensing}), 광자 링 글로우(${bhGlow})를 슬라이더로 제어할 수 있게 작성해줘."`
      };
    }
    if (scene === 'metaballs') {
      return {
        title: 'SDF Raymarched Liquid PBR Metaballs (GLSL / Three.js TSL)',
        code: `// Smooth-Minimum SDF Union (Liquid Chrome / Iridescent PBR)
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
// Preset: ${mbPreset.toUpperCase()} | Blend k: ${mbSmooth.toFixed(2)} | Speed: ${mbSpeed.toFixed(1)}`,
        aiPrompt: `"WebGL2 GLSL 레이마칭과 smin(Smooth Minimum) SDF 블렌딩을 활용해 마우스 커서에 액체처럼 결합되는 3D ${mbPreset} 메탈볼 셰이더를 작성해줘. 프레넬 무지개빛 반사와 실시간 환경맵을 포함해줘."`
      };
    }
    if (scene === 'splat') {
      return {
        title: '3D Gaussian Splat / Neural Instanced Particle Morphing',
        code: `// React Three Fiber InstancedMesh / Gaussian Splatting Morphing
// Shape: ${splatShape.toUpperCase()} | Particles: ${splatCount} | Point Size: ${splatSize}
const dummy = new THREE.Object3D();
useFrame((_, dt) => {
  for (let i = 0; i < ${splatCount}; i++) {
    curr[i].lerp(target[i], 0.065);
    dummy.position.copy(curr[i]);
    dummy.updateMatrix();
    meshRef.current.setMatrixAt(i, dummy.matrix);
  }
  meshRef.current.instanceMatrix.needsUpdate = true;
});`,
        aiPrompt: `"Three.js InstancedMesh(또는 Spark.js Gaussian Splatting)를 사용해 ${splatCount}개의 3D 발광 입자가 ${splatShape}·DNA·은하수·양자 구체로 부드럽게 LERP 모핑되며 마우스/터치 3D 궤도 회전이 가능한 인터랙티브 3D 뷰어를 만들어줘."`
      };
    }
    if (scene === 'digital-twin') {
      return {
        title: '3D Smart-Fab & GPU Cluster Digital Twin (R3F + Telemetry HUD)',
        code: `// 3D Digital Twin Isometric / Perspective Cleanroom Scene
// Thermal Mode: ${twinThermalMode ? 'ON' : 'OFF'} | Active Rack: #${twinSelectedRack + 1}
<Canvas camera={{ position: [6, 4.5, 6], fov: 45 }}>
  <OrbitControls enableDamping />
  <Environment preset="city" />
  <CleanroomRackGrid thermalOverlay={${twinThermalMode}} selectedId={${twinSelectedRack}} />
</Canvas>`,
        aiPrompt: `"React Three Fiber와 OrbitControls로 반도체 클린룸 및 AI GPU 서버 랙 3D 디지털 트윈 관제 화면을 만들어줘. 각 랙의 온도 히트맵 모드, 클릭 선택 하이라이트, 실시간 스캔 링과 플로팅 텔레메트리 HUD를 포함해줘."`
      };
    }
    return {
      title: 'VisionOS / 2026 Spatial Liquid Glass 3D Parallax Card',
      code: `.spatial-stage { perspective: ${spatialPerspective}px; }
.spatial-card {
  transform: rotateX(${spatialTilt.rx.toFixed(1)}deg) rotateY(${spatialTilt.ry.toFixed(1)}deg);
  transform-style: preserve-3d;
  backdrop-filter: blur(22px) saturate(180%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.35), 0 30px 60px rgba(0,0,0,0.6);
}
.spatial-layer-top { transform: translateZ(${spatialDepth}px); }`,
      aiPrompt: `"Apple VisionOS & 2026 Liquid Glass 스타일의 CSS 3D preserve-3d 공간 패럴랙스 카드를 만들어줘. 마우스 움직임에 따라 translateZ(${spatialDepth}px) 레이어가 입체 분리되고 스펙큘러 광택이 따라다니게 구현해줘."`
    };
  }, [scene, bhSpeed, bhLensing, bhGlow, mbPreset, mbSmooth, mbSpeed, splatShape, splatCount, splatSize, twinThermalMode, twinSelectedRack, spatialPerspective, spatialTilt, spatialDepth]);

  const copyText = (text: string, key: string) => {
    void copyToClipboard(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const SCENES: { id: LabSceneId; title: string; badge: string; desc: string }[] = [
    { id: 'blackhole', title: '🕳️ 블랙홀 중력 렌징', badge: 'WebGL2 GLSL', desc: '실시간 광선 굴절 & 강착원반' },
    { id: 'metaballs', title: '🫧 SDF 리퀴드 메탈볼', badge: 'Raymarching PBR', desc: '무지개빛 크롬·골드 액체 금속' },
    { id: 'splat', title: '✨ 3D 가우시안·군집 모핑', badge: '3DGS / Swarm', desc: '5,000 입자 실시간 3D 변형' },
    { id: 'digital-twin', title: '🏭 3D 스마트팹 디지털 트윈', badge: 'Spatial Twin', desc: 'AI GPU 랙 · 열화상 3D 관제' },
    { id: 'spatial-glass', title: '🧊 VisionOS 3D 공간 카드', badge: 'Spatial UI', desc: 'Z-Depth 다층 패럴랙스 글래스' },
  ];

  return (
    <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Top Hero & Hardware Capability Telemetry */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-r from-cyan-950/50 via-violet-950/40 to-fuchsia-950/40 border border-cyan-500/30 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 tracking-wider uppercase">
              2026 WebGPU · WebGL2 · Spatial 3D Lab
            </span>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${gpuInfo.webgpu ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/15 text-amber-300 border-amber-500/30'}`}>
              WebGPU: {gpuInfo.webgpu ? 'SUPPORTED' : 'FALLBACK (WebGL2)'}
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/40">
              WebGL2: {gpuInfo.webgl2 ? 'ACTIVE' : '2D'}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            브라우저 GPU로 직접 돌리는 <span className="grad-text-cyan">3D 웹 · 셰이더 랩</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            외부 무거운 엔진 없이 순수 WebGL2 GLSL 레이마칭, 3D 가우시안 포인트 클라우드, 3D 디지털 트윈, VisionOS 공간 UI를 60FPS로 직접 조작하고 React Three Fiber(R3F)/셰이더 코드와 AI 프롬프트를 즉시 추출하세요.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-4 py-2.5 rounded-2xl bg-black/50 border border-white/10 text-right">
            <div className="text-[10px] text-slate-400 font-mono">REALTIME FPS</div>
            <div className="text-xl font-black text-emerald-400 font-mono">{scene === 'spatial-glass' ? '120' : fps} FPS</div>
          </div>
          <div className="hidden md:block px-4 py-2.5 rounded-2xl bg-black/50 border border-white/10 max-w-[240px]">
            <div className="text-[10px] text-slate-400 font-mono">DETECTED GPU ENGINE</div>
            <div className="text-[11px] font-bold text-cyan-300 truncate">{gpuInfo.renderer}</div>
          </div>
        </div>
      </div>

      {/* Scene Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {SCENES.map((s) => {
          const active = scene === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setScene(s.id)}
              className={`shrink-0 flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-left transition-all min-h-[44px] ${
                active
                  ? 'bg-gradient-to-r from-cyan-600/30 to-violet-600/30 border-cyan-400 text-white shadow-[0_0_24px_rgba(6,182,212,0.28)]'
                  : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-black">{s.title}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/50 text-cyan-300 border border-cyan-500/30">
                    {s.badge}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{s.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Stage: 3D Viewport (8 cols) + Live Controls & Code (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Interactive Viewport */}
        <div className="lg:col-span-8 rounded-3xl bg-[#05070e] border border-white/10 shadow-2xl overflow-hidden relative preserve-dark">
          {/* Viewport Top Overlay Bar */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 pointer-events-auto">
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-cyan-500/40 text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {SCENES.find((s) => s.id === scene)?.badge}
              </span>
              <span className="hidden sm:inline px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-slate-300">
                {scene === 'metaballs'
                  ? '마우스/터치로 메탈볼 유인'
                  : scene === 'spatial-glass'
                  ? '카드 위에서 마우스 이동으로 3D 패럴랙스'
                  : '드래그하여 3D 카메라 궤도 회전'}
              </span>
            </div>

            {scene !== 'spatial-glass' && (
              <div className="flex items-center gap-1.5 pointer-events-auto">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="p-2 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white min-w-[38px] min-h-[38px] flex items-center justify-center"
                  title={isPlaying ? '일시정지' : '재생'}
                >
                  {isPlaying ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
                </button>
                <button
                  onClick={() => {
                    mouseRef.current = { x: 0.5, y: 0.48, dragging: false, lastX: 0, lastY: 0, rotX: 0.35, rotY: 0.5 };
                    setTwinAngle(0.65);
                    setTwinElevation(0.42);
                  }}
                  className="p-2 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-slate-300 hover:text-white min-w-[38px] min-h-[38px] flex items-center justify-center"
                  title="카메라 리셋"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {scene !== 'spatial-glass' ? (
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-[380px] sm:h-[480px] lg:h-[560px] block cursor-grab active:cursor-grabbing touch-none"
            />
          ) : (
            <div
              onMouseMove={handleSpatialMove}
              onMouseLeave={() => setSpatialTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
              style={{ perspective: `${spatialPerspective}px` }}
              className="w-full h-[380px] sm:h-[480px] lg:h-[560px] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_30%_20%,rgba(6,182,212,0.22),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(168,85,247,0.25),transparent_55%),#05070e] select-none"
            >
              <div
                style={{
                  transform: `rotateX(${spatialTilt.rx}deg) rotateY(${spatialTilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                  transition: 'transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
                className="relative w-full max-w-md rounded-3xl p-6 sm:p-8 bg-white/[0.06] backdrop-blur-2xl border border-white/20 shadow-[0_30px_80px_rgba(0,0,0,0.75)]"
              >
                {/* Specular Glare Overlay */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-3xl opacity-75"
                  style={{
                    background: `radial-gradient(circle at ${spatialTilt.gx}% ${spatialTilt.gy}%, rgba(255,255,255,0.32), rgba(6,182,212,0.08) 35%, transparent 65%)`,
                  }}
                />
                {/* Depth Layer 1 */}
                <div style={{ transform: `translateZ(${spatialDepth * 0.5}px)` }} className="flex items-center justify-between mb-5">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[11px] font-mono font-bold text-cyan-200">
                    VISIONOS · LIQUID GLASS 2026
                  </span>
                  <Orbit className="w-5 h-5 text-fuchsia-300" />
                </div>
                {/* Depth Layer 2 */}
                <div style={{ transform: `translateZ(${spatialDepth}px)` }} className="space-y-2 mb-6">
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-lg">
                    Spatial Depth UI
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    다층 Z-축 부유 레이어와 물리 기반 스펙큘러 반사가 결합된 2026 공간 컴퓨팅 인터페이스
                  </p>
                </div>
                {/* Depth Layer 3 */}
                <div style={{ transform: `translateZ(${spatialDepth * 1.35}px)` }} className="grid grid-cols-3 gap-2.5">
                  {[
                    { k: 'ROT X', v: `${spatialTilt.rx.toFixed(1)}°`, c: 'text-cyan-300' },
                    { k: 'ROT Y', v: `${spatialTilt.ry.toFixed(1)}°`, c: 'text-fuchsia-300' },
                    { k: 'Z-DEPTH', v: `${spatialDepth}px`, c: 'text-emerald-300' },
                  ].map((m) => (
                    <div key={m.k} className="p-3 rounded-2xl bg-black/50 border border-white/15 backdrop-blur-md text-center shadow-xl">
                      <div className="text-[9px] font-mono text-slate-400">{m.k}</div>
                      <div className={`text-sm font-black font-mono mt-0.5 ${m.c}`}>{m.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Live Controls & Code/Prompt Export */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-3xl bg-[#0b0e18] border border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>실시간 3D 파라미터 컨트롤</span>
              </h3>
              <span className="text-[10px] font-mono text-emerald-400">LIVE GPU</span>
            </div>

            {scene === 'blackhole' && (
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>강착원반 회전 속도</span>
                    <span className="text-cyan-300 font-bold">{bhSpeed.toFixed(1)}x</span>
                  </div>
                  <input type="range" min="0.2" max="3.5" step="0.1" value={bhSpeed} onChange={(e) => setBhSpeed(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>중력 렌징 굴절 강도</span>
                    <span className="text-fuchsia-300 font-bold">{bhLensing.toFixed(2)}</span>
                  </div>
                  <input type="range" min="0.3" max="2.4" step="0.05" value={bhLensing} onChange={(e) => setBhLensing(Number(e.target.value))} className="w-full accent-fuchsia-400" />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>광자 링 · 호킹 글로우</span>
                    <span className="text-amber-300 font-bold">{bhGlow.toFixed(1)}</span>
                  </div>
                  <input type="range" min="0.4" max="2.2" step="0.1" value={bhGlow} onChange={(e) => setBhGlow(Number(e.target.value))} className="w-full accent-amber-400" />
                </div>
              </div>
            )}

            {scene === 'metaballs' && (
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="text-slate-400 mb-2">PBR 메탈 재질 프리셋</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['iridescent', 'chrome', 'gold', 'plasma'] as MetalPreset[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => setMbPreset(p)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize min-h-[40px] transition-all ${
                          mbPreset === p ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>SDF 표면 장력 (smin k)</span>
                    <span className="text-cyan-300 font-bold">{mbSmooth.toFixed(2)}</span>
                  </div>
                  <input type="range" min="0.1" max="1.1" step="0.05" value={mbSmooth} onChange={(e) => setMbSmooth(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>유체 유동 속도</span>
                    <span className="text-fuchsia-300 font-bold">{mbSpeed.toFixed(1)}x</span>
                  </div>
                  <input type="range" min="0.2" max="2.5" step="0.1" value={mbSpeed} onChange={(e) => setMbSpeed(Number(e.target.value))} className="w-full accent-fuchsia-400" />
                </div>
              </div>
            )}

            {scene === 'splat' && (
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="text-slate-400 mb-2">3D 모핑 타깃 지오메트리</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {([
                      { id: 'torus', label: '매듭 토러스' },
                      { id: 'dna', label: 'DNA 나선' },
                      { id: 'galaxy', label: '나선 은하' },
                      { id: 'quantum', label: '양자 셸' },
                      { id: 'cube', label: '3D 매트릭스' },
                    ] as { id: SplatShape; label: string }[]).map((sh) => (
                      <button
                        key={sh.id}
                        onClick={() => setSplatShape(sh.id)}
                        className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold min-h-[40px] transition-all ${
                          splatShape === sh.id ? 'bg-violet-500/25 border-violet-400 text-white' : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>포인트 클라우드 밀도</span>
                    <span className="text-cyan-300 font-bold">{splatCount.toLocaleString()} pts</span>
                  </div>
                  <input type="range" min="800" max="6000" step="400" value={splatCount} onChange={(e) => setSplatCount(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>스플랫 발광 크기</span>
                    <span className="text-fuchsia-300 font-bold">{splatSize.toFixed(1)}px</span>
                  </div>
                  <input type="range" min="1.0" max="4.5" step="0.2" value={splatSize} onChange={(e) => setSplatSize(Number(e.target.value))} className="w-full accent-fuchsia-400" />
                </div>
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                  <span className="text-slate-300">자동 360° 궤도 회전</span>
                  <input type="checkbox" checked={splatAutoSpin} onChange={(e) => setSplatAutoSpin(e.target.checked)} className="accent-cyan-400 w-4 h-4" />
                </label>
              </div>
            )}

            {scene === 'digital-twin' && (
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="text-slate-400 mb-2">검사 대상 설비/GPU 랙 선택</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['FAB-EUV-01', 'GPU-H200-A', 'GPU-B200-X', 'METRO-3D-1', 'FAB-ETCH-2', 'EDGE-AI-04'].map((name, idx) => (
                      <button
                        key={name}
                        onClick={() => setTwinSelectedRack(idx)}
                        className={`py-2 px-1.5 rounded-xl border text-[10px] font-bold min-h-[40px] ${
                          twinSelectedRack === idx ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200' : 'bg-white/[0.03] border-white/10 text-slate-400'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center justify-between p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 cursor-pointer">
                  <span className="text-rose-200 font-bold flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-rose-400" />
                    실시간 열화상(Thermal) 오버레이
                  </span>
                  <input type="checkbox" checked={twinThermalMode} onChange={(e) => setTwinThermalMode(e.target.checked)} className="accent-rose-500 w-4 h-4" />
                </label>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>카메라 앙각 (Elevation)</span>
                    <span className="text-cyan-300 font-bold">{(twinElevation * 57.3).toFixed(0)}°</span>
                  </div>
                  <input type="range" min="0.1" max="1.1" step="0.05" value={twinElevation} onChange={(e) => setTwinElevation(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
              </div>
            )}

            {scene === 'spatial-glass' && (
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Z-축 공간 분리 깊이 (translateZ)</span>
                    <span className="text-cyan-300 font-bold">{spatialDepth}px</span>
                  </div>
                  <input type="range" min="8" max="80" value={spatialDepth} onChange={(e) => setSpatialDepth(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>원근 투시 거리 (perspective)</span>
                    <span className="text-fuchsia-300 font-bold">{spatialPerspective}px</span>
                  </div>
                  <input type="range" min="450" max="1600" step="50" value={spatialPerspective} onChange={(e) => setSpatialPerspective(Number(e.target.value))} className="w-full accent-fuchsia-400" />
                </div>
              </div>
            )}
          </div>

          {/* Code & AI Prompt Export Card */}
          <div className="p-5 rounded-3xl bg-[#0b0e18] border border-white/10 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-violet-400" />
                <span>{codeBundle.title}</span>
              </span>
            </div>
            <pre className="p-3.5 rounded-2xl bg-black/80 border border-white/10 text-[11px] font-mono text-cyan-200 overflow-x-auto leading-relaxed max-h-[175px]">
              <code>{codeBundle.code}</code>
            </pre>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => copyText(codeBundle.code, 'code')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-slate-200 min-h-[42px]"
              >
                {copiedKey === 'code' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{copiedKey === 'code' ? '복사됨!' : '코드 복사'}</span>
              </button>
              <button
                onClick={() => copyText(codeBundle.aiPrompt, 'prompt')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 text-xs font-black text-white shadow-lg min-h-[42px]"
              >
                {copiedKey === 'prompt' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'prompt' ? '복사됨!' : 'AI 주문 복사'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
