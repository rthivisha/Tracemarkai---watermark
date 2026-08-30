export type BitValue = 0 | 1;

export interface ImageMetadata {
  fileName: string;
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  sha256: string;
  uploadedAt: string;
}

export type ConfidenceTier = 'VERY_HIGH' | 'HIGH' | 'PARTIAL' | 'LOW';

export type WatermarkStatus = 
  | 'DETECTED_AND_RECONSTRUCTED'
  | 'PARTIALLY_RECOVERED'
  | 'NOT_RECOGNIZED';

export type OwnershipStatus = 
  | 'VERIFIED'
  | 'POSSIBLE_MATCH'
  | 'NO_MATCH';

export interface RegisteredOwner {
  id: string;
  creatorName: string;
  organization: string;
  email: string;
  assetName: string;
  watermarkId: string;
  watermarkBits: string;
  registrationDate: string;
  assetType?: string;
  notes?: string;
}

export interface ManipulationIndicator {
  type: 'crop' | 'compression' | 'resize' | 'blur' | 'contrast';
  label: string;
  detected: boolean;
  severity: 'none' | 'low' | 'moderate' | 'severe';
  confidence: number;
  detail: string;
  metric?: string;
}

export interface PipelineStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  timeMs?: number;
}

export interface ForensicReportData {
  caseId: string;
  timestamp: string;
  imageMetadata: ImageMetadata;
  watermark: {
    detected: boolean;
    status: WatermarkStatus;
    bits: string;
    matrix: number[][]; // 8x8 matrix
    confidence: number;
    bitConfidences: number[];
  };
  rawExtraction: {
    bits: string;
    matrix: number[][];
    confidence: number;
    validBlocks: number;
    blockParityConsistency: number;
  };
  cnnExtraction: {
    bits: string;
    matrix: number[][];
    confidence: number;
    aggregatedVotes: number;
  };
  agreement: number; // 0 - 100%
  overallConfidence: number; // 0 - 100%
  confidenceTier: ConfidenceTier;
  manipulationIndicators: ManipulationIndicator[];
  ownership: {
    status: OwnershipStatus;
    matchedOwner: RegisteredOwner | null;
    matchPercentage: number;
    hammingDistance: number;
    watermarkId: string | null;
  };
  technicalExplanation: string;
  pipelineSteps: PipelineStep[];
}

export interface BenchmarkResult {
  attackName: string;
  attackType: string;
  severity: string;
  rawDctAccuracy: number;
  cnnAccuracy: number;
  rawConfidence: number;
  cnnConfidence: number;
  blocksEvaluated: number;
}

export interface DemoSample {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  originalWatermarkBits: string;
  ownerId: string;
  attackApplied?: string;
}
