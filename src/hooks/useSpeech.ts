import {useEffect,useState} from 'react';
export function useSpeech(){
 const [speaking,setSpeaking]=useState(false);
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window;
 useEffect(()=>()=>{if(supported)window.speechSynthesis.cancel();},[supported]);
 function stop(){if(supported)window.speechSynthesis.cancel();setSpeaking(false);}
 function play(text:string){if(!supported)return;stop();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-IN';utterance.rate=.85;utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>setSpeaking(false);window.speechSynthesis.speak(utterance);setSpeaking(true);}
 return {supported,speaking,play,stop};
}
