import React, { useState } from 'react';
import { Copy, Check, Binary, Cpu, Info, ShieldCheck } from 'lucide-react';
import { WatermarkStatus } from '../types';

interface WatermarkEvidencePanelProps {
  bits: string;
  matrix: number[][];
  bitConfidences: number[];
  status: WatermarkStatus;
  overallConfidence: number;
}

export const WatermarkEvidencePanel: React.FC<WatermarkEvidencePanelProps> = ({
  bits,
  matrix,
  bitConfidences,
  status,
  overallConfidence
}) => {
  const [copied, setCopied] = useState(false);
  const [hoveredBit, setHoveredBit] = useState<{ index: number; bit: number; conf: number; row: number; col: number } | null>(null);

  const copyBits = () => {
    navigator.clipboard.writeText(bits);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const onesCount = bits.split('').filter(b => b === '1').length;
  const zerosCount = bits.length - onesCount;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-6 shadow-2xl backdrop-blur-2xl" id="watermark-evidence-panel">
      
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-white">
            <Binary className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Recovered Watermark Evidence
            </h3>
            <p className="text-xs text-white/50">
              64-Bit Cryptographic Identifier Matrix
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] uppercase font-mono tracking-wider text-white/40">
              Recovery Confidence
            </div>
            <div className="text-sm font-semibold font-mono text-cyan-300">
              {overallConfidence}%
            </div>
          </div>

          <button
            onClick={copyBits}
            id="btn-copy-watermark-bits"
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/80 transition-all hover:bg-white/[0.08] hover:text-white active:scale-95"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-white/40" />}
            <span>{copied ? 'Copied' : 'Copy 64-Bits'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* 8x8 Visual Forensic Matrix */}
        <div className="flex flex-col items-center justify-center lg:col-span-6">
          <div className="mb-2 flex w-full items-center justify-between text-xs font-mono text-white/50">
            <span>8×8 Binary Spatial Matrix</span>
            <span className="text-white/30">Hover bit for confidence</span>
          </div>

          <div className="relative rounded-xl border border-white/[0.08] bg-[#050505] p-3 shadow-inner">
            <div className="grid grid-cols-8 gap-1.5">
              {matrix.map((row, rIdx) =>
                row.map((bit, cIdx) => {
                  const flatIdx = rIdx * 8 + cIdx;
                  const conf = bitConfidences[flatIdx] || 0;
                  const isOne = bit === 1;

                  return (
                    <div
                      key={flatIdx}
                      onMouseEnter={() => setHoveredBit({ index: flatIdx, bit, conf, row: rIdx, col: cIdx })}
                      onMouseLeave={() => setHoveredBit(null)}
                      className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg font-mono text-xs font-semibold transition-all duration-200 ${
                        isOne
                          ? 'border border-cyan-400/40 bg-cyan-500/20 text-cyan-200 shadow-[0_0_8px_rgba(6,182,212,0.15)] hover:border-cyan-300 hover:bg-cyan-400/30'
                          : 'border border-white/[0.08] bg-white/[0.03] text-white/40 hover:border-white/[0.2] hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>{bit}</span>
                      
                      {/* Subtle confidence indicator dot */}
                      <span 
                        className={`absolute bottom-0.5 right-0.5 h-1 w-1 rounded-full ${
                          conf > 80 ? 'bg-emerald-400' : conf > 50 ? 'bg-cyan-400' : 'bg-amber-400'
                        }`} 
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Matrix Hover Readout */}
          <div className="mt-3 flex h-6 w-full items-center justify-between px-2 text-[11px] font-mono text-white/50">
            {hoveredBit ? (
              <>
                <span className="text-cyan-300">
                  Bit [{hoveredBit.row},{hoveredBit.col}] • Index #{hoveredBit.index}
                </span>
                <span className="text-white/80">
                  Value: <strong className="text-white">{hoveredBit.bit}</strong> • Certainty: <strong className="text-cyan-300">{hoveredBit.conf}%</strong>
                </span>
              </>
            ) : (
              <span className="text-white/40">
                Parity distribution: {onesCount} ones (1) / {zerosCount} zeros (0)
              </span>
            )}
          </div>
        </div>

        {/* 64-bit Sequence & Details */}
        <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
          <div>
            <div className="mb-2 text-xs font-mono uppercase tracking-wider text-white/50">
              Continuous 64-Bit Sequence
            </div>
            
            <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#050505] p-3.5 font-mono text-xs leading-relaxed text-cyan-200 shadow-inner">
              <div className="break-all tracking-widest selection:bg-cyan-500/30">
                {bits.match(/.{1,8}/g)?.map((chunk, idx) => (
                  <span key={idx} className="mr-2 inline-block rounded bg-white/[0.04] px-1 py-0.5 text-white/90 hover:text-cyan-300">
                    {chunk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Forensic Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-3">
              <div className="text-[10px] uppercase font-mono text-white/40">Status</div>
              <div className="mt-1 text-xs font-semibold text-white/90">
                {status.replace(/_/g, ' ')}
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-3">
              <div className="text-[10px] uppercase font-mono text-white/40">Payload Capacity</div>
              <div className="mt-1 text-xs font-semibold text-white/90">
                64 Bits (8 Bytes)
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-3">
              <div className="text-[10px] uppercase font-mono text-white/40">Redundancy Density</div>
              <div className="mt-1 text-xs font-semibold text-white/90">
                Repeated Across 8×8 Grid
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-3">
              <div className="text-[10px] uppercase font-mono text-white/40">Subcarrier Freq</div>
              <div className="mt-1 text-xs font-semibold text-white/90">
                DCT [3, 4] Mid-Band
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
