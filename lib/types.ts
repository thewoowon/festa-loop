export type FestivalCategory =
  | "food"
  | "culture"
  | "traditional"
  | "music"
  | "outdoor"
  | "wellness"
  | "family"
  | "local-specialty";

export type UserRole = "planner" | "reviewer" | "approver" | "admin";

export type CommentType =
  | "assumption"
  | "operations"
  | "marketing"
  | "data"
  | "approval";

export type ProjectStatus =
  | "draft"
  | "in_review"
  | "revision_requested"
  | "finalized"
  | "archived";

export type IterationStatus =
  | "draft"
  | "simulated"
  | "under_review"
  | "revised"
  | "final_candidate"
  | "final";

export type RiskLevel = "low" | "medium" | "high" | "very_high";

export interface IterationAssumptions {
  // Audience
  targetAudienceSize: number; // 1-10
  localAwarenessLevel: number; // 1-10
  // Marketing
  marketingIntensity: number; // 1-10
  viralPotential: number; // 1-10
  // Operations
  accessibilityConvenience: number; // 1-10
  nearbyTourismLinkage: number; // 1-10
  venueCapacityIndex: number; // 1-10
  staffingReadiness: number; // 1-10
  foodServiceReadiness: number; // 1-10
  overflowHandlingReadiness: number; // 1-10
  // Context
  seasonalBoost: number; // 1-10
  // Notes
  plannerNotes: string;
}

export interface ScenarioOutput {
  name: "conservative" | "baseline" | "aggressive";
  estimatedVisitors: number;
  risk: RiskLevel;
  attendanceScore: number;
}

export interface SimulationResult {
  attendanceEstimate: {
    min: number;
    baseline: number;
    max: number;
  };
  scores: {
    demand: number;
    capacityPressure: number;
    peakRisk: number;
    operationalRisk: number;
  };
  riskLevel: RiskLevel;
  recommendations: {
    staffing: "low" | "medium" | "high";
    supplyReadiness: "conservative" | "standard" | "expanded";
    overflowStrategy: "not_needed" | "recommended" | "strongly_recommended";
    communications: "standard" | "enhanced" | "crisis_ready";
  };
  scenarioSummary: ScenarioOutput[];
  drivers: string[];
  overflowDestinations: OverflowDestination[];
  dataSource?: "api" | "mock";
}

export interface OverflowDestination {
  name: string;
  tags: string[];
  distance: string;
}

export interface RegionalDemandSignal {
  municipality: string;
  season: "spring" | "summer" | "fall" | "winter";
  baseDemandIndex: number;
  demandIntensity: number;
  diversityIndex: number;
  concentrationPrediction: number;
}
