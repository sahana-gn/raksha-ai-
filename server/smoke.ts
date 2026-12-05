import { readFile } from 'node:fs/promises';
import { config } from 'dotenv';
import { DEFAULT_MODEL, performAnalysis } from './analyze.js';

config({ path: ['.env.local', '.env'] });

async function smoke() {
 if (!process.env.GEMINI_API_KEY?.trim()) {
  console.error('Gemini smoke test blocked: configure GEMINI_API_KEY in .env.local.');
  process.exitCode = 1;
  return;
 }

 const imagePath = process.argv[2];
 const result = await performAnalysis(imagePath ? {
  screenshot: { mimeType: 'image/png', data: (await readFile(imagePath)).toString('base64') },
 } : { text: 'Fictional example. A caller said: You will be arrested. Do not tell your family. Transfer money for verification.' });
 console.log(JSON.stringify({
  input: imagePath ? 'fictional PNG' : 'fictional text',
  model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
  source: result.source,
  risk: result.riskLevel,
  signals: result.manipulationSignals.length,
  notice: result.source === 'rules' ? result.warning : undefined,
 }));
 if (result.source !== 'gemini' || result.manipulationSignals.length === 0) process.exitCode = 1;
}

smoke().catch(() => {
 console.error('Gemini smoke test could not run. Check the local environment and optional PNG path.');
 process.exitCode = 1;
});
