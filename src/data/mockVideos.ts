export type BrandAssetType = 'logo' | 'merch' | 'product' | 'flyer' | 'reference';

export interface BrandAsset {
  id: string;
  uri: string;
  name: string;
  type: BrandAssetType;
}

export interface ScriptPart {
  partIndex: number;
  partNumber: number;
  label: string;
  buttonLabel: string;
  title: string;
  scriptSnippet: string;
  visualDescription?: string;
  isCompleted?: boolean;
  videoId?: string;
}

export interface ScriptContinuation {
  scriptId: string;
  originalFullScript: string;
  totalParts: number;
  currentPartIndex: number;
  currentPartNumber: number;
  isCompleted: boolean;
  nextPartNumber?: number;
  nextPartLabel?: string;
  nextPartSnippet?: string;
  remainingScriptText?: string;
  parts: ScriptPart[];
}

export interface VideoItem {
  id: string;
  title: string;
  prompt: string;
  duration: string;
  durationSeconds: number;
  date: string;
  createdAt: number;
  status: 'completed' | 'processing' | 'failed';
  thumbnailUrl: string;
  videoUrl?: string;
  style: string;
  styleId: string;
  voice: string;
  language: string;
  aspectRatio: string;
  camera: string;
  resolution: string;
  fileSize: string;
  creditsUsed: number;
  failureReason?: string;
  synopsis?: string;
  narrationScript?: string;
  brandAssets?: BrandAsset[];
  watermarkLogo?: boolean;
  scriptContinuation?: ScriptContinuation;
  scenes?: {
    sceneNumber: number;
    timestamp?: string;
    title: string;
    shotType: string;
    visualDescription: string;
    cameraMovement: string;
    narrationSnippet?: string;
  }[];
}

export const INITIAL_VIDEOS: VideoItem[] = [];
