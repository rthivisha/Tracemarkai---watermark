import React from 'react';
import { ShieldCheck, UserCheck, AlertCircle, Building2, Mail, Hash, Calendar, Tag, ShieldAlert } from 'lucide-react';
import { OwnershipStatus, RegisteredOwner } from '../types';

interface OwnershipResultProps {
  status: OwnershipStatus;
  matchedOwner: RegisteredOwner | null;
  matchPercentage: number;
  hammingDistance: number;
  watermarkId: string | null;
}

export const OwnershipResult: React.FC<OwnershipResultProps> = ({
  status,
  matchedOwner,
  matchPercentage,
  hammingDistance,
  watermarkId
}) => {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-6 shadow-2xl backdrop-blur-2xl" id="ownership-verification-card">
      
      {/* Header with Status Pill */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
            status === 'VERIFIED'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : status === 'POSSIBLE_MATCH'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
              : 'border-white/[0.1] bg-white/[0.04] text-white/40'
          }`}>
            {status === 'VERIFIED' ? <ShieldCheck className="h-4.5 w-4.5" /> : status === 'POSSIBLE_MATCH' ? <ShieldAlert className="h-4.5 w-4.5" /> : <AlertCircle className="h-4.5 w-4.5" />}
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Ownership Verification
            </h3>
            <p className="text-xs text-white/50">
              Cryptographic matching against registered copyright repository
            </p>
          </div>
        </div>

        {/* Verification Status Pill */}
        <div className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-mono font-semibold tracking-wider ${
          status === 'VERIFIED'
            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
            : status === 'POSSIBLE_MATCH'
            ? 'border-amber-500/40 bg-amber-500/15 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
            : 'border-white/[0.1] bg-white/[0.03] text-white/40'
        }`}>
          <span className={`h-2 w-2 rounded-full ${
            status === 'VERIFIED' ? 'bg-emerald-400' : status === 'POSSIBLE_MATCH' ? 'bg-amber-400' : 'bg-neutral-600'
          }`} />
          <span>
            {status === 'VERIFIED' ? 'OWNERSHIP VERIFIED' : status === 'POSSIBLE_MATCH' ? 'POSSIBLE OWNERSHIP MATCH' : 'NO REGISTERED MATCH'}
          </span>
        </div>
      </div>

      {matchedOwner ? (
        <div className="space-y-6">
          
          {/* Match stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-4 text-center">
              <div className="text-[10px] font-mono uppercase text-white/40">Match Concordance</div>
              <div className="mt-1 text-xl font-bold font-mono text-emerald-400">
                {matchPercentage}%
              </div>
              <div className="mt-0.5 text-[10px] text-white/40">64-Bit Binary Bitstream</div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-4 text-center">
              <div className="text-[10px] font-mono uppercase text-white/40">Hamming Distance</div>
              <div className="mt-1 text-xl font-bold font-mono text-cyan-300">
                {hammingDistance} <span className="text-xs font-normal text-white/40">/ 64 bits</span>
              </div>
              <div className="mt-0.5 text-[10px] text-white/40">Bit Difference Count</div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#050505] p-4 text-center">
              <div className="text-[10px] font-mono uppercase text-white/40">Watermark ID</div>
              <div className="mt-1 text-base font-semibold font-mono text-white/90">
                {matchedOwner.watermarkId}
              </div>
              <div className="mt-0.5 text-[10px] text-white/40">Registry Reference</div>
            </div>
          </div>

          {/* Owner Details Card */}
          <div className="rounded-xl border border-white/[0.08] bg-[#050505] p-5">
            <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                Registered Creator Dossier
              </div>
              <span className="text-[11px] font-mono text-white/40">
                Reg: {matchedOwner.registrationDate}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-white/[0.04] p-2 text-white/50">
                  <UserCheck className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-[11px] text-white/40">Author / Creator</div>
                  <div className="text-sm font-semibold text-white">{matchedOwner.creatorName}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-white/[0.04] p-2 text-white/50">
                  <Building2 className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-[11px] text-white/40">Organization</div>
                  <div className="text-sm font-semibold text-white">{matchedOwner.organization}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-white/[0.04] p-2 text-white/50">
                  <Tag className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-[11px] text-white/40">Registered Asset Name</div>
                  <div className="text-sm font-semibold text-white">{matchedOwner.assetName}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-white/[0.04] p-2 text-white/50">
                  <Mail className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-[11px] text-white/40">Verified Contact</div>
                  <div className="text-sm font-semibold text-white">{matchedOwner.email}</div>
                </div>
              </div>
            </div>

            {matchedOwner.notes && (
              <div className="mt-4 rounded-lg bg-white/[0.02] p-3 text-xs text-white/50">
                <span className="font-mono text-white/80">Registry Note:</span> {matchedOwner.notes}
              </div>
            )}
          </div>

        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.04] bg-[#050505] p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-neutral-600" />
          <div className="mt-3 text-sm font-medium text-white/80">
            No Exact Registered Match in Database
          </div>
          <p className="mx-auto mt-1 max-w-md text-xs text-white/40">
            The extracted 64-bit watermark bits do not correspond to any known asset in the registry with &gt;75% similarity.
          </p>
        </div>
      )}

      {/* Mandatory Technical Disclaimer */}
      <div className="mt-6 border-t border-white/[0.06] pt-3 text-center text-[11px] text-white/40">
        Note: This analysis constitutes technical ownership evidence generated via signal processing and does not independently establish legal copyright title.
      </div>

    </div>
  );
};
