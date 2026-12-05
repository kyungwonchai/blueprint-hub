import React, { useState } from 'react';
import {
  Sparkles, Search, ShoppingBag, LayoutTemplate, Layers,
  Folder, Zap, Database, Compass, Palette, Maximize2, Minimize2,
  Sliders, Cpu, Download, Box, Factory, Command, Sun, Moon
} from 'lucide-react';
import { CATEGORIES, THEME_PRESETS } from '../data/componentsData';
import { CategoryId } from '../types';

export type MainTabMode = 'master' | 'studio' | '3d-lab' | 'fab' | 'catalog' | 'themes' | 'canvas' | 'expo' | 'techstack' | 'storage' | 'source';

interface HeaderProps {
  currentTab: MainTabMode;
  setCurrentTab: (tab: MainTabMode) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: CategoryId;
  setSelectedCategory: (c: CategoryId) => void;
  cartCount: number;
  currentUser: string;
  currentBoardTitle: string;
  saveStatus: 'saved' | 'saving' | 'idle';
  currentTheme: string;
  onSelectTheme: (themeId: string) => void;
  onOpenCart: () => void;
  onOpenBoardManager: () => void;
  onOpenRecentBlueprints: () => void;
  onOpenPromptStudio?: () => void;
  onOpenTokenBuilder?: () => void;
  onOpenCommandPalette?: () => void;
}

const NAV_ITEMS: { id: MainTabMode; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }>; pill?: string }[] = [
  { id: 'master', label: 'MES 관제', shortLabel: 'MES', icon: Factory },
  { id: 'studio', label: '디자인 스튜디오', shortLabel: '스튜디오', icon: Sliders, pill: '16' },
  { id: '3d-lab', label: '3D 셰이더 랩', shortLabel: '3D 랩', icon: Box, pill: 'GPU' },
  { id: 'catalog', label: '컴포넌트 카탈로그', shortLabel: '카탈로그', icon: Layers },
  { id: 'themes', label: '테마 스튜디오', shortLabel: '테마', icon: Palette },
  { id: 'canvas', label: '칠판 캔버스', shortLabel: '칠판', icon: Sparkles },
  { id: 'expo', label: '웹기술 전시장', shortLabel: '전시장', icon: Compass, pill: '20' },
  { id: 'techstack', label: '2026 스택랩', shortLabel: '스택랩', icon: Zap },
  { id: 'storage', label: '스토리지 가이드', shortLabel: 'DB', icon: Database },
  { id: 'fab', label: '팹 텔레메트리', shortLabel: '팹', icon: Cpu },
  { id: 'source', label: '소스·ZIP', shortLabel: '소스', icon: Download },
];

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  cartCount,
  currentBoardTitle,
  saveStatus,
  currentTheme,
  onSelectTheme,
  onOpenCart,
  onOpenBoardManager,
  onOpenPromptStudio,
  onOpenTokenBuilder,
  onOpenCommandPalette,
}) => {
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [themeDropdownTab, setThemeDropdownTab] = useState<'light' | 'dark'>('light');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const activeThemeObj = THEME_PRESETS.find((t) => t.id === currentTheme) || THEME_PRESETS[0];
  const isLightMode = activeThemeObj.mode === 'light';

  const handleQuickPolarityToggle = () => {
    if (isLightMode) {
      onSelectTheme('cyber-violet');
    } else {
      onSelectTheme('apple-porcelain');
    }
  };

  const filteredDropdownThemes = THEME_PRESETS.filter((t) => t.mode === themeDropdownTab);

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-[#06070c]/82 border-b border-white/[0.08] shadow-[0_10px_40px_rgba(0,0,0,0.5)] transition-colors duration-500 pt-[env(safe-area-inset-top,0px)]">
        {/* Top Luminous Hairline */}
        <div
          className="h-[2px] w-full opacity-80 transition-all duration-500"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${activeThemeObj.accent} 35%, ${activeThemeObj.sub} 65%, transparent 100%)`,
          }}
        />

        {/* ROW 1: Brand Identity + Command Search + Studio Utilities */}
        <div className="max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Brand & Board Status */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setCurrentTab('master')}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center border border-white/20 shrink-0 transition-transform hover:scale-105 active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${activeThemeObj.accent}, ${activeThemeObj.sub})`,
                boxShadow: `0 0 24px ${activeThemeObj.accent}55, inset 0 1px 0 rgba(255,255,255,0.45)`,
              }}
              aria-label="BlueprintHub 홈"
            >
              <LayoutTemplate className="w-4 h-4 sm:w-5 sm:h-5 text-black/90 stroke-[2.4]" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  onClick={() => setCurrentTab('master')}
                  className="text-sm sm:text-base font-black text-white tracking-tight cursor-pointer flex items-center gap-0.5 truncate"
                >
                  Blueprint<span style={{ color: activeThemeObj.accent }}>Hub</span>
                </h1>
                <span
                  className="hidden sm:inline-flex text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-full border uppercase tracking-wider"
                  style={{
                    backgroundColor: `${activeThemeObj.accent}18`,
                    borderColor: `${activeThemeObj.accent}55`,
                    color: activeThemeObj.accent,
                  }}
                >
                  2026 STUDIO
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400">
                <button
                  onClick={onOpenBoardManager}
                  className="hover:text-white font-semibold text-slate-300 flex items-center gap-1 truncate max-w-[135px] sm:max-w-[220px]"
                  title="칠판 전환 및 관리"
                >
                  <Folder className="w-3 h-3 shrink-0" style={{ color: activeThemeObj.sub }} />
                  <span className="truncate">{currentBoardTitle}</span>
                </button>
                <span className="text-slate-600">·</span>
                <span className={`font-mono text-[10px] flex items-center gap-1 shrink-0 ${saveStatus === 'saving' ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${saveStatus === 'saving' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                  <span className="hidden xs:inline">{saveStatus === 'saving' ? 'Syncing' : 'Live'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Center: Global Command Palette Trigger (Desktop/Tablet) */}
          {onOpenCommandPalette && (
            <button
              onClick={onOpenCommandPalette}
              className="hidden lg:flex items-center justify-between gap-3 w-72 xl:w-96 px-3.5 py-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-white/20 text-xs text-slate-400 transition-all shadow-inner"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span>3D 셰이더, 툴, 테마, 컴포넌트 검색...</span>
              </span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-black/50 border border-white/10 text-[10px] font-mono text-slate-300">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>
          )}

          {/* Right: Refined Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Search Icon on Mobile/Tablet */}
            {onOpenCommandPalette && (
              <button
                onClick={onOpenCommandPalette}
                className="lg:hidden p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 min-w-[38px] min-h-[38px] flex items-center justify-center"
                title="빠른 검색 (⌘K)"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {/* 1-Click White / Dark Polarity Switch */}
            <button
              onClick={handleQuickPolarityToggle}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-extrabold transition-all min-h-[38px]"
              title={isLightMode ? '다크 모드로 즉시 전환' : '화이트 모드로 즉시 전환'}
            >
              {isLightMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">화이트</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-300" />
                  <span className="hidden sm:inline">다크</span>
                </>
              )}
            </button>

            {/* Live Theme Orb Dropdown (20 White + 20 Dark) */}
            <div className="relative">
              <button
                onClick={() => {
                  setThemeDropdownTab(isLightMode ? 'light' : 'dark');
                  setIsThemeOpen(!isThemeOpen);
                }}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-bold text-white transition-all min-h-[38px]"
                title="40종 화이트·다크 글로벌 테마 전환"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                  style={{ backgroundColor: activeThemeObj.accent, boxShadow: `0 0 10px ${activeThemeObj.accent}` }}
                />
                <span className="hidden xl:inline max-w-[100px] truncate">{activeThemeObj.name.split(' ')[0]}</span>
              </button>

              {isThemeOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsThemeOpen(false)} />
                  <div className="absolute right-0 mt-2 w-72 p-2.5 rounded-2xl lux-card border border-white/15 shadow-2xl z-50 space-y-2 max-h-[75vh] overflow-y-auto animate-scale-up">
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/25 border border-white/10">
                      <button
                        onClick={() => setThemeDropdownTab('light')}
                        className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                          themeDropdownTab === 'light'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span>화이트 (20)</span>
                      </button>
                      <button
                        onClick={() => setThemeDropdownTab('dark')}
                        className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                          themeDropdownTab === 'dark'
                            ? 'bg-slate-900 text-white border border-white/15 shadow-sm preserve-dark'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5 text-indigo-400" />
                        <span>다크 (20)</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      {filteredDropdownThemes.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => {
                            onSelectTheme(t.id);
                            setIsThemeOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold text-left transition-all ${
                            currentTheme === t.id ? 'theme-pill-active border' : 'hover:bg-white/[0.06] text-slate-300 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="flex w-5 h-3.5 rounded-md overflow-hidden border border-black/15 shrink-0">
                              <span className="w-1/2 h-full" style={{ backgroundColor: t.bg }} />
                              <span className="w-1/2 h-full" style={{ backgroundColor: t.accent }} />
                            </span>
                            <span className="truncate">{t.name}</span>
                          </div>
                          {currentTheme === t.id && <span className="text-[10px] text-emerald-500 font-mono font-black">ON</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {onOpenPromptStudio && (
              <button
                onClick={onOpenPromptStudio}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 hover:text-white text-xs font-bold transition-all min-h-[38px]"
                title="AI 블루프린트 프롬프트 스튜디오"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: activeThemeObj.accent }} />
                <span className="hidden xl:inline">AI 프롬프트</span>
              </button>
            )}

            {onOpenTokenBuilder && (
              <button
                onClick={onOpenTokenBuilder}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 hover:text-white text-xs font-bold transition-all min-h-[38px]"
                title="글래스 & 네온 토큰 빌더"
              >
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden xl:inline">토큰 빌더</span>
              </button>
            )}

            <button
              onClick={toggleFullscreen}
              className="hidden md:flex p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-colors min-w-[38px] min-h-[38px] items-center justify-center"
              title={isFullscreen ? '전체화면 종료' : '전체화면 확대'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-white text-xs font-extrabold transition-all active:scale-95 min-h-[38px] border"
              style={{
                backgroundColor: `${activeThemeObj.accent}20`,
                borderColor: `${activeThemeObj.accent}55`,
              }}
            >
              <ShoppingBag className="w-3.5 h-3.5" style={{ color: activeThemeObj.accent }} />
              <span className="hidden sm:inline">보관함</span>
              {cartCount > 0 && (
                <span
                  className="px-1.5 py-0.5 rounded-full text-black text-[10px] font-black leading-none"
                  style={{ backgroundColor: activeThemeObj.accent }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ROW 2: Precision Segmented Workspace Navigation Bar */}
        <div className="border-t border-white/[0.06] bg-black/30">
          <div className="max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1.5 flex-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`relative shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[34px] ${
                      active
                        ? 'theme-pill-active text-white border'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <Icon
                      className="w-3.5 h-3.5 shrink-0"
                    />
                    <span>{item.label}</span>
                    {item.pill && (
                      <span
                        className={`text-[9px] font-mono font-extrabold px-1.5 py-0.2 rounded-md ${
                          active ? 'bg-black/40 text-white' : 'bg-white/[0.06] text-slate-400'
                        }`}
                      >
                        {item.pill}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {currentTab === 'catalog' && (
              <div className="hidden sm:block relative w-52 shrink-0 py-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="카탈로그 필터..."
                  className="w-full pl-8 pr-3 py-1.5 bg-white/[0.05] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-white/30"
                />
              </div>
            )}
          </div>
        </div>

        {/* Category Pills Bar (Catalog Tab Only) */}
        {currentTab === 'catalog' && (
          <div className="w-full px-3 sm:px-6 lg:px-8 py-2 overflow-x-auto border-t border-white/[0.06] flex items-center gap-1.5 scrollbar-none bg-black/20">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as CategoryId)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all min-h-[30px] ${
                    isSelected
                      ? 'theme-pill-active text-white border'
                      : 'bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.07] border border-white/5'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Mobile Floating Glass Bottom Dock (Galaxy S24 Ultra One-Hand Ergonomics) */}
      <div className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 pb-[env(safe-area-inset-bottom,0px)] pointer-events-none">
        <div className="pointer-events-auto mx-auto max-w-md rounded-2xl lux-card border border-white/15 px-2 py-1.5 grid grid-cols-5 gap-1 shadow-[0_16px_44px_rgba(0,0,0,0.85)]">
          {[
            { id: 'master' as MainTabMode, label: 'MES', icon: Factory },
            { id: 'studio' as MainTabMode, label: '스튜디오', icon: Sliders },
            { id: '3d-lab' as MainTabMode, label: '3D 랩', icon: Box },
            { id: 'catalog' as MainTabMode, label: '카탈로그', icon: Layers },
            { id: 'techstack' as MainTabMode, label: '스택랩', icon: Zap },
          ].map((m) => {
            const Icon = m.icon;
            const active = currentTab === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setCurrentTab(m.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl min-h-[44px] transition-all ${
                  active ? 'theme-pill-active text-white border' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
