import { config } from 'dotenv';
import { createServer } from 'node:http';
import { createServer as createViteServer } from 'vite';
import { InputError, performAnalysis } from './analyze.js';
config({ path: ['.env.local', '.env'] });
const vite=await createViteServer({server:{middlewareMode:true},appType:'spa'});
const server=createServer(async(req,res)=>{
 if(req.url?.split('?')[0]!=='/api/analyze') return vite.middlewares(req,res);
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.writeHead(405);return res.end(JSON.stringify({error:'Use POST.'}));}
 try {
 let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>3_800_000){res.writeHead(413);return res.end(JSON.stringify({error:'Request too large.'}));}}
 const result=await performAnalysis(JSON.parse(body));res.end(JSON.stringify(result));
 }catch(error){res.writeHead(error instanceof InputError||error instanceof SyntaxError?400:500);res.end(JSON.stringify({error:error instanceof InputError?error.message:'Could not process the request.'}));}
});
server.listen(5173,'127.0.0.1',()=>console.log('Raksha AI: http://127.0.0.1:5173 (frontend + API)'));
