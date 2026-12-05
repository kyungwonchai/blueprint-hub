import React, { useState, useMemo } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import { 
  Zap, Code, Layers, Sparkles, Copy, CheckCircle2,
  Shield, Search, Compass, Rocket, Cpu
} from 'lucide-react';
import { TECH_STACKS_DATA } from '../data/techStackData';
import { TechStackItem } from '../types';

const STACK_RECIPES = [
  {
    id: 'ai-saas',
    title: '🤖 AI SaaS & 에이전트 코파일럿',
    badge: '2026 #1 Trend',
    combo: ['React 19', 'Tailwind v4', 'Bun + Hono RPC', 'MCP + AI SDK v4', 'Qdrant Hybrid RAG'],
    summary: 'Tool Calling·Generative UI 스트리밍과 100% End-to-End 타입 안전성을 동시에 잡는 2026 에이전트 정석 조합',
    prompt: `"2026 AI-Native 스택으로 풀스택 앱을 설계해줘: 프론트엔드는 React 19 + TypeScript + Tailwind CSS v4(OKLCH), 백엔드는 Bun + Hono RPC + Zod, AI 레이어는 MCP(Model Context Protocol) + Vercel AI SDK v4 스트리밍 Generative UI, 검색은 Qdrant Hybrid RAG로 구성해줘."`
  },
  {
    id: '3d-web',
    title: '🧊 3D 웹 쇼룸 & 디지털 트윈',
    badge: 'WebGPU + 3DGS',
    combo: ['React 19', 'R3F v9 + Drei', 'WebGPU + TSL', '3D Gaussian Splatting', 'Motion v12'],
    summary: '실사 3D 공간 스캔(.spz)과 물리 기반 광학 셰이더, 120FPS 공간 인터랙션을 결합한 하이엔드 3D 웹 스택',
    prompt: `"React 19와 @react-three/fiber v9, @react-three/drei, Three.js WebGPU TSL, 그리고 Spark.js 3D Gaussian Splatting을 결합한 인터랙티브 3D 디지털 트윈 웹앱을 만들어줘. 모바일(S24 Ultra)과 와이드 PC(Galaxy Book3 Pro 360)에서 60FPS로 동작하게 최적화해줘."`
  },
  {
    id: 'smart-mes',
    title: '🏭 스마트 팩토리 MES & 텔레메트리',
    badge: 'Zero-Lag Local',
    combo: ['React 19', 'Tauri 2.0 Rust', 'DuckDB-Wasm', 'ElectricSQL Local-First', 'FastAPI'],
    summary: '수백만 행 센서 로그를 브라우저 DuckDB-Wasm으로 0ms 분석하고 오프라인 현장에서도 끊김 없는 초경량 네이티브 하이브리드',
    prompt: `"Tauri 2.0(Rust) + React 19 + DuckDB-Wasm(Apache Arrow) + FastAPI 백엔드로 실시간 공정 수율/센서 텔레메트리를 브라우저 인메모리 SQL로 즉각 필터링하는 다크 글래스모피즘 MES 관제 앱을 작성해줘."`
  },
  {
    id: 'private-ai',
    title: '🔒 API 비용 0원 · 폐쇄망 로컬 AI 앱',
    badge: 'Zero-Server AI',
    combo: ['React 19', 'WebLLM WebGPU', 'Transformers.js v3', 'OPFS Storage', 'Biome + Playwright'],
    summary: '외부 서버 전송 0바이트 — 사용자 노트북/스마트폰 GPU에서 직접 LLM과 음성·비전 모델을 구동하는 절대 보안 아키텍처',
    prompt: `"@mlc-ai/web-llm과 WebGPU, 그리고 브라우저 OPFS 스토리지 캐싱을 활용하여 서버와 API 키 없이 오프라인에서도 완벽하게 동작하는 100% 프라이빗 로컬 AI 워크스페이스를 React 19 + Tailwind v4로 구현해줘."`
  }
];

export const TechStackTab: React.FC = () => {
  const [selectedStack, setSelectedStack] = useState<TechStackItem>(TECH_STACKS_DATA[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeRecipeId, setActiveRecipeId] = useState<string>(STACK_RECIPES[0].id);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(TECH_STACKS_DATA.map((s) => s.category)));
    return ['ALL', ...cats];
  }, []);

  const filteredStacks = useMemo(() => {
    return TECH_STACKS_DATA.filter((s) => {
      if (selectedCategory !== 'ALL' && s.category !== selectedCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.badge.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const activeRecipe = STACK_RECIPES.find((r) => r.id === activeRecipeId) || STACK_RECIPES[0];

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-violet-950/40 via-indigo-950/30 to-fuchsia-950/30 border border-violet-500/20 shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase">
              2026 AI-Native & 3D Web Tech Stack Lab
            </span>
            <span className="text-xs text-slate-400">총 {TECH_STACKS_DATA.length}종 핵심 최신 기술스택 완벽 분석</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            어떤 기술스택으로 AI에게 만들어달라고 할까?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
            React 19·R3F v9·WebGPU·3D Gaussian Splatting·MCP Agentic UI·WebLLM·Bun/Hono·Tailwind v4 OKLCH·Biome까지 — 2026 실무 트렌드별 성능, 번들 크기, AI 구현 정확도와 원클릭 주문 프롬프트를 비교하세요.
          </p>
        </div>
      </div>

      {/* 2026 Quick Stack Architecture Recommender */}
      <div className="rounded-3xl bg-[#0a0d17] border border-cyan-500/25 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm sm:text-base font-black text-white">🎯 2026 프로젝트 목적별 원클릭 풀스택 조합 추천</h3>
          </div>
          <span className="text-[11px] font-mono text-cyan-300">Instant Architecture Blueprint</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {STACK_RECIPES.map((r) => {
            const active = r.id === activeRecipeId;
            return (
              <button
                key={r.id}
                onClick={() => setActiveRecipeId(r.id)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  active
                    ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.22)]'
                    : 'bg-white/[0.025] hover:bg-white/[0.05] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-black text-white">{r.title}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0">
                    {r.badge}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {r.combo.map((c) => (
                    <span key={c} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/50 text-slate-300 border border-white/10">
                      {c}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-black/50 border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-bold text-cyan-300">{activeRecipe.summary}</div>
            <div className="text-[11px] font-mono text-slate-400 line-clamp-2">{activeRecipe.prompt}</div>
          </div>
          <button
            onClick={() => handleCopy(activeRecipe.prompt, `recipe-${activeRecipe.id}`)}
            className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 hover:brightness-110 text-white text-xs font-black shadow-lg min-h-[42px]"
          >
            {copiedKey === `recipe-${activeRecipe.id}` ? <CheckCircle2 className="w-4 h-4 text-emerald-200" /> : <Sparkles className="w-4 h-4" />}
            <span>{copiedKey === `recipe-${activeRecipe.id}` ? '조합 프롬프트 복사됨!' : '이 풀스택 조합 AI 주문 복사'}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[38px] ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {cat === 'ALL' ? `전체 (${TECH_STACKS_DATA.length})` : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="WebGPU, MCP, Bun, 3DGS 검색..."
            className="w-full pl-8 pr-3 py-2 bg-black/50 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      {/* Tech Stack Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredStacks.map((stack) => {
          const isSelected = selectedStack.id === stack.id;
          return (
            <div
              key={stack.id}
              onClick={() => setSelectedStack(stack)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? 'bg-violet-950/40 border-violet-500 shadow-[0_0_24px_rgba(139,92,246,0.3)] ring-2 ring-violet-500/30'
                  : 'bg-white/[0.025] hover:bg-white/[0.05] border-white/10 hover:border-violet-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3 gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/[0.06] text-slate-300 border border-white/10">
                    {stack.category}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold truncate">
                    {stack.badge}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-white group-hover:text-violet-300 transition-colors mb-1">
                  {stack.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {stack.tagline}
                </p>
              </div>

              <div className="pt-4 border-t border-white/5 mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">성능 {stack.performanceScore}</span>
                  <span className="font-bold text-violet-400">AI 적합도 {stack.aiEaseScore}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden flex gap-0.5">
                  <div className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 rounded-full" style={{ width: `${stack.performanceScore}%` }} />
                </div>
                <div className="text-[10px] font-mono text-slate-500 truncate">{stack.bundleSize}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Stack Deep Dive Detail Panel */}
      <div className="rounded-3xl bg-[#0a0c14] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between pb-6 border-b border-white/10 gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h3 className="text-xl font-black text-white">{selectedStack.name}</h3>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {selectedStack.yearTrend}
              </span>
            </div>
            <p className="text-xs text-slate-400">{selectedStack.tagline}</p>
          </div>

          <button
            onClick={() => handleCopy(selectedStack.aiDirectiveTemplate, 'stack-directive')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 text-white text-xs font-bold shadow-lg active:scale-95 transition-all min-h-[44px]"
          >
            {copiedKey === 'stack-directive' ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            <span>{copiedKey === 'stack-directive' ? 'AI 프롬프트 복사됨!' : '이 기술스택으로 AI 주문 프롬프트 복사'}</span>
          </button>
        </div>

        {/* Visual Score Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-bold">런타임/렌더링 성능</span>
              <span className="font-mono font-black text-cyan-300">{selectedStack.performanceScore} / 100</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400" style={{ width: `${selectedStack.performanceScore}%` }} />
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-bold">AI 코드 생성 무오차 적합도</span>
              <span className="font-mono font-black text-violet-300">{selectedStack.aiEaseScore} / 100</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-400" style={{ width: `${selectedStack.aiEaseScore}%` }} />
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col justify-center">
            <span className="text-[11px] text-slate-400 font-bold">번들 크기 / 런타임 Footprint</span>
            <span className="text-sm font-mono font-black text-amber-300 mt-0.5">{selectedStack.bundleSize}</span>
          </div>
        </div>

        {/* Pros & Cons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-emerald-950/10 border border-emerald-500/20 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Zap className="w-4 h-4" /> 강력한 장점 (Pros)
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {selectedStack.pros.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✔</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-rose-950/10 border border-rose-500/20 space-y-2">
            <h4 className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> 고려할 한계점 (Cons)
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {selectedStack.cons.map((c, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">✖</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* When to use */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-300">
          <strong className="text-violet-300 font-bold block mb-1">💡 언제 이 기술스택을 선택해야 할까?</strong>
          <p className="leading-relaxed">{selectedStack.whenToUse}</p>
        </div>

        {/* Live Code Preview */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
              <Code className="w-4 h-4 text-cyan-400" /> 실제 동작 기준 소스코드 예시
            </span>
            <button
              onClick={() => handleCopy(selectedStack.sampleCode, 'stack-code')}
              className="text-[11px] font-bold text-cyan-300 hover:text-white flex items-center gap-1"
            >
              {copiedKey === 'stack-code' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'stack-code' ? '복사됨!' : '코드 복사'}</span>
            </button>
          </div>
          <pre className="p-5 rounded-2xl bg-black/90 border border-white/10 text-xs text-slate-200 font-mono overflow-x-auto leading-relaxed max-h-[350px]">
            <code>{selectedStack.sampleCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
