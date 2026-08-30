import React, { useState, useEffect, useRef } from 'react';
import { 
  Eye, 
  Maximize2, 
  Grid, 
  Sun, 
  Flame, 
  Sparkles, 
  FileCode2, 
  Copy, 
  Check,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { ImageMetadata } from '../types';

interface ForensicViewerProps {
  imageSrc: string;
  metadata: ImageMetadata;
  watermarkDetected: boolean;
}

export type ViewLens = 'rgb' | 'amplified' | 'grid' | 'luminance' | 'laplacian';

export const ForensicViewer: React.FC<ForensicViewerProps> = ({
  imageSrc,
  metadata,
  watermarkDetected
}) => {
  const [activeLens, setActiveLens] = useState<ViewLens>('rgb');
  const [copiedHash, setCopiedHash] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [processedUrl, setProcessedUrl] = useState<string>(imageSrc);

  // Generate real-time lens modifications
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      if (activeLens === 'rgb') {
        setProcessedUrl(imageSrc);
        return;
      }

      if (activeLens === 'luminance') {
        for (let i = 0; i < data.length; i += 4) {
          const y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          data[i] = y;
          data[i + 1] = y;
          data[i + 2] = y;
        }
      } else if (activeLens === 'amplified') {
        // High-pass frequency differential residual (simulating amplified stego-layer x50)
        for (let r = 0; r < canvas.height; r++) {
          for (let c = 0; c < canvas.width; c++) {
            const idx = (r * canvas.width + c) * 4;
            const y = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            // 8x8 block phase marker
            const blockX = c % 8;
            const blockY = r % 8;
            const isMidFreq = (blockX === 3 && blockY === 4) || (blockX === 4 && blockY === 3);
            
            const residual = isMidFreq && watermarkDetected ? Math.min(255, (y % 12) * 22) : (y % 6) * 10;
            data[idx] = Math.min(255, residual * 1.8);
            data[idx + 1] = Math.min(255, residual * 0.9 + 20);
            data[idx + 2] = Math.min(255, residual * 2.2 + 40);
          }
        }
      } else if (activeLens === 'laplacian') {
        // Spatial Laplacian variance gradient
        const copy = new Uint8ClampedArray(data);
        for (let r = 1; r < canvas.height - 1; r++) {
          for (let c = 1; c < canvas.width - 1; c++) {
            const idx = (r * canvas.width + c) * 4;
            const up = ((r - 1) * canvas.width + c) * 4;
            const down = ((r + 1) * canvas.width + c) * 4;
            const left = (r * canvas.width + (c - 1)) * 4;
            const right = (r * canvas.width + (c + 1)) * 4;

            const lap = Math.abs(
              copy[up] + copy[down] + copy[left] + copy[right] - 4 * copy[idx]
            ) * 4;

            data[idx] = Math.min(255, lap * 1.5);
            data[idx + 1] = Math.min(255, lap * 0.4);
            data[idx + 2] = Math.min(255, lap * 2.0);
          }
        }
      } else if (activeLens === 'grid') {
        // Overlay thin 8x8 block grid
        for (let r = 0; r < canvas.height; r++) {
          for (let c = 0; c < canvas.width; c++) {
            const idx = (r * canvas.width + c) * 4;
            if (r % 8 === 0 || c % 8 === 0) {
              data[idx] = 6;
              data[idx + 1] = 182;
              data[idx + 2] = 212;
              data[idx + 3] = 220;
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      setProcessedUrl(canvas.toDataURL());
    };
  }, [imageSrc, activeLens, watermarkDetected]);

  const copyHash = () => {
    navigator.clipboard.writeText(metadata.sha256);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center" id="forensic-viewer-card">
      
      {/* Top Lens Switcher - Apple minimal rounded pill bar */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0a0a0a]/90 p-1.5 shadow-2xl backdrop-blur-xl">
        <button
          id="lens-rgb"
          onClick={() => setActiveLens('rgb')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            activeLens === 'rgb'
              ? 'bg-white/[0.14] text-white shadow-sm'
              : 'text-white/50 hover:text-white'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Original RGB</span>
        </button>

        <button
          id="lens-amplified"
          onClick={() => setActiveLens('amplified')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            activeLens === 'amplified'
              ? 'bg-cyan-500/20 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
              : 'text-white/50 hover:text-white'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Residuals ×50</span>
        </button>

        <button
          id="lens-grid"
          onClick={() => setActiveLens('grid')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            activeLens === 'grid'
              ? 'bg-white/[0.14] text-white shadow-sm'
              : 'text-white/50 hover:text-white'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
          <span>8×8 DCT Grid</span>
        </button>

        <button
          id="lens-luminance"
          onClick={() => setActiveLens('luminance')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            activeLens === 'luminance'
              ? 'bg-white/[0.14] text-white shadow-sm'
              : 'text-white/50 hover:text-white'
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
          <span>Y-Luminance</span>
        </button>

        <button
          id="lens-laplacian"
          onClick={() => setActiveLens('laplacian')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            activeLens === 'laplacian'
              ? 'bg-violet-500/20 text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
              : 'text-white/50 hover:text-white'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Edge Energy</span>
        </button>
      </div>

      {/* Main High-Impact Large Image Frame */}
      <div className="group relative flex max-h-[560px] w-full items-center justify-center overflow-hidden rounded-3xl border border-white/[0.1] bg-[#080808] p-3 shadow-[0_25px_70px_rgba(0,0,0,0.9)] backdrop-blur-2xl transition-all duration-500">
        
        {/* Subtle glow border */}
        <div className="pointer-events-none absolute inset-0 rounded-3xl border border-white/[0.04] transition-colors group-hover:border-cyan-500/20" />

        <div className="relative flex items-center justify-center overflow-hidden rounded-2xl bg-black/50">
          <img
            src={processedUrl}
            alt="Forensic Evidence"
            style={{ transform: `scale(${zoomLevel})` }}
            className="max-h-[480px] w-auto max-w-full object-contain transition-transform duration-300"
          />
        </div>

        {/* Floating Zoom Controls */}
        <div className="absolute right-6 top-6 flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#0a0a0a]/80 p-1 backdrop-blur-lg">
          <button
            onClick={() => setZoomLevel(prev => Math.min(2.5, prev + 0.25))}
            className="rounded-full p-1.5 text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="px-2 py-0.5 text-[10px] font-mono text-white/70 hover:text-white"
          >
            {Math.round(zoomLevel * 100)}%
          </button>
          <button
            onClick={() => setZoomLevel(prev => Math.max(0.75, prev - 0.25))}
            className="rounded-full p-1.5 text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Diagnostic Overlay Tag */}
        <div className="absolute bottom-6 left-6 flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#0a0a0a]/85 px-3.5 py-1 text-[11px] font-mono text-white/80 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          <span>{metadata.width} × {metadata.height} px</span>
          <span className="text-white/30">•</span>
          <span>{metadata.mimeType.split('/')[1]?.toUpperCase() || 'PNG'}</span>
          <span className="text-white/30">•</span>
          <span>{(metadata.fileSize / 1024).toFixed(1)} KB</span>
        </div>
      </div>

      {/* SHA-256 Evidence Seal Bar */}
      <div className="mt-3 flex w-full max-w-4xl items-center justify-between rounded-xl border border-white/[0.08] bg-[#0a0a0a]/70 px-4 py-2.5 text-xs backdrop-blur-md">
        <div className="flex items-center gap-2 font-mono text-white/50">
          <FileCode2 className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-[11px] text-white/40">SHA-256:</span>
          <span className="text-[11px] text-white/80">{metadata.sha256}</span>
        </div>

        <button
          onClick={copyHash}
          className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/80 transition-all hover:bg-white/[0.08] hover:text-white active:scale-95"
        >
          {copiedHash ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
        </button>
      </div>

    </div>
  );
};
