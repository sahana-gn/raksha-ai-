import { useRef, useState } from 'react';
import { Alert, Button, LinearProgress } from '@mui/material';
import { Link } from 'react-router-dom';

const scenarios = [
 {
  title: 'Stay on the call',
  prompt: 'A caller claims to be a police officer, threatens arrest and says you must stay connected.',
  choices: ['Keep the call open while they explain', 'End the call if it is safe and verify independently', 'Use a callback number the caller gives you'],
  correct: 1,
  explanation: 'Ending the call breaks the pressure. Find the agency’s official number yourself before sharing any information.',
 },
 {
  title: 'Keep it secret',
  prompt: 'Someone claiming to be an investigator says contacting your family will get them into trouble.',
  choices: ['Keep it secret until the caller gives permission', 'Forward the caller your family’s personal details', 'Call someone you trust using a number you already know'],
  correct: 2,
  explanation: 'Secrecy isolates you. A trusted person can help you slow down and check the claim through an independent source.',
 },
 {
  title: 'Pay to clear your name',
  prompt: 'A caller demands a transfer for verification and asks for a banking code.',
  choices: ['Pause the transfer, keep the code private and verify through your bank’s official channel', 'Send a small amount to see if the request is real', 'Share the code and wait before sending money'],
  correct: 0,
  explanation: 'A transfer or code can give a scammer access to your money. If you already paid, contact your bank immediately and report the financial fraud.',
 },
];

export default function ChallengePage() {
 const [index, setIndex] = useState(0);
 const [answer, setAnswer] = useState<number | null>(null);
 const [score, setScore] = useState(0);
 const heading = useRef<HTMLHeadingElement>(null);
 const scenario = scenarios[index];
 const complete = !scenario;

 function advance() {
  setIndex(index + 1);
  setAnswer(null);
  heading.current?.focus();
 }

 return <div className="page-container narrow" aria-labelledby="challenge-title">
  <div className="page-intro">
   <h1 id="challenge-title" ref={heading} tabIndex={-1}>Scam Safety Challenge</h1>
   <p>Practise what to do in three fictional digital arrest scenarios. Choose the safest response and get immediate feedback.</p>
  </div>
  <section className="panel challenge-panel">
   <LinearProgress variant="determinate" value={(index / scenarios.length) * 100} aria-label="Challenge progress" />
   {complete ? <>
    <h2>Challenge complete</h2>
    <p>You chose the safest response in {score} of {scenarios.length} scenarios.</p>
    <div className="button-row">
     <Button variant="contained" onClick={() => { setIndex(0); setAnswer(null); setScore(0); heading.current?.focus(); }}>Try again</Button>
     <Button component={Link} to="/rescue" variant="outlined">Open Rescue Mode</Button>
    </div>
   </> : <>
    <p className="section-label">Scenario {index + 1} of {scenarios.length}</p>
    <h2>{scenario.title}</h2>
    <p>{scenario.prompt}</p>
    <div className="challenge-options" role="group" aria-label="Choose the safest response">
     {scenario.choices.map((choice, option) => <Button key={choice} variant="outlined" disabled={answer !== null} onClick={() => {
      setAnswer(option);
      if (option === scenario.correct) setScore(value => value + 1);
     }}>{choice}</Button>)}
    </div>
    <div aria-live="polite">
     {answer !== null && <Alert severity={answer === scenario.correct ? 'success' : 'warning'}>
      <strong>{answer === scenario.correct ? 'Safest response.' : 'There’s a safer response.'}</strong> {scenario.explanation}
      {answer !== scenario.correct && <p><strong>Safest choice:</strong> {scenario.choices[scenario.correct]}</p>}
     </Alert>}
    </div>
    {answer !== null && <Button variant="contained" onClick={advance}>{index === scenarios.length - 1 ? 'See results' : 'Next scenario'}</Button>}
   </>}
  </section>
 </div>;
}
