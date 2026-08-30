import React, { useState, useRef, useEffect } from 'react';
import { Download, UploadCloud, Sparkles, ArrowRight, Image as ImageIcon, AlertCircle, RefreshCw, X, CheckCircle2 } from 'lucide-react';
import { embedWatermarkInCanvas } from '../lib/forensic-engine';
import { RegisteredOwner } from '../types';

interface WatermarkEmbedderProps {
  registeredOwners: RegisteredOwner[];
  onEmbedAndAnalyze: (file: File, buffer: ArrayBuffer, dataUrl: string) => void;
}

interface ImageFileInfo {
  name: string;
  size: number;
  width: number;
  height: number;
}

export const WatermarkEmbedder: React.FC<WatermarkEmbedderProps> = ({
  registeredOwners,
  onEmbedAndAnalyze
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<ImageFileInfo | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>(registeredOwners[0]?.id || '');
  const [customBits, setCustomBits] = useState<string>(registeredOwners[0]?.watermarkBits || '');
  const [alpha, setAlpha] = useState<number>(6.0);
  const [watermarkedUrl, setWatermarkedUrl] = useState<string | null>(null);
  const [psnr, setPsnr] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedOwner = registeredOwners.find(o => o.id === selectedOwnerId) || registeredOwners[0];

  const processImageFile = (file: File) => {
    setErrorMsg(null);
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/bmp'];
    if (!validTypes.includes(file.type.toLowerCase()) && !file.name.match(/\.(png|jpe?g|webp|bmp)$/i)) {
      setErrorMsg('Unsupported format. Please upload PNG, JPG, JPEG, or WEBP.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('File too large. Maximum supported image size is 25MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        setFileInfo({
          name: file.name,
          size: file.size,
          width: img.width,
          height: img.height
        });
        setSourceImage(url);
        setWatermarkedUrl(null);
        setPsnr(null);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  // Clipboard paste support
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.items) {
        for (let i = 0; i < e.clipboardData.items.length; i++) {
          const item = e.clipboardData.items[i];
          if (item.type.indexOf('image') !== -1) {
            const file = item.getAsFile();
            if (file) processImageFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const loadSampleBaseImage = (type: 'cyber' | 'landscape' | 'portrait') => {
    setErrorMsg(null);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    if (type === 'cyber') {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#0a0f1d');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#082f49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      
      // Cyber geometric grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(256, 256, 90, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'landscape') {
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.6, '#334155');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(0, 512);
      ctx.lineTo(160, 260);
      ctx.lineTo(320, 512);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(200, 512);
      ctx.lineTo(380, 200);
      ctx.lineTo(512, 512);
      ctx.fill();
    } else {
      const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 260);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.7, '#0369a1');
      grad.addColorStop(1, '#082f49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(256 + Math.cos(i) * 100, 256 + Math.sin(i) * 100, 40, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const dataUrl = canvas.toDataURL('image/png');
    setSourceImage(dataUrl);
    setFileInfo({
      name: `preset_${type}_512x512.png`,
      size: 48000,
      width: 512,
      height: 512
    });
    setWatermarkedUrl(null);
    setPsnr(null);
  };

  const handleEmbed = () => {
    if (!sourceImage) return;
    setIsProcessing(true);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = sourceImage;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);

      const targetBits = customBits.length === 64 ? customBits : (selectedOwner?.watermarkBits || customBits.padEnd(64, '0').slice(0, 64));

      // Embed watermark
      const resultCanvas = embedWatermarkInCanvas(canvas, targetBits, alpha);
      const outUrl = resultCanvas.toDataURL('image/png');
      setWatermarkedUrl(outUrl);

      // Estimate PSNR (Peak Signal to Noise Ratio)
      const origData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const outData = resultCanvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
      let mse = 0;
      for (let i = 0; i < origData.length; i += 4) {
        const dr = origData[i] - outData[i];
        const dg = origData[i + 1] - outData[i + 1];
        const db = origData[i + 2] - outData[i + 2];
        mse += (dr * dr + dg * dg + db * db) / 3;
      }
      mse /= (canvas.width * canvas.height);
      const calculatedPsnr = mse > 0 ? 10 * Math.log10((255 * 255) / mse) : 99.9;
      setPsnr(Math.round(calculatedPsnr * 10) / 10);
      setIsProcessing(false);
    };
  };

  const handleDownload = () => {
    if (!watermarkedUrl) return;
    const a = document.createElement('a');
    a.href = watermarkedUrl;
    a.download = `watermarked_${selectedOwner?.watermarkId || 'payload'}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleLaunchAnalysis = () => {
    if (!watermarkedUrl) return;
    const byteString = atob(watermarkedUrl.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    const blob = new Blob([ab], { type: 'image/png' });
    const file = new File([blob], `watermarked_${selectedOwner?.watermarkId || 'payload'}.png`, { type: 'image/png' });
    onEmbedAndAnalyze(file, ab, watermarkedUrl);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8" id="embedder-studio">
      
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold uppercase tracking-wider text-white">
              Watermark Embedding Studio
            </h1>
            <span className="rounded-full bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 text-xs font-mono text-cyan-300">
              8×8 DCT Mid-Frequency Parity
            </span>
          </div>
          <p className="mt-1 text-xs text-white/50">
            Encode a 64-bit cryptographic owner signature imperceptibly into luminance frequency subcarriers across 8×8 blocks.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Left Config Panel */}
        <div className="space-y-5 lg:col-span-5">
          
          {/* 1. Upload Source Image */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs font-mono uppercase tracking-wider text-white/40">
                1. Base Image Selection
              </div>
              {sourceImage && (
                <button
                  onClick={() => {
                    setSourceImage(null);
                    setFileInfo(null);
                    setWatermarkedUrl(null);
                    setPsnr(null);
                  }}
                  className="flex items-center gap-1 text-[11px] font-mono text-white/40 hover:text-rose-400"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp,image/bmp"
              className="hidden"
              onClick={(e) => {
                (e.target as HTMLInputElement).value = '';
              }}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  processImageFile(e.target.files[0]);
                }
              }}
            />

            {!sourceImage ? (
              <div
                id="embedder-dropzone"
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 transition-all duration-200 ${
                  isDragOver
                    ? 'border-cyan-400 bg-cyan-500/[0.08] scale-[1.01]'
                    : 'border-white/[0.15] bg-[#050505] hover:border-white/[0.3] hover:bg-white/[0.02]'
                }`}
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-white/70">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-white/90">Click or Drag Image Here</span>
                <span className="text-[11px] text-white/40 mt-1 font-mono">PNG, JPG, JPEG, WEBP • Max 25MB</span>
                <span className="text-[10px] text-cyan-400/80 mt-2 font-mono">Or paste with Ctrl+V / Cmd+V</span>
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.1] bg-[#050505] p-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-black/40">
                    <img src={sourceImage} alt="Thumbnail" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white truncate">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{fileInfo?.name || 'Selected Base Image'}</span>
                    </div>
                    <div className="mt-1 text-[11px] font-mono text-white/40">
                      {fileInfo?.width} × {fileInfo?.height} px {fileInfo?.size ? `• ${(fileInfo.size / 1024).toFixed(1)} KB` : ''}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Replace Image</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Quick preset samples */}
            <div className="mt-4 pt-3 border-t border-white/[0.06]">
              <div className="text-[11px] font-mono text-white/40 mb-2">Or select preset clean base:</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => loadSampleBaseImage('cyber')}
                  className="rounded-lg border border-white/[0.08] bg-[#050505] px-2.5 py-1.5 text-[11px] font-mono text-white/70 hover:border-white/[0.2] hover:text-white transition-all"
                >
                  Cyber Art
                </button>
                <button
                  type="button"
                  onClick={() => loadSampleBaseImage('landscape')}
                  className="rounded-lg border border-white/[0.08] bg-[#050505] px-2.5 py-1.5 text-[11px] font-mono text-white/70 hover:border-white/[0.2] hover:text-white transition-all"
                >
                  Landscape
                </button>
                <button
                  type="button"
                  onClick={() => loadSampleBaseImage('portrait')}
                  className="rounded-lg border border-white/[0.08] bg-[#050505] px-2.5 py-1.5 text-[11px] font-mono text-white/70 hover:border-white/[0.2] hover:text-white transition-all"
                >
                  Gradient
                </button>
              </div>
            </div>
          </div>

          {/* 2. Owner & 64-bit Payload Configuration */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="mb-3 text-xs font-mono uppercase tracking-wider text-white/40">
              2. Assign Registered Creator
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-white/50 mb-1">Select Registered Owner</label>
                <select
                  value={selectedOwnerId}
                  onChange={(e) => {
                    setSelectedOwnerId(e.target.value);
                    const owner = registeredOwners.find(o => o.id === e.target.value);
                    if (owner) setCustomBits(owner.watermarkBits);
                  }}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 text-xs text-white/90 focus:border-cyan-500 focus:outline-none"
                >
                  {registeredOwners.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.creatorName} — {o.assetName} ({o.watermarkId})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-white/50 mb-1">64-Bit Payload Sequence</label>
                <input
                  type="text"
                  value={customBits}
                  onChange={(e) => setCustomBits(e.target.value.replace(/[^01]/g, '').slice(0, 64))}
                  maxLength={64}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#050505] px-3 py-2 font-mono text-xs text-cyan-200 focus:border-cyan-500 focus:outline-none tracking-widest"
                />
                <div className="mt-1 text-[10px] font-mono text-white/40">
                  Bit length: {customBits.length}/64
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-mono text-white/50 mb-1">
                  <span>Quantization Factor (Alpha: {alpha.toFixed(1)})</span>
                  <span className="text-white/40">Standard: 6.0</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="12.0"
                  step="0.5"
                  value={alpha}
                  onChange={(e) => setAlpha(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-white/40 mt-0.5 font-mono">
                  <span>Higher Invisibility (4.0)</span>
                  <span>Higher Robustness (10.0)</span>
                </div>
              </div>

              <button
                onClick={handleEmbed}
                disabled={!sourceImage || isProcessing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-xs font-semibold text-black transition-all hover:bg-neutral-200 active:scale-95 disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isProcessing ? 'Encoding DCT Steganography...' : 'Embed Watermark Payload'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Right Preview & Action Panel */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]/90 p-6 shadow-2xl backdrop-blur-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-xs font-mono uppercase tracking-wider text-white/40">
                Visual Inspection & Imperceptibility Verification
              </div>

              {psnr && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-mono text-emerald-300">
                  PSNR: {psnr} dB (Imperceptible)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col items-center">
                <span className="mb-2 text-xs font-mono text-white/50">Original Clean Image</span>
                <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#050505] p-2">
                  {sourceImage ? (
                    <img src={sourceImage} alt="Clean" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-white/20 font-mono">No Image Uploaded</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <span className="mb-2 text-xs font-mono text-cyan-300">Watermarked Image</span>
                <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] bg-[#050505] p-2">
                  {watermarkedUrl ? (
                    <img src={watermarkedUrl} alt="Watermarked" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-white/20 font-mono">Pending Encoding</span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            {watermarkedUrl && (
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs text-white/80 hover:bg-white/[0.08] hover:text-white"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Watermarked PNG</span>
                </button>

                <button
                  onClick={handleLaunchAnalysis}
                  className="flex items-center gap-1.5 rounded-xl bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-neutral-200 active:scale-95"
                >
                  <span>Launch Forensic Extraction</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
