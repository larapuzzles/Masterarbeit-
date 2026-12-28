const API = 'https://leadership-journey-ai.lara-arbeiten.workers.dev';
const KEY = 'leadership-journey-participant-v1';
export type Credentials = { participantId: string; token: string };
export type StudyProgress = {mode:'standard'|'individual';screen:'home'|'map'|'conversation'|'form'|'preview'|'scene';activeCaseId:string|null;completedCases:string[]};
export type SavedResult = {mode:'standard'|'individual';caseId:string;title:string;situation:string;roles:string;challenge:string;solution:string;reflection:string;ratings:number[];completedAt?:string};
async function post(path:string,body:object):Promise<any>{
 const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const x=await r.json();if(!r.ok)throw new Error(x.error||'Cloud-Speicherung fehlgeschlagen.');return x;
}
export function getCredentials():Credentials|null{try{const x=JSON.parse(localStorage.getItem(KEY)||'null');return typeof x?.participantId==='string'&&typeof x?.token==='string'?x:null;}catch{return null;}}
export function rememberCredentials(c:Credentials){localStorage.setItem(KEY,JSON.stringify(c));}
export async function registerParticipant():Promise<Credentials>{const c=await post('/study/register',{});rememberCredentials(c);return c;}
export async function loadStudy(c:Credentials){return post('/study/load',c) as Promise<{progress:{mode:'standard'|'individual';screen:StudyProgress['screen'];active_case_id:string|null;completed_cases_json:string}|null;ratings:Array<{mode:string;case_id:string}>}>;}
export async function saveProgress(c:Credentials,p:StudyProgress){return post('/study/progress',{...c,progress:p});}
export async function saveRating(c:Credentials,mode:'standard'|'individual',caseId:string,answers:number[]){return post('/study/rating',{...c,mode,caseId,answers});}
export async function saveResult(c:Credentials,r:SavedResult){return post('/study/result/save',{...c,result:r});}
export async function loadResult(c:Credentials,mode:'standard'|'individual',caseId:string):Promise<SavedResult|null>{const x=await post('/study/result/load',{...c,mode,caseId});return x.result;}
export async function listResults(c:Credentials):Promise<SavedResult[]>{const x=await post('/study/result/list',c);return x.results;}
export async function loadSummary(c:Credentials):Promise<{summary:string|null}>{return post('/study/summary/load',c);}
export async function createSummary(c:Credentials):Promise<{summary:string}>{return post('/study/summary/create',c);}
export function saveLocalDraft(v:Record<string,string>){localStorage.setItem('leadership-journey-individual-draft-v1',JSON.stringify(v));}
export function loadLocalDraft():Record<string,string>{try{return JSON.parse(localStorage.getItem('leadership-journey-individual-draft-v1')||'{}');}catch{return {};}}
