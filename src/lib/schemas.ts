import { z } from 'zod';
export const MAX_IMAGE_BYTES = 2_500_000; // Base64 plus JSON stays below Vercel's 4.5 MB body limit.
export const questionKeys = ['authority','arrest','secrecy','payment','credentials','stayOnCall','moneyTransferred'] as const;
export const contextSchema = z.object(Object.fromEntries(questionKeys.map(k => [k,z.enum(['yes','no','unsure']).optional()])) as Record<typeof questionKeys[number], z.ZodOptional<z.ZodEnum<{yes:'yes';no:'no';unsure:'unsure'}>>>);
const screenshotSchema = z.object({mimeType:z.enum(['image/png','image/jpeg','image/webp']),data:z.string().max(Math.ceil(MAX_IMAGE_BYTES/3)*4).regex(/^[A-Za-z0-9+/]+={0,2}$/)});
export const requestSchema = z.object({text:z.string().max(12000).default(''),screenshot:screenshotSchema.optional(),context:contextSchema.optional()}).strict().refine(v => v.text.trim().length >= 10 || !!v.screenshot,{message:'Please describe what happened in at least 10 characters or attach a screenshot.'});
const short = z.string().min(1).max(600);
export const signalSchema = z.object({type:z.enum(['AUTHORITY_IMPERSONATION','ARREST_THREAT','FEAR','URGENCY','SECRECY','ISOLATION','STAY_ON_CALL','PAYMENT','SENSITIVE_DATA','BLOCKED_VERIFICATION']),title:z.string().min(1).max(100),evidence:z.string().min(1).max(400),explanation:short,severity:z.enum(['LOW','MEDIUM','HIGH'])});
export const analysisSchema = z.object({riskLevel:z.enum(['LOW','MEDIUM','HIGH','CRITICAL','UNCERTAIN']),summary:short,scamType:z.string().min(1).max(120),manipulationSignals:z.array(signalSchema).max(10),scamStage:z.enum(['NO_CLEAR_SIGNAL','CONTACT','TRUST_BUILDING','PRESSURE','ISOLATION','PAYMENT_DEMAND','UNKNOWN']),stageExplanation:short,immediateActions:z.array(z.object({title:z.string().min(1).max(100),description:short,priority:z.number().int().min(1).max(10)})).min(1).max(6),verificationQuestions:z.array(z.string().max(200)).max(5),familySOSMessage:z.string().min(1).max(700),limitations:short,moneyAlreadyTransferred:z.boolean()});
export type Analysis = z.infer<typeof analysisSchema>;
export type Signal = z.infer<typeof signalSchema>;
export type AnalysisInput = z.infer<typeof requestSchema>;
export type AnalysisResult = Analysis & {source:'gemini'|'rules'; warning?:string; ruleSignals:Signal[]};
export function validateFile(file:Pick<File,'size'|'type'>):string|undefined {
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)) return 'Choose a PNG, JPEG or WebP screenshot.';
 if(file.size>MAX_IMAGE_BYTES) return 'Choose an image smaller than 2.5 MB. This keeps uploads within our hosting limits.';
 if(!file.size) return 'This file is empty.';
}
