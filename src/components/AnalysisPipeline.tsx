import React from 'react';
import { CheckCircle2, Loader2, Circle } from 'lucide-react';
import { PipelineStep } from '../types';

interface AnalysisPipelineProps {
  steps: PipelineStep[];
  currentStepIndex: number;
}

export const AnalysisPipeline: React.FC<AnalysisPipelineProps> = ({
  steps,
  currentStepIndex
}) => {
  return (
    <div className="mx-auto my-12 w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#0c1017]/90 p-8 shadow-2xl backdrop-blur-2xl" id="analysis-progress-card">
      <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Forensic Processing Matrix
          </div>
          <div className="text-base font-medium text-neutral-100">
            Executing Multi-Stage Watermark Extraction
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-mono text-cyan-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Stage {Math.min(steps.length, currentStepIndex + 1)} of {steps.length}</span>
        </div>
      </div>

      <div className="space-y-3">
        {steps.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div 
              key={step.id}
              className={`flex items-center justify-between rounded-xl px-4 py-2.5 transition-all duration-300 ${
                isCurrent 
                  ? 'border border-cyan-500/30 bg-cyan-500/[0.08] shadow-[0_0_20px_rgba(6,182,212,0.1)]' 
                  : isDone
                  ? 'border border-white/[0.04] bg-white/[0.02]'
                  : 'opacity-40'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-neutral-400">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <div className="text-xs font-medium text-neutral-200">
                  {step.label}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isDone ? (
                  <span className="flex items-center gap-1 text-xs font-mono text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-[10px]">{step.timeMs || 20}ms</span>
                  </span>
                ) : isCurrent ? (
                  <span className="flex items-center gap-1.5 text-xs font-mono text-cyan-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Inference...</span>
                  </span>
                ) : (
                  <Circle className="h-3.5 w-3.5 text-neutral-600" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
