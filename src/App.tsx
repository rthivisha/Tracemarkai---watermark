import React, { useState } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { HeroUpload } from './components/HeroUpload';
import { AnalysisPipeline } from './components/AnalysisPipeline';
import { ForensicViewer } from './components/ForensicViewer';
import { WatermarkEvidencePanel } from './components/WatermarkEvidencePanel';
import { ExtractionComparison } from './components/ExtractionComparison';
import { ManipulationPanel } from './components/ManipulationPanel';
import { OwnershipResult } from './components/OwnershipResult';
import { GeminiExplanation } from './components/GeminiExplanation';
import { ForensicReportModal } from './components/ForensicReportModal';
import { RegistryModal } from './components/RegistryModal';
import { CaseHistoryModal } from './components/CaseHistoryModal';
import { BenchmarkSuite } from './components/BenchmarkSuite';
import { WatermarkEmbedder } from './components/WatermarkEmbedder';

import { performForensicAnalysis } from './lib/forensic-engine';
import { INITIAL_REGISTERED_OWNERS } from './lib/sample-data';
import { ForensicReportData, RegisteredOwner, PipelineStep } from './types';
import { RotateCcw, FileText, ArrowLeft, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('analyze');
  const [registeredOwners, setRegisteredOwners] = useState<RegisteredOwner[]>(INITIAL_REGISTERED_OWNERS);
  const [caseHistory, setCaseHistory] = useState<ForensicReportData[]>([]);
  
  // Active Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [activeReport, setActiveReport] = useState<ForensicReportData | null>(null);
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const defaultPipelineSteps: PipelineStep[] = [
    { id: '1', label: 'Image Validation & Integrity Digest', status: 'pending' },
    { id: '2', label: 'Luminance (Y-Channel) Decomposition', status: 'pending' },
    { id: '3', label: '8×8 2D-DCT Block Subcarrier Analysis', status: 'pending' },
    { id: '4', label: 'Raw Mid-Frequency [3,4] Parity Baseline', status: 'pending' },
    { id: '5', label: 'Neural CNN Patch Inference & Spatial Filtering', status: 'pending' },
    { id: '6', label: '64-Bit Majority Voting & Bit Reconstruction', status: 'pending' },
    { id: '7', label: 'Ownership Registry Cryptographic Match', status: 'pending' },
    { id: '8', label: 'Forensic Case Dossier Generation', status: 'pending' }
  ];

  const handleImageSelected = async (file: File, buffer: ArrayBuffer, dataUrl: string) => {
    setSelectedImageSrc(dataUrl);
    setIsAnalyzing(true);
    setCurrentStepIndex(0);
    setActiveReport(null);

    // Animate through forensic pipeline stages
    const stepInterval = setInterval(() => {
      setCurrentStepIndex(prev => {
        if (prev < 7) {
          return prev + 1;
        }
        clearInterval(stepInterval);
        return prev;
      });
    }, 180);

    try {
      // Decode image onto off-screen canvas to extract pixel ImageData
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = dataUrl;
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      // Perform real mathematical DCT & CNN forensic recovery
      const report = await performForensicAnalysis(
        imgData,
        {
          name: file.name,
          size: file.size,
          type: file.type,
          buffer
        },
        registeredOwners
      );

      // Allow pipeline animation to finish smoothly
      setTimeout(() => {
        clearInterval(stepInterval);
        setCurrentStepIndex(8);
        setIsAnalyzing(false);
        setActiveReport(report);
        setCaseHistory(prev => [report, ...prev]);
      }, 1400);

    } catch (err) {
      console.error('Forensic analysis failed:', err);
      clearInterval(stepInterval);
      setIsAnalyzing(false);
    }
  };

  const handleEmbedAndAnalyze = (file: File, buffer: ArrayBuffer, dataUrl: string) => {
    setCurrentTab('analyze');
    handleImageSelected(file, buffer, dataUrl);
  };

  const handleAddOwner = (owner: RegisteredOwner) => {
    setRegisteredOwners(prev => [owner, ...prev]);
  };

  const handleDeleteOwner = (id: string) => {
    setRegisteredOwners(prev => prev.filter(o => o.id !== id));
  };

  const handleClearHistory = () => {
    setCaseHistory([]);
  };

  const handleResetAnalysis = () => {
    setActiveReport(null);
    setSelectedImageSrc(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] bg-[radial-gradient(circle_at_50%_20%,#141414_0%,#050505_75%)] text-neutral-100 selection:bg-cyan-500/20 selection:text-cyan-200 antialiased">
      
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
        }}
        caseCount={caseHistory.length}
        registryCount={registeredOwners.length}
        onOpenReport={() => setShowReportModal(true)}
        hasActiveResult={!!activeReport}
      />

      {/* Main Content Area */}
      <main className="relative pb-24">
        
        {/* Tab 1: Forensic Analysis */}
        {currentTab === 'analyze' && (
          <div>
            {!activeReport && !isAnalyzing && (
              <HeroUpload
                onImageSelected={handleImageSelected}
                isAnalyzing={isAnalyzing}
                registeredOwners={registeredOwners}
              />
            )}

            {isAnalyzing && (
              <AnalysisPipeline
                steps={defaultPipelineSteps}
                currentStepIndex={currentStepIndex}
              />
            )}

            {activeReport && selectedImageSrc && !isAnalyzing && (
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                
                {/* Result Header & Action Bar */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
                  <div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleResetAnalysis}
                        className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-neutral-400 transition-all hover:bg-white/[0.08] hover:text-white"
                        title="Analyze another image"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>New Analysis</span>
                      </button>

                      <div className="h-4 w-[1px] bg-white/[0.1]" />

                      <span className="font-mono text-xs text-cyan-400">
                        {activeReport.caseId}
                      </span>
                    </div>

                    <h1 className="mt-2 text-xl font-bold uppercase tracking-wider text-white">
                      Forensic Watermark Dossier
                    </h1>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowReportModal(true)}
                      id="btn-open-dossier"
                      className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition-all hover:bg-cyan-500/20 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Download Official Dossier</span>
                    </button>
                  </div>
                </div>

                {/* Primary Forensic Grid */}
                <div className="space-y-8">
                  
                  {/* Section 1: Large Centered Image Lens Viewer */}
                  <ForensicViewer
                    imageSrc={selectedImageSrc}
                    metadata={activeReport.imageMetadata}
                    watermarkDetected={activeReport.watermark.detected}
                  />

                  {/* Section 2: Recovered 64-Bit Binary Sequence & 8x8 Spatial Matrix */}
                  <WatermarkEvidencePanel
                    bits={activeReport.watermark.bits}
                    matrix={activeReport.watermark.matrix}
                    bitConfidences={activeReport.watermark.bitConfidences}
                    status={activeReport.watermark.status}
                    overallConfidence={activeReport.overallConfidence}
                  />

                  {/* Section 3: Baseline Raw DCT vs Neural CNN Extraction */}
                  <ExtractionComparison
                    rawBits={activeReport.rawExtraction.bits}
                    rawConfidence={activeReport.rawExtraction.confidence}
                    validBlocks={activeReport.rawExtraction.validBlocks}
                    cnnBits={activeReport.cnnExtraction.bits}
                    cnnConfidence={activeReport.cnnExtraction.confidence}
                    agreement={activeReport.agreement}
                  />

                  {/* Section 4: Registered Ownership Verification */}
                  <OwnershipResult
                    status={activeReport.ownership.status}
                    matchedOwner={activeReport.ownership.matchedOwner}
                    matchPercentage={activeReport.ownership.matchPercentage}
                    hammingDistance={activeReport.ownership.hammingDistance}
                    watermarkId={activeReport.ownership.watermarkId}
                  />

                  {/* Section 5: Manipulation & Attack Diagnostics */}
                  <ManipulationPanel
                    indicators={activeReport.manipulationIndicators}
                  />

                  {/* Section 6: AI Forensic Intelligence Summary */}
                  <GeminiExplanation
                    report={activeReport}
                  />

                </div>

              </div>
            )}
          </div>
        )}

        {/* Tab 2: Watermark Embedder */}
        {currentTab === 'embed' && (
          <WatermarkEmbedder
            registeredOwners={registeredOwners}
            onEmbedAndAnalyze={handleEmbedAndAnalyze}
          />
        )}

        {/* Tab 3: Ownership Registry */}
        {currentTab === 'registry' && (
          <RegistryModal
            owners={registeredOwners}
            onAddOwner={handleAddOwner}
            onDeleteOwner={handleDeleteOwner}
          />
        )}

        {/* Tab 4: Case History Archive */}
        {currentTab === 'history' && (
          <CaseHistoryModal
            cases={caseHistory}
            onSelectCase={(c) => {
              setActiveReport(c);
              // For historical inspection, recreate sample visual or use existing
              setCurrentTab('analyze');
            }}
            onClearHistory={handleClearHistory}
          />
        )}

        {/* Tab 5: Model Benchmark & Attack Suite */}
        {currentTab === 'benchmark' && (
          <BenchmarkSuite />
        )}

      </main>

      {/* Official Forensic Report Modal */}
      {showReportModal && activeReport && (
        <ForensicReportModal
          report={activeReport}
          onClose={() => setShowReportModal(false)}
        />
      )}

    </div>
  );
}
