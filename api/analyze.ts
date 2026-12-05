import type { VercelRequest, VercelResponse } from '@vercel/node';
import { InputError, performAnalysis } from '../server/analyze.js';
const buckets=new Map<string,{count:number;until:number}>();
export default async function handler(req:VercelRequest,res:VercelResponse) {
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') {res.setHeader('Allow','POST');return res.status(405).json({error:'Use POST for analysis.'});}
 if(!req.headers['content-type']?.includes('application/json')) return res.status(415).json({error:'Send JSON input.'});
 const now=Date.now(); for(const [key,value] of buckets) if(value.until<now) buckets.delete(key);
 const key=String(req.headers['x-forwarded-for']??'local').split(',')[0];
 const bucket=buckets.get(key)??{count:0,until:now+60000};
 bucket.count++;buckets.set(key,bucket);
 if(bucket.count>10){res.setHeader('Retry-After','60');return res.status(429).json({error:'Too many requests. Please wait a minute. Rescue Mode is always available.'});}
 if(Number(req.headers['content-length']??0)>3_800_000) return res.status(413).json({error:'The request is too large.'});
 try {
 if(Buffer.byteLength(JSON.stringify(req.body??{}))>3_800_000) return res.status(413).json({error:'The request is too large.'});
 return res.status(200).json(await performAnalysis(req.body));
 } catch(error) { return res.status(error instanceof InputError?400:500).json({error:error instanceof InputError?error.message:'Analysis could not be completed. Please try again or open Rescue Mode.'}); }
}
