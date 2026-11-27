export type Language = 'uz' | 'ru' | 'en';

export type ImageQuality = 'good' | 'fair' | 'poor';

export interface CandidatePrediction {
  brand: string;
  model: string;
  generation: string;
  yearRange: string;
  confidence: number;
  reasoning: string;
}

export interface CatalogVehicle {
  id: string;
  brand: string;
  manufacturer: string;
  model: string;
  generation: string;
  years: string;
  bodyTypes: string[];
  engines: string[];
  transmissions: string[];
  drivetrains: string[];
  fuelTypes: string[];
  faceliftNotes: string;
  visualCues: string[];
  overview: string;
  imageUrl?: string;
  popularityScore: number;
}

export interface CarIdentificationResult {
  id: string;
  isVehicle: boolean;
  imageQuality: ImageQuality;
  visibilityWarning: string | null;
  manufacturer: string;
  brand: string;
  model: string;
  generation: string;
  productionYear: string;
  bodyType: string;
  trim: string;
  engine: string;
  fuelType: string;
  transmission: string;
  drivetrain: string;
  color: string;
  faceliftStatus: string;
  confidenceScore: number;
  designElements: string[];
  summary: string;
  candidates: CandidatePrediction[];
  catalogMatch: CatalogVehicle | null;
  analyzedAt: string;
  latencyMs: number;
}

export interface HistoryEntry {
  id: string;
  analyzedAt: string;
  brand: string;
  model: string;
  generation: string;
  productionYear: string;
  bodyType: string;
  color: string;
  confidenceScore: number;
  imageQuality: ImageQuality;
  result: CarIdentificationResult;
}

export interface AnalysisLog {
  id: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
  detectedLabel: string;
  confidence: number;
  latencyMs: number;
  errorMessage?: string;
  imageMime: string;
  imageSizeKb: number;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'member';
  status: 'active' | 'suspended';
  analysesCount: number;
  lastActive: string;
}

export interface SiteSettings {
  maxUploadMb: number;
  allowedFormats: string[];
  confidenceThreshold: number;
  maintenanceMode: boolean;
  defaultLanguage: Language;
}

export interface PublicConfig {
  maxUploadMb: number;
  allowedFormats: string[];
  confidenceThreshold: number;
  maintenanceMode: boolean;
  defaultLanguage: Language;
}

export interface AdminStats {
  totalAnalyses: number;
  totalUsers: number;
  activeUsers: number;
  catalogCount: number;
  successRate: number;
  avgConfidence: number;
  avgLatencyMs: number;
  errorCount: number;
  topBrands: { brand: string; count: number }[];
  topGenerations: { label: string; count: number }[];
}

export interface AdminAuthStatus {
  authenticated: boolean;
  requiresBootstrap: boolean;
  envConfigured: boolean;
}
