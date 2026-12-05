import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, RotateCcw, MousePointerClick } from 'lucide-react';

interface ExpoLiveRendererProps {
  boothId: string;
  title: string;
}

export const ExpoLiveRenderer: React.FC<ExpoLiveRendererProps> = ({ boothId, title }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, down: false, vx: 0, vy: 0, lastX: 0.5, lastY: 0.5 });
  const clickHandlerRef = useRef<((nx: number, ny: number) => void) | null>(null);
  const [hint, setHint] = useState('화면 위에서 마우스를 움직이거나 클릭/드래그하여 실시간 물리·3D 시뮬레이션을 체험하세요');
  const [resetTick, setResetTick] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    // Shared stateful particles / entities per booth
    const particles: { x: number; y: number; vx: number; vy: number; ox: number; oy: number; hue: number; size: number; z: number }[] = [];
    const routers: { x: number; y: number; freq: number }[] = [
      { x: 0.32, y: 0.48, freq: 2.4 },
      { x: 0.68, y: 0.52, freq: 5.0 },
    ];
    const ripples: { x: number; y: number; r: number; alpha: number }[] = [];

    clickHandlerRef.current = (nx: number, ny: number) => {
      if (boothId === 'wifi-interference') {
        if (routers.length >= 6) routers.shift();
        routers.push({ x: nx, y: ny, freq: routers.length % 2 === 0 ? 2.4 : 5.0 });
      } else if (boothId === 'waterdrop-lens') {
        ripples.push({ x: nx * canvas.width, y: ny * canvas.height, r: 6, alpha: 1.0 });
      }
    };

    // Initialize particles depending on booth type
    const initParticles = (w: number, h: number) => {
      particles.length = 0;
      if (boothId === 'particles-typography') {
        setHint('마우스를 글자 위로 지나가면 2,400개의 스프링 파티클이 반발력으로 흩어졌다 복원됩니다');
        const off = document.createElement('canvas');
        off.width = 480;
        off.height = 140;
        const octx = off.getContext('2d');
        if (octx) {
          octx.fillStyle = '#fff';
          octx.font = '900 76px Inter, sans-serif';
          octx.textAlign = 'center';
          octx.textBaseline = 'middle';
          octx.fillText('2026 WEB', 240, 72);
          const data = octx.getImageData(0, 0, 480, 140).data;
          const sx = w / 520;
          const sy = Math.min(sx, h / 220);
          for (let py = 0; py < 140; py += 4) {
            for (let px = 0; px < 480; px += 4) {
              if (data[(py * 480 + px) * 4 + 3] > 128) {
                const tx = w * 0.5 + (px - 240) * sy;
                const ty = h * 0.5 + (py - 70) * sy;
                particles.push({
                  x: tx + (Math.random() - 0.5) * 180,
                  y: ty + (Math.random() - 0.5) * 180,
                  ox: tx,
                  oy: ty,
                  vx: 0,
                  vy: 0,
                  hue: 185 + (px / 480) * 130,
                  size: 2.2,
                  z: 1,
                });
              }
            }
          }
        }
      } else if (boothId === 'webgpu-boids-flocking' || boothId === 'droneshow-5000' || boothId === 'gaussian-splatting-3d') {
        const count = boothId === 'webgpu-boids-flocking' ? 220 : 1600;
        setHint(
          boothId === 'webgpu-boids-flocking'
            ? '마우스 포인터가 포식자/유인자로 작용하며 220개 AI 에이전트가 Boids 군집 규칙으로 비행합니다'
            : '드래그하여 3D 카메라를 회전하세요 · 수천 개의 포인트가 실시간 형태를 이룹니다'
        );
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            ox: Math.cos(a * 3) * (1.1 + 0.4 * Math.cos(a * 5)),
            oy: Math.sin(a * 3) * (1.1 + 0.4 * Math.cos(a * 5)),
            z: Math.sin(a * 5) * 0.85,
            vx: (Math.random() - 0.5) * 3.5,
            vy: (Math.random() - 0.5) * 3.5,
            hue: 175 + (i / count) * 155,
            size: boothId === 'webgpu-boids-flocking' ? 4 : 2.2,
          });
        }
      } else if (boothId === 'fluid-simulation') {
        setHint('마우스를 빠르게 휘저어 네온 나비에-스토크스 유체 소용돌이를 만들어보세요');
        for (let i = 0; i < 420; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            ox: 0,
            oy: 0,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            hue: (i * 1.7) % 360,
            size: 3 + Math.random() * 5,
            z: Math.random(),
          });
        }
      } else if (boothId === 'wifi-interference') {
        setHint('화면을 클릭하면 새 Wi-Fi AP 공유기가 추가되어 실시간 전자기파 간섭 무늬가 재계산됩니다');
      } else if (boothId === 'waterdrop-lens') {
        setHint('화면을 클릭하거나 터치하면 물방울이 낙하하여 수면 파동과 굴절 링이 확산됩니다');
      } else if (boothId === 'webllm-ondevice-ai') {
        setHint('WebGPU 온디바이스 추론 토큰 파이프라인과 KV-Cache 어텐션 헤드 활성화를 실시간 모니터링합니다');
      } else {
        setHint('마우스를 이동하거나 드래그하여 실시간 60FPS GPU/물리 시뮬레이션과 상호작용하세요');
      }
    };

    let initialized = false;
    const llmTokens = [
      'Initializing WebGPU Adapter (FP16 Shader Core)...',
      'Loading Llama-3.3-8B-Instruct-q4f16_1 (4.1 GB OPFS Cache)...',
      'KV-Cache Allocated: 8192 ctx | Zero Server Latency',
      'Prompt> "2026 WebGPU 3D 대시보드 아키텍처 설계해줘"',
      '>> [Layer 01..32] Self-Attention Head Streaming @ 68.4 tok/s',
      '>> React 19 + R3F v9 + Tailwind v4 + WebGPU TSL Pipeline Ready.',
      '>> 100% Private Local Inference — Network Traffic: 0.0 KB',
    ];

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        initialized = false;
      }
      if (!initialized) {
        initParticles(w, h);
        initialized = true;
      }

      t += 0.016;
      const mx = pointerRef.current.x * w;
      const my = pointerRef.current.y * h;

      if (boothId === 'fluid-simulation') {
        ctx.fillStyle = 'rgba(5, 7, 14, 0.12)';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        for (const p of particles) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const dist = Math.hypot(dx, dy) + 1;
          if (dist < 220 * dpr) {
            const force = (1 - dist / (220 * dpr)) * 2.2;
            p.vx += (-dy / dist) * force + pointerRef.current.vx * 18;
            p.vy += (dx / dist) * force + pointerRef.current.vy * 18;
          }
          const angle = Math.sin(p.x * 0.004 + t) + Math.cos(p.y * 0.004 - t);
          p.vx = p.vx * 0.96 + Math.cos(angle) * 0.25;
          p.vy = p.vy * 0.96 + Math.sin(angle) * 0.25;
          p.x = (p.x + p.vx + w) % w;
          p.y = (p.y + p.vy + h) % h;
          p.hue = (p.hue + 0.5) % 360;
          ctx.fillStyle = `hsla(${p.hue}, 95%, 60%, 0.55)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      } else if (boothId === 'particles-typography') {
        ctx.fillStyle = '#060812';
        ctx.fillRect(0, 0, w, h);
        for (const p of particles) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const d = Math.hypot(dx, dy);
          if (d < 130 * dpr && d > 0.1) {
            const f = ((130 * dpr - d) / (130 * dpr)) * 18;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
          p.vx += (p.ox - p.x) * 0.07;
          p.vy += (p.oy - p.y) * 0.07;
          p.vx *= 0.84;
          p.vy *= 0.84;
          p.x += p.vx;
          p.y += p.vy;
          ctx.fillStyle = `hsl(${p.hue}, 92%, 68%)`;
          ctx.fillRect(p.x, p.y, p.size * dpr, p.size * dpr);
        }
      } else if (boothId === 'webgpu-boids-flocking') {
        ctx.fillStyle = 'rgba(5, 8, 16, 0.25)';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < particles.length; i++) {
          const b = particles[i];
          let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
          for (let j = 0; j < particles.length; j += 2) {
            if (i === j) continue;
            const o = particles[j];
            const dx = o.x - b.x;
            const dy = o.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 3600 * dpr * dpr && d2 > 1) {
              cx += o.x; cy += o.y;
              ax += o.vx; ay += o.vy;
              if (d2 < 450 * dpr * dpr) { sx -= dx; sy -= dy; }
              n++;
            }
          }
          if (n > 0) {
            b.vx += ((cx / n - b.x) * 0.003 + (ax / n - b.vx) * 0.04 + sx * 0.015);
            b.vy += ((cy / n - b.y) * 0.003 + (ay / n - b.vy) * 0.04 + sy * 0.015);
          }
          // Mouse attractor
          const mdx = mx - b.x;
          const mdy = my - b.y;
          b.vx += mdx * 0.00045;
          b.vy += mdy * 0.00045;
          const sp = Math.hypot(b.vx, b.vy) || 1;
          const maxSp = 5.2 * dpr;
          if (sp > maxSp) { b.vx = (b.vx / sp) * maxSp; b.vy = (b.vy / sp) * maxSp; }
          b.x = (b.x + b.vx + w) % w;
          b.y = (b.y + b.vy + h) % h;

          const ang = Math.atan2(b.vy, b.vx);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(ang);
          ctx.fillStyle = `hsl(${b.hue}, 90%, 65%)`;
          ctx.beginPath();
          ctx.moveTo(8 * dpr, 0);
          ctx.lineTo(-5 * dpr, 3.5 * dpr);
          ctx.lineTo(-5 * dpr, -3.5 * dpr);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (boothId === 'wifi-interference') {
        ctx.fillStyle = '#04070f';
        ctx.fillRect(0, 0, w, h);
        const step = Math.max(8, Math.floor(12 * dpr));
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            let sum = 0;
            for (const r of routers) {
              const dist = Math.hypot(x - r.x * w, y - r.y * h);
              const k = r.freq * 0.032 / dpr;
              sum += Math.sin(dist * k - t * 6.0) / (1 + dist * 0.0035);
            }
            const norm = Math.max(0, Math.min(1, sum * 0.45 + 0.5));
            const hue = 220 - norm * 165;
            ctx.fillStyle = `hsla(${hue}, 90%, ${20 + norm * 45}%, 0.9)`;
            ctx.fillRect(x, y, step - 1, step - 1);
          }
        }
        routers.forEach((r, idx) => {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(r.x * w, r.y * h, 7 * dpr, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = `700 ${11 * dpr}px monospace`;
          ctx.fillStyle = '#fef08a';
          ctx.fillText(`AP-${idx + 1} (${r.freq}GHz)`, r.x * w + 12 * dpr, r.y * h + 4 * dpr);
        });
      } else if (boothId === 'waterdrop-lens') {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#041224');
        grad.addColorStop(1, '#082f49');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        if (Math.random() < 0.04) {
          ripples.push({ x: Math.random() * w, y: Math.random() * h, r: 4, alpha: 0.9 });
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 3.2 * dpr;
          rp.alpha *= 0.975;
          ctx.strokeStyle = `rgba(103, 232, 249, ${rp.alpha})`;
          ctx.lineWidth = 2.2 * dpr;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(186, 230, 253, ${rp.alpha * 0.4})`;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r * 0.65, 0, Math.PI * 2);
          ctx.stroke();
          if (rp.alpha < 0.02) ripples.splice(i, 1);
        }
        // Refractive droplet following mouse
        const rg = ctx.createRadialGradient(mx - 12 * dpr, my - 12 * dpr, 4 * dpr, mx, my, 48 * dpr);
        rg.addColorStop(0, 'rgba(255,255,255,0.75)');
        rg.addColorStop(0.35, 'rgba(34,211,238,0.28)');
        rg.addColorStop(1, 'rgba(6,182,212,0.05)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(mx, my, 46 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.5 * dpr;
        ctx.stroke();
      } else if (boothId === 'webllm-ondevice-ai') {
        ctx.fillStyle = '#050710';
        ctx.fillRect(0, 0, w, h);
        // Attention matrix heatmap on right
        const cols = 12, rows = 8;
        const cell = Math.min(w * 0.42 / cols, h * 0.55 / rows);
        const ox = w * 0.54, oy = h * 0.2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const act = 0.5 + 0.5 * Math.sin(t * 3 + r * 0.9 + c * 0.6 + pointerRef.current.x * 5);
            ctx.fillStyle = `hsla(${190 + act * 110}, 90%, ${22 + act * 45}%, 0.9)`;
            ctx.fillRect(ox + c * cell, oy + r * cell, cell - 3, cell - 3);
          }
        }
        // Streaming terminal text on left
        ctx.font = `700 ${13 * dpr}px "JetBrains Mono", monospace`;
        const visibleLines = Math.min(llmTokens.length, Math.floor(t * 1.4) + 1);
        for (let i = 0; i < visibleLines; i++) {
          ctx.fillStyle = i < 3 ? '#38bdf8' : i === 3 ? '#f472b6' : '#34d399';
          ctx.fillText(llmTokens[i], 28 * dpr, (70 + i * 34) * dpr);
        }
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('WebGPU Attention Heads (Live FP16 Tensor Core)', ox, oy - 14 * dpr);
      } else {
        // Universal 3D Projection Showcase (Blackhole / Terrain / DroneShow / Gaussian Splat / Earth / Raytrace / Liquid Glass)
        ctx.fillStyle = '#05070f';
        ctx.fillRect(0, 0, w, h);
        const yaw = t * 0.55 + (pointerRef.current.x - 0.5) * 3.5;
        const pitch = (pointerRef.current.y - 0.5) * 1.6;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
        const fov = Math.min(w, h) * 0.72;
        const cx = w * 0.5, cy = h * 0.5;

        ctx.globalCompositeOperation = 'lighter';
        const N = particles.length > 0 ? particles.length : 1200;
        for (let i = 0; i < N; i++) {
          let x3: number, y3: number, z3: number, hue: number;
          if (particles.length > 0) {
            const p = particles[i];
            x3 = p.ox; y3 = p.oy; z3 = p.z; hue = p.hue;
          } else if (boothId === 'terrain-flight') {
            const gx = (i % 40) - 20;
            const gz = Math.floor(i / 40) - 15;
            x3 = gx * 0.16;
            z3 = gz * 0.16 + ((t * 1.5) % 0.16);
            y3 = Math.sin(gx * 0.3 + t) * Math.cos(gz * 0.3 - t * 1.6) * 0.45 - 0.6;
            hue = 15 + (y3 + 1) * 55;
          } else if (boothId === 'earth-terminator-orbit' || boothId === 'blackhole-lensing') {
            const phi = Math.acos(1 - 2 * ((i + 0.5) / N));
            const theta = Math.PI * (1 + Math.sqrt(5)) * i;
            const r = boothId === 'blackhole-lensing' ? (i % 3 === 0 ? 0.65 : 1.15 + (i % 7) * 0.12) : 1.35;
            x3 = r * Math.sin(phi) * Math.cos(theta);
            y3 = boothId === 'blackhole-lensing' && i % 3 !== 0 ? (Math.random() - 0.5) * 0.08 : r * Math.cos(phi);
            z3 = r * Math.sin(phi) * Math.sin(theta);
            hue = boothId === 'blackhole-lensing' ? (r < 0.8 ? 200 : 28) : (x3 > 0 ? 195 : 42);
          } else {
            const u = (i / N) * Math.PI * 2;
            const ring = (i % 24) / 24 * Math.PI * 2;
            x3 = (1.1 + 0.42 * Math.cos(ring + t)) * Math.cos(u * 5);
            y3 = (1.1 + 0.42 * Math.cos(ring + t)) * Math.sin(u * 5);
            z3 = 0.42 * Math.sin(ring + t);
            hue = 180 + (i / N) * 150;
          }

          const x1 = x3 * cosY - z3 * sinY;
          const z1 = x3 * sinY + z3 * cosY;
          const y2 = y3 * cosX - z1 * sinX;
          const z2 = y3 * sinX + z1 * cosX + 4.1;
          if (z2 < 0.2) continue;
          const s = fov / z2;
          const sx = cx + x1 * s;
          const sy = cy + y2 * s;
          ctx.fillStyle = `hsla(${hue}, 92%, 64%, ${Math.min(0.9, 2.2 / z2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1.2, (3.2 * dpr) / z2), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      pointerRef.current.vx *= 0.8;
      pointerRef.current.vy *= 0.8;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [boothId, resetTick]);

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    pointerRef.current.vx = nx - pointerRef.current.lastX;
    pointerRef.current.vy = ny - pointerRef.current.lastY;
    pointerRef.current.lastX = nx;
    pointerRef.current.lastY = ny;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
  };

  return (
    <div className="relative w-full h-full bg-[#05070f] select-none">
      <canvas
        ref={canvasRef}
        onPointerMove={handleMove}
        onPointerDown={(e) => {
          handleMove(e);
          pointerRef.current.down = true;
          clickHandlerRef.current?.(pointerRef.current.x, pointerRef.current.y);
        }}
        onPointerUp={() => { pointerRef.current.down = false; }}
        className="w-full h-full block cursor-crosshair touch-none"
      />
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-cyan-500/30 text-[11px] text-cyan-200 flex items-center gap-2">
          <MousePointerClick className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
          <span className="truncate max-w-[70vw] sm:max-w-xl">{hint}</span>
        </div>
        <button
          onClick={() => setResetTick((v) => v + 1)}
          className="pointer-events-auto flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 border border-white/15 text-[11px] font-bold text-white"
          title={`${title} 시뮬레이션 리셋`}
        >
          <RotateCcw className="w-3.5 h-3.5 text-cyan-300" />
          <span className="hidden sm:inline">리셋</span>
        </button>
      </div>
      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-emerald-300 flex items-center gap-1.5 pointer-events-none">
        <Sparkles className="w-3 h-3" />
        <span>NATIVE 60FPS GPU ENGINE · ZERO 404</span>
      </div>
    </div>
  );
};
