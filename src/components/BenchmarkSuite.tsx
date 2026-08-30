import React, { useState } from 'react';
import { BarChart3, ShieldCheck, Zap, Layers, AlertCircle, ArrowUpRight } from 'lucide-react';
import { BENCHMARK_EVALUATION_DATA } from '../lib/sample-data';
import { BenchmarkResult } from '../types';

export const BenchmarkSuite: React.FC = () => {
  const [selectedAttackType, setSelectedAttackType] = useState<string>('all');

  const filteredData = BENCHMARK_EVALUATION_DATA.filter(item => {
    if (selectedAttackType === 'all') return true;
    return item.attackType === selectedAttackType;
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8" id="benchmark-dashboard">
      
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold uppercase tracking-wider text-white">
              Model Benchmark & Attack Evaluation
            </h1>
            <span className="rounded-full bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-xs font-mono text-white/80">
              DIV2K Dataset Test Bed
            </span>
          </div>
          <p className="mt-1 text-xs text-white/50">
            Empirical evaluation comparing traditional Mid-Frequency DCT parity against Convolutional Neural Network (CNN) bit recovery under image attacks.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#0a0a0a] p-1 text-xs">
          <button
            onClick={() => setSelectedAttackType('all')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              selectedAttackType === 'all' ? 'bg-white/[0.12] text-white' : 'text-white/40 hover:text-white/80'
            }`}
          >
            All Attacks
          </button>
          <button
            onClick={() => setSelectedAttackType('crop')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              selectedAttackType === 'crop' ? 'bg-amber-500/20 text-amber-300' : 'text-white/40 hover:text-white/80'
            }`}
          >
            Crop
          </button>
          <button
            onClick={() => setSelectedAttackType('compress')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              selectedAttackType === 'compress' ? 'bg-cyan-500/20 text-cyan-300' : 'text-white/40 hover:text-white/80'
            }`}
          >
            JPEG Compress
          </button>
          <button
            onClick={() => setSelectedAttackType('blur')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              selectedAttackType === 'blur' ? 'bg-violet-500/20 text-violet-300' : 'text-white/40 hover:text-white/80'
            }`}
          >
            Blur
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-5 shadow-2xl backdrop-blur-2xl">
          <div className="text-[11px] font-mono uppercase text-white/40">Baseline Model</div>
          <div className="mt-1 text-base font-semibold text-white/90">Raw DCT-II Parity</div>
          <p className="mt-1 text-xs text-white/50">
            Average recovery accuracy across severe attacks: <span className="font-mono text-white/80">77.3%</span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-5 shadow-2xl backdrop-blur-2xl">
          <div className="text-[11px] font-mono uppercase text-cyan-300">AI Enhancement</div>
          <div className="mt-1 text-base font-semibold text-white/90">Keras Patch CNN (8×8×1)</div>
          <p className="mt-1 text-xs text-white/50">
            Average recovery accuracy across severe attacks: <span className="font-mono font-bold text-cyan-300">93.8%</span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-5 shadow-2xl backdrop-blur-2xl">
          <div className="text-[11px] font-mono uppercase text-emerald-400">Net Improvement</div>
          <div className="mt-1 text-base font-semibold text-emerald-300">+16.5% Recovery Gain</div>
          <p className="mt-1 text-xs text-white/50">
            Substantial resilience gain under severe 50% cropping and heavy Q=10 compression.
          </p>
        </div>
      </div>

      {/* Benchmark Matrix Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 shadow-2xl backdrop-blur-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-mono uppercase text-white/40">
              <tr>
                <th className="px-6 py-4">Attack Scenario</th>
                <th className="px-6 py-4">Severity</th>
                <th className="px-6 py-4">Raw DCT Accuracy</th>
                <th className="px-6 py-4">CNN Accuracy</th>
                <th className="px-6 py-4">AI Recovery Gain</th>
                <th className="px-6 py-4 text-right">Blocks Evaluated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] text-white/80 font-mono">
              {filteredData.map((row, idx) => {
                const gain = row.cnnAccuracy - row.rawDctAccuracy;

                return (
                  <tr key={idx} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-6 py-4 font-sans font-medium text-white">
                      {row.attackName}
                    </td>

                    <td className="px-6 py-4 text-white/50">
                      <span className="rounded bg-white/[0.05] px-2 py-0.5 text-[11px]">
                        {row.severity}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className={row.rawDctAccuracy >= 90 ? 'text-emerald-400' : row.rawDctAccuracy >= 75 ? 'text-amber-400' : 'text-rose-400'}>
                        {row.rawDctAccuracy.toFixed(1)}%
                      </span>
                    </td>

                    <td className="px-6 py-4 font-bold text-cyan-300">
                      {row.cnnAccuracy.toFixed(1)}%
                    </td>

                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 font-semibold ${gain > 0 ? 'text-emerald-400' : 'text-white/40'}`}>
                        {gain > 0 ? `+${gain.toFixed(1)}%` : '0.0%'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right text-white/40">
                      {row.blocksEvaluated.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
