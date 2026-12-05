import {render,screen,fireEvent} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,vi} from 'vitest';
import RescuePage from '../pages/RescuePage';
import {FamilyShield} from '../components/Common';
import {FAMILY_MESSAGE} from '../lib/privacy';
import {analyse} from '../services/analysisService';
import {EscalationTracker} from '../components/ConversationTools';
import {fallbackAssessment} from '../lib/rules';
describe('Rescue Mode',()=>{
 it('navigates without any AI requests and distinguishes reviewed from completed',()=>{render(<MemoryRouter><RescuePage/></MemoryRouter>);expect(screen.getByRole('heading',{name:'Stop engaging'})).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Next step'}));expect(screen.getByRole('heading',{name:'Protect your money and information'})).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Previous'}));expect(screen.getByRole('heading',{name:'Stop engaging'})).toBeInTheDocument();for(let i=0;i<4;i++)fireEvent.click(screen.getByRole('button',{name:'Next step'}));fireEvent.click(screen.getByRole('button',{name:'Finish guide'}));expect(screen.getByRole('heading',{name:'Rescue guide reviewed'})).toBeInTheDocument();});
 it('prioritises reporting when money is transferred',()=>{render(<MemoryRouter><RescuePage moneyTransferred/></MemoryRouter>);expect(screen.getByText('Act promptly:')).toBeInTheDocument();expect(screen.getAllByRole('link',{name:/1930/}).length).toBeGreaterThan(0);});
});
describe('family help and API failure',()=>{
 it('copies only an explicitly reviewed SOS message after user action',async()=>{const writeText=vi.fn().mockResolvedValue(undefined);Object.defineProperty(navigator,'clipboard',{value:{writeText},configurable:true});render(<FamilyShield/>);expect(writeText).not.toHaveBeenCalled();expect(screen.getByLabelText('Message to someone you trust')).toHaveValue(FAMILY_MESSAGE);fireEvent.click(screen.getByRole('button',{name:'Copy message'}));expect(writeText).toHaveBeenCalledWith(FAMILY_MESSAGE);expect(await screen.findByRole('status')).toHaveTextContent('Message copied');});
 it('provides a clearly labelled local assessment on a network failure',async()=>{vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('Offline')));const result=await analyse({text:'You will be arrested. Transfer money for verification.'});expect(result.source).toBe('rules');expect(result.warning).toContain('AI unavailable');expect(result.riskLevel).toBe('CRITICAL');vi.unstubAllGlobals();});
});
it('reassesses the accumulated text and labels new warning signs', async()=>{
 const input={text:'This is a fictional example. You will be arrested.'};
 const initial=fallbackAssessment(input);
 const updated=fallbackAssessment({text:`${input.text}\n\nTransfer money for verification.`});
 const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>updated});
 vi.stubGlobal('fetch',fetchMock);
 try {
  const update=vi.fn();
  const reset=vi.fn();
  const {rerender}=render(<EscalationTracker session={{input,result:initial}} update={update} reset={reset}/>);
  fireEvent.change(screen.getByLabelText('What did they say next?'),{target:{value:'Transfer money for verification.'}});
  fireEvent.click(screen.getByRole('button',{name:'Add message and reassess'}));
  const reassessButton=await screen.findByRole('button',{name:'Add message and reassess'});
  expect(reassessButton).toBeDisabled();
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).text).toBe(`${input.text}\n\nTransfer money for verification.`);
  expect(update).toHaveBeenCalledOnce();
  rerender(<EscalationTracker session={update.mock.calls[0][0]} update={update} reset={reset}/>);
  expect(screen.getByText(/Escalation detected/)).toBeInTheDocument();
  expect(screen.getByText(/Financial pressure/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Clear conversation'}));
  expect(reset).toHaveBeenCalledOnce();
 } finally {vi.unstubAllGlobals();}
});
