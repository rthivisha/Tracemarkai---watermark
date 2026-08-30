import React from 'react';
import { Activity, ShieldAlert, CheckCircle2, AlertTriangle, Disc, Scissors, Scaling, EyeOff } from 'lucide-react';
import { ManipulationIndicator } from '../types';

interface ManipulationPanelProps {
  indicators: ManipulationIndicator[];
}

export const ManipulationPanel: React.FC<ManipulationPanelProps> = ({ indicators }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'crop':
        return <Scissors className="h-4 w-4" />;
      case 'compression':
        return <Disc className="h-4 w-4" />;
      case 'resize':
        return <Scaling className="h-4 w-4" />;
      case 'blur':
        return <EyeOff className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const detectedCount = indicators.filter(i => i.detected).length;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-6 shadow-2xl backdrop-blur-2xl" id="manipulation-analysis-card">
      
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-white">
            <ShieldAlert className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Manipulation & Attack Diagnostics
            </h3>
            <p className="text-xs text-white/50">
              Heuristic and frequency-domain transformation analysis
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-mono font-medium ${
            detectedCount === 0
              ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
          }`}>
            {detectedCount === 0 ? 'Pristine Raster Frame' : `${detectedCount} Manipulation Anomaly Detected`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {indicators.map((ind, idx) => {
          const isDetected = ind.detected;

          return (
            <div
              key={idx}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-300 ${
                isDetected
                  ? 'border-amber-500/20 bg-gradient-to-br from-amber-500/[0.05] to-transparent shadow-sm'
                  : 'border-white/[0.05] bg-[#050505]'
              }`}
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={isDetected ? 'text-amber-400' : 'text-white/40'}>
                      {getIcon(ind.type)}
                    </span>
                    <span className="text-xs font-semibold text-white/90">
                      {ind.label}
                    </span>
                  </div>

                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider ${
                    isDetected
                      ? ind.severity === 'severe'
                        ? 'border border-rose-500/40 bg-rose-500/20 text-rose-300 font-semibold'
                        : 'border border-amber-500/40 bg-amber-500/20 text-amber-300'
                      : 'bg-white/[0.04] text-white/40'
                  }`}>
                    {isDetected ? ind.severity : 'Not Detected'}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-white/50">
                  {ind.detail}
                </p>
              </div>

              {ind.metric && (
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.04] pt-2 text-[11px] font-mono text-white/40">
                  <span>Diagnostic Metric</span>
                  <span className="text-white/80">{ind.metric}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
