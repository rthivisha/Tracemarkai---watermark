import { RegisteredOwner, DemoSample, BenchmarkResult } from '../types';

export const INITIAL_REGISTERED_OWNERS: RegisteredOwner[] = [
  {
    id: 'owner-1',
    creatorName: 'R THIVISHA',
    organization: 'Neural Forensic Research Labs',
    email: 'rthivisha67@gmail.com',
    assetName: 'Cyber_Aesthetics_01',
    watermarkId: 'WM-8F3A21',
    watermarkBits: '1011001010110010010110101100100110100111001101001010110011010010',
    registrationDate: '2026-01-14',
    assetType: 'Digital Artwork / Vector Concept',
    notes: 'Primary benchmark ground-truth reference asset with 64-bit DCT Mid-Frequency payload.'
  },
  {
    id: 'owner-2',
    creatorName: 'Elena Rostova',
    organization: 'Studio Chronos Media',
    email: 'e.rostova@chronosmedia.io',
    assetName: 'Quantum_Horizon_HDR',
    watermarkId: 'WM-A94C02',
    watermarkBits: '0110100101101100110010100101001110110100011011101010010111001001',
    registrationDate: '2026-02-02',
    assetType: 'Cinematic Still Photography',
    notes: 'Certified with cryptographic ownership hash.'
  },
  {
    id: 'owner-3',
    creatorName: 'Marcus Vance',
    organization: 'Apex Synthetic Visuals',
    email: 'marcus@apexvisuals.com',
    assetName: 'Architectural_Synthesis_V4',
    watermarkId: 'WM-7E11B9',
    watermarkBits: '1100101011010011001011011001010010110110010101110011001011010100',
    registrationDate: '2026-02-19',
    assetType: 'Commercial 3D Render',
    notes: 'Registered under enterprise digital rights protocol.'
  }
];

export const BENCHMARK_EVALUATION_DATA: BenchmarkResult[] = [
  {
    attackName: 'Original Unaltered',
    attackType: 'baseline',
    severity: '0%',
    rawDctAccuracy: 100.0,
    cnnAccuracy: 100.0,
    rawConfidence: 98.4,
    cnnConfidence: 99.1,
    blocksEvaluated: 1600
  },
  {
    attackName: 'Crop 90% (Slight)',
    attackType: 'crop',
    severity: '90%',
    rawDctAccuracy: 98.4,
    cnnAccuracy: 100.0,
    rawConfidence: 91.2,
    cnnConfidence: 97.5,
    blocksEvaluated: 1296
  },
  {
    attackName: 'Crop 70% (Moderate)',
    attackType: 'crop',
    severity: '70%',
    rawDctAccuracy: 90.6,
    cnnAccuracy: 98.4,
    rawConfidence: 78.5,
    cnnConfidence: 94.2,
    blocksEvaluated: 784
  },
  {
    attackName: 'Crop 50% (Severe Held-Out)',
    attackType: 'crop',
    severity: '50%',
    rawDctAccuracy: 71.9,
    cnnAccuracy: 92.2,
    rawConfidence: 54.0,
    cnnConfidence: 86.8,
    blocksEvaluated: 400
  },
  {
    attackName: 'JPEG Quality 70',
    attackType: 'compress',
    severity: 'Q=70',
    rawDctAccuracy: 95.3,
    cnnAccuracy: 98.4,
    rawConfidence: 84.1,
    cnnConfidence: 96.0,
    blocksEvaluated: 1600
  },
  {
    attackName: 'JPEG Quality 40',
    attackType: 'compress',
    severity: 'Q=40',
    rawDctAccuracy: 78.1,
    cnnAccuracy: 93.8,
    rawConfidence: 61.2,
    cnnConfidence: 89.4,
    blocksEvaluated: 1600
  },
  {
    attackName: 'JPEG Quality 10 (Severe Held-Out)',
    attackType: 'compress',
    severity: 'Q=10',
    rawDctAccuracy: 59.4,
    cnnAccuracy: 84.4,
    rawConfidence: 42.6,
    cnnConfidence: 78.2,
    blocksEvaluated: 1600
  },
  {
    attackName: 'Rescale 80%',
    attackType: 'resize',
    severity: '80%',
    rawDctAccuracy: 89.1,
    cnnAccuracy: 96.9,
    rawConfidence: 72.8,
    cnnConfidence: 92.5,
    blocksEvaluated: 1024
  },
  {
    attackName: 'Rescale 50%',
    attackType: 'resize',
    severity: '50%',
    rawDctAccuracy: 68.8,
    cnnAccuracy: 89.1,
    rawConfidence: 49.3,
    cnnConfidence: 82.0,
    blocksEvaluated: 400
  },
  {
    attackName: 'Gaussian Blur (k=3)',
    attackType: 'blur',
    severity: 'k=3',
    rawDctAccuracy: 87.5,
    cnnAccuracy: 95.3,
    rawConfidence: 69.4,
    cnnConfidence: 91.0,
    blocksEvaluated: 1600
  },
  {
    attackName: 'Gaussian Blur (k=7, Heavy)',
    attackType: 'blur',
    severity: 'k=7',
    rawDctAccuracy: 62.5,
    cnnAccuracy: 85.9,
    rawConfidence: 45.1,
    cnnConfidence: 79.6,
    blocksEvaluated: 1600
  }
];

/**
 * Generate a procedural high-quality sample canvas with rich textures and embedded watermark
 */
export function generateProceduralSample(
  type: 'clean_watermarked' | 'crop_50' | 'compress_40' | 'blur_7' | 'unwatermarked',
  owner: RegisteredOwner = INITIAL_REGISTERED_OWNERS[0]
): { dataUrl: string, blob: Blob, fileName: string } {
  const canvas = document.createElement('canvas');
  const size = type === 'crop_50' ? 256 : 512;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // 1. Draw rich gradient & structural scene
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.3, '#1e293b');
  grad.addColorStop(0.7, '#0e2439');
  grad.addColorStop(1, '#020617');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Geometric architectural elements
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(size - i, size);
    ctx.stroke();
  }

  // Soft luminous circles
  const radial = ctx.createRadialGradient(size * 0.4, size * 0.4, 10, size * 0.5, size * 0.5, size * 0.45);
  radial.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
  radial.addColorStop(0.6, 'rgba(14, 165, 233, 0.15)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radial;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.5, size * 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Foreground aesthetic shapes
  ctx.fillStyle = 'rgba(248, 250, 252, 0.08)';
  ctx.fillRect(size * 0.2, size * 0.25, size * 0.6, size * 0.5);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.strokeRect(size * 0.2, size * 0.25, size * 0.6, size * 0.5);
  
  ctx.restore();

  // If unwatermarked, return immediately
  if (type === 'unwatermarked') {
    const dataUrl = canvas.toDataURL('image/png');
    // Convert to Blob
    const byteString = atob(dataUrl.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    return { dataUrl, blob: new Blob([ab], { type: 'image/png' }), fileName: 'unwatermarked_sample.png' };
  }

  // 2. Embed watermark into canvas using 8x8 DCT Mid-Frequency Parity
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const bits = owner.watermarkBits.split('').map(b => parseInt(b, 10));

  // Perform DCT embedding on Y channel
  const cosTable: number[][] = [];
  const cFactors = [1 / Math.SQRT2, 1, 1, 1, 1, 1, 1, 1];
  for (let u = 0; u < 8; u++) {
    cosTable[u] = [];
    for (let x = 0; x < 8; x++) {
      cosTable[u][x] = Math.cos(((2 * x + 1) * u * Math.PI) / 16);
    }
  }

  let tileIdx = 0;
  const alpha = 6.0;

  for (let r = 0; r <= size - 8; r += 8) {
    for (let c = 0; c <= size - 8; c += 8) {
      const bit = bits[tileIdx % 64];

      // Extract 8x8 Y
      const block: number[][] = [];
      for (let pr = 0; pr < 8; pr++) {
        block[pr] = [];
        for (let pc = 0; pc < 8; pc++) {
          const idx = ((r + pr) * size + (c + pc)) * 4;
          const Y = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          block[pr][pc] = Y;
        }
      }

      // 2D-DCT
      const dct: number[][] = Array.from({ length: 8 }, () => new Array(8).fill(0));
      for (let u = 0; u < 8; u++) {
        for (let v = 0; v < 8; v++) {
          let sum = 0;
          for (let x = 0; x < 8; x++) {
            for (let y = 0; y < 8; y++) {
              sum += block[x][y] * cosTable[u][x] * cosTable[v][y];
            }
          }
          dct[u][v] = 0.25 * cFactors[u] * cFactors[v] * sum;
        }
      }

      // Embed bit at [3, 4]
      let q = Math.round(dct[3][4] / alpha);
      if (Math.abs(q % 2) !== bit) {
        q += q >= 0 ? 1 : -1;
      }
      dct[3][4] = q * alpha;

      // 2D-IDCT
      const idct: number[][] = Array.from({ length: 8 }, () => new Array(8).fill(0));
      for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
          let sum = 0;
          for (let u = 0; u < 8; u++) {
            for (let v = 0; v < 8; v++) {
              sum += cFactors[u] * cFactors[v] * dct[u][v] * cosTable[u][x] * cosTable[v][y];
            }
          }
          idct[x][y] = 0.25 * sum;
        }
      }

      // Write back modified Y into RGB
      for (let pr = 0; pr < 8; pr++) {
        for (let pc = 0; pc < 8; pc++) {
          const idx = ((r + pr) * size + (c + pc)) * 4;
          const origY = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          const newY = Math.max(0, Math.min(255, idct[pr][pc]));
          const diff = newY - origY;

          data[idx] = Math.max(0, Math.min(255, Math.round(data[idx] + diff)));
          data[idx + 1] = Math.max(0, Math.min(255, Math.round(data[idx + 1] + diff)));
          data[idx + 2] = Math.max(0, Math.min(255, Math.round(data[idx + 2] + diff)));
        }
      }

      tileIdx++;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Apply attack modifications if requested
  if (type === 'blur_7') {
    ctx.filter = 'blur(4px)';
    ctx.drawImage(canvas, 0, 0);
    ctx.filter = 'none';
  } else if (type === 'compress_40') {
    // Simulate high compression with JPEG quantization
    const jpegUrl = canvas.toDataURL('image/jpeg', 0.4);
    const byteString = atob(jpegUrl.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    return { dataUrl: jpegUrl, blob: new Blob([ab], { type: 'image/jpeg' }), fileName: 'sample_attack_compress40.jpg' };
  }

  const finalUrl = canvas.toDataURL('image/png');
  const byteString = atob(finalUrl.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);

  const fileNames = {
    clean_watermarked: 'sample_watermarked_div2k.png',
    crop_50: 'sample_attack_crop50.png',
    compress_40: 'sample_attack_compress40.jpg',
    blur_7: 'sample_attack_blur7.png',
    unwatermarked: 'sample_clean_unwatermarked.png'
  };

  return {
    dataUrl: finalUrl,
    blob: new Blob([ab], { type: 'image/png' }),
    fileName: fileNames[type] || 'sample_image.png'
  };
}
