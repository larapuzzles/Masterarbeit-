export type ThemeId =
  | "feedback"
  | "conflicts"
  | "delegation"
  | "change"
  | "workload"
  | "ethics";

export type GameStat =
  | "teamTrust"
  | "motivation"
  | "goalAchievement"
  | "psychologicalSafety"
  | "changeReadiness";

export type GameStats = Record<GameStat, number>;

export type ResearchCondition = "A" | "B";

export type DevelopmentLevel = 1 | 2 | 3 | 4 | 5;

export interface ScoreBreakdown {
  situationAnalysis: number;
  perspectives: number;
  decisionClarity: number;
  feasibility: number;
  reflectionCapability: number;
}

export interface DecisionEffect {
  statChanges: Partial<GameStats>;
  experiencePoints: number;
  developmentPoints: number;
}

export interface Role {
  id: string;
  label: string;
  description: string;
}

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  reaction: string;
  advantages: string[];
  risks: string[];
  shortTermEffects: string[];
  possibleLongTermEffects: string[];
  alternativePerspective: string;
  effect: DecisionEffect;
  score: ScoreBreakdown;
  nextDecisionPointId: string | null;
}

export interface TimeoutOutcome {
  reaction: string;
  possibleConsequences: string[];
  reflectionPrompt: string;
  effect: DecisionEffect;
}

export interface DecisionPoint {
  id: string;
  title: string;
  situation: string;
  options: DecisionOption[];
  timeout: TimeoutOutcome;
  freeTextAllowed: boolean;
}

export interface ReflectionQuestion {
  id: string;
  prompt: string;
}

export interface Scenario {
  id: string;
  title: string;
  situation: string;
  roles: Role[];
  initialState: GameStats;
  leadershipChallenge: string;
  decisionPoints: DecisionPoint[];
  reflectionQuestions: ReflectionQuestion[];
  learningPrompt: string;
  closingFeedback: string;
}

export interface Mission {
  id: string;
  themeId: ThemeId;
  title: string;
  description: string;
  scenario: Scenario;
  unlocksMissionIds: string[];
  estimatedDurationMinutes: number;
}

export interface DecisionRecord {
  id: string;
  missionId: string;
  decisionPointId: string;
  selectedOptionId: string | null;
  freeText?: string;
  timedOut: boolean;
  elapsedSeconds: number;
  selectedAt: string;
  effectApplied: DecisionEffect;
  score?: ScoreBreakdown;
}

export interface ReflectionResponse {
  missionId: string;
  questionId: string;
  answer: string;
  updatedAt: string;
}

export interface MissionResult {
  missionId: string;
  completedAt: string;
  durationSeconds: number;
  completed: boolean;
  experiencePointsEarned: number;
  developmentPointsEarned: number;
  decisionRecordIds: string[];
  reflectionComplete: boolean;
}

export interface ResearchSession {
  id: string;
  participantId: string;
  condition: ResearchCondition;
  sequence: number;
  startedAt: string;
  endedAt?: string;
  missionId: string;
  decisionRecordIds: string[];
  completedReflectionQuestionIds: string[];
  status: "inProgress" | "completed" | "abandoned";
  freeTextExportConsent: boolean;
}

export type RewardKind =
  | "extra_decision_time"
  | "coaching_reflection"
  | "peer_consultation";

export interface Reward {
  id: string;
  title: string;
  description: string;
  kind: RewardKind;
  developmentPointCost: number;
}

export interface RewardRedemption {
  rewardId: string;
  redeemedAt: string;
  researchSessionId?: string;
}

export interface LeadershipEmpire {
  unlockedDistrictIds: string[];
  districtLevels: Record<string, number>;
  developmentPoints: number;
  redemptions: RewardRedemption[];
}

export interface PlayerProfile {
  /** Lokales Pseudonym, kein Klarnamenfeld. */
  nickname: string;
  /** Optionales lokales Avatarbild; nicht Teil des Forschungsdatenexports. */
  avatarDataUrl?: string;
}

export interface GameState {
  schemaVersion: number;
  profile: PlayerProfile;
  stats: GameStats;
  experiencePoints: number;
  developmentLevel: DevelopmentLevel;
  unlockedMissionIds: string[];
  completedMissionIds: string[];
  decisions: DecisionRecord[];
  reflections: ReflectionResponse[];
  missionResults: MissionResult[];
  researchSessions: ResearchSession[];
  empire: LeadershipEmpire;
  updatedAt: string;
}

/** Exportdatensatz ohne freie Fall- oder Reflexionstexte. */
export interface ResearchExportRecord {
  participantId: string;
  condition: ResearchCondition;
  sequence: number;
  startedAt: string;
  endedAt?: string;
  missionId: string;
  status: ResearchSession["status"];
  decisions: Array<{
    decisionPointId: string;
    selectedOptionId: string | null;
    timedOut: boolean;
    elapsedSeconds: number;
    selectedAt: string;
  }>;
  completedReflectionQuestionIds: string[];
}
