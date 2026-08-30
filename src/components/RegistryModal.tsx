import React, { useState } from 'react';
import { Database, Plus, Search, UserCheck, ShieldCheck, Key, Copy, Check, Trash2, X } from 'lucide-react';
import { RegisteredOwner } from '../types';

interface RegistryModalProps {
  owners: RegisteredOwner[];
  onAddOwner: (owner: RegisteredOwner) => void;
  onDeleteOwner: (id: string) => void;
  onClose?: () => void;
}

export const RegistryModal: React.FC<RegistryModalProps> = ({
  owners,
  onAddOwner,
  onDeleteOwner,
  onClose
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [creatorName, setCreatorName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [assetName, setAssetName] = useState('');
  const [watermarkId, setWatermarkId] = useState(`WM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`);
  const [watermarkBits, setWatermarkBits] = useState(generateRandomBits());
  const [assetType, setAssetType] = useState('Digital Artwork');
  const [notes, setNotes] = useState('');

  function generateRandomBits(): string {
    let s = '';
    for (let i = 0; i < 64; i++) {
      s += Math.random() > 0.5 ? '1' : '0';
    }
    return s;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorName.trim() || !assetName.trim()) return;

    const newOwner: RegisteredOwner = {
      id: `owner-${Date.now()}`,
      creatorName: creatorName.trim(),
      organization: organization.trim() || 'Independent Creator',
      email: email.trim() || 'creator@domain.io',
      assetName: assetName.trim(),
      watermarkId: watermarkId.trim(),
      watermarkBits: watermarkBits.padEnd(64, '0').slice(0, 64),
      registrationDate: new Date().toISOString().split('T')[0],
      assetType,
      notes: notes.trim() || 'Registered via UI console'
    };

    onAddOwner(newOwner);
    setIsAdding(false);
    // Reset
    setCreatorName('');
    setOrganization('');
    setEmail('');
    setAssetName('');
    setWatermarkId(`WM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`);
    setWatermarkBits(generateRandomBits());
    setNotes('');
  };

  const copyBits = (bits: string, id: string) => {
    navigator.clipboard.writeText(bits);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredOwners = owners.filter(o =>
    o.creatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.assetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.watermarkId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.organization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8" id="registry-view">
      
      {/* Top Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold uppercase tracking-wider text-white">
              Ownership Registry
            </h1>
            <span className="rounded-full bg-white/[0.06] border border-white/[0.1] px-2 py-0.5 text-xs font-mono text-white/80">
              {owners.length} Registered Records
            </span>
          </div>
          <p className="mt-1 text-xs text-white/50">
            Cryptographic ground-truth ledger linking 64-bit watermark signatures to registered creator credentials.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          id="btn-register-new-asset"
          className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-medium text-black transition-all hover:bg-neutral-200 active:scale-95 shadow-lg"
        >
          <Plus className="h-4 w-4" />
          <span>{isAdding ? 'Cancel' : 'Register New Asset'}</span>
        </button>
      </div>

      {/* Add New Asset Form */}
      {isAdding && (
        <form onSubmit={handleSave} className="mb-8 rounded-2xl border border-white/[0.1] bg-[#0a0a0a] p-6 shadow-2xl backdrop-blur-2xl">
          <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Register Asset & Issue Watermark Identifier
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-mono text-white/50 mb-1">Creator / Author Name *</label>
              <input
                type="text"
                required
                value={creatorName}
                onChange={e => setCreatorName(e.target.value)}
                placeholder="e.g. R THIVISHA"
                className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-white/50 mb-1">Organization / Studio</label>
              <input
                type="text"
                value={organization}
                onChange={e => setOrganization(e.target.value)}
                placeholder="e.g. Neural Research Labs"
                className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-white/50 mb-1">Contact Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="author@domain.io"
                className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-white/50 mb-1">Asset Title *</label>
              <input
                type="text"
                required
                value={assetName}
                onChange={e => setAssetName(e.target.value)}
                placeholder="e.g. Cyber_Aesthetics_01"
                className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-white/50 mb-1">Watermark ID</label>
              <input
                type="text"
                value={watermarkId}
                onChange={e => setWatermarkId(e.target.value)}
                className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs font-mono text-cyan-300 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-white/50 mb-1">Asset Category</label>
              <select
                value={assetType}
                onChange={e => setAssetType(e.target.value)}
                className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs text-white/90 focus:border-cyan-500 focus:outline-none"
              >
                <option value="Digital Artwork">Digital Artwork</option>
                <option value="Photography">Photography</option>
                <option value="3D Render">3D Render</option>
                <option value="Proprietary Dataset">Proprietary Dataset</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-mono text-white/50">64-Bit Payload Pattern</label>
              <button
                type="button"
                onClick={() => setWatermarkBits(generateRandomBits())}
                className="text-[11px] font-mono text-cyan-300 hover:underline"
              >
                Generate Random Payload
              </button>
            </div>
            <input
              type="text"
              value={watermarkBits}
              onChange={e => setWatermarkBits(e.target.value.replace(/[^01]/g, '').slice(0, 64))}
              maxLength={64}
              className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 font-mono text-xs text-cyan-200 focus:border-cyan-500 focus:outline-none tracking-widest"
            />
            <div className="mt-1 text-[10px] font-mono text-white/40">
              Length: {watermarkBits.length}/64 bits
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="rounded-xl border border-white/[0.08] px-4 py-2 text-xs text-white/60 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-neutral-200"
            >
              Save Record
            </button>
          </div>
        </form>
      )}

      {/* Search & List */}
      <div className="mb-6 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by creator, asset, watermark ID, or studio..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#0a0a0a] py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-neutral-600 focus:border-white/[0.2] focus:outline-none"
          />
        </div>
      </div>

      {/* Owners Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredOwners.map(owner => (
          <div
            key={owner.id}
            className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-5 shadow-lg backdrop-blur-xl transition-all hover:border-white/[0.18]"
          >
            <div>
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">{owner.creatorName}</span>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-white/60">
                      {owner.watermarkId}
                    </span>
                  </div>
                  <div className="text-xs text-white/40">{owner.organization}</div>
                </div>

                <button
                  onClick={() => onDeleteOwner(owner.id)}
                  className="opacity-0 transition-opacity group-hover:opacity-100 p-1 text-white/30 hover:text-rose-400"
                  title="Remove record"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="my-3 rounded-lg border border-white/[0.06] bg-[#050505] p-3 font-mono text-xs">
                <div className="flex items-center justify-between text-[10px] text-white/40 mb-1">
                  <span>64-Bit Signature</span>
                  <button
                    onClick={() => copyBits(owner.watermarkBits, owner.id)}
                    className="flex items-center gap-1 text-cyan-300 hover:underline"
                  >
                    {copiedId === owner.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3 text-white/40" />}
                    <span>{copiedId === owner.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="break-all tracking-wider text-cyan-300 text-[11px]">
                  {owner.watermarkBits}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-white/50">
                <div>
                  <span className="text-[10px] font-mono uppercase text-white/40">Asset Title</span>
                  <div className="font-medium text-white/90 truncate">{owner.assetName}</div>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-white/40">Registered Date</span>
                  <div className="font-mono text-white/90">{owner.registrationDate}</div>
                </div>
              </div>
            </div>

            {owner.notes && (
              <div className="mt-3 border-t border-white/[0.06] pt-2 text-[11px] text-white/40">
                {owner.notes}
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
