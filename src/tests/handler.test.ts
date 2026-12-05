import {describe,it,expect,vi} from 'vitest';
import type {VercelRequest,VercelResponse} from '@vercel/node';
vi.mock('../../server/analyze.js',()=>({InputError:class InputError extends Error{},performAnalysis:vi.fn().mockResolvedValue({source:'rules'})}));
import handler from '../../api/analyze';
function response(){const res={setHeader:vi.fn(),status:vi.fn(),json:vi.fn()};res.status.mockReturnValue(res);return res;}
function request(method:string,body:unknown={},headers:Record<string,string>={'content-type':'application/json'}){return {method,body,headers} as VercelRequest;}
describe('serverless endpoint boundaries',()=>{
 it('rejects GET requests',async()=>{const res=response();await handler(request('GET'),res as unknown as VercelResponse);expect(res.status).toHaveBeenCalledWith(405);});
 it('rejects non-JSON requests',async()=>{const res=response();await handler(request('POST',{},{}),res as unknown as VercelResponse);expect(res.status).toHaveBeenCalledWith(415);});
 it('rejects oversized requests before AI processing',async()=>{const res=response();await handler(request('POST',{}, {'content-type':'application/json','content-length':'4000000','x-forwarded-for':'size-test'}),res as unknown as VercelResponse);expect(res.status).toHaveBeenCalledWith(413);});
 it('limits repeated calls within the same warm instance',async()=>{const res=response();for(let i=0;i<11;i++)await handler(request('POST',{text:'Example conversation'},{'content-type':'application/json','x-forwarded-for':'rate-limit-test'}),res as unknown as VercelResponse);expect(res.status).toHaveBeenLastCalledWith(429);expect(res.setHeader).toHaveBeenCalledWith('Retry-After','60');});
});
