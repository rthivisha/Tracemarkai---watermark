import React, { useState } from 'react';
import { Sparkles, Bot, RefreshCw, CheckCircle2, Copy, Check } from 'lucide-react';
import { ForensicReportData } from '../types';

interface GeminiExplanationProps {
  report: ForensicReportData;
}

export const GeminiExplanation: React.FC<GeminiExplanationProps> = ({ report }) => {
  const [explanation, setExplanation] = useState<string>(report.technicalExplanation);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateGeminiAnalysis = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: report.caseId,
          confidence: report.overallConfidence,
          agreement: report.agreement,
          status: report.watermark.status,
          ownershipStatus: report.ownership.status,
          ownerName: report.ownership.matchedOwner?.creatorName || 'None',
          assetName: report.ownership.matchedOwner?.assetName || 'None',
          matchPercentage: report.ownership.matchPercentage,
          manipulations: report.manipulationIndicators.filter(m => m.detected).map(m => m.label)
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.explanation) {
          setExplanation(data.explanation);
        }
      }
    } catch (e) {
      console.warn('Gemini API call fallback to deterministic synthesis', e);
    } finally {
      setIsLoading(false);
    }
  };

  const copyText = () => {
    navigator.clipboard.writeText(explanation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-6 shadow-2xl backdrop-blur-2xl" id="gemini-explanation-card">
      
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-white">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              AI Forensic Intelligence Summary
            </h3>
            <p className="text-xs text-white/50">
              Natural-language synthesis of statistical forensic evidence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={generateGeminiAnalysis}
            disabled={isLoading}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white transition-all hover:bg-white/[0.08] active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Synthesizing...' : 'Re-synthesize with Gemini'}</span>
          </button>

          <button
            onClick={copyText}
            className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-2 text-white/50 transition-all hover:bg-white/[0.08] hover:text-white"
            title="Copy explanation"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-5 font-mono text-xs leading-relaxed text-white/80 shadow-inner">
        <p className="whitespace-pre-line">
          {explanation}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-white/40">
        <span>Deterministic ML Forensic Output Grounded</span>
        <span>Model: Gemini 2.5 Flash Forensic Assistant</span>
      </div>

    </div>
  );
};
