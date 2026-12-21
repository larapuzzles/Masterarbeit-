import type { Scenario } from "./game";

export interface ScenarioInput {
  roles: string;
  centralChallenge: string;
  precedingEvents: string;
  decisionRequired: string;
  uncertainInformation: string;
  leadershipGoal: string;
}

export interface ScenarioGenerator {
  generate(input: ScenarioInput): Promise<Scenario>;
}

export interface ScenarioPreview {
  scenario: Scenario;
  confirmed: boolean;
}
