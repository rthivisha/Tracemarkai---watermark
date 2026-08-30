import React from 'react';
import { 
  ShieldCheck, 
  Layers, 
  History, 
  Database, 
  BarChart3, 
  Sparkles,
  FileText,
  PlusCircle
} from 'lucide-react';

export type NavTab = 'analyze' | 'embed' | 'registry' | 'history' | 'benchmark';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  caseCount: number;
  registryCount: number;
  onOpenReport?: () => void;
  hasActiveResult: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  caseCount,
  registryCount,
  onOpenReport,
  hasActiveResult
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#050505]/85 backdrop-blur-2xl transition-all">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        
        {/* Brand identity */}
        <div 
          onClick={() => onSelectTab('analyze')}
          className="group flex cursor-pointer items-center gap-3"
          id="brand-logo"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-neutral-100 shadow-sm transition-all group-hover:border-cyan-500/40 group-hover:text-cyan-300">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white">
                TraceMark
              </span>
              <span className="rounded border border-white/[0.12] bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-mono tracking-widest text-neutral-300">
                FORENSIC LAB
              </span>
            </div>
            <span className="text-[10px] text-neutral-400">
              DCT & Neural Watermark Analysis
            </span>
          </div>
        </div>

        {/* Navigation Tabs - Apple Minimal Segmented Style */}
        <nav className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 shadow-inner" id="main-navigation">
          <button
            id="nav-analyze"
            onClick={() => onSelectTab('analyze')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
              currentTab === 'analyze'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Forensics</span>
          </button>

          <button
            id="nav-embed"
            onClick={() => onSelectTab('embed')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
              currentTab === 'embed'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Embedder</span>
          </button>

          <button
            id="nav-registry"
            onClick={() => onSelectTab('registry')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
              currentTab === 'registry'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Registry</span>
            {registryCount > 0 && (
              <span className="ml-0.5 rounded-full bg-white/[0.1] px-1.5 text-[10px] text-neutral-300">
                {registryCount}
              </span>
            )}
          </button>

          <button
            id="nav-history"
            onClick={() => onSelectTab('history')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
              currentTab === 'history'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Archive</span>
            {caseCount > 0 && (
              <span className="ml-0.5 rounded-full bg-white/[0.1] px-1.5 text-[10px] text-neutral-300">
                {caseCount}
              </span>
            )}
          </button>

          <button
            id="nav-benchmark"
            onClick={() => onSelectTab('benchmark')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
              currentTab === 'benchmark'
                ? 'bg-white/[0.14] text-white shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Benchmarks</span>
          </button>
        </nav>

        {/* Right CTA / Active Report */}
        <div className="flex items-center gap-2">
          {hasActiveResult && (
            <button
              id="btn-view-report"
              onClick={onOpenReport}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-all hover:bg-cyan-500/20 active:scale-95"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Dossier</span>
            </button>
          )}

          <div className="hidden items-center gap-2 border-l border-white/[0.08] pl-3 text-[11px] text-neutral-400 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            <span className="font-mono text-neutral-400">v2.4 Keras • 64-Bit DCT</span>
          </div>
        </div>

      </div>
    </header>
  );
};
