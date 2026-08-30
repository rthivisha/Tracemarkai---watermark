import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Sparkles, AlertCircle, FileSearch, ArrowRight } from 'lucide-react';
import { generateProceduralSample } from '../lib/sample-data';
import { RegisteredOwner } from '../types';

interface HeroUploadProps {
  onImageSelected: (file: File, buffer: ArrayBuffer, dataUrl: string) => void;
  isAnalyzing: boolean;
  registeredOwners: RegisteredOwner[];
}

export const HeroUpload: React.FC<HeroUploadProps> = ({
  onImageSelected,
  isAnalyzing,
  registeredOwners
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase()) && !file.name.match(/\.(png|jpe?g|webp)$/i)) {
      setErrorMsg('Unsupported format. Please upload PNG, JPG, JPEG, or WEBP.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('File too large. Maximum supported image size is 25MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const bufferReader = new FileReader();
      bufferReader.onload = (be) => {
        const buffer = be.target?.result as ArrayBuffer;
        onImageSelected(file, buffer, dataUrl);
      };
      bufferReader.readAsArrayBuffer(file);
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const loadSample = (sampleType: 'clean_watermarked' | 'crop_50' | 'compress_40' | 'blur_7' | 'unwatermarked') => {
    const owner = registeredOwners[0];
    const sample = generateProceduralSample(sampleType, owner);
    const file = new File([sample.blob], sample.fileName, { type: sample.blob.type });
    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target?.result as ArrayBuffer;
      onImageSelected(file, buffer, sample.dataUrl);
    };
    reader.readAsArrayBuffer(sample.blob);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-12 text-center" id="hero-upload-container">
      
      {/* Cinematic subtle atmospheric glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[600px] -translate-x-1/2 rounded-full bg-white/[0.02] blur-[140px]" />

      {/* Hero Title and Subtitle matching exact prompt structure */}
      <div className="mb-8 max-w-2xl space-y-3">
        <h1 className="text-2xl font-light uppercase tracking-[0.35em] text-white/90 sm:text-3xl">
          Digital Watermark
          <span className="block font-semibold tracking-[0.25em] text-white">Forensics</span>
        </h1>
        
        <p className="mx-auto max-w-md text-sm font-normal leading-relaxed text-white/50">
          Detect hidden ownership evidence from manipulated images using 8×8 DCT mid-frequency parity and neural CNN bit reconstruction.
        </p>
      </div>

      {/* Main Apple-style Interactive Upload Frame */}
      <div 
        id="upload-dropzone"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative flex w-full max-w-md cursor-pointer flex-col items-center justify-center rounded-2xl border transition-all duration-300 ${
          isDragOver
            ? 'scale-[1.01] border-cyan-400 bg-white/[0.06] shadow-[0_0_40px_rgba(255,255,255,0.08)]'
            : 'border-white/[0.1] bg-[#0a0a0a]/80 hover:border-white/[0.22] hover:bg-[#0e0e0e] shadow-[0_20px_60px_rgba(0,0,0,0.8)]'
        } p-10 backdrop-blur-xl`}
      >
        <input 
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFile(e.target.files[0]);
            }
          }}
        />

        {/* Upload Icon & Inner Target */}
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.1] bg-white/[0.03] text-neutral-300 transition-all duration-300 group-hover:scale-105 group-hover:border-white/[0.3] group-hover:text-white">
          <UploadCloud className="h-7 w-7 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </div>

        <div className="space-y-1 text-center">
          <div className="text-sm font-medium tracking-wide text-neutral-200 group-hover:text-white">
            Upload Image
          </div>
          <div className="text-xs text-white/40">
            Drag & Drop or <span className="text-cyan-400 underline underline-offset-4">Browse</span>
          </div>
        </div>

        {/* Format Badges */}
        <div className="mt-6 flex items-center gap-2 text-[11px] font-mono tracking-widest text-white/40">
          <span>PNG</span>
          <span className="text-white/20">•</span>
          <span>JPG</span>
          <span className="text-white/20">•</span>
          <span>JPEG</span>
          <span className="text-white/20">•</span>
          <span>WEBP</span>
        </div>

        {/* Subtle hover corner brackets */}
        <div className="pointer-events-none absolute inset-2 rounded-xl border border-white/[0.03] transition-colors group-hover:border-white/[0.08]" />
      </div>

      {errorMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Quick Test Benchmarks / Curated Samples */}
      <div className="mt-10 max-w-xl space-y-3" id="sample-presets">
        <div className="text-center text-xs font-mono uppercase tracking-[0.2em] text-white/40">
          Or test benchmark forensic cases
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            id="sample-clean"
            onClick={() => loadSample('clean_watermarked')}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0a0a0a] px-3.5 py-1.5 text-xs text-neutral-300 transition-all hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <span>Clean Watermarked</span>
          </button>

          <button
            id="sample-crop"
            onClick={() => loadSample('crop_50')}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0a0a0a] px-3.5 py-1.5 text-xs text-neutral-300 transition-all hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span>Crop 50% Attack</span>
          </button>

          <button
            id="sample-compress"
            onClick={() => loadSample('compress_40')}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0a0a0a] px-3.5 py-1.5 text-xs text-neutral-300 transition-all hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span>JPEG Q=40 Attack</span>
          </button>

          <button
            id="sample-blur"
            onClick={() => loadSample('blur_7')}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0a0a0a] px-3.5 py-1.5 text-xs text-neutral-300 transition-all hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            <span>Gaussian Blur k=7</span>
          </button>

          <button
            id="sample-unwatermarked"
            onClick={() => loadSample('unwatermarked')}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0a0a0a] px-3.5 py-1.5 text-xs text-neutral-300 transition-all hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-500" />
            <span>Unwatermarked Base</span>
          </button>
        </div>
      </div>

    </div>
  );
};
