export const GAME_CONFIG = {
  storageKey: "leadership-journey-state",
  schemaVersion: 1,

  timer: {
    enabled: true,
    durationSeconds: 120,
    warningAtSeconds: 30,
  },

  scoring: {
    maximum: 100,
    categories: {
      situationAnalysis: 25,
      perspectives: 20,
      decisionClarity: 20,
      feasibility: 20,
      reflectionCapability: 15,
    },
  },

  progression: {
    levelThresholds: [0, 100, 250, 450, 700] as const,
    initialUnlockedMissionIds: ["feedback-gespraech"],
  },

  privacy: {
    exportFreeTextByDefault: false,
  },
} as const;
