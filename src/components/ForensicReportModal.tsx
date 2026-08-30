import React, { useRef } from 'react';
import { X, Download, Printer, ShieldCheck, FileText, CheckCircle, Copy, Binary } from 'lucide-react';
import { ForensicReportData } from '../types';

interface ForensicReportModalProps {
  report: ForensicReportData;
  onClose: () => void;
}

export const ForensicReportModal: React.FC<ForensicReportModalProps> = ({ report, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Forensic_Report_${report.caseId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const downloadText = () => {
    const textContent = `
================================================================================
DIGITAL WATERMARK FORENSIC ANALYSIS REPORT
================================================================================
Case ID: ${report.caseId}
Timestamp: ${report.timestamp}
SHA-256 Hash: ${report.imageMetadata.sha256}
File: ${report.imageMetadata.fileName} (${report.imageMetadata.width}x${report.imageMetadata.height}px, ${report.imageMetadata.fileSize} bytes)

1. FORENSIC VERDICT
--------------------------------------------------------------------------------
Watermark Status: ${report.watermark.status}
Overall Confidence: ${report.overallConfidence}% (${report.confidenceTier})
Pipeline Concordance: ${report.agreement}%

2. TECHNICAL EVIDENCE
--------------------------------------------------------------------------------
Extracted 64-Bit Binary Sequence:
${report.watermark.bits}

Raw DCT Parity Extraction:
${report.rawExtraction.bits} (Consistency: ${report.rawExtraction.confidence}%)

Neural CNN Patch Extraction:
${report.cnnExtraction.bits} (Confidence: ${report.cnnExtraction.confidence}%)

3. MANIPULATION INDICATORS
--------------------------------------------------------------------------------
${report.manipulationIndicators.map(m => `- ${m.label}: ${m.detected ? `DETECTED (${m.severity}) - ${m.detail}` : 'Clean'}`).join('\n')}

4. OWNERSHIP RECORD MATCH
--------------------------------------------------------------------------------
Status: ${report.ownership.status}
Registered Creator: ${report.ownership.matchedOwner?.creatorName || 'N/A'}
Organization: ${report.ownership.matchedOwner?.organization || 'N/A'}
Asset Name: ${report.ownership.matchedOwner?.assetName || 'N/A'}
Watermark ID: ${report.ownership.watermarkId || 'N/A'}
Match Concordance: ${report.ownership.matchPercentage}% (Hamming: ${report.ownership.hammingDistance}/64)

5. TECHNICAL CONCLUSION
--------------------------------------------------------------------------------
${report.technicalExplanation}

DISCLAIMER:
This report represents technical forensic evidence and does not independently
establish legal ownership title.
================================================================================
    `.trim();

    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(textContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Forensic_Report_${report.caseId}.txt`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl" id="report-modal">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-white/[0.1] bg-[#0a0a0a] shadow-2xl overflow-hidden">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-white">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-white/40">
                Official Case Dossier
              </div>
              <div className="text-sm font-semibold text-white">
                {report.caseId}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={downloadText}
              className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-white/80 transition-all hover:bg-white/[0.08] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export TXT</span>
            </button>

            <button
              onClick={downloadJSON}
              className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-black transition-all hover:bg-neutral-200"
            >
              <Download className="h-3.5 w-3.5" />
              <span>JSON Dossier</span>
            </button>

            <button
              onClick={onClose}
              className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-2 text-white/40 transition-all hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Scrollable Report Sheet */}
        <div className="overflow-y-auto p-8 font-sans" ref={printRef}>
          
          {/* Header */}
          <div className="border-b border-white/[0.08] pb-6 text-center">
            <div className="text-xs font-mono tracking-[0.3em] uppercase text-cyan-300">
              Digital Forensics & Watermark Analysis Laboratory
            </div>
            <h1 className="mt-2 text-xl font-bold uppercase tracking-wider text-white">
              Forensic Examination Report
            </h1>
            <div className="mt-2 font-mono text-xs text-white/40">
              Case Ref: <span className="text-white/90">{report.caseId}</span> • Generated: {new Date(report.timestamp).toUTCString()}
            </div>
          </div>

          {/* Case Metadata Table */}
          <div className="my-6 grid grid-cols-2 gap-4 rounded-xl border border-white/[0.06] bg-[#050505] p-4 text-xs sm:grid-cols-4">
            <div>
              <span className="font-mono text-[10px] uppercase text-white/40">File Name</span>
              <div className="mt-0.5 font-semibold text-white/90 truncate">{report.imageMetadata.fileName}</div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-white/40">Dimensions</span>
              <div className="mt-0.5 font-semibold text-white/90">{report.imageMetadata.width} × {report.imageMetadata.height} px</div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-white/40">Confidence Tier</span>
              <div className="mt-0.5 font-semibold text-cyan-300">{report.confidenceTier} ({report.overallConfidence}%)</div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-white/40">Verification</span>
              <div className="mt-0.5 font-semibold text-emerald-400">{report.ownership.status}</div>
            </div>
          </div>

          {/* Cryptographic SHA-256 Hash Seal */}
          <div className="mb-6 rounded-xl border border-white/[0.06] bg-[#050505] p-3 font-mono text-xs">
            <div className="text-[10px] uppercase text-white/40">SHA-256 Image Evidence Digest</div>
            <div className="mt-0.5 break-all text-white/80">{report.imageMetadata.sha256}</div>
          </div>

          {/* 8x8 Reconstructed Matrix */}
          <div className="mb-6 rounded-xl border border-white/[0.06] bg-[#050505] p-5">
            <div className="mb-3 text-xs font-mono uppercase tracking-wider text-cyan-300">
              Recovered 64-Bit Payload & Spatial Matrix
            </div>

            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="grid grid-cols-8 gap-1 rounded-lg border border-white/[0.08] bg-black/60 p-2 font-mono text-[10px]">
                {report.watermark.matrix.map((row, r) =>
                  row.map((bit, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`flex h-5 w-5 items-center justify-center rounded font-semibold ${
                        bit === 1 ? 'bg-cyan-500/30 text-cyan-200' : 'bg-white/[0.04] text-white/40'
                      }`}
                    >
                      {bit}
                    </div>
                  ))
                )}
              </div>

              <div className="flex-1 font-mono text-xs">
                <div className="text-[11px] text-white/40 mb-1">Bitstream Sequence (64-Bit):</div>
                <div className="break-all rounded bg-white/[0.03] p-2.5 text-cyan-200">
                  {report.watermark.bits}
                </div>
                <div className="mt-2 text-[11px] text-white/40">
                  Concordance: {report.agreement}% • Raw Consistency: {report.rawExtraction.confidence}%
                </div>
              </div>
            </div>
          </div>

          {/* Registered Ownership Findings */}
          {report.ownership.matchedOwner && (
            <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-5 text-xs">
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                Registered Copyright Match Details
              </div>
              <div className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-white/40">Creator:</span>
                  <div className="font-semibold text-white">{report.ownership.matchedOwner.creatorName}</div>
                </div>
                <div>
                  <span className="text-white/40">Asset Title:</span>
                  <div className="font-semibold text-white">{report.ownership.matchedOwner.assetName}</div>
                </div>
                <div>
                  <span className="text-white/40">Watermark ID:</span>
                  <div className="font-mono font-semibold text-cyan-300">{report.ownership.watermarkId}</div>
                </div>
                <div>
                  <span className="text-white/40">Concordance Score:</span>
                  <div className="font-mono font-semibold text-emerald-400">{report.ownership.matchPercentage}% Match</div>
                </div>
              </div>
            </div>
          )}

          {/* Technical Summary */}
          <div className="mb-6 rounded-xl border border-white/[0.06] bg-[#050505] p-4 text-xs leading-relaxed text-white/80">
            <div className="mb-2 font-mono text-[10px] uppercase text-white/40">Examiner Findings</div>
            <p>{report.technicalExplanation}</p>
          </div>

          {/* Disclaimer Seal */}
          <div className="border-t border-white/[0.08] pt-4 text-center font-mono text-[10px] text-white/40">
            CONFIDENTIAL • DIGITAL WATERMARK FORENSIC SYSTEM • VERIFICATION EVIDENCE SEAL
          </div>

        </div>

      </div>
    </div>
  );
};
