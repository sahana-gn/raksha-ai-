import { useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { analyse } from '../services/analysisService';
import { maskSensitive } from '../lib/privacy';
import type { AnalysisInput, AnalysisResult, Signal } from '../lib/schemas';

export type ConversationSession = {
 input: AnalysisInput;
 result: AnalysisResult;
 previous?: AnalysisResult;
};

const rank = { UNCERTAIN: -1, LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 };
const MAX_TEXT = 12000;

export function EscalationTracker({ session, update, reset }: {
 session: ConversationSession;
 update: (session: ConversationSession) => void;
 reset: () => void;
}) {
 const [message, setMessage] = useState('');
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 const { result, previous } = session;
 const comparable = previous && previous.source === result.source && previous.riskLevel !== 'UNCERTAIN' && result.riskLevel !== 'UNCERTAIN';
 const escalated = comparable && rank[result.riskLevel] > rank[previous.riskLevel];
 const previousTypes = new Set([...previous?.manipulationSignals ?? [], ...previous?.ruleSignals ?? []].map(signal => signal.type));
 const newSignals = previous ? [...new Map([...result.manipulationSignals, ...result.ruleSignals].map(signal => [signal.type, signal])).values()].filter(signal => !previousTypes.has(signal.type)) : [];

 async function submit(event: React.FormEvent) {
  event.preventDefault();
  if (busy || !message.trim()) return;
  const text = [session.input.text, maskSensitive(message.trim())].filter(Boolean).join('\n\n');
  if (text.length > MAX_TEXT) {
   setError('This conversation has reached the text limit. Shorten your update or start a new assessment.');
   return;
  }
  setBusy(true);
  setError('');
  try {
   const input = { ...session.input, text };
   update({ input, previous: result, result: await analyse(input) });
   setMessage('');
  } catch {
   setError('The update could not be assessed. Your previous result is still available.');
  } finally {
   setBusy(false);
  }
 }

 return <section id="scam-escalation" className="panel result-anchor" tabIndex={-1}>
  <h2>Scam Escalation Tracker</h2>
  <p>Add what they said next. Raksha reassesses the conversation you’ve shared in this session.</p>
  <div aria-live="polite">
   {previous && <p>Previous risk: <strong>{previous.riskLevel}</strong> · Current risk: <strong>{result.riskLevel}</strong></p>}
   {escalated && <Alert severity="warning">Escalation detected. Pause and verify the caller’s claims independently.</Alert>}
   {previous && !comparable && <p>The assessments use different sources or include uncertainty. A change in risk cannot be established.</p>}
   {newSignals.length > 0 && <p><strong>Newly detected warning signs:</strong> {newSignals.map(signal => signal.title).join(', ')}.</p>}
  </div>
  <form onSubmit={submit}>
   <TextField label="What did they say next?" multiline minRows={3} value={message} disabled={busy} onChange={event => setMessage(event.target.value)} inputProps={{ maxLength: MAX_TEXT }} />
   {error && <Alert severity="error">{error}</Alert>}
   <div className="button-row">
    <Button type="submit" variant="contained" disabled={busy || !message.trim()}>{busy ? 'Reassessing…' : 'Add message and reassess'}</Button>
    <Button onClick={reset} disabled={busy}>Clear conversation</Button>
   </div>
  </form>
 </section>;
}

const guidance: Partial<Record<Signal['type'], string>> = {
 AUTHORITY_IMPERSONATION: 'Find the organisation’s official contact details yourself and use them to check the caller’s claim.',
 ARREST_THREAT: 'A threatening call does not establish your legal status. Contact the relevant authority through an independently sourced official number.',
 SECRECY: 'Talk to someone you trust. You can ask them to help check the caller’s story independently.',
 ISOLATION: 'End the conversation if safe and call someone you trust on a number you already know.',
 PAYMENT: 'Pause any transfer. Check the request with your bank or the relevant authority using its official contact information.',
 SENSITIVE_DATA: 'Keep your codes and passwords private. Open the service’s official app or website to check for alerts.',
 STAY_ON_CALL: 'If it is safe, end the call and verify using a number you found independently.',
};

export function factVsFearClaims(signals: Signal[]) {
 return signals.filter(signal => guidance[signal.type] && !signal.evidence.startsWith('Your contextual answer:')).slice(0, 4);
}

export function FactVsFear({ signals }: { signals: Signal[] }) {
 const claims = factVsFearClaims(signals);
 if (!claims.length) return null;
 return <section id="fact-vs-fear" className="panel result-anchor" tabIndex={-1}>
  <h2>Fact vs Fear</h2>
  <p>These excerpts are unverified. Use the checks below to decide what you can confirm independently.</p>
  {claims.map(signal => <article className="signal-card" key={signal.type}>
   <h3>{signal.title}</h3>
   <blockquote>“{signal.evidence}”</blockquote>
   <p>{signal.explanation}</p>
   <p><strong>What you can do:</strong> {guidance[signal.type]}</p>
  </article>)}
 </section>;
}
