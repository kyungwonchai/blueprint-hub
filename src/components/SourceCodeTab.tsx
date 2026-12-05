import React, { useState, useEffect } from 'react';
import { 
  Download, FileCode, Folder, Search, Copy, Check, Terminal, 
  ExternalLink, Sparkles, RefreshCw, GitBranch, Monitor, Command
} from 'lucide-react';

import { copyToClipboard } from '../utils/clipboard';

interface FileInfo {
  path: string;
  size: number;
  mtime: string;
}

const REPO_HTTPS = (import.meta as any).env?.VITE_REPO_URL || 'https://github.com/<org>/blueprint-hub.git';
const REPO_SSH = (import.meta as any).env?.VITE_REPO_SSH || 'git@<git-host>:<org>/blueprint-hub.git';
const REPO_DISPLAY = REPO_HTTPS.replace(/^https?:\/\//, '').replace(/\.git$/, '');

function getDownloadUrl() {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/blueprint-hub/download`;
  }
  return '/blueprint-hub/download';
}

function buildCloneGuides(downloadUrl: string) {
  return {
    windows: [
      {
        id: 'win-clone',
        label: '① Git 통째로 내려받기 + 설치·실행 (PowerShell 원라이너)',
        cmd: `git clone ${REPO_HTTPS}; cd blueprint-hub; npm install; npm run build; npm start`,
      },
      {
        id: 'win-cmd',
        label: '② CMD (명령 프롬프트) 한 줄 클론 & 실행',
        cmd: `git clone ${REPO_HTTPS} && cd blueprint-hub && npm install && npm run build && npm start`,
      },
      {
        id: 'win-pull',
        label: '③ 이미 받아둔 폴더 최신 버전으로 업데이트 (Git Pull)',
        cmd: `cd blueprint-hub; git pull origin master; npm install; npm run build; npm start`,
      },
      {
        id: 'win-zip',
        label: '④ Git 없이 ZIP 통째로 내려받고 압축 해제 (PowerShell)',
        cmd: `curl.exe -L "${downloadUrl}" -o blueprint-hub.zip; Expand-Archive -Path blueprint-hub.zip -DestinationPath . -Force`,
      },
    ],
    linux: [
      {
        id: 'lin-clone',
        label: '① Git 통째로 내려받기 + 설치·실행 (HTTPS 원라이너)',
        cmd: `git clone ${REPO_HTTPS} && cd blueprint-hub && npm install && npm run build && npm start`,
      },
      {
        id: 'lin-ssh',
        label: '② SSH 키 기반 클론 & 백그라운드 실행 (Linux / macOS)',
        cmd: `git clone ${REPO_SSH} && cd blueprint-hub && npm install && npm run build && ./manage.sh restart`,
      },
      {
        id: 'lin-pull',
        label: '③ 이미 받아둔 폴더 최신 버전으로 업데이트 (Git Pull)',
        cmd: `cd blueprint-hub && git pull origin master && npm install && npm run build && ./manage.sh restart`,
      },
      {
        id: 'lin-zip',
        label: '④ Git 없이 curl로 ZIP 통째로 내려받고 압축 해제',
        cmd: `curl -L "${downloadUrl}" -o blueprint-hub.zip && unzip -o blueprint-hub.zip`,
      },
    ],
  };
}

export const SourceCodeTab: React.FC = () => {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFile, setSelectedFile] = useState<string>('package.json');
  const [fileContent, setFileContent] = useState<string>('');
  const [contentLoading, setContentLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCmdId, setCopiedCmdId] = useState<string | null>(null);
  const [osTab, setOsTab] = useState<'all' | 'windows' | 'linux'>('all');

  const downloadUrl = getDownloadUrl();
  const CLONE_GUIDES = buildCloneGuides(downloadUrl);

  const copyCommand = (cmd: string, id: string) => {
    void copyToClipboard(cmd);
    setCopiedCmdId(id);
    setTimeout(() => setCopiedCmdId(null), 1800);
  };

  // Fetch file list
  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/blueprint-hub/api/source/files');
      const data = await res.json();
      if (data.files) {
        setFiles(data.files);
        // default select App.tsx or package.json
        const defaultTarget = data.files.find((f: FileInfo) => f.path === 'src/App.tsx') || data.files[0];
        if (defaultTarget) {
          setSelectedFile(defaultTarget.path);
        }
      }
    } catch (e) {
      console.error('Failed to load file list:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // Fetch file content when selectedFile changes
  useEffect(() => {
    if (!selectedFile) return;
    let cancelled = false;
    setContentLoading(true);
    fetch(`/blueprint-hub/api/source/content?file=${encodeURIComponent(selectedFile)}`)
      .then(res => res.text())
      .then(text => {
        if (!cancelled) setFileContent(text);
      })
      .catch(err => {
        if (!cancelled) setFileContent(`// 오류: 파일을 불러오지 못했습니다 (${err.message})`);
      })
      .finally(() => {
        if (!cancelled) setContentLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedFile]);

  const copyCode = () => {
    void copyToClipboard(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredFiles = files.filter(f => f.path.toLowerCase().includes(search.toLowerCase()));

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-950/60 via-slate-900/80 to-cyan-950/60 border border-violet-500/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-500/30 text-xs font-bold text-violet-300">
              <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Full Open Source & Instant ZIP Export</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <Terminal className="w-7 h-7 text-cyan-400" />
              <span>블루프린트 허브 전체 소스코드 패키지</span>
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              로그인 없이 누구나 전체 소스코드 ZIP 압축본을 1초 만에 직접 다운로드하거나, 
              웹 브라우저에서 100여 개 전체 소스 파일을 즉시 열람하고 코드를 복사할 수 있습니다.
            </p>
          </div>

          {/* Big Download Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <a
              href="/blueprint-hub/download"
              download="blueprint-hub-source.zip"
              className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-sm shadow-[0_0_25px_rgba(16,185,129,0.35)] transition-all hover:scale-105 active:scale-95"
            >
              <Download className="w-5 h-5 text-black stroke-[2.5]" />
              <span>전체 소스코드 ZIP 다운로드</span>
            </a>
          </div>
        </div>

        {/* Quick URL & Specs */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-bold">직접 다운로드 URL:</span>
            <code className="text-emerald-400 bg-black/40 px-2.5 py-1 rounded-lg border border-white/10 select-all">
              {downloadUrl}
            </code>
          </div>
          <div className="flex items-center gap-4 text-slate-300 font-sans">
            <span>📦 총 파일: <strong className="text-white font-bold">{files.length}개</strong></span>
            <span>⚡ 라이선스: <strong className="text-violet-400 font-bold">Unrestricted / Open</strong></span>
            <span>🛡️ 보안: <strong className="text-cyan-400 font-bold">Public (로그인 불필요)</strong></span>
          </div>
        </div>
      </div>

      {/* Git Clone & Download Command Guide (Windows & Linux) */}
      <div className="rounded-3xl lux-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full theme-pill-active border text-[10px] font-mono font-black uppercase">
                <GitBranch className="w-3 h-3" />
                GIT REPOSITORY CLONE
              </span>
              <span className="text-xs font-mono text-cyan-400 flex items-center gap-1">
                <span>{REPO_DISPLAY}</span>
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white">
              Git에서 통째로 내려받기 & 실행 명령어 (Windows / Linux)
            </h3>
            <p className="text-xs text-slate-400">
              아래 명령어를 터미널에 그대로 붙여넣으면 BlueprintHub 전체 소스를 받아 빌드·실행(포트 10194)까지 한 번에 완료됩니다.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
            {[
              { id: 'all', label: '전체 보기' },
              { id: 'windows', label: '🪟 Windows' },
              { id: 'linux', label: '🐧 Linux / macOS' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setOsTab(t.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[36px] ${
                  osTab === t.id ? 'theme-pill-active text-white border' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${osTab === 'all' ? 'xl:grid-cols-2' : ''} gap-5`}>
          {/* Windows Section */}
          {(osTab === 'all' || osTab === 'windows') && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-sky-400" />
                  <span>🪟 Windows (PowerShell / CMD)</span>
                </h4>
                <span className="text-[10px] font-mono text-sky-400 font-bold">Node.js 20+ · Git</span>
              </div>

              <div className="space-y-3">
                {CLONE_GUIDES.windows.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-300">{item.label}</span>
                      <button
                        onClick={() => copyCommand(item.cmd, item.id)}
                        className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] font-bold text-slate-200 transition-all"
                      >
                        {copiedCmdId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-sky-400" />}
                        <span>{copiedCmdId === item.id ? '복사됨!' : '복사'}</span>
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-[#090c14] border border-white/10 text-[11px] font-mono text-sky-200 overflow-x-auto select-all preserve-dark">
                      <code>{item.cmd}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Linux / macOS Section */}
          {(osTab === 'all' || osTab === 'linux') && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Command className="w-4 h-4 text-emerald-400" />
                  <span>🐧 Linux / macOS (Bash / Zsh)</span>
                </h4>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">Node.js 20+ · Git</span>
              </div>

              <div className="space-y-3">
                {CLONE_GUIDES.linux.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-300">{item.label}</span>
                      <button
                        onClick={() => copyCommand(item.cmd, item.id)}
                        className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] font-bold text-slate-200 transition-all"
                      >
                        {copiedCmdId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-emerald-400" />}
                        <span>{copiedCmdId === item.id ? '복사됨!' : '복사'}</span>
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-[#090c14] border border-white/10 text-[11px] font-mono text-emerald-200 overflow-x-auto select-all preserve-dark">
                      <code>{item.cmd}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Code Browser Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[780px]">
        {/* Left: File Tree Explorer */}
        <div className="lg:col-span-4 flex flex-col rounded-2xl bg-slate-950/80 border border-white/10 overflow-hidden shadow-xl backdrop-blur-md">
          {/* File Search Header */}
          <div className="p-3 border-b border-white/10 bg-white/[0.02] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-amber-400" />
                <span>프로젝트 파일 탐색기</span>
              </span>
              <button
                onClick={fetchFiles}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="새로고침"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="파일명 검색... (예: App.tsx, server.mjs)"
                className="w-full pl-8 pr-3 py-1.5 bg-black/50 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all"
              />
            </div>
          </div>

          {/* File List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-white/10">
            {loading ? (
              <div className="flex items-center justify-center h-40 text-xs text-slate-500">
                파일 목록을 읽는 중...
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-xs text-slate-500">
                검색된 파일이 없습니다
              </div>
            ) : (
              filteredFiles.map((file) => {
                const isSelected = selectedFile === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file.path)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-all ${
                      isSelected
                        ? 'bg-violet-600/30 border border-violet-500/50 text-white font-bold shadow-md'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-violet-400' : 'text-slate-500'}`} />
                      <span className="truncate">{file.path}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0 ml-2">
                      {formatSize(file.size)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Code Viewer & Actions */}
        <div className="lg:col-span-8 flex flex-col rounded-2xl bg-black/90 border border-white/10 overflow-hidden shadow-xl backdrop-blur-md">
          {/* File Info Bar */}
          <div className="px-4 py-3 border-b border-white/10 bg-slate-900/60 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 truncate">
              <FileCode className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="font-mono text-xs font-bold text-white truncate">{selectedFile}</span>
              <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                ({fileContent.split('\n').length} lines)
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={copyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-slate-200 transition-all active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">복사 완료!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>코드 복사</span>
                  </>
                )}
              </button>

              <a
                href={`/blueprint-hub/api/source/content?file=${encodeURIComponent(selectedFile)}`}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-300 hover:text-white transition-all"
                title="새 창에서 원본 열기"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Editor/Code Viewer Area */}
          <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200 bg-[#090b10] selection:bg-violet-600/40 preserve-dark">
            {contentLoading ? (
              <div className="flex items-center justify-center h-full text-slate-500">
                <RefreshCw className="w-5 h-5 animate-spin mr-2 text-violet-400" />
                파일 내용 로딩 중...
              </div>
            ) : (
              <pre className="whitespace-pre overflow-x-auto">
                <code>{fileContent}</code>
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
