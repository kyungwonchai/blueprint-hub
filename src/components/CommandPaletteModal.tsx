import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, X, ArrowRight, Sparkles, Box, Layers, Palette,
  Compass, Zap, Database, Sliders, Cpu, Factory, Download,
  Folder, ShoppingBag, CornerDownLeft
} from 'lucide-react';
import { MainTabMode } from './Header';
import { COMPONENTS_DATA, THEME_PRESETS } from '../data/componentsData';
import { ComponentItem } from '../types';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: MainTabMode) => void;
  onSelectTheme: (themeId: string) => void;
  onOpenComponent: (item: ComponentItem) => void;
  onOpenPromptStudio: () => void;
  onOpenTokenBuilder: () => void;
  onOpenCart: () => void;
  onOpenBoardManager: () => void;
}

interface CommandAction {
  id: string;
  group: '워크스페이스' | '빠른 도구' | '라이브 테마 전환' | '컴포넌트 시연';
  title: string;
  subtitle: string;
  badge?: string;
  swatch?: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onSelectTheme,
  onOpenComponent,
  onOpenPromptStudio,
  onOpenTokenBuilder,
  onOpenCart,
  onOpenBoardManager,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const actions = useMemo<CommandAction[]>(() => {
    const navItems: CommandAction[] = [
      { id: 'tab-master', group: '워크스페이스', title: '실전 MES 관제 매트릭스', subtitle: '4K AR 비전 · D3 과학 분석 · 디지털 트윈 워룸', badge: 'MES', icon: <Factory className="w-4 h-4 text-emerald-400" />, run: () => onSelectTab('master') },
      { id: 'tab-studio', group: '워크스페이스', title: '디자인 스튜디오 PRO (16종 툴)', subtitle: 'Liquid Glass · Spring 물리 · OKLCH · 3D 카드 · MCP UI', badge: '16 TOOLS', icon: <Sliders className="w-4 h-4 text-cyan-400" />, run: () => onSelectTab('studio') },
      { id: 'tab-3d-lab', group: '워크스페이스', title: '3D 웹 · WebGL2 셰이더 랩', subtitle: '블랙홀 렌징 · SDF 리퀴드 메탈볼 · 3DGS 모핑 · 디지털 트윈', badge: 'WebGPU', icon: <Box className="w-4 h-4 text-violet-400" />, run: () => onSelectTab('3d-lab') },
      { id: 'tab-catalog', group: '워크스페이스', title: '글로벌 마스터 카탈로그', subtitle: `${COMPONENTS_DATA.length}종 상용급 UI 컴포넌트 실시간 프리뷰`, badge: 'CATALOG', icon: <Layers className="w-4 h-4 text-indigo-400" />, run: () => onSelectTab('catalog') },
      { id: 'tab-themes', group: '워크스페이스', title: '테마 스튜디오 & 토큰 매트릭스', subtitle: '실시간 글로벌 테마 전환 및 Tailwind v4 토큰 추출', badge: 'THEME', icon: <Palette className="w-4 h-4 text-pink-400" />, run: () => onSelectTab('themes') },
      { id: 'tab-canvas', group: '워크스페이스', title: '포스트잇 칠판 캔버스', subtitle: '컴포넌트 자유 배치 후 AI 청사진 스냅샷 발행', badge: 'CANVAS', icon: <Sparkles className="w-4 h-4 text-fuchsia-400" />, run: () => onSelectTab('canvas') },
      { id: 'tab-expo', group: '워크스페이스', title: '최신 웹기술 전시장 (20종 라이브)', subtitle: '유체·3DGS·WebGPU Boids·WebLLM 실시간 인터랙티브 부스', badge: 'EXPO', icon: <Compass className="w-4 h-4 text-rose-400" />, run: () => onSelectTab('expo') },
      { id: 'tab-techstack', group: '워크스페이스', title: '2026 AI·3D 기술스택 랩', subtitle: '19종 최신 스택 비교 + 목적별 풀스택 원클릭 조합 추천', badge: 'STACK', icon: <Zap className="w-4 h-4 text-amber-400" />, run: () => onSelectTab('techstack') },
      { id: 'tab-storage', group: '워크스페이스', title: 'DB · 스토리지 아키텍처 가이드', subtitle: 'OPFS · Local-First · Turso Edge · Qdrant Hybrid Vector', badge: 'DB', icon: <Database className="w-4 h-4 text-sky-400" />, run: () => onSelectTab('storage') },
      { id: 'tab-fab', group: '워크스페이스', title: '팹 텔레메트리 스튜디오', subtitle: '클린룸 공정 텔레메트리 실시간 계측기', badge: 'FAB', icon: <Cpu className="w-4 h-4 text-teal-400" />, run: () => onSelectTab('fab') },
      { id: 'tab-source', group: '워크스페이스', title: '전체 소스코드 탐색기 & ZIP 다운로드', subtitle: 'BlueprintHub 원본 코드 열람 및 즉시 다운로드', badge: 'SOURCE', icon: <Download className="w-4 h-4 text-emerald-400" />, run: () => onSelectTab('source') },
    ];

    const quickTools: CommandAction[] = [
      { id: 'act-prompt', group: '빠른 도구', title: 'AI 블루프린트 프롬프트 스튜디오 열기', subtitle: 'AGY / Claude 4.5 / Gemini 3 / GPT-5 코드 번들 생성', icon: <Sparkles className="w-4 h-4 text-fuchsia-400" />, run: onOpenPromptStudio },
      { id: 'act-token', group: '빠른 도구', title: '글래스모피즘 & 네온 토큰 빌더 열기', subtitle: '블러·투명도·네온 헤일로 실시간 조절', icon: <Sliders className="w-4 h-4 text-cyan-400" />, run: onOpenTokenBuilder },
      { id: 'act-boards', group: '빠른 도구', title: '칠판 보드 관리자 열기', subtitle: '칠판 전환·복제·신규 프로젝트 생성', icon: <Folder className="w-4 h-4 text-amber-400" />, run: onOpenBoardManager },
      { id: 'act-cart', group: '빠른 도구', title: '내 블루프린트 보관함 열기', subtitle: '담아둔 컴포넌트 확인 및 캔버스 조립', icon: <ShoppingBag className="w-4 h-4 text-violet-400" />, run: onOpenCart },
    ];

    const themeActions: CommandAction[] = THEME_PRESETS.map((t) => ({
      id: `theme-${t.id}`,
      group: '라이브 테마 전환',
      title: `${t.mode === 'light' ? '☀️ [화이트]' : '🌙 [다크]'} ${t.name}`,
      subtitle: t.desc || `${t.bg} / ${t.accent}`,
      badge: t.mode === 'light' ? 'WHITE' : 'DARK',
      swatch: t.accent,
      icon: <Palette className="w-4 h-4 text-slate-300" />,
      run: () => onSelectTheme(t.id),
    }));

    const q = query.trim().toLowerCase();
    const matchedComps: CommandAction[] = (q
      ? COMPONENTS_DATA.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.id.toLowerCase().includes(q) ||
            c.tags.some((tg) => tg.toLowerCase().includes(q))
        )
      : COMPONENTS_DATA.slice(0, 6)
    )
      .slice(0, 12)
      .map((c) => ({
        id: `comp-${c.id}`,
        group: '컴포넌트 시연',
        title: c.name,
        subtitle: c.description,
        badge: c.category,
        icon: <Layers className="w-4 h-4 text-cyan-300" />,
        run: () => onOpenComponent(c),
      }));

    const base = [...navItems, ...quickTools, ...themeActions];
    const filteredBase = q
      ? base.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.subtitle.toLowerCase().includes(q) ||
            (a.badge && a.badge.toLowerCase().includes(q))
        )
      : base;

    return [...filteredBase, ...matchedComps];
  }, [query, onSelectTab, onSelectTheme, onOpenComponent, onOpenPromptStudio, onOpenTokenBuilder, onOpenCart, onOpenBoardManager]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => Math.min(actions.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && actions[selectedIdx]) {
        e.preventDefault();
        actions[selectedIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, actions, selectedIdx, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-3 sm:px-6 bg-black/75 backdrop-blur-md animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl lux-card border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden animate-scale-up"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 bg-black/40">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="탭, 3D 셰이더, 테마, 디자인 툴, 컴포넌트 빠른 검색..."
            className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400">
            ESC
          </kbd>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2.5 space-y-1">
          {actions.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              검색 결과가 없습니다. 다른 키워드를 입력해보세요.
            </div>
          ) : (
            actions.map((act, idx) => {
              const isActive = idx === selectedIdx;
              const prevGroup = idx > 0 ? actions[idx - 1].group : null;
              return (
                <React.Fragment key={act.id}>
                  {act.group !== prevGroup && (
                    <div className="px-3 pt-2.5 pb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      {act.group}
                    </div>
                  )}
                  <button
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => {
                      act.run();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all min-h-[46px] ${
                      isActive
                        ? 'theme-pill-active text-white border'
                        : 'text-slate-300 hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center shrink-0">
                        {act.swatch ? (
                          <span className="w-3.5 h-3.5 rounded-full shadow-lg" style={{ backgroundColor: act.swatch, boxShadow: `0 0 10px ${act.swatch}` }} />
                        ) : (
                          act.icon
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold truncate">{act.title}</div>
                        <div className="text-[11px] text-slate-400 truncate">{act.subtitle}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {act.badge && (
                        <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/[0.06] text-slate-300 border border-white/10">
                          {act.badge}
                        </span>
                      )}
                      {isActive && <CornerDownLeft className="w-3.5 h-3.5 text-slate-300" />}
                    </div>
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-5 py-2.5 border-t border-white/10 bg-black/40 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <div className="flex items-center gap-3">
            <span>↑↓ 이동</span>
            <span>↵ 실행</span>
            <span>ESC 닫기</span>
          </div>
          <span className="text-slate-400">BlueprintHub Command Palette</span>
        </div>
      </div>
    </div>
  );
};
