import type { AnalysisInput, Analysis, Signal, AnalysisResult } from './schemas.js';
import { FAMILY_MESSAGE, LIMITATIONS, maskSensitive } from './privacy.js';
const definitions: {type:Signal['type'];title:string;pattern:RegExp;key?:keyof NonNullable<AnalysisInput['context']>}[] = [
 {type:'AUTHORITY_IMPERSONATION',title:'Claim of official authority',pattern:/\b(?:i am|i'm|we are|this is|calling from|from the)\b.{0,45}\b(?:police|cbi|officer|government|law enforcement)\b/i,key:'authority'},
 {type:'ARREST_THREAT',title:'Threat of arrest',pattern:/\b(?:you (?:will|could|may) be arrested|arrest warrant|digital arrest|arrest you|face arrest)\b/i,key:'arrest'},
 {type:'SECRECY',title:'Demand for secrecy',pattern:/\b(?:keep (?:this|it|the conversation) (?:a )?secret|do not tell|don't tell|tell no one|confidential investigation)\b/i,key:'secrecy'},
 {type:'ISOLATION',title:'Isolation from trusted people',pattern:/\b(?:do not|don't|cannot|must not|avoid)\s+(?:contact|call|speak (?:with|to)|tell|contacting|speaking (?:with|to))\b.{0,35}\b(?:family|anyone|friends|bank)\b/i},
 {type:'PAYMENT',title:'Financial pressure',pattern:/\b(?:transfer|send|pay|deposit)\b.{0,45}\b(?:money|funds|rupees|rs|inr|verification|safe account|security deposit)\b/i,key:'payment'},
 {type:'SENSITIVE_DATA',title:'Request for private information',pattern:/\b(?:share|give|send|tell|reveal|provide)\b.{0,25}\b(?:otp|pin|password|card number|aadhaar)\b/i,key:'credentials'},
 {type:'URGENCY',title:'Threatening deadline',pattern:/\b(?:within \d+ minutes|immediately or|last chance|act now or|pay now or)\b/i},
 {type:'STAY_ON_CALL',title:'Pressure to stay connected',pattern:/\b(?:do not hang up|don't hang up|stay on (?:the |this )?(?:call|line)|remain (?:connected|on the line))\b/i,key:'stayOnCall'}
];
function negated(sentence:string,match:string):boolean {
 const before=sentence.slice(0,sentence.toLowerCase().indexOf(match.toLowerCase()));
 return /(?:never|do not|don't|not to|won't|will not|does not|is not|isn't)\s+(?:(?:ever|ask you to|asking you to|request you to)\s+)?$/i.test(before) || /\b(?:warning signs|example of a scam|scammers may|scam awareness)\b/i.test(sentence);
}
export function detectSignals(input:AnalysisInput):Signal[] {
 const text=maskSensitive(input.text);
 return definitions.flatMap(d=>{
  const sentence=text.split(/[.!?\n]+/).find(s=>{const m=s.match(d.pattern);return m && !negated(s,m[0]);});
  if(sentence) return [{type:d.type,title:d.title,evidence:sentence.trim().slice(0,400),explanation:'This pattern can be used to pressure someone. Verify the claim independently.',severity:'HIGH' as const}];
  if(d.key && input.context?.[d.key]==='yes') return [{type:d.type,title:d.title,evidence:`Your contextual answer: ${d.key} = yes`,explanation:'You reported this warning sign. The underlying conversation has not been independently verified.',severity:'HIGH' as const}];
  return [];
 });
}
export function fallbackAssessment(input:AnalysisInput):AnalysisResult {
 const signals=detectSignals(input);
 const has=(type:Signal['type'])=>signals.some(s=>s.type===type);
 const critical=(has('ARREST_THREAT')&&has('PAYMENT'))||(has('SENSITIVE_DATA')&&signals.length>1);
 const riskLevel=critical?'CRITICAL':signals.length>=2?'HIGH':signals.length===1?'MEDIUM':'UNCERTAIN';
 return {riskLevel,source:'rules',ruleSignals:signals,summary:signals.length?'Warning signs were found in the information you provided. Pause and verify independently.':'The limited checks do not have enough evidence to assess this conversation. No warning signs found does not mean it is safe.',scamType:has('ARREST_THREAT')?'Possible digital arrest impersonation':'Unverified conversation',manipulationSignals:signals,scamStage:has('PAYMENT')?'PAYMENT_DEMAND':has('ISOLATION')?'ISOLATION':signals.length?'PRESSURE':'UNKNOWN',stageExplanation:'This describes available signals, not a verified sequence of events.',immediateActions:[{title:'Pause before acting',description:'If safe, stop engaging with the suspicious caller. Do not transfer money or share secrets.',priority:1},{title:'Verify with someone you trust',description:'Use contact information you find independently, not a number supplied by the caller.',priority:2}],verificationQuestions:['What exactly did the caller ask you to do?','Did they request money, secrecy or sensitive information?'],familySOSMessage:FAMILY_MESSAGE,limitations:LIMITATIONS,moneyAlreadyTransferred:input.context?.moneyTransferred==='yes'};
}
export function combineAssessment(ai:Analysis,input:AnalysisInput):AnalysisResult {
 const rules=detectSignals(input); const fallback=fallbackAssessment(input);
 const conflict=['LOW','MEDIUM','UNCERTAIN'].includes(ai.riskLevel)&&['HIGH','CRITICAL'].includes(fallback.riskLevel);
 // Model output supplies evidence. Immediate actions must use vetted guidance.
 const moneyAlreadyTransferred = ai.moneyAlreadyTransferred || input.context?.moneyTransferred === 'yes';
 const immediateActions = moneyAlreadyTransferred ? [
  {title:'Contact your bank and report', description:'Contact your bank immediately using its official app, website or the number on your card. Call 1930 to report financial cyber fraud.', priority:1},
  ...fallback.immediateActions.map(action => ({...action, priority:action.priority + 1})),
 ] : fallback.immediateActions;
 return {...ai,source:'gemini',ruleSignals:rules,immediateActions, riskLevel:conflict?fallback.riskLevel:ai.riskLevel, moneyAlreadyTransferred,familySOSMessage:FAMILY_MESSAGE,...(conflict?{warning:'Independent checks found serious warning signs that conflict with the AI assessment. Pause and verify independently.'}:{})};
}
