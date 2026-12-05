import React, { useState, useRef } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import {
  Plus, Check, Code, Sparkles, CheckCircle2, Eye
} from 'lucide-react';
import { ComponentItem } from '../types';
import { ComponentRenderer } from './ComponentRenderer';
import { getComponentMetadata } from '../data/componentMetadata';

interface ComponentCardProps {
  item: ComponentItem;
  isInCart: boolean;
  onToggleCart: (item: ComponentItem) => void;
  onOpenLiveDemo: (item: ComponentItem) => void;
}

export const ComponentCard: React.FC<ComponentCardProps> = ({
  item,
  isInCart,
  onToggleCart,
  onOpenLiveDemo,
}) => {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({ x: 50, y: 50, active: false });
  const cardRef = useRef<HTMLDivElement>(null);
  const meta = getComponentMetadata(item);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleCopyPrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    const promptText = `[AI 컴포넌트 스펙: ${item.name}]\n카테고리: ${item.category}\n의존성: ${item.dependencies.join(', ')}\n지침: ${item.aiPromptGuidance}\n\n[TSX 소스코드]\n${item.fullSourceCode}`;
    void copyToClipboard(promptText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1500);
  };

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    void copyToClipboard(item.fullSourceCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group relative flex flex-col rounded-3xl lux-card lux-card-hover overflow-hidden"
    >
      {/* Interactive Mouse-Tracking Specular Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, rgba(var(--accent-rgb), 0.14), transparent 65%)`,
        }}
      />

      {/* Top Card Header */}
      <div className="relative z-10 p-4 sm:p-5 pb-3.5 border-b border-white/[0.07] flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border ${
                item.complexity === 'Simple'
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                  : item.complexity === 'Medium'
                  ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25'
                  : 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/25'
              }`}
            >
              {item.complexity}
            </span>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-300 border border-white/10 truncate max-w-[140px]">
              {meta.releaseEra}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.03] text-slate-400 border border-white/[0.06] truncate max-w-[130px]">
              {meta.techOrigin}
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-black text-white tracking-tight group-hover:text-white transition-colors truncate">
            {item.name}
          </h3>
        </div>

        {/* Precision Action Cluster */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCopyCode}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.12] text-slate-400 hover:text-white border border-white/10 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="TSX 전체 소스코드 복사"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Code className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleCopyPrompt}
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.12] text-slate-400 hover:text-white border border-white/10 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="AI 구현 프롬프트 복사"
          >
            {copiedPrompt ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}
          </button>

          <button
            onClick={() => onToggleCart(item)}
            className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-extrabold transition-all min-h-[36px] border ${
              isInCart
                ? 'theme-pill-active text-white'
                : 'bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 border-white/15'
            }`}
            title={isInCart ? '장바구니에서 제거' : '장바구니에 담기'}
          >
            {isInCart ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isInCart ? '담김' : '담기'}</span>
          </button>
        </div>
      </div>

      {/* Live Interactive Preview Stage */}
      <div
        onClick={() => onOpenLiveDemo(item)}
        className="relative z-10 p-4 flex-1 flex flex-col justify-center bg-[#070910] overflow-hidden min-h-[225px] cursor-pointer transition-colors group/preview preserve-dark"
      >
        <div className="w-full">
          <ComponentRenderer componentId={item.id} isCompact={true} />
        </div>

        {/* Sleek Glass Hover CTA */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[3px] opacity-0 group-hover/preview:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <span className="px-4 py-2 rounded-2xl btn-primary text-xs font-black flex items-center gap-2 scale-95 group-hover/preview:scale-100 transition-transform">
            <Eye className="w-3.5 h-3.5" />
            <span>풀스크린 시연 & 코드 분석</span>
          </span>
        </div>
      </div>

      {/* Footer Description & Tags */}
      <div className="relative z-10 px-4 py-3 border-t border-white/[0.07] flex items-center justify-between gap-3 bg-black/25">
        <p className="text-[11px] text-slate-400 truncate flex-1">{item.description}</p>
        <div className="hidden sm:flex items-center gap-1 shrink-0">
          {item.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-[9px] font-mono text-slate-400 bg-white/[0.04] px-2 py-0.5 rounded-md border border-white/[0.07]">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
