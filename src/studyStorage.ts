// src/studyStorage.ts - zentrale Forschungsdaten, ohne Freitexte in D1
const API = 'https://leadership-journey-ai.lara-arbeiten.workers.dev';
const KEY = 'leadership-journey-participant-v1';
export type Credentials = { participantId: string; token: string };
export type StudyProgress = {
  mode: 'standard' | 'individual';
  screen: 'home' | 'map' | 'conversation' | 'form' | 'preview' | 'scene';
  activeCaseId: string | null;
  completedCases: string[];
};
async function post(path: string, body: object): Promise<any> {
  const response = await fetch(API + path, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Cloud-Speicherung fehlgeschlagen.');
  return result;
}
export function getCredentials(): Credentials | null {
  try {
    const value = localStorage.getItem(KEY);
    if (!value) return null;
    const parsed = JSON.parse(value);
    return typeof parsed.participantId === 'string' && typeof parsed.token === 'string' ? parsed : null;
  } catch { return null; }
}
export function rememberCredentials(creds: Credentials) {
  localStorage.setItem(KEY, JSON.stringify(creds));
}
export async function registerParticipant(): Promise<Credentials> {
  const creds = await post('/study/register', {});
  rememberCredentials(creds);
  return creds;
}
export async function loadStudy(creds: Credentials) {
  return post('/study/load', creds) as Promise<{
    progress: { mode: 'standard'|'individual'; screen: StudyProgress['screen']; active_case_id: string|null; completed_cases_json: string; } | null;
    ratings: Array<{mode:string;case_id:string}>;
  }>;
}
export async function saveProgress(creds: Credentials, progress: StudyProgress) {
  return post('/study/progress', {...creds, progress});
}
export async function saveRating(creds: Credentials, mode: 'standard'|'individual', caseId: string, answers: number[]) {
  return post('/study/rating', {...creds, mode, caseId, answers});
}
// Freitext-Entwurf bleibt auf demselben Gerät, nicht in der Forschungsdatenbank.
export function saveLocalDraft(values: Record<string,string>) {
  localStorage.setItem('leadership-journey-individual-draft-v1', JSON.stringify(values));
}
export function loadLocalDraft(): Record<string,string> {
  try { return JSON.parse(localStorage.getItem('leadership-journey-individual-draft-v1') || '{}'); }
  catch { return {}; }
}
