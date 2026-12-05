import { analysisSchema, type AnalysisInput, type AnalysisResult, signalSchema } from '../lib/schemas';
import { z } from 'zod';
import { fallbackAssessment } from '../lib/rules';
import { maskSensitive } from '../lib/privacy';
const responseSchema=analysisSchema.extend({source:z.enum(['gemini','rules']),warning:z.string().optional(),ruleSignals:z.array(signalSchema).max(10)});
export async function analyse(input:AnalysisInput):Promise<AnalysisResult> {
 const clean={...input,text:maskSensitive(input.text)};
 try {
 const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(clean),signal:AbortSignal.timeout(35000)});
 if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(typeof data.error==='string'?data.error:'The analysis service could not be reached.');}
 return responseSchema.parse(await response.json());
 }catch(error){return {...fallbackAssessment(clean),warning:`Limited rule-based assessment — AI unavailable. ${error instanceof Error?error.message:'Network error.'}${clean.screenshot?' Screenshot contents have not been assessed.':''}`};}
}
