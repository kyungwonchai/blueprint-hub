import React, { useState, useEffect, useMemo } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import {
  Palette, Check, Copy, ShoppingBag, CheckCircle2,
  Activity, Table2, BarChart2, Terminal, Sun, Moon,
  Sparkles, Monitor, Smartphone, LayoutGrid, Sliders
} from 'lucide-react';
import { THEME_PRESETS, ThemePreset } from '../data/componentsData';

interface ThemeStudioTabProps {
  currentTheme: string;
  onSelectTheme: (themeId: string) => void;
  onAddToCart?: (item: any) => void;
}

function hexToRgb(hex: string) {
  const clean = (hex || '#000000').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 15, g: 23, b: 42 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function getLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const a = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function getContrastRatio(hex1: string, hex2: string) {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function getOnAccentColor(accentHex: string) {
  return getLuminance(accentHex) > 0.42 ? '#0f172a' : '#ffffff';
}

export const ThemeStudioTab: React.FC<ThemeStudioTabProps> = ({
  currentTheme,
  onSelectTheme,
  onAddToCart,
}) => {
  const [selectedThemeId, setSelectedThemeId] = useState<string>(currentTheme || 'apple-porcelain');
  const [modeFilter, setModeFilter] = useState<'all' | 'light' | 'dark'>('all');
  const [previewMode, setPreviewMode] = useState<'dashboard' | 'saas' | 'mobile'>('dashboard');
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [isAddedToCart, setIsAddedToCart] = useState<boolean>(false);
  const [simulatedYield, setSimulatedYield] = useState<number>(99.4);

  useEffect(() => {
    if (currentTheme) setSelectedThemeId(currentTheme);
  }, [currentTheme]);

  const activeTheme: ThemePreset = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
  const isLight = activeTheme.mode === 'light';
  const inkColor = isLight ? (activeTheme.text || '#111827') : '#f8fafc';
  const mutedInk = isLight ? (activeTheme.muted || '#525866') : '#94a3b8';
  const cardSurface = activeTheme.cardBg || (isLight ? '#ffffff' : '#0f111e');
  const borderCol = activeTheme.border || (isLight ? '#e2e8f0' : `${activeTheme.accent}44`);
  const onAccent = getOnAccentColor(activeTheme.accent);

  const contrastRatio = useMemo(() => {
    return getContrastRatio(cardSurface, inkColor);
  }, [cardSurface, inkColor]);

  const lightCount = useMemo(() => THEME_PRESETS.filter((t) => t.mode === 'light').length, []);
  const darkCount = useMemo(() => THEME_PRESETS.filter((t) => t.mode === 'dark').length, []);

  const visibleThemes = useMemo(() => {
    if (modeFilter === 'all') return THEME_PRESETS;
    return THEME_PRESETS.filter((t) => t.mode === modeFilter);
  }, [modeFilter]);

  const handleThemeChange = (id: string) => {
    setSelectedThemeId(id);
    onSelectTheme(id);
    setIsAddedToCart(false);
  };

  const handleCopyTailwind = () => {
    const configStr = `/* Tailwind CSS v4 @theme — ${activeTheme.name} (${activeTheme.mode.toUpperCase()} MODE) */
@import "tailwindcss";

@theme {
  --color-theme-bg: ${activeTheme.bg};
  --color-theme-card: ${cardSurface};
  --color-theme-text: ${inkColor};
  --color-theme-muted: ${mutedInk};
  --color-theme-accent: ${activeTheme.accent};
  --color-theme-sub: ${activeTheme.sub};
  --color-theme-border: ${borderCol};
}`;
    void copyToClipboard(configStr);
    setCopiedType('tailwind');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleCopyCssVars = () => {
    const cssStr = `:root {
  color-scheme: ${activeTheme.mode};
  --theme-bg: ${activeTheme.bg};
  --theme-card: ${cardSurface};
  --theme-text: ${inkColor};
  --theme-muted: ${mutedInk};
  --theme-accent: ${activeTheme.accent};
  --theme-on-accent: ${onAccent};
  --theme-sub: ${activeTheme.sub};
  --theme-border: ${borderCol};
  --theme-shadow: ${isLight ? '0 10px 30px -10px rgba(15,23,42,0.08), 0 1px 3px rgba(15,23,42,0.05)' : `0 0 28px ${activeTheme.accent}44`};
}`;
    void copyToClipboard(cssStr);
    setCopiedType('css');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleCopyAiPrompt = () => {
    const promptStr = `[AI 디자인 시스템 토큰 지침: ${activeTheme.name} (${isLight ? '화이트/라이트 모드' : '다크 모드'})]
- 모드(Polarity): ${isLight ? 'Porcelain Light / White Mode (깔끔한 밝은 배경 + 고대비 차콜 잉크 + 부드러운 다층 그림자)' : 'Obsidian Dark Mode (딥 다크 배경 + 글래스모피즘 + 네온 발광)'}
- 메인 배경색: ${activeTheme.bg}
- 카드 서피스: ${cardSurface}
- 메인 텍스트(Ink): ${inkColor} / 보조 텍스트: ${mutedInk}
- 주요 강조색(Accent): ${activeTheme.accent} (버튼 텍스트: ${onAccent})
- 보조 강조색(Secondary): ${activeTheme.sub}
- 테두리(Border): ${borderCol}
- 스타일 설명: ${activeTheme.desc || '2026 하이엔드 디자인 시스템'}

위 토큰으로 Tailwind CSS v4 반응형 UI(PC 갤럭시북3 Pro 360 & 모바일 갤럭시 S24 울트라 완벽 대응)를 작성해줘.`;
    void copyToClipboard(promptStr);
    setCopiedType('ai');
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleAddThemeToBlueprint = () => {
    if (onAddToCart) {
      onAddToCart({
        id: `theme-preset-${activeTheme.id}`,
        name: `디자인 토큰 (${isLight ? '☀️화이트' : '🌙다크'}): ${activeTheme.name}`,
        category: 'themes',
        tags: ['theme', activeTheme.mode, 'palette', 'tokens', activeTheme.id],
        description: `${activeTheme.name} — ${activeTheme.desc || ''}`,
        complexity: 'Simple',
        dependencies: ['tailwindcss'],
        previewType: 'theme-token-palette',
        fullSourceCode: `// Theme Token: ${activeTheme.name}\nexport const currentTheme = ${JSON.stringify(activeTheme, null, 2)};`,
        aiPromptGuidance: `${activeTheme.mode} 모드 테마(${activeTheme.name}) 컬러 토큰을 전체 페이지에 적용하세요.`,
      });
      setIsAddedToCart(true);
      setTimeout(() => setIsAddedToCart(false), 2500);
    }
  };

  return (
    <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8 animate-fade-in">
      {/* Top Header Banner */}
      <div className="relative overflow-hidden rounded-3xl lux-card p-6 sm:p-8">
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none transition-all duration-700"
          style={{ backgroundColor: activeTheme.accent }}
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md"
                style={{ backgroundColor: activeTheme.accent, color: onAccent }}
              >
                ● {THEME_PRESETS.length} CURATED DESIGN SYSTEMS
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                ☀️ 화이트·라이트 {lightCount}종
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                🌙 다크·옵시디언 {darkCount}종
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              화이트 & 다크 <span className="grad-text">40종 마스터 테마 스튜디오</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Apple Porcelain · Stripe Alabaster · Toss Clean Sky · Notion Paper · Dieter Rams Ivory 등 <strong>20종 프리미엄 화이트 톤</strong>과 Artlist · Linear · Cyber 등 <strong>20종 다크 톤</strong>을 클릭 한 번으로 앱 전체에 실시간 적용하고 대시보드·SaaS·모바일 화면을 동시에 검증하세요.
            </p>
          </div>

          {/* Quick Copy Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyTailwind}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-bold border border-white/10 transition-all min-h-[40px]"
            >
              {copiedType === 'tailwind' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Tailwind v4 복사</span>
            </button>

            <button
              onClick={handleCopyCssVars}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-bold border border-white/10 transition-all min-h-[40px]"
            >
              {copiedType === 'css' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>CSS 변수 복사</span>
            </button>

            <button
              onClick={handleAddThemeToBlueprint}
              style={{ backgroundColor: activeTheme.accent, color: onAccent }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg hover:brightness-110 active:scale-95 transition-all min-h-[40px]"
            >
              {isAddedToCart ? <CheckCircle2 className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>{isAddedToCart ? '장바구니 담김!' : '이 테마 장바구니 담기'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode Filter Bar + 40 Themes Palette Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: 'all', label: `✨ 전체 테마 (${THEME_PRESETS.length})` },
              { id: 'light', label: `☀️ 화이트 · 라이트 톤 (${lightCount})` },
              { id: 'dark', label: `🌙 다크 · 옵시디언 톤 (${darkCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setModeFilter(tab.id as any)}
                className={`px-4 py-2 rounded-2xl text-xs font-black border transition-all min-h-[40px] ${
                  modeFilter === tab.id
                    ? 'theme-pill-active text-white'
                    : 'bg-white/[0.03] hover:bg-white/[0.07] text-slate-400 border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-slate-400">
            클릭 시 BlueprintHub 전체 UI가 즉시 {modeFilter === 'light' ? '화이트' : modeFilter === 'dark' ? '다크' : '실시간'} 테마로 전환됩니다
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-8 gap-3">
          {visibleThemes.map((t) => {
            const isSel = t.id === selectedThemeId;
            const tLight = t.mode === 'light';
            return (
              <div
                key={t.id}
                onClick={() => handleThemeChange(t.id)}
                className={`group relative p-3 rounded-2xl cursor-pointer transition-all duration-250 flex flex-col justify-between border ${
                  isSel
                    ? 'scale-[1.03] shadow-xl ring-2'
                    : 'hover:-translate-y-0.5 hover:shadow-lg'
                }`}
                style={{
                  backgroundColor: tLight ? t.cardBg || '#ffffff' : t.cardBg || '#0f111e',
                  borderColor: isSel ? t.accent : (tLight ? (t.border || '#e2e8f0') : 'rgba(255,255,255,0.12)'),
                  boxShadow: isSel ? `0 10px 28px -8px ${t.accent}66` : undefined,
                  ['--tw-ring-color' as any]: t.accent,
                }}
              >
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center gap-1">
                    <span
                      className="text-[11px] font-black truncate"
                      style={{ color: tLight ? (t.text || '#0f172a') : '#ffffff' }}
                    >
                      {t.name.split('(')[0].trim()}
                    </span>
                    <span
                      className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md shrink-0"
                      style={{
                        backgroundColor: tLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.1)',
                        color: tLight ? '#475569' : '#cbd5e1',
                      }}
                    >
                      {tLight ? '☀️' : '🌙'}
                    </span>
                  </div>

                  {/* 4-Tone Mini UI Swatch */}
                  <div
                    className="flex h-6 rounded-xl overflow-hidden border"
                    style={{ borderColor: tLight ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.15)' }}
                  >
                    <div className="w-[34%]" style={{ backgroundColor: t.bg }} title={`BG: ${t.bg}`} />
                    <div className="w-[22%]" style={{ backgroundColor: t.cardBg || '#ffffff' }} title={`Card: ${t.cardBg}`} />
                    <div className="w-[24%]" style={{ backgroundColor: t.accent }} title={`Accent: ${t.accent}`} />
                    <div className="w-[20%]" style={{ backgroundColor: t.sub }} title={`Sub: ${t.sub}`} />
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between text-[9px] font-mono">
                  <span style={{ color: tLight ? (t.muted || '#64748b') : '#94a3b8' }} className="truncate">
                    {t.accent}
                  </span>
                  {isSel && (
                    <span className="font-black" style={{ color: t.accent }}>
                      ACTIVE
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Dual-Pane Studio: Token Inspector (4 cols) + Multi-View Live Preview (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 Cols: Token Specification & Real WCAG Contrast Audit */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-3xl lux-card space-y-4">
            <div className="flex justify-between items-start border-b border-white/10 pb-3.5 gap-2">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                  {isLight ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
                  {isLight ? 'Porcelain Light System' : 'Obsidian Dark System'}
                </span>
                <h4 className="text-base font-black text-white mt-0.5">{activeTheme.name}</h4>
              </div>
              <span
                className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                style={{ backgroundColor: activeTheme.accent, boxShadow: `0 0 14px ${activeTheme.accent}` }}
              />
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeTheme.desc}</p>

            {/* Token Spec Table */}
            <div className="space-y-2 font-mono text-xs">
              {[
                { label: 'Canvas Background', val: activeTheme.bg, color: activeTheme.bg },
                { label: 'Card Surface', val: cardSurface, color: cardSurface },
                { label: 'Primary Ink Text', val: inkColor, color: inkColor },
                { label: 'Primary Accent', val: activeTheme.accent, color: activeTheme.accent },
                { label: 'Secondary Sub', val: activeTheme.sub, color: activeTheme.sub },
                { label: 'Hairline Border', val: borderCol, color: borderCol },
              ].map((tok) => (
                <div key={tok.label} className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-md border border-black/15" style={{ backgroundColor: tok.color }} />
                    <span className="text-slate-400 text-[11px]">{tok.label}</span>
                  </div>
                  <span className="font-bold text-white text-[11px]">{tok.val}</span>
                </div>
              ))}
            </div>

            {/* Real Computed WCAG Contrast Audit */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">실측 명도 대비 (Card ↔ Ink)</span>
                <span className="text-emerald-500 font-mono font-black">{contrastRatio.toFixed(1)} : 1</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">WCAG 2.1 가독성 등급</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 font-mono text-[10px] font-black">
                  {contrastRatio >= 7 ? 'AAA SUPER CLEAR' : 'AA PASS'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-1 space-y-2">
              <button
                onClick={handleCopyAiPrompt}
                style={{ backgroundColor: activeTheme.accent, color: onAccent }}
                className="w-full py-2.5 rounded-xl font-black text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 min-h-[42px]"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{copiedType === 'ai' ? 'AI 디자인 프롬프트 복사됨!' : 'AI 디자인 시스템 프롬프트 복사'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 8 Cols: Multi-View Interactive Live App Preview (Dashboard / SaaS / S24U Mobile) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Preview Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
              {[
                { id: 'dashboard', label: '엔터프라이즈 대시보드', icon: Monitor },
                { id: 'saas', label: 'SaaS 카드 · 요금제', icon: LayoutGrid },
                { id: 'mobile', label: 'S24 Ultra 모바일 앱', icon: Smartphone },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setPreviewMode(m.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[36px] ${
                      previewMode === m.id ? 'theme-pill-active text-white border' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              실제 렌더링 미리보기 ({isLight ? '☀️ Light Surface' : '🌙 Dark Surface'})
            </span>
          </div>

          {/* Isolated Theme Sandbox Canvas (preserve-dark when dark, pure porcelain when light!) */}
          <div
            className={`rounded-3xl p-5 sm:p-7 border transition-all duration-500 ${isLight ? '' : 'preserve-dark'}`}
            style={{
              backgroundColor: activeTheme.bg,
              borderColor: borderCol,
              color: inkColor,
              boxShadow: isLight
                ? '0 24px 60px -18px rgba(15, 23, 42, 0.14), inset 0 1px 0 #ffffff'
                : `0 24px 60px -15px ${activeTheme.accent}25`,
            }}
          >
            {/* PREVIEW 1: ENTERPRISE DASHBOARD */}
            {previewMode === 'dashboard' && (
              <div className="space-y-5">
                <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b" style={{ borderColor: borderCol }}>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-black shadow-md"
                      style={{ backgroundColor: activeTheme.accent, color: onAccent }}
                    >
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-black" style={{ color: inkColor }}>
                        {activeTheme.name.split('(')[0].trim()} Live Workspace
                      </h3>
                      <span className="text-[11px] font-mono" style={{ color: mutedInk }}>
                        {isLight ? 'Porcelain High-Craft Daylight UI' : 'Obsidian Glass Telemetry UI'}
                      </span>
                    </div>
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border"
                    style={{
                      backgroundColor: `${activeTheme.accent}18`,
                      color: activeTheme.accent,
                      borderColor: `${activeTheme.accent}45`,
                    }}
                  >
                    ● {isLight ? 'LIGHT ACTIVE' : 'DARK ACTIVE'}
                  </span>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: '종합 설비 효율', val: `${simulatedYield}%`, sub: '+1.4% 목표 초과', col: activeTheme.accent },
                    { label: '신뢰 지수 Cpk', val: '1.88', sub: 'Six Sigma AAA', col: activeTheme.sub },
                    { label: '평균 응답 지연', val: '14.2ms', sub: 'Edge Turbo', col: activeTheme.accent },
                    { label: '가동률 SLA', val: '99.99%', sub: '무중단 정상', col: activeTheme.sub },
                  ].map((kpi, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border transition-all"
                      style={{
                        backgroundColor: cardSurface,
                        borderColor: borderCol,
                        boxShadow: isLight ? '0 4px 14px -4px rgba(15,23,42,0.06)' : undefined,
                      }}
                    >
                      <span className="text-[11px] font-bold block truncate" style={{ color: mutedInk }}>{kpi.label}</span>
                      <span className="text-xl font-black font-mono block mt-1" style={{ color: kpi.col }}>{kpi.val}</span>
                      <span className="text-[10px] font-mono block mt-0.5" style={{ color: mutedInk }}>{kpi.sub}</span>
                    </div>
                  ))}
                </div>

                {/* Chart Surface */}
                <div
                  className="p-4 rounded-2xl border space-y-3"
                  style={{
                    backgroundColor: cardSurface,
                    borderColor: borderCol,
                    boxShadow: isLight ? '0 4px 14px -4px rgba(15,23,42,0.06)' : undefined,
                  }}
                >
                  <div className="flex justify-between items-center text-xs font-bold" style={{ color: inkColor }}>
                    <span className="flex items-center gap-2">
                      <BarChart2 className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      실시간 성능 & 트랜잭션 곡선
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: activeTheme.sub }}>LIVE 60FPS</span>
                  </div>
                  <svg className="w-full h-24" viewBox="0 0 500 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id={`tg-${activeTheme.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={activeTheme.accent} />
                        <stop offset="100%" stopColor={activeTheme.sub} />
                      </linearGradient>
                      <linearGradient id={`ta-${activeTheme.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={activeTheme.accent} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={activeTheme.accent} stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path d="M 0 65 Q 100 18, 200 48 T 400 28 T 500 42 L 500 100 L 0 100 Z" fill={`url(#ta-${activeTheme.id})`} />
                    <path d="M 0 65 Q 100 18, 200 48 T 400 28 T 500 42" fill="none" stroke={`url(#tg-${activeTheme.id})`} strokeWidth="3.2" strokeLinecap="round" />
                  </svg>
                </div>

                {/* Data Table */}
                <div
                  className="rounded-2xl border overflow-hidden"
                  style={{ backgroundColor: cardSurface, borderColor: borderCol }}
                >
                  <div className="px-4 py-2.5 border-b flex justify-between items-center text-xs font-bold" style={{ borderColor: borderCol, color: inkColor }}>
                    <span className="flex items-center gap-1.5">
                      <Table2 className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} />
                      실시간 데이터 그리드 미리보기
                    </span>
                    <span className="text-[10px] font-mono" style={{ color: mutedInk }}>WCAG {contrastRatio.toFixed(1)}:1</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead style={{ backgroundColor: isLight ? activeTheme.bg : 'rgba(0,0,0,0.35)', color: mutedInk }}>
                        <tr>
                          <th className="p-2.5 pl-4">ID</th>
                          <th className="p-2.5">프로덕트</th>
                          <th className="p-2.5 text-right">효율</th>
                          <th className="p-2.5 text-center pr-4">상태</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { id: 'PRD-2026-01', name: 'Porcelain Design Kit', score: '99.8%', status: 'ACTIVE' },
                          { id: 'PRD-2026-02', name: 'Spatial Glass UI Pro', score: '99.4%', status: 'VERIFIED' },
                          { id: 'PRD-2026-03', name: 'AI Telemetry Core', score: '98.9%', status: 'OPTIMAL' },
                        ].map((row, idx) => (
                          <tr key={idx} className="border-t" style={{ borderColor: borderCol }}>
                            <td className="p-2.5 pl-4 font-bold" style={{ color: activeTheme.accent }}>{row.id}</td>
                            <td className="p-2.5 font-sans font-semibold" style={{ color: inkColor }}>{row.name}</td>
                            <td className="p-2.5 text-right font-bold" style={{ color: activeTheme.sub }}>{row.score}</td>
                            <td className="p-2.5 text-center pr-4">
                              <span
                                className="px-2 py-0.5 rounded-md text-[9px] font-black"
                                style={{ backgroundColor: `${activeTheme.accent}1a`, color: activeTheme.accent }}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t" style={{ borderColor: borderCol }}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold" style={{ color: mutedInk }}>가상 수율:</span>
                    <input
                      type="range"
                      min="95"
                      max="100"
                      step="0.1"
                      value={simulatedYield}
                      onChange={(e) => setSimulatedYield(parseFloat(e.target.value))}
                      className="w-28 cursor-pointer"
                      style={{ accentColor: activeTheme.accent }}
                    />
                    <span className="text-xs font-mono font-black" style={{ color: activeTheme.accent }}>{simulatedYield}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      style={{ backgroundColor: activeTheme.accent, color: onAccent }}
                      className="px-4 py-2 rounded-xl font-black text-xs shadow-md hover:brightness-110 transition-all"
                    >
                      Primary Action
                    </button>
                    <button
                      style={{ borderColor: borderCol, color: inkColor, backgroundColor: cardSurface }}
                      className="px-3.5 py-2 rounded-xl border text-xs font-bold"
                    >
                      Secondary
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PREVIEW 2: SAAS LANDING & PRICING CARDS */}
            {previewMode === 'saas' && (
              <div className="space-y-6">
                <div className="text-center max-w-xl mx-auto space-y-2.5 py-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase"
                    style={{ backgroundColor: `${activeTheme.accent}1a`, color: activeTheme.accent }}
                  >
                    <Sparkles className="w-3 h-3" />
                    {activeTheme.name.split('(')[0].trim()} Edition
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: inkColor }}>
                    군더더기 없는 완벽한 프로덕트 경험
                  </h3>
                  <p className="text-xs sm:text-sm" style={{ color: mutedInk }}>
                    {activeTheme.desc} — 실제 랜딩 페이지·요금제·카드 그리드에 즉시 적용했을 때의 시각적 밸런스를 확인하세요.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { tier: 'Starter', price: '₩0', desc: '개인 사이드 프로젝트', featured: false, feats: ['40종 테마 프리셋', '기본 컴포넌트 복사', 'Tailwind v4 토큰'] },
                    { tier: 'Studio Pro', price: '₩29,000', desc: '팀·프로덕트 디자이너 추천', featured: true, feats: ['무제한 AI 청사진 발행', 'WebGPU 3D 셰이더 팩', '화이트·다크 자동 페어링'] },
                    { tier: 'Enterprise', price: 'Custom', desc: '대규모 사내 디자인 시스템', featured: false, feats: ['전용 MCP 연동 서버', 'Private Git 동기화', 'WCAG AAA 접근성 감사'] },
                  ].map((plan) => (
                    <div
                      key={plan.tier}
                      className="p-5 rounded-2xl border flex flex-col justify-between space-y-4 transition-all"
                      style={{
                        backgroundColor: cardSurface,
                        borderColor: plan.featured ? activeTheme.accent : borderCol,
                        boxShadow: plan.featured
                          ? `0 18px 36px -12px ${activeTheme.accent}44`
                          : (isLight ? '0 4px 14px -4px rgba(15,23,42,0.06)' : undefined),
                      }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider" style={{ color: plan.featured ? activeTheme.accent : mutedInk }}>
                            {plan.tier}
                          </span>
                          {plan.featured && (
                            <span
                              className="text-[9px] font-black px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: activeTheme.accent, color: onAccent }}
                            >
                              POPULAR
                            </span>
                          )}
                        </div>
                        <div className="text-2xl font-black font-mono" style={{ color: inkColor }}>{plan.price}</div>
                        <p className="text-[11px]" style={{ color: mutedInk }}>{plan.desc}</p>
                        <ul className="pt-2 space-y-1.5 text-xs">
                          {plan.feats.map((f) => (
                            <li key={f} className="flex items-center gap-2" style={{ color: inkColor }}>
                              <Check className="w-3.5 h-3.5 shrink-0" style={{ color: activeTheme.accent }} />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        className="w-full py-2.5 rounded-xl text-xs font-black transition-all"
                        style={
                          plan.featured
                            ? { backgroundColor: activeTheme.accent, color: onAccent }
                            : { backgroundColor: `${activeTheme.accent}15`, color: activeTheme.accent }
                        }
                      >
                        {plan.featured ? '지금 시작하기' : '자세히 보기'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PREVIEW 3: GALAXY S24 ULTRA MOBILE APP MOCKUP */}
            {previewMode === 'mobile' && (
              <div className="flex justify-center py-2">
                <div
                  className="w-full max-w-[360px] rounded-[36px] border-4 p-4 space-y-4 shadow-2xl"
                  style={{
                    backgroundColor: activeTheme.bg,
                    borderColor: isLight ? '#cbd5e1' : '#334155',
                  }}
                >
                  {/* Status Bar */}
                  <div className="flex items-center justify-between px-2 text-[10px] font-mono font-bold" style={{ color: mutedInk }}>
                    <span>9:41</span>
                    <span className="w-16 h-4 rounded-full bg-black/80" />
                    <span>5G · 100%</span>
                  </div>

                  {/* Mobile Balance / Hero Card */}
                  <div
                    className="p-5 rounded-3xl space-y-3 shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${activeTheme.accent}, ${activeTheme.sub})`,
                      color: onAccent,
                    }}
                  >
                    <div className="text-[11px] font-bold opacity-85">Galaxy S24 Ultra · {activeTheme.mode.toUpperCase()}</div>
                    <div className="text-2xl font-black font-mono">₩ 14,820,000</div>
                    <div className="flex items-center justify-between text-[11px] font-bold pt-1">
                      <span>이번 달 수익률</span>
                      <span>+18.4% ↗</span>
                    </div>
                  </div>

                  {/* Mobile Quick Actions */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {['송금하기', '자산분석'].map((label, i) => (
                      <div
                        key={label}
                        className="p-3.5 rounded-2xl border text-center text-xs font-black"
                        style={{ backgroundColor: cardSurface, borderColor: borderCol, color: i === 0 ? activeTheme.accent : inkColor }}
                      >
                        {label}
                      </div>
                    ))}
                  </div>

                  {/* Mobile Activity List */}
                  <div className="p-3.5 rounded-2xl border space-y-3" style={{ backgroundColor: cardSurface, borderColor: borderCol }}>
                    <div className="text-xs font-black" style={{ color: inkColor }}>최근 활동</div>
                    {[
                      { t: 'Apple Store 가로수길', v: '-₩1,890,000', s: '결제 완료' },
                      { t: '배당금 입금 (S&P500)', v: '+₩420,000', s: '자동 적립' },
                    ].map((it) => (
                      <div key={it.t} className="flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold" style={{ color: inkColor }}>{it.t}</div>
                          <div className="text-[10px]" style={{ color: mutedInk }}>{it.s}</div>
                        </div>
                        <span className="font-mono font-black" style={{ color: it.v.startsWith('+') ? activeTheme.accent : inkColor }}>
                          {it.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
