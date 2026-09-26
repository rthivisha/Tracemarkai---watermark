# TraceMark — Digital Watermark Forensic Platform

**🔗 Live Demo: [tracemarkai-watermark.vercel.app](https://tracemarkai-watermark.vercel.app/)**

TraceMark is a steganographic watermarking and forensic verification system. It embeds an invisible, cryptographically verifiable 64-bit signature into an image, then proves ownership later — even after the image has been cropped, JPEG-compressed, blurred, or resized. Detection combines a classical DCT-based signal pipeline with a neural CNN residual filter, giving significantly higher recovery accuracy under real-world image attacks than either method alone.

---

## Table of Contents

- [Why It Exists](#why-it-exists)
- [Core Concepts](#core-concepts)
- [Application Tabs](#application-tabs)
- [Detection Pipeline](#detection-pipeline)
- [Benchmark Results](#benchmark-results)
- [End-to-End Example](#end-to-end-example)
- [Verdict Thresholds](#verdict-thresholds)
- [Disclaimer](#disclaimer)

---

## Why It Exists

Anyone can strip a visible watermark or crop out a logo. TraceMark instead hides ownership data *inside the frequency structure* of the image — invisible to the eye, but statistically recoverable even from a heavily degraded copy. It's built for creators, studios, and platforms that need defensible technical evidence of authorship, not just a visible stamp.

---

## Core Concepts

### 1. Luminance-Channel Embedding
The watermark is embedded in the luminance (Y) channel of the image (ITU-R BT.601 standard), because the human eye is far more sensitive to brightness than to color — and because luminance survives JPEG 4:2:0 chroma subsampling.

### 2. 8×8 2D Discrete Cosine Transform (DCT-II)
The image is split into non-overlapping 8×8 pixel blocks, each transformed into the frequency domain. Low frequencies carry the image's overall shape; high frequencies are the first to be destroyed by compression or blur. TraceMark targets a **mid-frequency coefficient** — robust enough to survive compression, subtle enough to stay invisible.

### 3. Parity Modulation & Quantization Factor (Q)
Each watermark bit is encoded by forcing the mid-frequency coefficient into an odd or even quantization bin (bit `1` → odd, bit `0` → even). The quantization factor `Q` is the invisibility/robustness dial:
- **Low Q** → maximum invisibility, best for pristine galleries
- **High Q** → maximum robustness, survives heavy compression/cropping

### 4. Spatial Redundancy & Majority Voting
The 64-bit payload isn't written once — it's repeated across many 8×8 blocks. A 512×512 image gives 64 blocks per bit. During extraction, all copies "vote," and majority decision reconstructs the bit. This is why the system can survive a 50% crop and still recover every bit: half the redundant copies are enough.

### 5. Neural CNN Residual Filtering
When compression noise shifts a coefficient too far for classical parity detection to read correctly, a small Conv2D model analyzes the residual patch, applies Leaky ReLU + sigmoid pooling, and recovers a cleaner vote distribution. Under severe attacks this lifts recovery accuracy from **77.3% (raw DCT)** to **93.8% (CNN)**.

### 6. Imperceptibility — MSE & PSNR
Every embedding is checked against Peak Signal-to-Noise Ratio. **PSNR > 40 dB is considered visually lossless.** TraceMark typically delivers 42–48 dB.

### 7. Cryptographic Verification — Hamming Distance
Ownership is confirmed by comparing the extracted 64-bit string against a registered ground-truth key:
| Result | Hamming Distance | Concordance |
|---|---|---|
| ✅ VERIFIED | ≤ ~2 bits | ~97–100% |
| ⚠️ POSSIBLE MATCH | moderate | mid-range |
| ❌ NO MATCH | high | low |

---

## Application Tabs

### Tab 1 — Watermark Forensics & Analysis
The primary investigative screen.
- Drag-and-drop or clipboard-paste upload (PNG/JPEG/WEBP, up to 25 MB), plus curated presets (clean, crop attack, JPEG attack, blur attack, negative control)
- **8-stage real-time pipeline**: SHA-256 digest → luminance decomposition → 8×8 DCT → raw parity baseline → CNN inference → 64-bit majority vote → registry match → dossier generation
- **Multi-Spectral Lens Inspector**: RGB, amplified residuals, DCT grid overlay, luminance channel, Laplacian edge energy — with pan/zoom and one-click hash copy
- **64-bit evidence matrix**: interactive 8×8 grid showing each bit's coordinate, value, and recovery confidence
- **Dual-pipeline concordance map**: raw DCT vs. CNN, bit-by-bit, with a toggle to isolate divergent bits
- **Attack diagnostics**: crop, JPEG quantization, resampling, and blur — each scored Clean / Detected with severity
- **AI Forensic Summary**: Gemini-generated plain-language findings report, with one-click re-synthesis
- **Official dossier export**: printable modal with case ID, hash, bit matrix, and verdict — exportable as `.txt` or `.json`

### Tab 2 — Watermark Embedding Studio
- Upload a source image or pick a 512×512 preset (Cyber Art, Landscape, Gradient)
- Assign a registered creator (auto-fills their 64-bit key) or hand-edit the bitstream
- Adjustable quantization factor slider (invisibility ↔ robustness trade-off)
- Live PSNR calculation and side-by-side original/watermarked comparison
- One-click handoff straight into forensic extraction for verification

### Tab 3 — Ownership Registry
Cryptographic ground-truth ledger of creators and their signatures — register new assets (name, org, email, asset name, auto-generated Watermark ID, 64-bit key), search by creator/studio/title/ID, add or delete records.

### Tab 4 — Forensic Case Archive
Session audit trail of every analysis run: case ID, source image, confidence score, DCT vs. CNN concordance, ownership match, status — filterable and searchable, with one-click re-inspection or archive purge.

### Tab 5 — Model Benchmark & Attack Suite
Empirical accuracy comparison (raw DCT vs. CNN) across the DIV2K dataset under every attack type.

---

## Detection Pipeline

```
Image Upload
   │
   ▼
SHA-256 Digest + Validation
   │
   ▼
Luminance (Y) Decomposition
   │
   ▼
8×8 2D-DCT Block Transform
   │
   ▼
Raw Mid-Frequency Parity Baseline  ──┐
   │                                  │
   ▼                                  │
Neural CNN Patch Inference            │
   │                                  │
   ▼                                  ▼
     64-Bit Majority Vote Consensus
                │
                ▼
   Registry Match (Hamming Distance)
                │
                ▼
      Forensic Dossier Generated
```

---

## Benchmark Results

Accuracy (%) on DIV2K, raw DCT baseline vs. CNN-assisted recovery:

| Attack | Severity | Raw DCT | CNN | Gain |
|---|---|---|---|---|
| Pristine | Unaltered | 99.8% | 100.0% | +0.2% |
| JPEG | Q=70 (Standard) | 94.2% | 98.9% | +4.7% |
| JPEG | Q=40 (Aggressive) | 81.6% | 95.4% | +13.8% |
| JPEG | Q=20 (Severe) | 64.8% | 89.2% | +24.4% |
| Center Crop | 25% removed | 92.4% | 98.1% | +5.7% |
| Edge Crop | 50% removed | 79.5% | 94.6% | +15.1% |
| Gaussian Blur | Moderate | 88.7% | 96.8% | +8.1% |
| Gaussian Blur | Severe | 69.1% | 88.5% | +19.4% |
| Downsampling | 0.5×→1.0× | 76.3% | 92.7% | +16.4% |

**Severe-attack averages: 77.3% (raw DCT) → 93.8% (CNN) — a +16.5% net recovery gain.**

---

## End-to-End Example

A 512×512 image is embedded with a 64-bit payload for owner **R THIVISHA (WM-8F3A21)** at Q=24, achieving ~45 dB PSNR (visually lossless). The image is then attacked with a 20% crop + JPEG Q=40 compression.

- Available redundant blocks drop from 64 → 51 per bit
- Raw DCT alone reconstructs 56/64 bits (87.5%)
- CNN-assisted inference reconstructs 63/64 bits (98.4%)
- Compared against the registry: **63/64 bits match → Hamming Distance = 1 → 98.4% concordance**
- **Verdict: OWNERSHIP VERIFIED** — dossier generated and exported

---

## Verdict Thresholds

| Verdict | Condition |
|---|---|
| ✅ **OWNERSHIP VERIFIED** | Very low Hamming distance, high concordance |
| ⚠️ **POSSIBLE OWNERSHIP MATCH** | Moderate concordance — inconclusive |
| ❌ **NO REGISTERED MATCH** | Low concordance — no relationship to any registered key |

---

## Disclaimer

> This analysis constitutes technical ownership evidence generated via signal processing and does not independently establish legal copyright title.
