import React, { useState } from 'react';
import { GitCompare, Cpu, Binary, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

interface ExtractionComparisonProps {
  rawBits: string;
  rawConfidence: number;
  validBlocks: number;
  cnnBits: string;
  cnnConfidence: number;
  agreement: number;
}

export const ExtractionComparison: React.FC<ExtractionComparisonProps> = ({
  rawBits,
  rawConfidence,
  validBlocks,
  cnnBits,
  cnnConfidence,
  agreement
}) => {
  const [showDiffOnly, setShowDiffOnly] = useState(false);

  // Compute matching and divergent bit positions
  const bitComparisons = [];
  for (let i = 0; i < 64; i++) {
    const raw = rawBits[i] || '0';
    const cnn = cnnBits[i] || '0';
    bitComparisons.push({
      index: i,
      raw,
      cnn,
      match: raw === cnn
    });
  }

  const mismatchCount = bitComparisons.filter(b => !b.match).length;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-6 shadow-2xl backdrop-blur-2xl" id="extraction-comparison-card">
      
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-white">
            <GitCompare className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Extraction Pipeline Concordance
            </h3>
            <p className="text-xs text-white/50">
              Traditional DCT Parity Baseline vs AI-Assisted Neural CNN Inference
            </p>
          </div>
        </div>

        {/* Agreement metric badge */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase text-white/40">Pipeline Agreement</div>
            <div className="text-sm font-bold font-mono text-cyan-300">
              {agreement}%
            </div>
          </div>

          <button
            onClick={() => setShowDiffOnly(!showDiffOnly)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-mono transition-all ${
              showDiffOnly
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-white/[0.08] bg-white/[0.03] text-white/50 hover:text-white'
            }`}
          >
            {showDiffOnly ? `Showing ${mismatchCount} Diff Bits` : 'Filter Divergent Bits'}
          </button>
        </div>
      </div>

      {/* Side by Side Comparison Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        
        {/* Raw DCT Baseline Card */}
        <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-5 shadow-inner">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Binary className="h-4 w-4 text-white/50" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
                Traditional DCT Baseline
              </span>
            </div>
            <span className="rounded bg-white/[0.05] px-2 py-0.5 text-[11px] font-mono text-white/80">
              {rawConfidence}% Consistency
            </span>
          </div>

          <p className="mb-4 text-xs leading-relaxed text-white/50">
            Extracts mid-frequency coefficient parity at DCT [3,4] with spatial majority voting. Vulnerable to high-frequency quantization noise.
          </p>

          <div className="rounded-lg border border-white/[0.04] bg-black/60 p-3 font-mono text-xs tracking-wider text-white/80">
            <div className="break-all">
              {rawBits}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-white/40">
            <span>Evaluated: {validBlocks} Blocks</span>
            <span>Alpha: 6.0</span>
          </div>
        </div>

        {/* AI CNN Extraction Card */}
        <div className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-white/[0.04] to-[#050505] p-5 shadow-inner">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-cyan-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-200">
                AI Neural CNN Extraction
              </span>
            </div>
            <span className="rounded border border-cyan-500/30 bg-cyan-500/15 px-2 py-0.5 text-[11px] font-mono text-cyan-300">
              {cnnConfidence}% Confidence
            </span>
          </div>

          <p className="mb-4 text-xs leading-relaxed text-white/50">
            Trained 8×8 convolutional network filtering distortion residuals, restoring damaged bit votes under cropping, compression, and blur.
          </p>

          <div className="rounded-lg border border-cyan-500/20 bg-black/60 p-3 font-mono text-xs tracking-wider text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.08)]">
            <div className="break-all">
              {cnnBits}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-cyan-400/80">
            <span>Model: Conv2D-Keras-Patch</span>
            <span>Sigmoid Aggregation</span>
          </div>
        </div>

      </div>

      {/* Bit-by-Bit Concordance Strip */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs font-mono text-white/40">
          <span>Bit-by-Bit Parity Map (Indices 0–63)</span>
          <span className="text-white/40">
            {64 - mismatchCount} Concordant / {mismatchCount} Divergent
          </span>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-white/[0.06] bg-[#050505] p-2.5">
          {bitComparisons
            .filter(b => (!showDiffOnly || !b.match))
            .map(b => (
              <div
                key={b.index}
                title={`Bit #${b.index}: Raw='${b.raw}' | CNN='${b.cnn}' ${b.match ? '(Concordant)' : '(CNN Rectified)'}`}
                className={`flex h-6 w-6 items-center justify-center rounded text-[10px] font-mono transition-all ${
                  b.match
                    ? 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                    : 'border border-amber-500/40 bg-amber-500/20 font-bold text-amber-200 animate-pulse'
                }`}
              >
                {b.index}
              </div>
            ))}
        </div>
      </div>

    </div>
  );
};
