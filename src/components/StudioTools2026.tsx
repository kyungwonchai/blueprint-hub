import React, { useState, useMemo } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import {
  Droplets, Activity, Palette, Box, Bot, Copy, Check,
  Play, Sparkles, Sliders, CheckCircle2, ShieldAlert, Cpu, Terminal
} from 'lucide-react';

export type Studio2026ToolId =
  | 'liquid-glass'
  | 'spring-physics'
  | 'oklch-palette'
  | 'perspective-3d'
  | 'mcp-ui';

interface StudioTools2026Props {
  activeTool: Studio2026ToolId;
  onCopyCode?: (code: string, key: string) => void;
}

export const StudioTools2026: React.FC<StudioTools2026Props> = ({ activeTool }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copy = (text: string, key: string) => {
    void copyToClipboard(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // =========================================================================
  // 1. Liquid Glass 2026 State
  // =========================================================================
  const [lgBlur, setLgBlur] = useState(14);
  const [lgDistort, setLgDistort] = useState(26);
  const [lgChroma, setLgChroma] = useState(190);
  const [lgRadius, setLgRadius] = useState(28);
  const [lgLensPos, setLgLensPos] = useState({ x: 50, y: 50 });
  const [lgBackdropMode, setLgBackdropMode] = useState<'daylight' | 'obsidian'>('daylight');

  const liquidGlassCode = `<!-- SVG Liquid Refraction Filter -->
<svg className="hidden">
  <filter id="liquid-glass-refract">
    <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise" />
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="${lgDistort}" xChannelSelector="R" yChannelSelector="G" />
  </filter>
</svg>

/* 2026 Liquid Glass CSS Surface */
.liquid-glass-2026 {
  background: linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04));
  backdrop-filter: blur(${lgBlur}px) saturate(${lgChroma}%);
  -webkit-backdrop-filter: blur(${lgBlur}px) saturate(${lgChroma}%);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: ${lgRadius}px;
  box-shadow: inset 0 1px 1px rgba(255,255,255,0.55), inset 0 -1px 1px rgba(6,182,212,0.3), 0 24px 60px rgba(0,0,0,0.55);
}`;

  // =========================================================================
  // 2. Spring Physics & CSS linear() Easing Lab
  // =========================================================================
  const [stiffness, setStiffness] = useState(260);
  const [damping, setDamping] = useState(18);
  const [mass, setMass] = useState(1.0);
  const [springTriggered, setSpringTriggered] = useState(false);

  const springCurve = useMemo(() => {
    const steps = 40;
    const pts: number[] = [];
    let x = 0;
    let v = 0;
    const dt = 0.025;
    for (let i = 0; i <= steps; i++) {
      pts.push(x);
      const a = (-stiffness * (x - 1) - damping * v) / mass;
      v += a * dt;
      x += v * dt;
    }
    const linearCss = `linear(${pts.map((p) => p.toFixed(3)).join(', ')})`;
    const svgPath = pts
      .map((val, idx) => {
        const px = 20 + (idx / steps) * 320;
        const py = 145 - val * 95;
        return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join(' ');
    return { pts, linearCss, svgPath };
  }, [stiffness, damping, mass]);

  const springExportCode = `// Motion v12 (Framer Motion) Spring Config
export const springTransition = {
  type: "spring",
  stiffness: ${stiffness},
  damping: ${damping},
  mass: ${mass.toFixed(1)},
};

/* Pure CSS 2026 Native linear() Spring Easing (Zero JS!) */
.spring-2026 {
  transition: transform 950ms ${springCurve.linearCss};
}`;

  // =========================================================================
  // 3. OKLCH Wide-Gamut P3 Palette Generator
  // =========================================================================
  const [okHue, setOkHue] = useState(268);
  const [okChroma, setOkChroma] = useState(0.22);
  const [okShift, setOkShift] = useState(10);

  const oklchScale = useMemo(() => {
    const stops = [
      { step: 50, l: 0.97, cMult: 0.16 },
      { step: 100, l: 0.93, cMult: 0.30 },
      { step: 200, l: 0.86, cMult: 0.50 },
      { step: 300, l: 0.77, cMult: 0.72 },
      { step: 400, l: 0.67, cMult: 0.90 },
      { step: 500, l: 0.58, cMult: 1.00 },
      { step: 600, l: 0.50, cMult: 0.96 },
      { step: 700, l: 0.42, cMult: 0.84 },
      { step: 800, l: 0.34, cMult: 0.68 },
      { step: 900, l: 0.25, cMult: 0.50 },
      { step: 950, l: 0.17, cMult: 0.36 },
    ];
    return stops.map((s, idx) => {
      const h = (okHue + ((idx - 5) * okShift) / 5 + 360) % 360;
      const c = Number((okChroma * s.cMult).toFixed(3));
      const css = `oklch(${(s.l * 100).toFixed(1)}% ${c} ${h.toFixed(1)})`;
      return { ...s, h, c, css };
    });
  }, [okHue, okChroma, okShift]);

  const oklchThemeCode = `/* Tailwind CSS v4 @theme OKLCH Wide-Gamut P3 Tokens */
@theme {
${oklchScale.map((s) => `  --color-brand-${s.step}: ${s.css};`).join('\n')}
}`;

  // =========================================================================
  // 4. 3D Holographic Foil & Perspective Card Builder
  // =========================================================================
  const [rotX, setRotX] = useState(12);
  const [rotY, setRotY] = useState(-16);
  const [rotZ, setRotZ] = useState(0);
  const [holoGlow, setHoloGlow] = useState(75);
  const [persp, setPersp] = useState(900);

  const perspCode = `.holo-stage { perspective: ${persp}px; }
.holo-card {
  transform: rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg);
  transform-style: preserve-3d;
  background: linear-gradient(135deg, #0d111f 0%, #161b33 100%);
  box-shadow: 0 30px 70px rgba(0,0,0,0.65), 0 0 40px rgba(139,92,246,${(holoGlow / 200).toFixed(2)});
}
.holo-foil {
  background: conic-gradient(from 120deg, #06b6d4, #8b5cf6, #ec4899, #f59e0b, #10b981, #06b6d4);
  mix-blend-mode: color-dodge;
  opacity: ${(holoGlow / 160).toFixed(2)};
}`;

  // =========================================================================
  // 5. AI Generative UI / MCP Tool-Call Card Prototyper
  // =========================================================================
  const [mcpServer, setMcpServer] = useState('kwsoft-fab-telemetry');
  const [mcpTool, setMcpTool] = useState('inspect_wafer_anomaly');
  const [mcpState, setMcpState] = useState<'streaming' | 'success' | 'approval'>('approval');
  const [mcpLatency, setMcpLatency] = useState(142);

  const mcpUiCode = `// 2026 MCP Generative UI Tool-Call Card (React 19 + Vercel AI SDK v4)
<McpToolInvocationCard
  server="${mcpServer}"
  tool="${mcpTool}"
  status="${mcpState}"
  latencyMs={${mcpLatency}}
  onApprove={() => executeMcpAction("${mcpTool}")}
/>`;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. LIQUID GLASS 2026 */}
      {activeTool === 'liquid-glass' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Droplets className="w-4 h-4 text-cyan-400" />
                Liquid Glass 2026 광학 굴절 설정
              </h3>
              <div className="flex items-center gap-1 bg-black/30 p-0.5 rounded-lg border border-white/10">
                <button
                  onClick={() => setLgBackdropMode('daylight')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black transition-all ${lgBackdropMode === 'daylight' ? 'bg-white text-slate-900 shadow' : 'text-slate-400'}`}
                >
                  ☀️ 화이트
                </button>
                <button
                  onClick={() => setLgBackdropMode('obsidian')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black transition-all ${lgBackdropMode === 'obsidian' ? 'bg-slate-900 text-white preserve-dark shadow' : 'text-slate-400'}`}
                >
                  🌙 다크
                </button>
              </div>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>프로스트 블러 (Blur)</span>
                  <span className="text-cyan-300 font-bold">{lgBlur}px</span>
                </div>
                <input type="range" min="2" max="40" value={lgBlur} onChange={(e) => setLgBlur(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>SVG 굴절 변위 (Refraction)</span>
                  <span className="text-fuchsia-300 font-bold">{lgDistort}</span>
                </div>
                <input type="range" min="0" max="60" value={lgDistort} onChange={(e) => setLgDistort(Number(e.target.value))} className="w-full accent-fuchsia-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>크로마 채도 부스트</span>
                  <span className="text-emerald-300 font-bold">{lgChroma}%</span>
                </div>
                <input type="range" min="100" max="260" value={lgChroma} onChange={(e) => setLgChroma(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>코너 라운드 (Radius)</span>
                  <span className="text-amber-300 font-bold">{lgRadius}px</span>
                </div>
                <input type="range" min="8" max="48" value={lgRadius} onChange={(e) => setLgRadius(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
            </div>

            <button
              onClick={() => copy(liquidGlassCode, 'lg')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 text-white text-xs font-black flex items-center justify-center gap-2 min-h-[44px]"
            >
              {copiedKey === 'lg' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'lg' ? 'Liquid Glass 코드 복사됨!' : 'CSS + SVG 굴절 필터 복사'}</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setLgLensPos({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                });
              }}
              className={`relative h-[380px] rounded-3xl overflow-hidden border border-white/10 flex items-center justify-center p-6 select-none transition-all duration-500 ${lgBackdropMode === 'obsidian' ? 'preserve-dark' : ''}`}
              style={{
                background:
                  lgBackdropMode === 'daylight'
                    ? 'radial-gradient(circle at 20% 20%, rgba(56,189,248,0.45) 0%, transparent 48%), radial-gradient(circle at 82% 28%, rgba(244,114,182,0.4) 0%, transparent 48%), radial-gradient(circle at 50% 88%, rgba(251,191,36,0.38) 0%, transparent 50%), #f8fafc'
                    : 'radial-gradient(circle at 20% 20%, #06b6d4 0%, transparent 45%), radial-gradient(circle at 80% 30%, #d946ef 0%, transparent 45%), radial-gradient(circle at 50% 85%, #f59e0b 0%, transparent 48%), #090b16',
              }}
            >
              <svg className="hidden" aria-hidden="true">
                <filter id="studio-liquid-refract">
                  <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale={lgDistort} xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </svg>

              {/* Background high-contrast typography to show refraction */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-85">
                <div className="text-6xl sm:text-7xl font-black tracking-tighter" style={{ color: lgBackdropMode === 'daylight' ? '#0f172a' : 'rgba(255,255,255,0.9)' }}>LIQUID</div>
                <div className="text-4xl sm:text-5xl font-black tracking-widest" style={{ color: lgBackdropMode === 'daylight' ? '#2563eb' : 'rgba(165,243,252,0.85)' }}>
                  {lgBackdropMode === 'daylight' ? 'PORCELAIN 2026' : 'REFRACTION 2026'}
                </div>
              </div>

              {/* Refractive Liquid Glass Lens Card */}
              <div
                style={{
                  backdropFilter: `blur(${lgBlur}px) saturate(${lgChroma}%)`,
                  WebkitBackdropFilter: `blur(${lgBlur}px) saturate(${lgChroma}%)`,
                  borderRadius: `${lgRadius}px`,
                  background:
                    lgBackdropMode === 'daylight'
                      ? `radial-gradient(circle at ${lgLensPos.x}% ${lgLensPos.y}%, rgba(255,255,255,0.82), rgba(255,255,255,0.42) 62%)`
                      : `radial-gradient(circle at ${lgLensPos.x}% ${lgLensPos.y}%, rgba(255,255,255,0.28), rgba(255,255,255,0.06) 60%)`,
                  boxShadow:
                    lgBackdropMode === 'daylight'
                      ? 'inset 0 1.5px 1px #ffffff, 0 24px 55px -12px rgba(15,23,42,0.16)'
                      : 'inset 0 1.5px 1px rgba(255,255,255,0.6), inset 0 -1px 2px rgba(6,182,212,0.35), 0 28px 65px rgba(0,0,0,0.55)',
                  borderColor: lgBackdropMode === 'daylight' ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.3)',
                  color: lgBackdropMode === 'daylight' ? '#0f172a' : '#ffffff',
                }}
                className="relative z-10 w-full max-w-md p-6 border transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: lgBackdropMode === 'daylight' ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.15)',
                      borderColor: lgBackdropMode === 'daylight' ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.25)',
                    }}
                  >
                    {lgBackdropMode === 'daylight' ? 'APPLE DAYLIGHT GLASS' : 'OBSIDIAN LIQUID OPTICS'}
                  </span>
                  <Sparkles className="w-4 h-4" style={{ color: lgBackdropMode === 'daylight' ? '#2563eb' : '#a5f3fc' }} />
                </div>
                <h4 className="text-xl font-black mb-1" style={{ color: lgBackdropMode === 'daylight' ? '#0f172a' : '#ffffff' }}>
                  {lgBackdropMode === 'daylight' ? '화이트 프로스트 리퀴드 글래스' : '실시간 리퀴드 글래스 표면'}
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: lgBackdropMode === 'daylight' ? '#334155' : 'rgba(255,255,255,0.85)' }}>
                  화이트/다크 배경을 즉시 전환하며 유리 표면의 스펙큘러 광원과 배경 채도 부스팅을 비교하세요.
                </p>
              </div>
            </div>

            <pre className="p-4 rounded-2xl bg-black/85 border border-white/10 text-[11px] font-mono text-cyan-200 overflow-x-auto leading-relaxed">
              <code>{liquidGlassCode}</code>
            </pre>
          </div>
        </div>
      )}

      {/* 2. SPRING PHYSICS & CSS LINEAR() EASING LAB */}
      {activeTool === 'spring-physics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Spring 물리 엔진 파라미터
              </h3>
              <span className="text-[10px] font-mono text-emerald-400">Motion v12</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Snappy', s: 420, d: 28, m: 1 },
                { label: 'Bouncy', s: 260, d: 12, m: 1 },
                { label: 'Heavy', s: 180, d: 22, m: 2.2 },
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => { setStiffness(p.s); setDamping(p.d); setMass(p.m); }}
                  className="py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-xs font-bold text-slate-200"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>탄성 강도 (Stiffness)</span>
                  <span className="text-emerald-300 font-bold">{stiffness}</span>
                </div>
                <input type="range" min="60" max="600" step="10" value={stiffness} onChange={(e) => setStiffness(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>감쇄 저항 (Damping)</span>
                  <span className="text-cyan-300 font-bold">{damping}</span>
                </div>
                <input type="range" min="4" max="50" value={damping} onChange={(e) => setDamping(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>물체 질량 (Mass)</span>
                  <span className="text-fuchsia-300 font-bold">{mass.toFixed(1)}kg</span>
                </div>
                <input type="range" min="0.4" max="3.0" step="0.1" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full accent-fuchsia-400" />
              </div>
            </div>

            <button
              onClick={() => copy(springExportCode, 'spring')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white text-xs font-black flex items-center justify-center gap-2 min-h-[44px]"
            >
              {copiedKey === 'spring' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'spring' ? 'Spring 코드 복사됨!' : 'Motion v12 + CSS linear() 복사'}</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 rounded-3xl bg-[#090c16] border border-white/10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-white">실시간 감쇄 조화 진동 곡선 & 라이브 테스트</h4>
                  <p className="text-xs text-slate-400">CSS 2026 네이티브 linear() 함수로 JS 없이 120FPS 스프링 물리 구현</p>
                </div>
                <button
                  onClick={() => setSpringTriggered((v) => !v)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black shadow-lg active:scale-95 min-h-[42px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>스프링 모션 발사 (Toggle)</span>
                </button>
              </div>

              {/* Interactive Spring Track */}
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 overflow-hidden">
                <div className="relative h-16 flex items-center">
                  <div
                    style={{
                      transform: springTriggered ? 'translateX(calc(100% + 160px)) scale(1.08)' : 'translateX(0px) scale(1)',
                      transition: `transform 950ms ${springCurve.linearCss}`,
                    }}
                    className="w-28 h-12 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-black text-xs flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.5)]"
                  >
                    SPRING UI
                  </div>
                </div>
              </div>

              {/* Physics Curve SVG */}
              <svg viewBox="0 0 360 170" className="w-full h-44 bg-black/40 rounded-2xl border border-white/5">
                <line x1="20" y1="50" x2="340" y2="50" stroke="rgba(16,185,129,0.35)" strokeDasharray="4 4" />
                <line x1="20" y1="145" x2="340" y2="145" stroke="rgba(255,255,255,0.12)" />
                <path d={springCurve.svgPath} fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
                <text x="26" y="42" fill="#6ee7b7" fontSize="10" fontFamily="monospace">Target = 1.0 (Overshoot Preview)</text>
              </svg>
            </div>

            <pre className="p-4 rounded-2xl bg-black/85 border border-white/10 text-[11px] font-mono text-emerald-200 overflow-x-auto leading-relaxed">
              <code>{springExportCode}</code>
            </pre>
          </div>
        </div>
      )}

      {/* 3. OKLCH WIDE-GAMUT P3 PALETTE GENERATOR */}
      {activeTool === 'oklch-palette' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-fuchsia-400" />
                OKLCH P3 지각 균일 팔레트
              </h3>
              <span className="text-[10px] font-mono text-fuchsia-400">Tailwind v4</span>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>기준 색상각 (Hue)</span>
                  <span className="text-fuchsia-300 font-bold">{okHue}°</span>
                </div>
                <input type="range" min="0" max="360" value={okHue} onChange={(e) => setOkHue(Number(e.target.value))} className="w-full accent-fuchsia-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>P3 초고채도 (Chroma)</span>
                  <span className="text-cyan-300 font-bold">{okChroma.toFixed(2)}</span>
                </div>
                <input type="range" min="0.04" max="0.32" step="0.01" value={okChroma} onChange={(e) => setOkChroma(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>명암 색상 시프트 (Hue Shift)</span>
                  <span className="text-amber-300 font-bold">{okShift}°</span>
                </div>
                <input type="range" min="-35" max="35" value={okShift} onChange={(e) => setOkShift(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
            </div>

            <button
              onClick={() => copy(oklchThemeCode, 'oklch')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white text-xs font-black flex items-center justify-center gap-2 min-h-[44px]"
            >
              {copiedKey === 'oklch' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'oklch' ? 'Tailwind v4 @theme 복사됨!' : 'Tailwind v4 @theme OKLCH 복사'}</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 rounded-3xl bg-[#090c16] border border-white/10 space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-white">50 ~ 950 Display-P3 스와치 (클릭하여 개별 OKLCH 복사)</h4>
                <span className="text-[11px] font-mono text-slate-400">CSS Color Level 4</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {oklchScale.map((sw) => (
                  <button
                    key={sw.step}
                    onClick={() => copy(sw.css, `sw-${sw.step}`)}
                    className="group rounded-2xl overflow-hidden border border-white/10 hover:scale-105 transition-transform text-left bg-black/50"
                  >
                    <div className="h-16 w-full" style={{ backgroundColor: sw.css }} />
                    <div className="p-2">
                      <div className="text-xs font-black text-white flex items-center justify-between">
                        <span>{sw.step}</span>
                        {copiedKey === `sw-${sw.step}` && <Check className="w-3 h-3 text-emerald-400" />}
                      </div>
                      <div className="text-[9px] font-mono text-slate-400 truncate">{sw.css}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <pre className="p-4 rounded-2xl bg-black/85 border border-white/10 text-[11px] font-mono text-fuchsia-200 overflow-x-auto leading-relaxed">
              <code>{oklchThemeCode}</code>
            </pre>
          </div>
        </div>
      )}

      {/* 4. 3D HOLOGRAPHIC PERSPECTIVE CARD BUILDER */}
      {activeTool === 'perspective-3d' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl text-xs font-mono">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <h3 className="text-sm font-black text-white font-sans flex items-center gap-2">
                <Box className="w-4 h-4 text-violet-400" />
                3D 홀로그래픽 카드 변환
              </h3>
              <span className="text-[10px] text-violet-400">3D CSS</span>
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-1"><span>Rotate X</span><span className="text-cyan-300">{rotX}°</span></div>
              <input type="range" min="-35" max="35" value={rotX} onChange={(e) => setRotX(Number(e.target.value))} className="w-full accent-cyan-400" />
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-1"><span>Rotate Y</span><span className="text-fuchsia-300">{rotY}°</span></div>
              <input type="range" min="-35" max="35" value={rotY} onChange={(e) => setRotY(Number(e.target.value))} className="w-full accent-fuchsia-400" />
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-1"><span>Rotate Z</span><span className="text-emerald-300">{rotZ}°</span></div>
              <input type="range" min="-20" max="20" value={rotZ} onChange={(e) => setRotZ(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-1"><span>홀로그램 포일 광택</span><span className="text-amber-300">{holoGlow}%</span></div>
              <input type="range" min="10" max="100" value={holoGlow} onChange={(e) => setHoloGlow(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-slate-400 mb-1"><span>Perspective 거리</span><span className="text-violet-300">{persp}px</span></div>
              <input type="range" min="400" max="1600" step="50" value={persp} onChange={(e) => setPersp(Number(e.target.value))} className="w-full accent-violet-400" />
            </div>
            <button
              onClick={() => copy(perspCode, 'persp')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs font-black font-sans flex items-center justify-center gap-2 min-h-[44px]"
            >
              {copiedKey === 'persp' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'persp' ? '3D 카드 CSS 복사됨!' : '3D 홀로그래픽 CSS 복사'}</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div style={{ perspective: `${persp}px` }} className="h-[360px] rounded-3xl bg-[#070912] border border-white/10 flex items-center justify-center p-6">
              <div
                style={{
                  transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
                  transformStyle: 'preserve-3d',
                  boxShadow: `0 30px 70px rgba(0,0,0,0.7), 0 0 40px rgba(139,92,246,${(holoGlow / 200).toFixed(2)})`,
                }}
                className="relative w-full max-w-sm h-56 rounded-3xl p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border border-white/25 overflow-hidden transition-transform duration-150"
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'conic-gradient(from 120deg, #06b6d4, #8b5cf6, #ec4899, #f59e0b, #10b981, #06b6d4)',
                    mixBlendMode: 'color-dodge',
                    opacity: holoGlow / 180,
                  }}
                />
                <div style={{ transform: 'translateZ(26px)' }} className="relative z-10 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-black/50 text-cyan-300 border border-cyan-400/40">
                      BLACK TITANIUM PASS
                    </span>
                    <Sparkles className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-xl font-black text-white tracking-tight">BLUEPRINT HUB 2026</div>
                    <div className="text-xs font-mono text-slate-300 mt-1">3D SPATIAL FOIL · GPU ACCEL</div>
                  </div>
                </div>
              </div>
            </div>
            <pre className="p-4 rounded-2xl bg-black/85 border border-white/10 text-[11px] font-mono text-violet-200 overflow-x-auto leading-relaxed">
              <code>{perspCode}</code>
            </pre>
          </div>
        </div>
      )}

      {/* 5. AI GENERATIVE UI / MCP TOOL-CALL CARD PROTOTYPER */}
      {activeTool === 'mcp-ui' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900/95 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl text-xs">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Bot className="w-4 h-4 text-amber-400" />
                MCP / Agentic UI 카드 설계
              </h3>
              <span className="text-[10px] font-mono text-amber-400">MCP 2026</span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1 font-mono">MCP Server ID</label>
                <input value={mcpServer} onChange={(e) => setMcpServer(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white font-mono" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-mono">Tool Name</label>
                <input value={mcpTool} onChange={(e) => setMcpTool(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-cyan-300 font-mono" />
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-mono">실행 상태 (State)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['streaming', 'approval', 'success'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setMcpState(st)}
                      className={`py-2 rounded-xl border font-bold capitalize ${
                        mcpState === st ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-white/[0.03] border-white/10 text-slate-400'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1 font-mono">
                  <span>응답 지연시간</span>
                  <span className="text-emerald-300">{mcpLatency} ms</span>
                </div>
                <input type="range" min="18" max="950" value={mcpLatency} onChange={(e) => setMcpLatency(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
            </div>
            <button
              onClick={() => copy(mcpUiCode, 'mcp')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black text-xs font-black flex items-center justify-center gap-2 min-h-[44px]"
            >
              {copiedKey === 'mcp' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'mcp' ? 'MCP UI 코드 복사됨!' : 'Agentic UI 스니펫 복사'}</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#070912] border border-white/10 flex items-center justify-center">
              <div className="w-full max-w-xl rounded-2xl bg-[#0d111e] border border-white/15 shadow-2xl overflow-hidden">
                <div className="px-4 py-3 bg-black/50 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-mono font-bold text-slate-300">{mcpServer}</span>
                    <span className="text-slate-600">/</span>
                    <span className="text-xs font-mono font-black text-cyan-300">{mcpTool}()</span>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                    mcpState === 'success'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : mcpState === 'streaming'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 animate-pulse'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>
                    {mcpState === 'success' ? `DONE · ${mcpLatency}ms` : mcpState === 'streaming' ? 'STREAMING...' : 'HUMAN APPROVAL'}
                  </span>
                </div>
                <div className="p-4 space-y-3">
                  <pre className="p-3 rounded-xl bg-black/70 border border-white/5 text-[11px] font-mono text-slate-300 overflow-x-auto">
{`{
  "protocol": "MCP/2026-06",
  "tool": "${mcpTool}",
  "args": { "lotId": "WAF-2026-88A", "confidenceThreshold": 0.96 },
  "telemetry": { "latencyMs": ${mcpLatency}, "webgpuAccel": true }
}`}
                  </pre>
                  {mcpState === 'approval' && (
                    <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                      <span className="text-xs text-amber-200 flex items-center gap-1.5 font-semibold">
                        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                        에이전트가 설비 파라미터 자동 보정을 요청했습니다.
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button onClick={() => setMcpState('success')} className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-black">승인</button>
                        <button onClick={() => setMcpState('streaming')} className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-300 text-xs font-bold">재실행</button>
                      </div>
                    </div>
                  )}
                  {mcpState === 'success' && (
                    <div className="flex items-center gap-2 text-xs text-emerald-300 font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>도구 실행 완료 · 결과가 에이전트 컨텍스트에 스트리밍 반영되었습니다.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <pre className="p-4 rounded-2xl bg-black/85 border border-white/10 text-[11px] font-mono text-amber-200 overflow-x-auto leading-relaxed">
              <code>{mcpUiCode}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
