import React, { useState } from 'react';
import { History, Search, FileText, Filter, CheckCircle2, AlertTriangle, ShieldCheck, Download, Trash2 } from 'lucide-react';
import { ForensicReportData } from '../types';

interface CaseHistoryModalProps {
  cases: ForensicReportData[];
  onSelectCase: (caseItem: ForensicReportData) => void;
  onClearHistory: () => void;
}

export const CaseHistoryModal: React.FC<CaseHistoryModalProps> = ({
  cases,
  onSelectCase,
  onClearHistory
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.imageMetadata.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.ownership.matchedOwner?.creatorName.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (c.ownership.watermarkId?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

    if (statusFilter === 'all') return matchesSearch;
    if (statusFilter === 'VERIFIED') return matchesSearch && c.ownership.status === 'VERIFIED';
    if (statusFilter === 'POSSIBLE_MATCH') return matchesSearch && c.ownership.status === 'POSSIBLE_MATCH';
    if (statusFilter === 'NOT_RECOGNIZED') return matchesSearch && c.watermark.status === 'NOT_RECOGNIZED';
    return matchesSearch;
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8" id="case-archive-view">
      
      {/* Top Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold uppercase tracking-wider text-white">
              Forensic Case Archive
            </h1>
            <span className="rounded-full bg-white/[0.06] border border-white/[0.1] px-2.5 py-0.5 text-xs font-mono text-white/80">
              {cases.length} Logged Cases
            </span>
          </div>
          <p className="mt-1 text-xs text-white/50">
            Historical digital forensic examinations, SHA-256 integrity digests, and ownership verdicts.
          </p>
        </div>

        {cases.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-white/60 transition-all hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Purge Archive</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by Case ID, file name, creator, or watermark ID..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#0a0a0a] py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-neutral-600 focus:border-white/[0.2] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0a0a0a] p-1 text-xs">
          <button
            onClick={() => setStatusFilter('all')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              statusFilter === 'all' ? 'bg-white/[0.12] text-white' : 'text-white/40 hover:text-white/80'
            }`}
          >
            All Cases
          </button>
          <button
            onClick={() => setStatusFilter('VERIFIED')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              statusFilter === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-300' : 'text-white/40 hover:text-white/80'
            }`}
          >
            Verified
          </button>
          <button
            onClick={() => setStatusFilter('POSSIBLE_MATCH')}
            className={`rounded-lg px-3 py-1.5 transition-all ${
              statusFilter === 'POSSIBLE_MATCH' ? 'bg-amber-500/20 text-amber-300' : 'text-white/40 hover:text-white/80'
            }`}
          >
            Partial Match
          </button>
        </div>
      </div>

      {/* Cases Table */}
      {filteredCases.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 shadow-2xl backdrop-blur-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-mono uppercase text-white/40">
                <tr>
                  <th className="px-6 py-3.5">Case ID</th>
                  <th className="px-6 py-3.5">Source Image</th>
                  <th className="px-6 py-3.5">Confidence</th>
                  <th className="px-6 py-3.5">Concordance</th>
                  <th className="px-6 py-3.5">Ownership Match</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-white/80">
                {filteredCases.map((c) => (
                  <tr
                    key={c.caseId}
                    className="group cursor-pointer transition-colors hover:bg-white/[0.02]"
                    onClick={() => onSelectCase(c)}
                  >
                    <td className="px-6 py-4 font-mono font-semibold text-cyan-300">
                      {c.caseId}
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-medium text-white truncate max-w-[180px]">
                        {c.imageMetadata.fileName}
                      </div>
                      <div className="text-[10px] font-mono text-white/40">
                        {c.imageMetadata.width}×{c.imageMetadata.height}px • {c.imageMetadata.uploadedAt}
                      </div>
                    </td>

                    <td className="px-6 py-4 font-mono">
                      <span className={`font-semibold ${
                        c.overallConfidence >= 85 ? 'text-emerald-400' : c.overallConfidence >= 70 ? 'text-cyan-400' : 'text-amber-400'
                      }`}>
                        {c.overallConfidence}%
                      </span>
                      <div className="text-[10px] text-white/40">{c.confidenceTier}</div>
                    </td>

                    <td className="px-6 py-4 font-mono text-white/70">
                      {c.agreement}%
                    </td>

                    <td className="px-6 py-4">
                      {c.ownership.matchedOwner ? (
                        <div>
                          <div className="font-semibold text-white/90">
                            {c.ownership.matchedOwner.creatorName}
                          </div>
                          <div className="text-[10px] font-mono text-cyan-300">
                            {c.ownership.watermarkId} ({c.ownership.matchPercentage}%)
                          </div>
                        </div>
                      ) : (
                        <span className="text-white/40 font-mono">Unregistered</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-medium ${
                        c.ownership.status === 'VERIFIED'
                          ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : c.ownership.status === 'POSSIBLE_MATCH'
                          ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                          : 'border border-white/[0.08] bg-white/[0.02] text-white/40'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          c.ownership.status === 'VERIFIED' ? 'bg-emerald-400' : c.ownership.status === 'POSSIBLE_MATCH' ? 'bg-amber-400' : 'bg-neutral-600'
                        }`} />
                        <span>{c.ownership.status}</span>
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCase(c);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-white/80 transition-all hover:bg-white/[0.08] hover:text-white"
                      >
                        <FileText className="h-3 w-3 text-white/60" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.06] bg-[#0a0a0a]/50 p-12 text-center">
          <History className="mx-auto h-8 w-8 text-neutral-600" />
          <div className="mt-3 text-sm font-medium text-white/80">No Forensic Cases Found</div>
          <p className="mt-1 text-xs text-white/40">
            Upload and analyze images to build your persistent forensic case archive.
          </p>
        </div>
      )}

    </div>
  );
};
